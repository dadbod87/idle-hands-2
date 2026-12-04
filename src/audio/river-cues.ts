/** Quiet original water accents, generated locally with no media downloads. */
export const RIVER_CUES=['river-cast','river-dip'] as const;
export type RiverCue=typeof RIVER_CUES[number];

export function renderRiverCue(cue:RiverCue,rate:number){
 const cast=cue==='river-cast';
 const length=cast ? .26 : .19;
 const samples=new Float32Array(Math.round(rate*length));
 let random=94,soft=0;
 for(let i=0;i<samples.length;i++){
  const t=i/rate;
  random=(Math.imul(1664525,random)+1013904223)>>>0;
  const noise=random/2147483648-1;
  soft+=(noise-soft)*.24;
  const taper=Math.min(1,t/.008,(samples.length-i-1)/(.035*rate));
  const droplet=Math.sin(2*Math.PI*((cast?510:645)*t+(cast?210:-520)*t*t));
  const shortSplash=(noise-soft)*Math.exp(-t*(cast?25:41));
  samples[i]=taper*(droplet*Math.exp(-t*18)*(cast ? .045 : .062)+shortSplash*(cast ? .105 : .047));
 }
 return samples;
}
