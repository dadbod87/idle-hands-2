import {hartParts} from '../art/hart-contact.ts';
import type Phaser from 'phaser';
import type {Point} from '../game/world.ts';
import {meadowCue,stormStrike,currentCast} from '../art/storm-weather.ts';

// The two forehooves land in sequence. The hind pair brace at fixed world
// positions, even while the shoulder recoils. All offsets are presentation only.
export function hartFootwork(age:number,motion:boolean,won:boolean){
 if(!motion||won||age<=630||age>=1200)return {reach:0,near:0,far:0,nearLift:0,farLift:0};
 const ease=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t);
 const step=(t:number)=>ease(t/200)-ease((t-290)/200);
 const near=step(age-630),far=step(age-710);
 return {
  reach:ease((age-630)/250)-ease((age-880)/250),
  near:near*21,far:far*16,
  nearLift:near*(1-near)*36,farLift:far*(1-far)*26
 };
}

// World pixels, facing west. The ring is a gathering spot, not a collision tile.
export function drawHart(g:Phaser.GameObjects.Graphics,ms:number,motion:boolean,hartRest:Point,contacts=0){
 const now=performance.now(),cue=meadowCue(now);
 g.clear();
 const cast=currentCast(now);
 if(cue==='none'||cue==='calm'&&(!cast?.won||cast.age>510))return;
 const hit=stormStrike(now),t=motion?ms/1000:0;
 const reflected=cast?.move==='shelter'&&cast.surge&&cast.dealt>0&&!cast.won;
 const recoil=!motion?0:cast?Math.sin(Math.PI*Math.max(0,Math.min(1,(cast.age-(reflected?1190:280))/340))):hit?Math.sin(hit.progress*Math.PI):0;
 const feet=hartFootwork(cast?.age??0,motion,cast?.won??false),lunge=feet.reach;
 const gold=cue==='surge',warn=cue==='warning';
 const light=gold?0xffc551:warn?0xffe490:0x83ffea;
 const ink=0x223e48,blue=0x629494,ice=0xc2e2d4,white=0xfff7dc;
 const x=hartRest.x+recoil*12-lunge*19+Math.sin(t*.84)*4,y=hartRest.y;
 const lift=Math.sin(t*2)*1.6+recoil*4-lunge*3;
 const head=(gold?9:warn?-5:Math.sin(t*1.6)*3)+lunge*6;
 const line=(width:number,color:number,alpha:number,...a:number[])=>{
  g.lineStyle(width,color,alpha).beginPath().moveTo(x+a[0],y+a[1]);
  for(let i=2;i<a.length;i+=2)g.lineTo(x+a[i],y+a[i+1]);
  g.strokePath();
 };
 const fill=(color:number,...a:number[])=>{
  g.fillStyle(color,1).beginPath().moveTo(x+a[0],y+a[1]);
  for(let i=2;i<a.length;i+=2)g.lineTo(x+a[i],y+a[i+1]);
  g.closePath().fillPath();
 };
 const shift=x-hartRest.x;
 for(let i=0;i<4;i++)g.fillStyle(0x143943,.09).fillEllipse(x+5+i,y+1,104-i*12,24-i*4);
 const back=-41-lift,neck=-66-lift+head;
 for(const [k,knee,foot,near] of [[-20,-24,-28,0],[22,32,27,0],[-12,-10,-12,1],[29,21,35,1]]){
  const front=k<0;
  const reach=front?(near?feet.near:feet.far):0;
  const raised=front?(near?feet.nearLift:feet.farLift):0;
  const hoof=raised+(near&&front&&!cast?Math.max(0,Math.sin(t*2.5))*4:0);
  const u=foot-shift-reach,v=-2-hoof;
  const joint=knee+(u-foot)*.53+(front?1:-1)*hoof*.64;
  const bend=-16-hoof*.7+lift*.25;
  g.fillStyle(ink,.36-hoof*.027).fillEllipse(x+u-2,y,14-hoof*.5,4);
  line(7,ink,1,k,back+10,joint,bend,u,v);
  line(4,near?ice:blue,1,k,back+9,joint,bend-1,u,v-2);
  g.fillStyle(near?white:blue,1).fillEllipse(x+joint-1,y+bend-1,4,5);
  fill(ink,u+3,v-4,u+3,v+2,u-7,v+2,u-5,v-2);
  line(1.6,near?white:ice,1,u-4,v-1,u,v-3);
 }
 const flick=Math.sin(t*3)*3-lunge*7;
 fill(ink,29,back+4,51,back-10+flick,45,back+5,30,back+13);
 fill(white,31,back+4,48,back-7+flick,40,back+5);
 fill(blue,33,back+5,44,back-1+flick*.4,39,back+8);
 fill(ink,-34,neck-5,-16,back-5,26,back-7,39,back+2,35,back+18,21,back+22,-6,back+20,-22,back+27,-33,back+15,-40,neck+7);
 fill(ice,-32,neck,-17,back-3,25,back-5,36,back+3,31,back+15,15,back+18,-9,back+15,-21,back+23,-30,back+12,-37,neck+8);
 fill(blue,-25,back+5,-8,back+8,13,back+13,30,back+6,29,back+15,15,back+18,-6,back+15,-22,back+22);
 fill(white,-38,neck+4,-29,neck+1,-18,back-2,13,back-4,-13,back+3,-22,back+15,-24,back+10,-32,back+16);
 // Layered breast, shoulder and haunch give the moving legs a solid attachment.
 fill(0x42717a,-22,back+16,-9,back+9,15,back+16,32,back+9,29,back+15,15,back+18,-6,back+15,-22,back+22);
 fill(0x93beb5,16,back-2,27,back-3,35,back+4,31,back+11,20,back+15,25,back+7);
 fill(white,-16,back-1,15,back-5,26,back-5,14,back-2);
 fill(0x93beb5,-32,neck+6,-19,back-1,-10,back+2,-20,back+7,-25,back+15,-24,back+5);
 fill(ink,-37,neck+10,-29,back+4,-35,back+16,-32,back+10,-28,back+19,-32,back+17,-39,neck+16);
 fill(white,-37,neck+9,-28,back+2,-31,back+12,-33,back+8,-35,back+12);
 fill(0x658e8c,-32,neck+1,-26,neck+3,-20,neck+13,-25,neck+12,-17,neck+20,-23,neck+18);
 for(const [a,b] of [[4,4],[13,1],[22,5],[28,1]])g.fillStyle(white).fillCircle(x+a,y+back+b,2);
 // A brass bell swings under the collar when the hart changes weight.
 const bellX=-35+lunge*4-recoil*3,bellY=neck+23;
 line(4,ink,1,-37,neck+16,-25,neck+10);
 line(2,0xc7904d,1,-37,neck+16,-25,neck+10);
 line(2,ink,1,-34,neck+15,bellX,bellY);
 g.fillStyle(ink,1).fillCircle(x+bellX,y+bellY,4).fillStyle(0xf2bc64).fillCircle(x+bellX,y+bellY,2.7);
 g.fillStyle(white).fillCircle(x+bellX-1,y+bellY-1,1.25);
 // Forked crown and ears rotate with the lowered head.
 for(const branch of [[-38,0,-48,-15,-62,-21,-68,-37],[-49,-15,-51,-33,-47,-44],[-62,-21,-74,-22,-81,-30],[-34,0,-25,-17,-9,-28,-5,-42],[-26,-17,-30,-35,-25,-46],[-10,-28,4,-29,12,-39],[-30,-33,-39,-41]]){
  const points=branch.map((v,i)=>i%2?v+neck:v);
  line(11,light,.19,...points);line(6,ink,1,...points);line(3,light,1,...points);
  const a=points[points.length-2],b=points[points.length-1];
  g.fillStyle(light,.12).fillCircle(x+a,y+b,6);
  g.fillStyle(white,.94).fillCircle(x+a,y+b,1.7);
 }
 fill(ink,-45,neck,-25,neck-4,-13,neck-10,-18,neck+1,-28,neck+5,-36,neck+13,-53,neck+19,-60,neck+11);
 fill(white,-43,neck+1,-30,neck-1,-20,neck-6,-28,neck+2,-39,neck+10,-52,neck+16,-56,neck+11);
 fill(blue,-40,neck+10,-29,neck+2,-35,neck+10,-51,neck+17);
 fill(0x7bb0ad,-33,neck+1,-18,neck-7,-24,neck,-31,neck+3);
 fill(0x609089,-43,neck+10,-33,neck+5,-40,neck+11,-49,neck+15);
 line(1.6,ink,1,-51,neck+15,-46,neck+13);
 g.fillStyle(ink).fillCircle(x-43,y+neck+6,3).fillCircle(x-56,y+neck+13,3);
 g.fillStyle(light).fillCircle(x-44,y+neck+6,1.6);
 for(let i=0;i<11;i++){
  const u=(t*.34+i*.37)%1;
  g.fillStyle(light,.86*(1-u)).fillCircle(x+Math.sin(i*17+t)*57-12,y-18-u*85,1+i%3*.6);
 }
 if(gold){
  for(const offset of [-50,20])line(3,light,.95,offset,-124,offset-9,-100,offset+2,-103,offset-7,-83);
 }
 // Branch flash, resonating brass and the lightning-shaped coat marking
 // share the colors of Shelter, Echo and Spark. No glyphs over the ground.
 if(contacts&&!cast){
  const glow=.25+.09*Math.sin(t*5);
  if(contacts&hartParts.shelter.bit){
   const a=-34,b=neck-26;
   g.fillStyle(0x79ffd3,glow).fillCircle(x+a,y+b,17);
   line(3,ink,1,a-9,b-6,a,b-10,a+9,b-6,a+7,b+4,a,b+10,a-7,b+4,a-9,b-6);
   fill(0x67e5cf,a-8,b-6,a,b-9,a+8,b-6,a+6,b+3,a,b+9,a-6,b+3);
   fill(white,a,b-8,a-7,b-5,a-5,b+2,a,b+8);
  }
  if(contacts&hartParts.echo.bit){
   g.fillStyle(0xe1a9ff,glow).fillCircle(x+bellX,y+bellY,15);
   for(const side of [-1,1])line(2.5,0xf5d1ff,1,bellX+side*9,bellY-6,bellX+side*12,bellY,bellX+side*9,bellY+6);
   g.fillStyle(ink).fillCircle(x+bellX,y+bellY,7).fillStyle(0xfcc65d).fillCircle(x+bellX,y+bellY,5);
   g.fillStyle(white).fillCircle(x+bellX-2,y+bellY-2,2);
  }
  if(contacts&hartParts.spark.bit){
   g.fillStyle(0xffcd4e,glow).fillCircle(x+16,y+back+2,17);
   line(7,ink,1,19,back-7,10,back+3,21,back+1,13,back+12);
   line(3.6,0xffdc65,1,19,back-7,10,back+3,21,back+1,13,back+12);
  }
 }
 if(hit&&motion&&!cast)g.lineStyle(3,white,1-hit.progress).strokeCircle(x,y-42,hit.progress*48);
}
