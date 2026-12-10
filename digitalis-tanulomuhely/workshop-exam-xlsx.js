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


  // The primary teacher workbook is deliberately one row per student, one visible
  // column per question. Hidden helper columns keep literal answers and numeric
  // scores separate from the display and drive all recalculating formulas.
  function simpleWorkbook(records) {
    const ids = [...new Set(records.flatMap(r => r.questions.map(q => q.id)))];
    const firstQuestion = 10; // zero-based: K
    const helpers = firstQuestion + ids.length;
    const col = index => XLSX.utils.encode_col(index);
    const rowCell = (index, row) => col(index) + row;
    const header = ['Időbélyeg (beadás, magyar idő)', 'Tanuló neve', 'Osztály', 'Kategória',
      'Összpontszám', 'Max. pont', 'Százalék', 'Osztályzat', 'Oldalelhagyások száma', 'Értékelés állapota',
      ...ids.map((id, i) => (i + 1) + '. feladat · ' + id),
      ...ids.map(id => id + ' · pont'), ...ids.map(id => id + ' · maximum'),
      ...ids.map(id => id + ' · eredeti válasz'), ...ids.map(id => id + ' · feladatszöveg')];
    const data = [header];
    const timestamp = value => value == null ? '' : new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).format(new Date(value));
    for (const record of records) {
      const n = data.length + 1;
      const finished = !!record.finished;
      const questions = new Map(record.questions.map(q => [q.id, q]));
      const points = ids.map(id => {
        const q = questions.get(id);
        if (!q) return null;
        const value = record.grading?.points?.[id]?.score ?? q.suggested;
        return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= q.max ? value : null;
      });
      const maxima = ids.map(id => questions.get(id)?.max ?? null);
      const originals = ids.map(id => questions.get(id)?.answer ?? '');
      const prompts = ids.map(id => questions.has(id) ? subtitle(record, questions.get(id)) : '');
      const max = maxima.reduce((sum, value) => sum + (value ?? 0), 0);
      const subtotal = points.reduce((sum, value) => sum + (value ?? 0), 0);
      const unresolved = maxima.filter((value, i) => value !== null && points[i] === null).length;
      const complete = finished && unresolved === 0 && max > 0;
      const total = complete ? subtotal : '';
      const percent = complete ? subtotal / max : '';
      const mark = complete ? grade(record.mode, subtotal / max * 100) : '';
      const scoreRange = rowCell(helpers,n) + ':' + rowCell(helpers+ids.length-1,n);
      const maxRange = rowCell(helpers+ids.length,n) + ':' + rowCell(helpers+2*ids.length-1,n);
      const [two, three, four, five] = modes[record.mode].map(x => x / 100);
      const thresholdFormula = 'IF(G'+n+'>='+five+',5,IF(G'+n+'>='+four+',4,IF(G'+n+'>='+three+',3,IF(G'+n+'>='+two+',2,1))))';
      const status = !finished ? 'Szinkronizálásra vár' : unresolved ? 'Ellenőrizendő (' + unresolved + ' válasz)' :
        record.revision > 0 ? 'Tanár javította' : 'Javasolt – jóváhagyásra vár';
      const finalLabel = record.revision > 0 ? 'Tanár javította' : 'Javasolt – jóváhagyásra vár';
      const labels = ids.map((id,i) => {
        const q = questions.get(id);
        if (!q) return '';
        const score = points[i];
        const label = score === null ? '? ELLENŐRIZENDŐ' : score === q.max ? '✓ HELYES' : score === 0 ? '✗ HIBÁS' : '△ RÉSZBEN HELYES';
        const cached = label + (score === null ? '' : ' · ' + score + '/' + q.max + ' pont') +
          '\n' + prompts[i] + '\nVálasz: ' + (originals[i] === '' ? '—' : originals[i]);
        const p = rowCell(helpers+i,n), m = rowCell(helpers+ids.length+i,n),
          a = rowCell(helpers+2*ids.length+i,n), t = rowCell(helpers+3*ids.length+i,n);
        const labelFormula = 'IF(NOT(ISNUMBER('+p+')),"? ELLENŐRIZENDŐ",IF('+p+'='+m+',"✓ HELYES",IF('+p+'=0,"✗ HIBÁS","△ RÉSZBEN HELYES"))&" · "&'+p+'&"/"&'+m+'&" pont")';
        return formula('IF(NOT(ISNUMBER('+m+')),"",'+labelFormula+'&CHAR(10)&'+t+'&CHAR(10)&"Válasz: "&IF('+a+'="","—",'+a+'))',cached,'s');
      });
      data.push([timestamp(record.finished), record.name, record.class, record.mode,
        formula('IF(OR(A'+n+'="",F'+n+'=0,COUNT('+scoreRange+')<>COUNT('+maxRange+')),"",SUM('+scoreRange+'))',total,complete?'n':'s'),
        formula('SUM('+maxRange+')',max),
        {...formula('IF(ISNUMBER(E'+n+'),E'+n+'/F'+n+',"")',percent,complete?'n':'s'),z:'0.00%'},
        formula('IF(ISNUMBER(G'+n+'),'+thresholdFormula+',"")',mark,complete?'n':'s'),
        record.events.filter(e => e.type === 'leave').length,
        formula('IF(A'+n+'="","Szinkronizálásra vár",IF(ISNUMBER(E'+n+'),"'+finalLabel+'","Ellenőrizendő ("&(COUNT('+maxRange+')-COUNT('+scoreRange+'))&" válasz)"))',status,'s'),
        ...labels,...points,...maxima,...originals,...prompts]);
    }
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet(data);
    const leading = [27, 28, 12, 14, 15, 13, 13, 15, 16, 34];
    sheet['!cols'] = [...leading.map(wch=>({wch})), ...ids.map(()=>({wch:43})),
      ...Array.from({length:ids.length*4},()=>({wch:16,hidden:true}))];
    sheet['!rows'] = [{hpt:32}, ...records.map(r => {
      const longest = Math.max(0,...r.questions.map(q=>Math.min(400,(subtitle(r,q).length+(q.answer??'').length))));
      return {hpt: Math.min(190,Math.max(78, 39+14*Math.ceil(longest/42)))};
    })];
    sheet['!autofilter'] = {ref:'A1:'+col(helpers-1)+(records.length+1)};
    XLSX.utils.book_append_sheet(book,sheet,'Eredmények');
    return {book, firstQuestion, helpers, lastRow:records.length+1};
  }

  function simpleBytes(records) {
    const {book,firstQuestion,helpers,lastRow} = simpleWorkbook(records);
    const initial = XLSX.write(book,{type:'array',bookType:'xlsx',compression:true});
    // SheetJS CE does not emit custom formatting/frozen panes. Add standard
    // OOXML styles and conditional formats to the generated single-sheet file.
    // Formula/text status remains available even in viewers without formatting.
    try {
      const zip = XLSX.CFB.read(new Uint8Array(initial),{type:'array'});
      const get = name => {
        const entry=zip.FileIndex.find(x=>x.name===name);
        if(!entry) throw new Error('Hiányzó Excel-rész: '+name);
        return entry;
      };
      const read = entry=>new TextDecoder().decode(entry.content);
      const save = (entry,xml)=>{entry.content=new TextEncoder().encode(xml);entry.size=entry.content.length;};
      const styleEntry=get('styles.xml'), sheetEntry=get('sheet1.xml');
      let sx=read(styleEntry), dx=read(sheetEntry);
      const colors = ['FF9C0006','FF9C6500','FF365F91','FF006100'];
      const fills = ['FFFFC7CE','FFFFEB9C','FFDDEBF7','FFE2F0D9'];
      const dxfs=colors.map((c,i)=>'<dxf><font><color rgb="'+c+'"/></font><fill><patternFill patternType="solid"><fgColor rgb="'+fills[i]+'"/><bgColor indexed="64"/></patternFill></fill></dxf>').join('');
      if (!/<dxfs count="0"\s*\/>/.test(sx)) throw new Error('Ismeretlen Excel-stílus');
      sx=sx.replace(/<dxfs count="0"\s*\/>/,'<dxfs count="4">'+dxfs+'</dxfs>');
      // Duplicate each existing normal/percentage XF to retain number formats,
      // while adding vertical-top and word wrap. The first clone is header-only.
      const xfsMatch=sx.match(/<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/);
      if(!xfsMatch) throw new Error('Hiányzó cellastílus');
      const oldXfs=Number(xfsMatch[1]);
      const xfs=xfsMatch[2].match(/<xf\b[^>]*(?:\/>|>[\s\S]*?<\/xf>)/g);
      if(!xfs||xfs.length!==oldXfs) throw new Error('Ismeretlen cellastílus');
      const wrapped=xfs.map(x=>x.replace(/\sapplyAlignment="[^"]*"/g,'').replace(/<alignment\b[^>]*\/>/g,'').replace(/\/>$/,' applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>')).join('');
      // In this workbook SheetJS emits self-closing XFs; fail safely if that changes.
      if((wrapped.match(/<alignment /g)||[]).length!==oldXfs) throw new Error('Nem támogatott stílus');
      sx=sx.replace(xfsMatch[0],'<cellXfs count="'+(oldXfs*2)+'">'+xfsMatch[2]+wrapped+'</cellXfs>');
      dx=dx.replace(/<sheetView workbookViewId="0"\/>|<sheetView workbookViewId="0"><\/sheetView>/,
        '<sheetView workbookViewId="0"><pane xSplit="4" ySplit="1" topLeftCell="E2" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="E2" sqref="E2"/></sheetView>');
      dx=dx.replace(/<c\b([^>]*\br="([A-Z]+)\d+"[^>]*)>/g,(all,attrs,letters)=>{
        if(XLSX.utils.decode_col(letters)>=helpers) return all;
        const style=attrs.match(/\bs="(\d+)"/);
        return '<c'+(style?attrs.replace(style[0],'s="'+(Number(style[1])+oldXfs)+'"'):attrs+' s="'+oldXfs+'"')+'>';
      });
      if(lastRow>=2&&helpers>firstQuestion){
        const start=XLSX.utils.encode_col(firstQuestion)+'2';
        const range=start+':'+XLSX.utils.encode_col(helpers-1)+lastRow;
        const symbols=['✗','△','?','✓'];
        const rules=symbols.map((symbol,i)=>'<cfRule type="expression" dxfId="'+i+'" priority="'+(i+1)+'"><formula>LEFT('+start+',1)=&quot;'+symbol+'&quot;</formula></cfRule>').join('');
        const cf='<conditionalFormatting sqref="'+range+'">'+rules+'</conditionalFormatting>';
        dx=dx.includes('<ignoredErrors>')?dx.replace('<ignoredErrors>',cf+'<ignoredErrors>'):dx.replace('</worksheet>',cf+'</worksheet>');
      }
      save(styleEntry,sx);save(sheetEntry,dx);
      return new Uint8Array(XLSX.CFB.write(zip,{type:'array',fileType:'zip',compression:true}));
    } catch(error) {
      console.warn('Az egyszerű Excel formázásának tartalék útvonala:',error);
      return new Uint8Array(initial);
    }
  }

  function downloadSimple(records,test) {
    const bytes = simpleBytes(records);
    const filename=(config.exportPrefix ?? 'angol7-temazaro')+(test?'-proba':'-eredmenyek')+'.xlsx';
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const link=document.createElement('a'); link.href=url;link.download=filename;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.WorkshopExamXlsx = {
    write: downloadSimple,
    simpleBytes,
    writeDetailed(records, test) {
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
      XLSX.writeFile(workbook, (config.exportPrefix ?? 'angol7-temazaro') + (test ? '-proba-reszletes.xlsx' : '-eredmenyek-reszletes.xlsx'), { compression: true });
    }
  };
})();
