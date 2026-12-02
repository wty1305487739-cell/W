(function (root) {
  'use strict';
  // A multi-value register for each bill. Wall-clock time never chooses a winner.
  const copy = value => JSON.parse(JSON.stringify(value));
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const sum = clock => Object.values(clock).reduce((a,b)=>a+b,0);
  const dominates = (a,b) => Object.keys(b).every(k=>(a[k]||0)>=b[k]) && Object.keys(a).some(k=>a[k]>(b[k]||0));
  function clock(value) {
    if(!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).length>32) throw new Error('同步版本无效。');
    const out={};
    for(const key of Object.keys(value).sort()) {
      if(!/^(device-[a-zA-Z0-9-]{1,80}|baseline)$/.test(key) || !Number.isSafeInteger(value[key]) || value[key]<1 || value[key]>1000000000) throw new Error('同步版本无效。');
      out[key]=value[key];
    }
    if(!Object.keys(out).length) throw new Error('缺少同步版本。');
    return out;
  }
  function revision(value,normalize) {
    const record=normalize(value?.record);
    if(!record || !/^rev-[a-zA-Z0-9-]{1,100}$/.test(value.id) || !Number.isSafeInteger(value.at) || value.at<0 || typeof value.by!=='string' || value.by.length>40) throw new Error('收到的账目版本不完整。');
    return {id:value.id,record,clock:clock(value.clock),at:value.at,by:value.by};
  }
  function heads(revisions,id) {
    const versions=revisions.filter(v=>v.record.id===id);
    return versions.filter(v=>!versions.some(other=>dominates(other.clock,v.clock))).sort((a,b)=>a.id.localeCompare(b.id));
  }
  function groups(revisions) {
    const result=new Map(); for(const v of revisions) {if(!result.has(v.record.id))result.set(v.record.id,[]);result.get(v.record.id).push(v);}
    return result;
  }
  function conflicts(revisions) {
    const out=[];
    for(const [id] of groups(revisions)) {
      const versions=heads(revisions,id);
      if(versions.length>1 && versions.some(v=>!same(v.record,versions[0].record))) out.push({id,versions:copy(versions),amountDifferent:new Set(versions.map(v=>v.record.amount)).size>1,deleteConflict:versions.some(v=>v.record.deletedAt)});
    }
    return out;
  }
  function ensure(revisions,records,newId) {
    const known=new Set(revisions.map(v=>v.record.id));
    for(const record of records) if(!known.has(record.id)) revisions.push({id:newId(),record:copy(record),clock:{baseline:1},at:0,by:'已有本机记录'});
  }
  function commit(revisions,record,device,newId,expectedHeads) {
    const current=heads(revisions,record.id), ids=current.map(v=>v.id).sort();
    if(expectedHeads && !same(ids,expectedHeads.slice().sort())) throw new Error('这笔账又收到新的修改，请重新查看后选择。');
    if(!expectedHeads && current.length>1 && current.some(v=>!same(v.record,current[0].record))) throw new Error('这笔账有待处理的修改，请先到消息中选择版本。');
    const next={}; for(const v of current) for(const [k,n] of Object.entries(v.clock)) next[k]=Math.max(next[k]||0,n);
    next[device.id]=(next[device.id]||0)+1;
    const value={id:newId(),record:copy(record),clock:clock(next),at:Date.now(),by:device.name};revisions.push(value);return value;
  }
  function merge(existing,incoming,normalize) {
    const out=copy(existing), map=new Map(out.map(v=>[v.id,v]));
    for(const value of incoming) {
      const item=revision(value,normalize),old=map.get(item.id);
      if(old && !same(old,item))throw new Error('同一版本编号出现不同内容，已停止接收。');
      if(!old){out.push(item);map.set(item.id,item);}
    }
    if(out.length>20000)throw new Error('版本记录达到本次验证版上限，请先备份。');
    return out;
  }
  function project(records,revisions) {
    const map=new Map(records.map(r=>[r.id,copy(r)]));
    for(const [id] of groups(revisions)) {
      const current=heads(revisions,id);
      if(current.every(v=>same(v.record,current[0].record)))map.set(id,copy(current[0].record));
      // Unresolved edits leave the existing visible record untouched. A newly
      // received conflict gets a representative row, excluded from all totals.
      else if(!map.has(id))map.set(id,copy(current.slice().sort((a,b)=>sum(a.clock)-sum(b.clock)||a.id.localeCompare(b.id))[0].record));
    }
    return Array.from(map.values());
  }
  root.LedgerSyncEngine={copy,same,clock,revision,heads,conflicts,ensure,commit,merge,project,dominates};
}(typeof window==='undefined'?globalThis:window));
