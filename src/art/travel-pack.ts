import type {OutingState} from '../game/outing.ts';
import type Phaser from 'phaser';
import {KERCHIEF_RIG_WIDTH} from './field-kerchief.ts';
import {ART,type Facing} from './kit.ts';
import {residentArt} from './variety.ts';

// Original traveler art. The work bag stays separate from the field satchel.
const leather=0x884c31,trim=0xc08044,ink=0x3e332b,brass=0xf8cf71;
const straps=[-1,1].map(s=>({x:s*9,end:s*8}));
const hex=(color:number)=>'#'+color.toString(16).padStart(6,'0');

export function portraitStraps(avatar:SVGSVGElement,rig:string){
 const ns='http://www.w3.org/2000/svg';
 const group=document.createElementNS(ns,'g');
 group.dataset.outfitLayer='travel-pack';
 group.setAttribute('transform','translate(32 34) scale('+KERCHIEF_RIG_WIDTH[residentArt(rig)]+' 1)');
 for(const {x,end} of straps){
  for(const [from,to,w,color] of [[0,17,4,ink],[0,17,2.5,trim],[9,12,3.5,brass]]){
   const line=document.createElementNS(ns,'path');
   line.setAttribute('d','M'+(x+(end-x)*from/17)+' '+from+' L'+(x+(end-x)*to/17)+' '+to);
   line.setAttribute('stroke',hex(color));
   line.setAttribute('stroke-width',String(w));
   group.append(line);
  }
 }
 avatar.append(group);
}

