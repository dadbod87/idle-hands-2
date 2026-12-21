// Keep the study originals addressable. The playable edition shares the
// same texture keys, feet and dimensions with the original furnishings.
const lit=/^home-(?:(?:crate|easel|lamp|planter|rug|shelf|stool)-(?:world|icon)|(?:scrap|timber|supplies)-icon)$/;
export function homeItemArt(key:string){
 return (lit.test(key)?'/art/joinery/':'/art/homes/')+key+'.svg';
}
export function homeItemIcon(item:string){return homeItemArt('home-'+item+'-icon');}
export function carpentryDirectory(key:string){
 return ['easel-preview','finishing-rack-empty','finishing-rack-ready','finishing-rack-working'].includes(key)?'joinery':'carpentry';
}
