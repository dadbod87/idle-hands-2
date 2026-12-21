// Normalized time so the art never changes the hearing's turn duration.
const ramp=(t:number,from:number,to:number)=>Math.min(1,Math.max(0,(t-from)/(to-from)));
const smooth=(t:number)=>t*t*(3-2*t);
export function tideMotion(t:number){
 const load=t>=.31?0:Math.sin(Math.PI*ramp(t,0,.31));
 const fall=ramp(t,.26,.52);
 const returnArm=smooth(ramp(t,.63,1));
 const strike=fall*fall*(1-returnArm)-.17*load;
 const hop=smooth(ramp(t,.035,.48));
 const splash=ramp(t,.52,1);
 const beam=smooth(ramp(t,.43,.71));
 const crack=ramp(t,.71,1);
 return {load,strike,hop,splash,beam,crack};
}
