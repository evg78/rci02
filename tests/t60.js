// 1.36.0: «🗺 Карта станка», подсветка в PDF (поворот, приближение, ‹ ›), подсветка после перехода в разделах
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
const PDF=fs.readFileSync(__dirname+'/fixtures/hl_test.pdf').toString('base64');
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // --- Карта станка
  ok(await page.$('#tabs [data-tab=map]')!==null,'1) раздел «Карта» в меню');
  await page.evaluate(()=>RC.go('map')); await sleep(700);
  let r=await page.evaluate(()=>({t:document.getElementById('title').textContent,mk:document.querySelectorAll('#mp-mk .mpm').length,cab:document.querySelectorAll('#mp-mk .mpm.cab').length,img:document.getElementById('mp-img').naturalWidth,sheets:document.querySelectorAll('#mp-v option').length,srcs:document.querySelectorAll('#mp-src option').length}));
  ok(r.t==='Карта станка'&&r.mk>60&&r.cab===5&&r.img>1000,'2) общий вид RCi02: метки '+r.mk+', шкафы '+r.cab);
  ok(r.sheets>=25&&r.srcs===5,'3) листы '+r.sheets+', схем '+r.srcs);
  // нажатие на метку
  const box=await page.evaluate(()=>{ const e=[...document.querySelectorAll('#mp-mk .mpm:not(.cab)')][5]; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2,id:e.getAttribute('data-m')}; });
  await page.mouse.click(box.x,box.y); await sleep(400);
  r=await page.evaluate(()=>({sel:RC.MapTab.state.sel,card:document.getElementById('mp-card').textContent,crop:!!document.querySelector('#mp-crop .mp-cimg').style.backgroundImage}));
  ok(r.sel&&/Где находится/.test(r.card)&&/Что это/.test(r.card)&&r.crop,'4) нажатие → карточка «что это / где», фрагмент листа ('+r.sel+')');
  // шкаф
  await page.evaluate(()=>{ RC.MapTab.state.sel=null; RC.go('map',true); }); await sleep(300);
  const cb=await page.evaluate(()=>{ const e=document.querySelector('#mp-mk .mpm.cab[data-cab=A5]'); const b=e.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; });
  await page.mouse.click(cb.x,cb.y); await sleep(300);
  r=await page.evaluate(()=>document.getElementById('mp-card').textContent);
  ok(/Шкаф A5/.test(r)&&/Листы этого шкафа/.test(r),'5) шкаф A5 → список его листов');
  await page.click('#mp-card [data-sv]'); await sleep(500);
  r=await page.evaluate(()=>RC.MapTab.state.vid); ok(r==='47','6) переход на лист шкафа ('+r+')');
  // поиск по карте
  await page.fill('#mp-q','S254'); await page.click('#mp-go'); await sleep(700);
  r=await page.evaluate(()=>({sel:RC.MapTab.state.sel,vid:RC.MapTab.state.vid,hl:document.querySelectorAll('#mp-mk .mpm.hl').length,z:RC.MapTab.state.zoom}));
  ok(r.sel==='+MV-S254'&&r.vid==='39'&&r.hl===1&&r.z>=3,'7) поиск S254 → лист, выбор, приближение');
  if(SHOT) await page.screenshot({path:SHOT+'/map_'+sch+'.png'});
  // фильтр по виду
  await page.fill('#mp-q',''); await page.evaluate(()=>{ RC.MapTab.state.q=''; RC.MapTab.state.sel=null; RC.go('map'); }); await sleep(300);
  await page.click('[data-kf=valve]'); await sleep(300);
  r=await page.evaluate(()=>({dim:document.querySelectorAll('#mp-mk .mpm.dim').length,on:document.querySelectorAll('#mp-mk .mpm:not(.dim):not(.cab)').length,li:document.querySelectorAll('#mp-li .mp-li').length}));
  ok(r.dim>0&&r.on>0&&r.li===r.on,'8) фильтр «Клапан»: '+r.on+' видно, '+r.dim+' приглушено');
  // переходы из карточки
  await page.evaluate(()=>RC.MapTab.show('+MV-S254')); await sleep(500);
  await page.click('#mp-card [data-ma=where]'); await sleep(300);
  r=await page.evaluate(()=>({t:RC.S.tab,sel:RC.Where.state.sel}));
  ok(r.t==='where'&&r.sel&&r.sel.id==='+MV-S254','9) карточка → «Где что»');
  r=await page.evaluate(()=>!!document.querySelector('#view [data-mapi]')); ok(r,'10) в «Где что» кнопка «🗺 На карте станка»');
  await page.click('#view [data-mapi]'); await sleep(500);
  r=await page.evaluate(()=>({t:RC.S.tab,sel:RC.MapTab.state.sel})); ok(r.t==='map'&&r.sel==='+MV-S254','11) «Где что» → карта');
  // элемент с другим источником (CRX82)
  r=await page.evaluate(()=>{ const it=RC.Where.api.build().items.find(i=>i.s==='crx82'&&i.mk&&i.mk.length); RC.MapTab.show(it.id); return {src:RC.MapTab.state.src,id:it.id}; }); await sleep(500);
  ok(r.src==='crx82'&&/crx82|CRX82/.test(await page.textContent('#mp-src option:checked')),'12) элемент CRX82 → карта CRX82');
  // блок «На карте станка» для Поиска
  r=await page.evaluate(()=>RC.MapTab.blockHtml('клапан ножниц')); ok(/На карте станка/.test(r),'13) блок «На карте станка» для Поиска');
  // назад снимает выбор
  r=await page.evaluate(()=>{ const a=RC.onBack(); return {a,sel:RC.MapTab.state.sel}; }); ok(r.a&&!r.sel,'14) «Назад» снимает выбор');
  // --- PDF: подсветка повёрнутого текста + приближение + переход
  await page.evaluate(async(b64)=>{const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const doc=await pdfjsLib.getDocument({data:bin}).promise;RC.Pdf.load=()=>Promise.resolve(doc); await RC.Viewer.open({docId:'t',name:'test',page:1,hl:['S254']});},PDF);
  await sleep(1500);
  r=await page.evaluate(()=>({h:RC.Viewer.hits(),mh:document.getElementById('v-mht').textContent,cur:document.querySelectorAll('#v-hl i.cur').length,sl:document.getElementById('v-wrap').scrollLeft}));
  ok(r.h.n===2&&r.h.zoom>1.5&&r.sl>0,'15) PDF: 2 совпадения (в т. ч. повёрнутый текст), приближено ×'+r.h.zoom.toFixed(1));
  ok(/S254/.test(r.mh)&&/1 из 2/.test(r.mh)&&r.cur===1,'16) плашка «1 из 2»');
  if(SHOT) await page.screenshot({path:SHOT+'/pdfhl_'+sch+'.png'});
  await page.click('#v-mhn'); await sleep(400);
  r=await page.evaluate(()=>RC.Viewer.hits().i); ok(r===1,'17) › — к следующему совпадению');
  await page.evaluate(()=>{RC.Viewer.setTerms(['a1']); return RC.Viewer.go(1);}); await sleep(1100);
  r=await page.evaluate(()=>RC.Viewer.hits().n); ok(r===1,'18) «A1» не путается с «A10»');
  await page.evaluate(()=>RC.Viewer.go(2)); await sleep(900);
  r=await page.evaluate(()=>document.getElementById('v-mht').textContent); ok(/нет в тексте/.test(r),'19) нет на странице — понятная подсказка');
  await page.click('#v-mhx'); await sleep(200);
  r=await page.evaluate(()=>({hid:document.getElementById('v-mh').hidden,n:RC.Viewer.hits().n})); ok(r.hid&&r.n===0,'20) ✕ убирает подсветку');
  await page.evaluate(()=>RC.Viewer.close());
  // --- подсветка после перехода (Где что → карточка)
  await page.evaluate(()=>{RC.Where.state.sel=null;RC.Where.state.q='клапан ножниц';RC.go('where');}); await sleep(400);
  await page.click('#view .wc'); await sleep(800);
  r=await page.evaluate(()=>({n:RC.QHL.count(),bar:document.getElementById('qhl-bar').hidden,m:[...document.querySelectorAll('mark.qhl')].map(m=>m.textContent).slice(0,4)}));
  ok(r.n>0&&!r.bar&&r.m.some(x=>/ножниц/i.test(x)),'21) «Где что» → карточка: слова запроса подсвечены ('+r.n+')');
  if(SHOT) await page.screenshot({path:SHOT+'/qhl_'+sch+'.png'});
  await page.click('#qhl-bar [data-q="1"]'); await sleep(200);
  r=await page.evaluate(()=>document.getElementById('qhl-t').textContent); ok(/2 из/.test(r),'22) › по совпадениям на экране');
  // База
  r=await page.evaluate(async()=>{ await RC.Base.ready; const x=await RC.Base.upsert({err:'Не срабатывает клапан ножниц справа',cause:'обрыв провода к клапану',fix:'заменили разъём',mach:'5'}); RC.QHL.arm('клапан ножниц'); RC.Base.open(x.id); await new Promise(r=>setTimeout(r,700)); return {t:RC.S.tab,n:RC.QHL.count()}; });
  ok(r.t==='base'&&r.n>=2,'23) переход в Базу — запрос подсвечен ('+r.n+')');
  // ✕ и смена раздела убирают
  await page.click('#qhl-bar [data-q=x]'); await sleep(100);
  r=await page.evaluate(()=>({n:document.querySelectorAll('mark.qhl').length,h:document.getElementById('qhl-bar').hidden})); ok(r.n===0&&r.h,'24) ✕ — подсветка снята');
  // PDF из «Где что» получает обозначение
  r=await page.evaluate(()=>{ let got=null; const o=RC.Viewer.open; RC.Viewer.open=function(x){got=x.hl;return Promise.resolve();}; const d={id:'dd',name:'RCi02 схема',status:'ready',pages:900}; RC.S.docs.push(d); RC.native.docExists=()=>true; RC.Where.api.openPdf(76,'=03/4','rci02','A1'); return new Promise(res=>setTimeout(()=>{RC.Viewer.open=o; RC.S.docs.pop(); res(got);},300)); });
  ok(Array.isArray(r)&&r[0]==='A1','25) «Где что» → лист PDF с подсветкой обозначения');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
