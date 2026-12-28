'use strict';
function nextLossLock(previous, equity) {
  if (typeof previous !== 'boolean') throw new TypeError('Invalid lock state');
  if (equity !== null && (!Number.isFinite(equity) || equity < 0)) throw new TypeError('Invalid equity');
  return previous || (equity !== null && equity <= 45);
}
module.exports = {nextLossLock};
