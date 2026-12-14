// Short, pitched mechanical accents. The repeated partials trail off like
// reflections from the far bank. They use the existing activity voice.
export const CAVE_CUES=['glass-west','glass-east','letter-lock','paper-wings'] as const;
export type CaveCue=typeof CAVE_CUES[number];
const durations={'glass-west':.51,'glass-east':.56,'letter-lock':1.08,'paper-wings':.68};
export function caveSound(id:CaveCue,rate:number){
 const out=new Float32Array(Math.round(rate*durations[id]));
 function tone(start:number,hz:number,gain:number,decay:number,bend=0){
  const offset=Math.round(start*rate);
  for(let i=offset;i<out.length;i++){
   const t=(i-offset)/rate;
   const env=Math.min(1,t/.004,(out.length-1-i)/(.032*rate))*Math.exp(-decay*t);
   out[i]+=gain*env*Math.sin(2*Math.PI*(hz*t+bend*t*t));
  }
 }
 if(id==='paper-wings'){
  for(const [i,hz] of [659.255,880,1318.51].entries()){
   tone(.082*i,hz,.042,10,70);
   tone(.082*i,hz*1.004,.018,12,-85);
  }
 }else{
  const pitches=id==='letter-lock'?[440,659.255,880]:[id==='glass-west'?440:659.255];
  tone(0,183,.056,81,-420);
  tone(.024,1160,.038,89,-540);
  for(const [i,hz] of pitches.entries()){
   const at=.045+.127*i;
   tone(at,hz,.06,7);tone(at,hz*2.02,.018,15);
   tone(at+.093,hz*.998,.017,8);
  }
 }
 return out;
}
