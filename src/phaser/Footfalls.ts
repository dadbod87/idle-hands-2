import type Phaser from 'phaser';
import {ART} from '../art/kit.ts';
import {roadSurface} from './TownRoads.ts';

const pace=ART.pixelsPerFrame*ART.frames/2;
const duration=370;

export class Footfalls {
 private next=0;
 private readonly marks;
 contacts=0;
 constructor(scene:Phaser.Scene){
  // Only two contacts can overlap at walking speed. Use the town's
  // existing ground plane, under actors and props.
  this.marks=[0,1].map(()=>({ink:scene.add.graphics().setDepth(-910).setVisible(false),
   at:-Infinity,surface:'grass' as ReturnType<typeof roadSurface>}));
 }
 update(time:number,distance:number,dx:number,dy:number,x:number,y:number,enabled:boolean){
  if(!enabled){
   for(const m of this.marks)if(m.ink.visible)m.ink.setVisible(false);
   this.next=distance+pace/2;
   return;
  }
  const moved=Math.hypot(dx,dy);
  if(moved>.00001&&distance>=this.next){
   const side=this.contacts%2===0?1:-1;
   const mark=this.marks[this.contacts++%2];
   this.next=distance+pace-(distance-this.next)%pace;
   const px=x-4*(dx+side*dy)/moved,py=y+3+3*(side*dx-dy)/moved;
   mark.at=time;
   mark.surface=roadSurface(px,py);
   mark.ink.setPosition(px,py).setRotation(Math.atan2(dy,dx)).setVisible(true);
  }
  for(const {ink,at,surface} of this.marks){
   if(!ink.visible)continue;
   const t=(time-at)/duration;
   if(t>=1){ink.setVisible(false);continue;}
   const spread=1-(1-t)**3;
   ink.clear().setAlpha(1-t*t);
   if(surface==='grass'){
    // Two tufts bend out from the heel and spring back.
    const bend=Math.sin(Math.PI*Math.sqrt(t));
    for(const side of [-1,1]){
     for(let j=0;j<3;j++){
      const a=-4*j,b=side*(2+j%2);
      ink.lineStyle(1.7,j===1?0xe4d88a:0x567343,.9)
       .lineBetween(a,b,a-2-4*bend,b+side*(2+j+4*bend));
     }
    }
   }else if(surface==='earth'){
    ink.fillStyle(0xffe2ac,.55).fillEllipse(-6*spread,2*spread,6+9*spread,4+4*spread)
      .fillStyle(0x987048,.72).fillCircle(-9*spread,-5*spread,1.6)
      .fillCircle(-13*spread,3*spread,1.1);
   }else{
    ink.lineStyle(1.6,0x816744,.54).lineBetween(-2,-3,-2,3)
       .lineStyle(1.4,0xffefc0,.8).lineBetween(-5,-4-spread,-8,-6-2*spread)
       .lineBetween(-4,4+spread,-6,6+2*spread);
   }
  }
 }
 snapshot(){return {contacts:this.contacts,active:this.marks.filter(m=>m.ink.visible).map(m=>m.surface)};}
}
