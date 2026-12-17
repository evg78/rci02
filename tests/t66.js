// 1.42.0: «🔌 Сигналы» — платы, модули, коробки датчиков, имитация срабатывания, RU/EN; новые схемы «Электрики»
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
  await page.evaluate(()=>{ localStorage.removeItem('sig.st'); RC.Sig.state.m='rci02'; RC.Sig.state.lang='ru'; RC.Sig.state.u=null; RC.Sig.state.tab='units'; RC.go('sig'); }); await sleep(500);
  let r=await page.evaluate(()=>({m:[...document.querySelectorAll('[data-sgm]')].map(b=>b.textContent),g:[...document.querySelectorAll('.ci-grp summary')].map(s=>s.textContent),t:document.getElementById('title').textContent}));
  ok(r.m.join(',')==='RCi02,RCi02 ст.2,CRX82,CRP92,RCE2+'&&r.g.length>=4&&/Сигналы/.test(r.t),'1) раздел «Сигналы»: 5 станков (вкл. RCi02 ст.2 97-451488), группы '+r.g.map(x=>x.split(' ').slice(1,3).join(' ')).join(' | '));
  // плата DRM
  r=await page.evaluate(()=>{ const d=RC.SIGD.rci02; const i=d.U.findIndex(u=>u.s==='=60/9'); document.querySelector('[data-sgu="'+i+'"]').click(); return i; }); await sleep(500);
  r=await page.evaluate(()=>({conn:[...document.querySelectorAll('.sg-ch')].map(x=>x.textContent),leds:document.querySelectorAll('.sg-pin .sg-led').length,t:document.querySelector('.ci-head').innerText}));
  ok(r.conn.indexOf('X17')>=0&&r.conn.indexOf('X5')>=0&&r.leds>20&&/Плата привода/.test(r.t),'2) плата DRM: разъёмы '+r.conn.slice(0,8).join(',')+'…, светодиодов '+r.leds);
  // имитация датчика PTC M12L через карточку вывода
  r=await page.evaluate(async()=>{ const p=[...document.querySelectorAll('.sg-pin')].find(x=>/PTC2A/.test(x.textContent)); p.click(); await new Promise(r=>setTimeout(r,300)); const m=document.getElementById('modal'); const t=m.innerText; m.querySelector('[data-sga=tog]').click(); await new Promise(r=>setTimeout(r,400)); const on=[...document.querySelectorAll('.sg-pin.on')].map(x=>x.textContent); return {t,on}; });
  ok(/PTC/.test(r.t)&&/M12L/.test(r.t)&&r.on.some(x=>/PTC2A/.test(x)),'3) вывод PTC2A → +MV-M12L; «⚡ Сработал» — вывод и светодиод горят');
  // этот же датчик на других платах/клеммах
  r=await page.evaluate(()=>{ const x=RC.Sig.ix('rci02'); return (x.dev['+MV-M12L']||[]).map(o=>RC.SIGD.rci02.U[o.u].s); });
  ok(r.length>=2,'4) +MV-M12L подключён в нескольких местах: '+r.join(', '));
  // коробка A79: датчик Heald stop (порт 8)
  await page.evaluate(()=>{ RC.Sig.state.act={}; RC.Sig.openUnit('rci02','=67/79'); }); await sleep(500);
  r=await page.evaluate(()=>({socks:document.querySelectorAll('.sg-sock').length,ports:[...document.querySelectorAll('.sg-ports .sg-pin')].map(x=>x.textContent)}));
  ok(r.socks===8&&r.ports.length===8&&r.ports.some(x=>/Heald|ремиз/i.test(x)),'5) коробка A79: 8 гнёзд, порты с назначением ('+r.ports[7]+')');
  r=await page.evaluate(async()=>{ const s=document.querySelector('.sg-sock[data-sgr="o|7"]'); s.dispatchEvent(new MouseEvent('click',{bubbles:true})); await new Promise(r=>setTimeout(r,300)); const m=document.getElementById('modal'); const t=m.innerText; const b=m.querySelector('[data-sga=tog]'); if(b) b.click(); await new Promise(r=>setTimeout(r,400)); return {t,lit:document.querySelectorAll('.sg-bled.on').length,act:Object.keys(RC.Sig.state.act.rci02||{})}; });
  ok(/S99/.test(r.t)&&r.lit===1&&r.act.indexOf('+MV-S99')>=0,'6) гнездо 8 → датчик +MV-S99; «Сработал» — светодиод гнезда горит ('+r.act.join(',')+')');
  if(SHOT) await page.screenshot({path:SHOT+'/sig_box_'+sch+'.png'});
  // тот же датчик на плате DRM (X15 HEALD)
  r=await page.evaluate(()=>{ const x=RC.Sig.ix('rci02'); return (x.dev['+MV-S99']||[]).map(o=>{const u=RC.SIGD.rci02.U[o.u]; return u.s;}); });
  ok(r.indexOf('=60/9')>=0&&r.indexOf('=67/79')>=0,'7) +MV-S99 виден и на DRM (=60/9), и на коробке A79: '+r.join(', '));
  // карточка датчика из списка «Датчики и кнопки»
  await page.evaluate(()=>{ RC.Sig.state.u=null; RC.Sig.state.tab='devs'; RC.Sig.state.q='S99'; RC.go('sig'); }); await sleep(400);
  r=await page.evaluate(async()=>{ document.querySelector('[data-sgd="+MV-S99"]').click(); await new Promise(r=>setTimeout(r,300)); return document.getElementById('modal').innerText; });
  ok(/Сработал — сигнал виден здесь/.test(r)&&/A79/.test(r)&&/горит/.test(r),'8) карточка датчика: где виден сигнал, индикатор «горит»');
  await page.evaluate(()=>RC.closeModal());
  // EN
  await page.evaluate(()=>{ RC.Sig.state.lang='en'; RC.Sig.openUnit('rci02','=67/79'); }); await sleep(400);
  r=await page.evaluate(()=>document.querySelector('.sg-ports').innerText);
  ok(/Heald stop/.test(r)&&!/ремиз/.test(r),'9) переключение EN — подписи как в схеме');
  await page.evaluate(()=>{ RC.Sig.state.lang='ru'; RC.go('sig',true); }); await sleep(300);
  // вид «как на листе»
  r=await page.evaluate(async()=>{ document.querySelector('[data-sgv=sheet]').click(); await new Promise(r=>setTimeout(r,400)); return {ov:document.querySelectorAll('.sg-ov').length,on:document.querySelectorAll('.sg-ov.on').length}; });
  ok(r.ov>=8&&r.on>=1,'10) «Как на листе»: выводы поверх листа, сработавший подсвечен ('+r.ov+'/'+r.on+')');
  // другие станки
  for (const m of ['crx82','crp92','rce2s']) {
    r=await page.evaluate(m=>{ const d=RC.SIGD[m]; const k={}; d.U.forEach(u=>k[u.k]=(k[u.k]||0)+1); return {k,devs:RC.Sig.ix(m).devs.length}; },m);
    ok(r.devs>100&&r.k.box>=3&&(r.k.board||0)>=3,'11) '+m+': '+JSON.stringify(r.k)+', датчиков/элементов '+r.devs);
  }
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.openUnit('crx82','=67/2'); await new Promise(r=>setTimeout(r,400)); return document.querySelector('.sg-ports').innerText; });
  ok(/PDS2/.test(r)&&/Y6|Y7/.test(r),'12) CRX82 коробка A72: порты ведут на плату +CR-PDS2, клапаны ножниц Y6/Y7');
  r=await page.evaluate(async()=>{ RC.Sig.openUnit('rce2s','=62/1'); await new Promise(r=>setTimeout(r,400)); return {c:[...document.querySelectorAll('.sg-ch')].map(x=>x.textContent).join(','),t:document.querySelector('.ci-head').innerText}; });
  ok(/X4/.test(r.c)&&/X8/.test(r.c)&&/CBIR/.test(r.t),'13) RCE2+ плата CBIR: разъёмы '+r.c.slice(0,40));
  // назад
  r=await page.evaluate(()=>{ RC.onBack(); RC.onBack(); return RC.Sig.state.u; }); ok(r===null,'14) «Назад» возвращает к списку');
  // экспорт
  r=await page.evaluate(async()=>{ RC.Sig.openUnit('rci02','=60/9'); await new Promise(r=>setTimeout(r,300)); window.__d=null; const o=RC.Share.open; RC.Share.open=function(d){window.__d=d;}; document.querySelector('.ci-head .shbtn').click(); await new Promise(r=>setTimeout(r,300)); RC.Share.open=o; return window.__d&&window.__d.items.map(i=>i.h); });
  ok(r&&r.indexOf('X17')>=0,'15) экспорт платы: разъёмы и выводы');
  // новые схемы «Электрики»
  r=await page.evaluate(()=>['crx82','crp92','rce2s'].map(m=>RC.MachEl.ord(m).length)); ok(r.join()==='8,8,8','16) «Электрика»: по 8 схем у CRX82, CRP92, RCE2+ ('+r.join()+')');
  r=await page.evaluate(()=>{ const E=RC.MachEl; const a=E.stateOf('crp_estop','O1b').en; E.setSt('crp_estop','ES3',0); E.inv(); const b=E.stateOf('crp_estop','O1b').en; E.setSt('crp_estop','ES3',1); E.inv(); return [a,b]; });
  ok(r[0]&&!r[1],'17) CRP92: нажат стоп верхней конструкции → реле K36 снимает разрешение (+PP-K1)');
  r=await page.evaluate(()=>{ const E=RC.MachEl; E.setSt('rce_kn','S2',0); E.inv(); const a=E.stateOf('rce_kn','M26').en, b=E.stateOf('rce_kn','A122').pass; E.setSt('rce_kn','S2',1); E.inv(); return [a,b,E.stateOf('rce_kn','A122').pass]; });
  ok(!r[1]&&r[2],'18) RCE2+: открыта защита ножа → модуль A263 снимает STO, привод ножа не работает');
  r=await page.evaluate(()=>{ const E=RC.MachEl; E.setSt('crx_pf','PTC',0); E.inv(); const a=E.stateOf('crx_pf','IN7').en; E.setSt('crx_pf','PTC',1); E.inv(); return [a,E.stateOf('crx_pf','IN7').en]; });
  ok(!r[0]&&r[1],'19) CRX82: перегрев M7 → реле F78 → вход PDS2 IN7');
  // «Натурально»
  r=await page.evaluate(()=>({a:RC.Sig.devLeds('rci02','+MV-S67').map(o=>RC.SIGNAT.boards[o.bk].led[o.i][2]),b:RC.Sig.devLeds('rci02','+MV-S99').map(o=>o.bk+':'+RC.SIGNAT.boards[o.bk].led[o.i][2]),c:RC.Sig.devLeds('rce2s','+MV-S104').map(o=>o.bk+':'+RC.SIGNAT.boards[o.bk].led[o.i][2])}));
  ok(r.a.indexOf('In 27')>=0&&r.b.indexOf('rci_drm:Heald')>=0&&r.c.indexOf('rce_drm:In 29')>=0,'20) светодиоды: S67 (игольчатый вал верх лев.) → DRM In 27; S99 → Heald; RCE2+ S104 → '+r.c.join(','));
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.state.nat=null; RC.Sig.state.u=null; RC.Sig.showDev('rci02','+MV-S67'); await new Promise(r=>setTimeout(r,300)); const m=document.getElementById('modal'); const t=m.innerText; m.querySelector('[data-sga=tog]').click(); await new Promise(r=>setTimeout(r,700)); return {t, nat:RC.Sig.state.nat, on:[...document.querySelectorAll('.nat-led.on')].length, fx:document.querySelectorAll('.nat-led.fx.on').length, img:document.querySelector('.nat-in img').getAttribute('src')}; });
  ok(/Натурально/.test(r.t)&&r.nat==='rci_drm'&&r.fx===1&&/rci_drm/.test(r.img),'21) «Сработал» у S67 → плата DRM (картинка листа), светодиод In 27 горит зелёным и выделен');
  r=await page.evaluate(async()=>{ RC.Sig.state.act.rci02['+MV-M12L']=1; RC.go('sig',true); await new Promise(r=>setTimeout(r,400)); const B=RC.SIGNAT.boards.rci_drm; return [...document.querySelectorAll('.nat-led.err')].map(e=>B.led[+e.getAttribute('data-nl')][2]); });
  ok(r.indexOf('PTC 2')>=0&&r.indexOf('PTC Error')>=0,'22) перегрев M12L (сработал термодатчик) → красные PTC 2 и PTC Error ('+r.join(',')+')');
  r=await page.evaluate(async()=>{ const l=document.querySelector('.nat-led.fx'); l.click(); await new Promise(r=>setTimeout(r,300)); const t=document.getElementById('modal').innerText; RC.closeModal(); return t; });
  ok(/In 27/.test(r)&&/X12/.test(r)&&/S67/.test(r),'23) нажатие на светодиод — карточка: X12 IN27, датчик S67');
  r=await page.evaluate(async()=>{ RC.onBack(); await new Promise(r=>setTimeout(r,300)); return {nat:RC.Sig.state.nat,tab:RC.Sig.state.tab,cards:document.querySelectorAll('.nat-card').length}; });
  ok(!r.nat&&r.tab==='nat'&&r.cards>=8,'24) «Назад» → список «Натурально» RCi02: платы, коробки, модули ('+r.cards+')');
  // Карта станка: меню имитации
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.simMenu('rce2s','+MV-M12L',function(){}); await new Promise(r=>setTimeout(r,300)); const m=document.getElementById('modal'); const items=[...m.querySelectorAll('[data-sm]')].map(b=>b.getAttribute('data-sm')); m.querySelector('[data-sm=flt]').click(); await new Promise(r=>setTimeout(r,700)); return {items,nat:RC.Sig.state.nat,err:document.querySelectorAll('.nat-led.err').length}; });
  ok(r.items.join()==='info,on,flt,sc,sig,nat,circ'&&r.nat==='rce_drm','25) долгое нажатие на «Карте»: меню ('+r.items.join(',')+') → «Обрыв» → плата DRM3');
  r=await page.evaluate(()=>{ RC.Sig.state.nat=null; RC.Sig.state.tab='nat'; RC.Sig.state.m='crx82'; RC.go('sig',true); return document.querySelector('#view').innerText; });
  ok(/нет листов компоновки плат/.test(r)&&/Коробки датчиков/.test(r),'26) CRX82 — честно: листов компоновки плат нет; коробки датчиков — нарисованы');
  // станок включён / выключен, нормально горящие цепи, аварийный стоп на CBI, коробка с фото, модули
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.state.pwr=true; RC.Sig.openNat('rce2s','rce_cbi'); await new Promise(r=>setTimeout(r,400)); const a={on:document.querySelectorAll('.nat-led.on').length,pwr:document.querySelectorAll('.nat-led.pwr').length}; document.querySelector('[data-npw]').click(); await new Promise(r=>setTimeout(r,400)); a.off=document.querySelectorAll('.nat-led.on,.nat-led.pwr').length; document.querySelector('[data-npw]').click(); await new Promise(r=>setTimeout(r,300)); RC.Sig.state.act.rce2s={'+UV-S97':1}; RC.go('sig',true); await new Promise(r=>setTimeout(r,300)); a.b2=document.querySelectorAll('.nat-led.b2').length; return a; });
  ok(r.on>5&&r.pwr>=4&&r.off===0&&r.b2===1,'27) станок включён: питание и нормально замкнутые цепи горят ('+r.on+'/'+r.pwr+'), выключен — всё погасло; аварийный стоп → «Error» CBI мигает 2×');
  r=await page.evaluate(async()=>{ RC.Sig.state.act={rce2s:{}}; RC.Sig.state.m='rce2s'; const u=RC.SIGD.rce2s.U.findIndex(u=>u.s==='=67/76'); const p=RC.SIGD.rce2s.U[u].o.find(p=>RC.Sig._.devsOf(p[1],p[2]).length); const dv=RC.Sig._.devsOf(p[1],p[2])[0]; RC.Sig.state.act.rce2s[dv]=3; RC.Sig.natAfter(dv); await new Promise(r=>setTimeout(r,500)); return {nat:RC.Sig.state.nat,img:(document.querySelector('.nat-in img')||{}).src||'',err:document.querySelectorAll('.nat-led.bx.err').length,dv}; });
  ok(/box_rce76/.test(r.img)&&r.err===1,'28) КЗ датчика '+r.dv+' → фото коробки A76 RCE2+, гнездо красное');
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; const ui=RC.SIGD.rci02.U.findIndex(u=>u.s==='=60/6'); RC.Sig.openMod('rci02',ui); await new Promise(r=>setTimeout(r,400)); return {mods:document.querySelectorAll('.nat-mod.safe').length,on:document.querySelectorAll('.nat-mod .nat-ml.on').length}; });
  ok(r.mods>=4&&r.on>=3,'29) модули безопасности RCi02 нарисованы, цепи аварийного стопа в норме горят ('+r.mods+' модулей, '+r.on+' горят)');
  // 1.45: плата SFC (ст.2), BCU, плата утка, выпрямитель тормоза, пневмоостров A223, клеммы X17 CRP92
  const lit=()=>page.evaluate(()=>{const b=RC.SIGNAT.boards[RC.Sig.state.nat];return [...document.querySelectorAll('.nat-led')].filter(e=>/ on| err| yel/.test(' '+e.className)).map(e=>b.led[+e.getAttribute('data-nl')][2]+'['+e.className.replace('nat-led','').replace(' lk','').trim()+']');});
  await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.state.pwr=true; RC.Sig.openNat('rci02b','rci_sfc'); await new Promise(r=>setTimeout(r,400)); });
  r=await page.evaluate(()=>({img:document.querySelector('.nat-in img').getAttribute('src'),pwr:document.querySelectorAll('.nat-led.pwr').length}));
  ok(/rci_sfc/.test(r.img)&&r.pwr>=3,'30) RCi02 ст.2: плата SFC с листа 97-451488, питание горит ('+r.pwr+')');
  await page.evaluate(async()=>{ RC.Sig.state.act={rci02:{'+MV-B3':1}}; RC.Sig.openNat('rci02','rci_bcu'); await new Promise(r=>setTimeout(r,400)); }); let a=await lit();
  await page.evaluate(async()=>{ RC.Sig.state.act={rci02:{'+MV-B3':2}}; RC.go('sig',true); await new Promise(r=>setTimeout(r,400)); }); let b=await lit();
  ok(a.join()==='BC1_Ex[on]'&&b.join()==='BC1_ERROR[err b1]','31) BCU: тормоз B3 сработал → BC1_Ex зелёный; обрыв → BC1_ERROR мигает ('+a+' / '+b+')');
  await page.evaluate(async()=>{ RC.Sig.state.act={rci02:{'+MV-S63A':1,'+MV-Y50':3}}; RC.Sig.openNat('rci02','rci_weft'); await new Promise(r=>setTimeout(r,400)); }); a=await lit();
  ok(a.indexOf('DET 1[on]')>=0&&a.indexOf('ERROR BRAKE 1[err bf]')>=0,'32) модуль утка: датчик S63A → DET 1; КЗ тормоза Y50 → ERROR BRAKE 1 часто мигает ('+a+')');
  await page.evaluate(async()=>{ RC.Sig.state.act={}; RC.Sig.state.m='rce2s'; RC.Sig.openNat('rce2s','rce_abr'); await new Promise(r=>setTimeout(r,400)); }); a=await lit();
  await page.evaluate(async()=>{ RC.Sig.state.act={rce2s:{'+MV-B1':2}}; RC.go('sig',true); await new Promise(r=>setTimeout(r,400)); }); b=await lit();
  ok(a.join()==='Stat[yel b1]'&&b.join()==='Err[err]','33) выпрямитель тормоза RCE2+: норма — Stat жёлтый мигает; обрыв тормоза B1 → Err красный ('+a+' / '+b+')');
  r=await page.evaluate(async()=>{ RC.Sig.state.act={}; const ui=RC.SIGD.rce2s.U.findIndex(u=>u.s==='=67/223'); RC.Sig.openMod('rce2s',ui); await new Promise(r=>setTimeout(r,400)); return [...document.querySelectorAll('#view img')].map(i=>i.getAttribute('src')).join(); });
  ok(/rce_a223/.test(r),'34) пневмоостров A223: фото с листа + строки модуля');
  r=await page.evaluate(async()=>{ RC.Sig.state.mod=null; RC.Sig.state.nat=null; RC.Sig.state.m='crp92'; RC.Sig.state.tab='nat'; RC.go('sig',true); await new Promise(r=>setTimeout(r,300)); document.querySelector('[data-ngt]').click(); await new Promise(r=>setTimeout(r,400)); const a=document.querySelectorAll('.nat-tl.on').length; RC.Sig.state.act={crp92:{'+SL-S16':1}}; RC.go('sig',true); await new Promise(r=>setTimeout(r,300)); return {a,b:document.querySelectorAll('.nat-tl.on').length,n:document.querySelectorAll('.nat-tb').length,dl:RC.Sig.state.nat}; });
  ok(r.dl==='_term'&&r.n>=13&&r.a>r.b&&r.b>0,'35) CRP92: клеммы X17 со светодиодом ('+r.n+'), в норме горят '+r.a+', аварийный стоп S16 → '+r.b);
  r=await page.evaluate(async()=>{ RC.Sig.state.nat=null; RC.Sig.showDev('crp92','+SL-S16'); await new Promise(r=>setTimeout(r,300)); document.querySelector('#modal [data-sgn^="_term"]').click(); await new Promise(r=>setTimeout(r,400)); const a={nat:RC.Sig.state.nat,fx:document.querySelectorAll('.nat-tb.fx').length}; RC.onBack(); await new Promise(r=>setTimeout(r,300)); a.back=RC.Sig.state.nat; return a; });
  ok(r.nat==='_term'&&r.fx>=1&&!r.back,'36) карточка датчика S16 → клеммы X17 (выделены), «Назад» работает');
  // 1.47: у каждого светодиода — объяснение и имитация самого светодиода
  r=await page.evaluate(async()=>{ const S=RC.Sig.state; S.act={}; S.ledSim={}; S.pwr=true; S.m='rci02'; RC.Sig.openNat('rci02','rci_drm'); await new Promise(r=>setTimeout(r,400));
    const B=RC.SIGNAT.boards.rci_drm, idx=l=>B.led.findIndex(x=>x[2]===l), K={}; B.led.forEach((l,i)=>{const k=RC.Sig.ledKind('rci02','rci_drm',i); K[k]=(K[k]||0)+1;});
    document.querySelector('.nat-led[data-nl="'+idx('Out 1')+'"]').click(); await new Promise(r=>setTimeout(r,300)); const card=document.getElementById('modal').innerText;
    document.querySelector('#modal [data-ls="1"]').click(); await new Promise(r=>setTimeout(r,300)); const on=document.querySelector('.nat-led[data-nl="'+idx('Out 1')+'"]').classList.contains('on');
    document.getElementById('nt-rst').click(); await new Promise(r=>setTimeout(r,300)); const off=!document.querySelector('.nat-led[data-nl="'+idx('Out 1')+'"]').classList.contains('on');
    return {K,card,on,off,in12:RC.Sig.ledKind('rci02','rci_drm',idx('In 12')),stat:/Светодиодов на плате: 126/.test(document.getElementById('view').innerText)}; });
  ok(/не используется/.test(r.card)&&r.on&&r.off&&r.stat&&r.in12==='sig'&&r.K.dev+r.K.sig+r.K.free+r.K.svc+r.K.pwr===126,'37) DRM: все 126 светодиодов объяснены ('+JSON.stringify(r.K)+'), Out 1 — «не используется», имитация включает, «Всё в норму» сбрасывает; In 12 сопоставлен');
  // 1.48: сообщения терминала RU/EN при имитации
  r=await page.evaluate(async()=>{ const S=RC.Sig.state; S.act={}; S.ledSim={}; S.pwr=true; S.m='rci02'; document.querySelectorAll('.sig-msg').forEach(e=>e.remove()); RC.Sig.state.nat=null; RC.go('sig',true); await new Promise(r=>setTimeout(r,300));
    RC.Sig.simMenu('rci02','+UV-S97',function(){}); await new Promise(r=>setTimeout(r,300)); document.querySelector('#modal [data-sm=on]').click(); await new Promise(r=>setTimeout(r,700));
    const a=[...document.querySelectorAll('.sig-msg')].map(e=>e.innerText); document.querySelectorAll('.sig-msg').forEach(e=>e.remove());
    S.act={}; const x=RC.Sig.devLeds('rci02','+MV-M7')[0]; S.ledSim['rci02|'+x.bk+'|'+x.i]=2; RC.go('sig',true); await new Promise(r=>setTimeout(r,400));
    const b=[...document.querySelectorAll('.sig-msg')].map(e=>e.innerText); document.querySelectorAll('.sig-msg').forEach(e=>e.remove()); S.ledSim={}; S.act={}; RC.closeModal&&RC.closeModal(); return {a,b}; });
  ok(r.a.length===1&&/10/.test(r.a[0])&&/КНОПКА НАЖАТА/.test(r.a[0])&&/EMERGENCY/.test(r.a[0])&&r.b.length===1&&/7048/.test(r.b[0])&&/SHORT CIRCUIT/.test(r.b[0]),'38) имитация → всплывающее сообщение терминала на русском и английском: аварийный стоп → 10, КЗ PTC M7 → 7048');
  await page.evaluate(()=>{ RC.Sig.state.act={}; });
  await page.evaluate(()=>{ RC.Sig.state.nat=null; RC.Sig.state.mod=null; });
  await page.evaluate(()=>{ RC.Sig.state.m='rci02'; RC.Sig.state.tab='units'; });
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
