// Pure helper: caller must hold exclusive lock and atomically persist returned state.
export function appendPaperTrade(state, trade) {
  if (!state || !Array.isArray(state.trades) || !trade || typeof trade.id !== 'string' || !trade.id.trim()) return {ok:false,reason:'INVALID'};
  if (state.trades.some(t => !t || typeof t.id !== 'string' || !t.id.trim())) return {ok:false,reason:'LEGACY_OR_INVALID'};
  if (state.trades.some(t => t.id === trade.id)) return {ok:false,reason:'DUPLICATE'};
  return {ok:true,state:{...state,trades:[...state.trades,{...trade}]}};
}
