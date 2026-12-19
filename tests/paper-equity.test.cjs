// Run: node tests/paper-equity.test.cjs
const assert = require('node:assert/strict');
const equity = require('../paper-equity.js');
const now = 100000;
const quotes = {x:{price:2,receivedAt:now}};
const account = {cash:40,positions:[{id:'x',qty:5}],realized:0};
assert.ok(Math.abs(equity(account,quotes,now).equity-49.90021)<1e-9);
assert.equal(equity(account,quotes,now+60001).buyBlocked,true);
assert.equal(equity(account,{},now).equity,null);
assert.equal(equity(account,quotes,now-1).buyBlocked,true);
assert.equal(equity({cash:45,positions:[],realized:0},{},now).buyBlocked,true);
assert.equal(equity({...account,realized:-5},quotes,now).buyBlocked,true);
console.log('6 equity regression checks passed');
