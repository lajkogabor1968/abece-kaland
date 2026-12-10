'use strict';

(() => {
  const { config, byId, isAnswered, studentRpc, normalizedCode } = WorkshopExam;
  const key = 'workshop-exam:' + config.exam;
  const notice = message => { byId('notice').textContent = message; };
  const answer = byId('answer');
  let state, code, busy = false, inFlight = false, readOnly = false;
  let clockBase = 0, clockOrigin = 0, nextRetry = 0, retryCount = 0;
  // navigator.onLine describes a network interface, not reachability of our server.
  // A restored session stays read-only until the actual exam API responds.
  let networkConfirmed = false, lastContact = 0;
  const canEdit = () => navigator.onLine && networkConfirmed;

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      notice('A böngésző helyi tárhelye megtelt vagy le van tiltva. Maradj ezen a lapon, és szólj a tanárnak.');
      return false;
    }
  }

  function show(view) {
    for (const id of ['gate', 'identity', 'exam', 'done']) byId(id).hidden = id !== view;
  }

  function token() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  }

  function setClock(serverNow) {
    clockBase = Date.parse(serverNow) || Date.now() + (state.offset ?? 0);
    clockOrigin = performance.now();
    state.offset = clockBase - Date.now();
  }
  function time() { return Math.floor(clockBase + performance.now() - clockOrigin); }

  function render(focus = false) {
    const item = state.paper.items[state.index];
    const total = state.paper.items.length;
    const answered = state.paper.items.filter(q => isAnswered(state.answers[q.id])).length;
    byId('page-title').textContent = state.paper.title;
    byId('progress').textContent = (state.index + 1) + ' / ' + total + ' · ' + answered + ' megválaszolva';
    byId('instructions').textContent = state.paper.instructions;
    byId('section-name').textContent = item.section + ' · ' + item.max + ' pont';
    byId('easy').hidden = !item.easy;
    byId('easy').textContent = item.easy ? 'Könnyített feladat. A későbbi feladatokat is próbáld meg.' : '';
    byId('reading').hidden = !item.reading;
    byId('reading').textContent = item.reading ? state.paper.passage : '';
    byId('prompt').textContent = item.prompt;
    answer.value = state.answers[item.id] ?? '';
    byId('answer-error').textContent = '';
    byId('back').disabled = state.index === 0;
    byId('next').textContent = state.index + 1 === total ? 'Dolgozat beadása' : 'Tovább';
    show('exam');
    updateStatus();
    if (focus) byId('prompt').focus();
    tick();
  }

  function append(type, fields = {}) {
    const at = Math.max(state.lastAt ?? 0, Math.min(time(), Date.parse(state.paper.deadline)));
    state.lastAt = at;
    state.pending.push({ seq: ++state.seq, at, type, ...fields });
    persist();
    updateStatus();
  }

  function updateStatus() {
    if (!state?.paper || state.finish) return;
    const online = canEdit();
    answer.disabled = !online;
    byId('next').disabled = !online;
    byId('offline-note').hidden = online;
    byId('sync-status').textContent = !online ? 'Kapcsolat ellenőrzése · válaszadás zárolva' : state.pending.length
      ? (retryCount === 0 ? 'Helyben mentve' : 'Helyben mentve · küldésre vár')
      : 'Mentve';
  }

  function recordAnswer() {
    if (state?.finish || !state?.paper || readOnly) return;
    if (time() >= Date.parse(state.paper.deadline)) { finish('timeout'); return; }
    const id = state.paper.items[state.index].id;
    if (!canEdit()) {
      answer.value = state.answers[id] ?? '';
      updateStatus();
      return;
    }
    const value = answer.value;
    if ((state.answers[id] ?? '') === value) return;
    state.answers[id] = value;
    append('answer', { id, value });
    const count = state.paper.items.filter(q => isAnswered(state.answers[q.id])).length;
    byId('progress').textContent = (state.index + 1) + ' / ' + state.paper.items.length + ' · ' + count + ' megválaszolva';
    if (isAnswered(value)) byId('answer-error').textContent = '';
  }

  function away(value) {
    if (!state?.paper || state.finish || readOnly || state.away === value) return;
    if (time() >= Date.parse(state.paper.deadline)) { finish('timeout'); return; }
    state.away = value;
    append(value ? 'leave' : 'return');
    void flush();
  }

  function tick() {
    if (!state?.paper || state.finish || readOnly) return;
    const ms = Date.parse(state.paper.deadline) - time();
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    byId('clock').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    if (ms <= 0) finish('timeout');
  }

  function receipt(finished, warning = '') {
    state = { receipt: finished, warning };
    persist();
    showReceipt();
  }

  function showReceipt() {
    show('done');
    byId('done-title').textContent = 'A dolgozat lezárult';
    byId('done-note').textContent = state.warning || 'A válaszokat a központi dolgozatkezelő átvette.';
    byId('another').hidden = false;
    byId('done-title').focus();
  }

  function pendingReceipt() {
    show('done');
    byId('done-title').textContent = state.finish === 'timeout' ? 'Lejárt a dolgozat ideje' : 'A dolgozat lezárva';
    byId('done-note').textContent = 'A válaszok ezen az eszközön vannak mentve. A központi beküldés a kapcsolat helyreállásakor folytatódik.';
    byId('another').hidden = true;
    byId('done-title').focus();
  }

  function finish(reason) {
    if (state?.finish || readOnly) return;
    state.finish = reason;
    persist();
    pendingReceipt();
    void flush();
  }

  async function flush() {
    if (!state?.paper || inFlight || readOnly || !navigator.onLine || Date.now() < nextRetry) return;
    if (!state.pending.length && !state.finish && networkConfirmed && Date.now() - lastContact < 8000) return;
    inFlight = true;
    try {
      do {
        const batch = state.pending.slice(0, 30);
        const reason = state.pending.length <= batch.length ? state.finish : null;
        const data = await studentRpc('sync', { token: state.token, changes: batch, finish: reason });
        if (readOnly) return;
        retryCount = 0;
        nextRetry = 0;
        lastContact = Date.now();
        networkConfirmed = navigator.onLine;
        if (data.finished) {
          if (data.expiredSync || data.acked < state.seq) {
            notice('A központi dolgozat lezárult. Ezen az eszközön maradtak fel nem küldött válaszok. Szólj a tanárnak.');
            byId('done-note').textContent = 'A helyi mentés megmaradt. A központi visszaigazolás hiányos.';
            readOnly = true;
            return;
          }
          receipt(data.finished);
          return;
        }
        state.pending = state.pending.filter(event => event.seq > data.acked);
        persist();
      } while (state.pending.length > 30);
      updateStatus();
    } catch (error) {
      networkConfirmed = false;
      nextRetry = Date.now() + Math.min(30000, 1200 * (2 ** retryCount++));
      if (error.status === 400 || error.status === 403 || error.status === 409) {
        notice(error.message + ' A helyi mentés megmaradt.');
      }
      updateStatus();
    } finally { inFlight = false; }
  }

  async function start() {
    if (busy || readOnly) return;
    busy = true;
    for (const button of byId('identity').querySelectorAll('button')) button.disabled = true;
    notice('A dolgozat megnyitása…');
    try {
      const data = await studentRpc('start', { ...state.admission, exam: config.exam, token: state.token });
      if (data.finished) { notice(''); receipt(data.finished); return; }
      const { answers, acked, serverNow, ...paper } = data;
      state = { token: state.token, paper, answers, seq: acked, pending: [], index: 0, away: false, finish: null };
      setClock(serverNow);
      networkConfirmed = navigator.onLine;
      lastContact = Date.now();
      persist();
      notice('');
      render(true);
    } catch (error) {
      notice(error.status ? error.message : 'A kapcsolat megszakadt. Az eredeti munkamenetet még megpróbálhatod megnyitni.');
      if (error.status === 400 || error.status === 403 || error.status === 409) {
        state = null;
        persist();
        show('gate');
      } else {
        const a = state.admission;
        byId('new-code').hidden = true;
        code = a.code;
        byId('name').value = a.student_name;
        byId('class').value = a.class_name;
        byId('mode').value = a.category;
        show('identity');
      }
    } finally {
      busy = false;
      for (const button of byId('identity').querySelectorAll('button')) button.disabled = false;
    }
  }

  byId('gate').onsubmit = async event => {
    event.preventDefault();
    if (busy || readOnly) return;
    code = normalizedCode(byId('code').value);
    if (!/^[23456789A-HJ-NP-Z]{8}$/.test(code)) { notice('Írd be a nyolc karakteres kezdőkódot.'); return; }
    busy = true;
    const button = byId('gate').querySelector('button');
    button.disabled = true;
    try {
      const valid = await studentRpc('check', { exam: config.exam, code });
      if (!valid) { notice('A kezdőkód hibás vagy lejárt. Kérd el a tanártól az aktuális kódot.'); return; }
      notice('');
      byId('new-code').hidden = false;
      show('identity');
      byId('name').focus();
    } catch { notice('A kód most nem ellenőrizhető. Ellenőrizd a kapcsolatot és próbáld újra.'); }
    finally { busy = false; button.disabled = false; }
  };

  byId('identity').onsubmit = event => {
    event.preventDefault();
    if (busy || readOnly) return;
    const admission = { code, student_name: byId('name').value, class_name: byId('class').value, category: byId('mode').value };
    if (!isAnswered(admission.student_name) || !isAnswered(admission.class_name)) {
      notice('Írd be a nevedet és az osztályodat.'); return;
    }
    if (!state?.admission) state = { token: token(), admission };
    if (persist()) void start();
  };
  byId('new-code').onclick = () => {
    state = null;
    persist();
    show('gate');
  };
  byId('another').onclick = () => { state = null; persist(); notice(''); show('gate'); byId('code').focus(); };
  answer.addEventListener('input', recordAnswer);
  byId('back').onclick = () => {
    recordAnswer();
    if (state.finish || readOnly || state.index === 0) return;
    state.index--;
    persist();
    render(true);
  };
  byId('answer-form').onsubmit = event => {
    event.preventDefault();
    recordAnswer();
    if (state.finish || readOnly || !canEdit()) return;
    const missing = state.paper.items.findIndex((q, i) => i <= state.index && !isAnswered(state.answers[q.id]));
    if (missing !== -1) {
      if (state.index !== missing) { state.index = missing; persist(); render(); }
      byId('answer-error').textContent = 'Írj be egy választ, vagy írd be: Nem tudom.';
      answer.focus();
      return;
    }
    if (state.index + 1 === state.paper.items.length) { finish('submitted'); return; }
    state.index++;
    persist();
    render(true);
    void flush();
  };

  document.addEventListener('visibilitychange', () => away(document.hidden));
  window.addEventListener('pagehide', () => away(true));
  window.addEventListener('pageshow', () => { if (!document.hidden) away(false); void flush(); });
  window.addEventListener('online', () => { networkConfirmed = false; nextRetry = 0; updateStatus(); void flush(); });
  window.addEventListener('offline', () => { networkConfirmed = false; updateStatus(); });
  setInterval(tick, 250);
  setInterval(flush, 1600);

  function initialize() {
    try { state = JSON.parse(localStorage.getItem(key) ?? 'null'); }
    catch { notice('A helyi mentés nem olvasható. Szólj a tanárnak.'); return; }
    if (state?.receipt) { showReceipt(); return; }
    if (state?.paper) {
      setClock();
      if (state.finish) pendingReceipt();
      else {
        if (!document.hidden) away(false);
        if (!state.finish) render();
      }
      void flush();
      return;
    }
    if (state?.admission) { void start(); return; }
    show('gate');
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./angol7-temazaro-sw.js').catch(() => {
      notice('Kapcsolat nélkül ezen a böngészőn maradj a megnyitott dolgozatoldalon.');
    });
  }

  if (navigator.locks) {
    navigator.locks.request(key, { ifAvailable: true }, lock => {
      if (!lock) { readOnly = true; notice('A dolgozat már nyitva van egy másik lapon. Folytasd ott.'); return; }
      initialize();
      return new Promise(resolve => {
        window.addEventListener('pagehide', resolve, { once: true });
      });
    }).catch(() => { notice('A dolgozat munkamenete nem indítható. Frissítsd az oldalt.'); });
    window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  } else {
    initialize();
    window.addEventListener('storage', event => {
      if (event.key !== key || state?.receipt) return;
      readOnly = true;
      byId('exam').hidden = true;
      byId('identity').hidden = true;
      byId('gate').hidden = true;
      notice('A dolgozat másik lapon változott. Folytasd azon a lapon.');
    });
  }
})();
