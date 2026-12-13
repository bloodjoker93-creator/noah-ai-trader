function paperQuote(state, side, quote, now=Date.now()) {
 if (!quote || !Number.isFinite(quote.receivedAt) || now-quote.receivedAt>60000 || now<quote.receivedAt) throw Error('Stale quote');
 if (!Array.isArray(quote.risk)) throw Error('Unknown risk');
 return paperTrade(state,side,quote.id,quote.price,quote.risk);
}
if(typeof module!=='undefined')module.exports=paperQuote;
