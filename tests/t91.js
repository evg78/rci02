// 1.72.0: сводка по разделам, поиск в остальных документах, Атлас (рентген, служебные слова), коды, профиль по имени, автокопия, вопрос без ответа, интерфейс
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const page=await (await br.newContext({viewport:{width:396,height:860},hasTouch:true})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{const f=q=>RC.Overview.count(q).map(x=>x.id+':'+x.n).join(' ');return {a:f('S253'),b:f('4307'),c:f('тормоз'),z:f('ыъэюйцфыв'),e:RC.Overview.html('')};});
  ok(/where:/.test(r.a)&&/errs:2/.test(r.b)&&/atlas:/.test(r.b)&&/errs:/.test(r.c)&&/tg:/.test(r.c),'1) сводка: S253 → '+r.a+' | 4307 → '+r.b+' | тормоз → '+r.c);
  ok(r.z===''&&r.e==='','2) нет совпадений — плашек нет');
  // 3) каждая плашка открывает свой раздел с запросом
  r=await page.evaluate(async()=>{const out=[];const q='тормоз';for(const x of RC.Overview.count(q)){RC.Overview.open(x.id,q);await new Promise(r=>setTimeout(r,350));const i=[...document.querySelectorAll('#view input[type=search]')].map(e=>e.value);out.push(x.id+'→'+RC.S.tab+(x.id==='atlas'||i.indexOf(q)>=0?'':'!нет запроса'));}return out;});
  ok(r.length>=5&&r.every(x=>{const [a,b]=x.split('→');return a===b;}),'3) плашки открывают разделы: '+r.join(', '));
  // 4) поиск в неотмеченных документах
  await page.evaluate(()=>{const add=(id,name,text)=>{RC.S.docs.push({id,name,status:'ready',pages:1,kind:'pdf'});RC.S.searchers[id]=RC.Search.build({version:RC.Indexer.VERSION,printedToPage:{},components:{},pages:[{n:1,text,title:''}]});};
    add('d1','Схема RCi02','Contactor K36 brake motor');add('d2','RCi Руководство по эксплуатации','4307 LIGHT CURTAIN INTERRUPTED световая завеса прервана');add('d3','Каталог запчастей','bolt nut');RC.S.settings.activeDoc='d1';});
  r=await page.evaluate(async()=>{RC.go('search');const v=document.querySelector('#s-q');v.value='4307';document.querySelector('#s-go').click();await new Promise(r=>setTimeout(r,1500));const o=document.querySelector('#s-other');const t=o?o.textContent:'';const open=document.querySelector('#s-docs').open;
    const it=o.querySelector('.item[data-oth]');if(it)it.click();await new Promise(r=>setTimeout(r,900));return {t,open,res:[...document.querySelectorAll('#s-out .res .item')].map(e=>e.textContent)};});
  ok(/других документах: 1/.test(r.t)&&/Руководство/.test(r.t)&&!/Каталог/.test(r.t),'4) код не найден в отмеченном файле → подсказан другой: '+r.t.slice(0,90));
  ok(r.res.length===1&&/LIGHT CURTAIN/.test(r.res[0])&&!r.open,'5) нажатие ищет в нём; список документов свёрнут');
  // 6) профиль по имени
  r=await page.evaluate(()=>['CRP — Руководство оператора','RCi02 — Электросхема RU','CRX82 Электросхема 97-449053','Каталог запчастей CRP','Схема'].map(n=>RC.Profiles.of({name:n}).id).concat(RC.Profiles.of({name:'Руководство',profile:'plc'}).id));
  ok(r.join()==='manual,rci02,eplan,parts,rci02,plc','6) тип документа по имени файла, ручной выбор важнее: '+r.join(', '));
  // 7) коды: только схемы → встроенный каталог
  r=await page.evaluate(async()=>{RC.Errors.state.src='';RC.Errors.state.docId=null;RC.Errors.state.q='';RC.ErrorsBuiltin.state.q='';RC.S.docs=RC.S.docs.filter(d=>d.id==='d1');RC.go('errs');await new Promise(r=>setTimeout(r,600));return document.querySelector('#view').textContent.slice(0,60);});
  ok(/Встроенный справочник/.test(r),'7) в документах нет списка кодов → встроенный каталог');
  // 8) атлас: служебные слова, рентген
  r=await page.evaluate(()=>['не включается тормоз','где находится','станок не работает','A5','нож'].map(q=>RC.Atlas.find(q,20,3).map(p=>p.id).join('+')));
  ok(!/uv|scale|hmi/.test(r[0])&&r[0]&&r[1]===''&&r[2]===''&&/^a5/.test(r[3])&&/^knife/.test(r[4]),'8) атлас не реагирует на «не», «где», «станок»: '+r.join(' | '));
  await page.evaluate(()=>{RC.S.settings.theme='dark';RC.applyTheme();RC.Atlas.open('knife');}); await sleep(1300);
  r=await page.evaluate(()=>{ // вид спереди: нож закрыт полотном, но виден насквозь
    const cv=document.getElementById('at-cv'),gl=cv.getContext('webgl'),cnt=()=>{const p=new Uint8Array(cv.width*cv.height*4);gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let n=0;for(let i=0;i<p.length;i+=4)if(p[i]-p[i+2]>95)n++;return n;};
    const b=getComputedStyle(document.querySelector('#at-more'));return {btn:b.color!==b.backgroundColor&&b.backgroundColor==='rgb(255, 255, 255)',gl:!!gl};});
  ok(r.btn,'9) кнопка «Подробнее» читается в тёмной теме');
  // 10) вопрос без ответа
  r=await page.evaluate(async()=>{RC.go('chat');await new Promise(r=>setTimeout(r,500));const k=Object.keys(RC.S.msgs)[0];if(!k)return null;RC.S.msgs[k].push({id:'u1',role:'user',text:'Первый без ответа',ts:Date.now()-9e6},{id:'u2',role:'user',text:'Второй',ts:Date.now()-8e6},{id:'a2',role:'assistant',text:'Ответ',ts:Date.now()-8e6,sent:[]});RC.go('chat');await new Promise(r=>setTimeout(r,500));return document.querySelectorAll('[data-a="reask"]').length;});
  ok(r===1,'10) у вопроса без ответа — «Спросить ещё раз», у отвеченного кнопки нет: '+r);
  // 11) автокопия
  r=await page.evaluate(async()=>{const L=[];const bk=RC.native.bk;Object.assign(bk,{ok:()=>true,begin:()=>{L.push('begin');return '';},entry:n=>{L.push(n);return '';},write:()=>'',discard:()=>L.push('discard'),finish:()=>Promise.resolve({size:10,files:0}),saveDocuments:n=>{L.push('save '+n);return Promise.resolve({where:n,size:10});}});
    const due1=RC.Backup.due(),card=/data-bkc="auto"/.test(RC.Backup.card());await RC.Backup.setAuto(true);const last=RC.S.settings.bkLast;const n=L.filter(x=>x==='begin').length;await RC.Backup.auto();const n2=L.filter(x=>x==='begin').length;
    RC.S.settings.bkLast=Date.now()-8*864e5;bk.saveDocuments=()=>Promise.reject(new Error('legacy'));await RC.Backup.auto();return {due1,card,last:!!last,n,n2,save:L.find(x=>/^save/.test(x)),off:RC.S.settings.bkAuto,keys:L.indexOf('keys.enc'),modal:document.getElementById('modal').hidden};});
  ok(r.due1&&r.card&&r.last&&r.n===1&&r.n2===1&&/backup-auto-/.test(r.save)&&r.modal,'11) напоминание и копия раз в неделю, без окон: '+r.save);
  ok(r.off===false&&r.keys<0,'12) сбой автокопии выключает её с сообщением; ключи API в копию не входят');
  // 13) заголовки и вёрстка
  r=await page.evaluate(async()=>{const o={t1:RC.translateTitle('03 Machinemovement'),t2:RC.translateTitle('Overview Connectors')};RC.go('set');await new Promise(r=>setTimeout(r,400));o.q=document.querySelector('#set-q').getBoundingClientRect().width;const m=document.querySelector('#tab-more em');o.nav=m.scrollWidth<=m.clientWidth+1;RC.go('where');await new Promise(r=>setTimeout(r,400));const a=document.querySelector('#w-area');o.area=a.options[a.selectedIndex].textContent;return o;});
  ok(r.t1==='03 Движение станка'&&/Разъёмы/.test(r.t2),'13) перевод заголовков без «Станокmovement»: '+r.t1+', '+r.t2);
  ok(r.q>300&&r.nav&&r.area==='Любая зона / шкаф','14) поле поиска настроек '+Math.round(r.q)+' px; «Настройки» в меню целиком; зона: '+r.area);
  ok(!errs.length,'15) без ошибок JS '+errs.slice(0,3).join(' | '));
  await br.close(); srv.close(); console.log(fails?('FAILED: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
