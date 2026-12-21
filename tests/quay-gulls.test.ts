import assert from 'node:assert/strict';
import {test} from 'node:test';
import {crumbs,QuayFlock} from '../src/game/quay-gulls.ts';
import {gullFlight} from '../src/audio/quay-gulls.ts';
import {cueLane,effectChannel} from '../src/audio/world-sounds.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';

test('the square flock needs a footstep and settles before another takeoff',()=>{
 const flock=new QuayFlock(),far={x:26,y:22};
 assert.equal(flock.update(100,crumbs[0],false),false);
 assert.equal(flock.update(150,far,true),false);
 assert.equal(flock.update(200,crumbs[0],true),true);
 assert.equal(flock.pose(1,260).lift,0);
 assert.ok(flock.pose(0,260).lift>0);
 assert.ok(flock.pose(1,875).lift>58);
 for(let t=250;t<10000;t+=50)assert.equal(flock.update(t,crumbs[1],true),false);
 assert.equal(flock.state,'rest');
 flock.update(11000,far,true);assert.equal(flock.state,'rest');
 flock.update(18000,far,true);assert.equal(flock.state,'home');
 flock.update(20000,far,true);
 const pose=flock.pose(0,20000);
 assert.equal(pose.x,crumbs[0].x);assert.equal(pose.lift,0);
 assert.equal(flock.update(20300,crumbs[0],true),true);
});

test('wings use their own quiet activity voice with no attack click',()=>{
 const clip=gullFlight(AUDIO_RATE);
 assert.equal(clip[0],0);assert.equal(Math.abs(clip.at(-1)!),0);
 const peak=clip.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
 assert(peak>.005&&peak<.1);
 assert.equal(effectChannel('gull-flight'),'activity');
 for(const cue of ['gather','grass-left','trade-rank','lunge'] as const)
  assert.notEqual(cueLane('gull-flight'),cueLane(cue));
});
