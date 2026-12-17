// «📣 Было в канале» в других разделах и в ИИ-чате
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:390,height:800}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(800);
  // Где что: K75 нет в канале? берём обозначение, которое встречается: ищем любое
  await page.evaluate(()=>{ RC.Where.open('+PP-K75'); }); await sleep(500);
  let r=await page.evaluate(()=>({tab:RC.S.tab, blk:!!document.querySelector('.tgblk')}));
  console.log('   где что K75:',JSON.stringify(r));
  await page.evaluate(()=>{ const it=RC.LOC.items.find(x=>x.i==='M1'||x.i==='B1'); RC.Where.open(it.id); }); await sleep(500);
  r=await page.evaluate(()=>({blk:!!document.querySelector('.tgblk'),t:(document.querySelector('.tgblk')||{}).textContent||''}));
  ok(r.blk,'1) «Где что»: карточка «📣 В канале про …» '+r.t.slice(0,90));
  if (r.blk) { await page.click('.tgblk-i'); await sleep(400); ok(await page.evaluate(()=>RC.S.tab==='tg'&&document.querySelectorAll('.tgm').length>0),'1) нажатие открывает разговор в «Случаях»'); await page.evaluate(()=>RC.onBack()); }
  // Справочник ошибок: «энкодер»
  await page.evaluate(()=>{ RC.ErrorsBuiltin.state.q='энкодер'; RC.Errors.state.src='builtin'; RC.go('errs'); }); await sleep(500);
  r=await page.evaluate(()=>({blk:!!document.querySelector('.tgblk'),t:(document.querySelector('.tgblk')||{}).textContent||''}));
  ok(r.blk&&/энкодер/i.test(r.t),'2) справочник ошибок: «Было в канале» '+r.t.slice(0,80));
  await page.click('.tgblk [data-tgq]'); await sleep(400);
  ok(await page.evaluate(()=>RC.S.tab==='tg'&&RC.TG.state.q==='энкодер'&&document.querySelectorAll('.tgc').length>0),'2) «Все случаи →» открывает поиск в «Случаях»');
  // выключатель
  await page.evaluate(()=>{ RC.S.settings.tgInApp=false; RC.go('errs'); }); await sleep(300);
  ok(await page.evaluate(()=>!document.querySelector('.tgblk')),'3) выключатель «Карточка Было в канале» скрывает блок');
  await page.evaluate(()=>{ RC.S.settings.tgInApp=true; });
  // контекст для ИИ
  const ctx=await page.evaluate(()=>RC.TG.aiContext('энкодер ошибка на станке'));
  ok(/ЖУРНАЛ НЕПОЛАДОК/.test(ctx)&&/СЛУЧАЙ /.test(ctx)&&ctx.length<20000,'4) контекст для ИИ-чата: '+ctx.length+' символов');
  await page.evaluate(()=>{ RC.S.settings.tgToAI=false; });
  ok(await page.evaluate(()=>RC.TG.aiContext('энкодер ошибка')==='') ,'4) выключатель «Передавать ИИ…»');
  // настройки
  await page.evaluate(()=>RC.go('set')); await sleep(400);
  ok(await page.evaluate(()=>!!document.getElementById('t-tgchat')&&!!document.getElementById('t-tgai')&&!!document.getElementById('t-tgapp')),'5) три переключателя в настройках');
  ok(!errs.length,'6) ошибок JS нет '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
