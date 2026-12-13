import type Phaser from 'phaser';
import {brushContour,commonsShoreContour,riverCenter} from '../art/commons-life.ts';
import {COMMONS_PONDS} from '../game/town-expansion.ts';
import {TILE, type Point} from '../game/world.ts';

type Ground = Phaser.GameObjects.Graphics;

function shape(ground:Ground,points:readonly Point[],color:number,alpha=1){
 ground.fillStyle(color,alpha).beginPath().moveTo(points[0].x,points[0].y);
 for(let i=1;i<points.length;i++)ground.lineTo(points[i].x,points[i].y);
 ground.closePath().fillPath();
}

function riverBank(x:number,side:number,offset:number){
 const lip=29+2.7*Math.sin(x/94+side)+1.25*Math.sin(x/22);
 const edge=riverCenter(x)+side*(lip+offset);
 return {x,y:offset<=0?Math.max(320,Math.min(384,edge)):edge};
}

function riverRibbon(ground:Ground,width:number,offset:number,color:number){
 const samples=Array.from({length:Math.ceil(width/17)+1},(_,i)=>Math.min(i*17,width));
 const north=samples.map(x=>riverBank(x,-1,offset));
 const south=samples.reverse().map(x=>riverBank(x,1,offset));
 shape(ground,[...north,...south],color);
}

function reeds(ground:Ground,x:number,y:number,scale:number,seed:number){
 ground.fillStyle(0x6e8568,.43).fillEllipse(x,y,25*scale,8*scale);
 ground.lineStyle(1.6*scale,seed%2?0x657e59:0x7c895e,.85);
 for(const [bend,height] of [[-6,12],[-2,16],[2,21],[7,14]]){
  ground.lineBetween(x+scale*bend*.35,y,x+bend*scale,y-height*scale);
 }
 if(seed%3===0)ground.fillStyle(0x856b4c,.9).fillEllipse(x+2*scale,y-19*scale,3.5*scale,8*scale);
}

function glint(ground:Ground,x:number,y:number,length:number,color:number,alpha:number){
 ground.lineStyle(1.6,color,alpha).beginPath().moveTo(x,y)
  .lineTo(x+length*.24,y-2).lineTo(x+length*.63,y).lineTo(x+length,y-2).strokePath();
}

function drawRiver(ground:Ground,width:number){
 riverRibbon(ground,width,8,0x9aa783);
 riverRibbon(ground,width,4,0xb0ad88);
 riverRibbon(ground,width,0,0x648e89);
 riverRibbon(ground,width,-5,0x80ada2);
 riverRibbon(ground,width,-12,0x78a79f);
 for(let i=0;i<73;i++){
  const x=12+i*57+(i*11)%14;
  if(x>width-36)break;
  const side=i%3===0?-1:1,{y}=riverBank(x,side,3);
  ground.fillStyle(i%2?0xb8ba97:0x8c9a7e,.8).fillEllipse(x,y,19+i%16,5+i%4);
  if(i%3!==1)reeds(ground,x+4,y-side*2,.65+(i%6)*.055,i);
  glint(ground,x,riverCenter(x)+(i%2?9:-11),18+(i*7)%21,0xc5ded0,.57);
 }
}

function pondEdge(x:number,y:number,w:number,h:number,inset:number,wetland:boolean){
 const coves=wetland?[4,11,5,15]:[10,4,8,3];
 return commonsShoreContour(x,y,w,h,inset).map((p,i)=>{
  const edge=Math.floor(i/12),t=(i%12)/11;
  const bend=coves[edge]*Math.sin(t*Math.PI)**2;
  return {x:p.x+(edge===3?bend:edge===1?-bend:0),y:p.y+(edge===0?bend:edge===2?-bend:0)};
 });
}

