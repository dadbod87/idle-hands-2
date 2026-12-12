import {browserPart,verifyBrowserPart} from '../tools/browser-parts.mjs';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {recordedBrowserShards,summarizeBrowserEvidence,resumedBrowserEvidence} from '../tools/summarize-browser-evidence.mjs';
import {browserFocus,browserShards,nativeShardOutput} from '../tools/run-browser-shard.mjs';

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


test('focused mode only selects an assigned spec and treats test titles literally',()=>{
 const [file,title]=browserFocus('tests/bag.spec.ts','case (a+b)?');
 assert.ok(new RegExp(file).test('tests/bag.spec.ts'));
 assert.ok(!new RegExp(file).test('tests/bagXspecXts'));
 assert.ok(new RegExp(title.slice('--grep='.length)).test('case (a+b)?'));
 assert.ok(!new RegExp(title.slice('--grep='.length)).test('case aaa'));
 assert.deepEqual(browserFocus('tests/bag.spec.ts'),[file]);
 assert.throws(()=>browserFocus('../tests/bag.spec.ts','case'),/exact tests/);
 assert.throws(()=>browserFocus('tests/bag.spec.ts','  '),/literal test-title/);
});

test('evidence summaries account for duplicates, missing shards and retry time',()=>{
 const root=mkdtempSync(join(tmpdir(),'ih2-browser-summary.'));
 const groups={'1':['first.spec.ts'],'2':['second.spec.ts'],'3':['third.spec.ts']};
 function write(shard:number,file:string,id:string,status='expected'){
  writeFileSync(join(root,'shard-'+shard+'.json'),JSON.stringify({
   stats:{duration:100,expected:status==='expected'?1:0,unexpected:0,flaky:status==='flaky'?1:0,skipped:0},
   errors:[],suites:[{suites:[{specs:[{file,id,tests:[{
    projectId:'chromium',status,results:[{duration:30},{duration:20}],
   }]}]}]}],
  }));
 }
 try{
  write(1,'first.spec.ts','first');
  const partial=summarizeBrowserEvidence(root,groups);
  assert.equal(partial.complete,false);
  assert.deepEqual(partial.errors,['Shard 2 has no finished report.','Shard 3 has no finished report.']);
  write(2,'second.spec.ts','first','flaky');
  write(3,'third.spec.ts','third');
  const duplicate=summarizeBrowserEvidence(root,groups);
  assert.equal(duplicate.uniqueCases,2);
  assert.deepEqual(duplicate.errors,['Duplicate browser case in second.spec.ts.','Shard 2 has unsuccessful cases or runner errors.']);
  write(2,'second.spec.ts','second');
  const finished=summarizeBrowserEvidence(root,groups);
  assert.equal(finished.complete,true);
  assert.equal(finished.uniqueCases,3);
  assert.ok(finished.slowestFiles.every(file=>file.durationMs===50));
 }finally{rmSync(root,{force:true,recursive:true});}
});


test('browser evidence uses the recorded revision even after the shard map changes',()=>{
 const root=mkdtempSync(join(tmpdir(),'ih2-history-proof.'));
 const git=(...args:string[])=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const ordered=['shared-town.spec.ts','starter-homes.spec.ts','trail.spec.ts','z-first-visit.spec.ts'];
 const old={'1':['square.spec.ts'],'2':ordered,'3':['workshop.spec.ts']};
 const newLayout={'1':['workshop.spec.ts'],'2':ordered,'3':['square.spec.ts']};
 const writeMap=(groups:typeof old)=>writeFileSync(join(root,'tools','browser-shards.json'),JSON.stringify(groups));
 try{
  git('init','--quiet');
  git('config','user.email','fixture@example.invalid');
  git('config','user.name','Browser evidence fixture');
  git('config','commit.gpgsign','false');
  git('config','core.hooksPath','/dev/null');
  mkdirSync(join(root,'tools'));
  mkdirSync(join(root,'tests'));
  for(const file of Object.values(old).flat())writeFileSync(join(root,'tests',file),'');
  writeMap(old);
  git('add','--','tests','tools/browser-shards.json');
  git('commit','--quiet','-m','Original browser groups');
  const original=git('rev-parse','HEAD');
  writeMap(newLayout);
  assert.deepEqual(browserShards(root),newLayout);
  assert.deepEqual(recordedBrowserShards(original,root),old);
  assert.throws(()=>recordedBrowserShards('HEAD',root),/full Git commit/);
 }finally{rmSync(root,{force:true,recursive:true});}
});

test('two isolated jobs per shard cover every file exactly once and keep ordered residents together',()=>{
 const groups=browserShards();
 for(const [shard,files] of Object.entries(groups)){
  const primary=browserPart(groups,shard,'primary');
  const companion=browserPart(groups,shard,'companion');
  assert.ok(primary.length&&companion.length);
  assert.deepEqual([...primary,...companion].sort(),[...files as string[]].sort());
  if(shard==='2'){
   const family=['shared-town.spec.ts','starter-homes.spec.ts','trail.spec.ts','z-first-visit.spec.ts'];
   assert.deepEqual(primary.filter((name:string)=>family.includes(name)),family);
  }
 }
 assert.throws(()=>browserPart(groups,'3','other'),/existing browser/);
 assert.throws(()=>browserPart({...groups,'3':['only.spec.ts']},'3','companion'),/Reconcile/);
});

test('split evidence requires one actual pass per independently collected case',()=>{
 const result={status:'passed'};
 const entry={projectId:'',expectedStatus:'passed',status:'expected',results:[result]};
 const spec={id:'one',file:'town.spec.ts',tests:[entry]};
 const two={...spec,id:'two'};
 const report=(...specs:unknown[])=>({errors:[],suites:[{suites:[{specs}]}]});
 const check=(...specs:unknown[])=>verifyBrowserPart([spec.file],report(spec,two,{...spec,file:'other.spec.ts'}),report(...specs));
 assert.equal(check(two,spec),2);
 assert.throws(()=>check(spec),/identities/);
 assert.throws(()=>check(spec,spec),/duplicate/);
 assert.throws(()=>check(spec,{...two,file:'other.spec.ts'}),/Unexpected/);
 assert.throws(()=>check(spec,{...two,tests:[{...entry,results:[]}]}),/one pass/);
 assert.throws(()=>check(spec,{...two,tests:[{...entry,results:[result,result]}]}),/one pass/);
 assert.throws(()=>check(spec,{...two,tests:[{...entry,status:'flaky'}]}),/one pass/);
});

test('resumed browser evidence refuses stale, duplicate, missing or dirty shard sources',()=>{
 const root=mkdtempSync(join(tmpdir(),'ih2-resume-'));
 try{
  const a=join(root,'a'),b=join(root,'b');
  mkdirSync(a);mkdirSync(b);
  const stamp=(dir:string,commit:string,trackedClean=true)=>
   writeFileSync(join(dir,'checkout.json'),JSON.stringify({commit,trackedClean}));
  const hash='a'.repeat(40);
  stamp(a,hash);stamp(b,hash);
  const check=()=>resumedBrowserEvidence([a,b]);
  assert.throws(check,/No finished/);
  writeFileSync(join(a,'shard-1.json'),'{}');
  writeFileSync(join(b,'shard-1.json'),'{}');
  assert.throws(check,/Duplicate/);
  stamp(b,hash,false);
  assert.throws(check,/clean/);
  stamp(b,'b'.repeat(40));
  assert.throws(check,/different commits/);
 }finally{rmSync(root,{recursive:true,force:true})}
});
