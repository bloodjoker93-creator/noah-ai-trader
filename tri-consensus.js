/* TRI-AGENT v0.11 — pure, paper-only purchase gate. No outside AI calls. */
(function(root){
'use strict';
const roles=['noah','loki','zeus'];
const pair=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const fresh=(at,now,limit)=>Number.isSafeInteger(at)&&at>=0&&at<=now&&now-at<=limit;
const hold=reason=>({allowed:false,reason});
function evaluate({quote,votes,riskClear,now=Date.now()}={}){
  if(!Number.isSafeInteger(now)||!quote||!pair.test(quote.id||'')||!Number.isFinite(quote.price)||quote.price<=0||!fresh(quote.receivedAt,now,30000))return hold('価格が不明・期限切れ');
  if(riskClear!==true||!Array.isArray(quote.risk)||quote.risk.length)return hold('既存リスク条件で停止');
  if(!Number.isInteger(quote.score)||quote.score<80||quote.score>100)return hold('ノアの分析条件未達');
  if(!Array.isArray(votes)||votes.length!==3)return hold('3者判定待ち');
  for(const role of roles){
    const matches=votes.filter(v=>v?.role===role);
    if(matches.length!==1)return hold('判定者の重複・欠損');
    const v=matches[0];
    if(v.pair!==quote.id||v.cycle!==quote.receivedAt||!fresh(v.at,now,30000)||v.at<quote.receivedAt)return hold('判定対象・時刻不一致');
    if(v.source!==(role==='noah'?'local-analysis':'manual-reported'))return hold('判定出所不明・テストデータ');
    if(role==='loki'&&(!fresh(v.observedAt,now,900000)||v.observedAt>v.at))return hold('ロキ要約が不明・期限切れ');
    if(v.decision!=='approve')return hold(role.toUpperCase()+' が未承認・中立・反対');
  }
  return {allowed:true,reason:'3者一致（手入力の申告を含む）'};
}
if(typeof module==='object'&&module.exports)module.exports={evaluate};
else root.noahTriConsensus={evaluate};
})(globalThis);
