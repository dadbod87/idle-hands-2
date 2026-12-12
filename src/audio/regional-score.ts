import {renderAccent} from '../design/audio-sketch.ts';
import {addPluck} from './pluck.ts';
import {SCORE_FRAMES,SCORE_RATE} from './score.ts';

const mossbank=[
 {root:50,notes:[[69,.35],[72,1.15],[74,2]]},
 {root:48,notes:[[67,0],[69,1.6]]},
 {root:55,notes:[[71,.4],[74,1.15],[69,2.1]]},
 {root:53,notes:[[69,0],[67,1.8]]},
 {root:50,notes:[[65,.35],[69,1.4],[72,2.2]]},
 {root:57,notes:[[76,0],[74,1.8]]},
 {root:48,notes:[[67,.4],[72,1.35],[69,2.2]]},
 {root:50,notes:[[65,.4],[62,1.9]]},
] as const;

const pumpworks=[
 {root:45,notes:[[60,1.5],[64,2.6]]},
 {root:45,notes:[[57,2.5]]},
 {root:41,notes:[[60,1],[65,2.65]]},
 {root:43,notes:[[62,1.35],[59,2.85]]},
 {root:45,notes:[[64,1.3],[67,2.4]]},
 {root:48,notes:[[60,1.9]]},
 {root:43,notes:[[62,1.35],[59,2.5]]},
 {root:45,notes:[[57,1.4]]},
] as const;

// An original 6/8 phrase with space between the two pulses of each bar.
const hiddenValley=[
 {root:50,notes:[[74,.6],[78,2.1],[81,3.3]]},
 {root:45,notes:[[76,.6],[81,2.1],[83,3.6],[81,4.9]]},
 {root:47,notes:[[78,.6],[74,2.2],[76,3.4]]},
 {root:43,notes:[[74,1],[71,3.2]]},
 {root:50,notes:[[74,.6],[78,2.1],[86,3.3]]},
 {root:43,notes:[[83,.6],[81,2.1],[79,3.4]]},
 {root:45,notes:[[76,.6],[74,2.2],[73,3.6],[76,4.8]]},
 {root:50,notes:[[78,.6],[76,2.1],[74,3.3]]},
] as const;

const regions={
 mossbank:{bars:mossbank,beats:3,bpm:66,accent:'gather',pitch:74,voiceSeconds:.145,gain:[.54,.25,.62]},
 pumpworks:{bars:pumpworks,beats:4,bpm:72,accent:'return',pitch:67,voiceSeconds:.11,gain:[.49,.21,.42]},
 'hidden-valley':{bars:hiddenValley,beats:6,bpm:150,accent:'gather',pitch:74,voiceSeconds:.17,gain:[.48,.22,.43]},
} as const;
type RegionalScore=keyof typeof regions;

export function isRegionalScore(score:string):score is RegionalScore {
 return Object.hasOwn(regions,score);
}

export function renderRegionalScore(score:RegionalScore){
 const {bars,beats,bpm,accent,pitch:samplePitch,voiceSeconds,gain:[rootGain,octaveGain,melodyGain]}=regions[score];
 const beat=60/bpm;
 const source=renderAccent(accent);
 const voice=source.subarray(0,Math.floor(SCORE_RATE*voiceSeconds));
 const release=Math.ceil(SCORE_RATE*.035);
 const phrase=new Float32Array(SCORE_FRAMES[score]);
 const add=(pitch:number,at:number,gain:number)=>{
  addPluck(phrase,voice,Math.round(at*beat*SCORE_RATE),2**((pitch-samplePitch)/12),gain,release);
 };
 for(const [index,bar] of bars.entries()){
  const start=index*beats;
  add(bar.root,start,rootGain);
  add(bar.root+12,start+beats/2,octaveGain);
  for(const [pitch,time] of bar.notes)add(pitch,start+time,melodyGain);
 }
 return phrase;
}