function drawPond(ground:Ground,[tx,ty,tw,th]:(typeof COMMONS_PONDS)[number],index:number){
 const [x,y,w,h]=[tx*TILE,ty*TILE,tw*TILE,th*TILE];
 const wetland=index===1;
 const rim=pondEdge(x-9,y-9,w+18,h+18,0,wetland);
 const water=pondEdge(x,y,w,h,2,wetland);
 shape(ground,rim,wetland?0x8d9c72:0xa1aa87);
 shape(ground,water,wetland?0x668e82:0x72a09d);
 shape(ground,pondEdge(x,y,w,h,11,wetland),wetland?0x83ab9b:0x8bb8ad);
 const deep=brushContour(x+w*(wetland?.46:.57),y+h*(wetland?.56:.53),w*(wetland?.32:.36),h*.29,index+3);
 shape(ground,deep,wetland?0x548277:0x6e9f9d,.78);
 shape(ground,brushContour(x+w*.35,y+h*.33,w*.23,h*.11,index+9),0xb3cdb0,.28);
 for(let i=0;i<28;i++){
  const {x:px,y:py}=rim[(i*13)%rim.length];
  if(i%2===0||wetland)reeds(ground,px,py,wetland?.7+(i%6)*.083:.54+(i%6)*.061,i);
  else ground.fillStyle(0xbbbaa3,.84).fillEllipse(px,py,6+i%6,3+i%3);
 }
 for(let i=0;i<12;i++){
  const cx=x+w*(.13+(i*17%19)/28),cy=y+h*(.19+(i*7%21)/36);
  glint(ground,cx,cy,12+i%10,0xd2e2c9,wetland?.48:.58);
 }
 // Wet shelves and broken stone clusters frame the open swimming lanes.
 for(const [a,b,seed] of [[.09,.24,1],[.88,.14,3],[.17,.85,7],[.92,.76,9]]){
  const px=x+w*a,py=y+h*b;
  for(let i=0;i<5;i++){
   const sx=px+Math.cos(seed+i*2.2)*i*5,sy=py+Math.sin(seed+i*2.2)*i*2.8;
   const r=11-i*1.5;
   ground.fillStyle(0x284e48,.32).fillEllipse(sx+1,sy+3,r*2,r);
   ground.fillStyle(i%2?0x829584:0x667d72).fillEllipse(sx,sy,r*2,r*1.16);
   ground.fillStyle(0xb6b997,.82).fillEllipse(sx-1,sy-2,r*1.55,r*.57);
  }
  reeds(ground,px+6,py-3,1.1,seed);
 }
 if(!wetland){
  for(const [a,b] of [[.16,.32],[.77,.76],[.84,.7],[.25,.19]]){
   const u=x+w*a,v=y+h*b;
   ground.fillStyle(0x355f58,.7).fillEllipse(u,v+2,26,12);
   ground.fillStyle(0x709953).fillEllipse(u,v,24,11);
   ground.fillStyle(0x8bb8ad).fillTriangle(u,v,u+12,v-4,u+12,v);
   for(const d of [-1,0,1])ground.fillStyle(d?0xffb9ab:0xffefe2).fillEllipse(u+d*4,v-5,6,d?6:10);
   ground.fillStyle(0xe5a638).fillCircle(u,v-3,2);
  }
 }
 if(wetland){
  for(const [dx,dy,r] of [[.23,.34,9],[.29,.41,8],[.33,.29,6],[.73,.62,9],[.81,.69,6],[.78,.57,7]]){
   const cx=x+dx*w,cy=y+dy*h;
   ground.fillStyle(0x597967,.75).fillEllipse(cx,cy,r*2.3,r);
   ground.fillStyle(0x9aaf79,.94).fillEllipse(cx,cy-2,r*1.8,r*.8);
   ground.lineStyle(1.25,0x5a816f).lineBetween(cx,cy-2,cx+r*.65,cy-5);
  }
 }
}

export function drawTownWater(ground:Ground,width:number){
 drawRiver(ground,width);
 for(const [index,pond] of COMMONS_PONDS.entries())drawPond(ground,pond,index);
}
