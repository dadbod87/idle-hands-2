import {HollowJury} from './HollowJury.ts';
import {HOLLOW_FOE_HEALTH} from '../game/briar-hollow-room.ts';
import {lightLeaves,type MossLight} from './MossLight.ts';
import {hollowCanopy} from './HollowCanopy.ts';
import {hollowAnswer,hollowCount,hollowFooting} from '../art/hollow-count.ts';
import {proofFlight,hollowGait,mosswardBeat,bailiffBeat,counterRecoil,sweepTrail} from '../art/hollow-motion.ts';
import {briarBoundary} from './BriarBoundary.ts';
import {chalkSteps} from './ChalkSteps.ts';
import {chargeLane} from './ChargeLane.ts';
import {hollowFinish} from '../art/hollow-finish.ts';
import {paintMossward,paintFallenMossward} from './Mossward.ts';
import {paintBailiff} from './Bailiff.ts';
import {HitLabel} from './HitLabel.ts';
import {hollowDepth,bailiffRush,combatReadout,contactLabels,confirmedSwing,swingPose} from '../art/combat-readout.ts';
import {SWEEP_HALF_ANGLE,SWEEP_RADIUS,sweepHeading} from '../game/lower-pumpworks.ts';
import {RUSH_RADIUS,canDriveBailiff,canTurnSweep,briarStrikeInReach,counterSteps} from '../game/briar-hollow.ts';
import Phaser from 'phaser';
import {cosmeticStep} from '../art/variety.ts';
import {BRIAR_PRINT_STOP,HOLLOW_WORLD} from '../game/briar-hollow-room.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {TILE,type Point} from '../game/world.ts';

type Foe=BriarPracticeView['field']['foe'];
const pixel=({x,y}:Point)=>({x:(x+.5)*TILE,y:(y+.5)*TILE});
const fireflyAnchors=[
 {x:7.4,y:14.95},{x:8.3,y:15.5},{x:9.1,y:16.5},{x:8.6,y:17.4},
 {x:15.9,y:16},{x:16.8,y:15.45},{x:17.8,y:16.65},{x:18.3,y:15.2},
].map(pixel);

