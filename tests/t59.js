// 1.35.0: «База» → «⇄ Перенос»: экспорт zip, загрузка (объединить/заменить), из резервной копии
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch,acceptDownloads:true});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(async()=>{ await RC.Base.ready;
    const a=await RC.Base.upsert({err:'Ошибка 281 — нет питания 24В',cause:'Q01 выключен',fix:'Включили Q01',mach:'12',date:'2026-10-01'});
    await RC.Base.upsert({err:'Обрыв нити основы',cause:'датчик',fix:'чистка',mach:'7',date:'2026-10-03'});
    // фото
    const id='phTest01'; await RC.DB.kvSet('bimg:'+id,'/9j/AAAAtest'); const r=RC.Base.get(a.id); r.ph=[id]; await RC.DB.kvSet('base_v1',RC.Base.all());
  });
  await page.evaluate(()=>RC.go('base')); await sleep(300);
  ok(await page.$('#b-xfer')!==null,'1) кнопка «⇄ Перенос» в Базе');
  await page.click('#b-xfer'); await sleep(200);
  let t=await page.textContent('#modal');
  ok(/Экспорт с этого устройства/.test(t)&&/2 записи/.test(t)&&/Загрузить базу из файла/.test(t),'2) окно переноса: экспорт + загрузка');
  if(SHOT) await page.screenshot({path:SHOT+'/bx_'+sch+'.png'});
  // экспорт (в браузере — скачивание)
  const dl=page.waitForEvent('download');
  await page.click('[data-x=save]'); await sleep(400);
  let r=await page.evaluate(()=>{ const L=RC.BaseXfer.last; return {name:L&&L.name,count:L&&L.count,photos:L&&L.photos,size:L&&L.size}; });
  ok(r.name&&/^rci02-baza-\d{4}-\d\d-\d\d-2zap\.zip$/.test(r.name)&&r.count===2&&r.photos===1,'3) экспорт: '+r.name+', записей '+r.count+', фото '+r.photos);
  const d=await dl.catch(()=>null); ok(!!d,'4) файл скачан');
  // разбор собственного zip
  r=await page.evaluate(async()=>{ const p=await RC.BaseXfer.fromBytes(RC.BaseXfer.last.bytes); return {n:p.recs.length,img:Object.keys(p.imgs).length,f:p.man.format}; });
  ok(r.n===2&&r.img===1&&r.f==='rci02-base','5) zip читается обратно (format rci02-base)');
  // проверка zip внешним распаковщиком (структура)
  const bytes=await page.evaluate(()=>Array.from(RC.BaseXfer.last.bytes));
  require('fs').writeFileSync('/tmp/claude-0/t59.zip',Buffer.from(bytes));
  const lst=require('child_process').execSync('python3 -c "import zipfile,json;z=zipfile.ZipFile(\'/tmp/claude-0/t59.zip\');print(z.testzip(),z.namelist(),json.loads(z.read(\'manifest.json\'))[\'count\'])"').toString();
  ok(/None \['manifest.json', 'db\/base.json'\] 2/.test(lst),'6) zip корректен для внешнего распаковщика: '+lst.trim());
  // «другое устройство»: очистить базу и загрузить (объединить)
  r=await page.evaluate(async()=>{
    const bytes=RC.BaseXfer.last.bytes;
    for (const x of RC.Base.all()) await RC.Base.remove(x.id);
    await RC.Base.upsert({err:'Своя запись на втором телефоне',mach:'3',date:'2026-11-01'});
    const p=await RC.BaseXfer.fromBytes(bytes); RC.BaseXfer.confirm(p); return RC.Base.count();
  });
  await sleep(200); t=await page.textContent('#modal');
  ok(r===1&&/Новых: 2/.test(t)&&/Объединить/.test(t),'7) предпросмотр: новых 2');
  if(SHOT) await page.screenshot({path:SHOT+'/bx_imp_'+sch+'.png'});
  await page.click('[data-x=go]'); await sleep(500);
  r=await page.evaluate(async()=>{ const L=RC.Base.all(), a=L.find(x=>/281/.test(x.err)); return {n:L.length,st:RC.BaseXfer.lastImport,img:a&&a.ph.length?await RC.Base.img(a.ph[0]):''}; });
  ok(r.n===3&&r.st.added===2&&r.img==='/9j/AAAAtest','8) объединено: всего 3, фото восстановлено');
  t=await page.textContent('#modal'); ok(/База загружена/.test(t),'9) итоговое окно');
  await page.evaluate(()=>RC.closeModal());
  // повторная загрузка — без дублей; правка свежее обновляет
  r=await page.evaluate(async()=>{
    const p=await RC.BaseXfer.fromBytes(RC.BaseXfer.last.bytes);
    const st1=await RC.Base.importData(p.recs,p.imgs,'merge');
    const q=JSON.parse(JSON.stringify(p.recs)); q[0].fix='Новое решение'; q[0].upd=Date.now()+5000;
    const st2=await RC.Base.importData(q,p.imgs,'merge');
    return {n:RC.Base.count(),s1:st1,s2:st2,fix:RC.Base.get(q[0].id).fix};
  });
  ok(r.n===3&&r.s1.added===0&&r.s1.same===2&&r.s2.updated===1&&r.fix==='Новое решение','10) повтор без дублей, свежая правка обновляет');
  // заменить
  r=await page.evaluate(async()=>{ const p=await RC.BaseXfer.fromBytes(RC.BaseXfer.last.bytes); await RC.Base.importData(p.recs,p.imgs,'replace'); return RC.Base.count(); });
  ok(r===2,'11) «Заменить всю базу» → 2');
  // из полной резервной копии (kv.json)
  r=await page.evaluate(async()=>{
    const X=RC.BaseXfer, enc=s=>new TextEncoder().encode(s);
    const z=X.zip([{name:'manifest.json',data:enc(JSON.stringify({format:'rci02-backup',schema:1,created:'2026-11-01T00:00:00Z'}))},{name:'db/kv.json',data:enc(JSON.stringify([{k:'base_v1',v:[{id:'zz1',err:'Из резервной копии',date:'2026-09-09',upd:1}]},{k:'other',v:1}]))}]);
    const p=await X.fromBytes(z); const st=await RC.Base.importData(p.recs,p.imgs,'merge'); return {from:p.from,add:st.added,n:RC.Base.count()};
  });
  ok(r.from==='backup'&&r.add===1&&r.n===3,'12) база берётся из полной резервной копии');
  // чужой файл
  r=await page.evaluate(async()=>{ try{ await RC.BaseXfer.fromBytes(RC.BaseXfer.zip([{name:'manifest.json',data:new TextEncoder().encode('{"format":"x"}')}])); return 'no'; }catch(e){ return String(e.message); } });
  ok(/не файл базы/.test(r),'13) чужой zip отклоняется');
  // выборка + без фото
  await page.evaluate(()=>{ RC.Base.state.q='резервной'; RC.go('base'); }); await sleep(300);
  await page.click('#b-xfer'); await sleep(200);
  ok(await page.$('#bx-part')!==null,'14) опция «только текущая выборка»');
  await page.check('#bx-part'); const dl2=page.waitForEvent('download'); await page.click('[data-x=save]'); await sleep(400); await dl2.catch(()=>null);
  r=await page.evaluate(()=>RC.BaseXfer.last.count); ok(r===1,'15) экспорт выборки: '+r);
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
