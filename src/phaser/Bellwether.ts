import type Phaser from 'phaser';
import {BEACH,onSignalBeach,MARKS,QUAY_FORK,QUAY_ROAD,STEPS,TIDE_MARKS,type Mark} from '../game/quay.ts';
import {TILE} from '../game/world.ts';

import type {GlassProgress} from '../game/salt-glass.ts';
type Scene=Phaser.Scene;
type Label=(x:number,y:number,value:string)=>Phaser.GameObjects.Text;
export function coastPost(scene:Scene,label:Label){
 const x=QUAY_FORK.x+.5,y=QUAY_FORK.y;
 scene.add.image(x*TILE+17,y*TILE+8,'quay-waypost').setOrigin(.5,.94).setDepth(y*TILE);
 return {id:QUAY_ROAD.id,label:label(x,y+1.1,'Bellwether Quay →').setDepth(1200)};
}

// Static scenery and confirmed personal light. Never infer a reading from
// the camera, avatar position or presence of another resident.
export class Bellwether{
 private panes:Phaser.GameObjects.Graphics;
 private glass:Phaser.GameObjects.Image[];
 private lamp:Phaser.GameObjects.Graphics;
 private beam:Phaser.GameObjects.Graphics;
 private surf:Phaser.GameObjects.Graphics;
 readonly signs;
 private marks:Record<Mark,Phaser.GameObjects.Text>;
 private beachLabel:Phaser.GameObjects.Text;
 private lit=false;
 private answer:{bell:Phaser.GameObjects.Image;light:Phaser.GameObjects.Graphics;y:number}[]=[];
 private guest:Phaser.GameObjects.Image;
 private visitUntil=0;
 private rang=-Infinity;
 private last=-1;
 get visitorBounds(){return this.guest.getBounds();}
 get visiting(){return this.guest.visible;}
 visit(until:number){this.visitUntil=until;}
 ring(){this.rang=performance.now();this.last=-1;}
 constructor(scene:Scene,label:Label){
  const at=(id:string,x:number,y:number,depth:number)=>
   scene.add.image(x,y,'quay-'+id).setOrigin(0).setDepth(depth);
  at('strand',0,0,-1000);
  at('flood',0,197,289);
  at('bollard',893,263,382);
  at('shed',372,197,366);
  at('iona',438,309,382);
  this.glass=[at('beach-glass',22,247,294),at('beach-glass',943,322,390)];
  for(const piece of this.glass)piece.setDisplaySize(46,48);
  this.marks={
   wall:label(2.78,7,'Red line').setDepth(293),
   lamp:label(16,7.07,'Iona · lamp shop').setDepth(369),
   rope:label(29.2,8.02,'Mooring'),
  };
  this.beachLabel=label(18.75,15.98,'Signal beach');
  this.signs=[
   ...MARKS.map(mark=>({id:TIDE_MARKS[mark].id,label:this.marks[mark]})),
   {id:BEACH.id,label:this.beachLabel},
   {id:STEPS.id,label:label(16,2.1,'↑ Tide steps')},
   {id:TIDE_MARKS.wall.id,label:label(13,4.93,'← Red line')},
   {id:TIDE_MARKS.rope.id,label:label(19,4.93,'Mooring →')},
  ];
  this.panes=scene.add.graphics().setDepth(367);
  this.beam=scene.add.graphics().setDepth(-970);
  this.beam.fillStyle(0xffeb94,.18).fillTriangle(587,304,612,704,926,704);
  this.beam.fillStyle(0xffffcd,.12).fillTriangle(587,304,695,704,805,704);
  this.lamp=scene.add.graphics().setDepth(368);
  for(const r of [46,32,23,16])this.lamp.fillStyle(0xffd447,.16).fillCircle(587,304,r);
  this.lamp.fillStyle(0xfff5bd).fillRoundedRect(576,294,22,19,3);
  this.lamp.fillStyle(0xffbd47).fillTriangle(579,311,587,297,595,311);
  this.surf=scene.add.graphics().setDepth(-980);
  for(let i=0;i<8;i++){
   const x=57+i*130;
   this.surf.lineStyle(3,0xecffe9,.6).lineBetween(x,577,x+29,576);
   this.surf.lineStyle(2,0xedffdd,.45).lineBetween(x+38,577,x+49,577);
  }
  for(const [i,x] of [512,600,688].entries()){
   const y=i===1?591:578;
   const bell=scene.add.image(x,y,'quay-answer').setDepth(-951);
   const light=scene.add.graphics().setDepth(-950);
   for(const r of [24,16,11])light.fillStyle(0xffda68,.24).fillCircle(0,0,r);
   light.fillStyle(0xfffad3).fillCircle(0,0,6);
   this.answer.push({bell,light,y});
  }
  this.guest=scene.add.image(600,593,'quay-secretary').setOrigin(.5,.82).setDepth(-948).setVisible(false);
  this.paint([]);
 }
 paint(saved:readonly Mark[],glass?:GlassProgress){
  this.glass[0].setVisible(!!glass?.lit&&!glass.amber);
  this.glass[1].setVisible(!!glass?.lit&&!glass.sea);
  this.lit=saved.length===3;
  this.beam.setVisible(this.lit);this.lamp.setVisible(this.lit);
  const titles={wall:'Red line',rope:'Mooring',lamp:'Iona · lamp shop'};
  this.panes.clear();
  MARKS.forEach((key,index)=>{
   const done=saved.includes(key);
   this.marks[key].setText((done?'✓ ':'')+titles[key])
    .setBackgroundColor(done?'#d0ebc5':'#fff1c9');
   const x=511+index*29;
   this.panes.fillStyle(0x3d3631).fillRoundedRect(x,342,23,14,3);
   this.panes.fillStyle(done?0xffdf80:0x465d5c).fillRoundedRect(x+2,344,19,10,2);
  });
 }
 update(ms:number,moving:boolean,serverNow:number,feet:{x:number;y:number},note?: (i:number)=>void){
  const beach=onSignalBeach(feet);
  this.beachLabel.setAlpha(beach?0:1);
  // No duplicate signposts through the lamp beam or clipped fragments
  // behind the home control when looking out to sea.
  for(const {label} of this.signs){
   if(label.y<6*TILE)label.setAlpha(feet.y>10?0:1);
  }
  // At full desktop width the return button can sit on the west
  // reading. Put its label at the foot of the seawall when viewed
  // from the water. Its tap target follows the same Phaser object.
  const wall=this.marks.wall,camera=wall.scene.cameras.main;
  const obstructed=feet.y>11.6&&(7*TILE-camera.worldView.top)*camera.zoom<74;
  const wallY=obstructed?312:7*TILE;
  if(wall.y!==wallY)wall.setY(wallY);
  const age=performance.now()-this.rang;
  const slot=Math.floor(age/580);
  if(this.lit&&slot>=0&&slot<3&&this.last!==slot){
   this.last=slot;note?.(slot);
  }
  const visit=serverNow<this.visitUntil;
  this.guest.setVisible(visit);
  if(visit)this.guest.y=593+(moving?Math.sin(ms/360)*3:0);
  for(let i=0;i<this.answer.length;i++){
   const {bell,light,y}=this.answer[i];
   const hidden=i===1&&visit;
   const dy=moving?Math.sin(ms/530+i*1.9)*3:0;
   bell.setVisible(!hidden).setY(y+dy).setRotation(moving?.048*Math.cos(ms/530+i*1.9):0);
   const on=visit||this.lit&&(!moving||slot>=3||slot===i);
   light.setPosition(bell.x,bell.y-12).setVisible(!hidden&&on)
    .setAlpha(moving&&slot===i?1:.78);
  }
  const phase=moving?Math.sin(ms/1350):0;
  this.surf.setPosition(0,phase*8).setAlpha(.65-.3*phase);
  if(this.lit){
   this.lamp.setAlpha(.94+.06*phase);
   this.beam.setAlpha(.86+.14*phase);
  }
 }
}
