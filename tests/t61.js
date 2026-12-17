// 1.37.0: «Карта» — листы из переводов «(RU)» и все листы документа; «Файлы» — несколько папок на устройстве
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
const RCI='/mnt/user-data/uploads/1_8_ст_-_RCi0211111111111.pdf';
const HAVE_RCI=fs.existsSync(RCI);
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.route('**/fx/*.pdf',r=>r.fulfill({body:fs.readFileSync(r.request().url().includes('rci')&&HAVE_RCI?RCI:__dirname+'/fixtures/mjc_ru.pdf'),contentType:'application/pdf'}));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate((have)=>{
    RC.S.docs.push({id:'en1',name:'1_8_ст_-_RCi02',status:'ready',pages:265},{id:'ru2',name:'MJCxx-530 — Электросхема жаккарда (RU)',status:'ready',pages:3},{id:'ru3',name:'RCE2+ — Руководство оператора (RU)',status:'ready',pages:105});
    if(have) RC.S.docs.push({id:'ru1',name:'RCi02 — Электросхема (RU)',status:'ready',pages:265});
    const L={ru1:'/fx/rci.pdf',en1:'/fx/rci.pdf',ru2:'/fx/mjc.pdf',ru3:'/fx/mjc.pdf'}; RC.Pdf.load=id=>pdfjsLib.getDocument(L[id]).promise;
  },HAVE_RCI);
  // --- выбор PDF схемы
  let r=await page.evaluate(()=>({rce:RC.Where.api.schemDoc('rce2s'),rci:(RC.Where.api.schemDoc('rci02')||{}).id,rciRu:(RC.Where.api.schemDoc('rci02','ru')||{}).id,mjc:(RC.Where.api.schemDoc('mjc')||{}).id}));
  ok(r.rce===null,'1) руководство RCE2+ (RU) не принимается за электросхему RCE2+');
  ok(r.rci==='en1'&&r.mjc==='ru2','2) схема RCi02 — оригинал, жаккард — свой файл (не путается с RCi02)');
  if(HAVE_RCI) ok(r.rciRu==='ru1','3) перевод RCi02 (RU) находится');
  // --- карта: US — как было, RU — отдельные пункты только для схем с листами расположения
  await page.evaluate(()=>{ RC.MapTab.state.src='rci02'; RC.MapTab.state.ru=false; RC.MapTab.state.vid='39'; RC.go('map'); }); await sleep(800);
  r=await page.evaluate(()=>({img:document.getElementById('mp-img').getAttribute('src'),opts:[...document.querySelectorAll('#mp-src option')].map(o=>o.value+'='+o.textContent)}));
  ok(/v39\.png/.test(r.img),'4) по умолчанию — английский лист (как было)');
  ok(r.opts.filter(o=>/^[a-z0-9]+=🇺🇸 US/.test(o)).length===5,'5) все 5 схем на английском (US) на месте');
  ok(!r.opts.some(o=>/doc:|mjc|Руководство/i.test(o)),'6) не добавлено лишнего: ни жаккарда (нет листов расположения), ни руководств');
  if(HAVE_RCI){
    ok(r.opts.some(o=>/^rci02\|ru=🇷🇺 RU · RCi02/.test(o))&&r.opts.filter(o=>/\|ru=/.test(o)).length===1,'7) добавлен пункт 🇷🇺 RU для RCi02 (перевод есть только у неё в тесте)');
    await page.selectOption('#mp-src','rci02|ru'); await sleep(3500);
    r=await page.evaluate(()=>({img:document.getElementById('mp-img').src.slice(0,5),lst:(document.getElementById('mp-lst')||{}).textContent,vid:RC.MapTab.state.vid,mk:document.querySelectorAll('#mp-mk .mpm').length}));
    ok(r.img==='blob:'&&/перевода/.test(r.lst)&&r.vid==='39'&&r.mk>60,'8) RU: тот же лист =01+MV/3 из перевода, метки на месте ('+r.mk+')');
    if(SHOT) await page.screenshot({path:SHOT+'/ru_map_'+sch+'.png'});
    r=await page.evaluate(()=>{ let got=null; const o=RC.openPage; RC.openPage=function(id,p,hl){got=[id,p,hl];}; document.getElementById('mp-pdf').click(); RC.openPage=o; return got; });
    ok(r&&r[0]==='ru1'&&r[1]===39,'9) RU: «Этот лист в PDF» — страница перевода');
    await page.selectOption('#mp-src','rci02'); await sleep(600);
    r=await page.evaluate(()=>({img:document.getElementById('mp-img').getAttribute('src')})); ok(/v39\.png/.test(r.img),'10) обратно US — оригинальный лист');
    r=await page.evaluate(()=>{ let got=null; const o=RC.openPage; RC.openPage=function(id,p){got=[id,p];}; document.getElementById('mp-pdf').click(); RC.openPage=o; return got; });
    ok(r&&r[0]==='en1','11) US: «Этот лист в PDF» — оригинал');
  }
  r=await page.evaluate(()=>{ RC.S.docs.push({id:'ru4',name:'CRX82 97-449053 — Электросхема (RU)-1',status:'ready',pages:213}); return [RC.Where.api.schemDoc('crx82','ru').id, RC.MapTab.srcOptions().indexOf('crx82|ru')>=0]; });
  ok(r[0]==='ru4'&&r[1],'12) файл «CRX82 … (RU)-1.pdf» распознан, пункт 🇷🇺 RU для CRX82');
  // --- папки
  await page.evaluate(()=>{
    let n=0; const N=RC.native; N.available=true;
    N.pickFolder=()=>Promise.resolve(++n===1?{uri:'content://t/A',name:'Инструкции'}:{uri:'content://t/B',name:'Фото станка'});
    N.scanFolder=uri=>Promise.resolve(uri.endsWith('A')?[{key:'a1',name:'Руководство (RU).pdf',path:'a/Руководство (RU).pdf',size:100,mod:1},{key:'a2',name:'Схема.pdf',path:'a/Схема.pdf',size:200,mod:1}]:[{key:'b1',name:'IMG_1.jpg',path:'b/IMG_1.jpg',size:50,mod:1}]);
    let id=0; N.importFolderFile=(uri,key)=>Promise.resolve({id:'fd'+(++id),name:key==='b1'?'IMG_1.jpg':key==='a1'?'Руководство (RU).pdf':'Схема.pdf',kind:key==='b1'?'image':'pdf',ext:key==='b1'?'jpg':'pdf',size:100});
    N.releaseFolder=()=>{}; RC.indexDoc=()=>{}; RC.S.settings.folder={uri:'content://t/OLD',name:'Старая',auto:true,last:null};
    RC.go('docs');
  }); await sleep(400);
  r=await page.evaluate(()=>({n:RC.folders().length,old:RC.S.settings.folder}));
  ok(r.n===1&&!r.old,'14) прежняя одна папка перенесена в список папок');
  await page.click('#f-pick'); await sleep(300);
  ok(await page.$('.fpk[data-k=photo]')!==null,'15) выбор назначения папки (инструкции/схемы/фото/данные)');
  await page.click('.fpk[data-k=docs]'); await sleep(800);
  await page.click('#f-pick'); await sleep(300); await page.click('.fpk[data-k=photo]'); await sleep(800);
  r=await page.evaluate(()=>({f:RC.folders().map(f=>f.name+':'+f.kind),docs:RC.S.docs.filter(d=>d.src).map(d=>d.name),cards:document.querySelectorAll('.fold').length}));
  ok(r.f.length===3&&r.f[0]==="Старая:docs"&&r.f[1]==='Инструкции:docs'&&r.f[2]==='Фото станка:photo','16) подключено несколько папок: '+r.f.join(', '));
  ok(r.docs.length===3&&r.cards===3,'17) файлы из обеих папок импортированы: '+r.docs.join(', '));
  if(SHOT) await page.screenshot({path:SHOT+'/folders_'+sch+'.png',fullPage:false});
  await page.click('.fold[data-fu="2"] [data-fl]'); await sleep(300);
  r=await page.evaluate(()=>document.querySelectorAll('.card[data-id]').length); ok(r===1,'18) «Документы папки» — фильтр по папке');
  await page.click('#f-clr'); await sleep(200);
  await page.selectOption('.fold[data-fu="1"] [data-fk]','schem'); await sleep(200);
  r=await page.evaluate(()=>RC.folders()[1].kind); ok(r==='schem','19) назначение папки меняется');
  // перевод из папки появился в карте
    await page.evaluate(()=>{ RC.confirm=()=>Promise.resolve(true); }); await page.click('.fold[data-fu="0"] [data-fx]'); await sleep(300);
  r=await page.evaluate(()=>RC.folders().map(f=>f.name)); ok(r.length===2&&r.indexOf('Старая')<0,'21) отключение одной папки');
  r=await page.evaluate(async()=>{ let c=0; const s=RC.native.scanFolder; RC.native.scanFolder=u=>{c++;return s(u);}; await RC.syncAll(true); return c; }); ok(r===2,'22) «Проверить все» — обе папки');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
