// Self-contained prototype. Only the preset case exists, in this page's memory.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const narrow = matchMedia('(max-width: 760px)');
  const steps = ['患者补件','医生复核','患者回执','医生核验'];
  const people = ['Cx 橙欣','Dx 暖欣'];
  const icons = {
    file:'M5 3h9l5 5v13H5z M14 3v6h5M9 13h6M9 17h4',
    lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    tick:'M4 12l5 5L20 6',
    time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
    warn:'M12 3 2 21h20L12 3ZM12 10v4m0 3v.2',
  };
  const icon = key => `<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  const button=(act,text,secondary=false,disabled=false)=>`<button class="${secondary?'secondary':'do'}" data-act="${act}" ${disabled?'disabled':''}>${text}</button>`;
  const tile=(sym,title,body)=>`<div class="tile ${sym}">${icon(sym)}<div><b>${title}</b><p>${body}</p></div></div>`;
  const checkbox=(key,text)=>`<label class="checkLine"><input type="checkbox" data-check="${key}" ${state[key]?'checked':''}>${text}</label>`;
  const fresh=()=>({phase:0,role:0,consent:false,wrong:false,checked:false,returned:false,invited:false,events:['周二 · 原会诊记录已确认，保留版本 1。']});
  let state=fresh(),buyer=0;
  const specimen=()=>state.wrong?'S-209':'S-208';
  function card(role,title,content){
    const active=state.phase<4&&state.phase%2===role;
    const name=role?'暖欣健康':'橙欣健康';
    return `<div class="deskHead"><span class="appIcon">${role?'Dx':'Cx'}</span><div><b>${name}</b><small>${role?'医生工作台 · 陈医生':'患者病历夹 · 示例 07'}</small></div><span class="badge">${active?'待操作':state.phase===4?'已核验':state.phase===0?(state.invited?'已邀请':'未授权'):'已同步'}</span></div><h3>${title}</h3>${content}`;
  }
  function patient(){
    const {phase,returned,consent,wrong}=state;
    if(!phase)return card(0,returned?'请重新核对补充件':state.invited?'陈医生邀请你补交资料':'补交一份病理报告',
      (returned?tile('warn','医生已退回','确认是否选对标本及报告，原会诊记录未变。'):'')+
      `<label class="pick">选择模拟附件<select id="reportChoice"><option value="ok" ${wrong?'':'selected'}>周三 · 报告补充页　S-208</option><option value="wrong" ${wrong?'selected':''}>周三 · 另一份报告　S-209</option></select></label>`+
      tile('file','本次授权范围','仅向陈医生开放所选报告和原件索引，供本次补件复核。可随时撤回。')+
      checkbox('consent','同意本次模拟授权')+button('send','授权并提交给医生 →',false,!consent));
    const revoke=button('withdraw','撤回本次授权',true);
    if(phase===1)return card(0,'已提交，等医生复核',tile('file',`补充报告 · ${specimen()}`,'周三 · 已送达陈医生的待办列表。')+tile('time','周二的会诊意见仍保留','医生确认前，这里不会显示新安排。')+revoke);
    const plan=tile('file','患者版 · 复诊准备单','医生已核对补充页。请把周二的原报告和周三的补充页一起放进复诊资料夹。');
    if(phase===2)return card(0,'医生发来了新的准备单',plan+checkbox('packed','我已把两份材料放入资料夹')+button('ack','提交准备回执 →',false,!state.packed)+revoke);
    return card(0,phase===3?'回执已提交':'本次交接已完成',plan+tile(phase===3?'time':'tick',phase===3?'患者已自报，待医生核验':'医生已核验回执','此处记录资料准备状态，未确认患者已到院或完成诊疗。')+revoke);
  }
  function doctor(){
    const {phase,wrong,checked}=state;
    if(!phase)return card(1,'等待患者授权',tile('lock','本次补件尚未开放','患者确认授权后才能查看新报告。其他医生没有本次访问权限。')+tile('time','原会诊记录 · 版本 1','周二的会诊已结束。新材料到达后，需先核对标本再决定如何处理。')+(state.invited?tile('tick','已发出补件邀请','患者仍需自行选择附件并确认本次授权。'):button('invite','从 Dx 发出补件邀请 →',true)));
    if(phase===1){
      const compare=`<div class="compare"><div><small>周二 · 原件第 1 页</small><b>S-208</b></div><span>→</span><div><small>周三 · 补充页</small><b>${specimen()}</b></div></div>`;
      return card(1,'复核新到的补充报告',compare+(wrong?
        tile('warn','标本号不一致 · 暂停合并','不同标本不能互相覆盖。请退回患者重新选择，原会诊版本不变。')+button('return','退回并请求重新补件'):
        tile('file','拟发送的患者任务','把原报告和补充页一并放入复诊资料夹。原会诊意见保留，本次只更新资料清单。')+checkbox('checked','已核对原件索引、标本号与任务内容')+button('approve','确认并发送准备单 →',false,!checked)+button('return','资料仍不全，退回补件',true)));
    }
    const filed=tile('file','医生版 · 复核记录 2','S-208 · 新增补充页，关联原报告第 1 页。原会诊记录不变。责任人陈医生。');
    if(phase===2)return card(1,'准备单已发送',filed+tile('time','等待患者反馈','任务已发出，待患者确认是否已备好两份材料。'));
    if(phase===3)return card(1,'核对患者回执',filed+tile('time','患者自报已备齐','核对回执与任务是否相符。只核验本次回执，不确认实际到诊。')+button('verify','核验回执，完成交接')+button('reopen','请患者重新确认',true));
    return card(1,'回执已核验',filed+tile('tick','任务已关闭','可复盘原始报告、补充记录、患者反馈与医生核验四个节点。')+'<a class="nextAction" href="#value">查看这次协作的商业价值 ↓</a>');
  }
  const buyers=[
    ['MDT 专病全程管理','医院按中心购买年度技术服务。另签的随访服务须有独立工作量和验收标准。','Cx 负责补件和复诊准备，Dx 只处理需要复核的变化。','看按期核验率、复核分钟数和 90 天内再次使用率。','回执已核验',4,0],
    ['影像终端与检后服务','体检机构按站点签约，约定年度服务量与超额单价。','影像入口交给 Cx 补件，Dx 记录报告是否有人接手。','比较逾期未处理率与每例人工时间，单列拒绝和失联。','已完成报告复核',2,1],
    ['专家二诊履约','平台按月保底，另按通过验收的唯一病例包结算。退件重做不重复计费。','Cx 自助补件，Dx 核验版本和原件出处。正式病例包仍须平台验收。','比较退件次数、首次齐套率与单例履约成本。','资料已核对，待平台验收',2,2],
    ['病例核对组件授权','厂商支付首次适配费与部署授权费。第二家医院能否复用是续约关键。','将两端之间的版本核对做成组件。试选 S-209，检查系统能否阻止误合并。','比较错误合并数、第二站实施人日与售后工单。','已演示错误拦截',5,8]
  ];
  function value(){
    const [name,deal,product,kpi,proof,gate,idx]=buyers[buyer];
    const passed=gate===5?state.blocked:state.phase>=gate;
    byId('buyerInfo').innerHTML=`<div><span class="eyebrow">${passed?proof:gate===5?'尚未尝试标本冲突':'本次演示尚未达到该节点'}</span><h3>${name}</h3><p>${deal}</p><a href="#ranking" data-path="${idx}">查看这条商业路径 →</a></div><div><b>双端分工</b><p>${product}</p><b>试点验收</b><p>${kpi}</p></div>`;
  }
  function render(follow=false){
    const {phase,role,events}=state;
    byId('cxDesk').innerHTML=patient();byId('dxDesk').innerHTML=doctor();
    byId('milestones').innerHTML=steps.map((step,i)=>`<span class="${phase>i?'past':phase===i?'now':''}" ${phase===i?'aria-current="step"':''}><i>${phase>i?icon('tick'):i+1}</i>${step}</span>`).join('');
    const owner=phase%2;
    ['cxDesk','dxDesk'].forEach((id,i)=>{
      byId(id).classList.toggle('current',phase<4&&i===owner);
      byId(id).classList.toggle('visible',role===i);
      document.querySelectorAll('.roleSwitch button')[i].setAttribute('aria-pressed',String(role===i));
    });
    const status=phase===4?'已完成一次双端交接。可切换买方查看验收方式。':`${people[owner]} · ${[state.returned?'重新选择补充件并授权':'选择附件并勾选授权',state.wrong?'标本冲突，请退回补件':'核对两份报告并发送准备单','确认已备齐并提交回执','核对患者提交的回执'][phase]}`;
    byId('statusLine').innerHTML=`<b>${phase} / 4</b><span>${status}</span>`+(phase===4?'<a href="#value">查看价值 ↓</a>':`<button class="toActive" data-act="${owner?'dx':'cx'}" ${role===owner?'hidden':''}>切换 →</button>`);
    byId('history').innerHTML=events.map((event,i)=>`<p><b>${String(i+1).padStart(2,'0')}</b>　${event}</p>`).join('');
    value();
    if(follow){
      const start=byId('simBody');
      const target=byId(role?'dxDesk':'cxDesk');
      if(narrow.matches||target.getBoundingClientRect().top<58||target.getBoundingClientRect().bottom>innerHeight)start.scrollIntoView({block:'start'});
      target.tabIndex=-1;target.focus({preventScroll:true});
    }
  }
  function move(phase,event){
    state.events.push(event);state.phase=phase;state.role=phase===4?1:phase%2;render(true);
  }
  byId('duo').addEventListener('change',e=>{
    if(e.target.id==='reportChoice'){state.wrong=e.target.value==='wrong';state.consent=false;render();byId('reportChoice').focus({preventScroll:true});}
    if(e.target.dataset.check){state[e.target.dataset.check]=e.target.checked;e.target.closest('.desk').querySelector('.do').disabled=!e.target.checked;}
  });
  byId('duo').addEventListener('click',e=>{
    const btn=e.target.closest('[data-act]');if(!btn||btn.disabled)return;
    const action=btn.dataset.act,s=state;
    if(action==='restart'){state=fresh();render(true);return;}
    if(['cx','dx'].includes(action)){state.role=Number(action==='dx');render(true);return;}
    if(action==='invite'&&s.phase===0&&!s.invited){s.invited=true;s.consent=false;move(0,'Dx 邀请患者补交资料。等待患者确认授权。');return;}
    if(action==='withdraw'&&s.phase>0){state={...fresh(),events:s.events,blocked:s.blocked};move(0,'Cx 撤回授权，Dx 关闭本次材料访问，未完成任务停止。');return;}
    if(action==='send'&&s.phase===0&&s.consent){s.blocked ||= s.wrong;move(1,'Cx 授权陈医生复核本次补件。'+(s.wrong?'标本号不一致，系统阻止合并。':''));}
    else if(action==='return'&&s.phase===1){state={...fresh(),returned:true,events:s.events,blocked:s.blocked};move(0,'Dx 退回补件，本次访问结束，等待重新授权。');}
    else if(action==='approve'&&s.phase===1&&s.checked&&!s.wrong)move(2,'Dx 确认复核记录，发送患者版复诊准备单。');
    else if(action==='ack'&&s.phase===2&&s.packed)move(3,'Cx 自报资料已备齐，尚未核验。');
    else if(action==='reopen'&&s.phase===3){s.packed=false;move(2,'Dx 请求患者重新确认资料准备状态。');}
    else if(action==='verify'&&s.phase===3)move(4,'Dx 核验回执，结束本次交接。');
  });
  segment('buyers',i=>{buyer=i;choose('buyers',i);value()});
  render();
})();

(() => {
  const config=[['中心数（家）',10,5000],['每中心月均例数',30,10000],['重复例次占比',0],['新增有效建档率',80],['医患绑定率',75],['管理服务转化率',30],['中心年费（元）',50000,10000000],['每人增量年收入（元）',600,1000000]];
  const box=el('growthInputs'), paid=el('separate'), bound=el('binding'), out=el('growthResult');
  box.innerHTML=config.map(([label,value,max],i)=>`<label>${label}${max?'':`<output for="g${i}"></output>`}<input id="g${i}" type="${max?'number':'range'}" min="0" max="${max||100}" step="1" required value="${value}"></label>`).join('');
  const inputs=Array.from(box.querySelectorAll('input'));
  const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2});
  function update(){
    inputs[5].disabled=inputs[7].disabled=!paid.checked;
    inputs.forEach(input=>{if(input.type==='range')input.previousElementSibling.value=input.value+'%'});
    const invalid=inputs.find(input=>!input.validity.valid);
    if(invalid){out.textContent=`${config[inputs.indexOf(invalid)][0]}请填写 0 至 ${fmt(+invalid.max)} 的整数。`;return}
    const [sites,month,dup,enroll,bind,convert,fee,unit]=inputs.map(n=>Number(n.value));
    const cases=sites*month*12,people=Math.round(cases*(100-dup)/100),cx=Math.round(people*enroll/100),dx=Math.round(cx*bind/100),count=paid.checked?Math.round((bound.checked?dx:cx)*convert/100):0;
    const service=count*unit,tech=sites*fee;
    const metrics=[['年度会诊',cases,'例'],['去重人数',people,'人'],['Cx 新增建档',cx,'人'],['Dx 新增绑定',dx,'人'],['新增付费',count,'人']];
    out.innerHTML=`<span>年度收入估算 · 未扣成本</span><strong>${fmt((tech+service)/10000)} 万元</strong><div class="split"><span>技术服务 <b>${money(tech)}</b></span><span>增量管理 <b>${money(service)}</b></span></div>${metrics.map(([label,v,u])=>`<div class="flowBar"><span>${label}</span><i><em style="width:${cases?v*100/cases:0}%"></em></i><b>${fmt(v)} ${u}</b></div>`).join('')}<p>${paid.checked?`付费转化基于${bound.checked?'新增绑定':'新增建档'}。`:'仅计中心年费。'}各条都以会诊例次为基准。示例数字不代表实际运营或订单。</p>`;
  }
  el('growth').addEventListener('input',update);
  el('resetGrowth').onclick=()=>{inputs.forEach(n=>n.value=n.defaultValue);paid.checked=true;bound.checked=false;update()};
  update();
})();
