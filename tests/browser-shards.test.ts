import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {browserShards,nativeShardOutput} from '../tools/run-browser-shard.mjs';

test('browser groups cover all files exactly once and retain the ordered real-town journey',()=>{
 const groups=browserShards();
 assert.deepEqual(Object.keys(groups),['1','2','3']);
 assert.ok(groups['3'].length>0);
 for(const file of ['gathering-family.spec.ts','gathering-study.spec.ts','woodland-outing.spec.ts'])assert.ok(groups['2'].includes(file));
 assert.ok(groups['1'].includes('woodland-shared.spec.ts'));
 assert.ok(groups['1'].includes('weather-readability.spec.ts'));
 assert.ok(groups['2'].includes('housing-contract.spec.ts'));
 assert.deepEqual(groups['2'].filter((f:string)=>['shared-town.spec.ts','starter-homes.spec.ts','trail.spec.ts','z-first-visit.spec.ts'].includes(f)),['shared-town.spec.ts','starter-homes.spec.ts','trail.spec.ts','z-first-visit.spec.ts']);
});

test('native shards reserve fresh output paths and refuse directories Playwright could erase',()=>{
 const root=mkdtempSync(join(tmpdir(),'ih2-output.'));
 try{
  const run=mkdirSync(join(root,'run.cornerA'),{recursive:true})!;
  const output=join(run,'shard-2');
  assert.deepEqual(nativeShardOutput('2',undefined),[]);
  assert.deepEqual(nativeShardOutput('2',output),['--output',output]);
  assert.throws(()=>nativeShardOutput('1',output),/fresh shard directory/);
  mkdirSync(output);
  assert.throws(()=>nativeShardOutput('2',output),/fresh shard directory/);
  const alias=join(root,'run.cornerB');
  symlinkSync(run,alias);
  assert.throws(()=>nativeShardOutput('3',join(alias,'shard-3')),/fresh shard directory/);
 }finally{rmSync(root,{force:true,recursive:true});}
});
