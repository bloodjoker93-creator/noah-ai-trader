function paperTrade(state, side, id, price, risk=[]){
if(!Number.isFinite(price)||price<=0||typeof id!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(id))throw Error('Invalid quote');
const s=JSON.parse(JSON.stringify(state)), pos=s.positions.find(p=>p.id===id);
if(side==='buy'){if(risk.length||pos||s.positions.length>=3||s.cash<5||s.realized<=-5)throw Error('Buy blocked');const qty=5*(1-.003)/(price*(1+.007));if(!Number.isFinite(qty)||qty<=0)throw Error('Invalid quantity');s.cash-=5;s.positions.push({id,qty,cost:5});}
else if(side==='sell'){if(!pos)throw Error('No position');const proceeds=pos.qty*price*(1-.007)*(1-.003);if(!Number.isFinite(proceeds)||!Number.isFinite(s.cash+proceeds))throw Error('Invalid proceeds');s.cash+=proceeds;s.realized+=proceeds-pos.cost;s.positions=s.positions.filter(p=>p.id!==id);}
else throw Error('Invalid side');return s;
}
if(typeof module!=='undefined')module.exports=paperTrade;
