// 1.32.0: пароль на запуск; «Электрика»: новые схемы, реверс, PTC, диагностика, напряжения, поиск, масштаб
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const url=`http://127.0.0.1:${srv.address().port}/`;
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(url); await sleep(900);
  let r=await page.evaluate(()=>({lk:document.documentElement.classList.contains('lk-on'),scr:!!document.getElementById('applock')&&!document.getElementById('applock').hidden}));
  ok(!r.lk&&!r.scr,'1) без пароля — приложение открыто сразу');
  // настройки: карточка пароля
  await page.evaluate(()=>RC.go('set')); await sleep(300);
  ok(await page.$('#lk-set')!==null,'2) Настройки: «Установить пароль»');
  await page.evaluate(()=>document.getElementById('lk-set').closest('details').open=true); await page.click('#lk-set'); await sleep(200);
  await page.fill('#lk-p1','1234'); await page.fill('#lk-p2','1235'); await page.click('#lk-ok'); await sleep(150);
  ok(/не совпадают/.test(await page.textContent('#lk-err')),'3) проверка совпадения PIN');
  await page.fill('#lk-p2','1234'); await page.fill('#lk-h','год'); await page.click('#lk-ok'); await sleep(900);
  r=await page.evaluate(()=>RC.DB.kvGet('applock',null)); 
  ok(r&&r.hash&&r.hash.length===64&&!JSON.stringify(r).includes('1234'),'4) сохранён только хэш (без самого PIN)');
  // перезапуск
  await page.reload(); await sleep(1200);
  r=await page.evaluate(()=>({lk:document.documentElement.classList.contains('lk-on'),scr:!document.getElementById('applock').hidden,vis:getComputedStyle(document.getElementById('app')).visibility}));
  ok(r.lk&&r.scr&&r.vis==='hidden','5) после перезапуска — экран PIN, содержимое скрыто');
  await page.screenshot({path:'/tmp/claude-0/shots/lock_'+sch+'.png'});
  for (const k of ['9','9','9','9']) await page.click('.lk-pad [data-k="'+k+'"]');
  await page.click('.lk-go'); await sleep(400);
  ok(/Неверно/.test(await page.textContent('#lk-msg')),'6) неверный PIN отклонён');
  await page.click('#lk-hint'); ok(/год/.test(await page.textContent('#lk-msg')),'7) подсказка');
  await page.click('.lk-pad [data-k="C"]');
  for (const k of ['1','2','3','4']) await page.click('.lk-pad [data-k="'+k+'"]');
  await page.click('.lk-go'); await sleep(500);
  r=await page.evaluate(()=>({lk:document.documentElement.classList.contains('lk-on'),locked:RC.Lock.locked}));
  ok(!r.lk&&!r.locked,'8) верный PIN — приложение открыто');
  // защита от подбора
  await page.evaluate(()=>RC.Lock.lock()); await sleep(100);
  for (let i=0;i<5;i++){ await page.fill('#lk-in','0000'); await page.click('.lk-go'); await sleep(250); }
  ok(/Подождите/.test(await page.textContent('#lk-msg')),'9) после 5 ошибок — пауза');
  await page.evaluate(()=>{ RC.DB.kvSet('applock_fail',{n:0,until:0}); RC.Lock.unlock(); return RC.Lock.clear(); }); await sleep(200);
  // --- Электрика
  await page.evaluate(()=>{RC.Mach.state.mode='el';RC.MachEl.open('pf');RC.go('mach');}); await sleep(300);
  r=await page.evaluate(()=>document.querySelectorAll('#mel-d option').length); ok(r===14,'10) 14 схем в «Электрике»');
  await page.click('#mel-svg [data-e=FWD] .hit'); await sleep(100);
  r=await page.evaluate(()=>{const m=document.querySelector('#mel-svg [data-e=M7]');return {en:m.classList.contains('en1'),rev:m.classList.contains('rev'),k1:document.querySelector('#mel-svg [data-e=K1c]').classList.contains('en1')}});
  ok(r.en&&!r.rev&&r.k1,'11) OUT3 → K1 → M7 вперёд');
  await page.click('#mel-svg [data-e=REV] .hit'); await sleep(100);
  r=await page.evaluate(()=>{const m=document.querySelector('#mel-svg [data-e=M7]');return {en:m.classList.contains('en1'),rev:m.classList.contains('rev'),fwd:RC.MachEl.state.st['pf:FWD']}});
  ok(r.en&&r.rev&&r.fwd===0,'12) OUT4 → K2 → M7 назад, «вперёд» снят (блокировка)');
  await page.click('#mel-svg [data-e=PTC1]'); await sleep(100);
  r=await page.evaluate(()=>({m:document.querySelector('#mel-svg [data-e=M7]').classList.contains('en1'),k2:document.querySelector('#mel-svg [data-e=K2c]').classList.contains('en1')}));
  ok(!r.m&&!r.k2,'13) перегрев PTC1 → K2 отпал, M7 стоит');
  // диагностика
  await page.click('[data-me=dgo][data-v="0"]'); await sleep(100);
  r=await page.evaluate(()=>document.querySelectorAll('#mel-svg .hl').length); ok(r>=1,'14) диагностика: элемент подсвечен ('+r+')');
  await page.click('[data-me=dy]'); await sleep(80); await page.click('[data-me=dn]'); await sleep(80);
  r=await page.textContent('#mel-diag'); ok(/Перегрев/.test(r),'15) ветвление да/нет → вывод «перегрев»');
  await page.click('[data-me=dback]'); await sleep(80); ok(/перегрет/.test(await page.textContent('#mel-diag')),'16) «Назад» в дереве');
  // смазка
  await page.selectOption('#mel-d','lub'); await sleep(200);
  r=await page.evaluate(()=>document.querySelector('#mel-svg [data-e=M12R]').classList.contains('en1'));
  await page.click('#mel-svg [data-e=PTC2]'); await sleep(100);
  let r2=await page.evaluate(()=>({l:document.querySelector('#mel-svg [data-e=M12L]').classList.contains('en1'),r:document.querySelector('#mel-svg [data-e=M12R]').classList.contains('en1')}));
  ok(r&&!r2.l&&!r2.r,'17) смазка: перегрев M12L отключает оба двигателя');
  // напряжения
  await page.selectOption('#mel-d','drv'); await sleep(200);
  await page.click('[data-me=volt]'); await sleep(100);
  r=await page.evaluate(()=>({leg:document.querySelectorAll('#mel-leg .vtag').length,v:document.querySelectorAll('#mel-svg .ew.v-dc600').length,a:document.querySelectorAll('#mel-svg .ew.v-ac400').length}));
  ok(r.leg>=2&&r.v>0&&r.a>0,'18) слой напряжений: легенда '+r.leg+', 400 В AC и 600 В DC');
  await page.click('[data-me=zp]'); await sleep(80);
  r=await page.evaluate(()=>document.getElementById('mel-svg').style.width); ok(r==='125%','19) масштаб 125%');
  await page.click('[data-me=zm]');
  await page.click('[data-me=dnext]'); await sleep(150);
  r=await page.evaluate(()=>({d:RC.MachEl.state.d,v:document.getElementById('mel-d').value}));
  ok(r.d==='p24'&&r.v==='p24','19b) стрелка ▶ — следующая схема в списке');
  await page.screenshot({path:'/tmp/claude-0/shots/pick_'+sch+'.png'});
  // поиск по схемам
  await page.fill('#mel-q','Q04'); await sleep(100);
  r=await page.evaluate(()=>document.querySelectorAll('#mel-qr [data-me=qgo]').length); ok(r>=2,'20) поиск Q04 по всем схемам: '+r);
  await page.click('#mel-qr [data-me=qgo]'); await sleep(250);
  r=await page.evaluate(()=>({sel:RC.MachEl.state.sel,info:!!document.querySelector('#mel-info .mel-info')})); ok(r.sel==='Q04'&&r.info,'21) переход к найденному элементу');
  r=await page.evaluate(()=>document.querySelectorAll('#mel-info [data-me=sel]').length); ok(r>=1,'22) карточка: связи «откуда / куда» ('+r+')');
  await page.screenshot({path:'/tmp/claude-0/shots/el57_'+sch+'.png',fullPage:false});
  // все схемы без горизонтальной прокрутки страницы
  for (const d of ['ov','drv','p24','estop','pf','lub','bcu','hand','net']) { await page.evaluate(d=>{RC.MachEl.open(d);RC.go('mach',true);},d); await sleep(120); }
  r=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1); ok(r,'23) без горизонтальной прокрутки');
  ok(errs.length===0,'24) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILED '+fails:'ALL OK'); process.exit(fails?1:0);
})();
