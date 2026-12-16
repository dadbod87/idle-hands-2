// Original mono accents. Render once when the player enables effects.
export const GARDEN_CUES=['rose-gate','garden-sow','garden-pick','garden-wren','stake-cut','marker-bind','marker-set'] as const;
export type GardenCue=typeof GARDEN_CUES[number];

export function renderGardenCue(cue:GardenCue,rate:number){
 if(cue==='rose-gate'){
  // A brass thumb latch, a lighter answering leaf, then the dry brush
  // of the arch. Keep them inside one voice on the activity mixer.
  const out=new Float32Array(Math.round(rate*.417));
  let seed=113,low=0,high=0;
  for(let i=1;i<out.length-1;i++){
   const t=i/rate;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const n=seed/2147483648-1;
   low+=.09*(n-low);high+=.74*(n-high);
   const u=Math.max(0,(t-.052)/.365);
   const brush=.041*(high-low)*Math.sin(Math.PI*u)**2*(.7+.3*Math.sin(43*t));
   const latch=(s:number,f:number)=>s<=0?0:
    Math.min(1,s/.002)*Math.exp(-29*s)*(Math.sin(f*s)+.28*Math.sin(2.6*f*s));
   out[i]=brush+.086*latch(t-.008,2*Math.PI*985)+.073*latch(t-.082,2*Math.PI*658)
    +.068*latch(t-.135,2*Math.PI*223);
  }
  return out;
 }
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
 if(cue==='stake-cut'||cue==='marker-bind'||cue==='marker-set'){
  // One voice per receipt. A dry measuring click, two knots and a brass
  // pin, or a low knock with a brief flutter as the post seats.
  const cut=cue==='stake-cut',bind=cue==='marker-bind';
  const out=new Float32Array(Math.round(rate*(cut?.207:bind?.487:.351)));
  const notes=cut?[[0,628,.083,39],[.042,944,.045,29]]:
    bind?[[0,348,.075,33],[.098,435,.08,32],[.188,872,.072,14]]:
         [[0,183,.105,19],[.04,370,.047,23]];
  let seed=421,grain=0;
  for(let i=0;i<out.length;i++){
   const t=i/rate;
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   grain+=.29*(seed/2147483648-1-grain);
   let sound=0;
   for(const [start,hz,gain,decay] of notes){
    const u=t-start;
    if(u<=0)continue;
    const phase=2*Math.PI*hz*u;
    sound+=gain*Math.min(1,u/.0025)*Math.exp(-u*decay)*
      (Math.sin(phase)+.28*Math.sin(phase*2.63)+grain*.68);
   }
   if(!cut&&!bind)sound+=grain*.06*Math.sin(34*t)**2*Math.exp(-7*t);
   out[i]=sound*Math.min(1,(out.length-i-1)/(.014*rate));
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
