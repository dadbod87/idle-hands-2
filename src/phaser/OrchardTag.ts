import type Phaser from 'phaser';
import {fitTrailSign,signVisibility} from './Wayplate.ts';

type Mark='ripe'|'ripening'|'table'|'unknown';
type Box={left:number;right:number;top:number;bottom:number};

/** Only follow the edge while the corresponding branch is still in sight.
 * Vertical clearance includes the pointed pin and the shadow. */
export function orchardTagPose(x:number,y:number,width:number,height:number,view:Box,feetX:number,feetY:number){
 const {center,alpha}=fitTrailSign(x,width,view.left+3,view.right-3,false);
 const side=Math.min(x-view.left,view.right-x);
 const room=Math.min(y-view.top,view.bottom-y)-height/2-10;
 return {center,alpha:Math.min(alpha,Math.max(0,Math.min(room,side)/12))*signVisibility(feetX-center,feetY-y,width,height)};
}

/** One reusable harvest sign per station. Only repaint when the crop changes. */
export class OrchardTag{
 readonly label:Phaser.GameObjects.Text;
 private board:Phaser.GameObjects.Graphics;
 private width=0;
 private height=0;
 private mark?:Mark;
 private readonly x:number;
 private readonly y:number;
 private name:string;
 constructor(scene:Phaser.Scene,x:number,y:number,name:string,mark:Mark){
  this.x=x;this.y=y;this.name=name;
  this.label=scene.add.text(x,y,'',{fontFamily:'Georgia,serif',fontSize:12,fontStyle:'bold',
   color:'#fff1cd',padding:{x:4,y:3}}).setOrigin(.5).setDepth(y+.1);
  this.board=scene.add.graphics({x,y}).setDepth(y);
  this.set(mark);
 }
 set(mark:Mark,name=this.name){
  if(this.mark===mark&&this.name===name)return;
  this.name=name;
  this.mark=mark;
  const fruit=mark==='ripe'||mark==='ripening';
  this.label.setText(this.name+(fruit?' · '+mark:''));
  const w=this.width=this.label.width+24,h=this.height=this.label.height+5;
  const left=-w/2,top=-h/2,u=left+12;
  const g=this.board.clear(),wood=mark==='table'?0x66472d:0x193e35;
  g.fillStyle(0x28332e,.26).fillRoundedRect(left+1,top+3,w,h,5);
  g.fillStyle(wood).fillRoundedRect(left,top,w,h,5);
  g.lineStyle(1,0x865a39).strokeRoundedRect(left,top,w,h,5);
  g.lineStyle(1,0xffe6a7,.38).lineBetween(left+4,top+1,w/2-4,top+1);
  g.fillStyle(0xf4cf81).fillTriangle(-4,top+1,0,top-4,4,top+1);
  if(mark==='ripe'){
   g.fillStyle(0xffdd90).fillEllipse(u+2,-5,6,3);
   g.fillStyle(0xa33e32).fillCircle(u,2,5);
   g.fillStyle(0xf17b49).fillCircle(u-2,0,3.5).fillCircle(u+2,0,3.5);
   g.fillStyle(0xffedb1).fillCircle(u-3,-1,1.3);
  }else if(mark==='table'){
   g.fillStyle(0xf6d59b).fillRoundedRect(u-6,-4,12,9,2);
   g.lineStyle(1,wood).lineBetween(u-6,0,u+6,0).lineBetween(u,-4,u,5);
  }else{
   g.fillStyle(0xadc987).fillTriangle(u-6,-4,u,-3,u+1,3).fillTriangle(u,-1,u+6,-6,u+5,0);
   g.lineStyle(1.5,0xe1d782).lineBetween(u,-1,u,5);
  }
 }
 follow(view:Box,feetX:number,feetY:number){
  const {center,alpha}=orchardTagPose(this.x,this.y,this.width,this.height,view,feetX,feetY);
  if(alpha&&center!==this.board.x)this.board.setX(center);
  if(alpha&&center+8!==this.label.x)this.label.setX(center+8);
  if(alpha!==this.label.alpha){this.label.setAlpha(alpha);this.board.setAlpha(alpha);}
 }
 destroy(){this.label.destroy();this.board.destroy();}
}
