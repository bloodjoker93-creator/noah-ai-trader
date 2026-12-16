const paperSignal=require('../paper-signal.js');
const assert=require('node:assert/strict');
const id='A'.repeat(32), now=100000, q={id,price:1,receivedAt:now,risk:[],score:90}, a={cash:50,realized:0,positions:[]}, held={cash:45,realized:0,positions:[{id,qty:5,cost:5}]};const checks=[paperSignal(a,[q],now)?.side==='buy',paperSignal(a,[{...q,score:70}],now)===null,paperSignal(a,[{...q,risk:['risk']}],now)===null,paperSignal(a,[{...q,receivedAt:0}],now)===null,paperSignal(a,[q,q],now)===null,paperSignal({...a,realized:-5},[q],now)===null,paperSignal(held,[{...q,price:.9}],now)?.reason==='stop',paperSignal(held,[{...q,price:1.2}],now)?.reason==='take',paperSignal(held,[{...q,risk:['risk']}],now)?.reason==='risk',paperSignal(held,[],now)===null];
checks.forEach((ok,i)=>assert.ok(ok,'case '+i));
console.log('10 checks passed');
