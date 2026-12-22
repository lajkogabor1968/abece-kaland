// Futtatás: node digitalis-tanulomuhely/tests/jatekgyar-score.test.cjs
// A tényleges beágyazott programkód fut szimulált DOM-mal és helyi tárolóval; nem böngészős vagy szerveres teszt.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../jatekgyar.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const storeKey='dtm-jatekgyar-results-v1';
const classworkSource=fs.readFileSync(__dirname+'/../orai-ertekeles.js','utf8');
class El{
 constructor(tag='div'){this.tagName=tag.toLowerCase();this.children=[];this.dataset={};this.style={};this.hidden=false;this.disabled=false;this.value='';this._text='';this.listeners={};this.classes=new Set();this.classList={add:(...a)=>a.forEach(x=>this.classes.add(x)),remove:(...a)=>a.forEach(x=>this.classes.delete(x)),toggle:(x,v)=>v?this.classes.add(x):this.classes.delete(x)}}
 set textContent(v){this._text=String(v);this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 appendChild(c){this.children.push(c);c.parent=this;return c}
 append(...c){c.forEach(x=>this.appendChild(x))}
 replaceChildren(...c){this._text='';this.children=[];this.append(...c)}
 querySelectorAll(s){const tags=s.split(',');return this.children.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(s)])}
 setAttribute(k,v){this[k]=String(v)}
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
 click(){if(!this.disabled){if(this.onclick)this.onclick();for(const f of this.listeners.click||[])f()}}
 contains(x){return this===x||this.children.some(c=>c.contains(x))}
 focus(){}
 scrollIntoView(){}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
}
let runSequence=0;
const make=(legacy=[],deny=false,student=false,opts={})=>{
 const ids={};for(const m of html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"/g))ids[m[2]]=new El(m[1]);
 Object.assign(ids.level,{value:'normal'});ids.mode.value='mole';ids.limit.value='10';ids.lang.value='hu-HU';
 const body=new El('body');const document={getElementById:id=>ids[id],createElement:t=>new El(t),createTextNode:t=>{let e=new El('#text');e.textContent=t;return e},body};
 const storage=opts.storage||new Map([[storeKey,JSON.stringify(legacy)]]);let blob;
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if((deny&&k===storeKey)||(opts.denyDraft&&k.startsWith('dtm-jatekgyar-draft-v1:')))throw Error('quota');storage.set(k,v)}};
 let timerId=0,timers=new Map();const context={crypto:{randomUUID:()=> 'test-'+(++runSequence)},document,localStorage,location:{hash:student?'#j='+Buffer.from(JSON.stringify({t:opts.title||'Próba',raw:opts.raw||'egy|one|two|three\nkettő|two|one|three\nhárom|three|one|two\nnégy|four|one|two\nöt|five|one|two\nhat|six|one|two\nhét|seven|one|two\nnyolc|eight|one|two\nkilenc|nine|one|two\ntíz|ten|one|two'})).toString('base64url'):'',href:'http://example.test/jatekgyar.html'},console,alert:m=>{throw Error(m)},navigator:{},setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id),setInterval:()=>1,clearInterval(){},matchMedia:()=>({matches:true}),TextEncoder,TextDecoder,atob,btoa,Blob:class{constructor(parts){blob=parts.join('')}},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}}};
 context.window=context;vm.createContext(context);if(!opts.noAssessment&&html.includes('src="./orai-ertekeles.js"'))vm.runInContext(classworkSource,context,{filename:'orai-ertekeles.js'});vm.runInContext('Math.random=()=>'+(opts.random??0.999999),context);vm.runInContext(code,context,{filename:'jatekgyar.html inline script'});
 const $=id=>ids[id], buttons=()=> $('area').querySelectorAll('button'), tap=t=>{const x=buttons().find(b=>b.textContent===t);assert.ok(x,'button '+t);x.click()};
 return {$,tap,buttons,storage,draft:()=>[...storage.entries()].filter(([k,v])=>k.startsWith('dtm-jatekgyar-draft-v1:')&&v!=='null').map(([k,v])=>[k,JSON.parse(v)]),runTimers:()=>{const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn())},results:()=>JSON.parse(storage.get(storeKey)),csv:()=>{$('historycsv').click();return blob},oneCSV:()=>{$('download').click();return blob}};
};
const parseRow=line=>line.match(/"(?:[^"]|"")*"/g).map(s=>s.slice(1,-1).replace(/""/g,'"'));
const parseCSV=s=>s.split('\r\n').map(parseRow);
let count=0;
function check(name,fn){fn();count++;console.log('PASS',name)}
for(const level of ['normal','btmn','sni']){
 for(const [known,student] of [[10,false],[4,true],[0,true]]){
  check(level+' flash '+known+'/10 '+(student?'shared link':'teacher'),()=>{
   const h=make([],false,student),{$,tap}=h;$('mode').value='flash';$('level').value=level;$('start').click();
   assert.equal($('score').textContent,'Önértékelés – tudtam: 0 / 10 · Teljesítve: 0 / 10 (0%)');
   for(let j=0;j<10;j++){tap('Kártya megfordítása');tap(j<known?'Tudtam ✓':'Még gyakorlom');assert.match($('score').textContent,/Önértékelés/);assert.ok(!$('score').textContent.includes('Pont:'));assert.ok($('score').textContent.includes('tudtam: '+Math.min(j+1,known)+' / 10'));assert.ok($('score').textContent.includes('Teljesítve: '+(j+1)+' / 10'));$('continue').click()}
   assert.equal($('result').hidden,false);const row=h.results()[0];assert.equal(row.metric,'self');assert.equal(row.score,null);assert.equal(row.max,null);assert.equal(row.percent,null);assert.equal(row.selfKnown,known);assert.equal(row.selfTotal,10);assert.equal(row.errors.length,10-known);assert.ok($('summary').textContent.includes('nem önálló tudásmérés'));assert.equal($('retry').disabled,known===10);
   const r=parseCSV(h.oneCSV())[1];assert.deepEqual(r.slice(4,7),['','','']);assert.deepEqual(r.slice(10,12),[String(known),'10']);
   if(known!==10){$('retry').click();assert.ok($('score').textContent.includes('tudtam: 0 / '+(10-known)));tap('Kártya megfordítása');tap('Tudtam ✓');}
  });
 }
 check(level+' quiz 1 wrong 9 correct',()=>{
  const h=make(),{$,buttons}=h;$('mode').value='quiz';$('level').value=level;$('start').click();
  const answers={'könyv':'book','kutya':'dog','iskola':'school','ablak':'window','boldog':'happy','olvasni':'read','barát':'friend','reggeli':'breakfast','utazni':'travel','mindig':'always'};
  for(let j=0;j<10;j++){const a=answers[$('prompt').textContent];assert.ok(a);const b=buttons().find(x=>j===0?x.textContent!==a:x.textContent===a);assert.ok(b);b.click();$('continue').click()}
  const r=h.results()[0];assert.equal(r.score,90);assert.equal(r.max,100);assert.equal(r.percent,90);assert.equal(r.errors.length,1);assert.equal(r.metric,'answer');assert.deepEqual(parseCSV(h.oneCSV())[1].slice(4,7),['90','100','90']);
 });
 check(level+' memory: mismatch then all pairs found',()=>{
  const h=make(),{$,buttons,tap}=h;$('mode').value='memory';$('level').value=level;$('start').click();const n=({normal:6,btmn:4,sni:3})[level];
  assert.equal(buttons().length,2*n);assert.match($('score').textContent,/Játékpont: 0/);
  buttons()[0].click();buttons()[2].click();
  if(level==='sni')tap('Tovább – kártyák visszafordítása');else h.runTimers();
  assert.equal(buttons()[0].textContent,'?');assert.equal(buttons()[2].textContent,'?');
  for(let j=0;j<n;j++){buttons()[2*j].click();buttons()[2*j+1].click()}
  const r=h.results()[0];assert.equal(r.metric,'game');assert.equal(r.score,10*(n-2));assert.equal(r.max,10*n);assert.equal(r.moves,n+1);assert.equal(r.errors.length,2);
  assert.ok($('summary').textContent.includes('játékpont'));const row=parseCSV(h.oneCSV())[1];assert.deepEqual(row.slice(4,7),['','','']);assert.deepEqual(row.slice(12,14),[String(10*(n-2)),String(10*n)]);
 });
 check(level+' open match: wrong then correct pairs',()=>{
  const h=make(),{$,buttons}=h;$('mode').value='match';$('level').value=level;$('start').click();const n=({normal:6,btmn:4,sni:3})[level];
  assert.equal(buttons().length,2*n);buttons()[0].click();buttons()[n+1].click();
  for(let j=0;j<n;j++){buttons()[j].click();buttons()[n+j].click()}
  const r=h.results()[0];assert.equal(r.metric,'answer');assert.equal(r.score,10*(n-1));assert.equal(r.max,10*n);assert.equal(r.moves,n+1);assert.equal(r.errors.length,1);
  assert.deepEqual(parseCSV(h.oneCSV())[1].slice(4,6),[String(10*(n-1)),String(10*n)]);
 });
}
check('legacy flash and memory history export, no storage rewrite',()=>{
 const legacy=[{date:'old',topic:'t',mode:'flash',level:'normal',score:40,max:100,percent:40,moves:'',errors:[]},{date:'old',topic:'t',mode:'memory',level:'sni',score:10,max:30,percent:33,moves:5,errors:[]},{date:'old',topic:'t',mode:'quiz',level:'btmn',score:80,max:100,percent:80,moves:'',errors:[]}];
 const h=make(legacy);const [,f,m,q]=parseCSV(h.csv());assert.deepEqual(f.slice(4,7),['','','']);assert.deepEqual(f.slice(10,12),['4','10']);assert.deepEqual(m.slice(4,7),['','','']);assert.deepEqual(m.slice(12,15),['10','30','33']);assert.deepEqual(q.slice(4,7),['80','100','80']);assert.deepEqual(h.results(),legacy);
});
check('flash storage failure retains CSV',()=>{
 const h=make([],true,true),{$,tap}=h;$('mode').value='flash';$('start').click();for(let j=0;j<10;j++){tap('Kártya megfordítása');tap('Tudtam ✓');$('continue').click()}assert.ok($('summary').textContent.includes('A helyi mentés sikertelen'));assert.equal(h.results().length,0);assert.deepEqual(parseCSV(h.oneCSV())[1].slice(10,12),['10','10']);
});
// Reloads create a fresh program context and share only localStorage.
const start=(h,mode,level)=>{h.$('mode').value=mode;h.$('level').value=level;h.$('start').click();assert.equal(h.$('play').hidden,false)};
const reopen=(h,student=false,random=0.15)=>make([],false,student,{storage:h.storage,random});
const result=(h,completed,total,score)=>{const r=h.results().at(-1);assert.equal(r.completed,completed);assert.equal(r.total,total);assert.equal(r.score,score);assert.equal(r.partial,completed<total);return r};
function answerRight(h,mode,a){
 if(mode==='quiz'||mode==='balloon')h.buttons().find(b=>b.textContent===a).click();
 else if(mode==='mole')h.buttons().find(b=>b.dataset.value===a).click();
 else if(mode==='type'){h.$('area').querySelectorAll('input')[0].value=a;h.tap('Ellenőrzés')}
 else if(mode==='tf'){const claim=h.$('prompt').textContent.split(' → ').at(-1);h.tap(claim===a?'Igaz':'Hamis')}
 else if(mode==='flash'){h.tap('Kártya megfordítása');h.tap('Tudtam ✓')}
 else if(mode==='letters'||mode==='sentence'){for(const piece of mode==='letters'?Array.from(a):a.split(' ')){h.buttons().find(b=>!b.disabled&&b.textContent===(piece===' '?'␣':piece)).click()}h.tap('Ellenőrzés')}
}
for(const level of ['normal','btmn','sni']){
 for(const mode of ['quiz','balloon','mole','type','tf','flash','letters','sentence']){
  check(level+' '+mode+' answer, reload, resume, partial close',()=>{
   let h=make();
   if(mode==='sentence'){h.$('title').value='Mondatok';h.$('bank').value='egy|I read books|I see books|I read comics\nkettő|You read books|You see books|You read comics\nhárom|We read books|We see books|We read comics';h.$('save').click()}
   start(h,mode,level);
   const [[key,d]]=h.draft(),a=d.queue[0].a,total=d.queue.length;
   answerRight(h,mode,a);assert.equal(h.draft()[0][1].completed,1);
   // Reload immediately after answering, without tapping Next.
   h=reopen(h);assert.equal(h.$('draft-panel').hidden,false);assert.equal(h.$('start').disabled,true);h.$('resume-draft').click();
   assert.ok(h.$('prompt').textContent.startsWith(d.queue[1].q));assert.equal(h.$('play').hidden,false);
   assert.equal(h.draft()[0][1].completed,1);assert.deepEqual(h.draft()[0][1].queue,d.queue);assert.equal(h.draft()[0][1].id,d.id);
   // Another correct reply; use the explicit pause then continue.
   answerRight(h,mode,d.queue[1].a);h.$('stop').click();assert.equal(h.$('setup').hidden,false);assert.match(h.$('draft-info').textContent,/2 \/ /);
   h.$('close-draft').click();const r=result(h,2,total,mode==='flash'?null:20);assert.equal(r.max,mode==='flash'?null:total*10);assert.equal(r.selfKnown,mode==='flash'?2:null);assert.match(h.$('summary').textContent,/Részben teljesített/);assert.doesNotMatch(h.$('mistakes').textContent,/Minden válasz helyes/);
   assert.deepEqual(parseCSV(h.oneCSV())[1].slice(-3),['2',String(total),'részben teljesített']);assert.equal(JSON.parse(h.storage.get(key)),null);
   h=reopen(h);assert.equal(h.$('draft-panel').hidden,true);assert.equal(h.results().length,1);
  });
 }
 for(const game of ['memory','match']){
  check(level+' '+game+' matched layout, mistakes and points survive reload',()=>{
   let h=make();start(h,game,level);const d0=h.draft()[0][1],n=d0.queue.length;
   if(game==='memory'){h.buttons()[0].click();h.buttons()[1].click();h.buttons()[2].click();h.buttons()[4].click()}
   else{h.buttons()[0].click();h.buttons()[n].click();h.buttons()[1].click();h.buttons()[n+2].click()}
   const d=h.draft()[0][1];assert.equal(d.completed,1);assert.equal(d.score,10);assert.equal(d.moves,2);
   h=reopen(h);h.$('resume-draft').click();assert.equal(h.draft()[0][1].moves,2);assert.deepEqual(h.draft()[0][1].errors,d.errors);
   assert.deepEqual(h.draft()[0][1].deck,d.deck);assert.deepEqual(h.draft()[0][1].order,d.order);
   assert.equal(h.buttons()[0].disabled,true);assert.equal(h.buttons()[game==='memory'?1:n].disabled,true);
   for(let j=1;j<n;j++){h.buttons()[game==='memory'?2*j:j].click();h.buttons()[game==='memory'?2*j+1:n+j].click()}
   const row=result(h,n,n,(n-(game==='memory'?2:1))*10);assert.equal(row.errors.length,game==='memory'?2:1);assert.equal(row.moves,n+1);
   assert.equal(h.draft().length,0);
  });
 }
}
check('shared student link reload, wrong answer retained and final result not duplicated',()=>{
 let h=make([],false,true);start(h,'quiz','normal');const d=h.draft()[0][1];h.buttons().find(b=>b.textContent!==d.queue[0].a).click();
 h=reopen(h,true);assert.equal(h.$('draft-panel').hidden,false);h.$('resume-draft').click();assert.equal(h.draft()[0][1].errors.length,1);
 for(let j=1;j<10;j++){answerRight(h,'quiz',d.queue[j].a);if(j<9)h.$('continue').click()}
 const [k,complete]=h.draft()[0];assert.equal(complete.completed,10);
 h=reopen(h,true);h.$('resume-draft').click();result(h,10,10,90);assert.equal(h.results().length,1);
 // Simulate interruption after committing a result, before clearing the checkpoint.
 h.storage.set(k,JSON.stringify(complete));h=reopen(h,true);assert.equal(h.$('draft-panel').hidden,true);assert.equal(h.results().length,1);
});
check('draft write failure: visible warning, same-page pause and partial result',()=>{
 let h=make([],false,false,{denyDraft:true});start(h,'quiz','sni');answerRight(h,'quiz','book');assert.match(h.$('draft-status').textContent,/Nem sikerült tartósan menteni/);
 h.$('stop').click();assert.match(h.$('draft-info').textContent,/csak ezen a megnyitott oldalon/);h.$('resume-draft').click();
 h.$('close-play').click();result(h,1,10,10);
});
check('different question bank does not overwrite paused game',()=>{
 let h=make();start(h,'quiz','normal');answerRight(h,'quiz','book');h.$('stop').click();const old=h.draft()[0];
 h.$('grammar').click();assert.equal(h.$('draft-panel').hidden,true);start(h,'quiz','normal');h.$('stop').click();assert.equal(h.draft().length,2);
 h.$('sample').click();assert.equal(h.$('draft-panel').hidden,false);h.$('resume-draft').click();assert.equal(h.draft().find(([k])=>k===old[0])[1].completed,1);
});
check('zero-answer closure does not claim success or change denominator',()=>{
 let h=make();start(h,'quiz','normal');h.$('close-play').click();const r=result(h,0,10,0);assert.equal(r.max,100);assert.equal(r.percent,0);assert.match(h.$('summary').textContent,/0 \/ 10/);assert.doesNotMatch(h.$('mistakes').textContent,/Minden válasz helyes/);
});
check('unanswered question retains selected task and true/false claim on reload',()=>{
 let h=make();start(h,'tf','normal');const prompt=h.$('prompt').textContent;h=reopen(h);h.$('resume-draft').click();assert.equal(h.$('prompt').textContent,prompt);
});
// A javítás külön gyakorlási kör; a korábbi első próbás eredményt nem írja felül.
const wrongQuiz=h=>{const a=h.draft()[0][1].queue[h.draft()[0][1].completed].a;const b=h.buttons().find(b=>b.textContent!==a);assert.ok(b);b.click()};
for(const level of ['normal','btmn','sni']){
 check(level+' new grammar examples, fixed original, resume with separate score',()=>{
  let h=make();h.$('grammar').click();start(h,'quiz',level);const originalQueue=h.draft()[0][1].queue;
  wrongQuiz(h);h.$('continue').click();wrongQuiz(h);h.$('close-play').click();const original=h.results()[0];assert.equal(original.score,0);assert.equal(original.max,60);assert.equal(original.completed,2);assert.equal(h.$('transfer').hidden,false);assert.match(h.$('transfer-info').textContent,/2 új példa/);
  h.$('transfer').click();let d=h.draft()[0][1];assert.equal(d.mode,'quiz');assert.equal(d.level,level);assert.equal(d.practice.kind,'transfer');assert.equal(d.practice.source,original.runId);assert.equal(d.queue.length,2);assert.deepEqual(d.queue.map(q=>q.a),['A macska','rajzol']);assert.ok(d.queue.every(q=>!originalQueue.some(old=>old.q===q.q)));assert.match(h.$('practice-label').textContent,/külön gyakorlási eredmény/);assert.equal(h.buttons().length,level==='sni'?2:3);
  answerRight(h,'quiz',d.queue[0].a);h=reopen(h);assert.match(h.$('draft-info').textContent,/Gyakorlás új példákon/);h.$('resume-draft').click();assert.equal(h.draft()[0][1].score,10);assert.equal(h.draft()[0][1].practice.source,original.runId);assert.equal(h.$('prompt').textContent,d.queue[1].q);
  answerRight(h,'quiz',d.queue[1].a);h.$('continue').click();const [a,b]=h.results();assert.deepEqual(a,original);assert.equal(b.score,20);assert.equal(b.max,20);assert.equal(b.practice.kind,'transfer');assert.equal(b.practice.source,a.runId);assert.match(h.$('summary').textContent,/első játék pontszáma változatlan/);assert.equal(h.$('transfer').hidden,true);
  const [header,r1,r2]=parseCSV(h.csv());const k=header.indexOf('Gyakorlási kör'),source=header.indexOf('Kiinduló játék azonosítója');assert.ok(k>0);assert.equal(r1[k],'Első játék');assert.equal(r2[k],'Gyakorlás új példákon');assert.equal(r2[source],original.runId);
 });
 check(level+' english flash uncertainty leads to new untimed quiz, not self score',()=>{
  const h=make();start(h,'flash',level);h.tap('Kártya megfordítása');h.tap('Még gyakorlom');h.$('close-play').click();const original=h.results()[0];assert.equal(original.metric,'self');h.$('transfer').click();const d=h.draft()[0][1];assert.equal(d.mode,'quiz');assert.match(d.queue[0].q,/shelf/);assert.equal(d.queue[0].a,'book');assert.equal(h.buttons().length,level==='normal'?4:level==='btmn'?3:2);assert.equal(h.$('clock').textContent,'');answerRight(h,'quiz','book');h.$('continue').click();assert.equal(h.results()[1].metric,'answer');assert.equal(h.results()[1].score,10);assert.equal(h.results()[1].practice.kind,'transfer');assert.deepEqual(h.results()[0],original);
 });
}
for(const [bank,total] of [['sample',10],['grammar',6]]){
 check(bank+' all built-in new examples visible to teacher and distinct',()=>{
  const h=make();h.$(bank).click();assert.match(h.$('transfer-preview').textContent,new RegExp(total+' / '+total+' különálló új példa'));start(h,'quiz','normal');const originals=h.draft()[0][1].queue;
  for(let i=0;i<total;i++){wrongQuiz(h);h.$('continue').click()}
  h.$('transfer').click();const v=h.draft()[0][1].queue;assert.equal(v.length,total);assert.equal(new Set(v.map(q=>q.q)).size,total);for(const q of v){assert.ok(!originals.some(o=>o.q===q.q));assert.ok(q.d.length>=2);assert.ok(!q.d.includes(q.a));assert.ok(q.explanation);assert.ok(h.$('transfer-preview').textContent.includes(q.q));answerRight(h,'quiz',q.a);h.$('continue').click()}
  assert.equal(h.results()[1].score,10*total);assert.equal(h.results()[0].score,0);
 });
}
const custom='Mennyi 2+3?|5|4|6|Magyarázat: Összeadás.|Új példa: Mennyi 3+4?|Új megoldás: 7|Új téves: 6|Új téves: 8|Új magyarázat: 3+4=7.\nMennyi 1+1?|2|1|3';
check('custom TSV shared student link: one new example, one unchanged fallback, reload',()=>{
 let h=make([],false,true,{raw:custom.replace(/\|/g,'\t'),title:'Számolás'});start(h,'quiz','normal');wrongQuiz(h);h.$('continue').click();wrongQuiz(h);h.$('continue').click();const initial=h.results()[0];assert.match(h.$('transfer-info').textContent,/1 új példa a\(z\) 2/);h.$('transfer').click();let d=h.draft()[0][1];assert.equal(d.queue.length,1);assert.equal(d.queue[0].q,'Mennyi 3+4?');assert.equal(d.queue[0].a,'7');assert.deepEqual(d.queue[0].d,['6','8']);assert.equal(d.queue[0].explanation,'3+4=7.');
 h=make([],false,true,{storage:h.storage,raw:custom.replace(/\|/g,'\t'),title:'Számolás'});h.$('resume-draft').click();assert.equal(h.$('prompt').textContent,'Mennyi 3+4?');answerRight(h,'quiz','7');assert.match(h.$('feedback').textContent,/3\+4=7/);h.$('continue').click();assert.deepEqual(h.results()[0],initial);assert.equal(h.results()[1].score,10);
});
check('custom bank no variants: no false new examples, repeat marked separately',()=>{
 const h=make([],false,true);start(h,'quiz','sni');const q=h.draft()[0][1].queue[0];wrongQuiz(h);h.$('close-play').click();const old=h.results()[0];assert.equal(h.$('transfer').hidden,true);assert.match(h.$('transfer-info').textContent,/nincs külön új példa/);h.$('retry').click();const d=h.draft()[0][1];assert.equal(d.practice.kind,'repeat');assert.equal(d.practice.source,old.runId);assert.equal(d.queue[0].q,q.q);answerRight(h,'quiz',q.a);h.$('continue').click();assert.deepEqual(h.results()[0],old);assert.equal(h.results()[1].score,10);assert.equal(h.results()[1].practice.kind,'repeat');
});
check('invalid authored new examples rejected, including same prompt, same answer, missing fields, duplicate prompts',()=>{
 const h=make();const invalid=[
 'a|b|c|Új példa: a|Új megoldás: e|Új téves: z\nx|y|z',
 'a|b|c|Új példa: x|Új megoldás: e|Új téves: z\nx|y|z',
 'a|b|c|Új példa: d|Új megoldás: e|Új téves: e\nx|y|z',
 'a|b|c|Új példa: d|Új megoldás: e\nx|y|z',
 'a|b|c|Új megoldás: e|Új téves: z\nx|y|z',
 'a|b|c|Új példa: d|Új megoldás: e|Új téves: z\nx|y|z|Új példa: d|Új megoldás: q|Új téves: p'];
 for(const row of invalid){h.$('bank').value=row;h.$('save').click();assert.equal(h.$('validation').className,'error');assert.match(h.$('validation').textContent,/új példa|új példához/);assert.match(h.$('transfer-preview').textContent,/nem érvényes/)}
});
check('custom new example overrides built-in, original explanation preserved',()=>{
 const h=make();h.$('bank').value='könyv|book|chair|Magyarázat: Régi példa.|Új példa: A ___ has pages. (A könyvnek lapjai vannak.)|Új megoldás: book|Új téves: pen\nablak|window|door';h.$('save').click();assert.equal(h.$('validation').className,'');assert.match(h.$('transfer-preview').textContent,/has pages/);assert.doesNotMatch(h.$('transfer-preview').textContent,/on the shelf/);start(h,'quiz','normal');wrongQuiz(h);assert.match(h.$('feedback').textContent,/Régi példa/);h.$('close-play').click();h.$('transfer').click();assert.match(h.$('prompt').textContent,/has pages/);assert.equal(h.buttons().length,2);
});
// A valódi közös DTMClasswork modul fut a szimulált böngészőkörnyezetben.
function bankOf(h,n){h.$('title').value='Ponthatárpróba '+n;h.$('bank').value=Array.from({length:n},(_,i)=>'Feladat '+(i+1)+'?|Helyes '+(i+1)+'|Téves A|Téves B').join('\n');h.$('save').click();h.$('limit').value='0'}
function solvePrefix(h,n){for(let j=0;j<n;j++){answerRight(h,'quiz',h.draft()[0][1].queue[j].a);if(j<n-1)h.$('continue').click()}}
const scales={normal:[31,51,76,91],btmn:[19,46,71,91],sni:[15,41,71,91]};
for(const [level,thresholds] of Object.entries(scales)){
 for(const [idx,threshold] of thresholds.entries()){
  for(const n of [threshold-1,threshold])check(level+' threshold '+threshold+'% at '+n+'%',()=>{
   const h=make();bankOf(h,100);start(h,'quiz',level);solvePrefix(h,n);h.$('close-play').click();const r=h.results()[0],g=n===threshold?idx+2:idx+1;assert.equal(r.assessment.grade,g);assert.deepEqual(r.assessment.thresholds,[0,...thresholds]);assert.equal(r.assessment.percent,n);assert.equal(r.assessment.total,100);assert.equal(r.assessment.done,n);assert.equal(r.assessment.max,1000);assert.equal(r.score,10*n);assert.match(h.$('grade-panel').textContent,new RegExp('Javasolt jegy: '+g));assert.match(h.$('grade-panel').textContent,/A végső érdemjegyről a tanár dönt/);assert.match(h.$('grade-panel').textContent,/Az el nem végzett kötelező feladatok 0 pontot érnek/);const [header,row]=parseCSV(h.oneCSV());assert.equal(row[header.indexOf('Javasolt jegy')],String(g));assert.equal(row[header.indexOf('Alkalmazott alsó ponthatár (%)')],String([0,...thresholds][g-1]));assert.equal(row[header.indexOf('Következő jegy alsó ponthatára (%)')],g===5?'':String(thresholds[g-1]));assert.equal(row[header.indexOf('Jegy indoklása')],r.assessment.reason);assert.equal(row[header.indexOf('Válaszpont maximum')],'1000');assert.equal(row[header.indexOf('Válaszpont százalék')],String(n));
  });
 }
}
for(const [level,n,correct,g,display] of [['normal',13,4,1,'30,76'],['btmn',24,11,2,'45,83'],['sni',22,9,2,'40,9']])check(level+' fractional percentage must not round up to next grade',()=>{
 let h=make();bankOf(h,n);start(h,'quiz',level);solvePrefix(h,correct);assert.match(h.$('live-assessment').textContent,new RegExp('Jelenlegi jegyjavaslat: '+g));h.$('stop').click();h=reopen(h);h.$('close-draft').click();const r=h.results()[0];assert.equal(r.assessment.grade,g);assert.equal(r.assessment.percent,100*correct/n);assert.equal(r.assessment.percentText,display);assert.match(h.$('summary').textContent,new RegExp(display+'%'));assert.equal(r.max,10*n);const [header,row]=parseCSV(h.oneCSV());assert.equal(row[header.indexOf('Válaszpont százalék')],display);
});
check('no grade for memory, self assessment, transfer or repeat; original grade retained',()=>{
 for(const mode of ['memory','flash']){const h=make();start(h,mode,'normal');h.$('close-play').click();const r=h.results()[0];assert.equal(r.assessment,null);assert.doesNotMatch(h.$('grade-panel').textContent,/Javasolt jegy:/);const [head,row]=parseCSV(h.oneCSV());assert.equal(row[head.indexOf('Javasolt jegy')],'')}
 for(const action of ['transfer','retry']){const h=make();start(h,'quiz','btmn');wrongQuiz(h);h.$('close-play').click();const r=h.results()[0];assert.equal(r.assessment.grade,1);h.$(action).click();const q=h.draft()[0][1].queue[0];answerRight(h,'quiz',q.a);h.$('continue').click();assert.deepEqual(h.results()[0],r);assert.equal(h.results()[1].assessment,null);assert.match(h.$('grade-panel').textContent,/nincs új jegyjavaslat/);const [head,row]=parseCSV(h.oneCSV());assert.equal(row[head.indexOf('Javasolt jegy')],'')}
});
check('missing evaluator: scoring, partial closure and CSV survive without guessed grade',()=>{
 const h=make([],false,false,{noAssessment:true});start(h,'quiz','normal');answerRight(h,'quiz','book');assert.match(h.$('live-assessment').textContent,/nem érhető el/);h.$('close-play').click();const r=h.results()[0];assert.equal(r.score,10);assert.equal(r.assessment,null);assert.match(h.$('grade-panel').textContent,/jegyjavaslat nincs/);const [head,row]=parseCSV(h.oneCSV());assert.equal(row[head.indexOf('Javasolt jegy')],'');assert.equal(row[head.indexOf('Válaszpont')],'10');
});
check('legacy unknown retry status draft: no retroactive grade, even after second reload',()=>{
 let h=make();start(h,'quiz','normal');answerRight(h,'quiz','book');const [key,d]=h.draft()[0];delete d.practice;delete d.firstRoundKnown;h.storage.set(key,JSON.stringify(d));h=reopen(h);h.$('resume-draft').click();assert.match(h.$('live-assessment').textContent,/nem azonosítható biztosan/);assert.equal(h.draft()[0][1].firstRoundKnown,false);h=reopen(h);h.$('close-draft').click();assert.equal(h.results()[0].assessment,null);assert.equal(h.results()[0].score,10);
});
check('legacy history CSV has blank grade without rewriting old data',()=>{
 const old={date:'old',topic:'t',mode:'quiz',level:'normal',score:80,max:100,percent:80,moves:'',errors:[]};const h=make([old]);const [head,row]=parseCSV(h.csv());assert.equal(row[head.indexOf('Javasolt jegy')],'');assert.match(row[head.indexOf('Jegyjavaslat állapota')],/Korábbi/);assert.deepEqual(h.results(),[old]);
});
console.log(count+' test cases passed (actual inline script and shared evaluator, simulated DOM, no browser or server).');
