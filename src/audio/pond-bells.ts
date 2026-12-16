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

// One activity voice for the home encore. No scheduled callbacks are left
// behind if a player leaves the panel or turns off effects during the tune.
export function renderPicnicChorus(notes:readonly number[],rate:number){
 const stride=Math.round(.23*rate);
 const bells=POND_NOTES.map(n=>renderPondBell(n,rate));
 const out=new Float32Array(stride*(notes.length-1)+bells[0].length);
 for(const [index,pad] of notes.entries()){
  const bell=bells[pad];
  for(let i=0;i<bell.length;i++)out[index*stride+i]+=.8*bell[i];
 }
 return out;
}

// The latch and the player's four notes share a single voice. Leaving
// immediately replaces it with the ordinary door. No timer survives a mute.
export function doorSong(notes:string,rate:number,door?:Float32Array){
 if(!/^[012]{4}$/.test(notes))return null;
 const melody=renderPicnicChorus([...notes].map(Number),rate);
 if(!door)return melody;
 const offset=Math.round(rate*.19);
 const out=new Float32Array(Math.max(door.length,offset+melody.length));
 out.set(door);
 for(let i=0;i<melody.length;i++)out[offset+i]+=.83*melody[i];
 return out;
}
