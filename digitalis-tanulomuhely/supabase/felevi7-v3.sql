create schema if not exists felevi7_private;
revoke all on schema felevi7_private from public, anon, authenticated;
grant usage on schema felevi7_private to anon, authenticated;

create table if not exists felevi7_private.rubric (
  version integer primary key,
  rows jsonb not null
);
alter table felevi7_private.rubric enable row level security;
revoke all on felevi7_private.rubric from public, anon, authenticated;

create table if not exists felevi7_private.attempts (
  id uuid primary key,
  identity_key text unique not null,
  student_name text not null,
  class_name text not null,
  student_mode text not null,
  is_test boolean not null,
  started_at timestamptz not null default clock_timestamp()
);
alter table felevi7_private.attempts enable row level security;
revoke all on felevi7_private.attempts from public, anon, authenticated;

alter table public.felevi7_results
  add column if not exists is_test boolean not null default false,
  add column if not exists corrected_at timestamptz;
alter table public.felevi7_results enable row level security;
create index if not exists felevi7_results_partition_time on public.felevi7_results
  (is_test, submitted_at desc, id);
drop policy if exists felevi7_submit on public.felevi7_results;
revoke insert on public.felevi7_results from public, anon, authenticated;
revoke insert (id, payload) on public.felevi7_results from public, anon, authenticated;
revoke select, update, delete on public.felevi7_results from public, anon;
grant select on public.felevi7_results to authenticated;
grant update (correction) on public.felevi7_results to authenticated;
drop policy if exists felevi7_read on public.felevi7_results;
create policy felevi7_read on public.felevi7_results for select to authenticated
  using ((select public.is_workshop_teacher()));
drop policy if exists felevi7_correct on public.felevi7_results;
create policy felevi7_correct on public.felevi7_results for update to authenticated
  using ((select public.is_workshop_teacher())) with check ((select public.is_workshop_teacher()));

create or replace function felevi7_private.grade(points numeric, category text)
returns integer language sql immutable set search_path = '' as $$
  select 1 + count(*)::integer
  from unnest(case category
    when 'SNI' then array[15,41,71,91]
    when 'BTMN' then array[19,46,71,91]
    else array[31,51,76,91] end) as threshold
  where points * 100 >= threshold * 60
$$;

