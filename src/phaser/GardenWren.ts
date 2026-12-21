import type Phaser from 'phaser';
import {ALLOTMENT_BED_FEET} from '../art/allotment.ts';

const key='garden-wren-';
const ink='#372a31';
function frame(scene:Phaser.Scene,i:number){
 if(scene.textures.exists(key+i))return;
 const t=scene.textures.createCanvas(key+i,144,144);
 if(!t)return;
 const c=t.context;
 c.scale(2,2);c.translate(36,53);
 c.lineWidth=1.8;c.lineCap='round';c.lineJoin='round';
 function path(d:string,fill:string|CanvasGradient,edge=true){
  const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
  if(edge){c.strokeStyle=ink;c.stroke(p);}
 }
 function spot(x:number,y:number,r:number,color:string){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
 }
 const flying=i>=2;
 // Perched feet grip the timber. Tuck them against the belly in flight.
 c.strokeStyle=ink;
 c.stroke(new Path2D(flying?'M-3 -7L-6 -4H-1M5 -8L3 -5H7':'M-5 -8L-3 0H1M6 -8L7 0H11'));
 path('M-8 -11Q-21 -12 -30 -29L-23 -27L-25 -31L-8 -22Z','#734038');
 path('M-21 -26L-8 -19L-11 -15Z','#ec9a46',false);
 const wash=c.createLinearGradient(-7,-34,8,-5);
 wash.addColorStop(0,'#ffc265');wash.addColorStop(.46,'#b66035');wash.addColorStop(1,'#6a3534');
 path('M-19 -15Q-17 -25 -4 -25Q3 -40 17 -32Q24 -28 20 -19Q18 -7 6 -5Q-12 -3 -19 -15Z',wash);
 path('M-5 -7Q0 -11 2 -20Q12 -16 20 -22Q16 -4 -5 -7Z','#ffdfa0',false);
 path('M18 -26L29 -23L19 -21Z','#ffb33c');
 path('M2 -29Q10 -35 19 -29L5 -26Z','#fff2bf',false);
 spot(13,-26,3.7,ink);
 if(i===1){spot(13,-26,4,'#d48547');c.stroke(new Path2D('M10 -26Q13 -23 16 -26'));}
 else spot(14,-27,1.35,'#fffbe0');
 // One thread from the red nest liner, tied at the nape.
 path('M-3 -24Q5 -16 17 -18L15 -14Q3 -12 -6 -21L-17 -26L-13 -29Z','#c53b3b');
 path('M-3 -22Q4 -16 13 -16L7 -15Z','#ff9471',false);
 c.save();c.translate(0,-17);
 c.rotate([0,.09,.45,1.06,.15,-.7][i]);
 path('M2 0Q-4 -11 -20 1Q-11 9 -4 7Q2 6 2 0Z','#894538');
 path('M-16 0Q-8 -6 -2 -2L-8 0L-5 2L-14 2Z','#f6ae57',false);
 path('M-13 3L-4 4L-10 5Z','#ffe5a7',false);
 c.restore();
 t.refresh();
}

export class GardenWren{
 private bird:Phaser.GameObjects.Image;
 private shadow:Phaser.GameObjects.Ellipse;
 private start={x:0,y:0};
 private target={x:0,y:0};
 private elapsed=0;
 private span=0;
 private ready=false;
 private facing=1;
 bed=-1;
 constructor(scene:Phaser.Scene){
  for(let i=0;i<6;i++)frame(scene,i);
  this.bird=scene.add.image(0,0,key+0).setOrigin(.5,53/72).setScale(.38).setDepth(370);
  this.shadow=scene.add.ellipse(0,0,24,6,0x241c25,.4).setDepth(369);
 }
 settle(bed:number,ready:boolean){
  if(this.bed===bed&&this.ready===ready)return;
  const perch=ALLOTMENT_BED_FEET[bed];
  const destination={x:perch.x+(ready?-33:0),y:perch.y-(ready?129:154)};
  this.start=this.bed<0?destination:{x:this.bird.x,y:this.bird.y};
  this.span=this.bed<0?0:Math.max(350,Math.abs(destination.x-this.start.x)*3.2);
  this.elapsed=0;this.target=destination;this.ready=ready;this.bed=bed;
 }
 update(time:number,dt:number,moving:boolean,playerX:number){
  this.elapsed=moving?Math.min(this.span,this.elapsed+Math.min(65,dt)):this.span;
  const u=this.span?this.elapsed/this.span:1,t=u*u*(3-2*u);
  const lift=Math.sin(u*Math.PI),airborne=u<1;
  const x=this.start.x+(this.target.x-this.start.x)*t;
  const y=this.start.y+(this.target.y-this.start.y)*t;
  const look=airborne?this.target.x-this.start.x:playerX-x;
  if(Math.abs(look)>9)this.facing=Math.sign(look);
  const i=airborne?2+Math.floor(this.elapsed/64)%4:moving&&time%3050<150?1:0;
  if(this.bird.texture.key!==key+i)this.bird.setTexture(key+i);
  this.bird.setFlipX(this.facing<0).setPosition(x,y-45*lift+(moving&&!airborne?Math.sin(time/320)*.65:0));
  this.shadow.setPosition(x+2,y+1).setAlpha(1-lift);
 }
 destroy(){this.bird.destroy();this.shadow.destroy();}
}
