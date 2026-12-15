const assert=require('node:assert/strict');
const analyze=require('../market-analysis.js');
const good={change5m:1,change1h:2,change6h:3,change24h:4,liquidity:50000,volume24h:10000,turnover:.2,transactions24h:100,buyShare:.6,fdvLiquidity:10};
assert.equal(analyze.score(good),100);
for(const key of Object.keys(good)){assert.equal(analyze.score({...good,[key]:null}),null,key);assert.equal(analyze.score({...good,[key]:Infinity}),null,key);}
assert.equal(analyze.score({...good,buyShare:1.1}),null);
assert.equal(analyze.score({...good,liquidity:49999}),90);
assert.equal(analyze.score(analyze({})),null);
assert.equal(analyze.score({...good,change5m:6}),90);
console.log('25 score assertions passed');
