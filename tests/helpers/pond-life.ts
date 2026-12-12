import type {Page} from '@playwright/test';

type Subject='moorhen'|'strider'|'dragonfly';

/** Sample the composited image where the current world pose projects onto the screen. */
export async function visiblePondSubject(page:Page,subject:Subject){
 const where=await page.evaluate(kind=>{
  const pilot=(window as any).__pilot;
  const pose=pilot?.metrics().visual.commons.life?.[kind];
  return pose?pilot.screenPoint(pose.x/32-.5,pose.y/32-.5):null;
 },subject);
 const canvas=await page.locator('canvas').boundingBox();
 if(!canvas||!where||where.x<25||where.x+25>canvas.width||where.y<20||where.y+16>canvas.height)return false;
 const image=await page.screenshot({clip:{x:Math.round(canvas.x+where.x-25),y:Math.round(canvas.y+where.y-20),width:50,height:36}});
 return page.evaluate(async ({data,subject})=>{
  const picture=new Image();picture.src='data:image/png;base64,'+data;await picture.decode();
  const canvas=document.createElement('canvas');canvas.width=picture.width;canvas.height=picture.height;
  const context=canvas.getContext('2d')!;context.drawImage(picture,0,0);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
  let matches=0;
  for(let i=0;i<pixels.length;i+=4){
   const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]];
   if(subject==='moorhen'&&r>140&&r>g+55&&g>45&&b<100)matches++;
   if(subject==='strider'&&r>27&&r<100&&g>27&&g<94&&b<80)matches++;
   if(subject==='dragonfly'&&r>38&&r<110&&g>105&&g<175&&b>105&&g>r+42&&b>r+42)matches++;
  }
  return matches>=(subject==='moorhen'?1:6);
 },{data:image.toString('base64'),subject});
}
