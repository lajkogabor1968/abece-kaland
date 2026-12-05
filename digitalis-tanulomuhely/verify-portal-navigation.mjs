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
 addEventListener(name,fn){this[name]=fn;}
 focus(){this.focused=true;}
 scrollIntoView(){this.scrolled=true;}
}
const walk=e=>[e,...e.children.flatMap(walk)];
function screen(hash,q){
 const root=new E('main');
 const main=new E('main'),skip=new E('a');
 const doc={getElementById:id=>({catalog:root,main,'skip-to-main':skip}[id]),createElement:t=>new E(t)};
 new Function('document','window','location','URL',script)(doc,{addEventListener(){}},{href:base,origin:new URL(base).origin,hash},URL);
 if(q){const f=walk(root).find(x=>x.tag==='input');f.value=q;f.oninput();}
 return {root,main,skip,links:walk(root).filter(x=>x.href).map(x=>x.href)};
}
const run=(hash,q)=>screen(hash,q).links.filter(x=>x.startsWith('https://'));
for(const [hash,q,p] of [['#grammar/5',null,'szocska-hat-jelveny-5.html'],['#grammar/7',null,'nyelvtan-munkafuzet-7.html'],['#hu/A1',null,'a1-mission.html'],['#hu/A1',null,'a1-lesson-practice.html'],['#en/young',null,'young-stars.html?mod=szavak'],['#young/all',null,'young-stars.html?mod=szavak'],['#search','szinezo','young-stars.html?mod=szavak'],['#search','Young Stars','young-stars.html?mod=szavak'],['#grammar/8',null,'nyelvtankaland-8.html'],['#lit/8',null,'irodalomkaland-8.html'],['#search','tagmondathatar','nyelvtankaland-8.html'],['#search','koltoi kepek','irodalomkaland-8.html'],['#grammar/6',null,'nyelvtankaland-6.html'],['#lit/6',null,'irodalomkaland-6.html'],['#search','nevmento','nyelvtankaland-6.html'],['#search','nadas nyomaban','irodalomkaland-6.html']]){
 assert.equal(run(hash,q).filter(x=>x.endsWith(p)).length,1,hash+' '+p);
}
for(const group of ['#','#grammar','#lit','#en','#hu','#reading','#betu','#lit/5','#lit/8','#grammar/6','#grammar/8','#en/7'])run(group);
const home=screen('#');
for(const n of [5,6,7,8])assert(home.links.includes('#evfolyam/'+n));
for(const href of ['./mai-tanora.html','./young-stars.html','#hu','#search','#grammar','#lit','#en','#reading','#betu'])assert(home.links.includes(href),href);
assert.equal(walk(home.root).find(x=>x.tag==='details').children[0].textContent,'Tantárgy szerint keresek');
for(const n of [5,6,7,8]){
 const {links,root}=screen('#evfolyam/'+n);
 assert.equal(root.children.find(x=>x.tag==='h2').textContent,n+'. osztály: mit szeretnél tanulni?');
 assert(links.includes('#'));
 for(const expected of ['nyelvtankaland-'+n+'.html','irodalomkaland-'+n+'.html','olvasaskaland.html?osztaly='+n,'olvasaskaland.html?osztaly='+n+'&ut=hosszabb','betusziget/?osztaly='+n]){
  assert.equal(links.filter(x=>x.endsWith(expected)).length,1,expected);
 }
 for(const v of [7,8])assert.equal(links.includes('https://lajkogabor1968.github.io/angolapp-'+v+'/'),n===v);
}
assert(screen('#evfolyam/0').links.includes('#evfolyam/5'));
assert(screen('#evfolyam/5').links.some(x=>x.endsWith('mondatmento.html?diak=1&mode=normal')));
assert(screen('#evfolyam/7').links.some(x=>x.endsWith('nyelvtan-munkafuzet-7.html')));
for(const [query,end] of [['7. allitmany','rovid-leckek.html?lecke=allitmany'],['A2 hallasertes','a2-communication-lab.html'],['B1 hallasertes','b1-communication-lab.html'],['5 mondatmento','mondatmento.html?diak=1&mode=normal']])assert.equal(run('#search',query).filter(x=>x.endsWith(end)).length,1,query);
for(const [query,expected] of [['szamuraj','Nincs találat. Próbálj rövidebb keresést!'],['B1 hallasertes','2 találat.']])assert(walk(screen('#search',query).root).some(n=>n.textContent===expected));
const grade=screen('#evfolyam/7');let prevented=false;
grade.skip.click({preventDefault:()=>{prevented=true;}});
assert(prevented&&grade.main.focused&&grade.main.scrolled,'Skip must not replace the grade hash');
console.log('PASS: existing routes, 4 grade hubs, home links, natural searches, search feedback and skip navigation.');
