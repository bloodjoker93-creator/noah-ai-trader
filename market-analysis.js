/* Snapshot analysis and experimental heuristic; null means unavailable. */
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

// Experimental heuristic, not a prediction. All ten inputs required.
function summarize(a){
 const keys=['change5m','change1h','change6h','change24h','liquidity','volume24h','turnover','transactions24h','buyShare','fdvLiquidity'];
 const valid=keys.map((k,i)=>Number.isFinite(a?.[k])&&(i<4||a[k]>=0)&&(k!=='buyShare'||a[k]<=1));
 a=a||{};
 const checks=[a.change5m>0&&a.change5m<=5,a.change1h>0&&a.change1h<=15,a.change6h>0&&a.change6h<=30,a.change24h>0&&a.change24h<=50,a.liquidity>=50000,a.volume24h>=10000,a.turnover>=0.1&&a.turnover<=10,a.transactions24h>=100,a.buyShare>=0.5&&a.buyShare<=0.8,a.fdvLiquidity<=100];
 const available=valid.filter(Boolean).length;
 const passed=checks.filter((v,i)=>v&&valid[i]).length;
 return {available,total:10,coverage:available*10,score:available>=7?Math.round(passed/available*100):null,complete:available===10};
}
function score(a){const s=summarize(a);return s.complete?s.score:null;}
analyze.summarize=summarize;
analyze.score=score;
if(typeof module==='object'&&module.exports)module.exports=analyze;else root.noahAnalyze=analyze;
})(globalThis);
