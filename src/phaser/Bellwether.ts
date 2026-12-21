import type Phaser from 'phaser';
import {MARKS,QUAY_FORK,QUAY_ROAD,STEPS,TIDE_MARKS,type Mark} from '../game/quay.ts';
import {TILE} from '../game/world.ts';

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
 private lamp:Phaser.GameObjects.Graphics;
 private beam:Phaser.GameObjects.Graphics;
 private surf:Phaser.GameObjects.Graphics;
 readonly signs;
 private marks:Record<Mark,Phaser.GameObjects.Text>;
 private lit=false;
 constructor(scene:Scene,label:Label){
  const at=(id:string,x:number,y:number,depth:number)=>
   scene.add.image(x,y,'quay-'+id).setOrigin(0).setDepth(depth);
  at('strand',0,0,-1000);
  at('flood',0,197,289);
  at('bollard',893,263,382);
  at('shed',372,197,366);
  at('iona',438,309,382);
  this.marks={
   wall:label(2.78,6,'Red line'),
   lamp:label(16,7.07,'Iona · lamp shop').setDepth(369),
   rope:label(29.2,8.02,'Mooring'),
  };
  this.signs=[
   ...MARKS.map(mark=>({id:TIDE_MARKS[mark].id,label:this.marks[mark]})),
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
  this.paint([]);
 }
 paint(saved:readonly Mark[]){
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
 update(ms:number,moving:boolean){
  const phase=moving?Math.sin(ms/1350):0;
  this.surf.setPosition(0,phase*8).setAlpha(.65-.3*phase);
  if(this.lit){
   this.lamp.setAlpha(.94+.06*phase);
   this.beam.setAlpha(.86+.14*phase);
  }
 }
}
