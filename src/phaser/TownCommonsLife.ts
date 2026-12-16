import {approachBluff} from './FerryBluff.ts';
import {moorSkiff} from './FerrySkiff.ts';
import {PondSchool} from '../art/pond-shoal.ts';
import {drawFish} from './PondFish.ts';
import {StormExchange} from './StormExchange.ts';
import {drawHart} from './StormhartActor.ts';
import {center,hartAnchor,counterMark,currentCast,meadowLoot,meadowCue} from '../art/storm-weather.ts';
import {paintStorm,paintWater} from './StormScenery.ts';
import type {Point} from '../game/world.ts';
import {CommonsWorkers} from './CommonsWorkers.ts';
import type Phaser from 'phaser';
import type {RiverSpot,RiverSurvey} from '../game/river-survey.ts';
import {COMMONS_PONDS} from '../game/town-expansion.ts';
import {COMMONS_WINGS,commonsWingPose,MOORHEN_LANE,moorhenPose,STRIDER_LANE,striderPose,DRAGONFLY_LANE,DRAGONFLY_PERCH,dragonflyPose,riverCurrents} from '../art/commons-life.ts';
const floatPoints:Record<RiverSpot,{x:number;y:number}>={
 reeds:{x:2310,y:371},
 bridge:{x:2256,y:349},
 riffle:{x:2346,y:359},
};

type ViewBounds={left:number;top:number;right:number;bottom:number};
const pondLifeAreas=[MOORHEN_LANE,STRIDER_LANE,DRAGONFLY_LANE];
const pondRingAreas=COMMONS_PONDS.map(([x,y,w,h])=>({left:x*32,top:y*32,right:(x+w)*32,bottom:(y+h)*32}));
const wingAreas=COMMONS_WINGS.map(({x,y})=>({left:x*32-52,top:y*32-54,right:x*32+52,bottom:y*32+16}));

function visibleMask(camera:ViewBounds,areas:readonly ViewBounds[]){
 let visible=0;
 for(const [index,area] of areas.entries()){
  if(camera.right>=area.left&&camera.left<=area.right&&camera.bottom>=area.top&&camera.top<=area.bottom)
   visible|=1<<index;
 }
 return visible;
}

/** World-anchored scenery at no more than ten redraws a second.
 * The optional float only reflects its resident’s confirmed cast. */
