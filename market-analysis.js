/* Snapshot-only analysis; null means unavailable. No trading signals. */
(function(root){
function analyze(p){
const n=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
const positive=v=>n(v)!==null&&v>=0?v:null;
const ratio=(a,b)=>a!==null&&b!==null&&b>0?n(a/b):null;
const liq=positive(p?.liquidity?.usd),vol=positive(p?.volume?.h24);
const buys=n(p?.txns?.h24?.buys),sells=n(p?.txns?.h24?.sells);
const total=buys!==null&&sells!==null&&buys>=0&&sells>=0?n(buys+sells):null;
return {change5m:n(p?.priceChange?.m5),change1h:n(p?.priceChange?.h1),change6h:n(p?.priceChange?.h6),change24h:n(p?.priceChange?.h24),liquidity:liq,volume24h:vol,turnover:ratio(vol,liq),transactions24h:total,buyShare:total===null?null:ratio(buys,total),fdvLiquidity:ratio(positive(p?.fdv),liq)};
}
if(typeof module==='object'&&module.exports)module.exports=analyze;else root.noahAnalyze=analyze;
})(globalThis);
