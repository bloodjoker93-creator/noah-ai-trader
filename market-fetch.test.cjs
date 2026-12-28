const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const code=html.slice(html.indexOf('async function marketFetch'),html.indexOf('\nfunction uniqueMarketPairs'));
function setup(){const waits=[];const ctx={fetch:()=>{throw Error('unexpected network')},Date, setTimeout:(cb,ms)=>{waits.push(ms);queueMicrotask(cb);return 1},clearTimeout};vm.createContext(ctx);vm.runInContext(code,ctx);return {run:ctx.marketFetch,waits};}
const response=(status,after)=>({ok:status===200,status,headers:{get:()=>after},json:async()=>42});
test('429 recovers once',async()=>{const {run,waits}=setup();let n=0;assert.equal(await run('mock',new AbortController().signal,async()=>++n===1?response(429,'2'):response(200)),42);assert.equal(n,2);assert.equal(waits[0],2000);});
test('long retry rejected',async()=>{const {run,waits}=setup();let n=0;await assert.rejects(run('mock',new AbortController().signal,async()=>{n++;return response(429,'6')}),/429/);assert.equal(n,1);assert.equal(waits.length,0);});
test('retry bounded',async()=>{const {run}=setup();let n=0;await assert.rejects(run('mock',new AbortController().signal,async()=>{n++;return response(429,'1')}),/429/);assert.equal(n,2);});
test('abort prevents retry',async()=>{const {run}=setup();const c=new AbortController();let n=0;await assert.rejects(run('mock',c.signal,async()=>{n++;c.abort();return response(429,'1')}));assert.equal(n,1);});
