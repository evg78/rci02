// 1.51.0: «🧹 Очистить» — удаление из программы документов, чьих файлов/папок больше нет
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(async()=>{
    RC.S.settings.folders=[{uri:'u1',name:'Схемы',kind:'docs'},{uri:'u2',name:'Флешка',kind:'docs'}];
    const mk=(id,folder,key,name)=>{ const d={id,name,status:'ready',pages:1,kind:'pdf',size:10,file:name}; if(folder) d.src={folder,key,path:'Схемы/'+name}; RC.S.docs.push(d); };
    mk('a1','u1','k1','есть.pdf'); mk('a2','u1','k2','удалён.pdf'); mk('a3','u1','sub/k3','подпапка.pdf'); mk('b1','u2','k9','флешка.pdf'); mk('c1','u0','k5','старая папка.pdf'); mk('m1',null,null,'вручную.pdf');
    RC.native.scanFolder=uri=>uri==='u1'?Promise.resolve([{key:'k1',name:'есть.pdf',size:10}]):Promise.reject(new Error('нет доступа к папке'));
    RC.go('docs'); await new Promise(r=>setTimeout(r,400)); const btn=document.getElementById('f-clean'); if(!btn) return {btn:false};
    btn.click(); await new Promise(r=>setTimeout(r,600)); const txt=document.getElementById('modal').innerText;
    const g=document.getElementById('cl-g').checked, l=document.getElementById('cl-l').checked, o=document.getElementById('cl-o').checked;
    document.getElementById('cl-ok').click(); await new Promise(r=>setTimeout(r,800));
    return {btn:true, txt, g, l, o, left:RC.S.docs.map(d=>d.id).sort().join(',')}; });
  ok(r.btn,'1) в «Файлах» у папок кнопка «🧹 Очистить»');
  ok(/Файл удалён с носителя.*: 2/.test(r.txt)&&/Папка недоступна: 1/.test(r.txt)&&/Из отключённых папок: 1/.test(r.txt)&&/Файлы на телефоне не трогаются/.test(r.txt),'2) проверка: 2 файла удалены (в т.ч. из удалённой подпапки), 1 папка недоступна, 1 документ из отключённой папки');
  ok(r.g&&!r.l&&!r.o&&r.left==='a1,b1,c1,m1','3) по умолчанию удаляются только точно удалённые файлы; недоступная папка и отключённые — по выбору; добавленные вручную не трогаются ('+r.left+')');
  r=await page.evaluate(async()=>{ RC.native.scanFolder=uri=>uri==='u1'?Promise.resolve([{key:'k1',name:'есть.pdf',size:10}]):Promise.resolve([{key:'k9',name:'флешка.pdf',size:10}]); RC.S.docs=RC.S.docs.filter(d=>d.id!=='c1'); RC.cleanupDialog(); await new Promise(r=>setTimeout(r,600)); return document.getElementById('modal')?document.getElementById('modal').innerText:''; });
  ok(!/Очистка базы/.test(r),'4) если всё на месте — «удалять нечего»');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
