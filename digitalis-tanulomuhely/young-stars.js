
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
function store(){try{localStorage.setItem(KEY,JSON.stringify({...saved,done,bonus,tricky,wordMarks}));return true;}catch{return false;}}
const el=(tag,txt,c)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(c)a.className=c;return a;};
const put=(p,tag,t,c)=>{const a=el(tag,t,c);p.append(a);return a;};
const btn=(p,txt,fn,c)=>{const x=put(p,'button',txt,c);x.type='button';x.onclick=fn;return x;};
const link=(p,txt,url,c)=>{const a=put(p,'a',txt,c||'link-btn');a.href=url;return a;};
const focus=a=>{a.tabIndex=-1;a.focus({preventScroll:true});a.scrollIntoView({block:'nearest'});};
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const key=()=>book.volume+':'+unitIndex;
const vocabKey=(b,index,word)=>b.volume+':'+index+':'+word[0];
const title=t=>put(root,'h2',t,'focus');
const clear=()=>{stopVoice();root.classList.remove('beginner-active');root.replaceChildren();};
let speechToken=0, hungarianAudio=null, englishStudyAudio=null;
const HU_AUDIO_ORIGIN='https://lajkogabor1968.github.io/magyar-orosz/';
function stopVoice(){
 speechToken++;window.speechSynthesis?.cancel();
 if(englishStudyAudio){
  englishStudyAudio.onplaying=null;englishStudyAudio.onended=null;englishStudyAudio.onerror=null;
  englishStudyAudio.pause();englishStudyAudio.removeAttribute('src');englishStudyAudio.load();englishStudyAudio=null;
 }
 if(hungarianAudio){hungarianAudio.onplaying=null;hungarianAudio.onended=null;hungarianAudio.onerror=null;hungarianAudio.pause();hungarianAudio.removeAttribute('src');hungarianAudio.load();hungarianAudio=null;}
}
function hungarianClip(text){
 const clean=String(text).normalize('NFC').replace(/\s+/gu,' ').trim();
 const url=window.YoungStarsHungarianAudio?.[clean];
 return typeof url==='string'&&/^audio\/elevenlabs\/[a-f0-9]{32}\.mp3$/.test(url)?url:null;
}
function localHungarian(text,status,token,slow){
 const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>/^hu(?:[-_]|$)/i.test(v.lang));
 const tell=m=>{if(token===speechToken&&status.isConnected)status.textContent=m;};
 if(!voice||!window.SpeechSynthesisUtterance){tell('Nincs magyar készülékhang. Kérj segítséget egy felnőttől!');return false;}
 const u=new SpeechSynthesisUtterance(text);u.lang=voice.lang;u.voice=voice;u.rate=slow?.75:1;
 u.onstart=()=>tell('Magyar készülékhang szól.');u.onend=()=>tell('Elhangzott.');u.onerror=()=>tell('Nem indult el a magyar hang.');
 try{synth.speak(u);return true;}catch{tell('Nem indult el a magyar hang.');return false;}
}
function playHungarian(text,status,token,slow){
 const tell=m=>{if(token===speechToken&&status.isConnected)status.textContent=m;};
 const url=hungarianClip(text);
 const unavailable=()=>{if(token!==speechToken)return;if(hungarianAudio){hungarianAudio.onended=null;hungarianAudio.onerror=null;hungarianAudio.pause();hungarianAudio=null;}localHungarian(text,status,token,slow);};
 if(!url){return localHungarian(text,status,token,slow);}
 const audio=new Audio(HU_AUDIO_ORIGIN+url);hungarianAudio=audio;
 audio.playbackRate=slow?.75:1;
 audio.onplaying=()=>tell('Szól a hang…');
 audio.onended=()=>tell('Elhangzott.');
 audio.onerror=unavailable;
 try{tell('Indítom a hangot…');audio.play().catch(unavailable);return true;}catch{unavailable();return false;}
}
function studyEnglishClip(text){
 const key=String(text).normalize('NFC').replace(/\s+/gu,' ').trim();
 const url=window.YoungStarsEnglishStudyAudio?.[key];
 return typeof url==='string'&&/^young-stars-en-audio\/[a-f0-9]{32}\.mp3$/.test(url)?url:null;
}
function voice(text,status,{lang='en-GB',slow=false,onUnavailable,studyRecording=false}={}){
 stopVoice();const token=speechToken;
 if(lang==='hu-HU')return playHungarian(text,status,token,slow);
 const clip=studyRecording&&lang==='en-GB'?studyEnglishClip(text):null;
 if(clip){
  const audio=new Audio(clip);englishStudyAudio=audio;
  const tell=m=>{if(token===speechToken&&status.isConnected)status.textContent=m;};
  const fallback=()=>{if(token===speechToken&&status.isConnected)voice(text,status,{lang,slow,onUnavailable});};
  audio.playbackRate=slow?.8:1;
  audio.onplaying=()=>tell('Szól a brit angol felvétel…');
  audio.onended=()=>tell('Elhangzott.');
  audio.onerror=fallback;
  try{tell('Indítom a felvételt…');audio.play().catch(fallback);return true;}catch{fallback();return false;}
 }
 const fail=()=>{
  if(token!==speechToken||!status.isConnected)return;
  status.textContent=onUnavailable?'Az angol hang most nem érhető el. Az írott segítség megnyílt.':'Az angol hang most nem érhető el. A játék szöveggel folytatható.';
  onUnavailable?.();
 };
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){fail();return false;}
 const list=synth.getVoices(), code=lang.slice(0,2).toLowerCase();
 const same=v=>v.lang.toLowerCase().split(/[-_]/)[0]===code;
 const v=list.find(x=>x.lang.toLowerCase().replace('_','-')===lang.toLowerCase())||list.find(same);
 if(list.length&&!v){fail();return false;}
 const u=new SpeechSynthesisUtterance(text);u.lang=lang;if(v)u.voice=v;u.rate=slow?.75:book?.volume===1?.85:.95;
 const tell=m=>{if(token===speechToken&&status.isConnected)status.textContent=m;};
 u.onstart=()=>tell('Szól a hang…');u.onend=()=>tell('Elhangzott.');u.onerror=fail;
 try{tell('Indítom a hangot…');synth.speak(u);return true;}catch{fail();return false;}
}
function sound(parent,label,get,language='en-GB',onUnavailable,studyRecording=false){
 const row=put(parent,'div',undefined,'row');
 const status=put(parent,'p','','muted status');status.setAttribute('role','status');
 btn(row,label,()=>voice(get(),status,{lang:language,onUnavailable,studyRecording}));
 const slow=btn(row,'Lassabban',()=>voice(get(),status,{lang:language,slow:true,onUnavailable,studyRecording}));
 if(language==='hu-HU')slow.setAttribute('aria-label','Magyar felolvasás lassabban');
 btn(row,'■ Leállítom',()=>{stopVoice();status.textContent='A hang leállt.';});
 return status;
}
function kidAudio(text){
 if(!book)return;
 if(hungarianClip(text)||book.volume===1)sound(root,'🔊 Mit csináljak?',()=>text,'hu-HU');
}
function tile(parent,label,sub,icon,fn,tint){
 const b=btn(parent,'',fn,'tile');b.dataset.tint=tint;
 const i=put(b,'i',icon);i.setAttribute('aria-hidden','true');
 const words=put(b,'span');put(words,'strong',label);if(sub)put(words,'small',sub);
 return b;
}
// Olvasást nem igénylő, külön kezdőút. Nem írja felül a teljes leckék csillagait.
function beginnerRoute(b=books.find(x=>x.volume===1),i=0){
 if(!b||!b.units[i]){home();return;}
 book=b;unit=b.units[i];unitIndex=i;
 const words=unit.words.filter(w=>Array.isArray(w)&&w[0]&&w[1]&&w[2]);
 if(words.length<3){launch(b,i);return;}
 const jobs=shuffle(words).slice(0,Math.min(5,words.length));
 let at=0,learnAt=0,firstScore=0,correct=0,heard=0,pictureCorrect=0,skips=0;
 function base(icon,label){clear();const h=title(icon+' '+label);root.classList.add('beginner-active');focus(h);return h;}
 function action(p,icon,label,fn,primary=false){const x=btn(p,icon+' '+label,fn,primary?'primary beginner-action':'beginner-action');x.setAttribute('aria-label',label);return x;}
 function guide(text){const row=put(root,'div',undefined,'row');const status=put(root,'p','','muted status');status.setAttribute('role','status');action(row,'🔊','Mit csináljak?',()=>voice(text,status,{lang:'hu-HU'}));}
 function exit(){action(root,'🏠','Kezdőlap',()=>home());}
 function progress(n,total){const p=put(root,'p',Array.from({length:total},(_,k)=>k<n?'★':'☆').join(' '),'beginner-stars');p.setAttribute('aria-label',n+' / '+total+' lépés');}
 function learn(){
  base('👂','Hallgasd!');progress(learnAt,words.length);
  const w=words[learnAt];guide('Koppints a nagy képre! Hallgasd meg a szót angolul, majd mondd utána! A nyíllal továbbmehetsz.');
  const status=put(root,'p','','muted status');status.setAttribute('role','status');
  const g=put(root,'div',undefined,'beginner-single');
  const written=put(root,'p',w[0],'prompt');written.lang='en-GB';written.hidden=true;
  const help=()=>{written.hidden=false;};
  const pic=btn(g,'',()=>voice(w[0],status,{onUnavailable:help}),'picture beginner-picture');
  put(pic,'span',w[2],'icon').setAttribute('aria-hidden','true');put(pic,'small','🔊');pic.setAttribute('aria-label',w[1]+' angol hangja');
  const row=put(root,'div',undefined,'row');action(row,'🔊','Újra',()=>voice(w[0],status,{slow:true,onUnavailable:help}));action(row,'➡️',learnAt+1<words.length?'Következő':'Játék',()=>{if(++learnAt<words.length)learn();else play()},true);
  exit();
 }
 function play(){
  base('🎯','Keresd a képet!');progress(at,jobs.length);
  guide('Koppints a hangszóróra! Hallgasd meg az angol szót! Utána válaszd ki a hozzá tartozó képet.');
  const target=jobs[at],status=put(root,'p','','muted status');status.setAttribute('role','status');
  const row=put(root,'div',undefined,'row'),g=put(root,'div',undefined,'picture-grid'),fb=put(root,'div');fb.setAttribute('role','status');
  const hint=put(root,'div',undefined,'beginner-single');hint.hidden=true;root.insertBefore(hint,g);
  let listened=false,locked=false,first=true,pictureMode=false;const buttons=[];
  function next(){if(++at<jobs.length)play();else result();}
  const unlock=()=>buttons.forEach(x=>x.disabled=false);
  function openPictures(){
   if(locked||pictureMode||listened||!g.isConnected)return;
   stopVoice();pictureMode=true;audioButton.disabled=true;unlock();
   status.textContent='Nincs angol hang. Keresd a minta párját! Ez nem hallásfeladat.';
   const sample=put(hint,'p',target[2],'prompt');sample.setAttribute('role','img');sample.setAttribute('aria-label','Minta: '+target[1]);hint.hidden=false;buttons[0]?.focus();
  }
  const audioButton=action(row,'🔊','Angol szó',()=>{
   // Csak a ténylegesen végighallgatott hang nyitja a pontozott hallásfeladatot.
   const synth=window.speechSynthesis;if(!synth||!window.SpeechSynthesisUtterance){openPictures();return;}
   const voices=synth.getVoices();const v=voices.find(x=>/^en-GB$/i.test(x.lang))||voices.find(x=>/^en(?:[-_]|$)/i.test(x.lang));
   if(!v){openPictures();return;}
   stopVoice();const token=speechToken,u=new SpeechSynthesisUtterance(target[0]);u.lang=v.lang;u.voice=v;u.rate=.85;
   const current=()=>token===speechToken&&g.isConnected&&!locked&&!pictureMode;
   const fallback=()=>{if(current())openPictures();};
   const watchdog=setTimeout(fallback,6500);
   u.onend=()=>{clearTimeout(watchdog);if(!current())return;if(!listened)heard++;listened=true;unlock();status.textContent='Most válassz képet!';};
   u.onerror=()=>{clearTimeout(watchdog);fallback();};
   status.textContent='Hallgasd!';try{synth.speak(u);}catch{clearTimeout(watchdog);fallback();}
  },true);
  for(const w of shuffle([target,...shuffle(words.filter(x=>x[0]!==target[0]&&x[2]!==target[2])).slice(0,2)])){
   const x=btn(g,'',()=>{if((!listened&&!pictureMode)||locked)return;if(w[0]!==target[0]){first=false;feedback(fb,false,pictureMode?'Nézd meg még egyszer a mintát!':'🔊 Hallgasd meg újra!');return;}locked=true;if(pictureMode)pictureCorrect++;else{correct++;if(first)firstScore++;}buttons.forEach(y=>y.disabled=true);const box=feedback(fb,true,'⭐');action(box,'➡️','Tovább',next,true).focus();},'picture beginner-picture');
   put(x,'span',w[2],'icon').setAttribute('aria-hidden','true');x.setAttribute('aria-label',w[1]);x.disabled=true;buttons.push(x);
  }
  action(root,'⏭️','Most kihagyom',()=>{if(locked)return;locked=true;skips++;next();});exit();
 }
 function result(){
  base('⭐','Ügyes voltál!');progress(correct+pictureCorrect,jobs.length);
  put(root,'p',heard?'Hallás: '+firstScore+' / '+heard+' elsőre helyes · '+correct+' megoldott.':'Hallás: nem mértük.','prompt');
  if(pictureCorrect)put(root,'p','Képes párok: '+pictureCorrect+' (halláspont nélkül).','prompt');
  if(skips)put(root,'p','Kihagyott: '+skips+'.','muted');
  put(root,'p','Ez külön gyakorlás. Nem változtatja meg a rendes lecke csillagait.','muted');
  guide('Véget ért a játék! Ha szeretnél még játszani, koppints a kör alakú nyílra! A jobbra mutató nyíllal a következő témához jutsz.');
  action(root,'🔄','Újra',()=>beginnerRoute(b,i),true);if(b.units[i+1])action(root,'➡️','Következő téma',()=>beginnerRoute(b,i+1),true);
  action(root,'🗺️','Minden téma',()=>world(b));exit();
 }
 base('🚀','Első angol kalandom');guide('Üdv! Koppints a nagy rakétára! Először angol szavakat hallgatunk, utána képeket keresünk.');
 action(root,'🚀','Indulás',learn,true);action(root,'🗺️','Témát választok',()=>world(b));exit();
}
function home(){
 clear();book=null;unit=null;
 const h=title('Válassz bolygót!');
 const first=books.find(b=>b.volume===1);if(first){const intro=put(root,'div',undefined,'beginner-entry');const start=tile(intro,'Első angol kalandom','Képek és hangok · olvasás nélkül','🚀',()=>beginnerRoute(first,0),1);start.classList.add('primary');sound(intro,'🔊 Segítség az induláshoz',()=> 'Ha most kezded az angolt, koppints a nagy rakétára!','hu-HU');}
 put(root,'p','A számok a köteteket jelölik. Bármelyiket kipróbálhatod.');
 const r=put(root,'div',undefined,'grid');
 books.forEach((b,i)=>tile(r,'Young Stars '+b.volume,'Kb. '+b.age+' éveseknek',arts[i],()=>world(b),b.volume));
 const last=saved.last&&books.find(b=>b.volume===saved.last.volume);
 if(last&&last.units[saved.last.index])btn(root,'▶ Folytatom: '+last.units[saved.last.index].titleHu,()=>launch(last,saved.last.index),'primary');
 const actions=put(root,'div',undefined,'row');
 btn(actions,'🎮 Szójátékok',wordHub,'primary');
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
 const actions=put(root,'div',undefined,'row');btn(actions,'⭐ Fejlődésem',()=>learningProgress(b));btn(actions,'🔄 Vegyes ismétlés',()=>mixedReview(b));
 const r=put(root,'div',undefined,'grid');
 b.units.forEach((x,i)=>tile(r,(i+1)+'. '+x.titleHu,x.title,done[b.volume+':'+i]===true?'⭐':arts[b.volume-1],()=>launch(b,i),b.volume));
 tile(r,'Szójátékok','Képek, hangok, színküldetés és összekötő','🎮',()=>wordTopics(b),b.volume);
 tile(r,adventureData[b.volume-1].name,'Játékos alkalmazás · előbb tanulj!',adventureData[b.volume-1].icon,()=>adventure(b),b.volume);
 for(const game of extraAdventures.filter(g=>g.volume===b.volume))tile(r,game.name,done[b.volume+':'+game.topic]?'Játssz angolul!':'Előbb teljesítsd a felkészítő leckét!',game.icon,()=>themedAdventure(b,game),b.volume);
 const extra=bonusGroup(b);
 if(extra.length)tile(r,'Titkos küldetések','Külön kihívások · '+extra.filter((_,i)=>bonus[b.volume+':'+i]===true).length+' / '+extra.length+' jelvény','🧭',()=>bonusMenu(b),b.volume);
 const pending=reviewList(b);
 if(pending.length)tile(r,'Szavak újra','A nehezebben ment szavak · '+pending.length,'🛰️',()=>reviewWords(b),b.volume);
 if(b.volume===1){const first=b.units.findIndex((_,i)=>!done[b.volume+':'+i]);tile(root,'Képes-hangos gyakorlás','Kezdőknek · olvasás nélkül','🚀',()=>beginnerRoute(b,Math.max(0,first)),1);}
 if(b.volume===1)tile(r,'ABC-rakéta','Hallgasd meg a betűket!','🔤',alphabet,1);
 btn(root,'← Másik kötet',home);focus(h);
}

