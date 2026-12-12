import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MAX_FIXTURE_RESIDENTS} from '../server/http.ts';
import {TransportAdmission,BoundedStream,type StreamCloseReason} from '../server/transport.ts';
test('transport budgets admit twenty unique residents and bound fixed member/global keys',()=>{
 let now=0;const ids=Array.from({length:20},(_,i)=>'resident-'+i),guard=new TransportAdmission(ids,()=>now),releases:Array<()=>void>=[];
 for(const id of ids){assert.ok(guard.rate('login',id));const release=guard.acquire('login',id);assert.ok(release);releases.push(release);assert.ok(guard.rate('events',id));assert.ok(guard.acquire('events',id));}
 for(const release of releases){release();release();}assert.equal(guard.metrics.activeRequests,0);assert.equal(guard.metrics.activeStreams,20);assert.equal(guard.metrics.peakRequests,20);
 for(let n=0;n<59;n++)assert.ok(guard.rate('snapshot',ids[0]));assert.ok(guard.rate('snapshot',ids[0]));assert.equal(guard.rate('snapshot',ids[0]),false);assert.ok(guard.rate('snapshot',ids[1]));now=9999;assert.equal(guard.rate('snapshot',ids[0]),false);now=10000;assert.ok(guard.rate('snapshot',ids[0]));now=-100;assert.ok(guard.rate('snapshot',ids[0]));assert.throws(()=>guard.rate('snapshot','arbitrary'));assert.throws(()=>guard.acquire('events','arbitrary'));
 const global=new TransportAdmission(ids,()=>0);for(let n=0;n<120;n++)assert.ok(global.rate('login'));assert.equal(global.rate('login'),false);
});
test('transport admission caps duplicate streams and snapshots, releasing exactly once',()=>{
 const guard=new TransportAdmission(['a']);const first=guard.acquire('events','a')!,second=guard.acquire('events','a')!;assert.ok(first);assert.ok(second);assert.equal(guard.acquire('events','a'),null);first();first();const third=guard.acquire('events','a');assert.ok(third);second();third();assert.equal(guard.metrics.activeStreams,0);
 const one=guard.acquire('snapshot','a')!,two=guard.acquire('snapshot','a')!;assert.equal(guard.acquire('snapshot','a'),null);one();two();assert.equal(guard.metrics.activeRequests,0);assert.equal(guard.metrics.rejectedCapacity,2);
});
function fixture(){let now=0;const frames:string[]=[],reasons:StreamCloseReason[]=[];const sink={writableEnded:false,destroyed:false,write:(frame:string)=>{frames.push(frame);return true;},end(){this.writableEnded=true;},destroy(){this.destroyed=true;}};return{sink,frames,reasons,stream:new BoundedStream(sink,100,()=>now,reason=>reasons.push(reason)),time:(value:number)=>now=value};}
test('bounded stream closes on first backpressure without retrying or retaining later frames',()=>{const f=fixture();f.sink.write=frame=>{f.frames.push(frame);return false;};assert.equal(f.stream.event('ready',{}),false);f.stream.heartbeat();f.stream.presence([]);f.stream.close();assert.equal(f.frames.length,1);assert.ok(f.sink.destroyed);assert.deepEqual(f.reasons,['backpressure']);assert.equal(f.stream.metrics.submittedFrames,1);});
test('bounded stream always sends first empty presence then suppresses unchanged data only per connection',()=>{const f=fixture();assert.ok(f.stream.presence([]));assert.equal(f.stream.presence([]),false);assert.ok(f.stream.presence([{id:'a'}]));assert.ok(f.stream.presence([]));assert.equal(f.frames.length,3);assert.equal(f.stream.metrics.suppressedPresence,1);const second=fixture();assert.ok(second.stream.presence([]));});
test('established stream expires at inclusive deadline, stays closed on rollback and bounds frame size',()=>{const f=fixture();f.time(99);assert.ok(f.stream.heartbeat());f.time(100);assert.equal(f.stream.check(),false);assert.ok(f.sink.writableEnded);f.time(0);assert.equal(f.stream.event('ready',{}),false);assert.deepEqual(f.reasons,['expired']);const large=fixture();assert.equal(large.stream.event('large','x'.repeat(65536)),false);assert.equal(large.frames.length,0);assert.deepEqual(large.reasons,['oversize']);});

test('parsed login member checks do not double-count the prior global admission',()=>{const guard=new TransportAdmission(['a','b'],()=>0);for(let n=0;n<10;n++){assert.ok(guard.rate('login'));assert.ok(guard.memberRate('login','a'));}assert.ok(guard.rate('login'));assert.equal(guard.memberRate('login','a'),false);assert.ok(guard.memberRate('login','b'));for(let n=11;n<120;n++)assert.ok(guard.rate('login'));assert.equal(guard.rate('login'),false);assert.throws(()=>guard.memberRate('login','outsider'));});

test('the larger synthetic roster retains the 64-stream cap',()=>{
 const ids=Array.from({length:MAX_FIXTURE_RESIDENTS},(_,index)=>'r'+index);
 const guard=new TransportAdmission(ids);
 const release:Array<()=>void>=[];
 assert.ok(ids.length>32);
 for(const id of ids.slice(0,32)){
  for(let index=0;index<2;index++){
   const done=guard.acquire('events',id);
   assert.ok(done);
   release.push(done);
  }
 }
 assert.equal(guard.metrics.activeStreams,64);
 assert.equal(guard.acquire('events',ids[32]),null);
 assert.equal(guard.acquire('events'),null);
 for(const done of release)done();
 assert.equal(guard.metrics.activeStreams,0);
});
