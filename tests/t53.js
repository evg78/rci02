// приложение: текст с фото из обновления ищется и показывается; ваше фото распознаётся без интернета; Telegram-ссылки
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness'); const {execSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  require('fs').copyFileSync('/tmp/proj/tests/test_q.jpg','/tmp/proj/www/test_q.jpg');
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:390,height:820}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(800);
  const data=JSON.parse(execSync('python3 -c "import zipfile;print(zipfile.ZipFile(\'/tmp/fakeexp/upd_ocr.zip\').read(\'db/telegram.json\').decode())"').toString());
  await page.evaluate(async d=>{ await RC.TG.applyUpdate(d); },data);
  await page.evaluate(()=>RC.go('tg')); await page.fill('#tg-q','surucusu'); await page.press('#tg-q','Enter'); await sleep(300);
  let r=await page.evaluate(()=>({n:document.querySelectorAll('.tgc').length,t:(document.querySelector('.tgc')||{}).textContent||''}));
  ok(r.n>=1&&/на фото/.test(r.t)&&/SURUCUSU/i.test(r.t),'1) поиск по тексту, распознанному на фото канала: '+r.t.slice(0,140));
  await page.click('.tgc [data-t=open]'); await sleep(300);
  ok(await page.evaluate(()=>/На фото распознано/.test(document.querySelector('.tgsess').textContent)),'1) в разговоре под фото — распознанный текст');
  await page.evaluate(()=>RC.onBack());
  // ваше фото: OCR офлайн
  await page.evaluate(()=>{ RC.TG.state.q=''; RC.TG.state.res=null; });
  await page.evaluate(()=>RC.TG.usePhoto('test_q.jpg')); 
  for (let i=0;i<60;i++){ if(await page.evaluate(()=>RC.TG.state.photo&&!RC.TG.state.photo.ocrBusy)) break; await sleep(1000); }
  r=await page.evaluate(()=>({ocr:RC.TG.state.photo.ocr,q:RC.TG.state.q,n:RC.TG.state.res?RC.TG.state.res.cases.length:0}));
  ok(/ENCODER/i.test(r.ocr)&&/4050/.test(r.ocr),'2) текст на вашем фото распознан без интернета: «'+r.ocr+'»');
  ok(r.q===r.ocr&&r.n>0,'2) поиск запущен по распознанному тексту: случаев '+r.n);
  // Telegram: openUrl ok → без тоста; openUrl false → ссылка копируется
  r=await page.evaluate(()=>{ const out={}; RC.native.available=true; let opened=null; RC.native.openUrl=u=>{opened=u;return true;}; RC.TG.openTg(RC.TG.data().m[5][0]); out.opened=opened;
    let copied=null; RC.native.openUrl=()=>false; RC.native.copy=u=>{copied=u;}; RC.TG.openTg(RC.TG.data().m[5][0]); out.copied=copied; return out; });
  ok(/^https:\/\/t\.me\/c\/\d+\/\d+$/.test(r.opened)&&r.copied===r.opened,'3) «В Telegram»: ссылка уходит в openUrl; при отказе — копируется: '+r.opened);
  ok(!errs.length,'4) ошибок JS нет '+errs.join('|'));
  require('fs').unlinkSync('/tmp/proj/www/test_q.jpg');
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
