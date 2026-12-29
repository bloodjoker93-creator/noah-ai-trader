/* UI only; all execution still goes through the existing paperQuote path. */
(function(root){
'use strict';
function mount({before,getRisk,onBuy}){
  const el=(tag,label,cls)=>{const n=document.createElement(tag);if(label)n.textContent=label;if(cls)n.className=cls;return n;};
  const panel=el('section',null,'tri-panel');panel.setAttribute('aria-label','3者合意ダッシュボード');
  const heading=el('h2','TRI-AGENT / v0.11');panel.append(heading,el('p','模擬売買専用 • ロキ・ゼウスは手入力（API未接続）','tri-note'));
  const balance=el('div',null,'tri-metrics');
  const cards=['総資産','純損益','確定損益','最大下落率'].map(label=>{const card=el('div',null,'tri-card');const value=el('strong','未計測');card.append(el('small',label),value);balance.append(card);return value;});panel.append(balance);
  const select=el('select');select.setAttribute('aria-label','判定対象ペア');
  const label=el('label','判定対象');label.append(select);panel.append(label);const snapshot=el('p','価格スナップショット待ち','tri-note');panel.append(snapshot);
  const grid=el('div',null,'tri-agents');
  const agentValues=['NOAH｜相場分析','LOKI｜市場心理','ZEUS｜リスク確認'].map(name=>{const card=el('div',null,'tri-card');const v=el('strong','未入力');card.append(el('small',name),v);grid.append(card);return v;});panel.append(grid);
  const form=el('div',null,'tri-form');
  const field=(name,control)=>{const l=el('label',name);l.append(control);form.append(l);};
  const loki=el('select');[['','未入力'],['approve','ポジティブ'],['neutral','中立'],['reject','ネガティブ']].forEach(([v,t])=>{const o=el('option',t);o.value=v;loki.append(o);});field('ロキの要約結果（本人からの報告のみ）',loki);
  const age=el('input');age.type='number';age.min='0';age.max='15';age.step='1';age.placeholder='例：5';field('要約取得からの経過分（0〜15）',age);
  const zeus=el('select');[['','未入力'],['approve','承認'],['reject','拒否']].forEach(([v,t])=>{const o=el('option',t);o.value=v;zeus.append(o);});field('ゼウスの当該価格スナップショット判定',zeus);
  const evidence=el('input');evidence.type='text';evidence.maxLength=240;evidence.placeholder='報告の要点・確認時刻など';field('確認メモ（機密情報は入力しない）',evidence);
  const save=el('button','現在の判定を記録');save.type='button';form.append(save);const buy=el('button','選択銘柄の仮想購入 $5');buy.type='button';buy.disabled=true;form.append(buy);panel.append(form);
  const result=el('p','HOLD / 判定待ち','tri-result');result.setAttribute('role','status');panel.append(result,el('p','判定記録は現在の価格取得回のみ有効（最大30秒）。更新・売買・画面非表示で失効。テスト用情報や未確認の賛成を入力しないでください。','tri-note'));
  const details=el('details');details.append(el('summary','3者判定ログ（この画面のセッション内）'));const log=el('ol');details.append(log);panel.append(details);
  before.before(panel);
  let candidates=[],record=null;
  function selected(){return candidates.find(q=>q.id===select.value);}
  function votes(q,at){return [{role:'noah',pair:q.id,cycle:q.receivedAt,at:q.receivedAt,source:'local-analysis',decision:q.score>=80&&q.score<=100?'approve':'reject'},...['loki','zeus'].map(role=>({role,pair:q.id,cycle:q.receivedAt,at,source:'manual-reported',decision:role==='loki'?loki.value:zeus.value,...(role==='loki'?{observedAt:at-Number(age.value)*60000}:{})}))];}
  function verdict(q){try{return root.noahTriConsensus.evaluate({quote:q,votes:record?.votes,riskClear:getRisk(q),now:Date.now()});}catch{return {allowed:false,reason:'判定機能エラー'};}}
  function appendLog(message){const item=el('li',new Date().toLocaleTimeString('ja-JP')+' / '+message);log.prepend(item);while(log.children.length>50)log.lastElementChild.remove();}
  function render(){const q=selected(),v=verdict(q);snapshot.textContent=q?'参考価格 $'+q.price+' / 取得 '+new Date(q.receivedAt).toLocaleTimeString('ja-JP')+' / ペア '+q.id:'価格スナップショット待ち';agentValues[0].textContent=q?.score==null?'データ待ち':q.score+'/100';agentValues[1].textContent=record?.votes[1].decision||'未入力';agentValues[2].textContent=record?.votes[2].decision||'未入力';result.textContent=(v.allowed?'合意 / 模擬購入可':'HOLD / 新規購入停止')+' — '+v.reason;result.dataset.allowed=String(v.allowed);save.disabled=!q||Date.now()-q.receivedAt>30000;buy.disabled=!v.allowed;}
  function invalidate(){record=null;loki.value='';age.value='';zeus.value='';evidence.value='';render();}
  select.addEventListener('change',invalidate);
  for(const control of [loki,age,zeus,evidence])control.addEventListener('input',()=>{record=null;render();});
  save.addEventListener('click',()=>{const q=selected(),at=Date.now();if(!q||at-q.receivedAt>30000||!loki.value||!zeus.value||age.value.trim()===''||!Number.isInteger(Number(age.value))||Number(age.value)<0||Number(age.value)>15||!evidence.value.trim()){appendLog('記録拒否：対象・要約時刻・両者の判定・確認メモが必要');return;}record={votes:votes(q,at),note:evidence.value.trim()};const v=verdict(q);appendLog(q.id+' / 価格取得 '+new Date(q.receivedAt).toISOString()+' / NOAH '+q.score+' / LOKI '+loki.value+' / ZEUS '+zeus.value+' / '+v.reason+' / 手入力: '+record.note);render();});
  buy.addEventListener('click',()=>{const q=selected();if(q&&verdict(q).allowed)onBuy(q.id);});
  function setCandidates(next){const previous=select.value;record=null;candidates=Array.isArray(next)?next.slice():[];select.replaceChildren();const placeholder=el('option','銘柄を選択');placeholder.value='';select.append(placeholder);for(const q of candidates){const o=el('option',(q.symbol||'銘柄')+' / '+q.id);o.value=q.id;select.append(o);}if(candidates.some(q=>q.id===previous))select.value=previous;invalidate();}
  function authorize(quote){const q=selected();if(!q||q.id!==quote?.id||q.receivedAt!==quote.receivedAt||q.price!==quote.price)return false;return verdict(q).allowed;}
  function updateMetrics({equity,pnl,realized,drawdown}={}){[equity,pnl,realized].forEach((v,i)=>cards[i].textContent=Number.isFinite(v)?'$'+v.toFixed(2):'未計測');cards[3].textContent=Number.isFinite(drawdown)?(drawdown*100).toFixed(2)+'%':'未計測';render();}
  render();
  return {setCandidates,authorize,invalidate,updateMetrics};
}
root.noahTriDashboard={mount};
})(globalThis);
