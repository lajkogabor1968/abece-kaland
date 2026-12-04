const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(process.argv[2]||'digitalis-tanulomuhely/olvasaskaland.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
let assertions=0;
function make(url,voice=true){
 let doc,spoken=0;
 class Node {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.attributes={};this.hidden=false;this.disabled=false;this.value='';this._text='';this.className='';
   this.classList={add:(cls)=>{this.className+=' '+cls},toggle:(cls,on)=>{let a=this.className.split(' ').filter(x=>x&&x!==cls);if(on)a.push(cls);this.className=a.join(' ')}};
  }
  set textContent(s){this._text=String(s);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
  get firstElementChild(){return this.children[0];}
  append(...list){for(const x of list){if(x.parent)x.remove();this.children.push(x);x.parent=this;}}
  remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
  replaceChildren(...list){for(const n of this.children)n.parent=null;this.children=[];this._text='';this.append(...list);}
  setAttribute(k,v){this.attributes[k]=String(v);}
  addEventListener(k,f){this['on'+k]=f;}
  focus(){doc.activeElement=this}
  scrollIntoView(){}
  querySelectorAll(tag){return this.children.flatMap(x=>[...(x.tagName===tag.toUpperCase()?[x]:[]),...x.querySelectorAll(tag)]);}
  click(){assert(!this.disabled,'Click on disabled '+this.textContent);this.onclick?.();}
 }
 const app=new Node('div');
 doc={getElementById:()=>app,querySelector:()=>null,createElement:n=>new Node(n),addEventListener(){}};
 const synth={cancel(){},getVoices(){return [{lang:'hu-HU'}]},speak(){spoken++},addEventListener(){}};
 const speak=voice?{speechSynthesis:synth,SpeechSynthesisUtterance:class{constructor(t){this.text=t}}}:{};
 const ctx=vm.createContext({document:doc,window:speak,...speak,URLSearchParams,location:{search:url},confirm:()=>true,localStorage:{getItem:()=>null},queueMicrotask});
 vm.runInContext(script,ctx);const expr=x=>vm.runInContext(x,ctx);
 const b=name=>{let v=app.querySelectorAll('button').find(b=>typeof name==='string'?b.textContent===name:name.test(b.textContent));assert(v,'No button '+name+' in '+app.textContent.slice(0,320));return v;}; const click=name=>b(name).click();
 const expect=term=>{assert(app.textContent.includes(term),'Missing '+term);assertions++};
 return {app,ctx,expr,b,click,expect,spoken:()=>spoken};
}
for(const g of [5,6,7,8])for(const mode of ['normal','btmn','sni']){
 let x=make('?osztaly='+g+'&ut=tanora&tamogatas='+mode);
 x.expect(g+'. osztály');x.expect('Indul az olvasókaland');assert.doesNotMatch(x.app.textContent,/45 perces|Óraterv|Becsült beosztás/i);x.expect('4 nyomozójáték');
 x.click('▶ Indul az olvasókaland');
 assert.equal(x.expr('rcLessonMode'),mode);
 assert.equal(x.expr('tasks.length'),28);assert.equal(x.expr('new Set(tasks.map(t=>t.title)).size'),5);
 assert.equal(x.expr('tasks.filter(t=>t.game).length'),4);
 assert.equal(x.expr('tasks.filter(t=>t.model).length'),4);
 if(mode==='sni')assert.equal(x.app.querySelectorAll('p').find(n=>n.className==='reading').style.fontSize,'1.7em');
 if(mode==='btmn')assert(x.app.querySelectorAll('details').find(n=>n.className==='task-helpers').open);
 let retried=false;
 for(let j=0;j<28;j++){
  const t=x.expr('tasks[i]');
  x.expect(t.station+'. állomás / 5');
  if(t.model){
   const area=x.app.querySelectorAll('textarea')[0];assert(area);
   if(mode==='sni')assert(x.app.querySelectorAll('details').find(n=>n.textContent.startsWith('Mondatkezdő segítség')).open);
   x.click('Összevetem a mintával');x.expect('Írj legalább');
   area.value='A saját válaszom '+j; x.click('Összevetem a mintával');x.expect(t.model);
   x.click(/^(Következő feladat →|Eredmény)$/);
  }else if(t.pieces){
   x.click('Ellenőrzés');x.expect('Válaszd ki mindhárom kártyát!');
   for(const p of t.pieces)x.click(p);
   x.click('Ellenőrzés');x.expect('Helyes sorrend:');x.click('Tovább');
  }else if(t.answers){
   x.click('Ellenőrzöm a nyomokat'); x.expect('Pontosan két nyomot válassz!');
   if(!retried){
    const fake=t.options.find(o=>!t.answers.includes(o));x.click(t.answers[0]);x.click(fake);
    x.click(t.answers[1]);x.expect('Már két nyomot kijelöltél');
    x.click('Ellenőrzöm a nyomokat');x.expect('együtt még nem bizonyítja');
    x.click(fake);x.click(t.answers[1]);retried=true;
   }else for(const a of t.answers)x.click(a);
   x.click('Ellenőrzöm a nyomokat');x.expect(t.evidence);x.click('Következő feladat →');
  }else{
   x.click('Megfogalmaztam – mutasd a válaszokat!');x.click(t.answer);x.click(/^(Következő kérdés →|Eredmény)$/);
  }
 }
 x.expect('Olvasókaland: kész!');x.expect('23 / 24 pont');x.expect('Saját válasz: 4 / 4');x.expect('Újrapróbálással: 1');x.expect('A saját válaszom 18');
 x.click('⭐ Pluszküldetés: 12 további feladat');
 assert.equal(x.expr('tasks.length'),12);
 for(let j=0;j<12;j++){const t=x.expr('tasks[i]');x.click('Megfogalmaztam – mutasd a válaszokat!');x.click(t.answer);x.click(/^(Következő kérdés →|Eredmény)$/);}
 assert.doesNotMatch(x.app.textContent,/45 perces|Óraterv|Becsült beosztás/i);
 x.expect('12 / 12 pont');x.expect('Az órai út külön eredménye: 23 / 24 pont');x.expect('A saját válaszom 18');
}
let old=make('?osztaly=7&ut=szovegertes',false);
old.click('Két üzenet ugyanarról · Források');assert.equal(old.expr('tasks.length'),4);
for(let j=0;j<4;j++){const t=old.expr('tasks[i]');old.click('Megfogalmaztam – mutasd a válaszokat!');old.click(t.answer);old.click(/^(Következő kérdés →|Eredmény)$/);}
old.expect('Szövegértés: kész!');old.expect('4 / 4');
const fallback=make('?osztaly=99&ut=tanora&tamogatas=constructor');
fallback.expect('5. osztály'); fallback.click('SNI'); fallback.click('▶ Indul az olvasókaland');assert.equal(fallback.expr('rcLessonMode'),'sni');
const skipped=make('?osztaly=8&ut=tanora');
skipped.click('▶ Indul az olvasókaland');
for(let j=0;j<28;j++)skipped.click('Most kihagyom');
skipped.expect('0 / 24 pont');skipped.expect('Kihagyott: 24');skipped.expect('Saját válasz: 0 / 4');
console.log('PASS:',assertions,'visible assertions; all 4 grades in 3 modes + all bonuses + old short route and skip path');
