import {SWEEP_HALF_ANGLE} from '../game/lower-pumpworks.ts';

// Travel through the marked sector during the last beat. This is a warning
// only. The entire fan is still evaluated at the single impact deadline.
export function sweepTrail(left:number,reduced:boolean){
 if(reduced||left>210||left<=0)return null;
 const t=1-left/210;
 const tip=(2*t-1)*SWEEP_HALF_ANGLE;
 return {tip,tail:Math.max(-SWEEP_HALF_ANGLE,tip-.73),alpha:Math.min(1,5*t)};
}

export function counterRecoil(elapsed:number,side:number,reduced:boolean){
 if(reduced||elapsed<0||elapsed>=185)return {turn:0,dip:0};
 const t=elapsed/185;
 const force=Math.sin(Math.PI*t)*(1-t);
 return {turn:Math.sign(side)*.135*force,dip:.13*force};
}
