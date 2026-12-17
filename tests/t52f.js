// конвертер: распознавание текста на фото (tesseract.js с CDN подменяется локальными файлами)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs'); const {execSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const O='/tmp/proj/www/js/ocr/';
(async()=>{
  const br=await chromium.launch({args:['--no-sandbox']});
  const ctx=await br.newContext({acceptDownloads:true}); const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  const seen=[];
  await ctx.route('https://cdn.jsdelivr.net/**', route=>{ const u=route.request().url(); seen.push(u); let f=null, ct='application/javascript';
    if (/tesseract\.min\.js$/.test(u)) f=O+'tesseract.min.js'; else if (/worker\.min\.js$/.test(u)) f=O+'worker.min.js';
    else if (/tesseract-core-simd-lstm\.wasm\.js$/.test(u)) f=O+'core/tesseract-core-simd-lstm.wasm.js'; else if (/tesseract-core.*\.wasm\.js$/.test(u)) f=O+'core/tesseract-core-lstm.wasm.js';
    else { const m=u.match(/(rus|eng)\.traineddata\.gz$/); if (m) { f='/tmp/gzlang/'+m[1]+'.traineddata.gz'; ct='application/octet-stream'; } }
    if (!f) return route.fulfill({status:404,body:''}); route.fulfill({status:200,contentType:ct,body:fs.readFileSync(f),headers:{'Access-Control-Allow-Origin':'*'}}); });
  const srv0=require('http').createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync('/mnt/user-data/outputs/Случаи-конвертер.html'));}).listen(0); await sleep(200);
  await page.goto('file:///mnt/user-data/outputs/Случаи-конвертер.html');
  await page.setInputFiles('#dir','/tmp/fakeexp/ChatExport'); await page.uncheck('#onlyNew');
  ok(await page.isChecked('#ocr'),'1) «Распознать текст на фото» включено по умолчанию');
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:240000}),page.click('#go')]);
  const zp='/tmp/fakeexp/upd_ocr.zip'; await dl.saveAs(zp);
  const log=await page.textContent('#log'); console.log('   лог:',log.slice(0,300));
  const out=JSON.parse(execSync('python3 -c "import zipfile,json;d=json.loads(zipfile.ZipFile(\''+zp+'\').read(\'db/telegram.json\'));print(json.dumps(d[\'ocr\']))"').toString());
  console.log('   ocr:',JSON.stringify(out).slice(0,300));
  ok(/ANA|MOTOR|SURUCUSU/i.test(out['11606']||''),'2) распознано «ANA MOTOR SURUCUSU»');
  ok(/0261|HAZIR|DEGIL/i.test(out['11610']||''),'2) распознано «HAZIR DEGIL 0261»');
  ok(/ДАТЧИК|УТКА|ОШИБКА/i.test(out['11611']||''),'2) распознан русский текст');
  ok(Object.keys(out).length<=10,'3) мусор с простых картинок отфильтрован: фото с текстом '+Object.keys(out).length);
  ok(seen.some(u=>/traineddata/.test(u)),'4) модуль и языки грузятся с jsDelivr');
  ok(!errs.length,'5) ошибок JS нет '+errs.join('|'));
  await br.close(); srv0.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
