-- Written assessments in the existing workshop project. Content is imported privately.
create schema if not exists workshop_exam_private;
revoke all on schema workshop_exam_private from public, anon, authenticated;
grant usage on schema workshop_exam_private to anon, authenticated;

create table workshop_exam_private.releases (
  id bigint generated always as identity primary key,
  exam text not null,
  material jsonb not null,
  approved_at timestamptz,
  approved_by uuid
);
create index workshop_exam_releases_latest on workshop_exam_private.releases(exam,id desc);
create table workshop_exam_private.rooms (
  code text primary key,
  exam text not null,
  version bigint not null references workshop_exam_private.releases(id),
  test boolean not null,
  expires_at timestamptz not null
);
create index workshop_exam_rooms_active on workshop_exam_private.rooms(exam,test,expires_at);
create table workshop_exam_private.attempts (
  id uuid primary key default gen_random_uuid(),
  resume_hash bytea unique not null,
  room text not null references workshop_exam_private.rooms(code),
  version bigint not null references workshop_exam_private.releases(id),
  test boolean not null,
  name text not null,
  class text not null,
  mode text not null,
  identity text not null,
  started timestamptz not null,
  deadline timestamptz not null,
  finished timestamptz,
  reason text,
  late_sync boolean not null default false,
  answers jsonb not null default '{}',
  events jsonb not null default '[]',
  grading jsonb not null default '{}',
  revision integer not null default 0,
  unique (version,test,identity)
);
create index workshop_exam_attempts_room on workshop_exam_private.attempts(room,started);
alter table workshop_exam_private.releases enable row level security;
alter table workshop_exam_private.rooms enable row level security;
alter table workshop_exam_private.attempts enable row level security;
revoke all on all tables in schema workshop_exam_private from public, anon, authenticated;

create function workshop_exam_private.grade_band(mode text, score numeric)
returns integer language sql immutable set search_path = '' as $$
  select case when score >= 91 then 5
    when score >= case when mode='Normál' then 76 else 71 end then 4
    when score >= case mode when 'Normál' then 51 when 'BTMN' then 46 else 41 end then 3
    when score >= case mode when 'Normál' then 31 when 'BTMN' then 19 else 15 end then 2
    else 1 end
$$;

