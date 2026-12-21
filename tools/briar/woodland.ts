import type Phaser from 'phaser';
import {TILE} from '../../src/game/world.ts';

type Ink=Phaser.GameObjects.Graphics;

// Framing for the fixed Solo view only. Leave the town's walkable paths intact.
export const treeLine=[
 [4,2,1.2],[7,2.2,.81],[9,2.4,1.07],[10.8,1.9,.76],[12.6,1.6,1.1],
 [15.3,1.85,.74],[17.5,2.3,1.1],[19.3,2.65,.88],[22,2.2,1.3],
 [2.4,5.6,1.3],[4.5,5.1,1.18],[6.35,4.15,.88],[20.7,4.3,.84],[22.9,5.6,1.2],[25,6.2,1.28],
 [1,9,1.14],[3.35,8.1,1.03],[5.3,8.5,.78],[22.2,8.45,.93],[24.6,9.7,1.28],
 [1.5,12.4,1.41],[3.3,11.54,1.1],[5.15,11.85,.82],[21.9,12.2,.88],[24,13.2,1.16],[26,12.8,1.34],
 [3.2,15.2,1.25],[23.8,16.2,1.38],[5,18.9,1.3],[6.85,20,1.06],[8.6,20,.7],
 [17.65,20.1,.8],[19.5,19.7,.98],[21.75,19,1.26],
] as const;

function fir(ink:Ink,x:number,y:number,k:number,i:number){
 const dark=0x374d40,shade=i%2?0x405f50:0x4a6651;
 const mid=i%2?0x5a7c5a:0x6b8457,light=i%3?0x92a667:0xb1ad65;
 ink.fillStyle(0x354e41,.26).fillEllipse(x+7*k,y+3*k,83*k,26*k);
 ink.fillStyle(0x483a2b).fillRoundedRect(x-7*k,y-35*k,14*k,39*k,3);
 ink.fillStyle(0x906344).fillRoundedRect(x-5*k,y-32*k,7*k,33*k,2);
 ink.lineStyle(2*k,0xd79d55,.8).lineBetween(x-3*k,y-3*k,x-3*k,y-17*k);
 for(let layer=0;layer<3;layer++){
  const w=(36-6*layer)*k,base=y-(15+21*layer)*k;
  const top=base-(layer===2?45:51)*k;
  const tip=x+((i%3)-1)*3*k;
  const branch=(lift:number,fill:number)=>{
   const b=base-lift*k;
   ink.fillStyle(fill).beginPath().moveTo(tip,top)
    .lineTo(x+w*.73,b-16*k).lineTo(x+w*.58,b-15*k)
    .lineTo(x+w,b-1*k).lineTo(x+w*.44,b-4*k)
    .lineTo(x+w*.51,b+1*k).lineTo(x+w*.06,b-2*k)
    .lineTo(x-w*.12,b+5*k).lineTo(x-w*.42,b-3*k)
    .lineTo(x-w*.62,b).lineTo(x-w*.57,b-5*k)
    .lineTo(x-w,b-2*k).lineTo(x-w*.56,b-16*k)
    .lineTo(x-w*.72,b-15*k).closePath().fillPath();
  };
  branch(-2,dark);branch(1,shade);branch(6,mid);
  ink.fillStyle(light,.77).fillTriangle(tip,top,x-w*.76,base-12*k,x-w*.24,base-18*k);
  ink.fillStyle(shade,.65).fillTriangle(tip,top,x+w*.08,base-9*k,x+w*.8,base-10*k);
  ink.lineStyle(1.5*k,0xe9d78c,.63).lineBetween(x-w*.36,base-14*k,x-w*.49,base-10*k);
 }
}

function mushrooms(ink:Ink,x:number,y:number){
 ink.fillStyle(0x3f4b36,.32).fillEllipse(x,y+2,35,8);
 for(const [dx,dy,k] of [[-7,0,1],[6,3,.74],[11,-4,.55]] as const){
  ink.fillStyle(0xe9d298).fillRoundedRect(x+dx-3*k,y+dy-12*k,6*k,13*k,2);
  ink.fillStyle(0x704130).fillEllipse(x+dx,y+dy-10*k,17*k,8*k);
  ink.fillStyle(0xc85d36).fillEllipse(x+dx,y+dy-12*k,16*k,9*k);
  ink.fillStyle(0xffdf95).fillCircle(x+dx-3*k,y+dy-13*k,1.5*k).fillCircle(x+dx+2*k,y+dy-11*k,k);
 }
}
export function woodland(scene:Phaser.Scene){
 const ink=scene.add.graphics().setDepth(-2.5);
 for(const [i,[u,v,k]] of treeLine.entries())fir(ink,u*TILE,v*TILE,k,i);
 for(const [x,y] of [[6,5],[20.9,8],[6,12.1],[21,13],[15,2.9],[9,17.4],[18.7,17.25]] as const)
  mushrooms(ink,x*TILE,y*TILE);
}
