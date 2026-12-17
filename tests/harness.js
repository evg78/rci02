// Мини-стенд (восстановлен 1.29.0): статический сервер www, без нативного моста
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.RC_WWW||require('path').join(__dirname,'..','www');
const TYPES={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.wasm':'application/wasm'};
function serve(){return new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});s.listen(0,'127.0.0.1',()=>r(s));});}
const CHROME='/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
module.exports={serve,CHROME};
