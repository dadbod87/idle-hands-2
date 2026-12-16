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

export function hallStation(scene:Phaser.Scene,kind:'locker'|'desk'|'bench',x:number,y:number,title:string,resident?:()=>{x:number;y:number}){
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
 const signY=py+(kind==='desk'?54:12);
 wayplate(scene,px,signY,title,false,false,signY,resident);
}

// The inspection flywheel and mill race share the floor drawing's coordinates.
// Nothing here owns progress. Re-entering rebuilds the apparatus from the outing.
export class PumpDrive{
 private seal:Phaser.GameObjects.Graphics;
 private rotor:Phaser.GameObjects.Graphics;
 private current:Phaser.GameObjects.Graphics;
 private last=-1;
 private running=false;

 get sealReady(){return this.seal.visible;}
 get angle(){return this.rotor.rotation;}

 constructor(scene:Phaser.Scene){
  const fixed=scene.add.graphics().setDepth(-999);
  const ink=0x283e39;
  // Cast iron foot, brass gauge, and the short run of pipe over the race.
  this.seal=scene.add.graphics().setPosition(688,166).setDepth(207).setVisible(false);
  const stamp=this.seal;
  stamp.fillStyle(ink).fillTriangle(-7,0,-11,16,0,11).fillTriangle(7,0,11,16,0,11);
  stamp.fillStyle(0xb44831).fillTriangle(-5,0,-8,13,0,9).fillTriangle(5,0,8,13,0,9);
  stamp.fillStyle(ink).fillCircle(0,0,11);
  stamp.fillStyle(0xffcf69).fillCircle(0,0,9);
  stamp.fillStyle(0x9c4c32).fillCircle(0,0,6);
  stamp.lineStyle(2,0xffedae).lineBetween(-2,-3,-2,3).lineBetween(2,-3,2,3);
  const gauge=scene.add.graphics().setDepth(-999).setY(15);
  gauge.fillStyle(ink,.22).fillEllipse(661,139,54,9);
  gauge.fillStyle(ink).fillCircle(662,118,22);
  gauge.fillStyle(0xb1784a).fillCircle(662,118,19);
  gauge.fillStyle(0xffdf98).fillCircle(662,118,16);
  gauge.lineStyle(3,0xa95238).lineBetween(649,118,654,118);
  gauge.lineStyle(3,0x278878).lineBetween(670,111,674,108);
  for(const u of [-1,0,1])gauge.lineStyle(2,ink).lineBetween(662+u*6,110,662+u*8,106);
  for(const x of [291,346]){
   fixed.fillStyle(ink,.35).fillEllipse(x,101,42,12);
   fixed.fillStyle(ink).fillRoundedRect(x-13,62,26,36,5);
   fixed.fillStyle(0xae7144).fillRect(x-10,64,20,28);
   fixed.fillStyle(0xe8aa6a).fillRect(x-6,64,5,25);
   fixed.fillStyle(ink).fillRoundedRect(x-17,81,34,12,4);
   fixed.fillStyle(0x869779).fillRect(x-14,83,28,5);
   fixed.fillStyle(ink).fillEllipse(x,95,26,9);
  }
  this.rotor=scene.add.graphics().setPosition(730,118).setDepth(-998);
  const r=this.rotor;
  r.fillStyle(ink).fillCircle(0,0,26);
  r.fillStyle(0x415e56).fillCircle(0,0,23);
  for(let i=0;i<8;i++){
   const x=Math.cos(i*Math.PI/4),y=Math.sin(i*Math.PI/4);
   r.lineStyle(6,0x283e39).lineBetween(x*7,y*7,x*25,y*25);
   r.lineStyle(4,0xd59b58).lineBetween(x*7,y*7,x*25,y*25);
   r.fillStyle(i===0?0xfff1aa:0x704928).fillCircle(x*28,y*28,i===0?4:2);
  }
  r.fillStyle(ink).fillCircle(0,0,11);
  r.fillStyle(0xc88747).fillCircle(0,0,8);
  r.fillStyle(0xffdf98).fillCircle(-2,-2,4);
  this.current=scene.add.graphics().setDepth(-997);
 }

 paint(active:boolean,reported:boolean,reduced:boolean,now:number){
  const ready=active&&!reported;
  if(this.seal.visible!==ready)this.seal.setVisible(ready);
  const frame=active&&!reduced?1+Math.floor(now/50):0;
  if(this.running===active&&this.last===frame)return;
  this.running=active;this.last=frame;
  this.rotor.setRotation(active?frame*.042+.35:0);
  const g=this.current.clear();
  g.lineStyle(3,0x4a3e33).lineBetween(662,135,active?673:651,active?126:133);
  g.fillStyle(0x3c4b3b).fillCircle(662,135,3);
  if(!active)return;
  for(const x of [291,346]){
   g.fillStyle(0x276769,.7).fillEllipse(x,130,52,19);
   g.fillStyle(0x61b8ad,.95).fillRoundedRect(x-11,94,22,36,6);
   g.fillStyle(0xd9f6d8,.8).fillRect(x-9,95,4,30);
   for(let i=0;i<4;i++){
    const t=(frame*3+i*7)%26;
    g.fillStyle(0xcdf6dc,.8).fillRect(x-5+i*4,96+t,2,6);
   }
   for(let i=0;i<7;i++){
    g.fillStyle(0xdaf5df,.84).fillCircle(x-16+i*5,129+Math.sin(frame*.4+i*3)*3,4+i%3);
   }
   for(let i=0;i<6;i++){
    const t=(frame*2+i*31)%186;
    const u=x+Math.sin(i*4+frame*.09)*10;
    g.lineStyle(2,0xb9eacf,.72*(1-t/186)).lineBetween(u-11,139+t,u,141+t).lineBetween(u,141+t,u+9,139+t);
   }
  }
 }
}
