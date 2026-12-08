/* Önálló játékmechanikák. A pontozást a közös Kalandvilágok motor végzi. */
(function(){
'use strict';
function E(t,s,c){var e=document.createElement(t);if(s!==undefined)e.textContent=s;if(c)e.className=c;return e}
function add(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p}
function clear(p){while(p.firstChild)p.removeChild(p.firstChild)}
function B(t,f){var b=E('button',t);b.type='button';b.onclick=f;return b}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function kind(app,id){if(app==='bs')return 'race';if(app==='l5')return 'detective';if(app==='e7'||app==='e8')return 'runner';if(id==='n5-40'||id==='n5-19'||id==='n5-50')return 'build';return 'arena'}
var names={race:'Helyesírási Grand Prix',detective:'Irodalmi nyomozók',runner:'English Runner',build:'Szócska birodalma',arena:'Tudásaréna'};
var instructions={race:'Vezesd az autódat a helyes lapkához! Kerüld a hordókat. A helyes út új útszakaszt épít, a hibásat kijavíthatod.',runner:'Fuss a helyes angol szó vagy mondatrész sávjába! Ugrással kerüld a ládákat. Nem a reakcióidő dönti el a tudáspontot.',detective:'Járd be a három helyszínt! Nyisd ki a ládákat, olvasd el a bizonyítékokat, majd add le a megoldásodat.',build:'Építsd össze a szó vagy szabály elemeit! A megfelelő elemekből felépül a fal, minden jó megoldás új építőkockát ad.',arena:'Mozogj a pályán, kerüld a mozgó akadályokat, és gyűjtsd be a megfelelő jeladót!'};
function words(s){var map={tollal:['toll','al'],tolltartó:['toll','tartó'],toll:['toll'],kertekben:['kert','ek','ben'],kertben:['kert','ben'],kert:['kert'],könyvem:['könyv','em'],könyvek:['könyv','ek'],könyvben:['könyv','ben'],madárházban:['madár','ház','ban'],madárban:['madár','ban'],madárház:['madár','ház'],tanulj:['tanul','j'],tanuló:['tanul','ó'],tanulna:['tanul','na'],festés:['fest','és'],'festett (tegnap)':['festett (tegnap)'],festünk:['fest','ünk']};if(map[s])return map[s];if(s.length>23||/\s/.test(s))return [s];return s.match(/dzs|cs|dz|gy|ly|ny|sz|ty|zs|./gu)||[s]}
function builder(host,opt){
 var panel=E('div',undefined,'km-builder'),row=E('div',undefined,'km-blocks'),tray=E('div',undefined,'row'),status=E('p','Válassz építőelemet.','note'),picture=E('div',undefined,'km-town'),back=B('↶ Visszaveszem',function(){if(!locked&&path.length){path.pop();draw()}}),finish=B('✓ Kész az építmény',function(){if(!locked){var n=complete();if(n>=0)opt.choose(n)}}),locked=false,path=[],lists=opt.labels.map(words);
 // Csak az összeállítható válaszok útvonalai jelennek meg; minden hibás válasz is teljesen megépíthető.
 function matches(a){return path.every(function(t,i){return a[i]===t})}
 function complete(){return lists.findIndex(function(a){return a.length===path.length&&matches(a)})}
 function draw(){clear(row);clear(tray);clear(picture);for(var i=0;i<Math.min(30,opt.score||0);i++){var block=E('span','');block.className='km-brick';add(picture,block)}if(!path.length)add(row,E('span','Üres építőhely','note'));else path.forEach(function(t){add(row,E('span',t,'km-block'))});var possible=lists.filter(matches),next=[];possible.forEach(function(a){if(a[path.length]!==undefined&&next.indexOf(a[path.length])<0)next.push(a[path.length])});next.sort(function(a,b){return a.localeCompare(b,'hu')});next.forEach(function(t){add(tray,B(t,function(){if(locked)return;path.push(t);draw()}))});finish.disabled=complete()<0||locked;back.disabled=!path.length||locked;status.textContent=complete()>=0?'Elkészült: '+path.join('')+' – ellenőrizheted vagy tovább építheted.':'Illeszd össze az elemeket!'}
 add(panel,picture,row,tray,back,finish,status);add(host,panel);draw();
 return {select:function(i,done){if(locked)return;locked=true;path=lists[i].slice();draw();Array.prototype.forEach.call(panel.querySelectorAll('button'),function(b){b.disabled=true});status.textContent='Építmény átadva.';done()},stop:function(){locked=true}};
}
function movement(host,opt){
 var canvas=E('canvas',undefined,'canvas km-canvas');canvas.width=640;canvas.height=270;canvas.setAttribute('aria-label',names[opt.kind]+' – érintéssel irányítható pálya');var tip=E('p',instructions[opt.kind],'note'),status=E('p','','note');status.setAttribute('role','status');add(host,tip,canvas,status);
 var ctx=canvas.getContext&&canvas.getContext('2d');if(!ctx)return null;
 var W=640,H=270,N=opt.labels.length,kind=opt.kind,lanes=Array.from({length:N},function(_,i){return (i+1)*W/(N+1)}),px=320,py=226,tx=320,ty=226,frame=0,last=0,stopped=false,chosen=-1,callback=null,started=0,drag=false,opened={},jump=0,slowUntil=0,keys={},targetLane=0,lastHit=0;
 var rooms=lanes.map(function(x,i){return {x:x,y:75,i:i}}),orbs=lanes.map(function(x,i){return {x:x,y:78,i:i}}),selectedAt=0,progress=0;
 var pad=E('div',undefined,'row km-pad');
 function label(i){return opt.tiles&&opt.tiles[i]!==undefined?opt.tiles[i]:opt.labels[i].length<=17?opt.labels[i]:String(i+1)}
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function text(s,x,y,size,c,max){ctx.fillStyle=c||'#fff';ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.fillText(String(s),x,y,max||180)}
 function line(x,y,x2,y2,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
 function diamond(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fill()}
 function tile(x,y,i,visible){rect(x-58,y-19,116,38,['#e2af55','#66cdb9','#b69ae5'][i]);text(visible?label(i):'?',x,y+6,21,'#172a38',108)}
 function hero(x,y,t){if(kind==='race'){rect(x-16,y-22,32,44,'#1c2837');rect(x-13,y-25,26,50,opt.color);rect(x-9,y-14,18,14,'#b5e5f6');rect(x-9,y+8,18,9,'#263848');rect(x-18,y-17,6,12,'#151c25');rect(x+12,y-17,6,12,'#151c25');rect(x-18,y+9,6,12,'#151c25');rect(x+12,y+9,6,12,'#151c25')}else{circle(x,y-15,11,'#f6d5aa');rect(x-10,y-4,20,20,opt.color);var leg=Math.sin(t*.02)*7;line(x-5,y+15,x-8+leg,y+25,'#25384b',5);line(x+5,y+15,x+8-leg,y+25,'#25384b',5);if(kind==='detective'){rect(x-17,y-25,34,7,'#684d36');rect(x-11,y-34,22,10,'#684d36');circle(x+15,y+1,7,'#d4f4fa');line(x+18,y+6,x+24,y+12,'#694f32',3)}}}
 function draw(t){var age=t-(started||t);if(kind==='race'||kind==='runner'){
  rect(0,0,W,H,kind==='race'?'#86b77e':'#101d35');rect(54,0,W-108,H,kind==='race'?'#485364':'#294464');
  for(var i=1;i<N;i++){var x=(lanes[i-1]+lanes[i])/2;for(var y=-30;y<H;y+=48)rect(x-2,(y+age*.12)%310-25,4,26,'#dce6d0')}
  for(var j=0;j<7;j++){var yy=(j*49+age*.12)%320-25;rect(17,yy,22,17,kind==='race'?'#346e55':'#5f86a8');rect(W-39,yy,22,17,kind==='race'?'#346e55':'#5f86a8')}
  var gy=chosen<0?62:62+Math.min(1,progress)*153;for(var a=0;a<N;a++){tile(lanes[a],gy,a,true);line(lanes[a]-64,gy+24,lanes[a]+64,gy+24,'#eaf6ff',2)}
  var obstacleY=145+Math.sin(age*.002)*45,oi=(Math.floor(age/1800)+1)%N;rect(lanes[oi]-16,obstacleY-12,32,24,kind==='race'?'#dd9850':'#b77f54');line(lanes[oi]-16,obstacleY-10,lanes[oi]+16,obstacleY+10,'#f7d9a0',3);hero(px,py-(t<jump?35:0),t);text(kind==='race'?'GRAND PRIX · '+(opt.score||0)+' útszakasz':'RUNNER · '+(opt.score||0)+' energiacella',W/2,18,15,'#f8ebba');for(var z=0;z<Math.min(30,opt.score||0);z++)rect(5,260-z*8,9,6,'#ffe27b');if(t<slowUntil)text('Akadály – rövid lassulás',W/2,258,14,'#ffec9f');
 }else if(kind==='detective'){
  rect(0,0,W,H,'#ead9b2');for(var i=0;i<rooms.length;i++){var r=rooms[i];rect(r.x-83,24,166,126,'#a17a55');rect(r.x-76,31,152,112,'#f6e5c4');rect(r.x-23,57,46,37,opened[i]?'#94bd9b':'#9a6942');rect(r.x-24,67,48,5,'#dfba69');text(opened[i]?'Nyom '+(i+1):'Láda '+(i+1),r.x,43,16,'#503b2e');if(opened[i])tile(r.x,115,i,true);line(r.x,150,r.x,225,'#af987b',5)}hero(px,py,t);text('NYOMKERESÉS',320,17,15,'#5b4431');
 }else{
  rect(0,0,W,H,'#234c45');for(var z=0;z<20;z++)circle((z*97+11)%W,(z*47+7)%H,2,'#83ba8c');
  for(var a=0;a<N;a++){var r=orbs[a];if(chosen<0){r.x=lanes[a]+Math.sin(age*.0017+a*2)*28;r.y=80+Math.cos(age*.002+a)*34}tile(r.x,r.y,a,true)}
  for(var k=0;k<2;k++){var x=145+k*310,y=140+Math.sin(age*.002+k*2)*58;circle(x,y,18,'#8e846d');circle(x-4,y-3,6,'#b8ab8b')}hero(px,py,t);text('TUDÁSARÉNA',320,18,15,'#e0f6c2');
 }}
 function stop(){if(stopped)return;stopped=true;if(frame)cancelAnimationFrame(frame);document.removeEventListener('keydown',down);document.removeEventListener('keyup',up);window.removeEventListener('blur',blur)}
 function arrive(){var f=callback;callback=null;if(f)f()}
 function choose(i){if(chosen>=0)return;opt.choose(i)}
 function nearest(x){var best=0;for(var i=1;i<lanes.length;i++)if(Math.abs(x-lanes[i])<Math.abs(x-lanes[best]))best=i;return best}
 function inspect(i){if(opened[i]||chosen>=0)return;opened[i]=true;status.textContent='Megtalált nyom: '+opt.labels[i]+'. A megoldást az alsó gombbal adhatod le.';opt.reveal&&opt.reveal(i)}
 function tick(t){if(stopped||!canvas.isConnected){stop();return}if(!started)started=t;if(!last)last=t;if(t-last<29){frame=requestAnimationFrame(tick);return}var dt=Math.min(.07,(t-last)/1000);last=t;
 if(chosen<0){var vx=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),vy=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);if(vx||vy){tx=clamp(px+vx*80,25,W-25);ty=clamp(py+vy*80,35,H-25)}}
 var dx=tx-px,dy=ty-py,d=Math.sqrt(dx*dx+dy*dy),speed=t<slowUntil?145:310;if(d>1){var step=Math.min(d,speed*dt);px+=dx/d*step;py+=dy/d*step}
 if(kind==='race'||kind==='runner'){var age=t-started,oy=145+Math.sin(age*.002)*45,oi=(Math.floor(age/1800)+1)%N;if(Math.abs(px-lanes[oi])<28&&Math.abs(py-oy)<27&&t>=jump&&t-lastHit>1200&&chosen<0){lastHit=t;slowUntil=t+750;status.textContent='Akadály! A tudáspontod nem változik.'}if(chosen>=0){progress=Math.min(1,(t-selectedAt)/1000);if(progress>=1&&Math.abs(px-tx)<5)arrive()}else if(py<94){choose(nearest(px))}}
 else if(kind==='detective'){if(chosen<0){rooms.forEach(function(r,i){if(Math.abs(px-r.x)<45&&Math.abs(py-r.y)<50)inspect(i)})}else if(d<5)arrive()}
 else{if(chosen<0){var age=t-started;for(var k=0;k<2;k++){var ax=145+k*310,ay=140+Math.sin(age*.002+k*2)*58;if(Math.hypot(px-ax,py-ay)<30&&t-lastHit>1200){lastHit=t;slowUntil=t+750;status.textContent='Akadály! Kerüld meg a következő követ.'}}orbs.forEach(function(r,i){if(chosen<0&&Math.abs(px-r.x)<38&&Math.abs(py-r.y)<24)choose(i)})}else if(d<5)arrive()}
 if(stopped)return;draw(t);frame=requestAnimationFrame(tick)}
 function select(i,done){if(chosen>=0)return;chosen=i;callback=done;selectedAt=last||performance.now();tx=kind==='arena'?orbs[i].x:lanes[i];ty=kind==='arena'?orbs[i].y:kind==='detective'?75:218;status.textContent='A választott út teljesítése…'}
 function point(x,y){if(chosen>=0)return;var r=canvas.getBoundingClientRect();tx=clamp((x-r.left)*W/r.width,25,W-25);ty=clamp((y-r.top)*H/r.height,35,H-25);if(kind==='race'||kind==='runner'){targetLane=nearest(tx);if(ty<94)choose(targetLane)}}
 if(window.PointerEvent){canvas.addEventListener('pointerdown',function(e){drag=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}point(e.clientX,e.clientY);e.preventDefault()});canvas.addEventListener('pointermove',function(e){if(drag)point(e.clientX,e.clientY)});['pointerup','pointercancel','lostpointercapture'].forEach(function(n){canvas.addEventListener(n,function(){drag=false})})}else{canvas.addEventListener('touchstart',function(e){if(e.touches.length){point(e.touches[0].clientX,e.touches[0].clientY);e.preventDefault()}},{passive:false});canvas.addEventListener('touchmove',function(e){if(e.touches.length){point(e.touches[0].clientX,e.touches[0].clientY);e.preventDefault()}},{passive:false});canvas.addEventListener('mousedown',function(e){point(e.clientX,e.clientY)})}
 function down(e){if(/^Arrow/.test(e.key)){e.preventDefault();keys[e.key]=true}else if(e.key===' '&&kind==='runner'&&e.target.tagName!=='BUTTON'){e.preventDefault();jump=(last||performance.now())+800}}function up(e){delete keys[e.key]}function blur(){keys={};drag=false}
 document.addEventListener('keydown',down);document.addEventListener('keyup',up);window.addEventListener('blur',blur);
 [['←',-80,0],['↑',0,-70],['↓',0,70],['→',80,0]].forEach(function(d){add(pad,B(d[0],function(){if(chosen<0){tx=clamp(px+d[1],25,W-25);ty=clamp(py+d[2],35,H-25)}}))});if(kind==='runner')add(pad,B('Ugrás',function(){jump=(last||performance.now())+800}));add(host,pad);
 draw(0);frame=requestAnimationFrame(tick);return {select:select,stop:stop,inspect:inspect,openAll:function(){rooms.forEach(function(r,i){inspect(i)})}}
}
window.KalandMechanics={kind:kind,names:names,instructions:instructions,mount:function(host,opt){return opt.kind==='build'?builder(host,opt):movement(host,opt)}};
})();
