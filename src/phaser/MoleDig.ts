import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';
import {coilMs,lineUp,seams,type MoleRun} from '../game/mole-run.ts';
import {beginBurrow} from '../game/toll-mole.ts';
import {drawBurrow} from '../art/toll-mole.ts';

const px=(n:number)=>(n+.5)*TILE;

type Pen=Phaser.GameObjects.Graphics;
function outcrop(scene:Phaser.Scene){
 const key='rootglass-seam';
 if(scene.textures.exists(key))return key;
 const sheet=scene.textures.createCanvas(key,150,126)!;
 const c=sheet.context;
 c.scale(2,2);c.translate(37,50);c.lineJoin='round';
 const path=(d:string,fill:string,edge='')=>{
  const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
  if(edge){c.strokeStyle=edge;c.lineWidth=1.45;c.stroke(p);}
 };
 const glow=c.createRadialGradient(-2,-18,1,-2,-17,31);
 glow.addColorStop(0,'#edff81aa');glow.addColorStop(1,'#ebff7700');
 c.fillStyle=glow;c.fillRect(-32,-49,64,64);
 c.fillStyle='#20272362';c.beginPath();c.ellipse(4,1,28,7,.08,0,Math.PI*2);c.fill();
 path('M-21 0L-18-10 -8-13 10-11 20-6 22 0 4 4Z','#72513e','#302d2b');
 for(const side of [1,-1,0]){
  c.save();c.translate(side*10,-6);c.rotate(side*.48);
  if(side)c.scale(.74,side>0?.66:.78);
  path('M-6 0L-7-18 -1-28 7-19 6 0Z','#8dca56','#193733');
  path('M1-14L7-19 6 0 0-1Z','#327d56');
  path('M-1-27L6-19 1-14 -6-18Z','#dcf887');
  path('M-1-26L0-16 -6-18Z M-6-16L-3-14 -4-3Z','#fffec6');
  path('M-4-3L5-11 4-7 -1-2Z','#bbed76');
  c.restore();
 }
 for(const i of [-1,1,0]){
  c.save();c.translate(i*16,i?-3:1);c.rotate(i*.18);
  path('M-9 1L-7-5 -1-8 7-5 9 0 3 4 -5 4Z','#675548','#2e3031');
  path('M-7-4L-2-7 6-5 3-2 -5-1Z','#be9e75');
  path('M-6-5L-1-7 4-5 -2-5Z','#f3ce90');
  path('M3-2L6-4 8 0 3 3Z','#493b36');
  c.restore();
 }
 path('M10 3Q7-3 11-6L13-1Q16-7 21-6L17 0 22 0 15 4Z','#94ae44','#364832');
 sheet.refresh();return key;
}

