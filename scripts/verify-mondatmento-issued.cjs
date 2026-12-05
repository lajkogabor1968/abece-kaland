'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'digitalis-tanulomuhely/mondatmento.html','utf8');
const src=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(js=>js.includes('function mmIssueResult'));
const queuePath=process.argv[3];
const queue=queuePath?new Set(JSON.parse(fs.readFileSync(queuePath,'utf8')).texts):null;
function open(mode){
 const map={},storage=[],spoken=[];
 let usable=true,mediaFails=false;
 class Node{
  constructor(t){this.tagName=t.toLowerCase();this.nodes=[];this._text='';this.value='';this.hidden=false;this.disabled=false;this.className='';this.classList={add:c=>{this.className+=' '+c}};}
  set textContent(t){this._text=String(t);this.nodes=[];}
  get textContent(){return this._text+this.nodes.map(x=>x.textContent).join('');}
  set id(x){map[x]=this;}
  append(...x){this.nodes.push(...x);}
  replaceChildren(...x){this.nodes=x;}
  querySelectorAll(q){const tags=q.split(',');return this.nodes.flatMap(x=>[...(tags.includes(x.tagName)?[x]:[]),...x.querySelectorAll(q)]);}
  setAttribute(){}
  scrollIntoView(){}
  focus(){}
  remove(){}
  after(){}
  addEventListener(){}
  click(){assert(!this.disabled&&!this.hidden,'Inactive button: '+this._text);this.onclick?.();}
 }
 for(const id of ['screen','nk-next-mission','xp','count','progress','acc','mm-game','map','reset','nk-study','warmups','nk-study-done','mm-storage-note'])map[id]=new Node('div');
 const document={getElementById:id=>map[id],createElement:t=>new Node(t),addEventListener(){},body:new Node('body')};
 const window={addEventListener(){},MuhelyAudio:{
  clipFor:({text})=>usable&&(!queue||queue.has(text))?'sample.mp3':null,
  cancel(){},
  speak:({text,rate,onend,onerror})=>{spoken.push({text,rate});if(mediaFails)onerror();else onend();}
 }};
 const ctx=vm.createContext({document,window,URLSearchParams,location:{search:'?diak=1&mode='+mode},localStorage:{getItem:()=>null,setItem:(...v)=>storage.push(v)},DTMClasswork:{evaluate:x=>x,text:()=>'Minta',panel(){}},confirm:()=>true});
 vm.runInContext(src,ctx);
 const evalJs=t=>vm.runInContext(t,ctx);
 const controls=tag=>map.screen.querySelectorAll(tag);
 const choose=name=>{const b=controls('button').find(x=>x._text===name&&!x.hidden&&!x.disabled);assert(b,'Missing '+name+' from '+map.screen.textContent.slice(0,250));b.click();};
 return {map,storage,evalJs,controls,choose,spoken,
  audioOptions:(enabled, fails=false)=>{usable=enabled;mediaFails=fails;}};
}
const normalize=t=>t.replace(/[□…]/g," hiány ").normalize('NFC').replace(/\s+/gu,' ').trim();
function listen(r,t,slow=false){
 r.choose(slow?'Lassabban':'🔊 Meghallgatom');
 assert.deepEqual(r.spoken.at(-1),{text:normalize(t),rate:slow?.75:1});
}
for(const mode of ['normal','btmn','sni']){
 const r=open(mode), {choose,evalJs,controls}=r;
 for(const [i,answer] of ['A','kedd','Bodri','?','!'].entries()){
  const captured=evalJs('mmIssued.gate.at(-1)');
  assert(captured.options.includes(answer));assert.equal(captured.id,'K'+(i+1));
  assert.deepEqual([...captured.options],controls('button').filter(b=>captured.options.includes(b._text)).map(b=>b._text));
  const gatePhrases=[
   ['A mondat elején nagybetű áll. Mi hiányzik? … róka alszik.','A róka alszik.'],
   ['A napok nevét a mondat belsejében kisbetűvel írjuk. Mi hiányzik? Ma … van.','Ma kedd van.'],
   ['A nevet nagybetűvel kezdjük. Mi hiányzik? A kutyám neve … .','A kutyám neve Bodri.'],
   ['Ha kérdezünk, kérdőjel kerül a mondat végére. Mi hiányzik? Hol van a kulcs …','Hol van a kulcs?'],
   ['Ha megkérsz valakit valamire, gyakran felkiáltójelet írunk. Mi hiányzik? Add ide a kulcsot …','Add ide a kulcsot!']
  ];
  listen(r,gatePhrases[i][0]);
  choose(answer);listen(r,gatePhrases[i][1],mode==='sni');choose(i===4?'Kinyitom a kaput →':'Mutasd a következőt →');
 }
 choose('🦊 Megkeresem!');
 function doTasks(group,qty){
  let score=0,first=0;
  for(let n=0;n<qty;n++){
   const captured=evalJs('mmIssued.'+group+'.at(-1)');
   const q=evalJs('stages[st.i].rows[st.j+(st.extra?quota(st.i):0)]');
   assert.equal(captured.question,q.q);
   assert.equal(captured.id,evalJs('(st.i+1)+"."+(st.j+(st.extra?quota(st.i):0)+1)'));
   const question=evalJs('stages[st.i].tip')+' '+(q.context||'')+' '+q.q;
   listen(r,question);
   if(captured.format==='input'){
    assert.equal(captured.options,null);
    if(n%2===0){
     choose('Segítség: válaszlehetőségek');
     assert.deepEqual([...captured.hints],controls('button').filter(b=>q.o.includes(b._text)).map(b=>b._text));
     choose(q.a);score+=5;
    }else{
     controls('input')[0].value=q.a;choose('Ellenőrzés');score+=10;first++;
    }
   }else{
    assert.deepEqual([...captured.options],controls('button').filter(b=>q.o.includes(b._text)).map(b=>b._text)); 
    if(mode==='sni')assert(captured.options.length<=2);
    choose(q.a);score+=10;first++;
   }
   listen(r,q.f,mode==='sni');
   choose('Tovább az ösvényen →');
  }
  assert.equal(evalJs('st.xp'),score);assert.equal(evalJs('st.first'),first);
  assert.equal(evalJs('mmIssued.'+group+'.length'),qty);
 }
 doTasks('core',16);
 const result=r.map.screen.textContent;
 assert(result.includes('Megmutatom a kapott feladatokat')&&result.includes('Órai feladatok · 16')&&result.includes('Tudáskapu · 5'));
 assert(!result.includes('Szorgalmi feladatok ·'));assert.equal(r.storage.length,0);
 choose('Extra – szorgalmi pályák – további 64 próba');
 doTasks('extra',64);
 assert(r.map.screen.textContent.includes('Szorgalmi feladatok · 64'));
 assert(r.map.screen.textContent.includes('Órai feladatok · 16'));
 assert.equal(r.storage.length,0);
 assert.equal(evalJs('mmIssued.core.some(row=>"answer" in row||"grade" in row)'),false);
 const revision=evalJs('mmIssuedRevision()');assert.match(revision,/^[0-9A-F]{8}$/);
}
const missing=open('normal');
missing.audioOptions(false);
missing.choose('🔊 Meghallgatom');
assert.match(missing.map.screen.textContent,/felvétel most nem elérhető/);
assert.equal(missing.spoken.length,0);
missing.audioOptions(true,true);
missing.choose('🔊 Meghallgatom');
assert.match(missing.map.screen.textContent,/Nem sikerült lejátszani/);
missing.audioOptions(true);
listen(missing,'A mondat elején nagybetű áll. Mi hiányzik? … róka alszik.',true);
const repair=open('normal');
for(const [i,answer] of ['A','kedd','Bodri','?','!'].entries()){
 repair.choose(answer);repair.choose(i===4?'Kinyitom a kaput →':'Mutasd a következőt →');
}
repair.choose('🦊 Megkeresem!');
const firstPrompt=repair.evalJs('stages[0].tip+" "+stages[0].rows[0].q');
repair.choose('a');listen(repair,firstPrompt);
repair.choose('a');listen(repair,'Helyesen: A sün elbújt.');
repair.choose('A');assert.equal(repair.evalJs('st.xp'),5);
console.log('PASS: approved audio lookup, given prompts/models, slow playback, load failure and retry.');
console.log('PASS: all three modes; 5 gate + 16 core + 64 optional tasks each, displayed option order matches, scores unchanged, no student storage');
