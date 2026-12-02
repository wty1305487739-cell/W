(function () {
  'use strict';
  const store=window.SketchStore;
  let ui, pendingImport=null, pendingChatClear=null, busy=false, status=null;
  const $=id=>document.getElementById(id);
  const request=(path,payload)=>window.ZhenzhuAPI.request(path,payload);
  function statusText(){if(status?.connectionError)return status.connectionError;return status?status.configured?(status.connectionVerified?'模型连接已验证':'本机已有密钥 · 尚未验证连接'):'本机尚未配置密钥':'尚未检查本机模型连接';}
  function card(){const p=store.preferences();return '<section class="card settings-card local-settings-card"><div class="model-connection-row"><div><strong>模型连接</strong><p class="local-status" id="model-status" role="status">'+ui.esc(statusText())+'</p></div><a class="button" href="#settings/ai/connection">配置</a></div><label class="settings-row"><span><strong>AI 回复</strong><small>有主见的珍猪管家，按情况回应</small></span><input id="use-ai" type="checkbox"'+(p.aiEnabled?' checked':'')+'></label><label class="settings-row"><span><strong>允许查账</strong><small>仅查询当前选择的账本</small></span><input id="share-ledger" type="checkbox"'+(p.shareLedger?' checked':'')+'></label><label class="settings-row"><span><strong>自动记账</strong><small>明确指令直接修改账单；冲突交由你选择</small></span><input id="chat-operations" type="checkbox"'+(p.chatOperations?' checked':'')+'></label><div class="clarity-info-line"><span>隐私与使用范围</span>'+window.ClarityUI.info('AI 数据使用范围','启用 AI 后，本次提问、当前会话最近几轮对话，以及你授权的必要候选账单和统计结果，会发给火山方舟。照片和其他设备资料不会附带；金额由本机计算。密钥不进入换机备份。')+'</div></section>';}
  function storageCard(state){return '<section class="card settings-card local-settings-card" data-paper="blue" data-seed="32"><h2>本地数据与换机</h2><p class="dialog-copy">已保存 '+state.entries.length+' 笔账目、'+state.trash.length+' 笔回收站记录和 '+state.messages.length+' 条聊天。在线管家与银行柜台分开保存。</p><div class="storage-actions"><button class="button" data-local="export">导出备份</button><button class="button" data-local="share">分享备份文件</button><button class="button" data-local="import">导入备份</button><button class="button" data-action="trash">查看回收站</button><button class="button" data-local="history">查看柜台聊天记录</button></div><p class="settings-footnote">备份含本界面的自记账目、回收站、聊天和显示设置，包含AI处理历史及待处理记账消息，不含 API 密钥。文件未加密，请只发给你信任的设备。</p><input type="file" id="backup-file" accept="application/json,.json" hidden><hr><h3>缓存与记录分开管理</h3><p class="dialog-copy">这里的清理仅处理软件管理的临时资源，保留记账、聊天和设置。</p><div class="storage-actions"><button class="button" data-local="clear-cache">清理临时缓存</button><button class="button" data-local="persist">申请浏览器保留数据</button></div><p class="settings-footnote">当前仍为网页版。清除网站数据、卸载或清除应用数据仍可能删除记录；申请保留不能阻止主动删除。换机或清理前，请将备份保存到手机“文件”中。</p><p id="local-data-status" class="local-status" role="status"></p></section>';}
  function file(){return new File([store.backup()],'珍猪理财_本地备份_'+window.LedgerStats.today()+'.json',{type:'application/json'});}
  function download(){const f=file(),url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);ui.notify('已开始下载，请到“文件”或下载目录确认备份已保存。');}
  function feedback(message){const target=$('local-data-status');if(target)target.textContent=message;ui.notify(message);}
  function modelContent(){return '<form id="local-model-form" class="local-form"><label for="local-model-id">模型 ID</label><input id="local-model-id" data-pristine="true" required maxlength="128" pattern="[A-Za-z0-9][A-Za-z0-9._:-]{0,127}" value="'+ui.esc(status?.model||'doubao-seed-evolving')+'"><label for="local-api-key">API 密钥</label><input id="local-api-key" type="password" autocomplete="new-password" spellcheck="false" maxlength="512" placeholder="留空保留现有密钥"><p id="local-model-result" role="status" class="local-status">'+ui.esc(statusText())+'</p><div class="storage-actions"><button class="button primary" type="submit">保存并测试</button><button class="button" type="button" data-local="test-model">测试连接</button><button class="button" type="button" data-web-app="forget-model">移除此设备密钥</button>'+window.ClarityUI.info('模型连接说明','密钥保存在当前设备的浏览器中，不进入账本备份。浏览器直接连接火山方舟，不经过网站服务器。每台新设备需要单独配置。测试仅发送连接测试，不附带账本或历史聊天。')+'</div></form>'; }
  function showModel(){ui.openDialog('本机模型连接',modelContent());}
  async function refreshStatus(){try{status=await request('/api/status');}catch(_){status=null;}if($('model-status'))$('model-status').textContent=statusText();if(!busy&&$('local-model-result'))$('local-model-result').textContent=statusText();const modelInput=$('local-model-id');if(status?.model&&modelInput?.dataset.pristine==='true')modelInput.value=status.model;}
  async function testModel(save){
    if(busy)return;busy=true;const form=$('local-model-form'),result=$('local-model-result');
    form?.querySelectorAll('button').forEach(b=>b.disabled=true);
    result.textContent='正在连接火山方舟…';
    try{
      if(save){const input=$('local-api-key'),key=input.value.trim(),model=$('local-model-id').value.trim();input.value='';await request('/api/key',{key,model});}
      await request('/api/chat',{messages:[{role:'user',content:'请回复连接正常'}],personality:'balanced'});
      await refreshStatus();result.textContent='测试通过。可在设置中开启“使用 AI 回复”。';
    }catch(error){result.textContent=error.message;await refreshStatus();}
    finally{busy=false;form?.querySelectorAll('button').forEach(b=>b.disabled=false);}
  }
  async function answer(messages,ledgerContext){if(navigator.onLine===false)throw new Error('当前外网不可用，AI 暂时无法回复；账本仍可离线使用，设备同步在网络恢复后继续尝试。');return request('/api/chat',{messages,ledgerContext,personality:'balanced',client:'sketch-local-v2'});}
  async function adaptive(phase,text,context){if(navigator.onLine===false)throw new Error('外网离线，AI 暂时不可用；本地账本照常使用。');return request('/api/adaptive-assistant',{phase,text,...context});}
  async function plan(text,context){if(navigator.onLine===false)throw new Error('外网离线，AI 暂时不能识别请求；你仍可在账本中手动记账。');return request('/api/ledger-plan',{text,...context});}
  function historyContent(){
    if(store.preferences().masked)return '<p class="dialog-copy">聊天内容已隐藏，请先到“显示与隐私”关闭“藏起账目金额”。</p>';
    const rows=store.messages('bank');
    return rows.length?'<div class="clarity-info-line"><span>最近 100 条</span>'+window.ClarityUI.info('聊天记录范围','这里只展示最近 100 条柜台聊天，完整记录可通过备份导出。')+'</div><div class="saved-chat">'+rows.slice(-100).map(m=>'<article><strong>'+ui.esc(m.role==='user'?'我':'柜员 008')+' · '+ui.esc(new Date(m.at).toLocaleDateString('zh-CN'))+'</strong><p>'+ui.esc((m.title?m.title+'\n':'')+m.text)+'</p></article>').join('')+'</div>':'<div class="settings-empty"><h2>还没有柜台聊天记录</h2><a class="button" href="#chat">去问账</a></div>';
  }
  function showHistory(){ui.openDialog('银行柜台聊天记录',historyContent());}
  function dataContent(section,state){
    if(section==='backup')return '<div class="data-counts"><span><strong>'+state.entries.length+'</strong>笔账目</span><span><strong>'+state.messages.length+'</strong>条聊天</span><span><strong>'+state.trash.length+'</strong>笔回收站</span></div><div class="storage-actions"><button class="button primary" data-local="export">导出备份</button><button class="button" data-local="share">分享文件</button><button class="button" data-local="import">导入备份</button><button class="button" data-local="clear-chats"'+(state.messages.length?'':' disabled')+'>清空聊天</button>'+window.ClarityUI.info('备份范围','包含账目、回收站、在线及柜台聊天、分类图片、显示设置和待处理消息；不含 API 密钥。导入前会先核对，重复记录跳过，不同修改保留版本供你选择。')+'</div><input type="file" id="backup-file" accept="application/json,.json" hidden><p class="important-note">备份未加密，请只发给可信设备。</p><p id="local-data-status" class="local-status" role="status"></p>';
    if(section==='cache')return '<p id="offline-resource-status" class="local-status" role="status">正在检查离线资源…</p><div class="storage-actions"><button class="button" data-local="clear-cache">清理缓存</button><button class="button" data-local="persist">保留本地数据</button>'+window.ClarityUI.info('本地数据保留说明','申请保留只能减少浏览器自动回收，不能阻止你主动清除网站数据。')+'</div><p class="important-note">仅清理临时资源，账目和聊天保留。</p><p class="important-note">清除整个网站数据仍会删除记录。</p><a class="settings-inline-link" href="#settings/data/backup">备份数据</a><p id="local-data-status" class="local-status" role="status"></p>';
    return '';
  }
  function init(callbacks){ui=callbacks;
    document.addEventListener('input',e=>{if(e.target.id==='local-model-id')e.target.dataset.pristine='false';});
    document.addEventListener('click',async e=>{const b=e.target.closest('[data-local]');if(!b)return;const action=b.dataset.local;
      try{
        if(action==='export'){download();return;}
        if(action==='share'){const f=file();if(!navigator.canShare?.({files:[f]})||!navigator.share){feedback('此浏览器不支持文件分享。请先导出，再从“文件”中发送。');return;}await navigator.share({files:[f],title:'珍猪理财本地备份'});return;}
        if(action==='import'){$('backup-file').click();return;}
        if(action==='confirm-import'){
          if(!pendingImport||busy)return;busy=true;b.disabled=true;
          try{const counts=await store.importBackup(pendingImport,$('import-preferences').checked);pendingImport=null;document.getElementById('preview-dialog').close();ui.refresh();feedback('导入完成：新增 '+counts.records+' 笔账目、'+counts.messages+' 条聊天、'+(counts.requests+counts.reviewRequests)+' 条待处理消息、'+counts.operations+' 条处理历史；跳过 '+counts.duplicates+' 条重复记录。'+(counts.conflicts?' '+counts.conflicts+' 笔不同修改已放入账本消息，等待你选择。':'' ));}
          finally{busy=false;b.disabled=false;}return;
        }
        if(action==='clear-chats'){
          const state=store.snapshot();if(state.error)throw Error(state.error);
          pendingChatClear=state.messages;
          const online=pendingChatClear.filter(m=>m.channel==='online').length,bank=pendingChatClear.length-online;
          ui.openDialog('清空全部聊天','<p class="dialog-copy">将永久删除在线管家 '+online+' 条、银行柜台 '+bank+' 条聊天，无法在软件内恢复。正在等待的旧回复不会重新写回。</p><p class="dialog-copy">账单、分类、账本消息和模型连接保留。已导出的备份文件不会被修改。</p><p id="chat-clear-result" role="alert"></p><div class="storage-actions"><button class="button" data-action="close-dialog">取消</button><button class="button primary" data-local="confirm-clear-chats">清空这 '+pendingChatClear.length+' 条聊天</button></div>');return;
        }
        if(action==='confirm-clear-chats'){
          if(!pendingChatClear||busy)return;busy=true;b.disabled=true;
          try{const n=await store.clearChatHistory(pendingChatClear);pendingChatClear=null;ui.clearChatView();document.getElementById('preview-dialog').close();ui.refresh();feedback('已清空 '+n+' 条聊天，账单与模型连接保留。');}
          catch(error){$('chat-clear-result').textContent=error.message;}
          finally{busy=false;b.disabled=false;}return;
        }
        if(action==='history'){showHistory();return;}
        if(action==='clear-cache'){b.disabled=true;try{const n=await store.clearTemporaryCache();feedback(n?'已清理临时缓存，账本与聊天记录保留。':'没有可清理的临时资源。账本与聊天记录保留。');}finally{b.disabled=false;}return;}
        if(action==='persist'){if(!navigator.storage?.persist){feedback('此浏览器不提供保留数据申请，请使用文件备份。');return;}const ok=await navigator.storage.persist();feedback(ok?'浏览器已允许保留；主动清除网站数据仍会删除记录。':'浏览器未批准保留，请定期导出备份。');return;}
        if(action==='model'){showModel();await refreshStatus();if($('local-model-result'))$('local-model-result').textContent=statusText();return;}
        if(action==='test-model'){await testModel(false);return;}
      }catch(error){if(error.name==='AbortError')return;const target=$('import-result');if(target)target.textContent=error.message;else feedback(error.message);}
    });
    document.addEventListener('change',async e=>{
      if(['use-ai','share-ledger','chat-operations'].includes(e.target.id)){
        const patch=e.target.id==='use-ai'?{aiEnabled:e.target.checked}:e.target.id==='share-ledger'?{shareLedger:e.target.checked}:{chatOperations:e.target.checked};
        if(!store.savePreferences(patch)){e.target.checked=!e.target.checked;ui.notify('设置未能保存，请检查本机空间。');}
      }
      if(e.target.id!=='backup-file')return;
      const f=e.target.files[0];e.target.value='';pendingImport=null;if(!f)return;
      try{if(f.size>store.MAX_FILE_BYTES)throw new Error('备份超过 8 MB，未导入。');const text=await f.text(),check=store.inspectImport(text);pendingImport=text;
        ui.openDialog('核对换机备份','<p class="dialog-copy">文件：'+ui.esc(f.name)+'</p><p class="dialog-copy">将新增 '+check.records+' 笔账目、'+check.messages+' 条聊天、'+(check.requests+check.reviewRequests)+' 条待处理消息、'+check.operations+' 条处理历史，跳过 '+check.duplicates+' 条相同记录。现有记录不会被覆盖。'+(check.conflicts?' '+check.conflicts+' 笔不同修改将保留全部版本，放入账本消息。':'')+'</p><label class="settings-row"><span>同时恢复显示设置</span><input id="import-preferences" type="checkbox"></label><p class="settings-footnote">API 密钥和 AI 授权不会随文件导入。账目冲突保留两个版本，等待你选择；文件损坏或保存失败时不改变原数据。</p><p id="import-result" role="alert"></p><button class="button primary" data-local="confirm-import">确认导入</button>');
      }catch(error){feedback(error.message);}
    });
    document.addEventListener('submit',e=>{if(e.target.id==='local-model-form'){e.preventDefault();testModel(true);}});
  }
  window.SketchLocal={init,card,storageCard,dataContent,modelContent,historyContent,download,answer,plan,adaptive,refreshStatus};
}());
