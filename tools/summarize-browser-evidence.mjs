import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {browserShards} from './run-browser-shard.mjs';

function* reportedSpecs(suites){
 for(const suite of suites){
  yield* suite.specs??[];
  yield* reportedSpecs(suite.suites??[]);
 }
}

export function summarizeBrowserEvidence(directory,groups=browserShards()){
 const filesByDuration=new Map(),seen=new Set(),errors=[],shards=[];
 for(const [id,expectedFiles] of Object.entries(groups)){
  let report;
  try{report=JSON.parse(readFileSync(join(directory,'shard-'+id+'.json'),'utf8'));}
  catch(error){
   if(error.code!=='ENOENT')throw error;
   errors.push('Shard '+id+' has no finished report.');
   continue;
  }
  const outcomes={expected:0,unexpected:0,flaky:0,skipped:0},reportedFiles=new Set();
  for(const spec of reportedSpecs(report.suites)){
   for(const test of spec.tests){
    if(!Object.hasOwn(outcomes,test.status))throw Error('Unhandled outcome in '+spec.file);
    const key=JSON.stringify([spec.id,test.projectId]);
    if(seen.has(key))errors.push('Duplicate browser case in '+spec.file+'.');
    seen.add(key);
    reportedFiles.add(spec.file);
    outcomes[test.status]++;
    const milliseconds=test.results.reduce((sum,result)=>sum+result.duration,0);
    filesByDuration.set(spec.file,(filesByDuration.get(spec.file)??0)+milliseconds);
   }
  }
  if(JSON.stringify([...reportedFiles].sort())!==JSON.stringify([...expectedFiles].sort()))
   errors.push('Shard '+id+' does not cover its assigned files.');
  if(Object.entries(outcomes).some(([status,count])=>report.stats[status]!==count))
   errors.push('Shard '+id+' outcome totals do not match its cases.');
  if(outcomes.unexpected||outcomes.flaky||outcomes.skipped||report.errors.length)
   errors.push('Shard '+id+' has unsuccessful cases or runner errors.');
  shards.push({id,durationMs:Math.round(report.stats.duration),...outcomes});
 }
 return {complete:errors.length===0,uniqueCases:seen.size,shards,errors,slowestFiles:[...filesByDuration]
  .sort((a,b)=>b[1]-a[1]).slice(0,8).map(([file,durationMs])=>({file,durationMs}))};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [directory,...extra]=process.argv.slice(2);
 if(!directory||extra.length)throw Error('Pass the directory containing the three shard JSON reports.');
 const result=summarizeBrowserEvidence(directory);
 let checkout=null;
 try{checkout=JSON.parse(readFileSync(join(directory,'checkout.json'),'utf8'));}
 catch(error){if(error.code!=='ENOENT')throw error;}
 console.log(JSON.stringify({checkout,...result},null,2));
 process.exitCode=result.complete?0:1;
}
