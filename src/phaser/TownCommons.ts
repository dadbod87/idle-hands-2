import {riverLanding} from './RiverLanding.ts';
import {picnicGreens} from '../art/orchard-walk.ts';
import {orchardWalk} from './OrchardWalk.ts';
import {boundInk,nearbyInk,streetDetail} from './StreetDetail.ts';
import {postRoad} from './PostRoad.ts';
import {picnicShelter} from './PondPavilion.ts';
import {commonsGrass} from './CommonsGrass.ts';
import {signVisibility,townLettering,townWayplate} from './Wayplate.ts';
import {meadowStones} from './StormScenery.ts';
import {center} from '../art/storm-weather.ts';
import {marketHall,marketInside,wildflowers} from './MarketArt.ts';
import {MARKET_SHELTER} from '../game/market-shelter.ts';
import {POND_WATCH_STOPS} from '../game/pond-watch.ts';
import {COMMONS_MEADOWS,COMMONS_UNDERSTORY,brushContour,commonsEdgeMarks,commonsSignLayout,type CommonsSign} from '../art/commons-life.ts';
import type Phaser from 'phaser';
import {COMMONS_STOPS,COMMONS_SHELTERS,TOWN_SIZE} from '../game/town-expansion.ts';
import {TILE} from '../game/world.ts';
import {marketPaving} from './MarketPaving.ts';
import {drawTownRoads,plaza} from './TownRoads.ts';
import {townWaterLayers} from './TownWater.ts';
/** Original world-space scenery; no scaled-up town bitmap or viewport wash. */
export function drawTownCommons(scene:Phaser.Scene,signs:CommonsSign[]=[],pondWatch=false,resident?:()=>{x:number;y:number},playingCatch?:()=>boolean){
 const polygon=(g:Phaser.GameObjects.Graphics,points:Array<{x:number;y:number}>)=>{g.beginPath().moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)g.lineTo(points[i].x,points[i].y);g.closePath().fillPath();};
 const brush=(g:Phaser.GameObjects.Graphics,x:number,y:number,rx:number,ry:number,seed:number)=>polygon(g,brushContour(x,y,rx,ry,seed));
 const occluders:Array<{image:Phaser.GameObjects.Graphics|Phaser.GameObjects.Image;x:number;y:number;width:number;height:number;stall?:import('../game/walk-in.ts').WalkIn}>=[];
 const width=TOWN_SIZE.width*TILE,height=TOWN_SIZE.height*TILE;
 const base=scene.add.graphics().setDepth(-1100);base.fillStyle(0xaebc92).fillRect(0,0,width,height);
 commonsGrass(scene,width,height);
 // Broad tonal islands group the existing trees; no extra blocking trunks.
 for(const [i,p]of COMMONS_MEADOWS.entries()){base.fillStyle(p.color,.8);brush(base,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,i);}
 for(const p of COMMONS_UNDERSTORY){base.fillStyle(p.color,.72);brush(base,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,p.seed);for(let i=0;i<7;i++)base.lineStyle(1,0x84936e,.55).lineBetween((p.x-.8+(i*17%47)/29)*TILE,(p.y-.25+(i%3)*.17)*TILE,(p.x-.8+(i*17%47)/29)*TILE+4,(p.y-.25+(i%3)*.17)*TILE-2);}
 // These marks extend at most .7 tiles with 10.5% contour variation.
 // Include a full tile on each side and keep the original global seeds.
 for(const {left,top,marks} of vergeCells){
  nearbyInk(scene,-990,left-TILE,top-TILE,left+cellSize+TILE,top+cellSize+TILE,ink=>{
   for(const {i,p} of marks){
    ink.fillStyle(p.kind==='bank'?0x98a87f:i%3?0xb5bc8e:0xa4b48a,.8);
    brush(ink,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,i);
   }
  });
 }
 drawTownRoads(base,marketPaving(scene,plaza),streetDetail(scene,-990),
  (left,top,right,bottom,paint)=>nearbyInk(scene,-990,left,top,right,bottom,paint));
 townWaterLayers(scene,width,-990);
 const ground=scene.add.graphics().setDepth(-990);
 postRoad(scene);
 riverLanding(scene);
 const clearing=orchardWalk(scene);
 // Flower verges and civic shelters break up long lanes.
 for(const [x,y]of [[54,24],[77,24],[92,30],[96,42],[72,53],[43,65],[75,76],[100,73],[31,68]]){
  wildflowers(scene,x*TILE,y*TILE,(x+y)%3);
 }
 // Worn thresholds and scattered pebbles suggest use, not a new shop.
 for(const [x,y,rx,ry]of [[89.5,28,5.4,1.6],[65.5,61.5,1.6,1.8]]){ground.fillStyle(0xc9bd9a,.7);brush(ground,x*TILE,y*TILE,rx*TILE,ry*TILE,x);for(let i=0;i<8;i++)ground.fillStyle(0x9da382,.6).fillEllipse((x-rx*.7+(i%4)*rx*.45)*TILE,(y-.4+Math.floor(i/4)*.5)*TILE,8,4);}
 for(const s of COMMONS_SHELTERS){const x=s.x*TILE,y=s.y*TILE,w=s.width*TILE,h=s.height*TILE;
  if(s.kind==='market'){
   marketInside(scene,x,y).setDepth(y+32);
   const image=marketHall(scene,x,y).setDepth(y+h);
   occluders.push({image,stall:s,x:x-16,y:y+h,width:w+32,height:h+74});
   continue;
  }
  const image=picnicShelter(scene,x,y);
  occluders.push({image,stall:s,x:x-16,y:y+h,width:w+32,height:h+65});
 }
 // Small picnic clearings: distinct activity spaces, not fake purchasable lots.
 for(const [x,y]of picnicGreens){
  clearing(x,y);
  const bench=scene.add.graphics().setPosition((x===73?x-1.2:x)*TILE,y*TILE).setDepth(y*TILE);
  boundInk(bench,-60,-48,65,20);
  bench.fillStyle(0x3e4b3a,.26).fillEllipse(7,6,108,21);
  for(const leg of [-37,32]){
   bench.fillStyle(0x433c31).fillRoundedRect(leg,-40,7,50,2);
   bench.fillStyle(0x91603e).fillRect(leg+1,-39,3,46);
  }
  for(const [top,h] of [[-43,10],[-31,9],[-18,9],[-10,8]]){
   bench.fillStyle(0x4c4033).fillRoundedRect(-46,top,92,h+2,3);
   bench.fillStyle(0xa76f42).fillRoundedRect(-44,top+1,88,h-2,2);
   bench.fillStyle(0xe8b975).fillRect(-42,top+1,84,2);
   bench.lineStyle(1,0x6c442d,.65).lineBetween(top,top+5,top+23,top+5);
   for(const nail of [-34,35])bench.fillStyle(0x4d4230).fillCircle(nail,top+5,1.5);
  }
  for(const side of [-1,1]){
   bench.fillStyle(0x403d31).fillRoundedRect(side*41-3,-23,6,21,2);
   bench.fillStyle(0xc7965b).fillRoundedRect(side*41-4,-24,8,10,2);
  }
 }
 // Include the full shadow beyond the eastern cairn and the highest slate.
 nearbyInk(scene,-991,center.x-224,center.y-144,center.x+256,center.y+112,meadowStones);
 for(const [dx,dy,seed] of [[-240,-89,3],[-146,-80,5],[130,-91,4],[-74,69,7],[57,78,1],[167,75,2]]){
  wildflowers(scene,center.x+dx,center.y+dy,seed);
 }
 for(const stop of pondWatch?[...COMMONS_STOPS,...POND_WATCH_STOPS]:COMMONS_STOPS){
  if(stop.id===MARKET_SHELTER.id)continue;
  // Place the sign just west of the cart. Its enlarged hit area follows
  // the board, while the original approach remains the destination.
  const post=stop.id==='commons-riverwalk'?{x:stop.point.x,y:stop.point.y-1.65}:
   stop.id==='commons-meadow'?{x:stop.point.x-4.1,y:stop.point.y-.9}:
   stop.id==='commons-orchard'?{x:stop.point.x-1.95,y:stop.point.y}:stop.point;
  const layout=commonsSignLayout(stop.id,stop.name,post),b=layout.board;signs.push(layout);
  const sign=scene.add.graphics().setDepth(layout.baseY-36);sign.fillStyle(0x967b56).fillRect(layout.x-3,b.y+b.height-2,6,layout.baseY-b.y-b.height+2);sign.fillStyle(0x193f37).fillRoundedRect(b.x,b.y,b.width,b.height,4).lineStyle(2,0xbd9559).strokeRoundedRect(b.x,b.y,b.width,b.height,4);
  boundInk(sign,b.x-3,b.y-3,b.x+b.width+3,layout.baseY+2);
  const words=townLettering(scene,layout.x,b.y+b.height/2,layout.title,'commons').setOrigin(.5).setDepth(layout.baseY-35);
  if(resident){
   const clear=()=>{
    const actor=resident();
    const alpha=stop.id==='commons-orchard'&&playingCatch?.()?0:actor?
     signVisibility(actor.x-layout.x,actor.y-b.y-b.height/2,b.width,b.height):1;
    if(sign.alpha!==alpha){sign.setAlpha(alpha);words.setAlpha(alpha);}
   };
   scene.events.on('postupdate',clear);
   sign.once('destroy',()=>scene.events.off('postupdate',clear));
  }
 }
 for(const [x,y,text]of [[40,25,'East Commons →'],[69,20,'Riverwalk ↑'],[71,46,'Orchard →'],[49,76,'Old square ↑']] as const)townWayplate(scene,x*TILE,y*TILE+12,text,true,y*TILE+12,resident);
 return occluders;
}

