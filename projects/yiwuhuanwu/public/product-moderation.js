export const moderationLabel=p=>p.status==='off'?({platform:'平台下架',account_ban:'平台下架（账号封禁）',seller:'自行下架'}[p.off_source]||'已下架'):'';
export function productModeration(p,esc){
 if(p.status!=='off'||!p.off_source)return '';
 return `<aside class="product-moderation ${p.off_source==='seller'?'is-self':''}"><strong>${moderationLabel(p)}</strong><p>${esc(p.off_source==='account_ban'?'封禁原因：':'下架原因：')}${esc(p.off_reason||'历史记录未填写')}</p>${p.off_at?`<small>处理时间：${esc(new Date(p.off_at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}))}</small>`:''}</aside>`;
}
