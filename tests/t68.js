// 1.49.0: ИИ-чат — «Гонка», «Инженер», авто-подбор документов, перекрёстная проверка, здоровье ИИ, новые провайдеры, инструменты агента
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{ const P=RC.AI.PROVIDERS; return {cf:!!P.cloudflare&&P.cloudflare.acct, kilo:!!P.kilo&&P.kilo.noKey, ovh:!!P.ovh&&P.ovh.noKey, order:RC.AI.ORDER.indexOf('kilo')>0, d:RC.AI.RETRY_DELAYS.length}; });
  ok(r.cf&&r.kilo&&r.ovh&&r.order,'1) новые бесплатные ИИ: Cloudflare Workers AI, Kilo Gateway (без ключа), OVHcloud (без ключа)');
  r=await page.evaluate(async()=>{ const calls=[]; const h0=RC.native.http; RC.native.http=o=>{calls.push(o); return {promise:Promise.resolve({status:200,body:JSON.stringify({choices:[{message:{content:'ok'}}]})}),cancel(){}};};
    await RC.AI.generate({provider:'kilo',model:'z-ai/glm-5:free',key:'anon',system:'',messages:[{role:'user',text:'hi'}]}).promise;
    await RC.AI.generate({provider:'cloudflare',model:'@cf/meta/llama',key:'ACC123:TOK',system:'',messages:[{role:'user',text:'hi'}]}).promise;
    RC.native.http=h0; return calls.map(c=>[c.url,c.headers.Authorization||'']); });
  ok(r[0][0]==='https://ai-gateway.kilo.ai/api/v1/chat/completions'&&r[0][1]===''&&r[1][0]==='https://api.cloudflare.com/client/v4/accounts/ACC123/ai/v1/chat/completions'&&r[1][1]==='Bearer TOK','2) без ключа — без заголовка авторизации; Cloudflare — ACCOUNT_ID в адресе, токен в заголовке');
  r=await page.evaluate(async()=>{ const h0=RC.native.http; let n=0; RC.native.http=o=>{n++; return {promise:Promise.resolve({status:0,body:'',error:'cancelled'}),cancel(){}};};
    const t0=Date.now(); let e=null; try{ await RC.AI.generate({provider:'groq',model:'x',key:'k',system:'',messages:[{role:'user',text:'q'}]}).promise; }catch(x){e=x;} RC.native.http=h0; return {ms:Date.now()-t0,n,msg:e&&e.message,kind:e&&e.kind,h:RC.AI.health().groq}; });
  ok(r.ms<4000&&r.n===2&&/соединение оборвано/.test(r.msg)&&r.kind==='network'&&r.h&&r.h.st>=1,'3) обрыв связи при работающей сети: 1 быстрый повтор (было до 38 с), понятный текст вместо «cancelled», сбой записан в «здоровье» ('+r.ms+' мс)');
  r=await page.evaluate(()=>{ RC.AI.healthReset(); RC.AI.healthRec('gemini',false,0,'network'); RC.AI.healthRec('gemini',false,0,'network'); RC.AI.healthRec('groq',true,800); RC.AI.healthRec('cerebras',true,3000); return ['gemini','groq','cerebras'].sort((a,b)=>RC.AI.healthScore(a)-RC.AI.healthScore(b)); });
  ok(r.join()==='groq,cerebras,gemini','4) «здоровье» ИИ: быстрые и рабочие первыми, сбойные — в конце ('+r.join(' → ')+')');
  // чат: авто-подбор документов + гонка + инженер + перекрёстная проверка
  r=await page.evaluate(async()=>{
    const mk=(id,name,pages)=>{RC.S.docs.push({id,name,status:'ready',pages:pages.length,kind:'pdf'});RC.S.searchers[id]=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:pages.map((t,i)=>({n:i+1,text:t,title:''}))});};
    mk('dA','Схема навоя',['Щит навоя: реле K42, предохранитель F12 2А. Светодиод H57 — привод навоя не готов.','Прочее про навой']); mk('dB','Уточная нить',['Датчик утка S63A, тормоз Y50.']); mk('dC','Жаккард',['Модуль жаккарда X100']); RC.setActive('dC');
    const keys={gemini:'k',groq:'k',cerebras:'k'}; RC.getKey=p=>keys[p]||''; RC.ensureConsent=()=>Promise.resolve(true); RC.AI.healthReset();
    Object.assign(RC.S.settings.model,{gemini:'gem',groq:'llama',cerebras:'gpt-oss'}); RC.S.settings.provider='gemini';
    const delay={gemini:900,groq:200,cerebras:500}; window.__log=[]; window.__cancel=[];
    RC.AI.generate=o=>{ window.__log.push({p:o.provider,eng:/ИНЖЕНЕР-РАЗРАБОТЧИК/.test(o.system),json:!!o.json,txt:o.messages[o.messages.length-1].text||''}); let t; const pr=new Promise(res=>{t=setTimeout(()=>{ if(o.json) res({text:JSON.stringify({items:[{claim:'K42 на щите навоя',verdict:'ok',where:'D1 стр. 1',note:'есть'},{claim:'F12 на 10 А',verdict:'contra',where:'D1 стр. 1',note:'в документе 2А'}],score:62,summary:'Есть расхождение по F12'})}); else res({text:'Ответ от '+o.provider+': реле K42 [D1 стр. 1]'}); },delay[o.provider]||300);}); return {promise:pr,cancel(){clearTimeout(t); window.__cancel.push(o.provider);}}; };
    RC.go('chat'); await new Promise(r=>setTimeout(r,500));
    document.getElementById('c-scope').click(); await new Promise(r=>setTimeout(r,300)); (document.getElementById('s-auto')||document.getElementById('s-auto2')).click(); await new Promise(r=>setTimeout(r,500));
    const sel=document.getElementById('c-route'); sel.value='race'; sel.onchange.call(sel); await new Promise(r=>setTimeout(r,200));
    document.getElementById('c-eng').click(); await new Promise(r=>setTimeout(r,300));
    document.getElementById('c-in').value='Проблема на щите навоя, что это и что делать?'; document.getElementById('c-send').click();
    for(let i=0;i<50;i++){ await new Promise(r=>setTimeout(r,300)); const ms=RC.S.msgs[RC.S.settings.convId]||[]; const l=ms[ms.length-1]; if(l&&l.role==='assistant'&&l.xcheck&&!l.xcheck.busy) break; }
    const ms=RC.S.msgs[RC.S.settings.convId]||[], last=ms[ms.length-1];
    return {scope:document.getElementById('c-scope').textContent, prov:last.provider, note:last.note, docs:last.docs||[last.docId], x:last.xcheck, log:window.__log, cancel:window.__cancel, view:(document.querySelector('.xchk')||{}).innerText||''}; });
  ok(/Авто-подбор/.test(r.scope)&&(r.docs||[]).indexOf('dA')>=0&&(r.docs||[]).indexOf('dC')<0,'5) 📚 авто-подбор: под вопрос про щит навоя выбран документ «Схема навоя», а не текущий «Жаккард»');
  ok(r.prov==='groq'&&/гонка: первым ответил/.test(r.note)&&r.cancel.indexOf('gemini')>=0&&r.cancel.indexOf('cerebras')>=0,'6) 🏁 «Гонка»: три ИИ сразу, взят первый (Groq), остальные отменены');
  ok(r.log.filter(x=>!x.json).every(x=>x.eng),'7) 🧑‍🔧 «Инженер»: в запросе правила инженера-разработчика (структура, ссылки, «условно»)');
  ok(r.x&&r.x.score===62&&r.x.p!=='groq'&&r.x.items.length===2&&/Щит навоя: реле K42/.test(r.log.find(x=>x.json).txt)&&/❌ F12 на 10 А/.test(r.view),'8) 🔍 перекрёстная проверка другим ИИ ('+(r.x&&r.x.p)+') по тем же страницам: расхождение показано');
  r=await page.evaluate(async()=>{ document.getElementById('c-more').click(); await new Promise(r=>setTimeout(r,200)); const b=document.getElementById('ca-hc'); if(!b) return null; b.click(); await new Promise(r=>setTimeout(r,1500)); return document.getElementById('modal').innerText; });
  ok(r&&/Проверка (и ремонт )?ИИ/.test(r)&&/Groq/.test(r)&&/✅/.test(r),'9) 🩺 «Проверка всех ИИ»: доступность и время ответа каждого');
  await page.evaluate(()=>RC.closeModal());
  r=await page.evaluate(()=>({t:RC.Agent.TOOLS.map(t=>t.name), d:RC.Agent._kb.devices({query:'S67',machine:'rci02'}).r.items[0], m:RC.Agent._kb.messages({query:'4700'}).r.messages[0]}));
  ok(r.t.indexOf('find_devices')>=0&&r.t.indexOf('terminal_messages')>=0&&r.t.indexOf('team_cases')>=0&&r.d.designation==='+MV-S67'&&r.d.possible_messages.length&&r.m.en==='SPIKED ROLLER, TOP LEFT','10) режим агента: новые инструменты — перечни элементов, каталог сообщений терминала, опыт бригады');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
