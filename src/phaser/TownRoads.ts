import {orchardOrigin,orchardLane,paving,picnicGreens} from '../art/orchard-walk.ts';
import type Phaser from 'phaser';
import {LODGING_FRONT} from '../game/lodging.ts';
import {COMMONS_PATHS} from '../game/town-expansion.ts';
import {TOWN_PEOPLE} from '../game/town-people.ts';
import {TILE, type Point} from '../game/world.ts';

type RoadBox = readonly [left: number, top: number, width: number, height: number];
type Track = {width: number; points: Point[]};

function box([x,y,w,h]:RoadBox):RoadBox {
 return [x*TILE,y*TILE,w*TILE,h*TILE];
}

function track(width:number,steps:readonly (readonly [number,number])[]):Track {
 return {width,points:steps.map(([x,y])=>({x:x*TILE,y:y*TILE}))};
}

const [west,south,main,spine,orchard,orchardLink,,east,riverwalk]=COMMONS_PATHS;
export const plaza=[448,704,736,224] as const;
// The street follows the square's grid, but the bridge is 48 px east.
const bridge=[736,544,96,544] as const;
const street=box(main);
const paved=[plaza,street];
const broad=[...paved,bridge,...[south,spine,orchardLink,east,riverwalk].map(box)];
const clerk=TOWN_PEOPLE[0].point;
const tracks=[
 track(96,[[24.5,18.5],[24.6,17.2],[25.05,16.05],[25.65,15],[25.95,14.2],[26,13.5]]),
 track(53,[[LODGING_FRONT.x+.5,LODGING_FRONT.y+.5],[11.8,23.65],[14.7,24.5],[clerk.x+.5,clerk.y+.5]]),
 track(30,[[25.4,31.4],[26.4,32.4],[26.4,35.4],[27.4,36.5],[30.5,36.5],[30.5,35.8]]),
 track(55,[[24.5,32.5],[22.6,35.05],[22.4,39],[west[0]+1.5,west[1]+2.8],[25.9,61],[25.3,70],[25.5,80.5]]),
 track(82,[[47.5,45.5],[55,45.7],[63,45.17],[69.5,45.45],[78,45.12],[89,45.62],
  [96.5,45.38],[104,45.5],[110.5,45.76],[115.6,45.5]]),
];

function drawTrack(ground:Phaser.GameObjects.Graphics,{width,points}:Track,inset:number,color:number){
 const radius=(width-inset*2)/2;
 ground.lineStyle(radius*2,color);
 for(let i=1;i<points.length;i++){
  ground.lineBetween(points[i-1].x,points[i-1].y,points[i].x,points[i].y);
 }
 for(const {x,y} of points)ground.fillCircle(x,y,radius);
}

function inRoundedBox(px:number,py:number,[left,top,width,height]:RoadBox,margin:number){
 const radius=24-margin;
 const x=Math.max(left+24,Math.min(left+width-24,px));
 const y=Math.max(top+24,Math.min(top+height-24,py));
 return (px-x)**2+(py-y)**2<=radius**2;
}

function trackDistanceSquared(px:number,py:number,{points}:Track){
 let distance=Infinity;
 for(let i=1;i<points.length;i++){
  const from=points[i-1],to=points[i],dx=to.x-from.x,dy=to.y-from.y;
  const t=Math.min(1,Math.max(0,((px-from.x)*dx+(py-from.y)*dy)/(dx*dx+dy*dy)));
  distance=Math.min(distance,(px-from.x-t*dx)**2+(py-from.y-t*dy)**2);
 }
 return distance;
}

type Ink=Phaser.GameObjects.Graphics;
type Section=(left:number,top:number,right:number,bottom:number,paint:(ink:Ink)=>void)=>void;

const lanes=tracks.map(path=>{
 const xs=path.points.map(p=>p.x),ys=path.points.map(p=>p.y);
 const pad=path.width/2+3;
 return {path,left:Math.min(...xs)-pad,right:Math.max(...xs)+pad,
  top:Math.min(...ys)-pad,bottom:Math.max(...ys)+pad};
});

