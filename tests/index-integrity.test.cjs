const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('inline scripts compile and document has one closing html tag',()=>{const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.ok(scripts.length);for(const s of scripts)new vm.Script(s[1]);assert.equal((html.match(/<\/html>/g)||[]).length,1);});
test('history hooks exist in manual and automatic trade paths',()=>{assert.match(html,/recordTrade\(account,paperQuote\(account,side,quote,Date\.now\(\),quotes\),side,quote\)/);assert.match(html,/recordTrade\(account,paperQuote\(account,signal.side,signal.quote,Date\.now\(\),quotes\),signal.side,signal.quote\)/);});
