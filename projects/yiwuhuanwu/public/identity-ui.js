import {icon} from './rounded-icons.js';
const ORIGINAL_BRAND_LOGO='/assets/brand/taobai-logo-red-v1.png';
export const BRAND_LOGO='/assets/brand/taobai-logo-display-b380605c69d3.webp';
export const PLATFORM_AVATAR='/assets/brand/taobai-support-red-v1.png';
export function brandLogo(settings,esc){
 const src=!settings?.brand_logo||settings.brand_logo===ORIGINAL_BRAND_LOGO?BRAND_LOGO:settings.brand_logo,name=settings?.brand_name||'淘佰';
 return `<img class="software-logo ${src===BRAND_LOGO?'is-wordmark':''}" src="${esc(src)}" alt="${esc(name)}" width="108" height="38" decoding="async" fetchpriority="high">`;
}
export function identityAvatar(profile,esc,{className='',label,platform=false}={}){
 const src=platform?PLATFORM_AVATAR:profile?.avatar||'',name=label||(platform?'平台客服':profile?.name||'用户')+'头像';
 return `<span class="identity-avatar ${className}" role="img" aria-label="${esc(name)}"><span class="identity-avatar-fallback" aria-hidden="true">${icon('user')}</span>${src?`<img data-identity-image src="${esc(src)}" alt="" aria-hidden="true" width="44" height="44" loading="lazy" decoding="async">`:''}</span>`;
}
let installed=false;
export function installIdentityImages(){
 if(installed)return;installed=true;
 document.addEventListener('error',event=>{const img=event.target;if(img instanceof HTMLImageElement&&img.hasAttribute('data-identity-image'))img.hidden=true;},true);
}
