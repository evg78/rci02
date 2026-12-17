// 1.61.0: «Через приложения ИИ» — только текущий вопрос; проверка обозначений (A34 нет в беседе → подключить документ);
// журнал без «болтовни»; массовый выбор документов; ремонт ИИ; <think>; «Назад» закрывает просмотрщик первым
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const Q='На станках как ты знаешь имеется Lenza, которая в схемах обозначается как А34 (смотри фото) На клемнеке X5 контакт 28 почему то отсутствует питание 24В. Я хочу что бы ты нашел по схемам откуда на 28 контакт приходит питание 24В и желательно почему его там может не быть';
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>{
    const mk=(id,name,pages,comps)=>{RC.S.docs.push({id,name,status:'ready',pages:pages.length,kind:'pdf'});RC.S.searchers[id]=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:comps||{},pages:pages.map((t,i)=>({n:i+1,text:t,title:''}))});};
    mk('rce','9 ст - RCE2+',['Supply 24V +PK-X5:24VC3 +PK-ICO1 24VA 24VB','Supply safety unit +PK-X5:A260_T1A 11GY/PK']);
    mk('cod','КОДЫ ОШИБОК',['2720 ПРИЛЕГАНИЕ ПОЛОТНА','2901 ГАЛЕВО РЕМИЗКИ']);
    mk('crx','4,5 ст - CRX82',['Control motor pick regulator +PC-A34 +PR-A34_X5A 28 +PR-X24V.OP 22 K4-2 DrvEn','Bill of material A34 Control pick regulator']);
    mk('crp','7 ст - CRP',['Control motor pick regulator +PC-A34 +PC-A34_X5A 28 +PR-X24VOP1 18 K4-2 DrvEn']);
    mk('jcq','Жаккард JCQR',['Software operation instructions']);
    RC.getKey=p=>'k'; RC.ensureConsent=()=>Promise.resolve(true); RC.S.settings.provider='gemini'; RC.S.settings.model.gemini='gemini-3.6-flash'; RC.S.settings.agent=false; RC.S.settings.quickAnswers=false;
    window.__log=[]; RC.AI.generate=o=>{ const m=o.messages[o.messages.length-1]; window.__log.push({p:o.provider,t:m.text||'',sys:o.system||''}); return {promise:Promise.resolve({text:'Ответ [D1 стр. 1]'}),cancel(){}}; };
    window.__toasts=[]; const t0=RC.toast; RC.toast=(t,ms)=>{window.__toasts.push(t); t0(t,ms);};
  });
  // 1) обозначения из вопроса
  let r=await page.evaluate(q=>RC.Chat.desigOf(q+' станок CRX82, RCi02, реле К36'),Q);
  ok(JSON.stringify(r)==='["A34","X5","K36"]','1) обозначения вопроса: '+JSON.stringify(r)+' (кириллическая А34 → A34, названия станков не считаются)');
  // 2) массовый выбор в «Документы беседы»
  r=await page.evaluate(async()=>{ RC.go('chat'); await new Promise(r=>setTimeout(r,500)); document.querySelector('#c-mode [data-m="selected"]').click(); await new Promise(r=>setTimeout(r,300)); if(!document.getElementById('s-cnt')) document.getElementById('c-scope').click(); await new Promise(r=>setTimeout(r,300));
    const cnt=()=>document.getElementById('s-cnt').textContent;
    document.getElementById('s-allv').click(); const all=cnt();
    document.getElementById('s-clr').click(); const none=cnt();
    const f=document.getElementById('s-find'); f.value='ст -'; f.oninput(); document.getElementById('s-allv').click(); const flt=cnt(); const vis=document.getElementById('s-vis').textContent;
    f.value=''; f.oninput(); document.getElementById('s-inv').click(); const inv=cnt();
    document.getElementById('s-clr').click();
    [...document.querySelectorAll('#modal input[data-id]')].forEach(x=>{ if(x.getAttribute('data-id')==='rce'||x.getAttribute('data-id')==='cod'){x.checked=true;} });
    document.getElementById('s-ok').click(); await new Promise(r=>setTimeout(r,400));
    return {all,none,flt,vis,inv,scope:document.getElementById('c-scope').textContent}; });
  ok(/Выбрано: 5 из 30/.test(r.all)&&/Выбрано: 0/.test(r.none),'2) «☑ Выбрать все» / «☐ Снять все»: '+r.all+' / '+r.none);
  ok(/Выбрано: 3 из 30/.test(r.flt)&&/показано: 3/.test(r.vis),'3) с фильтром «ст -» «Выбрать все» отмечает только видимые: '+r.flt+' ('+r.vis+')');
  ok(/Выбрано: 2 из 30/.test(r.inv),'4) «⇄ Наоборот»: '+r.inv);
  // 5–7) вопрос про A34 в беседе с RCE2+ и кодами — подключены CRX82/CRP
  r=await page.evaluate(async(q)=>{ window.__log=[]; window.__toasts=[]; document.getElementById('c-in').value=q; document.getElementById('c-send').click(); await new Promise(r=>setTimeout(r,2500));
    const L=window.__log[0]||{t:''}; const ms=RC.S.msgs[Object.keys(RC.S.msgs).pop()]; const a=ms[ms.length-1];
    return {t:L.t, toasts:window.__toasts.join(' | '), docs:(a.docs||[]).map(d=>d.name), note:a.note||''}; },Q);
  ok(r.docs.indexOf('4,5 ст - CRX82')>=0&&r.docs.indexOf('7 ст - CRP')>=0,'5) A34 нет в беседе → к вопросу подключены CRX82 и CRP: '+r.docs.join(', '));
  ok(/ПРОВЕРКА ОБОЗНАЧЕНИЙ/.test(r.t)&&/A34/.test(r.t)&&/подключило документы/.test(r.t),'6) ИИ получает пояснение «ПРОВЕРКА ОБОЗНАЧЕНИЙ»');
  ok(/🔎/.test(r.note)&&/A34/.test(r.toasts),'7) пользователь видит заметку и сообщение: '+r.toasts.slice(0,120));
  ok(!/Я кино смотрю|Отдыхаем/.test(r.t),'8) в запрос не попал «случай» с болтовнёй из канала');
  // 9) обозначения нет нигде
  r=await page.evaluate(async()=>{ window.__log=[]; document.getElementById('c-in').value='Почему не включается реле K999 на щите?'; document.getElementById('c-send').click(); await new Promise(r=>setTimeout(r,2000)); return (window.__log[0]||{t:''}).t; });
  ok(/K999 нет ни в одном документе/.test(r)&&/НЕ подменяй/.test(r),'9) K999 нет нигде → ИИ предупреждён не подменять обозначение');
  // 10–14) «Через приложения ИИ»: формат «Для проекта» — только текущий вопрос, без истории и страниц; сразу копируется и передаётся
  r=await page.evaluate(async(q)=>{
    const N=RC.native; window.__copy=[]; window.__share=[]; window.__url=[];
    N.copy=t=>{window.__copy.push(t); return Promise.resolve();}; N.shareToApp=(pkg,t)=>{window.__share.push([pkg,t]); return 'app';}; N.openUrl=u=>{window.__url.push(u); return true;}; N.pasteText=()=>Promise.resolve('');
    RC.S.settings.manualFmt='proj'; RC.S.settings.manualAutoSend=true; RC.S.settings.claudeProjectUrl=''; RC.S.settings.claudeTarget='chat';
    RC.manualCtx={q:'Где питание X5:28 у A34?', nPics:0, docs:['4,5 ст - CRX82']};
    const x=RC.manualExchange({model:'claude', system:'ДЛИННАЯ ИНСТРУКЦИЯ', messages:[{role:'user',text:'старый вопрос'},{role:'assistant',text:'старый ответ'},{role:'user',text:'[ЗАПРОС] ... страницы документов ... '+'x'.repeat(5000)}]});
    await new Promise(r=>setTimeout(r,800));
    const sent=window.__share[0]||['',''], copied=window.__copy[0]||'';
    const fmt=[...document.querySelectorAll('input[name=mxf]')].map(i=>i.value+(i.checked?'*':'')).join(',');
    document.querySelector('input[name=mxf][value=full]').click(); await new Promise(r=>setTimeout(r,200)); const full=window.__copy[window.__copy.length-1];
    document.querySelector('input[name=mxf][value=q]').click(); await new Promise(r=>setTimeout(r,200)); const qo=window.__copy[window.__copy.length-1];
    document.getElementById('mx-proj').click(); await new Promise(r=>setTimeout(r,300)); const info=document.getElementById('mx-plink').style.display!=='none'?'Ссылка на проект ещё не указана':'';
    x.promise.catch(()=>{}); x.cancel(); RC.closeModal();
    return {sent, copied, fmt, full, qo, info, set:RC.S.settings.manualFmt}; },Q);
  ok(r.sent[0]==='com.anthropic.claude'&&/Где питание X5:28 у A34\?/.test(r.sent[1]),'10) запрос сразу передан в Claude (без нажатия кнопок)');
  ok(r.copied===r.sent[1]&&!/старый вопрос|старый ответ|страницы документов|ДЛИННАЯ ИНСТРУКЦИЯ/.test(r.copied)&&r.copied.length<2000,'11) «Для проекта»: только инструкция проекта + текущий вопрос ('+r.copied.length+' симв.), без истории и страниц, и он же в буфере');
  ok(r.copied==='Где питание X5:28 у A34?','12) «Для проекта» — ровно текст из поля ввода');
  ok(r.qo==='Где питание X5:28 у A34?'&&/ДЛИННАЯ ИНСТРУКЦИЯ/.test(r.full)&&!/старый ответ/.test(r.full),'13) «Только вопрос» — ровно вопрос; «Полный» — со страницами, но без истории по умолчанию');
  ok(/Ссылка на проект ещё не указана/.test(r.info)&&r.set==='q','14) без ссылки на проект — подсказка, как его создать; выбор формата запоминается');
  // 15a) по умолчанию «в проект»: без ссылки — окно просит ссылку один раз, после сохранения открывается проект
  r=await page.evaluate(async()=>{ window.__share=[]; window.__url=[]; RC.S.settings.manualFmt='proj'; RC.S.settings.claudeProjectUrl=''; delete RC.S.settings.claudeTarget;
    RC.manualCtx={q:'Вопрос 3', nPics:0, docs:[]}; const x=RC.manualExchange({model:'claude', system:'S', messages:[{role:'user',text:'P'}]});
    await new Promise(r=>setTimeout(r,800)); const shown=document.getElementById('mx-plink').style.display!=='none', tgt=document.querySelector('input[name=mxt]:checked').value;
    document.getElementById('mx-plin').value='вот ссылка https://claude.ai/code/project/chan_013qAqcmwmkN8XJPeXDDJMJE проект'; document.getElementById('mx-plsave').click(); await new Promise(r=>setTimeout(r,500));
    const o={shown, tgt, share:window.__share.length, url:window.__url.slice(), saved:RC.S.settings.claudeProjectUrl}; x.promise.catch(()=>{}); x.cancel(); RC.closeModal(); return o; });
  ok(r.shown&&r.tgt==='proj'&&r.share===0&&r.saved==='https://claude.ai/code/project/chan_013qAqcmwmkN8XJPeXDDJMJE'&&r.url[0]===r.saved,'15a) «Куда отправить: в проект» по умолчанию; ссылка вводится прямо в окне один раз и сохраняется, проект открывается');
  // 15) ссылка на проект задана → открывается проект
  r=await page.evaluate(async()=>{ window.__share=[]; window.__url=[]; RC.S.settings.manualFmt='proj'; RC.S.settings.claudeProjectUrl='https://claude.ai/project/abc';
    RC.manualCtx={q:'Вопрос 2', nPics:0, docs:[]}; const x=RC.manualExchange({model:'claude', system:'S', messages:[{role:'user',text:'P'}]});
    await new Promise(r=>setTimeout(r,800)); const o={url:window.__url.slice(), share:window.__share.length}; x.promise.catch(()=>{}); x.cancel(); RC.closeModal(); return o; });
  ok(r.url[0]==='https://claude.ai/project/abc'&&r.share===0,'15) со ссылкой на проект запрос в буфере и сразу открывается проект «Вопросы по ткацким»');
  // 15b) автовставка: при открытии проекта вопрос «взводится» для службы «Спецвозможности»; служба выключена — подсказка
  r=await page.evaluate(async()=>{ window.__arm=[]; window.__url=[]; let en=false; RC.native.pasteArm=t=>{window.__arm.push(t); return true;}; RC.native.pasteState=()=>({enabled:en,pending:true,done:0});
    RC.S.settings.manualFmt='proj'; RC.S.settings.claudeProjectUrl='https://claude.ai/project/abc'; RC.S.settings.claudeTarget='proj';
    RC.manualCtx={q:'Напряжение на кнопке аварийного стопа относительно корпуса станка', nPics:0, docs:['7 ст - CRP']};
    const x=RC.manualExchange({model:'claude', system:'S', messages:[{role:'user',text:'P'}]}); await new Promise(r=>setTimeout(r,800));
    const hint=document.getElementById('mx-a11y').style.display!=='none'; document.getElementById('mx-a11yon').click(); await new Promise(r=>setTimeout(r,100));
    const steps=document.querySelector('[data-cpbox="mx-cp"]').innerText; x.promise.catch(()=>{}); x.cancel(); RC.closeModal();
    return {arm:window.__arm[0]||'', url:window.__url[0], hint, steps}; });
  ok(r.arm==='Напряжение на кнопке аварийного стопа относительно корпуса станка'&&r.url==='https://claude.ai/project/abc','15b) в проект уходит ровно текст из поля ввода, он же передан службе автовставки: «'+r.arm+'»');
  const r15b=r;
  // 15d) служба включена: открывается приложение Claude (служба сама зайдёт в проект), название проекта передано службе
  r=await page.evaluate(async()=>{ window.__arm2=[]; window.__launch=[]; window.__url=[]; RC.native.pasteArm=(t,p)=>{window.__arm2.push([t,p]); return true;}; RC.native.pasteState=()=>({enabled:true,pending:true,done:0,report:'Экран Claude: название «Вопросы по ткацким» видно'}); RC.native.launchApp=p=>{window.__launch.push(p); return true;};
    RC.manualCtx={q:'Вопрос 4', nPics:0, docs:[]}; const x=RC.manualExchange({model:'claude', system:'S', messages:[{role:'user',text:'P'}]}); await new Promise(r=>setTimeout(r,800));
    const o={arm:window.__arm2[0], launch:window.__launch[0], url:window.__url.length}; x.promise.catch(()=>{}); x.cancel(); RC.closeModal(); return o; });
  ok(r.arm[0]==='Вопрос 4'&&r.arm[1]==='Вопросы по ткацким'&&r.launch==='com.anthropic.claude'&&r.url===0,'15d) со службой: открывается приложение Claude, служба сама переходит в проект «Вопросы по ткацким» (ссылка не нужна)');
  r=r15b;
  ok(r.hint&&/Разрешить ограниченные настройки/.test(r.steps)&&/Спецвозможности/.test(r.steps),'15c) служба выключена — в окне подсказка «⚙ Как включить» с шагами (ограниченные настройки Android 13+, Спецвозможности)');
  // 16–17) ремонт ИИ: модель удалена → подобрана рабочая и сохранена
  r=await page.evaluate(async()=>{
    RC.S.settings.model.groq='old-model'; const gk=RC.getKey; RC.getKey=p=>(p==='groq'?'k':''); RC.S.settings.model.gemini='';
    RC.AI.listModels=()=>Promise.resolve([{id:'big-pro'},{id:'llama-3.1-8b-instant'}]);
    RC.AI.generate=o=>{ const ok=o.model==='llama-3.1-8b-instant'; return {promise: ok?Promise.resolve({text:'ОК'}):Promise.reject(Object.assign(new Error('model not found'),{kind:'model'})), cancel(){}}; };
    RC.AIPlus.healthCheck(); await new Promise(r=>setTimeout(r,800)); const txt=document.getElementById('modal').innerText; RC.closeModal(); RC.getKey=gk;
    return {txt, m:RC.S.settings.model.groq}; });
  ok(r.m==='llama-3.1-8b-instant'&&/модель заменена/.test(r.txt)&&/Работают: 1 из 1/.test(r.txt),'16) «🩺 Проверить и починить»: удалённая модель заменена рабочей и сохранена');
  r=await page.evaluate(()=>[RC.AIPlus.why({kind:'rate',message:'429'}).r, RC.AIPlus.why({kind:'bad',message:'User location is not supported for the API use.'}).r]);
  ok(/лимит/.test(r[0])&&/регион/.test(r[1]),'17) причины сбоя простыми словами: '+r.join(' / '));
  // 18) «думающие» модели: <think> убирается, пустой ответ с рассуждениями не превращается в ошибку
  r=await page.evaluate(async()=>{ const N=RC.native, h0=N.http; let body='';
    N.http=o=>({promise:Promise.resolve({status:200,body}),cancel(){}});
    body=JSON.stringify({choices:[{message:{content:'<think>рассуждаю долго</think>Ответ: проверить K4-2'},finish_reason:'stop'}]});
    const a=await RC.AI.__oaiTest('groq','m');
    body=JSON.stringify({choices:[{message:{content:'',reasoning:'Сначала проверим b24...'},finish_reason:'length'}]});
    const b=await RC.AI.__oaiTest('groq','m');
    N.http=h0; return [a,b]; });
  ok(r[0]==='Ответ: проверить K4-2'&&/Сначала проверим b24/.test(r[1])&&/не успела/.test(r[1]),'18) <think>…</think> убран; при пустом ответе показаны рассуждения модели');
  // 19) «429 limit: 0» (модель не входит в бесплатный уровень) → ошибка «model» (сработает автопереключение)
  r=await page.evaluate(async()=>{ const N=RC.native, h0=N.http; N.http=o=>({promise:Promise.resolve({status:429,body:JSON.stringify({error:{message:'Quota exceeded for metric: generate_content_free_tier_requests, limit: 0, model: gemini-4-argon'}})}),cancel(){}});
    let k=''; try{ await RC.AI.__oaiTest('groq','m'); }catch(e){ k=e.kind; } N.http=h0; return k; });
  ok(r==='model','19) «limit: 0» на бесплатном уровне → kind=model (переключение на другую модель/ИИ)');
  // 20) «Назад» при открытом просмотрщике закрывает его, не трогая раздел под ним
  r=await page.evaluate(async()=>{ RC.go('search'); await new Promise(r=>setTimeout(r,300)); document.getElementById('viewer').hidden=false; const tab0=RC.S.tab; RC.onBack(); return [tab0, RC.S.tab, document.getElementById('viewer').hidden]; });
  ok(r[0]==='search'&&r[1]==='search'&&r[2]===true,'20) «Назад»: сначала закрывается просмотрщик, список найденного остаётся');
  ok(!errs.length,'21) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await br.close(); srv.close();
  console.log(fails?('FAILS: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
