import {test} from 'node:test';
import assert from 'node:assert/strict';
import {appendPaperTrade as append} from './paper-id-v011.mjs';
test('append without mutation',()=>{const s={trades:[],cash:50}; const r=append(s,{id:'a'});assert.equal(r.ok,true);assert.equal(s.trades.length,0);assert.equal(r.state.cash,50);});
test('reject replay',()=>assert.equal(append({trades:[{id:'a'}]},{id:'a'}).reason,'DUPLICATE'));
test('reject missing id',()=>assert.equal(append({trades:[]},{}).ok,false));
test('reject legacy history',()=>assert.equal(append({trades:[{}]},{id:'a'}).ok,false));
test('reject corrupt state',()=>assert.equal(append(null,{id:'a'}).ok,false));
