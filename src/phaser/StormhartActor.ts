import type Phaser from 'phaser';
import type {Point} from '../game/world.ts';
import {center,meadowCue,stormStrike,currentCast} from '../art/storm-weather.ts';

// World pixels, facing west. The ring is a gathering spot, not a collision tile.
export function drawHart(g:Phaser.GameObjects.Graphics,ms:number,motion:boolean,player:Point|undefined){
 const cue=meadowCue(performance.now());
 g.clear();
 const cast=currentCast(performance.now());
 if(cue==='none'||cue==='calm'&&(!cast?.won||cast.age>510))return;
 const hit=stormStrike(performance.now()),t=motion?ms/1000:0;
 const recoil=!motion?0:cast?Math.sin(Math.PI*Math.max(0,Math.min(1,(cast.age-280)/340))):hit?Math.sin(hit.progress*Math.PI):0;
 const lunge=motion&&cast&&!cast.won?Math.sin(Math.PI*Math.max(0,Math.min(1,(cast.age-630)/500))):0;
 const gold=cue==='surge',warn=cue==='warning';
 const light=gold?0xffc551:warn?0xffe490:0x83ffea;
 const ink=0x223e48,blue=0x629494,ice=0xc2e2d4,white=0xfff7dc;
 const x=center.x+92+recoil*12-lunge*19+Math.sin(t*.84)*4,y=center.y-5;
 const lift=Math.sin(t*2)*1.6+recoil*4;
 const head=(gold?9:warn?-5:Math.sin(t*1.6)*3)+lunge*12;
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
 g.fillStyle(0x143943,.24).fillEllipse(x,y,93,19);
 const back=-41-lift,neck=-66-lift+head;
 for(const [k,knee,foot,near] of [[-20,-24,-28,0],[22,32,27,0],[-12,-10,-12,1],[29,21,35,1]]){
  const hoof=near&&k<0?Math.max(0,Math.sin(t*2.5))*5:0;
  line(7,ink,1,k,back+10,knee,-16,foot,-2-hoof);
  line(4,near?ice:blue,1,k,back+9,knee,-17,foot,-5-hoof);
  line(4,ink,1,foot+1,-3-hoof,foot-5,-2-hoof);
 }
 fill(ink,29,back+4,51,back-10,45,back+5,30,back+13);
 fill(white,31,back+4,48,back-7,40,back+5);
 fill(ink,-34,neck-5,-16,back-5,26,back-7,39,back+2,35,back+18,21,back+22,-6,back+20,-22,back+27,-33,back+15,-40,neck+7);
 fill(ice,-32,neck,-17,back-3,25,back-5,36,back+3,31,back+15,15,back+18,-9,back+15,-21,back+23,-30,back+12,-37,neck+8);
 fill(blue,-25,back+5,-8,back+8,13,back+13,30,back+6,29,back+15,15,back+18,-6,back+15,-22,back+22);
 fill(white,-38,neck+4,-29,neck+1,-18,back-2,13,back-4,-13,back+3,-22,back+15,-24,back+10,-32,back+16);
 for(const [a,b] of [[4,4],[13,1],[22,5],[28,1]])g.fillStyle(white).fillCircle(x+a,y+back+b,2);
 // Forked crown and ears rotate with the lowered head.
 for(const branch of [[-38,0,-48,-15,-62,-21,-68,-37],[-49,-15,-51,-33,-47,-44],[-62,-21,-74,-22,-81,-30],[-34,0,-25,-17,-9,-28,-5,-42],[-26,-17,-30,-35,-25,-46],[-10,-28,4,-29,12,-39],[-30,-33,-39,-41]]){
  const points=branch.map((v,i)=>i%2?v+neck:v);
  line(11,light,.19,...points);line(6,ink,1,...points);line(3,light,1,...points);
 }
 fill(ink,-45,neck,-25,neck-4,-13,neck-10,-18,neck+1,-28,neck+5,-36,neck+13,-53,neck+19,-60,neck+11);
 fill(white,-43,neck+1,-30,neck-1,-20,neck-6,-28,neck+2,-39,neck+10,-52,neck+16,-56,neck+11);
 fill(blue,-40,neck+10,-29,neck+2,-35,neck+10,-51,neck+17);
 g.fillStyle(ink).fillCircle(x-43,y+neck+6,3).fillCircle(x-56,y+neck+13,3);
 g.fillStyle(light).fillCircle(x-44,y+neck+6,1.6);
 for(let i=0;i<11;i++){
  const u=(t*.34+i*.37)%1;
  g.fillStyle(light,.86*(1-u)).fillCircle(x+Math.sin(i*17+t)*57-12,y-18-u*85,1+i%3*.6);
 }
 if(gold){
  for(const offset of [-50,20])line(3,light,.95,offset,-124,offset-9,-100,offset+2,-103,offset-7,-83);
 }
 if(hit&&motion&&!cast)g.lineStyle(3,white,1-hit.progress).strokeCircle(x,y-42,hit.progress*48);
}
