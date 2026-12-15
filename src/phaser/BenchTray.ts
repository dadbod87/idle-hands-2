import type Phaser from 'phaser';
import {HOME_ART} from '../art/home.ts';
import {RECIPES,RESOURCE_IDS,skillLevel,type WorkshopState} from '../game/live-workshop.ts';

// The apron of the existing bench is a physical checklist. No new hit area.
// Replace it with a brass maker's mark once the first pot has been collected.
export class BenchTray{
 private readonly plate:Phaser.GameObjects.Graphics;
 private readonly icons:Phaser.GameObjects.Image[];
 private stamp='';
 private last?:WorkshopState;
 visibleMark=0;
 constructor(scene:Phaser.Scene,private readonly x:number,y:number,depth:number){
  this.plate=scene.add.graphics().setPosition(x,y).setDepth(depth);
  this.icons=RESOURCE_IDS.map((id,i)=>scene.add.image(x+(i-1)*34,y-3,HOME_ART.materials[id])
   .setDisplaySize(18,18).setDepth(depth+.1).setVisible(false));
 }
 show(state:WorkshopState|undefined){
  if(this.last===state)return;
  this.last=state;
  const mark=state?.stats.plantersCrafted?skillLevel(state.skills.making):0;
  const tray=!!state&&!state.job&&!mark;
  const key=tray?RESOURCE_IDS.map(id=>Math.min(state.inventory[id],RECIPES.planter.cost[id])).join('/'):'mark'+mark;
  if(key===this.stamp)return;
  this.stamp=key;this.visibleMark=mark;
  const g=this.plate.clear(),ink=0x3b302b;
  // The player stands in front of the middle drawer at collection.
  // Put the earned mark on the left so it can be seen from the bench.
  g.setX(this.x-(mark?34:0));
  this.icons.forEach(icon=>icon.setVisible(tray));
  if(!tray&&!mark)return;
  const w=tray?106:61;
  g.fillStyle(ink,.47).fillRoundedRect(-w/2+2,-10,w,26,5);
  g.fillStyle(ink).fillRoundedRect(-w/2,-13,w,26,4);
  g.fillStyle(0xb1814d).fillRoundedRect(-w/2+2,-11,w-4,22,3);
  g.fillStyle(0xffda82).fillRect(-w/2+3,-11,w-6,2);
  if(mark){
   g.fillStyle(0x214540).fillRoundedRect(-27,-8,54,17,3);
   for(let i=0;i<5;i++){
    const x=(i-2)*10;
    g.fillStyle(i<mark?0xffd479:0x122b2b).fillTriangle(x-4,0,x,-6,x+4,0).fillTriangle(x-4,0,x,6,x+4,0);
    if(i<mark)g.fillStyle(0xfff5c6).fillTriangle(x-3,0,x,-5,x,1);
   }
   return;
  }
  RESOURCE_IDS.forEach((id,i)=>{
   const x=(i-1)*34,cost=RECIPES.planter.cost[id],held=state!.inventory[id];
   const full=held>=cost;
   g.fillStyle(full?0x1e574b:0x503934).fillRoundedRect(x-15,-8,30,18,3);
   this.icons[i]!.setAlpha(full ? 1 : held ? .83 : .52);
   for(let j=0;j<cost;j++){
    const cx=x+8*(j-(cost-1)/2);
    g.fillStyle(ink).fillCircle(cx,8,3.5);
    if(j<held)g.fillStyle(0xffdf87).fillCircle(cx,8,2.5);
    else g.lineStyle(1,0xf4cf91,1).strokeCircle(cx,8,2.5);
   }
  });
 }
}
