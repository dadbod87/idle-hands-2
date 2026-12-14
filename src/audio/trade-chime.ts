// Leave the initial impact to the tools. A soft struck bar answers the
// last knock. Only the final rank resolves the phrase at the octave.
export type TradeCue='trade-rank'|'trade-mastery';
export function renderTradeChime(cue:TradeCue,rate:number){
 const master=cue==='trade-mastery';
 const data=new Float32Array(Math.round(rate*(master?1.32:.96)));
 const notes=master?[293.665,369.994,440,587.33]:[293.665,369.994,440];
 for(const [n,pitch] of notes.entries()){
  const start=Math.round(rate*(.24+[0,.105,.22,.42][n]));
  const w=2*Math.PI*pitch;
  for(let i=start;i<data.length;i++){
   const t=(i-start)/rate;
   const env=Math.min(1,t/.005,(data.length-1-i)/(.055*rate));
   const bar=Math.sin(w*t)*Math.exp(-6*t)+.28*Math.sin(w*2.01*t)*Math.exp(-11*t);
   const tap=.16*Math.sin(w*3.97*t)*Math.exp(-44*t);
   data[i]+=.092*env*(bar+tap);
  }
 }
 return data;
}
