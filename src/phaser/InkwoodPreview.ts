import type Phaser from 'phaser';
import ForestWorker from '../art/inkwood.worker.ts?worker&inline';
import {TILE} from '../game/world.ts';

// A short-lived painter for the two static layers. The room can always
// draw a missing layer itself, including entry midway through a preview.
export function inkwoodPreview(scene:Phaser.Scene){
 const textures=scene.textures;
 const ridge=!textures.exists('inkwood-ridge'),bank=!textures.exists('inkwood-verge');
 if(!(ridge||bank)||typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined')return;
 let worker:Worker;
 try{worker=new ForestWorker();}catch{return;}
 let closed=false;
 let pending=Number(ridge)+Number(bank);
 let frame=0;
 const queue:{key:string;bitmap:ImageBitmap}[]=[];
 const stop=()=>{
  if(closed)return;
  closed=true;
  clearTimeout(deadline);
  cancelAnimationFrame(frame);
  worker.terminate();
  for(const entry of queue)entry.bitmap.close();
  queue.length=0;
 };
 const deadline=setTimeout(stop,4000);
 const install=()=>{
  frame=0;
  const item=queue.shift();
  if(!item)return;
  const {key,bitmap}=item;
  try{
   if(!textures.exists(key)){
    const canvas=document.createElement('canvas');
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    if(!context)return stop();
    context.drawImage(bitmap,0,0);
    textures.addCanvas(key,canvas);
   }
  }catch{stop();}
  finally{bitmap.close();}
  if(!--pending)stop();
  else if(queue.length)frame=requestAnimationFrame(install);
 };
 worker.onmessage=({data})=>{
  if(closed){data.bitmap.close();return;}
  queue.push(data);
  if(!frame)frame=requestAnimationFrame(install);
 };
 worker.onerror=event=>{event.preventDefault();stop();};
 worker.onmessageerror=stop;
 try{worker.postMessage({ridge,bank,tile:TILE});}catch{stop();}
 return stop;
}
