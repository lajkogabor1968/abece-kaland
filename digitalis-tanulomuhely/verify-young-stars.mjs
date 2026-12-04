import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=n=>fs.readFileSync(new URL('./'+n,import.meta.url),'utf8');
class E{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.disabled=false;this.isConnected=true;}
 set textContent(t){this.text=String(t??'');this.replaceChildren();}
 get textContent(){return (this.text||'')+this.children.map(x=>x.textContent).join('');}
 append(...nodes){for(const x of nodes){this.children.push(x);x.parent=this;}}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attrs[k]=v;}
 focus(){}scrollIntoView(){}
}
const root=new E('section'), saved=new Map(), heard=[];
class Speech{constructor(t){this.text=t;}}
const sys={getVoices:()=>[{lang:'en-GB'},{lang:'hu-HU'}],cancel(){},speak(u){heard.push([u.lang,u.text]);u.onstart?.();u.onend?.();}};
const win={speechSynthesis:sys,SpeechSynthesisUtterance:Speech,addEventListener(){}};
const context={window:win,document:{getElementById:()=>root,createElement:t=>new E(t)},location:{search:''},URLSearchParams,SpeechSynthesisUtterance:Speech,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}};
runInNewContext(read('young-stars-data.js'),context);
const engine=read('young-stars.js');
const boot=(search='')=>{root.replaceChildren();context.location.search=search;runInNewContext(engine,context);};
const walk=e=>[e,...e.children.flatMap(walk)];
const find=(txt)=>walk(root).find(e=>e.tag==='button'&&e.textContent===txt);
const press=(txt)=>{const b=find(txt);assert.ok(b,txt);assert.ok(!b.disabled,txt);b.onclick();};
const see=t=>assert.ok(root.textContent.includes(t),t);
function picture(word){const b=walk(root).find(e=>e.tag==='button'&&e.attrs['aria-label']===word);assert.ok(b,word);b.onclick();}
const books=win.YoungStarsData;
assert.equal(books.length,4);
for(const b of books){
 assert.equal(b.units.length,8);
 for(const [i,u] of b.units.entries()){
  boot('?kotet='+b.volume+'&kuldetes='+(i+1));see(u.titleHu);
  assert.equal(new Set(u.words.map(x=>x[2])).size,5);
  press('▶ Képjáték');
  const n=b.volume===1?3:4;
  for(let k=0;k<n;k++){
   const words=walk(root).filter(e=>e.className==='prompt');
   const target=u.words.find(x=>x[0]===words[0].textContent);
   assert.ok(target);
   press('🔊 Hallgasd meg a szót!');
   assert.equal(heard.at(-1)[1],target[0]);
   picture(target[1]);press(k===n-1?'Jöhet a mese →':'Következő kép →');
  }
  press('🔊 Mesét hallgatok');
  assert.equal(heard.at(-1)[1],u.story.join(' '));
  if(b.volume===1){
   assert.equal(u.storyQuestion.icons.length,3);
   picture(u.storyQuestion.answers[1]);see('Próbáld újra!');
   picture(u.storyQuestion.answers[0]);press('Jöhet a memóriajáték →');
   for(let round=0;round<3;round++){
    let paired=false;
    const cards=walk(root).filter(e=>e.tag==='button'&&e.className?.startsWith('memo'));
    for(let n=0;n<cards.length&&!paired;n++)for(let m=n+1;m<cards.length&&!paired;m++){
     if(cards[n].disabled||cards[m].disabled)continue;
     cards[n].onclick();cards[m].onclick();
     if(cards[n].className==='memo matched')paired=true;else press('Visszafordítom');
    }
    assert.ok(paired,'The three memory pairs are solvable.');
   }
  }else{
   press(u.storyQuestion.answers[1]);see('Próbáld újra!');
   press(u.storyQuestion.answers[0]);press('Jöhet a mondatkirakó →');
   for(const w of u.tiles){
    const t=walk(root).find(x=>x.className==='chipBtn'&&!x.disabled&&x.textContent===w);
    assert.ok(t,w);t.onclick();
   }
   press('Ellenőrzés');
   if(b.volume===4){press('Utolsó próba: mesesorrend →');for(const line of u.story)press(line);press('Ellenőrzés');}
  }
  press('⭐ Begyűjtöm a csillagot');see('Megszerezted a csillagot');
 }
}
assert.equal(Object.keys(JSON.parse(saved.get('dtm.young-stars.v1')).done).length,32);
boot('?kotet=1');see('⭐ 8 / 8 csillag');press('🔤ABC-rakétaHallgasd meg a betűket!');press('B');assert.equal(heard.at(-1)[1],'Letter B.');
boot('?kotet=999');see('Válassz bolygót!');
assert.match(read('index.html'),/Young Stars','Angol játékút · 1–4\. kötet','\.\/young-stars\.html'/);
console.log('32 complete missions; audio requests, wrong-answer recovery, real game modes, local stars and portal entry verified.');
