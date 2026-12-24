function paperRisk(state, quotes, now = Date.now()) {
  const invalid = () => ({blocked:true, reason:'invalid-or-stale-data', equity:null, netPnl:null});
  if (!state || !Number.isFinite(state.cash) || state.cash < 0 || !Array.isArray(state.positions) || !Number.isFinite(now)) return invalid();
  let equity = state.cash;
  for (const p of state.positions) {
    const q = quotes && Object.hasOwn(quotes,p.id) ? quotes[p.id] : null;
    if (!q || !Number.isFinite(q.price) || q.price <= 0 || !Number.isFinite(q.timestamp) || q.timestamp > now || now-q.timestamp > 60000 || !Number.isFinite(p.qty) || p.qty <= 0) return invalid();
    equity += p.qty*q.price*.993*.997;
  }
  if (!Number.isFinite(equity)) return invalid();
  const netPnl = equity-50;
  return {blocked:equity<=45, reason:equity<=45?'loss-limit':null, equity, netPnl};
}
if (typeof module !== 'undefined') module.exports = paperRisk;
