function paperQuote(state, side, quote, now=Date.now(), quotes={}) {
 if (!Number.isFinite(now) || !quote || !Number.isFinite(quote.receivedAt) || now-quote.receivedAt>30000 || now<quote.receivedAt) throw Error('Stale quote');
 if (!['buy','sell'].includes(side) || typeof quote.id!=='string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(quote.id) || !Number.isFinite(quote.price) || quote.price<=0) throw Error('Invalid quote');
 if (!Array.isArray(quote.risk)) throw Error('Unknown risk');
 const evaluate=typeof module!=='undefined'&&module.exports?require('./paper-equity.js'):paperEquity;
 if(side==='buy'&&evaluate(state,quotes,now).buyBlocked) throw Error('Equity safety stop');
 const trade=typeof module!=='undefined'&&module.exports?require('./paper-preview.js'):paperTrade;
 const next=trade(state,side,quote.id,quote.price,quote.risk);
 // Reject buys whose immediate liquidation value (including both costs)
 // would already reach the $45 floor. Existing positions may still be sold.
 if(side==='buy'&&evaluate(next,{...quotes,[quote.id]:quote},now).buyBlocked) throw Error('Projected equity safety stop');
 return next;
}
if(typeof module!=='undefined')module.exports=paperQuote;
