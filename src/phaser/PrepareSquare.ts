import type Phaser from 'phaser';
import {prepareGrass} from './CommonsGrass.ts';
import {preparePaving} from './MarketPaving.ts';
import {prepareLane} from './OrchardWalk.ts';
import {preparePost} from './PostRoad.ts';
import {prepareHall,prepareInside} from './MarketArt.ts';
import {prepareFloor,woodlandDesk,woodlandMarker} from './WoodlandVerge.ts';
import {prepareAllotmentWalk} from './GardenTrim.ts';
import {plaza} from './TownRoads.ts';

// The square is the workshop's only exit. Share immutable paintings with
// the normal construction pass. Never build display objects in this room.
export function prepareSquare(scene:Phaser.Scene){
 if(typeof window.requestIdleCallback!=='function'||typeof window.cancelIdleCallback!=='function'||
    scene.textures.exists('ledgerwick-market-paving'))return;
 const tasks=[
  ()=>preparePaving(scene,plaza),
  ()=>prepareGrass(scene,0),
  ()=>prepareGrass(scene,1),
  ()=>prepareLane(scene),
  ()=>preparePost(scene),
  ()=>prepareHall(scene),
  ()=>prepareInside(scene),
  ()=>prepareAllotmentWalk(scene),
  ()=>prepareFloor(scene,true),
  ()=>prepareFloor(scene,false),
  ()=>woodlandDesk(scene),
  ()=>woodlandMarker(scene,'wind'),
  ()=>woodlandMarker(scene,'detour')
 ];
 // No timer fallback. The normal scene constructor will paint any
 // missing textures if the player leaves immediately or the tab is busy.
 let idle=0,frame=0,attempts=0;
 const schedule=()=>{
  frame=requestAnimationFrame(()=>{
   if(document.hidden||!scene.scene.isActive())return;
   idle=window.requestIdleCallback(budget=>{
    if(document.hidden||!scene.scene.isActive())return;
    if(budget.timeRemaining()>6)tasks.shift()?.();
    if(tasks.length&&++attempts<36)schedule();
   });
  });
 };
 schedule();
 scene.events.once('shutdown',()=>{
  cancelAnimationFrame(frame);
  window.cancelIdleCallback(idle);
 });
}
