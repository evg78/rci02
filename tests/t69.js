// 1.50.0: свёрнутые прошлые вопросы в чате; «🧠 Изучение» документов папок
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // чат: 3 вопроса → 2 свёрнуты, последний открыт
  let r=await page.evaluate(async()=>{
    RC.S.docs.push({id:'dA',name:'Схема',status:'ready',pages:1,kind:'pdf'}); RC.S.searchers.dA=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text:'тест',title:''}]}); RC.setActive('dA');
    RC.go('chat'); await new Promise(r=>setTimeout(r,400));
    const key=RC.S.settings.convId, t=Date.now();
    RC.S.msgs[key]=[{id:'u1',role:'user',text:'Первый вопрос про навой',ts:t-3e6},{id:'a1',role:'assistant',text:'Ответ 1',provider:'groq',model:'x',ts:t-3e6},{id:'u2',role:'user',text:'Второй вопрос про датчик S67',ts:t-2e6},{id:'a2',role:'assistant',text:'Ответ 2 про S67',provider:'gemini',model:'y',ts:t-2e6},{id:'u3',role:'user',text:'Третий вопрос',ts:t-1e6},{id:'a3',role:'assistant',text:'Ответ 3',provider:'groq',model:'x',ts:t-1e6}];
    RC.go('chat',true); await new Promise(r=>setTimeout(r,400));
    const box=document.getElementById('c-msgs'), d=[...box.querySelectorAll('details.xg')];
    const a={n:d.length, open:d.filter(x=>x.open).length, sum:d.map(x=>x.querySelector('summary').innerText), last:!!box.querySelector('.xg-last .msg'), bar:/Вопросов в беседе: 3/.test(box.innerText)};
    const f=box.querySelector('.xg-find'); f.value='S67'; f.oninput.call(f); await new Promise(r=>setTimeout(r,500));
    a.find=[...document.querySelectorAll('#c-msgs details.xg')].map(x=>x.open+':'+x.querySelector('summary').innerText.split('\n')[1]);
    const f2=document.querySelector('#c-msgs .xg-find'); f2.value=''; f2.oninput.call(f2); await new Promise(r=>setTimeout(r,500));
    document.querySelector('#c-msgs [data-xg=open]').click(); a.all=[...document.querySelectorAll('#c-msgs details.xg')].every(x=>x.open);
    return a; });
  ok(r.n===2&&r.open===0&&r.last&&r.bar&&/Первый вопрос про навой/.test(r.sum[0])&&/groq|Groq/.test(r.sum[0]),'1) прошлые вопросы свёрнуты в блоки «вопрос · дата · кто ответил», последний открыт');
  ok(r.find.length===1&&/Второй вопрос/.test(r.find[0])&&/^true/.test(r.find[0])&&r.all,'2) поиск среди вопросов и ответов; «Развернуть все»');
  // изучение
  r=await page.evaluate(async()=>{
    RC.S.settings.folders=[{uri:'content://f1',name:'Схемы',kind:'docs'}]; RC.syncAll=()=>Promise.resolve();
    RC.S.docs.push({id:'f1',name:'RCi02 руководство',status:'ready',pages:2,kind:'pdf',indexedAt:111,src:{folder:'content://f1',key:'f1'}});
    RC.S.searchers.f1=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text:'Machine RCi02. Spike roll sensor +MV-S67 detects yarn wrap. Error 4700 SPIKED ROLLER TOP LEFT.',title:''},{n:2,text:'Если реле K42 не включается, проверьте предохранитель F12 2А на щите навоя и напряжение 24 В на катушке.',title:''}]});
    const keys={groq:'k'}; RC.getKey=p=>keys[p]||''; RC.ensureConsent=()=>Promise.resolve(true); RC.S.settings.model.groq='llama'; RC.S.settings.provider='groq';
    RC.AI.generate=o=>({cancel(){},promise:Promise.resolve({text:JSON.stringify({summary:'Про навой',machine:'RCi02',items:[{type:'fault',title:'Реле K42 не включается',problem:'Реле K42 не включается',fix:'Проверить предохранитель F12 2А на щите навоя',devices:['K42'],page:2,quote:'проверьте предохранитель F12 2А на щите навоя'},{type:'spec',title:'Двигатель 99 кВт',problem:'мощность 99 кВт',fix:'99 кВт',page:1,quote:'главный двигатель мощностью 99 кВт'}]})})});
    RC.go('docs'); await new Promise(r=>setTimeout(r,400)); const btn=!!document.getElementById('f-learn');
    RC.go('learn'); await new Promise(r=>setTimeout(r,500)); document.querySelector('#ln-min [data-v="30"]').click(); document.getElementById('ln-go').click();
    for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,300)); if(!RC.Learn.running()&&RC.Learn.data().last) break; }
    const D=RC.Learn.data(), F=D.docs.f1;
    RC.Sig.state.m='rci02'; RC.Sig.showDev('rci02','+MV-S67'); await new Promise(r=>setTimeout(r,400)); const card=document.getElementById('modal').innerText; RC.closeModal();
    RC.go('learn',true); await new Promise(r=>setTimeout(r,300));
    let base=null; RC.Base.newFrom=x=>{base=x;}; document.querySelector('[data-lb]').click();
    return {btn, mach:Object.keys(F.mach), dev:Object.keys(F.dev), msg:Object.keys(F.msg), sum:(F.sum||[]).length, inbox:D.inbox.map(x=>x.title), card:/В документах папок/.test(card)&&/RCi02 руководство/.test(card), base, last:D.last.stats}; });
  ok(r.btn,'3) в «Файлах» у папок кнопка «🧠 Изучить папки»');
  ok(r.mach.join()==='rci02'&&r.dev.indexOf('+MV-S67')>=0&&r.dev.indexOf('+DK-K42')>=0&&r.dev.indexOf('+CK-K42')<0&&r.msg.join()==='4700','4) офлайн-разбор: станок RCi02, обозначения (только этого станка), сообщение 4700 — со страницами');
  ok(r.sum===1&&r.inbox.length===1&&r.inbox[0]==='Реле K42 не включается'&&r.last.drop===1,'5) ИИ-находки проверяются по странице: подтверждённая — во «Входящих», выдуманная (99 кВт) отброшена');
  ok(r.card,'6) карточка устройства +MV-S67 показывает «🧠 В документах папок» со ссылкой на страницу');
  ok(r.base&&/K42/.test(r.base.err)&&/стр\. 2/.test(r.base.fix),'7) «В Базу» открывает запись с источником (документ и страница)');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
