// Short wooden shuttle, brushed yarn, then the paired notes of a taut warp.
export const shuttleCues=['shuttle-pass','warp-set'] as const;
export type ShuttleCue=typeof shuttleCues[number];
export function shuttleSound(cue:ShuttleCue,rate:number){
 const aligned=cue==='warp-set';
 const samples=new Float32Array(Math.round((aligned?.353:.158)*rate));
 let seed=1741,soft=0;
 for(let i=0;i<samples.length;i++){
  const t=i/rate,phase=t*2*Math.PI;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  soft+=.35*(seed/2147483648-1-soft);
  const thread=.062*soft*Math.sin(Math.PI*Math.min(1,t/.109))**2;
  const wood=(.068*Math.sin(289*phase)+.038*Math.sin(593*phase))*Math.exp(-52*t);
  const u=Math.max(0,t-.08);
  const lock=aligned?.044*(Math.sin(2*Math.PI*440*u)+Math.sin(2*Math.PI*659.25*u))*Math.exp(-11*u):0;
  samples[i]=(wood+thread+lock)*Math.min(1,t/.003,(samples.length-i-1)/(.025*rate));
 }
 return samples;
}
