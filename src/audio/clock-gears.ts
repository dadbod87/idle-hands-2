export const gearCues=['gear-click','gear-mesh'] as const;
export type GearCue=typeof gearCues[number];

// Two short teeth of a ratchet. The second catches on a brass spring only
// when the reduction is correct. No repeating ticks in an idle workshop.
export function gearSound(cue:GearCue,rate:number){
 const meshed=cue==='gear-mesh';
 const samples=new Float32Array(Math.round(rate*(meshed?.46:.13)));
 function tap(start:number,pitch:number,gain:number,decay:number){
  const offset=Math.round(rate*start);
  for(let i=offset;i<samples.length;i++){
   const t=(i-offset)/rate;
   const phase=t*pitch*Math.PI*2;
   const tail=Math.min(1,(samples.length-i-1)/(.014*rate));
   samples[i]+=gain*Math.min(1,t/.0015)*Math.exp(-t*decay)*tail*
    (Math.sin(phase)+.27*Math.sin(phase*2.09)+.19*Math.sin(phase*3.37));
  }
 }
 tap(0,527,.114,98);tap(.035,352,.085,63);
 if(meshed){tap(.058,784,.079,11);tap(.12,1174.66,.045,14);}
 return samples;
}