export function drawMarketBunting(scene:Phaser.Scene){
 const market=COMMONS_SHELTERS[0];
 const left=market.x*TILE+18;
 const right=(market.x+market.width)*TILE-18;
 const beam=market.y*TILE+33;
 const center=(left+right)/2;
 const flagColors=[0xb56155,0xc79c49,0x5b806c,0x688395,0xb77786];
 const yAt=(x:number)=>8*(1-((x-center)/(center-left))**2);
 const bunting=scene.add.graphics().setPosition(center,beam).setDepth((market.y+market.height)*TILE+2);
 bunting.lineStyle(2,0x554739);
 bunting.beginPath().moveTo(left-center,0);
 for(let j=1;j<=20;j++){
  const x=left+(right-left)*j/20;
  bunting.lineTo(x-center,yAt(x));
 }
 bunting.strokePath();
 for(let j=0;j<10;j++){
  const x=left+(right-left)*(j+.5)/10;
  const y=yAt(x);
  bunting.fillStyle(flagColors[j%flagColors.length]).fillTriangle(x-center-7,y,x-center+7,y,x-center,y+15)
   .lineStyle(1,0x554739).strokeTriangle(x-center-7,y,x-center+7,y,x-center,y+15);
 }
 return bunting.setVisible(false);
}

// Numeric placement only. Do not retain scene objects when the town closes.
const cellSize=16*TILE;
function groupVerges(){
 type Mark={i:number;p:ReturnType<typeof commonsEdgeMarks>[number]};
 const cells=new Map<string,{left:number;top:number;marks:Mark[]}>();
 for(const [i,p] of commonsEdgeMarks().entries()){
  const left=Math.floor(p.x*TILE/cellSize)*cellSize,top=Math.floor(p.y*TILE/cellSize)*cellSize;
  const key=left+','+top;
  let cell=cells.get(key);
  if(!cell){
   cell={left,top,marks:[]};
   cells.set(key,cell);
  }
  cell.marks.push({i,p});
 }
 return [...cells.values()];
}
const vergeCells=groupVerges();
