import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WorldSounds,cueLane,effectChannel} from '../src/audio/world-sounds.ts';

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
  createBuffer(_n:number,length:number){return {copyToChannel(){},getChannelData:()=>new Float32Array(length)};}
  createGain(){return {gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}};}
 }
 for(const [key,value] of Object.entries({document:{hidden:false},AudioContext:Context})){
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>{if(prior)Object.defineProperty(globalThis,key,prior);else Reflect.deleteProperty(globalThis,key);});
 }
 await Promise.all([sounds.enable(),sounds.enable(),sounds.enable()]);
 assert(sounds.enabled);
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
 assert.equal(active.size,0);
 sounds.play('door');
 assert.equal(active.size,1);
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
