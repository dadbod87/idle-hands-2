// Matched virtual tick schedules. Do not use these as uptime or HTTP evidence.
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const seconds=Number(process.argv[2]??90);
assert.ok(Number.isInteger(seconds)&&seconds>=60&&seconds<=3600);
const cadence={fixed:'50',variation:'50,52,50,51,50,63',busy:'50,50,50,83,51,68,50,55',stall:'50,51,50,50,50,50,50,50,50,145,51,50,50,50,50,50,50,53'};
for(const [name,schedule] of Object.entries(cadence))for(let mask=0;mask<8;mask++){
 const options=['--jitter','--loss','--late'].filter((_,i)=>mask&(1<<i));
 const run=continuous=>{
  const r=spawnSync(process.execPath,['--experimental-strip-types','tools/briar/timing.mjs',String(seconds),
   '--ticks='+schedule,'--circuit',...options,...(continuous?['--continuous']:[])],{encoding:'utf8'});
  assert.equal(r.status,0,JSON.stringify({name,options,continuous,error:r.stderr.slice(-600)}));
  const data=JSON.parse(r.stdout.trim().split('\n').at(-1));
  assert.equal(data.virtual,true);
  assert.equal(data.elapsed,seconds);
  const totals={};
  for(const key of ['wins','receipts','queued','expired','fired','canceled']){
   totals[key]=data.clients.reduce((s,c)=>s+c[key],0);
  }
  assert.equal(totals.wins,totals.receipts);
  const cancellations=data.cancellations;
  assert.equal(Object.values(cancellations).reduce((sum,n)=>sum+n,0),totals.expired);
  return {...totals,cancellations,ticks:data.ticks,maxGap:data.maxGap,dropped:data.dropped??0,stale:data.stale??0};
 };
 const ordinary=run(false),continuous=run(true);
 assert.equal(ordinary.ticks,continuous.ticks);
 console.log(JSON.stringify({name,options,seconds,ordinary,continuous}));
}
