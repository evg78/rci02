// 1.38.0: полный экспорт (Карта, Где что, Станок, Ошибки) и «🧭 Проследить цепь»
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>{ window.__docs=[]; RC.Share.open=function(d){ window.__docs.push(d); }; });
  // --- экспорт «Карты станка»: всё, что в карточке, + картинки
  let r=await page.evaluate(async()=>{ const it=RC.Where.api.build().items.find(i=>i.i==='M12R'); RC.MapTab.show(it.id); await new Promise(r=>setTimeout(r,800));
    document.querySelector('#mp-card .shbtn').click(); await new Promise(r=>setTimeout(r,900)); const d=window.__docs.pop(); return {h:d.items.map(i=>i.h),txt:d.items.map(i=>i.text).join('\n'),imgs:(d.imgs||[]).length,meta:d.meta}; });
  ok(r.h.some(x=>/Где находится/.test(x))&&r.h.some(x=>/Узел станка/.test(x))&&r.h.some(x=>/Что это/.test(x))&&r.h.some(x=>/Артикул/.test(x))&&r.h.some(x=>/Листы принципиальной/.test(x))&&r.h.some(x=>/Электрике/.test(x)),'1) карта: все блоки карточки ('+r.h.length+')');
  ok(/0,25kW/.test(r.txt)&&/Буква «M»/.test(r.txt)&&/Смазка привода рапир/.test(r.txt)&&/=09\/2\.7/.test(r.txt),'2) карта: спецификация, буква, узел, лист схемы');
  ok(r.imgs===2,'3) карта: фрагмент листа + весь лист с отметкой');
  // --- «Где что»: карточка элемента — тот же полный экспорт; узел — свой
  r=await page.evaluate(async()=>{ RC.Where.open('+MV-M12R'); await new Promise(r=>setTimeout(r,300)); document.querySelector('#view .shbtn').click(); await new Promise(r=>setTimeout(r,900)); const d=window.__docs.pop(); return {n:d.items.length,imgs:(d.imgs||[]).length,sub:d.sub}; });
  ok(r.n>=5&&r.imgs===2&&/Где что/.test(r.sub),'4) «Где что» элемент: полный экспорт с картинками');
  r=await page.evaluate(async()=>{ const x=RC.Where.api.build(); RC.Where.state.sel={t:'m',id:x.mech[0].id}; RC.go('where'); await new Promise(r=>setTimeout(r,300)); const b=document.querySelector('#view .shbtn'); if(!b) return null; b.click(); await new Promise(r=>setTimeout(r,200)); const d=window.__docs.pop(); return {h:d.items.map(i=>i.h)}; });
  ok(r&&r.h.some(x=>/Где находится/.test(x))&&r.h.some(x=>/Что делает/.test(x)),'5) «Где что» узел: появился экспорт с описанием');
  // --- Станок: механика и Электрика
  r=await page.evaluate(async()=>{ RC.go('mach'); await new Promise(r=>setTimeout(r,400)); document.querySelector('#view [data-m=sel][data-id]').click(); await new Promise(r=>setTimeout(r,300)); const b=document.querySelector('.mach-info .shbtn'); if(!b) return null; b.click(); await new Promise(r=>setTimeout(r,200)); const d=window.__docs.pop(); return d.items.map(i=>i.h); });
  ok(r&&r.indexOf('Что это')>=0&&r.indexOf('Как работает')>=0&&r.indexOf('Где на станке')>=0,'6) Станок → механика: экспорт');
  r=await page.evaluate(async()=>{ RC.Mach.openEl('ov','Q06'); await new Promise(r=>setTimeout(r,600)); const b=document.querySelector('#mel-info .shbtn'); if(!b) return null; b.click(); await new Promise(r=>setTimeout(r,200)); const d=window.__docs.pop(); return {t:d.title,h:d.items.map(i=>i.h)}; });
  ok(r&&/Q06/.test(r.t)&&r.h.indexOf('Состояние в модели')>=0&&r.h.indexOf('По перечню элементов схемы')>=0,'7) Станок → Электрика: экспорт карточки элемента');
  // --- Проследить цепь
  ok(await page.$('#tabs [data-tab=circ]')!==null,'8) раздел «🧭 Цепь» в меню');
  r=await page.evaluate(()=>{ const t=RC.Circ.text(RC.Circ.find('+PB-Q06')); return t; });
  ok(/NET[\s\S]*L7[\s\S]*S1[\s\S]*Q06/.test(r.split('КУДА УХОДИТ')[0]),'9) Q06: питание от ввода сети → фильтр L7 → S1 → шины → Q06');
  ok(/M12L/.test(r)&&/M12R/.test(r)&&/переход на схему/.test(r),'10) Q06: потребители — двигатели смазки M12L, M12R (через схему «Смазка»)');
  ok(/УПРАВЛЕНИЕ[\s\S]*SUP3[\s\S]*DRM[\s\S]*PTC2[\s\S]*PTC5[\s\S]*катушка/.test(r),'11) Q06: катушка — 24 В (SUP3 → ICO → DRM) через контакты PTC2, PTC5');
  ok((r.match(/→ \+MV-M12L —/g)||[]).length===1,'12) потребители без повторов');
  // долгое нажатие в «Электрике» → пункт меню
  r=await page.evaluate(async()=>{ RC.Mach.openEl('lub','Q06c'); await new Promise(r=>setTimeout(r,500)); RC.MachEl.menu(document.getElementById('view'),'Q06c'); await new Promise(r=>setTimeout(r,200)); const b=document.querySelector('#modal [data-mo=trace]'); if(!b) return null; b.click(); await new Promise(r=>setTimeout(r,400)); return {tab:RC.S.tab,sel:RC.Circ.state.sel}; });
  ok(r&&r.tab==='circ'&&r.sel.id==='Q06c','13) «Электрика»: долгое нажатие → «🧭 Проследить цепь»');
  r=await page.evaluate(()=>({h:[...document.querySelectorAll('.ci-h')].map(x=>x.textContent),st:document.querySelectorAll('.ci-st').length,me:document.querySelectorAll('.ci-st.me').length,svg:!!document.querySelector('.ci-svg')}));
  ok(r.h.some(x=>/Откуда/.test(x))&&r.h.some(x=>/Куда уходит/.test(x))&&r.h.some(x=>/Управление/.test(x))&&r.st>10&&!r.svg,'14) экран цепи: текст и ссылки, мнемосхема — только по запросу');
  await page.click('#ci-mn'); await sleep(300);
  r=await page.evaluate(()=>({svg:document.querySelectorAll('.ci-svg rect').length})); ok(r.svg>=6,'15) «🖼 Мнемосхема» по кнопке: блоков '+r.svg);
  if(SHOT) await page.screenshot({path:SHOT+'/circ_'+sch+'.png'});
  r=await page.evaluate(async()=>{ document.querySelector('.ci-top .shbtn').click(); await new Promise(r=>setTimeout(r,800)); const d=window.__docs.pop(); return {h:d.items.map(i=>i.h),img:(d.imgs||[]).length}; });
  ok(r.h.indexOf('Откуда приходит питание')>=0&&r.h.some(x=>/Управление/.test(x))&&r.img===1,'16) экспорт цепи (с мнемосхемой, когда она включена)');
  // переход «проследить от этого элемента», «назад»
  await page.click('#ci-mn'); await sleep(200);
  await page.click('.ci-st:not(.me) [data-cs]'); await sleep(300);
  r=await page.evaluate(()=>({h:RC.Circ.state.hist.length,b:RC.onBack(),sel:RC.Circ.state.sel.id})); ok(r.h===1&&r.b&&r.sel==='Q06c','17) 🧭 от другого элемента и «Назад» к предыдущему');
  // карта / где что: кнопка и долгое нажатие
  r=await page.evaluate(async()=>{ RC.Where.open('+PB-Q06'); await new Promise(r=>setTimeout(r,300)); return !!document.querySelector('#view [data-circ]'); }); ok(r,'18) «Где что»: кнопка «🧭 Проследить цепь»');
  r=await page.evaluate(async()=>{ const it=RC.Where.api.build().items.find(i=>i.i==='M12R'); RC.MapTab.show(it.id); await new Promise(r=>setTimeout(r,800)); return !!document.querySelector('#mp-card [data-ma=circ]'); }); ok(r,'19) «Карта станка»: кнопка в карточке');
  const bx=await page.evaluate(()=>{ const e=document.querySelector('#mp-mk .mpm.sel'); const b=e.getBoundingClientRect(); return [b.left+b.width/2,b.top+b.height/2]; });
  await page.mouse.move(bx[0],bx[1]); await page.mouse.down(); await sleep(750); await page.mouse.up(); await sleep(400);
  r=await page.evaluate(async()=>{ const m=document.getElementById('modal'); const it=[...m.querySelectorAll('[data-sm]')].map(x=>x.getAttribute('data-sm')); m.querySelector('[data-sm=circ]').click(); await new Promise(r=>setTimeout(r,500)); return {it,tab:RC.S.tab,sel:RC.Circ.state.sel&&RC.Circ.state.sel.id}; }); ok(r.it.indexOf('on')>=0&&r.tab==='circ'&&r.sel==='M12R','20) «Карта»: долгое нажатие на метку → меню (имитация, цепь…) → цепь M12R');
  // меню карточки цепи: Карта станка и Поиск
  r=await page.evaluate(async()=>{ RC.Circ.state.src='model'; RC.Circ.openDes('+PB-Q06'); await new Promise(r=>setTimeout(r,400));
    const c=[...document.querySelectorAll('.ci-st[data-st]')].find(x=>/M12L/.test(x.textContent)&&/lub\|M12L/.test(x.getAttribute('data-st')));
    c.querySelector('.ci-n').click(); await new Promise(r=>setTimeout(r,200)); const m=document.getElementById('modal'); return {t:m.textContent,map:!!m.querySelector('[data-cmi=map]'),find:!!m.querySelector('[data-cmi=find]')}; });
  ok(r.map&&r.find&&/Показать на Карте станка/.test(r.t)&&/Найти везде/.test(r.t),'21a) нажатие на карточку цепи → меню: «🗺 Показать на Карте станка», «🔍 Найти везде»');
  await page.click('[data-cmi=map]'); await sleep(700);
  r=await page.evaluate(()=>({tab:RC.S.tab,sel:RC.MapTab.state.sel})); ok(r.tab==='map'&&r.sel==='+MV-M12L','21b) «Показать на Карте станка» → метка +MV-M12L на листе');
  r=await page.evaluate(async()=>{ RC.Circ.openDes('+PB-Q06'); await new Promise(r=>setTimeout(r,400)); [...document.querySelectorAll('.ci-st[data-st]')][2].querySelector('.ci-n').click(); await new Promise(r=>setTimeout(r,200)); document.querySelector('[data-cmi=find]').click(); await new Promise(r=>setTimeout(r,500)); return {tab:RC.S.tab,q:RC.Where.state.q}; });
  ok((r.tab==='where'&&r.q)||r.tab==='search','21c) «Найти везде» → поиск ('+r.tab+')');
  // нет в модели — честное сообщение
  r=await page.evaluate(async()=>{ RC.Circ.openDes('+ZZ-X999'); await new Promise(r=>setTimeout(r,200)); return document.getElementById('modal').textContent; }); ok(/не построена/.test(r)&&/дорисовывать не буду/.test(r),'21) элемента нет в схемах — честно, без выдумок');
  await page.evaluate(()=>RC.closeModal());
  // список/поиск
  r=await page.evaluate(async()=>{ RC.Circ.state.sel=null; RC.Circ.state.q='смазк'; RC.go('circ'); await new Promise(r=>setTimeout(r,200)); return document.querySelectorAll('.ci-li').length; }); ok(r>=3,'22) поиск элементов для цепи: '+r);
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
