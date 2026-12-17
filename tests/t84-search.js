const assert=require('node:assert/strict');global.window=global;require('../www/js/util.js');require('../www/js/search.js');
const pages=Array.from({length:1200},(_,i)=>({n:i+1,text:i===0?'constructor motor K7':i===1199?'brake':'',title:''}));
const s=RC.Search.build({pages,components:{K7:[{d:'K7',refs:[[1],[9999]]}]},printedToPage:{'=03/7':1200}});
assert.equal(RC.Search.search(s,'constructor').results[0].page,1);
assert.equal(RC.Search.search(s,'стр. 1200').results[0].page,1200);
assert.equal(RC.Search.search(s,'=03/7').results[0].page,1200);
assert.equal(RC.Search.search(s,'К7').results[0].page,1);
assert.deepEqual(RC.Search.search(s,'несуществующее').results,[]);
console.log('5 search regression checks passed');
