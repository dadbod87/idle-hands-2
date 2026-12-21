import {actionSound,kitchen,counters} from '../src/audio/pan-and-counters.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WorldSounds,cueLane,effectChannel,rewardCue} from '../src/audio/world-sounds.ts';

test('combat warnings survive a swing, contact and an unrelated pickup',async t=>{
 const sounds=new WorldSounds(()=>{});
 const active=new Set<object>();
 class Source{
  start(){active.add(this);}
  stop(){active.delete(this);}
  connect(){} disconnect(){}
 }
 class Context{
  state='running';currentTime=0;
  async resume(){} async close(){}
  createBufferSource(){return new Source();}
  createBuffer(_n:number,length:number){return {length,copyToChannel(){},getChannelData:()=>new Float32Array(length)};}
  createGain(){return {gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}};}
 }
 let clock=0;
 for(const [key,value] of Object.entries({document:{hidden:false},AudioContext:Context,performance:{now:()=>clock}})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else Reflect.deleteProperty(globalThis,key);});
 }
 const enabling=Promise.all([sounds.enable(),sounds.enable(),sounds.enable()]);
 sounds.play('door');sounds.play('snuff');sounds.play('lunge');
 await enabling;
 assert.equal(active.size,1);
 assert.equal(([...active][0] as {buffer:{length:number}}).buffer.length,actionSound('snuff',AUDIO_RATE).length);
 sounds.disable();
 const expired=sounds.enable();
 sounds.play('door');clock+=241;
 await expired;
 assert.equal(active.size,0);
 sounds.disable();
 const cancelled=sounds.enable();
 sounds.play('snuff');sounds.disable();
 await cancelled;
 assert.equal(active.size,0);
 const muted=sounds.enable();
 sounds.play('snuff');sounds.setVolume(0);sounds.setVolume(.5);
 await muted;
 assert.equal(active.size,0);
 assert(sounds.enabled);
 assert.equal(sounds.chime('02X1',true),undefined);
 assert.equal(sounds.chime('0211',false),true);
 const sample=[...active][0] as {buffer:{length:number}};
 assert.equal(sounds.chime('0211',true),true);
 assert.equal(active.size,1);
 assert.ok(([...active][0] as typeof sample).buffer.length>sample.buffer.length);
 sounds.play('door');assert.equal(active.size,1);
 sounds.disable();await sounds.enable();
 sounds.play('lunge');
 const warning=[...active][0];
 sounds.play('swing');
 sounds.play('block');
 sounds.play('gather');
 assert.equal(active.size,4);
 assert(active.has(warning));
 sounds.play('splash');
 assert.equal(active.size,4);
 assert(!active.has(warning));
 sounds.setRainPreference(true);
 sounds.setOutdoorDrizzle(true);
 assert.equal(active.size,5);
 sounds.setBrook(.25);
 const current=[...active].at(-1);
 sounds.setBrook(1);
 assert.equal(active.size,6);
 assert.ok(active.has(current!));
 sounds.setRainPreference(false);
 assert.equal(active.size,5);
 assert.ok(active.has(current!));
 sounds.setLevel('weather',0);
 assert.equal(active.size,4);
 assert.ok(sounds.play('opening'));
 const opening=[...active].at(-1);
 sounds.play('swing');
 sounds.play('counter');
 assert.equal(active.size,5);
 assert.ok(active.has(opening!));
 sounds.disable();
 assert.equal(active.size,0);
 sounds.setLevel('combat',0);
 await sounds.toggle();
 sounds.play('contact');
 for(const cue of counters)assert.equal(sounds.play(cue),undefined);
 for(const cue of ['hart-echo','hart-dodge','hart-reflect'] as const)assert.equal(sounds.play(cue),undefined);
 assert.equal(active.size,0);
 sounds.play('field-rank');
 assert.equal(active.size,0);
 sounds.play('door');
 assert.equal(active.size,1);
 for(const cue of kitchen){
  assert.ok(sounds.play(cue));assert.equal(active.size,1);
 }
 sounds.setLevel('activity',0);
 for(const cue of kitchen)assert.equal(sounds.play(cue),undefined);
 sounds.setLevel('combat',1);
 assert.ok(sounds.play('double-knock'));
 const knock=[...active].at(-1);
 for(const cue of counters){
  assert.ok(sounds.play(cue));assert.ok(active.has(knock!));
 }
 sounds.disable();
 assert.equal(active.size,0);
});
test('separate mix controls ignore invalid numbers and leave the master level alone',()=>{
 const sound=new WorldSounds(()=>{});
 sound.setLevel('activity',.3);
 for(const bad of [-1,2,Infinity,NaN])sound.setLevel('activity',bad);
 assert.equal(sound.level('activity'),.3);
 assert.equal(sound.level('combat'),1);
 assert.equal(sound.volume,.55);
 assert.equal(effectChannel('equip'),'activity');
 assert.equal(cueLane('briar-rustle'),'warning');
 assert.equal(cueLane('sweep'),'warning');
 assert.equal(cueLane('double-croak'),'warning');
 assert.equal(cueLane('double-knock'),'warning');
 assert.notEqual(cueLane('tunnel-roll'),cueLane('wax-crack'));
 assert.notEqual(cueLane('double-croak'),cueLane('skim'));
 assert.equal(cueLane('pressure'),'warning');
 assert.equal(cueLane('counter'),'impact');
});

