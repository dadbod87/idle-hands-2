// One stereo-independent flock cue. The second pair of wings trails the
// first. A bent whistle gives way to air, well below the reward chimes.
export function gullFlight(rate:number){
 const clip=new Float32Array(Math.ceil(rate*.68));
 let seed=139,slow=0,fast=0,angle=0;
 for(let i=0;i<clip.length;i++){
  const t=i/rate;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const n=seed/2147483648-1;
  slow+=.065*(n-slow);fast+=.38*(n-fast);
  let air=0;
  for(const offset of [0,.105,.232,.337,.464]){
   const u=(t-offset)/.151;
   if(u>=0&&u<1)air+=Math.sin(Math.PI*u)**2*(1-offset);
  }
  const f=(t-.07)/.35;
  angle+=2*Math.PI*(959+287*Math.sin(Math.PI*f)-213*f)/rate;
  const call=f>0&&f<1?Math.sin(Math.PI*f)**2*(Math.sin(angle)+.25*Math.sin(2*angle)):0;
  clip[i]=.036*air*(fast-slow)+.009*call;
 }
 return clip;
}
