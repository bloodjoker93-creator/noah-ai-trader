const {test}=require('node:test');
const assert=require('node:assert/strict');
const equity=require('../paper-equity.js');
const now=100000;
const account={cash:40,realized:0,positions:[{id:'pair',qty:1}]};
for(const [name,quote] of [['missing',null],['stale',{price:10,receivedAt:69999}],['future',{price:10,receivedAt:100001}],['zero',{price:0,receivedAt:now}],['nonfinite',{price:Infinity,receivedAt:now}]]) test(name+' quote blocks purchase',()=>{const r=equity(account,{pair:quote},now);assert.equal(r.buyBlocked,true);assert.equal(r.equity,null);assert.equal(r.pnl,null);});
test('fresh quote includes liquidation costs',()=>{const r=equity(account,{pair:{price:10,receivedAt:70000}},now);assert.ok(Math.abs(r.equity-(40+10*.993*.997))<1e-9);assert.equal(r.buyBlocked,false);});
test('exact loss floor blocks purchase',()=>assert.equal(equity({cash:45,realized:0,positions:[]},{},now).buyBlocked,true));
test('realized loss floor blocks purchase',()=>assert.equal(equity({cash:50,realized:-5,positions:[]},{},now).buyBlocked,true));
