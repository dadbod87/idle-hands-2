// The dark teal chalk discs have light soles. Use color segmentation on
// the actual painted canvas, not hidden actor positions or a test hook.
export const visibleFootprint=page=>page.waitForFunction(()=>{
 if(document.querySelector('#briar-controls')?.dataset.phase!=='windup')return false;
 const canvas=document.querySelector('canvas'),box=canvas.getBoundingClientRect();
 const {width,height}=canvas;
 const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
 const scale=Math.min(width/448,height/464);
 const candidates=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;
  if(Math.abs(pixels[i]-20)>21||Math.abs(pixels[i+1]-60)>17||Math.abs(pixels[i+2]-56)>15)continue;
  let group=candidates.find(g=>Math.hypot(x-g.x/g.n,y-g.y/g.n)<14*scale);
  if(!group){group={x:0,y:0,n:0};candidates.push(group);}
  group.x+=x;group.y+=y;group.n++;
 }
 const disc=candidates.filter(c=>c.n>90*scale*scale&&c.n<400*scale*scale).sort((a,b)=>b.n-a.n)[0];
 if(!disc)return false;
 return {x:box.left+disc.x/disc.n*box.width/width,y:box.top+disc.y/disc.n*box.height/height};
},undefined,{timeout:3500});
