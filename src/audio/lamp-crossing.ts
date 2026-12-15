import {renderStep} from './footfalls.ts';

// A single deck board resonates into the lamp interval. Reuse one buffer
// instead of playing a door, another footfall and a reward together.
export function lampCrossing(rate:number){
 const out=new Float32Array(Math.round(.71*rate));
 out.set(renderStep('board-left',rate));
 for(const [start,hz] of [[.064,783.99],[.189,1174.66]]){
  for(let i=Math.ceil(start*rate);i<out.length;i++){
   const t=i/rate-start;
   const phase=2*Math.PI*hz*t;
   const envelope=Math.min(1,t/.013,(out.length-1-i)/(.034*rate))*Math.exp(-8*t);
   out[i]+=envelope*(.046*Math.sin(phase)+.011*Math.sin(phase*2.016));
  }
 }
 return out;
}
