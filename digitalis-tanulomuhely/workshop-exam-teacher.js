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
    byId('issue').disabled = codesBusy || !material || (!approval && byId('partition').value !== 'test');
    byId('project').disabled = codesBusy || !active;
    byId('revoke').disabled = codesBusy || !active;
    msg('room-code', active ? displayCode(room.code) : '');
    const timeLabel = active ? 'Érvényes eddig: ' + localDate(room.expiresAt) + (room.group ? ' · Csoport: '+room.group : '') : 'Nincs aktív kezdőkód.';
    msg('projected-code', active ? displayCode(room.code) : 'Lejárt');
    msg('projected-expiry', timeLabel);
    msg('code-status', status ?? timeLabel);
  }

  async function loadStatus() {
    const partition = byId('partition').value;
    try {
      const data = await rpc('status');
      if (!allowed || partition !== byId('partition').value) return;
      if (!preview || preview === material) preview = data.material;
      material = data.material;
      approval = data.approvedAt;
      room = data.room;
      msg('version', approval ? 'Jóváhagyott feladatsor · ' + localDate(approval) : 'A feladatsor jóváhagyásra vár. Próbadolgozat indítható.');
      showPaper();
      showRoom();
    } catch (error) { msg('approval-status', error.message); }
  }

  async function manageRoom(command) {
    if (codesBusy) return;
    const group = byId('group-code')?.value.trim() ?? '';
    if (command === 'issue' && byId('partition').value === 'real' && !group) {
      showRoom('Éles kezdőkódhoz add meg a csoport nevét (például 7.c).'); return;
    }
    codesBusy = true;
    const partition = byId('partition').value;
    showRoom('Kapcsolódás…');
    try {
      const data = await rpc(command, command === 'issue' ? { group } : {});
      if (allowed && partition === byId('partition').value) room = data.code ? data : null;
      if (command === 'issue') void loadGroups();
      showRoom();
    } catch (error) { showRoom(error.message); }
    finally { codesBusy = false; showRoomButtons(); }
  }
  function showRoomButtons() {
    const active = allowed && room && Date.parse(room.expiresAt) > Date.now();
    byId('issue').disabled = codesBusy || !material || (!approval && byId('partition').value !== 'test');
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
    return (q.exam ?? config.exam) === 'angol7-forditas-etp3' || q.id.startsWith('T') || /^Fordítás/i.test(q.section);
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
    if (byId('export-group')) byId('export-group').disabled = !allowed || groupBusy || dirty.size>0 || !window.XLSX || !byId('group-select').value;
  }
  function renderRecords() {
    const parent = byId('results');
    parent.replaceChildren();
    for (const record of records) markRecord(record, parent);
    updateExport();
  }

  function clearTeacher() {
    allowed = false;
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
    authStatus('Tanári hozzáférés ellenőrizve.');
    byId('login').hidden = true;
    byId('workspace').hidden = false;
    if (allowed) return;
    allowed = true;
    void loadStatus();
    void loadRecords();
    void loadGroups();
  }

  byId('teacher-doc').href = config.documentUrl;
  byId('preview-mode').onchange = showPaper;
  byId('preview-import').onclick = () => {
    try {
      preview = parseDocument(byId('source').value);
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
  byId('approve').onclick = async () => {
    if (!preview || !confirm('Ezt az előnézetet hagyod jóvá éles dolgozathoz?')) return;
    byId('approve').disabled = true;
    try {
      const candidate = preview;
      await rpc('approve', { material: candidate });
      if (!allowed) return;
      material = preview = candidate;
      msg('approval-status', 'A feladatsor jóváhagyva. Éles kezdőkód készíthető.');
      await loadStatus();
    } catch (error) { msg('approval-status', error.message); }
    finally { byId('approve').disabled = !preview; }
  };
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
  byId('export').onclick = () => {
    try { WorkshopExamXlsx.write(records, byId('partition').value === 'test'); }
    catch (error) { msg('results-status', 'Az export nem sikerült. ' + error.message); }
  };
  if (byId('export-detailed')) byId('export-detailed').onclick = () => {
    try { WorkshopExamXlsx.writeDetailed(records, byId('partition').value === 'test'); }
    catch (error) { msg('results-status', 'A részletes export nem sikerült. ' + error.message); }
  };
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
