import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {browserShards,validateBrowserShards} from './run-browser-shard.mjs';

function* reportedSpecs(suites){
 for(const suite of suites){
  yield* suite.specs??[];
  yield* reportedSpecs(suite.suites??[]);
 }
}

export function summarizeBrowserEvidence(directory,groups=browserShards()){
 const filesByDuration=new Map(),seen=new Set(),errors=[],shards=[];
 for(const [id,expectedFiles] of Object.entries(groups)){
  const source=typeof directory==='string'?directory:directory[id];
  if(!source){errors.push('Shard '+id+' has no finished report.');continue}
  let report;
  try{report=JSON.parse(readFileSync(join(source,'shard-'+id+'.json'),'utf8'));}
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

export function recordedBrowserShards(commit,root=fileURLToPath(new URL('..',import.meta.url))){
 if(typeof commit!=='string'||!(/^[a-f0-9]{40}$/.test(commit)))throw Error('The recorded source requires a full Git commit ID.');
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 let groups,paths;
 try{
  groups=JSON.parse(git('show',commit+':tools/browser-shards.json'));
  paths=git('ls-tree','--name-only',commit+':tests').trim().split('\n');
 }catch{
  throw Error('The recorded browser source '+commit+' is unavailable or has no readable shard map.');
 }
 return validateBrowserShards(groups,paths);
}

// Explicitly supplied reports only. Never pick the latest pass or overwrite an earlier failure.
export function resumedBrowserEvidence(directories){
 if(!directories.length)throw Error('Supply at least one evidence directory.');
 const sources={};
 let checkout=null;
 for(const directory of directories){
  const data=JSON.parse(readFileSync(join(directory,'checkout.json'),'utf8'));
  if(data.trackedClean!==true)throw Error('Each checkout must be clean.');
  if(checkout&&checkout.commit!==data.commit)throw Error('Cannot combine different commits.');
  checkout=data;
  let count=0;
  for(const file of readdirSync(directory)){
   const match=/^shard-(\d+)\.json$/.exec(file);
   if(!match)continue;
   const id=match[1];
   if(Object.hasOwn(sources,id))throw Error('Duplicate report for shard '+id+'.');
   sources[id]=directory;count++;
  }
  if(!count)throw Error('No finished shard reports in '+directory);
 }
 const groups=recordedBrowserShards(checkout.commit);
 for(const id of Object.keys(sources))if(!Object.hasOwn(groups,id))
  throw Error('Unknown shard '+id+'.');
 return {checkout,sources,...summarizeBrowserEvidence(sources,groups)};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [directory,...extra]=process.argv.slice(2);
 if(directory==='--resume'){
  const result=resumedBrowserEvidence(extra);
  console.log(JSON.stringify(result,null,2));
  process.exitCode=result.complete?0:1;
 }else{
  if(!directory||extra.length)throw Error('Pass the directory containing the three shard JSON reports.');
  let checkout=null;
  try{checkout=JSON.parse(readFileSync(join(directory,'checkout.json'),'utf8'));}
  catch(error){if(error.code!=='ENOENT')throw error;}
  const groups=checkout?recordedBrowserShards(checkout.commit):browserShards();
  const result=summarizeBrowserEvidence(directory,groups);
  if(checkout?.trackedClean!==true){
   result.complete=false;
   result.errors.unshift('The browser report has no recorded clean source checkout.');
  }
  console.log(JSON.stringify({checkout,...result},null,2));
  process.exitCode=result.complete?0:1;
 }
}
