
(()=>{
'use strict';
const books=window.YoungStarsData||[], root=document.getElementById('young'), extras=window.YoungStarsExtras||{};
const KEY='dtm.young-stars.v1', arts=['🚀','🛸','🌙','🌌'];
const path=new URLSearchParams(location.search);
const toNumber=x=>Number(x)||0;
let saved={}, book=null, unit=null, unitIndex=-1, step=0;
try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))saved=d;}catch{}
const done=saved.done&&typeof saved.done==='object'&&!Array.isArray(saved.done)?saved.done:{};
function record(name){const x=saved[name];return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}
const bonus=record('bonus'), tricky=record('tricky');
function store(){try{localStorage.setItem(KEY,JSON.stringify({...saved,done,bonus,tricky}));return true;}catch{return false;}}
const el=(tag,txt,c)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(c)a.className=c;return a;};
const put=(p,tag,t,c)=>{const a=el(tag,t,c);p.append(a);return a;};
const btn=(p,txt,fn,c)=>{const x=put(p,'button',txt,c);x.type='button';x.onclick=fn;return x;};
const link=(p,txt,url,c)=>{const a=put(p,'a',txt,c||'link-btn');a.href=url;return a;};
const focus=a=>{a.tabIndex=-1;a.focus({preventScroll:true});a.scrollIntoView({block:'nearest'});};
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const key=()=>book.volume+':'+unitIndex;
const vocabKey=(b,index,word)=>b.volume+':'+index+':'+word[0];
const title=t=>put(root,'h2',t,'focus');
const clear=()=>{stopVoice();root.replaceChildren();};
let speechToken=0;
function stopVoice(){speechToken++;window.speechSynthesis?.cancel();}
function voice(text,status,{lang='en-GB',slow=false}={}){
 stopVoice();const token=speechToken;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){status.textContent='Most nincs hang. A szöveg és a játék elérhető.';return false;}
 const list=synth.getVoices(), code=lang.slice(0,2).toLowerCase();
 const same=v=>v.lang.toLowerCase().split(/[-_]/)[0]===code;
 const v=list.find(x=>x.lang.toLowerCase().replace('_','-')===lang.toLowerCase())||list.find(same);
 if(list.length&&!v){status.textContent=code==='en'?'Nincs angol hang a készüléken. Nyisd meg az írott változatot!':'Nincs magyar hang a készüléken. Az utasítás itt olvasható.';return false;}
 const u=new SpeechSynthesisUtterance(text);u.lang=lang;if(v)u.voice=v;u.rate=slow?.75:book?.volume===1?.85:.95;
 const tell=m=>{if(token===speechToken&&status.isConnected)status.textContent=m;};
 u.onstart=()=>tell('Szól a hang…');u.onend=()=>tell('Elhangzott.');u.onerror=()=>tell('Nem indult el a hang. Használd az írott segítséget!');
 try{tell('Indítom a hangot…');synth.speak(u);return true;}catch{tell('Nem indult el a hang. Használd az írott segítséget!');return false;}
}
function sound(parent,label,get,language='en-GB'){
 const row=put(parent,'div',undefined,'row');
 const status=put(parent,'p','','muted status');status.setAttribute('role','status');
 btn(row,label,()=>voice(get(),status,{lang:language}));
 if(language==='en-GB')btn(row,'Lassabban',()=>voice(get(),status,{slow:true}));
 btn(row,'■ Leállítom',()=>{stopVoice();status.textContent='A hang leállt.';});
 return status;
}
function kidAudio(text){if(book?.volume===1)sound(root,'🔊 Mit csináljak?',()=>text,'hu-HU');}
function tile(parent,label,sub,icon,fn,tint){
 const b=btn(parent,'',fn,'tile');b.dataset.tint=tint;
 const i=put(b,'i',icon);i.setAttribute('aria-hidden','true');
 const words=put(b,'span');put(words,'strong',label);if(sub)put(words,'small',sub);
 return b;
}
function home(){
 clear();book=null;unit=null;
 const h=title('Válassz bolygót!');
 put(root,'p','A számok a köteteket jelölik. Bármelyiket kipróbálhatod.');
 const r=put(root,'div',undefined,'grid');
 books.forEach((b,i)=>tile(r,'Young Stars '+b.volume,'Kb. '+b.age+' éveseknek',arts[i],()=>world(b),b.volume));
 const last=saved.last&&books.find(b=>b.volume===saved.last.volume);
 if(last&&last.units[saved.last.index])btn(root,'▶ Folytatom: '+last.units[saved.last.index].titleHu,()=>launch(last,saved.last.index),'primary');
 const actions=put(root,'div',undefined,'row');
 btn(actions,'👥 Tanórai játékvezető',()=>classroom());
 const guide=put(root,'details');put(guide,'summary','Melyik kötetnél kezdjük?');
 put(guide,'p','A kor csak támpont, nem belépési feltétel. Mind a négy kötet szabadon megnyitható.');
 const g=put(guide,'ul');
 for(const tip of ['1. kötet: hallás és képek. Olvasás nélkül is végig lehet játszani.','2. kötet: rövid párbeszéd és természetes válaszok.','3. kötet: angol nyomok megértése, mondatkirakó és visszakeresés.','4. kötet: hétköznapi döntések, időrend és összetettebb angol mondatok.'])put(g,'li',tip);
 put(guide,'p','Órán próbáljátok ki közösen az első hangos feladatot. Otthon a gyerek a térképről választhat. Ha nincs angol készülékhang, a hangos feladatok írott változata is elérhető.');
 const refs=put(root,'details');put(refs,'summary','Kiadói anyagok szülőknek és tanároknak');
 books.forEach(b=>{const p=put(refs,'p');link(p,'Young Stars '+b.volume+' · Hivatalos diákmenü',b.officialUrl);});
 put(refs,'p','A játékszigetek új példákat használnak. A kiadói játékok és hangok a kiadó oldalán nyithatók meg.','muted');
 focus(h);
}
function world(b){
 clear();book=b;unit=null;
 const h=title('Young Stars '+b.volume+' · Kalandtérkép');
 const n=b.units.filter((_,i)=>done[b.volume+':'+i]===true).length;
 put(root,'p','⭐ '+n+' / '+b.units.length+' csillag','chip');
 const r=put(root,'div',undefined,'grid');
 b.units.forEach((x,i)=>tile(r,(i+1)+'. '+x.titleHu,x.title,done[b.volume+':'+i]===true?'⭐':arts[b.volume-1],()=>launch(b,i),b.volume));
 const extra=bonusGroup(b);
 if(extra.length)tile(r,'Titkos küldetések','Külön kihívások · '+extra.filter((_,i)=>bonus[b.volume+':'+i]===true).length+' / '+extra.length+' jelvény','🧭',()=>bonusMenu(b),b.volume);
 const pending=reviewList(b);
 if(pending.length)tile(r,'Szavak újra','A nehezebben ment szavak · '+pending.length,'🛰️',()=>reviewWords(b),b.volume);
 if(b.volume===1)tile(r,'ABC-rakéta','Hallgasd meg a betűket!','🔤',alphabet,1);
 btn(root,'← Másik kötet',home);focus(h);
}
function alphabet(){
 clear();
 const h=title('ABC-rakéta');
 put(root,'p','Koppints egy betűre! Hallgasd meg angolul.');
 const status=put(root,'p','','muted status');status.setAttribute('role','status');
 const a=put(root,'div',undefined,'row');
 for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')btn(a,letter,()=>voice('Letter '+letter+'.',status),'chipBtn').setAttribute('aria-label',letter+' betű angolul');
 btn(root,'← A térképhez',()=>world(book));focus(h);
}
function launch(b,i){
 book=b;unit=b.units[i];unitIndex=i;step=0;
 saved={...saved,last:{volume:b.volume,index:i}};store();
 lexicon();
}
function shell(t){
 clear();
 put(root,'p',book.volume+'. kötet · '+(unitIndex+1)+'. küldetés','marker');
 const h=title(t);
 const pips=put(root,'ol',undefined,'pips');pips.setAttribute('aria-label','A küldetés állomásai');
 for(const [i,t] of ['Szavak','Képjáték','Mese','Próba'].entries()){
  const x=put(pips,'li',i<step?'✓ '+t:t);if(i===step)x.setAttribute('aria-current','step');
 }
 focus(h);
 return h;
}
function nav(){
 const n=put(root,'div',undefined,'row');
 btn(n,'← A térképhez',()=>world(book));
 return n;
}
function lexicon(){
 step=0;shell(unit.titleHu);
 put(root,'p',book.volume===1?'Nyomd meg a képeket! Hallgasd meg a szavakat.':'Hallgasd meg a szavakat. Mondd utánuk, amit hallasz!');
 const status=put(root,'p','','muted status');status.setAttribute('role','status');
 const g=put(root,'div',undefined,'picture-grid');
 unit.words.forEach(([en,hu,icon])=>{
  const b=btn(g,'',()=>voice(en,status),'picture');
  put(b,'span',icon,'icon').setAttribute('aria-hidden','true');put(b,'small',en).lang='en-GB';
  if(book.volume!==1)put(b,'small',hu,'muted');
  b.setAttribute('aria-label',hu+'; angolul '+en+'. Felolvasás.');
 });
 kidAudio('Nyomd meg a képeket, és hallgasd meg a szavakat! Utána kezdődhet a képjáték.');
 const r=put(root,'div',undefined,'row');btn(r,'▶ Képjáték',()=>listenPictures(), 'primary');btn(r,'← A térképhez',()=>world(book));
}
function feedback(p,good,text){
 p.replaceChildren();const b=put(p,'div',undefined,good?'feedback ok':'feedback');
 put(b,'strong',good?'✓ Ügyes!':'Próbáld újra!');
 if(text)put(b,'p',text);
 return b;
}
function listenPictures(){
 step=1;const jobs=shuffle(unit.words).slice(0,book.volume===1?3:4);let at=0;
 function draw(){
  shell('Találd meg a képet!');
  const target=jobs[at], n=book.volume===1?3:4;
  put(root,'p',(at+1)+' / '+jobs.length,'marker');
  const ready=sound(root,'🔊 Hallgasd meg a szót!',()=>target[0]);
  const show=put(root,'details');put(show,'summary','Mutasd a szót írásban!');const read=put(show,'p',target[0],'prompt');read.lang='en-GB';
  kidAudio('Hallgasd meg az angol szót! Koppints arra a képre, amelyik hozzá illik!');
  const opts=shuffle([target,...shuffle(unit.words.filter(x=>x!==target)).slice(0,n-1)]);
  const grid=put(root,'div',undefined,'picture-grid'), fb=put(root,'div');fb.setAttribute('role','status');
  let locked=false;const buttons=[];
  for(const [en,hu,icon] of opts){
   const b=btn(grid,'',()=>{
    if(locked)return;
    if(en!==target[0]){tricky[vocabKey(book,unitIndex,target)]=true;store();const wrong=feedback(fb,false,hu+' nem az. Hallgasd meg még egyszer!');btn(wrong,'🔊 Újrahallgatom',()=>voice(target[0],ready));return;}
    locked=true;buttons.forEach(x=>x.disabled=true);
    const good=feedback(fb,true,target[0]+' = '+target[1]);
    const go=btn(good,at+1===jobs.length?'Jöhet a mese →':'Következő kép →',()=>{at++;if(at===jobs.length)story();else draw();},'primary');go.focus();
   },'picture');
   put(b,'span',icon,'icon').setAttribute('aria-hidden','true');if(book.volume>1)put(b,'small',hu);
   b.setAttribute('aria-label',hu);buttons.push(b);
  }
  nav();
 }
 draw();
}
function story(){
 step=2;shell('Hallgasd meg a mesét!');
 const status=sound(root,'🔊 Mesét hallgatok',()=>unit.story.join(' '));
 if(book.volume>1){
  const box=put(root,'div',undefined,'story');for(const line of unit.story)put(box,'p',line).lang='en-GB';
 }else{
  const d=put(root,'details');put(d,'summary','A mese leírva');for(const line of unit.story)put(d,'p',line).lang='en-GB';
 }
 if(Array.isArray(unit.storyHu)){
  const d=put(root,'details');put(d,'summary','Magyar segítség');for(const line of unit.storyHu)put(d,'p',line,'story-translate');sound(d,'🔊 Magyarul is meghallgatom',()=>unit.storyHu.join(' '),'hu-HU');
 }
 const q=unit.storyQuestion;
 kidAudio('Hallgasd meg a rövid angol mesét, aztán koppints egy válaszra! '+q.q);
 put(root,'h3',q.q);
 const photoAnswers=book.volume===1&&q.icons?.length===q.answers.length;
 const opts=put(root,'div',undefined,photoAnswers?'picture-grid':'choices'), fb=put(root,'div');fb.setAttribute('role','status');let locked=false;
 const buttons=shuffle(q.answers).map(ans=>{const b=btn(opts,photoAnswers?'':ans,()=>{
  if(locked)return;
  if(ans!==q.answers[0]){
   const b=feedback(fb,false,'Hallgasd meg a mesét újra, és figyelj a kérdésre!');
   btn(b,'🔊 Újra meghallgatom',()=>voice(unit.story.join(' '),status));return;
  }
  locked=true;buttons.forEach(x=>x.disabled=true);
  const b=feedback(fb,true,q.why);if(photoAnswers)sound(b,'🔊 Miért ez a jó válasz?',()=>q.why,'hu-HU');const go=btn(b,book.volume===1?'Jöhet a memóriajáték →':'Jöhet a mondatkirakó →',book.volume===1?memory:sentence,'primary');go.focus();
 },photoAnswers?'picture':undefined);if(photoAnswers){put(b,'span',q.icons[q.answers.indexOf(ans)],'icon').setAttribute('aria-hidden','true');b.setAttribute('aria-label',ans);}return b;});
 nav();
}
function memory(){
 step=3;shell('Keresd a képpárokat!');
 put(root,'p','Fordíts fel két lapot! Ha egyformák, megmaradnak.');
 kidAudio('Fordíts fel két lapot. Ha ugyanaz a kép van rajtuk, megtaláltál egy párt.');
 const g=put(root,'div',undefined,'grid'), status=put(root,'p','','muted status');status.setAttribute('role','status');
 const deck=shuffle(shuffle(unit.words).slice(0,3).flatMap((w,i)=>[{w,i},{w,i}]));
 let shown=[], matches=0, busy=false;const box=put(root,'div');
 const cards=deck.map(({w,i},k)=>{
  const b=btn(g,'✦',()=>{
   if(busy||b.disabled)return;
   b.textContent=w[2];b.className='memo up';b.disabled=true;b.setAttribute('aria-label',w[1]);voice(w[0],status);
   shown.push(k);if(shown.length<2)return;
   const [x,y]=shown;busy=true;
   if(deck[x].i===deck[y].i){
    cards[x].className=cards[y].className='memo matched';shown=[];busy=false;matches++;
    status.textContent='Pár megvan! '+matches+' / 3';
    if(matches===3)btn(box,'⭐ Begyűjtöm a csillagot',reward,'primary').focus();
   }else{
    status.textContent='Ez két külön kép.';
    btn(box,'Visszafordítom',()=>{
     box.replaceChildren();for(const n of [x,y]){cards[n].textContent='✦';cards[n].className='memo';cards[n].disabled=false;cards[n].setAttribute('aria-label',(n+1)+'. kártya');}
     shown=[];busy=false;cards[x].focus();
    }).focus();
   }
  },'memo');
  b.setAttribute('aria-label',(k+1)+'. kártya');
  return b;
 });
 nav();
}
function sentence(){
 step=3;shell('Rakd össze a mondatot!');
 const status=sound(root,'🔊 Meghallgatom a mondatot',()=>unit.line);
 put(root,'p',unit.lineHu,'prompt');
 const hint=put(root,'details');put(hint,'summary','Minta megnyitása');put(hint,'p',unit.line).lang='en-GB';
 const tray=put(root,'div',undefined,'row'), assembled=put(root,'div',undefined,'word-strip');assembled.setAttribute('aria-live','polite');
 const actions=put(root,'div',undefined,'row'), fb=put(root,'div');fb.setAttribute('role','status');
 const tiles=shuffle(unit.tiles.map((word,i)=>({word,i})));let selected=[],locked=false;const buttons=[];
 const check=btn(actions,'Ellenőrzés',()=>{
  if(locked||selected.length!==tiles.length)return;
  const got=selected.map(t=>t.word.toLowerCase()).join(' ');
  const need=unit.tiles.map(t=>t.toLowerCase()).join(' ');
  if(got!==need){
   if(book.volume===4){const b=feedback(fb,false,'Más szórend is lehet helyes. Ehhez a küldetéshez a hallott mondat sorrendjét keresd!');
    btn(b,'🔊 Újra meghallgatom',()=>voice(unit.line,status));}
   else{const b=feedback(fb,false,'A képernyőn ugyanazt a sorrendet keresd, mint amit hallasz!');
    btn(b,'🔊 Újra meghallgatom',()=>voice(unit.line,status));}
   return;
  }
  locked=true;buttons.forEach(x=>x.disabled=true);check.disabled=reset.disabled=true;
  const b=feedback(fb,true,unit.line+' = '+unit.lineHu);btn(b,book.volume===4?'Utolsó próba: mesesorrend →':'⭐ Begyűjtöm a csillagot',book.volume===4?sequence:reward,'primary').focus();
 },'primary');
 const reset=btn(actions,'Újrakezdem',()=>{if(locked)return;selected=[];buttons.forEach(x=>x.disabled=false);assembled.textContent='';check.disabled=true;fb.replaceChildren();});
 check.disabled=true;
 for(const t of tiles){const k=btn(tray,t.word,()=>{if(locked||k.disabled)return;selected.push(t);k.disabled=true;assembled.textContent=selected.map(x=>x.word).join(' ');check.disabled=selected.length!==tiles.length;},'chipBtn');k.lang='en-GB';buttons.push(k);}
 nav();
}
function sequence(){
 step=3;shell('Állítsd helyre a mese sorrendjét!');
 put(root,'p','Koppints a mondatokra abban a sorrendben, ahogy a mesében elhangzanak.');
 const status=sound(root,'🔊 Újrahallgatom a mesét',()=>unit.story.join(' '));
 const tray=put(root,'div',undefined,'choices'), built=put(root,'ol'), controls=put(root,'div',undefined,'row');
 const fb=put(root,'div');fb.setAttribute('role','status');
 const order=shuffle(unit.story.map((_,i)=>i));let chosen=[],buttons=[];
 const check=btn(controls,'Ellenőrzés',()=>{
  if(chosen.length!==unit.story.length||check.disabled)return;
  if(!chosen.every((v,i)=>v===i)){
   const wrong=feedback(fb,false,'Nézd meg, melyik mondat hangzik el először!');btn(wrong,'🔊 Meghallgatom',()=>voice(unit.story.join(' '),status));return;
  }
  check.disabled=reset.disabled=true;const good=feedback(fb,true,'Megvan a mese eredeti sorrendje.');btn(good,'⭐ Begyűjtöm a csillagot',reward,'primary').focus();
 },'primary');
 const reset=btn(controls,'Újrakezdem',()=>{chosen=[];built.replaceChildren();fb.replaceChildren();buttons.forEach(b=>b.disabled=false);check.disabled=true;buttons[0]?.focus();});
 check.disabled=true;
 for(const i of order){const b=btn(tray,unit.story[i],()=>{if(b.disabled)return;chosen.push(i);b.disabled=true;put(built,'li',unit.story[i]).lang='en-GB';check.disabled=chosen.length!==unit.story.length;});b.lang='en-GB';buttons.push(b);}
 nav();
}
function reward(){
 const fresh=done[key()]!==true;done[key()]=true;const ok=store();
 shell('⭐ Küldetés kész!');
 put(root,'p',fresh?'Megszerezted a csillagot.':'Ezt a csillagot már egyszer megszerezted. Jó volt újra gyakorolni!','prompt');
 if(!ok)put(root,'p','Ez a böngésző nem mentette el a csillagot. Ettől még tovább játszhatsz.','muted');
 const r=put(root,'div',undefined,'row');
 if(bonusGroup(book)[unitIndex])btn(r,'🧭 Titkos küldetés',()=>bonusRound(book,unitIndex),'primary');
 if(unitIndex+1<book.units.length)btn(r,'Következő küldetés →',()=>launch(book,unitIndex+1),bonusGroup(book)[unitIndex]?'':'primary');
 btn(r,'← A térképhez',()=>world(book));btn(r,'Újrajátszom',()=>launch(book,unitIndex));
}
function bonusGroup(b){return [extras.picture,extras.dialogue,extras.clues,extras.dispatch][b.volume-1]||[];}
const sideTitles=['Hangcsomagok','Párbeszédkapu','Angol nyomozó','Döntésküldetés'];
function bonusMenu(b){
 clear();book=b;unit=null;const h=title(sideTitles[b.volume-1]);
 put(root,'p','Egy helyszín, három új próba. Bármelyik mellékküldetést választhatod.');
 const grid=put(root,'div',undefined,'grid');
 bonusGroup(b).forEach((_,i)=>tile(grid,b.units[i].titleHu,'3 próba',bonus[b.volume+':'+i]===true?'🏅':'🧭',()=>bonusRound(b,i),b.volume));
 btn(root,'← A térképhez',()=>world(b));focus(h);
}
function bonusRound(b,i){
 book=b;unit=b.units[i];unitIndex=i;
 const bank=bonusGroup(b)[i];let j=0;
 function draw(){
  clear();
  if(j===bank.length){
   const h=title('A titkos küldetés sikerült!');const mark=put(root,'div','🏅','badge-pop');mark.setAttribute('aria-hidden','true');
   bonus[b.volume+':'+i]=true;
   const ok=store();
   put(root,'p',ok?'Megszerezted a mellékküldetés jelvényét.':'A küldetés kész, de a böngésző nem tudta elmenteni a jelvényt.','prompt');
   const r=put(root,'div',undefined,'row');
   if(bonusGroup(b)[i+1])btn(r,'Következő titkos küldetés →',()=>bonusRound(b,i+1),'primary');
   btn(r,'A titkos küldetésekhez',()=>bonusMenu(b));
   btn(r,'← A térképhez',()=>world(b));focus(h);return;
  }
  const task=bank[j], photo=b.volume===1;let over=false;
  put(root,'p',sideTitles[b.volume-1]+' · '+(j+1)+' / '+bank.length,'marker');
  const h=title(photo?'Melyik csomagra gondol a hang?':task.question);
  const a=sound(root,photo?'🔊 Hallgasd meg a nyomot!':'🔊 Angol nyom',()=>task.audio);
  if(photo){
   const d=put(root,'details');put(d,'summary','Mutasd a nyomot írásban!');put(d,'p',task.audio,'prompt').lang='en-GB';
   kidAudio('Hallgasd meg az angol nyomot! A két kép közül küldd a rakétába azt, amelyikről a hang beszél.');
  }else if(b.volume===2){
   const read=put(root,'details');put(read,'summary','Az angol nyom írásban');put(read,'p',task.audio,'prompt').lang='en-GB';
  }else put(root,'p',task.audio,'prompt').lang='en-GB';
  const choices=put(root,'div',undefined,photo?'picture-grid':'choices');
  const status=put(root,'div');status.setAttribute('role','status');
  const n=task.answers.map((v,id)=>[v,id]);const buttons=[];
  for(const [option,k] of shuffle(n)){
   const x=btn(choices,photo?'':option,()=>{
    if(over)return;
    const good=k===0, box=feedback(status,good,task.why);
    if(photo)sound(box,'🔊 Magyarázat',()=>task.why,'hu-HU');
    if(!good){btn(box,'🔊 Újrahallgatom az angol nyomot',()=>voice(task.audio,a));return;}
    over=true;buttons.forEach(y=>y.disabled=true);
    const go=btn(box,j+1===bank.length?'🏅 Jelvényem':'Következő nyom →',()=>{j++;draw();},'primary');go.focus();
   },photo?'picture':undefined);
   if(photo){put(x,'span',option[0],'icon').setAttribute('aria-hidden','true');x.setAttribute('aria-label',option[1]);}
   buttons.push(x);
  }
  btn(root,'← Titkos térkép',()=>bonusMenu(b));focus(h);
 }
 draw();
}
function reviewList(b){
 return b.units.flatMap((u,i)=>u.words.filter(w=>tricky[vocabKey(b,i,w)]===true).map(w=>({w,u,i})));
}
function reviewWords(b){
 book=b;unit=null;
 const list=reviewList(b).slice(0,6);let j=0, fixed=0;
 function draw(){
  clear();
  if(j===list.length){const h=title('A szópróba kész!');put(root,'p',fixed+' szót sikerült eltalálnod.');btn(root,'← A térképhez',()=>world(b),'primary');focus(h);return;}
  const {w,u,i}=list[j], choice=[w,...shuffle(u.words.filter(x=>x[0]!==w[0])).slice(0,2)];
  const h=title('Szópróba · '+(j+1)+' / '+list.length);
  const status=sound(root,'🔊 Szó meghallgatása',()=>w[0]);
  const d=put(root,'details');put(d,'summary','Mutasd leírva');put(d,'p',w[0],'prompt').lang='en-GB';
  const grid=put(root,'div',undefined,'picture-grid'), fb=put(root,'div');fb.setAttribute('role','status');let locked=false;
  const buttons=[];
  for(const item of shuffle(choice)){
   const x=btn(grid,'',()=>{
    if(locked)return;
    if(item!==w){const box=feedback(fb,false,'Hallgasd meg még egyszer!');btn(box,'🔊 Meghallgatom',()=>voice(w[0],status));return;}
    locked=true;buttons.forEach(x=>x.disabled=true);fixed++;delete tricky[vocabKey(b,i,w)];store();
    const box=feedback(fb,true,w[0]+' = '+w[1]);btn(box,'Tovább →',()=>{j++;draw();},'primary').focus();
   },'picture');
   put(x,'span',item[2],'icon').setAttribute('aria-hidden','true');if(b.volume>1)put(x,'small',item[1]);
   x.setAttribute('aria-label',item[1]);buttons.push(x);
  }
  btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 if(list.length)draw();else world(b);
}
function classroom(){
 clear();book=null;unit=null;
 const h=title('Tanórai játékvezető');
 put(root,'p','A játék adja a sorrendet. Te kérdezel és meghallgatod a válaszokat; azután a gyerekek átveszik a szerepeket.');
 const picker=put(root,'div',undefined,'row');
 const level=put(picker,'select');level.setAttribute('aria-label','Kötet');
 const set=put(picker,'select');set.setAttribute('aria-label','Küldetés');
 const stage=put(root,'div',undefined,'teacher-stage story');
 const hints=put(root,'p','','muted');
 const choices=put(root,'div',undefined,'row');
 let b=books[0], k=0, stepIndex=0;
 for(const v of books){const o=put(level,'option','Young Stars '+v.volume);o.value=String(v.volume);}
 function list(){
  set.replaceChildren();
  for(const [i,u] of b.units.entries()){const o=put(set,'option',(i+1)+'. '+u.titleHu);o.value=String(i);}
  set.value='0';k=0;stepIndex=0;render();
 }
 level.value=String(b.volume);
 level.onchange=()=>{b=books.find(v=>v.volume===Number(level.value))||books[0];list();};
 set.onchange=()=>{k=Number(set.value)||0;stepIndex=0;render();};
 function render(move=false){
  stopVoice();
  stage.replaceChildren();choices.replaceChildren();
  const u=b.units[k], [en,hu,icon]=u.words[0];
  const pair=[
   ['Keresd a képet!','Az egyik gyerek mutat vagy mond angolul egy szót, a párja megkeresi a hozzá tartozó képet. Utána cserélnek.','Point to the picture. Your turn!'],
   ['Kérdezz, válaszolj!','Az egyik játékos kérdez, a másik egy rövid angol választ mond. A szókártyákból választhatnak. Utána szerepcsere.','What do you see? I can see…'],
   ['Mutasd a nyomot!','Az egyik játékos elmond egy angol részletet a meséből, a másik rámutat arra, ami alapján megtalálta. Utána szerepcsere.','Which clue helped you?'],
   ['Indokold a választ!','Mindketten választanak, majd megkeresnek egy angol szót vagy mondatrészt, ami alátámasztja a döntésüket. Az egyik beszél, a másik visszakérdez.','I think… because… What do you think?']
  ][b.volume-1];
  const phases=[
   ['Közös rajt','Mutass egy szót a témából. Kérd meg a gyerekeket, hogy keressék meg a játék képei között. Ha elakadnak, játsszátok le még egyszer a hangot.',en],
   pair,
   ['Melyik nyom segített?','Kérj egy példát valamelyik pártól. A többiek mondjanak rá egy másik jó példát, vagy kérdezzenek vissza.',u.line]
  ];
  const [name,instruction,audio]=phases[stepIndex];
  put(stage,'p',(stepIndex+1)+'. lépés / 3 · '+u.titleHu,'marker');
  const phaseTitle=put(stage,'h3',name);phaseTitle.tabIndex=-1;
  put(stage,'p',instruction);
  if(stepIndex===0)put(stage,'p',icon+' '+en+' = '+hu,'prompt');
  else {const sample=put(stage,'p',audio,'prompt');sample.lang='en-GB';}
  sound(stage,'🔊 Angol minta',()=>audio);
  if(stepIndex>0)btn(choices,'← Előző lépés',()=>{stepIndex--;render(true);});
  if(stepIndex<2)btn(choices,'Következő lépés →',()=>{stepIndex++;render(true);},'primary');
  else btn(choices,'Újrakezdem a menetet',()=>{stepIndex=0;render(true);});
  const base='young-stars.html?kotet='+b.volume+'&kuldetes='+(k+1);
  link(choices,'Alapküldetés megnyitása',base);
  if(bonusGroup(b)[k])link(choices,'Titkos küldetés megnyitása',base+'&mod=titkos');
  hints.textContent='A játéklinket kivetítheted vagy megoszthatod. A nézet nem tárol tanulói adatot.';
  if(move)focus(phaseTitle);
 }
 list();btn(root,'← A bolygókhoz',home);focus(h);
}
window.speechSynthesis?.getVoices();
window.addEventListener('pagehide',stopVoice);
const b=books.find(x=>x.volume===toNumber(path.get('kotet')));
const j=toNumber(path.get('kuldetes'))-1;
if(books.length!==4){title('A játéklista nem töltődött be.');put(root,'p','Frissítsd az oldalt, vagy később próbáld újra.');}
else if(path.get('mod')==='ora')classroom();
else if(b&&path.get('mod')==='titkos'&&Number.isInteger(j)&&bonusGroup(b)[j])bonusRound(b,j);
else if(b&&path.get('mod')==='titkos')bonusMenu(b);
else if(b&&Number.isInteger(j)&&b.units[j])launch(b,j);
else if(b)world(b);
else home();
})();