export class TravelPack{
 private facing?:Facing;
 private pin=0;
 private borrowed?:NonNullable<OutingState['active']>['tool'];
 get carriedTool(){return this.ink.visible?this.borrowed:undefined;}
 private charm?:Phaser.GameObjects.Graphics;
 private readonly ink:Phaser.GameObjects.Graphics;
 private readonly scene:Phaser.Scene;
 constructor(scene:Phaser.Scene){this.scene=scene;this.ink=scene.add.graphics();}
 destroy(){this.charm?.destroy();this.ink.destroy();}
 update(x:number,y:number,rig:string,facing:Facing,frame:number,visible:boolean,pin=0,fish=false,tool?:NonNullable<OutingState['active']>['tool']){
  const g=this.ink;
  if(g.visible!==visible)g.setVisible(visible);
  if(this.charm&&this.charm.visible!==(visible&&fish))this.charm.setVisible(visible&&fish);
  if(!visible)return;
  if(this.facing!==facing||this.pin!==pin||this.borrowed!==tool){
   this.borrowed=tool;
   this.pin=pin;
   this.facing=facing;
   g.clear();
   if(facing==='south'){
    for(const {x,end} of straps)g.lineStyle(4,ink).lineBetween(x,0,end,17)
     .lineStyle(2.5,trim).lineBetween(x,0,end,17)
     .lineStyle(3.5,brass).lineBetween(end,9,end,12);
   }else{
    const side=facing!=='north';
    const left=side?-19:-11,width=side?10:22;
    g.fillStyle(leather).lineStyle(1.8,ink).fillRoundedRect(left,0,width,22,4)
      .strokeRoundedRect(left,0,width,22,4)
      .fillStyle(trim).fillRoundedRect(left+1,2,width-2,9,3)
      .lineStyle(1.4,ink).lineBetween(left+1,11,left+width-1,11);
    if(!side){
     g.fillStyle(0xaf6236).fillRoundedRect(-7,13,14,7,2)
      .lineStyle(1,0xf2bb77).lineBetween(-6,15,6,15)
      .fillStyle(ink).fillRoundedRect(-3,7,6,7,1)
      .fillStyle(brass).fillRect(-2,9,4,3);
    }
    // Edge binding catches the light while the flap casts a narrow shadow.
    g.lineStyle(1,0x66351f).lineBetween(left+2,12,left+width-2,12)
     .lineStyle(1,0xf2bb77).lineBetween(left+1.5,6,left+1.5,9);
    if(side)g.fillStyle(0x633720).fillRoundedRect(left+1,14,width-2,6,2)
     .fillStyle(0xad6333).fillRoundedRect(left+1,14,width-2,3,1);
    // Rolled sage blanket and leather lashings.
    g.fillStyle(0x749584).lineStyle(1.6,ink).fillRoundedRect(left-1,-2,width+2,7,3)
     .strokeRoundedRect(left-1,-2,width+2,7,3)
     .lineStyle(1,0xbcd5ad).lineBetween(left+2,0,left+width-2,0);
    if(side)g.fillStyle(brass).fillCircle(left+4,12,1.65)
     .lineStyle(2.5,leather).lineBetween(-10,2,-3,0);
    else for(const a of [-7,7])g.fillStyle(leather).fillRect(a-1.5,-2,3,7);
   }
   // Hang the loan opposite the personal pin and fish. The bundle rides
   // the pack's existing turn and gait instead of ticking an extra sprite.
   if(tool){
    const u=facing==='south'?-14:facing==='north'?-12:-21;
    if(tool==='rope'){
     for(const [width,color] of [[6,ink],[3.8,0xd68b41],[1.3,0xffdf89]]){
      g.lineStyle(width,color).strokeEllipse(u,12,10,15);
     }
     g.lineStyle(3,ink).lineBetween(u+1,17,u+4,24)
      .lineStyle(1.6,brass).lineBetween(u+1,17,u+4,24)
      .fillStyle(0x295952).fillRect(u-3,1,6,7)
      .fillStyle(0x8fc7aa).fillRect(u-3,3,6,1.5);
    }else{
     for(const [width,color] of [[7,ink],[4.5,0xc68344],[1.5,0xffd688]]){
      g.lineStyle(width,color).lineBetween(u-3,-6,u+1,23)
       .lineBetween(u-3,4,u+2,-4);
     }
     for(const y of [7,16])g.lineStyle(4,ink).lineBetween(u-4,y,u+3,y-1)
      .lineStyle(2.5,0x8ec6a1).lineBetween(u-4,y,u+3,y-1);
    }
   }
   if(pin){
    const cx=facing==='south'?8:facing==='north'?6:-15;
    const cy=facing==='south'?10:13;
    g.fillStyle(ink).fillCircle(cx,cy,3.6);
    if(pin===1){
     g.fillStyle(0xe98c54).fillCircle(cx,cy,2.5).fillStyle(0xffe6ab).fillCircle(cx-.7,cy-.8,.95);
    }else if(pin===2){
     g.fillStyle(0x234766).fillTriangle(cx-3,cy,cx+3,cy,cx,cy+7)
      .fillStyle(0xc3e9ed).fillTriangle(cx-2.7,cy-1.8,cx+2.7,cy-1.8,cx,cy+3.8);
    }else{
     g.lineStyle(1.4,brass).strokeCircle(cx,cy,2.7)
      .lineStyle(1,brass).lineBetween(cx-3,cy,cx+3,cy).lineBetween(cx,cy-3,cx,cy+3)
      .fillStyle(0xa4f5e4).fillCircle(cx,cy,1.3);
    }
   }
  }
  const phase=frame?(frame-1)*Math.PI/3:0;
  const scale=ART.actorScale;
  const sx=scale*KERCHIEF_RIG_WIDTH[residentArt(rig)]*(facing==='west'?-1:1);
  const top=y-(38+Math.abs(Math.sin(phase))*(facing==='south'?.8:1.65))*scale;
  const angle=facing==='south'?0:Math.sin(phase)*.048;
  if(g.x!==x||g.y!==top)g.setPosition(x,top);
  if(g.rotation!==angle)g.setRotation(angle);
  if(g.depth!==y+.68)g.setDepth(y+.68);
  if(g.scaleX!==sx)g.setScale(sx,scale);
  if(!fish)return;
  // Draw the pendant once. Rotate around the strap eyelet, never the fish.
  if(!this.charm){
   this.charm=this.scene.add.graphics();
   this.charm.lineStyle(1.5,ink).lineBetween(0,0,0,8)
    .fillStyle(brass).fillCircle(0,0,1.3)
    .fillStyle(ink).fillEllipse(0,8,9,6).fillTriangle(-2,8,-7,4,-7,12)
    .fillStyle(0xef9354).fillEllipse(0,8,7,4).fillTriangle(-2,8,-6,6,-6,10)
    .fillStyle(brass).fillEllipse(0,7,4,1.4)
    .fillStyle(ink).fillCircle(2,8,.8);
  }
  const charm=this.charm;
  const hookX=(facing==='south'?-8:facing==='north'?-7:-11)*sx;
  const hookY=(facing==='south'?7:13)*scale;
  const cx=x+hookX*Math.cos(angle)-hookY*Math.sin(angle);
  const cy=top+hookX*Math.sin(angle)+hookY*Math.cos(angle);
  const swing=frame?Math.sin(phase-Math.PI/3)*.22:0;
  if(charm.x!==cx||charm.y!==cy)charm.setPosition(cx,cy);
  if(charm.rotation!==swing)charm.setRotation(swing);
  if(charm.depth!==y+.69)charm.setDepth(y+.69);
  if(charm.scaleX!==sx)charm.setScale(sx,scale);
 }
}
