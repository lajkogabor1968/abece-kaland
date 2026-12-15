-- Isolated vocabulary-exam extension; existing exams remain unchanged.
create table if not exists workshop_exam_private.word_rooms (
 code text primary key references workshop_exam_private.rooms(code) on delete cascade,
 targets jsonb not null default '[]'::jsonb,
 minutes integer not null check(minutes between 5 and 45),
 owner_id uuid not null
);
alter table workshop_exam_private.word_rooms enable row level security;
revoke all on workshop_exam_private.word_rooms from public,anon,authenticated;
create table if not exists workshop_exam_private.word_drafts (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null, title text not null,
 draft jsonb not null, updated timestamptz not null default clock_timestamp()
);
alter table workshop_exam_private.word_drafts enable row level security;
revoke all on workshop_exam_private.word_drafts from public,anon,authenticated;
create or replace function workshop_exam_private.word_attempt_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare w workshop_exam_private.word_rooms%rowtype;
begin
 select * into w from workshop_exam_private.word_rooms where code=new.room;
 if not found then return new; end if;
 if jsonb_array_length(w.targets)>0 and not exists(
 select 1 from jsonb_array_elements(w.targets) t
 where lower(btrim(regexp_replace(t->>'name','[[:space:]]+',' ','g')))=lower(new.name)
 and lower(regexp_replace(t->>'class','[[:space:].]','','g'))=lower(regexp_replace(new.class,'[[:space:].]','','g'))
 ) then raise sqlstate 'PT403' using message='Ez a kezdőkód másik tanulóhoz tartozik.'; end if;
 new.deadline:=new.started+make_interval(mins=>w.minutes);
 return new;
end $$;
revoke all on function workshop_exam_private.word_attempt_guard() from public,anon,authenticated;
drop trigger if exists word_attempt_guard on workshop_exam_private.attempts;
create trigger word_attempt_guard before insert on workshop_exam_private.attempts
for each row execute function workshop_exam_private.word_attempt_guard();
create or replace function workshop_exam_private.word_teacher(command text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); did uuid; d workshop_exam_private.word_drafts%rowtype;
 v bigint; c text; entropy bytea; expires timestamptz; targets jsonb; mins integer; grp text; mat jsonb;
 is_test boolean:=coalesce((payload->>'test')::boolean,false);
begin
 if uid is null or public.is_workshop_teacher() is distinct from true then raise sqlstate 'PT403' using message='Tanári jogosultság szükséges.'; end if;
 case command
 when 'drafts' then
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'title',title,'draft',draft,'updated',updated) order by updated desc) from workshop_exam_private.word_drafts where owner_id=uid),'[]'::jsonb);
 when 'save_draft' then
 mat:=payload->'draft';
 if jsonb_typeof(mat) is distinct from 'object' or octet_length(mat::text)>250000 or length(btrim(coalesce(mat->>'title',''))) not between 1 and 200 then raise sqlstate 'PT400' using message='Érvénytelen piszkozat.'; end if;
 did:=nullif(payload->>'id','')::uuid;
 if did is null then insert into workshop_exam_private.word_drafts(owner_id,title,draft) values(uid,mat->>'title',mat) returning id into did;
 else update workshop_exam_private.word_drafts set title=mat->>'title',draft=mat,updated=clock_timestamp() where id=did and owner_id=uid;
 if not found then raise sqlstate 'PT404' using message='Piszkozat nem található.'; end if; end if;
 return jsonb_build_object('id',did);
 when 'issue_word' then
 mat:=payload->'material';
 perform workshop_exam_private.validate_material(mat);
 grp:=nullif(lower(btrim(regexp_replace(coalesce(payload->>'group',''),'[[:space:]]+',' ','g'))),'');
 if grp ~ '^[0-9]{1,2}[ ./_-]*[a-z]$' then grp:=regexp_replace(grp,'^([0-9]{1,2})[ ./_-]*([a-z])$','\1.\2'); end if;
 if (grp is null and not is_test) or length(grp)>64 then raise sqlstate 'PT400' using message='Add meg a csoportot.'; end if;
 targets:=coalesce(payload->'targets','[]'::jsonb); mins:=coalesce((payload->>'minutes')::integer,15);
 if jsonb_typeof(targets) is distinct from 'array' or jsonb_array_length(targets)>60 or mins not between 5 and 45 or exists(select 1 from jsonb_array_elements(targets) t where length(btrim(coalesce(t->>'name',''))) not between 1 and 120 or length(btrim(coalesce(t->>'class',''))) not between 1 and 32) then raise sqlstate 'PT400' using message='Ellenőrizd a címzetteket és a munkaidőt.'; end if;
 insert into workshop_exam_private.releases(exam,material,approved_at,approved_by) values('angol-szodolgozat',mat,clock_timestamp(),uid) returning id into v;
 expires:=clock_timestamp()+interval '10 minutes';
 entropy:=decode(replace(gen_random_uuid()::text,'-',''),'hex');
 select string_agg(substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ',(get_byte(entropy,i)&31)+1,1),'' order by i) into c from unnest(array[0,1,2,3,4,5,7,9]) as p(i);
 insert into workshop_exam_private.rooms(code,exam,version,test,expires_at,group_name) values(c,'angol-szodolgozat',v,is_test,expires,grp);
 insert into workshop_exam_private.word_rooms(code,targets,minutes,owner_id) values(c,targets,mins,uid);
 return jsonb_build_object('code',c,'expiresAt',expires,'group',grp,'version',v);
 when 'rooms' then
 return coalesce((select jsonb_agg(jsonb_build_object('code',r.code,'expiresAt',r.expires_at,'group',r.group_name,'targets',w.targets,'title',v.material->>'title','minutes',w.minutes) order by r.expires_at desc) from workshop_exam_private.word_rooms w join workshop_exam_private.rooms r on r.code=w.code join workshop_exam_private.releases v on v.id=r.version where w.owner_id=uid and r.test=is_test and r.expires_at>clock_timestamp()),'[]'::jsonb);
 when 'revoke_word' then
 update workshop_exam_private.rooms r set expires_at=clock_timestamp() from workshop_exam_private.word_rooms w where r.code=w.code and w.owner_id=uid and r.code=payload->>'code'; return '{}'::jsonb;
 else raise sqlstate 'PT400' using message='Ismeretlen művelet.';
 end case;
end $$;
revoke all on function workshop_exam_private.word_teacher(text,jsonb) from public,anon,authenticated;
grant execute on function workshop_exam_private.word_teacher(text,jsonb) to authenticated;
create or replace function public.word_exam_teacher(command text,payload jsonb) returns jsonb language sql security invoker set search_path='' as $$ select workshop_exam_private.word_teacher(command,payload) $$;
revoke all on function public.word_exam_teacher(text,jsonb) from public,anon,authenticated;
grant execute on function public.word_exam_teacher(text,jsonb) to authenticated;
