// 1.29.0: «📣 Случаи» — поиск по истории Telegram-канала
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const port=srv.address().port;
  const br=await chromium.launch({args:['--no-sandbox']});
  for (const scheme of ['light','dark']) {
  console.log('== '+scheme);
  const page=await (await br.newContext({viewport:{width:360,height:740},colorScheme:scheme})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))errs.push(m.text())});
  await page.goto(`http://127.0.0.1:${port}/`); await sleep(800);
  const tabs=await page.evaluate(()=>document.querySelectorAll('#tabs button[data-tab]').length);
  ok(tabs===20,'1) 20 разделов (вкл. «📷 Распознать», «🧠 Изучение», «🌐 В сети», «📸 Фото»), «📣 Случаи» есть: '+tabs);
  const fit=await page.evaluate(()=>[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).every(b=>b.scrollWidth<=b.clientWidth+1));
  ok(fit,'1) подписи вкладок помещаются при 360 px');
  await page.evaluate(()=>RC.go('tg')); await sleep(300);
  ok(/Случаи из канала/.test(await page.textContent('#title')),'2) заголовок вкладки');
  ok(await page.$('#tg-q')!==null&&/сообщений/.test(await page.textContent('#view')),'2) поле поиска и сводка канала');
  await page.fill('#tg-q','энкодер ошибка'); await page.press('#tg-q','Enter'); await sleep(300);
  let r=await page.evaluate(()=>({n:document.querySelectorAll('.tgc').length,first:(document.querySelector('.tgc')||{}).textContent||'',marks:document.querySelectorAll('.tgc mark').length}));
  ok(r.n>=5&&/энкодер/i.test(r.first)&&r.marks>0,'3) «энкодер ошибка» → случаи с подсветкой: '+r.n+' | '+r.first.slice(0,100));
  await page.fill('#tg-q','пускател паменят'); await page.click('#tg-go'); await sleep(300);
  r=await page.evaluate(()=>(document.querySelector('.tgc')||{}).textContent||'');
  ok(/пускат/i.test(r),'3) опечатки «пускател паменят» находят пускатели');
  await page.fill('#tg-q','ana motor 12 станок'); await page.click('#tg-go'); await sleep(300);
  r=await page.evaluate(()=>[...document.querySelectorAll('.tgc')].slice(0,3).map(c=>c.textContent).join(' || '));
  ok(/станок[^|]*12|12/.test(r)&&/ana|ана|мотор|матор/i.test(r),'3) латиница «ana motor» + номер станка: '+r.slice(0,140));
  // только с решением
  await page.check('#tg-sol'); await sleep(300);
  r=await page.evaluate(()=>[...document.querySelectorAll('.tgc')].every(c=>/есть решение/.test(c.textContent)));
  ok(r,'4) фильтр «только с решением»'); await page.uncheck('#tg-sol'); await sleep(200);
  // открыть случай
  await page.click('.tgc [data-t=open]'); await sleep(400);
  r=await page.evaluate(()=>({n:document.querySelectorAll('.tgm').length,hit:document.querySelectorAll('.tgm.hit').length,back:!!document.querySelector('[data-t=back]')}));
  ok(r.n>0&&r.hit>0&&r.back,'5) случай открыт: сообщений '+r.n+', найденных '+r.hit);
  const backed=await page.evaluate(()=>RC.onBack());
  ok(backed&&await page.evaluate(()=>document.querySelectorAll('.tgc').length>0),'5) «Назад» возвращает к результатам');
  // ссылка в Telegram
  const link=await page.evaluate(()=>RC.TG.tgLink(RC.TG.data().m[10][0]));
  ok(/^https:\/\/t\.me\/c\/\d+\/\d+$/.test(link),'6) ссылка на сообщение в Telegram: '+link);
  // ИИ без ключа
  await page.click('#tg-ai'); await sleep(300);
  ok(/Нет ИИ с ключом/.test(await page.evaluate(()=>(document.querySelector('#modal')||document.body).textContent)),'7) «Разобрать ИИ» без ключа — понятное сообщение');
  if (await page.$('#m-ok')) await page.click('#m-ok'); await sleep(200);
  // ИИ с фиктивным ответом
  await page.evaluate(()=>{ RC.getKey=()=>'k'; RC.S.settings.provider='gemini'; RC.S.settings.model=RC.S.settings.model||{}; RC.S.settings.model.gemini='gemini-test';
    window.__aiReq=null; RC.AI.generate=o=>{window.__aiReq=o; const id=RC.TG.data().m[RC.TG.state.res.cases[0].best][0]; return {promise:Promise.resolve({text:'Похоже на случай [' + id + ']: меняли пускатель.'}),cancel(){}};}; });
  await page.click('#tg-ai'); await sleep(400);
  r=await page.evaluate(()=>({req:window.__aiReq&&window.__aiReq.messages[0].text.slice(0,60),ans:(document.querySelector('.tg-ai')||{}).textContent||'',ref:document.querySelectorAll('.tg-ai a.tgref').length}));
  ok(/НОВАЯ НЕПОЛАДКА/.test(r.req)&&/Похоже на случай/.test(r.ans)&&r.ref===1,'7) ИИ получает найденные случаи, ответ со ссылкой [id]');
  await page.click('.tg-ai a.tgref'); await sleep(300);
  ok(await page.evaluate(()=>document.querySelectorAll('.tgm').length>0),'7) ссылка [id] открывает случай'); await page.evaluate(()=>RC.onBack()); await sleep(200);
  // похожие фото: хэш собственной миниатюры
  const ph=await page.evaluate(async()=>{ const H=RC.TGHASH, ids=Object.keys(H); if(!ids.length) return 'nohash'; const id=ids[5]; await RC.TG.usePhoto('tg/p'+id+'.jpg'); return {first:RC.TG.state.photo.sim[0]&&RC.TG.state.photo.sim[0].id, id:+id, n:RC.TG.state.photo.sim.length}; });
  ok(ph==='nohash'||ph.first===ph.id,'8) поиск похожих фото по хэшу находит сам снимок первым: '+JSON.stringify(ph));
  // чат: связанные случаи
  const rel=await page.evaluate(()=>RC.TG.related('ошибка энкодер на станке',3).length);
  ok(rel>=1,'9) для ИИ-чата находятся похожие случаи: '+rel);
  await page.screenshot({path:'/tmp/shots/tg_'+scheme+'.png',fullPage:false});
  ok(!errs.length,'10) ошибок JS нет '+errs.join(' | '));
  await page.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
