/* Paper-only decision policy. No orders, network or storage. */
function paperSignal(account, candidates, now=Date.now()){
 if(!account||!Array.isArray(account.positions)||!Array.isArray(candidates)||!Number.isFinite(now)||!Number.isFinite(account.cash)||account.cash<0||!Number.isFinite(account.realized))return null;
 const valid=q=>q&&typeof q.id==='string'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q.id)&&Number.isFinite(q.price)&&q.price>0&&Number.isFinite(q.receivedAt)&&now>=q.receivedAt&&now-q.receivedAt<=30000&&Array.isArray(q.risk);
 const quotes=new Map();for(const q of candidates){if(valid(q)){if(quotes.has(q.id))return null;quotes.set(q.id,q);}}
 let equity=account.cash;const exits=[];let missing=false;const seen=new Set();
 for(const p of account.positions){if(!p||seen.has(p.id)||!Number.isFinite(p.qty)||p.qty<=0||p.cost!==5)return null;seen.add(p.id);const q=quotes.get(p.id);if(!q){missing=true;continue;}const value=p.qty*q.price*(1-.007)*(1-.003);if(!Number.isFinite(value))return null;equity+=value;const reason=q.risk.length?'risk':value<=p.cost*.95?'stop':value>=p.cost*1.10?'take':null;if(reason)exits.push({side:'sell',quote:q,reason});}
 if(!Number.isFinite(equity))return null;
 if(exits.length)return exits[0];
 if(missing||equity<=45||account.realized<=-5||account.cash<5||account.positions.length>=3)return null;
 const eligible=[...quotes.values()].filter(q=>!q.risk.length&&Number.isInteger(q.score)&&q.score>=80&&q.score<=100&&!account.positions.some(p=>p.id===q.id)).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return eligible.length?{side:'buy',quote:eligible[0],reason:'score'}:null;
}
if(typeof module!=='undefined')module.exports=paperSignal;
