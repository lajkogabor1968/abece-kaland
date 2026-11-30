// Classroom admission endpoint. No answer keys, roster, PIN or service credential is returned.
const origin='https://lajkogabor1968.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey, authorization, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
Deno.serve(async(req:Request)=>{
 if(req.headers.get('origin')!==origin)return reply({status:'denied'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({status:'denied'},405);
 try{
  const body=await req.text();if(body.length>512)return reply({status:'denied'},400);
  const v=JSON.parse(body),mission=v?.mission,student=v?.student,code=v?.code??null;
  if(typeof mission!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(mission)||typeof student!=='string'||!/^[A-Z0-9-]{6,24}$/.test(student)||!/[A-Z0-9]/.test(student)||(code!==null&&(typeof code!=='string'||!/^\d{4}$/.test(code))))return reply({status:'denied'},400);
  const base=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!base||!key)return reply({status:'unavailable'},503);
  const res=await fetch(base+'/rest/v1/rpc/iro5_exam_admit',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_mission:mission,p_student:student,p_code:code})});
  if(!res.ok)return reply({status:'unavailable'},503);
  const d=await res.json();if(!['denied','closed','code_required','open','limited','admitted'].includes(d?.status))return reply({status:'unavailable'},503);
  if(d.status==='admitted'||d.status==='open')return reply({status:d.status,activity:d.activity,lesson_no:d.lesson_no,class_label:d.class_label,...(d.status==='admitted'?{token:d.token}:{})});
  return reply({status:d.status});
 }catch{return reply({status:'unavailable'},503);}
});