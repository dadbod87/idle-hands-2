import {hollowMix,hollowScore,type MixState} from '../../src/audio/hollow-score.ts';

export class HollowMusic{
 private buses:GainNode[]=[];
 private state:MixState='silent';
 private level=1;
 setVolume(volume:number){
  this.level=volume;
  this.apply();
 }
 start(context:AudioContext){
  if(this.buses.length)return;
  const {tune,beat}=hollowScore(22050);
  const at=context.currentTime+.05;
  for(const data of [tune,beat]){
   const gain=context.createGain();
   gain.gain.value=0;
   gain.connect(context.destination);
   const buffer=context.createBuffer(1,data.length,22050);
   buffer.getChannelData(0).set(data);
   const source=context.createBufferSource();
   source.buffer=buffer;
   source.loop=true;
   source.connect(gain);
   source.start(at);
   this.buses.push(gain);
  }
 }
 mix(next:MixState){
  if(next===this.state||!this.buses.length)return;
  this.state=next;
  this.apply();
 }
 private apply(){
  const next=this.state;
  const levels=hollowMix(next);
  for(const [index,bus] of this.buses.entries()){
   const time=bus.context.currentTime;
   bus.gain.cancelScheduledValues(time);
   bus.gain.setTargetAtTime(levels[index]!*this.level,time,next==='silent' ? .008:next==='warning' ? .04:.22);
  }
 }
}
