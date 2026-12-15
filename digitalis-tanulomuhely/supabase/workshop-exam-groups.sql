-- The teacher assigns stable group labels to codes. Original class strings and attempts stay unchanged.
alter table workshop_exam_private.rooms add column if not exists group_name text;
create index if not exists workshop_exam_rooms_group on workshop_exam_private.rooms(group_name,test) where group_name is not null;
CREATE OR REPLACE FUNCTION workshop_exam_private.teacher(exam text, command text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v workshop_exam_private.releases%rowtype;
  a workshop_exam_private.attempts%rowtype;
  q jsonb; points jsonb; mark jsonb; info jsonb; result jsonb;
  code text; expiry timestamptz; total_score numeric; group_label text;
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
  group_label := nullif(lower(btrim(regexp_replace(coalesce(payload->>'group',''),'[[:space:]]+',' ','g'))),'');
  if group_label ~ '^[0-9]{1,2}[ ./_-]*[a-z]$' then
    group_label := regexp_replace(group_label,'^([0-9]{1,2})[ ./_-]*([a-z])$','\1.\2');
  end if;
  if group_label is not null and length(group_label)>64 then
    raise sqlstate 'PT400' using message='A csoportnév legfeljebb 64 karakter.';
  end if;
  if command='group_list' and group_label is null then
    raise sqlstate 'PT400' using message='Válassz csoportot.';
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
      insert into workshop_exam_private.rooms(code,exam,version,test,expires_at,group_name)
        values (code,$1,v.id,is_test,expiry,group_label);
      return jsonb_build_object('code',code,'expiresAt',expiry,'group',group_label);
    when 'revoke' then
      update workshop_exam_private.rooms r set expires_at=clock_timestamp()
        where r.exam=$1 and r.test=is_test and r.expires_at>clock_timestamp();
      return '{}'::jsonb;
    when 'status' then
      select jsonb_build_object('code',r.code,'expiresAt',r.expires_at,'group',r.group_name) into info
        from workshop_exam_private.rooms r where r.exam=$1 and r.test=is_test and r.expires_at>clock_timestamp()
        order by r.expires_at desc limit 1;
      return jsonb_build_object('version',v.id,'approvedAt',v.approved_at,'material',v.material,'room',info);
    when 'groups' then
      select coalesce(jsonb_agg(g.group_name order by g.group_name),'[]'::jsonb)
        into result from (select distinct r.group_name from workshop_exam_private.rooms r
          where r.test=is_test and r.group_name is not null) g;
      return jsonb_build_object('groups',result);
    when 'list', 'group_list' then
      select coalesce(jsonb_agg(jsonb_build_object(
        'id',row_data.id,'room',row_data.room,'version',row_data.version,'name',row_data.name,'class',row_data.class,'exam',row_data.exam_slug,'group',row_data.group_name,
        'mode',row_data.mode,'started',row_data.started,'deadline',row_data.deadline,'finished',row_data.finished,
        'reason',row_data.reason,'lateSync',row_data.late_sync,'answers',row_data.answers,'events',row_data.events,
        'grading',row_data.grading,'revision',row_data.revision) order by row_data.started desc),'[]'::jsonb)
        into result
        from (select t.*,r.exam as exam_slug,r.group_name from workshop_exam_private.attempts t
          join workshop_exam_private.rooms r on r.code=t.room
          where (($2='list' and r.exam=$1) or ($2='group_list' and r.group_name=group_label)) and r.test=is_test and (t.finished is not null or t.deadline<=clock_timestamp())
          and (nullif(payload->>'room','') is null or r.code=payload->>'room')
          order by t.started desc,t.id limit 50 offset greatest(0,coalesce((payload->>'offset')::int,0))) row_data;
      return jsonb_build_object('records',result,'versions',coalesce((
        select jsonb_object_agg(rel.id,rel.material) from workshop_exam_private.releases rel
        where rel.id in (select (x->>'version')::bigint from jsonb_array_elements(result) x)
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
          'score',total_score,'percent',total_score,'grade',case when v.exam='angol-szodolgozat' and a.mode='Normál' and total_score>=30 and total_score<31 then 2 else workshop_exam_private.grade_band(a.mode,total_score) end)
        where id=a.id returning grading into result;
      return jsonb_build_object('revision',a.revision+1,'grading',result);
    else raise sqlstate 'PT400' using message='Ismeretlen tanári művelet.';
  end case;
end $function$;
