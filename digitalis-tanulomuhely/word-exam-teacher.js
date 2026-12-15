'use strict';

(() => {
  const { config, modes, byId, el, displayCode, normalizedCode, localDate, grade, isAnswered } = WorkshopExam;
  const modeNames = Object.keys(modes);
  const authStatus = message => { byId('auth').textContent = message; };
  const msg = (id, value) => { byId(id).textContent = value; };
  let allowed = false, sessionRevision = 0, listRevision = 0, material, preview, approval, room;
  let records = [], codesBusy = false, dirty = new Set();

  const client = window.supabase?.createClient(config.api, config.publishableKey, {
    auth: { flowType: 'pkce', storage: sessionStorage, storageKey: 'workshop-written-exam-teacher', detectSessionInUrl: true }
  });

  let draftId='', picked=new Map(), readyMaterial=null, providerToken='', rooms=[], draftEpoch=0;
  const bank=window.WordExamBank;
  const rowKey=(g,l,i)=>g+'|'+l+'|'+i;
  const getGrade=()=>byId('word-grade').value;
  const getLessons=()=>bank[getGrade()]||[];
  const wordScope=()=>byId('word-scope').value;
  function rows(){const list=getLessons(), scope=wordScope(), cutoff=list.findIndex(l=>l.id===byId('through').value), chosen=new Set([...byId('lesson-picker').querySelectorAll('input:checked')].map(e=>e.value)), q=byId('word-search').value.trim().toLocaleLowerCase('hu');return list.flatMap((l,i)=>((scope==='all'||scope==='through'&&i<=cutoff||scope==='selected'&&chosen.has(l.id))?l.words.map((r,j)=>({key:rowKey(getGrade(),l.id,j),en:r[0],hu:r[1],lesson:l.title,grade:getGrade(),easy:false})):[])).filter(r=>!q||(r.en+' '+r.hu).toLocaleLowerCase('hu').includes(q))}
  function invalidate(){preview=null;readyMaterial=null;showPaper();showRoomButtons();msg('import-status','Módosított feladatsor – új előnézet és jóváhagyás szükséges.')}
  function lessonPicker(){let list=getLessons(),through=byId('through'),p=byId('lesson-picker');through.replaceChildren();p.replaceChildren();for(const l of list){let o=el('option',l.title,through);o.value=l.id;let label=el('label',null,p),c=el('input',null,label);c.type='checkbox';c.value=l.id;c.onchange=renderBank;label.append(document.createTextNode(' '+l.title));label.style.cssText='display:flex;align-items:center;gap:8px'}if(list.length)through.value=list.at(-1).id;renderBank()}
  function renderBank(){byId('through-wrap').hidden=wordScope()!=='through';byId('lesson-picker').hidden=wordScope()!=='selected';let p=byId('bank-list');p.replaceChildren();let last='';for(const r of rows()){if(r.lesson!==last){el('h3',r.lesson,p);last=r.lesson}const label=el('label',null,p),c=el('input',null,label);c.type='checkbox';c.checked=picked.has(r.key);c.onchange=()=>{if(c.checked)picked.set(r.key,{...r});else picked.delete(r.key);invalidate();renderSelected()};label.append(document.createTextNode(' '+r.en+' — '+r.hu));label.style.cssText='display:flex;align-items:center;gap:8px;min-height:42px'}renderSelected()}
  function renderSelected(){let p=byId('selected-words');p.replaceChildren();msg('selection-status',picked.size+' kijelölt szó/kifejezés · '+rows().length+' látható a szóbankban');let n=0;for(const r of picked.values()){const line=el('div',null,p);line.className='lesson-answer';el('strong',(++n)+'. '+r.en+' — '+r.hu+' · '+r.grade+'. évf. · '+r.lesson,line);for(const [field,label] of [['enAlt','Elfogadott angol változatok (| jellel elválasztva)'],['huAlt','Elfogadott magyar változatok (| jellel elválasztva)']]){let l=el('label',label,line),x=el('input',null,l);x.value=r[field]||'';x.oninput=()=>{r[field]=x.value;invalidate()}}const easy=el('label',null,line),ec=el('input',null,easy);ec.type='checkbox';ec.checked=!!r.easy;ec.onchange=()=>{r.easy=ec.checked;invalidate()};easy.append(document.createTextNode(' Könnyített feladatnak jelölöm (BTMN/SNI)'));let b=el('button','Eltávolítás',line);b.onclick=()=>{picked.delete(r.key);invalidate();renderBank()}}}
  function snapshot(){return {approved:!!readyMaterial,title:byId('word-title').value.trim(),grade:getGrade(),scope:wordScope(),through:byId('through').value,lessons:[...byId('lesson-picker').querySelectorAll('input:checked')].map(x=>x.value),direction:byId('word-dir').value,minutes:Number(byId('word-minutes').value),words:[...picked.values()]}}
  function buildMaterial(d){if(!d.title)throw Error('Adj címet a dolgozatnak.');let n=d.words.length;if(n<5||n>60)throw Error('5–60 szót vagy kifejezést válassz.');if(!Number.isInteger(d.minutes)||d.minutes<5||d.minutes>45)throw Error('A munkaidő 5–45 perc lehet.');const seen=new Set();for(const w of d.words){let k=w.en.trim().toLocaleLowerCase()+'|'+w.hu.trim().toLocaleLowerCase();if(seen.has(k))throw Error('Ugyanaz a szópár többször szerepel: '+w.en);seen.add(k)}let easy=d.words.filter(w=>w.easy);if(!easy.length)easy=d.words.slice(0,Math.max(1,Math.round(n*.3)));if(easy.length>30||easy.length===n||n-easy.length>70)throw Error('A könnyített csoportba 1–30 szót jelölj, és maradjon más feladat is.');let easyKeys=new Set(easy.map(w=>w.key)), ei=0,ni=0;const points=(count,sum,index)=>Math.floor(sum/count)+(index<sum%count?1:0);let items=d.words.map((w,i)=>{let easy=easyKeys.has(w.key),max=easy?points(easyKeys.size,30,ei++):points(n-easyKeys.size,70,ni++),direction=d.direction==='mixed'?(i%2?'huen':'enhu'):d.direction,english=direction==='huen',prompt=(english?'Fordítsd angolra: ':'Fordítsd magyarra: ')+(english?w.hu:w.en),examples=[english?w.en:w.hu,...String(english?w.enAlt||'':w.huAlt||'').split('|').map(x=>x.trim()).filter(Boolean)];examples=[...new Set(examples)];if(examples.length>20)throw Error('Legfeljebb 20 elfogadott válasz adható meg.');let variants={};for(const m of modeNames){variants[m]={prompt,examples,rubric:'Jelentésazonos válasz teljes pont; nem egyértelmű egyezés tanári ellenőrzés; kisebb elírás a jelentést nem változtathatja meg. Részpont tanári döntés szerint.',easy:easy&&m!=='Normál'}}return {id:'T'+(i+1),section:'Fordítás · '+(english?'magyar → angol':'angol → magyar')+' · '+w.grade+'. '+w.lesson,max,reading:false,variants}});return {title:d.title,instructions:'Gépeld be a fordítást. Ha nem tudod, írd: Nem tudom. A válaszok a tanárhoz kerülnek; az oldalelhagyásokat naplózzuk.',passage:'Nincs külön olvasmány.',items}}
  async function wordRpc(command,payload={}){if(!allowed)throw Error('Tanári jogosultság szükséges.');let {data,error}=await client.rpc('word_exam_teacher',{command,payload:{test:byId('partition').value==='test',...payload}});if(error)throw Error(error.message);return data}
  let savedDrafts=[];
  async function loadDrafts(){let epoch=++draftEpoch;try{let data=await wordRpc('drafts');if(!allowed||epoch!==draftEpoch)return;savedDrafts=data;let sel=byId('drafts');sel.replaceChildren();let opt=el('option','Új feladatsor',sel);opt.value='';for(let d of data){let o=el('option',d.title+(d.draft?.approved?' · kiadásra kész':' · piszkozat')+' · '+localDate(d.updated),sel);o.value=d.id}sel.value=draftId}catch(e){msg('import-status',e.message)}}
  function loadDraft(d){draftId=d?.id||'';let v=d?.draft;byId('word-title').value=v?.title||'';byId('word-grade').value=v?.grade||'7';byId('word-scope').value=v?.scope||'all';byId('word-dir').value=v?.direction||'enhu';byId('word-minutes').value=v?.minutes||15;byId('word-search').value='';picked=new Map((v?.words||[]).map(r=>[r.key,r]));lessonPicker();if(v?.through)byId('through').value=v.through;for(const c of byId('lesson-picker').querySelectorAll('input'))c.checked=(v?.lessons||[]).includes(c.value);byId('drafts').value=draftId;invalidate();renderBank();if(v?.approved){try{preview=buildMaterial(v);readyMaterial=preview;showPaper();showRoomButtons();msg('import-status','Mentett, jóváhagyott feladatsor. A kezdőkód azonnal létrehozható.')}catch(e){msg('import-status','A mentett feladatsort ellenőrizd újra: '+e.message)}}}
  async function refreshRooms(){try{const data=await wordRpc('rooms');if(!allowed)return;rooms=data;const p=byId('active-rooms');p.replaceChildren();for(const r of rooms){const line=el('div',null,p);line.className='lesson-answer';el('strong',r.title+' · '+displayCode(r.code),line);el('p',(r.group||'próba')+' · '+(r.targets.length?r.targets.map(x=>x.name+' ('+x.class+')').join(', '):'Teljes csoport')+' · '+localDate(r.expiresAt),line);let b=el('button','Kód kiválasztása',line);b.onclick=()=>{room=r;showRoom()};let q=el('button','Kód visszavonása',line);q.onclick=async()=>{try{await wordRpc('revoke_word',{code:r.code});if(room?.code===r.code)room=null;showRoom();await refreshRooms()}catch(e){msg('code-status',e.message)}}}}catch(e){msg('code-status',e.message)}}
  function targets(){if(byId('audience').value==='class')return [];const lines=byId('targets').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length)throw Error('Adj meg legalább egy tanulót.');return lines.map(x=>{const parts=x.split('|').map(y=>y.trim());if(parts.length!==2||!parts[0]||!parts[1])throw Error('Név | Osztály formátum szükséges.');return {name:parts[0],class:parts[1]}})}
  byId('word-grade').onchange=lessonPicker;for(const id of ['word-scope','through','word-search'])byId(id).oninput=renderBank;for(const id of ['word-title','word-dir','word-minutes'])byId(id).oninput=invalidate;
  byId('select-visible').onclick=()=>{for(const r of rows())if(!picked.has(r.key))picked.set(r.key,r);invalidate();renderBank()};
  byId('select-random').onclick=()=>{const n=Number(byId('random-count').value);if(!Number.isInteger(n)||n<5||n>60){msg('import-status','5–60 elemet választhatsz.');return}const seen=new Set([...picked.values()].map(w=>w.en.trim().toLocaleLowerCase()+'|'+w.hu.trim().toLocaleLowerCase()));const pool=rows().filter(r=>!picked.has(r.key));for(let i=pool.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}let added=0;for(let r of pool){if(added>=n||picked.size>=60)break;const k=r.en.trim().toLocaleLowerCase()+'|'+r.hu.trim().toLocaleLowerCase();if(seen.has(k))continue;seen.add(k);picked.set(r.key,r);added++}invalidate();renderBank();msg('import-status',added+' szópár hozzáadva a szűrt szóanyagból. A listát szabadon módosíthatod.')};
  byId('clear-words').onclick=()=>{picked.clear();invalidate();renderBank()};
  byId('drafts').onchange=()=>loadDraft(savedDrafts.find(d=>d.id===byId('drafts').value));
  byId('new-draft').onclick=()=>loadDraft(null);
  byId('save-draft').onclick=async()=>{try{const d=snapshot();if(!d.title)throw Error('Adj címet a piszkozatnak.');const result=await wordRpc('save_draft',{id:draftId||null,draft:d});draftId=result.id;await loadDrafts();msg('import-status','Piszkozat mentve a tanári fiókba. Később bármikor elővehető.')}catch(e){msg('import-status',e.message)}};
  byId('audience').onchange=()=>{byId('target-wrap').hidden=byId('audience').value!=='named'};
  lessonPicker();

  function parseDocument(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const start = lines.indexOf('DOLGOZAT KEZDETE');
    const end = lines.indexOf('DOLGOZAT VÉGE', start + 1);
    if (start < 0 || end < 0) throw new Error('A két DOLGOZAT határoló sor is szükséges.');
    const output = { items: [] };
    const headers = { CÍM: 'title', UTASÍTÁS: 'instructions', OLVASMÁNY: 'passage' };
    let section, question, fields;
    const finish = () => {
      if (!question) return;
      const differentiated = fields.has('BTMN') || fields.has('SNI');
      const rubric = fields.get('RÉSZPONT');
      question.variants = {};
      for (const mode of modeNames) {
        const name = mode.toUpperCase();
        const prompt = fields.get(name) ?? (differentiated ? null : fields.get('NORMÁL'));
        const examples = (fields.get('KULCS ' + name) ?? fields.get('KULCS') ?? '').split('|').map(x => x.trim()).filter(Boolean);
        if (!prompt || !examples.length || !rubric) throw new Error(question.id + ' · Feladatszöveg, kulcs vagy részpontozás hiányzik.');
        question.variants[mode] = { prompt, examples, rubric, easy: differentiated && mode !== 'Normál' };
      }
      output.items.push(question);
    };
    for (const line of lines.slice(start + 1, end)) {
      const match = /^([^:]+):\s*(.+)$/.exec(line);
      if (!match) throw new Error('Ellenőrizd a sor eleji mezőnevet a szövegben.');
      const [, name, value] = match;
      if (Object.hasOwn(headers, name)) {
        if (section || output[headers[name]]) throw new Error('Ismételt vagy rossz helyen lévő mező: ' + name);
        output[headers[name]] = value;
      } else if (name === 'RÉSZ') {
        finish();
        question = null;
        section = value;
      } else if (name === 'FELADAT') {
        finish();
        const parts = /^([A-Z][A-Z0-9_-]{0,15})\s*\|\s*([1-9]\d?) pont$/.exec(value);
        if (!section || !parts) throw new Error('Ellenőrizd a feladat azonosítóját és pontszámát.');
        question = { id: parts[1], max: Number(parts[2]), section, reading: parts[1].startsWith('O') };
        fields = new Map();
      } else {
        const valid = ['NORMÁL', 'BTMN', 'SNI', 'KULCS', 'KULCS NORMÁL', 'KULCS BTMN', 'KULCS SNI', 'RÉSZPONT'];
        if (!question || !valid.includes(name) || fields.has(name)) throw new Error('Ismeretlen vagy ismételt mező: ' + name);
        fields.set(name, value);
      }
    }
    finish();
    if (!output.title || !output.instructions || !output.passage || new Set(output.items.map(item => item.id)).size !== output.items.length
      || output.items.reduce((sum, item) => sum + item.max, 0) !== 100) throw new Error('Ellenőrizd a címet, az utasítást, az olvasmányt, az azonosítókat és a 100 pontot.');
    for (const mode of ['BTMN', 'SNI']) {
      if (output.items.reduce((sum, item) => sum + (item.variants[mode].easy ? item.max : 0), 0) !== 30) {
        throw new Error('Mindkét differenciált változatban 30 pontnyi könnyített feladat szükséges.');
      }
    }
    return output;
  }

  async function rpc(command, payload = {}) {
    if (!allowed) throw new Error('Tanári jogosultság szükséges.');
    const { data, error } = await client.rpc('workshop_exam_teacher', {
      exam: config.exam, command, payload: { test: byId('partition').value === 'test', ...payload }
    });
    if (error) throw new Error(error.message);
    return data;
  }

  function showPaper() {
    const parent = byId('paper');
    parent.replaceChildren();
    byId('approve').disabled = !preview;
    if (!preview) return;
    const mode = byId('preview-mode').value;
    el('h3', preview.title, parent);
    el('p', preview.instructions, parent);
    const reading = el('p', preview.passage, parent);
    reading.className = 'reading';
    reading.lang = 'en';
    for (const item of preview.items) {
      const q = item.variants[mode];
      const entry = el('section', null, parent);
      entry.className = 'lesson-answer';
      el('strong', item.id + ' · ' + item.section + ' · ' + item.max + ' pont' + (q.easy ? ' · könnyített' : ''), entry);
      el('p', q.prompt, entry);
      el('p', 'Mintamegoldás · ' + q.examples.join(' / '), entry);
      el('p', 'Részpontozás · ' + q.rubric, entry);
    }
  }

  function showRoom(status) {
    const active = room && Date.parse(room.expiresAt) > Date.now();
    byId('issue').disabled = codesBusy || !readyMaterial;
    byId('project').disabled = codesBusy || !active;
    byId('revoke').disabled = codesBusy || !active;
    msg('room-code', active ? displayCode(room.code) : '');
    const timeLabel = active ? 'Érvényes eddig: ' + localDate(room.expiresAt) + (room.group ? ' · Csoport: '+room.group : '') : 'Nincs aktív kezdőkód.';
    msg('projected-code', active ? displayCode(room.code) : 'Lejárt');
    msg('projected-expiry', timeLabel);
    msg('code-status', status ?? timeLabel);
  }

  async function loadStatus(){await refreshRooms();showRoom()}
  async function manageRoom(command){
    if(codesBusy)return;codesBusy=true;showRoom('Kapcsolódás…');
    try{if(command==='issue'){if(!readyMaterial)throw Error('Előbb készíts és hagyj jóvá előnézetet.');let group=byId('group-code').value.trim();if(byId('partition').value==='real'&&!group)throw Error('Add meg a csoportot.');room=await wordRpc('issue_word',{material:readyMaterial,group,targets:targets(),minutes:Number(byId('word-minutes').value)});msg('code-status','Kód elkészült.');void loadGroups()}else if(room){await wordRpc('revoke_word',{code:room.code});room=null}await refreshRooms();showRoom()}catch(e){showRoom(e.message)}finally{codesBusy=false;showRoomButtons()}
  }
  function showRoomButtons() {
    const active = allowed && room && Date.parse(room.expiresAt) > Date.now();
    byId('issue').disabled = codesBusy || !readyMaterial;
    byId('project').disabled = codesBusy || !active;
    byId('revoke').disabled = codesBusy || !active;
  }

  function normalize(value) {
    return value.normalize('NFC').toLocaleLowerCase('hu').replace(/[’‘]/g, "'")
      .replace(/\b(does|do|did|could|is|are|was|were)n't\b/g, '$1 not')
      .replace(/\bcan't\b/g, 'can not')
      .replace(/\s*[,;]\s*/g, ',').replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  }
  // Hungarian translations measure meaning, not orthography. Do not apply this
  // normalization to English grammar or spelling tasks. Unknown paraphrases
  // and possible semantic errors are left for human grading, never assigned 0.
  function translationKey(value) {
    return value.normalize('NFKD').toLocaleLowerCase('hu').replace(/\p{M}/gu, '')
      .replace(/[^\p{L}\p{N}]/gu, '');
  }
  function isTranslation(q) {
    return (q.exam ?? config.exam) === 'angol7-forditas-etp3' || ((q.exam ?? config.exam)==='angol-szodolgozat'?q.section.includes('angol → magyar'):q.id.startsWith('T') || /^Fordítás/i.test(q.section));
  }
  function suggest(q, text) {
    const comparable = normalize(text.trim());
    if (!isAnswered(comparable) || translationKey(comparable) === 'nemtudom') return 0;
    if (q.examples.some(example => normalize(example.trim()) === comparable)) return q.max;
    if (isTranslation(q)) {
      const key = translationKey(text);
      if (key && q.examples.some(example => translationKey(example) === key)) return q.max;
    }
    return null;
  }

  function prepareRecord(record,version) {
    record.title = version.title;
    record.questions = version.items.map(item => {
            const q = { ...item.variants[record.mode], id: item.id, section: item.section, max: item.max, exam:record.exam ?? config.exam,
              passage: item.reading ? version.passage : '' };
            q.answer = record.answers[q.id] ?? '';
            const proposal = !record.revision && record.finished ? record.grading.proposal?.points?.[q.id] : null;
            const score = proposal?.score;
            const validProposal = typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= q.max && Number.isInteger(score * 2);
            q.suggested = validProposal ? score : suggest(q, q.answer);
            q.proposedNote = validProposal && typeof proposal.note === 'string' ? proposal.note : '';
            return q;
          });
    return record;
  }

  let groupBusy=false, groupRevision=0;
  async function loadGroups() {
    if (!byId('group-select') || !allowed) return;
    const revision=++groupRevision, partition=byId('partition').value;
    try {
      const result=await rpc('groups');
      if (!allowed || revision!==groupRevision || partition!==byId('partition').value) return;
      const select=byId('group-select'), old=select.value;
      select.replaceChildren();
      const empty=el('option','Válassz csoportot',select);empty.value='';
      const list=byId('group-names'); list.replaceChildren();
      for (const group of result.groups ?? []) {
        const option=el('option',group,select);option.value=group;
        const suggestion=el('option',null,list);suggestion.value=group;
      }
      if ((result.groups??[]).includes(old)) select.value=old;
      else if ((result.groups??[]).length===1) select.value=result.groups[0];
      if (partition==='real' && !byId('group-code').value && select.value) byId('group-code').value=select.value;
      updateExport();
    } catch(error) {msg('group-status',error.message);updateExport();}
  }
  async function exportGroup() {
    if(groupBusy||!allowed||dirty.size||!byId('group-select').value) return;
    const group=byId('group-select').value,partition=byId('partition').value,revision=sessionRevision;
    groupBusy=true;updateExport();msg('group-status','A csoport dolgozatainak betöltése…');
    try{
      const result=[];
      for(let offset=0;;offset+=50){
        const data=await rpc('group_list',{group,offset});
        if(!allowed||revision!==sessionRevision||partition!==byId('partition').value)return;
        for(const record of data.records) result.push(prepareRecord(record,data.versions[record.version]));
        if(data.records.length<50)break;
      }
      if(dirty.size){msg('group-status','Előbb mentsd a megkezdett javítást.');return;}
      if(!result.length){msg('group-status','Ehhez a csoporthoz még nincs beadott dolgozat.');return;}
      WorkshopExamXlsx.writeGroup(result,partition==='test',group);
      msg('group-status',result.length+' beadás · '+new Set(result.map(r=>r.title)).size+' különböző téma, egy munkalapon.');
    }catch(error){msg('group-status','A csoportexport nem sikerült. '+error.message);}
    finally{groupBusy=false;updateExport();}
  }

  async function loadRecords() {
    if (dirty.size && !confirm('A frissítés elveti a mentetlen pontozást. Folytatod?')) return;
    dirty.clear();
    const id = ++listRevision;
    const code = normalizedCode(byId('filter-code').value);
    msg('results-status', 'Az eredmények betöltése…');
    byId('export').disabled = true;
    if (byId('export-detailed')) byId('export-detailed').disabled = true;
    const next = [];
    try {
      for (let offset = 0; ; offset += 50) {
        const data = await rpc('list', { room: code, offset });
        if (!allowed || id !== listRevision) return;
        for (const record of data.records) {
          const version = data.versions[record.version];
          prepareRecord(record, version);
          next.push(record);
        }
        if (data.records.length < 50) break;
      }
      if (dirty.size) { msg('results-status', 'Mentetlen pontozás van. Mentés után frissítsd az eredménytáblát.'); return; }
      records = next;
      renderRecords();
      if (records.length && !window.XLSX) msg('results-status', 'Az Excel-könyvtár nem töltődött be. Frissítsd az oldalt az exporthoz.');
      else msg('results-status', records.length + ' dolgozat.');
    } catch (error) { msg('results-status', error.message); }
  }

  function markRecord(record, parent) {
    const article = el('article', null, parent);
    const card = el('details', null, article);
    const saved = record.grading.points ?? {};
    const hasProposal = !record.revision && record.finished && !!record.grading.proposal;
    const summary = el('summary', null, card);
    const proposalNotice = hasProposal ? el('p', 'Előzetes javítási javaslat. A pontokat és megjegyzéseket ellenőrizd, szükség esetén módosítsd, majd hagyd jóvá.', card) : null;
    const inputs = new Map();
    const leaves = record.events.filter(event => event.type === 'leave').length;
    el('p', 'Kód ' + displayCode(record.room) + ' · Kezdés ' + localDate(record.started) +
      ' · ' + (record.finished ? 'Lezárva ' + localDate(record.finished) : 'Határidő ' + localDate(record.deadline) + ' · központi beküldésre vár'), card);
    el('p', 'Oldalelhagyások száma: ' + leaves + (record.lateSync ? ' · Kapcsolat helyreállása utáni mentés' : ''), card);
    if (record.questions.some(q => q.passage)) {
      const details = el('details', null, card);
      el('summary', 'Olvasmány', details);
      el('p', record.questions.find(q => q.passage).passage, details);
    }
    function updateSummary() {
      const values = [...inputs.values()].map(({ score }) => score.value);
      const total = values.reduce((sum, value) => sum + Number(value), 0);
      const complete = values.length && values.every(value => value !== '');
      summary.textContent = record.name + ' · ' + record.class + ' · ' + record.mode + ' · ' +
        (complete ? total + ' / 100 · ' + total + '% · ' + grade(record.mode, total) + (hasProposal && !record.revision ? '. jegyjavaslat' : '. jegy') : total + ' / 100 · javításra vár') +
        (dirty.has(record.id) ? ' · mentetlen' : (!record.finished ? ' · szinkronizálásra vár' : (record.revision ? ' · mentve' : (hasProposal ? ' · jóváhagyásra váró javítás' : ' · előzetes'))));
    }
    const form = el('form', null, card);
    for (const q of record.questions) {
      const container = el('div', null, form);
      container.className = 'lesson-answer';
      el('strong', q.id + ' · ' + q.section + ' · ' + q.max + ' pont', container);
      el('p', q.prompt, container);
      el('p', q.answer || '—', container).className = 'answer-text';
      el('p', 'Mintamegoldás · ' + q.examples.join(' / '), container);
      el('p', 'Részpontozás · ' + q.rubric, container);
      if (isTranslation(q)) {
        el('p', 'Fordítás: jelentésazonos megfogalmazás teljes pont; helyesírásért nincs pontlevonás.'
          + (record.mode === 'BTMN' || record.mode === 'SNI'
            ? ' Kisebb, a mondat lényegét nem megváltoztató pontatlanság elfogadható; a lényeges jelentéshiba részpontozandó.'
            : ' A tényleges jelentéshiba méltányosan részpontozandó.'), container);
      }
      const score = el('input', null, el('label', 'Tanári pont · ' + q.id, container));
      Object.assign(score, { type: 'number', min: '0', max: String(q.max), step: '0.5', required: true,
        className: 'points', value: saved[q.id]?.score ?? q.suggested ?? '', disabled: !record.finished });
      const note = el('input', null, el('label', 'Megjegyzés · ' + q.id, container));
      Object.assign(note, { maxLength: 1500, value: saved[q.id]?.note ?? q.proposedNote ?? '', disabled: !record.finished });
      inputs.set(q.id, { score, note });
    }
    const note = el('textarea', null, el('label', 'Tanári megjegyzés a dolgozathoz', form));
    Object.assign(note, { maxLength: 2000, value: record.grading.note ?? (hasProposal ? record.grading.proposal.note ?? '' : ''), disabled: !record.finished });
    const button = el('button', hasProposal ? 'Javítás jóváhagyása és mentése' : 'Pontozás mentése', form);
    button.className = 'primary';
    button.disabled = !record.finished;
    const feedback = el('p', '', form);
    feedback.setAttribute('role', 'status');
    form.oninput = () => { dirty.add(record.id); updateSummary(); updateExport(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (button.disabled || !record.finished) return;
      button.disabled = true;
      const editable = [...form.querySelectorAll('input, textarea')];
      editable.forEach(field => { field.disabled = true; });
      const points = Object.fromEntries([...inputs].map(([id, fields]) => [id, {
        score: Number(fields.score.value), note: fields.note.value
      }]));
      try {
        const data = await rpc('grade', { id: record.id, revision: record.revision, points, note: note.value });
        record.revision = data.revision;
        record.grading = data.grading;
        proposalNotice?.remove();
        button.textContent = 'Pontozás mentése';
        dirty.delete(record.id);
        feedback.textContent = 'A pontozás és az érdemjegy mentve.';
        updateSummary();
        updateExport();
      } catch (error) { feedback.textContent = error.message; }
      finally { button.disabled = false; editable.forEach(field => { field.disabled = false; }); }
    };
    updateSummary();
  }

  function updateExport() {
    const disabled = !records.length || !window.XLSX || dirty.size > 0;
    byId('export').disabled = disabled;
    if (byId('export-detailed')) byId('export-detailed').disabled = disabled;
    if (byId('google-export')) byId('google-export').disabled=!allowed||groupBusy||dirty.size>0||!byId('group-select').value;
    if (byId('export-group')) byId('export-group').disabled = !allowed || groupBusy || dirty.size>0 || !window.XLSX || !byId('group-select').value;
  }
  function renderRecords() {
    const parent = byId('results');
    parent.replaceChildren();
    for (const record of records) markRecord(record, parent);
    updateExport();
  }

  function clearTeacher() {
    allowed = false;providerToken='';draftId='';picked.clear();savedDrafts=[];rooms=[];readyMaterial=null;draftEpoch++;byId('drafts').replaceChildren();byId('selected-words').replaceChildren();byId('active-rooms').replaceChildren();
    listRevision++;
    records = [];
    material = preview = approval = room = null;
    dirty.clear();
    byId('workspace').hidden = true;
    byId('paper').replaceChildren();
    byId('results').replaceChildren();
    byId('source').value = '';
    if (byId('projector').open) byId('projector').close();
  }

  async function authorize(session) {
    const revision = ++sessionRevision;
    if (!session) {
      clearTeacher();
      authStatus('Az eredményekhez és a dolgozat indításához jelentkezz be a tanári Google-fiókkal.');
      byId('login').hidden = false;
      return;
    }
    const { data, error } = await client.rpc('is_workshop_teacher');
    if (revision !== sessionRevision) return;
    if (error || data !== true) {
      clearTeacher();
      authStatus(error ? 'A tanári jogosultság most nem ellenőrizhető.' : 'Ez a Google-fiók nem jogosult a dolgozat kezelésére.');
      byId('login').hidden = false;
      return;
    }
    providerToken=session.provider_token||providerToken;authStatus('Tanári hozzáférés ellenőrizve.');
    byId('login').hidden = true;
    byId('workspace').hidden = false;
    if (allowed) return;
    allowed = true;
    void loadStatus();
    void loadRecords();
    void loadGroups();
    void loadDrafts();
  }

  
  byId('preview-mode').onchange = showPaper;
  byId('preview-import').onclick = () => {
    try {
      preview = buildMaterial(snapshot());readyMaterial=null;showRoomButtons();
      showPaper();
      msg('import-status', 'Az új előnézet elkészült. Ellenőrizd mindhárom kategóriát, majd hagyd jóvá.');
      byId('paper-preview').open = true;
    } catch (error) {
      preview = null;
      showPaper();
      msg('import-status', error.message);
    }
  };
  byId('source').oninput = () => {
    preview = null;
    showPaper();
    msg('import-status', 'A módosított szöveghez hozd létre újra az előnézetet.');
  };
  byId('approve').onclick=async()=>{if(!preview||!confirm('Ezt a feladatsort hagyod jóvá a kiadáshoz?'))return;const candidate=preview,originalId=draftId,d={...snapshot(),approved:true};byId('approve').disabled=true;try{const result=await wordRpc('save_draft',{id:originalId||null,draft:d});if(!allowed)return;if(preview===candidate&&draftId===originalId){draftId=result.id;readyMaterial=JSON.parse(JSON.stringify(candidate));msg('approval-status','Jóváhagyva és elmentve. Most vagy később egyetlen kódkiadással indítható.');showRoomButtons()}await loadDrafts()}catch(e){msg('approval-status','A jóváhagyás mentése nem sikerült: '+e.message)}finally{byId('approve').disabled=!preview}};
  byId('partition').onchange = () => {
    if (dirty.size && !confirm('A nézetváltás elveti a mentetlen pontozást. Folytatod?')) {
      byId('partition').value = byId('partition').value === 'test' ? 'real' : 'test';
      return;
    }
    dirty.clear();
    records = [];
    room = null;
    byId('filter-code').value = '';
    if (byId('group-select')) { byId('group-select').replaceChildren(); byId('group-code').value=''; msg('group-status',''); }
    showRoom();
    renderRecords();
    void loadStatus();
    void loadRecords();
    void loadGroups();
  };
  byId('issue').onclick = () => manageRoom('issue');
  byId('revoke').onclick = () => manageRoom('revoke');
  byId('project').onclick = () => { showRoom(); byId('projector').showModal(); };
  byId('load').onclick = loadRecords;
  if (byId('group-select')) byId('group-select').onchange=updateExport;
  if (byId('export-group')) byId('export-group').onclick=exportGroup;
  async function sheetsRequest(path,method='GET',body){if(!providerToken)throw Error('A Google Táblázatok közvetlen frissítéséhez használd a külön engedélyezőgombot, vagy töltsd le a csoport Excel-táblázatát és nyisd meg a Google Táblázatokban.');const res=await fetch('https://sheets.googleapis.com/v4/spreadsheets'+path,{method,headers:{Authorization:'Bearer '+providerToken,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const data=await res.json();if(!res.ok)throw Error((res.status===401||res.status===403)?'A Google nem adott táblázatkezelési engedélyt. A külön engedélyezőgombbal próbálkozhatsz; az Excel-export ettől függetlenül működik.':(data.error?.message||'A Google Táblázat nem érhető el.'));return data}
  function sheetRows(list){let count=Math.max(1,...list.map(r=>r.questions.length));let rows=[['Beadás azonosító','Dátum','Dolgozat','Beadás ideje','Név','Osztály','Kategória','Csoport','Összpont','Maximum','Százalék','Jegy','Értékelés állapota','Oldalelhagyások','Oldalelhagyási napló',...Array.from({length:count},(_,i)=>[i+1+'. feladat',i+1+'. válasz',i+1+'. megoldás',i+1+'. pont',i+1+'. maximum',i+1+'. állapot']).flat()]];for(let r of list){let marks=r.questions.map(q=>r.grading?.points?.[q.id]?.score??q.suggested),complete=!!r.finished&&marks.every(x=>typeof x==='number'),score=complete?marks.reduce((a,b)=>a+b,0):'',events=r.events.filter(e=>e.type==='leave'||e.type==='return');rows.push([r.id,localDate(r.started).split(' ')[0],r.title,localDate(r.finished),r.name,r.class,r.mode,r.group||'',score,100,complete?score:'',complete?grade(r.mode,score):'',complete?(r.revision?'Végleges':'Javasolt'):'Ellenőrizendő',events.filter(e=>e.type==='leave').length,JSON.stringify(events),...r.questions.flatMap((q,i)=>[q.prompt,q.answer,q.examples.join(' | '),marks[i]??'',q.max,marks[i]==null?'? Ellenőrizendő':marks[i]===q.max?'✓ Helyes':marks[i]===0?'✗ Hibás':'△ Részpont'])])}return rows}
  byId('google-export').onclick=async()=>{if(groupBusy||dirty.size)return;const group=byId('group-select').value,partition=byId('partition').value,rev=sessionRevision;if(!group)return;groupBusy=true;updateExport();msg('google-status','Eredmények lekérése…');try{let list=[];for(let offset=0;;offset+=50){let data=await rpc('group_list',{group,offset});if(!allowed||rev!==sessionRevision||partition!==byId('partition').value)return;for(let r of data.records)if(r.exam==='angol-szodolgozat')list.push(prepareRecord(r,data.versions[r.version]));if(data.records.length<50)break}if(!list.length)throw Error('Ehhez a csoporthoz még nincs szódolgozat.');let rows=sheetRows(list),key='word-exam-sheet:'+partition+':'+group,id=localStorage.getItem(key);if(!id){let created=await sheetsRequest('','POST',{properties:{title:'Szódolgozatok – '+group+(partition==='test'?' – PRÓBA':'')},sheets:[{properties:{title:'Eredmények',gridProperties:{rowCount:Math.max(1000,rows.length+50),columnCount:Math.max(100,rows[0].length),frozenRowCount:1,frozenColumnCount:5}}}]});id=created.spreadsheetId;localStorage.setItem(key,id)}let meta=await sheetsRequest('/'+encodeURIComponent(id)+'?fields=sheets(properties)');let sheet=meta.sheets.find(x=>x.properties.title==='Eredmények');if(!sheet)throw Error('Az Eredmények munkalap nem található.');let p=sheet.properties.gridProperties;let needRows=Math.max(p.rowCount,rows.length+10),needCols=Math.max(p.columnCount,rows[0].length);if(needRows!==p.rowCount||needCols!==p.columnCount)await sheetsRequest('/'+id+':batchUpdate','POST',{requests:[{updateSheetProperties:{properties:{sheetId:sheet.properties.sheetId,gridProperties:{rowCount:needRows,columnCount:needCols}},fields:'gridProperties.rowCount,gridProperties.columnCount'}}]});if(!allowed||rev!==sessionRevision)return;await sheetsRequest('/'+id+'/values/'+encodeURIComponent('Eredmények!A1')+'?valueInputOption=RAW','PUT',{range:'Eredmények!A1',majorDimension:'ROWS',values:rows});let status=byId('google-status');status.replaceChildren(document.createTextNode(list.length+' beadás frissítve. '));let a=el('a','Google Táblázat megnyitása',status);a.href='https://docs.google.com/spreadsheets/d/'+id+'/edit';a.target='_blank';a.rel='noopener noreferrer'}catch(e){msg('google-status','Google Táblázat: '+e.message)}finally{groupBusy=false;updateExport()}};

  byId('export').onclick = () => {
    try { WorkshopExamXlsx.write(records, byId('partition').value === 'test'); }
    catch (error) { msg('results-status', 'Az export nem sikerült. ' + error.message); }
  };
  if (byId('export-detailed')) byId('export-detailed').onclick = () => {
    try { WorkshopExamXlsx.writeDetailed(records, byId('partition').value === 'test'); }
    catch (error) { msg('results-status', 'A részletes export nem sikerült. ' + error.message); }
  };
  byId('google-authorize').onclick=async()=>{if(!allowed)return;if(dirty.size){msg('google-status','Előbb mentsd a megkezdett javítást.');return}if(!confirm('A Google Táblázatok közvetlen frissítéséhez külön Google Drive-engedély kell. Mentsd a feladatsort, mielőtt folytatod. Az engedélyezés nélkül a tanári felület és az Excel-export továbbra is használható.'))return;try{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{scopes:'https://www.googleapis.com/auth/drive.file',redirectTo:location.origin+location.pathname,queryParams:{prompt:'consent select_account'}}});if(error)throw error}catch(e){msg('google-status',e.message)}};
  byId('logout').onclick = async () => {
    if (dirty.size && !confirm('A kijelentkezés elveti a mentetlen pontozást. Folytatod?')) return;
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) authStatus(error.message);
  };
  byId('login').onclick = async () => {
    const button = byId('login');
    button.disabled = true;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } }
    });
    if (error) { authStatus(error.message); button.disabled = false; }
  };
  window.addEventListener('beforeunload', event => { if (dirty.size) { event.preventDefault(); event.returnValue = ''; } });
  setInterval(() => {
    if (allowed && room && Date.parse(room.expiresAt) <= Date.now()) { room = null; showRoom(); }
  }, 1000);

  if (client) client.auth.onAuthStateChange((_event, session) => setTimeout(() => authorize(session), 0));
  else authStatus('A tanári belépés nem töltődött be. Frissítsd az oldalt.');
})();
