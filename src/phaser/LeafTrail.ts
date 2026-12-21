import type Phaser from 'phaser';
import {TILE,routeTo,type Point} from '../game/world.ts';
import {TRAIL_ART} from '../art/trail.ts';
import type {TrailInk} from '../game/leaf-binding.ts';

const {trailhead,lookout,'old-sign':post}=TRAIL_ART.landmarks;
const targets={stump:trailhead.point,post:post.point,home:{x:9,y:24},leaf:lookout.point,
 fox:trailhead.point,owl:post.point,snail:trailhead.point};

// Print on the ground once per clue. Leaving the path never shifts the
// evidence under the player's feet. Re-entering starts at the new doorway.
export class LeafTrail{
 readonly kind:TrailInk;
 private readonly marks:Phaser.GameObjects.Graphics;
 private readonly light:Phaser.GameObjects.Graphics;
 private readonly book:Phaser.GameObjects.Graphics;
 private readonly dots:Point[]=[];
 constructor(scene:Phaser.Scene,kind:TrailInk,start:Point){
  this.kind=kind;
  const book=this.book=scene.add.graphics().setVisible(false);
  book.fillStyle(0x2d2422).fillRoundedRect(-9,-7,18,15,3);
  book.fillStyle(0xecc995).fillRoundedRect(-7,-4,14,10,1);
  book.fillStyle(0x1d5046).fillRoundedRect(-8,-6,16,10,2);
  book.lineStyle(1,0xc59c51).strokeRect(-6,-5,12,8);
  book.lineStyle(2,0xffdb80).lineBetween(-4,-3,0,1).lineBetween(0,1,4,-3)
   .lineBetween(4,1,0,-3).lineBetween(0,-3,-4,1);
  book.fillStyle(0xb3422c).fillRect(3,5,2,4);
  const g=this.marks=scene.add.graphics().setDepth(-20);
  this.light=scene.add.graphics().setDepth(-19).setVisible(false);
  this.light.fillStyle(0xffda7b,.2).fillCircle(0,0,10).fillStyle(0xffedb4,.6).fillCircle(0,0,4);
  let from=start,offset=.88;
  for(const to of routeTo('trail',start,targets[kind])){
   const length=Math.hypot(to.x-from.x,to.y-from.y);
   if(!length)continue;
   const dx=(to.x-from.x)/length,dy=(to.y-from.y)/length;
   for(;offset<length;offset+=1.13){
    const side=this.dots.length%2?1:-1;
    const x=(from.x+.5+dx*offset)*TILE-dy*side*4,y=(from.y+.5+dy*offset)*TILE+dx*side*4;
    if(Math.hypot(x-(targets[kind].x+.5)*TILE,y-(targets[kind].y+.5)*TILE)<22)continue;
    this.dots.push({x,y});
    g.save().translateCanvas(x,y).rotateCanvas(Math.atan2(dy,dx));
    if(kind==='fox'){
     g.fillStyle(0xffedb4,.86).fillCircle(-2,0,5.5);
     g.fillStyle(0x483320).fillCircle(-2,0,3.7);
     for(const i of [-1,0,1])g.fillCircle(i?2:4,i*4,1.9);
    }else if(kind==='snail'){
     for(const w of [5,2])g.lineStyle(w,w===5?0x385654:0xd4fffa).beginPath().moveTo(-9,2).lineTo(-3,-1).lineTo(4,-1).lineTo(8,-3).strokePath();
     g.fillStyle(0xffffff).fillCircle(5,-2,1.4);
    }else{
     const feather=kind==='owl';
     g.fillStyle(0x514124).beginPath().moveTo(-6,0).lineTo(-1,-5).lineTo(9,-1).lineTo(2,4).lineTo(-4,4).closePath().fillPath();
     g.fillStyle(feather?0xfaf3da:0xf5bd4f).beginPath().moveTo(-4,0).lineTo(0,-3).lineTo(7,-1).lineTo(1,2).lineTo(-3,2).closePath().fillPath();
     g.lineStyle(1.5,0x5d4327).lineBetween(-9,2,4,-1);
     if(feather)g.lineBetween(0,0,3,3).lineBetween(-3,0,0,4);
    }
    g.restore();
   }
   from=to;offset-=length;
  }
 }
 update(ms:number,motion:boolean){
  const beat=ms/390,index=Math.floor(beat)%(this.dots.length+3),dot=this.dots[index];
  if(!motion||!dot){if(this.light.visible)this.light.setVisible(false);return;}
  this.light.setVisible(true).setPosition(dot.x,dot.y).setAlpha(Math.sin(Math.PI*(beat%1)));
 }
 carry(x:number,y:number,side:number,sway:number,available:boolean){
  this.book.setVisible(available);
  if(available)this.book.setPosition(x+side*17,y-22+sway).setRotation(.14*side+sway*.06).setDepth(y+2);
 }
 destroy(){this.book.destroy();this.marks.destroy();this.light.destroy();}
}
