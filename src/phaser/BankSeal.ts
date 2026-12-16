import type Phaser from 'phaser';
import {stampFlightMs,type BankRun} from '../game/bank-run.ts';

const navy=0x16213b,brass=0xffba4c,cream=0xfff3c0,mint=0x89fff1;
export function bankLedger(r:BankRun){
 const flying=r.phase==='counter'&&r.age<stampFlightMs;
 const credited=r.answered-Number(flying&&!!r.second);
 // A single cannot fill the enamel socket. Leave it lit through later
 // singles once a double reaches the clerk, even on a replay with a pin.
 const star=!r.double?'hidden':credited>0?'lit':r.second&&
  (r.phase==='tell'||r.phase==='return'||flying||r.phase==='impact'&&r.dodged)?'offered':'empty';
 return {seals:r.counters-Number(flying),star};
}
export function bankLedgerArt(f:Phaser.GameObjects.Graphics,r:BankRun,cx:number,cy:number){
 const {seals,star}=bankLedger(r);
 const y=cy+25;
 if(star!=='hidden'){
  const lit=star==='lit',offered=star==='offered',v=y+15;
  f.lineStyle(3,navy).lineBetween(cx-17,y,cx,v).lineBetween(cx,v,cx+17,y);
  f.fillStyle(navy).fillCircle(cx,v,11);
  f.lineStyle(2,lit?brass:offered?mint:0x89939f).strokeCircle(cx,v,9);
  if(lit)f.fillStyle(0x127573).fillCircle(cx,v,8);
  // A hollow diamond becomes a four-point star. The shape change also
  // carries the result without motion, sound or a change of hue.
  if(!lit){
   f.lineStyle(2,offered?cream:0x89939f).beginPath().moveTo(cx,v-5).lineTo(cx+4,v)
    .lineTo(cx,v+5).lineTo(cx-4,v).closePath().strokePath();
  }else{
   for(const d of [-1,1]){
    f.fillStyle(brass).fillTriangle(cx,v+d*8,cx-4,v,cx+4,v);
    f.fillStyle(cream).fillTriangle(cx+d*7,v,cx,v-3,cx,v+3);
   }
  }
 }
 for(let i=0;i<3;i++){
  const x=cx+(i-1)*17;
  f.fillStyle(navy).fillCircle(x,y,7).fillStyle(i<seals?brass:0x646e85).fillCircle(x,y,4.5);
  if(i<seals)f.fillStyle(cream).fillCircle(x-1,y-1,2);
 }
}
