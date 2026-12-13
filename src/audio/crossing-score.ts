import {SCORE_RATE as rate} from './score.ts';

// The last watch. A six-beat lantern call on the ferry, answered in four in battle.
// Each line is a bass note, two open strings and the watchman's pipe.
const bars=[
 [38,57,65,69,0,72,74,0,69],
 [34,53,62,65,0,0,62,0,0],
 [41,57,60,0,65,67,69,0,72],
 [36,55,64,67,0,0,64,0,0],
 [38,57,65,62,0,69,77,0,76],
 [43,58,62,74,0,70,69,0,67],
 [34,53,62,65,0,0,62,0,65],
 [33,52,61,64,0,0,0,0,0],
 [38,57,65,74,0,77,81,0,79],
 [36,55,64,76,0,72,67,0,0],
 [31,53,58,70,0,69,65,0,64],
 [38,57,65,62,0,0,0,0,0],
];
export function renderCrossing(battle=false){
 const bar=battle?2:3;
 const samples=new Float32Array(bar*bars.length*rate);
 const tau=Math.PI*2;
 const sin=Math.sin;
 function note(at:number,midi:number,duration:number,gain:number,voice:'pluck'|'pipe'|'bow'|'drum'){
  const start=Math.round(at*rate),length=Math.min(samples.length-start,Math.round(duration*rate));
  const hz=440*2**((midi-69)/12);
  for(let j=0;j<length;j++){
   const t=j/rate,w=t*tau*hz;
   const edge=Math.min(1,(length-j-1)/(.09*rate));
   let x=0;
   if(voice==='pluck'){
    x=Math.min(1,t*260)*Math.exp(-3.5*t)*(sin(w)+.36*sin(w*2.002)+.18*sin(3*w)*Math.exp(-6*t));
   }else if(voice==='bow'){
    x=Math.sin(Math.PI*j/length)**.72*(sin(w)+.38*sin(w*1.004)+.21*sin(w*2));
   }else if(voice==='pipe'){
    const v=w+.055*sin(5*tau*t);
    x=Math.min(1,t*11)*Math.exp(-.62*t)*(sin(v)+.15*sin(2*v)+.05*sin(3*v));
   }else{
    x=Math.min(1,t*400)*Math.exp(-11*t)*sin(w+9*(1-Math.exp(-45*t)));
   }
   samples[start+j]+=x*edge*gain;
  }
 }
 bars.forEach(([root,a,b,...melody],i)=>{
  const at=i*bar;
  note(at,root,bar+.42,.021,'bow');
  note(at+.09,root+7,bar,.009,'bow');
  if(battle){
   [0,.75,1,1.75].forEach((beat,k)=>note(at+beat,k%2?44:36,.46,k%2?.033:.064,'drum'));
   [root+12,a,b,a,root+12,b,a,b].forEach((n,k)=>note(at+k*.25,n,.54,k%4?.023:.038,'pluck'));
  }else{
   [root+12,a,b,a+12,b,a].forEach((n,k)=>note(at+k*.5,n,1.7,k%3?.018:.031,'pluck'));
  }
  melody.forEach((n,k)=>{
   if(!n)return;
   const next=melody.slice(k+1).findIndex(Boolean);
   const len=next<0?6-k:next+1;
   note(at+k*bar/6+.035,n,len*bar/6*.96,battle?.026:.030,'pipe');
   if(!battle&&i%4===0&&k===0)note(at,n+12,2,.012,'pluck');
  });
 });
 // A short reflected answer over water. Leave the loop seam at zero.
 const echo=Math.round(rate*(battle?.19:.36));
 for(let i=echo;i<samples.length;i++)samples[i]+=samples[i-echo]*.19;
 for(let i=0;i<samples.length;i++)samples[i]*=Math.min(1,i/(rate*.02),(samples.length-1-i)/(rate*(battle?.08:.65)));
 samples[0]=samples[samples.length-1]=0;
 return samples;
}
