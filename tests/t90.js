// 1.71.0: раздел «Атлас» — 3D-модель RCi02, выбор узла касанием, карточка из документов, открытие листов, переходы из поисков
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const page=await (await br.newContext({viewport:{width:412,height:900},hasTouch:true})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // 1) данные: только с источниками, без «вероятно/предположительно»
  let r=await page.evaluate(()=>{const P=RC.Atlas.parts();const bad=P.filter(p=>/вероятн|предполож|возможно,|похоже на|условно/i.test(p.n+' '+p.d));const nosrc=P.filter(p=>!p.r.length&&!/не описан/.test(p.d));
    const sh=RC.ATLAS.rci02.sheets;const badref=[];P.forEach(p=>p.r.forEach(x=>{if(x[0]==='s'&&!sh[x[1]])badref.push(p.id+':'+x[1]);}));return {n:P.length,bad:bad.map(p=>p.id),nosrc:nosrc.map(p=>p.id),badref,beams:P.filter(p=>/^beam\d$/.test(p.id)).length};});
  ok(r.n>=40&&r.beams===8,'1) узлов: '+r.n+', навоев: '+r.beams);
  ok(!r.bad.length,'2) нет слов «вероятно/предположительно/условно» в карточках '+r.bad.join(','));
  ok(!r.nosrc.length&&!r.badref.length,'3) у каждого узла есть источник или пометка «не описан»; все листы схемы известны '+r.nosrc.concat(r.badref).join(','));
  // 4) вкладка, WebGL-модель, выбор касанием
  await page.evaluate(()=>RC.go('atlas')); await sleep(1200);
  r=await page.evaluate(()=>({cv:!!document.getElementById('at-cv'),tab:!!document.querySelector('#tabs [data-tab="atlas"]'),list:document.querySelectorAll('#at-list .at-item').length}));
  ok(r.cv&&r.tab&&r.list>=40,'4) раздел «Атлас»: холст 3D, кнопка в меню, список узлов '+r.list);
  // касание по проекции центра навоя 5
  const pt=await page.evaluate(()=>{RC.Atlas.redraw();return new Promise(res=>setTimeout(()=>{const c=RC.Atlas.centers()['beam5'];const cv=document.getElementById('at-cv');const b=cv.getBoundingClientRect();
    // проекция через метку: включим номера и возьмём позицию метки
    RC.Atlas.state().labels=true;RC.Atlas.redraw();setTimeout(()=>{const m=document.querySelector('.at-mark[data-id="jac"]');res({x:b.left+parseFloat(m.style.left),y:b.top+parseFloat(m.style.top)+18,vis:m.style.display});},200);},200));});
  await page.evaluate(()=>{RC.Atlas.state().labels=false;});
  await page.mouse.click(pt.x,pt.y); await sleep(500);
  r=await page.evaluate(()=>({sel:RC.Atlas.state().sel,card:document.getElementById('at-card').textContent}));
  ok(r.sel==='jac'&&/Жаккардовая машина/.test(r.card)&&/=16\/1/.test(r.card),'5) касание по модели выбирает узел и показывает карточку: '+r.sel);
  // 6) кнопки листов: схема RCi02, руководство (стр. PDF = печатная + 7), схема MJC
  r=await page.evaluate(async()=>{
    RC.S.docs.push({id:'sch',name:'RCi02 Электросхема RU',status:'ready',pages:265,kind:'pdf'},{id:'mech',name:'RCi Руководство по эксплуатации механика v1.3 RU',status:'ready',pages:104,kind:'pdf'},{id:'mjc',name:'MJCxx-530 Электросхема жаккарда RU',status:'ready',pages:26,kind:'pdf'});
    const calls=[];RC.openPage=(d,p)=>{calls.push(d+':'+p);return Promise.resolve();};
    const P=RC.Atlas.parts().find(p=>p.id==='jac');const i16=P.r.findIndex(x=>x[1]==='=16/1'),im=P.r.findIndex(x=>x[0]==='m'),ij=P.r.findIndex(x=>x[0]==='j');
    const bs=document.querySelectorAll('#at-card [data-atr]');bs[i16].click();bs[im].click();bs[ij].click();await new Promise(r=>setTimeout(r,100));return {calls,m:P.r[im][1]};});
  ok(r.calls[0]==='sch:176'&&r.calls[1]==='mech:'+(r.m+7)&&r.calls[2]==='mjc:6','6) листы открываются: =16/1 → стр. 176, руководство стр. '+r.m+' → PDF '+(r.m+7)+', MJC → стр. 6: '+r.calls.join(' '));
  // 7) поиск по атласу и обозначениям
  r=await page.evaluate(()=>{const q=document.getElementById('at-q');q.value='навой 5';q.oninput();const a=[...document.querySelectorAll('#at-list .at-item')].map(b=>b.dataset.ati);
    return {a,s195:RC.Atlas.find('S195').map(p=>p.id),a5:RC.Atlas.find('главный выключатель').map(p=>p.id),knife:RC.Atlas.find('S276').map(p=>p.id)};});
  ok(r.a[0]==='beam5'&&r.s195[0]==='rope'&&r.a5.indexOf('a5')>=0&&r.knife[0]==='knife','7) поиск в атласе: «навой 5» → '+r.a[0]+', S195 → '+r.s195[0]+', «главный выключатель» → '+r.a5.join(',')+', S276 → '+r.knife[0]);
  // 8) блок «В 3D-атласе» в Поиске и в других разделах → переход в атлас с выбранным узлом
  r=await page.evaluate(async()=>{const out={};
    out.search=!!(RC.Atlas.blockHtml('тросовый выключатель').match(/data-atl="rope"/));
    RC.Base&&(out.baseHas=typeof RC.Base.blockHtml);
    // Поиск: блок в результатах
    const d=document.createElement('div');d.innerHTML=RC.Atlas.blockHtml('световая завеса');document.body.appendChild(d);d.querySelector('[data-atl="curtain"]').click();await new Promise(r=>setTimeout(r,700));
    out.after=RC.S.tab+':'+RC.Atlas.state().sel;out.card=/4307/.test(document.getElementById('at-card').textContent);d.remove();return out;});
  ok(r.search&&r.after==='atlas:curtain'&&r.card,'8) из блока поиска — переход в атлас на узел: '+r.after);
  // 9) блок подключён в разделах: Поиск, Главная, База, Случаи, Коды, Где что, Карта, Станок
  r=await page.evaluate(()=>{const src=[...document.scripts].map(s=>s.src).join(' ');return ['tabs.js','home.js','base.js','tg.js','errors_builtin.js','where.js','map.js','machine.js'].filter(f=>src.indexOf(f)<0);});
  const fs=require('fs');const miss=['tabs.js','home.js','base.js','tg.js','errors_builtin.js','where.js','map.js','machine.js'].filter(f=>!/RC\.Atlas/.test(fs.readFileSync(require('path').join(__dirname,'..','www','js',f),'utf8')));
  ok(!miss.length,'9) переход в атлас есть в поисках разделов: Поиск, Главная, База, Случаи, Коды, Где что, Карта, Станок '+miss.join(','));
  // 10) обзор 360: вид сверху/сбоку, вращение
  r=await page.evaluate(async()=>{document.querySelector('[data-atv="top"]').click();await new Promise(r=>setTimeout(r,150));const e1=RC.Atlas.state().el;document.querySelector('[data-atv="left"]').click();await new Promise(r=>setTimeout(r,150));const az=RC.Atlas.state().az;return {e1,az};});
  ok(r.e1>1.5&&Math.abs(r.az+Math.PI/2)<0.01,'10) виды: сверху, слева');
  await page.evaluate(()=>RC.go('search'));await sleep(200);
  ok(!errs.length,'11) без ошибок JS '+errs.slice(0,3).join(' | '));
  await br.close(); srv.close(); console.log(fails?('FAILED: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
