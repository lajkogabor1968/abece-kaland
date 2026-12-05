const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(process.argv[2]||'digitalis-tanulomuhely/olvasaskaland.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
let assertions=0;
function make(url,voice=true,clips={}){
 let doc,spoken=0,recorded=[];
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
 class Audio{constructor(path){this.path=path;recorded.push(this);}pause(){}play(){return Promise.resolve();}}
 const win={...speak,TanuloElevenLabsPilot:{clips}};
 const ctx=vm.createContext({document:doc,window:win,...speak,Audio,URLSearchParams,location:{search:url},confirm:()=>true,localStorage:{getItem:()=>null},queueMicrotask});
 vm.runInContext(script,ctx);const expr=x=>vm.runInContext(x,ctx);
 const b=name=>{let v=app.querySelectorAll('button').find(b=>typeof name==='string'?b.textContent===name:name.test(b.textContent));assert(v,'No button '+name+' in '+app.textContent.slice(0,320));return v;}; const click=name=>b(name).click();
 const expect=term=>{assert(app.textContent.includes(term),'Missing '+term);assertions++};
 return {app,ctx,expr,b,click,expect,spoken:()=>spoken,recorded};
}

let routes=0;
for(const grade of [5,6,7,8])for(const mode of ['normal','btmn','sni']){
 const page=make('?osztaly='+grade+'&ut=hosszabb&tamogatas='+mode);
 page.expect(grade+'. osztály');page.expect('Hosszabb szövegek');
 const entries=page.expr('rcExtended[grade]');
 assert.equal(entries.length,2);
 for(const entry of entries){
  const words=entry.body.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu).length;
  assert(words>=120&&words<=150,entry.title+': '+words);
  const title=entry.title+' · '+words+' szó';
  page.click(title);
  page.expect(entry.body);page.expect('Szöveg felolvasása');
  if(mode==='sni')assert.equal(page.app.querySelectorAll('p').find(p=>p.className==='reading').style.fontSize,'1.7em');
  page.click('A feladatokhoz →');
  assert.equal(page.expr('tasks.length'),5);
  for(let n=0;n<3;n++){
   page.expect('Visszanézek a szövegbe');
   assert(!page.app.querySelectorAll('details').find(d=>d.textContent.startsWith('Visszanézek a szövegbe')).open);
   assert(!page.app.querySelectorAll('button').some(b=>b.textContent==='Megfogalmaztam – mutasd a válaszokat!'));
   assert.equal(page.app.querySelectorAll('h3').filter(h=>h.textContent===entry.q[n][0]).length,1);
   const reading=page.app.querySelectorAll('details').find(d=>d.textContent.startsWith('Visszanézek a szövegbe'));
   assert(reading.querySelectorAll('button').some(b=>b.textContent.includes('Szöveg felolvasása')));
   const option=page.b(page.expr('tasks[i].answer'));assert(!option.parent.hidden&&option.parent.style.display!=='none');
   page.click(page.expr('tasks[i].answer'));page.expect(entry.q[n][4]);page.click('Következő kérdés →');
  }
  const task=page.expr('tasks[i]');
  page.click(task.options.find(o=>!task.answers.includes(o)));page.click(task.answers[0]);page.click('Ellenőrzöm a nyomokat');page.expect('még nem bizonyítja');
  page.click(task.options.find(o=>!task.answers.includes(o)));page.click(task.answers[1]);page.click('Ellenőrzöm a nyomokat');page.expect(entry.e[6]);page.click('Következő feladat →');
  const area=page.app.querySelectorAll('textarea')[0];
  area.value='Az olvasó saját válasza.';
  page.click('Összevetem a mintával');page.expect(entry.w[1]);page.click('Eredmény');
  page.expect('Olvasmány: kész!');page.expect('3 / 4 pont');page.expect('Saját válasz: 1 / 1');page.expect(area.value);
  page.click('Másik hosszabb szöveget választok');
  routes++;
 }
 page.click('Vissza az olvasókalandhoz');
 page.expect('5 állomás');page.click('📚 Hosszabb szövegek');page.expect('Hosszabb szövegek');
}
const main=make('?osztaly=7');
main.click('📚 Hosszabb szövegek');main.expect('A hangosabbik javaslat');
main.click(/^A hangosabbik javaslat · /);main.click('A feladatokhoz →');main.click('Vissza a választóhoz');main.expect('Hosszabb szövegek');
const variant=make('?osztaly=9&ut=hosszabb&tamogatas=constructor');
variant.expect('5. osztály');variant.click('BTMN');variant.click(/^A háromszínű cserepolc · /);variant.click('A feladatokhoz →');
assert.equal(variant.expr('rcLessonMode'),'btmn');assert(variant.app.querySelectorAll('details').some(d=>d.className==='task-helpers'&&d.open));
const recordedEntry=make('?osztaly=5&ut=hosszabb').expr('rcExtended[5][0]');
const mp3='audio/elevenlabs/'+'1'.repeat(32)+'.mp3';
const clips={[JSON.stringify(['female',recordedEntry.body.normalize('NFC').replace(/\s+/gu,' ').trim()])]:mp3};
const recordedPage=make('?osztaly=5&ut=hosszabb',false,clips);
recordedPage.click(/^A macska a lépcső alatt · /);
recordedPage.click('🔊 Szöveg felolvasása');
assert.equal(recordedPage.recorded[0].path,'https://lajkogabor1968.github.io/magyar-orosz/'+mp3);
assert.equal(recordedPage.recorded[0].playbackRate,1);
recordedPage.click('Lassabban');assert.equal(recordedPage.recorded[1].playbackRate,.75);
assert.equal(recordedPage.spoken(),0);
console.log('PASS:',routes,'text-mode playthroughs;',assertions,'assertions; word ranges, menus, scoring and invalid links');
