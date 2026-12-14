import type Phaser from 'phaser';
import {TILE} from '../game/world.ts';
import {wayplate} from './Wayplate.ts';

// The cutaway sits in the mill pond. Draw beyond the room without extending
// collision, travel or targeting into the water.
export function pumpworksHall(scene:Phaser.Scene){
 const key='pumpworks-millpond',size=512;
 if(!scene.textures.exists(key)){
  const tile=scene.textures.createCanvas(key,size,size);
  if(!tile)return;
  const c=tile.context;
  let seed=887;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  c.fillStyle='#2a5154';c.fillRect(0,0,size,size);
  for(let i=0;i<140;i++){
   const x=47+random()*418,y=13+random()*486;
   c.fillStyle=i%2?'#58959721':'#183f4a38';
   c.beginPath();c.ellipse(x,y,12+random()*34,2+random()*10,0,0,Math.PI*2);c.fill();
   if(i%3)continue;
   c.strokeStyle=i%2?'#94ccba61':'#659b9a70';c.lineWidth=1.7;
   c.beginPath();c.moveTo(x-12,y);c.bezierCurveTo(x-3,y-7,x+3,y+7,x+12,y);
   c.moveTo(x+16,y);c.lineTo(x+21,y-1);c.stroke();
  }
  tile.refresh();
 }
 // Individual tiles let the camera cull the unused margins on phones.
 for(let y=-2;y<4;y++)for(let x=-4;x<6;x++)
  scene.add.image(x*size,y*size,key).setOrigin(0).setDepth(-1003).setFlip(x%2===0,y%2===0);
 const edge=scene.add.graphics().setDepth(-1002);
 edge.fillStyle(0x122835,.38).fillRoundedRect(6,22,827,559,28);
 edge.lineStyle(2,0x9bcdb9,.47).strokeRoundedRect(7,10,819,564,21);
 for(const x of [22,810]){
  const sign=x===22?-1:1;
  for(const [y,r] of [[95,10],[463,15]]){
   const end=x+sign*106;
   // Sleeves, barrel and reflected highlights on the two intake pipes.
   for(const [width,color,offset] of [[r*2+8,0x17383a,6],[r*2+4,0x253937,0],[r*2,0x6f5840,0],
    [r*1.6,0xa67345,-1],[r*.8,0xcf9256,-3],[2,0xf5cd83,-r*.52]]){
    edge.lineStyle(width,color,1).lineBetween(x,y+offset,end,y+offset);
   }
   for(const delta of [16,66,102]){
    const u=x+delta*sign;
    edge.fillStyle(0x263c37).fillRoundedRect(u-7,y-r-5,14,r*2+10,3);
    edge.fillStyle(0x668479).fillRect(u-5,y-r-3,10,r*2+6);
    edge.fillStyle(0xc7c998).fillRect(u-4,y-r,8,4);
   }
   edge.lineStyle(2,0xa0d2bb,.69);
   for(let i=0;i<3;i++){
    const u=end+sign*(16+i*10);
    edge.lineBetween(u,y+7*i-4,u+sign*5,y+7*i-6).lineBetween(u+sign*5,y+7*i-6,u+sign*13,y+7*i-4);
   }
  }
 }
}

export function hallStation(scene:Phaser.Scene,kind:'locker'|'desk'|'bench',x:number,y:number,title:string){
 const px=(x+.5)*TILE,py=(y+.5)*TILE;
 const [w,h]=kind==='locker'?[52,74]:kind==='desk'?[84,36]:[60,26];
 const l=-w/2,g=scene.add.graphics().setPosition(px,py).setDepth(py);
 const ink=0x343e38;
 g.fillStyle(0x3e362c,.34).fillEllipse(4,1,w+16,13);
 g.fillStyle(ink).fillRoundedRect(l,-h,w,h,4);
 if(kind==='locker'){
  g.fillStyle(0x48655f).fillRect(l+3,-h+3,w-6,h-6);
  g.fillStyle(0x82977a).fillRect(l+6,-h+5,w-13,h-12);
  g.fillStyle(0xb7bd91).fillRect(l+6,-h+5,w-13,3).fillRect(l+6,-h+6,3,h-15);
  for(let j=0;j<3;j++){
   g.fillStyle(ink).fillRect(-12,-57+j*5,22,2);
   g.fillStyle(0xbdc599).fillRect(-12,-55+j*5,22,1);
  }
  g.fillStyle(0x44584c).fillRoundedRect(-12,-35,21,12,2);
  g.fillStyle(0xf1d48f).fillRect(-10,-33,17,8);
  g.lineStyle(1,0x805331).lineBetween(-7,-29,4,-29);
  g.fillStyle(ink).fillCircle(12,-16,5);g.fillStyle(0xffcf74).fillCircle(11,-17,3);
 }else{
  g.fillStyle(0x825237).fillRect(l+3,-h+4,w-6,h-8);
  g.fillStyle(0xba8250).fillRoundedRect(l-2,-h-2,w+4,14,3);
  g.lineStyle(2,ink).strokeRoundedRect(l-2,-h-2,w+4,14,3);
  g.fillStyle(0xe5b773).fillRect(l+1,-h,w-2,3);
  g.fillStyle(0x593c2c).fillRect(l+3,-h+13,w-6,3);
  if(kind==='desk'){
   for(const u of [-19,19]){
    g.fillStyle(0xb48152).fillRect(u-16,-18,32,12);
    g.fillStyle(0xf5c66d).fillCircle(u,-13,2.5);
   }
   g.fillStyle(ink).fillRoundedRect(12,-46,12,13,3);
   g.lineStyle(3,0xf6e1b4).lineBetween(18,-44,25,-56);
   g.fillStyle(0xffedbc).fillRect(-26,-44,28,14);
   g.lineStyle(1,0x846b50).lineBetween(-22,-40,-5,-40).lineBetween(-22,-36,-12,-36);
   g.fillStyle(0xb74c32).fillCircle(-2,-35,3);
  }else{
   g.fillStyle(0x59695b).fillRoundedRect(-18,-34,28,10,3);
   g.fillStyle(0x95b69d).fillRoundedRect(-18,-36,28,7,3);
   g.fillStyle(0xffeba9).fillRect(-12,-36,3,11);
  }
 }
 wayplate(scene,px,py+12,title);
}
