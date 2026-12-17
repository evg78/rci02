// 1.60.0: схема CRT83 — перевод пользователя (RU, частично скан): русские названия, порядок страниц, текст со скана в индексе, «скан под текстом»
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  const RU='CRT___Электросхемы_и_перечни__станки_3__6__11__12_RU__восстановленный.pdf';
  let r=await page.evaluate((RU)=>{ const A=RC.Where.api;
    RC.S.docs.push({id:'en1',name:'3_6_11_12_ст_-_CRT.pdf',status:'ready',pages:132,kind:'pdf'},{id:'ru1',name:RU,status:'ready',pages:132,kind:'pdf'});
    return {ru:A.isRu({name:RU}), en:A.isRu({name:'3_6_11_12_ст_-_CRT.pdf'}), run:A.isRu({name:'RUN manual.pdf'}), sr:(A.schemDoc('crt83','ru')||{}).id, se:(A.schemDoc('crt83','en')||{}).id,
      p29:A.ruPage('crt83',RC.getDoc('ru1'),29), p29en:A.ruPage('crt83',RC.getDoc('en1'),29), p107:A.ruPage('crt83',RC.getDoc('ru1'),107)}; }, RU);
  ok(r.ru&&!r.en&&!r.run&&r.sr==='ru1'&&r.se==='en1','1) файл «…_RU_восстановленный.pdf» узнан как перевод схемы CRT83');
  ok(r.p29===62&&r.p29en===29&&r.p107===12,'2) порядок страниц перевода: лист оригинала стр. 29 → стр. '+r.p29+' перевода, перечень 107 → '+r.p107);
  r=await page.evaluate(()=>{ const L=RC.LOC, it=L.items.filter(x=>x.s==='crt83'), k=it.find(x=>x.i==='K37'), a12=it.find(x=>x.id==='ct|Al2');
    return {n:it.filter(x=>x.ru).length, k37:k.n, pg:k.pg.map(p=>p.join('|')), a12:a12&&a12.i, gl:Object.keys(L.ctGloss||{}).length, en:k.d.join(' / ')}; });
  ok(r.n>=770&&/Модуль выдержки реле аварийного останова/.test(r.k37)&&/Timemodule/.test(r.en),'3) «Где что» CRT83: '+r.n+' позиций с русскими названиями (K37 — «'+r.k37+'», английский оригинал сохранён)');
  ok(r.pg.some(p=>/=03\/01\|28\|Аварийный останов \(модуль выдержки\)/.test(p))&&r.pg.some(p=>/^Перечень\|112\|/.test(p)),'4) листы K37 по-русски + строка перечня: '+r.pg.join(' ; '));
  ok(r.a12==='A12'&&r.gl>=45,'5) исправлено обозначение (Al2 → A12); перевод надписей для '+r.gl+' листов');
  // карточка «Где что» и открытие листа перевода
  r=await page.evaluate(async()=>{ let op=null; RC.openPage=(id,p,h)=>{op={id,p,h};}; RC.Where.open('ct|K37'); await new Promise(r=>setTimeout(r,400));
    const v=document.getElementById('view').innerText; const b=[...document.querySelectorAll('[data-pdf="28"]')][0]; b&&b.click(); await new Promise(r=>setTimeout(r,200));
    return {v, op, det:!!document.querySelector('details summary')&&/Перевод надписей/.test(document.getElementById('view').innerText)}; });
  ok(/Аварийный останов \(модуль выдержки\)/.test(r.v)&&r.det,'6) карточка K37: русское название листа и «🔤 Перевод надписей этого листа»');
  ok(r.op&&r.op.id==='ru1'&&r.op.p===60,'7) «Открыть» ведёт на лист перевода (стр. '+(r.op&&r.op.p)+' RU вместо 28 оригинала)');
  // текст со скана для индекса
  r=await page.evaluate((RU)=>{ const f=RC.schOcrFor({name:RU},132), g=RC.schOcrFor({name:'3_6_11_12_ст_-_CRT.pdf'},132), h=RC.schOcrFor({name:'Руководство RCi02.pdf'},132), z=RC.schOcrFor({name:RU},100);
    return {ru:f&&f(62), en:g&&g(29), h:!!h, z:!!z}; }, RU);
  ok(/K37/.test(r.ru||'')&&r.ru===r.en&&!r.h&&!r.z,'8) текст со скана (обозначения, провода) для перевода и оригинала, только для этой схемы');
  // индексатор: готовый текст + «скан под текстом»
  r=await page.evaluate(async()=>{
    const OPS=pdfjsLib.OPS;
    const mk=(pages)=>({numPages:pages.length, getPage:i=>Promise.resolve({getTextContent:()=>Promise.resolve({items:pages[i-1].t.split(' ').map((s,k)=>({str:s,transform:[1,0,0,1,k*30,700],width:20,height:10,hasEOL:false}))}), view:[0,0,600,800], getOperatorList:()=>Promise.resolve({fnArray:pages[i-1].img?[OPS.save,OPS.transform,OPS.paintImageXObject,OPS.restore]:[OPS.save], argsArray:pages[i-1].img?[null,[pages[i-1].small?50:600,0,0,pages[i-1].small?40:800,0,0],['img'],null]:[null]}), cleanup(){}}), getOutline:()=>Promise.resolve(null), getPageLabels:()=>Promise.resolve(null)});
    const P=[]; for(let i=0;i<8;i++) P.push({t:'Перевод подписи листа '+i+' Управление главным двигателем', img:true});
    let n=0; const a=await RC.Indexer.build(mk(P),null,null,{ocrPage:i=>{n++; return 'K'+(30+i)+' X100M PDPD0'+i;}});
    const P2=[]; for(let i=0;i<8;i++) P2.push({t:'Обычный текст страницы '+i, img:false});
    let n2=0; const b=await RC.Indexer.build(mk(P2),null,null,{ocrPage:()=>{n2++; return 'x';}});
    const P4=P.map(x=>({t:x.t,img:true,small:true})); let n4=0; const e=await RC.Indexer.build(mk(P4),null,null,{ocrPage:()=>{n4++; return 'x';}});
    let n3=0; const c=await RC.Indexer.build(mk(P),null,null,{ocrPage:()=>{n3++; return 'x';}, supplement:i=>'[распознано со скана] Q0'+i});
    return {hy:a.hybrid, n, t3:a.pages[2].text, n2, hy2:b.hybrid, n3, c3:c.pages[3].text, n4, hy4:e.hybrid}; });
  ok(r.hy&&r.n===8&&/Перевод подписи/.test(r.t3)&&/K33 X100M/.test(r.t3),'9) «частично скан»: картинка страницы распознаётся и добавляется к тексту перевода');
  ok(!r.hy2&&r.n2===0&&!r.hy4&&r.n4===0,'10) обычный PDF с текстом (и с мелкими картинками-логотипами) — без лишнего распознавания');
  ok(r.n3===0&&/Q04/.test(r.c3),'11) для схемы CRT83 — готовый текст со скана, без распознавания на телефоне');
  ok(!errs.length,'12) без ошибок JS '+errs.join(' | '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
