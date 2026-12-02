import {HOPPER_LEASH} from './pumpworks-chase.ts';
import {LOST_PROPERTY_BRIDGE_APPROACH, LOST_PROPERTY_SHELF, PUMPWORKS_ROOM} from './pumpworks-room.ts';
import {routeTo, type Point} from './world.ts';

const farBridge={x:12.45,y:LOST_PROPERTY_BRIDGE_APPROACH.y};
const corner={x:farBridge.x,y:LOST_PROPERTY_SHELF.point.y};

export function satchelShelfPath(from: Point): Point[] | null {
 const west=(point:Point)=>point.x<HOPPER_LEASH.west;
 const south=(point:Point)=>point.y>HOPPER_LEASH.south;
 if(!west(from)&&!south(from))return null;

 const stops=west(from)?[
  ...(from.x<LOST_PROPERTY_BRIDGE_APPROACH.x?[LOST_PROPERTY_BRIDGE_APPROACH]:[]),
  farBridge,corner,LOST_PROPERTY_SHELF.point,
 ]:[LOST_PROPERTY_SHELF.point];
 let previous=from;
 const path:Point[]=[];
 for(const stop of stops){
  const leg=routeTo('pumpworks',previous,stop,PUMPWORKS_ROOM);
  if(!leg.length)return null;
  for(const point of leg){
   if(!(west(previous)&&west(point)||south(previous)&&south(point)))return null;
   path.push(point);
   previous=point;
  }
 }
 return path;
}
