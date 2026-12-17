// 1.53.0: «Фото шкафа» — распознавание предметов (ИИ): шкаф, зона, элементы → сверка с чертежом расположения
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{ const z=RC.CabAI.zones(); const ck=z.find(o=>o.s==='rci02'&&o.z==='CK'); const vs=RC.CabAI.zoneViews('rci02','CK'); return {n:z.length,ck:ck&&ck.n,name:ck&&ck.name,vs:vs.map(v=>v.f),m:z.map(o=>o.s).filter((v,i,a)=>a.indexOf(v)===i)}; });
  ok(r.n>=20&&r.ck>=40&&/A30/.test(r.name)&&r.m.length===4,'1) справочник шкафов из «Где что»: '+r.n+' зон, 4 станка; RCi02 «'+r.name+'» — '+r.ck+' эл.');
  ok(r.vs.length>=1&&/img\/loc\//.test(r.vs[0]),'2) для зоны найден чертёж расположения: '+r.vs.join(', '));
  r=await page.evaluate(async()=>{
    RC.getKey=()=>'k'; RC.ensureConsent=()=>Promise.resolve(true); window.__calls=[];
    RC.Recog.selAIs=()=>[{p:'gemini',m:'g1'},{p:'claude',m:'c1'}];
    RC.AI.generate=o=>{ const t=o.messages[0].text; window.__calls.push({p:o.provider,n:o.messages[0].images.length,t});
      let j; if(/ПЕРЕЧЕНЬ ЭЛЕМЕНТОВ/.test(t)) j={items:[{designation:'+CK-A200',where:'вверху справа',why:'модуль X20 на DIN-рейке',confidence:75},{designation:'+CK-Q999',where:'внизу',confidence:60}],photo_part:'верхняя рейка',verdict:'Условно; переснимите ближе.'};
      else j=o.provider==='gemini'?{machine:'rci02',zone:'CK',cabinet:'A30',confidence:80,why:'контакторы и автоматы на рейках',elements:[{type:'автомат',count:6},{type:'плата/модуль',label:'X20',count:3}]}:{machine:'rci02',zone:'CK',confidence:70,elements:[]};
      return {cancel(){},promise:Promise.resolve({text:'```json\n'+JSON.stringify(j)+'\n```'})}; };
    const c=document.createElement('canvas'); c.width=200; c.height=150; c.getContext('2d').fillRect(0,0,50,50);
    RC.S.settings.cabMach=''; await RC.CabAI.run(c);
    const st=RC.CabAI.state, d=document.createElement('div'); d.innerHTML=RC.CabAI.html([]); document.body.appendChild(d); RC.CabAI.wire(d);
    const res={zone:st.a.zone&&st.a.zone.z, agree:st.a.agree, of:st.a.of, b:st.b&&st.b.items.map(x=>x.it.id), drop:st.b&&st.b.drop, bp:st.b&&st.b.p, calls:window.__calls.map(c=>c.p+':'+c.n), cat:/RCi02 · CK — Шкаф A30/.test(window.__calls[0].t), list:/\+CK-A200 — /.test(window.__calls[2].t), txt:d.innerText, mk:d.querySelectorAll('.ca-mk').length};
    const b=[...d.querySelectorAll('[data-cal]')].find(x=>/Где что/.test(x.textContent)); b.click(); await new Promise(r=>setTimeout(r,300)); res.tab=RC.S.tab; d.remove(); return res; });
  ok(r.calls.slice(0,2).sort().join()==='claude:1,gemini:1'&&r.cat,'3) шаг 1: фото и справочник шкафов ушли двум ИИ');
  ok(r.zone==='CK'&&r.agree===2&&r.of===2&&/Шкаф A30/.test(r.txt)&&/согласны 2 из 2/.test(r.txt)&&/автомат ×6/.test(r.txt),'4) определён шкаф A30 RCi02, зона контакторов; согласны 2 из 2; видимые элементы перечислены');
  ok(r.calls[2]&&r.calls[2].indexOf('claude:')===0&&+r.calls[2].split(':')[1]>=2&&r.list,'5) шаг 2: фото + чертёж расположения + перечень элементов зоны ('+r.calls[2]+')');
  ok(r.b&&r.b.join()==='+CK-A200'&&r.drop===1&&/отброшено/.test(r.txt)&&r.mk>=1,'6) сопоставлен +CK-A200, выдуманное +CK-Q999 отброшено, элемент подсвечен на чертеже');
  ok(r.tab==='where'&&/условно/.test(r.txt),'7) переход «📍 Где что», пометка «условно»');
  // экран «Фото шкафа»: переключатель режимов
  r=await page.evaluate(async()=>{ RC.S.docs.push({id:'dz',name:'Схема',status:'ready',kind:'pdf',pages:1}); RC.S.settings.cabMode='both'; RC.go('cab'); await new Promise(r=>setTimeout(r,300));
    const seg=[...document.querySelectorAll('#k-mode [data-m]')].map(b=>b.textContent), mach=!!document.getElementById('k-mach'), priv=/отправляется выбранному ИИ/.test(document.getElementById('view').innerText);
    document.querySelector('#k-mode [data-m=off]').click(); await new Promise(r=>setTimeout(r,300));
    return {seg,mach,priv,mode:RC.S.settings.cabMode,mach2:!!document.getElementById('k-mach'),priv2:/никуда не отправляется/.test(document.getElementById('view').innerText)}; });
  ok(r.seg.join('|')==='📴 Текст (на устройстве)|🌐 Предметы (ИИ)|⚡ Текст + предметы'&&r.mach&&r.priv,'8) переключатель: '+r.seg.join(' / ')+'; выбор станка; предупреждение о передаче фото');
  ok(r.mode==='off'&&!r.mach2&&r.priv2,'9) режим «Текст» — как раньше, фото никуда не отправляется');
  // станок не определён, зона есть у нескольких станков → выбор станка; длинный текст без обрезки; история; экспорт
  r=await page.evaluate(async()=>{
    const long='Это соответствует зоне PD шкафа A5, которая одинакова для всех станков в справочнике. '.repeat(5)+'КОНЕЦ';
    const z=RC.CabAI.zones().filter(o=>o.z===RC.CabAI.zones().find(q=>q.s==='rci02'&&/A5/.test(q.name)).z); const code=z[0].z;
    RC.AI.generate=o=>{ const t=o.messages[0].text; let j; if(/ПЕРЕЧЕНЬ ЭЛЕМЕНТОВ/.test(t)) j={items:[],verdict:'—'}; else j={machine:'',zone:code,confidence:40,why:long,elements:[{type:'плата/модуль',label:'Lenze LECOM A/B',count:2}]};
      return {cancel(){},promise:Promise.resolve({text:JSON.stringify(j)})}; };
    RC.Recog.selAIs=()=>[{p:'gemini',m:'g1'}]; RC.S.settings.cabMode='on'; RC.S.settings.cabMach='';
    const c=document.createElement('canvas'); c.width=300; c.height=200; RC.Cabinet.state.photo=true; RC.Cabinet.state.cv=c; RC.CabAI.reset(); await RC.CabAI.run(c);
    RC.go('cab'); await new Promise(r=>setTimeout(r,300));
    const v=document.getElementById('view'), txt=v.innerText, btns=[...v.querySelectorAll('.ca-card [data-cal]')].map(b=>b.textContent);
    const res={n:z.length,cand:RC.CabAI.state.a.cand.length,full:/КОНЕЦ/.test(txt),btns,exp:!!v.querySelector('.ca-card [data-share]'),hist:!!document.getElementById('k-hist')};
    [...v.querySelectorAll('.ca-card [data-cal]')].find(b=>/CRX82/.test(b.textContent)).click(); for(let i=0;i<20;i++){ await new Promise(r=>setTimeout(r,150)); if(RC.CabAI.state.b) break; }
    res.picked=RC.CabAI.state.a.zone&&RC.CabAI.state.a.zone.s; res.b=!!RC.CabAI.state.b;
    await new Promise(r=>setTimeout(r,400));
    const doc=await RC.CabAI.exportDoc(); res.doc={title:doc.title,items:doc.items.map(i=>i.h),imgs:doc.imgs.length};
    RC.CabAI.state.a=null; RC.CabAI.state.b=null; RC.Cabinet.state.photo=false;
    const h=await RC.CabAI.loadHist(); res.h=h.length; res.ht=h[0]&&h[0].title;
    document.getElementById('k-hist')||RC.go('cab'); RC.CabAI.histModal(); await new Promise(r=>setTimeout(r,300)); res.modal=/Предыдущие поиски/.test(document.getElementById('modal').innerText);
    document.querySelector('#modal [data-ch="0"]').click(); await new Promise(r=>setTimeout(r,600));
    res.re={zone:RC.CabAI.state.a&&RC.CabAI.state.a.zone&&RC.CabAI.state.a.zone.s, photo:RC.Cabinet.state.photo, src:/^data:image/.test(document.getElementById('k-img')&&document.getElementById('k-img').src), full:/КОНЕЦ/.test(document.getElementById('view').innerText)};
    return res; });
  ok(r.n>=2&&r.cand===r.n&&r.btns.some(b=>/RCi02/.test(b))&&r.btns.some(b=>/CRX82/.test(b)),'10) станок не определён, а зона есть у '+r.n+' станков → кнопки выбора станка: '+r.btns.join(', '));
  ok(r.full,'11) длинное пояснение ИИ показывается целиком, без обрезки «…»');
  ok(r.picked==='crx82'&&r.b,'12) выбор станка → сверка с чертежом этого станка');
  ok(r.exp&&r.hist&&/шкаф|Шкаф/.test(r.doc.title)&&r.doc.items.indexOf('Видимые элементы')>=0&&r.doc.imgs>=1,'13) экспорт: «'+r.doc.title+'», разделы: '+r.doc.items.join(' / ')+'; картинок '+r.doc.imgs);
  ok(r.h>=2&&r.modal,'14) история сохраняется ('+r.h+' записей), окно «🕘 Предыдущие»');
  ok(r.re.zone==='crx82'&&r.re.photo&&r.re.src&&r.re.full,'15) запись истории открывается: фото, шкаф и результаты восстановлены');
  ok(!errs.length,'16) без ошибок JS '+errs.join('; '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
