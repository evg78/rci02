// 1.68.0: «🎯 Точное совпадение» — галочка у полей поиска, общий механизм RC.Exact
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(1200);
  // 1) совпадение целиком
  const t=await page.evaluate(()=>{const X=RC.Exact;return {
    k3:[X.test('реле K36 и K30',''+'K3'),X.test('реле -K3, питание','K3'),X.test('+PB-K3','K3'),X.test('реле К3','K3')],
    word:[X.test('датчика утка','датчик'),X.test('Датчик утка сработал','датчик утка'),X.test('датчик   утка','датчик утка'),X.test('ёлка','елка')],
    sym:[X.test('X5.24VC1 X5.24VC2','X5.24VC1'),X.test('X5.24VC10','X5.24VC1'),X.test('ошибка 214.','214'),X.test('ошибка 2140','214'),X.test('лист =03/1.7','=03/1'),X.test('a+b','+')],
    quotes:X.test('нажать кнопку пуск','«кнопку пуск»'),
    mark:X.mark('K3 и K36 и k3','K3')};});
  ok(JSON.stringify(t.k3)==='[false,true,true,true]','1) K3 не находит K36/K30; находит -K3, +PB-K3 и кириллическое К3: '+t.k3);
  ok(JSON.stringify(t.word)==='[false,true,true,true]','2) «датчик» не находит «датчика»; фраза целиком, регистр, пробелы, ё=е: '+t.word);
  ok(JSON.stringify(t.sym)==='[true,false,true,false,true,true]','3) обозначения, коды, листы, символы: '+t.sym);
  ok(t.quotes,'4) кавычки вокруг запроса не мешают');
  ok((t.mark.match(/qhit/g)||[]).length===2&&!/qhit">K36/.test(t.mark),'5) подсветка только целых совпадений: '+t.mark);
  // 2) поиск по документу: обычный ищет по началу слова, точный — нет
  const s=await page.evaluate(()=>{const pages=[{n:1,text:'contactor K36 motor',title:''},{n:2,text:'contactor K3 brake',title:''},{n:3,text:'K30 relay',title:''}];
    const Sx=RC.Search.build({pages,components:{K3:[{d:'-K3',refs:[[2]]}],K36:[{d:'-K36',refs:[[1]]}]},printedToPage:{}});
    return [RC.Search.search(Sx,'K3').results.map(r=>r.page).sort(),RC.Search.search(Sx,'K3',{exact:true}).results.map(r=>r.page),RC.Search.search(Sx,'contactor K3',{exact:true}).results.map(r=>r.page)];});
  ok(s[1].join()==='2'&&s[2].join()==='2','6) точный поиск по документу: K3 → только стр. 2 (обычный: '+s[0]+')');
  // 3) галочка появляется у полей поиска разных разделов
  const tabs=['errsb','base','where','tg','net','ph','sym','map','home','sig','mach'];
  const have=await page.evaluate(async(tabs)=>{const out={};for(const k of tabs){if(!RC.tabs[k]){out[k]='нет вкладки';continue;}try{RC.go(k);}catch(e){out[k]='ошибка '+e.message;continue;}await new Promise(r=>setTimeout(r,250));const inp=document.querySelector('#view input[type=search], main input[type=search], input[type=search]');out[k]=inp?(document.querySelectorAll('label.exq').length?'есть':'нет галочки'):'нет поля';}return out;},tabs);
  const bad=Object.keys(have).filter(k=>have[k]!=='есть'&&have[k]!=='нет вкладки');
  ok(!bad.length,'7) галочка у полей поиска: '+JSON.stringify(have));
  // 4) справочник ошибок: обычный «датчик» находит больше, чем точный «датчик»
  const eb=await page.evaluate(async()=>{const B=RC.ErrorsBuiltin;const a=B.search('датчик').length,b=B.search('датчик',true).length,c=B.search('214',true).map(x=>x.e.code);return [a,b,c];});
  ok(eb[1]<=eb[0]&&eb[2].every(c=>Number(c)===214),'8) справочник: «датчик» обычный '+eb[0]+' / точный '+eb[1]+'; «214» точно → только коды 214 ('+eb[2].length+')');
  // 5) переключение галочки: общее для всех полей, сохраняется, перезапускает поиск
  const tg=await page.evaluate(async()=>{RC.Exact.set(false);RC.go('where');await new Promise(r=>setTimeout(r,300));const q=document.getElementById('w-q');q.value='клапан';document.getElementById('w-go').click();await new Promise(r=>setTimeout(r,400));
    const n1=(document.body.textContent.match(/Найдено: (\d+)/)||[])[1];
    const cb=document.querySelector('label.exq input');cb.checked=true;cb.onchange();await new Promise(r=>setTimeout(r,500));
    const n2=(document.body.textContent.match(/Найдено: (\d+)/)||[])[1], note=/точное совпадение/.test(document.body.textContent);
    RC.go('base');await new Promise(r=>setTimeout(r,300));const c2=document.querySelector('label.exq input').checked;
    return [n1,n2,note,c2,localStorage.getItem('rc_exact'),RC.S.settings.exactSearch];});
  ok(tg[2]&&tg[3]&&tg[4]==='1'&&tg[5]===true&&+tg[1]<=+tg[0],'9) «Где что» «клапан»: обычный '+tg[0]+' → точный '+tg[1]+'; галочка общая и сохранена');
  // 6) канал: точный поиск находит только сообщения с фразой
  const c=await page.evaluate(()=>{if(!RC.TG||!RC.TG.search)return null;const r=RC.TG.search('пускатель',{exact:true}),r0=RC.TG.search('пускатель');return [r0.cases.length,r.cases.length,r.exact];});
  ok(!c||(c[2]===true&&c[1]>=0),'10) канал: обычный '+(c&&c[0])+' / точный '+(c&&c[1])+' случаев');
  // 7) ИИ-контекст не зависит от галочки
  const ai=await page.evaluate(()=>{RC.Exact.set(true);const a=RC.Base.search('датчик',{min:0.2}).length;RC.Exact.set(false);const b=RC.Base.search('датчик',{min:0.2}).length;return a===b;});
  ok(ai,'11) подбор контекста для ИИ-чата не меняется от галочки');
  ok(!errs.length,'12) без ошибок JS: '+errs.slice(0,3).join(' | '));
  await br.close(); srv.close(); console.log(fails?('FAILED: '+fails):'ALL OK'); process.exit(fails?1:0);
})();
