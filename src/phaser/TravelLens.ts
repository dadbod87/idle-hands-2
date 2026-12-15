import type Phaser from 'phaser';
import type {Lens} from '../game/lampwright.ts';
import {cuts} from '../game/moon-mica.ts';
import type {Facing} from '../art/kit.ts';

export function hangLens(scene:Phaser.Scene){
 const gem=scene.add.graphics(),pool=scene.add.graphics().setDepth(.1);
 let last='';
 return (lens:Lens|null,x:number,y:number,facing:Facing,frame:number)=>{
  if(!lens){
   if(gem.visible){gem.setVisible(false);pool.setVisible(false);}
   return;
  }
  const key=lens.cut+lens.quality;
  if(last!==key){
   last=key;
   const color=parseInt(cuts[lens.cut].color.slice(1),16);
   const fine=lens.quality===2;
   pool.clear();
   for(let i=10;i>0;i--){
    const w=i*(fine?13:8);
    pool.fillStyle(color,.046).fillEllipse(0,0,w,w*.64);
   }
   gem.clear();
   for(let i=1;i<=4;i++)gem.fillStyle(color,.115).fillCircle(0,0,i*4);
   gem.lineStyle(3,0x3a2930).lineBetween(0,-5,0,-11);
   gem.lineStyle(1,0xffdd81).lineBetween(0,-6,0,-11);
   gem.fillStyle(0x322738).fillCircle(0,0,7);
   gem.fillStyle(fine?0xffda72:0xb87c4d).fillCircle(0,0,5.5);
   gem.fillStyle(color).fillCircle(0,0,4.3);
   gem.fillStyle(0xfffee1).fillEllipse(0,0,2,7);
   if(fine)gem.fillEllipse(0,0,7,2);
  }
  const side=facing==='west'?-1:1;
  gem.setVisible(true).setPosition(x+side*14,y-14-(frame%2)).setDepth(y+2.1);
  pool.setVisible(true).setPosition(x+side*6,y);
 };
}
