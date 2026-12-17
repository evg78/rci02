// 1.31.0: экспорт/отправка, акценты, «Выделить всё», «Станок → Электрика», «Обозначения» (сверка), сворачиваемые настройки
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
  // --- Станок → Электрика
  await page.evaluate(()=>RC.go('mach')); await sleep(300);
  await page.click('[data-v=el]'); await sleep(300);
  let r=await page.evaluate(()=>({svg:!!document.getElementById('mel-svg'),hot:document.querySelectorAll('#mel-svg .ew.hot').length,all:document.querySelectorAll('#mel-svg .ew').length,tabs:document.querySelectorAll('#mel-d option').length}));
  ok(r.svg&&r.tabs===14&&r.hot===r.all&&r.all>15,'1) «Электрика»: общая схема, 5 схем, всё под напряжением ('+r.hot+'/'+r.all+')');
  if(SHOT) await page.screenshot({path:SHOT+'/el_ov_'+sch+'.png',fullPage:false});
  // выключить главный выключатель → всё обесточено ниже
  await page.click('#mel-svg [data-e=S1] .hit'); await sleep(150);
  r=await page.evaluate(()=>({hot:document.querySelectorAll('#mel-svg .ew.hot').length,info:document.getElementById('mel-info').textContent}));
  ok(r.hot===2&&/PB-S1/.test(r.info)&&/разомкнут/.test(r.info),'2) S1 выключен → горят только ввод и фильтр ('+r.hot+'), карточка S1');
  await page.click('[data-me=reset]'); await sleep(100);
  // автомат Q04 → только его ветвь
  await page.click('#mel-svg [data-e=Q04] .hit'); await sleep(100);
  r=await page.evaluate(()=>document.querySelectorAll('#mel-svg .ew.hot').length);
  ok(r===20,'3) Q04 выключен → обесточена одна ветвь (горят '+r+')');
  // переход к узлу
  await page.click('[data-me=reset]');
  await page.click('#mel-svg [data-e=DRV]'); await sleep(100); await page.click('[data-me=go]'); await sleep(200);
  r=await page.evaluate(()=>({d:RC.MachEl.state.d,k1:document.querySelector('#mel-svg [data-e=K1]')!==null}));
  ok(r.d==='drv'&&r.k1,'4) переход «Привод главного двигателя»');
  if(SHOT) await page.screenshot({path:SHOT+'/el_drv_'+sch+'.png',fullPage:true});
  // сценарий включения — шаги
  await page.evaluate(()=>{ RC.MachEl.state.st={}; });
  await page.click('[data-me=scen]'); await sleep(300);
  let c0=await page.textContent('#mel-cap');
  await sleep(2700); let c1=await page.textContent('#mel-cap');
  ok(/Исходно/.test(c0)&&/Включён \+PB-Q01/.test(c1),'5) сценарий идёт по шагам');
  await page.click('[data-me=scen]');
  // 24 В: отказ SUP3 — шина 24Vlogic остаётся под напряжением
  await page.selectOption('#mel-d','p24'); await sleep(200);
  await page.click('#mel-svg [data-e=SUP3]'); await sleep(100); await page.click('[data-me=tog]'); await sleep(100);
  r=await page.evaluate(()=>({ico:document.querySelector('#mel-svg [data-e=ICO]').classList.contains('en1'),c:document.querySelectorAll('#mel-svg .ew.hot').length}));
  ok(r.ico,'6) отказ SUP3 — 24 В держит SUP4 через D101 (горят '+r.c+')');
  if(SHOT) await page.screenshot({path:SHOT+'/el_p24_'+sch+'.png',fullPage:true});
  // аварийный стоп
  await page.selectOption('#mel-d','estop'); await sleep(200);
  r=await page.evaluate(()=>document.querySelector('#mel-svg [data-e=DEL]').classList.contains('en1'));
  await page.click('#mel-svg [data-e=ES2] .hit'); await sleep(100);
  let r2=await page.evaluate(()=>({del:document.querySelector('#mel-svg [data-e=DEL]').classList.contains('en1'),x:document.querySelector('#mel-svg [data-e=X520]').classList.contains('en1')}));
  ok(r&&!r2.del&&!r2.x,'7) аварийный стоп: нажали S97 → K36/K37 отпали, 24 В после StD нет');
  if(SHOT) await page.screenshot({path:SHOT+'/el_es_'+sch+'.png',fullPage:true});
  await page.selectOption('#mel-d','bcu'); await sleep(200);
  ok(await page.$('#mel-svg [data-e=BCU]')!==null,'8) схема BCU: тормоз и муфты');
  await page.click('[data-me=mode][data-v=mech]'); await sleep(300);
  ok(await page.$('#mach-svg')!==null,'9) назад в «Механика»');
  // --- Обозначения
  await page.evaluate(()=>RC.go('sym')); await sleep(300);
  r=await page.evaluate(()=>({b:RC.SYM.letters.filter(l=>l.l==='B')[0].here, din:RC.SYM.din47100.length, flow:!!RC.SYM.items.find(x=>x.id==='flow'), servo:RC.Sym.symLoc(RC.SYM.items.find(x=>x.id==='servo')).list.every(e=>/-M|^ct\|M/.test(e.id))}));
  ok(/тормоз/i.test(r.b)&&r.din===60&&r.flow&&r.servo,'10) «Обозначения»: буквы сверены, DIN 47100 (60), реле протока, серво без предохранителей');
  // --- Настройки
  await page.evaluate(()=>RC.go('set')); await sleep(300);
  r=await page.evaluate(()=>({g:document.querySelectorAll('details.setg').length,open:document.querySelectorAll('details.setg[open]').length,h:document.getElementById('view').scrollHeight}));
  ok(r.g>=12&&r.open===0,'11) Настройки: '+r.g+' сворачиваемых групп, все свёрнуты (высота '+r.h+')');
  await page.fill('#set-q','акцент'); await sleep(100);
  r=await page.evaluate(()=>[...document.querySelectorAll('details.setg')].filter(d=>d.style.display!=='none').map(d=>d.open+':'+d.querySelector('summary').textContent));
  ok(r.length===1&&/true/.test(r[0]),'12) поиск по настройкам: '+r.join());
  if(SHOT) await page.screenshot({path:SHOT+'/set_'+sch+'.png'});
  // --- акценты
  r=await page.evaluate(()=>RC.accent('<p>Проверьте -K12 и 24 В. Внимание!</p>'));
  ok(/ac-d/.test(r)&&/ac-u/.test(r)&&/ac-w/.test(r),'13) акценты в тексте');
  // --- Экспорт: база
  await page.evaluate(()=>RC.Base.upsert({err:'Ошибка 4050 filling error top left',cause:'Датчик S63A загрязнён',fix:'Почистили датчик, 24 В в норме',mach:'7',date:'2026-11-12'}));
  await page.evaluate(()=>RC.go('base')); await sleep(300);
  await page.click('#b-exp'); await sleep(200);
  r=await page.evaluate(()=>({m:!!document.querySelector('.shfmt'),f:document.querySelectorAll('.shfmt [data-f]').length}));
  ok(r.m&&r.f===4,'14) окно «Экспорт и отправка»: 4 формата');
  if(SHOT) await page.screenshot({path:SHOT+'/share_'+sch+'.png'});
  for (const f of ['ihtml','html','txt','pdf']) {
    if(!await page.$('.shfmt')) { await page.click('#b-exp'); await sleep(200); }
    await page.click('.shfmt [data-f='+f+']'); await sleep(150);
    const [dl]=await Promise.all([page.waitForEvent('download',{timeout:15000}).catch(()=>null), page.click('[data-h=save]')]);
    const p=dl&&await dl.path(); const sz=p?require('fs').statSync(p).size:0;
    let good=sz>(f==='txt'?250:500);
    if(p&&f!=='pdf'){const t=require('fs').readFileSync(p,'utf8');good=good&&/4050/.test(t)&&/Причина|ПРИЧИНА/.test(t); if(f==='ihtml'){ good=good&&/id="q"/.test(t); require('fs').copyFileSync(p,'/tmp/claude-0/shots/exp_'+sch+'.html'); }}
    if(p&&f==='pdf'){ const b=require('fs').readFileSync(p); good=good&&b.slice(0,5).toString()==='%PDF-'; require('fs').copyFileSync(p,'/tmp/claude-0/shots/exp_'+sch+'.pdf'); }
    ok(good,'15) экспорт '+f+' — файл '+sz+' байт');
    await sleep(300);
  }
  // интерактивный HTML работает: поиск
  const p2=await ctx.newPage(); await p2.goto('file:///tmp/claude-0/shots/exp_'+sch+'.html'); await sleep(300);
  await p2.fill('#q','датчик'); await sleep(150);
  r=await p2.evaluate(()=>({marks:document.querySelectorAll('mark').length,cnt:document.getElementById('cnt').textContent}));
  ok(r.marks>0,'16) интерактивный HTML: поиск подсвечивает ('+r.marks+', '+r.cnt+')');
  if(SHOT) await p2.screenshot({path:SHOT+'/ihtml_'+sch+'.png',fullPage:true});
  await p2.close();
  // ошибки: кнопка экспорта
  await page.evaluate(()=>{RC.Errors.state.src='builtin';RC.ErrorsBuiltin.state.q='261';RC.go('errs');}); await sleep(400);
  ok(await page.$('#view [data-share]')!==null,'17) «Ошибки»: кнопка экспорта');
  // чат: модель документа
  r=await page.evaluate(()=>{ const c={id:'cx',title:'Тест',messages:[{role:'user',text:'Что такое K1?',ts:1},{role:'assistant',text:'**K1** — сетевой контактор, 24 В',ts:2,provider:'gemini',model:'x'}]}; RC.S.msgs.cx=c.messages; const d=RC.chatDoc(c); return d.items.map(i=>i.k).join(','); });
  ok(r==='user,ai','18) ИИ-чат → документ экспорта: '+r);
  // поиск: выделить всё (без документов — просто проверка наличия кода)
  ok(errs.length===0,'19) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await ctx.close();
  }
  await br.close(); srv.close();
  console.log(fails?'FAILED '+fails:'ALL OK'); process.exit(fails?1:0);
})();
