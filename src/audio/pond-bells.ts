// A minor triad. Two slightly detuned overtones die away before the body.
export const POND_NOTES=['pond-low','pond-mid','pond-high'] as const;
export type PondNote=typeof POND_NOTES[number];
export const pitch=(note:PondNote)=>[440,523.251,659.255][POND_NOTES.indexOf(note)];
export function renderPondBell(note:PondNote,rate:number){
 const data=new Float32Array(Math.round(.78*rate));
 const w=2*Math.PI*pitch(note);
 for(let i=0;i<data.length;i++){
  const t=i/rate;
  const envelope=Math.min(1,t/.006,(data.length-1-i)/(.06*rate));
  const body=Math.sin(w*t)*Math.exp(-4.8*t);
  const edge=.34*Math.sin(2.012*w*t)*Math.exp(-9*t)+.16*Math.sin(3.96*w*t)*Math.exp(-18*t);
  data[i]=envelope*.098*(body+edge);
 }
 return data;
}
