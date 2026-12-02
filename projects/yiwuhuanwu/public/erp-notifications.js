// Foreground reminders update the badge only; never reload the current form or page.
export function erpNotifications({api,state,toast}){
 let account=0,cursor=0,timer=null,version=0,busy=false;
 function paint(){
  const count=Number(state.boot?.unread)||0;
  document.querySelectorAll('[data-erp-unread]').forEach(el=>{el.hidden=!count;el.textContent=count>99?'99+':String(count);});
  document.querySelector('.erp-top-actions [data-action="messages"]')?.setAttribute('aria-label',`消息通知，${count}条未读`);
 }
 async function sync(){
  if(!account||document.hidden||busy)return;
  const current=version;busy=true;
  try{
   const result=await api(`/messages/status?after=${cursor}`);
   if(current!==version)return;
   state.boot.unread=result.unread;paint();
   if(result.new_count&&result.latest_id>cursor){
    const hint=document.querySelector('[data-erp-inbox-update]');if(hint)hint.hidden=false;
    toast(result.new_count>1?`收到${result.new_count}条新消息，点击右上角消息查看`:`${result.latest.title}，点击右上角消息查看`);
   }
   cursor=Math.max(cursor,result.latest_id);
  }catch(error){if(current===version&&error.status===401)stop();}
  finally{if(current===version)busy=false;}
 }
 function stop(){clearInterval(timer);timer=null;account=0;cursor=0;busy=false;version++;}
 function bind(boot){
  const id=boot?.user&&(boot.user.role==='admin'||boot.user.staff_role)?boot.user.id:0;
  if(id!==account){stop();account=id;cursor=Number(boot?.message_cursor)||0;if(id)timer=setInterval(sync,8000);}
  else{version++;busy=false;cursor=Math.max(cursor,Number(boot?.message_cursor)||0);}
  paint();
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',()=>bind(state.boot));
 return{bind};
}
