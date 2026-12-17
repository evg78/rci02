// 1.52.0: «📒 Мои заметки» ⇄ База решений (.kmnb)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  const b64=fs.readFileSync(__dirname+'/fixtures/test_notes.kmnb').toString('base64');
  let r=await page.evaluate(async(b64)=>{
    await RC.Base.ready; RC.go('base'); await new Promise(r=>setTimeout(r,400));
    const btn=!!document.getElementById('b-notes');
    const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    RC.NotesXfer.importFlow({name:'test_notes.kmnb',bytes:u}); for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,250)); if(document.querySelector('#modal input[name=nxf]')) break; }
    const m=document.getElementById('modal').innerText, sel=document.querySelector('#modal input[name=nxf]:checked').closest('label').innerText;
    document.querySelector('#modal [data-x=go]').click(); for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,250)); if(RC.NotesXfer.lastImport) break; }
    const all=RC.Base.all(); const g=t=>all.find(x=>x.err.indexOf(t)>=0)||{};
    const a=g('главный двигатель'), b=g('4700'), c=g('Проверка перед пуском');
    const ph=b.ph&&b.ph[0]?await RC.Base.img(b.ph[0]):'';
    // повторный импорт — без дублей
    const n1=all.length, imp1=RC.NotesXfer.lastImport; RC.NotesXfer.lastImport=null; RC.NotesXfer.importFlow({name:'x',bytes:u}); for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,250)); if(document.querySelector('#modal [data-x=go]')) break; } document.querySelector('#modal [data-x=go]').click(); for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,250)); if(RC.NotesXfer.lastImport) break; }
    RC.closeModal&&RC.closeModal();
    return {btn, m, sel, imp:imp1, imp2:RC.NotesXfer.lastImport, a, b:{err:b.err,fix:b.fix,mach:b.mach,ph:(b.ph||[]).length,id:b.id}, c:{fix:c.fix}, ph:ph.slice(0,10), n1, n2:RC.Base.all().length, hasPriv:all.some(x=>/Личное|Удалённая/.test(x.err))};
  }, b64);
  ok(r.btn,'1) в «Базе» кнопка «📒 Мои заметки»');
  ok(/ОШИБКИ ТКАЦКИЙ/.test(r.sel)&&/3 записи/.test(r.sel)&&/ВАЖНОЕ/.test(r.m),'2) папки файла показаны, по умолчанию выбрана «ОШИБКИ ТКАЦКИЙ» (3 записи, удалённые не считаются)');
  ok(r.a.err==='Ст. 8 — не включается главный двигатель'&&r.a.cause==='сгорел предохранитель F12 на щите навоя'&&/заменили F12/.test(r.a.fix)&&r.a.mach==='8'&&r.a.date&&/ОШИБКИ ТКАЦКИЙ/.test(r.a.src),'3) заметка → запись: заголовок → неполадка, «Причина:» → причина, «Решение:» → что сделали, «Ст. 8» → станок');
  ok(r.b.err==='Ошибка 4700 игольчатый вал верх слева'&&/S67/.test(r.b.fix)&&r.b.mach==='12'&&r.b.ph===1&&r.ph.length>5&&r.b.id==='kmn9123456789012345001','4) заметка без заголовка: первая строка → неполадка; картинка → фото; 64-битный номер заметки сохранён точно');
  ok(/✓ Масло в норме/.test(r.c.fix)&&/• Ремни/.test(r.c.fix),'5) список дел → запись с пунктами');
  ok(r.imp.st.added===3&&!r.hasPriv&&r.n2===r.n1&&r.imp2.st.added===0,'6) только выбранная папка, удалённые пропущены; повторный импорт не дублирует');
  // экспорт и обратное чтение
  r=await page.evaluate(async()=>{
    const list=RC.Base.all(); const f=await RC.NotesXfer.build(list,'База решений RCi02',true);
    const db=await RC.NotesXfer.open(f.bytes); const F=RC.NotesXfer.folders(db);
    const q=(s)=>{const st=db.prepare(s),o=[];while(st.step())o.push(st.getAsObject());st.free();return o;};
    const notes=q("SELECT title,description,folder_name,CAST(note_id AS TEXT) id FROM note"), imgs=q("SELECT note_type, length(image_bytes) n, CAST(note_id AS TEXT) nid FROM image"), uv=q('PRAGMA user_version')[0].user_version, tables=q("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name<>'sqlite_sequence'")[0].n;
    db.close(); const f2=await RC.NotesXfer.build(list,'База решений RCi02',true); const db2=await RC.NotesXfer.open(f2.bytes); const ids2=(()=>{const st=db2.prepare('SELECT CAST(note_id AS TEXT) id FROM note'),o=[];while(st.step())o.push(st.getAsObject().id);st.free();return o;})(); db2.close();
    const withImg=notes.find(n=>/<img id="\d+">/.test(n.description));
    return {n:f.n,photos:f.photos,F,notes:notes.length,uv,tables,img:imgs[0],withImg:!!withImg&&imgs.some(i=>i.nid===withImg.id),sameIds:notes.map(n=>n.id).sort().join()===ids2.sort().join(),hdr:new TextDecoder().decode(f.bytes.slice(0,15)),parse:RC.NotesXfer.parse(notes[0].title,RC.NotesXfer.htmlText(notes[0].description))};
  });
  ok(r.hdr==='SQLite format 3'&&r.uv===79&&r.tables===12&&r.F.length===1&&r.F[0].name==='База решений RCi02'&&r.notes===r.n,'7) экспорт: файл .kmnb (SQLite, 12 таблиц, версия 79), одна папка «База решений RCi02», все записи');
  ok(r.photos>=1&&r.img.note_type==='Note'&&r.withImg,'8) фото записи → картинка в заметке (<img id> + строка image)');
  ok(r.sameIds,'9) повторный экспорт даёт те же номера заметок — в «Моих заметках» «Добавить к текущим» обновит, а не задублирует');
  ok(r.parse.err&&(r.parse.cause||r.parse.fix),'10) экспортированная заметка снова читается импортом (обратная совместимость)');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
