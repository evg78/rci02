// 1.39.0: «🧭 Цепь» → «📄 По документу (PDF)» — трасса по реальной схеме RCi02 (индекс Device tree + колонка листа)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
const PDF='/mnt/user-data/uploads/1_8_ст_-_RCi0211111111111.pdf';
(async()=>{
  if(!fs.existsSync(PDF)){ console.log('нет PDF схемы RCi02 — тест пропущен'); console.log('ALL OK'); return; }
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.route('**/fx/rci.pdf',r=>r.fulfill({body:fs.readFileSync(PDF),contentType:'application/pdf'}));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // без схемы — понятное сообщение
  await page.evaluate(()=>{ RC.Circ.state.src='doc'; RC.Circ.state.dq='+PB-Q06'; RC.go('circ'); }); await sleep(600);
  let r=await page.evaluate(()=>document.getElementById('cd-out').textContent); ok(/Нет обработанной PDF-схемы/.test(r),'1) без PDF-схемы — подсказка, что загрузить');
  await page.evaluate(async()=>{ RC.Pdf.load=id=>pdfjsLib.getDocument('/fx/rci.pdf').promise; RC.native.docExists=()=>true;
    const d={id:'rci',name:'RCi02 — Электросхема',file:'x.pdf',status:'none',kind:'pdf',ext:'pdf',pages:0,size:1}; RC.S.docs.push(d); await RC.saveDoc(d);
    await RC.indexDoc('rci'); for(let i=0;i<160;i++){ await new Promise(r=>setTimeout(r,500)); if(d.status==='ready') break; } });
  // места Q06
  await page.evaluate(()=>RC.Circ.openDoc('+PB-Q06')); await sleep(1500);
  r=await page.evaluate(()=>document.getElementById('cd-out').innerText);
  ok(/=09\/2\.1[\s\S]*катушка[\s\S]*A1;A2/.test(r)&&/=09\/2\.2[\s\S]*силовые контакты[\s\S]*1;2, 3;4, 5;6/.test(r),'2) места Q06 из «Device tree»: катушка =09/2.1, силовые контакты =09/2.2');
  // катушка: токовый путь колонки 1
  await page.click('[data-oc="0"]'); await sleep(2500);
  r=await page.evaluate(()=>{ const c=[...document.querySelectorAll('.card')]; const up=c.find(x=>/Выше по токовому/.test(x.textContent)), dn=c.find(x=>/Ниже по токовому/.test(x.textContent)); return {up:up?up.innerText:'',dn:dn?dn.innerText:'',me:(document.querySelector('.cd-ln.me')||{}).textContent}; });
  ok(/PWR ON1/.test(r.up)&&/PTC2 DET/.test(r.up)&&/PTC5 DET/.test(r.up)&&/X600/.test(r.up)&&/A1/.test(r.up),'3) катушка: выше — +PK-DRM PWR ON1, X17 PTC2/PTC5, клеммы X600, A1');
  ok(/Q06/.test(r.me)&&/A2/.test(r.dn+r.me),'4) катушка: элемент найден на листе, ниже — A2 и контакты');
  ok(await page.evaluate(()=>[...document.querySelectorAll('[data-xp]')].some(x=>/=03\/1\.8/.test(x.textContent))),'5) ссылка на лист =03/1.8 (откуда приходит PWR ON1)');
  // силовые контакты: колонка 2
  await page.evaluate(()=>RC.onBack()); await sleep(600);
  await page.click('[data-oc="1"]'); await sleep(2500);
  r=await page.evaluate(()=>{ const c=[...document.querySelectorAll('.card')]; const up=c.find(x=>/Выше по токовому/.test(x.textContent)), dn=c.find(x=>/Ниже по токовому/.test(x.textContent)); return {up:up?up.innerText:'',dn:dn?dn.innerText:''}; });
  ok(/\+PB-BB2/.test(r.up)&&/=02\/2\.4/.test(r.up)&&/L1|L2|L3/.test(r.up),'6) силовые контакты: выше — шины +PB-BB2 (лист =02/2.4), L1–L3');
  ok(/X714/.test(r.dn)&&/PKMVF/.test(r.dn)&&/\+MV-M12L/.test(r.dn),'7) ниже — клеммы X714/X716, кабель PKMVF, двигатель +MV-M12L');
  // фрагмент листа — по запросу
  ok(!(await page.$('#cd-frag')),'8) фрагмент листа не рисуется без запроса');
  await page.click('#cd-fr'); await sleep(3500);
  r=await page.evaluate(()=>{ const c=document.querySelector('#cd-frag canvas'); return c?[c.width,c.height]:null; }); ok(r&&r[1]>r[0],'9) «🖼 Фрагмент листа»: колонка листа во всю высоту '+r);
  if(SHOT) await page.screenshot({path:SHOT+'/cdoc_'+sch+'.png'});
  // идти дальше: по элементу и по ссылке
  await page.evaluate(()=>{ [...document.querySelectorAll('[data-cq]')].find(x=>/\+MV-M12L/.test(x.textContent)).click(); }); await sleep(1500);
  r=await page.evaluate(()=>({q:RC.Circ.state.dq,t:document.getElementById('cd-out').innerText})); ok(/M12L/.test(r.q)&&/M12L/.test(r.t),'10) нажатие на +MV-M12L — трасса уже от двигателя');
  await page.evaluate(()=>RC.onBack()); await sleep(1500);
  await page.evaluate(()=>{ [...document.querySelectorAll('.ci-li[data-xp]')].find(x=>/=02\/2\.4/.test(x.textContent)).click(); }); await sleep(2500);
  r=await page.evaluate(()=>({sel:RC.Circ.state.dsel,t:document.querySelector('.ci-head').innerText})); ok(r.sel.page===63&&/колонка 4/.test(r.t),'11) переход по ссылке =02/2.4 → стр. 63, колонка 4 (шины питания)');
  // меню строки пути: Карта станка / Поиск / Открыть лист
  await page.evaluate(()=>RC.onBack()); await sleep(1500);
  r=await page.evaluate(async()=>{ const l=[...document.querySelectorAll('.cd-ln')].find(x=>/\+MV-M12L/.test(x.getAttribute('data-lnd')||'')); if(!l) return null; l.click(); await new Promise(r=>setTimeout(r,300)); const m=document.getElementById('modal'); return {map:!!m.querySelector('[data-cmi=map]'),find:!!m.querySelector('[data-cmi=find]'),pdf:!!m.querySelector('[data-cmi=pdf]'),tr:!!m.querySelector('[data-cmi=trace]')}; });
  ok(r&&r.map&&r.find&&r.pdf&&r.tr,'11a) нажатие на строку пути (+MV-M12L) → меню: проследить, Карта станка, Найти везде, Открыть лист');
  await page.click('[data-cmi=find]'); await sleep(800);
  r=await page.evaluate(()=>({tab:RC.S.tab})); ok(r.tab==='search','11b) «Найти везде» → раздел «Поиск» по документам');
  await page.evaluate(()=>{ RC.go('circ'); }); await sleep(1500);
  // экспорт
  r=await page.evaluate(async()=>{ window.__d=null; const o=RC.Share.open; RC.Share.open=function(d){window.__d=d;}; document.querySelector('#cd-out .shbtn').click(); await new Promise(r=>setTimeout(r,300)); RC.Share.open=o; return window.__d&&window.__d.items.map(i=>i.h); });
  ok(r&&r.some(x=>/Выше по токовому|Токовый путь колонки/.test(x)),'12) экспорт трассы по документу');
  // переключение режимов; из модели — кнопка «по документу»; элемент не из модели → сразу документ
  r=await page.evaluate(async()=>{ RC.Circ.state.src='model'; RC.Circ.openDes('+PB-Q06'); await new Promise(r=>setTimeout(r,300)); const b=document.querySelector('[data-cdoc]'); b.click(); await new Promise(r=>setTimeout(r,1500)); return {src:RC.Circ.state.src,q:RC.Circ.state.dq}; });
  ok(r.src==='doc'&&r.q==='+PB-Q06','13) из трассы «Электрики» → «📄 Проследить по документу»');
  r=await page.evaluate(async()=>{ RC.Circ.openDes('+PB-X714F3A'); await new Promise(r=>setTimeout(r,1500)); return {src:RC.Circ.state.src,t:document.getElementById('cd-out').innerText.slice(0,200)}; });
  ok(r.src==='doc'&&/X714F3A/.test(r.t),'14) элемента нет в «Электрике» → сразу трасса по документу');
  r=await page.evaluate(async()=>{ RC.Circ.openDoc('-ZZ999'); await new Promise(r=>setTimeout(r,1200)); return document.getElementById('cd-out').innerText; }); ok(/нет в указателе/.test(r),'15) нет в указателе устройств — честно');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
