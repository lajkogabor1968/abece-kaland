import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=n=>fs.readFileSync(new URL('./'+n,import.meta.url),'utf8');
const data=read('mai-tanora-adatok.js');
const inline=read('mai-tanora.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const base='https://lajkogabor1968.github.io/abece-kaland/digitalis-tanulomuhely/mai-tanora.html';
class E {
 constructor(tag){this.tag=tag;this.children=[];this.value='';this.hidden=false;}
 append(...nodes){if(this.tag==='select'&&!this.children.length&&nodes.length){this.value=nodes[0].value;}this.children.push(...nodes);}
 replaceChildren(){this.children=[];if(this.tag==='select')this.value='';}
}
function start(q){
 const map=new Map(),selects=new Set(['subject','grade','lesson','mode']);
 const get=id=>{if(!map.has(id))map.set(id,new E(selects.has(id)?'select':'div'));return map.get(id);};
 get('subject').value='grammar';get('mode').value='normal';
 const ctx={window:{},document:{getElementById:get,createElement:t=>new E(t)},URL,URLSearchParams,location:{href:base+q,search:q}};
 runInNewContext(data,ctx);runInNewContext(inline,ctx);return get;
}
for(const [grade,subject,page] of [['6','grammar','nyelvtankaland-6.html'],['6','lit','irodalomkaland-6.html'],['8','grammar','nyelvtankaland-8.html'],['8','lit','irodalomkaland-8.html']]){
 for(const mode of ['normal','btmn','sni']){
  const get=start('?subject='+subject+'&grade='+grade+'&ora=indito&mode='+mode);
  assert.equal(get('grade').value,grade);assert.equal(get('lesson').value,'indito');
  const actual=new URL(get('url').value);assert.equal(actual.pathname.split('/').at(-1),page);assert.equal(actual.searchParams.get('mode'),mode);
  assert.equal(get('chosen').hidden,false);assert.equal(get('actions').children.length,1);
  assert.match(get('timing').textContent,/perc/);assert.doesNotMatch(get('timing').textContent,/45 perces/);
  get('query').value='idebiztosannemtalal';get('query').oninput();assert.equal(get('chosen').hidden,true);
 }
}
for(const [subject,grade,ora] of [['grammar','5','15'],['grammar','7','39'],['lit','7','1'],['en','8','1d'],['hu','A1','a1-2']]){
 const get=start('?subject='+subject+'&grade='+grade+'&ora='+ora);
 assert.equal(get('chosen').hidden,false,subject+grade);
 assert.ok(get('url').value.startsWith('https://'),subject+grade);
}
console.log('12 grade-6/8 direct mode routes plus five existing lesson links verified.');
