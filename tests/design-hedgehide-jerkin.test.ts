import assert from 'node:assert/strict';
import test from 'node:test';
import {applyJerkinOrder,JERKIN_ORDER,jerkinMendQuote,sampleJerkinContact} from '../src/design/hedgehide-jerkin.ts';

test('certificate, table and materials gate the jerkin without clearing current armor',()=>{
 const initial={jerkin:null,stock:{scrap:1,supplies:2},wearing:'padded' as const};
 const trusted={at:1000,atTable:true,knowsPattern:true,sewingBusy:false};
 for(const override of [{atTable:false},{knowsPattern:false},{sewingBusy:true}]){
  const refused=applyJerkinOrder(initial,'order',{...trusted,...override});
  assert.equal(refused.ok,false);
  assert.equal(refused.next,initial);
 }
 const ordered=applyJerkinOrder(initial,'order',trusted);
 assert.ok(ordered.ok);
 assert.deepEqual(ordered.next.stock,{scrap:0,supplies:0});
 assert.equal(ordered.next.wearing,'padded');
 const ready=trusted.at+JERKIN_ORDER.durationMs;
 assert.equal(applyJerkinOrder(ordered.next,'collect',{...trusted,at:ready-1}).ok,false);
 const collected=applyJerkinOrder(ordered.next,'collect',{...trusted,at:ready});
 assert.ok(collected.ok);
 assert.equal(collected.next.wearing,'padded');
 assert.equal(collected.next.jerkin?.phase,'packed');
 assert.equal(applyJerkinOrder(collected.next,'collect',{...trusted,at:ready}).ok,false);
 const worn=applyJerkinOrder(collected.next,'fit',{...trusted,at:ready,atTable:false});
 assert.ok(worn.ok);
 assert.equal(worn.next.wearing,'jerkin');
 assert.deepEqual(worn.next.jerkin,{phase:'worn',condition:{current:36,ceiling:36}});
});

test('a final protected hit, diminishing mends and retirement preserve exact costs',()=>{
 assert.deepEqual(sampleJerkinContact({current:1,ceiling:9},3),{damage:2,condition:{current:0,ceiling:9}});
 assert.deepEqual(sampleJerkinContact({current:0,ceiling:9},3),{damage:3,condition:{current:0,ceiling:9}});
 assert.deepEqual(sampleJerkinContact({current:36,ceiling:36},2),{damage:1,condition:{current:35,ceiling:36}});
 assert.equal(jerkinMendQuote({current:27,ceiling:36}),null);
 const worn={jerkin:{phase:'worn' as const,condition:{current:4,ceiling:18 as const}},stock:{scrap:1,supplies:3},wearing:'jerkin' as const};
 const context={at:1000,atTable:true,knowsPattern:true,sewingBusy:false};
 const mended=applyJerkinOrder(worn,'mend',context);
 assert.ok(mended.ok);
 assert.deepEqual(mended.next.jerkin,{phase:'worn',condition:{current:9,ceiling:9}});
 assert.deepEqual(mended.next.stock,{scrap:1,supplies:2});
 assert.equal(applyJerkinOrder(mended.next,'mend',context).ok,false);
 const broken={...mended.next,jerkin:{phase:'worn' as const,condition:{current:0,ceiling:9 as const}}};
 const restarted=applyJerkinOrder(broken,'order',context);
 assert.ok(restarted.ok);
 assert.equal(restarted.next.wearing,null);
 assert.deepEqual(restarted.next.stock,{scrap:0,supplies:0});
});
