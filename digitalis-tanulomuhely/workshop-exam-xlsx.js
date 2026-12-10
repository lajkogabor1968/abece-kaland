'use strict';

(() => {
  const { config, labels, modes, grade, date, isAnswered, displayCode } = WorkshopExam;
  const subtitle = (record, q) => q.passage ? q.passage + '\n\n' + q.prompt : q.prompt;
  const safeDate = ms => date(ms);
  const formula = (f, v, t = 'n') => ({ f, v, t });
  const worksheetRef = name => "'" + name.replace(/'/g, "''") + "'";

  function exportRows(records) {
    const summary = [['Azonosító', 'Név', 'Osztály', 'Kategória', 'Dolgozatkód', 'Feladatsorverzió', 'Kezdés (UTC)',
      'Befejezés (UTC)', 'Lezárás', 'Elért pont', 'Maximális pont', 'Százalék', 'Érdemjegy', 'Oldalelhagyás',
      'Tanári megjegyzés', 'Pontozás mentése (UTC)', 'Állapot', 'Határidő utáni szinkron', 'Összesített javítási javaslat', 'Javasolt százalék', 'Javasolt osztályzat']];
    const detail = [['Azonosító', 'Név', 'Osztály', 'Kategória', 'Dolgozatkód', 'Feladat', 'Feladatrész', 'Teljes feladatszöveg',
      'Soronkénti adatok', 'Tanulói válasz szó szerint', 'Esemény ideje (UTC)', 'Helyes válaszok', 'Maximum',
      'Automatikus pontjavaslat', 'Tanári pont', 'Összesítésben szereplő pont', 'Tanári megjegyzés', 'Részpontozási útmutató', 'Javítási javaslat – megjegyzés', 'Javasolt százalék', 'Javasolt osztályzat']];
    const exits = [['Azonosító', 'Név', 'Osztály', 'Kategória', 'Dolgozatkód', 'Oldalelhagyás sorszáma', 'Oldalelhagyás (UTC)',
      'Visszatérés (UTC)', 'Távol töltött idő (mp)']];
    const analysis = [['Szint', 'Osztály', 'Kategória', 'Verzió', 'Feladat', 'Feladatrész / feladat',
      'Tanulók száma', 'Érdemi válaszok száma', 'Mentett pontozás darab', 'Átlagpont', 'Maximális pont', 'Átlagos teljesítmény']];
    const groups = new Map();

    function addGroup(key, fields, count, answered, score, max) {
      if (!groups.has(key)) groups.set(key, { fields, count: 0, answered: 0, scored: 0, total: 0, max });
      const group = groups.get(key);
      group.count += count;
      group.answered += Number(answered);
      if (score !== null) { group.scored++; group.total += score; }
    }

    for (const record of records) {
      const identity = [record.id, record.name, record.class, record.mode, displayCode(record.room)];
      let leave = null, leaveCount = 0, points = 0, hasPoints = false;
      const scores = record.grading.points;
      const startRow = detail.length + 1;
      const summaryRow = summary.length + 1;
      const summaryRef = worksheetRef(labels[0]);
      const proposalComplete = record.questions.every(q => typeof q.suggested === 'number' && Number.isFinite(q.suggested));
      const proposalPoints = record.questions.reduce((sum, q) => sum + (q.suggested ?? 0), 0);
      const proposedPercent = proposalComplete ? proposalPoints / 100 : '';
      const proposedGrade = proposalComplete ? grade(record.mode, proposalPoints) : '';
      for (const q of record.questions) {
        const correction = scores?.[q.id];
        const score = correction?.score ?? q.suggested;
        if (score !== null) { points += score; hasPoints = true; }
        const question = [...identity, q.id, q.section, subtitle(record, q)];
        const row = detail.length + 1;
        const effective = formula('IF(ISNUMBER(O' + row + '),O' + row + ',IF(ISNUMBER(N' + row + '),N' + row + ',""))', score ?? '', score === null ? 's' : 'n');
        detail.push([...question, 'Rögzített válasz', q.answer, '', q.examples.join('\n'), q.max,
          q.suggested, correction?.score ?? null, effective, correction?.note ?? '', q.rubric, q.proposedNote ?? '',
          { ...formula('IF(ISNUMBER(' + summaryRef + '!T' + summaryRow + '),' + summaryRef + '!T' + summaryRow + ',"")', proposedPercent, proposalComplete ? 'n' : 's'), z: '0.00%' },
          formula('IF(ISNUMBER(' + summaryRef + '!U' + summaryRow + '),' + summaryRef + '!U' + summaryRow + ',"")', proposedGrade, proposalComplete ? 'n' : 's')]);
        addGroup(JSON.stringify([record.class, record.mode, record.version, q.id]),
          ['Feladat', record.class, record.mode, record.version, q.id, q.prompt],
          1, isAnswered(q.answer), correction?.score ?? null, q.max);
      }
      const endRow = detail.length;
      const byQuestion = new Map(record.questions.map(q => [q.id, q]));
      const seen = new Set();
      for (const event of record.events) {
        if (event.type === 'answer') {
          const q = byQuestion.get(event.id);
          if (!q) continue;
          detail.push([...identity, q.id, q.section, subtitle(record, q), seen.has(q.id) ? 'Válaszmódosítás' : 'Első válaszbevitel',
            event.value, safeDate(event.at)]);
          seen.add(q.id);
        } else if (event.type === 'leave') {
          leave = event.at;
          leaveCount++;
        } else if (event.type === 'return' && leave !== null) {
          exits.push([...identity, leaveCount, safeDate(leave), safeDate(event.at), (event.at - leave) / 1000]);
          leave = null;
        }
      }
      if (leave !== null) exits.push([...identity, leaveCount, safeDate(leave), '', null]);
      const row = summary.length + 1;
      const details = worksheetRef(labels[1]);
      const earned = formula('SUM(' + details + '!P' + startRow + ':P' + endRow + ')', points);
      const pct = { ...formula('J' + row + '/K' + row, points / 100), z: '0.00%' };
      const [two, three, four, five] = modes[record.mode].map(x => x / 100);
      const thresholds = [five, four, three, two].map((x, i) => 'IF(L' + row + '>=' + x + ',' + (5 - i) + ',');
      const proposalThresholds = [five, four, three, two].map((x, i) => 'IF(T' + row + '>=' + x + ',' + (5 - i) + ',');
      const proposalPct = { ...formula('IF(COUNT(' + details + '!N' + startRow + ':N' + endRow + ')=COUNTA(' + details +
        '!F' + startRow + ':F' + endRow + '),SUM(' + details + '!N' + startRow + ':N' + endRow + ')/K' + row + ',"")',
        proposedPercent, proposalComplete ? 'n' : 's'), z: '0.00%' };
      const proposalGrade = formula('IF(ISNUMBER(T' + row + '),' + proposalThresholds.join('') + '1)))),"")',
        proposedGrade, proposalComplete ? 'n' : 's');
      const final = record.revision > 0;
      const examGrade = formula('IF(COUNT(' + details + '!P' + startRow + ':P' + endRow + ')<COUNTA(' + details +
        '!F' + startRow + ':F' + endRow + '),"",' + thresholds.join('') + '1)))))',
        record.questions.every(q => scores?.[q.id]?.score != null || q.suggested !== null) ? grade(record.mode, points) : '', final ? 'n' : 's');
      if (examGrade.v !== '') examGrade.t = 'n';
      summary.push([...identity, record.version, date(record.started), date(record.finished ?? record.deadline),
        record.reason === 'timeout' ? 'Időlejárat' : (record.finished ? 'Beadva' : 'Idő lejárt, szinkronizálásra vár'),
        hasPoints ? earned : formula('SUM(' + details + '!P' + startRow + ':P' + endRow + ')', 0),
        100, pct, examGrade, leaveCount, record.grading.note ?? '', date(record.grading.at),
        final ? 'Tanár javította' : (record.grading.proposal ? 'Jóváhagyásra váró javítás' : 'Előzetes'), record.lateSync ? 'Igen' : '', !final ? record.grading.proposal?.note ?? '' : '', proposalPct, proposalGrade]);
      addGroup(JSON.stringify([record.class, record.mode, record.version]), ['Osztály', record.class, record.mode, record.version, '',
        'Összesített eredmény'], 1, record.questions.some(q => isAnswered(q.answer)), final ? points : null, 100);
    }

    for (const group of groups.values()) {
      const average = group.scored ? group.total / group.scored : null;
      analysis.push([...group.fields, group.count, group.answered, group.scored,
        average, group.max, average === null ? null : { t: 'n', v: average / group.max, z: '0.00%' }]);
    }
    return [summary, detail, exits, analysis];
  }

  window.WorkshopExamXlsx = {
    write(records, test) {
      const workbook = XLSX.utils.book_new();
      const widths = [
        [38, 28, 12, 14, 14, 15, 26, 26, 28, 12, 14, 12, 12, 14, 38, 26, 32, 14, 56, 20, 20],
        [38, 27, 12, 12, 15, 10, 28, 58, 24, 50, 26, 45, 10, 14, 13, 14, 34, 55, 56, 21, 21],
        [38, 27, 12, 12, 15, 16, 26, 26, 16], [13, 13, 13, 12, 12, 58, 14, 16, 18, 12, 12, 16]
      ];
      exportRows(records).forEach((data, i) => {
        const sheet = XLSX.utils.aoa_to_sheet(data);
        sheet['!cols'] = widths[i].map(wch => ({ wch }));
        sheet['!autofilter'] = { ref: sheet['!ref'] };
        XLSX.utils.book_append_sheet(workbook, sheet, labels[i]);
      });
      XLSX.writeFile(workbook, (config.exportPrefix ?? 'angol7-temazaro') + (test ? '-proba.xlsx' : '-eredmenyek.xlsx'), { compression: true });
    }
  };
})();
