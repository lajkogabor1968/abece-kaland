'use strict';

(() => {
  const { config, labels, modes, modesForExam, grade, date, isAnswered, displayCode } = WorkshopExam;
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
      const proposedGrade = proposalComplete ? grade(record.mode, proposalPoints, record.exam ?? config.exam) : '';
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
      const [two, three, four, five] = modesForExam(record.mode, record.exam ?? config.exam).map(x => x / 100);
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
        record.questions.every(q => scores?.[q.id]?.score != null || q.suggested !== null) ? grade(record.mode, points, record.exam ?? config.exam) : '', final ? 'n' : 's');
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
    const count = Math.max(1,...records.map(r => r.questions.length));
    const firstQuestion = 14; // O: questions are ordinal slots; the actual ID/prompt is in each cell
    const helpers = firstQuestion + count;
    const col = index => XLSX.utils.encode_col(index);
    const rowCell = (index, row) => col(index) + row;
    const chapter = ['pont','maximum','eredeti válasz','teljes feladatszöveg','javítási megjegyzés','megjelenített feladat'];
    const header = ['Dátum', 'Számonkérés témája', 'Időbélyeg (beadás, magyar idő)', 'Tanuló neve', 'Osztály (megadott)', 'Kategória', 'Csoport',
      'Összpontszám', 'Max. pont', 'Százalék', 'Osztályzat', 'Oldalelhagyások száma', 'Értékelés állapota', 'Fejlesztő visszajelzés',
      ...Array.from({length:count},(_,i)=>(i+1)+'. feladat'),
      ...chapter.flatMap(name=>Array.from({length:count},(_,i)=>(i+1)+'. '+name))];
    const data = [header];
    function excelLocalDate(value, dayOnly) {
      if (!value) return '';
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
        timeZone:'Europe/Budapest', year:'numeric', month:'2-digit', day:'2-digit',
        hour:'2-digit', minute:'2-digit',second:'2-digit',hourCycle:'h23'
      }).formatToParts(new Date(value)).map(x=>[x.type,x.value]));
      const n=25569+Date.UTC(+parts.year,+parts.month-1,+parts.day,dayOnly?0:+parts.hour,dayOnly?0:+parts.minute,dayOnly?0:+parts.second)/86400000;
      return {t:'n',v:dayOnly?Math.floor(n):n,z:dayOnly?'yyyy-mm-dd':'yyyy-mm-dd hh:mm:ss'};
    }
    for (const record of records) {
      const n = data.length+1, finished=!!record.finished;
      const questions=Array.from({length:count},(_,i)=>record.questions[i]);
      const points=questions.map(q=>{
        if(!q) return null;
        const value=record.grading?.points?.[q.id]?.score??q.suggested;
        return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=q.max?value:null;
      });
      const maxima=questions.map(q=>q?.max??null);
      const originals=questions.map(q=>q?.answer??'');
      const fullPrompts=questions.map(q=>q?subtitle(record,q):'');
      const prompts=questions.map(q=>q?q.id+': '+q.prompt:'');
      const notes=questions.map(q=>q?(record.grading?.points?.[q.id]?.note??q.proposedNote??''):'');
      const max=maxima.reduce((s,x)=>s+(x??0),0),subtotal=points.reduce((s,x)=>s+(x??0),0);
      const unresolved=maxima.filter((v,i)=>v!==null&&points[i]===null).length;
      const complete=finished&&unresolved===0&&max>0;
      const total=complete?subtotal:'',percent=complete?subtotal/max:'',mark=complete?grade(record.mode,subtotal/max*100,record.exam ?? config.exam):'';
      const scoreRange=rowCell(helpers,n)+':'+rowCell(helpers+count-1,n);
      const maxRange=rowCell(helpers+count,n)+':'+rowCell(helpers+2*count-1,n);
      const [two,three,four,five]=modesForExam(record.mode, record.exam ?? config.exam).map(x=>x/100);
      const thresholdFormula='IF(J'+n+'>='+five+',5,IF(J'+n+'>='+four+',4,IF(J'+n+'>='+three+',3,IF(J'+n+'>='+two+',2,1))))';
      const finalLabel=record.revision>0?'Tanár javította':'Javasolt – jóváhagyásra vár';
      const status=!finished?'Szinkronizálásra vár':unresolved?'Ellenőrizendő ('+unresolved+' válasz)':finalLabel;
      const answers=questions.map((q,i)=>{
        if(!q) return '';
        const score=points[i],label=score===null?'? ELLENŐRIZENDŐ':score===q.max?'✓ HELYES':score===0?'✗ HIBÁS':'△ RÉSZBEN HELYES';
        const cached=label+(score===null?'':' · '+score+'/'+q.max+' pont')+'\n'+prompts[i]+'\nVálasz: '+(originals[i]===''?'—':originals[i]);
        const p=rowCell(helpers+i,n),m=rowCell(helpers+count+i,n),a=rowCell(helpers+count*2+i,n),t=rowCell(helpers+count*5+i,n);
        const labelFormula='IF(COUNT('+p+')=0,"? ELLENŐRIZENDŐ",IF('+p+'='+m+',"✓ HELYES",IF('+p+'=0,"✗ HIBÁS","△ RÉSZBEN HELYES"))&" · "&'+p+'&"/"&'+m+'&" pont")';
        return formula('IF(COUNT('+m+')=0,"",'+labelFormula+'&CHAR(10)&'+t+'&CHAR(10)&"Válasz: "&IF('+a+'="","—",'+a+'))',cached,'s');
      });
      data.push([excelLocalDate(record.started??record.finished,true),record.title??config.exportTopic??config.exam,
        excelLocalDate(record.finished,false),record.name,record.class,record.mode,record.group??'',
        formula('IF(OR(C'+n+'="",I'+n+'=0,COUNT('+scoreRange+')<>COUNT('+maxRange+')),"",SUM('+scoreRange+'))',total,complete?'n':'s'),
        formula('SUM('+maxRange+')',max),
        {...formula('IF(COUNT(H'+n+')=0,"",H'+n+'/I'+n+')',percent,complete?'n':'s'),z:'0.00%'},
        formula('IF(COUNT(J'+n+')=0,"",'+thresholdFormula+')',mark,complete?'n':'s'),
        record.events.filter(e=>e.type==='leave').length,
        formula('IF(C'+n+'="","Szinkronizálásra vár",IF(COUNT(H'+n+')=1,"'+finalLabel+'","Ellenőrizendő ("&(COUNT('+maxRange+')-COUNT('+scoreRange+'))&" válasz)"))',status,'s'),
        record.grading?.note??record.grading?.proposal?.note??'',...answers,...points,...maxima,...originals,...fullPrompts,...notes,...prompts]);
    }
    const book=XLSX.utils.book_new(),sheet=XLSX.utils.aoa_to_sheet(data);
    const leading=[15,28,24,26,13,13,11,13,12,12,12,12,27,48];
    sheet['!cols']=[...leading.map(wch=>({wch})),...Array.from({length:count},()=>({wch:43})),
      ...Array.from({length:count*chapter.length},()=>({wch:16,hidden:true}))];
    sheet['!rows']=[{hpt:34},...records.map(r=>{
      const longest=Math.max(0,...r.questions.map(q=>Math.min(400,q.prompt.length+(q.answer??'').length)));
      return {hpt:Math.min(190,Math.max(78,39+14*Math.ceil(longest/42)))};
    })];
    // Include helpers in the filter/sort range so score and literal answer data
    // always follow the student when the teacher sorts by topic, name or date.
    sheet['!autofilter']={ref:sheet['!ref']};
    XLSX.utils.book_append_sheet(book,sheet,'Eredmények');
    return {book,firstQuestion,helpers,lastRow:records.length+1};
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

  function downloadSimple(records,test,group) {
    const bytes = simpleBytes(records);
    const filename=group
      ? group.replace(/\./g,'').replace(/[^a-zA-Z0-9_-]/g,'_')+'_angol_csoport_'+(test?'proba':'eredmenyei')+'.xlsx'
      : (config.exportPrefix ?? 'angol7-temazaro')+(test?'-proba':'-eredmenyek')+'.xlsx';
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const link=document.createElement('a'); link.href=url;link.download=filename;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  window.WorkshopExamXlsx = {
    write: downloadSimple,
    writeGroup(records,test,group) { downloadSimple(records,test,group); },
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
