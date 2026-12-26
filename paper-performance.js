// Paper-only performance summary. Invalid/missing valuations are never treated as zero.
function paperPerformance(equities, closedPnls, initial=50) {
  if (!Array.isArray(equities)||!Array.isArray(closedPnls)||!Number.isFinite(initial)||initial<=0) throw Error('Invalid inputs');
  if (equities.some(v=>v!==null&&(!Number.isFinite(v)||v<0))||closedPnls.some(v=>!Number.isFinite(v))) throw Error('Invalid history');
  let peak=initial, drawdown=0, gaps=0;
  for(const v of equities){if(v===null){gaps++;continue;} peak=Math.max(peak,v);drawdown=Math.max(drawdown,(peak-v)/peak);}
  const latest=equities.length?equities[equities.length-1]:initial;
  const wins=closedPnls.filter(v=>v>0).length;
  return {netPnl:latest===null?null:latest-initial,realized:closedPnls.reduce((a,b)=>a+b,0),closedTrades:closedPnls.length,winRate:closedPnls.length?wins/closedPnls.length:null,maxObservedDrawdown:drawdown,missingValuations:gaps};
}
if(typeof module!=='undefined')module.exports=paperPerformance;
