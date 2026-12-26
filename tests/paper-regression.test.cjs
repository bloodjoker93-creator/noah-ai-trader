const test = require('node:test');
const assert = require('node:assert/strict');
const trade = require('../paper-preview.js');
const equity = require('../paper-equity.js');
const fs = require('node:fs');
const vm = require('node:vm');
const quote = vm.runInNewContext(fs.readFileSync(require.resolve('../paper-quote.js'),'utf8')+'\npaperQuote',{paperTrade:trade,paperEquity:equity});
const id='A'.repeat(32), now=100000;
const fresh=()=>({cash:50,realized:0,positions:[]});
const q=(price=1)=>({id,price,risk:[],receivedAt:now});
test('round trip includes both fees and slippage',()=>{const a=fresh();const b=quote(a,'buy',q(),now);assert.equal(a.cash,50);assert.equal(b.cash,45);const c=quote(b,'sell',q(),now);assert.ok(Math.abs(c.cash-(45+5*.997/1.007*.993*.997))<1e-10);assert.equal(c.positions.length,0);});
test('stale and future quotes rejected',()=>{for(const t of [now-60001,now+1])assert.throws(()=>quote(fresh(),'buy',{...q(),receivedAt:t},now));});
test('risk and duplicate purchase rejected',()=>{assert.throws(()=>quote(fresh(),'buy',{...q(),risk:['risk']},now));assert.throws(()=>quote(quote(fresh(),'buy',q(),now),'buy',q(),now,{[id]:q()}));});
test('missing valuation blocks buying',()=>{const a=quote(fresh(),'buy',q(),now);assert.equal(equity(a,{},now).buyBlocked,true);assert.equal(equity(a,{},now).equity,null);});
test('loss threshold blocks buying',()=>{const a=quote(fresh(),'buy',q(),now);const b=quote(a,'buy',{...q(),id:'B'.repeat(32)},now,{[id]:q()});assert.equal(equity(b,{[id]:q(.1),['B'.repeat(32)]:q(.1)},now).buyBlocked,true);});
test('invalid prices rejected',()=>{for(const p of [0,-1,NaN,Infinity])assert.throws(()=>trade(fresh(),'buy',id,p));});

test('projected liquidation costs cannot cross the $45 purchase floor',()=>{
  const directQuote=require('../paper-quote.js');
  const account={cash:45.05,realized:-4.95,positions:[]};
  for(const execute of [quote,directQuote]){
    assert.throws(()=>execute(account,'buy',q(),now),/Projected equity safety stop/);
    assert.deepEqual(account,{cash:45.05,realized:-4.95,positions:[]});
    const safe={cash:45.5,realized:-4.5,positions:[]};
    const next=execute(safe,'buy',q(),now);
    assert.ok(equity(next,{[id]:q()},now).equity>45);
  }
});
test('sale remains available below the $45 floor',()=>{
  const a=quote(fresh(),'buy',q(),now);
  const b=quote(a,'buy',{...q(),id:'B'.repeat(32)},now,{[id]:q()});
  const declining=q(.01);
  assert.equal(equity(b,{[id]:declining,['B'.repeat(32)]:declining},now).buyBlocked,true);
  assert.equal(quote(b,'sell',declining,now).positions.length,1);
});
