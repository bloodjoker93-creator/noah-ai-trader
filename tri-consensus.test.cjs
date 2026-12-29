const {test}=require('node:test');const assert=require('node:assert/strict');
const {evaluate}=require('./tri-consensus.js');
const now=1_000_000,id='A'.repeat(32),quote={id,price:1,risk:[],score:90,receivedAt:now-1000};
const votes=['noah','loki','zeus'].map(role=>({role,pair:id,cycle:quote.receivedAt,at:now,source:role==='noah'?'local-analysis':'manual-reported',decision:'approve',observedAt:now-60000}));
const base={quote,votes,riskClear:true,now};
test('unanimous fresh paper approvals pass',()=>assert.equal(evaluate(base).allowed,true));
test('missing, duplicates, neutral, rejection, wrong source, mismatch and stale inputs hold',()=>{
 for(const v of [[],votes.slice(0,2),[votes[0],votes[1],votes[1]],...['neutral','reject'].map(decision=>[votes[0],{...votes[1],decision},votes[2]]),[votes[0],{...votes[1],source:'test'},votes[2]],[votes[0],votes[1],{...votes[2],pair:'B'.repeat(32)}],[votes[0],votes[1],{...votes[2],cycle:now}],[votes[0],{...votes[1],observedAt:now-900001},votes[2]],[votes[0],votes[1],{...votes[2],at:now+1}],[votes[0],votes[1],{...votes[2],at:quote.receivedAt-1}]])assert.equal(evaluate({...base,votes:v}).allowed,false);
});
test('invalid quotes or hard risk veto always hold',()=>{
 for(const q of [{...quote,receivedAt:now-30001},{...quote,price:0},{...quote,risk:['unsafe']},{...quote,score:79},{...quote,score:null},{...quote,score:101}])assert.equal(evaluate({...base,quote:q}).allowed,false);
 assert.equal(evaluate({...base,riskClear:false}).allowed,false);
});
test('15 minute summary boundary and future timestamp',()=>{assert.equal(evaluate({...base,votes:[votes[0],{...votes[1],observedAt:now-900000},votes[2]]}).allowed,true);assert.equal(evaluate({...base,votes:[votes[0],{...votes[1],observedAt:now+1},votes[2]]}).allowed,false);});
test('both existing buy paths require gate, sell path remains available, PWA caches new files',()=>{
 const fs=require('node:fs');const html=fs.readFileSync(__dirname+'/index.html','utf8');const sw=fs.readFileSync(__dirname+'/sw.js','utf8');
 assert.match(html,/side==="buy"&&!triPurchaseAllowed\(quote\)/);
 assert.match(html,/signal\.side!=='buy'\|\|\(!paperEquity\(account,quotes\)\.buyBlocked&&triPurchaseAllowed\(signal\.quote\)\)/);
 assert.match(html,/triDashboard\?\.authorize\(q\)===true/);
 for(const path of ['tri-consensus.js','tri-dashboard.js','tri-dashboard.css'])assert.ok(sw.includes(path)&&html.includes(path));
});
