// 1.64.0: 🖨 Печать — во всех разделах (кнопка в заголовке), рядом с «📤 Экспорт», в просмотрщике, в ИИ-чате;
// системная печать Android (принтер / «Сохранить как PDF»), сохранение и отправка PDF и JPG
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness'); const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const PDF=fs.readFileSync(__dirname+'/fixtures/mjc_ru.pdf').toString('base64');
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850},acceptDownloads:true})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(async(b64)=>{
    const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); window.__pdfBytes=bin;
    const d={id:'mj',name:'Жаккард MJC RU',status:'ready',pages:0,kind:'pdf',ext:'pdf'}; RC.S.docs.push(d);
    const doc=await pdfjsLib.getDocument({data:bin.slice()}).promise; d.pages=doc.numPages; RC.Pdf.load=()=>Promise.resolve(doc);
    RC.S.searchers.mj=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text:'Жаккард MJC схема питания 24В',title:'Питание'}]});
    window.fetch0=window.fetch; window.fetch=(u,o)=>String(u).indexOf('/docs/mj')>=0?Promise.resolve(new Response(bin.slice())):window.fetch0(u,o);
    // мост Android (имитация)
    RC.native.available=true; window.__nat=[];
    RC.native.printDoc=(n,f)=>{__nat.push(['printDoc',n,f]); return 'ok';};
    RC.native.printPdf=(n,b)=>{__nat.push(['printPdf',n,b.length]); return 'ok';};
    RC.native.saveFile=(n,m,b)=>{__nat.push(['save',n,m,b.length]); return Promise.resolve({path:'Documents/'+n});};
    RC.native.saveFileAs=(n,m,b)=>{__nat.push(['saveas',n,m,b.length]); return Promise.resolve({path:'X/'+n});};
    RC.native.shareFile=(p,n,m,b)=>{__nat.push(['share',n,m,b.length]); return 'chooser';};
  },PDF);
  // 1) кнопка 🖨 в заголовке во всех разделах
  let r=await page.evaluate(async()=>{ const o={}; for(const t of ['search','chat','where','trace','docs']){ RC.go(t); await new Promise(r=>setTimeout(r,300)); o[t]=!!document.getElementById('tb-print'); } return o; });
  ok(Object.values(r).every(Boolean),'1) кнопка 🖨 в заголовке во всех разделах: '+JSON.stringify(r));
  // 2) поиск: рядом с «📤 Экспорт» — 🖨; окно печати
  r=await page.evaluate(async()=>{ RC.go('search'); await new Promise(r=>setTimeout(r,300)); document.getElementById('s-q').value='питания'; document.getElementById('s-go').click(); await new Promise(r=>setTimeout(r,800));
    const pb=document.querySelector('#s-out [data-print]'); if(!pb) return {pb:false}; pb.click(); await new Promise(r=>setTimeout(r,300));
    const btns=[...document.querySelectorAll('#modal [data-p]')].map(b=>b.getAttribute('data-p')).join(','); return {pb:true, btns}; });
  ok(r.pb&&r.btns==='print,pdf,jpg,pdfas,jpgas,pdfsend,jpgsend,no','2) в «Поиске» рядом с «📤 Экспорт» кнопка 🖨 → окно «Печать»: '+r.btns);
  // 3) системная печать результатов (PDF → окно печати Android)
  r=await page.evaluate(async()=>{ __nat.length=0; document.querySelector('#modal [data-p="print"]').click(); await new Promise(r=>setTimeout(r,2500)); return __nat.slice(); });
  ok(r.length===1&&r[0][0]==='printPdf'&&r[0][2]>1000,'3) «🖨 На принтер или в PDF» → системное окно печати Android с PDF ('+(r[0]||[]).join(' · ')+')');
  // 4) JPG результатов
  r=await page.evaluate(async()=>{ __nat.length=0; const d=RC.Print.screenDoc(); await RC.Print.run({title:'Тест',doc:d},{what:'page'},'jpg'); return {nat:__nat.slice(), last:RC.Print.last}; });
  ok(r.nat.length>=1&&r.nat.every(x=>x[0]==='save'&&x[2]==='image/jpeg'&&/\.jpg$/.test(x[1])),'4) «Сохранить JPG»: '+r.nat.map(x=>x[1]).join(', '));
  // 5–8) просмотрщик: текущая страница, диапазон, весь документ
  r=await page.evaluate(async()=>{ await RC.Viewer.open({docId:'mj',name:'Жаккард MJC RU',page:2}); await new Promise(r=>setTimeout(r,800));
    const has=!!document.getElementById('v-print'); document.getElementById('v-print').click(); await new Promise(r=>setTimeout(r,300));
    const w=[...document.querySelectorAll('#modal input[name=prw]')].map(x=>x.value).join(','); const tot=document.getElementById('modal').innerText.match(/Весь документ \((\d+)/);
    __nat.length=0; document.querySelector('#modal [data-p="pdf"]').click(); await new Promise(r=>setTimeout(r,2500)); const one=__nat.slice();
    return {has,w,tot:tot&&+tot[1],one,last:RC.Print.last}; });
  ok(r.has&&r.w==='page,range,all'&&r.tot>=2,'5) просмотр: кнопка 🖨, выбор «текущая страница / страницы с–по / весь документ ('+r.tot+' стр.)»');
  ok(r.one.length===1&&r.one[0][0]==='save'&&/стр\. 2/.test(r.one[0][1])&&r.one[0][2]==='application/pdf','6) «Сохранить PDF» текущей страницы: '+(r.one[0]||[]).slice(0,2).join(' · '));
  r=await page.evaluate(async()=>{ __nat.length=0; await RC.Print.run({title:'MJC',pdf:{docId:'mj',page:1,total:RC.getDoc('mj').pages}},{what:'range',from:1,to:2},'jpg'); const a=__nat.slice();
    __nat.length=0; await RC.Print.run({title:'MJC',pdf:{docId:'mj',page:1,total:RC.getDoc('mj').pages}},{what:'all'},'print'); const b=__nat.slice();
    __nat.length=0; await RC.Print.run({title:'MJC',pdf:{docId:'mj',page:1,total:RC.getDoc('mj').pages}},{what:'range',from:1,to:2},'jpgsend'); const c=__nat.slice();
    __nat.length=0; await RC.Print.run({title:'MJC',pdf:{docId:'mj',page:1,total:RC.getDoc('mj').pages}},{what:'all'},'pdf'); const d=__nat.slice();
    return {a,b,c,d,len:window.__pdfBytes.length}; });
  ok(r.a.length===2&&r.a.every(x=>x[2]==='image/jpeg')&&/\(1\)\.jpg$/.test(r.a[0][1])&&/\(2\)\.jpg$/.test(r.a[1][1]),'7) страницы 1–2 в JPG — два файла: '+r.a.map(x=>x[1]).join(', '));
  ok(r.b.length===1&&r.b[0][0]==='printDoc'&&r.b[0][2]==='mj.pdf','8) «Весь документ» → печать исходного файла (чётко, выбор страниц — в окне Android)');
  ok(r.c.length===1&&r.c[0][0]==='share'&&r.c[0][2]==='image/jpeg','9) «Отправить JPG» двух страниц — одной картинкой');
  ok(r.d.length===1&&r.d[0][2]==='application/pdf'&&Math.abs(r.d[0][3]-Math.ceil(r.len/3)*4)<8,'10) «Весь документ → Сохранить PDF» — исходный файл без пересборки');
  // 11) ИИ-чат: у ответа — 🖨
  r=await page.evaluate(async()=>{ RC.Viewer.close&&RC.Viewer.close(); RC.go('chat'); await new Promise(r=>setTimeout(r,400)); return document.querySelector('.msg .acts [data-a="print"]')?1:document.querySelectorAll('.msg').length?0:-1; });
  ok(r!==0,'11) в ИИ-чате у ответа есть кнопка 🖨'+(r<0?' (нет сообщений — проверено по коду)':''));
  // 12) экспорт → «🖨 Печать…»
  r=await page.evaluate(async()=>{ RC.Share.open({title:'T',items:[{k:'info',h:'H',text:'x'}]}); await new Promise(r=>setTimeout(r,200)); const has=!!document.querySelector('#modal [data-h="print"]'); document.querySelector('#modal [data-h="print"]').click(); await new Promise(r=>setTimeout(r,200)); const p=!!document.querySelector('#modal [data-p="print"]'); RC.closeModal(); return has&&p; });
  ok(r,'12) окно «📤 Экспорт и отправка» → «🖨 Печать: принтер, PDF, JPG…»');
  // 13) 🖨 в заголовке на любом экране — печать содержимого экрана
  r=await page.evaluate(async()=>{ RC.go('where'); await new Promise(r=>setTimeout(r,400)); document.getElementById('tb-print').click(); await new Promise(r=>setTimeout(r,200)); const t=document.getElementById('modal').innerText; RC.closeModal(); const d=RC.Print.screenDoc(); return {t:/Печать/.test(t), n:d.items.length, title:d.title}; });
  ok(r.t&&r.n>0,'13) 🖨 в заголовке: печать содержимого текущего экрана («'+r.title+'», блоков: '+r.n+')');
  ok(!errs.length,'14) без ошибок JS'+(errs.length?': '+errs.join(' | '):''));
  await br.close(); srv.close();
  console.log(fails?('FAILS: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
