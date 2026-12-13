import {meadowStones} from './StormScenery.ts';
import {center} from '../art/storm-weather.ts';
import {marketHall,wildflowers} from './MarketArt.ts';
import {MARKET_SHELTER} from '../game/market-shelter.ts';
import {POND_WATCH_STOPS} from '../game/pond-watch.ts';
import {COMMONS_MEADOWS,COMMONS_UNDERSTORY,brushContour,commonsEdgeMarks,commonsSignLayout,type CommonsSign} from '../art/commons-life.ts';
import type Phaser from 'phaser';
import {COMMONS_STOPS,COMMONS_SHELTERS,TOWN_SIZE} from '../game/town-expansion.ts';
import {TILE} from '../game/world.ts';
import {drawTownRoads} from './TownRoads.ts';
import {drawTownWater} from './TownWater.ts';
/** Original world-space scenery; no scaled-up town bitmap or viewport wash. */
export function drawTownCommons(scene:Phaser.Scene,signs:CommonsSign[]=[],pondWatch=false){
 const polygon=(g:Phaser.GameObjects.Graphics,points:Array<{x:number;y:number}>)=>{g.beginPath().moveTo(points[0].x,points[0].y);for(const p of points.slice(1))g.lineTo(p.x,p.y);g.closePath().fillPath();};
 const brush=(g:Phaser.GameObjects.Graphics,x:number,y:number,rx:number,ry:number,seed:number)=>polygon(g,brushContour(x,y,rx,ry,seed));
 const occluders:Array<{image:Phaser.GameObjects.Graphics|Phaser.GameObjects.Image;x:number;y:number;width:number;height:number}>=[];
 const width=TOWN_SIZE.width*TILE,height=TOWN_SIZE.height*TILE;
 const base=scene.add.graphics().setDepth(-1100);base.fillStyle(0xaebc92).fillRect(0,0,width,height);
 for(let i=0;i<620;i++){
  const x=20+(i*173)%(width-40),y=20+(i*251)%(height-40);
  // Keep the accepted starter-plaza illustration intact.
  if(x<1536&&y<1536)continue;
  base.fillStyle(i%2?0xa3b487:0xb8c49c).fillEllipse(x,y,45+i%53,22+i%28);
  base.lineStyle(1,0x97aa7e,.7).lineBetween(x+5,y+8,x+8,y+3).lineBetween(x+8,y+3,x+11,y+8);
 }
 // Broad tonal islands group the existing trees; no extra blocking trunks.
 for(const [i,p]of COMMONS_MEADOWS.entries()){base.fillStyle(p.color,.8);brush(base,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,i);}
 for(const p of COMMONS_UNDERSTORY){base.fillStyle(p.color,.72);brush(base,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,p.seed);for(let i=0;i<7;i++)base.lineStyle(1,0x84936e,.55).lineBetween((p.x-.8+(i*17%47)/29)*TILE,(p.y-.25+(i%3)*.17)*TILE,(p.x-.8+(i*17%47)/29)*TILE+4,(p.y-.25+(i%3)*.17)*TILE-2);}
 const ground=scene.add.graphics().setDepth(-990);
 for(const [i,p]of commonsEdgeMarks().entries()){ground.fillStyle(p.kind==='bank'?0x98a87f:i%3?0xb5bc8e:0xa4b48a,.8);brush(ground,p.x*TILE,p.y*TILE,p.rx*TILE,p.ry*TILE,i);}
 drawTownRoads(ground);
 drawTownWater(ground,width);
 // Flower verges and civic shelters break up long lanes.
 for(const [x,y]of [[54,24],[77,24],[92,30],[96,42],[72,53],[43,65],[75,76],[100,73],[31,68]]){
  wildflowers(scene,x*TILE,y*TILE,(x+y)%3);
 }
 // Worn thresholds and scattered pebbles suggest use, not a new shop.
 for(const [x,y,rx,ry]of [[89.5,28,5.4,1.6],[65.5,61.5,1.6,1.8]]){ground.fillStyle(0xc9bd9a,.7);brush(ground,x*TILE,y*TILE,rx*TILE,ry*TILE,x);for(let i=0;i<8;i++)ground.fillStyle(0x9da382,.6).fillEllipse((x-rx*.7+(i%4)*rx*.45)*TILE,(y-.4+Math.floor(i/4)*.5)*TILE,8,4);}
 for(const s of COMMONS_SHELTERS){const x=s.x*TILE,y=s.y*TILE,w=s.width*TILE,h=s.height*TILE;
  if(s.kind==='market'){
   const image=marketHall(scene,x,y).setDepth(y+h);
   occluders.push({image,x:x-16,y:y+h,width:w+32,height:h+46});
   continue;
  }
  const g=scene.add.graphics().setDepth(y+h);
  occluders.push({image:g,x:x-15,y:y+h,width:w+30,height:h+44});
  g.fillStyle(0x6e755b,.2).fillEllipse(x+w/2,y+h+10,w+22,35);
  g.fillStyle(0xbaa47c).fillRoundedRect(x,y+h-22,w,30,6).lineStyle(2,0x343c36).strokeRoundedRect(x,y+h-22,w,30,6);
  for(const px of [x+14,x+w-14])g.fillStyle(0x967b56).fillRect(px,y+18,8,h-30).lineStyle(2,0x343c36).strokeRect(px,y+18,8,h-30);
  g.fillStyle(0x607c70).fillTriangle(x-15,y+30,x+w/2,y-44,x+w+15,y+30).lineStyle(3,0x343c36).strokeTriangle(x-15,y+30,x+w/2,y-44,x+w+15,y+30);
  for(let i=0;i<3;i++){const bx=x+32+i*(w-60)/3,by=y+h-42;g.fillStyle(0xa78b62).fillRect(bx,by,45,18).lineStyle(2,0x343c36).strokeRect(bx,by,45,18);g.fillStyle(i%2?0xd7c6a3:0xa7b6a3).fillRect(bx+4,by+3,16,9);g.lineStyle(1,0x6c806a,.6).lineBetween(bx+9,by+3,bx+9,by+12).lineBetween(bx+4,by+7,bx+20,by+7);g.fillStyle(0xf3e6c5).fillCircle(bx+32,by+7,4).lineStyle(1,0x65705b).strokeCircle(bx+35,by+7,2);}
  scene.add.text(x+w/2,y+17,'PICNIC PAVILION',{fontFamily:'Georgia',fontSize:11,color:'#343c36',backgroundColor:'#f3e6c5',padding:{x:5,y:3}}).setOrigin(.5).setDepth(y+h+1);
 }
 // Small picnic clearings: distinct activity spaces, not fake purchasable lots.
 for(const [x,y]of [[62,33],[99,49],[73,71],[97,84]]){
  ground.fillStyle(0xc4c593).fillEllipse(x*TILE,y*TILE,240,160);
  const bench=scene.add.graphics().setPosition((x===73?x-1.2:x)*TILE,y*TILE).setDepth(y*TILE);
  bench.lineStyle(3,0x343c36).fillStyle(0xa78b62).fillRoundedRect(-45,-22,90,17,3).strokeRoundedRect(-45,-22,90,17,3).fillRoundedRect(-45,-42,90,12,3).strokeRoundedRect(-45,-42,90,12,3).lineBetween(-34,-5,-34,9).lineBetween(34,-5,34,9);
 }
 const verge=scene.add.graphics().setDepth(-991);
 meadowStones(verge);
 for(const [dx,dy,seed] of [[-240,-89,3],[-146,-80,5],[130,-91,4],[-74,69,7],[57,78,1],[167,75,2]]){
  wildflowers(scene,center.x+dx,center.y+dy,seed);
 }
 for(const stop of pondWatch?[...COMMONS_STOPS,...POND_WATCH_STOPS]:COMMONS_STOPS){
  if(stop.id===MARKET_SHELTER.id)continue;
  const layout=commonsSignLayout(stop.id,stop.name,stop.id==='commons-meadow'?{x:stop.point.x-4.1,y:stop.point.y-.9}:stop.point),b=layout.board;signs.push(layout);
  const sign=scene.add.graphics().setDepth(layout.baseY-36);sign.fillStyle(0x967b56).fillRect(layout.x-3,b.y+b.height-2,6,layout.baseY-b.y-b.height+2);sign.fillStyle(0xf3e6c5).fillRoundedRect(b.x,b.y,b.width,b.height,4).lineStyle(2,0x343c36).strokeRoundedRect(b.x,b.y,b.width,b.height,4);
  scene.add.text(layout.x,b.y+b.height/2,layout.title,{fontFamily:'Georgia',fontSize:12,color:'#343c36',align:'center'}).setOrigin(.5).setDepth(layout.baseY-35);
 }
 for(const [x,y,text]of [[40,25,'East Commons →'],[69,20,'Riverwalk ↑'],[71,46,'Orchard →'],[49,76,'Old square ↑']] as const)scene.add.text(x*TILE,y*TILE,text,{fontFamily:'Georgia',fontSize:14,color:'#343c36',backgroundColor:'#f3e6c5',padding:{x:8,y:5}}).setDepth(y*TILE);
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
