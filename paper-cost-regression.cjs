// Run: node paper-cost-regression.cjs
const assert = require('node:assert/strict');
const trade = require('./paper-preview.js');
const id = 'So11111111111111111111111111111111111111112';
const initial = {cash:50,realized:0,positions:[]};
const bought = trade(initial,'buy',id,1,[]);
const sold = trade(bought,'sell',id,1,[]);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
near(bought.cash,45);
near(sold.cash,49.900948048659385);
near(sold.realized,-0.099051951340615);
near(initial.cash,50);
const even=trade(bought,'sell',id,1.0202107735803707,[]);
near(even.realized,0);
assert.throws(()=>trade(initial,'buy',id,1,['risk']));
assert.throws(()=>trade({...initial,realized:-5},'buy',id,1,[]));
console.log('Paper cost and safety regression passed');
