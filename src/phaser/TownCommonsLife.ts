import type Phaser from 'phaser';
import type {RiverSpot,RiverSurvey} from '../game/river-survey.ts';
import {COMMONS_PONDS} from '../game/town-expansion.ts';
import {commonsWingPose,MOORHEN_LANE,moorhenPose,riverCurrents} from '../art/commons-life.ts';
const floatPoints:Record<RiverSpot,{x:number;y:number}>={
 reeds:{x:2310,y:371},
 bridge:{x:2256,y:349},
 riffle:{x:2346,y:359},
};

/** World-anchored scenery at no more than ten redraws a second.
 * The optional float only reflects its resident’s confirmed cast. */
export class TownCommonsLife{
 private view:Phaser.GameObjects.Graphics;private bucket=-1;private draws=0;private enabled=false;private ms=0;
 private currents:ReturnType<typeof riverCurrents>=[];
 private floatView?:Phaser.GameObjects.Graphics;
 private floatFrame='';
 private moorhen:ReturnType<typeof moorhenPose>|null=null;
 private moorhenNear=false;
 private riverFloat:{spot:RiverSpot;x:number;y:number;ready:boolean;motion:boolean;offset:number}|null=null;
 constructor(scene:Phaser.Scene){this.view=scene.add.graphics().setDepth(-980);}
 showRiverFloat(cast:RiverSurvey['cast'],camera:Phaser.Geom.Rectangle,ms:number,motion:boolean,now:number){
  const point=cast?floatPoints[cast.spot]:null;
  if(!cast||!point||!camera.contains(point.x,point.y)||document.hidden){
   if(this.floatView?.visible)this.floatView.setVisible(false);
   this.riverFloat=null;
   this.floatFrame='';
   return;
  }
  const ready=now>=cast.readyAt;
  const frame=motion?Math.floor(ms/120)%12:0;
  const key=cast.spot+':'+ready+':'+frame+':'+motion;
  if(this.floatFrame===key)return;
  this.floatFrame=key;
  const view=this.floatView??=this.view.scene.add.graphics().setDepth(-979);
  const offset=motion?Math.sin(frame*Math.PI/6)*1.7:0;
  view.setPosition(point.x,point.y).setVisible(true).clear();
  view.lineStyle(1.6,0xd5e6bf,.8).strokeEllipse(0,1,17+frame/2,7+frame/4);
  view.fillStyle(0xf3ddb4).fillRoundedRect(-4,-9+offset,8,13,3);
  view.fillStyle(0xbf704e).fillRoundedRect(-4,-9+offset,8,6,2);
  view.lineStyle(1.5,0x4e5945).strokeRoundedRect(-4,-9+offset,8,13,3);
  if(ready)view.lineStyle(2,0xffedb9,.95).lineBetween(-10,-10,-14,-14).lineBetween(10,-10,14,-14);
  this.riverFloat={spot:cast.spot,...point,ready,motion,offset};
 }
 update(ms:number,enabled:boolean,camera:Phaser.Geom.Rectangle){
  const lane=MOORHEN_LANE;
  const near=!document.hidden&&camera.right>=lane.left&&camera.left<=lane.right&&camera.bottom>=lane.top&&camera.top<=lane.bottom;
  const bucket=enabled?Math.floor(ms/100):0;
  if(bucket===this.bucket&&enabled===this.enabled&&near===this.moorhenNear)return;
  this.bucket=bucket;this.enabled=enabled;this.moorhenNear=near;
  this.ms=enabled?ms:0;this.draws++;this.view.clear();
  this.moorhen=near?moorhenPose(ms,enabled):null;
  if(this.moorhen)this.drawMoorhen(this.moorhen,enabled);
  this.currents=enabled&&camera.top<385&&camera.bottom>=319?riverCurrents(ms,camera.left,camera.right):[];
  if(!enabled)return;
  for(const {x,y,length,alpha} of this.currents){
   this.view.lineStyle(1.5,0xd2e4cf,alpha).lineBetween(x,y,x+length,y-1);
  }
  // Small elliptical rings stay well inside the existing water footprints.
  for(const [n,[x,y,w,h]]of COMMONS_PONDS.entries())for(let i=0;i<3;i++){
   const phase=(ms/(n===0?3100:4700)+i*.31+n*.17)%1,cx=(x+2+i*(w-4)/3)*32,cy=(y+2+(i%2)*(h-4))*32;
   this.view.lineStyle(1.5,0xc1d7c3,(1-phase)*.55).strokeEllipse(cx,cy,10+phase*(n===0?36:24),3+phase*(n===0?9:7));
  }
  for(const [i,p]of commonsWingPose(ms,true).entries()){
   this.view.fillStyle(i%2?0xd6ba72:0xc2a3b5,.85).fillEllipse(p.x-p.wing*.6,p.y,p.wing*1.5,4).fillEllipse(p.x+p.wing*.6,p.y,p.wing*1.5,4);
   this.view.lineStyle(1,0x536653,.8).lineBetween(p.x,p.y-2,p.x,p.y+2);
  }
 }
 private drawMoorhen({x,y,facing,dip}:ReturnType<typeof moorhenPose>,motion:boolean){
  const ink=this.view;
  if(motion)ink.lineStyle(1,0xc9dfc6,.55).strokeEllipse(x-facing*10,y+3,29,7);
  ink.fillStyle(0x263834).fillEllipse(x,y-4,25,13).fillCircle(x+facing*8,y-10+dip,5.5);
  ink.fillStyle(0x4c5542).fillEllipse(x-facing*2,y-5,18,8);
  ink.lineStyle(1.55,0xd7d7b5,1).lineBetween(x-facing*8,y-4,x-facing*3,y-3);
  ink.fillStyle(0xb84b42).fillTriangle(x+facing*11,y-12+dip,x+facing*17,y-9+dip,x+facing*11,y-7+dip);
  ink.fillStyle(0xe5bf6a).fillCircle(x+facing*16,y-9+dip,1.2);
  ink.fillStyle(0xe8e4c6).fillCircle(x+facing*9,y-12+dip,1);
 }
 snapshot(){return{moorhen:this.moorhen,riverFloat:this.riverFloat,waterCurrent:this.currents,enabled:this.enabled,draws:this.draws,bucket:this.bucket,butterflies:this.enabled?commonsWingPose(this.ms,true):[],worldAnchored:true,maxHz:10};}
}
