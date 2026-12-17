// 1.30.0: «🗄 База» и нижнее меню «☰ Ещё»
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,740,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const page=await (await br.newContext({viewport:{width:w,height:h},colorScheme:sch})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // меню
  let r=await page.evaluate(()=>({vis:[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()),fit:[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).every(b=>b.scrollWidth<=b.clientWidth+1)}));
  ok(r.vis.length===6&&/Ещё/.test(r.vis[5])&&r.fit,'1) в меню 5 разделов + «☰ Ещё», подписи помещаются: '+r.vis.join(' | '));
  await page.click('#tab-more'); await sleep(200);
  r=await page.evaluate(()=>document.querySelectorAll('.navtile').length);
  ok(r===20,'2) «Ещё» показывает все 20 разделов плиткой');
  await page.click('.navtile[data-nt=mach]'); await sleep(300);
  r=await page.evaluate(()=>({tab:RC.S.tab,more:document.getElementById('tab-more').textContent,on:document.getElementById('tab-more').classList.contains('on')}));
  ok(r.tab==='mach'&&/Станок/.test(r.more)&&r.on,'3) раздел не из меню открыт, кнопка «Ещё» показывает его: '+r.more);
  // настройка закреплённых
  await page.click('#tab-more'); await sleep(200); await page.click('#nav-edit'); await sleep(200);
  await page.click('.navtile[data-nt=errs]'); await sleep(200);
  r=await page.evaluate(()=>RC.S.settings.navPins.join(','));
  ok(/errs/.test(r),'4) «✏️ Настроить»: «Ошибки» закреплены: '+r);
  await page.click('.navtile[data-nt=mach]'); await sleep(200);
  r=await page.evaluate(()=>RC.Nav.pins().length);
  ok(r===6,'4) больше 6 закрепить нельзя (осталось 6)');
  await page.click('#nav-def'); await sleep(200); await page.evaluate(()=>RC.closeModal());
  // База: пусто → новая запись
  await page.evaluate(()=>RC.go('base')); await sleep(300);
  ok(/Записей: 0/.test(await page.textContent('#view')),'5) «База»: пустая, с подсказкой');
  await page.click('#b-new'); await sleep(200);
  await page.click('#b-save'); await sleep(300);
  ok(await page.$('#b-err')!==null,'6) без «Ошибки» не сохраняется');
  await page.fill('#b-err','Ошибка 0261 ANA MOTOR SURUCUSU: HAZIR DEGIL, станок не запускается');
  await page.fill('#b-cause','Обрыв провода термистора главного двигателя');
  await page.fill('#b-fix','Восстановили провод термистора, обжали клемму');
  await page.fill('#b-mach','12'); await page.fill('#b-date','2026-11-10');
  await page.click('#b-save'); await sleep(400);
  r=await page.evaluate(()=>({n:RC.Base.count(),t:document.querySelector('.brec').textContent}));
  ok(r.n===1&&/термистор/.test(r.t)&&/станок 12/.test(r.t)&&/10\.11\.2026/.test(r.t),'7) запись сохранена и показана (раскрыта после сохранения): '+r.t.slice(0,100));
  // свёрнутые записи
  await page.evaluate(()=>{RC.Base.state.focus=null; RC.go('base');}); await sleep(200);
  r=await page.evaluate(()=>{const c=document.querySelector('.brec');return {open:c.classList.contains('open'),cause:!!c.querySelector('.bsec-cause'),err:!!c.querySelector('.bsec-err'),hint:(c.querySelector('.brec-more')||{}).textContent||''};});
  ok(!r.open&&r.err&&!r.cause&&/причина/.test(r.hint)&&/Показать/.test(r.hint),'7a) в списке видна только «Ошибка», остальное свёрнуто: '+r.hint);
  await page.click('.brec .brec-hd'); await sleep(200);
  r=await page.evaluate(()=>{const c=document.querySelector('.brec');return {open:c.classList.contains('open'),cause:!!c.querySelector('.bsec-cause'),fix:!!c.querySelector('.bsec-fix'),btn:!!c.querySelector('[data-b=edit]')};});
  ok(r.open&&r.cause&&r.fix&&r.btn,'7b) нажатие раскрывает причину, решение и кнопки');
  await page.click('.brec .brec-hd'); await sleep(200);
  ok(await page.evaluate(()=>!document.querySelector('.brec').classList.contains('open')),'7c) повторное нажатие сворачивает');
  await page.evaluate(()=>RC.Base.upsert({err:'Не работает энкодер, ошибка позиции главного вала',cause:'Грязь на диске',fix:'Почистили энкодер',mach:'5',date:'2026-10-02'}));
  await page.evaluate(()=>RC.Base.upsert({err:'Пускатель вентилятора гудит',fix:'Заменили катушку пускателя',mach:'7',date:'2026-09-15'}));
  // сохраняется в IndexedDB
  const stored=await page.evaluate(()=>RC.DB.kvGet('base_v1',[]).then(a=>a.length));
  ok(stored===3,'8) записи в базе данных телефона (kv base_v1): '+stored);
  // поиск в базе
  await page.evaluate(()=>RC.go('base')); await sleep(200);
  await page.fill('#b-q','пускател гудит'); await page.press('#b-q','Enter'); await sleep(300);
  r=await page.evaluate(()=>[...document.querySelectorAll('.brec')].map(x=>x.textContent.slice(0,140)));
  ok(r.length>=1&&/Пускатель/.test(r[0]),'9) поиск по базе с опечаткой: '+r[0]);
  await page.fill('#b-q',''); await page.press('#b-q','Enter'); await sleep(200);
  await page.selectOption('#b-mf','5'); await sleep(200);
  r=await page.evaluate(()=>document.querySelectorAll('.brec').length);
  ok(r===1,'9) фильтр по станку');
  await page.selectOption('#b-mf',''); await sleep(200);
  await page.click('#b-openall'); await sleep(200);
  ok(await page.evaluate(()=>[...document.querySelectorAll('.brec')].every(c=>c.classList.contains('open'))),'9a) «Раскрыть все»');
  // изменить
  await page.click('.brec [data-b=edit]'); await sleep(200);
  ok(await page.inputValue('#b-err')!=='','10) «Изменить» открывает форму с данными'); 
  ok(await page.evaluate(()=>RC.onBack()),'10) «Назад» закрывает форму'); await sleep(200);
  // интеграция: Случаи, Ошибки, Где что, ИИ
  await page.evaluate(()=>{RC.TG.query('ana motor');RC.go('tg');}); await sleep(300);
  r=await page.evaluate(()=>(document.querySelector('.bblk')||{}).textContent||'');
  ok(/В вашей базе/.test(r)&&/ANA MOTOR/.test(r),'11) «Случаи»: карточка «🗄 В вашей базе»');
  await page.evaluate(()=>{ RC.ErrorsBuiltin.state.q='энкодер'; RC.Errors.state.src='builtin'; RC.go('errs'); }); await sleep(300);
  ok(await page.evaluate(()=>!!document.querySelector('.bblk')&&/энкодер/i.test(document.querySelector('.bblk').textContent)),'11) справочник ошибок: карточка базы');
  await page.click('.bblk [data-bopen]'); await sleep(300);
  ok(await page.evaluate(()=>RC.S.tab==='base'&&!!document.querySelector('.brec.focus')),'11) нажатие открывает запись в «Базе»');
  const ctx=await page.evaluate(()=>RC.Base.aiContext('станок не запускается ana motor'));
  ok(/БАЗА РЕШЕНИЙ/.test(ctx)&&/термистор/.test(ctx),'12) для ИИ-чата: записи базы в контексте');
  const rel=await page.evaluate(()=>RC.Base.related('энкодер ошибка',3).length);
  ok(rel>=1,'12) для «Подробностей» ИИ-чата: похожие записи');
  // «В базу» из случая канала
  await page.evaluate(()=>{RC.TG.query('энкодер ошибка');RC.go('tg');}); await sleep(300);
  await page.click('.tgc [data-bnew]'); await sleep(300);
  r=await page.evaluate(()=>({tab:RC.S.tab,err:document.getElementById('b-err').value,date:document.getElementById('b-date').value}));
  ok(r.tab==='base'&&r.err.length>5&&/^\d{4}-\d\d-\d\d$/.test(r.date),'13) «➕ В базу» из случая канала: форма заполнена: '+r.err.slice(0,60)+' · '+r.date);
  await page.evaluate(()=>RC.onBack());
  // удалить
  await page.evaluate(()=>RC.go('base')); await sleep(200);
  await page.click('#b-openall'); await sleep(200);
  await page.click('.brec [data-b=del]'); await sleep(200); await page.click('#m-ok'); await sleep(300);
  ok(await page.evaluate(()=>RC.Base.count())===2,'14) удаление записи');
  await page.screenshot({path:'/tmp/shots/base_'+sch+'.png'});
  await page.click('#tab-more'); await sleep(200); await page.screenshot({path:'/tmp/shots/nav_'+sch+'.png'}); await page.evaluate(()=>RC.closeModal());
  ok(!errs.length,'15) ошибок JS нет '+errs.join('|'));
  await page.evaluate(()=>RC.DB.kvSet('base_v1',[]));
  await page.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
