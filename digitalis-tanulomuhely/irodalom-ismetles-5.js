/* (B)irodalom 5 – A könyvek varázsától a Bibliáig, 1–33. óra. */
function iro5Review(){
 const p=screen('Irodalmi kincsvadászat',home),app=el(p,'div','','i5r');
 const style=el(app,'style');style.textContent='.i5r .map{padding:10px;background:#edf2df;border:1px solid #b2c5a1;border-radius:12px}.i5r svg{display:block;width:100%;height:auto}.i5r .opt{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:7px}.i5r .opt button{margin:0;text-align:center;min-height:60px;background:#fffdf4}.i5r button[aria-pressed=true]{background:#dceee0;outline:3px solid #36714e}.i5r .chosen{padding:12px;background:#fff3ce;border-radius:10px;min-height:44px}.i5r input[type=text]{width:100%;padding:12px;font:inherit;border:1px solid #67927a;border-radius:9px}.i5r .large{font-size:1.15em}.i5r .large button{min-height:62px}.i5r .fb{background:#edf5e9;border-left:4px solid #36714e;padding:12px;border-radius:6px;white-space:pre-line}.i5r .fb.bad{background:#fcece5;border-color:#a34a3d}.i5r .score{font-weight:bold;font-size:1.2em;color:#28654d}.i5r table{border-collapse:collapse;width:100%}.i5r td,.i5r th{padding:8px;border-bottom:1px solid #c4d6c6;text-align:left}.i5r .top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}.i5r .clue{background:#f8f4e4;padding:12px;border-radius:10px;white-space:pre-line}.i5r .support{padding:8px;border-left:3px solid #95ab80}.i5r .stamp{font-size:1.2em;color:#28654d;font-weight:bold}.i5r .rhyme{font-family:Georgia,serif;white-space:pre-line;background:#f8f4e4;padding:12px;border-radius:8px}';
 const a=el(app,'div'),E=(parent,t,s,c)=>el(parent,t,s,c),B=(parent,s,f,c)=>btn(parent,s,f,c);
 const Q=(q,a,w,h,quote='')=>({q,a,opts:[a,...w],h,quote});
 const W=(q,a,h,alt=[])=>({q,a,h,alt,type:'write'});
 const O=(q,a,h)=>({q,a,h,type:'order',opts:a});
 const M=(q,a,w,h)=>({q,a,h,type:'multi',opts:[...a,...w]});
 const bank=[
 {name:'A könyvtár kulcsa',icon:'book',rule:'A könyvek értéke az olvasás élményében és a megértésben rejlik. Az epika történeteket beszél el, a líra elsősorban érzéseket és gondolatokat fejez ki. A műnem nagyobb, a műfaj kisebb csoport.',qs:[
 Q('Ki írta A századik könyv című művet?','Móra Ferenc',['Molnár Ferenc','Arany János'],'Móra Ferenc története a könyvgyűjtésről és az olvasás értékéről szól.'),
 Q('Mit tanul meg a fiú A századik könyvben?','Nem elég birtokolni a könyvet, el is kell olvasni.',['Csak a drága könyv értékes.','A könyvek számát kell növelni.'],'Az olvasás és a megértés fontosabb a puszta gyűjtésnél.'),
 Q('Ki írta az Előszó helyett: szigorúan véve című szöveget?','Michael Ende',['Andersen','Petőfi Sándor'],'Michael Ende az olvasásba való belemerülés élményét idézi fel.'),
 Q('Melyik műnembe tartozik egy történetet elbeszélő mese?','epika',['líra','dráma'],'A mese elbeszélő műfaj.'),
 Q('Melyik műfaj fejez ki közvetlenül érzelmeket, gyakran zeneien?','dal',['regény','monda'],'A dal lírai műfaj.'),
 W('Írd be a műnem nevét: A regény az ... műnemébe tartozik.','epika','Az epika eseményeket beszél el.',['epikai']),
 M('Jelöld a két elbeszélő műfajt!',['mese','regény'],['dal','himnusz'],'A mese és a regény cselekményt beszél el.'),
 Q('Melyik könyvajánló kelti fel az érdeklődést anélkül, hogy elárulná a végét?','Egy fiú rájön, hogy a könyvek titka nem a számukban van.',['A történet végén mindent elmesélek.','A könyv 80 oldalas, kék borítójú.'],'A jó ajánló kedvet ébreszt, de nem árul el minden fordulatot.')
 ]},
 {name:'A versek kertje',icon:'house',rule:'A dal érzéseket fejez ki. Az életkép a hétköznapok egy jellegzetes jelenetét ábrázolja. A lírai én a versben megszólaló hang. A tanult versek gyakori témája a család, az otthon és a haza.',qs:[
 Q('Ki írta a Családi kört?','Arany János',['Petőfi Sándor','Weöres Sándor'],'Arany János műve egy falusi család estéjét mutatja be.'),
 Q('Melyik versben emlékezik a beszélő a kenyérsütésre?','Nagyanyó-kenyér',['Magyar vagyok','Füstbement terv'],'Kányádi Sándor verse a kenyér és az otthon emlékeit kapcsolja össze.'),
 Q('Melyik alakban nem térhet haza a beszélő az Ó ha cinke volnék című versben?','csillag',['cinke','szellő'],'A csillag távol van, nem térhet vissza az anyai otthonba.'),
 Q('Melyik műben készül a hazatérő fiú beszéddel, de az érzelmei miatt nem mondja el?','Füstbement terv',['Családi kör','Nagyanyó-kenyér'],'Petőfi verse az anyai szeretet megható erejéről szól.'),
 Q('Mi a Családi kör műfaja?','életkép',['monda','tündérmese'],'Egy hétköznapi, jellegzetes családi jelenetet mutat be.'),
 W('Ki írta a Füstbement terv című verset?','Petőfi Sándor','Petőfi Sándor a hazatérés és az anyai szeretet élményét írja le.',['Petőfi']),
 Q('Mi a közös a Családi körben és az Egy estém otthonban?','Mindkettő családi estét mutat be.',['Mindkettő eredetmonda.','Mindkettő Weöres Sándor műve.'],'Mindkettőben az otthon és a család áll a középpontban.'),
 Q('Melyik gondolat kapcsolódik a Magyar vagyok című vershez?','Hűség a hazához a nehézségek idején is.',['A hazától való elfordulás.','A mesebeli próbák kiállása.'],'A hazaszeretet a múlt és jelen ellentétében is megmarad.')
 ]},
 {name:'A rímek hídja',icon:'bridge',rule:'A rím a verssorok végének összecsengése. Az azonos betűk összerímelő sorokat jelölnek: aabb páros rím, abab keresztrím, abba ölelkező rím, aaaa bokorrím, xaxa félrím.',qs:[
 Q('Melyik rímképlet a páros rím?','aabb',['abab','abba'],'Az első két, majd a következő két sor rímel egymással.'),
 Q('Melyik rímképlet a keresztrím?','abab',['aabb','aaaa'],'Az első a harmadikkal, a második a negyedikkel rímel.'),
 Q('Melyik rímképlet az ölelkező rím?','abba',['abab','aabb'],'A két szélső sor fogja közre a belső rímpárt.'),
 Q('Mi a következő saját kis vers rímképlete?','aabb',['abab','abba'],'A táj–szállj és a réten–szépen rímpárt alkot.','Messze nyúlik kinn a táj,\nKismadár, csak bátran szállj!\nNyílik száz virág a réten,\nRing a szélben, csöndben, szépen.'),
 Q('Melyik két szó rímel?','álom – látom',['álom – erdő','madár – felhő'],'Az álom és látom végén hasonló hangzás hallható.'),
 W('Írd be a bokorrím képletét négy betűvel!','aaaa','Mind a négy sor összerímel.'),
 Q('Milyen rímképletet látsz? A 2. és 4. sor rímel, az 1. és 3. nem.','xaxa',['aabb','abba'],'A félrím esetében a páros sorok rímelnek.'),
 Q('Mit jelöl a versszak?','Összetartozó verssorok csoportját.',['Egyetlen szótagot.','A szerző nevét.'],'A versszak sorokból épül fel.')
 ]},
 {name:'A mesék erdeje',icon:'tree',rule:'A népmese szájhagyomány útján terjed, szerzője általában ismeretlen. A műmese szerzőjét ismerjük. A tündérmesékben csodás segítők, próbák, varázslatos helyszínek és gyakran mesei számok jelennek meg.',qs:[
 Q('Ki írta A teáskanna című műmesét?','Hans Christian Andersen',['Móra Ferenc','Petőfi Sándor'],'Andersen ismert szerző, ezért a történet műmese.'),
 Q('Ki segíti Fehérlófiát az alvilágból visszajutni?','griffmadár',['sárkány','teáskanna'],'A griffmadár a mese csodás segítője.'),
 Q('Mi jellemző a népmesére?','Szájhagyomány útján terjed.',['Mindig ismert a szerzője.','Csak valós történelmi eseményeket mond el.'],'A népmese több változatban is élhet.'),
 Q('Melyik meséhez illik a magasba vezető varázslatos fa?','Az égig érő fa',['A bolond falu','A teáskanna'],'A fa a földi és a felső világot kapcsolja össze.'),
 Q('Melyik szereplőpár tartozik ugyanahhoz a meséhez?','Ilona és Árgyélus',['Hunor és Ikarosz','Fehérlófia és Noé'],'Tündérszép Ilona és Árgyélus szerelmespár.'),
 M('Jelöld a tündérmese két gyakori jellemzőjét!',['csodás segítő','próbatétel'],['pontos történelmi évszám','hivatalos közlemény'],'A hős próbákat áll ki, amelyekben gyakran segítők támogatják.'),
 O('Rakd sorba egy jellegzetes mese cselekményének részeit!',['A hős útnak indul.','A hős próbákat áll ki.','A hős elnyeri jutalmát.'],'A kiinduló helyzetet a próbák, majd a megoldás követi.'),
 Q('Mi adja A bolond falu humorának egyik alapját?','A szereplők ügyetlen, ésszerűtlen döntései.',['A világ teremtése.','A haza történelmi múltja.'],'A tréfás mese emberi hibákat mutat meg humorosan.')
 ]},
 {name:'A mondák és mítoszok hegye',icon:'mountain',rule:'A monda gyakran valós helyhez, személyhez vagy a közösség múltjához kötődik, de csodás elemeket is tartalmazhat. A mítosz istenekről, hősökről, a világ jelenségeiről szóló ősi történet.',qs:[
 Q('Kik üldözik a csodaszarvast az eredetmondában?','Hunor és Magyar',['Daidalosz és Ikarosz','Parisz és Prométheusz'],'Hunor és Magyar a hunok és magyarok mondai ősei.'),
 Q('Ki írta a Rege a csodaszarvasról című művet?','Arany János',['Petőfi Sándor','Kányádi Sándor'],'Arany János költői műben dolgozta fel a mondát.'),
 Q('Mit hozott Prométheusz az embereknek?','tüzet',['aranyalmát','szárnyakat'],'A tűz az emberi élet fontos eszköze.'),
 Q('Mi okozza Ikarosz vesztét?','Túl közel repül a Naphoz.',['Nem mer repülni.','Elveszíti az aranyalmát.'],'Nem hallgat apja tanácsára; a viasz megolvad.'),
 Q('Mi a csodaszarvas-történet műfaja?','eredetmonda',['életkép','műmese'],'Egy közösség eredetének mondai magyarázata.'),
 O('Rakd sorrendbe Ikarosz történetének eseményeit!',['Daidalosz szárnyakat készít.','Apa és fia elrepül.','Ikarosz túl közel kerül a Naphoz.','Ikarosz a tengerbe zuhan.'],'A figyelmeztetés ellenére Ikarosz túl magasra repül.'),
 Q('Kinek ítéli Parisz az aranyalmát?','Aphroditének',['Hérának','Pallasz Athénének'],'Aphrodité a világ legszebb asszonyának szerelmét ígérte neki.'),
 M('Jelöld a két görög mítoszt!',['Daidalosz és Ikarosz','Prométheusz'],['A bolond falu','A teáskanna'],'Mindkettő az ókori görög mitológia története.')
 ]},
 {name:'A Biblia szivárványkapuja',icon:'rainbow',rule:'A Biblia két nagy része az Ószövetség és az Újszövetség. A teremtés és a vízözön az Ószövetségben, Jézus születésének története az Újszövetség evangéliumaiban olvasható.',qs:[
 Q('Melyik a Biblia két nagy része?','Ószövetség és Újszövetség',['Monda és mítosz','Líra és epika'],'A Biblia könyvek gyűjteménye, két nagy részre oszlik.'),
 Q('Melyik történet olvasható az Ószövetségben?','A vízözön története',['A napkeleti bölcsek','Jézus születése'],'Noé története a Teremtés könyvében található.'),
 Q('Hányadik napon teremti meg Isten az embert az első teremtéstörténet szerint?','hatodik',['ötödik','hetedik'],'A hetedik napon Isten megpihen.'),
 Q('Mi a Noéval kötött szövetség jele?','szivárvány',['csillag','aranyalma'],'A szivárvány a szövetség jele.'),
 Q('Hol születik Jézus a tanult evangéliumi történet szerint?','Betlehemben',['Názáretben','Jeruzsálemben'],'A születéstörténet helyszíne Betlehem.'),
 M('Melyik három ajándékot vitték a napkeleti bölcsek Máté evangéliuma szerint?',['arany','tömjén','mirha'],['kenyér','ezüst'],'Máté evangéliuma ezt a három ajándékot nevezi meg.'),
 O('Rakd sorrendbe a vízözön történetének eseményeit!',['Noé bárkát épít.','Megérkezik a vízözön.','A víz visszahúzódik.','Isten szövetséget köt Noéval.'],'A történet az újrakezdés és a szövetség képével zárul.'),
 Q('Kik az első emberpár a tanult bibliai történetben?','Ádám és Éva',['Hunor és Magyar','Mária és József'],'Ádám és Éva története az Ószövetségben szerepel.')
 ]}];
 const extra=[
 Q('Ki írta a Nagyanyó-kenyér című verset?','Kányádi Sándor',['Arany János','Móra Ferenc'],'A kenyér a gondoskodás és az élet jelképe.'),
 Q('Ki írta az Ó ha cinke volnék című verset?','Weöres Sándor',['Kányádi Sándor','Petőfi Sándor'],'A dalban a szabadságvágy és a ragaszkodás találkozik.'),
 Q('Melyik műfaj kötődik leginkább egy nép mondai múltjához?','eredetmonda',['dal','műmese'],'A csodaszarvas eredetmondája ilyen történet.'),
 Q('Melyik szereplőhöz tartozik a bárka?','Noé',['Parisz','Árgyélus'],'Noé bárkája a vízözön történetéhez tartozik.'),
 Q('Mi a közös a mítoszban és a tündérmesében?','Mindkettőben megjelenhetnek csodás elemek.',['Mindkettőnek mindig ismert a szerzője.','Mindkettő az Újszövetségben olvasható.'],'A műfajok között vannak közös vonások, de eltérő a szerepük.'),
 Q('Melyik képlet a félrím?','xaxa',['abba','aaaa'],'A páros sorok rímelnek.')];
 const illustrations={
 book:'<rect x="22" y="24" width="38" height="50" rx="3" fill="#b77949"/><rect x="64" y="18" width="28" height="56" rx="3" fill="#557d68"/><rect x="96" y="29" width="33" height="45" rx="3" fill="#bda55a"/><path d="M12 77H140" stroke="#674b38" stroke-width="5"/>',
 house:'<path d="M21 45L75 11 129 45" fill="#b86d48"/><rect x="33" y="44" width="84" height="37" fill="#e1c88f"/><rect x="65" y="51" width="20" height="30" fill="#80634b"/><rect x="42" y="51" width="16" height="16" fill="#fff1bc"/><rect x="92" y="51" width="16" height="16" fill="#fff1bc"/>',
 bridge:'<path d="M8 70Q75 10 142 70" fill="none" stroke="#8c6748" stroke-width="12"/><path d="M8 48Q75 0 142 48" fill="none" stroke="#8c6748" stroke-width="4"/><path d="M8 84Q30 76 52 84T96 84T140 84" fill="none" stroke="#5b9eb6" stroke-width="5"/>',
 tree:'<path d="M70 84V40" stroke="#825f39" stroke-width="12"/><path d="M45 75H104L90 55H112L76 9 40 55H57Z" fill="#4a8151"/><circle cx="106" cy="21" r="10" fill="#efc75c"/>',
 mountain:'<path d="M8 82L58 14 92 65 113 31 146 82Z" fill="#7b93a4"/><path d="M58 14L38 42 57 34 68 45 76 40Z" fill="#f8f5e8"/><circle cx="119" cy="14" r="9" fill="#e9b74d"/>',
 rainbow:'<g fill="none" stroke-width="6"><path d="M20 70A55 55 0 0 1 130 70" stroke="#b65c53"/><path d="M27 70A48 48 0 0 1 123 70" stroke="#d4a348"/><path d="M34 70A41 41 0 0 1 116 70" stroke="#719a59"/><path d="M41 70A34 34 0 0 1 109 70" stroke="#5e91b0"/></g><path d="M39 71H111L97 85H54Z" fill="#8d6546"/>'
 };
 const modes={normal:{name:'Normál',n:8},btmn:{name:'BTMN',n:7},sni:{name:'SNI',n:6}};
 let m='normal',stage=0,at=0,points=0,rows=[],pool=[],tracker=null,started=0,extraMode=false,bonusRows=[],endElapsed=0,leaves=0;
 const total=()=>bank.length*modes[m].n;
 const normalize=s=>String(s).normalize('NFC').trim().toLocaleLowerCase('hu').replace(/[.!?]$/,'').replace(/\s+/g,' ');
 function pic(host,icon){const d=E(host,'div','','map');d.innerHTML='<svg class="picture" viewBox="0 0 150 94" role="img" aria-label="Az állomás rajzos jelképe"><rect width="150" height="94" rx="8" fill="#edf2df"/>'+illustrations[icon]+'</svg>';}
 function map(host){const d=E(host,'div','','map');d.innerHTML='<svg viewBox="0 0 320 158" role="img" aria-label="Hat állomásból álló kincsvadász térkép"><path d="M30 45Q60 10 95 45T160 45T225 45Q290 45 278 116T175 116" fill="none" stroke="#a98952" stroke-width="3" stroke-dasharray="6 5"/>'+[[30,45],[95,45],[160,45],[225,45],[278,116],[175,116]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="20" fill="'+(i<stage?'#4c875f':i===stage?'#e7c56e':'#f9f5e6')+'" stroke="#547c60" stroke-width="2"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="15" font-weight="bold" fill="'+(i<stage?'white':'#294a37')+'">'+(i+1)+'</text>').join('')+'<path d="M15 130H98L90 151H23Z" fill="#b68b4e"/><rect x="15" y="117" width="83" height="15" rx="5" fill="#d3a75d"/><rect x="52" y="126" width="10" height="12" rx="2" fill="#f8de8d"/></svg>';}
 function top(){if(window.MuhelyAudio)MuhelyAudio.cancel();a.replaceChildren();a.classList.toggle('large',m==='sni');const hud=E(a,'div','','top');E(hud,'span',modes[m].name+' mód','small');E(hud,'span',points+' / '+total()+' pont','score');const bar=E(a,'progress');bar.max=total();bar.value=rows.length;bar.setAttribute('aria-label','Megoldott feladatok');}
 function speak(host,text){if(typeof sayVerse==='function'&&window.speechSynthesis){B(host,'🔊 Meghallgatom',()=>sayVerse([text]),'back');B(host,'⏹ Hang leállítása',()=>{if(window.MuhelyAudio)MuhelyAudio.cancel();else speechSynthesis.cancel()},'back')}}
 function menu(){a.replaceChildren();map(a);E(a,'p','Hat elveszett tudáskulcsot kell megszerezned. Járd be a könyvtárat, a versek kertjét, a mesék erdejét és a Biblia kapuját! Minden állomáson rövid ismétlés és többféle játék vár.','reading');E(a,'p','Az első 33 tanóra anyaga • kb. 45 perc • minden válasz után javítás.','small');E(a,'h3','Válassz tanulási módot!');Object.entries(modes).forEach(([k,v])=>B(a,v.name+' · '+v.n*6+' pont',()=>{m=k;level=k;started=Date.now();tracker=literatureTrack(p,true);intro()},'primary'));E(a,'p','BTMN: kevesebb feladat és támpont. SNI: még rövidebb út, nagyobb betűk, több választási segítség.','small');}
 function intro(){top();map(a);const s=bank[stage];E(a,'h3',(stage+1)+'. állomás – '+s.name);pic(a,s.icon);E(a,'p',s.rule,'reading');speak(a,s.rule);pool=s.qs.slice(0,modes[m].n);at=0;B(a,'Indul a próba →',question,'primary');}
 function question(){top();const s=bank[stage]||bank[0],q=pool[at];E(a,'p',(extraMode?'Extra küldetés':(stage+1)+'. állomás – '+s.name)+' · '+(at+1)+' / '+pool.length,'small');if(q.quote)E(a,'p',q.quote,'rhyme');E(a,'h3',q.q);speak(a,q.q+(q.quote?' '+q.quote:''));
 const isArray=Array.isArray(q.a),write=q.type==='write'&&m!=='sni';let selected=[],locked=false;const tray=E(a,'div','','opt'),fb=E(a,'p','','fb');fb.hidden=true;fb.setAttribute('role','status');
 const truth=isArray?q.a.join(q.type==='order'?' → ':'; '):q.a;
 if(m!=='normal'&&!extraMode){const d=E(a,'details','','support');E(d,'summary','💡 Támpont');E(d,'p',s.rule);speak(d,s.rule);}
 function finish(v){if(locked)return;locked=true;const vs=Array.isArray(v)?v:[];let earned=0,max=isArray?q.a.length:1;
 if(isArray){earned=q.type==='order'?q.a.filter((x,i)=>vs[i]===x).length:Math.max(0,vs.filter(x=>q.a.includes(x)).length-vs.filter(x=>!q.a.includes(x)).length);}else earned=[q.a,...(q.alt||[])].some(x=>normalize(x)===normalize(v))?1:0;
 // Each task is worth one point; multi/order tasks allow fractional credit.
 const point=earned/max;const record={stage:extraMode?'Extra':s.name,q:q.q,given:Array.isArray(v)?v.join(' → '):v,truth,point,h:q.h};if(extraMode)bonusRows.push(record);else{points+=point;rows.push(record)}
 a.querySelectorAll('button,input').forEach(b=>{if(b.textContent!=='⏹ Hang leállítása')b.disabled=true});fb.hidden=false;fb.className='fb '+(point===1?'':'bad');fb.textContent=(point===1?'Helyes! +1 pont.':point>0?'Részben helyes! +'+fmt(point)+' pont.':'Most 0 pont.')+'\nMegoldás: '+truth+'\n'+q.h;B(a,at+1===pool.length?'Állomás lezárása →':'Következő feladat →',()=>{at++;if(at<pool.length)question();else if(extraMode)result();else sector()},'primary');}
 if(write){const input=E(tray,'input');input.type='text';input.setAttribute('aria-label','A válaszod');input.autocomplete='off';const check=B(tray,'Ellenőrzés',()=>{if(input.value.trim())finish(input.value);else{fb.hidden=false;fb.textContent='Írj be egy választ!'}},'primary');input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}}}
 else if(q.type==='order'){const line=E(tray,'p','Koppints a kártyákra a helyes sorrendben!','small'),shown=E(tray,'p','—','chosen'),buttons=E(tray,'div');const opts=shuffle(q.opts);function draw(){shown.textContent=selected.length?selected.join(' → '):'—';buttons.replaceChildren();opts.filter(x=>!selected.includes(x)).forEach(x=>B(buttons,x,()=>{selected.push(x);draw()}));}draw();B(tray,'Visszavonás',()=>{selected.pop();draw()});B(tray,'Ellenőrzés',()=>{if(selected.length===opts.length)finish(selected);else{fb.hidden=false;fb.textContent='Minden kártyát helyezz el!'}},'primary')}
 else if(q.type==='multi'){E(tray,'p','Több válasz helyes. '+(m==='normal'?'Jelöld mindet!':'Jelölj '+q.a.length+' választ!'),'small');shuffle(q.opts).forEach(x=>{const b=B(tray,x,()=>{if(selected.includes(x))selected=selected.filter(y=>y!==x);else selected.push(x);b.setAttribute('aria-pressed',String(selected.includes(x)))});b.setAttribute('aria-pressed','false')});B(tray,'Ellenőrzés',()=>finish(selected),'primary')}
 else {const opts=q.type==='write'?[q.a,q.a==='Petőfi Sándor'?'Arany János':q.a==='aaaa'?'abab':'líra']:m==='sni'?q.opts.slice(0,2):q.opts;shuffle(opts).forEach(x=>B(tray,x,()=>finish(x)));}
 B(a,'Most nem tudom',()=>finish(isArray?[]:''),'back');}
 function fmt(v){return String(Math.round(v*100)/100).replace('.',',')}
 function sector(){top();const s=bank[stage],rr=rows.filter(x=>x.stage===s.name),n=rr.reduce((sum,r)=>sum+r.point,0);pic(a,s.icon);E(a,'h3','A tudáskulcs megvan!');E(a,'p',fmt(n)+' / '+rr.length+' pont – '+s.name,'score');E(a,'p',stage===bank.length-1?'Minden témakört végigjártál. Nézd meg, mit sikerült megtanulnod!':'A következő állomáson másféle ismereteket kell összekapcsolnod.','reading');B(a,stage===bank.length-1?'Eredmény megtekintése →':'Következő állomás →',()=>{stage++;if(stage===bank.length){endElapsed=Math.floor((Date.now()-started)/1000);leaves=tracker.stop();result()}else intro()},'primary')}
 function result(){top();map(a);E(a,'h3','Kincsvadászat vége');E(a,'p',fmt(points)+' / '+total()+' pont · '+Math.round(points/total()*100)+'%','score');E(a,'p','Idő: '+Math.floor(endElapsed/60)+' perc '+endElapsed%60+' mp · oldal- és ablakelhagyások: '+leaves,'small');E(a,'p','Minden feladat legfeljebb 1 pont. A sorrendbe rendezésnél a jó helyre tett kártyák arányában jár részpont; többválaszos feladatnál a téves jelölések levonódnak, de negatív pont nem jár.','small');const tab=E(a,'table'),head=E(tab,'tr');E(head,'th','Témakör');E(head,'th','Pont');for(const s of bank){const r=rows.filter(x=>x.stage===s.name),v=r.reduce((n,x)=>n+x.point,0),tr=E(tab,'tr');E(tr,'td',s.name);E(tr,'td',fmt(v)+' / '+r.length+(v/r.length<.6?' – ismételd át!':''));}
 const d=E(a,'details');E(d,'summary','Válaszok és magyarázatok');for(const r of rows)E(d,'p',r.q+'\nVálaszod: '+(r.given||'Nem tudom')+'\nMegoldás: '+r.truth+' · '+fmt(r.point)+'/1 pont\n'+r.h,'clue');
 E(a,'p','Mutasd meg a pontszámot a tanárodnak! Ez gyakorlás, nem hivatalos dolgozat.','reading');if(extraMode){E(a,'p','Extra: '+fmt(bonusRows.reduce((n,x)=>n+x.point,0))+' / '+extra.length+' pont (külön eredmény).','score');const e=E(a,'details');E(e,'summary','Extra válaszok');bonusRows.forEach(r=>E(e,'p',r.q+' – '+r.truth+' · '+fmt(r.point)+'/1 pont','clue'))}else B(a,'Extra kincsek – ha van még időd',()=>{extraMode=true;pool=extra;at=0;question()},'primary');B(a,'Új tanuló / új gyakorlás',iro5Review);B(a,'Vissza az irodalomhoz',home);}
 menu();
}
