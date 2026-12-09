create table if not exists felevi7_private.exam_material (
  version integer primary key references felevi7_private.rubric(version),
  material jsonb not null check (jsonb_typeof(material) = 'object')
);
alter table felevi7_private.exam_material enable row level security;
revoke all on felevi7_private.exam_material from public, anon, authenticated;

create table if not exists felevi7_private.start_codes (
  is_test boolean primary key,
  code_hash bytea not null,
  expires_at timestamptz not null
);
alter table felevi7_private.start_codes enable row level security;
revoke all on felevi7_private.start_codes from public, anon, authenticated;

create or replace function felevi7_private.manage_start_code(command text, test_run boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  entropy bytea;
  code text;
  expires timestamptz;
begin
  if auth.uid() is null or public.is_workshop_teacher() is distinct from true then
    raise sqlstate 'PT403' using message = 'Kezdőkódot csak a jogosult tanár kezelhet.';
  end if;
  if command is null or command not in ('status','issue','revoke') or test_run is null then
    raise sqlstate 'PT400' using message = 'Érvénytelen kódművelet.';
  end if;

  if command = 'issue' then
    -- Skip the bytes containing the UUID version and variant bits.
    entropy := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    select string_agg(substr(alphabet, (get_byte(entropy, position) & 31) + 1, 1), '' order by position)
      into code from unnest(array[0,1,2,3,4,5,7,9]) as p(position);
    expires := clock_timestamp() + interval '10 minutes';
    insert into felevi7_private.start_codes(is_test, code_hash, expires_at)
      values (test_run, sha256(convert_to(code, 'UTF8')), expires)
      on conflict (is_test) do update set code_hash=excluded.code_hash, expires_at=excluded.expires_at;
  elsif command = 'revoke' then
    delete from felevi7_private.start_codes where is_test = test_run;
  else
    select c.expires_at into expires from felevi7_private.start_codes c
      where c.is_test = test_run and c.expires_at > clock_timestamp();
  end if;

  return jsonb_build_object('expires_at', expires, 'code',
    case when code is not null then substr(code,1,4)||'-'||substr(code,5) end);
end $$;

create or replace function felevi7_private.start_with_code(
  attempt_id uuid, student_name text, class_name text, student_mode text, start_code text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  material jsonb;
  is_test_run boolean := lower(regexp_replace(coalesce(class_name,''), '[[:space:].]', '', 'g')) = 'próba';
  supplied_code text := upper(regexp_replace(left(coalesce(start_code,''),32), '[[:space:]-]', '', 'g'));
  authorized_code felevi7_private.start_codes%rowtype;
begin
  select m.material into material from felevi7_private.exam_material m where m.version=3;
  if not found then
    raise sqlstate 'PT503' using message = 'A feladatsor átmenetileg nem indítható.';
  end if;
  -- An existing attempt can fetch the same material again with its private
  -- attempt UUID and original identity. begin_attempt verifies both.
  if not exists (select 1 from felevi7_private.attempts a where a.id=attempt_id) then
    if supplied_code !~ '^[23456789A-HJ-NP-Z]{8}$' then
      raise sqlstate 'PT403' using message = 'A kezdőkód hibás vagy lejárt. Kérd el az aktuális kódot a tanártól.';
    end if;
    select c.* into authorized_code from felevi7_private.start_codes c
      where c.is_test=is_test_run for share;
    if not found or authorized_code.expires_at <= clock_timestamp()
      or authorized_code.code_hash <> sha256(convert_to(supplied_code, 'UTF8')) then
      raise sqlstate 'PT403' using message = 'A kezdőkód hibás vagy lejárt. Kérd el az aktuális kódot a tanártól.';
    end if;
  end if;
  return felevi7_private.begin_attempt(attempt_id, student_name, class_name, student_mode)
    || jsonb_build_object('material', material);
end $$;

create or replace function public.felevi7_manage_start_code(command text, test_run boolean)
returns jsonb language sql set search_path = '' as $$
  select felevi7_private.manage_start_code(command, test_run)
$$;
create or replace function public.felevi7_start(
  attempt_id uuid, student_name text, class_name text, student_mode text, start_code text
) returns jsonb language sql set search_path = '' as $$
  select felevi7_private.start_with_code(attempt_id, student_name, class_name, student_mode, start_code)
$$;

revoke all on function felevi7_private.manage_start_code(text,boolean),
  public.felevi7_manage_start_code(text,boolean),
  felevi7_private.start_with_code(uuid,text,text,text,text),
  public.felevi7_start(uuid,text,text,text,text)
  from public, anon, authenticated;
grant execute on function felevi7_private.manage_start_code(text,boolean),
  public.felevi7_manage_start_code(text,boolean) to authenticated;
grant execute on function felevi7_private.start_with_code(uuid,text,text,text,text),
  public.felevi7_start(uuid,text,text,text,text) to anon, authenticated;

-- Disable the superseded code-free RPC, including calls from cached clients.
revoke all on function public.felevi7_begin(uuid,text,text,text),
  felevi7_private.begin_attempt(uuid,text,text,text) from public, anon, authenticated;