test('Skim does not silence the incoming splash and a prize bell leaves the winning counter intact',()=>{
 for(const sound of ['skim','night-bell','silent-bell'] as const){
  assert.equal(effectChannel(sound),'combat');
  for(const other of ['splash','opening','counter'] as const)assert.notEqual(cueLane(sound),cueLane(other));
 }
});

import {renderTradeChime} from '../src/audio/trade-chime.ts';
import {AUDIO_RATE,audioMetrics} from '../src/design/audio-sketch.ts';
test('rank chimes leave the tool attack clear and mastery adds an octave',()=>{
 const rank=renderTradeChime('trade-rank',AUDIO_RATE);
 const master=renderTradeChime('trade-mastery',AUDIO_RATE);
 for(const [cue,clip] of [['trade-rank',rank],['trade-mastery',master]] as const){
  const m=audioMetrics(clip);
  assert.equal(effectChannel(cue),'activity');
  assert.notEqual(cueLane(cue),cueLane('gather'));
  assert.notEqual(cueLane(cue),cueLane('opening'));
  assert.equal(m.first,0);
  assert.equal(m.last,0);
  assert.ok(m.peak<.18&&m.rms>.025&&m.maximumAdjacentDelta<.04);
  assert.ok(clip.slice(0,.24*AUDIO_RATE).every(n=>n===0));
  assert.deepEqual(renderTradeChime(cue,AUDIO_RATE),clip);
 }
 assert.deepEqual(rank.slice(0,.66*AUDIO_RATE),master.slice(0,.66*AUDIO_RATE));
 assert.ok(audioMetrics(master.slice(AUDIO_RATE)).rms>.003);
 assert.equal(cueLane('trade-rank'),cueLane('trade-mastery'));
});

test('Stormhart casting, dodging and returning lightning obey the combat slider independently of the pond',()=>{
 for(const cue of ['hart-echo','hart-dodge','hart-reflect'] as const)assert.equal(effectChannel(cue),'combat');
 assert.equal(effectChannel('pond-mid'),'activity');
 assert.equal(cueLane('hart-dodge'),'impact');
 assert.equal(cueLane('hart-reflect'),'impact');
 assert.notEqual(cueLane('hart-echo'),cueLane('hart-dodge'));
});

import {renderFieldCue} from '../src/audio/combat-cues.ts';
test('combat promotion leaves the attack audible and takes no voice from the next warning',()=>{
 const rate=22050,clip=renderFieldCue('field-rank',rate);
 assert.equal(effectChannel('field-rank'),'combat');
 for(const voice of ['counter','lunge','opening','stamp','swing','trade-rank'] as const)
  assert.notEqual(cueLane('field-rank'),cueLane(voice));
 assert.ok(clip.slice(0,Math.floor(.047*rate)).every(n=>n===0));
 assert.ok(clip.some(n=>Math.abs(n)>.06));
});

test('a counter carries a short metallic answer after the swish, without masking the next warning',()=>{
 for(const rate of [22050,44100,48000]){
  const hit=renderFieldCue('counter',rate),swing=renderFieldCue('swing',rate);
  const warning=renderFieldCue('briar-rustle',rate);
  assert.equal(new Set((['counter','swing','briar-rustle'] as const).map(cueLane)).size,3);
  assert.ok(warning.every((x,i)=>Math.abs(x+(hit[i]??0)+(swing[i]??0))<.4));
  const band=(hz:number)=>{
   let a=0,b=0;
   const from=Math.round(.07*rate),to=Math.round(.135*rate);
   for(let i=from;i<to;i++){
    const phase=i*2*Math.PI*hz/rate;
    a+=hit[i]*Math.cos(phase);b+=hit[i]*Math.sin(phase);
   }
   return Math.hypot(a,b)/(to-from);
  };
  assert.ok(band(784)>.012&&band(784)>band(640)*5);
  const sweep=renderFieldCue('sweep',rate);
  const energy=(from:number,to:number)=>sweep.slice(Math.floor(from*sweep.length),Math.floor(to*sweep.length))
   .reduce((sum,n)=>sum+n*n,0);
  const gap=energy(.44,.56);
  assert.ok(energy(.19,.31)>gap*20&&energy(.69,.81)>gap*20);
 }
});

test('woodland loans and repair stages use the same confirmed sounds in both modes',()=>{
 const cue=(action:string)=>rewardCue({kind:'outing',outingAction:{action}});
 for(const action of ['start','borrow'])assert.equal(cue(action),'equip');
 for(const action of ['align','pin'])assert.equal(cue(action),'gear-click');
 assert.equal(cue('secure'),'gear-mesh');
 assert.equal(cue('finish'),'craft');
 for(const action of ['leave','detour','cross','preview'])assert.equal(cue(action),undefined);
});

test('pan and counter transients are bounded, distinct and have silent edges',()=>{
 const lengths=new Set<number>();
 for(const cue of [...kitchen,...counters]){
  const clip=actionSound(cue,22050);
  assert.equal(effectChannel(cue),kitchen.some(id=>id===cue)?'activity':'combat');
  assert.ok(!lengths.has(clip.length));lengths.add(clip.length);
  assert.equal(Math.abs(clip[0])+Math.abs(clip.at(-1)!),0);
  let peak=0,energy=0;
  for(const sample of clip){peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;}
  assert.ok(peak>.025&&peak<.32&&energy/clip.length>.00002,cue);
 }
});
