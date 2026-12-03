import type Phaser from 'phaser';
import {levelFor,type LowerRoom} from '../game/lower-pumpworks-room.ts';
import {TILE} from '../game/world.ts';

const INK=0x233631;
const MORTAR=0x6c7663;
const FRONT=0x4e6055;
const TOP=0x57685a;
const CAP=0x8b8e70;
const BAND=12;

type FixtureKind='pipes'|'shelves'|'grille';
type Fixture={x:number;y:number;kind:FixtureKind};
const MOUNTED_FIXTURES:Record<LowerRoom,readonly Fixture[]>={
 'pumpworks-depths':[
  {x:6.8,y:20,kind:'pipes'},
  {x:12.1,y:4,kind:'pipes'},
  {x:21.8,y:4,kind:'grille'},
  {x:27.1,y:22,kind:'shelves'},
  {x:33.8,y:22,kind:'shelves'},
  {x:41.5,y:18,kind:'grille'},
  {x:51.1,y:18,kind:'pipes'},
 ],
 'pumpworks-sluice':[
  {x:12.8,y:8,kind:'grille'},
  {x:20.8,y:8,kind:'pipes'},
  {x:37.8,y:5,kind:'pipes'},
  {x:45.6,y:5,kind:'grille'},
  {x:40.4,y:23,kind:'shelves'},
  {x:47.7,y:23,kind:'grille'},
 ],
};

function drawFixture(ink:Phaser.GameObjects.Graphics,x:number,y:number,kind:FixtureKind){
 ink.fillStyle(INK,1).fillRoundedRect(x-27,y-25,54,25,4);
 ink.fillStyle(kind==='shelves'?0x614e38:0x43594e,1).fillRoundedRect(x-24,y-22,48,20,3);
 ink.lineStyle(1,0x939071,.7).lineBetween(x-22,y-22,x+22,y-22);
 if(kind==='pipes'){
  for(const offset of [-14,11]){
   ink.lineStyle(6,0x252f29,1).lineBetween(x+offset,y-18,x+offset,y-3);
   ink.lineStyle(3,0xb39b68,1).lineBetween(x+offset,y-17,x+offset,y-3);
   ink.fillStyle(0x73634e,1).fillRect(x+offset-4,y-11,8,3);
  }
  ink.fillStyle(0xb29057,1).fillCircle(x,y-14,5);
  ink.lineStyle(1,INK,1).strokeCircle(x,y-14,5).lineBetween(x-2,y-14,x+2,y-14);
 }else if(kind==='shelves'){
  // Racked washers and a horizontal handle stay visually distinct from the
  // lidded salvage chests on the playable floor.
  ink.lineStyle(3,0xbaa27a,1).strokeCircle(x-13,y-13,5).strokeCircle(x-1,y-11,4);
  ink.lineStyle(3,0xad936a,1).lineBetween(x+8,y-11,x+20,y-15);
  ink.fillStyle(0xb99963,1).fillCircle(x+18,y-15,3);
  ink.fillStyle(0x9a835d,1).fillRect(x-23,y-6,46,2);
 }else{
  for(const offset of [-15,-9,-3,3,9,15]){
   ink.lineStyle(3,INK,.9).lineBetween(x+offset,y-17,x+offset,y-5);
   ink.lineStyle(1,0x8a9374,1).lineBetween(x+offset-1,y-17,x+offset-1,y-5);
  }
 }
}

/** Paint only the boundary of the walkable union so junctions stay open. */
export function paintPumpworksMasonry(ink:Phaser.GameObjects.Graphics,room:LowerRoom){
 const {world}=levelFor(room);
 const solid=new Uint8Array(world.width*world.height);
 for(const [left,top,width,height] of world.blocked){
  for(let y=top;y<top+height;y++)solid.fill(1,y*world.width+left,y*world.width+left+width);
 }
 const wall=(x:number,y:number)=>x<0||y<0||x>=world.width||y>=world.height||solid[y*world.width+x]===1;
 for(let row=0;row<world.height;row++){
  for(let column=0;column<world.width;column++){
   if(wall(column,row))continue;
   const x=column*TILE,y=row*TILE;
   if(wall(column-1,row)){
    ink.fillStyle(INK,1).fillRect(x-BAND,y,BAND,TILE);
    ink.fillStyle(FRONT,1).fillRect(x-BAND+3,y,7,TILE);
    ink.lineStyle(1,MORTAR,.85).lineBetween(x-BAND+3,y+TILE/2,x,y+TILE/2);
   }
   if(wall(column+1,row)){
    ink.fillStyle(INK,1).fillRect(x+TILE,y,BAND,TILE);
    ink.fillStyle(FRONT,1).fillRect(x+TILE,y,7,TILE);
    ink.lineStyle(1,MORTAR,.85).lineBetween(x+TILE,y+TILE/2,x+TILE+8,y+TILE/2);
   }
   if(wall(column,row+1)){
    ink.fillStyle(INK,1).fillRect(x,y+TILE,TILE,8);
    ink.fillStyle(FRONT,1).fillRect(x,y+TILE,TILE,4);
    ink.lineStyle(1,CAP,.75).lineBetween(x,y+TILE,x+TILE,y+TILE);
   }
   if(wall(column,row-1)){
    const rise=18;
    ink.fillStyle(INK,1).fillRect(x,y-rise,TILE,rise);
    ink.fillStyle(TOP,1).fillRect(x,y-rise+3,TILE,rise-5);
    ink.lineStyle(1,MORTAR,.9).lineBetween(x,y-rise+9,x+TILE,y-rise+9)
      .lineBetween(x+TILE/2,y-rise+3,x+TILE/2,y-rise+9);
    ink.lineStyle(1,CAP,.8).lineBetween(x,y-2,x+TILE,y-2);
   }
  }
 }
 for(const fixture of MOUNTED_FIXTURES[room])drawFixture(ink,fixture.x*TILE,fixture.y*TILE,fixture.kind);
}
