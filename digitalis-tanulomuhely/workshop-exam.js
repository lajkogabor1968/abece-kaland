'use strict';

(() => {
  const config = window.WorkshopExamConfig;
  const modes = { Normál: [31, 51, 76, 91], BTMN: [19, 46, 71, 91], SNI: [15, 41, 71, 91] };
  const labels = ['Összesített eredmények', 'Részletes tanulói válaszok', 'Oldalelhagyási napló', 'Pedagógiai elemzés'];
  const byId = id => document.getElementById(id);
  const el = (tag, text, parent) => {
    const node = document.createElement(tag);
    node.textContent = text ?? '';
    parent?.append(node);
    return node;
  };
  const normalizedCode = value => value.toUpperCase().replace(/[-\s]/g, '');
  const displayCode = code => code ? code.slice(0, 4) + '-' + code.slice(4) : '';
  const isAnswered = text => typeof text === 'string' && /[^\s\u200B-\u200D\uFEFF]/u.test(text);
  const date = value => value == null ? '' : new Date(value).toISOString();
  const localDate = value => value == null ? '' : new Date(value).toLocaleString('hu-HU', { timeZone: 'Europe/Budapest' });
  const modesForExam = (mode, exam=config.exam) => exam==='angol-szodolgozat' && mode==='Normál' ? [30,51,76,91] : modes[mode];
  const grade = (mode, percent, exam=config.exam) => 1 + modesForExam(mode, exam).filter(bound => percent >= bound).length;

  async function studentRpc(action, payload) {
    const response = await fetch(config.api + '/rest/v1/rpc/workshop_exam_' + action, {
      method: 'POST',
      headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.message ?? 'A kapcsolat megszakadt.'), { status: response.status });
    return data;
  }

  window.WorkshopExam = { config, modes, modesForExam, labels, byId, el, normalizedCode, displayCode, isAnswered, date, localDate, grade, studentRpc };
})();
