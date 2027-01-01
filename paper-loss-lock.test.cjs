const {test}=require('node:test');
const assert=require('node:assert/strict');
const {nextLossLock}=require('./paper-loss-lock.cjs');
test('boundary',()=>{assert.equal(nextLossLock(false,45),true);assert.equal(nextLossLock(false,45.01),false)});
test('recovery cannot unlock',()=>assert.equal(nextLossLock(true,50),true));
test('missing quote preserves lock',()=>{assert.equal(nextLossLock(true,null),true);assert.equal(nextLossLock(false,null),false)});
test('invalid state rejected',()=>{assert.throws(()=>nextLossLock('false',50));assert.throws(()=>nextLossLock(false,NaN));assert.throws(()=>nextLossLock(false,-1))});
