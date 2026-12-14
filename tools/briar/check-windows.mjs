// On-demand local simulation only. No game server, saved state, or scheduler.
// Run from the repository root with Node 24, e.g. 7200 seconds in 900 s windows.
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readdirSync,renameSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import assert from 'node:assert/strict';

export function windows(seconds,interval){
 assert.ok(Number.isInteger(seconds)&&seconds>=20&&seconds<=86400,'Choose 20 to 86400 seconds');
 assert.ok(Number.isInteger(interval)&&interval>=20&&interval<=900,'Choose 20 to 900 seconds per window');
 const chunks=[];
 for(let left=seconds;left>0;left-=interval)chunks.push(Math.min(left,interval));
 // Spread a short tail across the previous window as well. A five-second
 // fragment would not leave enough time for the tests and the trial.
 if(chunks.length>1&&chunks.at(-1)<20){
  const combined=chunks.pop()+chunks.pop();
  if(combined<40)chunks.push(combined);
  else chunks.push(combined-20,20);
 }
 return chunks;
}

export function totals(line){
 const data=JSON.parse(line);
 assert.equal(data.clients.length,10);
 const result={};
 for(const key of ['wins','receipts','expired','canceled']){
  result[key]=data.clients.reduce((sum,c)=>{
   assert.ok(Number.isSafeInteger(c[key])&&c[key]>=0);
   return sum+c[key];
  },0);
 }
 for(const c of data.clients)assert.equal(c.wins,c.receipts);
 assert.ok(result.wins>0);
 assert.equal(Object.values(data.cleared).reduce((sum,n)=>sum+n,0),result.wins);
 return {...result,elapsed:data.elapsed,ticks:data.ticks,maxGap:data.maxGap};
}

export function retry(attempt,record){
 for(let i=1;i<=2;i++){
  try{return attempt(i);}
  catch(error){
   record({attempt:i,error:String(error)});
   if(i===2)throw error;
  }
 }
}

// Refresh discovery for each window. New files and renames can arrive
// between samples when a detached worktree is advanced to a new commit.
export function focusedTests(names){
 const group=/^(briar-|monster-pursuit|bag-|nearby-chat|recipe-pin|workshop-(placement|album|plan-jobs)|field-training|weapon-practice|sluice-(step|route))/;
 return names.filter(f=>group.test(f)&&/^[a-z0-9-]+\.test\.(ts|mjs)$/.test(f))
  .sort().map(f=>'tests/'+f);
}

async function run(){
 const chunks=windows(Number(process.argv[2]??900),Number(process.argv[3]??900));
 const parent='.local/footwork-checks';
 mkdirSync(parent,{recursive:true});
 const out=mkdtempSync(join(parent,'run-'));
 console.log(out);
 const records=[];
 const record=info=>{
  const row={at:new Date().toISOString(),...info};
  console.log(JSON.stringify(row));
  records.push(row);
  const pending=join(out,'summary.tmp');
  writeFileSync(pending,JSON.stringify(records,null,2)+'\n');
  renameSync(pending,join(out,'summary.json'));
 };
 let end=performance.now(),failed=false;
 for(const [i,duration] of chunks.entries()){
  end+=duration*1000;
  const commit=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).stdout?.trim();
  record({window:i+1,commit,duration,counter:'continuous'});
  const execute=(label,n,args,timeout)=>{
   assert.ok(timeout>0,'Window exhausted');
   const r=spawnSync(process.execPath,['--experimental-strip-types',...args],{
    encoding:'utf8',timeout:Math.ceil(timeout),killSignal:'SIGKILL',
    env:{...process.env,IH2_STOP_AT:String(Date.now()+Math.floor(end-performance.now()))},
   });
   const file=join(out,[i+1,label,n].join('-')+'.log');
   writeFileSync(file,(r.stdout??'')+(r.stderr??''));
   if(r.error||r.status!==0)throw Error(file+' '+(r.error?.message??r.signal??r.status));
   return r.stdout;
  };
  try{
   retry(n=>{
    const inputs=focusedTests(readdirSync('tests'));
    assert.ok(inputs.length>0,'No focused tests found');
    writeFileSync(join(out,[i+1,'inputs',n].join('-')+'.json'),JSON.stringify(inputs,null,2)+'\n');
    return execute('tests',n,['--test',...inputs],Math.min(70000,end-performance.now()-6500));
   },record);
   const result=retry(n=>{
    const left=end-performance.now(),seconds=Math.floor((left-1200)/1000);
    assert.ok(seconds>=5,'Too little time for trial');
    const log=execute('trial',n,['tools/briar/timing.mjs',String(seconds),'--circuit','--continuous'],left);
    return totals(log.trim().split('\n').at(-1));
   },record);
   record({window:i+1,...result});
  }catch(error){failed=true;record({window:i+1,failed:String(error)});}
  if(i+1<chunks.length)await sleep(Math.max(0,end-performance.now()));
 }
 if(failed)process.exitCode=1;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await run();
