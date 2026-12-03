import {briarStrikeInReach} from '../game/briar-hollow.ts';
import Phaser from 'phaser';
import {BRIAR_PRINT_STOP,HOLLOW_POSTS,HOLLOW_WORLD} from '../game/briar-hollow-room.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {TILE,type Point} from '../game/world.ts';

type Foe=BriarPracticeView['field']['foe'];
const pixel=({x,y}:Point)=>({x:(x+.5)*TILE,y:(y+.5)*TILE});

export class BriarHollowArt {
 private readonly enemy:Phaser.GameObjects.Graphics;
 private readonly lane:Phaser.GameObjects.Graphics;
 private readonly swing:Phaser.GameObjects.Graphics;
 private readonly pressMark:Phaser.GameObjects.Graphics;
 private view:Foe|null=null;
 private phase:Foe['phase']|null=null;
 private health=0;
 private sequence=0;
 private warningKey='';
 private lastSwing=0;
 private counter=false;
 constructor(scene:Phaser.Scene){
  const ground=scene.add.graphics().setDepth(-3);
  ground.fillStyle(0xa6b58a,1).fillRect(0,0,HOLLOW_WORLD.width*TILE,HOLLOW_WORLD.height*TILE);
  for(let i=0;i<45;i++){
   const x=21+i*193%(HOLLOW_WORLD.width*TILE-42),y=16+i*143%(HOLLOW_WORLD.height*TILE-32);
   ground.fillStyle(i%2?0xb3c394:0x9cab7c,1).fillEllipse(x,y,34+i%4*13,19+i%3*3);
   ground.lineStyle(1.5,0x80956b,.8).beginPath().moveTo(x-4,y+2).lineTo(x,y-5).lineTo(x+4,y+2).strokePath();
  }
  ground.fillStyle(0x9bac75,1).fillEllipse(13.1*TILE,8.55*TILE,14.25*TILE,9.6*TILE);
  const trail=new Phaser.Curves.Spline([
   new Phaser.Math.Vector2(12.75*TILE,19.5*TILE),new Phaser.Math.Vector2(12.85*TILE,16.6*TILE),
   new Phaser.Math.Vector2(11.75*TILE,15.1*TILE),new Phaser.Math.Vector2(12.7*TILE,12.85*TILE),
  ]).getPoints(42);
  for(const point of trail)ground.fillStyle(0xb9a67b,1).fillCircle(point.x,point.y,35);
  for(const [i,point] of trail.entries())ground.fillStyle(0xd1c192,1).fillCircle(point.x,point.y,Math.min(31,22+i*.3));
  for(const [x,y] of [[2.5,5.7],[4.2,11.2],[22.4,4.1],[22.1,10.75],[17.4,16.8],[8.4,17.7]]){
   ground.fillStyle(0x839469,1).fillEllipse(x*TILE,y*TILE,25,8);
   ground.lineStyle(1.6,0x667d54,.86).lineBetween(x*TILE-4,y*TILE+1,x*TILE-8,y*TILE-8)
    .lineBetween(x*TILE,y*TILE+1,x*TILE+1,y*TILE-12).lineBetween(x*TILE+4,y*TILE+1,x*TILE+10,y*TILE-8);
  }
  for(const [left,top,width,height] of HOLLOW_WORLD.blocked){
   const x=(left+width/2)*TILE,y=(top+height/2)*TILE;
   const brush=scene.add.graphics().setPosition(x,y).setDepth(y+height*TILE/2);
   brush.fillStyle(0x687652,.56).fillEllipse(0,12,width*TILE,height*TILE*.9);
   for(let i=0;i<4;i++){
    const sx=(i-1.5)*.61*TILE,sy=(i%2)*-7;
    brush.fillStyle(i%2?0x8da27d:0x77946d,1).fillEllipse(sx,sy,48,57);
    brush.lineStyle(2.2,0x526b4d,1).strokeEllipse(sx,sy,48,57);
    brush.lineStyle(2,0xa7b988,.8).lineBetween(sx-14,sy-4,sx+12,sy-14);
   }
  }
  this.posts(scene);
  const press=pixel(BRIAR_PRINT_STOP.point);
  const stand=scene.add.graphics().setPosition(press.x,press.y).setDepth(press.y);
  stand.fillStyle(0x687652,.38).fillEllipse(0,4,52,12);
  stand.fillStyle(0x906a44,1).fillRoundedRect(-21,-22,42,24,4);
  stand.lineStyle(2,0x5d4932,1).strokeRoundedRect(-21,-22,42,24,4);
  stand.fillStyle(0xd9b888,1).fillRoundedRect(-25,-27,50,11,3);
  stand.lineStyle(2,0x5d4932,1).strokeRoundedRect(-25,-27,50,11,3);
  stand.fillStyle(0xece0b5,1).fillRect(-10,-34,21,10);
  stand.lineStyle(2,0x907d51,1).strokeRect(-10,-34,21,10);
  this.pressMark=scene.add.graphics().setPosition(press.x,press.y-43).setDepth(press.y+1).setVisible(false);
  this.pressMark.fillStyle(0xf2cb7d,1).fillTriangle(-7,-7,7,-7,0,0);
  this.pressMark.lineStyle(2,0x705435,1).strokeTriangle(-7,-7,7,-7,0,0);
  this.lane=scene.add.graphics().setDepth(0);
  this.enemy=scene.add.graphics().setVisible(false);
  this.swing=scene.add.graphics().setVisible(false);
 }
 private posts(scene:Phaser.Scene){
  const {left,right,y}=HOLLOW_POSTS;
  const row=(y+.5)*TILE,x=(left+.5)*TILE,end=(right+.5)*TILE;
  const marks=scene.add.graphics().setDepth(-1);
  marks.lineStyle(3,0x8b6a41,1);
  for(let offset=x+5;offset<end;offset+=18)marks.lineBetween(offset,row,Math.min(end,offset+7),row);
  for(const x of [left+.5,10.1,16.6,right+.5]){
   marks.fillStyle(0xaf8f5b,1).fillRoundedRect(x*TILE-5,row-16,10,25,3);
   marks.lineStyle(2,0x665137,1).strokeRoundedRect(x*TILE-5,row-16,10,25,3);
  }
 }
 private paintEnemy(foe:Foe,counter:boolean){
  const ink=this.enemy;
  ink.clear();
  if(foe.phase==='cleared'){
   ink.fillStyle(0x789259,1).fillEllipse(-10,0,17,9).fillEllipse(8,-5,20,10).fillEllipse(2,7,15,8);
   ink.lineStyle(2,0x576d43,.9).lineBetween(-15,1,0,-2).lineBetween(0,1,15,-5);
   return;
  }
  const warning=foe.phase==='warning',open=foe.phase==='opening';
  const coat=warning?0xba7a4b:0x815f42;
  ink.fillStyle(0x4d6048,.32).fillEllipse(0,8,53,18);
  for(const side of [-1,1]){
   ink.lineStyle(4,0x534230,1).lineBetween(side*14,-10,side*22,6);
   ink.fillStyle(0x8b744e,1).fillCircle(side*18,-30,8);
   ink.lineStyle(2.5,0x4f402d,1).strokeCircle(side*18,-30,8);
  }
  ink.fillStyle(coat,1).fillEllipse(0,-12,53,warning?31:39);
  ink.lineStyle(2.6,0x483c2c,1).strokeEllipse(0,-12,53,warning?31:39);
  ink.fillStyle(open?0xe1b06b:0xb6965b,1).fillEllipse(0,-10,26,25);
  ink.lineStyle(2,0x5e4c33,1).strokeEllipse(0,-10,26,25);
  ink.fillStyle(0x333328,1).fillCircle(-6,-14,2.4).fillCircle(6,-14,2.4);
  ink.lineStyle(2,0x61482e,1).lineBetween(-4,-6,4,-6);
  if(counter){
   // The paired corners show reachable counter space without hiding the feet.
   for(const side of [-1,1]){
    ink.lineStyle(5,0x38503c,1).lineBetween(side*25,-4,side*32,-4).lineBetween(side*32,-4,side*32,-14);
    ink.lineStyle(2,0xffefbf,1).lineBetween(side*25,-4,side*32,-4).lineBetween(side*32,-4,side*32,-14);
   }
  }
  const barWidth=39;
  ink.fillStyle(0x534b33,1).fillRoundedRect(-barWidth/2,-46,barWidth,7,2);
  ink.fillStyle(0xd5ad6d,1).fillRect(-barWidth/2+2,-44,(barWidth-4)*foe.health/7,3);
 }
 paint(value:BriarPracticeView|null,now:number,delta:number,reduced:boolean,printReady:boolean){
  if(this.pressMark.visible!==printReady)this.pressMark.setVisible(printReady);
  if(!value){
   if(this.view){this.enemy.setVisible(false);this.swing.setVisible(false);this.lane.clear();this.view=null;this.sequence=0;this.warningKey='';}
   return;
  }
  const foe=value.field.foe;
  if(value.sequence!==this.sequence){
   const first=!this.view;
   this.view=foe;this.sequence=value.sequence;
   const counter=foe.phase==='opening'&&value.field.health>0&&briarStrikeInReach(value.field.player,foe.position);
   if(first||foe.phase!==this.phase||foe.health!==this.health||counter!==this.counter){
    this.phase=foe.phase;this.health=foe.health;this.counter=counter;this.paintEnemy(foe,counter);
   }
   if(first||reduced||foe.phase==='opening'){
    const {x,y}=pixel(foe.position);
    this.enemy.setPosition(x,y).setDepth(y);
   }
   this.enemy.setVisible(true);
   const key=foe.warning?JSON.stringify(foe.warning):'';
   if(this.warningKey!==key){
    this.warningKey=key;this.lane.clear();
    if(foe.warning){
     const source=pixel(foe.warning.from),target=pixel(foe.warning.target);
     this.lane.lineStyle(1.4*TILE,0xaf6748,.64).lineBetween(source.x,source.y,target.x,target.y);
     const offsets=[.15,.33,.51,.69,.87];
     for(const d of offsets){
      this.lane.lineStyle(3,0xf8dc9f,1).lineBetween(source.x+(target.x-source.x)*d,source.y+(target.y-source.y)*d,
       source.x+(target.x-source.x)*(d+.07),source.y+(target.y-source.y)*(d+.07));
     }
    }
   }
   if(this.lastSwing!==value.field.effectUntil){
    this.lastSwing=value.field.effectUntil;
    const from=pixel(value.field.player),to=pixel(foe.position);
    const angle=Math.atan2(to.y-from.y,to.x-from.x);
    this.swing.clear().setPosition(from.x,from.y).setDepth(from.y+2);
    this.swing.lineStyle(4,0xefd495,1).beginPath().arc(0,0,19,angle-.55,angle+.55).strokePath();
   }
  }
  if(!reduced&&foe.phase!=='opening'){
   const target=pixel(foe.position),fraction=Math.min(1,delta/105);
   const x=Phaser.Math.Linear(this.enemy.x,target.x,fraction),y=Phaser.Math.Linear(this.enemy.y,target.y,fraction);
   if(x!==this.enemy.x||y!==this.enemy.y)this.enemy.setPosition(x,y).setDepth(y);
  }
  const showSwing=value.field.effectUntil>now;
  if(this.swing.visible!==showSwing)this.swing.setVisible(showSwing);
 }
}
