// Short, pitched mechanical accents. The repeated partials trail off like
// reflections from the far bank. They use the existing activity voice.
export const CAVE_CUES=['glass-west','glass-east','letter-lock','paper-wings'] as const;
export const HEARING_CUES=['double-knock','tunnel-roll','root-chord','claw-snap','wax-crack','stone-step','appeal-upheld'] as const;
export const DACE_CUES=['dace-rise','dace-fall','dace-song'] as const;
export type CaveCue=typeof DACE_CUES[number]|typeof CAVE_CUES[number]|typeof HEARING_CUES[number];
const durations={'dace-rise':.39,'dace-fall':.45,'dace-song':1.22,'double-knock':.57,'tunnel-roll':.48,'root-chord':.86,'glass-west':.51,'glass-east':.56,'letter-lock':1.08,'paper-wings':.68,'claw-snap':.29,'wax-crack':.61,'stone-step':.37,'appeal-upheld':1.32};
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
 // Paired shell clicks, a falling drop and a bright wax fracture use
 // distinct rhythms, even when the high partials disappear on small speakers.
 if(id==='dace-rise'||id==='dace-fall'||id==='dace-song'){
  const notes=id==='dace-rise'?[392,587]:id==='dace-fall'?[784,659]:[392,587,659,988,1175];
  notes.forEach((hz,i)=>{
   tone(.105*i,hz,.065,8);
   tone(.105*i,hz*.46,.058,31,hz*2.6);
   tone(.105*i+.066,hz*2,.018,10);
  });
 }else if(id==='double-knock'){
  for(const [at,hz] of [[0,310],[.145,462]]){
   tone(at,hz,.077,20,-300);
   tone(at+.009,hz*3.12,.042,49,-500);
   tone(at+.024,hz*.52,.044,12,-97);
  }
 }else if(id==='tunnel-roll'){
  for(const at of [0,.09,.15,.2]){tone(at,118+at*240,.083,22,-155);tone(at,402,.035,53,-340);}
 }else if(id==='root-chord'){
  tone(0,196,.062,14);tone(.041,392,.056,8);tone(.113,587.33,.054,7);tone(.185,987.77,.045,6);
 }else if(id==='claw-snap'){
  for(const at of [0,.068]){
   tone(at,228,.092,38,-470);tone(at,1180,.065,94,-710);
   tone(at+.011,466,.04,50,-315);
  }
 }else if(id==='stone-step'){
  tone(0,165,.064,28,-108);tone(.023,347,.038,28,280);tone(.085,534,.03,21,182);
 }else if(id==='wax-crack'){
  tone(0,293,.068,44,-290);tone(.006,1461,.047,80,-1200);
  tone(.03,587.33,.056,10);tone(.104,880,.045,11);
  tone(.157,1175,.022,13);
 }else if(id==='appeal-upheld'){
  for(const [i,hz] of [293.66,440,587.33,739.99,880].entries()){
   const at=i*.105;
   tone(at,hz,.061,6.8);tone(at+.002,hz*2.002,.016,11);
   tone(at+.073,hz*.998,.012,8);
  }
 }else if(id==='paper-wings'){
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
