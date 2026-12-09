create or replace function felevi7_private.start_code_valid(start_code text, test_run boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  supplied_code text := upper(regexp_replace(left(coalesce(start_code,''),32), '[[:space:]-]', '', 'g'));
  authorized_code felevi7_private.start_codes%rowtype;
begin
  if test_run is null or supplied_code !~ '^[23456789A-HJ-NP-Z]{8}$' then
    return false;
  end if;
  select c.* into authorized_code from felevi7_private.start_codes c
    where c.is_test=test_run for share;
  return found
    and authorized_code.expires_at > clock_timestamp()
    and authorized_code.code_hash = sha256(convert_to(supplied_code, 'UTF8'));
end $$;

create or replace function public.felevi7_check_start_code(start_code text, test_run boolean)
returns boolean language sql set search_path = '' as $$
  select felevi7_private.start_code_valid(start_code, test_run)
$$;

create or replace function felevi7_private.start_with_code(
  attempt_id uuid, student_name text, class_name text, student_mode text, start_code text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  material jsonb;
  is_test_run boolean := lower(regexp_replace(coalesce(class_name,''), '[[:space:].]', '', 'g')) = 'próba';
begin
  if not exists (select 1 from felevi7_private.attempts a where a.id=attempt_id)
    and felevi7_private.start_code_valid(start_code, is_test_run) is distinct from true then
    raise sqlstate 'PT403' using message = 'A kezdőkód hibás vagy lejárt. Kérd el az aktuális kódot a tanártól.';
  end if;
  select m.material into material from felevi7_private.exam_material m where m.version=3;
  if not found then
    raise sqlstate 'PT503' using message = 'A feladatsor átmenetileg nem indítható.';
  end if;
  return felevi7_private.begin_attempt(attempt_id, student_name, class_name, student_mode)
    || jsonb_build_object('material', material);
end $$;

revoke all on function felevi7_private.start_code_valid(text,boolean),
  public.felevi7_check_start_code(text,boolean) from public, anon, authenticated;
grant execute on function felevi7_private.start_code_valid(text,boolean),
  public.felevi7_check_start_code(text,boolean) to anon, authenticated;
