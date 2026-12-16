import {LanternDace} from './LanternDace.ts';
import type {DaceTrail} from '../game/lantern-dace.ts';
import {BankAction} from './BankAction.ts';
import type {BankRun} from '../game/bank-run.ts';
import type {Point} from '../game/world.ts';
import type {Facing} from '../art/kit.ts';
import {crossing} from '../game/moon-mica.ts';
import type Phaser from 'phaser';
import {drawClerk} from '../art/counterclerk.ts';
import {cavern,surround,moonBasin} from '../art/moonstone.ts';
import {lit,type Mirrors} from '../game/moonpool.ts';
import {wayplate} from './Wayplate.ts';

type Ink=Phaser.GameObjects.Graphics;
const ink=0x172437;
function halo(g:Ink,x:number,y:number,r:number,color:number){
 for(let i=10;i>0;i--)g.fillStyle(color,.055).fillCircle(x,y,r*i/10);
}
function rock(g:Ink,x:number,y:number,w:number,h:number,bright=false){
 g.fillStyle(0x0c192b,.55).fillEllipse(x+3,y+4,w+8,15);
 g.fillStyle(ink).fillRoundedRect(x-w/2,y-h,w,h,8);
 g.fillStyle(bright?0x475368:0x303b52).fillRoundedRect(x-w/2+2,y-h+2,w-4,h-5,7);
 g.fillStyle(0x17273c,.58).fillTriangle(x+w/2-2,y-h+6,x+w/2-3,y-4,x-w*.19,y-3);
 g.fillStyle(bright?0x71828a:0x475970).fillEllipse(x,y-h+8,w-5,13);
 g.lineStyle(1.7,0x9ac1be,.46).lineBetween(x-w*.33,y-h+6,x-w*.1,y-h+3).lineBetween(x-w*.1,y-h+3,x+w*.24,y-h+5);
}
function lantern(g:Ink,x:number,y:number){
 g.fillStyle(ink).fillEllipse(x+3,y+2,34,9).fillRoundedRect(x-5,y-30,10,32,2);
 g.fillStyle(0xa36840).fillRect(x-3,y-29,5,29);
 g.fillStyle(ink).fillRoundedRect(x-10,y-46,20,24,4).fillTriangle(x-13,y-44,x,y-56,x+13,y-44);
 g.fillStyle(0xd09a54).fillTriangle(x-10,y-46,x,y-54,x-2,y-46);
 g.fillStyle(0xffbf59).fillRect(x-7,y-42,14,16);
 g.fillStyle(0xffefb2).fillRect(x-5,y-40,8,12);
 g.lineStyle(2,0x916039).lineBetween(x,y-43,x,y-25);
 halo(g,x,y-34,57,0xffbf57);
}
function prism(g:Ink,x:number,y:number,r:number){
 halo(g,x,y-r,2*r,0x48d5cf);
 const face=(color:number,points:number[])=>{
  g.fillStyle(color).beginPath().moveTo(x+r*points[0],y+r*points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(x+r*points[i],y+r*points[i+1]);
  g.closePath().fillPath();
 };
 face(ink,[-.54,-.14,-.55,-1.35,-.08,-2.12,.48,-1.5,.55,-.2,.06,0]);
 face(0x337893,[-.42,-.23,-.43,-1.31,-.06,-1.97,.38,-1.44,.44,-.28,.04,-.11]);
 face(0x5ad1c4,[-.4,-.27,-.42,-1.3,-.05,-1.03,0,-.15]);
 face(0xadffe5,[-.43,-1.32,-.07,-1.95,.37,-1.44,-.04,-1.06]);
 g.lineStyle(1.4,0xeeffe4).lineBetween(x-r*.3,y-r*.56,x-r*.32,y-r*1.18);
}

export class MoonpoolArt{
 private bank:BankAction;
 hitsClasp(point:{x:number;y:number}){return this.bank.hitsClasp(point);}
 private fighting=false;
 private dace=new LanternDace();
 private lastGlint=-1;
 private lastHold=0;
 private light:Ink;
 private shimmer:Ink;
 private elapsed=0;
 private phase=-1;
 private clerk:Phaser.GameObjects.Image;
 private previous='';
 constructor(scene:Phaser.Scene){
  let g=scene.add.graphics().setDepth(-5);
  g.fillStyle(0x101c30).fillRect(-1600,-960,4100,2600);
  g.fillStyle(0x314357).fillRoundedRect(30,32,804,542,76);
  g.fillStyle(0x485965).fillRoundedRect(57,57,750,494,60);
  // Overlapping flagstones. Reflect cool light across the path around the water.
  for(let j=0;j<15;j++)for(let i=0;i<14;i++){
   const x=64+i*51+(j%2)*21,y=65+j*32,k=(i*53+j*23+i*j)%13;
   g.fillStyle(k<5?0x556574:0x65717a,.42).fillRoundedRect(x,y,49,30,5);
   if(k%3===0)g.lineStyle(1.6,0xb0baa6,.3).lineBetween(x+5,y+3,x+19,y+3);
   if(k===2)g.lineStyle(1.5,0x243447,.6).lineBetween(x+19,y,x+24,y+9).lineBetween(x+24,y+9,x+18,y+12);
  }
  const key='moonpool-basalt';
  if(!scene.textures.exists(key)){
   const texture=scene.textures.createCanvas(key,surround.width,surround.height);
   if(texture){cavern(texture.context);texture.refresh();}
  }
  if(scene.textures.exists(key))scene.add.image(surround.x,surround.y,key).setOrigin(0).setDepth(-4.9);
  g=scene.add.graphics().setDepth(-4);
  // Chips, mica and tiny bracket fungi break up the courses at the edges.
  for(let i=0;i<68;i++){
   const x=i%2?68+i*31%67:726+i*47%71,y=131+i*71%296;
   const w=2+i%6;
   g.fillStyle(ink,.42).fillEllipse(x+1,y+2,w+2,w*.66);
   g.fillStyle(i%3?0x788993:0x829787).fillEllipse(x,y,w,w*.61);
  }
  for(const [x,y] of [[96,328],[186,447],[691,464],[506,87],[747,153],[232,101]]){
   for(const side of [-1,0,1]){
    const h=side===0?18:side===1?10:13,u=x+side*10;
    g.fillStyle(0x142237,.4).fillEllipse(u,y+1,14,5);
    g.lineStyle(3,0xecd6a2).lineBetween(u,y,u+side*3,y-h);
    g.fillStyle(ink).fillEllipse(u+side*3,y-h,16,10);
    g.fillStyle(0xd27747).fillEllipse(u+side*3,y-h-1,14,7);
    g.fillStyle(0xffd888).fillEllipse(u+side*3-2,y-h-2,5,2);
   }
  }
  // A stepped basin with a broken lip, reflected moon and submerged shelves.
  for(const [pad,color] of [[10,ink],[7,0x81989c],[3,0x344657],[0,0x142a43]] as const){
   g.fillStyle(color).fillRoundedRect(288-pad,160-pad,288+pad*2,224+pad*2,34);
   g.fillRoundedRect(352-pad,128-pad,160+pad*2,288+pad*2,27);
  }
  const basin='moonpool-basin';
  if(!scene.textures.exists(basin)){
   const texture=scene.textures.createCanvas(basin,288,288);
   if(texture){moonBasin(texture.context);texture.refresh();}
  }
  if(scene.textures.exists(basin))scene.add.image(288,128,basin).setOrigin(0).setDepth(-3.9);
  g=scene.add.graphics().setDepth(-3.8);
  for(const [x,y] of [[296,206],[548,367],[324,366],[532,193],[368,397],[484,150]]){
   rock(g,x,y,41,20,true);prism(g,x,y-5,16);prism(g,x+11,y-4,10);
  }
  // Tidal marks and small rosettes break the straight stone coping.
  for(const side of [-1,1]){
   const x=432+side*143;
   for(let i=0;i<7;i++){
    const y=202+i*23;
    g.lineStyle(2,0x11273b,.88).lineBetween(x,y,x+side*9,y+3);
    g.lineStyle(1,0xb5d5be,.7).lineBetween(x,y+2,x+side*8,y+5);
    if(i%3===1){
     g.fillStyle(ink).fillCircle(x+side*5,y,6);
     g.fillStyle(0xc68a47).fillCircle(x+side*5,y,4);
     g.fillStyle(0xffdc88).fillCircle(x+side*5-1,y-1,2);
    }
   }
   for(let i=0;i<33;i++){
    const y=195+i*4.4,x=432+side*(104+Math.sin(i*.55)*17);
    g.fillStyle(0x79dcc7,.11+i%4*.05).fillEllipse(x,y,4+i%8,2);
   }
  }
  // A glowing seam feeds the west dial. The mount casts a shadow across its plinth.
  rock(g,83,245,40,22,true);prism(g,89,243,19);
  for(const x of [208,656]){
   rock(g,x,286,91,42,true);
   g.fillStyle(0x101d2e,.45).fillEllipse(x+4,250,45,11);
   for(const dx of [-34,34]){
    g.fillStyle(0x233448).fillRoundedRect(x+dx-5,247,10,32,3);
    g.fillStyle(0xb67d45).fillRect(x+dx-3,248,6,29);
    for(const y of [253,271])g.fillStyle(0xffd48b).fillCircle(x+dx,y,2);
   }
   g.fillStyle(ink).fillRoundedRect(x-7,207,14,53,4);
   g.fillStyle(0xcd8542).fillRect(x-4,213,8,45);
   g.fillStyle(ink).fillCircle(x,226,26).fillStyle(0xd8994d).fillCircle(x,226,23);
   g.fillStyle(0xffde98).fillCircle(x,224,20).fillStyle(0x254660).fillCircle(x,225,17);
  }
  for(const [x,y] of [[83,215],[780,383],[297,476],[501,526],[162,125],[562,104]])lantern(g,x,y);
  // Sorting house built into the far wall, with pigeonholes and a brass slot.
  g.fillStyle(0x101626,.46).fillEllipse(661,126,134,24);
  halo(g,657,92,85,0xffbb57);
  g.fillStyle(ink).fillRoundedRect(605,109,102,23,3);
  g.fillStyle(0x806348).fillRect(609,121,94,8);
  g.fillStyle(ink).fillRoundedRect(606,29,100,97,6);
  g.fillStyle(0x875538).fillRect(610,38,92,84);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const x=614+17*i,y=52+18*j;
   g.fillStyle(0x412f35).fillRect(x,y,15,15);
   g.lineStyle(1.2,0xffd28d).lineBetween(x,y+15,x+14,y+15);
   if((i+j)%3){
    g.fillStyle(0xe5c79a).fillRect(x+2,y+5,11,9);
    g.fillStyle(0xffefc0).fillTriangle(x+2,y+5,x+13,y+5,x+7,y+11);
    g.fillStyle(0xbd4335).fillCircle(x+7,y+10,1.7);
   }
  }
  g.fillStyle(ink).fillTriangle(591,50,656,6,721,50);
  g.fillStyle(0x347071).fillTriangle(602,46,656,11,710,46);
  g.lineStyle(3,0xaacaba).lineBetween(596,48,656,9).lineBetween(656,9,716,48);
  for(let i=0;i<3;i++){
   const w=15+i*12;
   g.lineStyle(2,0x163749).lineBetween(656-w,23+i*9,656+w,23+i*9);
   g.lineStyle(1,0x638d80).lineBetween(656-w,25+i*9,656+w,25+i*9);
  }
  g.fillStyle(ink,.5).fillRect(602,50,108,6);
  g.lineStyle(2,0xffce80).lineBetween(600,48,712,48);
  halo(g,656,33,32,0xffc35c);
  g.fillStyle(0x433533).fillCircle(656,33,10);
  g.fillStyle(0xffca77).fillCircle(656,33,7);
  g.fillStyle(0xfff1aa).fillCircle(654,31,3);
  for(const x of [608,693]){
   g.fillStyle(ink).fillRect(x,52,10,71);
   g.fillStyle(0xb67a45).fillRect(x+2,52,6,69);
   g.lineStyle(1,0xe3ac6c).lineBetween(x+3,55,x+3,117);
   g.fillStyle(0xe1ac5d).fillRect(x-2,111,14,6);
  }
  g.fillStyle(ink).fillRoundedRect(630,93,52,24,3);
  g.fillStyle(0xba824c).fillRoundedRect(633,95,46,20,3);
  g.fillStyle(ink).fillRect(638,100,36,6);
  g.lineStyle(3,0xeeca83).lineBetween(638,99,674,99);
  for(let i=0;i<4;i++){
   g.fillStyle(ink).fillRect(391,503+i*10,82,11);
   g.fillStyle(0x98816a).fillRect(393,503+i*10,78,7);
   g.fillStyle(0xe1c294).fillRect(393,503+i*10,78,2);
  }
  g.fillStyle(ink).fillRect(306,411,62,35).fillRect(333,434,7,23);
  g.fillStyle(0xe8cf9a).fillRect(309,414,56,29);
  g.lineStyle(2,0x805437).lineBetween(315,422,357,422).lineBetween(315,428,352,428).lineBetween(315,434,337,434);
  g.fillStyle(0x4a2e32).fillCircle(352,433,6);
  g.fillStyle(0xc14936).fillCircle(352,432,5);
  g.fillStyle(0xffa866).fillCircle(351,430,2);
  g.lineStyle(2,0xffe3a1).lineBetween(311,416,359,416);
  for(const u of [312,361])g.fillStyle(ink).fillCircle(u,418,1.6);
  rock(g,432,62,74,34,true);prism(g,432,62,25);prism(g,410,64,13);prism(g,452,64,16);
  const signs={hidden:()=>this.fighting};
  wayplate(scene,432,26,'Moon mica',false,signs);
  wayplate(scene,208,183,'West mirror',false,signs);wayplate(scene,656,183,'East mirror',false,signs);
  wayplate(scene,656,63,'Dead letter office',false,signs);wayplate(scene,335,393,'Instructions',false,signs);
  wayplate(scene,375,559,'Inkwood ↓',true);
  for(const won of [false,true]){
   const frame=won?'clerk-approved':'clerk-waiting';
   if(scene.textures.exists(frame))continue;
   const tex=scene.textures.createCanvas(frame,360,184);
   if(!tex)continue;
   const c=tex.context;c.lineJoin='round';c.lineCap='round';
   drawClerk(c,180,100,0,1,won?0:4,[]);
   tex.refresh();
  }
  this.bank=new BankAction(scene);
  this.clerk=scene.add.image(432,321,'clerk-waiting').setDepth(-1.5).setScale(.31).setVisible(false);
  this.shimmer=scene.add.graphics().setDepth(-2);
  this.light=scene.add.graphics().setDepth(-1);
 }
 paint(m:Mirrors,delta:number,reduced:boolean,gathered:boolean,clerk:'away'|'waiting'|'approved'='away',run?:BankRun,feet:Point={x:13,y:3},trail?:DaceTrail){
  this.fighting=!!run;
  this.bank.paint(run,feet,reduced,delta);
  const visible=clerk!=='away'&&!run;
  if(this.clerk.visible!==visible){this.clerk.setVisible(visible);this.phase=-1;}
  if(visible&&this.clerk.texture.key!=='clerk-'+clerk)this.clerk.setTexture('clerk-'+clerk);
  if(!reduced)this.elapsed+=Math.min(delta,64);
  const frame=reduced?0:Math.floor(this.elapsed/110);
  const glint=run||!trail?-1:trail.step,hold=trail?Math.floor(trail.held/80):0;
  if(frame!==this.phase||this.lastGlint!==glint||this.lastHold!==hold){
   this.lastGlint=glint;this.lastHold=hold;
   this.phase=frame;
   const g=this.shimmer;
   g.clear();
   if(trail&&!run)this.dace.draw(g,trail,frame,reduced);
   if(visible){
    const u=432+Math.sin(frame*.075)*7;
    this.clerk.setPosition(u,321+Math.sin(frame*.23)*2);
    g.fillStyle(0x0d1b35,.48).fillEllipse(u+3,341,91,13);
    for(let i=0;i<3;i++){
     const n=(frame+i*8)%24;
     g.lineStyle(1.5,0x97efe0,.54-n*.02).strokeEllipse(u,340,82+n*2,16+n*.8);
    }
   }
   for(let i=0;i<17;i++){
    const t=frame*.14+i*1.96;
    const x=349+i*67%159+Math.sin(t)*6,y=186+i*59%159;
    g.lineStyle(1.5,0xc1f2d8,.37+.2*Math.sin(t)).lineBetween(x,y,x+10+5*Math.cos(t),y);
   }
   for(const [x,y,d] of [[361,282,0],[510,324,14],[472,201,26]]){
    const age=(frame+d)%42;
    if(age<22)g.lineStyle(1.5,0x9cead6,.64-age*.028).strokeEllipse(x,y,4+age*1.85,2+age*.64);
   }
  }
  const key=m.west+m.east+gathered;
  if(this.previous===key)return;
  this.previous=key;
  const g=this.light;g.clear();
  const ray=(x:number,y:number,u:number,v:number)=>{
   for(const [size,a] of [[15,.11],[7,.26],[3,.88]] as const)g.lineStyle(size,0xffe89b,a).lineBetween(x,y,u,v);
   halo(g,u,v,22,0xffd067);
  };
  ray(95,225,208,225);
  for(const side of ['west','east'] as const){
   const active=side==='west'||m.west==='east',x=side==='west'?208:656;
   const [dx,dy]={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]}[m[side]];
   if(active)ray(x,225,x+dx*(side==='west'&&dx===1?448:89),225+dy*(lit(m)&&side==='east'?118:74));
   g.fillStyle(active?0xffeaa7:0xa1ccdd).fillCircle(x,225,13);
   g.lineStyle(3,ink).lineBetween(x-dx*7,225-dy*7,x+dx*7,225+dy*7);
   g.fillStyle(ink).fillTriangle(x+dx*10,225+dy*10,x+dx*2-dy*5,225+dy*2+dx*5,x+dx*2+dy*5,225+dy*2-dx*5);
  }
  if(crossing(m)&&!gathered){
   ray(432,225,432,47);halo(g,432,44,50,0x89ffdc);
   g.fillStyle(0xffffc0).fillTriangle(424,46,436,25,440,46);
  }
  if(lit(m)){halo(g,656,103,68,0xffc65d);g.fillStyle(0xffeba5).fillRect(638,100,36,6);}
 }
}

