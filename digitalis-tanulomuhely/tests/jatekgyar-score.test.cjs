// Futtatás: node digitalis-tanulomuhely/tests/jatekgyar-score.test.cjs
// A tényleges beágyazott programkód fut szimulált DOM-mal és helyi tárolóval; nem böngészős vagy szerveres teszt.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/../jatekgyar.html','utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const storeKey='dtm-jatekgyar-results-v1';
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
const make=(legacy=[],deny=false,student=false)=>{
 const ids={};for(const m of html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"/g))ids[m[2]]=new El(m[1]);
 Object.assign(ids.level,{value:'normal'});ids.mode.value='mole';ids.limit.value='10';ids.lang.value='hu-HU';
 const body=new El('body');const document={getElementById:id=>ids[id],createElement:t=>new El(t),createTextNode:t=>{let e=new El('#text');e.textContent=t;return e},body};
 const storage=new Map([[storeKey,JSON.stringify(legacy)]]);let blob;
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(deny&&k===storeKey)throw Error('quota');storage.set(k,v)}};
 let timerId=0,timers=new Map();const context={document,localStorage,location:{hash:student?'#j='+Buffer.from(JSON.stringify({t:'Próba',raw:'egy|one|two|three\nkettő|two|one|three\nhárom|three|one|two\nnégy|four|one|two\nöt|five|one|two\nhat|six|one|two\nhét|seven|one|two\nnyolc|eight|one|two\nkilenc|nine|one|two\ntíz|ten|one|two'})).toString('base64url'):'',href:'http://example.test/jatekgyar.html'},console,alert:m=>{throw Error(m)},navigator:{},setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id),setInterval:()=>1,clearInterval(){},matchMedia:()=>({matches:true}),TextEncoder,TextDecoder,atob,btoa,Blob:class{constructor(parts){blob=parts.join('')}},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}}};
 context.window=context;vm.createContext(context);vm.runInContext('Math.random=()=>0.999999',context);vm.runInContext(code,context,{filename:'jatekgyar.html inline script'});
 const $=id=>ids[id], buttons=()=> $('area').querySelectorAll('button'), tap=t=>{const x=buttons().find(b=>b.textContent===t);assert.ok(x,'button '+t);x.click()};
 return {$,tap,buttons,runTimers:()=>{const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn())},results:()=>JSON.parse(storage.get(storeKey)),csv:()=>{$('historycsv').click();return blob},oneCSV:()=>{$('download').click();return blob}};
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
console.log(count+' test cases passed (actual inline script, simulated DOM, no browser or server).');
