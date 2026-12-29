'use strict';
const el = id => document.getElementById(id);
const objectives = [
  {weights:[25,30,20,15,10], reason:'前两项只差 1 分。建议同时谈体检站点和二诊平台，谁先给出可验收的付费试单，就优先投入谁。'},
  {weights:[10,65,10,5,10], reason:'医院直采有公开采购先例。若已有明确预算、验收人和信息科排期，可以把医院项目提前。'},
  {weights:[10,15,10,55,10], reason:'软件厂商更适合跨院复用。先看第二次部署能节省多少实施人日，再决定是否给渠道折扣。'}
];
const axes=['院外适配','采购证据','启动便利','复制潜力','风险可控'];
const pad = n => String(n).padStart(2,'0');
function choose(id, index) {
  [...el(id).children].forEach((button, i)=>button.setAttribute('aria-pressed',String(i === index)));
}
function segment(id, render) {
  [...el(id).children].forEach((button, i)=>button.addEventListener('click',()=>render(i)));
  render(0);
}
function rank(index,initial=0){
  const strategic=index===0;
  const {weights,reason}=strategic?{reason:'优先验证会诊后还有没有第二次有价值的互动。若目标是尽快拿到首单，可切换到「院外起步」。'}:objectives[index-1];
  el('rankHeading').textContent=strategic?'双端路径':'优先分 / 100';
  el('strategyNotes').hidden=!strategic;el('scoreNotes').hidden=strategic;
  const sorted=strategic?portfolio:models.map(m=>({...m,score:m.scores.reduce((s,v,i)=>s+v*weights[i],0)/5})).sort((a,b)=>b.score-a.score || b.scores[0]-a.scores[0]);
  const position=i=>strategic?pad(i+1):pad(sorted.findIndex(m=>m.score===sorted[i].score)+1);
  choose('modes',index);
  el('reason').innerHTML=`<strong>首选 · ${sorted[0].name}</strong>　${reason} <a href="#method">查看排序依据 ↓</a>`;
  el('rows').innerHTML=sorted.map((m,i)=>`<button aria-pressed="false" aria-controls="detail"><span class="num">${position(i)}</span><span><b>${m.name}</b><small>${m.buyer}</small></span>${strategic?'<span class="pathArrow" aria-hidden="true">›</span>':`<span class="score">${m.score}<i style="--value:${m.score}%"></i></span>`}</button>`).join('');
  function select(i,scroll){
    choose('rows',i);
    const m=sorted[i];
    const values=[['签约对象',strategic?m.buyer:m.pain],[strategic?'双端分工':'交付内容',m.deliver],['收费方式',m.bill],['第一笔试单',m.test],['停止条件',m.stop],[strategic?'排序理由':'评分理由',m.why]];
    el('detail').innerHTML=`<div class="eyebrow">${position(i)}　/　${m.unit}</div><h3>${m.name}</h3><p class="pitch">${m.pitch}</p><dl>${values.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><a class="back" href="#rows">↑ 返回列表</a>`;
    if(scroll && (matchMedia('(max-width: 900px)').matches || el('detail').getBoundingClientRect().top<56)){el('detail').focus({preventScroll:true});el('detail').scrollIntoView({block:'start'});}
  }
  [...el('rows').children].forEach((b,i)=>b.onclick=()=>select(i,true));select(initial,false);
  if(strategic)return;
  el('matrix').innerHTML=`<table><thead><tr><th>商业模式</th>${axes.map((a,i)=>`<th>${a}<br>${weights[i]}%</th>`).join('')}<th>优先分</th></tr></thead><tbody>${sorted.map(m=>`<tr><th>${m.name}</th>${m.scores.map(n=>`<td>${n}</td>`).join('')}<td>${m.score}</td></tr>`).join('')}</tbody></table>`;
}
segment('modes',rank);
el('buyerInfo').addEventListener('click',event=>{
  const path=event.target.closest('[data-path]');if(!path)return;
  event.preventDefault();rank(0,Number(path.dataset.path));
  const target=matchMedia('(max-width: 900px)').matches?'detail':'ranking';
  history.pushState(null,'','#'+target);el(target).scrollIntoView();
});
el('reason').addEventListener('click',e=>{if(e.target.closest('a'))el('method').open=true});
const examples=[
  {unit:'例',caption:'一个体检站点，每例指一个经授权、完成约定跟进的事件。',values:[24000,300,400,60,32,9000]},
  {unit:'包',caption:'一家二诊平台，月度保底折算为年费，假设额度全年可结转。每包按验收合格的唯一病例计。',values:[60000,500,720,120,78,12000]},
  {unit:'院',caption:'一家软件厂商，基础费含约定数量的部署授权，超额按新增医院计。',values:[120000,2,4,50000,28000,70000]}
];
let selected=0;
const money=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})+' 元';
function calculate(){
  const inputs=[...el('fields').querySelectorAll('input')];
  const bad=inputs.find(input=>!input.validity.valid);
  if(bad){el('result').textContent=`请核对「${bad.parentElement.firstChild.textContent}」。金额须为非负数且最多两位小数，数量须为非负整数。`;return;}
  const [base,quota,count,price,cost,fixed]=inputs.map(n=>n.valueAsNumber);
  const extra=Math.max(0,count-quota)*price;
  const sales=base+extra, spend=fixed+count*cost, profit=sales-spend;
  const stress=profit-count*cost*.3;
  const lines=[['首年收入',sales],['直接成本',spend],['保本基础费',Math.max(0,spend-extra)]];
  el('result').innerHTML=`<span>首年合同贡献</span><strong class="${profit<-.001?'loss':''}">${money(Math.round(profit*100)/100)}</strong>${lines.map(([k,n])=>`<div><span>${k}</span><b>${money(n)}</b></div>`).join('')}<p>若单位履约成本上升 30%，首年贡献变为 <b>${money(Math.round(stress*100)/100)}</b>。${stress<-.001?'建议提高保底或缩小交付范围。':'还需扣除获客和共用研发等费用。'}</p>`;
}
function quote(i){
  selected=i;choose('presets',i);
  const {unit,caption,values}=examples[i];
  const labels=['年度基础费（元）',`内含量（${unit}）`,`年服务量（${unit}）`,`超额单价（元/${unit}）`,`履约成本（元/${unit}）`,'固定交付成本（元）'];
  el('contract').textContent=caption;
  el('fields').innerHTML=labels.map((l,k)=>`<label>${l}<input type="number" min="0" max="${[1,2].includes(k)?100000:10000000}" step="${[1,2].includes(k)?1:.01}" required value="${values[k]}"></label>`).join('');
  calculate();
}
segment('presets',quote);el('fields').oninput=calculate;el('reset').onclick=()=>quote(selected);
