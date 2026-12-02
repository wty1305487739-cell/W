import {icon} from './rounded-icons.js';
import {referenceCrops} from './reference-crops.js';
// 使用用户提供效果图中的商品摄影区域；真实上传图片优先，不替换商品资料。
export function productVisual(product,esc,extra='') {
  if(product.image)return `<div class="good-photo ${extra}" data-product-image><img src="${esc(product.image)}" alt="${esc(product.title)}" loading="lazy"></div>`;
  let crop,source='home';
  if(/咖啡/.test(product.title)&&extra.includes('erp-wide'))return referencePhoto('erp',[1168,401,456,138],product.title,esc,extra);
  if(/陶瓷茶具/.test(product.title))return referencePhoto('erp',[295,601,49,50],product.title,esc,extra);
  if(/阅读台灯/.test(product.title))return referencePhoto('erp',[295,674,49,50],product.title,esc,extra);
  if(/便携音箱/.test(product.title))return referencePhoto('erp',[295,746,49,50],product.title,esc,extra);
  if(/相机/.test(product.title))return referencePhoto('v3',[30,441,790,355],product.title,esc,extra);
  if(/双肩包/.test(product.title))return referencePhoto('v3',[434,1048,385,358],product.title,esc,extra);
  if(/咖啡/.test(product.title))return referencePhoto('v3',[31,1048,386,358],product.title,esc,extra);
  if(/咖啡/.test(product.title))crop=[34,749,420,381];
  else if(/电饭煲/.test(product.title))crop=[486,749,421,381];
  else if(/蓝牙音箱/.test(product.title)){crop=[56,1169,195,168];source='orders';}
  if(crop)return referencePhoto(source,crop,product.title,esc,extra);
  return `<div class="good-photo photo-empty ${extra}" role="img" aria-label="${esc(product.title)}暂无图片">${icon('box')}<span>待补充实物图</span></div>`;
}
export function referencePhoto(source,[x,y,w,h],label,esc,extra=''){
  const [sw,sh]=source==='v3'?[850,1851]:source==='erp'?[1672,941]:[941,1672];
  // Retain the existing SVG geometry and viewer; download only the visible region.
  const crop=referenceCrops[`${source}:${x},${y},${w},${h}`];
  const photo=crop?`<image href="${crop.src}" x="${crop.x}" y="${crop.y}" width="${crop.width}" height="${crop.height}"/>`:`<image href="/assets/reference-${source}.png" width="${sw}" height="${sh}"/>`;
  return `<div class="good-photo reference-photo ${extra}" data-product-image style="--photo-ratio:${w}/${h}" role="img" aria-label="${esc(label)}"><svg class="reference-svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${photo}</svg></div>`;
}
