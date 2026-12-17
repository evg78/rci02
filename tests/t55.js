// 1.30.1: фото в записях «Базы»: сжатие, хранение, распознавание, просмотр, удаление
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness'); const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  fs.copyFileSync('/tmp/proj/tests/big_photo.jpg','/tmp/proj/www/big_photo.jpg');
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:390,height:820}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>RC.go('base')); await sleep(200);
  await page.click('#b-new'); await sleep(200);
  await page.fill('#b-err','Главный двигатель не запускается'); 
  // добавить фото (как после камеры)
  await page.evaluate(()=>RC.Base.addPhotoUrl('big_photo.jpg')); await sleep(300);
  await page.fill('#b-cause','Проверить ОCR-перерисовку'); // ввод во время распознавания
  let r=await page.evaluate(async()=>{ const d=RC.Base.state.edit; const b=await RC.Base.img(d.ph[0]); const im=new Image(); im.src='data:image/jpeg;base64,'+b; await im.decode(); return {n:d.ph.length,w:im.naturalWidth,h:im.naturalHeight,kb:Math.round(b.length*0.75/1024),err:document.getElementById('b-err').value}; });
  ok(r.n===1&&r.w===1600&&r.h===1200,'1) фото 3200×2400 сжато до '+r.w+'×'+r.h+', '+r.kb+' КБ');
  ok(r.kb<900,'1) размер разумный: '+r.kb+' КБ');
  ok(r.err==='Главный двигатель не запускается','1) введённый текст не потерялся после добавления фото');
  for (let i=0;i<60;i++){ if(await page.evaluate(()=>!!RC.Base.state.edit.ocr)) break; await sleep(1000); }
  r=await page.evaluate(()=>RC.Base.state.edit.ocr||'');
  ok(/MOTOR|FAULT|0261/.test(r),'2) текст на фото распознан без интернета: «'+r+'»');
  ok(await page.inputValue('#b-cause')==='Проверить ОCR-перерисовку','2) текст, набранный во время распознавания, не потерялся');
  ok(await page.evaluate(()=>document.querySelectorAll('.bph img').length===1),'3) миниатюра в форме');
  // второе фото и удаление его из черновика
  await page.evaluate(()=>RC.Base.addPhotoUrl('big_photo.jpg')); await sleep(500);
  const second=await page.evaluate(()=>RC.Base.state.edit.ph[1]);
  await page.click('.bph-x[data-bdel="'+second+'"]'); await sleep(300);
  ok(await page.evaluate(()=>RC.Base.state.edit.ph.length===1),'4) «✕» убирает фото из записи');
  await page.click('#b-save'); await sleep(500);
  r=await page.evaluate(async()=>{ const rec=RC.Base.all()[0]; return {ph:rec.ph.length,ocr:rec.ocr, gone: await RC.DB.kvGet('bimg:'+'__', null), del: await RC.Base.img(window.__x||'none')}; });
  ok(r.ph===1&&/MOTOR|0261/.test(r.ocr),'5) запись сохранена с фото и распознанным текстом');
  const secLeft=await page.evaluate(id=>RC.DB.kvGet('bimg:'+id,null),second);
  ok(!secLeft,'5) убранное фото удалено из памяти');
  ok(await page.evaluate(()=>!!document.querySelector('.brec .brec-ph img[src^="data:image/jpeg"]')),'6) в карточке записи — миниатюра');
  await page.click('#b-openall'); await sleep(200);
  // поиск по тексту на фото
  await page.fill('#b-q','fault 0261'); await page.press('#b-q','Enter'); await sleep(300);
  r=await page.evaluate(()=>({n:document.querySelectorAll('.brec').length,t:(document.querySelector('.brec')||{}).textContent||''}));
  ok(r.n===1&&/на фото/.test(r.t),'7) поиск находит запись по тексту на фото');
  // просмотр
  await page.click('.brec-ph img'); await sleep(400);
  ok(await page.evaluate(()=>!!document.querySelector('#bv-i')),'8) нажатие — фото на весь экран');
  await page.click('#bv-z'); await sleep(200);
  ok(await page.evaluate(()=>document.getElementById('bv-w').classList.contains('zoom')),'8) «Увеличить»');
  await page.screenshot({path:'/tmp/shots/base_photo.png'});
  await page.click('#bv-c'); await sleep(200);
  // отмена новой записи с фото — снимки не остаются
  await page.fill('#b-q',''); await page.press('#b-q','Enter'); await sleep(200);
  await page.click('#b-new'); await sleep(200);
  await page.evaluate(()=>RC.Base.addPhotoUrl('big_photo.jpg')); await sleep(500);
  const tmpId=await page.evaluate(()=>RC.Base.state.edit.ph[0]);
  await page.click('#b-cancel'); await sleep(300);
  ok(!(await page.evaluate(id=>RC.DB.kvGet('bimg:'+id,null),tmpId)),'9) «Отмена» не оставляет фото в памяти');
  // отправка: карточка записи + фото + текст
  const sh=await page.evaluate(async()=>{ let sent=null; RC.native.shareToAppImages=(pkg,t,imgs)=>{sent={pkg,t,n:imgs.length};return 'app';}; const r=RC.Base.all()[0]; await RC.Base.share(r); return {s:sent,ph:r.ph.length}; });
  ok(sh.s&&sh.s.pkg==='org.telegram.messenger'&&sh.s.n===sh.ph+1&&/ОШИБКА/.test(sh.s.t)&&/ПРИЧИНА/.test(sh.s.t),'10) «Отправить»: карточка записи + '+sh.ph+' фото + текст');
  // удаление записи удаляет фото
  const pid=await page.evaluate(()=>RC.Base.all()[0].ph[0]);
  await page.click('#b-openall'); await sleep(200);
  await page.click('.brec [data-b=del]'); await sleep(200); await page.click('#m-ok'); await sleep(400);
  ok(!(await page.evaluate(id=>RC.DB.kvGet('bimg:'+id,null),pid)),'10) удаление записи удаляет её фото');
  ok(!errs.length,'11) ошибок JS нет '+errs.join('|'));
  fs.unlinkSync('/tmp/proj/www/big_photo.jpg');
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);try{fs.unlinkSync('/tmp/proj/www/big_photo.jpg')}catch(x){};process.exit(1)});
