export function accountCenter(c) {
  const {api,esc,money,field,icon,btn,state,ledgerLabels,date} = c;
  const identityLabels={unverified:'未实名认证',pending:'认证处理中',passed:'已实名认证',failed:'认证未通过'};
  const phoneMask=phone=>phone?`${phone.slice(0,3)}****${phone.slice(-4)}`:'';
  const avatar=(profile,large=false)=>`<span class="member-avatar ${large?'large':''}">${profile.avatar?`<img src="${esc(profile.avatar)}" alt="个人头像">`:esc((profile.name||'易').slice(0,1))}</span>`;
  const row=(title,route,glyph,detail='',value='')=>`<a class="member-row" href="#${route}" aria-label="${title}"><span class="member-row-icon">${icon(glyph)}</span><span class="member-row-copy"><strong>${title}</strong>${detail?`<small>${detail}</small>`:''}</span>${value?`<span class="member-row-value">${value}</span>`:''}<span class="member-chevron">›</span></a>`;
  const group=(title,content)=>`<section class="member-group"><h2>${title}</h2><div class="member-rows">${content}</div></section>`;
  const pageTop=title=>`<div class="member-page-top"><h1>${title}</h1></div>`;

  async function render(view,portal) {
    if(portal==='erp'||!['wallet','account-info','realname'].includes(view))return null;
    if(!state.boot.user)return `<section class="member-center member-guest"><span class="member-avatar large">${icon('user')}</span><h1>我的</h1><p>登录后管理个人资料、认证和钱包</p>${btn('登录 / 注册','login','','primary full')}</section>`;
    if(view==='wallet') {
      const wallet=await api('/wallet?limit=3'),profile={...state.boot.user,unread:state.boot.unread};
      state.accountProfile=profile;
      const credit=wallet.accounts.find(a=>a.asset==='credit'),cash=wallet.accounts.find(a=>a.asset==='cash');
      const identity=identityLabels[profile.realname_status]||identityLabels.unverified;
      const merchant=portal==='merchant';
      const counts=await api(`/order-counts?manage=${merchant?1:0}`);
      const available=[];if(state.boot.channels.wechat_withdrawal)available.push('微信零钱');if(state.boot.channels.alipay_withdrawal)available.push('支付宝');
      const channelStatus=available.length?'可提现至'+available.join('、'):'微信、支付宝提现暂未开通';
      return `<section class="member-center design-member">
        <div class="member-heading"><h1>我的</h1><button type="button" class="member-message-button" data-action="${merchant?'notifications':'messages'}" aria-label="${merchant?'系统通知':'消息通知'}">${icon('bell')}${(merchant?state.boot.system_unread:profile.unread)?'<em aria-hidden="true"></em>':''}</button></div>
        <div class="member-identity"><a href="#account-info" class="member-identity-main" aria-label="编辑个人资料">${avatar(profile)}<span><strong>${esc(profile.name)}</strong><small>${esc(phoneMask(profile.phone))}</small><span class="member-cert-tag">${identity}</span></span><span class="member-chevron">›</span></a></div>
        <section class="member-wallet" aria-label="我的钱包"><div class="member-wallet-top"><h2>我的钱包</h2><a href="#history">收支明细 ›</a></div><div class="design-member-balances"><div><small>可用易货额</small><strong>${money(credit.available)}<span>易货额</span></strong></div><div><small>可用现金（元）</small><strong>${(cash.available/100).toFixed(2)}</strong></div></div><button class="design-pending-cash" data-action="pending-balance"><span>待处理 <strong>¥${(cash.frozen/100).toFixed(2)}</strong></span><span>查看明细 ›</span></button><div class="member-shortcuts"><button data-action="transfer">${icon('share')}<span>转账 / 转让</span></button><button data-action="receive">${icon('qr')}<span>收款码</span></button><button data-action="withdraw">${icon('wallet')}<span>提现</span></button></div></section>
        <p class="design-withdraw-status">${channelStatus}</p>
        <section class="design-member-orders"><header><h2>${merchant?'销售订单':'我的订单'}</h2><a href="#orders">查看全部 ›</a></header><div>${[['unpaid','待付款','wallet'],['paid','待发货','box'],['shipped','待收货','truck'],['after_sale','售后','refund']].map(([status,title,glyph])=>`<button data-action="design-status" data-id="orders:${status}"><span>${icon(glyph)}${counts[status]?`<em>${counts[status]}</em>`:''}</span><span>${title}</span></button>`).join('')}</div></section>
        <div class="member-rows design-member-links">${row(portal==='merchant'?'客户消息':'在线会话',merchant?'messages':'conversations','message')+(!merchant?row('我的举报','reports','list'):'')+row('平台收购记录','platform-acquisitions','warehouse')+row('个人资料','account-info','user')+row('实名认证','realname','identity','',identity)+row('收货地址','addresses','location')+row('银行卡','payout-profiles','card')+row('规则与帮助','help','help')}</div>
        ${!merchant?group('我的出让',row('出让商品','direct-products','box')+row('卖出订单','direct-orders','list')+row('出让售后','direct-refunds','refund')+row('出让收入','direct-income','income')+row('历史出让申请','offers','warehouse')):''}
        ${!merchant?`<div class="member-rows">${row(profile.merchant_status==='approved'?'商家资料':profile.merchant_status==='pending'?'商家入驻进度':'商家入驻','merchant-apply','bag')}</div>`:''}
        ${group('记录与服务',(merchant?row('商家收入','income','income'):row('分销中心','referral','users'))+row('提现记录','withdraw-history','clock')+row('佣金记录','commission-history','list'))}
        ${!merchant?`<button class="member-signin" data-action="signin">${icon('check')} ${wallet.signed?'今日已签到':'每日签到，领取易货额'}</button>`:''}
        <button class="member-logout" data-action="logout">退出登录</button><p class="member-footnote">${esc(state.boot.settings.brand_name||'淘佰')} · 让好物继续流动</p>
      </section>`;
    }
    if(view==='account-info') {
      const profile=await api('/profile');state.accountProfile=profile;
      return `<section class="member-detail">${pageTop('个人资料')}<form data-form="account-profile" class="member-form card">
        <div class="member-avatar-editor">${avatar(profile,true)}<label class="member-photo">更换头像<input type="file" name="photo" accept="image/png,image/jpeg,image/webp" aria-label="选择头像"></label></div>
        <input type="hidden" name="avatar" value="${esc(profile.avatar||'')}">
        ${field('昵称','name','text',profile.name,'required maxlength="30" autocomplete="nickname"')}
        <p class="hint">手机号：${esc(profile.phone||'未绑定')} · 用户名：${esc(profile.username||'未填写')}</p>
        ${field('注册邮箱','email','text',profile.email||'','readonly placeholder="尚未设置恢复邮箱"')}<p class="hint">恢复密钥：${profile.recovery_configured?'已设置，只显示一次，无法查看原文':'尚未设置，请用当前密码设置'}</p><button type="button" class="secondary" data-action="auth-setup">${profile.recovery_configured?'更换恢复密钥':'设置邮箱与恢复密钥'}</button>
        <p class="hint">昵称用于页面展示，真实姓名请在实名认证中填写。</p>
        ${row('实名认证','realname','identity','查看或提交实名信息',identityLabels[profile.realname_status]||identityLabels.unverified)}
        <p class="form-error"></p><button type="submit" class="primary full">保存个人资料</button>
      </form><form data-form="account-identifiers" class="member-form card"><h2>手机号与用户名</h2>${field('手机号','phone','tel',profile.phone||'','pattern="1[0-9]{10}" maxlength="11" autocomplete="tel" placeholder="填写自己的手机号"')}${field('用户名','username','text',profile.username||'','minlength="2" maxlength="30" autocomplete="username" placeholder="填写用户名"')}${field('当前密码','current_password','password','','required maxlength="128" autocomplete="current-password"')}<p class="hint">手机号由本人填写，无需短信；保存后手机号和用户名都可用于登录。</p><p class="form-error" role="alert"></p><button type="submit" class="primary full">保存手机号和用户名</button></form><div class="member-account-actions"><button class="secondary full" data-action="change-password">修改密码</button><button class="member-logout" data-action="logout">退出登录</button></div></section>`;
    }
    const result=await api('/realname'),passed=result.status==='passed',pending=result.source==='manual'&&result.status==='pending',canSubmit=result.can_submit??result.available;
    return `<section class="member-detail">${pageTop('实名认证')}
      <div class="member-verification ${passed?'verified':''}">${icon(passed?'check':'identity')}<div><h2>${pending?'等待平台审核':identityLabels[result.status]||identityLabels.unverified}</h2><p>${result.id_number?`${esc(result.name)} · ${esc(result.id_number)}`:'填写姓名与身份证信息，提交平台认证'}</p>${result.note?`<p>${esc(result.note)}</p>`:''}</div></div>
      <p class="member-identity-method">${result.mode==='manual'?'当前由平台人工审核，提交后可在这里查看审核进度和原因。':'当前通过实名接口核验，按接口返回结果更新认证状态。'}</p>
      <form class="member-form card" data-form="member-realname">
        ${field('真实姓名','name','text','',`required autocomplete="name" ${pending?'disabled':''}`)}
        ${field('身份证号码','id_number','text','',`required minlength="18" maxlength="18" ${pending?'disabled':''}`)}
        <p class="hint">请填写本人信息，无需人脸识别。身份证信息在页面脱敏展示。</p>
        ${!result.available?'<p class="notice">实名认证服务暂未开通，开通后即可提交核验。个人资料和收货地址仍可正常维护。</p>':''}
        <p class="form-error" role="alert"></p><button type="submit" class="primary full" ${!canSubmit?'disabled':''}>${pending?'已提交，等待审核':!result.available?'服务开通后可提交':passed?'重新提交认证':'提交实名认证'}</button>
      </form>${result.history?.length?`<section class="identity-history card"><h2>认证记录</h2>${result.history.map(r=>`<article><header><strong>#R${r.id} · ${r.source==='manual'?'平台人工审核':'接口核验'}</strong><span>${r.source==='manual'&&r.status==='pending'?'待审核':identityLabels[r.status]}</span></header><p>${r.submitted_at?'提交 '+date(r.submitted_at):'历史记录'}${r.reviewed_at?' · 处理 '+date(r.reviewed_at):''}</p>${r.note?`<p>${esc(r.note)}</p>`:''}</article>`).join('')}</section>`:''}</section>`;
  }

  async function click(action) {
    if(action==='pending-balance'){const data=await api('/wallet-pending');c.dialog('待处理余额',`<p class="notice">现金预占来自尚未结束的提现申请。订单支付给销售方的待结算款不计入个人现金预占。</p>${data.withdrawals.length?data.withdrawals.map(w=>`<div class="row"><span>提现 #${w.id}<small>${esc({requested:'等待平台审核',processing:'等待银行卡打款',awaiting_channel:'等待渠道结果'}[w.status]||w.status)}</small></span><strong>¥${money(w.amount+w.fee)}</strong></div>`).join(''):'<p>当前没有正在处理的现金提现。</p>'}<p>现金待处理合计 ¥${money(data.cash_frozen)}</p>${data.credit_frozen?`<p>易货额待处理 ${money(data.credit_frozen)}，可从待付款订单查看。</p>`:''}<div class="actions"><a class="secondary" href="#withdraw-history">查看提现记录</a><a class="secondary" href="#orders">查看订单</a></div>`);return true;}

    if(action==='realname'){location.hash='realname';return true;}
    return false;
  }
  async function submit(type,data) {
    if(type==='account-profile') {
      let avatar=data.avatar;
      if(data.photo?.size){const bytes=new Uint8Array(await data.photo.arrayBuffer());let binary='';for(const b of bytes)binary+=String.fromCharCode(b);avatar=(await api('/upload',{base64:btoa(binary)})).url;}
      await api('/profile',{name:data.name,avatar});return{message:'个人资料已保存'};
    }
    if(type==='member-realname') {
      const result=await api('/realname',{name:data.name,id_number:data.id_number});
      return{message:result.status==='passed'?'实名认证通过':result.status==='failed'?'实名核验未通过，请核对信息':result.source==='manual'?'资料已提交，等待ERP审核':'资料已提交，核验处理中'};
    }
    return false;
  }
  return {render,click,submit};
}
