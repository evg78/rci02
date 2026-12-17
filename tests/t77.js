// 1.58.0: «🖥 Экраны терминала» — фото экранов HMI с разметкой, справочник сообщений MLC / загрузки, связь с распознаванием
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  const bad=[]; page.on('response',r=>{ if(/img\/ph\//.test(r.url())&&r.status()>=400) bad.push(r.url()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{ const S=RC.HMI.screens, codes=RC.HMI.msgs.map(m=>m.c); const L=[].concat(...S.map(p=>[].concat(...p.s.map(s=>s.L||[]))));
    return {n:S.length, s:S.reduce((a,p)=>a+p.s.length,0), m:codes.length, inPh:S.every(p=>RC.PHOTOS.photos.includes(p)), box:S.every(p=>p.s.every(s=>s.x>=0&&s.y>=0&&s.x+s.w<=1.001&&s.y+s.h<=1.001&&s.w>0&&s.h>0)),
      bad:L.filter(l=>(l.startsWith('h:')&&!S.some(p=>p.id===l.slice(2)))||(l.startsWith('e:')&&!/^\d+$/.test(l.slice(2))&&!codes.includes(l.slice(2)))) }; });
  ok(r.n>=50&&r.s>=200&&r.m>=50,'1) экранов '+r.n+', отметок '+r.s+', сообщений '+r.m);
  ok(r.inPh&&r.box&&!r.bad.length,'2) экраны в галерее фото, отметки внутри фото, ссылки целы '+r.bad.join(','));
  // галерея: альбом «Экраны терминала» и фильтр по типу
  r=await page.evaluate(async()=>{ const P=RC.Photos.state; P.open=null; P.q=''; P.m=''; P.al='hm'; P.ty=''; RC.go('ph'); await new Promise(r=>setTimeout(r,200));
    const all=document.querySelectorAll('.ph-card').length; const im=[...document.querySelectorAll('.ph-card img')]; im.forEach(i=>i.loading='eager'); await new Promise(r=>setTimeout(r,2500));
    const ld=im.filter(i=>i.naturalWidth>0).length; document.querySelector('[data-phty="mlc"]').click(); await new Promise(r=>setTimeout(r,200));
    return {all, ld, mlc:document.querySelectorAll('.ph-card').length, chip:!!document.querySelector('[data-pha2="hm"].pri')}; });
  ok(r.all===58&&r.ld===58&&r.chip,'3) альбом «🖥 Экраны терминала»: '+r.all+' фото, загружено '+r.ld);
  ok(r.mlc>=10&&r.mlc<r.all,'4) фильтр «Новый HMI RCi02-MLC»: '+r.mlc);
  // главный экран терминала: нажатие на поле 300 → пояснение
  r=await page.evaluate(async()=>{ const P=RC.Photos.state; P.al=''; P.ty=''; P.marks=true; RC.Photos.open('hm_000'); await new Promise(r=>setTimeout(r,200));
    const p=RC.PHOTOS.photos.find(x=>x.id==='hm_000'), k=p.s.findIndex(s=>/Поле 300/.test(s.n)); document.querySelectorAll('.ph-vw .ph-mk')[k].click(); await new Promise(r=>setTimeout(r,200));
    const inf=document.querySelector('.ph-info').innerText; const k2=p.s.findIndex(s=>/Кнопка 7/.test(s.n)); document.querySelectorAll('.ph-li')[k2].click(); await new Promise(r=>setTimeout(r,200));
    const b=document.querySelector('.ph-info [data-hml^="h:"]'); const lbl=b&&b.textContent; b.click(); await new Promise(r=>setTimeout(r,200));
    return {inf, lbl, open:RC.Photos.state.open, chip:/Терминал CRP/.test(document.getElementById('view').innerText)}; });
  ok(/дата и время/i.test(r.inf),'5) главный экран: поле 300 — «'+r.inf.split('\n')[1]+'»');
  ok(r.open==='hm_050'&&r.chip,'6) кнопка 7 → переход «'+r.lbl+'» открывает экран сервисного меню');
  // сообщение MLC с экрана → справочник
  r=await page.evaluate(async()=>{ RC.Photos.open('hm_003'); await new Promise(r=>setTimeout(r,200)); const p=RC.PHOTOS.photos.find(x=>x.id==='hm_003'), k=p.s.findIndex(s=>/MLC:50:110/.test(s.n));
    document.querySelectorAll('.ph-li')[k].click(); await new Promise(r=>setTimeout(r,200)); document.querySelector('.ph-info [data-hml="e:MLC:50:110"]').click(); await new Promise(r=>setTimeout(r,300));
    const v=document.getElementById('view').innerText; return {t:document.getElementById('title').textContent, v, an:!!document.querySelector('[data-hml="e:7122"]'), th:document.querySelectorAll('.eb-card [data-pho]').length}; });
  ok(r.t==='Коды ошибок'&&/POWER CABINET : DOOR : OPEN/.test(r.v)&&/ELEKTR TAMINOTI/.test(r.v)&&/дверца силового шкафа/i.test(r.v),'7) MLC:50:110 → справочник: EN / RU / UZ и пояснение');
  ok(r.an&&r.th>=3,'8) карточка: аналог 7122 в старом терминале и '+r.th+' фото экранов');
  r=await page.evaluate(async()=>{ document.querySelector('[data-hml="e:7122"]').click(); await new Promise(r=>setTimeout(r,300)); return {v:document.getElementById('view').innerText, back:!!document.querySelector('[data-hml="e:MLC:50:110"]')}; });
  ok(/ДВЕРЦА ШКАФА/.test(r.v)&&r.back,'9) 7122 → обратная ссылка на MLC:50:110 (новый HMI)');
  // фильтр источника, поиск по номеру CRP показывает фото экранов
  r=await page.evaluate(async()=>{ const B=RC.ErrorsBuiltin; B.state.src='HMI'; B.state.q=''; RC.go('errs'); await new Promise(r=>setTimeout(r,200)); const n=document.querySelectorAll('.eb-card').length;
    B.state.src='all'; B.state.q='DevHwMonitDrvM'; B.state.open={}; RC.go('errs'); await new Promise(r=>setTimeout(r,200)); const d=document.querySelectorAll('.eb-card').length;
    return {n, d, ex:RC.HMI.screensFor('4423').length, x7072:RC.HMI.screensFor('7072').length}; });
  ok(r.n>=50&&r.d>=1,'10) источник «🖥 Экраны HMI»: '+r.n+' записей; поиск «DevHwMonitDrvM» → '+r.d);
  ok(r.ex>=1&&r.x7072>=2,'11) номер 4423 → экранов '+r.ex+', 7072 → '+r.x7072);
  // распознавание текста экрана
  r=await page.evaluate(()=>{ const f=t=>RC.HMI.matchText(t).map(x=>x.m.c);
    return {a:f('POWER CABINET : DOOR : OPEN\nMLC:50:110\nPICK REGULATOR APP:2:1'), b:f('BOOTERRORS DrvM - CAN node problem : [BR node 40]'), c:f('EWFManager unable to copy to file X:\\LEVEL'), d:f('MLC 272 : 192'), e:f('обычный текст без кодов')}; });
  ok(r.a.includes('MLC:50:110')&&r.a.includes('APP:2:1')&&r.b.includes('XP:CAN40')&&r.c.includes('XP:EWF')&&r.d.includes('MLC:272:192')&&!r.e.length,'12) текст с фото экрана → записи: '+[r.a,r.b,r.c,r.d].map(x=>x.join('+')).join(' | '));
  r=await page.evaluate(async()=>{ const R=RC.Recog||{}; const st=R.state||(RC.Recog&&RC.Recog._st); return !!document; });
  // поиск в галерее по коду
  r=await page.evaluate(()=>({mlc:RC.Photos.search('MLC:50:110').length, drvm:RC.Photos.search('DrvM').length}));
  ok(r.mlc>=3&&r.drvm>=3,'13) поиск фото: MLC:50:110 → '+r.mlc+', DrvM → '+r.drvm);
  r=await page.evaluate(()=>{ let d=''; RC.chatDraft=t=>{d=t;}; RC.Photos.open('hm_075'); return new Promise(res=>setTimeout(()=>{ document.querySelector('.ph-li').click(); setTimeout(()=>{ document.querySelector('[data-pha=ai]').click(); res(d); },150); },150)); });
  ok(/экрана терминала/.test(r)&&/BOOTERRORS/.test(r),'14) «💬 Спросить ИИ» с экрана — вопрос про сообщение');
  ok(!bad.length,'15) нет битых картинок '+bad.join(' '));
  ok(!errs.length,'16) без ошибок JS '+errs.join(' | '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