// Original interactive situational games.
const adventureData=[
 {name:'Rakétapakoló',icon:'🚀',intro:'Rakd a megfelelő tárgyakat a rakétába!',topic:4,items:[['Put the ball in the rocket.','labda','⚽'],['Put the teddy in the rocket.','mackó','🧸'],['Put the kite in the rocket.','papírsárkány','🪁'],['Put the train in the rocket.','vonat','🚂'],['Put the doll in the rocket.','baba','🪆']]},
 {name:'Gyümölcspiac',icon:'🛒',intro:'Szolgáld ki az angolul beszélő vásárlókat!',topic:13,items:[['Two apples, please.','két alma','🍎🍎'],['Three oranges, please.','három narancs','🍊🍊🍊'],['A lemon, please.','egy citrom','🍋'],['Some grapes, please.','szőlő','🍇'],['A basket, please.','kosár','🧺']]},
 {name:'Könyvtári útvesztő',icon:'🧭',intro:'Kövesd az angol útbaigazítást!',topic:11,items:[]},
 {name:'Bőröndpakoló',icon:'🧳',intro:'Készítsd össze a kiránduláshoz szükséges tárgyakat!',topic:9,items:[['Pack a torch.','zseblámpa','🔦'],['Pack a map.','térkép','🗺️'],['Pack a tent.','sátor','⛺'],['Pack a backpack.','hátizsák','🎒'],['Pack a bottle of water.','víz','💧']]}
];

// Alternate utterances preserve a single unambiguous target per picture.
const adventureVariants={
 'Rakétapakoló':[
 ['Find the ball.','Can you find the ball?'],['Find the teddy.','Where is the teddy?'],['Find the kite.','Can you see the kite?'],['Find the train.','Where is the train?'],['Find the doll.','Can you see the doll?']],
 'Gyümölcspiac':[
 ['Can I have two apples?','I would like two apples.'],['Can I have three oranges?','I would like three oranges.'],['Can I have a lemon?','I would like a lemon.'],['Can I have some grapes?','I would like some grapes.'],['Can I have a basket?','I need a basket.']],
 'Bőröndpakoló':[
 ['We need a torch.','Find the torch.'],['We need a map.','Find the map.'],['We need a tent.','Find the tent.'],['We need a backpack.','Find the backpack.'],['We need some water.','Find the water.']],
 zoo:[
 ['Where is the bird?','Can you see the bird?'],['Where is the duck?','Can you see the duck?'],['Where is the flower?','Can you see the flower?'],['Where is the tree?','Can you see the tree?'],['Where is the sun?','Can you see the sun?']],
 dress:[
 ['Find the coat.','It is cold. Put on the coat.'],['Find the boots.','It is wet. Put on the boots.'],['Find the cap.','Put the cap on your head.'],['Find the scarf.','Put the scarf around your neck.']],
 restaurant:[
 ['Can I have a sandwich?','I would like one sandwich.'],['Can I have some rice?','I would like some rice.'],['Can I have some beans?','I would like some beans.'],['Can I have rice and beans?','I would like both rice and beans.'],['Can I have two sandwiches?','I would like two sandwiches.']],
 travel:[
 ['We travelled by train.','Our journey was by train.'],['We went to a castle.','We explored a castle.'],['There was a big clock.','We found a big clock.'],['We visited a lake.','There was a lake.'],['We went for a walk in the forest.','We walked among the trees.']]
};
function variedInstruction(data,task){
 const bank=data.tasks||data.items, alternatives=adventureVariants[data.id||data.name]?.[bank.indexOf(task)]||[];
 return shuffle([task[0],...alternatives])[0];
}
function chooseAdventureMode(parent,start){
 put(parent,'h3','Mennyit szeretnél játszani?');
 const row=put(parent,'div',undefined,'row');
 btn(row,'Rövid játék',()=>start(false),'primary');
 btn(row,'Nagy kaland',()=>start(true));
 put(parent,'p','A nagy kalandban többféle angol megfogalmazást hallasz.','muted');
}