export class TownCommonsLife{
 private view:Phaser.GameObjects.Graphics;private bucket=-1;private draws=0;private enabled=false;
 private readonly workers:CommonsWorkers;
 private currents:ReturnType<typeof riverCurrents>=[];
 private floatView?:Phaser.GameObjects.Graphics;
 private floatFrame='';
 private moorhen:ReturnType<typeof moorhenPose>|null=null;
 private strider:ReturnType<typeof striderPose>|null=null;
 private dragonfly:ReturnType<typeof dragonflyPose>|null=null;
 private visiblePondLife=0;
 private visibleRings=0;
 private schools=COMMONS_PONDS.map(()=>new PondSchool());
 private visibleWings=0;
 private riverVisible=false;
 private butterflies:ReturnType<typeof commonsWingPose>=[];
 private riverFloat:{spot:RiverSpot;x:number;y:number;ready:boolean;motion:boolean;offset:number}|null=null;
 private showingCast=false;
 private hartY=0;
 private contacts=0;
 get hartTargets(){return this.contacts;}
 private exchange?:StormExchange;
 reserveCaptions(bounds:ViewBounds[]){this.exchange?.reserveCaptions(bounds);}
 private hart?:Phaser.GameObjects.Graphics;
 private cue:ReturnType<typeof meadowCue>='none';
 private readonly bluff:ReturnType<typeof approachBluff>;
 private readonly skiff:ReturnType<typeof moorSkiff>;
 private readonly surface:Phaser.Scene;
 constructor(scene:Phaser.Scene,feet:Point){
  this.surface=scene;
  this.bluff=approachBluff(scene,feet);
  this.skiff=moorSkiff(scene);
  this.view=scene.add.graphics().setDepth(-980);
  this.workers=new CommonsWorkers(scene);
 }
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
  const bob=motion?Math.sin(frame*Math.PI/6):0;
  view.setPosition(point.x,point.y).setVisible(true).clear();
  const offset=bob*1.7+(ready?Math.max(0,bob)*3:0);
  const drift=motion?Math.cos(frame*Math.PI/6)*4:0;
  if(ready){
   // The survey clerk cannot identify a wet boot until it breaks the surface.
   view.fillStyle(0x153c45,.53).fillEllipse(drift+6,3,33,13)
    .fillTriangle(drift+17,4,drift+28,-3,drift+28,8)
    .lineStyle(1.5,0xbce9d9,.84).strokeCircle(-12,-5-offset,2.6).strokeCircle(-17,-10-offset,1.5)
    .lineStyle(1.5,0xf8deb0,.6).strokeEllipse(0,2,30+frame,12+frame*.36);
  }
  view.lineStyle(1.6,0xd5e6bf,.8).strokeEllipse(0,1,17+frame/2,7+frame/4);
  view.fillStyle(0xf3ddb4).fillRoundedRect(-4,-9+offset,8,13,3);
  view.fillStyle(0xbf704e).fillRoundedRect(-4,-9+offset,8,6,2);
  view.lineStyle(1.5,0x4e5945).strokeRoundedRect(-4,-9+offset,8,13,3);
  if(ready)view.lineStyle(2,0xffedb9,.95).lineBetween(-10,-10,-14,-14).lineBetween(10,-10,14,-14);
  this.riverFloat={spot:cast.spot,...point,ready,motion,offset};
 }
 update(ms:number,enabled:boolean,camera:Phaser.Geom.Rectangle,player?:Point,lens?:import('../game/lampwright.ts').Lens|null,postmark=false,contacts=0){
  if(player)this.bluff(player);
  this.skiff?.(ms,enabled,camera,lens,postmark);
  this.workers.update(ms,enabled,camera,player);
  const visiblePondLife=document.hidden?0:visibleMask(camera,pondLifeAreas);
  const visibleRings=document.hidden?0:visibleMask(camera,pondRingAreas);
  const visibleWings=enabled?visibleMask(camera,wingAreas):0;
  const riverVisible=enabled&&camera.top<385&&camera.bottom>=319;
  const visible=!document.hidden&&camera.left<center.x+176&&camera.right>center.x-100&&camera.top<center.y+60&&camera.bottom>center.y-140;
  const now=performance.now();
  const cue=visible?meadowCue(now):'none';
  if(cue==='none'||cue==='calm'||currentCast(now))contacts=0;
  const dynamic=enabled&&(cue!=='none'||visiblePondLife!==0||visibleRings!==0||visibleWings!==0||riverVisible);
  // Static damage labels still have to appear and expire with motion off.
  const showingCast=visible&&!!(currentCast(now)||meadowLoot(now));
  // Ambient time stops under reduced motion. Damage, private marks and
  // clearing the ring still follow the exchange clock on a still screen.
  const bucket=showingCast||visible&&counterMark(now)?Math.floor(now/100):dynamic?Math.floor(ms/100):0;
  const rest=hartAnchor(camera.top);
  if(contacts===this.contacts&&(cue==='none'||this.hartY===rest.y)&&showingCast===this.showingCast&&cue===this.cue&&bucket===this.bucket&&enabled===this.enabled&&visiblePondLife===this.visiblePondLife&&
     visibleRings===this.visibleRings&&visibleWings===this.visibleWings&&riverVisible===this.riverVisible)return;
  this.contacts=contacts;
  this.showingCast=showingCast;
  this.bucket=bucket;this.enabled=enabled;this.visiblePondLife=visiblePondLife;
  this.visibleRings=visibleRings;this.visibleWings=visibleWings;this.riverVisible=riverVisible;
  this.draws++;this.view.clear();this.cue=cue;
  if(visibleRings)for(let i=0;i<this.schools.length;i++){
   if(visibleRings&(1<<i))drawFish(this.view,this.schools[i].sample(i,ms,player,enabled),i===1);
  }
  if(visibleRings&&enabled)paintWater(this.view,ms,visibleRings,this.surface);
  if(cue!=='none'){
   this.hart??=this.surface.add.graphics().setDepth(center.y-72);
   this.hartY=rest.y;
   drawHart(this.hart,ms,enabled,rest,contacts);
   this.exchange??=new StormExchange(this.surface);
   this.exchange.draw(player,enabled,rest,now,camera);
  }else {this.hart?.clear();this.exchange?.draw(undefined,false,rest);}
  if(cue!=='none')paintStorm(this.view,cue,enabled?ms:0);
  this.moorhen=visiblePondLife&1?moorhenPose(ms,enabled):null;
  this.strider=visiblePondLife&2?striderPose(ms,enabled):null;
  this.dragonfly=visiblePondLife&4?dragonflyPose(ms,enabled):null;
  if(this.moorhen)this.drawMoorhen(this.moorhen,enabled);
  if(this.strider)this.drawStrider(this.strider);
  if(this.dragonfly)this.drawDragonfly(this.dragonfly);
  this.currents=riverVisible?riverCurrents(ms,camera.left,camera.right):[];
  this.butterflies=[];
  if(!enabled)return;
  for(const {x,y,length,alpha} of this.currents){
   this.view.lineStyle(1.5,0xd2e4cf,alpha).lineBetween(x,y,x+length,y-1);
  }
  // Small elliptical rings stay well inside the existing water footprints.
  for(const [n,[x,y,w,h]]of COMMONS_PONDS.entries()){
   if(!(visibleRings&(1<<n)))continue;
   for(let i=0;i<3;i++){
    const phase=(ms/(n===0?3100:4700)+i*.31+n*.17)%1,cx=(x+2+i*(w-4)/3)*32,cy=(y+2+(i%2)*(h-4))*32;
    this.view.lineStyle(1.5,0xc1d7c3,(1-phase)*.55).strokeEllipse(cx,cy,10+phase*(n===0?36:24),3+phase*(n===0?9:7));
   }
  }
  if(!visibleWings)return;
  for(const [i,p]of commonsWingPose(ms,true,player).entries()){
   if(!(visibleWings&(1<<i)))continue;
   this.butterflies.push(p);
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
 private drawStrider({x,y,push}:ReturnType<typeof striderPose>){
  const ink=this.view;
  for(const side of [-1,1]){
   const knee=x+side*7,foot=x+side*(13+push*3),toe=y+side*2;
   ink.lineStyle(1,0xc0ddd3,.72).strokeEllipse(foot,toe,8+push*5,3+push);
   ink.lineStyle(1.2,0x303b32,.95)
    .lineBetween(x,y-5,knee,y-10).lineBetween(knee,y-10,x+side*9,y-13)
    .lineBetween(x,y-2,knee,y-5).lineBetween(knee,y-5,foot,toe)
    .lineBetween(x,y+2,x+side*6,y+4).lineBetween(x+side*6,y+4,x+side*11,y+11);
  }
  ink.fillStyle(0x39362d).fillEllipse(x,y,5.2,15);
  ink.fillStyle(0xbda966).fillEllipse(x,y-4,2.7,4);
 }

 private drawDragonfly({x,y,wing}:ReturnType<typeof dragonflyPose>){
  const ink=this.view;
  const twig=DRAGONFLY_PERCH;
  ink.lineStyle(2.1,0x6a5940,.95).lineBetween(twig.x-6,twig.y+9,twig.x,twig.y-5);
  ink.lineStyle(1.25,0x8b7854,.95).lineBetween(twig.x-3,twig.y+3,twig.x-8,twig.y-1);
  ink.fillStyle(0xf3e7bc,.85).fillEllipse(x-8,y-4,16,wing).fillEllipse(x+8,y-4,16,wing)
   .fillEllipse(x-6,y+2,12,wing-1).fillEllipse(x+6,y+2,12,wing-1);
  ink.lineStyle(1,0xa48f67,.95).strokeEllipse(x-8,y-4,16,wing).strokeEllipse(x+8,y-4,16,wing);
  ink.fillStyle(0x325a56).fillEllipse(x,y,4.4,19);
  ink.fillStyle(0x3a8f91).fillEllipse(x,y+2,2.9,11).fillCircle(x,y-8,4.1);
  ink.fillStyle(0xe1c279).fillCircle(x-1.5,y-9,1.1).fillCircle(x+1.5,y-9,1.1);
 }

 snapshot(){return{moorhen:this.moorhen,strider:this.strider,dragonfly:this.dragonfly,riverFloat:this.riverFloat,waterCurrent:this.currents,enabled:this.enabled,draws:this.draws,bucket:this.bucket,butterflies:this.butterflies,workers:this.workers.snapshot(),worldAnchored:true,maxHz:10};}
}
