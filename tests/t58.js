// 1.33.0: терминал с реальными сообщениями, пульт, связи между схемами
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,800,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>{RC.Mach.state.mode='el';RC.MachEl.open('ov');RC.go('mach');}); await sleep(300);
  const codes=()=>page.evaluate(()=>RC.MachEl.activeMsgs().map(m=>m.c));
  const st=()=>page.textContent('.hmi-st');
  let r=await codes(); ok(r.length===0&&/ГОТОВ/.test(await st()),'1) исходно: сообщений нет, «ГОТОВ» ('+await st()+')');
  await page.screenshot({path:'/tmp/claude-0/shots/hmi0_'+sch+'.png'});
  // Q01
  await page.click('#mel-svg [data-e=Q01] .hit'); await sleep(150);
  r=await codes(); ok(r.includes(281)&&!r.includes(8606),'2) Q01 выкл → 281 (без 8606): '+r);
  r=await page.evaluate(()=>RC.MachEl.solveFor('p24').en['SUP4']); ok(r===false||r===undefined,'3) связь схем: без Q01 нет 600 В → SUP4 на схеме «24 В» обесточен');
  await page.click('#mel-svg [data-e=Q01] .hit'); await sleep(100);
  // Q03 → 8607 + 152
  await page.click('#mel-svg [data-e=Q03] .hit'); await sleep(150);
  r=await codes(); ok(r.includes(8607)&&r.includes(152),'4) Q03 выкл → 8607 и 152: '+r);
  await page.click('.hmi-m'); await sleep(100);
  r=await page.textContent('.hmi-l'); ok(/Почему/.test(r)&&/SUP3/.test(r)&&/Устранение|Описание/.test(r),'5) раскрытое сообщение: «Почему» + каталог');
  await page.screenshot({path:'/tmp/claude-0/shots/hmi1_'+sch+'.png'});
  await page.click('#mel-svg [data-e=Q03] .hit'); await sleep(100);
  // пульт: аварийный стоп
  await page.click('[data-me=pk][data-v=mon]'); await sleep(100);
  ok(/МОТОР ВКЛ/.test(await st()),'6) «ПУСК МОТОРА» → мотор вкл');
  await page.click('[data-me=pk][data-v=run]'); await sleep(100);
  ok(/РАБОТАЕТ/.test(await st()),'7) «ПУСК (ХОД)» → РАБОТАЕТ');
  await page.click('[data-me=pk][data-v=es]'); await sleep(150);
  r=await codes(); ok(r.includes(10)&&r.includes(32)&&/АВАРИЙНЫЙ/.test(await st()),'8) аварийный стоп → 10, 32; станок остановлен: '+r);
  r=await page.evaluate(()=>RC.MachEl.solveFor('drv').pass['K1']); ok(r===false,'9) связь: стоп → K37 → K1 разомкнут на схеме привода');
  await page.click('[data-me=pk][data-v=run]'); await sleep(100);
  ok(!/РАБОТАЕТ/.test(await st()),'10) пуск при стопе запрещён');
  await page.click('[data-me=pk][data-v=es]'); await sleep(150);
  // разыскание + PTC
  await page.selectOption('#mel-d','pf'); await sleep(200);
  await page.click('[data-me=pk][data-v=pff]'); await sleep(150);
  r=await page.evaluate(()=>({m:document.querySelector('#mel-svg [data-e=M7]').classList.contains('spin'),c:RC.MachEl.activeMsgs().map(m=>m.c)}));
  ok(r.m&&r.c.includes(4),'11) «РАЗЫСК. ВПЕРЁД» → M7 крутится, сообщение 4');
  await page.click('#mel-svg [data-e=PTC1]'); await sleep(150);
  r=await codes(); ok(r.includes(7049),'12) PTC1 → 7049 «ПОИСК УТОЧНОЙ НИТИ: РТС РАЗОМКНУТАЯ ЦЕПЬ»');
  await page.click('#mel-svg [data-e=PTC1]');
  // BCU катушка: норма → обрыв → КЗ
  await page.selectOption('#mel-d','bcu'); await sleep(200);
  await page.click('#mel-svg [data-e=L3]'); await sleep(100); r=await codes(); let a=r.includes(383);
  await page.click('#mel-svg [data-e=L3]'); await sleep(100); r=await codes(); ok(a&&r.includes(382)&&!r.includes(383),'13) L3: обрыв → 383, КЗ → 382');
  await page.click('#mel-svg [data-e=L3]');
  // смазка: датчик
  await page.selectOption('#mel-d','lub'); await sleep(200);
  await page.click('#mel-svg [data-e=S112]'); await sleep(100); r=await codes(); ok(r.includes(6062),'14) S112 → 6062 «СМАЗКА: УРОВЕНЬ СЛИШКОМ НИЗОК»');
  await page.screenshot({path:'/tmp/claude-0/shots/hmi2_'+sch+'.png'});
  // в «Ошибки»
  await page.click('.hmi-m'); await sleep(80); await page.click('[data-me=herr]'); await sleep(400);
  r=await page.evaluate(()=>({tab:RC.S.tab,q:RC.ErrorsBuiltin.state.q})); ok(r.tab==='errs'&&r.q==='6062','15) «В Ошибках» открывает 6062');
  // сброс
  await page.evaluate(()=>{RC.go('mach');}); await sleep(300);
  await page.click('[data-me=pk][data-v=rst]'); await sleep(150);
  r=await codes(); ok(r.filter(c=>c>0).length===0,'16) «ВСЁ В НОРМУ» — сообщения ушли: '+r);
  // 1.34: жаккард при работе → останов + сообщения
  await page.selectOption('#mel-d','ov'); await sleep(200);
  await page.click('[data-me=pk][data-v=mon]'); await sleep(80); await page.click('[data-me=pk][data-v=run]'); await sleep(120);
  ok(/РАБОТАЕТ/.test(await st()),'19) станок работает');
  await page.click('#mel-svg [data-e=Q02A] .hit'); await sleep(200);
  r=await codes(); ok(r.includes(3650)&&r.includes(3621)&&!/РАБОТАЕТ/.test(await st()),'20) Q02A разомкнут при работе → 3621, 3650, станок остановлен ('+await st()+')');
  await page.click('#mel-svg [data-e=Q02A] .hit'); await sleep(100);
  // долгое нажатие → меню → КЗ двигателя → защита срабатывает
  await page.selectOption('#mel-d','pf'); await sleep(200);
  for (let k=0;k<3&&!(await page.$('.mel-menu'));k++){ try{
  await page.evaluate(()=>document.querySelector('#mel-svg [data-e=M7]').scrollIntoView({block:'center'})); await sleep(150);
  const bb=await page.locator('#mel-svg [data-e=M7] circle.er').boundingBox();
  await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await page.mouse.down(); await sleep(700); await page.mouse.up(); await sleep(150);}catch(e){await sleep(300);} }
  ok(await page.$('.mel-menu')!==null,'21) долгое нажатие → меню действий');
  await page.screenshot({path:'/tmp/claude-0/shots/menu_'+sch+'.png'});
  await page.click('[data-mo="f:short"]'); await sleep(200);
  r=await page.evaluate(()=>({q:RC.MachEl.stOf('ov','Q04'),c:RC.MachEl.activeMsgs().map(m=>m.c)}));
  ok(r.q===0&&r.c.includes(390),'22) КЗ M7 → сработала защита +PB-Q04 (и на общей схеме), сообщение 390');
  // новые схемы
  r=await page.evaluate(()=>document.querySelectorAll('#mel-d option').length); ok(r===14,'23) схем в «Электрике»: '+r);
  await page.click('[data-me=pk][data-v=rst]'); await sleep(100);
  await page.selectOption('#mel-d','kn'); await sleep(200);
  await page.click('#mel-svg [data-e=ENC]'); await sleep(150); r=await codes(); ok(r.includes(4482)&&r.includes(4480),'24) нож: энкодер → 4482 + 4480');
  await page.selectOption('#mel-d','tu'); await sleep(200);
  await page.click('#mel-svg [data-e=S42] .hit'); await sleep(150); r=await codes(); ok(r.includes(4759),'25) товарный вал: S42 «O» → 4759');
  await page.selectOption('#mel-d','pr'); await sleep(200);
  await page.click('#mel-svg [data-e=TH]'); await sleep(150); r=await codes(); ok(r.includes(4615),'26) регулятор: термистор → 4615');
  await page.selectOption('#mel-d','bs'); await sleep(200);
  await page.click('[data-me=pk][data-v=es]'); await sleep(150);
  r=await page.evaluate(()=>!!RC.MachEl.solveFor('bs').en['BL']); ok(r===false,'27) станина: аварийный стоп → Q67 отпал, навои без питания');
  await page.screenshot({path:'/tmp/claude-0/shots/bs_'+sch+'.png'});
  await page.click('[data-me=pk][data-v=rst]'); await sleep(100);
  ok(await page.evaluate(()=>document.querySelectorAll('.pb .pbi').length)===4,'28) иконки пульта — SVG');
  for (const d of ['tu','pr','kn','bs','jq']) { await page.selectOption('#mel-d',d); await sleep(150); }
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'17) без горизонтальной прокрутки');
  ok(errs.length===0,'18) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILED '+fails:'ALL OK'); process.exit(fails?1:0);
})();
