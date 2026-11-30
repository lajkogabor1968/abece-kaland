// János vitéz: DOM- és tárolószimuláció. Nincs hálózati kérés vagy valódi tanulói adat.
// Futtatás a repó gyökeréből: node digitalis-tanulomuhely/tests/jv-regression.mjs
// Nem helyettesíti a böngészős, média-, érintőképernyős és szerveroldali teszteket.
import {readFileSync} from 'node:fs';

async function runRegression(html,verses){
 let source=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/literatureStart\(\);\s*$/,"");
 const probe={};
 const hooks=[
  ["const matched=new Set();let open=[],tries=0,pending=null;","const matched=new Set();let open=[],tries=0,pending=null;probe.memory={cards,pairs};"],
  ["let pos=[...route[0]],pending=null;","let pos=[...route[0]],pending=null;probe.maze={route,decoys,qs,checkpoints};"],
  ["const custom=step===1;let current=task;","const custom=step===1;let current=task;probe.gate={custom,task,room,step,first,last,rooms};"],
  ["const row=rows[at],panel=el(host,'div','','jv-question-panel');","const row=rows[at],panel=el(host,'div','','jv-question-panel');probe.treasure=row;"]
 ];
 for(const [from,to] of hooks){if(source.split(from).length!==2)throw Error("A játék tesztillesztése megváltozott: "+from);source=source.replace(from,to);}
 class E{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this._text="";this.disabled=false;this.isConnected=true;this.classList={add(){},toggle(){}};}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;this._text="";}
  set textContent(s){this._text=String(s);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent||"").join("");}
  setAttribute(k,v){(this.attrs??={})[k]=v;} focus(){} pause(){} addEventListener(){} removeEventListener(){} scrollIntoView(){}
  querySelectorAll(s){return this.children.flatMap(x=>[...(s.split(",").includes(x.tag)?[x]:[]),...x.querySelectorAll(s)]);}
 }
 const root=new E("root"),store=new Map(),localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const document={getElementById:()=>root,createElement:t=>new E(t),hasFocus:()=>true,hidden:false,addEventListener(){},removeEventListener(){}},window={addEventListener(){},removeEventListener(){}},location={search:""},URLSearchParams=class{get(){return null}};
 const fetch=async()=>({ok:true,json:async()=>verses});
 const factory=new Function("document","window","location","localStorage","sessionStorage","URLSearchParams","fetch","probe",source+"\nreturn {setMode:m=>{level=m;saved.level=m},setSaved:x=>{saved=x},state,jvChapterStatus,jvFirstProgress,jvExpandedProgress,jvFirstReadingBank,jvReadingStations,jvFirst,jvExpanded,jvFirstQuiz,jvExpandedQuiz,jvReasoningBank,jvReasoningChallenge,jvReasoningEarned,jvReasoningCount,jvReasoningAward,jvGroups,jvLearningGate,jvFirstGame,jvExpandedGame,jvModeEvents,jvFinalState,jvFinalQuiz,jvFinalMap,jvFinalStation,jvFinalStops,jvFinalBank,jvFinalPractice,jvMem,jvMemPractice,jvMemStore,jvRhythmChoices,jvCueValid,jvAudioCuePack,jvAudioLengths,jvStanzaCounts};");
 const instance=id=>factory(document,window,location,localStorage,{getItem:()=>id},URLSearchParams,fetch,probe);
 const assert=(ok,s)=>{if(!ok)throw Error(s)};
 const app=instance("@guest"),modes=["normal","btmn","sni"];
 const find=(tag,s)=>root.querySelectorAll(tag).find(x=>x.textContent===s&&!x.disabled);
 let quizRuns=0,reasonRuns=0;
 function quiz(n,mode,correctCount,test){
  const g=app.jvGroups.findIndex(([a,b])=>n>=a&&n<=b);
  n===1?app.jvFirstQuiz(g,test):app.jvExpandedQuiz(n,g,test);
  const bank=n===1?(test?app.jvFirst.test:app.jvFirst.practice):(test?app.jvExpanded[n].q:app.jvExpanded[n].practice);
  const total=mode==="sni"?5:mode==="btmn"?8:10;
  for(let i=0;i<total;i++){
   const q=bank.find(q=>q[0]===root.querySelectorAll("h3").at(-1)?.textContent);
   assert(q,"Hiányzó kérdés: "+n+" "+mode);
   const right=n===1?q[1][q[2]]:q[1],options=n===1?q[1]:q.slice(1,4);
   assert(root.querySelectorAll("button").filter(b=>options.includes(b.textContent)&&!b.disabled).length===(mode==="sni"?2:3),"Hibás opciószám");
   const b=find("button",i<correctCount?right:"Nem tudom");assert(b,"Hiányzó válasz");b.onclick();
   const next=find("button","Következő →");assert(next,"Hiányzó továbblépés");next.onclick();
  }
  return total;
 }
 for(const mode of modes)for(let n=1;n<=27;n++){
  app.setSaved({});app.setMode(mode);
  const p=n===1?app.jvFirstProgress():app.jvExpandedProgress(n),g=app.jvGroups.findIndex(([a,b])=>n>=a&&n<=b);
  assert(!app.jvLearningGate(n,g,"game"),"Korai játékfeloldás");
  if(n===1)p.readingV1=Object.fromEntries(app.jvFirstReadingBank.map((q,i)=>[i,q[0]]));
  else p.reading=Object.fromEntries(app.jvReadingStations[n].map((q,i)=>[i,{prompt:q[0],solved:true}]));
  assert(!app.jvChapterStatus(n).canTest,"Korai tudáspróba");
  const total=quiz(n,mode,0,false);assert(p.practiceComplete,"Gyakorlás nem zárult le");
  assert(!app.jvChapterStatus(n).canGame,"Játék tudáspróba nélkül");
  const pass=Math.ceil(total*.8);quiz(n,mode,pass-1,true);assert(!app.jvChapterStatus(n).canGame,"Küszöb alatti feloldás");
  quiz(n,mode,pass,true);assert(app.jvChapterStatus(n).canGame&&p.last.score===pass,"Hibás pontozás vagy feloldás");
  quizRuns++;
 }
 const a=instance("TEST01");
 for(const mode of modes){
  a.setMode(mode);
  for(let n=1;n<=27;n++){
   const q=a.jvReasoningBank[n],host=new E("section");a.jvReasoningChallenge(host,n,true);
   for(let i=0;i<4;i++)await Promise.resolve();
   const opts=host.querySelectorAll("button");
   assert(opts.length===(mode==="sni"?2:3),"Hibás opciószám");
   opts.find(b=>b.textContent!==q[1]).onclick();assert(!a.jvReasoningEarned(n),"Jelvény hibás válaszért");
   opts.find(b=>b.textContent===q[1]).onclick();assert(!a.jvReasoningEarned(n),"Korai jelvény");
   const evidence=host.querySelectorAll("button").filter(b=>b.children.some(c=>c.tag==="strong"));
   assert(evidence.length===(mode==="sni"?2:3),"Hibás bizonyítékszám");
   evidence.find(b=>b.children[0].textContent!==q[4]+". versszak").onclick();assert(!a.jvReasoningEarned(n),"Jelvény hibás bizonyítékért");
   const right=evidence.find(b=>b.children[0].textContent===q[4]+". versszak");right.onclick();assert(a.jvReasoningEarned(n)&&a.jvReasoningCount()===n,"Hiányzó jelvény");
   right.onclick();a.jvReasoningAward(n);assert(a.jvReasoningCount()===n,"Dupla jelvény");reasonRuns++;
  }
 }
 const b=instance("TEST01"),restored={};for(const mode of modes){b.setMode(mode);restored[mode]=b.jvReasoningCount();assert(restored[mode]===27,"Hibás visszatöltés");}
 assert(instance("TEST02").jvReasoningCount()===0,"Profilok közti adatkeveredés");
 let gameRuns=0,wrongRuns=0;
 const click=(label)=>{const b=find("button",label);assert(b,"Hiányzó gomb: "+label);b.onclick();};
 const buttons=()=>root.querySelectorAll("button").filter(b=>!b.disabled);
 const attrClick=(label)=>{const b=buttons().find(x=>x.attrs?.["aria-label"]===label);assert(b,"Hiányzó mező: "+label);b.onclick();};
 const wrongThenRight=(right,wrong)=>{const w=wrong&&find("button",wrong);if(w){w.onclick();wrongRuns++;}click(right);};
 for(const mode of modes)for(let n=1;n<=27;n++){
  app.setSaved({});app.setMode(mode);
  const p=n===1?app.jvFirstProgress():app.jvExpandedProgress(n),g=app.jvGroups.findIndex(([a,b])=>n>=a&&n<=b);
  if(n===1)p.readingV1=Object.fromEntries(app.jvFirstReadingBank.map((q,i)=>[i,q[0]]));else p.reading=Object.fromEntries(app.jvReadingStations[n].map((q,i)=>[i,{prompt:q[0],solved:true}]));
  p.practiceComplete=true;p.gate=80;
  n===1?app.jvFirstGame(g):app.jvExpandedGame(n,g);
  const l=n===1?app.jvFirst:app.jvExpanded[n],game=l.game||{},kind=n===1?"first":game.mode;
  const head=()=>root.querySelectorAll("h3").at(-1)?.textContent;
  const mc=(q)=>{wrongThenRight(q[1],[q[2],q[3]].find(x=>find("button",x)));click("Tovább →");};
  if(kind==="first"||kind==="sequence"||kind==="route"){
   const ev=app.jvModeEvents(kind==="route"?game.tiles:l.events,mode);
   for(let i=0;i<ev.length;i++){wrongThenRight(ev[i],ev.slice(i+1).find(x=>find("button",x)));if(kind==="first")click("Következő esemény →");}
  }else if(kind==="match"){
   let steps=0;while(!p.done){const row=game.pairs.find(x=>x[0]===head());assert(row,"Ismeretlen párosítás "+n);wrongThenRight(row[1],game.pairs.map(x=>x[1]).find(x=>x!==row[1]&&find("button",x)));assert(++steps<=game.pairs.length,"Elakadt párosítás");}
  }else if(kind==="memory"){
   const {cards,pairs}=probe.memory;
   const first=0,wrong=cards.findIndex(x=>x.id!==cards[first].id);
   attrClick("Lefordított kártya "+(first+1));attrClick("Lefordított kártya "+(wrong+1));click("Visszafordítom a kártyákat");wrongRuns++;
   for(let i=0;i<pairs.length;i++){for(const k of cards.map((x,k)=>x.id===i?k:-1).filter(k=>k>=0))attrClick("Lefordított kártya "+(k+1));mc(pairs[i].q);}
  }else if(kind==="maze"){
   const {route,decoys,qs,checkpoints}=probe.maze;
   const step=(y,x)=>{const b=buttons().find(xb=>xb.attrs?.["aria-label"]?.startsWith((y+1)+". sor "+(x+1)+". oszlop "));assert(b,"Elérhetetlen labirintusmező");b.onclick();};
   let tried=false;
   for(let i=1;i<route.length;i++){
    const [y,x]=route[i-1];const dec=decoys.find(([a,b])=>Math.abs(a-y)+Math.abs(b-x)===1);
    if(dec&&!tried){step(...dec);step(y,x);tried=true;wrongRuns++;}
    step(...route[i]);const k=checkpoints.indexOf(i);if(k>=0)mc(qs[k]);
   }
  }else if(kind==="treasure"){
   let steps=0;
   while(!find("button","Jelvény átvétele →")){
    const row=probe.treasure;assert(row,"Hiányzó kincs");
    const right=n===15?(row[1]==="igen"?"⛵ A 15. énekhez tartozik":"📚 Másik énekhez tartozik"):row[1];
    const wrong=n===15?(row[1]==="igen"?"📚 Másik énekhez tartozik":"⛵ A 15. énekhez tartozik"):[row[2],row[3]].find(x=>find("button",x));
    wrongThenRight(right,wrong);click("Tovább →");assert(++steps<=5,"Elakadt kincskeresés");
   }
  }else if(kind==="gates"){
   for(let room=0;room<3;room++){
    const b=buttons().find(x=>x.attrs?.["aria-label"]?.endsWith(" – következő"));assert(b,"Nem nyílik a következő kapu");b.onclick();
    const max=mode==="normal"?3:2;
    for(let step=0;step<max;step++){
     const {custom,task,first,last}=probe.gate;
     if(!custom){const q=l.q[step===0?first:last],wrong=[q[2],q[3]].find(x=>find("button",x));if(wrong){click(wrong);click("Újrapróbálom");wrongRuns++;}click(q[1]);click("Tovább →");}
     else{
      if(task.kind==="fill")click(task.args[0]);
      else if(task.kind==="order"){for(const x of task.args[0])click(x);click("Ellenőrzés");}
      else {for(const [label,right] of task.args[0]){const sel=root.querySelectorAll("select").find(s=>s.attrs?.["aria-label"]===label);assert(sel,"Hiányzó választó");sel.value=String(right);sel.onchange();}click("Ellenőrzés");}
      click("Tovább →");
     }
    }
   }
  }else throw Error("Ismeretlen játéktípus: "+kind);
  if(!p.done){assert(!p.done,"Korai alapjelvény");click("Jelvény átvétele →");}
  assert(p.done===true,"Hiányzó alapjelvény "+n+" "+mode);gameRuns++;
 }

 let finalQuizRuns=0,finalStationRuns=0,finalReloadRuns=0;
 const finalApp=instance("TESTFINAL");
 // A központi eredményküldést nem teszteljük: a kvízhez vendégprofilt használunk.
 function finalQuiz(test,correctCount,mode){
  app.jvFinalQuiz(test);
  const total=mode==="sni"?15:mode==="btmn"?24:30,bank=test?app.jvFinalBank:app.jvFinalPractice,counts=[0,0,0,0];
  for(let i=0;i<total;i++){
   const prompt=root.querySelectorAll("h3").at(-1)?.textContent,q=bank.find(x=>x[1]===prompt);
   assert(q,"Hiányzó összefoglaló kérdés: "+prompt);counts[q[0]]++;
   assert(buttons().filter(b=>q.slice(2,5).includes(b.textContent)).length===(mode==="sni"?2:3),"Összefoglaló opciószám");
   click(i<correctCount?q[2]:"Nem tudom");click("Következő →");
  }
  assert(counts.slice(1).every(x=>x===total/3),"Nem egyenletes témaköri eloszlás");
  return total;
 }
 for(const mode of modes){
  app.setSaved({});app.setMode(mode);
  const total=mode==="sni"?15:mode==="btmn"?24:30,pass=Math.ceil(total*.8);
  app.jvFinalMap();assert(!find("button","🏰 Zárókaland indítása →"),"Korai zárókaland");
  finalQuiz(false,total,mode);assert(app.jvFinalState().best===0,"Ismétlés feloldja a zárókalandot");finalQuizRuns++;
  finalQuiz(true,pass-1,mode);assert(app.jvFinalState().best<80&&!find("button","🏰 Zárókaland indítása →"),"Küszöb alatti feloldás");finalQuizRuns++;
  finalQuiz(true,pass,mode);assert(app.jvFinalState().best>=80&&app.jvFinalState().last.score===pass,"Hibás témazáró pontozás");assert(find("button","🏰 Zárókaland indítása →"),"Hiányzó belépés");finalQuizRuns++;
  finalQuiz(true,0,mode);assert(app.jvFinalState().best>=80&&app.jvFinalState().last.score===0&&find("button","🏰 Zárókaland indítása →"),"Korábbi belépés elveszett");finalQuizRuns++;
  finalApp.setMode(mode);finalApp.jvFinalState().best=80;
  finalApp.jvFinalStation(8);assert(finalApp.jvFinalState().stops.length===0,"Átugorható állomás");
  for(let i=0;i<9;i++){
   const stop=finalApp.jvFinalStops[i];finalApp.jvFinalMap();
   const cards=root.querySelectorAll("button").filter(b=>b.children.some(c=>c.tag==="strong"));
   assert(cards.length===9&&cards[i].disabled===false,"Következő állomás nem nyitható");
   assert(cards.slice(i+1).every(b=>b.disabled),"Későbbi állomás nyitva");
   cards[i].onclick();
   if(stop.kind==="order"){
    const items=finalApp.jvModeEvents(stop.items,mode);
    click(items[1]);assert(finalApp.jvFinalState().stops.length===i,"Jutalom hibás sorrendért");
    for(const x of items)click(x);
   }else{
    const pairs=stop.pairs.filter(([x])=>find("button",x));
    assert(pairs.length===(mode==="sni"?3:4),"Párosítás differenciálása");
    click(pairs[0][0]);click(pairs[1][1]);assert(finalApp.jvFinalState().stops.length===i,"Jutalom hibás párért");
    for(const [a,b] of pairs){click(a);click(b);}
   }
   assert(finalApp.jvFinalState().stops.length===i+1,"Állomás nem mentődött");
   assert(!!finalApp.jvFinalState().done===(i===8),"Korai vagy hiányzó végső jutalom");
   finalStationRuns++;
  }
  finalApp.jvFinalStation(0);
  for(const x of finalApp.jvModeEvents(finalApp.jvFinalStops[0].items,mode))click(x);
  assert(finalApp.jvFinalState().stops.length===9,"Dupla pecsét");
  const reload=instance("TESTFINAL");reload.setMode(mode);assert(reload.jvFinalState().done&&reload.jvFinalState().stops.length===9,"Zárókaland nem töltődött vissza");finalReloadRuns++;
 }

 let memoriterRuns=0,audioCueRuns=0;
 const mem=instance("TESTMEM");
 async function settle(){for(let k=0;k<10;k++)await Promise.resolve();}
 for(const mode of modes){mem.setMode(mode);for(let i=0;i<mem.jvMem.length;i++){
  const [n,v]=mem.jvMem[i],lines=verses[n-1][v-1],key=n+":"+v;
  assert(lines.length===4,"Hiányzó memoriter");
  await mem.jvMemPractice(i,0);click("Következő próba →");await settle();
  assert(mem.jvMemStore()[key]===1,"Olvasás nincs mentve");
  assert(!find("button","Következő próba →"),"Korai ritmus-továbblépés");
  for(const line of lines){const x=mem.jvRhythmChoices(line),right=x.correct?x.correct.left+" | "+x.correct.right:x.total+" szótag";click(right);click("Következő sor →");}
  click("Következő próba →");await settle();assert(mem.jvMemStore()[key]===2,"Ritmus nincs mentve");
  for(const line of lines){const end=line.match(/\S+$/)[0];click(end);}
  click("Következő próba →");await settle();assert(mem.jvMemStore()[key]===3,"Sorvégek nincsenek mentve");
  assert(!find("button","Vissza a memoriterekhez →"),"Korai önellenőrzés");click("Ellenőrzöm magam");click("Vissza a memoriterekhez →");assert(mem.jvMemStore()[key]===4,"Önellenőrzés nincs mentve");memoriterRuns++;
 }}
 const reloaded=instance("TESTMEM");for(const mode of modes){reloaded.setMode(mode);assert(Object.values(reloaded.jvMemStore()).filter(x=>x===4).length===mem.jvMem.length,"Memoriter nem töltődik vissza");}
 for(let n=1;n<=27;n++){const count=verses[n-1].length,duration=mem.jvAudioLengths[n-1],times=Array.from({length:count},(_,i)=>duration*i/count);assert(mem.jvStanzaCounts[n-1]===count&&mem.jvCueValid(n,times),"Hibás időzítés-validálás");assert(!mem.jvCueValid(n,times.slice(1)),"Hiányos időzítés elfogadva");const invalid=times.slice();invalid[1]=invalid[0];assert(!mem.jvCueValid(n,invalid),"Ismételt időpont elfogadva");assert(mem.jvAudioCuePack({version:1,source:"MEK-08789",chapters:{[n]:times}}).length===1,"Érvényes csomag elutasítva");audioCueRuns++;}
 return {quizRuns,reasonRuns,restored,otherProfile:0,gameRuns,wrongRuns,finalQuizRuns,finalStationRuns,finalReloadRuns,memoriterRuns,audioCueRuns};
}

const html=readFileSync(new URL('../irodalomkaland-5.html',import.meta.url),'utf8');
const verses=JSON.parse(readFileSync(new URL('../janos-vitez-tankonyv.json',import.meta.url),'utf8'));
console.log(JSON.stringify(await runRegression(html,verses),null,2));
