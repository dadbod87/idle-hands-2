// A short wooden knock and a quieter pitched overtone. Each collected
// acorn climbs the same chord. Leave the lower band open for the bear.
export function acornChime(count:number,rate:number){
 const hz=[523.25,659.25,783.99,1046.5][count-1];
 if(!hz||!Number.isFinite(rate)||rate<8000||rate>384000)throw new RangeError('Unknown acorn note');
 const data=new Float32Array(Math.round(rate*.145));
 for(let i=1;i<data.length-1;i++){
  const t=i/rate,phase=Math.PI*2*hz*t;
  const envelope=Math.min(1,t/.003)*Math.exp(-t*31)*(1-i/data.length);
  data[i]=.063*envelope*(Math.sin(phase)+.38*Math.sin(phase*2.71)*Math.exp(-t*82));
 }
 return data;
}