function adventure(b,longMode){
 book=b;const data=adventureData[b.volume-1];const index=data.topic;
 if(!done[b.volume+':'+index]){
 clear();const h=title(data.icon+' '+data.name);
 put(root,'p','Először tanuld meg a játékhoz szükséges angolt!');
 btn(root,'▶ Felkészülök: '+b.units[index].titleHu,()=>launch(b,index),'primary');
 btn(root,'← A térképhez',()=>world(b));focus(h);return;
 }
 if(b.volume===3){mazeAdventure(b,longMode);return;}
 if(longMode===undefined){clear();const h=title(data.icon+' '+data.name);put(root,'p',data.intro);chooseAdventureMode(root,m=>adventure(b,m));btn(root,'← A térképhez',()=>world(b));focus(h);return;}
 const tasks=longMode?[...shuffle(data.items),...shuffle(data.items)]:shuffle(data.items);let at=0,score=0,errors=0;
 function draw(){
 clear();const h=title(data.icon+' '+data.name);
 put(root,'p',data.intro);
 put(root,'p','Küldetés: '+(at+1)+' / '+tasks.length,'chip');
 const task=tasks[at],instruction=variedInstruction(data,task);sound(root,'🔊 Angol utasítás',()=>instruction);
 const read=put(root,'details');put(read,'summary','Mutasd az utasítást!');put(read,'p',instruction,'prompt').lang='en-GB';
 const tray=put(root,'div',undefined,'game-progress');
 for(let i=0;i<tasks.length;i++)put(tray,'span',i<at?tasks[i][2]:'☆',i<at?'filled':'');
 const grid=put(root,'div',undefined,'picture-grid'),fb=put(root,'div');fb.setAttribute('role','status');
 let first=true,locked=false;const buttons=[];
 for(const item of shuffle([task,...shuffle(data.items.filter(x=>x!==task)).slice(0,3)])){
 const x=btn(grid,'',()=>{
 if(locked)return;
 if(item!==task){first=false;errors++;feedback(fb,false,'Hallgasd meg még egyszer!');return;}
 locked=true;if(first)score++;buttons.forEach(y=>y.disabled=true);
 const good=feedback(fb,true,task[2]+' '+task[1]);btn(good,at+1===tasks.length?'Eredményem →':'Következő →',()=>{at++;if(at===tasks.length)finish();else draw();},'primary').focus();
 },'picture');put(x,'span',item[2],'icon');x.setAttribute('aria-label',item[1]);buttons.push(x);
 }
 btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 function finish(){adventureResult(b,data,score,tasks.length,errors);}
 draw();
}
function adventureResult(b,data,score,total,errors){
 clear();const h=title('🏅 '+data.name+' – kész!');
 put(root,'p','Elsőre helyes: '+score+' / '+total,'prompt');
 put(root,'p',Math.round(100*score/total)+'% · Téves próbálkozások: '+errors);
 const marks=record('adventures');marks[b.volume]=Math.max(marks[b.volume]||0,Math.round(100*score/total));saved={...saved,adventures:marks};store();
 btn(root,'Újrajátszom',()=>adventure(b),'primary');btn(root,'← A térképhez',()=>world(b));focus(h);
}
function mazeAdventure(b,longMode){
 const data=adventureData[2];if(longMode===undefined){clear();const h=title(data.icon+' '+data.name);chooseAdventureMode(root,m=>mazeAdventure(b,m));btn(root,'← A térképhez',()=>world(b));focus(h);return;}
 const routes=longMode?[[0,1,0,3,0,1,0,3,0],[0,3,0,1,0,1,0,3,0]]:[[0,1,0,3,0],[0,3,0,1,0],[0,0,1,0,3]];
 const route=shuffle(routes)[0];const commands={0:['Go straight.','up'],1:['Turn right.','right'],3:['Turn left.','left']};const moves=route.map(k=>commands[k]);
 let gx=1,gy=4,gh=0;for(const k of route){if(k)gh=(gh+k)%4;else{gx+=[0,1,0,-1][gh];gy+=[-1,0,1,0][gh];}}
 let at=0,x=1,y=4,heading=0,score=0,errors=0;
 const directions=['up','right','down','left'];
 const delta=[[0,-1],[1,0],[0,1],[-1,0]];
 function draw(){
 clear();const h=title('🧭 Könyvtári útvesztő');
 put(root,'p','Juss el a könyvtárhoz! A nyíl mutatja, merre nézel. A fordulás nem lépés.');
 put(root,'p','Utasítás: '+(at+1)+' / '+moves.length,'chip');
 const board=put(root,'div');board.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:320px;margin:12px auto';
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){
 const active=col===x&&row===y,goal=col===gx&&row===gy;
 const c=put(board,'div',active?['⬆️','➡️','⬇️','⬅️'][heading]:goal?'📚':'·');
 c.style.cssText='display:grid;place-items:center;aspect-ratio:1;border:1px solid #aeb8db;border-radius:8px;font-size:1.6rem;background:'+(active?'#ffeb99':goal?'#b9edcc':'#edf2ff');
 }
 const task=moves[at];sound(root,'🔊 Hallgasd meg az utasítást!',()=>task[0]);
 const details=put(root,'details');put(details,'summary','Mutasd a mondatot!');put(details,'p',task[0],'prompt');
 const row=put(root,'div',undefined,'row'),fb=put(root,'div');fb.setAttribute('role','status');let first=true,locked=false;
 for(const [label,k] of [['⬆️ Előre','up'],['↪️ Jobbra fordulok','right'],['↩️ Balra fordulok','left']]){
 btn(row,label,()=>{
 if(locked)return;
 if(k!==task[1]){first=false;errors++;feedback(fb,false,'Figyelj az angol irányra!');return;}
 locked=true;if(first)score++;
 if(k==='right')heading=(heading+1)%4;else if(k==='left')heading=(heading+3)%4;else{x+=delta[heading][0];y+=delta[heading][1];}
 at++;if(at===moves.length)adventureResult(b,data,score,moves.length,errors);else draw();
 });
 }
 btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 draw();
}


const extraAdventures=[
 {id:'zoo',volume:1,topic:7,name:'Állati kincskeresés',icon:'🐾',intro:'Keresd meg a park lakóit!',tasks:[
 ['Find the bird.','madár','🐦'],['Find the duck.','kacsa','🦆'],['Find the flower.','virág','🌼'],['Find the tree.','fa','🌳'],['Find the sun.','nap','☀️']]},
 {id:'dress',volume:2,topic:7,name:'Öltöztesd fel a hőst!',icon:'👕',intro:'Készítsd fel a hőst az esős napra!',tasks:[
 ['Put on the coat.','kabát','🧥'],['Put on the boots.','csizma','🥾'],['Put on the cap.','sapka','🧢'],['Put on the scarf.','sál','🧣']]},
 {id:'restaurant',volume:3,topic:4,name:'Csillagétterem',icon:'🍽️',intro:'Vidd a megfelelő ételt a vendég asztalához!',tasks:[
 ['A sandwich, please.','szendvics','🥪'],['Some rice, please.','rizs','🍚'],['Some beans, please.','bab','🫘'],['Rice and beans, please.','rizs és bab','🍚🫘'],['Two sandwiches, please.','két szendvics','🥪🥪']]},
 {id:'travel',volume:4,topic:6,name:'Utazási nyomozó',icon:'🚆',intro:'Derítsd ki, mit mesélnek a kirándulók!',tasks:[
 ['We went by train.','Vonattal mentünk.','🚆'],['We visited a castle.','Meglátogattunk egy várat.','🏰'],['We saw a big clock.','Láttunk egy nagy órát.','🕰️'],['We saw a lake.','Láttunk egy tavat.','🌊'],['We walked in the forest.','Az erdőben sétáltunk.','🌳']]}
];
function adventureScene(stage,data,collected){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 200');svg.setAttribute('role','img');svg.setAttribute('aria-label',data.name+' – '+collected.map(t=>t[1]).join(', '));svg.style.cssText='display:block;width:100%;max-width:560px;height:auto;margin:auto';
 const n=(tag,attrs,text)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(text!==undefined)a.textContent=text;svg.append(a);return a;};
 const rect=(x,y,w,h,fill,rx=0)=>n('rect',{x,y,width:w,height:h,fill,rx});
 const circle=(cx,cy,r,fill)=>n('circle',{cx,cy,r,fill});
 const line=(d,fill,stroke='#34456d',width=2)=>n('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
 const text=(x,y,t,size=28)=>n('text',{x,y,'text-anchor':'middle','font-size':size},t);
 rect(0,0,360,200,'#deefff',15);
 if(data.id==='dress'){
 rect(0,146,360,54,'#b9dbe9');for(let i=0;i<8;i++)line('M'+(20+i*43)+' 15 l-7 16','none','#85b6d6',2);
 circle(180,63,29,'#f8ce9e');line('M151 62 Q140 23 180 29 Q219 24 209 61 Q198 40 180 46 Q165 38 151 62','#76543e');
 circle(169,65,3,'#334365');circle(191,65,3,'#334365');line('M173 76 Q180 83 187 76','none','#9b574f');
 rect(155,92,50,53,'#f2b857',12);line('M156 99 L135 125 M204 99 L225 125','none','#f8ce9e',15);
 rect(158,141,19,37,'#637ab5',5);rect(183,141,19,37,'#637ab5',5);
 rect(151,173,27,13,'#fff8df',5);rect(183,173,27,13,'#fff8df',5);
 const has=w=>collected.some(t=>t[1]===w);
 if(has('kabát')){line('M155 91 L139 98 L124 126 L140 134 L154 116 L151 148 L209 148 L206 116 L220 134 L236 126 L221 98 L205 91 Z','#e3a331');line('M180 94 V148','none','#805929');}
 if(has('csizma')){rect(155,157,24,29,'#4e8d92',5);rect(182,157,24,29,'#4e8d92',5);rect(148,176,31,11,'#315d66',5);rect(182,176,31,11,'#315d66',5);}
 if(has('sapka')){line('M150 52 Q150 22 180 22 Q210 22 210 52 Z','#8465ba');rect(146,46,68,10,'#694da1',5);}
 if(has('sál')){rect(151,87,58,14,'#dc6077',6);rect(192,96,13,35,'#dc6077',3);line('M196 126 v5 M201 126 v5','none','#96384e');}
 }else if(data.id==='restaurant'){
 rect(0,0,360,122,'#fce8cc',15);rect(28,14,92,69,'#b9e2f6',8);line('M74 15 V83 M29 49 H119','none','#fff',4);
 rect(0,122,360,78,'#d7a47d');rect(20,116,320,73,'#f9e3cb',18);
 circle(180,151,35,'#fff');circle(180,151,29,'#e1e9f4');circle(180,151,25,'#fff');
 const last=collected[collected.length-1];if(last)text(180,162,last[2],last[2].length>4?23:33);else text(180,156,'☆',25);
 circle(270,49,22,'#f8ce9e');rect(244,15,52,22,'#fff',8);rect(248,69,44,43,'#fff',8);circle(263,48,2.5,'#334365');circle(277,48,2.5,'#334365');line('M263 58 Q270 64 277 58','none','#9b574f');rect(48,131,7,43,'#8a99ae',3);rect(305,131,7,43,'#8a99ae',3);
 }else if(data.id==='zoo'){
 rect(0,105,360,95,'#b9dfa2');n('ellipse',{cx:235,cy:164,rx:100,ry:27,fill:'#a6d9f5'});
 for(const x of [40,110,310]){rect(x-5,58,10,75,'#906d4e',3);circle(x,49,29,'#78b67c');circle(x-14,66,21,'#8bc78e');circle(x+14,63,19,'#70a874');}
 for(const [i,t] of collected.entries()){const positions=[[72,115],[225,157],[145,160],[290,104],[305,32]];const xy=positions[data.tasks.indexOf(t)]||positions[i];text(xy[0],xy[1],t[2],30);}
 }else{
 rect(0,106,360,94,'#c7e4b7');line('M0 164 Q70 105 165 150 T360 145','none','#eabf85',24);line('M0 164 Q70 105 165 150 T360 145','none','#fff0d3',2);
 collected.forEach((t,i)=>{const x=42+i*69;circle(x,136,18,'#fff9e6');text(x,143,t[2],25);circle(x,166,9,'#5168aa');text(x,170,String(i+1),11);});
 }
 stage.append(svg);return svg;
}

function themedAdventure(b,data,longMode){
 book=b;
 if(!done[b.volume+':'+data.topic]){
 clear();const h=title(data.icon+' '+data.name);
 put(root,'p','Először teljesítsd a felkészítő leckét!');
 btn(root,'▶ '+b.units[data.topic].titleHu,()=>launch(b,data.topic),'primary');
 btn(root,'← A térképhez',()=>world(b));focus(h);return;
 }
 if(longMode===undefined){clear();const h=title(data.icon+' '+data.name);put(root,'p',data.intro);chooseAdventureMode(root,m=>themedAdventure(b,data,m));btn(root,'← A térképhez',()=>world(b));focus(h);return;}
 const base=shuffle(data.tasks);const tasks=longMode?[...base,...shuffle(data.tasks)]:base;
 let at=0,score=0,errors=0;const collected=[];
 function draw(){
 clear();const h=title(data.icon+' '+data.name);
 put(root,'p',data.intro);
 put(root,'p',(at+1)+' / '+tasks.length,'chip');
 const stage=put(root,'div',undefined,'story');
 stage.style.cssText='text-align:center;min-height:145px;background:linear-gradient(#d9eeff,#fff7d4);border:2px solid #b5c8ec';
 let scene=adventureScene(stage,data,collected);
 const rack=put(stage,'div',undefined,'game-progress');
 rack.style.justifyContent='center';
 collected.forEach(t=>put(rack,'span',t[2],'filled'));
 if(!collected.length)put(stage,'p','Kezdődhet a küldetés!');
 const task=tasks[at],instruction=variedInstruction(data,task);sound(root,'🔊 Hallgasd meg!',()=>instruction);
 const help=put(root,'details');put(help,'summary','Mutasd angolul!');put(help,'p',instruction,'prompt').lang='en-GB';
 const grid=put(root,'div',undefined,'picture-grid'),fb=put(root,'div');fb.setAttribute('role','status');
 let first=true,locked=false;const buttons=[];
 for(const item of shuffle([task,...shuffle(data.tasks.filter(t=>t!==task)).slice(0, b.volume===1?2:3)])){
 const x=btn(grid,'',()=>{
 if(locked)return;
 if(item!==task){first=false;errors++;feedback(fb,false,'Hallgasd meg újra, és keresd a megfelelő képet!');return;}
 locked=true;if(first)score++;buttons.forEach(y=>y.disabled=true);
 if(!collected.includes(task))collected.push(task);else if(data.id==='restaurant'){collected.splice(collected.indexOf(task),1);collected.push(task);}scene.remove();scene=adventureScene(stage,data,collected);stage.insertBefore(scene,rack);put(rack,'span',task[2],'filled');
 const good=feedback(fb,true,task[1]);btn(good,at+1===tasks.length?'🏅 Eredményem':'Következő →',()=>{at++;if(at===tasks.length)finish();else draw();},'primary').focus();
 },'picture');
 put(x,'span',item[2],'icon');
 if(b.volume>1)put(x,'small',item[1]);
 x.setAttribute('aria-label',item[1]);buttons.push(x);
 }
 btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 function finish(){
 clear();const h=title('🏅 '+data.name+' – teljesítve!');
 const finalScene=put(root,'div',undefined,'story');adventureScene(finalScene,data,collected);
 put(root,'p','Elsőre helyes: '+score+' / '+tasks.length,'prompt');
 put(root,'p',Math.round(100*score/tasks.length)+'% · Téves próbálkozások: '+errors);
 const marks=record('themedAdventures');marks[data.id]=Math.max(marks[data.id]||0,Math.round(100*score/tasks.length));saved={...saved,themedAdventures:marks};store();
 btn(root,'Újrajátszom',()=>themedAdventure(b,data),'primary');btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 draw();
}

function learningProgress(b){
 clear();book=b;unit=null;const h=title('⭐ Young Stars '+b.volume+' · Fejlődésem');
 const results=record('lessonResults');const total=b.units.length;
 const completed=b.units.filter((_,i)=>done[b.volume+':'+i]===true).length;
 put(root,'p','Elvégzett leckék: '+completed+' / '+total,'prompt');
 const meter=put(root,'progress');meter.max=total;meter.value=completed;meter.setAttribute('aria-label','Elvégzett leckék');meter.style.cssText='width:100%;height:22px';
 const known=b.units.map((_,i)=>results[b.volume+':'+i]).filter(x=>x&&Number.isFinite(x.last));
 if(known.length)put(root,'p','Legutóbbi Csillagpróbák átlaga: '+Math.round(known.reduce((n,x)=>n+x.last,0)/known.length)+'% ('+known.length+' mért lecke).');
 put(root,'p','A készülék böngészőjében tárolt eredmények. Közösen használt tableten több gyermek eredménye keveredhet.','muted');
 const review=reviewList(b);if(review.length)btn(root,'🔄 Nehezebb szavak gyakorlása ('+review.length+')',()=>reviewWords(b),'primary');
 const next=b.units.findIndex((_,i)=>!done[b.volume+':'+i]);
 if(next>=0)btn(root,'▶ Ajánlott következő lecke: '+b.units[next].titleHu,()=>launch(b,next),'primary');
 const grid=put(root,'div',undefined,'choices');
 b.units.forEach((u,i)=>{
 const k=b.volume+':'+i,x=results[k];const row=put(grid,'div',undefined,'story');
 put(row,'strong',(i+1)+'. '+u.titleHu);
 put(row,'p',x&&Number.isFinite(x.last)?'Legutóbbi: '+x.last+'% · Legjobb: '+x.best+'% · Befejezett próbák: '+x.attempts:done[k]?'Elvégezve · korábbi részletes eredmény nincs':'Még nincs befejezve');
 btn(row,x&&x.last<80?'🔄 Gyakorlom újra':'Megnyitom',()=>launch(b,i));
 });
 btn(root,'← A térképhez',()=>world(b));focus(h);
}
function mixedReview(b){
 book=b;unit=null;
 const pool=b.units.flatMap((u,i)=>done[b.volume+':'+i]===true?u.words.map(w=>({w,i,u})):[]);
 const unique=new Map();for(const item of shuffle(pool)){if(!unique.has(item.w[0]))unique.set(item.w[0],item);}
 const all=[...unique.values()];
 if(all.length<3){clear();const h=title('Vegyes ismétlés');put(root,'p','Először teljesíts legalább egy leckét!');btn(root,'← A térképhez',()=>world(b),'primary');focus(h);return;}
 const priority=all.filter(x=>tricky[vocabKey(b,x.i,x.w)]===true),rest=all.filter(x=>!priority.includes(x));
 const jobs=[...shuffle(priority),...shuffle(rest)].slice(0,10);
 let at=0,score=0,errors=0;
 function draw(){
 clear();const h=title('🔄 Vegyes ismétlés · '+(at+1)+' / '+jobs.length);
 const target=jobs[at];const w=target.w;
 sound(root,'🔊 Hallgasd meg a szót!',()=>w[0]);const hint=put(root,'details');put(hint,'summary','Mutasd a szót!');put(hint,'p',w[0]).lang='en-GB';
 const candidates=all.filter(x=>x!==target&&x.w[1]!==w[1]&&(b.volume>1||x.w[2]!==w[2]));
 const opts=shuffle([target,...shuffle(candidates).slice(0,2)]);
 const grid=put(root,'div',undefined,'picture-grid'),fb=put(root,'div');fb.setAttribute('role','status');
 let first=true,locked=false;const buttons=[];
 for(const x of opts){const z=btn(grid,'',()=>{
 if(locked)return;if(x!==target){first=false;errors++;tricky[vocabKey(b,target.i,w)]=true;store();feedback(fb,false,'Hallgasd meg újra!');return;}
 locked=true;if(first){score++;delete tricky[vocabKey(b,target.i,w)];store();}buttons.forEach(y=>y.disabled=true);
 const good=feedback(fb,true,w[0]+' – '+w[1]);btn(good,at+1===jobs.length?'Eredményem':'Következő →',()=>{at++;if(at===jobs.length)finish();else draw();},'primary').focus();
 },'picture');put(z,'span',x.w[2],'icon');if(b.volume>1)put(z,'small',x.w[1]);z.setAttribute('aria-label',x.w[1]);buttons.push(z);}
 btn(root,'← A térképhez',()=>world(b));focus(h);
 }
 function finish(){clear();const h=title('⭐ Ismétlés kész!');put(root,'p','Elsőre helyes: '+score+' / '+jobs.length,'prompt');put(root,'p',Math.round(100*score/jobs.length)+'% · Téves próbálkozások: '+errors);btn(root,'Új ismétlés',()=>mixedReview(b),'primary');btn(root,'Fejlődésem',()=>learningProgress(b));btn(root,'← A térképhez',()=>world(b));focus(h);}
 draw();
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
 for(const [i,t] of ['Szavak','Képjáték','Mese','Próba','Beszéd','Olvasás–írás','Csillagpróba'].entries()){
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
 if(unit.pronunciation){
 const help=put(root,'details');put(help,'summary','Kiejtés magyar betűkkel');
 put(help,'p','A magyar betűk csak segítenek. Mindig hallgasd meg az angol hangot is! A th hangnál a nyelved hegye finoman a fogaid közé kerül.');
 const list=put(help,'div',undefined,'choices');
 for(const [en,hu] of unit.words){
 const row=put(list,'div',undefined,'story');
 put(row,'strong',en).lang='en-GB';put(row,'p',unit.pronunciation[en]+' · '+hu);
 btn(row,'🔊 Meghallgatom',()=>voice(en,status));
 btn(row,'Lassabban',()=>voice(en,status,{slow:true}));
 }
 }
 kidAudio('Nyomd meg a képeket, és hallgasd meg a szavakat! Utána kezdődhet a képjáték.');
 const r=put(root,'div',undefined,'row');btn(r,'▶ Képjáték',()=>listenPictures(), 'primary');btn(r,'🎮 Szójátékok',()=>wordPicker(book,unitIndex));btn(r,'← A térképhez',()=>world(book));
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
  let show;
  const showWritten=()=>{show.open=true;};
  const ready=sound(root,'🔊 Hallgasd meg a szót!',()=>target[0],'en-GB',showWritten);
  show=put(root,'details');put(show,'summary','Mutasd a szót írásban!');const read=put(show,'p',target[0],'prompt');read.lang='en-GB';
  kidAudio('Hallgasd meg az angol szót! Koppints arra a képre, amelyik hozzá illik!');
  const opts=shuffle([target,...shuffle(unit.words.filter(x=>x!==target)).slice(0,n-1)]);
  const grid=put(root,'div',undefined,'picture-grid'), fb=put(root,'div');fb.setAttribute('role','status');
  let locked=false;const buttons=[];
  for(const [en,hu,icon] of opts){
   const b=btn(grid,'',()=>{
    if(locked)return;
    if(en!==target[0]){tricky[vocabKey(book,unitIndex,target)]=true;store();const wrong=feedback(fb,false,hu+' nem az. Hallgasd meg még egyszer!');btn(wrong,'🔊 Újrahallgatom',()=>voice(target[0],ready,{onUnavailable:showWritten}));return;}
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
function storySentences(text,lang){
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text)].map(x=>x.segment.trim()).filter(Boolean);
 const lines=[];let current='';
 for(const word of text.trim().split(/\s+/u)){
  if(/[.!?][”’"]?$/u.test(current)&&/^[„“"A-ZÁÉÍÓÖŐÚÜŰ]/u.test(word)){lines.push(current);current='';}
  current+=(current?' ':'')+word;
 }
 if(current)lines.push(current);
 return lines;
}
// Hand-reviewed British spelling approximations for the existing Young Stars stories.
const STORY_HU_SOUND = {
 "a":"ö", "across":"ökrosz", "ada":"éjdö", "after":"áftö", "all":"ól", "along":"ölong", "always":"ólvéjz",
 "am":"em", "amir's":"ömíöz", "an":"en", "and":"end", "animal":"enimöl", "any":"eni", "apples":"epölz",
 "are":"á", "arrive":"örájv", "arrived":"örájvd", "artist":"átiszt", "asks":"ászksz", "at":"et", "ava":"éjvö",
 "baby":"béjbi", "bag":"beg", "balloon":"bölún", "bananas":"bönánöz", "basket":"bászkit", "beach":"bícs", "beans":"bínz",
 "because":"bikoz", "bed":"bed", "bedroom":"bedrúm", "bees":"bíz", "before":"bifó", "behind":"bihájnd", "ben":"ben",
 "better":"betö", "between":"bitvín", "big":"big", "bike":"bájk", "bin":"bin", "bird":"böd", "birds":"bödz",
 "birthday":"böthdéj", "blows":"blóuz", "blue":"blú", "boat":"bóut", "book":"buk", "boots":"bútsz", "both":"bóuth",
 "bought":"bót", "bowl":"bóul", "box":"boksz", "breakfast":"brekföszt", "bring":"bring", "brother":"bradhö", "bus":"basz",
 "but":"bat", "by":"báj", "camp":"kemp", "can":"ken", "can't":"kánt", "cap":"kep", "car":"ká",
 "carrots":"kerötsz", "castle":"kászöl", "cat":"ket", "chair":"cseö", "chooses":"csúziz", "cinema":"szinömö", "clap":"klep",
 "clapped":"klept", "cleans":"klínz", "clock":"klok", "coat":"kóut", "coins":"kojnz", "costs":"kosztsz", "cousin":"kazön",
 "cream":"krím", "cross":"krosz", "cup":"kap", "dan":"den", "dance":"dánsz", "desk":"deszk", "didn't":"didönt",
 "dinner":"dinö", "do":"dú", "does":"daz", "doesn't":"dazönt", "dog":"dog", "don't":"dóunt", "drank":"drenk",
 "draw":"dró", "draws":"dróz", "duck":"dak", "eat":"ít", "egg":"eg", "eight":"éjt", "elephants":"eliföntsz",
 "ella":"elö", "exit":"ekszit", "eyes":"ájz", "faster":"fásztö", "fastest":"fásztiszt", "february":"februöri", "feels":"fílz",
 "feet":"fít", "film":"film", "find":"fájnd", "finds":"fájndz", "finished":"finist", "finn":"fin", "five":"fájv",
 "flag":"fleg", "flour":"fláuö", "flowers":"fláuöz", "fly":"fláj", "football":"futból", "for":"fó", "forest":"foriszt",
 "found":"fáund", "four":"fó", "friday":"frájdéj", "front":"frant", "funny":"fani", "garden":"gádön", "gate":"géjt",
 "giraffes":"dzsiráfsz", "glass":"glász", "gloves":"glavz", "go":"góu", "going":"góuing", "good":"gud", "got":"got",
 "grandma":"grendmá", "grapes":"gréjpsz", "green":"grín", "gust":"gaszt", "had":"hed", "half":"háf", "hands":"hendz",
 "happy":"hepi", "hard":"hád", "has":"hez", "hasn't":"hezönt", "hat":"het", "have":"hev", "he":"hí",
 "headache":"hedéjk", "hello":"helóu", "helped":"helpt", "helps":"helpsz", "her":"hö", "here":"hiö", "hill":"hil",
 "his":"hiz", "history":"hisztöri", "horse":"hósz", "how":"háu", "hungry":"hangri", "i":"áj", "i'm":"ájm",
 "ice":"ájsz", "in":"in", "inside":"inszájd", "is":"iz", "isn't":"izönt", "it":"it", "it's":"itsz",
 "juice":"dzsúsz", "jump":"dzsamp", "key":"kí", "king":"king", "kit":"kit", "kitchen":"kicsin", "kite":"kájt",
 "lake":"léjk", "lamp":"lemp", "laughed":"láft", "leaf":"líf", "left":"left", "lemonade":"lemönéjd", "leo":"líóu",
 "lesson":"leszön", "let's":"letsz", "library":"lájbröri", "light":"lájt", "like":"lájk", "likes":"lájksz", "lily":"lili",
 "litter":"litö", "look":"luk", "lost":"loszt", "lunchbox":"lancsboksz", "makes":"méjksz", "many":"meni", "map":"mep",
 "maths":"methsz", "max":"meksz", "me":"mí", "medal":"medöl", "mia":"míö", "milk":"milk", "mine":"májn",
 "mixes":"miksziz", "monday":"mandéj", "moon":"mún", "more":"mó", "morning":"móning", "mum":"mam", "museum":"mjúzíöm",
 "music":"mjúzik", "must":"maszt", "my":"máj", "name":"néjm", "near":"niö", "need":"níd", "nervous":"növösz",
 "next":"nekszt", "night":"nájt", "nina":"nínö", "nine":"nájn", "no":"nóu", "nose":"nóuz", "not":"not",
 "notebook":"nóutbuk", "now":"náu", "o'clock":"öklok", "of":"ov", "off":"of", "on":"on", "one":"van",
 "opened":"óupönd", "opens":"óupönz", "or":"ó", "our":"áuö", "outside":"áutszájd", "painting":"péjnting", "paper":"péjpö",
 "parade":"pöréjd", "park":"pák", "past":"pászt", "pear":"peö", "pen":"pen", "pencil":"penszöl", "pencils":"penszölz",
 "phoned":"fóund", "picnic":"piknik", "pilot":"pájlöt", "pink":"pink", "pip":"pip", "plane":"pléjn", "plants":"plántsz",
 "plates":"pléjtsz", "play":"pléj", "please":"plíz", "pocket":"pokit", "pool":"púl", "postcard":"póusztkád", "poster":"póusztö",
 "pounds":"páundz", "puppet":"papit", "put":"put", "puts":"putsz", "rabbit":"rebit", "race":"réjsz", "rain":"réjn",
 "raining":"réjning", "rainy":"réjni", "ran":"ren", "reading":"ríding", "reads":"rídz", "red":"red", "rested":"resztid",
 "rice":"rájsz", "ride":"rájd", "river":"rivö", "road":"róud", "robot":"róubot", "rockets":"rokitsz", "room":"rúm",
 "route":"rút", "row":"róu", "ruby":"rúbi", "ruler":"rúlö", "runners":"ranöz", "running":"raning", "said":"szed",
 "sam":"szem", "sandwiches":"szenvidzsiz", "sat":"szet", "saturday":"szetödéj", "saw":"szó", "says":"szez", "scarf":"szkáf",
 "school":"szkúl", "schoolbag":"szkúlbeg", "science":"szájönsz", "scoops":"szkúpsz", "second":"szekönd", "see":"szí", "seed":"szíd",
 "sees":"szíz", "sent":"szent", "seven":"szevön", "she":"sí", "shell":"sel", "shelter":"seltö", "sheltered":"seltöd",
 "ship":"sip", "shop":"sop", "shorter":"sótö", "show":"sóu", "sister":"szisztö", "six":"sziksz", "skate":"szkéjt",
 "sky":"szkáj", "slide":"szlájd", "small":"szmól", "snowy":"sznóui", "so":"szóu", "sofa":"szóufö", "some":"szam",
 "sometimes":"szamtájmz", "square":"szkveö", "star":"sztá", "stars":"sztáz", "started":"sztátid", "starts":"sztátsz", "station":"sztéjsön",
 "stop":"sztop", "storybooks":"sztóribuksz", "straight":"sztréjt", "strawberry":"sztróböri", "sunday":"szandéj", "sunny":"szani", "swim":"szvim",
 "swing":"szving", "table":"téjböl", "tablet":"teblöt", "tail":"téjl", "take":"téjk", "takes":"téjksz", "teacher":"tícsö",
 "teddy":"tedi", "ten":"ten", "than":"dhen", "the":"dhö", "their":"dheö", "them":"dhem", "there":"dheö",
 "there's":"dheöz", "they":"dhéj", "this":"dhisz", "three":"thrí", "ticket":"tikit", "tired":"tájd", "to":"tú",
 "today":"tödéj", "together":"tögedhö", "tom":"tom", "tomorrow":"tömoróu", "too":"tú", "took":"tuk", "torch":"tócs",
 "towel":"táuöl", "toy":"toj", "train":"tréjn", "turn":"tön", "two":"tú", "umbrella":"ambrelö", "under":"andö",
 "underground":"andögráund", "up":"ap", "use":"júz", "uses":"júziz", "visit":"vizit", "visited":"vizitid", "waiting":"véjting",
 "waits":"véjtsz", "walk":"vók", "walking":"vóking", "wall":"vól", "want":"vont", "wants":"vontsz", "was":"voz",
 "wash":"vos", "water":"vótö", "waters":"vótöz", "ways":"véjz", "we":"ví", "wearing":"veöring", "went":"vent",
 "were":"vö", "when":"ven", "where":"veö", "wind":"vind", "window":"vindóu", "windy":"vindi", "yellow":"jelóu",
 "yes":"jesz", "yesterday":"jesztödéj", "you":"jú", "your":"jó"
};
function sentenceSound(sentence){
 const words=sentence.toLowerCase().replace(/’/g,"'").match(/[a-z]+(?:'[a-z]+)*/g)||[];
 if(!words.length||words.some(w=>!STORY_HU_SOUND[w]))return '';
 const vowel=w=>!!w&&/^[aeiou]/.test(w)&&!['one','use','uses'].includes(w);
 return words.map((w,i)=>{
  if(w==='the'&&vowel(words[i+1]))return 'dhí';
  return STORY_HU_SOUND[w];
 }).join(' ');
}
function sentencePractice(row,sentence){
 const p=sentenceSound(sentence);
 if(p){
  const help=put(row,'details',undefined,'sentence-pronunciation');
  put(help,'summary','Kiejtés magyar betűkkel');
  put(help,'p',p,'story-phonetic').lang='hu';
 }
 const status=put(row,'p','','muted sentence-audio-status');status.setAttribute('role','status');
 const button=btn(row,'🔊 Meghallgatom',()=>voice(sentence,status,{studyRecording:true}));
 button.setAttribute('aria-label','A mondat meghallgatása: '+sentence);
 if(p){
  const help=row.querySelector('.sentence-pronunciation');
  btn(help,'🔊 Lassabban',()=>voice(sentence,status,{slow:true,studyRecording:true}));
 }
}
function storyPronunciationHint(parent){
 const hint=put(parent,'details',undefined,'story-pronunciation-hint');
 put(hint,'summary','Hogyan használd a kiejtési segítséget?');
 put(hint,'p','A magyar betűk csak közelítik az angol hangokat. Először hallgasd meg a mondatot. A th hangnál érintsd finoman a nyelved a fogaidhoz; a dh jel ugyanott képzett, zöngés hang.');
 put(hint,'p','A meséhez és a mondatokhoz brit angol felvétel tartozik. Ha a felvétel nem indul el, a készülék angol hangja helyettesítheti. A betűs segítség hang nélkül is használható.');
}
function pairedStory(parent,u){
 u.story.forEach((en,i)=>{
  const hu=u.storyHu?.[i];
  const a=storySentences(en,'en'), b=hu?storySentences(hu,'hu'):[];
  const pairs=a.length===b.length?a.map((x,j)=>[x,b[j]]):[[en,hu]];
  pairs.forEach(([sentence,translation])=>{
   const row=put(parent,'div',undefined,'story-sentence');
   put(row,'p',sentence).lang='en-GB';
   if(translation){
    const d=put(row,'details',undefined,'sentence-translation');
    put(d,'summary','Magyarul');
    put(d,'p',translation,'story-translate').lang='hu';
   }
   sentencePractice(row,sentence);
  });
 });
}
function storyHungarianAudio(parent,u){
 const translation=u.storyHu?.join(' ');
 if(translation&&hungarianClip(translation))sound(parent,'🔊 A mese magyarul',()=>translation,'hu-HU');
}
function studyStoryRoute(b,i){
 clear();book=b;const u=b.units[i];
 put(root,'p',b.volume+'. kötet · '+(i+1)+'. küldetés','marker');
 const h=title(u.titleHu+' · Olvasmány');
 put(root,'p','A magyar fordításhoz koppints a mondat alatti Magyarul feliratra.');
 sound(root,'🔊 Mesét hallgatok',()=>u.story.join(' '),'en-GB',undefined,true);
 storyPronunciationHint(root);
 pairedStory(put(root,'div',undefined,'story'),u);
 storyHungarianAudio(root,u);
 link(root,'A teljes küldetés megnyitása','young-stars.html?kotet='+b.volume+'&kuldetes='+(i+1));
 btn(root,'← A térképhez',()=>world(b));
 focus(h);
}
function story(){
 step=2;shell('Hallgasd meg a mesét!');
 let writtenStory;
 const showWritten=book.volume===1?()=>{writtenStory.open=true;}:undefined;
 const status=sound(root,'🔊 Mesét hallgatok',()=>unit.story.join(' '),'en-GB',showWritten,true);
 storyPronunciationHint(root);
 if(book.volume>1){
  pairedStory(put(root,'div',undefined,'story'),unit);
 }else{
  writtenStory=put(root,'details');put(writtenStory,'summary','A mese leírva');pairedStory(writtenStory,unit);
 }
 storyHungarianAudio(root,unit);
 const q=unit.storyQuestion;
 kidAudio('Hallgasd meg a rövid angol mesét, aztán koppints egy válaszra! '+q.q);
 put(root,'h3',q.q);
 const photoAnswers=book.volume===1&&q.icons?.length===q.answers.length;
 const opts=put(root,'div',undefined,photoAnswers?'picture-grid':'choices'), fb=put(root,'div');fb.setAttribute('role','status');let locked=false;
 const buttons=shuffle(q.answers).map(ans=>{const b=btn(opts,photoAnswers?'':ans,()=>{
  if(locked)return;
  if(ans!==q.answers[0]){
   const b=feedback(fb,false,'Hallgasd meg a mesét újra, és figyelj a kérdésre!');
   btn(b,'🔊 Újra meghallgatom',()=>voice(unit.story.join(' '),status,{onUnavailable:showWritten,studyRecording:true}));return;
  }
  locked=true;buttons.forEach(x=>x.disabled=true);
  const b=feedback(fb,true,q.why);if(photoAnswers&&hungarianClip(q.why))sound(b,'🔊 Miért ez a jó válasz?',()=>q.why,'hu-HU');const go=btn(b,'Tanuljunk mondatokat →',grammarLesson,'primary');go.focus();
 },photoAnswers?'picture':undefined);if(photoAnswers){put(b,'span',q.icons[q.answers.indexOf(ans)],'icon').setAttribute('aria-hidden','true');b.setAttribute('aria-label',ans);}return b;});
 nav();
}
function grammarLesson(){
 step=3;shell('Tanuljunk mondatokat!');
 const g=unit.grammar;
 const next=()=>book.volume===1?memory():sentence();
 if(!g){next();return;}
 put(root,'h3',g.title);
 put(root,'p',g.rule);
 const status=sound(root,'🔊 Hallgasd meg a példát!',()=>g.example);
 put(root,'p',g.example,'prompt').lang='en-GB';
 put(root,'p',g.translation,'story-translate');
 const model=put(root,'div',undefined,'story');
 put(model,'p',unit.line,'prompt').lang='en-GB';
 put(model,'p',unit.lineHu);
 sound(model,'🔊 Mondd utánam!',()=>unit.line);
 put(root,'h3','Most te következel!');
 put(root,'p',g.question,'prompt');
 const grid=put(root,'div',undefined,'choices'),fb=put(root,'div');fb.setAttribute('role','status');
 let locked=false;const buttons=[];
 for(const option of shuffle(g.answers)){
 const b=btn(grid,option,()=>{
 if(locked)return;
 if(option!==g.answers[0]){feedback(fb,false,g.rule);return;}
 locked=true;buttons.forEach(x=>x.disabled=true);
 const good=feedback(fb,true,g.rule);
 btn(good,'Jöhet a játék →',next,'primary').focus();
 });b.lang='en-GB';buttons.push(b);
 }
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
    if(matches===3)btn(box,'Beszédpróba →',dialogueLesson,'primary').focus();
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
  const b=feedback(fb,true,unit.line+' = '+unit.lineHu);btn(b,book.volume===4?'Utolsó próba: mesesorrend →':'Beszédpróba →',book.volume===4?sequence:dialogueLesson,'primary').focus();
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
  check.disabled=reset.disabled=true;const good=feedback(fb,true,'Megvan a mese eredeti sorrendje.');btn(good,'Beszédpróba →',dialogueLesson,'primary').focus();
 },'primary');
 const reset=btn(controls,'Újrakezdem',()=>{chosen=[];built.replaceChildren();fb.replaceChildren();buttons.forEach(b=>b.disabled=false);check.disabled=true;buttons[0]?.focus();});
 check.disabled=true;
 for(const i of order){const b=btn(tray,unit.story[i],()=>{if(b.disabled)return;chosen.push(i);b.disabled=true;put(built,'li',unit.story[i]).lang='en-GB';check.disabled=chosen.length!==unit.story.length;});b.lang='en-GB';buttons.push(b);}
 nav();
}
function dialogueLesson(){
 const d=unit.dialogue;
 if(!d){literacyLesson();return;}
 step=4;shell('Beszélgessünk angolul!');
 put(root,'p','Hallgasd meg a kérdést, válassz választ, majd mondd ki hangosan!');
 const question=put(root,'div',undefined,'story');
 put(question,'p',d.question,'prompt').lang='en-GB';
 sound(question,'🔊 Hallgasd meg a kérdést!',()=>d.question);
 const help=put(question,'details');put(help,'summary','Magyar segítség');put(help,'p',d.questionHu);
 const choices=put(root,'div',undefined,'choices'),fb=put(root,'div');fb.setAttribute('role','status');
 let locked=false;const buttons=[];
 for(const option of shuffle(d.options)){
 const row=put(choices,'div',undefined,'row');
 const b=btn(row,option,()=>{
 if(locked)return;
 if(option!==d.answer){feedback(fb,false,'Gondold át, mire kérdez rá a mondat!');return;}
 locked=true;buttons.forEach(x=>x.disabled=true);
 const good=feedback(fb,true,d.answerHu);
 sound(good,'🔊 Mondd utánam!',()=>d.answer);
 btn(good,'Betűk és mondatok →',literacyLesson,'primary').focus();
 });b.lang='en-GB';buttons.push(b);
 sound(row,'🔊',()=>option);
 }
 nav();
}
function literacyLesson(){
 step=5;
 const level=book.volume;
 const words=shuffle(unit.words.filter(w=>/^[a-zA-Z]+$/.test(w[0])));
 const selected=words.slice(0,level===1?2:3);
 const jobs=selected.map(w=>({type:level===1?'initial':level===2?'build':'write',w}));
 if(level>=3)jobs.push({type:'sentence'});
 if(level===4)jobs.push({type:'reading'});
 let at=0,first=0,errors=0;
 const norm=x=>String(x).normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 function draw(){
  if(at===jobs.length){shell('Olvasáspróba kész!');put(root,'p','Elsőre helyes: '+first+' / '+jobs.length,'prompt');put(root,'p','Téves próbálkozások: '+errors);btn(root,'Csillagpróba →',practiceMission,'primary');nav();return;}
  const j=jobs[at];shell('Betűk és mondatok · '+(at+1)+' / '+jobs.length);
  const fb=put(root,'div');fb.setAttribute('role','status');
  let clean=true,locked=false;
  function correct(message){if(locked)return;locked=true;if(clean)first++;const good=feedback(fb,true,message);btn(good,'Tovább →',()=>{at++;draw();},'primary').focus();}
  function wrong(message){if(locked)return;clean=false;errors++;feedback(fb,false,message);}
  if(j.type==='initial'){
   const [en,hu,icon]=j.w;
   put(root,'p','Melyik betűvel kezdődik az angol szó?');
   put(root,'p',icon,'prompt').style.fontSize='3rem';
   sound(root,'🔊 Hallgasd meg!',()=>en);
   put(root,'p',en,'prompt').lang='en-GB';
   const answer=en[0].toUpperCase();
   const opts=shuffle([answer,...shuffle([...new Set(words.map(w=>w[0][0].toUpperCase()).concat(['A','B','M','S']))].filter(x=>x!==answer)).slice(0,2)]);
   const grid=put(root,'div',undefined,'row');
   for(const letter of opts)btn(grid,letter,()=>letter===answer?correct(en+' – '+hu):wrong('Nézd meg a szó első betűjét!'),'chipBtn');
  }else if(j.type==='build'){
   const [en,hu,icon]=j.w;
   put(root,'p','Rakd össze a szót a betűkből!');
   put(root,'p',icon+' '+hu,'prompt');sound(root,'🔊 Hallgasd meg!',()=>en);
   const hint=put(root,'details');put(hint,'summary','Mutasd a szót!');put(hint,'p',en).lang='en-GB';
   const tray=put(root,'div',undefined,'row'),built=put(root,'div',undefined,'word-strip');
   built.setAttribute('aria-live','polite');let value='';const buttons=[];
   const actions=put(root,'div',undefined,'row');
   const check=btn(actions,'Ellenőrzés',()=>{if(locked)return;if(norm(value)===norm(en)){buttons.forEach(b=>b.disabled=true);check.disabled=true;reset.disabled=true;correct(en+' – '+hu);}else wrong('Hallgasd meg újra, vagy nyisd meg a mintát!');},'primary');check.disabled=true;
   const reset=btn(actions,'Újrakezdem',()=>{if(locked)return;value='';built.textContent='';buttons.forEach(b=>b.disabled=false);check.disabled=true;fb.replaceChildren();});
   for(const letter of shuffle([...en.toLowerCase()])){const b=btn(tray,letter,()=>{if(locked||b.disabled)return;b.disabled=true;value+=letter;built.textContent=value;check.disabled=value.length!==en.length;},'chipBtn');buttons.push(b);}
  }else if(j.type==='reading'){
   put(root,'p','Olvasd el a történetet, majd válaszolj!');
   const text=put(root,'div',undefined,'story');for(const line of unit.story)put(text,'p',line).lang='en-GB';
   sound(root,'🔊 Felolvasás',()=>unit.story.join(' '));
   const q=unit.storyQuestion;put(root,'h3',q.q);
   const grid=put(root,'div',undefined,'choices');for(const opt of shuffle(q.answers))btn(grid,opt,()=>opt===q.answers[0]?correct(q.why):wrong('Keresd meg a választ a szövegben!'));
  }else{
   const isSentence=j.type==='sentence',target=isSentence?unit.line:j.w[0];
   put(root,'p',isSentence?'Írd le a hallott angol mondatot!':'Írd le a hallott angol szót!');
   put(root,'p',isSentence?unit.lineHu:j.w[2]+' '+j.w[1],'prompt');
   sound(root,'🔊 Hallgasd meg!',()=>target);
   const input=put(root,'input');input.type='text';input.lang='en-GB';input.autocomplete='off';input.spellcheck=false;input.setAttribute('autocapitalize','off');input.setAttribute('aria-label','Angol válasz');input.style.cssText='width:100%;min-height:48px;font:inherit;border:2px solid #aeb8db;border-radius:8px;padding:8px';
   const hint=put(root,'details');put(hint,'summary','Segítség: mutasd a mintát!');put(hint,'p',target).lang='en-GB';hint.addEventListener('toggle',()=>{if(hint.open&&!locked)clean=false;});
   const check=btn(root,'Ellenőrzés',()=>{if(locked||!input.value.trim())return;if(norm(input.value)===norm(target)){input.disabled=true;check.disabled=true;correct(target);}else wrong('Próbáld újra! Figyelj a betűkre és a szavak sorrendjére.');},'primary');
   input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check.click();}});
  }
  root.append(fb);nav();
 }
 draw();
}

function practiceMission(){
 step=6;shell('Csillagpróba');
 const jobs=shuffle(unit.words).map(w=>({w,reverse:book.volume>=3&&Math.random()<.5}));
 let at=0,first=0,mistakes=0;
 function draw(){
  shell('Csillagpróba · '+(at+1)+' / '+jobs.length);
  const {w,reverse}=jobs[at];
  const prompt=book.volume===1?'Melyik képet hallod?':reverse?'Melyik az angol szó?':'Mit jelent az angol szó?';
  put(root,'h3',prompt);
  let writtenWord;
  const showWritten=book.volume===1?()=>{writtenWord.open=true;}:undefined;
  if(!reverse||hungarianClip(w[1]))sound(root,'🔊 Hallgasd meg!',()=>reverse?w[1]:w[0],reverse?'hu-HU':'en-GB',showWritten);
  if(book.volume>1)put(root,'p',reverse?w[1]:w[0],'prompt');
  else {writtenWord=put(root,'details');put(writtenWord,'summary','Mutasd a szót!');put(writtenWord,'p',w[0]);}
  const pool=unit.words.filter(x=>x[0]!==w[0]&&(reverse||x[2]!==w[2]||book.volume>1)&& (reverse?x[0]!==w[0]:x[1]!==w[1]));
  const choices=shuffle([w,...shuffle(pool).slice(0,book.volume===1?2:3)]);
  const grid=put(root,'div',undefined,'picture-grid'), fb=put(root,'div');fb.setAttribute('role','status');
  let clean=true,locked=false;const buttons=[];
  for(const x of choices){
   const b=btn(grid,'',()=>{
    if(locked)return;
    if(x!==w){clean=false;mistakes++;tricky[vocabKey(book,unitIndex,w)]=true;store();feedback(fb,false,'Próbáld újra!');return;}
    locked=true;if(clean)first++;buttons.forEach(y=>y.disabled=true);
    const good=feedback(fb,true,w[0]+' – '+w[1]);
    btn(good,at+1===jobs.length?'Eredményem →':'Következő →',()=>{at++;if(at===jobs.length)finish();else draw();},'primary').focus();
   },'picture');
   if(!reverse)put(b,'span',x[2],'icon');
   if(book.volume>1)put(b,'small',reverse?x[0]:x[1]);
   b.setAttribute('aria-label',reverse?x[0]:x[1]);buttons.push(b);
  }
  nav();
 }
 function finish(){
  const results=record('lessonResults'),k=key(),old=results[k]||{},pct=Math.round(100*first/jobs.length);results[k]={last:pct,best:Math.max(Number(old.best)||0,pct),attempts:(Number(old.attempts)||0)+1,first,total:jobs.length,mistakes};saved={...saved,lessonResults:results};store();
  shell('A csillagpróba kész!');
  put(root,'p','Elsőre helyes: '+first+' / '+jobs.length,'prompt');
  put(root,'p','Eredmény: '+Math.round(100*first/jobs.length)+'% · Téves próbálkozások: '+mistakes);
  btn(root,'⭐ Csillagom átvétele',reward,'primary');nav();
 }
 draw();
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
    if(photo&&hungarianClip(task.why))sound(box,'🔊 Magyarázat',()=>task.why,'hu-HU');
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

const wordGames=[
 ['raketa','Rakétarakodó','Hallgasd meg, melyik kép kerüljön a rakétába!','🚀',1],
 ['par','Csillagpárok','Kösd össze az angol szót a hozzá tartozó képpel.','🔗',1],
 ['kapu','Szókapu','Találd meg a képhez illő angol szót.','🪐',2],
 ['szerelo','Szószerelő','Rakd össze az angol szót betűlapokból.','🧩',3]
];
const wordMarks=record('wordMarks');
function wordHub(){
 clear();book=null;unit=null;const h=title('Szójátékok');
 put(root,'p','Melyik kötet szavaival játsszunk?');
 const g=put(root,'div',undefined,'grid');
 for(const b of books)tile(g,'Young Stars '+b.volume,'Szójátékok és színező',arts[b.volume-1],()=>wordTopics(b),b.volume);
 btn(root,'← A bolygókhoz',home);focus(h);
}
function wordTopics(b){
 clear();book=b;unit=null;const h=title('Szójátékok · Young Stars '+b.volume);
 const g=put(root,'div',undefined,'grid');
 tile(g,'Színküldetés',storybook[b.volume-1].name+' és a kiszínezhető mesekép','🎨',()=>colorGame(b),b.volume);
 b.units.forEach((u,i)=>tile(g,u.titleHu,u.title,'✨',()=>wordPicker(b,i),b.volume));
 btn(root,'← Másik kötet',wordHub);btn(root,'← A kalandtérképhez',()=>world(b));focus(h);
}
function wordPicker(b,i){
 clear();book=b;unit=b.units[i];unitIndex=i;
 put(root,'p','Szójátékok · '+b.volume+'. kötet','marker');
 const h=title(unit.titleHu), g=put(root,'div',undefined,'grid');
 for(const [id,name,desc,icon,min] of wordGames)if(b.volume>=min)tile(g,name,desc,wordMarks[b.volume+':'+i+':'+id]?'⭐':icon,()=>playWords(b,i,id),b.volume);
 btn(root,'← Másik téma',()=>wordTopics(b));focus(h);
}
function gameProgress(at,total,icon){
 const p=put(root,'div',undefined,'game-progress');
 p.setAttribute('role','img');p.setAttribute('aria-label',at+' teljesítve, összesen '+total);
 for(let i=0;i<total;i++)put(p,'span',i<at?icon:'◇',i<at?'filled':undefined).setAttribute('aria-hidden','true');
}
function gameFinish(hd,sub,again,back){
 clear();const h=title(hd);
 put(root,'div','🌟','badge-pop').setAttribute('aria-hidden','true');put(root,'p',sub,'prompt');
 const row=put(root,'div',undefined,'row');btn(row,'Újrajátszom',again,'primary');btn(row,'Másik játék',back);focus(h);
}
function wordCard(parent,w,fn,withText=false){
 const x=btn(parent,'',fn,'picture');
 put(x,'span',w[2],'icon').setAttribute('aria-hidden','true');
 if(withText)put(x,'small',w[1]);x.setAttribute('aria-label',w[1]);return x;
}
function playWords(b,i,id){
 const g=wordGames.find(x=>x[0]===id&&x[4]<=b.volume);
 if(!g){wordPicker(b,i);return;}
 book=b;unit=b.units[i];unitIndex=i;
 const items=shuffle(unit.words), mk=b.volume+':'+i+':'+id;
 let at=0, first=0;
 const back=()=>wordPicker(b,i), again=()=>playWords(b,i,id);
 const finish=()=>{wordMarks[mk]=true;store();gameFinish(g[1]+' kész!','Elsőre: '+first+' / '+items.length+' szó. Mind az öt szót végigjátszottad.',again,back);};
 if(id==='par'){drawPairs();return;}
 function draw(){
  clear();
  put(root,'p',unit.titleHu+' · '+g[1],'marker');
  const h=title(id==='raketa'?'Mit vigyen a rakéta?':id==='kapu'?'Melyik az angol szó?':'Szereld össze a szót!');
  gameProgress(at,items.length,id==='raketa'?'📦':'⭐');
  const w=items[at], spell=id==='szerelo', photo=id==='raketa';
  const instruction=photo?'Hallgasd meg a szót, aztán koppints a megfelelő képre.':spell?'Koppints a betűkre a megfelelő sorrendben!':'Nézd meg a képet, és válaszd ki az angol szót!';
  put(root,'p',instruction);kidAudio(instruction);
  const a=photo||spell?sound(root,'🔊 Hallgasd meg a szót!',()=>w[0]):put(root,'p','','muted status');
  if(!photo)put(root,'p',w[2]+' '+w[1],'prompt');
  if(photo||spell){const d=put(root,'details');put(d,'summary','Mutasd a szót írásban!');put(d,'p',w[0]).lang='en-GB';}
  const out=put(root,'div',undefined,spell?'row':photo?'picture-grid':'choices');
  let assembled,typed=[],wrong=false,locked=false,buttons=[],actions;
  if(spell){
   assembled=put(root,'div','','word-strip spell-hint');assembled.setAttribute('aria-live','polite');assembled.lang='en-GB';
   actions=put(root,'div',undefined,'row');
  }
  const fb=put(root,'div');fb.setAttribute('role','status');
  function fail(msg){
   wrong=true;tricky[vocabKey(b,i,w)]=true;store();
   const box=feedback(fb,false,msg);btn(box,'🔊 Meghallgatom',()=>voice(w[0],a));
  }
  function success(){
   locked=true;buttons.forEach(x=>x.disabled=true);
   if(!wrong)first++;
   if(actions)actions.replaceChildren();
   const box=feedback(fb,true,w[0]+' = '+w[1]);
   btn(box,'🔊 Hallgasd meg',()=>voice(w[0],a));
   btn(box,at+1===items.length?'🌟 Eredményem':'Következő szó →',()=>{at++;if(at===items.length)finish();else draw();},'primary').focus();
  }
  if(spell){
   const parts=Array.from(w[0].toLowerCase()).filter(x=>x!==' ');
   const sorted=shuffle(parts);
   if(sorted.join('')===parts.join('')&&new Set(parts).size>1){
    const different=sorted.findIndex(x=>x!==sorted[0]);[sorted[0],sorted[different]]=[sorted[different],sorted[0]];
   }
   function refresh(){
    let n=0;assembled.textContent=Array.from(w[0]).map(c=>c===' '?'  ':n<typed.length?typed[n++].letter:((n++),'_')).join(' ');
    check.disabled=typed.length!==parts.length;
   }
   const check=btn(actions,'Ellenőrzés',()=>{if(locked||typed.length!==parts.length)return;
    if(typed.map(x=>x.letter).join('')!==parts.join('')){fail('Nézd meg, melyik betű kerül előre! Újrakezdheted, vagy egyesével is javíthatsz.');return;}success();},'primary');
   btn(actions,'↶ Egy betű vissza',()=>{const x=typed.pop();if(x){x.b.disabled=false;refresh();x.b.focus();}});
   btn(actions,'Újrakezdem',()=>{typed=[];buttons.forEach(x=>x.disabled=false);refresh();fb.replaceChildren();buttons[0]?.focus();});
   for(const letter of sorted){
    const x=btn(out,letter,()=>{if(locked||x.disabled)return;x.disabled=true;typed.push({letter,b:x});refresh();
     if(!check.disabled)check.focus();else buttons.find(z=>!z.disabled)?.focus();},'chipBtn');x.lang='en-GB';buttons.push(x);
   }
   refresh();
  }else{
   const opts=shuffle([w,...shuffle(items.filter(x=>x!==w)).slice(0,photo&&b.volume===1?2:3)]);
   for(const opt of opts){
    const choose=()=>{if(locked)return;if(opt!==w){fail(photo?'Ez egy másik kép. Hallgasd meg újra!':'Ez másik szó. Nézd meg újra a képet!');return;}success();};
    const x=photo?wordCard(out,opt,choose,b.volume>1):btn(out,opt[0],choose);
    if(!photo)x.lang='en-GB';buttons.push(x);
   }
  }
  btn(root,'← Játékválasztás',back);focus(h);
 }
 function drawPairs(){
  clear();
  put(root,'p',unit.titleHu+' · Csillagpárok','marker');const h=title('Kösd össze a párokat!');
  const intro='Válassz balról egy angol szót, aztán jobbról egy képet. Ha összetartoznak, megjelenik köztük a csillag.';
  put(root,'p',intro);kidAudio(intro);
  const stack=put(root,'div',undefined,'pair-grid');
  const wordsPanel=put(stack,'div',undefined,'pair-column'), picsPanel=put(stack,'div',undefined,'pair-column');
  put(wordsPanel,'h3',b.volume===1?'Hangok':'Szavak');put(picsPanel,'h3','Képek');
  const line=put(root,'p','','muted status');line.setAttribute('role','status');
  const pairs=put(root,'ul',undefined,'matched-pairs');pairs.setAttribute('aria-label','Már összekötött párok');
  const fb=put(root,'div');fb.setAttribute('role','status');
  let selected=null, missed=new Set();const left=new Map(),right=new Map();
  function select(w){
   if(left.get(w).disabled)return;
   selected=w;for(const [v,x] of left)x.setAttribute('aria-pressed',String(v===w));
   feedback(fb,true,'Most válassz hozzá egy képet!');
   voice(w[0],line);
  }
  items.forEach((w,n)=>{
   const x=btn(wordsPanel,b.volume===1?'🔊 '+(n+1):'🔊 '+w[0],()=>select(w));
   if(b.volume>1)x.lang='en-GB';x.setAttribute('aria-pressed','false');
   if(b.volume===1)x.setAttribute('aria-label',(n+1)+'. angol hang');left.set(w,x);
  });
  const fallback=put(root,'details');put(fallback,'summary','A hangok írásban');
  const help=put(fallback,'ol');
  for(const w of items)put(help,'li',w[0]).lang='en-GB';
  for(const w of shuffle(items)){
   const x=wordCard(picsPanel,w,()=>{
    if(x.disabled)return;
    if(!selected){feedback(fb,false,'Először válassz egy angol szót a másik oszlopból!');return;}
    if(w!==selected){
     missed.add(selected);tricky[vocabKey(b,i,selected)]=true;store();
     const wanted=selected;const box=feedback(fb,false,'Ez nem pár. Hallgasd meg még egyszer!');
     btn(box,'🔊 Újrahallgatom',()=>voice(wanted[0],line));return;
    }
    const l=left.get(w);l.disabled=x.disabled=true;l.setAttribute('aria-pressed','false');
    l.className='found-pair';x.className='picture found-pair';
    const item=put(pairs,'li',undefined,'pair-found');put(item,'span',w[0]).lang='en-GB';
    put(item,'b',' ── ★ ── ');put(item,'span',w[2]+' '+w[1]);
    if(!missed.has(w))first++;at++;selected=null;
    const box=feedback(fb,true,at+' / '+items.length+' pár megvan!');
    if(at===items.length)btn(box,'🌟 Eredményem',finish,'primary').focus();
    else [...left.values()].find(z=>!z.disabled)?.focus();
   },b.volume>1);right.set(w,x);
  }
  btn(root,'← Játékválasztás',back);focus(h);
 }
 draw();
}

const paints=[
 ['red','piros','#f16e73','●'],['blue','kék','#6ca9fa','≈'],['green','zöld','#69c593','▲'],
 ['yellow','sárga','#f5ce54','✦'],['purple','lila','#bf9be8','◆']
];
// Original line drawings. Each object has a single paintable region, except body and outline details marked as ink.
const scenes=[
 ['Játék a kertben',[
  ['sun','nap','M339 54a27 27 0 1 0 54 0a27 27 0 1 0 -54 0Z','M366 15v7m0 64v8m-39-40h7m64 0h8m-68-28 6 6m44 44 6 6m0-56-6 6m-44 44-6 6'],
  ['kite','sárkány','M183 102l34-47 34 47-34 40Z','M183 102h68m-34-47v87q-18 17 10 34q12 12 0 25'],
  ['tree','fa','M45 145Q18 143 23 119q1-12 16-16-2-29 26-28 22-1 26 24 22 4 22 22-1 23-26 24Z','M63 146v50h12v-50'],
  ['ball','labda','M259 201a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z','M264 187q27 3 35 32m-10-42q-3 27-25 34'],
  ['flower','virág','M376 146q-14-16-23-4-7 11 7 19-16 7-11 20 8 13 24-1 9 17 22 10 11-7 0-22 17-4 16-17-1-15-20-10-4-16-15-14-9 2 0 19Z','M379 184v42m0-18q12-15 25-9m-25 14q-10-12-19-9']
 ]],
 ['A titkos szoba',[
  ['clock','óra','M52 62a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z','M77 46v17l11 8'],
  ['door','ajtó','M317 216V53h93v163Z','M394 133h7'],
  ['lamp','lámpa','M231 74h42l18 42h-77Z','M252 116v95m-33 0h67'],
  ['chair','szék','M36 116h50v48h44v26H36Z','M45 190v29m73-29v29'],
  ['table','asztal','M135 152h150v24H135Z','M150 177v42m120-42v42']
 ]],
 ['Nyomok a parkban',[
  ['tree','fa','M39 141Q18 137 20 114q0-15 18-21-3-30 27-33 24 0 29 30 21 3 21 25 0 25-24 26Z','M62 141v52h14v-52'],
  ['bird','madár','M179 74q0-24 19-21 13 3 11 15l14 6-16 7q-8 22-32 19l-16-3Z','M195 65h1m-28 25 18-9'],
  ['sign','tábla','M324 48h79v47h-79Z','M356 96v48m15-48v48m-36-72h55m-9-10 10 10-10 10'],
  ['bench','pad','M258 125h117v28H258Z M247 158h139v15H247Z','M258 174v22m118-22v22'],
  ['lake','tó','M32 211q18-17 58-17 24-32 81-24 36 4 50 22 18 2 21 14 2 15-30 17H73q-38 0-41-12Z','M78 207h40m24 4h51m-52-23h22']
 ]],
 ['Utazás a hegyek között',[
  ['mountain','hegy','M27 137l61-87 30 43 26-67 72 111Z','M70 76l18 10 14-13m26-9 16 11 20-13'],
  ['house','ház','M307 110V64l43-37 47 37v46Z','M323 64h12v13h-12Zm43 0h12v13h-12Zm-24 46V83h13v27'],
  ['train','vonat','M52 204v-30h54v-35h52v33h60v-21h22v21q19 0 25 14l9 18Z','M64 205a12 12 0 1 0 24 0m49 0a12 12 0 1 0 24 0m70 0a12 12 0 1 0 24 0M115 149h32v22h-32ZM51 185h50m65 8h32m13-42h31M49 228h230m-225 5h220'],
  ['river','folyó','M289 240q65-21 55-32-37-23-28-39 9-22 104-31v20q-62 7-63 18-2 7 28 15 36 16-17 49Z','M397 152h10m-65 31 12 6m-9 28-14 8'],
  ['bridge','híd','M299 125h101v14h-101Z','M310 140v18m73-18v14m-72-9q38-20 73 0']
 ]]
];

// Original storybook illustrations. Scenery and ink never receive paint clicks.
const storybook=[
 {
  name:'Pille napocska', line:'Pille a kert fölött mosolyog. A szél már felkapta a sárkányt!',
  sky:'#eaf7ff',ground:'#dbf1d8',hill:'#c6e7c7',cloud:'#fffdf8',
  hillShape:'M0 204Q82 155 150 201T292 190T430 190V245H0Z',
  groundShape:'M0 220Q92 200 162 215T304 211Q372 213 430 197V245H0Z',
  clouds:[[79,40,.75],[287,67,.63]],
  friend:'sprout',
  faces:{sun:[366,55,.82],kite:[217,99,.82],flower:[373,170,.56]},
  details:{tree:'M47 120q3-5 8-4m23 6q4-6 10-6m-36 17q5-4 9-2',ball:'M271 203l4 4m15-19 3 2'}
 },
 {
  name:'Morzsi nyuszi',line:'Morzsi kidugta a fülét. Vajon milyen színű lesz a szoba?',
  sky:'#fff1df',ground:'#f7dfb2',hill:'#eacba4',cloud:'#ffffff',
  hillShape:'M0 0H430V25H0Z M0 190H430V245H0Z',
  groundShape:'M0 205H430V245H0Z',
  room:true,
  friend:'bunny',
  faces:{clock:[77,72,.52],lamp:[252,95,.65]},
  details:{door:'M329 70h69m-69 4v38m0 32v57m0 0h69',chair:'M47 128h27m-26 8h24m-22 8h22',table:'M145 159h131'}
 },
 {
  name:'Csipp madárka',line:'Csipp átrepül a tó fölött, és megkeresi a kedvenc padját.',
  sky:'#eaf8ff',ground:'#daefd9',hill:'#c8e8d2',cloud:'#ffffff',
  hillShape:'M0 181Q62 142 122 163T236 169Q282 118 347 157T430 151V245H0Z',
  groundShape:'M0 197Q119 156 185 190T316 188Q364 172 430 185V245H0Z',
  clouds:[[93,29,.65],[268,40,.54]],
  friend:'snail',
  faces:{},
  details:{bird:'M176 90q16 4 22-11m-2-2q3-3 6 0',tree:'M38 118q6-7 12-4m24 13q5-6 11-5',bench:'M266 134h101m-97 12h92',lake:'M175 202q9-4 17 0'}
 },
 {
  name:'Zümi kisvonat',line:'Zümi bekanyarodik a hegyek közé. Már látni a házat és a hidat!',
  sky:'#f3edff',ground:'#e3ebcd',hill:'#dcd5f5',cloud:'#fffdfb',
  hillShape:'M0 134L44 88 71 116 104 70 159 131 224 80 255 119 289 78 352 132 388 79 430 114V245H0Z',
  groundShape:'M0 164Q59 152 98 171T222 169Q343 132 430 173V245H0Z',
  clouds:[[231,32,.65],[279,77,.53]],
  friend:'trail',
  faces:{train:[235,189,.66],house:[351,61,.64]},
  details:{mountain:'M58 103l5 4 5-6m82-18 5 5 5-4',river:'M374 211l11-6m-35 22 14-7',bridge:'M309 132h80'}
 }
];
function mountStoryArt(svg,frame,sceneIndex){
 const art=storybook[sceneIndex];
 const back=svg(frame,'g',{class:'storybook-back','aria-hidden':'true'});
 svg(back,'path',{d:'M0 0H430V245H0Z',fill:art.sky});
 svg(back,'path',{d:art.hillShape,fill:art.hill});
 svg(back,'path',{d:art.groundShape,fill:art.ground});
 for(const [x,y,s] of art.clouds||[]){
  const g=svg(back,'g',{transform:'translate('+x+' '+y+') scale('+s+')'});
  svg(g,'path',{d:'M-40 8q-8-10 5-16 7-5 16-2 4-17 20-13 12 1 16 13 13-7 22 2 7 11-4 16Z',fill:art.cloud,stroke:'#bfcce0','stroke-width':'1.4'});
 }
 if(art.room){
  svg(back,'path',{d:'M119 51h76v69h-76Z',fill:'#fff8eb',stroke:'#d3ab8b','stroke-width':'4'});
  svg(back,'path',{d:'M127 59h60v52h-60Z',fill:'#d9effc'});
  svg(back,'path',{d:'M156 59v52m-29-24h60m5 129h104m-145 10h172m-323-32h430',stroke:'#d0ab90','stroke-width':'2',fill:'none'});
  svg(back,'ellipse',{cx:200,cy:210,rx:70,ry:14,fill:'#f5c2cf'});
 }else{
  svg(back,'path',{d:'M11 231Q103 225 169 232 T323 231Q386 222 419 231',stroke:'#aec4a6','stroke-width':'2','stroke-dasharray':'3 7',fill:'none'});
 }
 const g=svg(back,'g',{class:'storybook-friend','stroke-linecap':'round','stroke-linejoin':'round'});
 const path=(d,fill)=>svg(g,'path',{d,fill,stroke:'#36426b','stroke-width':'2.4'});
 if(art.friend==='sprout'){
  path('M139 211q-12-9-11-18 12 0 16 10 5-12 16-12 1 15-13 20v16h-5v-16Z','#9edaa9');
  path('M274 72q-8-6-3-11 5-3 9 2 5-5 9-2 6 6-7 14Z','#ffb8cb');
 }
 if(art.friend==='bunny'){
  path('M273 61q-9-4-10-25-3-28 6-26 9 3 13 30 4-28 13-27 8 2 0 31-4 13-7 18Z','#fff8e9');
  svg(g,'path',{d:'M271 22q4 8 6 20m14-18q-1 9-5 18',stroke:'#f39dbc','stroke-width':'4',fill:'none'});
  path('M251 68q0-24 27-25 23-1 25 21 4 22-22 25-32 1-30-21Z','#fff7eb');
  drawStoryFace(svg,g,277,66,.82);
 }
 if(art.friend==='snail'){
  path('M282 225q-2-12 14-16 14-14 27-3l11 8q10-2 16-16 11 3 7 15-3 12-21 13Z','#ffe1a0');
  path('M295 216q-8-13 4-23 13-10 24 2 9 13-4 21-10 7-17-1-5-7 1-11 5-4 8 2','#f5b2c4');
  svg(g,'circle',{cx:'351',cy:'207',r:'1.7',fill:'#253052'});
 }
 if(art.friend==='trail'){
  path('M260 110q-4-18 9-23 10-5 18 2 13-5 18 5 4 14-12 17Z','#ffdf9a');
  drawStoryFace(svg,g,283,99,.54);
  svg(g,'path',{d:'M265 119h27m-37 8h22',fill:'none',stroke:'#a994c5','stroke-width':'2'});
 }
}
function drawStoryFace(svg,parent,x,y,s){
 const face=svg(parent,'g',{transform:'translate('+x+' '+y+') scale('+s+')',class:'storybook-face','aria-hidden':'true'});
 for(const dx of [-8,8]){
  svg(face,'ellipse',{cx:dx,cy:-4,rx:'4.2',ry:'5.6',fill:'#293657'});
  svg(face,'circle',{cx:dx+1.1,cy:-6,r:'1.3',fill:'#fff'});
  svg(face,'ellipse',{cx:dx*1.72,cy:4,rx:'4',ry:'2.25',fill:'#ef96af'});
 }
 svg(face,'path',{d:'M-7 5q7 8 14 0',stroke:'#293657','stroke-width':'2','stroke-linecap':'round',fill:'none'});
 return face;
}

function colorGame(b){
 book=b;unit=null;const [scene,objects]=scenes[b.volume-1], order=shuffle(objects), palette=shuffle(paints);
 const mk=b.volume+':szin';let at=0,paint=null, first=0, wrong=false;
 clear();put(root,'p','Young Stars '+b.volume+' · 🎨 Színküldetés','marker');
 const h=title(scene);
 const art=storybook[b.volume-1];
 put(root,'p',art.line,'storybook-intro');
 const how='Válassz egy színt, majd koppints a rajzon arra, amit ki szeretnél festeni.';
 put(root,'p',how);kidAudio(how);
 const task=put(root,'h3','','prompt');task.lang='en-GB';task.setAttribute('aria-live','polite');
 const phrase=()=>at<order.length?'Colour the '+order[at][0]+' '+palette[at][0]+'.':'';
 const a=sound(root,'🔊 Hallgasd az utasítást!',phrase);
 const helps=put(root,'details');put(helps,'summary','Magyar segítség');
 const hu=put(helps,'p');if(b.volume===1)sound(helps,'🔊 Magyarul',()=>hu.textContent,'hu-HU');
 const note=put(root,'p','0 / '+objects.length+' rész kész','marker');note.setAttribute('aria-live','polite');
 const pad=put(root,'div',undefined,'color-palette');pad.setAttribute('role','group');pad.setAttribute('aria-label','Színek');
 const swatches=[];
 for(const ink of paints){
  const c=btn(pad,ink[3]+' '+ink[0],()=>{
   paint=ink;for(const x of swatches)x.setAttribute('aria-pressed',String(x===c));
   label.textContent='Kiválasztva: '+ink[1];voice(ink[0],a);
  });
  c.lang='en-GB';c.style.backgroundColor=ink[2];c.setAttribute('aria-pressed','false');swatches.push(c);
 }
 const label=put(root,'p','','status muted');label.setAttribute('role','status');
 const svg=(parent,tag,attrs)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;
 };
 const frame=svg(root,'svg',{viewBox:'0 0 430 245',class:'color-scene',role:'group','aria-label':scene});
 mountStoryArt(svg,frame,b.volume-1);
 const fb=put(root,'div');fb.setAttribute('role','status');
 const groups=[];
 const alternate=put(root,'details');put(alternate,'summary','Nagy gombok a rajz részeihez');
 const big=put(alternate,'div',undefined,'row');
 const status=()=>{task.textContent=phrase();hu.textContent='A(z) '+order[at][1]+' kiszínezése. Szín: '+palette[at][1]+'.';helps.open=false;};
 for(const o of objects){
  const group=svg(frame,'g',{class:'paint-area',tabindex:'0',role:'button','aria-label':o[1]});
  const region=svg(group,'path',{d:o[2],class:'paint-region',fill:'#ffffff'});
  svg(group,'path',{d:o[3],class:'paint-lines','aria-hidden':'true'});
  if(art.details[o[0]])svg(group,'path',{d:art.details[o[0]],class:'paint-lines detail-ink','aria-hidden':'true'});
  if(art.faces[o[0]])drawStoryFace(svg,group,...art.faces[o[0]]);
  function apply(){
   if(at===order.length||group.getAttribute('aria-disabled')==='true')return;
   if(!paint){feedback(fb,false,'Először válassz színt!');return;}
   if(o!==order[at]||paint!==palette[at]){
    wrong=true;const box=feedback(fb,false,o!==order[at]?'Ez a rajz egy másik része. Hallgasd meg, mit kér a játék!':'Ezt a részt találtad meg. Most válaszd ki hozzá a kért színt!');
    btn(box,'🔊 Újrahallgatom',()=>voice(phrase(),a));return;
   }
   if(!wrong)first++;wrong=false;
   region.setAttribute('fill',paint[2]);group.setAttribute('aria-disabled','true');group.setAttribute('tabindex','-1');
   group.setAttribute('aria-label',o[1]+' · '+paint[1]+' · kész'); large.disabled=true;large.textContent='✓ '+o[1];
   const box=feedback(fb,true,o[0]+' = '+o[1]+' · '+paint[0]+' = '+paint[1]);
   at++;note.textContent=at+' / '+objects.length+' rész kész';
   paint=null;swatches.forEach(c=>c.setAttribute('aria-pressed','false'));label.textContent='';
   if(at===order.length){
    task.textContent='Picture complete!';hu.textContent='A rajz elkészült.';wordMarks[mk]=true;store();
    groups.forEach(x=>x.setAttribute('aria-disabled','true'));
    const again=btn(box,'🎨 Új színekkel festek',()=>colorGame(b),'primary');again.focus();
    put(box,'p','Elsőre: '+first+' / '+objects.length+' rész. A teljes rajz elkészült!');
   }else{
    status();btn(box,'🔊 Következő utasítás',()=>voice(phrase(),a),'primary').focus();
   }
  }
  const large=btn(big,o[1],apply);
  group.onclick=apply;
  group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();apply();}};
  groups.push(group);
 }
 status();btn(root,'← A szójátékokhoz',()=>wordTopics(b));focus(h);
}

function missionPreview(parent,b,u,expanded){
 const d=put(parent,'details',undefined,'story');d.open=expanded;
 put(d,'summary','Tanári előnézet: feladatok és megoldások');
 put(d,'p','Ez a kiválasztott küldetés áttekintése, nem egy tanuló tényleges feladatsora. A válaszok és a képek sorrendje játék közben változhat.','muted');
 const steps=[
  'Szókártyák és képjáték',
  'Mese és szövegértés',
  'Nyelvtani minta és gyakorlás',
  b.volume===1?'Képpárkeresés':b.volume===4?'Mondatkirakó és mesesorrend':'Mondatkirakó',
  'Beszédpróba',
  'Betűk és mondatok',
  'Csillagpróba'
 ];
 put(d,'h4','A küldetés sorrendje');
 const order=put(d,'ol');for(const t of steps)put(order,'li',t);
 put(d,'h4','A küldetés szavai');
 const words=put(d,'dl');
 for(const [en,hu] of u.words){put(words,'dt',en).lang='en-GB';put(words,'dd',hu);}
 const key=(name,item)=>{
  if(!item?.answers?.length)return;
  put(d,'h4',name);
  put(d,'p',item.q||item.question,'prompt');
  const opts=put(d,'ul');for(const [i,v] of item.answers.entries())put(opts,'li',i===0?v+' · helyes válasz':v);
  const explanation=item.why||item.rule;
  if(explanation)put(d,'p','Magyarázat: '+explanation);
 };
 put(d,'h4','A mese szövege');
 pairedStory(d,u);
 key('A mese kérdése',u.storyQuestion);
 key('Nyelvtani gyakorló',u.grammar);
 put(d,'h4','Beszédminta');
 put(d,'p',u.line,'prompt').lang='en-GB';put(d,'p',u.lineHu);
 put(d,'h4','Csillagpróba értékelése');
 put(d,'p','Öt kérdés a lecke szavaiból. A helyes első válaszok száma adja az eredményt; a hibás próbálkozások külön látszanak. A ténylegesen kapott sorrend itt nem látható.');
 return d;
}
function classroom(initialBook=books[0],initialIndex=0,expanded=false){
 clear();book=null;unit=null;
 const h=title('Tanórai játékvezető');
 put(root,'p','A játék adja a sorrendet. Te kérdezel és meghallgatod a válaszokat; azután a gyerekek átveszik a szerepeket.');
 const picker=put(root,'div',undefined,'row');
 const level=put(picker,'select');level.setAttribute('aria-label','Kötet');
 const set=put(picker,'select');set.setAttribute('aria-label','Küldetés');
 const stage=put(root,'div',undefined,'teacher-stage story');
 const hints=put(root,'p','','muted');
 const choices=put(root,'div',undefined,'row');
 const preview=put(root,'div');
 let b=initialBook, k=0, stepIndex=0, previewOpen=expanded;
 for(const v of books){const o=put(level,'option','Young Stars '+v.volume);o.value=String(v.volume);}
 function list(index=0){
  set.replaceChildren();
  for(const [i,u] of b.units.entries()){const o=put(set,'option',(i+1)+'. '+u.titleHu);o.value=String(i);}
  k=(Number.isInteger(index)&&b.units[index])?index:0;set.value=String(k);stepIndex=0;render();
 }
 level.value=String(b.volume);
 level.onchange=()=>{b=books.find(v=>v.volume===Number(level.value))||books[0];list();};
 set.onchange=()=>{k=Number(set.value)||0;stepIndex=0;render();};
 function render(move=false){
  stopVoice();
  stage.replaceChildren();choices.replaceChildren();preview.replaceChildren();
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
  link(choices,'Szójátékok ehhez a témához',base+'&mod=szavak');
  link(choices,'Színküldetés', 'young-stars.html?kotet='+b.volume+'&mod=szavak&jatek=szin');
  if(bonusGroup(b)[k])link(choices,'Titkos küldetés megnyitása',base+'&mod=titkos');
  hints.textContent='A játéklinket kivetítheted vagy megoszthatod. A nézet nem tárol tanulói adatot.';
  const pane=missionPreview(preview,b,u,previewOpen);
  pane.addEventListener('toggle',()=>{previewOpen=pane.open;});
  link(preview,'Közvetlen link ehhez az előnézethez',base+'&mod=ora&elonezet=1');
  if(move)focus(phaseTitle);
 }
 list(initialIndex);btn(root,'← A bolygókhoz',home);focus(h);
}
window.speechSynthesis?.getVoices();
window.addEventListener('pagehide',stopVoice);
const b=books.find(x=>x.volume===toNumber(path.get('kotet')));
const j=toNumber(path.get('kuldetes'))-1;
if(books.length!==4){title('A játéklista nem töltődött be.');put(root,'p','Frissítsd az oldalt, vagy később próbáld újra.');}
else if(path.get('mod')==='kezdo'&&(!b||b.volume===1)){
 const first=books[0];beginnerRoute(first,Number.isInteger(j)&&first.units[j]?j:0);
}
else if(path.get('mod')==='mese'&&b&&Number.isInteger(j)&&b.units[j])studyStoryRoute(b,j);
else if(path.get('mod')==='ora')classroom(b||books[0],j,path.get('elonezet')==='1');
else if(path.get('mod')==='szavak'){
 if(!b)wordHub();
 else if(path.get('jatek')==='szin')colorGame(b);
 else if(Number.isInteger(j)&&b.units[j])playWords(b,j,path.get('jatek'));
 else wordTopics(b);
}
else if(b&&path.get('mod')==='titkos'&&Number.isInteger(j)&&bonusGroup(b)[j])bonusRound(b,j);
else if(b&&path.get('mod')==='titkos')bonusMenu(b);
else if(b&&Number.isInteger(j)&&b.units[j])launch(b,j);
else if(b)world(b);
else home();
})();
