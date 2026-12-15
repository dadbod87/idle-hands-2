// Preserve the wooden knock and its voice lifetime. Two short metallic
// contacts release the latch, then a worn hinge slips under tension.
export function hingedDoor(knock:Float32Array,rate:number){
 const out=new Float32Array(knock.length);
 const tau=Math.PI*2;
 for(let i=0;i<out.length;i++){
  const t=i/rate;
  let sample=.73*knock[i];
  for(const offset of [.012,.058]){
   const u=t-offset;
   if(u<0||u>.05)continue;
   const ring=offset<.05?1340:945;
   sample+=.088*Math.min(1,u/.0015)*Math.exp(-127*u)*
    (Math.sin(tau*ring*u)+.55*Math.sin(tau*ring*2.38*u));
  }
  const v=(t-.078)/.305;
  if(v>0&&v<1){
   const phase=tau*.305*(355*v+93*v*v-58*v*v*v)+.55*Math.sin(tau*8*v);
   const grip=.76+.24*Math.sin(tau*18*v);
   sample+=.05*grip*Math.sin(Math.PI*v)**2*(Math.sin(phase)+.33*Math.sin(2*phase)+.14*Math.sin(4*phase));
  }
  out[i]=Math.max(-.28,Math.min(.28,sample));
 }
 return out;
}
