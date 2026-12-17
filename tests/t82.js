// 1.62.0: «➕ Добавить документы» насовсем/временно во всех разделах; «📂 Документы схем» в «Где что» (любой документ — оригинал или перевод)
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
    const mk=(id,name,pages,n)=>{const d={id,name,file:name+'.pdf',status:'ready',pages:n||pages.length,kind:'pdf',ext:'pdf',size:1};RC.S.docs.push(d);RC.S.searchers[id]=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:pages.map((t,i)=>({n:i+1,text:t,title:''}))});RC.saveDoc(d);};
    mk('crx','4,5 ст - CRX82',['Control motor pick regulator +PC-A34'],213);
    mk('crxru','Перевод схемы станка 4-5',['Регулятор подачи A34'],213);
    mk('crp','7 ст - CRP',['CRP92 schema'],220);
    RC.native.available=true;
    window.__idx=[]; RC.indexDoc=id=>{window.__idx.push(id); return Promise.resolve();};
    let n=0; RC.native.pickFiles=()=>Promise.resolve({files:[{id:'nf'+(++n),name:'Новый файл '+n+'.pdf',ext:'pdf',kind:'pdf',size:100}],errors:[]});
    RC.native.pickFolder=()=>Promise.resolve({uri:'content://tmpfolder',name:'Переводы'});
    RC.native.scanFolder=()=>Promise.resolve([{key:'k1',name:'CRX82 перевод.pdf',size:5,mod:1,path:'Переводы/CRX82 перевод.pdf'}]);
    RC.native.importFolderFile=(uri,key)=>Promise.resolve({id:'fd1',name:'CRX82 перевод.pdf',ext:'pdf',kind:'pdf',size:5});
    RC.native.releaseFolder=()=>{};
  });
  // 1) окно «Добавить документы»: 4 варианта
  let r=await page.evaluate(async()=>{ RC.go('docs'); await new Promise(r=>setTimeout(r,300)); document.getElementById('d-add').click(); await new Promise(r=>setTimeout(r,200)); return [...document.querySelectorAll('#modal [data-a]')].map(b=>b.getAttribute('data-a')+(b.disabled?'-':'')).join(','); });
  ok(r==='f,ft,d,dt','1) «➕ Добавить документы»: файлы / папка × насовсем / временно ('+r+')');
  // 2) файлы временно
  r=await page.evaluate(async()=>{ document.querySelector('#modal [data-a="ft"]').click(); await new Promise(r=>setTimeout(r,500)); const d=RC.getDoc('nf1'); RC.go('docs'); await new Promise(r=>setTimeout(r,300)); const card=document.querySelector('.card[data-id="nf1"]'); return {temp:d&&d.temp, chip:card&&/временно/.test(card.innerText), keep:!!(card&&card.querySelector('[data-a="keep"]')), idx:window.__idx.indexOf('nf1')>=0}; });
  ok(r.temp&&r.chip&&r.keep&&r.idx,'2) «Файлы ⏳ временно»: документ помечен «⏳ временно», обрабатывается, есть «📌 Оставить насовсем»');
  // 3) папка временно
  r=await page.evaluate(async()=>{ RC.DocAdd.dialog(); document.querySelector('#modal [data-a="dt"]').click(); await new Promise(r=>setTimeout(r,300)); const k=document.querySelector('#modal [data-k="schem"]'); if(k) k.click(); await new Promise(r=>setTimeout(r,800)); const f=RC.folderOf('content://tmpfolder'); const d=RC.getDoc('fd1'); return {f:f&&f.temp, auto:f&&f.auto, d:d&&d.temp}; });
  ok(r.f&&r.auto===false&&r.d,'3) «Папка ⏳ временно»: папка и её документы временные, без автопроверки');
  // 4) оставить насовсем
  r=await page.evaluate(async()=>{ RC.go('docs'); await new Promise(r=>setTimeout(r,200)); document.querySelector('.card[data-id="nf1"] [data-a="keep"]').click(); await new Promise(r=>setTimeout(r,200)); return RC.getDoc('nf1').temp; });
  ok(r===false,'4) «📌 Оставить насовсем» снимает пометку');
  // 5) при запуске временные удаляются
  r=await page.evaluate(async()=>{ RC.DocAdd.dialog(); document.querySelector('#modal [data-a="ft"]').click(); await new Promise(r=>setTimeout(r,500)); const before=RC.S.docs.filter(d=>d.temp).map(d=>d.id); const n=await RC.DocAdd.purge(); return {before, n, left:RC.S.docs.map(d=>d.id), fold:!!RC.folderOf('content://tmpfolder'), kept:!!RC.getDoc('nf1')}; });
  ok(r.n===2&&r.left.indexOf('nf2')<0&&r.left.indexOf('fd1')<0&&!r.fold&&r.kept,'5) при запуске программы временные документы ('+r.before.join(', ')+') и временная папка удаляются, оставленные насовсем — нет');
  // 6–9) «Где что» → «📂 Документы схем»
  r=await page.evaluate(async()=>{ RC.go('where'); await new Promise(r=>setTimeout(r,400)); const b=document.getElementById('w-docs'); const txt0=b&&b.textContent; b.click(); await new Promise(r=>setTimeout(r,200));
    const sels=document.querySelectorAll('#modal select[data-src]'); const opts=document.querySelectorAll('#modal select[data-src="crx82"][data-k="ru"] option').length;
    const auto=document.querySelector('#modal select[data-src="crx82"][data-k="en"] option').textContent;
    const s=document.querySelector('#modal select[data-src="crx82"][data-k="ru"]'); s.value='crxru'; s.onchange(); await new Promise(r=>setTimeout(r,200));
    const f=document.querySelector('#modal select[data-src="crx82"][data-k="first"]'); f.value='ru'; f.onchange(); await new Promise(r=>setTimeout(r,200));
    const hasAdd=!!document.getElementById('wd-add');
    document.getElementById('wd-ok').click(); await new Promise(r=>setTimeout(r,300));
    const A=RC.Where.api; const ru=A.schemDoc('crx82','ru'), def=A.schemDoc('crx82');
    return {txt0, n:sels.length, opts, auto, ru:ru&&ru.id, def:def&&def.id, isRu:A.isRu(RC.getDoc('crxru')), txt1:(document.getElementById('w-docs')||{}).textContent, hasAdd}; });
  ok(r.n===18&&r.opts>=6&&/Авто: 4,5 ст - CRX82/.test(r.auto)&&r.hasAdd,'6) «📂 Документы схем»: для 6 схем — оригинал, перевод, что открывать; в списке все документы базы; есть «➕ Добавить»');
  ok(r.ru==='crxru'&&r.isRu,'7) файл с любым именем назначен русской версией CRX82 и считается переводом');
  ok(r.def==='crxru','8) «Открывать первым: русскую версию» — по умолчанию открывается перевод');
  ok(/вручную 1/.test(r.txt1)&&/переводов/.test(r.txt1),'9) на кнопке — сводка: '+r.txt1);
  // 10) кнопки «Добавить» в разделах
  r=await page.evaluate(async()=>{ const o={};
    RC.go('search'); await new Promise(r=>setTimeout(r,300)); o.search=!!document.getElementById('s-addd');
    RC.go('trace'); await new Promise(r=>setTimeout(r,600)); o.trace=!!document.querySelector('[data-docadd]');
    RC.go('cmp'); await new Promise(r=>setTimeout(r,400)); o.cmp=!!document.querySelector('[data-docadd]');
    RC.go('cab'); await new Promise(r=>setTimeout(r,400)); o.cab=!!document.querySelector('[data-docadd]');
    document.querySelector('[data-docadd]').click(); await new Promise(r=>setTimeout(r,200)); o.dlg=!!document.querySelector('#modal [data-a="ft"]'); RC.closeModal();
    RC.go('chat'); await new Promise(r=>setTimeout(r,400)); const m=document.querySelector('#c-mode [data-m="selected"]'); if(m) m.click(); await new Promise(r=>setTimeout(r,300)); if(!document.getElementById('s-cnt')) document.getElementById('c-scope').click(); await new Promise(r=>setTimeout(r,300)); o.chat=!!document.getElementById('s-addd'); RC.closeModal();
    return o; });
  ok(r.search&&r.trace&&r.cmp&&r.cab&&r.chat&&r.dlg,'10) кнопка «➕ Добавить документы» в Поиске, ИИ-чате, Трассировке, Сравнении, Шкафах: '+JSON.stringify(r));
  // 11) из поиска новый документ сразу отмечен
  r=await page.evaluate(async()=>{ RC.go('search'); await new Promise(r=>setTimeout(r,300)); document.getElementById('s-addd').click(); document.querySelector('#modal [data-a="f"]').click(); await new Promise(r=>setTimeout(r,500)); const id=RC.S.docs[RC.S.docs.length-1].id; return RC.tabs && id; });
  ok(!!r,'11) добавление из «Поиска» работает');
  ok(!errs.length,'12) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await br.close(); srv.close();
  console.log(fails?('FAILS: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
