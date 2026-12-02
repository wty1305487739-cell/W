(function () {
  'use strict';
  const relay=window.ZhenzhuRelay, storage=window.ZhenzhuStorage||localStorage;
  const store=window.SketchStore, KEY='zhenzhu.clarity-preview.paired-device.v2';
  let state=null,ui,busy=false,timer,online=false,problem='',lastSent=0,invitation=null,keyPromise=null,reviewProof=null;
  const enc=new TextEncoder(),dec=new TextDecoder();
  const MAX_CIPHER=240000, MAX_PLAIN=170000;
  const pack=revisions=>store.packSync?store.packSync(revisions):{version:1,revisions};
  const b64=bytes=>{const input=new Uint8Array(bytes);let text='';for(let i=0;i<input.length;i+=8192)text+=String.fromCharCode(...input.subarray(i,i+8192));return btoa(text);};
  function dataBatch(revisions,sender,scope){
    const packet={kind:'data',sender,scope,data:pack([])}, selected=[];
    for(const revision of revisions){
      const next=pack([...selected,revision]);
      if(enc.encode(JSON.stringify({...packet,data:next})).length>MAX_PLAIN){if(!selected.length)throw new Error('这笔账的同步资料过大，已保留在本机。请先备份。');break;}
      selected.push(revision);packet.data=next;
    }
    return packet;
  }
  const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  try {state=JSON.parse(storage.getItem(KEY)||'null');}catch(_){problem='设备连接资料损坏，请解除后重新配对。';}
  const scopeName=scope=>scope==='all'?'我的全部账目（含家庭账目）':'家庭账本（仅主动共享的账目）';
  function save(){storage.setItem(KEY,JSON.stringify(state));}
  async function keyStore(mode,id,value){
    if(window.ZhenzhuNative){
      if(mode==='readonly'){const raw=await window.ZhenzhuNative.request('relaySecret',{operation:'get',key:id});return raw?crypto.subtle.importKey('raw',bytes(raw),'AES-GCM',!!window.ZhenzhuNative,['encrypt','decrypt']):null;}
      const raw=value?b64(await crypto.subtle.exportKey('raw',value)):null;
      return window.ZhenzhuNative.request('relaySecret',{operation:'set',key:id,value:raw});
    }
    return new Promise((resolve,reject)=>{
    const request=indexedDB.open('zhenzhu-clarity-preview-device-keys',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('keys');
    request.onerror=()=>reject(new Error('无法保存设备连接密钥，配对未完成。'));
    request.onsuccess=()=>{const db=request.result,tx=db.transaction('keys',mode),box=tx.objectStore('keys');let r;
      if(mode==='readonly')r=box.get(id);else if(value)r=box.put(value,id);else r=box.delete(id);
      tx.oncomplete=()=>{resolve(r.result);db.close();};tx.onerror=()=>{reject(new Error('设备密钥保存失败。'));db.close();};
    };
  });}
  async function currentKey(){if(!state)throw new Error('请先配对设备。');if(!keyPromise)keyPromise=keyStore('readonly',state.pair);const key=await keyPromise;if(!key)throw new Error('设备连接密钥不存在，请重新配对。');return key;}
  async function seal(value,key,pair){const plain=enc.encode(JSON.stringify(value));if(4*Math.ceil((plain.length+16)/3)>MAX_CIPHER)throw new Error('本次同步资料过大，账目已保留在本机，请分批重试。');const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('zhenzhu-sync-v1:'+pair)},key,plain);return {iv:b64(iv),cipher:b64(cipher)};}
  async function unseal(value,key,pair){try{return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(value.iv),additionalData:enc.encode('zhenzhu-sync-v1:'+pair)},key,bytes(value.cipher))));}catch(_){throw new Error('设备身份或消息校验失败，未接收账目。');}}
  async function request(action,payload){
    if(state?.server||relay?.endpoint())return relay.request(action,payload,state?.server||relay.endpoint());
    const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
    try{const response=await fetch('/api/sync/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',signal:c.signal});const result=await response.json();if(action==='revoke'&&response.status===403)return {revoked:true};if(!response.ok)throw new Error(result.error||'连接未完成');return result;}
    catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw new Error('暂时无法连接，记录已留在本机，恢复连接后自动补同步。');throw e;}finally{clearTimeout(t);}
  }
  function payload(extra={}){return {pair:state.pair,token:state.token,...extra};}
  function pending(){if(!state||state.phase!=='active')return 0;const known=new Set(state.known||[]);return new Set(store.syncPacket(state.scope).revisions.filter(v=>!known.has(v.id)).map(v=>v.record.id)).size;}
  function status(){
    const n=pending(),conflicts=store.snapshot().conflicts.length;
    let text=!state?(relay?.endpoint()?'中转站已配置 · 尚未配对':'尚未配对'):state.phase!=='active'?'等待配对确认':n?(state?.server&&state?.submitted?.length?'待对方接收 '+n+' 笔':(online?'正在同步 · '+n+' 笔':'待同步 '+n+' 笔')):(state.lastSynced?(state.server?'本机变更已同步':'已同步'):'正在核对记录');
    if(busy&&state?.phase==='active')text='正在同步'+(n?' · '+n+' 笔':'');
    if(state?.revoking)text='正在解除配对 · 已暂停交换';
    if(problem&&state?.phase==='active'&&n===0)text=state.lastSynced?'已同步过 · 当前未连接':'等待连接';
    return {text,busy,pending:n,conflicts,online,problem,paired:!!state,active:state?.phase==='active',lastSynced:state?.lastSynced||0};
  }
  function announce(){window.dispatchEvent(new Event('zhenzhu-sync-status'));updateStatus();}
  function updateStatus(){document.querySelectorAll('[data-sync-status]').forEach(n=>n.textContent=status().text);const detail=document.getElementById('sync-live-detail');if(detail)detail.textContent=problem||(state?.phase==='active'?(online?'对方已连接，授权账目自动交换。':state.server?'对方暂未打开软件。加密变更可先暂存在中转站，确认接收后删除。':'等待对方打开软件，账目已保存在本机。'):'配对后无需手动点击同步。');const confirm=document.getElementById('approve-device');if(confirm){confirm.disabled=!reviewProof;confirm.hidden=!reviewProof;confirm.textContent=reviewProof?'确认与「'+reviewProof.name+'」配对':'等待另一台设备';} }
  function remember(ids){const set=new Set(state.known||[]);ids.forEach(id=>set.add(id));state.known=Array.from(set);state.submitted=(state.submitted||[]).filter(id=>!set.has(id));}
  async function tick(){
    if(busy||!state)return;busy=true;announce();
    try{if(navigator.locks?.request&&!window.ZhenzhuNative)await navigator.locks.request(KEY+'-poll',{ifAvailable:true},async lock=>{if(!lock)return;const raw=storage.getItem(KEY);state=raw?JSON.parse(raw):null;if(state)await exchange();});else await exchange();}
    catch(e){problem=e.message;online=false;}finally{busy=false;announce();}
  }
  async function exchange(){
    const session=state;
    try{
      if(state.revoking){await finishRevoke();return;}
      if(state.server)await flushOutbox();
      const result=await request('poll',payload({cursor:state.cursor||0}));if(state!==session||state.revoking)return;
      if(result.scope!==state.scope)throw new Error('授权范围与配对信息不一致，已停止同步。');
      online=result.peerOnline;const key=await currentKey();
      if(state.phase!=='active'&&result.proof){
        const proof=await unseal(result.proof,key,state.pair);
        const expected=state.role==='owner'?'join':'approve';
        if(proof.kind!==expected||proof.scope!==state.scope||proof.device!==result.peerDevice||proof.target!==store.device().id)throw new Error('配对设备身份不一致。');
        state.peer=proof.device;state.peerName=proof.name;
        if(state.role==='owner')reviewProof=proof;
        else if(result.phase==='active'){state.phase='active';save();}
      }
      if(state.phase==='active'&&result.phase==='active'){
        for(const packet of result.messages){
          const content=await unseal(packet.envelope,key,state.pair);
          if(content.sender!==state.peer||content.scope!==state.scope)throw new Error('消息不属于授权设备或账本。');
          if(content.kind==='data'){
            const received=await store.receiveSync(content.data,state.scope);
            remember(received.ack); // The peer already has these versions.
            await sendContent({kind:'ack',sender:store.device().id,scope:state.scope,ids:received.ack},key);
            ui?.refresh();
          }else if(content.kind==='ack'){
            if(!Array.isArray(content.ids)||content.ids.length>2000)throw new Error('同步确认无效。');
            const allowed=new Set(store.syncPacket(state.scope).revisions.map(v=>v.id));remember(content.ids.filter(id=>allowed.has(id)));
          }else throw new Error('未知同步消息，未写入。');
          state.cursor=packet.seq;save();
        }
        const known=new Set([...(state.known||[]),...(state.server?state.submitted||[]:[])]),out=store.syncPacket(state.scope).revisions.filter(v=>!known.has(v.id));
        if(out.length&&(online||state.server)&&Date.now()-lastSent>5000){
          await sendContent(dataBatch(out,store.device().id,state.scope),key);lastSent=Date.now();
        }
        if(!pending()&&(online||state.server)){state.lastSynced=Date.now();save();}
      }
      problem='';
    }catch(e){problem=e.message;online=false;}
    finally{announce();}
  }
  async function flushOutbox(){
    if(!state?.outbox)return;
    const item=state.outbox;
    await request('send',payload({messageId:item.id,kind:item.kind,envelope:item.envelope}));
    if(item.kind==='data')state.submitted=Array.from(new Set([...(state.submitted||[]),...item.ids]));
    state.outbox=null;save();
  }
  async function sendContent(content,key){
    if(!state.server)return request('send',payload({envelope:await seal(content,key,state.pair)}));
    await flushOutbox();
    const ids=content.kind==='data'?content.data.revisions.map(v=>v.id):content.ids;
    state.outbox={id:crypto.randomUUID(),kind:content.kind,ids,envelope:await seal(content,key,state.pair)};
    save(); // Retain the exact ciphertext and id across retries or app restarts.
    await flushOutbox();
  }
  function serverForm(){return '<form id="relay-config-form" class="local-form"><label for="relay-url">中转站地址</label><input id="relay-url" type="url" required autocomplete="url" placeholder="https://sync.example.com" value="'+ui.esc(relay?.endpoint()||'')+'"><button class="button" type="submit">检测并保存地址</button><p id="relay-config-result" role="status"></p></form>';}
  function info(title,text){return window.ClarityUI?window.ClarityUI.info(title,text):'<details><summary>'+ui.esc(title)+'</summary><p>'+ui.esc(text)+'</p></details>';}
  function card(){return '<section class="card settings-card sync-settings-card"><p data-sync-status role="status">'+ui.esc(status().text)+'</p><div class="storage-actions"><button class="button primary" data-sync="manage">管理设备</button><button class="button" data-sync="inbox">冲突消息</button>'+info('设备同步说明','仅交换双方授权账目。离线改账先保存在本机，连接后自动补齐；同笔账的不同修改由你选择。聊天、密钥和模型设置不随账本同步。')+'</div><p class="settings-footnote">'+(relay?.endpoint()?'已配置加密中转；对方收到前显示待接收。':'尚未配置中转站。')+'</p><p id="offline-resource-status" class="local-status" role="status"></p></section>';}

  function manage(){
    if(!state&&!relay?.endpoint()){ui.openDialog('连接中转站',serverForm()+'<p class="settings-footnote">配置后再配对手机。账目在手机保存，中转站只暂存加密变更。</p>');return;}
    if(state){ui.openDialog(state.phase==='active'?'已配对的设备':!state.server?'旧本机测试配对':'等待双方确认配对',(!state.server?'<p class="dialog-copy">请先解除这份本机测试配对，再连接云中转站。解除不删除账目。</p>':'')+'<p class="dialog-copy">授权范围：'+ui.esc(scopeName(state.scope))+'</p><p class="dialog-copy">'+(state.peerName?'另一台设备：'+ui.esc(state.peerName):'等待另一台设备加入')+'</p><p data-sync-status role="status">'+ui.esc(status().text)+'</p><p id="sync-live-detail" class="dialog-copy"></p>'+(state.role==='owner'&&state.phase!=='active'?'<button class="button primary" id="approve-device" data-sync="approve" hidden>确认配对</button>':'')+'<div class="storage-actions"><button class="button" data-sync="revoke">解除配对</button><button class="button" data-action="close-dialog">关闭</button></div><p class="settings-footnote">解除后停止交换新记录，双方已有的账目仍保留。中转站不保存解密密钥。</p>');updateStatus();return;}
    ui.openDialog('连接另一台设备','<details><summary>中转站：'+ui.esc(relay.endpoint())+'</summary>'+serverForm()+'</details><hr><form id="sync-create-form" class="local-form"><label for="sync-device-name">这台设备的名称</label><input id="sync-device-name" maxlength="40" required value="'+ui.esc(store.device().name)+'"><label for="sync-scope">双方允许交换哪些账目</label><select id="sync-scope"><option value="family">家庭账本：仅主动共享的账目</option><option value="all">我的两台设备：全部自记账目</option></select><p class="settings-footnote">选择全部时，双方个人账目也会共享。聊天和密钥不交换。</p><label for="relay-enrollment">设备接入码</label><input id="relay-enrollment" type="password" autocomplete="off" maxlength="256" placeholder="由中转站管理员提供"><button class="button primary" type="submit">生成一次性配对码</button><p id="sync-create-error" role="alert"></p></form><hr><form id="sync-join-form" class="local-form"><label for="sync-join-code">另一台设备的配对码</label><textarea id="sync-join-code" rows="3" required autocomplete="off" spellcheck="false" placeholder="粘贴配对码，先查看授权范围"></textarea><button class="button" type="submit">查看配对请求</button></form><p id="sync-form-error" role="alert"></p><p class="settings-footnote">先保存两台设备使用的同一中转站地址。配对码 5 分钟有效，请勿公开转发。</p>');
  }
  async function create(){
    const name=document.getElementById('sync-device-name').value,scope=document.getElementById('sync-scope').value;await store.prepareSync(name);
    if(!relay?.endpoint())throw new Error('请先检测并保存中转站地址。');
    const codeInput=document.getElementById('relay-enrollment'),enrollment=codeInput.value.trim();codeInput.value='';
    const dev=store.device(),r=await request('create',{device:dev.id,name:dev.name,scope,enrollment});
    const raw=crypto.getRandomValues(new Uint8Array(32)),key=await crypto.subtle.importKey('raw',raw,'AES-GCM',!!window.ZhenzhuNative,['encrypt','decrypt']);
    await keyStore('readwrite',r.pair,key);
    state={server:relay.endpoint(),submitted:[],pair:r.pair,token:r.token,scope,role:'owner',phase:'waiting',known:[],cursor:0};keyPromise=Promise.resolve(key);save();
    const code='ZZ2.'+b64(enc.encode(JSON.stringify({server:relay.endpoint(),pair:r.pair,key:b64(raw),expires:r.expires,scope,owner:dev.id,name:dev.name})));
    raw.fill(0);
    ui.openDialog('让另一台设备扫描','<div id="pair-qr" class="pair-qr" aria-label="一次性设备配对二维码"></div><p class="dialog-copy">共享范围：'+ui.esc(scopeName(scope))+'。5 分钟内有效。</p><details><summary>手动复制配对码</summary><textarea id="pair-code" readonly rows="4" aria-label="配对码"></textarea></details><p id="sync-live-detail" class="dialog-copy">另一台设备确认范围后，这里会显示它的名称。</p><button class="button primary" id="approve-device" data-sync="approve" hidden>确认配对</button><div class="storage-actions"><button class="button" data-sync="revoke">取消配对</button></div>');
    document.getElementById('pair-code').value=code;
    if(window.QRCode){const node=document.getElementById('pair-qr');new QRCode(node,{text:code,width:260,height:260,correctLevel:QRCode.CorrectLevel.L});node.removeAttribute('title');}
    else document.getElementById('pair-qr').textContent='请展开下方配对码，在另一端粘贴。';
    announce();await tick();
  }
  function inspectJoin(){
    const code=document.getElementById('sync-join-code').value.trim();let v;
    try{if(!code.startsWith('ZZ2.')||code.length>2000)throw 0;v=JSON.parse(dec.decode(bytes(code.slice(4))));if(!relay?.endpoint()||relay.normalize(v.server)!==relay.endpoint())throw 0;if(!/^[A-Za-z0-9_-]{16,128}$/.test(v.pair))throw 0;if(bytes(v.key).length!==32||!['family','all'].includes(v.scope)||typeof v.name!=='string'||v.name.length>40||!/^device-[a-zA-Z0-9-]+$/.test(v.owner)||!Number.isInteger(v.expires)||v.expires*1000<Date.now())throw 0;}catch(_){throw new Error('请先配置相同中转站地址，并使用 5 分钟内的新配对码。');}
    invitation=v;ui.openDialog('确认共享范围','<p class="dialog-copy">设备：'+ui.esc(v.name)+'</p><p class="dialog-copy"><strong>'+ui.esc(scopeName(v.scope))+'</strong></p><p class="dialog-copy">你和对方都能接收、修改这个范围内的账目。不同修改会保留为冲突版本，等待选择。</p><label class="local-form">这台设备的名称<input id="join-device-name" maxlength="40" value="'+ui.esc(store.device().name)+'"></label><div class="storage-actions"><button class="button primary" data-sync="join">同意范围，申请配对</button><button class="button" data-action="close-dialog">取消</button></div><p id="sync-form-error" role="alert"></p>');
  }
  async function join(){
    if(!invitation)throw new Error('请重新输入配对码。');const v=invitation;
    await store.prepareSync(document.getElementById('join-device-name').value);const dev=store.device();
    const key=await crypto.subtle.importKey('raw',bytes(v.key),'AES-GCM',!!window.ZhenzhuNative,['encrypt','decrypt']);
    await keyStore('readwrite',v.pair,key);
    const r=await request('join',{pair:v.pair,device:dev.id,name:dev.name,proof:await seal({kind:'join',device:dev.id,target:v.owner,scope:v.scope,name:dev.name},key,v.pair)});
    if(r.scope!==v.scope||r.ownerDevice!==v.owner)throw new Error('配对范围或身份发生变化，已停止。');
    state={server:v.server,submitted:[],pair:v.pair,token:r.token,scope:v.scope,role:'guest',phase:'review',peer:v.owner,peerName:v.name,known:[],cursor:0};keyPromise=Promise.resolve(key);save();invitation=null;manage();await tick();
  }
  async function approve(){
    if(!reviewProof)throw new Error('另一台设备尚未验证。');const dev=store.device(),key=await currentKey();
    await request('approve',payload({proof:await seal({kind:'approve',device:dev.id,target:reviewProof.device,scope:state.scope,name:dev.name},key,state.pair)}));
    state.phase='active';state.peer=reviewProof.device;state.peerName=reviewProof.name;save();reviewProof=null;manage();await tick();
  }
  async function finishRevoke(){
    const old=state;if(!old)return;
    await request('revoke',payload());
    await keyStore('readwrite',old.pair);state=null;keyPromise=null;reviewProof=null;online=false;problem='';save();
  }
  async function revoke(){
    if(!state)return;state.revoking=true;save();
    if(busy){announce();return;}
    try{await finishRevoke();manage();}finally{announce();}
  }
  function init(callbacks){ui=callbacks;
    document.addEventListener('click',async e=>{const b=e.target.closest('[data-sync]');if(!b)return;const a=b.dataset.sync;if(a==='inbox'){ui.inbox();return;}if(a==='manage'){manage();return;}b.disabled=true;try{if(['approve','join'].includes(a)&&busy)throw Error('正在检查连接，请稍后再试。');if(a==='approve')await approve();if(a==='join')await join();if(a==='revoke')await revoke();}catch(error){const target=document.getElementById('sync-form-error');if(target)target.textContent=error.message;else ui.notify(error.message);}finally{b.disabled=false;}});
    document.addEventListener('submit',async e=>{if(!['sync-create-form','sync-join-form','relay-config-form'].includes(e.target.id))return;e.preventDefault();const form=e.target,button=form.querySelector('button');button.disabled=true;try{if(form.id==='relay-config-form'){if(state)throw Error('请先解除旧设备配对再更换中转站。');await relay.configure(document.getElementById('relay-url').value.trim());ui.notify('中转站连接正常，可以配对设备。');manage();announce();}else if(form.id==='sync-create-form')await create();else inspectJoin();}catch(error){const target=document.getElementById(form.id==='relay-config-form'?'relay-config-result':form.id==='sync-create-form'?'sync-create-error':'sync-form-error');if(target){target.textContent=error.message;target.setAttribute('role','alert');}else ui.notify(error.message);}finally{button.disabled=false;}});
    window.addEventListener('online',tick);window.addEventListener('zhenzhu-data-written',()=>{lastSent=0;announce();});
    window.addEventListener('storage',e=>{if(e.key===KEY){const next=e.newValue?JSON.parse(e.newValue):null;if(next?.pair!==state?.pair)keyPromise=null;state=next;reviewProof=null;}if(e.key===store.KEY||e.key===KEY)announce();});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
    timer=setInterval(()=>{if(!document.hidden)tick();},2500);tick();
  }
  window.SketchSync={init,card,status,tick,manage,seal,unseal,dataBatch,scopeName,locksFamily:()=>state?.phase==='active'&&state.scope==='family'};
}());
