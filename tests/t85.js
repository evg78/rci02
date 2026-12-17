// 1.66.0: 🏠 Главная (поиск сразу по кодам, документам, случаям; журнал проверки; по желанию при запуске) и ✅ Тренажёр из каталога кодов
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(1000);
  let r=await page.evaluate(()=>RC.S.tab);
  ok(r!=='home','1) «Главная» не навязывается при запуске (открыт «'+r+'»)');
  await page.evaluate(()=>{ const d={id:'crp',name:'7 ст - CRP',status:'ready',pages:2,kind:'pdf'}; RC.S.docs.push(d); RC.S.searchers.crp=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text:'Supply 24V',title:'Питание'},{n:2,text:'Pick regulator data transmission error 4612 regulator Lenze A34',title:'Регулятор подачи'}]}); RC.Viewer.open=o=>{window.__vo=o; return Promise.resolve();}; });
  r=await page.evaluate(async()=>{ RC.go('home'); await new Promise(r=>setTimeout(r,300)); document.getElementById('hm-q').value='04612'; document.getElementById('hm-f').dispatchEvent(new Event('submit',{cancelable:true})); await new Promise(r=>setTimeout(r,1200));
    const t=document.getElementById('hm-res').innerText; const pg=document.querySelector('#hm-docs [data-hm="page"]'); return {t, hasPg:!!pg}; });
  ok(/Коды ошибок: [1-9]/.test(r.t)&&/4612/.test(r.t),'2) «04612» находит код 4612 (ведущие нули не мешают)');
  r=await page.evaluate(async()=>{ document.getElementById('hm-q').value='regulator'; document.getElementById('hm-f').dispatchEvent(new Event('submit',{cancelable:true})); await new Promise(r=>setTimeout(r,1200));
    const pg=document.querySelector('#hm-docs [data-hm="page"]'); const t=document.getElementById('hm-docs').innerText; if(pg) pg.click(); await new Promise(r=>setTimeout(r,200)); return {t, vo:window.__vo}; });
  ok(/7 ст - CRP · стр\. 2/.test(r.t)&&r.vo&&r.vo.docId==='crp'&&r.vo.page===2,'3) на «Главной» — лучшие страницы документов, нажатие открывает лист: '+r.t.split('\n')[1]);
  r=await page.evaluate(async()=>{ RC.go('home'); await new Promise(r=>setTimeout(r,300)); document.querySelector('[data-hm="diag"]').click(); await new Promise(r=>setTimeout(r,800)); const all=await RC.Diag.all(); return {tab:RC.S.tab, n:all.length, steps:(all[0]&&all[0].steps||[]).length, title:all[0]&&all[0].title}; });
  ok(r.tab==='diag'&&r.n>=1&&r.steps===5&&/regulator/.test(r.title),'4) «Создать журнал проверки» — журнал с 5 шагами, открыт «🩺 Журнал проверок»');
  r=await page.evaluate(async()=>{ RC.go('home'); await new Promise(r=>setTimeout(r,300)); const c=document.getElementById('hm-start'); c.checked=true; c.onchange(); return RC.S.settings.homeStart; });
  ok(r===true,'5) настройка «открывать при запуске»');
  // тренажёр
  r=await page.evaluate(async()=>{ RC.go('quiz'); await new Promise(r=>setTimeout(r,300)); const q=document.querySelector('#view h3').textContent; const n=document.querySelectorAll('.qz-a').length; const c=RC.Home.quiz.cur;
    document.querySelectorAll('.qz-a')[c.right].click(); await new Promise(r=>setTimeout(r,200)); const after=document.getElementById('view').innerText;
    return {q,n,after,ok:RC.Home.quiz.ok,ans:RC.Home.quiz.n,isCode:!!c.e}; });
  ok(r.n===4&&r.isCode&&/код|Какой код/.test(r.q),'6) «Тренажёр»: вопрос из каталога кодов, 4 варианта: «'+r.q.slice(0,70)+'»');
  ok(r.ok===1&&/✅ Верно/.test(r.after)&&/Открыть в «Кодах ошибок»/.test(r.after),'7) ответ проверяется, есть пояснение и переход к коду');
  r=await page.evaluate(async()=>{ let good=0; for(let i=0;i<40;i++){ const q=RC.Home.codeQuestion('all'); if(q&&q.opts.length===4&&new Set(q.opts).size===4&&q.opts[q.right]===(q.rev?q.e.code:q.e.ru)) good++; } return good; });
  ok(r===40,'8) 40 случайных вопросов: варианты разные, правильный на своём месте');
  r=await page.evaluate(async()=>{ document.querySelector('[data-qm="basics"]').click(); await new Promise(r=>setTimeout(r,200)); return document.querySelector('#view h3').textContent; });
  ok(/каталоге другой модели|NC|шкафу|анимация|измерения/.test(r),'9) режим «Основы и безопасность»');
  r=await page.evaluate(async()=>{ const more=[...document.querySelectorAll('#tabs button')].pop(); more.click(); await new Promise(r=>setTimeout(r,300)); const inp=document.getElementById('nav-filter'); inp.value='тест'; inp.oninput(); return [...document.querySelectorAll('[data-nt]')].filter(b=>b.style.display!=='none').map(b=>b.getAttribute('data-nt')); });
  ok(r.indexOf('quiz')>=0,'10) в «☰ Ещё» есть «Главная» и «Тренажёр», находятся поиском разделов');
  ok(!errs.length,'11) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await br.close(); srv.close();
  console.log(fails?('FAILS: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
