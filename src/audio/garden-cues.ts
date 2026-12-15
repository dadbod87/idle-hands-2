// Original mono accents. Render once when the player enables effects.
export const GARDEN_CUES=['garden-sow','garden-pick','garden-wren'] as const;
export type GardenCue=typeof GARDEN_CUES[number];

export function renderGardenCue(cue:GardenCue,rate:number){
 if(cue==='garden-wren'){
  const out=new Float32Array(Math.round(rate*.64));
  // The two signatures and a quiet descending trill.
  for(const [start,span,hz,slide] of [[.01,.105,1420,730],[.155,.1,1690,650],[.31,.26,2170,-890]]){
   for(let i=Math.ceil(start*rate);i<(start+span)*rate;i++){
    const time=i/rate-start,u=time/span;
    const phase=2*Math.PI*time*(hz+.5*u*slide)+.65*Math.sin(time*142);
    out[i]=.065*Math.sin(Math.PI*u)**2*(Math.sin(phase)+.16*Math.sin(2*phase));
   }
  }
  return out;
 }
 const sow=cue==='garden-sow';
 const samples=new Float32Array(Math.round(rate*(sow ? .32 : .43)));
 const taps=[[.063,392],[.147,494]];
 let seed=127,soil=0;
 const tau=2*Math.PI;
 for(let i=0;i<samples.length;i++){
  const t=i/rate;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const air=seed/2147483648-1;
  soil+=.18*(air-soil);
  const fade=Math.min(1,t/.006,(samples.length-1-i)/(.032*rate));
  let value=0;
  if(sow){
   // A short brush across the soil followed by two seed taps.
   value=soil*.18*Math.exp(-20*t);
   for(const [delay,pitch] of taps){
    const u=t-delay;
    if(u<0)continue;
    value+=Math.min(1,u/.003)*Math.exp(-35*u)*(.087*Math.sin(tau*pitch*u)+.055*soil);
   }
  }else{
   // Leaf rustle, a rising root pop, then a light ring from the trellis.
   value=(air-soil)*.044*Math.exp(-28*t);
   value+=.108*Math.sin(tau*(178*t+1160*t*t))*Math.exp(-23*t);
   const u=t-.086;
   if(u>0)value+=Math.min(1,u/.006)*Math.exp(-12*u)*(.064*Math.sin(tau*784*u)+.02*Math.sin(tau*1175*u));
  }
  samples[i]=value*fade;
 }
 return samples;
}
