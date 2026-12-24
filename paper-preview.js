const previewCost = typeof module !== 'undefined' && module.exports ? require('./paper-cost.js') : (...args) => paperCost(...args);
function paperTrade(state, side, id, price, risk=[]){
if(!Number.isFinite(price)||price<=0||typeof id!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(id))throw Error('Invalid quote');
const s=JSON.parse(JSON.stringify(state)), pos=s.positions.find(p=>p.id===id);
if(side==='buy'){if(risk.length||pos||s.positions.length>=3||s.cash<5||s.realized<=-5)throw Error('Buy blocked');const trade=previewCost('buy',price,5);const qty=trade.qty;if(!Number.isFinite(qty)||qty<=0)throw Error('Invalid quantity');s.cash-=5;s.positions.push({id,qty,cost:5});recordCost(s,'buy',id,trade);}
else if(side==='sell'){if(!pos)throw Error('No position');const trade=previewCost('sell',price,pos.qty);const proceeds=trade.cash;if(!Number.isFinite(proceeds)||!Number.isFinite(s.cash+proceeds))throw Error('Invalid proceeds');s.cash+=proceeds;s.realized+=proceeds-pos.cost;s.positions=s.positions.filter(p=>p.id!==id);recordCost(s,'sell',id,trade);}
else throw Error('Invalid side');return s;
}
if(typeof module!=='undefined')module.exports=paperTrade;

function recordCost(s,side,id,t){
  const history=Array.isArray(s.costHistory)?s.costHistory:[];
  const valid=v=>Number.isFinite(v)&&v>=0;
  const validEntry=x=>x&&valid(x.fee)&&valid(x.slippage);
  if(!validEntry(t))throw Error('Invalid trade cost');
  let c=s.cumulativeCosts;
  if(c==null){
    c={fee:0,slippage:0,complete:history.length<1000&&history.every(validEntry)};
    for(const x of history)if(validEntry(x)){c.fee+=x.fee;c.slippage+=x.slippage;}
  }
  if(!validEntry(c)||typeof c.complete!=='boolean')throw Error('Invalid cumulative cost');
  const fee=c.fee+t.fee,slippage=c.slippage+t.slippage,totalCost=fee+slippage;
  if(![fee,slippage,totalCost].every(valid))throw Error('Invalid cumulative total');
  s.cumulativeCosts={fee,slippage,totalCost,complete:c.complete};
  s.costHistory=[...history,{timestamp:new Date().toISOString(),side,id,fee:t.fee,slippage:t.slippage,totalCost:t.totalCost,executionPrice:t.executionPrice,qty:t.qty}].slice(-1000);
}