create function workshop_exam_private.validate_material(material jsonb)
returns void language plpgsql set search_path = '' as $$
declare q jsonb; variant jsonb; example jsonb; category text; n integer;
begin
  if material is null or octet_length(material::text)>250000
    or coalesce(length(btrim(material->>'title')),0) not between 1 and 200
    or coalesce(length(btrim(material->>'instructions')),0) not between 1 and 4000
    or coalesce(length(btrim(material->>'passage')),0) not between 1 and 10000
    or jsonb_typeof(material->'items') is distinct from 'array' then
    raise sqlstate 'PT400' using message='Hiányos vagy túl nagy feladatsor.';
  end if;
  if jsonb_array_length(material->'items') not between 5 and 60 then
    raise sqlstate 'PT400' using message='Ellenőrizd a feladatok számát.';
  end if;
  for q in select value from jsonb_array_elements(material->'items') loop
    if coalesce(q->>'id','') !~ '^[A-Z][A-Z0-9_-]{0,15}$'
      or coalesce(length(btrim(q->>'section')),0) not between 1 and 100
      or coalesce(q->>'max','') !~ '^[1-9][0-9]?$'
      or jsonb_typeof(q->'reading') is distinct from 'boolean' then
      raise sqlstate 'PT400' using message='Érvénytelen feladatazonosító, pontszám vagy feladatrész.';
    end if;
    foreach category in array array['Normál','BTMN','SNI'] loop
      variant := q->'variants'->category;
      if coalesce(length(btrim(variant->>'prompt')),0) not between 1 and 3000
        or coalesce(length(btrim(variant->>'rubric')),0) not between 1 and 3000
        or jsonb_typeof(variant->'easy') is distinct from 'boolean'
        or jsonb_typeof(variant->'examples') is distinct from 'array' then
        raise sqlstate 'PT400' using message='Feladatszöveg, megoldókulcs vagy részpontozás hiányzik.';
      end if;
      if jsonb_array_length(variant->'examples') not between 1 and 20 then
        raise sqlstate 'PT400' using message='Ellenőrizd a megoldókulcsot.';
      end if;
      for example in select value from jsonb_array_elements(variant->'examples') loop
        if jsonb_typeof(example)<>'string' or length(btrim(example #>> '{}')) not between 1 and 3000 then
          raise sqlstate 'PT400' using message='Ellenőrizd a megoldókulcsot.';
        end if;
      end loop;
    end loop;
  end loop;
  select count(distinct value->>'id') into n from jsonb_array_elements(material->'items');
  if n<>jsonb_array_length(material->'items')
     or (select sum((value->>'max')::int) from jsonb_array_elements(material->'items'))<>100 then
    raise sqlstate 'PT400' using message='Egyedi feladatazonosítók és 100 pontos maximum szükséges.';
  end if;
  foreach category in array array['Normál','BTMN','SNI'] loop
    select coalesce(sum((value->>'max')::int),0) into n from jsonb_array_elements(material->'items')
      where (value->'variants'->category->>'easy')::boolean;
    if n<>(case when category='Normál' then 0 else 30 end) then
      raise sqlstate 'PT400' using message='A BTMN és SNI változaton pontosan 30 pontnyi könnyített feladat szükséges.';
    end if;
  end loop;
end $$;

create function workshop_exam_private.check_code(exam text, code text)
returns boolean language sql security definer set search_path = '' as $$
  select exists(select 1 from workshop_exam_private.rooms r where r.exam=$1
    and r.code=upper(regexp_replace(left($2,32),'[[:space:]-]','','g'))
    and r.expires_at>clock_timestamp())
$$;

create function workshop_exam_private.start(exam text, code text, token uuid, student_name text, class_name text, category text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  room workshop_exam_private.rooms%rowtype;
  attempt workshop_exam_private.attempts%rowtype;
  material jsonb; items jsonb;
  now_at timestamptz := clock_timestamp();
  secret_hash bytea := sha256(convert_to(token::text,'UTF8'));
  clean_name text := btrim(regexp_replace(left(coalesce(student_name,''),120),'[[:space:]]+',' ','g'));
  clean_class text := btrim(regexp_replace(left(coalesce(class_name,''),32),'[[:space:]]+',' ','g'));
begin
  if token is null then raise sqlstate 'PT400' using message='Hiányzik a munkamenet azonosítója.'; end if;
  select a.* into attempt from workshop_exam_private.attempts a where a.resume_hash=secret_hash;
  if not found then
    if category is null or category not in ('Normál','BTMN','SNI')
      or clean_name !~ '[[:alnum:]]' or clean_class !~ '[[:alnum:]]'
      or length(coalesce(student_name,''))>120 or length(coalesce(class_name,''))>32 then
      raise sqlstate 'PT400' using message='Add meg a nevedet, az osztályodat és a kategóriádat.';
    end if;
    select r.* into room from workshop_exam_private.rooms r where r.exam=$1
      and r.code=upper(regexp_replace(left($2,32),'[[:space:]-]','','g'))
      and r.expires_at>now_at for share;
    if not found then raise sqlstate 'PT403' using message='A kezdőkód hibás vagy lejárt.'; end if;
    insert into workshop_exam_private.attempts as a
      (resume_hash,room,version,test,name,class,mode,identity,started,deadline)
    values (secret_hash,room.code,room.version,room.test,clean_name,clean_class,category,
      lower(clean_name)||chr(31)||lower(regexp_replace(clean_class,'[[:space:].]','','g')),
      now_at,now_at+interval '45 minutes')
    on conflict do nothing returning * into attempt;
    if not found then
      select a.* into attempt from workshop_exam_private.attempts a where a.resume_hash=secret_hash;
      if not found then raise sqlstate 'PT409' using message='Ezzel a névvel és osztállyal már megkezdődött a dolgozat. Folytasd az eredeti böngészőben, vagy szólj a tanárnak.'; end if;
    end if;
  end if;
  if not exists(select 1 from workshop_exam_private.rooms r where r.code=attempt.room and r.exam=$1) then
    raise sqlstate 'PT403' using message='A munkamenet másik dolgozathoz tartozik.';
  end if;
  if attempt.finished is not null then
    return jsonb_build_object('finished',attempt.finished,'deadline',attempt.deadline);
  end if;
  select v.material into material from workshop_exam_private.releases v where v.id=attempt.version;
  select jsonb_agg(jsonb_build_object(
    'id',value->>'id','section',value->>'section','max',value->'max','reading',value->'reading',
    'prompt',value->'variants'->attempt.mode->>'prompt','easy',value->'variants'->attempt.mode->'easy') order by ord)
    into items from jsonb_array_elements(material->'items') with ordinality as i(value,ord);
  return jsonb_build_object('deadline',attempt.deadline,'serverNow',clock_timestamp(),'mode',attempt.mode,
    'title',material->>'title','instructions',material->>'instructions','passage',material->>'passage','items',items,
    'answers',attempt.answers,'acked',jsonb_array_length(attempt.events));
end $$;

create function workshop_exam_private.sync(token uuid, changes jsonb, finish text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  a workshop_exam_private.attempts%rowtype;
  v workshop_exam_private.releases%rowtype;
  e jsonb; seen integer; seq integer; at_ms bigint; start_ms bigint; deadline_ms bigint;
  stamp timestamptz := clock_timestamp();
  previous_type text; away boolean;
begin
  select t.* into a from workshop_exam_private.attempts t
    where t.resume_hash=sha256(convert_to(token::text,'UTF8')) for update;
  if not found then raise sqlstate 'PT403' using message='A dolgozat munkamenete nem található.'; end if;
  seen := jsonb_array_length(a.events);
  if a.finished is not null then
    return jsonb_build_object('acked',seen,'finished',a.finished);
  end if;
  if stamp > a.deadline + interval '24 hours' then
    update workshop_exam_private.attempts set finished=a.deadline,reason='timeout' where id=a.id;
    return jsonb_build_object('acked',seen,'finished',a.deadline,'expiredSync',true);
  end if;
  if jsonb_typeof(changes) is distinct from 'array' or octet_length(changes::text)>450000
    or (finish is not null and finish not in ('submitted','timeout')) then
    raise sqlstate 'PT400' using message='Érvénytelen mentési csomag.';
  end if;
  if jsonb_array_length(changes)>200 then
    raise sqlstate 'PT400' using message='Túl nagy mentési csomag.';
  end if;
  start_ms := floor(extract(epoch from a.started)*1000);
  deadline_ms := floor(extract(epoch from a.deadline)*1000);
  select * into v from workshop_exam_private.releases where id=a.version;
  select value->>'type' into previous_type from jsonb_array_elements(a.events) with ordinality e0(value,ord)
    where value->>'type' in ('leave','return') order by ord desc limit 1;
  away := coalesce(previous_type='leave',false);
  for e in select value from jsonb_array_elements(changes) loop
    if coalesce(e->>'seq','') !~ '^[1-9][0-9]{0,5}$' or coalesce(e->>'at','') !~ '^[0-9]{13}$' then
      raise sqlstate 'PT400' using message='Érvénytelen eseménysorszám vagy időbélyeg.';
    end if;
    seq := (e->>'seq')::int;
    at_ms := (e->>'at')::bigint;
    if seq<=seen then
      if a.events->(seq-1) is distinct from e then
        raise sqlstate 'PT409' using message='Két eltérő mentés érkezett. Az eredeti böngészőlapot használd.';
      end if;
      continue;
    end if;
    if seq<>seen+1 or seq>20000 or at_ms<start_ms or at_ms>deadline_ms
      or at_ms>floor(extract(epoch from stamp)*1000)+5000
      or (seen>0 and at_ms<(a.events->(seen-1)->>'at')::bigint) then
      raise sqlstate 'PT400' using message='Érvénytelen eseménysorrend vagy dolgozatidő.';
    end if;
    case e->>'type'
      when 'answer' then
        if jsonb_typeof(e->'value') is distinct from 'string' or length(e->>'value')>1500
          or not exists(select 1 from jsonb_array_elements(v.material->'items') q where q->>'id'=e->>'id') then
          raise sqlstate 'PT400' using message='Érvénytelen válasz.';
        end if;
        a.answers := jsonb_set(a.answers,array[e->>'id'],e->'value',true);
      when 'leave' then
        if away then raise sqlstate 'PT400' using message='Ismételt lapelhagyási esemény.'; end if;
        away := true;
      when 'return' then
        if not away then raise sqlstate 'PT400' using message='A visszatéréshez nincs előzmény.'; end if;
        away := false;
      else raise sqlstate 'PT400' using message='Ismeretlen esemény.';
    end case;
    a.events := a.events || jsonb_build_array(e);
    seen := seen+1;
    if stamp>a.deadline then a.late_sync := true; end if;
  end loop;
  if finish is not null then
    if (finish='timeout' and stamp < a.deadline-interval '2 seconds') then
      raise sqlstate 'PT409' using message='Az idő még nem járt le.';
    end if;
    if finish='submitted' and stamp<a.deadline and exists (
      select 1 from jsonb_array_elements(v.material->'items') q
      where translate(coalesce(a.answers->>(q->>'id'),''),
        chr(160)||chr(8199)||chr(8239)||chr(8203)||chr(8204)||chr(8205)||chr(65279),'') !~ '[^[:space:]]') then
      raise sqlstate 'PT400' using message='Minden feladathoz írj választ vagy azt, hogy Nem tudom.';
    end if;
    a.reason := case when finish='timeout' or stamp>=a.deadline then 'timeout' else 'submitted' end;
    a.finished := case when a.reason='timeout' then a.deadline else stamp end;
  end if;
  update workshop_exam_private.attempts set
    answers=a.answers, events=a.events, finished=a.finished, reason=a.reason, late_sync=a.late_sync
    where id=a.id;
  return jsonb_build_object('acked',seen,'finished',a.finished);
end $$;

create function workshop_exam_private.teacher(exam text, command text, payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v workshop_exam_private.releases%rowtype;
  a workshop_exam_private.attempts%rowtype;
  q jsonb; points jsonb; mark jsonb; info jsonb; result jsonb;
  code text; expiry timestamptz; total_score numeric;
  is_test boolean := coalesce((payload->>'test')::boolean,false);
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  entropy bytea;
begin
  if auth.uid() is null or public.is_workshop_teacher() is distinct from true then
    raise sqlstate 'PT403' using message='Tanári jogosultság szükséges.';
  end if;
  if coalesce(exam,'') !~ '^[a-z0-9-]{3,48}$' then
    raise sqlstate 'PT400' using message='Érvénytelen dolgozatazonosító.';
  end if;
  if command in ('approve','issue','revoke') then
    perform pg_advisory_xact_lock(hashtextextended('workshop-exam:'||exam,0));
  end if;
  select r.* into v from workshop_exam_private.releases r where r.exam=$1 order by r.id desc limit 1;

  case command
    when 'approve' then
      perform workshop_exam_private.validate_material(payload->'material');
      if v.material is distinct from payload->'material' or v.approved_at is null then
        insert into workshop_exam_private.releases(exam,material,approved_at,approved_by)
          values ($1,payload->'material',clock_timestamp(),auth.uid()) returning * into v;
        update workshop_exam_private.rooms r set expires_at=clock_timestamp()
          where r.exam=$1 and r.expires_at>clock_timestamp();
      end if;
      return jsonb_build_object('version',v.id,'approvedAt',v.approved_at);
    when 'issue' then
      if v.id is null or (v.approved_at is null and not is_test) then
        raise sqlstate 'PT409' using message='Az éles kezdőkódhoz jóvá kell hagyni a feladatsort.';
      end if;
      entropy := decode(replace(gen_random_uuid()::text,'-',''),'hex');
      select string_agg(substr(alphabet,(get_byte(entropy,i)&31)+1,1),'' order by i)
        into code from unnest(array[0,1,2,3,4,5,7,9]) as p(i);
      expiry := clock_timestamp()+interval '10 minutes';
      update workshop_exam_private.rooms r set expires_at=clock_timestamp()
        where r.exam=$1 and r.test=is_test and r.expires_at>clock_timestamp();
      insert into workshop_exam_private.rooms(code,exam,version,test,expires_at)
        values (code,$1,v.id,is_test,expiry);
      return jsonb_build_object('code',code,'expiresAt',expiry);
    when 'revoke' then
      update workshop_exam_private.rooms r set expires_at=clock_timestamp()
        where r.exam=$1 and r.test=is_test and r.expires_at>clock_timestamp();
      return '{}'::jsonb;
    when 'status' then
      select jsonb_build_object('code',r.code,'expiresAt',r.expires_at) into info
        from workshop_exam_private.rooms r where r.exam=$1 and r.test=is_test and r.expires_at>clock_timestamp()
        order by r.expires_at desc limit 1;
      return jsonb_build_object('version',v.id,'approvedAt',v.approved_at,'material',v.material,'room',info);
    when 'list' then
      select coalesce(jsonb_agg(jsonb_build_object(
        'id',row_data.id,'room',row_data.room,'version',row_data.version,'name',row_data.name,'class',row_data.class,
        'mode',row_data.mode,'started',row_data.started,'deadline',row_data.deadline,'finished',row_data.finished,
        'reason',row_data.reason,'lateSync',row_data.late_sync,'answers',row_data.answers,'events',row_data.events,
        'grading',row_data.grading,'revision',row_data.revision) order by row_data.started desc),'[]'::jsonb)
        into result
        from (select t.* from workshop_exam_private.attempts t
          join workshop_exam_private.rooms r on r.code=t.room
          where r.exam=$1 and r.test=is_test and (t.finished is not null or t.deadline<=clock_timestamp())
          and (nullif(payload->>'room','') is null or r.code=payload->>'room')
          order by t.started desc,t.id limit 50 offset greatest(0,coalesce((payload->>'offset')::int,0))) row_data;
      return jsonb_build_object('records',result,'versions',coalesce((
        select jsonb_object_agg(rel.id,rel.material) from workshop_exam_private.releases rel
        where rel.exam=$1 and rel.id in (select (x->>'version')::bigint from jsonb_array_elements(result) x)
      ),'{}'::jsonb));
    when 'grade' then
      select t.* into a from workshop_exam_private.attempts t
        join workshop_exam_private.rooms r on r.code=t.room
        where r.exam=$1 and t.id=(payload->>'id')::uuid for update of t;
      if not found or a.finished is null then
        raise sqlstate 'PT409' using message='A dolgozat végleges beküldése még nem érkezett meg.';
      end if;
      if a.revision is distinct from (payload->>'revision')::int then
        raise sqlstate 'PT409' using message='A pontozás közben megváltozott. Frissítsd az eredménytáblát.';
      end if;
      select r.* into v from workshop_exam_private.releases r where r.id=a.version;
      points := payload->'points';
      if jsonb_typeof(points) is distinct from 'object' then raise sqlstate 'PT400' using message='Hiányzik a pontozás.'; end if;
      total_score := 0;
      for q in select value from jsonb_array_elements(v.material->'items') loop
        mark := points->(q->>'id');
        if jsonb_typeof(mark->'score') is distinct from 'number'
          or (mark->>'score')::numeric not between 0 and (q->>'max')::numeric
          or length(coalesce(mark->>'note',''))>1500 then
          raise sqlstate 'PT400' using message='Érvénytelen vagy hiányzó tanári pont.';
        end if;
        total_score := total_score+(mark->>'score')::numeric;
      end loop;
      if length(coalesce(payload->>'note',''))>2000 then raise sqlstate 'PT400' using message='Túl hosszú a tanári megjegyzés.'; end if;
      update workshop_exam_private.attempts set revision=a.revision+1,
        grading=jsonb_build_object('points',points,'note',payload->>'note','at',clock_timestamp(),'by',auth.uid(),
          'score',total_score,'percent',total_score,'grade',workshop_exam_private.grade_band(a.mode,total_score))
        where id=a.id returning grading into result;
      return jsonb_build_object('revision',a.revision+1,'grading',result);
    else raise sqlstate 'PT400' using message='Ismeretlen tanári művelet.';
  end case;
end $$;

create function public.workshop_exam_check(exam text, code text)
returns boolean language sql set search_path = '' as $$
  select workshop_exam_private.check_code(exam,code)
$$;
create function public.workshop_exam_start(exam text, code text, token uuid, student_name text, class_name text, category text)
returns jsonb language sql set search_path = '' as $$
  select workshop_exam_private.start(exam,code,token,student_name,class_name,category)
$$;
create function public.workshop_exam_sync(token uuid, changes jsonb, finish text)
returns jsonb language sql set search_path = '' as $$
  select workshop_exam_private.sync(token,changes,finish)
$$;
create function public.workshop_exam_teacher(exam text, command text, payload jsonb)
returns jsonb language sql set search_path = '' as $$
  select workshop_exam_private.teacher(exam,command,payload)
$$;

revoke all on all functions in schema workshop_exam_private from public, anon, authenticated;
revoke all on function public.workshop_exam_check(text,text),
  public.workshop_exam_start(text,text,uuid,text,text,text),public.workshop_exam_sync(uuid,jsonb,text),
  public.workshop_exam_teacher(text,text,jsonb) from public, anon, authenticated;
grant execute on function workshop_exam_private.check_code(text,text),public.workshop_exam_check(text,text),
  workshop_exam_private.start(text,text,uuid,text,text,text),public.workshop_exam_start(text,text,uuid,text,text,text),
  workshop_exam_private.sync(uuid,jsonb,text),public.workshop_exam_sync(uuid,jsonb,text) to anon, authenticated;
grant execute on function workshop_exam_private.teacher(text,text,jsonb),public.workshop_exam_teacher(text,text,jsonb) to authenticated;
