// Fail closed if browser-wide exclusive locking is unavailable.
export async function withPaperExclusive(action, locks = globalThis.navigator?.locks) {
  if (typeof action !== 'function' || typeof locks?.request !== 'function') return {status:'HOLD', reason:'LOCK_UNAVAILABLE'};
  try {
    return await locks.request('noah-ai-trader-paper-v011', {mode:'exclusive', ifAvailable:true}, async lock => {
      if (!lock) return {status:'HOLD', reason:'BUSY'};
      return await action();
    });
  } catch { return {status:'HOLD', reason:'LOCK_OR_ACTION_FAILED_RELOAD_REQUIRED'}; }
}
