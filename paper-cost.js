function paperCost(side,price,amount){
 if(!['buy','sell'].includes(side)||!Number.isFinite(price)||price<=0||!Number.isFinite(amount)||amount<=0)throw Error('Invalid cost input');
 const executionPrice=price*(side==='buy'?1.007:.993);
 const qty=side==='buy'?amount*.997/executionPrice:amount;
 const gross=qty*price;
 const executed=qty*executionPrice;
 const fee=side==='buy'?amount*.003:executed*.003;
 const slippage=Math.abs(executed-gross);
 const cash=side==='buy'?amount:executed-fee;
 if(![executionPrice,qty,gross,executed,fee,slippage,cash].every(Number.isFinite)||qty<=0||cash<=0)throw Error('Invalid cost result');
 return {qty,executionPrice,gross,fee,slippage,totalCost:fee+slippage,cash};
}
if(typeof module!=='undefined')module.exports=paperCost;