// A private view over the existing path. Restore the quiet stump on exit.
export class MoleDig{
 private readonly rocks:Phaser.GameObjects.Image[];
 private readonly earth:Pen;
 private readonly spray:Pen;
 private readonly mole:Phaser.GameObjects.Image;
 constructor(scene:Phaser.Scene){
  const crystal=outcrop(scene);
  this.rocks=seams.map(p=>scene.add.image(px(p.x),px(p.y),crystal)
   .setOrigin(37/75,50/63).setScale(.5).setDepth(px(p.y)-2));
  this.earth=scene.add.graphics().setDepth(1);
  this.spray=scene.add.graphics();
  const key='trail-dig-goggles';
  if(!scene.textures.exists(key)){
   const sheet=scene.textures.createCanvas(key,896,102)!;
   for(let i=0;i<4;i++){
    const c=sheet.context;
    c.save();c.beginPath();c.rect(i*224,0,224,102);c.clip();
    c.translate(i*224-38,10);
    drawBurrow(c,beginBurrow(i),i/3,'field');
    c.restore();sheet.add(String(i),0,i*224,0,224,102);
   }
   sheet.refresh();
  }
  this.mole=scene.add.image(0,0,key,'0').setOrigin(.5,.94);
 }
 paint(s:MoleRun,player:Point,ms:number,motion:boolean){
  const {feet,phase,age}=s,buried=phase==='dig',coil=phase==='coil';
  const x=px(feet.x),y=px(feet.y),dir=(phase==='listen'?player.x:s.target.x)<feet.x?-1:1;
  const lift=motion?(coil?Math.min(1,age/coilMs):phase==='surface'?Math.max(0,1-age/480):0):0;
  this.mole.setVisible(!buried).setPosition(x,y).setDepth(y-.15)
   .setScale(.46+.05*lift,.46-.05*lift).setFlipX(dir===-1)
   .setFrame(coil?'3':phase==='surface'?'2':'1');
  const earth=this.earth.clear(),g=this.spray.clear().setPosition(x,y).setDepth(y+.25);
  const active=phase==='listen'?lineUp(s,player):coil?lineUp(s,s.target):-1;
  if(!buried){
   const left=2-s.bumps;
   for(let k=0;k<2;k++){
    const u=dir*(21+k*9);
    g.fillStyle(0x392837).fillCircle(u,-34,4.5).fillStyle(k<left?0xff8958:0x524751).fillCircle(u,-34,3);
    if(k<left)g.fillStyle(0xffeac4).fillCircle(u-1,-35,1);
   }
  }
  for(let i=0;i<this.rocks.length;i++){
   const rock=this.rocks[i],up=!(s.broken&(1<<i));
   if(up!==rock.visible)rock.setVisible(up);
   const a=rock.x,b=rock.y;
   if(!up){
    earth.fillStyle(0x422f2a,.57).fillEllipse(a,b,34,11);
    for(const k of [-1,1])earth.fillStyle(0xd9ff86).fillTriangle(a+k*14,b,a+k*20,b-5,a+k*22,b+2);
   }else if(i===active){
    earth.fillStyle(0xcaff62,.14).fillCircle(a,b-17,32);
    const r=motion?5+Math.sin(ms/125):5;
    for(const k of [-1,1]){
     const u=a+k*14,v=b-31+k*6;
     earth.fillStyle(0xffffcd).fillTriangle(u-r,v,u+r,v,u,v-r*2).fillTriangle(u-r,v,u+r,v,u,v+r*2);
    }
   }
  }
  if(coil){
   const u=px(s.target.x),v=px(s.target.y);
   // Dust hangs at the original footfall while the player can still move.
   for(let i=-2;i<=2;i++)earth.fillStyle(0x906449).fillCircle(u+8*i,v-Math.abs(i)*lift*6,3);
   g.fillStyle(0xffcc47,.32).fillCircle(0,-33,12).fillStyle(0xffd978).fillCircle(0,-33,5).fillStyle(0xfff6cd).fillCircle(0,-34,3);
  }
  if(buried){
   const dx=x-px(s.from.x),dy=y-px(s.from.y);
   for(let i=8;i>=0;i--){
    const u=-dx*i/9,v=-dy*i/9;
    earth.fillStyle(0x653e31).fillEllipse(x+u,y+v,27-i*2,12-i);
    earth.fillStyle(0xb07d49).fillEllipse(x+u-2,y+v-3,20-i*2,8-i*.7);
   }
   g.fillStyle(0x473331).fillEllipse(0,-5,38,18).fillStyle(0x92552c).fillEllipse(-2,-9,30,14);
   g.fillStyle(0xe7b768).fillEllipse(-4,-12,16,6);
  }
  if(phase==='surface'&&age<520){
   const t=motion?age/520:.45;
   for(let i=-4;i<=4;i++){
    const u=i*(3+6*t),v=-16-Math.sin(t*Math.PI)*(14+(i*i%5)*5);
    g.fillStyle(s.result==='glass'?i%2?0xf5ffb5:0xa9e853:s.result==='hit'?0xff774c:0xffda8a,1-t*.8)
     .fillTriangle(u-4,v,u,v-9,u+3,v+3);
   }
  }
 }
 destroy(){for(const rock of this.rocks)rock.destroy();this.mole.destroy();this.earth.destroy();this.spray.destroy();}
}
