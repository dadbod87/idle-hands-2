import {worlds,type Point,type Room} from '../game/world.ts';

const south=worlds.square.stops.find(stop=>stop.id==='trail-gate')!.point;
const north=worlds.trail.stops.find(stop=>stop.id==='trail-exit')!.point;

// Both spawns are on the same stretch of water. Keep a flat centre so
// a room handoff can't restart the swell or announce itself in the mix.
export function brookLevel(room:Room,feet?:Point){
 const centre=room==='square'?south:room==='trail'?north:undefined;
 if(!centre||!feet)return 0;
 const distance=Math.hypot(feet.x-centre.x,feet.y-centre.y);
 if(!Number.isFinite(distance))return 0;
 const t=Math.min(1,Math.max(0,(8-distance)/5.75));
 return Math.round(32*t*t*(3-2*t))/32;
}

const rate=12000;
export function streamSamples(){
 const pcm=new Float32Array(rate*6);
 let seed=4097,low=0,deep=0,foam=0;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 for(let i=0;i<pcm.length;i++){
  const n=2*random()-1,phase=2*Math.PI*i/pcm.length;
  low+=.12*(n-low);deep+=.022*(low-deep);foam+=.48*(n-foam);
  const swell=.68+.12*Math.sin(phase*3)+.09*Math.sin(phase*5+.75);
  pcm[i]=((low-deep)*1.45+(foam-low)*.14)*swell;
 }
 // Small rising bubbles against the pilings, in irregular pairs.
 for(let j=0;j<17;j++){
  const start=Math.floor(random()*(pcm.length-rate*.3));
  for(const delay of [0,.04+random()*.13]){
   const at=start+Math.floor(delay*rate),hz=370+random()*590;
   for(let i=0;i<rate*.124;i++){
    const t=i/rate;
    pcm[at+i]+=.14*Math.sin(2*Math.PI*hz*t*(1+t*2))*Math.min(1,t*250)*Math.exp(-35*t);
   }
  }
 }
 for(let i=0;i<120;i++){
  pcm[i]*=i/120;pcm[pcm.length-i-1]*=i/120;
 }
 return pcm;
}

// One looping voice per landmark. Distance updates change its gain only.
// Release the decoded buffer when the audio context is closed.
export class ProximityLoop{
 private buffer?:AudioBuffer;
 private playing?:{source:AudioBufferSourceNode;gain:GainNode};
 private level=0;
 private readonly render:()=>Float32Array;
 constructor(render:()=>Float32Array){this.render=render;}
 mix(context:AudioContext,bus:GainNode,level:number){
  if(level===this.level)return;
  if(!level){this.stop(context);return;}
  if(!this.playing){
   if(!this.buffer){
    const samples=this.render();
    this.buffer=context.createBuffer(1,samples.length,rate);
    this.buffer.getChannelData(0).set(samples);
   }
   const source=context.createBufferSource(),gain=context.createGain();
   source.loop=true;source.buffer=this.buffer;
   gain.gain.value=0;
   source.connect(gain);gain.connect(bus);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   this.playing={source,gain};
   source.start();
  }
  this.level=level;
  this.playing.gain.gain.setTargetAtTime(level,context.currentTime,.085);
 }
 stop(context:AudioContext,close=false){
  const voice=this.playing;
  this.playing=undefined;this.level=0;
  if(close)this.buffer=undefined;
  if(!voice)return;
  if(close){voice.gain.disconnect();voice.source.stop();return;}
  voice.gain.gain.setTargetAtTime(0,context.currentTime,.045);
  voice.source.stop(context.currentTime+.25);
 }
}
