const test=require('node:test');
const assert=require('node:assert/strict');
const analyze=require('../market-analysis.js');
test('all ten snapshot metrics',()=>assert.deepEqual(analyze({priceChange:{m5:-2,h1:3,h6:4,h24:5},liquidity:{usd:100},volume:{h24:200},txns:{h24:{buys:3,sells:1}},fdv:500}),{change5m:-2,change1h:3,change6h:4,change24h:5,liquidity:100,volume24h:200,turnover:2,transactions24h:4,buyShare:.75,fdvLiquidity:5}));
test('missing snapshot',()=>assert.ok(Object.values(analyze(null)).every(v=>v===null)));
test('negative quantities',()=>{const a=analyze({liquidity:{usd:-1},volume:{h24:-2},fdv:-3,txns:{h24:{buys:-1,sells:2}}});assert.ok(Object.values(a).every(v=>v===null));});
test('zero denominators',()=>{const a=analyze({liquidity:{usd:0},volume:{h24:10},fdv:10,txns:{h24:{buys:0,sells:0}}});assert.equal(a.turnover,null);assert.equal(a.buyShare,null);assert.equal(a.fdvLiquidity,null);assert.equal(a.transactions24h,0);});
test('nonfinite and string inputs',()=>{const a=analyze({priceChange:{m5:Infinity,h1:'2'},liquidity:{usd:NaN}});assert.ok(Object.values(a).every(v=>v===null));});
test('overflow',()=>{const a=analyze({liquidity:{usd:Number.MIN_VALUE},volume:{h24:Number.MAX_VALUE},txns:{h24:{buys:Number.MAX_VALUE,sells:Number.MAX_VALUE}}});assert.equal(a.turnover,null);assert.equal(a.transactions24h,null);assert.equal(a.buyShare,null);});
