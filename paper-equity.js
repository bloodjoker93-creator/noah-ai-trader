// Paper-only valuation; quotes keyed by pair address.
function paperEquity(account, quotes, now=Date.now()){
  if(!account || !Number.isFinite(account.cash) || account.cash<0 || !Array.isArray(account.positions) || !Number.isFinite(now)) throw Error('Invalid account');
  let equity=account.cash; const missing=[]; const seen=new Set();
  for(const p of account.positions){
    if(!p || typeof p.id!=='string' || seen.has(p.id) || !Number.isFinite(p.qty) || p.qty<=0) throw Error('Invalid position');
    seen.add(p.id);
    const q=Object.prototype.hasOwnProperty.call(quotes||{},p.id)?quotes[p.id]:null;
    if(!q || !Number.isFinite(q.price) || q.price<=0 || !Number.isFinite(q.receivedAt) || now-q.receivedAt<0 || now-q.receivedAt>30000){missing.push(p.id);continue;}
    equity+=p.qty*q.price*(1-.007)*(1-.003);
  }
  if(!Number.isFinite(equity)) throw Error('Invalid equity');
  return {equity:missing.length?null:equity, pnl:missing.length?null:equity-50, missing, buyBlocked:missing.length>0||equity<=45||!Number.isFinite(account.realized)||account.realized<=-5};
}
if(typeof module!=='undefined')module.exports=paperEquity;
