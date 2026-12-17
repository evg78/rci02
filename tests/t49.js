// конвертер на ПК → zip → загрузка обновления в приложение (без нативного моста: напрямую T.applyUpdate)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness'); const fs=require('fs'); const {execSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const br=await chromium.launch({args:['--no-sandbox']});
  const ctx=await br.newContext({acceptDownloads:true}); const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  const srv0=require('http').createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync('/mnt/user-data/outputs/Случаи-конвертер.html'));}).listen(0); await sleep(200);
  await page.goto('http://127.0.0.1:'+srv0.address().port+'/');
  ok(/до 13\.11\.2026/.test(await page.textContent('#builtinLast')),'1) конвертер знает последнюю встроенную дату');
  await page.setInputFiles('#dir','/tmp/fakeexp/ChatExport'); await sleep(300);
  ok(/result\.json найден/.test(await page.textContent('#picked')),'2) папка экспорта выбрана: '+await page.textContent('#picked'));
  // полная загрузка (без «только новые»)
  await page.uncheck('#onlyNew');
  const [dl]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#go')]);
  const zp='/tmp/fakeexp/upd.zip'; await dl.saveAs(zp);
  ok(/sluchai-\d{4}-\d\d-\d\d\.zip/.test(dl.suggestedFilename()),'3) скачан '+dl.suggestedFilename()+' · '+(await page.textContent('#log')).slice(-120));
  const ls=execSync('python3 -c "import zipfile,json,sys;z=zipfile.ZipFile(\''+zp+'\');print(z.testzip());m=json.loads(z.read(\'manifest.json\'));d=json.loads(z.read(\'db/telegram.json\'));print(m[\'format\'],len(d[\'m\']),len(d[\'thumbs\']),len(d[\'hashes\']))"').toString();
  ok(/^None\nrci02-tg \d+ 30 30/.test(ls),'4) zip корректен (CRC), сообщения + 30 миниатюр + 30 хэшей: '+ls.replace(/\n/g,' '));
  // «только новые» — пусто (всё старше встроенного)
  await page.check('#onlyNew'); await page.click('#go'); await sleep(800);
  ok(/Новых сообщений нет/.test(await page.textContent('#log')),'5) «только новые»: новых нет — файл не делается');
  // загрузка в приложение
  const srv=await serve(); const app=await ctx.newPage(); app.on('pageerror',e=>errs.push(e.message));
  await app.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(800);
  const data=JSON.parse(execSync('python3 -c "import zipfile;print(zipfile.ZipFile(\''+zp+'\').read(\'db/telegram.json\').decode())"').toString());
  // имитируем новое сообщение после встроенных
  data.m.push([99999999, data.m[data.m.length-1][1]+60, 0, 'Тестовое новое: 7 станок искрит клеммник двигателя, подтянули', 1, 0, '']);
  data.thumbs['99999999']=data.thumbs[Object.keys(data.thumbs)[0]]; data.hashes['99999999']=data.hashes[Object.keys(data.hashes)[0]];
  const r=await app.evaluate(async d=>{ const n0=RC.TG.data().m.length; await RC.TG.applyUpdate(d); const D=RC.TG.data(); const s=RC.TG.search('искрит клеммник'); return {n0,n1:D.m.length,hit:s.cases.length&&D.m[s.cases[0].best][3],thumb:(()=>{const i=D.m.findIndex(x=>x[0]===99999999);return D.thumbSrc&&!!D.thumbSrc[99999999]})()}; },data);
  ok(r.n1===r.n0+1,'6) оба источника: дубли не добавились, новое сообщение добавлено: '+r.n0+' → '+r.n1);
  ok(/искрит клеммник/.test(r.hit),'6) новое сообщение находится поиском');
  ok(r.thumb,'6) миниатюра из обновления подключена');
  // хэш приложения = хэш конвертера для того же снимка
  const same=await app.evaluate(async d=>{ const id=Object.keys(d.hashes)[3]; const img=new Image(); img.src='data:image/jpeg;base64,'+d.thumbs[id]; await img.decode(); const h=RC.TG.hashCanvas(img); let x=0; for(let i=0;i<32;i+=8){let v=(parseInt(h.substr(i,8),16)^parseInt(d.hashes[id].substr(i,8),16))>>>0; while(v){x+=v&1;v>>>=1;}} return x; },data);
  ok(same<=20,'7) отпечаток снимка в приложении совпадает с конвертером (различие '+same+' бит из 128)');
  // режимы источника
  const modes=await app.evaluate(()=>{ const out={}; ['builtin','import','both'].forEach(m=>{RC.S.settings.tgSource=m;RC.TG.reset();out[m]=RC.TG.data()?RC.TG.data().m.length:0;}); return out; });
  ok(modes.import<modes.both&&modes.builtin===modes.both-1,'8) переключатель источника: '+JSON.stringify(modes));
  await app.evaluate(()=>RC.TG.removeUpdate()); 
  ok(await app.evaluate(()=>RC.TG.data().m.length)===modes.builtin,'9) «Удалить обновление» возвращает встроенные');
  ok(!errs.length,'10) ошибок JS нет '+errs.join('|'));
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