create or replace function felevi7_private.begin_attempt(
  attempt_id uuid, student_name text, class_name text, student_mode text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  attempt felevi7_private.attempts%rowtype;
  name_clean text := regexp_replace(trim(student_name), '[[:space:]]+', ' ', 'g');
  class_clean text := regexp_replace(trim(class_name), '[[:space:]]+', ' ', 'g');
  class_key text := lower(regexp_replace(class_clean, '[[:space:].]', '', 'g'));
  test_attempt boolean;
begin
  if attempt_id is null or name_clean is null or length(name_clean) not between 2 and 100
    or class_clean is null or length(class_clean) not between 1 and 32 or class_key = ''
    or student_mode is null or student_mode not in ('Normál','SNI','BTMN') then
    raise sqlstate 'PT400' using message = 'Ellenőrizd a nevet, az osztályt és a besorolást.';
  end if;
  test_attempt := class_key = 'próba';
  if test_attempt <> (upper(left(name_clean, 6)) = 'PRÓBA ') then
    raise sqlstate 'PT400' using message = 'A PRÓBA megjelölés csak próbadolgozatnál használható.';
  end if;
  if not exists (select 1 from felevi7_private.rubric where version = 3) then
    raise sqlstate 'PT503' using message = 'A feladatsor átmenetileg nem indítható.';
  end if;
  insert into felevi7_private.attempts (id, identity_key, student_name, class_name, student_mode, is_test)
    values (attempt_id, class_key || ':' || lower(name_clean), name_clean, class_clean, student_mode, test_attempt)
    on conflict do nothing;
  select a.* into attempt from felevi7_private.attempts a where a.id = attempt_id;
  if not found or attempt.student_name <> name_clean or attempt.class_name <> class_clean
    or attempt.student_mode <> student_mode then
    raise sqlstate 'PT409' using message = 'Ehhez a névhez és osztályhoz már tartozik dolgozat. Jelezd a tanárodnak.';
  end if;
  return jsonb_build_object('remaining_ms', greatest(0, floor(extract(epoch from
    (attempt.started_at + interval '45 minutes' - clock_timestamp())) * 1000)), 'is_test', attempt.is_test);
end $$;

create or replace function felevi7_private.grade_rows(rubric_rows jsonb, answers jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  out_rows jsonb := '[]';
  rule jsonb;
  answer jsonb;
  normalized text;
  printed text;
  points numeric;
  max_points integer;
  needs_review boolean;
  custom boolean;
  i integer;
  pattern_group jsonb;
  pattern text;
  variants jsonb;
  category_index integer;
  category_candidate integer;
  used_categories integer[] := '{}';
  mark_key jsonb;
  mark_unit jsonb;
  mark_index text;
  candidate numeric;
  good boolean;
  expected_nodes text[];
  actual_nodes text[];
  expected_edges text[];
  actual_edges text[];
begin
  for i in 0..jsonb_array_length(rubric_rows)-1 loop
    rule := rubric_rows->i;
    answer := answers->i;
    points := 0;
    max_points := (rule->>'max')::integer;
    needs_review := false;
    printed := '';
    normalized := '';
    if rule->>'type' = 'marks' then
      if jsonb_typeof(answer) is distinct from 'object'
        or exists (select 1 from jsonb_each_text(answer) a where a.key !~ '^[0-9]{1,2}$'
          or a.value not in ('A','P') or case when a.key ~ '^[0-9]{1,2}$'
            then a.key <> (a.key::integer)::text or a.key::integer >= jsonb_array_length(rule->'words') else true end) then
        raise sqlstate 'PT400' using message = 'Érvénytelen mondatrészjelölés.';
      end if;
      for mark_key in select value from jsonb_array_elements(rule->'keys') loop
        candidate := 0;
        for mark_unit in select value from jsonb_array_elements(mark_key) loop
          good := not exists (select 1 from jsonb_each_text(mark_unit) k where answer->>k.key is distinct from k.value);
          if good then candidate := candidate + 1; end if;
        end loop;
        for mark_index in select jsonb_object_keys(answer) loop
          if not exists(select 1 from jsonb_array_elements(mark_key) u where u->>mark_index = answer->>mark_index)
          then candidate := candidate - 1; end if;
        end loop;
        points := greatest(points, candidate);
      end loop;
      if answer <> '{}'::jsonb then
        select string_agg(w.word || case when answer ? ((w.n-1)::text)
          then ' [' || (answer->>((w.n-1)::text)) || ']' else '' end,' ' order by w.n)
          into printed from jsonb_array_elements_text(rule->'words') with ordinality as w(word,n);
      end if;
    elsif rule->>'type' = 'graph' and jsonb_typeof(answer) = 'object' then
      if jsonb_typeof(answer->'nodes') is distinct from 'array' or jsonb_typeof(answer->'links') is distinct from 'array'
        or jsonb_array_length(answer->'nodes') > 8 or jsonb_array_length(answer->'links') > 7 then
        raise sqlstate 'PT400' using message = 'Érvénytelen ágrajz.';
      end if;
      if exists (select 1 from jsonb_array_elements_text(answer->'nodes') n where n not in ('Á','A','T','(A)','T₁','T₂'))
        or exists (select 1 from jsonb_array_elements_text(answer->'links') l
          where l !~ '^[0-7]>[0-7]$' or split_part(l,'>',1) = split_part(l,'>',2)
          or case when l ~ '^[0-7]>[0-7]$' then greatest(split_part(l,'>',1),split_part(l,'>',2))::int >= jsonb_array_length(answer->'nodes') else true end) then
        raise sqlstate 'PT400' using message = 'Érvénytelen ágrajzkapcsolat.';
      end if;
      if jsonb_array_length(answer->'nodes') > 0 then
        printed := answer::text;
        select array_agg(n order by n) into actual_nodes from jsonb_array_elements_text(answer->'nodes') n;
        select array_agg(n order by n) into expected_nodes from jsonb_array_elements_text(coalesce(rule->'nodes','[]')) n;
        select array_agg(e order by e) into expected_edges from jsonb_array_elements_text(coalesce(rule->'edges','[]')) e;
        select array_agg(e order by e) into actual_edges from (
          select (answer->'nodes'->>(split_part(l,'>',1)::integer)) || '>' ||
            (answer->'nodes'->>(split_part(l,'>',2)::integer)) as e
          from jsonb_array_elements_text(answer->'links') l
        ) links;
        if expected_nodes is not null then
          points := (case when 'Á'=any(actual_nodes) then 1 else 0 end)
            + (case when actual_nodes = expected_nodes then 1 else 0 end)
            + (case when actual_nodes = expected_nodes and actual_edges = expected_edges then 1 else 0 end);
        end if;
        needs_review := points < max_points;
      end if;
    elsif jsonb_typeof(answer) = 'string' then
      printed := answer #>> '{}';
      if length(printed)>600 then raise sqlstate 'PT400' using message = 'A válasz legfeljebb 600 karakter lehet.'; end if;
      normalized := trim(regexp_replace(lower(translate(printed,
        'ÁÉÍÓÖŐÚÜŰáéíóöőúüű','AEIOOOUUUaeiooouuu')), '[^a-z0-9]+', ' ', 'g'));
      if rule->>'type' = 'graph' then
        if printed not in ('','1','2','3','4') then raise sqlstate 'PT400' using message = 'Érvénytelen ágrajzválasztás.'; end if;
        if printed <> '' and printed = rule->>'choice' then points := max_points; end if;
      elsif trim(printed) <> '' and rule->>'type' = 'category' then
        variants := rule->'categories';
        category_index := -1;
        custom := false;
        for category_candidate in 0..jsonb_array_length(variants)-1 loop
          if normalized ~ (variants->category_candidate->>0) then
            if category_index >= 0 then custom := true; end if;
            category_index := category_candidate;
          end if;
        end loop;
        if category_index >= 0 and not (category_index = any(used_categories)) and not custom then
          used_categories := array_append(used_categories, category_index);
          points := 1;
          if normalized ~ (variants->category_index->>1) then points := 2; end if;
        end if;
        needs_review := points < max_points;
      elsif trim(printed) <> '' then
        for pattern_group in select value from jsonb_array_elements(rule->'patterns') loop
          pattern := pattern_group #>> '{}';
          if normalized ~ pattern then points := points + 1; end if;
        end loop;
        needs_review := points < max_points;
      end if;
    else
      raise sqlstate 'PT400' using message = 'Érvénytelen válaszformátum.';
    end if;
    out_rows := out_rows || jsonb_build_array(jsonb_build_object(
      'question', rule->>'q', 'max', max_points, 'answer', printed, 'p', points,
      'review', needs_review));
  end loop;
  return out_rows;
end $$;

create or replace function felevi7_private.submit_attempt(attempt_id uuid, answers jsonb, events jsonb, end_reason text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  attempt felevi7_private.attempts%rowtype;
  stored jsonb;
  event_log jsonb := events;
  deadline timestamptz;
  received timestamptz := clock_timestamp();
  rubric_rows jsonb;
  graded jsonb;
  total numeric;
  pending integer;
begin
  select a.* into attempt from felevi7_private.attempts a where a.id=attempt_id for update;
  if not found then raise sqlstate 'PT404' using message = 'A dolgozat indítása nem igazolt.'; end if;
  select r.payload into stored from public.felevi7_results r where r.id=attempt_id;
  if not found then
    select r.rows into rubric_rows from felevi7_private.rubric r where version = 3;
    if jsonb_typeof(answers) is distinct from 'array' or jsonb_array_length(answers) <> jsonb_array_length(rubric_rows)
      or octet_length(answers::text) > 40000 or jsonb_typeof(events) is distinct from 'array'
      or jsonb_array_length(events) > 300 or octet_length(events::text) > 40000
      or end_reason is null or end_reason not in ('manual','timeout')
      or exists(select 1 from jsonb_array_elements(events) e
        where jsonb_typeof(e) <> 'object' or e->>'type' is null
          or e->>'type' not in ('Oldal elrejtése','Oldal újratöltése','Dokumentum elhagyása','Napló megtelt')
          or coalesce(e->>'time','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$'
          or (e ? 'duration' and coalesce(e->>'duration','') !~ '^[0-9]{1,8}(\.[0-9]{1,3})?$')
          or (e - 'type' - 'time' - 'duration') <> '{}'::jsonb)
    then raise sqlstate 'PT400' using message = 'A beadott válaszok vagy a napló formátuma érvénytelen.'; end if;
    deadline := attempt.started_at + interval '45 minutes';
    if received > deadline + interval '30 seconds' then
      event_log := event_log || jsonb_build_array(jsonb_build_object('type','Határidő utáni adatküldés','time', received));
    end if;
    graded := felevi7_private.grade_rows(rubric_rows, answers);
    select sum((g->>'p')::numeric), count(*) filter(where (g->>'review')::boolean)
      into total, pending from jsonb_array_elements(graded) g;
    stored := jsonb_build_object('version',3,'name',attempt.student_name,'cls',attempt.class_name,
      'mode',attempt.student_mode,'started',attempt.started_at,'ended',received,'reason',end_reason,
      'total',total,'pending',pending,'events',event_log,'rows',graded);
    insert into public.felevi7_results (id,is_test,payload) values (attempt_id,attempt.is_test,stored);
  end if;
  return jsonb_build_object('total',stored->'total','pending',stored->'pending',
    'pct',trunc((stored->>'total')::numeric * 100 / 60,2),
    'events',jsonb_array_length(stored->'events'));
end $$;

create or replace function public.felevi7_begin(attempt_id uuid, student_name text, class_name text, student_mode text)
returns jsonb language sql set search_path = '' as $$
  select felevi7_private.begin_attempt(attempt_id, student_name, class_name, student_mode)
$$;
create or replace function public.felevi7_submit(attempt_id uuid, answers jsonb, events jsonb, end_reason text)
returns jsonb language sql set search_path = '' as $$
  select felevi7_private.submit_attempt(attempt_id, answers, events, end_reason)
$$;

create or replace function felevi7_private.save_correction()
returns trigger language plpgsql set search_path = '' as $$
declare
  category text := new.correction->>'mode';
  decision text := new.correction->>'decision';
  rows jsonb := old.payload->'rows';
  marks jsonb := new.correction->'points';
  p jsonb;
  v numeric;
  total numeric := 0;
  complete boolean := true;
  i integer;
begin
  if category is null or category not in ('Normál','SNI','BTMN') or decision is null
    or decision not in ('pending','ok','violation')
    or jsonb_typeof(marks) is distinct from 'array' or jsonb_typeof(rows) is distinct from 'array'
    or jsonb_array_length(rows) <> jsonb_array_length(marks) then
    raise sqlstate 'PT400' using message = 'Érvénytelen javítás.';
  end if;
  for i in 0..jsonb_array_length(marks)-1 loop
    p := marks->i;
    if p = 'null'::jsonb then
      complete := false;
    elsif jsonb_typeof(p) = 'number' then
      v := (p #>> '{}')::numeric;
      if v < 0 or v > (rows->i->>'max')::numeric or mod(v, 0.5) <> 0 then
        raise sqlstate 'PT400' using message = 'Az egyik pontszám kívül esik az engedélyezett tartományon.';
      end if;
      total := total + v;
    else
      raise sqlstate 'PT400' using message = 'Érvénytelen pontszám.';
    end if;
  end loop;
  new.corrected_at := clock_timestamp();
  new.correction := jsonb_build_object('points',marks,'mode',category,'decision',decision,'total',total,
    'pct',trunc(total*100/60,2),
    'grade',case when decision = 'violation' then 1
      when complete and decision = 'ok' then felevi7_private.grade(total,category) end);
  return new;
end $$;
drop trigger if exists felevi7_save_correction on public.felevi7_results;
create trigger felevi7_save_correction before update of correction on public.felevi7_results
  for each row execute function felevi7_private.save_correction();

revoke all on all functions in schema felevi7_private from public, anon, authenticated;
grant execute on function felevi7_private.begin_attempt(uuid,text,text,text),
  felevi7_private.submit_attempt(uuid,jsonb,jsonb,text) to anon, authenticated;
grant execute on function felevi7_private.grade(numeric,text) to authenticated;
revoke all on function public.felevi7_begin(uuid,text,text,text),
  public.felevi7_submit(uuid,jsonb,jsonb,text) from public, anon, authenticated;
grant execute on function public.felevi7_begin(uuid,text,text,text),
  public.felevi7_submit(uuid,jsonb,jsonb,text) to anon, authenticated;

create or replace function felevi7_private.read_receipt(attempt_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('pct', r.correction->'pct', 'grade', r.correction->'grade')
    from public.felevi7_results r where r.id=attempt_id and (r.payload->>'version')::integer=3),
    '{"pct":null,"grade":null}'::jsonb)
$$;
create or replace function public.felevi7_receipt(attempt_id uuid)
returns jsonb language sql stable set search_path = '' as $$
  select felevi7_private.read_receipt(attempt_id)
$$;
revoke all on function felevi7_private.read_receipt(uuid), public.felevi7_receipt(uuid)
  from public, anon, authenticated;
grant execute on function felevi7_private.read_receipt(uuid), public.felevi7_receipt(uuid)
  to anon, authenticated;
