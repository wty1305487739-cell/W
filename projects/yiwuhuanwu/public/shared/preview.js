const frame=document.querySelector('#phone-preview');
document.querySelector('#preview-width').addEventListener('change',event=>{frame.style.width=`${event.target.value}px`;});
document.querySelector('#preview-height').addEventListener('click',event=>{const full=frame.style.maxHeight==='none';frame.style.maxHeight=full?'':'none';event.target.textContent=full?'完整844像素高度':'适应窗口高度';});
// 预览包装页保留内页路由，刷新时仍回到刚才核对的页面。
frame.addEventListener('load',()=>{const child=frame.contentWindow;if(!child||child.location.href==='about:blank'||child.location.origin!==location.origin)return;const sync=()=>history.replaceState(null,'',location.pathname+location.search+child.location.hash);child.addEventListener('hashchange',sync);child.addEventListener('yiwu-routechange',sync);sync();});
window.addEventListener('hashchange',()=>{const child=frame.contentWindow;if(child&&child.location.origin===location.origin&&child.location.hash!==location.hash)child.location.hash=location.hash;});

// Load the requested route once, without creating an invisible home-page history entry.
frame.src=(frame.dataset.src||frame.getAttribute('src'))+location.hash;
