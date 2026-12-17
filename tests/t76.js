// 1.56.0: «📸 Фото оборудования» — метки на фото → даташит, «Где что», карта, поиск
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
  let r=await page.evaluate(()=>{ const P=RC.PHOTOS.photos, ds=P.reduce((a,p)=>a.concat(p.s.filter(s=>s.ds).map(s=>s.ds)),[]); return {n:P.length, s:P.reduce((a,p)=>a+p.s.length,0), dsOk:ds.every(id=>RC.NETDATA.e.some(e=>e.id===id)), box:P.every(p=>p.s.every(s=>s.x>=0&&s.y>=0&&s.x+s.w<=1.001&&s.y+s.h<=1.001&&s.w>0&&s.h>0))}; });
  ok(r.n>=170&&r.s>=600,'1) фото: '+r.n+', меток: '+r.s);
  ok(r.dsOk&&r.box,'2) все метки внутри фото, ссылки на даташиты существуют');
  // галерея → все картинки грузятся
  r=await page.evaluate(async()=>{ RC.go('ph'); await new Promise(r=>setTimeout(r,200)); const im=[...document.querySelectorAll('.ph-card img')]; im.forEach(i=>i.loading='eager'); await new Promise(r=>setTimeout(r,1500)); await new Promise(r=>setTimeout(r,2500)); return {n:RC.PHOTOS.photos.length, c:im.length, ld:im.filter(i=>i.naturalWidth>0).length, t:document.getElementById('title').textContent}; });
  ok(r.c===r.n&&r.ld===r.n&&r.t==='Фото оборудования','3) галерея: '+r.c+' карточек, картинок загружено '+r.ld);
  // открыть фото samos, нажать на метку A263
  r=await page.evaluate(async()=>{ const p=RC.PHOTOS.photos.find(p=>p.s.some(s=>s.i==='A263'&&s.ds)); const k=p.s.findIndex(s=>s.i==='A263');
    RC.Photos.state.marks=true; RC.Photos.open(p.id); await new Promise(r=>setTimeout(r,200)); const mk=document.querySelectorAll('.ph-vw .ph-mk'); mk[k].click(); await new Promise(r=>setTimeout(r,200));
    const v=document.getElementById('view'); return {n:mk.length===p.s.length, sel:!!document.querySelector('.ph-mk.sel'), info:v.querySelector('.ph-info').innerText, w:v.querySelectorAll('[data-phw]').length, ds:!!v.querySelector('[data-pha=ds]')}; });
  ok(r.n&&r.sel,'4) метки на фото, выбранная подсвечена');
  ok(/A263/.test(r.info)&&r.ds&&r.w>=1,'5) по нажатию: описание, «📘 Даташит», «📍 Где что» ('+r.w+' поз.)');
  r=await page.evaluate(async()=>{ document.querySelector('[data-phw]').click(); await new Promise(r=>setTimeout(r,400)); return {t:document.getElementById('title').textContent, v:document.getElementById('view').innerText}; });
  ok(r.t==='Где что'&&/A263/.test(r.v)&&/На ваших фото/.test(r.v),'6) «📍 Где что» открывает карточку A263, в ней «📸 На ваших фото»');
  r=await page.evaluate(async()=>{ document.querySelector('#view [data-pho]').click(); await new Promise(r=>setTimeout(r,300)); return {t:document.getElementById('title').textContent, sel:!!document.querySelector('.ph-mk.sel'), info:(document.querySelector('.ph-info')||{}).innerText||''}; });
  ok(r.t==='Фото оборудования'&&r.sel&&/A263/.test(r.info),'7) из «Где что» — обратно на фото с выделенным устройством');
  r=await page.evaluate(async()=>{ document.querySelector('[data-pha=ds]').click(); await new Promise(r=>setTimeout(r,300)); const c=document.querySelector('.net[data-n="d-samos"]')||document.querySelector('.net'); return {t:document.getElementById('title').textContent, open:Object.keys(RC.Net.state.open)[0], ph:/Это устройство на ваших фото/.test(document.getElementById('view').innerText)}; });
  ok(r.t==='В сети: Van de Wiele'&&r.open&&r.ph,'8) «📘 Даташит» открывает карточку «'+r.open+'», в ней «📸 Это устройство на ваших фото»');
  // поиск
  r=await page.evaluate(()=>({k36:RC.Photos.search('K36').length, lenze:RC.Photos.search('Lenze 8400').length, x20:RC.Photos.search('X20BC0043').length, none:RC.Photos.search('qqqzzz').length}));
  ok(r.k36>=1&&r.lenze>=1&&r.x20>=1&&r.none===0,'9) поиск фото: K36 '+r.k36+', Lenze 8400 '+r.lenze+', X20BC0043 '+r.x20);
  r=await page.evaluate(()=>{ const d=document.createElement('div'); d.innerHTML=RC.Photos.blockHtml('3RN1013'); return {b:/На фото оборудования/.test(d.innerText), th:d.querySelectorAll('[data-pho]').length}; });
  ok(r.b&&r.th>=1,'10) блок для общего «Поиска»: 3RN1013 → «📸 На фото оборудования» ('+r.th+')');
  r=await page.evaluate(async()=>{ RC.Photos.state.open=null; RC.Photos.state.q='samos'; RC.go('ph'); await new Promise(r=>setTimeout(r,200)); return document.querySelectorAll('.ph-card').length; });
  ok(r>=1,'11) поиск в разделе «Фото»: samos → '+r);
  // скрыть метки, нажатие по зоне на картинке
  r=await page.evaluate(async()=>{ const p=RC.PHOTOS.photos[0]; RC.Photos.state.marks=false; RC.Photos.open(p.id); await new Promise(r=>setTimeout(r,300)); const img=document.querySelector('.ph-vw img'); const b=img.getBoundingClientRect(), s=p.s[0];
    img.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:b.left+(s.x+s.w/2)*b.width,clientY:b.top+(s.y+s.h/2)*b.height})); await new Promise(r=>setTimeout(r,200)); RC.Photos.state.marks=true; return {on:document.querySelectorAll('.ph-mk.on').length, sel:RC.Photos.state.sel}; });
  ok(r.on===1&&r.sel>=0,'12) метки скрыты, нажатие по устройству на фото всё равно выбирает его');
  r=await page.evaluate(()=>{ let d=''; RC.chatDraft=t=>{d=t;}; document.querySelector('[data-pha=ai]').click(); return d; });
  ok(/На фото оборудования/.test(r),'13) «💬 Спросить ИИ» готовит вопрос про устройство');
  // 1.57.0: фильтр по станку и альбому, новые даташиты
  r=await page.evaluate(async()=>{ const P=RC.Photos.state; P.open=null; P.q=''; P.m='crx82'; P.al='a2'; RC.go('ph'); await new Promise(r=>setTimeout(r,200));
    const c=document.querySelectorAll('.ph-card').length; P.m=''; P.al=''; return {c, ids:['d-vdw-crate','d-vdw-psu','d-cbi','d-hpc'].every(id=>RC.NETDATA.e.some(e=>e.id===id)), psu:RC.Photos.search('PS-CM2').length, cbi:RC.Photos.search('CBI').length, k37:RC.Photos.search('K37').length}; });
  ok(r.c>=20&&r.c<181,'16) фильтр «CRX82» + «Станки, шкафы» — '+r.c+' фото');
  ok(r.ids&&r.psu>=1&&r.cbi>=1&&r.k37>=3,'17) новые даташиты (кассета VDW, PS-CM2, CBI, HPC) и поиск: PS-CM2 '+r.psu+', CBI '+r.cbi+', K37 '+r.k37);
  r=await page.evaluate(()=>({drm:RC.Photos.search('DRM').length, delta:RC.Photos.search('AL095').length, dev:RC.Net.devCount(RC.NETDATA.e.find(e=>e.id==='d-drm')), it:RC.Photos.forItem(RC.LOC.items.find(i=>i.id==='+PK-DRM')).length}));
  ok(r.drm>=5&&r.delta>=1&&r.dev>=2&&r.it>=3,'18) плата DRM: фото '+r.drm+', из «Где что» +PK-DRM → фото '+r.it+'; Delta AL095: '+r.delta);
  r=await page.evaluate(async()=>{ const D=RC.NETDATA; const left=Object.keys(D.src).filter(k=>/client-support/.test(D.src[k].u)&&k!=='vdw_support');
    RC.Net.openUrl('app:photo:d-3tk28'); await new Promise(r=>setTimeout(r,200)); const t1=document.getElementById('title').textContent, n1=document.querySelectorAll('.ph-card').length, chip=!!document.getElementById('ph-dsx');
    RC.Net.openUrl('app:doc:+PK-DRM'); await new Promise(r=>setTimeout(r,300)); const t2=document.getElementById('title').textContent; RC.Photos.state.ds='';
    return {left, t1, n1, chip, t2}; });
  ok(!r.left.length&&r.t1==='Фото оборудования'&&r.n1>=3&&r.chip&&r.t2==='Поиск','19) источник «Ваше фото» → фото устройства ('+r.n1+'), «ваш документ» → поиск; заглушек client-support нет '+r.left.join(','));
  ok(!bad.length,'14) нет битых картинок '+bad.join(' '));
  ok(!errs.length,'15) без ошибок JS '+errs.join(' | '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
