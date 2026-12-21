'use strict';
// Conservative liquidation-value estimate for paper trading only.
function equityGuard(state, quotes, now, maxAgeMs=30000) {
  if (!state || !Number.isFinite(state.cash) || state.cash<0 || !Array.isArray(state.positions) || !Number.isFinite(now) || !Number.isFinite(maxAgeMs) || maxAgeMs<=0) return {allowed:false,equity:null,reason:'invalid-state'};
  let equity=state.cash;
  for (const p of state.positions) {
    const q=quotes?.[p.id];
    if (!q || !Number.isFinite(q.price) || q.price<=0 || !Number.isFinite(q.at) || q.at>now || now-q.at>maxAgeMs || !Number.isFinite(p.qty) || p.qty<=0) return {allowed:false,equity:null,reason:'invalid-or-stale-quote'};
    equity+=p.qty*q.price*(1-.007)*(1-.003);
  }
  if (!Number.isFinite(equity)) return {allowed:false,equity:null,reason:'invalid-equity'};
  return {allowed:equity>45,equity,reason:equity>45?'ok':'loss-limit'};
}
module.exports=equityGuard;
if(require.main===module){
 const a=require('node:assert/strict'), now=100000, s={cash:40,positions:[{id:'x',qty:10}]};
 a.equal(equityGuard({cash:50,positions:[]},{},now).allowed,true);
 a.equal(equityGuard(s,{x:{price:1,at:now}},now).allowed,true);
 a.equal(equityGuard(s,{x:{price:.5,at:now}},now).allowed,false);
 a.equal(equityGuard(s,{},now).allowed,false);
 a.equal(equityGuard(s,{x:{price:1,at:now-30001}},now).allowed,false);
 a.equal(equityGuard(s,{x:{price:1,at:now+1}},now).allowed,false);
 a.equal(equityGuard(s,{x:{price:NaN,at:now}},now).allowed,false);
 a.equal(equityGuard({cash:45,positions:[]},{},now).allowed,false);
 console.log('8 equity guard checks passed');
}
