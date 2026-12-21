import type Phaser from 'phaser';
import {millSurface,SEEPAGE} from '../game/mill-floor.ts';
import {TILE} from '../game/world.ts';
import {wayplate} from './Wayplate.ts';

// The cutaway sits in the mill pond. Draw beyond the room without extending
// collision, travel or targeting into the water.
export function pumpworksHall(scene:Phaser.Scene){
 millLight(scene);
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
 private ripple?:{x:number;y:number;start:number};
 private tread?:{x:number;y:number};
 wetStep(g:Phaser.GameObjects.Graphics,x:number,y:number,now:number,reduced:boolean){
  if(reduced){this.ripple=undefined;return;}
  const prev=this.tread;
  if(!prev||Math.hypot(prev.x-x,prev.y-y)>52){
   this.tread={x,y};this.ripple=undefined;return;
  }
  if(Math.hypot(prev.x-x,prev.y-y)>13){
   this.tread={x,y};
   if(millSurface(x,y)==='pool'&&(!this.ripple||now-this.ripple.start>225))this.ripple={x,y,start:now};
  }
  const ring=this.ripple;
  if(!ring)return;
  const t=(now-ring.start)/450;
  if(t>=1){this.ripple=undefined;return;}
  const width=11+t*31;
  g.lineStyle(2,0x265758,.6*(1-t)).strokeEllipse(ring.x,ring.y+1,width,width*.42,16);
  g.lineStyle(1.5,0xe0ffea,.88*(1-t)).strokeEllipse(ring.x,ring.y,width,width*.42,16);
 }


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

// The high windows sit above the cutaway. Cache the sill shadows, damp
// mortar and reflected panes together. Neither bank changes collision.
function millLight(scene:Phaser.Scene){
 const key='pumpworks-sidelight';
 if(!scene.textures.exists(key)){
  const layer=scene.textures.createCanvas(key,832,576);
  if(!layer)return;
  const c=layer.context;
  let seed=311;
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const oval=(x:number,y:number,w:number,h:number,color:string)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  };
  for(const [left,right] of [[31,248],[390,799]]){
   c.save();c.beginPath();c.rect(left,64,right-left,473);c.clip();
   c.fillStyle='#183c4b38';c.fillRect(left,64,right-left,473);
   for(let y=64;y<540;y+=32)for(let x=0;x<800;x+=48){
    if(x+48<left||x>right)continue;
    c.fillStyle=next()<.5?'#59382a13':'#ffe69614';c.fillRect(x+1,y+1,46,30);
    for(let i=0;i<5;i++)oval(x+next()*45,y+next()*30,next()*2+.4,1,'#4937291b');
   }
   for(const [x,y,dx,dy] of [[left,0,39,0],[right,0,-60,0],[0,64,0,79],[0,537,0,-34]]){
    const shade=c.createLinearGradient(x,y,x+dx,y+dy);
    shade.addColorStop(0,'#142d35a1');shade.addColorStop(1,'#18404800');
    c.fillStyle=shade;c.fillRect(left,64,right-left,473);
   }
   for(const [x,y,w,h] of SEEPAGE){
    if(x<left||x>right)continue;
    // Puddles break across the grout. Keep them irregular and low contrast:
    // a saturated circular patch here could read as an attack warning.
    c.beginPath();
    for(let i=0;i<16;i++){
     const u=x+(next()-.5)*w*1.55,v=y+(next()-.5)*h;
     c.moveTo(u,v);c.ellipse(u,v,w*(.1+next()*.34),h*(.16+next()*.36),0,0,Math.PI*2);
    }
    c.fillStyle='#24576463';c.fill();
    c.save();c.clip();
    c.transform(1,0,-.49,1,x,y);
    for(let i=-2;i<=2;i++){
     c.fillStyle='#bfe8d82f';c.fillRect(i*21,-h,15,2*h);
    }
    for(let i=0;i<32;i++){
     c.fillStyle=i%4?'#99d4c22f':'#fff5c18c';
     c.fillRect((next()-.5)*w*2,(next()-.5)*h*1.5,4+next()*16,1.5);
    }
    c.restore();
   }
   for(const [x,y] of [[169,243],[109,430],[477,164],[688,260],[603,451]]){
    if(x<left||x>right)continue;
    c.save();c.translate(x,y);c.transform(1,0,-.59,1,0,0);
    const glow=c.createRadialGradient(0,0,8,0,0,131);
    glow.addColorStop(0,'#ffde8d5e');glow.addColorStop(1,'#ffcf7300');
    c.fillStyle=glow;c.fillRect(-135,-135,270,270);
    c.shadowBlur=5;c.shadowColor='#fff6bd73';
    c.fillStyle='#fff1b330';
    for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)c.fillRect(j*31-13,i*46-43,26,39);
    c.restore();
   }
   for(const [x,y] of [[51,482],[221,114],[416,479],[775,206],[774,496]]){
    if(x<left||x>right)continue;
    c.fillStyle='#473f33';c.fillRect(x-14,y-10,28,20);
    c.fillStyle='#ba9861';c.fillRect(x-13,y-9,26,17);
    c.fillStyle='#254044';c.fillRect(x-11,y-7,22,13);
    for(let i=-8;i<=8;i+=4){
     c.fillStyle='#936d47';c.fillRect(x+i,y-7,2,13);
     c.fillStyle='#d8aa68';c.fillRect(x+i,y-6,1,10);
    }
   }
   c.restore();
  }
  layer.refresh();
 }
 scene.add.image(0,0,key).setOrigin(0).setDepth(-999.5);
}
