import {bankLedgerArt} from './BankSeal.ts';
import {bankHearts} from './BankHearts.ts';
import {drawClerk,drawPincer} from '../art/counterclerk.ts';
import type Phaser from 'phaser';
import {bankLandings} from '../game/bank-footwork.ts';
import {cordPoint,parrySide,canParry,atWrist,clawSide,baitDirection,clearOfClaw,closeShave,closeShaveMs,gripTime,duration,radius,stampFlightMs,type BankRun} from '../game/bank-run.ts';
import {TILE,type Point} from '../game/world.ts';

const ink=0x152137,white=0xfff5c5,red=0xff664f,gold=0xffc44d,foam=0x9cfff8;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export class BankAction{
 private ground:Phaser.GameObjects.Graphics;
 private front:Phaser.GameObjects.Graphics;
 private crab:Phaser.GameObjects.Image;
 private pincer:Phaser.GameObjects.Image;
 private other:Phaser.GameObjects.Image;
 private lastX=0;
 private locked?:Point;
 private landings:Point[]=[];
 constructor(scene:Phaser.Scene){
  for(const side of [-1,1,2]){
   const key='clerk-lift-'+side;
   if(scene.textures.exists(key))continue;
   const tex=scene.textures.createCanvas(key,360,184);
   if(!tex)continue;
   const c=tex.context;c.lineJoin='round';c.lineCap='round';
   drawClerk(c,180,100,0,1,4,[],side);tex.refresh();
  }
  if(!scene.textures.exists('clerk-stung')){
   const tex=scene.textures.createCanvas('clerk-stung',360,184);
   if(tex){
    const c=tex.context;c.lineJoin='round';c.lineCap='round';
    drawClerk(c,180,100,0,1,4,[],0,true);tex.refresh();
   }
  }
  for(const key of ['clerk-pincer','clerk-pressed']){
   if(scene.textures.exists(key))continue;
   const tex=scene.textures.createCanvas(key,112,112);
   if(tex){
    const c=tex.context;c.translate(56,56);c.lineJoin='round';c.lineCap='round';
    drawPincer(c,key==='clerk-pressed');tex.refresh();
   }
  }
  this.pincer=scene.add.image(0,0,'clerk-pincer').setDepth(221).setVisible(false);
  this.other=scene.add.image(0,0,'clerk-pincer').setDepth(221).setVisible(false);
  this.ground=scene.add.graphics().setDepth(1);
  this.front=scene.add.graphics().setDepth(220);
  this.crab=scene.add.image(0,0,'clerk-waiting').setScale(.41).setDepth(2).setVisible(false);
 }
 hitsClasp(p:Point){
  return this.pincer.visible&&Math.hypot(p.x-this.pincer.x,p.y-this.pincer.y)<=28;
 }
 paint(r:BankRun|undefined,p:Point,reduced:boolean,delta:number){
  if(!r){
   if(this.crab.visible){this.pincer.setVisible(false);this.other.setVisible(false);this.crab.setVisible(false);this.front.clear();this.ground.clear();}
   return;
  }
  const g=this.ground.clear(),f=this.front.clear();
  if(r.phase==='tell'&&this.locked!==r.target){
   this.locked=r.target;
   this.landings=bankLandings(r);
  }
  const t=clamp(r.age/(duration(r)||1));
  const aim=r.phase==='aim',tell=r.phase==='tell',impact=r.phase==='impact',open=r.phase==='return',counter=r.phase==='counter';
  const pt=aim?p:counter&&r.volley?r.volley:r.target;
  const x=(pt.x+.5)*TILE,y=(pt.y+.5)*TILE,reach=(counter?radius({...r,counters:r.counters-1}):radius(r))*TILE;
  if(!this.crab.visible||reduced)this.lastX=x;
  this.lastX+=(x-this.lastX)*clamp(delta/115);
  const knot=counter&&!!r.hooked;
  const extra=(tell||impact||knot)?r.second:undefined;
  const side=extra?(extra.x>r.target.x?-1:1):counter&&r.volley?r.lastSide:clawSide(r);
  const secondX=extra?(extra.x+.5)*TILE:x,secondY=extra?(extra.y+.5)*TILE:y;
  const wind=tell?clamp(t/.8):0;
  const thrust=reduced?Number(impact):impact?1-clamp((t-.2)/.8)**2:tell?clamp((t-.81)/.19)**3:0;
  const hit=counter?clamp((r.age-stampFlightMs)/(duration(r)-stampFlightMs)):0;
  const recoil=reduced?0:Math.sin(Math.PI*hit)*(1-hit*.5);
  const cx=this.lastX+side*recoil*10,cy=205+(reduced?0:recoil*32+wind*11*(1-thrust)-thrust*17);
  this.crab.setPosition(cx,cy).setVisible(true)
   .setRotation(reduced?0:side*(wind*.09*(1-thrust)-recoil*.28))
   .setScale(.41+recoil*.032,.41-recoil*.05);
  g.fillStyle(ink,.55).fillEllipse(cx+3,cy+23,118,23);
  const wake=thrust+recoil;
  for(let i=0;i<2;i++)g.lineStyle(2,foam,.54-i*.2).strokeEllipse(cx,cy+24,120+16*i+wake*40,17+10*i+wake*14);
  // A groove follows the actual reach. Jagged rock and droplets stay on
  // the bank after the arm withdraws and fade as the opening closes.
  if(impact||open||counter&&!r.volley&&!knot){
   const fade=impact?1:open?1-t*.65:1-t;
   for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9;
    const u=Math.cos(a),v=Math.sin(a),len=reach*(.76+.13*(i%3));
    const mx=x+u*19-v*4,my=y+v*19+u*4;
    g.lineStyle(3,ink,.8*fade).lineBetween(x,y,mx,my).lineBetween(mx,my,x+u*len,y+v*len);
    g.lineStyle(1,white,.58*fade).lineBetween(mx,my-2,x+u*len,y+v*len-2);
   }
  }
  const turning=impact&&r.dodged;
  if(turning){
   // The open, inward-pointing rim previews the return. The central
   // diamond stays hollow until a foot on it can actually score.
   const d=reduced?27:reach-(reach-26)*t;
   g.lineStyle(6,ink).strokeCircle(x,y,d).lineStyle(3,gold).strokeCircle(x,y,d);
   for(const s of [-1,1]){
    const u=x+s*(d+10);
    for(const [w,c] of [[7,ink],[3,gold]])f.lineStyle(w,c).beginPath()
     .moveTo(u+s*7,y-7).lineTo(u,y).lineTo(u+s*7,y+7).strokePath();
    g.lineStyle(2,white).beginPath().moveTo(x,y-12).lineTo(x+s*9,y).lineTo(x,y+12).strokePath();
   }
  }
  if(tell||impact&&!turning||aim){
   const color=aim?white:red;
   g.fillStyle(color,aim?.09:.28).fillCircle(x,y,reach);
   g.lineStyle(5,ink).strokeCircle(x,y,reach).lineStyle(2.5,color).strokeCircle(x,y,reach);
   const inward=baitDirection(r,p);
   if(inward){
    for(const offset of [10,20]){
     const u=x+inward*(reach+offset);
     for(const [width,color] of [[6,ink],[3,white]]){
      g.lineStyle(width,color).beginPath().moveTo(u,y-7).lineTo(u+inward*6,y).lineTo(u,y+7).strokePath();
     }
    }
   }
   if(tell){
    // Closing arcs provide the countdown even with all extra motion disabled.
    g.lineStyle(5,white).beginPath().arc(x,y,reach+4,-Math.PI/2,2*Math.PI*t-Math.PI/2,false).strokePath();
    // The last part of the rim marks the optional close-shave interval.
    const windowAngle=Math.PI*2*(closeShaveMs+gripTime(r))/duration(r);
    g.lineStyle(3,foam).beginPath().arc(x,y,reach+9,-Math.PI/2-windowAngle,-Math.PI/2,false).strokePath();
    // Brass boot tacks bracket the extra time at the end of the ring.
    if(r.boots){
     const arc=2*Math.PI*gripTime(r)/duration(r);
     for(let i=0;i<4;i++){
      const a=-Math.PI/2-arc*(i+.5)/4;
      const u=x+Math.cos(a)*(reach+9),v=y+Math.sin(a)*(reach+9);
      g.fillStyle(ink).fillCircle(u,v,3.7).fillStyle(gold).fillCircle(u,v,2.3);
     }
    }
    if(clearOfClaw(r,p)){
     // Both feet are currently outside. This is withdrawn immediately if the
     // resident steps back into reach, even after earning a close shave.
     const px=(p.x+.5)*TILE,py=(p.y+.5)*TILE;
     g.fillStyle(foam,.2).fillEllipse(px,py,54,19);
     for(const side of [-1,1]){
      for(const [width,color] of [[6,ink],[3,foam]]){
       f.lineStyle(width,color).beginPath().moveTo(px+side*22,py-1)
        .lineTo(px+side*22,py+6).lineTo(px+side*12,py+10).strokePath();
      }
     }
    }else for(const goal of this.landings){
     const u=(goal.x+.5)*TILE,v=(goal.y+.5)*TILE;
     const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
     g.fillStyle(ink,.94).fillCircle(u,v,17);
     g.lineStyle(2,foam).strokeCircle(u,v,16);
     for(const d of [-4,3]){
      const bx=u+(d-3)*dx,by=v+(d-3)*dy;
      g.lineStyle(3,white).beginPath().moveTo(bx+6*dy,by-6*dx)
       .lineTo(bx+6*dx,by+6*dy).lineTo(bx-6*dy,by+6*dx).strokePath();
     }
    }
   }
  }
  if(extra&&!turning&&!knot){
   // The X stays visible against the orange rim even without colour.
   g.fillStyle(red,.32).fillCircle(secondX,secondY,reach);
   g.lineStyle(5,ink).strokeCircle(secondX,secondY,reach).lineStyle(2.5,red).strokeCircle(secondX,secondY,reach);
   for(const d of [-1,1]){
    g.lineStyle(7,ink).lineBetween(secondX-11,secondY-11*d,secondX+11,secondY+11*d);
    g.lineStyle(3,white).lineBetween(secondX-11,secondY-11*d,secondX+11,secondY+11*d);
   }
   if(tell)g.lineStyle(5,white).beginPath().arc(secondX,secondY,reach+4,-Math.PI/2,2*Math.PI*t-Math.PI/2,false).strokePath();
   if(impact&&!reduced)f.lineStyle(4,foam,1-t).strokeCircle(secondX,secondY,9+t*reach);
  }
  const stung=counter&&r.age>=stampFlightMs;
  const texture=stung?'clerk-stung':extra?'clerk-lift-2':tell||impact?'clerk-lift-'+side:'clerk-waiting';
  if(this.crab.texture.key!==texture)this.crab.setTexture(texture);
  const flick=counter&&!!r.volley&&r.age<stampFlightMs;
  this.pincer.setVisible(tell||impact||flick||knot);
  if(flick){
   // Follow through at the resident’s wrist, then swing the deflected
   // limb wide while the wax travels back toward the crab.
   const kick=reduced?.55:clamp(r.age/stampFlightMs);
   this.reach(this.pincer,side,cx,cy,x+side*(22+37*kick),y-15+kick*18,1-kick,reduced,1);
   this.pincer.setRotation(side*(.1+kick*1.35));
  }
  this.other.setVisible(!!extra);
  if(tell||impact){
   const pose=impact?'clerk-pressed':'clerk-pincer';
   if(this.pincer.texture.key!==pose)this.pincer.setTexture(pose);
   if(extra&&this.other.texture.key!==pose)this.other.setTexture(pose);
   this.reach(this.pincer,side,cx,cy,x,y,thrust,reduced,wind);
   if(parrySide(r)){
    const ready=canParry(r,p),near=atWrist(r,p);
    const tx=this.pincer.x,ty=this.pincer.y;
    // A brass collar opens on the arm itself. Fixed rays double the
    // silhouette cue without relying on colour, animation or floor ink.
    const span=ready?28:near?22:17;
    // The raised arm carries a wax wafer. The clasp splits around it.
    if(!near){
     const tip=tx-side*31;
     for(const [w,color] of [[7,ink],[3,gold]]){
      f.lineStyle(w,color).beginPath().moveTo(tip-side*8,ty-17)
       .lineTo(tip,ty-10).lineTo(tip-side*8,ty-3).strokePath();
     }
    }
    for(const d of [-1,1]){
     for(const [w,col] of [[7,ink],[3,ready?foam:gold]]){
      f.lineStyle(w,col).beginPath().arc(tx,ty,span,(d<0?Math.PI:0)-.7,(d<0?Math.PI:0)+.7,false).strokePath();
     }
     if(ready){
      f.lineStyle(6,ink).lineBetween(tx+d*23,ty-21,tx+d*31,ty-30);
      f.lineStyle(3,white).lineBetween(tx+d*23,ty-21,tx+d*31,ty-30);
     }
    }
    if(ready){
     const px=(p.x+.5)*TILE,py=(p.y+.5)*TILE-19;
     f.lineStyle(6,ink).lineBetween(px+side*9,py,px+side*23,py-17);
     f.lineStyle(3,foam).lineBetween(px+side*9,py,px+side*23,py-17);
    }
   }
   if(extra)this.reach(this.other,-side,cx,cy,secondX,secondY,thrust,reduced,wind);
  }
  const cord=cordPoint(r);
  if(cord){
   const endX=(cord.x+.5)*TILE,endY=(cord.y+.5)*TILE;
   const u=r.hooked?(p.x+.5)*TILE:endX,v=r.hooked?(p.y+.5)*TILE+4:endY;
   // A loose wax loop hangs from both wrists, then travels with the player.
   const tip=r.hooked?x:endX,dir=Math.sign(secondX-x)*(r.hooked?-1:1);
   for(const arm of [this.pincer,this.other]){
    for(const [w,color] of [[5,ink],[2,r.hooked?foam:gold]])
     g.lineStyle(w,color).lineBetween(arm.x,arm.y,u,v);
   }
   g.fillStyle(ink).fillCircle(u,v,11).fillStyle(r.hooked?foam:gold).fillCircle(u,v,9)
    .fillStyle(ink).fillCircle(u,v,5);
   for(const [w,color] of [[7,ink],[3,r.hooked?foam:white]]){
    f.lineStyle(w,color).beginPath().moveTo(tip-dir*6,endY-11).lineTo(tip+dir*3,endY-5)
     .lineTo(tip-dir*6,endY+1).strokePath();
   }
  }
  if(knot){
   // Both claws collide below the player, then stay crossed as the clerk reels.
   const pull=reduced?1:clamp(r.age/stampFlightMs);
   const jolt=reduced?0:Math.sin(pull*Math.PI);
   const gap=54-75*pull;
   for(const arm of [this.pincer,this.other]){
    const d=arm===this.pincer?side:-side;
    arm.setTexture('clerk-pressed');
    this.reach(arm,d,cx,cy,cx+d*gap,cy-37-17*jolt,1,reduced,1);
    arm.setRotation(-d*.72*pull);
   }
   f.lineStyle(5,ink).lineBetween(this.pincer.x,this.pincer.y,this.other.x,this.other.y);
   f.lineStyle(2,gold).lineBetween(this.pincer.x,this.pincer.y,this.other.x,this.other.y);
   if(pull>.6)for(let i=0;i<8;i++){
    const a=i*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);
    f.lineStyle(3,i%2?gold:white).lineBetween(cx+dx*29,cy-39+dy*23,cx+dx*41,cy-39+dy*33);
   }
  }
  if(r.guard==='caught'&&(impact||r.phase==='recover')){
   const px=(p.x+.5)*TILE,py=(p.y+.5)*TILE-24;
   const fade=reduced||impact?1:1-t*t;
   // Crossed green warp threads and a cut end, distinct from a gold seal.
   for(const s of [-1,1]){
    for(const [width,color] of [[7,ink],[4,0x69d59b],[1,white]]){
     f.lineStyle(width,color,fade).beginPath().moveTo(px+s*25,py-13)
      .lineTo(px,py+11).lineTo(px-s*24,py-1).strokePath();
    }
    for(let i=0;i<3;i++){
     const d=reduced?0:impact?t*6:6+t*13;
     const u=px+s*(21+d),v=py-15+i*6;
     f.lineStyle(2,gold,fade).lineBetween(u,v,u+s*6,v-4+i*3);
    }
   }
  }
  if(impact&&!reduced){
   f.lineStyle(4,foam,1-t).strokeCircle(x,y,9+t*reach);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,d=12+t*(reach+i%3*8);
    f.fillStyle(i%2?white:foam,1-t).fillCircle(x+Math.cos(a)*d,y+Math.sin(a)*d-13*Math.sin(Math.PI*t),3);
   }
  }
  if(open||counter){
   const size=.78*TILE;
   if(!r.volley&&!knot){
    g.fillStyle(0xe89c22,.7).fillCircle(x,y,size);
    g.lineStyle(3,white).strokeCircle(x,y,size);
    g.fillStyle(white).fillTriangle(x,y-14,x+10,y,x,y+14).fillTriangle(x,y-14,x-10,y,x,y+14);
   }
   if(open){
    // A successful sidestep now has a visible way back. The gold marker
    // stays anchored to the actual return radius, never to the camera.
    const dx=(p.x+.5)*TILE-x,dy=(p.y+.5)*TILE-y;
    const dist=Math.hypot(dx,dy);
    if(dist>size+33){
     const nx=dx/dist,ny=dy/dist;
     const d=39+(reduced?0:6*(1-(t*4)%1));
     const u=x+d*nx,v=y+d*ny;
     for(const [width,tone] of [[7,ink],[4,gold]]){
      f.lineStyle(width,tone).beginPath().moveTo(u+7*ny+6*nx,v-7*nx+6*ny)
       .lineTo(u,v).lineTo(u-7*ny+6*nx,v+7*nx+6*ny).strokePath();
     }
    }
    const extra=closeShave(r);
    g.lineStyle(4,extra?foam:gold).beginPath().arc(x,y,size+5,-Math.PI/2,Math.PI*(1.5-2*t),false).strokePath();
    if(extra)for(const d of [-1,1]){
     const star=x+d*(size+10);
     g.fillStyle(foam).fillRect(star-1,y-7,3,14).fillRect(star-6,y-1,13,3);
    }
   }
   if(counter){
    const a=clamp(r.age/stampFlightMs);
    if(r.volley&&a<1){
     const dx=r.lastSide;
     const bx=x+dx*24,by=y-19;
     const distance=reduced?14:8+18*a;
     for(let i=0;i<7;i++){
      const u=Math.cos(i*.898),v=Math.sin(i*.898);
      f.lineStyle(5,ink,1-a*.7).lineBetween(bx+u*8,by+v*8,bx+u*distance,by+v*distance);
      f.lineStyle(3,i%2?gold:white,1-a*.7).lineBetween(bx+u*8,by+v*8,bx+u*distance,by+v*distance);
     }
     for(const [w,col] of [[10,ink],[6,foam],[2,white]]){
      f.lineStyle(w,col,1-a*.7).beginPath().arc(x,y-24,30,dx>0?-.8:Math.PI-.8,dx>0?.8:Math.PI+.8,false).strokePath();
     }
    }
    if(!reduced&&a<1){
     // The kick comes off the seal, leaving a low pressure ring at the heel.
     g.lineStyle(3,foam,1-a).strokeEllipse(x,y,32+60*a,9+25*a);
     for(const d of [-1,1])g.lineStyle(2,gold,1-a).lineBetween(x+d*15,y,x+d*(24+18*a),y-12*a);
     const ox=r.volley?x+side*24:x,oy=r.volley?y-19:y;
     const arc=(u:number)=>({x:ox+(cx-ox)*u+side*29*Math.sin(Math.PI*u),y:oy+(cy-oy)*u-16*Math.sin(Math.PI*u)});
     for(let i=5;i>0;i--){
      const b=arc(clamp(a-i*.044)),c=arc(clamp(a-(i-1)*.044));
      f.lineStyle(9-i,gold,1-i*.14).lineBetween(b.x,b.y,c.x,c.y);
     }
     const q=arc(a);
     f.fillStyle(ink).fillCircle(q.x,q.y,11).fillStyle(0xdc5a37).fillCircle(q.x,q.y,9);
     f.lineStyle(2,gold).strokeCircle(q.x,q.y,7);
     const angle=a*Math.PI*2*side;
     const dx=Math.cos(angle)*5,dy=Math.sin(angle)*5;
     f.fillStyle(white).fillTriangle(q.x+dy,q.y-dx,q.x-dx-dy*.6,q.y-dy+dx*.6,q.x+dx-dy*.6,q.y+dy+dx*.6);
    }
    if(reduced)f.lineStyle(3,gold).strokeEllipse(cx,cy,115,65);
    else if(hit>0){
     f.lineStyle(4,white,1-hit).strokeEllipse(cx,cy+18,42+145*hit,12+50*hit);
     for(let i=0;i<16;i++){
      const angle=Math.PI*i/8,dist=24+(i%3+2)*hit*17;
      const u=cx+Math.cos(angle)*dist,v=cy+Math.sin(angle)*dist*.65-14*recoil;
      f.lineStyle(3,i%2?gold:foam,1-hit).lineBetween(u,v,u+Math.cos(angle)*8,v+Math.sin(angle)*8);
     }
    }
   }
  }
  bankHearts(f,r,(p.x+.5)*TILE,(p.y+.5)*TILE,t,reduced);
  bankLedgerArt(f,r,cx,cy);
 }
 private segment(x:number,y:number,u:number,v:number){
  const f=this.front,dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
  if(len<1)return;
  const light=(dx-dy>=0?1:-1)/len,nx=dy*light,ny=-dx*light;
  for(const [offset,w,color] of [[0,18,ink],[0,14,0x882e40],[2,10,0xe45734],[5,2,0xffbc62]]){
   f.lineStyle(w,color).lineBetween(x+nx*offset,y+ny*offset,u+nx*offset,v+ny*offset);
  }
  if(len<26)return;
  for(const k of [.38,.69]){
   const a=x+k*dx,b=y+k*dy;
   f.lineStyle(2,0x852b38).lineBetween(a+nx*6,b+ny*6,a-nx*6,b-ny*6);
   f.lineStyle(2,0xff9960).lineBetween(a+nx*5+dx*2/len,b+ny*5+dy*2/len,a+dx*2/len,b+dy*2/len);
  }
 }
 private reach(claw:Phaser.GameObjects.Image,side:number,cx:number,cy:number,x:number,y:number,thrust:number,reduced:boolean,wind:number){
  const f=this.front;
   const lifted=reduced?1:wind;
   const tx=cx+side*(54+lifted*16)*(1-thrust)+(x-cx)*thrust;
   const ty=cy-(5+lifted*34)*(1-thrust)+(y-cy)*thrust;
   // Two linked shells bend outward during the wind-up, then straighten.
   const sx=cx+side*29,sy=cy;
   const ex=(sx+tx)*.5+side*(22-13*thrust),ey=(sy+ty)*.5+10*(1-thrust);
   // Overlapping plates follow the elbow. Light the upper edge of
   // each segment in world space, including when the clerk crosses arms.
   this.segment(sx,sy,ex,ey);
   this.segment(ex,ey,tx,ty);
   f.fillStyle(ink).fillCircle(ex,ey,10);
   f.fillStyle(0x8f3041).fillCircle(ex,ey,8);
   f.fillStyle(0xe6613f).fillCircle(ex-1,ey-1,7);
   f.fillStyle(ink).fillCircle(ex,ey,5).fillStyle(gold).fillCircle(ex,ey,3);
   f.fillStyle(white).fillCircle(ex-1,ey-1,1.5);
   f.lineStyle(2,0xffcb79).beginPath().arc(ex,ey,7,3.45,4.9).strokePath();
   const size=.44+.12*thrust;
   claw.setScale(side*size,size).setPosition(tx,ty).setRotation(side*(.32-.32*thrust));
 }
}
