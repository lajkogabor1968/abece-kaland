// János vitéz: DOM- és tárolószimuláció. Nincs hálózati kérés vagy valódi tanulói adat.
// Futtatás a repó gyökeréből: node digitalis-tanulomuhely/tests/jv-regression.mjs
// Nem helyettesíti a böngészős, média-, érintőképernyős és szerveroldali teszteket.
import {readFileSync} from 'node:fs';

async function runRegression(html,verses){
 const source=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/literatureStart\(\);\s*$/,"");
 class E{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this._text="";this.disabled=false;this.isConnected=true;}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;this._text="";}
  set textContent(s){this._text=String(s);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent||"").join("");}
  setAttribute(){} focus(){} pause(){} addEventListener(){} removeEventListener(){} scrollIntoView(){}
  querySelectorAll(s){return this.children.flatMap(x=>[...(s.split(",").includes(x.tag)?[x]:[]),...x.querySelectorAll(s)]);}
 }
 const root=new E("root"),store=new Map(),localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const document={getElementById:()=>root,createElement:t=>new E(t),hasFocus:()=>true,hidden:false,addEventListener(){},removeEventListener(){}},window={addEventListener(){},removeEventListener(){}},location={search:""},URLSearchParams=class{get(){return null}};
 const fetch=async()=>({ok:true,json:async()=>verses});
 const factory=new Function("document","window","location","localStorage","sessionStorage","URLSearchParams","fetch",source+"\nreturn {setMode:m=>{level=m;saved.level=m},setSaved:x=>{saved=x},state,jvChapterStatus,jvFirstProgress,jvExpandedProgress,jvFirstReadingBank,jvReadingStations,jvFirst,jvExpanded,jvFirstQuiz,jvExpandedQuiz,jvReasoningBank,jvReasoningChallenge,jvReasoningEarned,jvReasoningCount,jvReasoningAward,jvGroups,jvLearningGate};");
 const instance=id=>factory(document,window,location,localStorage,{getItem:()=>id},URLSearchParams,fetch);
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
 return {quizRuns,reasonRuns,restored,otherProfile:0};
}

const html=readFileSync(new URL('../irodalomkaland-5.html',import.meta.url),'utf8');
const verses=JSON.parse(readFileSync(new URL('../janos-vitez-tankonyv.json',import.meta.url),'utf8'));
console.log(JSON.stringify(await runRegression(html,verses),null,2));
