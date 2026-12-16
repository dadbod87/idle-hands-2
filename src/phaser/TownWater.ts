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
 riverRibbon(ground,width,5,0xbcaa7e);
 riverRibbon(ground,width,2,0x624f43);
 riverRibbon(ground,width,0,0x507e78);
 riverRibbon(ground,width,-3,0xb1dacf);
 riverRibbon(ground,width,-5,0x488988);
 riverRibbon(ground,width,-9,0x387b80);
 riverRibbon(ground,width,-16,0x2d6977);
 for(let i=0;i<105;i++){
  const x=11+37*i, y=riverCenter(x)+Math.sin(i*2)*9;
  ground.fillStyle(i%3?0x9ac5ae:0x173d5b,.15).fillEllipse(x,y,21+i*13%58,4+i%7);
 }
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

// Keep the central wildlife lane open. Contact shadows and a small wake
// make the flowers sit on the same water as the moving birds.
function pondLily(g:Ground,x:number,y:number,wild:boolean){
 const petal=wild?0xffedcf:0xffbcac;
 g.lineStyle(1.4,0xa9e9cc,.47).strokeEllipse(x,y+2,43,13);
 for(const [u,v,r] of [[-10,-4,8],[11,0,9],[0,4,12]]){
  const a=x+u,b=y+v;
  g.fillStyle(0x123940,.67).fillEllipse(a+1,b+2,r*2+2,r+2);
  g.fillStyle(0x396358).fillEllipse(a,b,r*2,r);
  g.fillStyle(u?0x78a75c:0x94b765).fillEllipse(a,b-1,r*1.9,r*.82);
  g.fillStyle(0xc4d782,.85).fillEllipse(a-2,b-2,r,1.7);
  g.fillStyle(0x2d635b).fillTriangle(a,b,a+r,b-3,a+r,b+1);
 }
 g.fillStyle(0x29443e,.62).fillEllipse(x,y,21,8);
 for(const d of [-1,1]){
  g.fillStyle(0xa75151).fillTriangle(x,y+1,x+d*12,y-7,x+d*4,y);
  g.fillStyle(petal).fillTriangle(x,y,x+d*11,y-8,x+d*4,y-6);
 }
 g.fillStyle(0xd68069).fillEllipse(x,y-5,10,11);
 g.fillStyle(0xfff5d4).fillEllipse(x,y-7,7,10);
 g.fillStyle(0xfab34d).fillEllipse(x,y-4,8,5);
 g.fillStyle(0xffffa2).fillEllipse(x-1,y-5,4,2);
}
function pavilionReflection(g:Ground,x:number,y:number){
 // The western lantern stands above the shallow shelf. Break the eave
 // into narrow horizontal bands so the reflection dissolves into the ripples.
 for(let i=0;i<13;i++){
  const shift=Math.sin(i*1.64)*3.2;
  const v=y+3*i;
  g.fillStyle(0x102e37,.42-i*.028).fillEllipse(x+shift-8,v,61-i*2,4);
  g.fillStyle(i%3?0xffc868:0xffef9b,.74-i*.05).fillEllipse(x+shift,v,16-i*.7,2.2);
 }
}
function drawPond(ground:Ground,[tx,ty,tw,th]:(typeof COMMONS_PONDS)[number],index:number){
 const [x,y,w,h]=[tx*TILE,ty*TILE,tw*TILE,th*TILE];
 const wetland=index===1;
 const rim=pondEdge(x-9,y-9,w+18,h+18,0,wetland);
 const water=pondEdge(x,y,w,h,2,wetland);
 shape(ground,rim,wetland?0x8d9c72:0xa1aa87);
 shape(ground,pondEdge(x-5,y-5,w+10,h+10,0,wetland),0xc3af81);
 shape(ground,pondEdge(x-2,y-2,w+4,h+4,0,wetland),0x634f41);
 shape(ground,water,wetland?0x437268:0x457b7c);
 shape(ground,pondEdge(x,y,w,h,6,wetland),wetland?0x97be9d:0xa4d1c6);
 shape(ground,pondEdge(x,y,w,h,11,wetland),wetland?0x538679:0x468887);
 for(let i=0;i<7;i++){
  shape(ground,pondEdge(x,y,w,h,14+i*4,wetland),wetland?0x144645:0x154965,.14);
 }
 const deep=brushContour(x+w*(wetland?.46:.57),y+h*(wetland?.56:.53),w*(wetland?.32:.36),h*.29,index+3);
 shape(ground,deep,wetland?0x204d45:0x173e5c,.24);
 shape(ground,brushContour(x+w*.35,y+h*.33,w*.23,h*.11,index+9),0xb3cdb0,.12);
 for(let i=0;i<33;i++){
  const u=x+w*(.15+(i*19%37)/53),v=y+h*(.18+(i*11%41)/63);
  ground.fillStyle(i%3?0x95d4ca:0x0b3845,.12).fillEllipse(u,v,15+(i*7)%50,4+i%6);
 }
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
   const rock=[[-1,-.16],[-.4,-.6],[.5,-.53],[1,.1],[.56,.58],[-.6,.48]];
   shape(ground,rock.map(([u,v])=>({x:sx+r*u,y:sy+r*v})),0x3b4e45);
   shape(ground,rock.map(([u,v])=>({x:sx+r*u*.85,y:sy+r*v*.8-.6})),i%2?0x79867e:0x77746a);
   shape(ground,rock.slice(0,4).map(([u,v])=>({x:sx+r*u*.84,y:sy+r*v*.8-.6})),0xb7b7a0);
  }
  reeds(ground,px+6,py-3,1.1,seed);
 }
 if(!wetland){
  for(const [a,b] of [[.16,.32],[.77,.76],[.88,.65],[.27,.17]])pondLily(ground,x+w*a,y+h*b,false);
 }else{
  pavilionReflection(ground,x+w-32,y+50);
  for(const [a,b] of [[.2,.22],[.72,.84],[.81,.26]])pondLily(ground,x+w*a,y+h*b,true);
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

// One complete river and one complete surface per pond. Keep the bank
// and all its overlapping washes together. The extra margin includes
// reeds, shelf shadows, glints and a tile of lead before the shore.
export function townWaterLayers(scene:Phaser.Scene,width:number,depth:number){
 const layer=(left:number,top:number,right:number,bottom:number,paint:(ink:Ground)=>void)=>{
  const ink=scene.add.graphics().setDepth(depth);
  const visible=ink.willRender;
  let painted=false;
  ink.willRender=function(camera){
   const view=camera.worldView;
   if(view.bottom<top||view.top>bottom||view.right<left||view.left>right||!visible.call(this,camera))return false;
   if(!painted){
    paint(ink);
    painted=true;
   }
   return true;
  };
 };
 // The moving current has its own clock. Only the fixed ink is culled.
 layer(-96,352-112,width+96,352+112,g=>drawRiver(g,width));
 for(const [index,pond] of COMMONS_PONDS.entries()){
  const [x,y,w,h]=pond;
  layer(x*TILE-96,y*TILE-96,(x+w)*TILE+96,(y+h)*TILE+96,g=>drawPond(g,pond,index));
 }
}
