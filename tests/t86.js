// 1.67.0: фото нечёткой таблички → офлайн не уверен → ИИ с фото; «C7» подсвечивается только C7; поиск/добавление ИИ; локальный ИИ в сети
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');const fs=require('fs');const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  // 1) queryFrom: обозначение клеммы целиком
  const q1=await page.evaluate(()=>[RC.Attach.queryFrom('X5.24VC1\nX5.24VC2'),RC.Attach.queryFrom('+PK-X5.24VC1 -K12 =03/5')]);
  ok(q1[0]==='X5.24VC1 X5.24VC2','1) из «X5.24VC1» запрос целиком: '+q1[0]); ok(/X5\.24VC1/.test(q1[1])&&/-K12/.test(q1[1]),'2) составные обозначения: '+q1[1]);
  // 3) фото → офлайн неуверен → ИИ с фото (имитация Gemini) → поиск
  const b64=fs.readFileSync(path.join(__dirname,'t86_label.jpg')).toString('base64');
  const r=await page.evaluate(async(b64)=>{
    const img=new Image();img.src='data:image/jpeg;base64,'+b64;await img.decode();const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;cv.getContext('2d').drawImage(img,0,0);
    const S=RC.S.settings;S.provider='gemini';S.model=S.model||{};S.model.gemini='gemini-2.5-flash';(S.consentBy=S.consentBy||{}).gemini=true;
    const gk=RC.getKey;RC.getKey=p=>p==='gemini'?'k':gk(p);
    let sent=null;RC.AI.generate=o=>{sent=o;return{promise:Promise.resolve({text:'X5.24VC1\nX5.24VC2'}),cancel(){}};};
    RC.Attach.ask=()=>Promise.resolve({cv});RC.Attach.cropAsk=()=>Promise.resolve({x:0.23,y:0.25,w:0.53,h:0.33});
    const inp=document.createElement('input');document.body.appendChild(inp);let went=0;
    await RC.Attach.ocrInto(inp,'',()=>went++);
    for(let i=0;i<120&&!went;i++)await new Promise(r=>setTimeout(r,500));
    return {v:inp.value,went,img:!!(sent&&sent.messages[0].images&&sent.messages[0].images[0].length>1000),prov:sent&&sent.provider};
  },b64);
  ok(r.v==='X5.24VC1 X5.24VC2'&&r.went===1,'3) табличка распознана через ИИ и подставлена в поиск: «'+r.v+'»');
  ok(r.img&&r.prov==='gemini','4) в ИИ ушёл только фрагмент фото');
  // 5) ИИ нет → окно правки вместо ошибки
  const r2=await page.evaluate(async()=>{RC.getKey=()=>'';const inp=document.createElement('input');RC.Attach.ocrInto(inp,'',()=>{});for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,500));if(document.getElementById('oc-q'))break;}const q=document.getElementById('oc-q');if(!q)return null;q.value='X5.24VC1';document.getElementById('oc-go').click();await new Promise(r=>setTimeout(r,200));return inp.value;});
  ok(r2==='X5.24VC1','5) без ИИ — окно «Проверьте распознанное», можно исправить и искать: '+r2);
  // 6) сниппет: C7 — целым словом, подсвечен <mark>, C10 не выделяется
  const sn=await page.evaluate(()=>{const t='+MC-X102F C10 | C11 | c4 c5 c6 c7 +MC-X102F | C70';const s=RC.Search.snippet(t,['c7']);return [s,RC.Search.mark(RC.esc(s),['c7'])];});
  ok(/<mark class="qhit">c7<\/mark>/.test(sn[1])&&!/qhit">C10|qhit">C70/.test(sn[1]),'6) подсвечено только «c7»: '+sn[1]);
  // 7) локальный ИИ в сети
  const lan=await page.evaluate(()=>[RC.AI.customHostOf('http://192.168.1.20:11434/v1'),RC.AI.customHostOf('http://8.8.8.8/v1'),RC.AI.customHostOf('http://127.0.0.1:8080/v1'),RC.AI.isLocalHost('10.0.0.5')]);
  ok(lan[0]==='192.168.1.20'&&lan[1]===''&&lan[2]==='127.0.0.1'&&lan[3],'7) http разрешён для телефона и ПК в сети, не для интернета: '+lan.join(','));
  // 8) окно «Найти и добавить ИИ»
  const d=await page.evaluate(async()=>{RC.AIPlus.discover();await new Promise(r=>setTimeout(r,300));const m=document.querySelector('#modal');return [m.querySelectorAll('[data-nk]').length,m.querySelectorAll('[data-fk]').length,m.querySelectorAll('[data-lc]').length,/Gemini Nano/.test(m.textContent)];});
  ok(d[0]>=1&&d[1]>=3&&d[2]===4&&d[3],'8) «Найти и добавить ИИ»: без ключа '+d[0]+', с бесплатным ключом '+d[1]+', локальных '+d[2]);
  const d2=await page.evaluate(async()=>{RC.AI.listModels=()=>Promise.resolve([{id:'m1:free',free:true}]);const pg=RC.AIPlus;RC.AI.generate=o=>({promise:Promise.resolve({text:'ОК'}),cancel(){}});RC.native.secureSet=(k,v)=>{window.__ks=k+'='+v;};(RC.S.settings.consentBy=RC.S.settings.consentBy||{}).kilo=true;document.querySelector('[data-nk="kilo"]').click();await new Promise(r=>setTimeout(r,800));return [RC.S.settings.model.kilo,window.__ks,document.getElementById('dn-kilo').textContent];});
  ok(d2[0]==='m1:free'&&d2[1]==='key_kilo=anon','9) сервис без ключа подключён в одно касание: '+d2.join(' | '));
  await page.evaluate(()=>{document.querySelector('[data-lc="1"]').click();});await sleep(600);
  const lc=await page.evaluate(()=>[RC.S.settings.provider,RC.S.settings.customBase,!!document.querySelector('[data-lp]')]);
  ok(lc[0]==='custom'&&/192\.168\.x\.x:11434/.test(lc[1])&&lc[2],'10) «Ollama на ПК» → настройки своего сервера с быстрым выбором: '+lc.join(','));
  ok(!errs.length,'11) без ошибок JS '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?('FAILS: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
