/* Eszközön tárolt, név nélküli kalandorprofilok. Nem szerveres fiók. */
(function(){
'use strict';
var key='kaland-birodalom-v1',slots=['1','2','3','4'],buildings=[['hut','🏠','Kalandorház',2],['bridge','🌉','Tudáshíd',3],['library','📚','Könyvtár',4],['tower','🏰','Őrtorony',5],['garden','🌳','Kristálykert',4],['port','⚓','Kikötő',6],['lab','🔭','Csillagvizsgáló',7],['palace','🏛️','Tudáspalota',9]];
function empty(){return {worlds:{},built:[],topics:{}}}
function read(){try{var v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch(e){return {}}}
function get(slot){if(slots.indexOf(slot)<0)return empty();var p=read()[slot];return p&&p.worlds&&p.topics&&Array.isArray(p.built)?p:empty()}
function save(slot,p){if(slots.indexOf(slot)<0)return false;try{var db=read();db[slot]=p;localStorage.setItem(key,JSON.stringify(db));return true}catch(e){return false}}
function balance(p){var earned=Object.keys(p.worlds).reduce(function(n,k){return n+Math.max(0,Number(p.worlds[k].best)||0)},0),spent=buildings.reduce(function(n,b){return n+(p.built.indexOf(b[0])>=0?b[3]:0)},0);return {earned:earned,spent:spent,left:Math.max(0,earned-spent)}}
function settle(slot,world,mode,records,total,creations,stages){if(slots.indexOf(slot)<0)return {saved:false,guest:true};var p=get(slot),old=p.worlds[world]||{best:0,visits:0,modes:{}},good=records.filter(function(r){return r.ok}).length,rate=total?good/total:0,independent=creations.filter(function(r){return r.first}).length,base=Math.floor(rate*5),value=base+Math.min(3,independent),before=old.best||0;old.best=Math.max(before,value);old.visits++;old.modes[mode]=Math.max(old.modes[mode]||0,Math.round(rate*100));old.stages=Math.max(old.stages||0,stages);p.worlds[world]=old;records.forEach(function(r){var k=world+'|'+r.q.topic,t=p.topics[k]||(p.topics[k]={ok:0,n:0});t.n++;if(r.ok)t.ok++});return {saved:save(slot,p),gain:old.best-before,balance:balance(p)}}
function build(slot,id){var p=get(slot),b=buildings.find(function(x){return x[0]===id});if(!b||slots.indexOf(slot)<0||p.built.indexOf(id)>=0||balance(p).left<b[3])return false;p.built.push(id);return save(slot,p)}
function weakness(slot,world,topic){var t=get(slot).topics[world+'|'+topic];return t&&t.n?1-t.ok/t.n:0}
window.KalandBirodalom={slots:slots,buildings:buildings,get:get,balance:balance,settle:settle,build:build,weakness:weakness};
})();