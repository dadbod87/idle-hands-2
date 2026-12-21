// Sample the loudest possible simultaneous peaks and compare the energy of
// incoming attacks to the ducked accompaniment over a complete score loop.
import assert from 'node:assert/strict';
import {hollowMix,hollowScore} from '../../src/audio/hollow-score.ts';
import {FIELD_CUES,renderFieldCue} from '../../src/audio/combat-cues.ts';
import {acornChime} from './acorn-chime.ts';
const rate=22050;
const {tune,beat}=hollowScore(rate);
const mix=state=>{
 const [a,b]=hollowMix(state);
 return tune.map((v,i)=>v*a+beat[i]*b);
};
function peak(samples){
 let max=0;
 for(const x of samples){
  assert.ok(Number.isFinite(x));
  max=Math.max(max,Math.abs(x));
 }
 return max;
}
const states=['trail','fight','warning','finish'];
const background=Object.fromEntries(states.map(state=>[state,peak(mix(state))]));
const loudest=Math.max(...Object.values(background));
const clips=[...FIELD_CUES,1,2,3,4];
const render=(id,hz)=>typeof id==='number'?acornChime(id,hz):renderFieldCue(id,hz);
const report={background,rates:[],tells:[]};
for(const hz of [8000,16000,22050,24000,32000,44100,48000,88200,96000,192000,384000]){
 const peaks=Object.fromEntries(clips.map(id=>{
  const clip=render(id,hz);
  const p=peak(clip);
  assert.ok(p>.005&&p<.25&&Math.abs(clip[0])<.0001&&clip.at(-1)===0,String(id));
  return [id,p];
 }));
 const group=[['skim','double-croak'],['skim','splash'],['skim','opening'],['night-bell','counter'],['silent-bell','counter'],['quickstep','briar-rustle'],['quickstep','sweep'],['swing','stamp'],['swing','seedpod'],
 ...[1,2,3,4].map(n=>[n,'opening','quickstep','swing','stamp'])];
 const bound=loudest+Math.max(...group.map(ids=>ids.reduce((v,k)=>v+peaks[k],0)));
 assert.ok(bound<1);
 report.rates.push({hz,bound});
}
for(const id of ['briar-rustle','sweep','opening']){
 const samples=render(id,rate);
 const bed=mix(id==='opening'?'fight':'warning');
 let music=0,signal=0;
 for(let i=0;i<samples.length;i++){
  music+=bed[i]**2;
  signal+=samples[i]**2;
 }
 let worst=music;
 for(let i=0;i<bed.length;i++){
  music+=bed[(i+samples.length)%bed.length]**2-bed[i]**2;
  worst=Math.max(music,worst);
 }
 report.tells.push({id,minDbOverBed:10*Math.log10(signal/worst)});
}
// On the warning-to-opening transition each Web Audio bus returns to
// combat over a 220 ms time constant. Integrate every possible starting
// sample against that envelope rather than assuming instant full music.
const duck=mix('warning'),fight=mix('fight');
const opening=render('opening',rate);
const level=opening.map((_,i)=>Math.exp(-i/(.22*rate)));
let hi=0;
for(let start=0;start<fight.length;start++){
 let power=0;
 for(let j=0;j<level.length;j++){
  const i=(start+j)%fight.length;
  const v=fight[i]+level[j]*(duck[i]-fight[i]);
  power+=v*v;
 }
 hi=Math.max(hi,power);
}
report.openingAfterWarningDb=10*Math.log10(opening.reduce((sum,x)=>sum+x*x,0)/hi);
console.log(JSON.stringify(report,null,2));