export function drawTownRoads(ground:Ink,hasSeal=false,
 detail:(x:number,y:number)=>Ink=()=>ground,section:Section=(_l,_t,_r,_b,paint)=>paint(ground)){
 // Keep each track whole, including all round joins. The three passes
 // stay in paint order even when a distant road first comes into view.
 for(const [inset,color] of [[0,0x918662],[2,0xb3a07b],[4,0xd2bf9a]]){
  for(const [x,y,w,h] of broad){
   section(x-2,y-2,x+w+2,y+h+2,g=>g.fillStyle(color).fillRoundedRect(x+inset,y+inset,w-inset*2,h-inset*2,24-inset));
  }
  for(const {path,left,top,right,bottom} of lanes){
   section(left,top,right,bottom,g=>drawTrack(g.fillStyle(color),path,inset,color));
  }
 }
 // Stone is individual worn setts over the same approach surface. Gaps between
 // them get wider toward the market turnoffs so there is no hard material edge.
 for(const [line,[left,top,width,height]] of paved.entries()){
  if(line===0&&hasSeal)continue;
  for(let y=top+21,row=0;y<top+height-14;y+=16,row++){
   for(let x=left+20+(row%2)*12,col=0;x<left+width-12;x+=25,col++){
    if(line===1&&x<plaza[0]+plaza[2]+8)continue;
    const seed=(row*31+col*43+line*13)%101;
    if(!inRoundedBox(x,y,paved[line],13))continue;
    const towardEnd=line===1?Math.min(1,(left+width-x)/320):1;
    if(seed>92*towardEnd)continue;
    const sx=x-9+seed%5,sy=y-6+(seed*3)%5,w=15+seed%7,h=7+seed%3;
    const tone=[0xb6a281,0xd3c19e,0xe9d6ae,0xc3b08e,0xe1cfaa][seed%5]!;
    // A narrow lip on worn edges gives the sun a direction without
    // turning every paving stone into an outlined obstacle.
    const ink=detail(x,y);
    ink.fillStyle(tone,.79).fillRoundedRect(sx,sy,w,h,2);
    if(seed%3!==0){
     ink.fillStyle(0xffecc0,.56).fillRect(sx+2,sy,w-5,1.3);
     ink.fillStyle(0x84694c,.32).fillRect(sx+3,sy+h-1,w-4,1.6);
    }
   }
  }
 }
 // Only the numeric pattern persists across room changes. Every scene draws
 // into its own graphics, including when the market seal is unavailable.
 for(const {x,y,seed,onTrack} of gravel??=roadGrain()){
  const ink=detail(x,y);
  if(y<orchard[1]*TILE&&!onTrack){
   ink.fillStyle(seed%2?0xa39474:0xe8d5b0,.65).fillEllipse(x,y,3+seed%5,2+seed%3);
  }else if(seed%3===0){
   ink.fillStyle(onTrack?0xba9c73:0xc0a77f,.45).fillEllipse(x,y,5+seed%9,2+seed%4);
  }else{
   ink.lineStyle(1,0xad936c,.55).lineBetween(x-1,y,x+2+seed%5,y+(seed%3-1));
  }
 }
}

type Grain = Point & {seed:number;onTrack:boolean};
let gravel:Grain[]|undefined;
function roadGrain(){
 const marks:Grain[]=[];
 // Sparse, irregular marks distinguish gravel, field lanes and footpaths. Mark
 // each world position once, even at crossings, so the grain density stays even.
 const width=(main[0]+main[2])*TILE,height=(south[1]+south[3])*TILE;
 for(let row=0;row<height/20;row++){
  for(let col=0;col<width/20;col++){
   const seed=(row*71+col*43)%103;
   const x=col*20+seed%19,y=row*20+(seed*17)%20;
   if(paved.some(surface=>inRoundedBox(x,y,surface,12)))continue;
   const onTrack=tracks.some(path=>trackDistanceSquared(x,y,path)<(path.width/2-8)**2);
   if(!onTrack&&!broad.some(surface=>inRoundedBox(x,y,surface,10)))continue;
   marks.push({x,y,seed,onTrack});
  }
 }
 return marks;
}

// Sample the same geometry used by drawTownRoads, only at a footfall.
export function roadSurface(x:number,y:number){
 if(paved.some(surface=>inRoundedBox(x,y,surface,4)))return 'stone';
 if(broad.some(surface=>inRoundedBox(x,y,surface,4))||
   tracks.some(path=>trackDistanceSquared(x,y,path)<(path.width/2-4)**2))return 'earth';
 const u=x-orchardOrigin.x,v=y-orchardOrigin.y;
 if(u>0&&u<512&&v>52&&v<554){
  if(paving.some(([px,py])=>(px-u)**2+(py-v)**2<=9**2))return 'stone';
  if(trackDistanceSquared(u,v,orchardLane)<(orchardLane.width/2)**2)return 'earth';
 }
 if(picnicGreens.some(([cx,cy])=>Math.abs(x-cx*TILE)<77&&Math.abs(y-cy*TILE-25)<12))return 'stone';
 return 'grass';
}
