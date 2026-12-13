const api = 'https://gxsszmcsqqbyvspcqrvl.supabase.co';
const key = 'sb_publishable_FMQmuakxQorQMwsybj1Xvg_ItXuYkxQ';
const login = document.querySelector('#teacher-login');
const status = document.querySelector('#teacher-status');
let token = '', teacher = false;
const params = new URLSearchParams(location.search);
const material = params.get('tananyag') || (params.has('code') ? sessionStorage.getItem('dtm-return-material') : null);
const allowed = catalog.flatMap(g => g.grades.flatMap(gr => gr[2]))
  .some(a => a[3] && new URL(a[3], base).href === material && new URL(material).origin === location.origin);
const app = 'dtm-text:' + material;
let frame, editButton, editing = false;
const edits = new Map();
const original = new WeakMap();
function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
async function call(path, options = {}) {
  const response = await fetch(api + path, {...options, headers: {
    apikey: key, ...(token ? {Authorization:'Bearer ' + token} : {}),
    'Content-Type':'application/json', ...options.headers
  }});
  if (!response.ok) throw Error('A művelet sikertelen (' + response.status + ').');
  return response.status === 204 ? null : response.text().then(t => t ? JSON.parse(t) : null);
}
function b64(data) {
  return btoa(String.fromCharCode(...data)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
async function signIn() {
  const verifier = b64(crypto.getRandomValues(new Uint8Array(40)));
  const challenge = b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  sessionStorage.setItem('dtm-verifier',verifier);
  const redirect = new URL(location.href);
  redirect.search = '';
  if (allowed) sessionStorage.setItem('dtm-return-material', material);
  else sessionStorage.removeItem('dtm-return-material');
  redirect.hash = '';
  location.assign(api + '/auth/v1/authorize?' + new URLSearchParams({provider:'google',redirect_to:redirect.href,code_challenge:challenge,code_challenge_method:'s256'}));
}
login.onclick = () => {
  if(teacher) { token=''; teacher=false; try{sessionStorage.removeItem('dtm-teacher-session-v1');}catch(e){} location.reload(); }
  else signIn().catch(e => status.textContent=e.message);
};
async function auth() {
  const code = params.get('code'), verifier=sessionStorage.getItem('dtm-verifier');
  if (!code || !verifier) {
    try{const saved=JSON.parse(sessionStorage.getItem('dtm-teacher-session-v1')||'null');if(saved&&typeof saved.token==='string'&&saved.expiry>Date.now()+30000){token=saved.token;teacher=await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'});if(teacher){login.textContent='Kilépés';status.textContent='Tanári szerkesztés engedélyezve.';return;}}}catch(e){}
    token='';teacher=false;try{sessionStorage.removeItem('dtm-teacher-session-v1');}catch(e){}return;
  }
  const clean=new URL(location.href); clean.searchParams.delete('code'); if (allowed) clean.searchParams.set('tananyag', material); sessionStorage.removeItem('dtm-return-material'); history.replaceState(null,'',clean);
  sessionStorage.removeItem('dtm-verifier');
  const result=await call('/auth/v1/token?grant_type=pkce',{method:'POST',body:JSON.stringify({auth_code:code,code_verifier:verifier})});
  token=result.access_token;
  teacher=await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'});
  if (!teacher) { token=''; throw Error('Ez a fiók csak tanulói nézetet használhat.'); }
  try{sessionStorage.setItem('dtm-teacher-session-v1',JSON.stringify({token,expiry:Date.now()+Math.min(Number(result.expires_in)||3600,3600)*1000}));}catch(e){}
  login.textContent='Kilépés'; status.textContent='Tanári szerkesztés engedélyezve.';
}
function itemFor(doc, node, source) {
  const url=new URL(doc.URL);
  return JSON.stringify([url.pathname,url.search,url.hash,node.tagName,source]);
}
function attach() {
  let doc;
  try { doc=frame.contentDocument; if (!doc?.body) return; } catch { return; }
  const selector='p,li,span,h1,h2,h3,h4,label,button,td,th,strong,em,option,summary,div';
  function apply(node) {
    if(!node || node.closest('[data-nk-native-editor]') || !node.matches(selector) || node.childNodes.length!==1 || node.firstChild.nodeType!==3) return;
    const current=node.textContent;
    if(!current.trim()) return;
    let record=original.get(node);
    if(!record || (current!==record.shown && current!==record.source)) record={source:current};
    const id=itemFor(doc,node,record.source);
    record.shown=edits.get(id) ?? record.source;
    original.set(node,record);
    if(current!==record.shown) node.firstChild.data=record.shown;
  }
  function scan(n) { if(n.nodeType!==1)return; apply(n); n.querySelectorAll(selector).forEach(apply); }
  scan(doc.body);
  const observer=new MutationObserver(records=>{
    for(const r of records) {
      if(r.type==='characterData') apply(r.target.parentElement);
      else { if(r.target.nodeType===1) apply(r.target); r.addedNodes.forEach(scan); }
    }
  });
  observer.observe(doc.body,{subtree:true,childList:true,characterData:true});
  doc.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
  doc.addEventListener('click', async e=>{
    if(!teacher || !editing || e.target.closest('[data-nk-native-editor]')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const node=e.target.closest(selector), record=node && original.get(node);
    if(!record) { status.textContent='Válassz egy önálló szövegrészt.'; return; }
    const value=prompt('Szöveg javítása. Ezen a leckeoldalon az azonos szövegű, azonos típusú elemek együtt változnak.',node.textContent);
    if(value===null || !value.trim() || value===node.textContent)return;
    const item=itemFor(doc,node,record.source);
    try {
      await call('/rest/v1/lesson_edits?on_conflict=app,item',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({app,item,content:{text:value}})});
      edits.set(item,value); scan(doc.body); status.textContent='A javítás közzétéve.';
    } catch(err){status.textContent=err.message+' A javítás nem került közzétételre.';}
  },true);
}


function nkKnowledgeMatrix(rows){
 const pupils=new Map(),lessons=new Set();
 for(const r of rows){const n=Number(r.lesson_no),score=Number(r.score),total=Number(r.total);if(!Number.isInteger(n)||n<1||n>50||!Number.isFinite(score)||!Number.isFinite(total)||total<=0||score<0||score>total)continue;
 const key=JSON.stringify([r.class_label,r.student_label]);if(!pupils.has(key))pupils.set(key,{cls:r.class_label,name:r.student_label,cells:new Map()});const cells=pupils.get(key).cells;lessons.add(n);
 const old=cells.get(n),pct=100*score/total,stamp=String(r.submitted_at||''),id=String(r.id||'');
 if(!old)cells.set(n,{pct,stamp,id,attempts:1});
 else{old.attempts++;if(stamp>old.stamp||(stamp===old.stamp&&id>old.id)){old.pct=pct;old.stamp=stamp;old.id=id;}}
 }
 return {lessons:[...lessons].sort((a,b)=>a-b),pupils:[...pupils.values()].sort((a,b)=>String(a.cls).localeCompare(String(b.cls),'hu')||String(a.name).localeCompare(String(b.name),'hu'))};
}

function addResultsDashboard(){
  const host=document.querySelector('.teacher');
  if(!teacher||!token||!host||document.querySelector('#nk5-dashboard'))return;
  const panel=el('details','');panel.id='nk5-dashboard';panel.style.cssText='margin:16px 0;padding:12px;border:1px solid #b9d2cf;border-radius:10px;background:white;color:#183e52';
  panel.append(el('summary','Központi tanári eredménytábla – NyelvtanKaland 5.'));
  panel.append(el('p','A tudáspróbák és játékok gyakorlási eredményei, nem hitelesített érdemjegyek. A tanulókat az osztály és a pontosan megadott név/azonosító párosa különíti el. A tudáspróba és a játék statisztikája külön készül. Az oldalelhagyás nem bizonyít szabálytalanságot; a nem mért érték nem nulla.'));
  const filters=el('div','');filters.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:end';
  function field(label,type){const wrap=el('label',label+' '),input=el('input','');input.type=type;input.style.cssText='display:block;max-width:180px;width:100%;padding:7px;border:1px solid #8da9a6;border-radius:6px;font:inherit';wrap.append(input);filters.append(wrap);return input;}
  const cls=field('Osztály (pontos)','text'),pupil=field('Név / azonosító (pontos)','text'),lesson=field('Lecke (1–50)','number');
  cls.maxLength=20;pupil.maxLength=80;lesson.min=1;lesson.max=50;
  const from=field('Kezdőnap','date'),to=field('Zárónap (beleértve)','date');
  const kind=el('select','');for(const [v,l] of [['','Minden tevékenység'],['tudasproba','Tudáspróba'],['jatek','Játék']]){const o=el('option',l);o.value=v;kind.append(o);}kind.setAttribute('aria-label','Tevékenység típusa');filters.append(kind);
  const refresh=el('button','Szűrés / frissítés'),prev=el('button','Előző oldal'),next=el('button','Következő oldal'),csv=el('button','CSV – látható oldal'),fullCsv=el('button','CSV – összes szűrt eredmény');
  [refresh,prev,next,csv,fullCsv].forEach(x=>{x.type='button';filters.append(x);});panel.append(filters);
  const message=el('p','Nyisd meg a táblát az adatok betöltéséhez.');message.setAttribute('role','status');message.setAttribute('aria-live','polite');panel.append(message);
  const stats=el('div',''),wrap=el('div','');wrap.style.overflowX='auto';
  const knowledge=el('details','');knowledge.append(el('summary','Leckénkénti tanári tudástérkép'),el('p','Válassz egy osztályt vagy egy tanulót a fenti szűrőben, és külön a játékot vagy a tudáspróbát. A térkép a szűrt időszak legutóbbi beküldését mutatja leckénként. A hiányzó adat nem nulla. A játékok eltérő nehézségűek lehetnek; a szabadulószoba a fejezet utolsó leckéjénél jelenik meg, összefoglaló játékadatként.'));
  const matrixKind=el('select','');for(const [v,l] of [['tudasproba','Tudáspróbák'],['jatek','Játékok']]){const o=el('option',l);o.value=v;matrixKind.append(o);}matrixKind.setAttribute('aria-label','Tudástérkép tevékenysége');
  const matrixButton=el('button','Tudástérkép betöltése'),matrixStatus=el('p',''),matrixBody=el('div','');matrixButton.type='button';matrixStatus.setAttribute('role','status');matrixBody.style.overflowX='auto';knowledge.append(matrixKind,matrixButton,matrixStatus,matrixBody);
  panel.append(stats,knowledge,el('h3','Beküldések'),wrap);host.append(panel);
  let offset=0,rows=[],busy=false,loaded=false,applied=null,asof=null,total=0;const size=100;
  const labels=['Dátum','Név / azonosító','Osztály','Lecke','Tevékenység','Pont','Maximum','Százalék','Oldalelhagyások'];
  const fmt=n=>n==null?'Nem mért':Number(n).toLocaleString('hu-HU',{maximumFractionDigits:2});
  const pct=n=>n==null?'–':fmt(n)+'%';
  const activity=a=>a==='jatek'?'Játék':'Tudáspróba';
  const display=r=>[new Date(r.submitted_at).toLocaleString('hu-HU',{timeZone:'Europe/Budapest'}),r.student_label,r.class_label,r.lesson_no,activity(r.activity),r.score,r.total,pct(100*r.score/r.total),r.page_leaves==null?'Nem mért':r.page_leaves];
  function controls(){matrixButton.disabled=busy||!loaded;matrixKind.disabled=busy;refresh.disabled=busy;prev.disabled=busy||offset===0||!loaded;next.disabled=busy||!loaded||offset+size>=total;csv.disabled=fullCsv.disabled=busy||!loaded||!rows.length;[cls,pupil,lesson,from,to,kind].forEach(x=>x.disabled=busy);}
  function table(parent,headers,data){
    const scroll=el('div','');scroll.style.overflowX='auto';const t=el('table','');t.style.cssText='width:100%;border-collapse:collapse;text-align:left;font-size:15px';const head=el('thead',''),tr=el('tr','');
    headers.forEach(v=>{const h=el('th',v);h.scope='col';h.style.cssText='padding:8px;border-bottom:2px solid #b9d2cf';tr.append(h);});head.append(tr);t.append(head);
    const body=el('tbody','');for(const row of data){const tr=el('tr','');row.forEach(v=>{const td=el('td',String(v));td.style.cssText='padding:8px;border-bottom:1px solid #dce7e5';tr.append(td);});body.append(tr);}t.append(body);scroll.append(t);parent.append(scroll);
  }
  function drawStats(d){
    stats.replaceChildren();
    stats.append(el('h3','Összesített eredmények – teljes szűrt adathalmaz'),el('p',fmt(d.total)+' beküldés · '+fmt(d.measured)+' mért oldalelhagyás-adatú próba · összes oldalelhagyás: '+fmt(d.leaves)+' · mért próbánként: '+fmt(d.measured?Number(d.leaves)/Number(d.measured):null)));
    if(!d.total)return;
    stats.append(el('h3','Osztályonkénti statisztika'),el('p','Az osztályátlag a tanulók saját átlagainak átlaga, így a többször gyakorló tanuló nem kap nagyobb súlyt. Névsor nélkül a kitöltési arány nem számítható. Az eltérő nehézségű változatok a régi rekordokból nem különíthetők el.'));
    table(stats,['Osztály','Tevékenység','Egyedi név/azonosító','Beküldés','Átlag','Medián','Minimum','Maximum','Mért próba','Elhagyás összesen'],d.classes.map(c=>[c.class_label,activity(c.activity),fmt(c.pupils),fmt(c.attempts),pct(c.average),pct(c.median),pct(c.minimum),pct(c.maximum),fmt(c.measured),fmt(c.leaves)]));
    stats.append(el('h3','Tanulónkénti statisztika'),el('p','Az első és utolsó százalék a szűrt időszakban; különböző leckék esetén ez nem közvetlen fejlődési bizonyíték. Válassz egyetlen leckét az összehasonlításhoz.'));
    table(stats,['Osztály','Név / azonosító','Tevékenység','Próbák','Átlag','Legjobb','Első','Utolsó','Mért próba','Elhagyás összesen','Elhagyás / mért próba'],d.students.map(s=>[s.class_label,s.student_label,activity(s.activity),fmt(s.attempts),pct(s.average),pct(s.maximum),pct(s.first),pct(s.latest),fmt(s.measured),fmt(s.leaves),fmt(s.leave_average)]));
    if(d.student_count>d.students.length||d.class_count>d.classes.length)stats.append(el('p','A csoportlista legfeljebb 500 sort mutat típusonként. Szűkítsd a szűrést; az összesített beküldésszám ettől még teljes.'));
  }
  function readFilters(){
    if(lesson.value&&(!Number.isInteger(Number(lesson.value))||Number(lesson.value)<1||Number(lesson.value)>50))throw Error('1 és 50 közötti egész leckeszámot adj meg.');
    if(from.value&&to.value&&from.value>to.value)throw Error('A kezdőnap nem lehet későbbi a zárónapnál.');
    return {p_class:cls.value.trim()||null,p_student:pupil.value.trim()||null,p_lesson:lesson.value?Number(lesson.value):null,p_activity:kind.value||null,p_from:from.value||null,p_to:to.value||null};
  }
  async function query(filters,off,limit,snapshot,includeStats){
    if(!teacher||!token)throw Error('Tanári bejelentkezés szükséges.');
    return call('/rest/v1/rpc/nk5_teacher_dashboard',{method:'POST',body:JSON.stringify({...filters,p_offset:off,p_limit:limit,p_asof:snapshot,p_stats:includeStats})});
  }
  async function load(reset=false,target=0){
    if(!teacher||!token||busy)return;
    let f=applied;
    if(reset){try{f=readFilters();}catch(e){message.textContent=e.message;return;}}
    if(!f)return;
    busy=true;controls();message.textContent='Betöltés…';
    try{
      const d=await query(f,reset?0:target,size,reset?null:asof,true);
      if(!teacher||!token)return;
      if(!reset&&Number(d.total)!==total){message.textContent='Az adatok megváltoztak. Frissítsd a szűrést a következő lap előtt.';return;}
      if(reset){matrixBody.replaceChildren();matrixStatus.textContent='A szűrés frissült; töltsd be újra a tudástérképet.';}applied=f;asof=d.asof;total=Number(d.total);offset=reset?0:target;rows=d.rows;loaded=true;
      drawStats(d);wrap.replaceChildren();table(wrap,labels,rows.map(display));
      message.textContent=rows.length?fmt(offset+1)+'–'+fmt(offset+rows.length)+' / '+fmt(total)+' beküldés. Szűrés időpontja: '+new Date(asof).toLocaleString('hu-HU',{timeZone:'Europe/Budapest'}):'Nincs találat.';
    }catch(err){rows=[];loaded=false;applied=null;asof=null;stats.replaceChildren();wrap.replaceChildren();message.textContent='Nem sikerült betölteni: '+err.message+' Jelentkezz be újra, ha a munkamenet lejárt.';}
    finally{busy=false;controls();}
  }
  function safeCsv(v){let s=String(v);if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function exportRows(data,name){
    if(!teacher||!token)return;
    const blob=new Blob(['\uFEFF'+[labels,...data.map(display)].map(r=>r.map(safeCsv).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=el('a','');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  
  matrixKind.onchange=()=>{matrixBody.replaceChildren();matrixStatus.textContent='Töltsd be a kiválasztott tevékenységet.';};
  matrixButton.onclick=async()=>{
   if(busy||!teacher||!token||!applied)return;
   if(!applied.p_class&&!applied.p_student){matrixStatus.textContent='Először szűrj egy osztályra vagy tanulóra, majd frissítsd a táblát.';return;}
   const f={...applied,p_activity:matrixKind.value};busy=true;controls();matrixBody.replaceChildren();matrixStatus.textContent='Tudástérkép betöltése…';const all=[];
   try{
    const first=await query(f,0,500,asof,false),count=Number(first.total);
    if(!Number.isInteger(count)||count<0||count>10000)throw Error('Szűkítsd az időszakot: a tudástérkép legfeljebb 10 000 beküldést dolgoz fel.');
    all.push(...first.rows);for(let off=500;off<count;off+=500){const d=await query(f,off,500,asof,false);if(Number(d.total)!==count)throw Error('A találatok megváltoztak. Frissítsd a szűrést.');all.push(...d.rows);}
    if(all.length!==count||new Set(all.map(r=>r.id)).size!==count)throw Error('Hiányos vagy ismétlődő eredménylista.');
    if(!teacher||!token)return;const result=nkKnowledgeMatrix(all);const columns=result.lessons;
    const t=el('table','');t.style.cssText='border-collapse:collapse;white-space:nowrap;text-align:center';const head=el('thead',''),hr=el('tr','');for(const name of ['Osztály','Tanuló',...columns.map(n=>n+'. lecke')]){const th=el('th',name);th.scope='col';th.style.cssText='padding:8px;border-bottom:2px solid #b9d2cf';hr.append(th);}head.append(hr);t.append(head);const body=el('tbody','');
    for(const pupil of result.pupils){const tr=el('tr','');for(const name of [pupil.cls,pupil.name]){const td=el('td',name);td.style.cssText='text-align:left;padding:8px;border-bottom:1px solid #dce7e5';tr.append(td);}for(const n of columns){const c=pupil.cells.get(n),td=el('td',c?Math.round(c.pct)+'%':'–');td.style.cssText='padding:8px;border:1px solid #dce7e5;'+(!c?'background:#f3f5f6;color:#52606b':c.pct>=80?'background:#d9efdf;color:#245537':c.pct>=60?'background:#fff1cb;color:#694d16':'background:#f8dddd;color:#852f2f');if(c)td.title=c.attempts+' beküldés; legutóbbi eredmény: '+new Date(c.stamp).toLocaleString('hu-HU',{timeZone:'Europe/Budapest'});tr.append(td);}body.append(tr);}t.append(body);matrixBody.append(t);matrixStatus.textContent=result.pupils.length+' tanulói név/azonosító · '+columns.length+' lecke · '+count+' beküldés. Zöld: legalább 80%; sárga: 60–79%; piros: 60% alatt; –: nincs adat.';
   }catch(err){matrixStatus.textContent='Nem sikerült: '+err.message;}finally{all.length=0;busy=false;controls();}
  };
  refresh.onclick=()=>load(true);prev.onclick=()=>load(false,Math.max(0,offset-size));next.onclick=()=>load(false,offset+size);
  csv.onclick=()=>{if(!busy&&loaded)exportRows(rows,'nyelvtankaland-5-eredmenyek-oldal.csv');};
  fullCsv.onclick=async()=>{
    if(!teacher||!token||busy||!loaded||!applied)return;
    if(!confirm('A teljes szűrt eredménylista tanulói adatokat tartalmazhat. Csak zárt intézményi tárolóba mentsd. Folytatod?'))return;
    if(total>20000){message.textContent='A biztonságos export felső határa 20 000 sor. Szűkítsd az időszakot.';return;}
    busy=true;controls();const all=[],ids=new Set();
    try{
      for(let off=0;off<total;off+=500){
        message.textContent='Export előkészítése: '+fmt(off)+' / '+fmt(total);
        const d=await query(applied,off,500,asof,false);
        if(Number(d.total)!==total||d.rows.length!==Math.min(500,total-off))throw Error('A találati halmaz megváltozott. Frissítsd a szűrést.');
        for(const row of d.rows){if(ids.has(row.id))throw Error('Ismétlődő rekord – frissítsd a szűrést.');ids.add(row.id);all.push(row);}
      }
      if(all.length!==total)throw Error('Hiányos export.');
      exportRows(all,'nyelvtankaland-5-eredmenyek-teljes.csv');message.textContent='Export előkészítve: '+fmt(all.length)+' sor.';
    }catch(err){message.textContent='Export nem készült: '+err.message;}finally{all.length=0;ids.clear();busy=false;controls();}
  };
  controls();
  panel.ontoggle=()=>{if(panel.open&&!loaded)load(true);};
  window.addEventListener('pagehide',e=>{if(e.persisted){rows=[];loaded=false;stats.replaceChildren();wrap.replaceChildren();matrixBody.replaceChildren();}});
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  if(sessionStorage.getItem('nk5-open-results')==='1'){sessionStorage.removeItem('nk5-open-results');panel.open=true;load(true);}
}


function addMissionBuilder(){
 const host=document.querySelector('.teacher');if(!teacher||!token||!host||document.querySelector('#nk5-missions'))return;
 const topics=["Tanulni tanulunk","A jelek világa","Az emberi kommunikáció fogalma, tényezői és célja","A kommunikáció nem nyelvi jelei","A kommunikációs kapcsolat","Beszélgetés, telefonálás, témaválasztás","Kommunikáció szóban és írásban","Ellenőrizd a tudásodat!","A magyar helyesírás jellemzői","Az írás kialakulása","A magyar ábécé és a betűrend","Szótagolás és elválasztás","A levél és a keltezés","A kiejtés szerinti írásmód","Szövegszerkesztés","Szóelemző írásmód","A hagyomány szerinti és az egyszerűsítő írásmód","Nyelvhelyesség, szövegalkotás/szövegértés","Összefoglalás","Szólások, közmondások, szállóigék","Könyvtárhasználat","Gyakoroljunk!","Az elbeszélés","A leírás","Összefoglalás","A nyelvi szintek","Hangképzés, fonéma","A magánhangzók","Magánhangzótörvények","Mássalhangzók","Szövegértés, szövegalkotás","Mássalhangzók hangkapcsolódási szabályszerűségei I.","Mássalhangzók hangkapcsolódási szabályszerűségei II.","Mássalhangzók hangkapcsolódási szabályszerűségei III.","Részösszefoglalás I.","Részösszefoglalás II.","A szavak szerkezete","A toldalékok: a képzők","A toldalékok: a jelek és a ragok","Összefoglalás","Hangalak és jelentés","Egyjelentésű és többjelentésű szavak","Az azonos alakú és hasonló alakú szavak","A rokon értelmű és ellentétes jelentésű szavak","Hangutánzó és hangulatfestő szavak","Jelentésmező","Szövegalkotás és összefoglalás","Ellenőrizd a tudásodat!","Összefoglalás – rendszerezés I.","Összefoglalás – rendszerezés II."],games={"1":"Szövegértő tanulásműhely","2":"Természetes és mesterséges jelvadász","3":"Kommunikációs üzenetküldő műhely","4":"Kommunikációs gesztusnyomozók","5":"Kommunikációs kapcsolatőr","6":"Telefonos párbeszédépítő","7":"Szóbeli és írásbeli üzenetposta","8":"Kommunikációs tudáskapu","9":"Helyesírási szabályőr","10":"Írástörténeti jelgyűjtő","11":"Betűrendvonat","12":"Szótaghíd","13":"Levélíró posta","14":"Kiejtés szerinti helyesírási nyomozók","15":"Szövegszerkesztő műhely","16":"Szóelemző helyesírási műhely","17":"J–LY helyesírási nyomozóiroda","18":"Nyelvhelyességi mondatmentők","19":"Helyesírási összefoglaló kincstár","20":"Közmondásépítő","21":"Könyvtári szövegnyomozók","22":"Szólás- és közmondásvadász","23":"Elbeszélés-idővonal","24":"Leírásfestő műhely","25":"Szövegalkotási összefoglaló állomás","26":"Nyelvi szintek építőtornya","27":"Beszédhanglabor","28":"Magánhangzó-válogató","29":"Hangrendi állatmentők","30":"Mássalhangzó-labor","31":"Szövegértési lényegvadász","32":"Zöngésségi mássalhangzó-labor","33":"Hasonulásnyomozók","34":"Mássalhangzó-hosszúság őrei","35":"Magánhangzó-tudáskapu","36":"Mássalhangzó-tudáskapu","37":"Szóelemgyár – összetett szavak","38":"Képzőműhely","39":"Toldalékvonat","40":"Szóelem-kincstár","41":"Hangalak és jelentés nyomozói","42":"Többjelentésű szavak kincstára","43":"Jelentésnyomozó","44":"Jelentéspárosító","45":"Hangutánzó és hangulatfestő szóvadász","46":"Jelentésmező-szigetek","47":"Szövegépítő küldetés","48":"Jelentéstani tudáskapu","49":"Év végi hangrendi kincsvadászat","50":"Év végi helyesírási kincsvadászat"};
 const panel=el('details','');panel.id='nk5-missions';panel.style.cssText='margin:16px 0;padding:14px;border:1px solid #b9d2cf;border-radius:12px;background:white;color:#183e52';
 panel.append(el('summary','Szócska – tanári küldetéskiosztás'),el('p','Válaszd ki a leckét, a tevékenységet és az ajánlott tanulási utat. Az elkészült linket oszd meg a gyerekekkel, például a KRÉTA-ban vagy az osztály csoportjában. Nem kér belépést vagy külön kódot.'));
 const form=el('div','');form.style.cssText='display:grid;gap:10px;max-width:650px';
 function select(label,opts){const wrap=el('label',label),x=el('select','');x.style.cssText='display:block;width:100%;padding:9px;font:inherit;border-radius:8px;border:1px solid #9cb6b4';for(const [value,name] of opts){const o=el('option',name);o.value=String(value);x.append(o);}wrap.append(x);form.append(wrap);return x;}
 const type=select('Küldetés típusa',[['jatek','Nyelvtani játék'],['tudasproba','Önálló tudáspróba'],['tanulas','Tanulás és gyakorlás']]);
 const lesson=select('Lecke / játék',[]);const mode=select('Ajánlott tanulási út',[['normal','Mester – önálló'],['btmn','Kalandor – támogatott'],['sni','Felfedező – segített']]);
 const out=el('input','');out.type='url';out.readOnly=true;out.setAttribute('aria-label','Megosztható küldetéslink');out.style.cssText='width:100%;padding:10px;border:1px solid #9cb6b4;border-radius:8px;font:inherit';form.append(out);
 const actions=el('div',''),copy=el('button','Link másolása'),preview=el('a','Küldetés előnézete');copy.type='button';preview.target='_blank';preview.rel='noopener noreferrer';preview.style.marginLeft='12px';actions.append(copy,preview);form.append(actions);
 const status=el('p','');status.setAttribute('role','status');form.append(status);panel.append(form,el('p','A link nem tartalmaz tanulói nevet vagy osztályt. A tanulási út ajánlás, a gyermek módosíthatja. A beküldött játék és tudáspróba a meglévő eredménytáblában jelenik meg a leckeszám és tevékenységtípus alapján. Ez még nem névsoros vagy egyedi feladata­zonosítós kiosztás; egy link önmagában nem igazolja, hogy minden tanuló teljesítette a küldetést.'));host.append(panel);
 function update(){const u=new URL('nyelvtankaland-5.html',location.href);u.searchParams.set('lecke',lesson.value);u.searchParams.set('kuldetes',type.value);u.searchParams.set('mode',mode.value);out.value=u.href;preview.href=u.href;status.textContent='';}
 function rebuild(){const last=lesson.value;lesson.replaceChildren();topics.forEach((t,i)=>{const n=i+1;if(type.value==='jatek'&&!games[n])return;const o=el('option',n+'. '+(type.value==='jatek'?games[n]:t));o.value=String(n);lesson.append(o);});if([...lesson.options].some(o=>o.value===last))lesson.value=last;update();}
 type.onchange=rebuild;lesson.onchange=mode.onchange=update;copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.value);status.textContent='A küldetéslink másolva.';}catch(e){out.focus();out.select();status.textContent='A link kijelölve; másold a vágólapra.';}};rebuild();
}


/* (B)irodalom – tanári, csak olvasási jogosultságú eredményelemzés. */
function iro5ActivityName(a,n){
 if(a==='year_test')return n===72?'Év végi tudáspróba':n+'. tanóra';
 if(a==='jv_chapter_test')return 'János vitéz – '+n+'. ének';
 if(a==='jv_final_test')return 'János vitéz – témazáró';
 return a+' · '+n;
}
function iro5Latest(rows){
 const latest=new Map();
 for(const r of rows){
  const k=JSON.stringify([r.class_label,r.student_code,r.activity,r.lesson_no]),prev=latest.get(k);
  if(!prev||r.submitted_at>prev.submitted_at||(r.submitted_at===prev.submitted_at&&r.id>prev.id))latest.set(k,r);
 }
 return [...latest.values()];
}
function iro5Summary(rows){
 const latest=iro5Latest(rows),students=new Map(),questions=new Map(),topics=new Map();
 for(const r of latest){
  const k=JSON.stringify([r.class_label,r.student_code]),t=JSON.stringify([r.activity,r.lesson_no]);
  if(!students.has(k))students.set(k,{cls:r.class_label,code:r.student_code,score:0,total:0,tests:0,weak:[]});
  if(!topics.has(t))topics.set(t,{name:iro5ActivityName(r.activity,r.lesson_no),activity:r.activity,n:r.lesson_no,score:0,total:0,count:0});
  const pupil=students.get(k),topic=topics.get(t);
  pupil.score+=r.score;pupil.total+=r.total;pupil.tests++;topic.score+=r.score;topic.total+=r.total;topic.count++;
  if(r.score/r.total<.8)pupil.weak.push({name:iro5ActivityName(r.activity,r.lesson_no),activity:r.activity,n:r.lesson_no,pct:Math.round(100*r.score/r.total)});
  if(!Array.isArray(r.question_results))continue;
  const seen=new Set();
  for(const q of r.question_results){
   if(!Array.isArray(q)||q.length!==3||typeof q[0]!=='string'||typeof q[1]!=='string'||!['correct','wrong','unknown'].includes(q[2]))continue;
   const id=JSON.stringify([r.activity,r.lesson_no,q[0],q[1]]);if(seen.has(id))continue;seen.add(id);
   if(!questions.has(id))questions.set(id,{topic:iro5ActivityName(r.activity,r.lesson_no),q:q[0],right:q[1],correct:0,wrong:0,unknown:0});
   questions.get(id)[q[2]]++;
  }
 }
 return {latest,students:[...students.values()],topics:[...topics.values()],questions:[...questions.values()]};
}
function addIro5Dashboard(){
 const host=document.querySelector('.teacher');if(!teacher||!token||!host||document.querySelector('#iro5-dashboard'))return;
 const panel=el('details','');panel.id='iro5-dashboard';panel.append(el('summary','(B)irodalom – tanári eredmények és tudáshiányok'));
 panel.append(el('p','Kizárólag a központilag beküldött próbák adatai. A tanulói kód nem igazolt személyazonosság. A helyi játékok és ismétlések eredményei itt nem láthatók.'));
 const controls=el('div',''),cls=el('input',''),student=el('input',''),activity=el('select','');
 cls.placeholder='Osztály (pl. 5.a)';cls.setAttribute('aria-label','Osztály szűrése');student.placeholder='Tanulói azonosító';student.setAttribute('aria-label','Tanulói azonosító szűrése');
 for(const [v,t] of [['year_test','Tanórai tudáspróbák'],['jv_chapter_test','János vitéz – énekek'],['jv_final_test','János vitéz – témazáró'],['','Minden támogatott próba']]){
  const o=el('option',t);o.value=v;activity.append(o);
 }
 activity.setAttribute('aria-label','Próba típusa');
 const refresh=el('button','Eredmények betöltése');refresh.type='button';controls.append(cls,student,activity,refresh);panel.append(controls);
 const status=el('p','');status.setAttribute('role','status');const output=el('div','');panel.append(status,output);host.append(panel);
 let busy=false;
 const pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
 function missionCell(items){
  const box=el('div','');if(!items.length){box.textContent='–';return box;}
  for(const item of items){
   const row=el('div',''),b=el('button','Küldetéslink');b.type='button';b.style.cssText='margin:3px 0;min-height:36px';
   row.append(el('span',item.name+(Number.isFinite(item.pct)?' ('+item.pct+'%)':'' )+' '),b);box.append(row);
   b.onclick=()=>{if(!teacher||!token)return;missionPicker(item.activity,item.n,item.name);};
  }return box;
 }
 const missionBox=el('section','');missionBox.hidden=true;missionBox.style.cssText='padding:12px;border:1px solid #b6c7bd;border-radius:10px;margin:12px 0';panel.insertBefore(missionBox,output);
 function missionPicker(type,n,title){
  if(!teacher||!token)return;
  if(!['year_test','jv_chapter_test','jv_final_test'].includes(type)||!Number.isInteger(n)||(type==='year_test'&&(n<1||n>72))||(type==='jv_chapter_test'&&(n<1||n>27))||(type==='jv_final_test'&&n!==0))return;
  missionBox.replaceChildren();missionBox.hidden=false;missionBox.append(el('h3','Küldetés kijelölése – '+title),el('p','Másold ki a linket, és küldd el a kiválasztott tanulónak vagy az osztálynak. A link nem tartalmaz tanulói azonosítót vagy osztályt.'));
  const kind=el('select','');kind.setAttribute('aria-label','Küldetés típusa');
  for(const [v,t] of [['practice','Gyakorlás'],['study','Tananyag áttekintése'],['test','Tudáspróba']]){const o=el('option',t);o.value=v;kind.append(o);}
  const field=el('input','');field.readOnly=true;field.setAttribute('aria-label','Megosztható küldetéslink');field.style.cssText='width:100%;max-width:100%;box-sizing:border-box';
  const copy=el('button','Link másolása'),open=el('a','Tanulói nézet megnyitása'),close=el('button','Bezárás'),msg=el('p','');msg.setAttribute('role','status');copy.type=close.type='button';open.target='_blank';open.rel='noopener noreferrer';
  function update(){const u=new URL('irodalomkaland-5.html',location.href);u.searchParams.set('kuldetes',type);u.searchParams.set('ora',String(n));u.searchParams.set('feladat',kind.value);field.value=u.href;open.href=u.href;msg.textContent='';}
  kind.onchange=update;copy.onclick=async()=>{try{await navigator.clipboard.writeText(field.value);msg.textContent='A link másolva.';}catch(e){field.focus();field.select();msg.textContent='A link kijelölve; másold a vágólapra.';}};
  close.onclick=()=>{missionBox.hidden=true;missionBox.replaceChildren();};
  missionBox.append(kind,field,copy,open,close,msg,el('p','Próbaüzem: a link kód és adatmegadás nélkül nyílik meg, az eredményt a tanuló személyesen mutatja meg.'));
  update();missionBox.scrollIntoView({block:'nearest'});
 }
 const manual=el('button','Küldetés kijelölése eredmény nélkül');manual.type='button';controls.append(manual);
 manual.onclick=()=>{if(!teacher||!token)return;missionBox.replaceChildren();missionBox.hidden=false;missionBox.append(el('h3','Tanóra kiválasztása'));const type=el('select',''),n=el('input',''),go=el('button','Link készítése');n.type='number';n.min='1';n.max='72';n.value='1';n.setAttribute('aria-label','Tanóra vagy ének száma');type.setAttribute('aria-label','Tananyag típusa');go.type='button';
 for(const [v,t] of [['year_test','Tanóra'],['jv_chapter_test','János vitéz – ének'],['jv_final_test','János vitéz – összefoglalás']]){const o=el('option',t);o.value=v;type.append(o);}
 type.onchange=()=>{n.disabled=type.value==='jv_final_test';n.max=type.value==='jv_chapter_test'?'27':'72';if(Number(n.value)>Number(n.max))n.value=n.max;};
 go.onclick=()=>{const num=type.value==='jv_final_test'?0:Number(n.value);if(!Number.isInteger(num)||num<(type.value==='jv_final_test'?0:1)||num>Number(n.max))return;missionPicker(type.value,num,iro5ActivityName(type.value,num));};missionBox.append(type,n,go);missionBox.scrollIntoView({block:'nearest'});};
 function table(title,headers,rows){
  output.append(el('h3',title));
  if(!rows.length){output.append(el('p','Nincs megjeleníthető adat.'));return;}
  const wrap=el('div','');wrap.style.cssText='overflow-x:auto;max-width:100%';const t=el('table','');t.style.cssText='border-collapse:collapse;width:100%;font-size:.88rem';
  const head=el('thead',''),hr=el('tr','');headers.forEach(x=>{const th=el('th',x);th.scope='col';th.style.cssText='text-align:left;padding:7px;border-bottom:2px solid #9eaaa5';hr.append(th);});head.append(hr);t.append(head);
  const body=el('tbody','');for(const row of rows){const tr=el('tr','');row.forEach(v=>{const td=el('td','');if(v instanceof Node)td.append(v);else td.textContent=String(v);td.style.cssText='padding:7px;border-bottom:1px solid #d5ded8;vertical-align:top';tr.append(td);});body.append(tr);}t.append(body);wrap.append(t);output.append(wrap);
 }
 refresh.onclick=async()=>{
  if(busy||!teacher||!token)return;busy=true;refresh.disabled=true;output.replaceChildren();status.textContent='Betöltés…';
  try{
   if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Tanári jogosultság szükséges.');
   const params=new URLSearchParams({select:'id,student_code,class_label,activity,lesson_no,score,total,page_leaves,submitted_at,question_results',order:'submitted_at.desc,id.desc',submitted_at:'lte.'+new Date().toISOString(),limit:'200'});
   if(cls.value.trim())params.set('class_label','eq.'+cls.value.trim());
   if(student.value.trim())params.set('student_code','eq.'+student.value.trim().toUpperCase());
   if(activity.value)params.set('activity','eq.'+activity.value);else params.set('activity','in.(year_test,jv_chapter_test,jv_final_test)');
   const all=[],ids=new Set();
   for(let offset=0;;offset+=200){
    params.set('offset',String(offset));const page=await call('/rest/v1/irodalom5_results?'+params.toString());
    if(!Array.isArray(page)||page.some(r=>ids.has(r.id)))throw Error('Hiányos vagy ismétlődő eredménylista.');
    for(const r of page){ids.add(r.id);all.push(r);}
    if(page.length<200)break;if(all.length>=5000)throw Error('Túl sok eredmény. Szűkíts osztályra vagy tanulóra.');
   }
   if(!teacher||!token)throw Error('Jelentkezz be újra.');
   const valid=all.filter(r=>Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.score>=0&&r.score<=r.total&&typeof r.student_code==='string'&&typeof r.class_label==='string');
   const data=iro5Summary(valid),measured=valid.filter(r=>Number.isInteger(r.page_leaves)&&r.page_leaves>=0);
   const leaves=measured.reduce((n,r)=>n+r.page_leaves,0);
   status.textContent=valid.length+' értékelhető beküldés · '+data.students.length+' osztály/azonosító páros · '+data.latest.length+' legutóbbi próba'+(all.length!==valid.length?' · '+(all.length-valid.length)+' hibás rekord kihagyva':'');
   if(!valid.length)return;
   output.append(el('p','A statisztikák az adott tanuló, próbatípus és tanóra/ének legutóbbi eredményéből készülnek. Az átlag a helyes pontok és az elérhető pontok hányadosa, nem érdemjegy.'));
   output.append(el('p','Oldalelhagyás: '+leaves+' összesen, '+measured.length+' mért beküldésből. Nem bizonyít szabálytalanságot.'));
   table('Tanulónkénti eredmények',['Osztály','Azonosító','Legutóbbi próbák','Pontarány','Ismétlés ajánlott (80% alatt)'],data.students.sort((a,b)=>a.cls.localeCompare(b.cls,'hu')||a.code.localeCompare(b.code,'hu')).map(r=>[r.cls,r.code,r.tests,pct(r.score,r.total),missionCell(r.weak)]));
   table('Tanórák és énekek – a szűrt tanulók eredménye',['Téma','Tanulói eredmények','Pontarány','Küldetés'],data.topics.sort((a,b)=>a.score/a.total-b.score/b.total).map(r=>[r.name,r.count,pct(r.score,r.total),missionCell([{name:r.name,activity:r.activity,n:r.n}])]));
   const questions=data.questions.sort((a,b)=>a.correct/(a.correct+a.wrong+a.unknown)-b.correct/(b.correct+b.wrong+b.unknown));
   table('Legnehezebb kérdések (legfeljebb 30)',['Téma','Kérdés','Helyes válasz','Helyes','Hibás','Nem tudom','Helyes arány'],questions.slice(0,30).map(q=>[q.topic,q.q,q.right,q.correct,q.wrong,q.unknown,pct(q.correct,q.correct+q.wrong+q.unknown)]));
   output.append(el('p','A kevés válasz alapján számolt arány bizonytalan; a kérdésenkénti adatok hiánya nem számít hibának.'));
  }catch(e){output.replaceChildren();status.textContent='Nem sikerült betölteni: '+e.message;}finally{busy=false;refresh.disabled=false;}
 };
}


/* Központi, tanári jogosultsággal elérhető küldetésnapló. */
function iro5LoggedUrl(m){const u=new URL('irodalomkaland-5.html',location.href);u.searchParams.set('kuldetes',m.activity);u.searchParams.set('ora',String(m.lesson_no));u.searchParams.set('feladat','test');u.searchParams.set('kuldetesid',m.id);return u.href;}
function iro5MissionCreate(host,activity,n,title,defaultClass='',defaultCode=''){
 const box=el('details','');box.append(el('summary','Nyilvántartott küldetés létrehozása'));
 box.append(el('p','A napló a kijelölt tanulói kódokhoz rendeli a tudáspróbát. Osztályküldetéshez add meg az összes érintett kódot. Ne írj be nevet.'));
 const cls=el('input',''),codes=el('textarea',''),date=el('input',''),save=el('button','Küldetés mentése és link készítése'),msg=el('p','');
 cls.placeholder='Osztály (pl. 5.a)';cls.value=defaultClass;cls.maxLength=20;cls.setAttribute('aria-label','Osztály');
 codes.placeholder='Tanulói kódok szóközzel, vesszővel vagy soronként';codes.value=defaultCode;codes.rows=3;codes.setAttribute('aria-label','Kijelölt tanulói azonosítók');date.type='datetime-local';date.setAttribute('aria-label','Határidő (nem kötelező)');save.type='button';msg.setAttribute('role','status');
 box.append(el('p','Osztály'),cls,el('p','Tanulói azonosítók'),codes,el('p','Határidő (választható)'),date);
 const codeToggle=el('input',''),pin=el('input',''),minutes=el('select',''),codePanel=el('div',''),codeLabel=el('label',''),canCode=activity==='jv_chapter_test'||activity==='jv_final_test';codeToggle.type='checkbox';codeToggle.checked=false;codeLabel.append(codeToggle,document.createTextNode(' Dolgozat csak kóddal indítható'));pin.type='text';pin.inputMode='numeric';pin.maxLength=4;pin.setAttribute('aria-label','Négyjegyű dolgozatkód');pin.autocomplete='off';const newCode=el('button','Új kód');newCode.type='button';function randomPin(){const x=new Uint32Array(1);crypto.getRandomValues(x);return String(1000+x[0]%9000);}pin.value=randomPin();newCode.onclick=()=>{pin.value=randomPin();};for(const n of [15,30,45,60,90,120]){const o=el('option',n+' perc');o.value=String(n);minutes.append(o);}minutes.value='60';minutes.setAttribute('aria-label','Dolgozat indítási időablaka');codePanel.append(el('p','Dolgozatkód'),pin,newCode,el('p','Ennyi ideig indítható'),minutes,el('p','A link nem tartalmazza a kódot. A kódot külön mondd meg a gyerekeknek.'));codePanel.hidden=true;codeToggle.onchange=()=>{codePanel.hidden=!codeToggle.checked;};if(canCode)box.append(codeLabel,codePanel);
 box.append(save,msg);host.append(box);iro5RosterPicker(box,cls,codes,save);
 save.onclick=async()=>{
  if(!teacher||!token||save.disabled)return;
  const c=cls.value.trim(),roster=[...new Set(codes.value.toUpperCase().split(/[\s,;]+/).filter(Boolean))];
  if(!c||c.length>20||!roster.length||roster.length>100||roster.some(v=>!/^[A-Z0-9-]{6,24}$/.test(v)||!/[A-Z0-9]/.test(v))){msg.textContent='Adj meg egy osztályt és 1–100 érvényes tanulói kódot.';return;}
  const due=date.value?new Date(date.value):null;if(due&&(!Number.isFinite(+due)||+due<=Date.now())){msg.textContent='A határidő jövőbeli legyen.';return;}
  save.disabled=true;msg.textContent='Mentés…';
  try{
   if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Tanári belépés szükséges.');
   const m={id:crypto.randomUUID(),activity,lesson_no:n,class_label:c,student_codes:roster,due_at:due?due.toISOString():null};if(canCode&&codeToggle.checked){if(!/^\d{4}$/.test(pin.value)||![15,30,45,60,90,120].includes(Number(minutes.value)))throw Error('Érvényes négyjegyű kódot és időtartamot adj meg.');m.access_code=pin.value;m.access_until=new Date(Date.now()+Number(minutes.value)*60000).toISOString();}
   const rows=await call('/rest/v1/irodalom5_missions',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(m)});
   if(!Array.isArray(rows)||rows.length!==1||rows[0].id!==m.id)throw Error('A mentés nem igazolható.');
   msg.textContent='Mentve: '+title+' · '+roster.length+' kijelölt tanuló.'+(m.access_code?' · Dolgozatkód: '+m.access_code+' · Indítható eddig: '+new Date(m.access_until).toLocaleString('hu-HU'):'');
   const url=iro5LoggedUrl(m),field=el('input',''),copy=el('button','Nyilvántartott link másolása'),a=el('a','Tanulói nézet');field.readOnly=true;field.value=url;field.style.width='100%';copy.type='button';a.href=url;a.target='_blank';a.rel='noopener noreferrer';
   copy.onclick=async()=>{try{await navigator.clipboard.writeText(url);msg.textContent='A nyilvántartott link másolva.';}catch(e){field.focus();field.select();msg.textContent='Másold a kijelölt linket.';}};
   box.append(field,copy,a);cls.disabled=codes.disabled=date.disabled=codeToggle.disabled=pin.disabled=minutes.disabled=newCode.disabled=true;
  }catch(e){msg.textContent='Nem igazolt mentés: '+e.message;save.disabled=false;}
 };
}
function addIro5MissionLog(){
 const host=document.querySelector('.teacher');if(!teacher||!token||!host||document.querySelector('#iro5-mission-log'))return;
 const panel=el('details','');panel.id='iro5-mission-log';panel.append(el('summary','(B)irodalom – küldetésnapló'),el('p','Csak az azonos küldetésazonosítóval, megfelelő osztállyal és tanulói kóddal beérkezett tudáspróba számít. A kód és a kliensoldali eredmény nem hiteles személyazonosítás. A napló nem hivatalos érdemjegy.'));
 const refresh=el('button','Küldetésnapló frissítése'),status=el('p',''),output=el('div','');refresh.type='button';status.setAttribute('role','status');panel.append(refresh,status,output);host.append(panel);
 let busy=false;
 async function load(){
  if(busy||!teacher||!token)return;busy=true;refresh.disabled=true;status.textContent='Betöltés…';output.replaceChildren();
  try{
   if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Tanári jogosultság szükséges.');
   const missions=await call('/rest/v1/irodalom5_missions?select=id,activity,lesson_no,class_label,student_codes,created_at,due_at,access_code,access_until&order=created_at.desc,id.desc&limit=100');
   if(!Array.isArray(missions))throw Error('Érvénytelen válasz.');
   status.textContent=missions.length+' küldetés'+(missions.length===100?' (a legutóbbi 100)':'');
   for(const m of missions){
    const d=el('details','');d.append(el('summary',m.class_label+' · '+iro5ActivityName(m.activity,m.lesson_no)+' · '+new Date(m.created_at).toLocaleDateString('hu-HU')));
    d.append(el('p','Határidő: '+(m.due_at?new Date(m.due_at).toLocaleString('hu-HU'):'nincs')+' · '+m.student_codes.length+' kijelölt tanuló'));
    if(m.access_code)d.append(el('p','Dolgozatkód: '+m.access_code+' · '+(Date.now()<Date.parse(m.access_until)?'Indítható eddig: '+new Date(m.access_until).toLocaleString('hu-HU'):'Az indítási idő lejárt')));const link=el('a','Küldetéslink megnyitása');link.href=iro5LoggedUrl(m);link.target='_blank';link.rel='noopener noreferrer';d.append(link);
    const copy=el('button','Link másolása');copy.type='button';d.append(copy);copy.onclick=async()=>{try{await navigator.clipboard.writeText(link.href);copy.textContent='Másolva';}catch(e){copy.textContent='A linket a hivatkozásból másold.';}};
    const b=el('button','Teljesítések lekérése'),area=el('div','');b.type='button';d.append(b,area);output.append(d);
    b.onclick=async()=>{
     if(!teacher||!token||b.disabled)return;b.disabled=true;area.replaceChildren(el('p','Betöltés…'));
     try{
      const q=new URLSearchParams({select:'id,student_code,class_label,activity,lesson_no,score,total,submitted_at',mission_id:'eq.'+m.id,order:'submitted_at.desc,id.desc',limit:'200',submitted_at:'lte.'+new Date().toISOString()});
      const rows=[],seen=new Set();for(let offset=0;;offset+=200){q.set('offset',String(offset));const page=await call('/rest/v1/irodalom5_results?'+q);if(!Array.isArray(page)||page.some(x=>seen.has(x.id)))throw Error('Hiányos eredmények.');page.forEach(x=>{seen.add(x.id);rows.push(x);});if(page.length<200)break;if(rows.length>=5000)throw Error('Túl sok beküldés.');}
      if(!teacher||!token)throw Error('Jelentkezz be újra.');
      const valid=rows.filter(r=>r.activity===m.activity&&r.lesson_no===m.lesson_no&&r.class_label===m.class_label&&m.student_codes.includes(r.student_code)&&r.submitted_at>=m.created_at&&Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.score>=0&&r.score<=r.total);
      const latest=new Map(),passed=new Set();for(const r of valid){if(!latest.has(r.student_code))latest.set(r.student_code,r);if(r.score/r.total>=.8)passed.add(r.student_code);}
      area.replaceChildren(el('p',latest.size+' / '+m.student_codes.length+' beküldte · '+passed.size+' elérte a 80%-ot · '+(m.student_codes.length-latest.size)+' még nincs beküldés'));
      const t=el('table','');t.style.cssText='width:100%;border-collapse:collapse';const head=el('tr','');for(const x of ['Azonosító','Legutóbbi eredmény','Állapot','Beküldés'])head.append(el('th',x));t.append(head);
      for(const code of m.student_codes){const r=latest.get(code),tr=el('tr','');let state=r?(passed.has(code)?'80% elérve':'Ismétlés ajánlott'):(m.due_at&&Date.now()>Date.parse(m.due_at)?'Pótlás szükséges':'Még nincs beküldés');if(r&&m.due_at&&r.submitted_at>m.due_at)state+=' · késve';for(const v of [code,r?Math.round(100*r.score/r.total)+'%':'–',state,r?new Date(r.submitted_at).toLocaleString('hu-HU'):'–']){const td=el('td',v);td.style.cssText='padding:6px;border-bottom:1px solid #d5ded8';tr.append(td);}t.append(tr);}
      area.append(t,el('p',(rows.length-valid.length)+' eltérő vagy hibás beküldés kihagyva. A 80%-os állapot bármely érvényes próbálkozás alapján értendő.'));
     }catch(e){area.replaceChildren(el('p','Nem sikerült: '+e.message));}finally{b.disabled=false;}
    };
   }
  }catch(e){output.replaceChildren();status.textContent='Nem sikerült betölteni: '+e.message;}finally{busy=false;refresh.disabled=false;}
 }
 refresh.onclick=load;
}


/* Állandó, kódalapú osztálynévsorok. A kiosztás pillanatfelvételt tárol. */
function iro5ParseRoster(raw){
 const list=[...new Set(raw.toUpperCase().split(/[\s,;]+/).filter(Boolean))];
 if(!list.length||list.length>100||list.some(v=>!/^[A-Z0-9-]{6,24}$/.test(v)||!/[A-Z0-9]/.test(v)))throw Error('1–100 érvényes, 6–24 karakteres tanulói kód szükséges.');
 return list;
}
async function iro5ReadRosters(){
 if(!teacher||!token||!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Tanári belépés szükséges.');
 const rows=await call('/rest/v1/irodalom5_rosters?select=class_label,student_codes,updated_at&order=class_label.asc&limit=500');
 if(!Array.isArray(rows)||rows.length===500)throw Error('A névsorlista nem tölthető be teljesen.');
 return rows.filter(r=>typeof r.class_label==='string'&&Array.isArray(r.student_codes));
}
function iro5RosterPicker(box,cls,codes,save){
 const row=el('div',''),select=el('select',''),load=el('button','Mentett osztályok betöltése'),apply=el('button','Teljes osztály kiválasztása'),msg=el('p','');let rows=[];
 select.setAttribute('aria-label','Mentett osztály');load.type=apply.type='button';apply.disabled=true;msg.setAttribute('role','status');row.append(load,select,apply,msg);box.insertBefore(row,box.children[2]);
 load.onclick=async()=>{
  load.disabled=true;apply.disabled=true;msg.textContent='Betöltés…';
  try{rows=await iro5ReadRosters();select.replaceChildren();const first=el('option','Válassz osztályt');first.value='';select.append(first);for(const r of rows){const o=el('option',r.class_label+' · '+r.student_codes.length+' tanuló');o.value=r.class_label;select.append(o);}
   if(rows.some(r=>r.class_label===cls.value.trim()))select.value=cls.value.trim();apply.disabled=!select.value;msg.textContent=rows.length?'Válassz osztályt, majd töltsd be a kódokat.':'Még nincs mentett osztálynévsor.';
  }catch(e){msg.textContent=e.message;}finally{load.disabled=false;}
 };
 select.onchange=()=>apply.disabled=!select.value;
 apply.onclick=()=>{
  if(!teacher||!token||save.disabled||cls.disabled||codes.disabled)return;
  const r=rows.find(x=>x.class_label===select.value);if(!r)return;
  cls.value=r.class_label;codes.value=r.student_codes.join('\n');msg.textContent=r.student_codes.length+' kód betöltve. Egyéni kiosztáshoz töröld a nem érintett kódokat. A mentett névsor ettől nem változik.';
 };
}
function addIro5RosterManager(){
 const host=document.querySelector('.teacher');if(!teacher||!token||!host||document.querySelector('#iro5-rosters'))return;
 const p=el('details','');p.id='iro5-rosters';p.append(el('summary','(B)irodalom – állandó osztálynévsorok'),el('p','Egyszer rögzítsd az osztály tanulói kódjait. Ne adj meg nevet vagy más személyes adatot. A névsor módosítása nem írja át a már kiosztott küldetések címzettjeit.'));
 const list=el('select',''),refresh=el('button','Osztálynévsorok betöltése'),cls=el('input',''),codes=el('textarea',''),save=el('button','Névsor mentése'),fresh=el('button','Új osztály'),msg=el('p','');let rows=[],loaded=false,editing=null,busy=false;
 list.setAttribute('aria-label','Mentett osztálynévsor');cls.placeholder='pl. 5.a';cls.maxLength=20;cls.setAttribute('aria-label','Osztály');codes.rows=6;codes.placeholder='Tanulói kódok, soronként vagy vesszővel elválasztva';codes.setAttribute('aria-label','Tanulói kódok');msg.setAttribute('role','status');refresh.type=save.type=fresh.type='button';save.disabled=true;fresh.disabled=true;
 p.append(refresh,list,fresh,el('p','Osztály'),cls,el('p','Tanulói kódok'),codes,save,msg);host.append(p);
 function showRows(){
  list.replaceChildren();const o=el('option','Válassz osztályt');o.value='';list.append(o);for(const r of rows){const x=el('option',r.class_label+' · '+r.student_codes.length+' tanuló');x.value=r.class_label;list.append(x);}
 }
 async function load(){
  if(busy)return;busy=true;refresh.disabled=save.disabled=fresh.disabled=true;msg.textContent='Betöltés…';
  try{rows=await iro5ReadRosters();loaded=true;showRows();editing=null;cls.value='';cls.disabled=false;codes.value='';msg.textContent=rows.length+' mentett osztály. Válassz egyet, vagy hozz létre újat.';}
  catch(e){loaded=false;msg.textContent=e.message;}finally{busy=false;refresh.disabled=false;save.disabled=fresh.disabled=!loaded;}
 }
 refresh.onclick=load;fresh.onclick=()=>{if(busy||!loaded)return;editing=null;list.value='';cls.value='';cls.disabled=false;codes.value='';msg.textContent='Új osztály rögzítése.';};
 list.onchange=()=>{if(busy||!loaded)return;const r=rows.find(x=>x.class_label===list.value);editing=r||null;cls.value=r?.class_label||'';cls.disabled=!!r;codes.value=r?r.student_codes.join('\n'):'';msg.textContent=r?r.student_codes.length+' tanulói kód. A lista szabadon javítható.':'';};
 save.onclick=async()=>{
  if(busy||!loaded||!teacher||!token)return;
  const label=cls.value.trim();let roster;try{if(!label||label.length>20)throw Error('Adj meg osztályt!');roster=iro5ParseRoster(codes.value);}catch(e){msg.textContent=e.message;return;}
  if(!editing&&rows.some(r=>r.class_label===label)){msg.textContent='Ez az osztály már létezik. Válaszd ki a listából a módosításhoz.';return;}
  busy=true;save.disabled=refresh.disabled=fresh.disabled=true;msg.textContent='Mentés…';
  try{
   if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Tanári jogosultság szükséges.');
   const payload={student_codes:roster,updated_at:new Date().toISOString()};
   const result=editing?await call('/rest/v1/irodalom5_rosters?'+new URLSearchParams({class_label:'eq.'+label,updated_at:'eq.'+editing.updated_at}),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(payload)}):await call('/rest/v1/irodalom5_rosters',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({class_label:label,...payload})});
   if(!Array.isArray(result)||result.length!==1||result[0].class_label!==label)throw Error('A mentés nem igazolt. Lehet, hogy közben módosult a névsor; töltsd be újra.');
   editing=result[0];rows=rows.filter(r=>r.class_label!==label).concat(editing).sort((a,b)=>a.class_label.localeCompare(b.class_label,'hu'));showRows();list.value=label;cls.disabled=true;codes.value=roster.join('\n');msg.textContent='Mentve: '+label+' – '+roster.length+' tanulói kód.';
  }catch(e){msg.textContent=e.message;}finally{busy=false;save.disabled=refresh.disabled=fresh.disabled=false;}
 };
}

async function start() {
  try {await auth();} catch(e){status.textContent=e.message;}
  const resultLink=el('button','Központi tanári eredménytábla');resultLink.type='button';document.querySelector('.teacher').append(resultLink);
  resultLink.onclick=()=>{if(teacher){const panel=document.querySelector('#nk5-dashboard');if(panel){panel.open=true;panel.scrollIntoView({block:'start'});}}else{sessionStorage.setItem('nk5-open-results','1');signIn().catch(e=>status.textContent=e.message);}};
  if(teacher){addResultsDashboard();addMissionBuilder();addIro5Dashboard();addIro5MissionLog();addIro5RosterManager();}
  if(!allowed){const results=document.querySelector('#teacher-results');const creation=document.querySelector('.teacher-group');if(results){results.append(resultLink);for(const id of ['nk5-dashboard','iro5-dashboard','iro5-mission-log']){const node=document.getElementById(id);if(node)results.append(node);}}if(creation)for(const id of ['nk5-missions','iro5-rosters']){const node=document.getElementById(id);if(node)creation.append(node);}return;}
  const panel=document.querySelector('.teacher');
  document.querySelector('main').prepend(panel);
  const back=el('a','Vissza a tananyagokhoz'); back.href=location.pathname; panel.prepend(back);
  if(teacher && material!==new URL('nyelvtankaland-5.html',location.href).href && material!==new URL('irodalomkaland-5.html',location.href).href) {
    editButton=el('button','Szöveg javítása'); panel.append(editButton);
    editButton.onclick=()=>{editing=!editing;editButton.textContent=editing?'Javítás befejezése':'Szöveg javítása';status.textContent=editing?'Kattints a javítandó szövegre.':'';};
  }
  const rows=await call('/rest/v1/lesson_edits?'+new URLSearchParams({app:'eq.'+app,select:'item,content'}));
  rows.forEach(r=>{if(typeof r.content?.text==='string') edits.set(r.item,r.content.text);});
  frame=el('iframe',''); frame.title='Megnyitott tananyag';frame.style.cssText='width:100%;height:80vh;border:0';
  const nk5Material=new URL('nyelvtankaland-5.html',location.href).href;
  const iro5Material=new URL('irodalomkaland-5.html',location.href).href;
  if(material===iro5Material&&teacher){
    window.iro5Teacher=Object.freeze({
      authorized:()=>teacher&&!!token,
      publish:async (id,content)=>{
        if(!teacher||!token||!/^test:[a-f0-9-]{36}$/.test(id))throw Error('Tanári belépés szükséges.');
        if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Nincs szerkesztési jogosultság.');
        await call('/rest/v1/lesson_edits?on_conflict=app,item',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({app:'iro5-test-v1',item:id,content})});
      }
    });
  }
  if(material===nk5Material&&teacher){
    window.nk5TeacherEditor=Object.freeze({
      authorized:()=>teacher&&!!token,
      save:async (lesson,content,kind='game')=>{
        if(!teacher||!token||!['game','lesson'].includes(kind)||!Number.isInteger(lesson)||lesson<1||lesson>50)throw Error('Tanári belépés szükséges.');
        if(!await call('/rest/v1/rpc/is_workshop_teacher',{method:'POST',body:'{}'}))throw Error('Nincs szerkesztési jogosultság.');
        await call('/rest/v1/lesson_edits?on_conflict=app,item',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({app:kind==='game'?'nk5-game-v1':'nk5-lesson-v1',item:kind+':'+lesson,content})});
      }
    });
  }
  if(material===nk5Material){
    document.body.classList.add('nk5-focus');
    const main=document.querySelector('main');for(const child of [...main.children])if(child!==panel)child.hidden=true;
    for(const child of [...panel.children])if(child!==login&&child!==status&&child!==back)child.hidden=true;
    back.textContent='← Tanulóműhely';status.textContent=teacher?'Tanári mód · közvetlenül írható feladatok':'Jelentkezz be a szerkesztéshez.';
    const extra=el('details','');extra.className='nk5-focus-more';extra.append(el('summary','Tanári eszközök'));
    for(const id of ['nk5-dashboard','nk5-missions']){const node=panel.querySelector('#'+id);if(node){node.hidden=false;extra.append(node);}}
    if(teacher&&extra.childElementCount>1)panel.append(extra);
    const css=el('style',`
      body.nk5-focus{height:100vh;height:100dvh;overflow:hidden;display:flex;flex-direction:column}
      body.nk5-focus>header,body.nk5-focus>footer{display:none}
      body.nk5-focus main{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;max-width:none;padding:0}
      body.nk5-focus .teacher{margin:0;padding:7px 12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-radius:0;border:0;border-bottom:1px solid #d9e3e5;font-size:.88rem}
      body.nk5-focus .teacher a{margin:0 auto 0 0;text-decoration:none}
      body.nk5-focus .teacher p{margin:0}
      body.nk5-focus .teacher button{min-height:40px;padding:6px 12px}
      body.nk5-focus iframe{flex:1;min-height:0;height:100%!important;display:block}
      body.nk5-focus .nk5-focus-more{position:relative;max-width:100%}
      body.nk5-focus .nk5-focus-more[open]{flex-basis:100%;max-height:35vh;overflow:auto}
      @media(max-width:650px){body.nk5-focus .teacher #teacher-status{flex-basis:100%;order:3;font-size:.78rem}}
    `);document.head.append(css);
  }
  frame.onload=attach;const startUrl=new URL(material);if(material===nk5Material)startUrl.searchParams.set('v','20261128-easy3');if(material===nk5Material){const game=sessionStorage.getItem('nk5-return-game');if(teacher&&/^(?:[1-9]|[1-4][0-9]|50)$/.test(game||'')){startUrl.searchParams.set('lecke',game);startUrl.searchParams.set('kuldetes','jatek');}if(teacher)sessionStorage.removeItem('nk5-return-game');}frame.src=startUrl.href;panel.after(frame);
}
start().catch(e=>status.textContent=e.message);
