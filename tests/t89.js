// 1.70.0: Настройки → «Провайдер ИИ» → «🧪 Самый быстрый рабочий ИИ» — режим «Тест» во всех беседах
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>{
    RC.S.docs.push({id:'d1',name:'Схема',status:'ready',pages:1,kind:'pdf'});
    RC.S.searchers.d1=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text:'Contactor K36 brake motor supply 24V',title:''}]});
    const KEYS={gemini:1,groq:1,custom:1}; RC.getKey=p=>KEYS[p]?'k':''; RC.ensureConsent=()=>Promise.resolve(true);
    const st=RC.S.settings; st.provider='custom'; st.model.gemini='g-model'; st.model.groq='q-model'; st.model.custom='qwen2.5:3b'; st.agent=false; st.quickAnswers=false; st.planner=false;
    window.__log=[];
    RC.AI.generate=o=>{ const t=(o.messages[o.messages.length-1]||{}).text||''; const ping=/Проверка связи/.test(t); window.__log.push((ping?'ping ':'ask ')+o.provider);
      const pr=new Promise(res=>{ if(ping) setTimeout(()=>res({text:'ОК'}),o.provider==='gemini'?80:o.provider==='custom'?6000:400); else setTimeout(()=>res({text:'Ответ от '+o.provider+' [стр. 1]'}),150); });
      return {promise:pr,cancel(){}}; };
  });
  // 1) настройки: пункт в «Провайдер ИИ»
  let r=await page.evaluate(async()=>{ RC.go('set'); await new Promise(r=>setTimeout(r,500)); const s=document.getElementById('p-sel'); const has=s&&s.options[0].value==='__probe'; s.value='__probe'; s.onchange(); await new Promise(r=>setTimeout(r,500));
    const s2=document.getElementById('p-sel'); return {has, sel:s2.value, on:RC.S.settings.probeAll, card:/Участвуют \(3\)/.test(document.body.textContent), sel2:!!document.getElementById('p-sel2'), prov:RC.S.settings.provider}; });
  ok(r.has&&r.sel==='__probe'&&r.on,'1) «Провайдер ИИ» → «🧪 Самый быстрый рабочий ИИ» выбран и сохранён');
  ok(r.card&&r.sel2&&r.prov==='custom','2) пояснение, список участвующих ИИ (3) и выбор ИИ для настройки ключа; свой сервер не сброшен');
  // 3) чат: беседа без ручного выбора — режим «Тест», вопрос — самому быстрому
  r=await page.evaluate(async()=>{ RC.go('chat'); await new Promise(r=>setTimeout(r,600)); const rv=document.getElementById('c-route').value;
    document.getElementById('c-in').value='Почему не включается K36?'; document.getElementById('c-send').click();
    for(let i=0;i<30;i++){ await new Promise(r=>setTimeout(r,200)); if(window.__log.some(x=>/^ask/.test(x))) break; }
    await new Promise(r=>setTimeout(r,600)); return {rv, log:window.__log.join(', ')}; });
  ok(r.rv==='probe','3) в чате «Как выбирать ИИ» = «🧪 Тест»: '+r.rv);
  ok(/ping gemini/.test(r.log)&&/ping groq/.test(r.log)&&/ping custom/.test(r.log)&&/ask gemini/.test(r.log)&&!/ask custom/.test(r.log),'4) проверены все, вопрос получил самый быстрый (gemini), медленный локальный — нет: '+r.log);
  // 5) ручной выбор в беседе важнее
  r=await page.evaluate(async()=>{ const s=document.getElementById('c-route'); s.value='one'; s.onchange(); await new Promise(r=>setTimeout(r,200)); return document.getElementById('c-route').value; });
  ok(r==='one','5) выбранный в беседе вручную способ сохраняется: '+r);
  // 6) выключение
  r=await page.evaluate(async()=>{ RC.go('set'); await new Promise(r=>setTimeout(r,500)); const s=document.getElementById('p-sel'); s.value='groq'; s.onchange(); await new Promise(r=>setTimeout(r,400)); return [RC.S.settings.probeAll,RC.S.settings.provider]; });
  ok(r[0]===false&&r[1]==='groq','6) выбор обычного провайдера выключает режим: '+r.join(','));
  // 8) ИИ-чат: список «ИИ» в шапке беседы
  r=await page.evaluate(async()=>{ RC.go('chat'); await new Promise(r=>setTimeout(r,600)); const p=document.getElementById('c-prov'); const has=p.options[0].value==='__probe';
    p.value='__probe'; p.onchange(); await new Promise(r=>setTimeout(r,300));
    const a=[document.getElementById('c-prov').value, document.getElementById('c-route').value, !document.getElementById('c-model')];
    const p2=document.getElementById('c-prov'); p2.value='gemini'; p2.onchange(); await new Promise(r=>setTimeout(r,300));
    return {has, a, b:[document.getElementById('c-prov').value, document.getElementById('c-route').value, !!document.getElementById('c-model')]}; });
  ok(r.has&&r.a[0]==='__probe'&&r.a[1]==='probe'&&r.a[2],'8) в шапке чата «ИИ» → «🧪 Самый быстрый рабочий ИИ» включает режим для беседы: '+r.a.join(','));
  ok(r.b[0]==='gemini'&&r.b[1]==='one'&&r.b[2],'9) выбор конкретного ИИ в шапке возвращает «Один ИИ»: '+r.b.join(','));
  // 10) все способы есть в обоих списках
  r=await page.evaluate(async()=>{ const c=[...document.getElementById('c-prov').options].map(o=>o.value).filter(v=>v.indexOf('__')===0);
    const p=document.getElementById('c-prov'); p.value='__race'; p.onchange(); await new Promise(r=>setTimeout(r,300)); const cr=document.getElementById('c-route').value;
    RC.go('set'); await new Promise(r=>setTimeout(r,500)); const s=document.getElementById('p-sel'); const o=[...s.options].map(o=>o.value).filter(v=>v.indexOf('__')===0);
    s.value='__auto'; s.onchange(); await new Promise(r=>setTimeout(r,400)); return {c:c.join(','), o:o.join(','), cr, dr:RC.S.settings.defRoute, card:/Авто: любой работающий ИИ\./.test(document.body.textContent)}; });
  ok(r.c==='__probe,__auto,__race,__multi'&&r.o===r.c,'10) в обоих списках: Тест, Авто, Гонка, Совет: '+r.c);
  ok(r.cr==='race'&&r.dr==='auto'&&r.card,'11) выбор «Гонка» в чате и «Авто» в настройках работают: '+r.cr+', '+r.dr);
  // 12) беседа «Через приложения ИИ» (Claude) + выбран способ «Гонка»/«Тест» → вопрос уходит ИИ по ключу, а не в приложение Claude
  r=await page.evaluate(async()=>{ RC.S.settings.defRoute=''; RC.S.settings.probeAll=false; RC.go('chat'); await new Promise(r=>setTimeout(r,500));
    const p=document.getElementById('c-prov'); p.value='manual'; p.onchange(); await new Promise(r=>setTimeout(r,300));
    let man=0; RC.manualExchange=o=>{man++;return{promise:new Promise(()=>{}),cancel(){}};}; RC.native.launchApp=()=>{man+=100;};
    const out=[];
    for(const rt of ['race','probe','auto']){ const s=document.getElementById('c-route'); s.value=rt; s.onchange(); await new Promise(r=>setTimeout(r,300)); window.__log=[]; man=0;
      document.getElementById('c-in').value='K36 '+rt; document.getElementById('c-send').click(); await new Promise(r=>setTimeout(r,2500)); RC.closeModal&&RC.closeModal();
      out.push(rt+':'+window.__log.filter(x=>/^ask/.test(x)).join('+')+':man'+man); }
    return out; });
  ok(r.every(x=>/:ask (gemini|groq)/.test(x)&&/:man0$/.test(x)),'12) при «Через приложения» способы Гонка/Тест/Авто отправляют вопрос ИИ по ключу, приложение Claude не открывается: '+r.join(' | '));
  ok(!errs.length,'7) без ошибок JS: '+errs.slice(0,3).join(' | '));
  await br.close(); srv.close(); console.log(fails?('FAILED: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
