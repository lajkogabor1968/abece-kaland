/* Egységes órai értékelés. A kötelező maximum induláskor rögzítendő; extra nem módosítja. */
(function(g){
 'use strict';
 const defaults=Object.freeze([0,40,60,75,90]);
 const teacherThresholds=Object.freeze({normal:Object.freeze([0,31,51,76,91]),BTMN:Object.freeze([0,19,46,71,91]),SNI:Object.freeze([0,15,41,71,91])});
 function rubric(input){const a=Array.isArray(input)?input.map(Number):defaults.slice();if(a.length!==5||a[0]!==0||a.some((x,i)=>!Number.isFinite(x)||x<0||x>100||(i&&x<=a[i-1])))throw new Error('Érvénytelen ponthatárok');return a}
 function evaluate({earned,max,done,total,extraEarned=0,extraMax=0,leaves=null,thresholds=defaults}){
  if(!Number.isFinite(max)||max<=0||!Number.isFinite(earned)||earned<0||earned>max)throw new Error('Érvénytelen pontszám');
  if(!Number.isInteger(total)||total<1||!Number.isInteger(done)||done<0||done>total)throw new Error('Érvénytelen feladatmennyiség');
  if(!Number.isFinite(extraMax)||extraMax<0||!Number.isFinite(extraEarned)||extraEarned<0||extraEarned>extraMax)throw new Error('Érvénytelen extra pontszám');
  if(leaves!==null&&(!Number.isInteger(leaves)||leaves<0))throw new Error('Érvénytelen oldalelhagyás');
  const limits=rubric(thresholds),pct=100*earned/max,grade=limits.reduce((n,x,i)=>pct>=x?i+1:n,1),min=limits[grade-1],next=grade<5?limits[grade]:null;
  const names=['elégtelen','elégséges','közepes','jó','jeles'];
  const percentText=Number.isInteger(pct)?String(pct):String(Math.floor(pct*100)/100).replace('.',',');
  return {earned,max,done,total,percent:pct,percentText,completion:100*done/total,grade,gradeName:names[grade-1],thresholds:limits,extraEarned,extraMax,leaves,remaining:total-done,reason:earned+' / '+max+' pont = '+percentText+'%. A(z) '+grade+' ('+names[grade-1]+') alsó határa '+min+'%'+(next!==null?', a következő jegyhez '+next+'% szükséges.':'.')+' Az el nem végzett kötelező feladatok 0 pontot érnek.'};
 }
 function text(model){return 'Órai pontszám: '+model.earned+' / '+model.max+' ('+model.percentText+'%) · Elvégzett kötelező feladat: '+model.done+' / '+model.total+' ('+Math.round(model.completion)+'%) · Javasolt jegy: '+model.grade+' ('+model.gradeName+')'}
 function panel(host,model){if(!host)return;host.replaceChildren();let doc=host.ownerDocument||document;const p=(tag,s)=>{let n=doc.createElement(tag);n.textContent=s;host.append(n);return n};p('strong',text(model));p('p',model.reason);p('p','Extra: '+model.extraEarned+' / '+model.extraMax+' pont (külön, nem rontja az órai jegyet).');if(model.leaves!==null)p('p','Észlelt oldalelhagyás: '+model.leaves+' (nem bizonyít csalást).');p('small','A végső érdemjegyről a tanár dönt.');}
 g.DTMClasswork=Object.freeze({evaluate,text,panel,rubric,defaults,teacherThresholds});
})(globalThis);
