// Idempotent coded-exam submission; returns only a status, never another student's result.
const origin='https://lajkogabor1968.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey, authorization, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
const reply=(status,http=200)=>new Response(JSON.stringify({status}),{status:http,headers});
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
function equalResult(row,p){
 return ['id','mission_id','student_code','class_label','activity','lesson_no','score','total','page_leaves'].every(k=>row[k]===p[k])&&JSON.stringify(row.question_results??null)===JSON.stringify(p.question_results??null);
}
Deno.serve(async req=>{
 if(req.headers.get('origin')!==origin)return reply('denied',403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply('denied',405);
 try{
  const raw=await req.text();if(raw.length>110000)return reply('invalid',400);
  const v=JSON.parse(raw);
  if(!v||!uuid(v.id)||!uuid(v.mission_id)||!uuid(v.admission_token)||typeof v.student_code!=='string'||!/^[A-Z0-9-]{6,24}$/.test(v.student_code)||!/[A-Z0-9]/.test(v.student_code)||typeof v.class_label!=='string'||v.class_label.length>20||!v.class_label.trim()||!['jv_chapter_test','jv_final_test'].includes(v.activity)||!Number.isInteger(v.lesson_no)||(v.activity==='jv_chapter_test'?(v.lesson_no<1||v.lesson_no>27):v.lesson_no!==0)||!Number.isInteger(v.total)||v.total<1||v.total>100||!Number.isInteger(v.score)||v.score<0||v.score>v.total||!Number.isInteger(v.page_leaves)||v.page_leaves<0||v.page_leaves>10000||!Array.isArray(v.question_results)||v.question_results.length!==v.total||v.question_results.some(q=>!Array.isArray(q)||q.length!==3||typeof q[0]!=='string'||!q[0].trim()||typeof q[1]!=='string'||!q[1].trim()||!['correct','wrong','unknown'].includes(q[2]))||v.question_results.filter(q=>q[2]==='correct').length!==v.score)return reply('invalid',400);
  const p={id:v.id,mission_id:v.mission_id,admission_token:v.admission_token,student_code:v.student_code,class_label:v.class_label,activity:v.activity,lesson_no:v.lesson_no,score:v.score,total:v.total,page_leaves:v.page_leaves,question_results:v.question_results};
  const base=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!base||!key)return reply('unavailable',503);
  const h={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
  async function rows(table,query){const res=await fetch(base+'/rest/v1/'+table+'?'+new URLSearchParams(query),{headers:h});if(!res.ok)throw Error('lookup');const a=await res.json();if(!Array.isArray(a))throw Error('invalid');return a;}
  const admission=await rows('irodalom5_exam_admissions',{select:'expires_at',token:'eq.'+p.admission_token,mission_id:'eq.'+p.mission_id,student_code:'eq.'+p.student_code,limit:'1'});
  if(admission.length!==1)return reply('denied',403);
  // Check exact match even after the start token expires, to recover a lost receipt.
  async function receipt(){const a=await rows('irodalom5_results',{select:'id,mission_id,student_code,class_label,activity,lesson_no,score,total,page_leaves,question_results',id:'eq.'+p.id,mission_id:'eq.'+p.mission_id,student_code:'eq.'+p.student_code,limit:'1'});return a.length?(equalResult(a[0],p)?'sent':'conflict'):null;}
  const prior=await receipt();if(prior)return reply(prior);
  if(Date.parse(admission[0].expires_at)<=Date.now())return reply('expired');
  const res=await fetch(base+'/rest/v1/irodalom5_results',{method:'POST',headers:{...h,Prefer:'return=minimal'},body:JSON.stringify(p)});
  if(res.ok)return reply('sent');
  if(res.status===409||res.status===403){const after=await receipt();if(after)return reply(after);return reply(res.status===409?'conflict':'denied');}
  if(res.status===400)return reply('invalid');
  return reply('unavailable',503);
 }catch{return reply('unavailable',503);}
});