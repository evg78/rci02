// 1.41.0: «Электрика» и «Цепь» для CRX82, CRP92, RCE2+ (+ связи с «Где что», «Картой станка», трассой по PDF)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const SHOT=process.env.SHOT||'';
const CRX='/tmp/claude-0/sch/crx82.pdf', CRP='/tmp/claude-0/sch/crp92.pdf';
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // выбор станка
  await page.evaluate(()=>RC.Mach.openEl('ov')); await sleep(500);
  let r=await page.evaluate(()=>[...document.querySelectorAll('.mel-mach [data-me=mach]')].map(b=>b.textContent));
  ok(r.join(',')==='RCi02,CRX82,CRP92,RCE2+','1) выбор станка: '+r.join(', '));
  ok(await page.evaluate(()=>!!document.querySelector('.hmi')),'2) у RCi02 — терминал и пульт как раньше');
  for (const [m,first,cnt,doc] of [['crx82','crx_ov',8,'97-449053'],['crp92','crp_ov',8,'97-450134'],['rce2s','rce_ov',8,'97-454245']]) {
    await page.click('.mel-mach [data-me=mach][data-v="'+m+'"]'); await sleep(500);
    r=await page.evaluate(()=>({d:RC.MachEl.state.d,opts:document.querySelectorAll('#mel-d option').length,txt:document.querySelector('.mel').innerText,hmi:!!document.querySelector('.hmi'),svg:document.querySelectorAll('#mel-svg [data-e]').length}));
    ok(r.d===first&&r.opts===cnt&&r.txt.indexOf(doc)>=0&&!r.hmi&&r.svg>8,'3) '+m+': '+cnt+' схемы, электросхема '+doc+', без терминала RCi02, элементов '+r.svg);
    // все схемы рисуются, в каждой есть элементы с листами
    r=await page.evaluate(async(m)=>{ const E=RC.MachEl, out=[]; for (const k of E.ord(m)) { RC.Mach.openEl(k); await new Promise(r=>setTimeout(r,250)); out.push([k,document.querySelectorAll('#mel-svg [data-e]').length,document.querySelectorAll('#mel-svg .esh').length,document.querySelectorAll('#mel-svg .hot, #mel-svg path.ew.hot').length]); } return out; },m);
    ok(r.every(x=>x[1]>=6&&x[2]>=1&&x[3]>=2),'4) '+m+': все схемы рисуются, листы у элементов, провода под напряжением '+JSON.stringify(r));
    await page.evaluate(f=>RC.Mach.openEl(f),first); await sleep(300);
  }
  // CRX82: смазка — термисторное реле отключает катушку и двигатели
  await page.evaluate(()=>RC.Mach.openEl('crx_lub')); await sleep(400);
  r=await page.evaluate(()=>{ const E=RC.MachEl; const a=E.stateOf('crx_lub','M17'); E.setSt('crx_lub','F95',0); E.inv(); const b=E.stateOf('crx_lub','M17'), c=E.stateOf('crx_lub','Q06c'); E.setSt('crx_lub','F95',1); E.inv(); return {a:a.en,b:b.en,c:c.pass}; });
  ok(r.a&&!r.b&&!r.c,'5) CRX82: реле +PK-F95 сработало → катушка Q06 без питания → M17 обесточен');
  r=await page.evaluate(()=>{ const E=RC.MachEl; E.setSt('crx_ov','S1',0); E.inv(); const x=E.stateOf('crx_ov','A82').en; E.setSt('crx_ov','S1',1); E.inv(); const y=E.stateOf('crx_ov','A82').en; return [x,y]; });
  ok(!r[0]&&r[1],'6) CRX82: главный выключатель +PB-S1 выключен → охладитель +PV-A82 без питания');
  // CRP: привод — предзаряд через R13, затем K75
  r=await page.evaluate(()=>{ const E=RC.MachEl; E.setSt('crp_drv','K75',0); E.inv(); const a=E.stateOf('crp_drv','A62').en; E.setSt('crp_drv','K1',0); E.inv(); const b=E.stateOf('crp_drv','A62').en; E.setSt('crp_drv','K1',1); E.setSt('crp_drv','K75',1); E.inv(); return [a,b,E.node('crp_drv','M1').bom]; });
  ok(r[0]&&!r[1]&&/73kW/.test(r[2]),'7) CRP92: при открытом K75 звено заряжается через R13; K1 выключен — блок без питания; M1 73 кВт');
  // поиск по схемам: свой станок первым, другие с подписью станка
  await page.evaluate(()=>RC.Mach.openEl('rce_ov')); await sleep(400);
  await page.fill('#mel-q','Q06'); await sleep(300);
  r=await page.evaluate(()=>[...document.querySelectorAll('#mel-qr .chipbtn')].map(b=>b.textContent));
  ok(r.length>=4&&/Общая/.test(r[0])&&!/CRX82|RCi02/.test(r[0])&&r.some(x=>/CRX82/.test(x)),'8) поиск Q06: сначала RCE2+, потом другие станки с подписью ('+r.slice(0,4).join(' | ')+')');
  await page.fill('#mel-q','');
  // экспорт схемы другого станка
  r=await page.evaluate(async()=>{ RC.Mach.openEl('rce_lub','Q06'); await new Promise(r=>setTimeout(r,300)); const d=await RC.MachEl.elDoc('Q06'); return {w:d.warn||'',t:d.items.map(i=>i.h+': '+i.text).join('\n')}; });
  ok(/97-454245/.test(r.t+r.w)&&/PTC2/.test(r.t)&&/M12L/.test(r.t)&&!/RCi02 97-451736/.test(r.t),'9) экспорт элемента RCE2+: лист своей схемы 97-454245, катушка через PTC2, двигатели M12L');
  r=await page.evaluate(async()=>{ const d=await RC.MachEl.diagDoc(); return d.warn; }); ok(/RCE2\+ 97-454245/.test(r),'10) экспорт схемы — «по электросхеме RCE2+ 97-454245»');
  // «Цепь»: позиции разных станков не смешиваются
  r=await page.evaluate(async()=>{ const C=RC.Circ; const a=C.find('+PB-Q06'), b=C.find('c8|+PB-Q06'), c=C.find('+PB-Q06','crp92'), d=C.find('r2|+PB-Q06'); return [a&&a.dk,b&&b.dk,c&&c.dk,d&&d.dk]; });
  ok(!/_/.test(r[0])&&/^crx_/.test(r[1])&&/^crp_/.test(r[2])&&/^rce_/.test(r[3]),'11) +PB-Q06 у каждого станка своё: '+r.join(', '));
  r=await page.evaluate(async()=>{ RC.Circ.state.src='model'; RC.Circ.openDes('c8|+PB-Q06'); await new Promise(r=>setTimeout(r,500)); const c=[...document.querySelectorAll('.card')]; const t=document.querySelector('#view').innerText; return t; });
  ok(/CRX82/.test(r)&&/\+PK-F91/.test(r)&&/\+PK-F96/.test(r)&&/\+CR-PDS2/.test(r)&&/\+MC-M18/.test(r)&&!/\+MV-M12L/.test(r)&&/97-449053/.test(r),'12) цепь Q06 CRX82: катушка через F91…F96 от PDS2, двигатели до M18, без RCi02');
  r=await page.evaluate(async()=>{ RC.Circ.openDes('+PL-K75','rce2s'); await new Promise(r=>setTimeout(r,400)); return document.querySelector('#view').innerText; });
  ok(/\+PL-Q01/.test(r)&&/\+PL-F05/.test(r)&&/\+PL-K1/.test(r)&&/\+PD-A17/.test(r)&&/\+MV-M1/.test(r),'13) цепь +PL-K75 RCE2+: от Q01 → F05 → K1, дальше A17 → звено DC → двигатель M1');
  r=await page.evaluate(async()=>{ RC.Circ.state.sel=null; RC.Circ.state.q=''; RC.go('circ'); await new Promise(r=>setTimeout(r,500)); return [...document.querySelectorAll('.ci-mh')].map(x=>x.textContent); });
  ok(r.length===4&&/CRX82/.test(r[1])&&/RCE2\+/.test(r[3]),'14) список «Цепи» сгруппирован по станкам: '+r.map(x=>x.split(' ·')[0]).join(', '));
  // меню элемента цепи: «Где что» и карта — своего станка
  r=await page.evaluate(async()=>{ const w=RC.Circ.whereItem('+PB-Q06','crx82'), w2=RC.Circ.whereItem('+PB-Q06'); return [w&&w.id,w&&w.s,w2&&w2.id]; });
  ok(r[0]==='c8|+PB-Q06'&&r[1]==='crx82'&&r[2]==='+PB-Q06','15) «Где что» для элемента CRX82 — позиция CRX82 ('+r.join(', ')+')');
  // «Где что» / «Карта станка»: кнопки в «Электрику» и «Цепь» для CRX/CRP/RCE
  r=await page.evaluate(()=>{ const en=RC.MapTab._.elNode(RC.Where.api.build().byId['cp|+PB-Q06']); const en2=RC.MapTab._.elNode(RC.Where.api.build().byId['r2|+PL-Q01']); const en3=RC.MapTab._.elNode(RC.Where.api.build().byId['+PB-Q06']); return [en&&en.d,en2&&en2.d,en3&&en3.d]; });
  ok(/^crp_/.test(r[0])&&r[1]==='rce_ov'&&!/_/.test(r[2]),'16) Карта станка → «⚡ В Электрике» на схему своего станка: '+r.join(', '));
  r=await page.evaluate(async()=>{ RC.Where.open('cp|+PB-Q06'); await new Promise(r=>setTimeout(r,500)); const m=document.getElementById('modal'); const box=m&&m.classList.contains('on')?m:document; const b=box.querySelector('[data-wel]'), c=box.querySelector('[data-circ]'); return {b:b&&b.textContent,c:!!c}; });
  ok(r.b&&/Электрике/.test(r.b)&&r.c,'17) карточка «Где что» CRP92: «⚡ В «Электрике»» и «🧭 Проследить цепь»');
  r=await page.evaluate(async()=>{ const b=document.querySelector('[data-wel]'); b.click(); await new Promise(r=>setTimeout(r,600)); return [RC.S.tab,RC.MachEl.state.d,RC.MachEl.state.sel]; });
  ok(r[0]==='mach'&&/^crp_/.test(r[1])&&r[2]==='Q06','18) переход в «Электрику» CRP92 → схема CRP92, выбран Q06 ('+r[1]+')');
  // диагностика по шагам на схеме смазки CRX
  await page.evaluate(()=>RC.Mach.openEl('crx_lub')); await sleep(400);
  ok(await page.evaluate(()=>/Не работают двигатели смазки/.test(document.getElementById('mel-diag').innerText)),'19) CRX82: диагностика по шагам «Не работают двигатели смазки»');
  if(SHOT){ await page.evaluate(()=>RC.Mach.openEl('crx_ov')); await sleep(400); await page.screenshot({path:SHOT+'/crx_ov_'+sch+'.png',fullPage:false}); await page.evaluate(()=>RC.Mach.openEl('rce_drv')); await sleep(400); await page.evaluate(()=>document.getElementById('mel-wrap').scrollIntoView()); await page.screenshot({path:SHOT+'/rce_drv_'+sch+'.png'}); await page.evaluate(()=>RC.Mach.openEl('crx_lub')); await sleep(400); await page.evaluate(()=>document.getElementById('mel-wrap').scrollIntoView()); await page.screenshot({path:SHOT+'/crx_lub_'+sch+'.png'}); }
  // назад на RCi02 — всё как было
  await page.click('.mel-mach [data-me=mach][data-v="rci02"]'); await sleep(400);
  r=await page.evaluate(()=>({d:RC.MachEl.state.d,o:document.querySelectorAll('#mel-d option').length,hmi:!!document.querySelector('.hmi')}));
  ok(r.o===14&&!!r.hmi,'20) обратно RCi02: 14 схем и терминал');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  // ---- трасса по PDF CRX82 / CRP92 (Component Tree) ----
  if(fs.existsSync(CRX)&&fs.existsSync(CRP)){
    const ctx=await br.newContext({viewport:{width:412,height:860}}); const page=await ctx.newPage();
    const errs=[]; page.on('pageerror',e=>errs.push(e.message));
    await page.route('**/fx/crx.pdf',r=>r.fulfill({body:fs.readFileSync(CRX),contentType:'application/pdf'}));
    await page.route('**/fx/crp.pdf',r=>r.fulfill({body:fs.readFileSync(CRP),contentType:'application/pdf'}));
    await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
    await page.evaluate(async()=>{ RC.Pdf.load=id=>pdfjsLib.getDocument(id==='crx'?'/fx/crx.pdf':'/fx/crp.pdf').promise; RC.native.docExists=()=>true;
      for (const [id,nm] of [['crx','CRX82 97-449053 схема'],['crp','CRP92 схема 97-450134']]) { const d={id,name:nm,file:'x.pdf',status:'none',kind:'pdf',ext:'pdf',pages:0,size:1}; RC.S.docs.push(d); await RC.saveDoc(d); await RC.indexDoc(id); for(let i=0;i<200;i++){ await new Promise(r=>setTimeout(r,500)); if(d.status==='ready') break; } } });
    let r=await page.evaluate(async()=>{ const a=await RC.getSearcher('crx'), b=await RC.getSearcher('crp'); return [a.index.eplan,Object.keys(a.index.components).length,b.index.eplan,Object.keys(b.index.components).length,a.index.printedToPage['=09/2'],b.index.printedToPage['=09/2']]; });
    ok(r[0]&&r[1]>200&&r[2]&&r[3]>200&&r[4]===113&&r[5]===119,'21) указатель «Component Tree» CRX82/CRP92 прочитан ('+r.join(', ')+')');
    // CRX: выводы без колонок — колонка по подписи на листе
    await page.evaluate(()=>RC.Circ.openDoc('+PB-Q06','crx82')); await sleep(5000);
    r=await page.evaluate(()=>({t:document.getElementById('cd-out').innerText,doc:(document.getElementById('cd-docs')||{}).innerText}));
    ok(/CRX82/.test(r.doc)&&/катушка/.test(r.t)&&/силовые контакты/.test(r.t)&&/колонка 2/.test(r.t)&&/колонка 7/.test(r.t),'22) CRX82 +PB-Q06: катушка (колонка 2) и силовые контакты (колонка 7) — по подписям листа =09/2 (как ссылки 2.2 / 2.7 на листе)');
    await page.evaluate(()=>{ const x=[...document.querySelectorAll('[data-oc]')].find(e=>/катушка/.test(e.textContent)); x.click(); }); await sleep(3000);
    r=await page.evaluate(()=>{ const c=[...document.querySelectorAll('.card')]; const up=c.find(x=>/Выше по токовому/.test(x.textContent)); return up?up.innerText:''; });
    ok(/F9[1256]|X69[56]|PDS2|X100/.test(r),'23) CRX82 катушка Q06: выше по пути — реле F9x / клеммы X695–X696 ('+r.replace(/\s+/g,' ').slice(0,120)+')');
    // CRP: Component Tree с листами
    await page.evaluate(()=>RC.Circ.openDoc('+PB-Q06','crp92')); await sleep(4000);
    r=await page.evaluate(()=>({t:document.getElementById('cd-out').innerText,doc:(document.getElementById('cd-docs')||{}).innerText}));
    ok(/CRP92/.test(r.doc)&&/=09\/2\.2/.test(r.t)&&/катушка/.test(r.t)&&/=09\/2\.7/.test(r.t),'24) CRP92 +PB-Q06: места =09/2.2 (катушка) и =09/2.7 (силовые контакты)');
    ok(!errs.length,'без ошибок JS (PDF) '+errs.join('|'));
    await ctx.close();
  } else console.log('  (нет PDF CRX82/CRP92 — проверки трассы по PDF пропущены)');
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