// Stamp keeps a little distance from the resident. The wings hinge separately
// so the satchel and antennae stay steady during each downstroke.
// Fly above trailing pets and swing over the hat rather than across the face.
type FlightSign=Pick<Phaser.GameObjects.Text,'visible'|'alpha'|'x'|'y'|'displayWidth'|'displayHeight'|'originX'|'originY'>;
// Positions and dimensions are in world pixels, including phone sign scaling.
// Allow for the wing tips, the deputy cap and the full idle bob.
export function blockedPerches(x:number,y:number,signs:readonly FlightSign[],facing?:Facing){
 // On the northbound approach the moth rises by 30 px as it crosses
 // the hat. Start the turn before that arc would cut through a label.
 // Keep the clearance on the way out so it cannot dive back through.
 const below=facing?90:22,above=facing==='south'?56:18;
 let blocked=0;
 for(const sign of signs){
  if(!sign.visible||sign.alpha<.5||Math.abs(y-68-sign.y)>150)continue;
  const top=sign.y-sign.displayHeight*sign.originY;
  if(y-68<top-above||y-68>top+sign.displayHeight+below)continue;
  const left=sign.x-sign.displayWidth*sign.originX-18,right=left+sign.displayWidth+36;
  if(x-42>left&&x-42<right)blocked|=1;
  if(x+42>left&&x+42<right)blocked|=2;
  if(blocked===3)break;
 }
 return blocked;
}
// East and west change shoulders. Keep the last side while walking vertically.
export class MothFlight{
 private side=1;
 private target=1;
 private time=0;
 private started=false;
 step(facing:Facing,delta:number,reduced:boolean,blocked=0){
  if(facing==='east')this.target=-1;
  if(facing==='west')this.target=1;
  // If both sides are occupied hold the crest of the normal flight arc.
  const dest=blocked===3?0:blocked===1?1:blocked===2?-1:this.target;
  if(!this.started||reduced||delta>400)this.side=dest;
  else{
   const travel=Math.min(delta,75)/180;
   this.side+=Math.max(-travel,Math.min(travel,dest-this.side));
  }
  this.started=true;
  if(!reduced)this.time+=Math.min(delta,60);
  const lift=reduced?0:Math.sin(this.time*.004)*3;
  return {x:42*this.side,y:-68-30*(1-this.side*this.side)+lift,
   wings:reduced?1:.69+.31*Math.cos(this.time*.023)};
 }
}
// Blend the normal shoulder perch into a short flight. Reversing direction
// mid-flight follows the same arc, including when the resident walks away.
export class ScoutFlight{
 private mix=0;
 private perch={x:0,y:0};
 step(x:number,y:number,target:{x:number;y:number}|null,delta:number,reduced:boolean){
  if(target)this.perch={x:target.x,y:target.y-68};
  const change=Math.min(75,Math.max(0,delta))/650;
  this.mix=reduced||delta>400?(target?1:0):Math.max(0,Math.min(1,this.mix+(target?change:-change)));
  const u=this.mix*this.mix*(3-2*this.mix);
  return {x:x+(this.perch.x-x)*u,y:y+(this.perch.y-y)*u-120*u*(1-u),perched:u===1};
 }
}
export class PostMoth{
 private body:Phaser.GameObjects.Container;
 private wings:Ink;
 private flight=new MothFlight();
 private scout=new ScoutFlight();
 private indicator:Ink;
 private cap:Ink;
 get scouting(){return this.indicator.visible;}
 get perch(){return {x:this.body.x,y:this.body.y};}
 private bag:Ink;
 private finish='';
 constructor(scene:Phaser.Scene,x:number,y:number){
  const glow=scene.add.graphics(),body=scene.add.graphics();
  this.wings=scene.add.graphics();
  this.indicator=scene.add.graphics().setVisible(false);
  this.indicator.fillStyle(ink).fillTriangle(-9,17,9,17,0,28)
   .fillStyle(0xffdc70).fillTriangle(-6,19,6,19,0,25);
  this.bag=scene.add.graphics();
  this.cap=scene.add.graphics().setVisible(false);
  this.cap.fillStyle(ink).fillRoundedRect(-9,-17,18,10,4)
   .fillStyle(0x37718c).fillRoundedRect(-7,-15,14,6,3)
   .fillStyle(0xffcf72).fillRect(-7,-12,14,2)
   .fillStyle(ink).fillEllipse(1,-8,18,4)
   .fillStyle(0xd55e35).fillCircle(0,-13,3).fillStyle(0xffedaf).fillCircle(0,-13,1.5);
  this.body=scene.add.container(x,y,[glow,this.wings,body,this.bag,this.cap,this.indicator]);
  halo(glow,0,0,23,0xffc858);
  for(const side of [-1,1]){
   const w=this.wings;
   w.fillStyle(ink).fillEllipse(side*8,-3,13,14).fillEllipse(side*6,4,10,9);
   w.fillStyle(0xe29b45).fillEllipse(side*8,-3,10,11).fillEllipse(side*6,4,8,7);
   w.fillStyle(0xffea94).fillEllipse(side*9,-5,7,6);
   w.fillStyle(0x633e3a).fillCircle(side*8,-2,1.7);
   body.lineStyle(1.5,ink).lineBetween(0,-4,side*4,-10);
   body.fillStyle(0xffdf81).fillCircle(side*4,-10,1.6);
  }
  body.fillStyle(ink).fillEllipse(0,0,7,16);
  body.fillStyle(0xffd36b).fillEllipse(0,-4,5,5);
  body.fillStyle(ink).fillRect(-6,3,12,9).fillStyle(0xffecc4).fillRect(-5,4,10,7);
  body.lineStyle(1,0x8c543e).lineBetween(-5,4,0,8).lineBetween(0,8,5,4);
 }
 move(x:number,y:number,facing:Facing,delta:number,reduced:boolean,bag:{color:string;trim:string}|null=null,target:{x:number;y:number}|null=null,deputy=false,signs:readonly FlightSign[]=[]){
  if(this.cap.visible!==deputy)this.cap.setVisible(deputy);
  const finish=bag?.color??'';
  if(finish!==this.finish){
   this.finish=finish;this.bag.clear();
   if(bag){
    const leather=parseInt(bag.color.slice(1),16),trim=parseInt(bag.trim.slice(1),16);
    this.bag.fillStyle(ink).fillRoundedRect(-9,2,18,13,3)
      .fillStyle(leather).fillRoundedRect(-7,4,14,9,2)
      .fillStyle(trim).fillTriangle(-7,4,7,4,0,10)
      .fillStyle(ink).fillCircle(0,9,2.6).fillStyle(0xffda6c).fillCircle(0,9,1.5);
   }
  }
  const pose=this.flight.step(facing,delta,reduced,target?0:blockedPerches(x,y,signs,facing));
  const next=this.scout.step(x+pose.x,y+pose.y,target,delta,reduced);
  this.indicator.setVisible(next.perched);
  this.body.setPosition(next.x,next.y).setDepth(Math.max(y,next.y+55)+1);
  this.wings.setScale(pose.wings,1);
 }
 destroy(){this.body.destroy();}
}
