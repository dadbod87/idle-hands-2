// An eight-bar lilting tune in D Dorian. A low plucked string answers
// the wooden keys. The dry stomp lives on its own bus during combat.
const melody=[
 [0,12],[2,15],[3,19],[5,17],[6,14],[8,10],[10,12],
 [12,7],[14,10],[15,14],[16,15],[18,12],[21,7],
 [24,12],[25,14],[27,15],[29,19],[30,21],[32,19],[33,17],
 [36,14],[38,10],[39,7],[41,10],[42,12],[45,0],
] as const;
const roots=[0,-2,-5,0,0,-5,-2,0];
const eighth=.32;
export function hollowScore(rate:number){
 const frames=Math.round(48*eighth*rate);
 const tune=new Float32Array(frames),beat=new Float32Array(frames);
 function note(at:number,key:number,bass:boolean){
  const frequency=146.8324*2**(key/12),duration=bass?1.18:.82;
  const start=Math.round(at*eighth*rate);
  for(let i=0;i<duration*rate;i++){
   const t=i/rate,angle=2*Math.PI*frequency*t;
   const shape=Math.min(1,t/.009,(duration-t)/.08)*Math.exp(-(bass?3.2:5.4)*t);
   const body=Math.sin(angle)+.32*Math.sin(2.008*angle)*Math.exp(-7*t);
   const ring=bass ? .12*Math.sin(3*angle):.21*Math.sin(3.97*angle)*Math.exp(-13*t);
   tune[(start+i)%frames]+=shape*(body+ring)*(bass ? .032:.036);
  }
 }
 for(const [index,root] of roots.entries()){
  note(6*index,root,true);
  note(6*index+3,root+7,true);
 }
 for(const [at,key] of melody)note(at,key,false);
 for(let pulse=0;pulse<48;pulse++){
  if(pulse%3===1)continue;
  const start=Math.round(pulse*eighth*rate);
  const low=pulse%3===0;
  for(let i=0;i<rate*.24;i++){
   const t=i/rate;
   const envelope=Math.min(1,t/.004,(.24-t)/.04)*Math.exp(-t*(low?17:38));
   beat[start+i]=envelope*(low ? .048:.018)*Math.sin(2*Math.PI*((low?86:271)*t+1-Math.exp(-t*48)));
  }
 }
 return {tune,beat};
}

export type MixState='silent'|'trail'|'fight'|'warning'|'finish';
export function hollowMix(state:MixState){
 switch(state){
  case 'silent':return [0,0];
  case 'trail':return [.62,0];
  case 'fight':return [.47,.55];
  case 'warning':return [.21,.12];
  case 'finish':return [.54,0];
 }
}
