import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const script=h.match(/<script>([\s\S]*?)<\/script>/)[1];
const base='https://lajkogabor1968.github.io/abece-kaland/digitalis-tanulomuhely/';
class E{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.value='';}
 append(...ns){this.children.push(...ns);}
 replaceChildren(){this.children=[];}
 setAttribute(){}
 addEventListener(){}
}
const walk=e=>[e,...e.children.flatMap(walk)];
function run(hash,q){
 const root=new E('main');
 const doc={getElementById:()=>root,createElement:t=>new E(t)};
 new Function('document','window','location','URL',script)(doc,{addEventListener(){}},{href:base,origin:new URL(base).origin,hash},URL);
 if(q){const f=walk(root).find(x=>x.tag==='input');f.value=q;f.oninput();}
 return walk(root).filter(x=>x.href?.startsWith('https://')).map(x=>x.href);
}
for(const [hash,q,p] of [['#grammar/5',null,'szocska-hat-jelveny-5.html'],['#grammar/7',null,'nyelvtan-munkafuzet-7.html'],['#hu/A1',null,'a1-mission.html'],['#hu/A1',null,'a1-lesson-practice.html'],['#en/young',null,'young-stars.html?mod=szavak'],['#young/all',null,'young-stars.html?mod=szavak'],['#search','szinezo','young-stars.html?mod=szavak'],['#search','Young Stars','young-stars.html?mod=szavak'],['#grammar/8',null,'nyelvtankaland-8.html'],['#lit/8',null,'irodalomkaland-8.html'],['#search','tagmondathatar','nyelvtankaland-8.html'],['#search','koltoi kepek','irodalomkaland-8.html'],['#grammar/6',null,'nyelvtankaland-6.html'],['#lit/6',null,'irodalomkaland-6.html'],['#search','nevmento','nyelvtankaland-6.html'],['#search','nadas nyomaban','irodalomkaland-6.html']]){
 assert.equal(run(hash,q).filter(x=>x.endsWith(p)).length,1,hash+' '+p);
}
for(const group of ['#','#grammar','#lit','#en','#hu','#reading','#betu','#lit/5','#lit/8','#grammar/6','#grammar/8','#en/7'])run(group);
console.log('16 route/search checks plus existing group smoke checks passed.');