export class BriarHollowArt {
 readonly jury:HollowJury;
 private readonly enemy:Phaser.GameObjects.Graphics;
 private readonly sweep:Phaser.GameObjects.Graphics;
 private readonly petals:Phaser.GameObjects.Graphics;
 private readonly tails:Phaser.GameObjects.Graphics;
 private pulledAt=-Infinity;
 private readonly shoulders:Phaser.GameObjects.Graphics;
 private shove?:{start:number;from:Point};
 private recoilAt=-Infinity;
 private recoilSide=0;
 private readonly footing:Phaser.GameObjects.Graphics;
 private footingKey='';
 private readonly highChalk:Phaser.GameObjects.Graphics;
 private readonly lane:Phaser.GameObjects.Graphics;
 private readonly dust:Phaser.GameObjects.Graphics;
 private dodgedAt=-Infinity;
 private dodgeVisible=false;
 private readonly impact:Phaser.GameObjects.Graphics;
 private hurtAt=-Infinity;
 private readonly stamp:Phaser.GameObjects.Graphics;
 private stampHeading=0;
 private backhand=false;
 private readonly swing:Phaser.GameObjects.Graphics;
 private proof?:{x:number;y:number;start:number};
 private readonly roller=pixel(BRIAR_PRINT_STOP.point);
 private readonly pressMark:Phaser.GameObjects.Graphics;
 private readonly fireflies:Phaser.GameObjects.Graphics;
 private fireflyElapsed=0;
 private lastFireflyFrame=-1;
 private view:Foe|null=null;
 private gaitCycle=0;
 private phase:Foe['phase']|null=null;
 private health=0;
 private previous?:Parameters<typeof combatReadout>[1];
 private readonly residentHit:HitLabel;
 private readonly enemyHit:HitLabel;
 private sequence=0;
 private warningKey='';
 private lastSwing=0;
 private landedAt:number|null=null;
 private counter:ReturnType<typeof hollowAnswer>='none';
 private beat=0;
 private beatsLeft=0;
 private stride=0;
 private look=0;
 constructor(scene:Phaser.Scene){
  this.residentHit=new HitLabel(scene);
  this.enemyHit=new HitLabel(scene);
  this.ground(scene);
  this.thickets(scene);
  this.jury=new HollowJury(scene);
  this.posts(scene);
  this.fireflies=scene.add.graphics().setDepth(-.15).setVisible(false);
  const press=pixel(BRIAR_PRINT_STOP.point);
  const stand=scene.add.graphics().setPosition(press.x,press.y).setDepth(press.y);
  stand.fillStyle(0x414930,.22).fillEllipse(7,5,67,16).fillEllipse(2,3,47,11);
  // The roller sits behind the proof sheet. Keep the crank clear of the reward marker.
  for(const x of [-18,18]){
   stand.fillStyle(0x493629).fillRoundedRect(x-4,-40,8,46,2);
   stand.fillStyle(0xba7944).fillRect(x-2,-38,4,15);
   stand.fillStyle(0xfad383).fillRect(x-2,-38,2,10);
  }
  stand.fillStyle(0x423633).fillRoundedRect(-23,-42,46,11,4);
  stand.fillStyle(0x49605a).fillRoundedRect(-21,-40,42,7,3);
  stand.lineStyle(2,0x94ac93).lineBetween(-17,-39,17,-39);
  stand.lineStyle(4,0x493629).lineBetween(22,-36,27,-36).lineBetween(27,-36,31,-46);
  stand.fillStyle(0x493629).fillCircle(31,-46,5);
  stand.fillStyle(0xd39145).fillCircle(31,-46,3.5);
  stand.fillStyle(0xffe7a3).fillCircle(30,-47,1.6);
  stand.fillStyle(0x906a44,1).fillRoundedRect(-21,-22,42,24,4);
  stand.lineStyle(2,0x5d4932,1).strokeRoundedRect(-21,-22,42,24,4);
  stand.fillStyle(0xd9b888,1).fillRoundedRect(-25,-27,50,11,3);
  stand.lineStyle(2,0x5d4932,1).strokeRoundedRect(-25,-27,50,11,3);
  stand.fillStyle(0xece0b5,1).fillRect(-10,-34,21,10);
  stand.lineStyle(2,0x907d51,1).strokeRect(-10,-34,21,10);
  stand.fillStyle(0x50342b,.52).fillRect(-20,-16,40,4).fillRect(13,-13,7,14);
  stand.lineStyle(2,0xffdf9e).lineBetween(-21,-25,19,-25).lineBetween(-17,-11,-17,-2);
  stand.fillStyle(0x384c37).fillRoundedRect(-9,-12,18,11,2);
  stand.fillStyle(0x91ab66).fillEllipse(0,-7,11,6);
  stand.lineStyle(1,0xffdf9e).lineBetween(-4,-5,4,-9);
  stand.lineStyle(1,0x977259).lineBetween(-6,-31,6,-31).lineBetween(-6,-28,1,-28);
  for(const x of [-20,20]){
   stand.fillStyle(0x573827).fillCircle(x,-21,2.6);
   stand.fillStyle(0xf7ca73).fillCircle(x,-22,1.8);
  }
  // The certificate is an unclaimed proof, not a pickup or a second hit target.
  const sheet=this.pressMark=scene.add.graphics().setDepth(press.y+1).setVisible(false);
  sheet.fillStyle(0x342c2a,.3).fillRoundedRect(-15,-10,34,26,3);
  sheet.fillStyle(0x433127).fillRoundedRect(-17,-12,34,25,3);
  sheet.fillStyle(0xffe5a8).fillRoundedRect(-15,-10,30,21,2);
  sheet.fillStyle(0xfff4c5).fillRect(-14,-9,28,12);
  sheet.lineStyle(1,0xb88445).strokeRect(-13,-8,26,17);
  sheet.fillStyle(0x45644a).beginPath().moveTo(-9,4).lineTo(-7,-2).lineTo(3,-6).lineTo(0,2).closePath().fillPath();
  sheet.lineStyle(1.5,0x91ad59).lineBetween(-10,6,1,-4);
  sheet.fillStyle(0x74332d).fillCircle(9,6,6).fillStyle(0xc74b34).fillCircle(9,5,5);
  sheet.lineStyle(1.6,0xffe0a1).lineBetween(6,5,8,7).lineBetween(8,7,12,3);
  sheet.fillStyle(0x453025).fillTriangle(-6,13,6,13,0,20);
  sheet.fillStyle(0xffce69).fillTriangle(-4,13,4,13,0,17);
  this.footing=scene.add.graphics().setVisible(false);
  this.highChalk=scene.add.graphics().setDepth(495);
  this.lane=scene.add.graphics().setDepth(0);
  this.sweep=scene.add.graphics().setDepth(.1).setVisible(false);
  this.enemy=scene.add.graphics().setVisible(false);
  this.dust=scene.add.graphics().setVisible(false);
  for(const side of [-1,1]){
   this.dust.lineStyle(2,0xccffe1,.95).lineBetween(side*9,3,side*16,1).lineBetween(side*16,1,side*20,-3);
   this.dust.fillStyle(0xffdfa4,.8).fillEllipse(side*12,-5,4,2).fillEllipse(side*22,3,3,2);
  }
  this.impact=scene.add.graphics().setVisible(false);
  this.petals=scene.add.graphics().setVisible(false);
  this.tails=scene.add.graphics().setVisible(false);
  for(const side of [-1,1]){
   const cloth=this.tails;
   // Forked velvet tabs with a gold hem and a brass button.
   cloth.fillStyle(0x352336).beginPath().moveTo(side*16,-17).lineTo(side*36,-19)
    .lineTo(side*51,-7).lineTo(side*42,-7).lineTo(side*45,1).lineTo(side*18,-6).closePath().fillPath();
   cloth.fillStyle(0xad3545).beginPath().moveTo(side*18,-15).lineTo(side*35,-17)
    .lineTo(side*46,-9).lineTo(side*39,-9).lineTo(side*42,-2).lineTo(side*20,-8).closePath().fillPath();
   cloth.lineStyle(2,0xffcf74).lineBetween(side*25,-14,side*35,-15).lineBetween(side*35,-15,side*40,-11);
   cloth.fillStyle(0x41222c).fillCircle(side*21,-12,5).fillStyle(0xf0ae45).fillCircle(side*21,-12,3.5);
   cloth.fillStyle(0xfffaac).fillCircle(side*20,-13,1.5);
  }
  this.shoulders=scene.add.graphics().setVisible(false);
  // Paired brass clasps split away from the shoulders when the guard can break.
  for(const side of [-1,1]){
   const g=this.shoulders;
   for(const width of [7,3]){
    g.lineStyle(width,width===7?0x153632:0x89ffda)
     .lineBetween(side*26,-33,side*34,-25).lineBetween(side*34,-25,side*26,-17);
   }
   g.fillStyle(0x372f28).fillCircle(22*side,-25,5).fillStyle(0xffdc87).fillCircle(22*side,-25,3);
  }
  this.stamp=scene.add.graphics().setVisible(false);
  this.swing=scene.add.graphics().setVisible(false);
 }
 paintFireflies(visible:boolean,motion:boolean,delta:number){
  const wasVisible=this.fireflies.visible;
  if(wasVisible!==visible)this.fireflies.setVisible(visible);
  if(!visible)return;
  if(motion)this.fireflyElapsed+=cosmeticStep(delta);
  const frame=Math.floor(this.fireflyElapsed/100);
  if(wasVisible&&this.lastFireflyFrame===frame)return;
  this.lastFireflyFrame=frame;
  const time=frame/10,ink=this.fireflies;
  ink.clear();
  for(const [index,anchor] of fireflyAnchors.entries()){
   const drift=time*.48+index*1.84;
   const x=anchor.x+9*Math.sin(drift),y=anchor.y+6*Math.cos(drift*.82);
   const glow=.55+.15*Math.sin(time*.8+index*2);
   ink.fillStyle(0xcedc8b,glow*.25).fillCircle(x,y,5.5);
   ink.fillStyle(0xf0efa6,glow).fillCircle(x,y,2);
  }
 }
 get proofState(){return this.proof?'traveling':this.pressMark.visible?'waiting':'empty';}
 atmosphere(){return {fireflies:this.fireflies.visible,frame:this.lastFireflyFrame};}
 private ground(scene:Phaser.Scene){
  const ink=scene.add.graphics().setDepth(-3);
  const width=HOLLOW_WORLD.width*TILE,height=HOLLOW_WORLD.height*TILE;
  // The hills continue behind the playable clearing when a wide camera pulls back.
  ink.fillStyle(0x85966f,1).fillRect(-1650,-950,width+3300,height+1900);
  const unit=(x:number,y:number)=>new Phaser.Math.Vector2(x*TILE,y*TILE);
  const shape=(points:Phaser.Math.Vector2[],color:number,detail=60)=>{
   const outline=new Phaser.Curves.Spline(points).getPoints(detail);
   ink.fillStyle(color,1).fillPoints(outline,true);
  };
  shape([
   unit(10,30),unit(0,28),unit(-3,21),unit(-4,15),unit(-3,10),unit(-1,4),
   unit(2,-.5),unit(11,-1.4),unit(19,-1),unit(26,1.5),unit(28,7),unit(26,13),
   unit(28,19),unit(27,23),unit(20,29),unit(10,30),
  ],0x95a476);
  shape([
   unit(4.8,10),unit(6.6,6),unit(10,3.8),unit(15.6,3.95),unit(20,6.8),
   unit(21,9.8),unit(17.8,12.5),unit(11.5,13.5),unit(6.8,12.5),unit(4.8,10),
  ],0xaab383);
  const scatter=(key:number,axis:number)=>{
   const seed=Math.imul((key+1)^(axis*7099),0x45d9f3b);
   const mixed=Math.imul(seed^(seed>>>16),0x119de1f3);
   return ((mixed^(mixed>>>15))>>>0)/4294967296;
  };
  for(let i=0;i<74;i++){
   const x=(scatter(i,1)*width),y=(scatter(i,2)*height);
   const central=x>7*TILE&&x<19*TILE&&y>5*TILE&&y<13*TILE;
   if(central&&i%3)continue;
   ink.fillStyle(i%2?0x85996d:0xbcc497,.44).fillEllipse(x,y,11+scatter(i,3)*45,7+scatter(i,4)*17);
  }
  const path=new Phaser.Curves.Spline([
   unit(11.0,38),unit(13.6,30),unit(11.0,23.1),unit(11.9,20.8),
   unit(12.85,17.9),unit(12.45,16.1),unit(11.65,15.3),unit(12.65,12.95),
  ]).getPoints(84);
  hollowCanopy(scene,path);
  // Paint the bed in layers so there is one edge and no seam around the bend.
  for(const [color,wide] of [[0x9b926b,37],[0xb3a079,32],[0xc9b888,28]] as const){
   ink.fillStyle(color,1);
   for(const point of path)ink.fillCircle(point.x,point.y,wide);
  }
  for(let i=0;i<20;i++){
   const point=path[62+i]!;
   const x=point.x+(scatter(i,3)-.5)*48,y=point.y+(scatter(i,5)-.5)*17;
   ink.fillStyle(i%3?0xa99570:0xdfca9c,.53).fillEllipse(x,y,2+scatter(i,9)*4,1.8);
  }
  for(const [x,y,tint] of [
   [2.9,5.7,0xb79a67],[4.2,11.2,0x7b976e],[22.4,4.1,0xb79a67],
   [22.1,10.75,0x8f9e6f],[17.8,16.7,0xb69d6b],[8.4,17.7,0x81976d],
   [2.6,17.9,0x8c9a69],[24.2,17.0,0xaaaa70],[2.4,3.2,0x8da579],[23.6,1.8,0x9bae7e],
  ] as const){
   const px=x*TILE,py=y*TILE;
   ink.fillStyle(0x758764,.52).fillEllipse(px,py+2,28,9);
   ink.lineStyle(1.4,0x617b4f,.84).lineBetween(px-6,py,px-10,py-8)
    .lineBetween(px,py+1,px-1,py-13).lineBetween(px+4,py,px+9,py-9);
   ink.fillStyle(tint,.75).fillEllipse(px-10,py-8,7,4).fillEllipse(px+9,py-9,6,3);
  }
 }
 private thickets(scene:Phaser.Scene){
  const sets=[
   {base:0x728568,leaf:0x94a97d,light:0xb9c393,fruit:null},
   {base:0x5a7460,leaf:0x7f9871,light:0xaabd89,fruit:null},
   {base:0x797d53,leaf:0xa4a66f,light:0xc5c587,fruit:0xddbe7c},
   {base:0x697c55,leaf:0x84986e,light:0xaabf82,fruit:0xb36652},
  ] as const;
  for(const [index,[left,top,width,height]] of HOLLOW_WORLD.blocked.entries()){
   const x=(left+width/2)*TILE,y=(top+height/2)*TILE;
   const {base,leaf,light,fruit}=sets[index]!;
   const shrub=scene.add.graphics().setPosition(x,y).setDepth(y+height*TILE*.27);
   shrub.fillStyle(0x5c7051,.47).fillEllipse(0,13,width*TILE-6,height*TILE*.57);
   shrub.lineStyle(3,0x655138,.86).lineBetween(-36,14,-8,-4)
    .lineBetween(39,13,10,-6).lineBetween(-11,15,2,-8);
   const clusters=[[-33,3,25,17],[-20,-7,30,22],[-4,4,30,19],
    [10,-8,31,24],[23,5,33,19],[36,-2,24,19]] as const;
   for(const [i,[cx,cy,w,h]] of clusters.entries()){
    const offset=index%2===0?(i%2)*-3:(1-i%2)*-3;
    shrub.fillStyle(i%2?leaf:base,1).fillEllipse(cx,cy+offset,w,h);
    shrub.lineStyle(1.6,0x536a50,1).strokeEllipse(cx,cy+offset,w,h);
    shrub.fillStyle(0x243e35,.32).fillEllipse(cx+1,cy+offset+4,w*.78,h*.48);
    for(const k of [-1,0,1]){
     const u=cx+k*w*.24,v=cy+offset-3+(k===0?-3:0);
     shrub.fillStyle(i%2?leaf:base).fillEllipse(u,v,w*.43,h*.56);
     shrub.fillStyle(light,.74).fillEllipse(u-1,v-2,5,3);
    }
    shrub.lineStyle(1.35,light,.9).lineBetween(cx-5,cy+offset+2,cx+5,cy+offset-3);
    if(fruit&&i%2===1)shrub.fillStyle(fruit,1).fillCircle(cx+8,cy+offset+2,2.9).fillCircle(cx+11,cy+offset-2,2.2);
   }
  }
 }
 private posts(scene:Phaser.Scene){
  briarBoundary(scene.add.graphics().setDepth(-1));
 }
 private paintEnemy(foe:Foe,counter:ReturnType<typeof hollowAnswer>){
  const ink=this.enemy;
  ink.clear();
  if(foe.phase==='cleared'){
   if(!foe.variant){
    ink.fillStyle(0x4d6048,.32).fillEllipse(0,8,53,18);
    paintBailiff(ink,'cleared',0,0,false,this.beat);
    return;
   }
   paintFallenMossward(ink);
   return;
  }
  if(this.beatsLeft){
   // Keep the release cue next to the bear, above the health bar. Each
   // pair closes in place. No flashing, moving target or color dependency.
   for(const d of [-1,1])for(let i=0;i<this.beatsLeft;i++){
    const x=d*(5+8*i);
    const tip=i===0?7:4;
    ink.lineStyle(5,0x472716).lineBetween(x+3*d,-65-tip,x-1*d,-65).lineBetween(x-d,-65,x+3*d,-65+tip);
    ink.lineStyle(2,i===0?0xffecaf:0xffab73).lineBetween(x+3*d,-65-tip,x-d,-65).lineBetween(x-d,-65,x+3*d,-65+tip);
   }
  }else if(foe.phase==='chase'){
   ink.lineStyle(6,0x3a2518).lineBetween(0,-74,0,-65).fillStyle(0x3a2518).fillCircle(0,-60,3);
   ink.lineStyle(3,0xffc960).lineBetween(0,-74,0,-65).fillStyle(0xffc960).fillCircle(0,-60,1.6);
  }else if(foe.phase==='returning'){
   ink.lineStyle(3,0xb6e3dc).lineBetween(-7,-63,7,-63).lineBetween(-7,-63,-2,-68).lineBetween(-7,-63,-2,-58);
  }
  ink.fillStyle(0x4d6048,.32).fillEllipse(0,8,53,18);
  if(foe.variant==='mossward'){
   paintMossward(ink,foe.phase,this.stride,this.look,this.beat);
  }else{
   paintBailiff(ink,foe.phase,this.stride,this.look,foe.warning?.kind==='sweep',this.beat);
  }
  if(counter!=='none'){
   // Halves of a seal rise into corners. A gold notch accepts an
   // early press. The inlaid diamond means the rod can strike now.
   const ready=counter==='ready',queue=counter==='queue';
   const rise=ready?14:queue?10:counter==='lift'?6:2;
   for(const side of [-1,1]){
    const x=side*33;
    for(const [weight,color] of [[6,0x253634],[3,ready?0x95ffe1:queue?0xffc555:0xe8d4aa]] as const){
     ink.lineStyle(weight,color).lineBetween(side*24,-4,x,-4).lineBetween(x,-4,x,-4-rise);
    }
    if(ready||queue){
     const y=-6-rise;
     ink.fillStyle(0x253634).fillTriangle(x-6,y,x,y-7,x+6,y).fillTriangle(x-6,y,x,y+6,x+6,y);
     ink.fillStyle(ready?0xffffd8:0xffc555).fillTriangle(x-4,y,x,y-4,x+4,y);
     if(ready)ink.fillTriangle(x-4,y,x,y+4,x+4,y);
    }
   }
  }
  const barWidth=39;
  ink.fillStyle(0x534b33,1).fillRoundedRect(-barWidth/2,-55,barWidth,7,2);
  ink.fillStyle(0xd5ad6d,1).fillRect(-barWidth/2+2,-53,(barWidth-4)*foe.health/7,3);
 }
 // Aim at the painted body. Leave the ground under the paws for walking.
 hitsBailiff(point:Point){
  if(!this.enemy.visible)return false;
  const x=point.x-this.enemy.x,y=point.y-this.enemy.y;
  // The Mossward lies low during recovery. Include the shell out to
  // both leaf tips, keeping the ground below the toes walkable.
  if(this.view?.variant)return y<=-5&&(this.petals.visible||this.view.phase==='opening')&&
   (Math.hypot(x/34,(y+22)/24)<=1||this.petals.visible&&Math.hypot(Math.abs(x)-24,y+29)<=21);
  if(this.tails.visible&&this.shoulders.visible&&Math.abs(x)<=54&&y>=-28&&y<=-9)return true;
  return Math.hypot(x/27,(y+28)/22)<=1||
   (this.shoulders.visible&&Math.hypot((Math.abs(x)-29)/13,(y+25)/15)<=1);
 }
 // Inward teeth close on a threatened pair of boots. Open teal
 // brackets track a sidestep even between server updates.
 private paintFooting(foe:Foe,point:Point,now:number,reduced:boolean){
  const state=hollowFooting(foe,point,now),g=this.footing;
  if(state==='none'){
   if(g.visible)g.setVisible(false);
   return;
  }
  const safe=state==='clear',beat=safe||reduced?1:this.beatsLeft;
  const pos=pixel(point);
  g.setVisible(true).setPosition(pos.x,pos.y).setDepth(pos.y-.5);
  const key=state+beat;
  if(key===this.footingKey)return;
  this.footingKey=key;
  const dark=safe?0x113532:0x532721,light=safe?0x89ffda:0xffab52;
  g.clear().fillStyle(dark,.78).fillEllipse(0,0,32,13);
  for(const side of [-1,1]){
   const x=side*(safe?15:10+beat),end=x+side*(safe?-5:6);
   for(const width of [6,3]){
    g.lineStyle(width,width===6?dark:light,1)
     .lineBetween(end,-6,x,0).lineBetween(x,0,end,6);
   }
  }
  g.fillStyle(dark,1).fillCircle(0,10,7);
  g.lineStyle(2.3,light,1);
  if(safe)g.lineBetween(-4,10,-1,13).lineBetween(-1,13,4,7);
  else g.lineBetween(-3,7,3,13).lineBetween(3,7,-3,13);
 }
 paint(value:BriarPracticeView|null,now:number,delta:number,reduced:boolean,printReady:boolean,showSteps=true,traveler?:Point,light?:MossLight,stuck=false){
  this.jury.paint(value,now,reduced);
  if(!printReady){
   if(this.pressMark.visible)this.pressMark.setVisible(false);
   this.proof=undefined;
  }else if(!this.pressMark.visible||this.proof){
   if(!this.pressMark.visible&&!reduced&&value&&value.encounter===this.previous?.encounter&&
      this.phase!=='cleared'&&value.field.foe.phase==='cleared'){
    this.proof={...pixel(value.field.foe.position),start:now};
   }
   const {x,y}=this.roller,from=this.proof;
   const pose=proofFlight(from?now-from.start:Infinity,reduced);
   const left=1-pose.travel;
   this.pressMark.setVisible(true).setRotation(pose.turn).setScale(pose.scale)
    .setPosition(x+((from?.x??x)-x)*left,y-55+((from?.y??y)-y+48)*left-pose.lift);
   if(!left)this.proof=undefined;
  }
  if(!value){
   this.petals.setVisible(false);
   this.shoulders.setVisible(false);this.tails.setVisible(false);this.pulledAt=-Infinity;
   this.shove=undefined;
   this.footing.setVisible(false);
   this.impact.setVisible(false);
   if(this.sweep.visible)this.sweep.setVisible(false);
   if(this.view){this.previous=undefined;this.enemyHit.clear();this.residentHit.clear();this.enemy.setVisible(false);this.dust.setVisible(false);this.swing.setVisible(false);this.stamp.setVisible(false);this.lane.clear();this.highChalk.clear();this.view=null;this.sequence=0;this.warningKey='';}
   return;
  }
  const foe=value.field.foe;
  const beat=foe.variant?mosswardBeat(foe.phase,foe.until-now,reduced):bailiffBeat(foe.phase,now,foe.until-now,reduced);
  const count=hollowCount(foe.warning?.kind,foe.until-now);
  const changed=beat!==this.beat||count!==this.beatsLeft;
  this.beatsLeft=count;
  this.beat=beat;
  if(this.lane.visible!==showSteps){
   this.lane.setVisible(showSteps);this.highChalk.setVisible(showSteps);
  }
  const same=this.previous?.encounter===value.encounter;
  const counter=hollowAnswer(value,now,reduced);
  if(!same||value.sequence>this.sequence){
   const first=!same||!this.view||this.view.variant!==foe.variant;
   if(first){this.hurtAt=-Infinity;this.dodgeVisible=false;this.recoilAt=-Infinity;this.dodgedAt=-Infinity;this.residentHit.clear();this.enemyHit.clear();}
   const snapshot={encounter:value.encounter,sequence:value.sequence,hp:value.field.health,
    enemy:foe.health,warning:foe.phase==='warning',opening:foe.phase==='opening',
    pairStep:value.field.pairStep,chasing:foe.phase==='chase'};
   // A fresh tell supersedes the previous dodge count. Keep actual damage,
   // healing and counter feedback readable for their full lifetime.
   if(this.dodgeVisible&&snapshot.warning&&!this.previous?.warning){
    this.residentHit.clear();
    this.dodgeVisible=false;
   }
   const result=combatReadout(this.previous,snapshot);
   const freshSwing=value.field.effectUntil!==this.lastSwing&&value.field.effectUntil>now;
   if(first||foe.phase!=='opening'||reduced)this.shove=undefined;
   else if(freshSwing&&this.view?.phase==='warning'&&foe.health<this.view.health)
    this.shove={start:now,from:pixel(this.view.position)};
   const contact=freshSwing?confirmedSwing(this.previous,snapshot,briarStrikeInReach(value.field.player,foe.position),
    foe.phase!=='opening'):undefined;
   const pulled=!first&&contact==='hit'&&this.view?.warning?.kind==='sweep'&&!foe.variant;
   if(first)this.pulledAt=-Infinity;
   if(pulled)this.pulledAt=now;
   if(!first&&!reduced&&(contact==='counter'||pulled)&&foe.health>0){
    this.recoilAt=now;
    this.recoilSide=foe.position.x-value.field.player.x;
   }
   if(first||foe.phase!=='cleared'){
    this.landedAt=null;
    this.enemy.setRotation(0).setScale(1);
   }else if(this.phase!=='cleared'&&foe.phase==='cleared'&&!reduced)this.landedAt=now;
   this.previous=snapshot;
   if(result.player||result.enemy||contact){
    const labels=contactLabels(pixel(value.field.player),pixel(foe.position));
    if(result.hurt){
     this.hurtAt=now;
     const at=pixel(traveler??value.field.player);
     this.impact.setPosition(at.x,at.y-18).setDepth(at.y+64);
    }
    if(result.dodge&&!stuck&&!reduced){
     const point=pixel(value.field.player);
     this.dodgedAt=now;
     this.dust.setPosition(point.x,point.y).setDepth(point.y-.1);
    }
    if(result.player){
     this.dodgeVisible=!!result.dodge;
     this.residentHit.show(now,labels.player,stuck&&result.dodge?'Baited!':result.player,result.hurt?'#ff9580':'#96ffcf');
    }
    if(result.enemy)this.enemyHit.show(now,labels.enemy,result.enemy,'#ffdf84');
    else if(contact==='miss'||contact==='guard')
     this.enemyHit.show(now,labels.enemy,contact==='miss'?'Miss':'Guarded','#fff1cf');
   }
   const gait=hollowGait(first?null:this.view,foe,this.gaitCycle,reduced);
   this.gaitCycle=gait.cycle;
   this.view=foe;this.sequence=value.sequence;
   const stride=gait.stride;
   const dx=(foe.warning?.target??value.field.player).x-foe.position.x;
   const look=foe.phase==='returning'||foe.phase==='patrol'?gait.look:
    foe.phase==='cleared'||Math.abs(dx)<.6?0:Math.sign(dx);
   const pose=stride!==this.stride||look!==this.look;
   this.stride=stride;this.look=look;
   if(first||changed||pose||foe.phase!==this.phase||foe.health!==this.health||counter!==this.counter){
    this.phase=foe.phase;this.health=foe.health;this.counter=counter;this.paintEnemy(foe,counter);
   }
   if(first||reduced||foe.phase==='opening'&&!this.shove){
    const {x,y}=pixel(foe.position);
    this.enemy.setPosition(x,y).setDepth(y);
   }
   this.enemy.setVisible(true);
   const key=foe.warning?String(showSteps)+JSON.stringify(foe.warning):'';
   if(this.warningKey!==key){
    this.warningKey=key;this.lane.clear();this.highChalk.clear();
    if(foe.warning){
     const source=pixel(foe.warning.from),target=pixel(foe.warning.target);
     if(foe.warning.kind==='sweep'){
      const heading=sweepHeading(foe.warning.from,foe.warning.target),radius=SWEEP_RADIUS*TILE;
      const start=heading-SWEEP_HALF_ANGLE,end=heading+SWEEP_HALF_ANGLE;
      this.lane.fillStyle(0xb46d44,.54).beginPath().moveTo(source.x,source.y)
       .arc(source.x,source.y,radius,start,end).closePath().fillPath();
      this.lane.lineStyle(3,0xffe0a0,1).beginPath().moveTo(source.x,source.y)
       .arc(source.x,source.y,radius,start,end).closePath().strokePath();
      for(const headingOffset of [-.52,0,.52]){
       const angle=heading+headingOffset;
       this.lane.lineStyle(2,0xffe0a0,.8).lineBetween(source.x+radius*.54*Math.cos(angle),source.y+radius*.54*Math.sin(angle),
        source.x+radius*.91*Math.cos(angle),source.y+radius*.91*Math.sin(angle));
      }
     }else{
      chargeLane(this.lane,source.x,source.y,target.x,target.y,RUSH_RADIUS*TILE);
      for(const d of [.15,.33,.51,.69,.87]){
       this.lane.lineStyle(3,0xf8dc9f,1).lineBetween(source.x+(target.x-source.x)*d,source.y+(target.y-source.y)*d,
        source.x+(target.x-source.x)*(d+.07),source.y+(target.y-source.y)*(d+.07));
      }
     }
     if(showSteps){
      // A close sweep can offer just one mark, directly behind the raised
      // paw. Keep the floor fan below the actors and lift that mark alone.
      const marks=counterSteps(foe.warning);
      const behind=foe.warning.kind==='sweep'&&marks.length===1&&
       marks[0]!.y<foe.warning.from.y&&Math.abs(marks[0]!.x-foe.warning.from.x)<1;
      chalkSteps(behind?this.highChalk:this.lane,marks);
     }
    }
   }
   if(first||this.lastSwing!==value.field.effectUntil){
    this.lastSwing=value.field.effectUntil;
    const from=pixel(value.field.player),to=pixel(foe.position);
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    this.swing.clear().setPosition(from.x,from.y-9).setDepth(Math.max(from.y,to.y)+2);
    const solid=contact==='hit'||contact==='counter';
    this.backhand=solid&&foe.phase==='cleared'&&!value.field.rematch&&!foe.variant;
    const radius=solid?Math.max(19,Math.min(47,Math.hypot(to.x-from.x,to.y-from.y)-8)):19;
    const color=this.backhand?0xffcb54:contact==='counter'?0x98ffdb:solid?0xffdf82:0xc5cfc8;
    // A tiny brass seal on the practice rod. The print flashes only on
    // contact. Cache the ink once per swing, including a guarded attempt.
    this.stampHeading=angle;
    const tip=Math.min(32,radius);
    const seal=this.stamp.clear();
    seal.lineStyle(7,0x382c2f).lineBetween(6,0,tip,0);
    seal.lineStyle(4,0xae5931).lineBetween(6,0,tip,0);
    seal.lineStyle(1.5,0xffda82).lineBetween(7,-1,tip,-1);
    seal.fillStyle(0x34252a).fillCircle(10,0,5).fillStyle(0xc5783c).fillCircle(10,0,3.6);
    seal.fillStyle(0xffdc93).fillCircle(10,-1,2);
    seal.fillStyle(0x322933).fillRoundedRect(tip-5,-7,10,14,3);
    seal.fillStyle(0xebaa4b).fillRoundedRect(tip-3,-5,6,10,2);
    seal.fillStyle(solid?color:0x75483a).fillRect(tip,-4,3,8);
    if(solid){
     seal.fillStyle(color,.22).fillCircle(tip+3,0,11);
     seal.fillStyle(0xfffee2).fillTriangle(tip-1,0,tip+5,-3,tip+14,0).fillTriangle(tip-1,0,tip+5,3,tip+14,0);
    }
    this.swing.lineStyle(solid?6:3,0x392f2a,.65).beginPath().arc(0,0,radius,angle-.68,angle+.6).strokePath();
    this.swing.lineStyle(solid?4:2,color,.96).beginPath().arc(0,0,radius,angle-.64,angle+.54).strokePath();
    if(solid){
     this.swing.lineStyle(2,0xfff1be,.9).beginPath().arc(0,0,radius-5,angle-.42,angle+.46).strokePath();
     for(const d of [-.48,0,.48]){
      const a=angle+d-.45;
      this.swing.lineStyle(2,color,1).lineBetween(Math.cos(a)*(radius+3),Math.sin(a)*(radius+3),
       Math.cos(a)*(radius+9),Math.sin(a)*(radius+9));
     }
    }
   }
  }else if(changed||counter!==this.counter){
   // Local cooldown boundaries can fall between two authoritative snapshots.
   this.counter=counter;
   this.paintEnemy(foe,counter);
  }
  const dustAge=(now-this.dodgedAt)/260;
  if(!reduced&&dustAge>=0&&dustAge<1){
   this.dust.setVisible(true).setScale(.58+.78*dustAge).setAlpha(1-dustAge*dustAge);
  }else if(this.dust.visible)this.dust.setVisible(false);
  this.residentHit.paint(now,reduced);this.enemyHit.paint(now,reduced);
  if(!reduced&&foe.warning?.kind==='lunge'&&foe.until-now<=210){
   const from=pixel(foe.warning.from),to=pixel(foe.warning.target);
   const amount=bailiffRush(foe.until-now);
   const x=from.x+(to.x-from.x)*amount,y=from.y+(to.y-from.y)*amount;
   this.enemy.setPosition(x,y).setDepth(y);
  }else if(!reduced&&foe.phase!=='opening'){
   const target=pixel(foe.position),fraction=Math.min(1,delta/105);
   const x=Phaser.Math.Linear(this.enemy.x,target.x,fraction),y=Phaser.Math.Linear(this.enemy.y,target.y,fraction);
   if(x!==this.enemy.x||y!==this.enemy.y)this.enemy.setPosition(x,y).setDepth(y);
  }
  if(this.shove){
   const {start,from}=this.shove,end=pixel(foe.position);
   const t=reduced?1:Phaser.Math.Clamp((now-start)/230,0,1);
   const x=end.x+(from.x-end.x)*(1-t)**3,y=end.y+(from.y-end.y)*(1-t)**3;
   this.enemy.setPosition(x,y-Math.sin(t*Math.PI)*9).setDepth(y);
   if(t>=1)this.shove=undefined;
  }
  const field=value.field;
  const drive=field.health>0&&now>=(field.readyAt??0)&&canDriveBailiff(field.player,foe,now,!!field.rematch||!!field.pairStep);
  const turn=field.health>0&&now>=(field.readyAt??0)&&canTurnSweep(field.player,foe,now,!!field.rematch&&!field.pairStep);
  const tailAge=now-this.pulledAt;
  if(turn||tailAge<240||field.rematch&&!field.pairStep&&!foe.variant&&foe.warning?.kind==='sweep'){
   const stretch=reduced?0:tailAge<240?Math.sin(Math.PI*tailAge/240)*.32:Math.sin(now*.014)*.055;
   this.tails.setVisible(true).setPosition(this.enemy.x,this.enemy.y-9).setDepth(this.enemy.y+1)
    .setScale((turn?1.08:1)+stretch,1).setAlpha(tailAge<240&&!reduced?1-tailAge/240:1);
  }else if(this.tails.visible)this.tails.setVisible(false);
  if(drive||turn)this.shoulders.setVisible(true).setPosition(this.enemy.x,this.enemy.y).setDepth(this.enemy.y+2);
  else if(this.shoulders.visible)this.shoulders.setVisible(false);
  this.paintFooting(foe,traveler??value.field.player,now,reduced);
  const feet=pixel(traveler??value.field.player);
  const layer=hollowDepth(this.enemy.x,this.enemy.y,feet.x,feet.y,foe.phase==='cleared');
  if(this.enemy.depth!==layer.depth)this.enemy.setDepth(layer.depth);
  if(this.enemy.alpha!==layer.alpha)this.enemy.setAlpha(layer.alpha);
  const age=(now-this.hurtAt)/350;
  if(age>=0&&age<1){
   const burst=this.impact.clear().setVisible(true);
   const fade=1-age*age;
   for(const side of [-1,1]){
    for(let i=-1;i<=1;i++){
     const x=side*(20+(reduced?0:age*16)),y=i*13-(reduced?0:10*Math.sin(age*Math.PI));
     const length=side*(i?8:12);
     burst.lineStyle(6,0x452b31,fade).lineBetween(x,y,x+length,y+i*8);
     burst.lineStyle(3,i?0xff8c54:0xffe49c,fade).lineBetween(x,y,x+length,y+i*8);
    }
   }
  }else if(this.impact.visible)this.impact.setVisible(false);
  const wave=foe.warning?.kind==='sweep'?sweepTrail(foe.until-now,reduced):null;
  if(wave&&foe.warning){
   const anchor=pixel(foe.warning.from),heading=sweepHeading(foe.warning.from,foe.warning.target);
   const ink=this.sweep.clear().setVisible(true).setPosition(anchor.x,anchor.y).setRotation(heading).setAlpha(wave.alpha);
   const color=foe.variant?0xdbf79b:0xffedbc;
   for(let i=0;i<3;i++){
    const radius=SWEEP_RADIUS*TILE*(.63+i*.13);
    ink.lineStyle(5,0x4d3321,.52).beginPath().arc(0,0,radius,wave.tail,wave.tip).strokePath();
    ink.lineStyle(2,color,.94).beginPath().arc(0,0,radius,wave.tail,wave.tip).strokePath();
    if(foe.variant)ink.fillStyle(color,.96).fillEllipse(Math.cos(wave.tip)*radius,Math.sin(wave.tip)*radius,8,4);
   }
  }else if(this.sweep.visible)this.sweep.setVisible(false);
  if(this.recoilAt!==-Infinity&&foe.phase!=='cleared'){
   const age=now-this.recoilAt;
   const {turn,dip}=counterRecoil(age,this.recoilSide,reduced);
   this.enemy.setRotation(turn).setScale(1+dip*.6,1-dip);
   if(reduced||age>=185)this.recoilAt=-Infinity;
  }
  if(this.landedAt!==null){
   const moss=!!foe.variant;
   const f=hollowFinish(now-this.landedAt,moss,reduced);
   const ink=this.enemy,{x,y}=pixel(foe.position);
   ink.clear().setPosition(x,y-f.lift).setDepth(y).setRotation(f.tilt).setScale(1+.09*f.dip,1-.24*f.dip);
   if(f.fallen)this.paintEnemy(foe,'none');
   else if(moss)paintMossward(ink,'opening',0,0);
   else paintBailiff(ink,'opening',0,0);
   if(f.done)this.landedAt=null;
   else for(let i=0;i<6;i++){
    const side=i%2?1:-1;
    const u=side*(7+(20+3*i)*f.distance),v=-4-(16+i*5)*f.scatter;
    ink.fillStyle(moss?[0xbddd67,0xedaa44,0x548040][i%3]:0xffedbc,f.scatter);
    if(moss)ink.fillEllipse(u,v,8,4);
    else{
     ink.fillRect(u-3,v-4,6,8);
     ink.lineStyle(1,0x864c31,f.scatter).lineBetween(u-2,v-1,u+2,v-1);
    }
   }
  }
  const refracting=lightLeaves(this.petals,light,now,reduced,foe.variant==='mossward'&&foe.phase==='warning'&&foe.health===HOLLOW_FOE_HEALTH,this.enemy,feet);
  const pose=refracting?null:swingPose(value.field.effectUntil-now,reduced,this.backhand);
  if(pose){
   const heading=this.stampHeading+pose.turn;
   // Draw a backswing behind the head rather than across the face.
   this.stamp.setPosition(feet.x,feet.y-14).setDepth(feet.y+(Math.sin(heading)<-.65?-.2:3))
    .setRotation(heading).setScale(pose.scale).setAlpha(pose.alpha);
   this.swing.setPosition(feet.x,feet.y-14).setRotation(pose.turn).setScale(pose.scale).setAlpha(pose.alpha);
  }
  if(this.stamp.visible!==!!pose)this.stamp.setVisible(!!pose);
  const showSwing=!!pose;
  if(this.swing.visible!==showSwing)this.swing.setVisible(showSwing);
 }
}
