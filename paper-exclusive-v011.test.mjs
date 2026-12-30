import {test} from 'node:test';
import assert from 'node:assert/strict';
import {withPaperExclusive as run} from './paper-exclusive-v011.mjs';
test('missing API blocks', async()=>assert.equal((await run(()=>assert.fail(),{})).status,'HOLD'));
test('busy blocks', async()=>assert.equal((await run(()=>assert.fail(),{request:async(n,o,f)=>f(null)})).reason,'BUSY'));
test('exclusive callback', async()=>assert.equal(await run(()=>42,{request:async(n,o,f)=>{assert.equal(o.mode,'exclusive');return f({});}}),42));
test('failure blocks', async()=>assert.equal((await run(()=>{throw Error()},{request:async(n,o,f)=>f({})})).status,'HOLD'));
