// Probe original game vector calls, no texture imports or browser.
import {paintBailiff} from '../../src/phaser/Bailiff.ts';
import {paintMossward,paintFallenMossward} from '../../src/phaser/Mossward.ts';
import {crc32,deflateSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
const scale=2,w=5*106*scale,h=3*72*scale;
const bytes=Buffer.alloc((3*w+1)*h);
let x0=0,y0=0,tint,pen,thick,points;
function paint(test,color){
 for(let y=-55*scale;y<17*scale;y++)for(let x=-53*scale;x<53*scale;x++){
  if(!test((x+.5)/scale,(y+.5)/scale))continue;
  bytes.writeUIntBE(color,1+(y0+y)*(3*w+1)+3*(x+x0),3);
 }
}
const g={
 fillStyle(c){tint=c;return g;},lineStyle(r,c){pen=c;thick=r;return g;},
 fillEllipse(x,y,u,v){paint((a,b)=>4*((a-x)**2/u**2+(b-y)**2/v**2)<=1,tint);return g;},
 beginPath(){points=[];return g;},closePath(){return g;},
 moveTo(x,y){points.push([x,y]);return g;},lineTo(x,y){return g.moveTo(x,y);},
 lineBetween(x,y,u,v){const dx=u-x,dy=v-y;paint((a,b)=>{
  const t=Math.min(1,Math.max(0,((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy||1)));
  return (a-x-t*dx)**2+(b-y-t*dy)**2<=thick*thick/4;
 },pen);return g;},
 fillPath(){paint((a,b)=>{
  let odd=false;
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i],[u,v]=points[(i+1)%points.length];
   if((y>b)!=(v>b)&&a<x+(b-y)*(u-x)/(v-y))odd=!odd;
  }
  return odd;
 },tint);return g;}
};
for(let i=0;i<15;i++){
 x0=(53+(i%5)*106)*scale;y0=(55+72*Math.floor(i/5))*scale;
 paint(()=>true,0xd1d4a0);
 g.fillStyle(0xa0ad78).fillEllipse(0,5,61,18);
 if(i<10)paintBailiff(g,i===9?'cleared':i===4?'opening':'warning',0,i===9?0:-1,i>4&&i!==9,[1,3,4,6,1][i%5]);
 else if(i===14)paintFallenMossward(g);
 else paintMossward(g,'warning',0,0,[1,3,5,7][i-10]);
}
function n(x){const b=Buffer.alloc(4);b.writeUInt32BE(x);return b;}
function chunk(k,b){const d=Buffer.concat([Buffer.from(k),b]);return Buffer.concat([n(b.length),d,n(crc32(d))]);}
writeFileSync('.local/creature-poses.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([n(w),n(h),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(bytes)),chunk('IEND',Buffer.alloc(0))]));
