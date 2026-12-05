'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'digitalis-tanulomuhely/nyelvtan-munkafuzet-7.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const flat=e=>[e,...e.children.flatMap(flat)];
class El{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(){this.children=[];}
 setAttribute(key,v){this.attrs[key]=v;}
 focus(){}
 scrollIntoView(){}
}
function start(mode,group){
 const root=new El('section'), course=new El('a'),writes=[],played=[];
 const context=vm.createContext({
  window:{addEventListener(){},MuhelyAudio:{cancel(){},clipFor:u=>u.text?'sample.mp3':null,speak:u=>{played.push(u);u.onstart();}}},location:{search:'?mode='+mode},URLSearchParams,confirm:()=>true,
  document:{getElementById:id=>id==='app'?root:course,createElement:n=>new El(n)},
  localStorage:{getItem:()=>null,setItem:(...args)=>writes.push(args)}
 });
 vm.runInContext(script,context);
 const ev=s=>vm.runInContext(s,context);
 const click=(label,parent=root)=>{const b=flat(parent).find(n=>n.tag==='button'&&n.textContent===label);assert(b&&!b.disabled,label);b.onclick();};
 ev('intro('+group+')');click('Indul a küldetés');
 const tasks=ev('BOOK['+group+'].items');
 function verifyTask(i,runOrder=i){
  const task=tasks[i],block=flat(root).find(n=>n.className===(task.type==='pick'?'choices':'row tokens'));
  const opts=block.children.map(n=>n.textContent);
  const x=ev('run.issued['+runOrder+']');
  assert.equal(x.ask,task.ask);
  assert.equal(x.id,'7MF-'+(group+1)+'-'+(i+1));
  assert.equal(x.scene,task.scene||(task.type==='mark'?task.parts.join(' ')+'.':''));
  assert.equal(x.tip,mode==='normal'?'Kérésre':'Kezdettől látható');
  assert.deepEqual(Array.from(x.options),opts);
  return {task,block,opts};
 }
 function correct(task,block){
  if(task.type==='pick')click(task.answers.find(([,bad])=>!bad)[0],block);
  else{
   for(const idx of task.key)click(task.parts[idx],block);
   click('Ellenőrzés');
  }
 }
 return {root,click,ev,writes,tasks,verifyTask,correct,played};
}
let total=0;
for(const mode of ['normal','btmn','sni'])for(let group=0;group<5;group++){
 const p=start(mode,group);assert.equal(p.tasks.length,6);
 for(let i=0;i<6;i++){
  const {task,block,opts}=p.verifyTask(i);
  if(task.type==='pick')assert.equal(opts.length,mode==='sni'?2:3);
  if(task.type==='build')assert.equal(opts.length,task.parts.length-(mode==='sni'?1:0));
  if(task.type==='mark')assert.equal(opts.length,task.parts.length);
  p.correct(task,block);p.click(i===5?'Eredmény':'Következő próba →');total++;
 }
 assert.equal(p.ev('run.correct'),6);
 const ds=flat(p.root).find(n=>n.className==='issued-summary');
 assert.equal(ds.children[0].textContent,'Megmutatom a kapott feladatokat');
 const list=ds.children.find(n=>n.className==='issued-list');
 assert.equal(list.children.length,6);
 for(let i=0;i<6;i++)assert.equal(list.children[i].children[0].textContent,p.tasks[i].ask);
 assert(p.writes.every(x=>x[0]==='dtm-nyelvtan7-mf-tamogatas-v1'&&x[1]===mode));
}
const audible=start('sni',0);
audible.click('🔊 Feladat felolvasása');
assert.equal(audible.played[0].rate,.85);
assert(audible.played[0].text.includes(audible.tasks[0].ask));
const first=audible.verifyTask(0);
audible.click(first.task.answers[1][0],first.block);
audible.click('🔊 Magyarázat meghallgatása');
assert.equal(audible.played[1].text,first.task.answers[1][1]);
const p=start('normal',0);
const {task,block,opts}=p.verifyTask(0);
p.click('Tippet kérek');p.click(task.answers[1][0],block);p.click('Újra megpróbálom');
assert.deepEqual(Array.from(p.ev('run.issued[0].options')),opts);
p.correct(task,flat(p.root).find(n=>n.className==='choices'));p.click('Következő próba →');
for(let i=1;i<6;i++){const {task,block}=p.verifyTask(i);p.correct(task,block);p.click(i===5?'Eredmény':'Következő próba →');}
assert.equal(p.ev('run.correct'),5);
p.click('Újra a nehéz feladatok');
const replay=p.verifyTask(0,0);p.correct(replay.task,replay.block);p.click('Eredmény');
assert.equal(p.ev('run.issued.length'),1);assert.equal(p.ev('run.review'),true);
console.log('PASS: '+total+' real displayed task snapshots, three modes, five units, retry and unchanged score.');
