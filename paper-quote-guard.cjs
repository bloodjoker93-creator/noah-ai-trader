'use strict';
// Independent guard for paper orders only. No network or wallet access.
function checkQuote({price, observedAt, now, maxAgeMs = 30000} = {}) {
  if (![price, observedAt, now, maxAgeMs].every(Number.isFinite) || price <= 0 || observedAt < 0 || now < observedAt || maxAgeMs <= 0) return {ok:false, reason:'invalid-quote'};
  if (now - observedAt > maxAgeMs) return {ok:false, reason:'stale-quote'};
  return {ok:true, reason:null};
}
module.exports = {checkQuote};
