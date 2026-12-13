// Snapshots may stop as soon as victory is confirmed. The local frame clock
// completes the landing, then the renderer can keep the final drawing cached.
export function hollowFinish(elapsed:number,moss:boolean,reduced:boolean){
 const t=reduced?1:Math.max(0,Math.min(1,elapsed/720));
 const fall=Math.min(1,t/.42);
 const impact=Math.min(1,Math.max(0,(t-.42)/.58));
 const bounce=Math.sin(impact*Math.PI*2)*(1-impact)**2;
 return {
  fallen:fall===1,
  dip:fall*fall*(1-impact)**3,
  lift:Math.max(0,bounce)*4,
  tilt:t===1?0:(moss?-.28:.12)*Math.sin(fall*Math.PI)+bounce*.08,
  scatter:4*t*(1-t),
  distance:1-(1-t)**2,
  done:t===1,
 };
}
