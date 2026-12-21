import {paintWoodlandTree,crownCount} from './woodland.ts';
import {ridgeLayout,paintRidge} from './woodland-ridge.ts';
import {verge} from './inkwood-verge.ts';
import {TRAIL_ART} from './trail.ts';

function surface(width:number,height:number){
 const canvas=new OffscreenCanvas(width,height);
 const brush=canvas.getContext('2d');
 if(!brush)throw Error('No offscreen brush');
 return {canvas,brush};
}
function send(key:string,canvas:OffscreenCanvas){
 const bitmap=canvas.transferToImageBitmap();
 globalThis.postMessage({key,bitmap},{transfer:[bitmap]});
}

// Only scenery crosses this boundary. No player data or game clock.
globalThis.onmessage=({data}:{data:{ridge:boolean;bank:boolean;tile:number}})=>{
 const {width:w,height:h}=TRAIL_ART.size;
 const {sorted,rand}=ridgeLayout(w,h);
 if(data.ridge){
  const crowns=Array.from({length:crownCount},(_,kind)=>{
   const {canvas,brush}=surface(128,148);
   paintWoodlandTree(brush,kind);
   return canvas;
  });
  const {canvas,brush}=surface(1408,896);
  paintRidge(brush,w,sorted,i=>crowns[i]);
  send('inkwood-ridge',canvas);
 }
 if(data.bank){
  const {canvas,brush}=surface(w+256,h+256);
  verge(brush,rand,w,h,data.tile);
  send('inkwood-verge',canvas);
 }
};
