// 1.68.1 / 1.69.0: «🧪 Тест: самый быстрый рабочий ИИ» — проверка ИИ перед ответом, выбор самого быстрого, переход на следующий при зависании/ошибке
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
    const KEYS={gemini:1,groq:1,cerebras:1,mistral:1}; RC.getKey=p=>KEYS[p]?'k':''; RC.ensureConsent=()=>Promise.resolve(true);
    const st=RC.S.settings; st.provider='gemini'; st.model.gemini='g-model'; st.model.groq='q-model'; st.model.cerebras='c-model'; st.model.mistral='slow-model'; st.agent=false; st.quickAnswers=false; st.planner=false; st.probeWaitMs=1500;
    window.__log=[];
    RC.AI.generate=o=>{ const t=(o.messages[o.messages.length-1]||{}).text||''; const ping=/Проверка связи/.test(t); window.__log.push((ping?'ping ':'ask ')+o.provider+'@'+Date.now());
      let rej; const pr=new Promise((res,rj)=>{ rej=rj;
        if(ping){ if(o.provider==='mistral') setTimeout(()=>res({text:'ОК'}),9000); else if(o.provider==='groq') setTimeout(()=>res({text:'ОК'}),100); else if(o.provider==='gemini') setTimeout(()=>res({text:'ОК'}),500); else setTimeout(()=>rj(Object.assign(new Error('лимит'),{kind:'rate'})),50); }
        else { if(o.provider==='gemini') setTimeout(()=>res({text:'Ответ от gemini [стр. 1]'}),200); /* groq зависает */ }
      });
      return {promise:pr,cancel(){ rej(new Error('cancelled')); }}; };
    window.__toasts=[]; const t0=RC.toast; RC.toast=(t,ms)=>{window.__toasts.push(t); t0(t,ms);};
  });
  let r=await page.evaluate(async()=>{ RC.go('chat'); await new Promise(r=>setTimeout(r,600)); const s=document.getElementById('c-route'); const has=[].some.call(s.options,o=>o.value==='probe'); s.value='probe'; s.onchange(); await new Promise(r=>setTimeout(r,200)); return {has, hint:/🧪 Тест/.test(document.body.textContent)}; });
  ok(r.has&&r.hint,'1) в «Как выбирать ИИ» есть «🧪 Тест: самый быстрый рабочий ИИ», подсказка показана');
  r=await page.evaluate(async()=>{ window.__t0=Date.now(); document.getElementById('c-in').value='Почему не включается K36?'; document.getElementById('c-send').click();
    for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,250)); const m=document.querySelectorAll('.msg.ai'); if(m.length&&/gemini/.test(m[m.length-1].textContent)) break; }
    const m=document.querySelectorAll('.msg.ai'), last=m[m.length-1]; const ag=window.__log.find(x=>/^ask groq/.test(x)); return {dt:ag?(+ag.split('@')[1]-window.__t0):1e9, nu:document.querySelectorAll('.msg.user').length, log:window.__log.map(x=>x.split('@')[0]).join(', '), txt:last?last.textContent:'', toasts:window.__toasts.join(' | ')}; });
  ok(/ping gemini/.test(r.log)&&/ping groq/.test(r.log)&&/ping cerebras/.test(r.log),'2) перед ответом проверены все ИИ с ключами: '+r.log);
  ok(r.log.indexOf('ask groq')>=0&&r.log.indexOf('ask groq')<r.log.indexOf('ask gemini'),'3) вопрос ушёл самому быстрому (groq), после зависания — следующему (gemini)');
  ok(/Ответ от gemini/.test(r.txt),'4) ответ получен от gemini');
  ok(/завис/.test(r.toasts)&&/перехожу/.test(r.toasts),'5) сообщение о переходе: '+r.toasts.slice(0,160));
  ok(r.dt<3000,'6b) медленный ИИ (9 с на проверку) не задерживает: вопрос ушёл через '+r.dt+' мс');
  ok(r.nu===1,'6a) вопрос в беседе один, без дублей: '+r.nu);
  ok(!/ask cerebras/.test(r.log),'6) не ответивший на проверку ИИ (cerebras) вопрос не получил');
  ok(!errs.length,'7) без ошибок JS: '+errs.slice(0,3).join(' | '));
  await br.close(); srv.close(); console.log(fails?('FAILED: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
