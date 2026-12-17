// 1.59.0: фото к вопросу (ИИ-чат, «Ткач», «Поиск», «Ошибки») и до 30 документов в беседе (к вопросу — 6 самых подходящих)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // общий фальшивый снимок и ИИ
  await page.evaluate(()=>{
    window.mkPic=(txt)=>{ const c=document.createElement('canvas'); c.width=640; c.height=200; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,640,200); x.fillStyle='#000'; x.font='bold 44px monospace'; x.fillText(txt,20,110);
      return {b64:c.toDataURL('image/jpeg',0.9).split(',')[1], th:c.toDataURL('image/jpeg',0.5), cv:c, name:'t'}; };
    window.__pic='4612 PICK REGULATOR'; RC.Attach.pick=()=>Promise.resolve(mkPic(window.__pic));
    RC.Attach.ask=()=>RC.Attach.pick('gal'); RC.Attach.cropAsk=()=>Promise.resolve({});
    const mk=(id,name,pages)=>{RC.S.docs.push({id,name,status:'ready',pages:pages.length,kind:'pdf'});RC.S.searchers[id]=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:pages.map((t,i)=>({n:i+1,text:t,title:''}))});};
    for(let i=1;i<=12;i++) mk('d'+i,'Документ '+i,['Общий текст документа '+i+' про станок.', i===9?'Регулятор плотности утка: ошибка передачи данных, кабель CAN, разъём X12.':'Прочее '+i]);
    RC.getKey=p=>'k'; RC.ensureConsent=()=>Promise.resolve(true); RC.S.settings.provider='gemini'; RC.S.settings.model.gemini='gemini-2.5-flash'; RC.S.settings.agent=false; RC.S.settings.quickAnswers=false;
    window.__log=[]; RC.AI.generate=o=>{ const m=o.messages[o.messages.length-1]; window.__log.push({p:o.provider,n:(m.images||[]).length,t:m.text||''}); return {promise:Promise.resolve({text:'Ответ [D1 стр. 2]'}),cancel(){}}; };
  });
  // 1–2) выбор 12 документов в беседу
  let r=await page.evaluate(async()=>{ RC.go('chat'); await new Promise(r=>setTimeout(r,500)); document.querySelector('#c-mode [data-m="selected"]').click(); await new Promise(r=>setTimeout(r,300)); if(!document.getElementById('s-cnt')) document.getElementById('c-scope').click(); await new Promise(r=>setTimeout(r,300));
    const bx=[...document.querySelectorAll('#modal input[data-id]')].filter(x=>/^d\d+$/.test(x.getAttribute('data-id'))); bx.forEach(x=>{x.checked=true; x.onchange&&x.onchange();});
    const cnt=document.getElementById('s-cnt').textContent, info=document.getElementById('modal').innerText; document.getElementById('s-ok').click(); await new Promise(r=>setTimeout(r,400));
    return {n:bx.length, cnt, info:/до 30/.test(info)&&/6 самых подходящих/.test(info), scope:document.getElementById('c-scope').textContent}; });
  ok(r.n===12&&/12 из 30/.test(r.cnt)&&r.info,'1) в беседу выбрано 12 документов (лимит 30): '+r.cnt);
  ok(/12 из 30/.test(r.scope),'2) строка беседы: «'+r.scope+'»');
  // 3–6) фото к вопросу в чате, без текста
  r=await page.evaluate(async()=>{ document.getElementById('c-att').click(); await new Promise(r=>setTimeout(r,200)); const has=!!document.getElementById('at-gal'); document.getElementById('at-gal').click(); await new Promise(r=>setTimeout(r,300));
    const strip=document.querySelectorAll('#c-pics .at-th').length; window.__log=[]; document.getElementById('c-in').value=''; document.getElementById('c-send').click();
    for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,200)); const ms=RC.S.msgs[RC.S.settings.convId]||[]; const l=ms[ms.length-1]; if(l&&l.role==='assistant') break; }
    const ms=RC.S.msgs[RC.S.settings.convId]||[], u=ms[ms.length-2], a=ms[ms.length-1];
    return {has, strip, after:document.querySelectorAll('#c-pics .at-th').length, upics:(u.pics||[]).length, utext:u.text, log:window.__log, note:a.note||'', docs:(a.docs||[]).length, uth:document.querySelectorAll('.msg.user .at-th img').length}; });
  ok(r.has&&r.strip===1&&r.after===0,'3) 📎 → «Фото из галереи»: миниатюра над полем ввода, после отправки поле очищено');
  ok(r.upics===1&&/Что на этом фото/.test(r.utext)&&r.uth>=1,'4) отправка без текста: вопрос по умолчанию, фото в сообщении беседы');
  ok(r.log.length===1&&r.log[0].n>=1&&/ФОТО ПОЛЬЗОВАТЕЛЯ/.test(r.log[0].t),'5) ИИ получил фото первым изображением и пояснение к нему ('+(r.log[0]||{}).n+' изобр.)');
  ok(r.docs===6&&/в беседе 12 документов — к этому вопросу взяты 6/.test(r.note),'6) из 12 документов к вопросу ушли 6 самых подходящих');
  // 7) текст + фото, вопрос про регулятор — документ 9 выбран
  r=await page.evaluate(async()=>{ RC.chatAddPics([mkPic('X12')]); window.__log=[]; document.getElementById('c-in').value='Регулятор плотности: ошибка передачи данных, что проверить?'; document.getElementById('c-send').click();
    for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,200)); if(window.__log.length) break; } await new Promise(r=>setTimeout(r,300));
    const ms=RC.S.msgs[RC.S.settings.convId]||[], a=ms[ms.length-1]; return {ids:(a.docs||[]).map(d=>d.id), n:window.__log[0].n, t:window.__log[0].t, note:a.note}; });
  ok(r.ids[0]==='d9'&&r.n>=1&&/Регулятор плотности/.test(r.t),'7) текст + фото: фото ушло, первым документом выбран подходящий (d9)');
  // 8) модель без зрения — предупреждение
  r=await page.evaluate(async()=>{ const s0=RC.AI.supportsImages; RC.AI.supportsImages=()=>false; let toast=''; const t0=RC.toast; RC.toast=(m)=>{toast+=m+' | ';};
    RC.chatAddPics([mkPic('A1')]); document.getElementById('c-in').value='что это'; document.getElementById('c-send').click(); await new Promise(r=>setTimeout(r,1500)); RC.AI.supportsImages=s0; RC.toast=t0; return toast; });
  ok(/не принимает изображения — фото не будет учтено/.test(r),'8) ИИ без зрения: предупреждение, что фото не учтено');
  // 9) «Ткач»: фото → «Спросить ИИ» уходит в чат вместе с фото
  r=await page.evaluate(async()=>{ RC.go('weaver'); await new Promise(r=>setTimeout(r,400)); document.getElementById('w-pic').click(); await new Promise(r=>setTimeout(r,500));
    const th=document.querySelectorAll('#w-pics .at-th').length; window.__log=[]; document.getElementById('w-q').value=''; document.getElementById('w-ai').click();
    let L=null; for(let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,200)); L=window.__log.find(x=>/ФОТО ПОЛЬЗОВАТЕЛЯ/.test(x.t)); if(L) break; }
    return {th, tab:RC.S.tab, n:(L||{}).n, t:(L||{}).t||''}; });
  ok(r.th===1&&r.tab==='chat'&&r.n>=1&&/Что на фото и что с этим делать ткачу/.test(r.t),'9) «Ткач»: 📷 → «Спросить ИИ» — вопрос и фото ушли ИИ');
  // 10) поиск по фото (офлайн OCR): справочник ошибок
  r=await page.evaluate(async()=>{ RC.Attach.ocrBest=()=>Promise.resolve({text:'4612 SIKLIK TAHRIKI : HATALI GIRIS\n(050)',sure:false}); const E=RC.Errors; if(E&&E.state) E.state.src='builtin'; RC.go('errs'); await new Promise(r=>setTimeout(r,400));
    const b=document.getElementById('eb-pic')||document.getElementById('e-pic'); b.click(); await new Promise(r=>setTimeout(r,600));
    return {q:(document.getElementById('eb-q')||document.getElementById('e-q')).value, v:document.getElementById('view').innerText}; });
  ok(r.q==='4612'&&/ПЕРЕД/.test(r.v),'10) «Ошибки» 📷: номер с фото → поиск «'+r.q+'» (передача данных регулятора)');
  r=await page.evaluate(()=>({a:RC.Attach.queryFrom('MLC:50:110 POWER CABINET','codes'), b:RC.Attach.queryFrom('Relay K42 and fuse -F12 on X100','')}));
  ok(r.a==='MLC:50:110'&&/K42/.test(r.b)&&/F12/.test(r.b),'11) из текста фото — запрос: «'+r.a+'», «'+r.b+'»');
  // 12) «Поиск» 📷
  r=await page.evaluate(async()=>{ RC.Attach.ocrBest=()=>Promise.resolve({text:'Fuse F12 relay K42',sure:true}); RC.go('search'); await new Promise(r=>setTimeout(r,400)); const b=document.getElementById('s-pic'); if(!b) return {no:1}; b.click(); await new Promise(r=>setTimeout(r,800)); return {q:document.getElementById('s-q').value}; });
  ok(!r.no&&/F12/.test(r.q)&&/K42/.test(r.q),'12) «Поиск» 📷: текст с фото в строке поиска «'+r.q+'»');
  // 13) настоящий OCR на телефоне (Tesseract) — снимок с номером
  const fx=require('fs').readFileSync(__dirname+'/fx_4612.jpg').toString('base64');
  r=await page.evaluate(async(fx)=>{ const p=await RC.Attach.fromUrl('data:image/jpeg;base64,'+fx,'4612'); const t=await RC.OCR.image(RC.Attach.prep(p.cv,{x:0.08,y:0.2,w:0.7,h:0.09}),'eng+rus'); return {t, q:RC.Attach.queryFrom(t,'codes')}; }, fx);
  ok(r.q==='4612','13) настоящее распознавание на телефоне (ваше фото пульта, выделена строка): «'+r.t.split('\n')[0]+'» → '+r.q);
  ok(!errs.length,'14) без ошибок JS '+errs.join(' | '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
