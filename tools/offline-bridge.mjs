// Play a fresh maker through the first long job. Only a synthetic Chrome profile.
// Re-run with the same extracted file and run ID to check pending work or collect.
// Use --wait to return automatically after twelve real hours.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const file=resolve(process.argv[2]),id=process.argv[3];
assert(/^[a-z0-9-]{1,40}$/.test(id??''));
const root=resolve('.local/bridge-return-'+id);
mkdirSync(root,{recursive:true});
const url=pathToFileURL(file).href;
const digest=()=>createHash('sha256').update(readFileSync(file)).digest('hex');
const path=root+'/progress.json';
let record=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):null;
function store(stage,work){
 const next={stage,url,hash:digest(),job:record?.job??work.job,inventory:work.inventory,at:Date.now()};
 writeFileSync(path+'.new',JSON.stringify(next),{flush:true});
 renameSync(path+'.new',path);record=next;
 console.log(stage,new Date(),new Date(record.job.readyAt),work.bridgeKits);
}
async function session(){
 if(record){assert.equal(record.url,url);assert.equal(record.hash,digest())}
 const ctx=await chromium.launchPersistentContext(root+'/browser',{channel:'chrome',offline:true,hasTouch:true,viewport:{width:360,height:720},reducedMotion:'reduce'});
 const p=ctx.pages()[0]??await ctx.newPage();
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.on('requestfailed',req=>errors.push(req.url().slice(0,180)));
 p.setDefaultTimeout(30000);
 const ready=()=>p.waitForFunction(()=>window.__pilot?.metrics().ready);
 const shop=()=>p.evaluate(()=>window.__pilot.workshop());
 const tap=name=>p.getByRole('button',{name,exact:typeof name==='string'}).tap();
 const close=()=>tap('Close panel');
 const capture=name=>p.screenshot({path:root+'/'+name+'.png'});
 const route=async()=>{
  await p.tap('#journal');
  const note=p.locator('[data-pocket-route]');
  console.log(await note.innerText());
  await note.locator('button').tap();
  await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench'&&!window.__pilot.snapshot().walking);
  await p.getByRole('heading',{name:'Your work bench'}).waitFor();
 };
 try{
  await p.goto(url);await ready();
  if(!record){
   const start=Date.now();
   assert.equal((await shop()).stats.plantersCrafted,0);
   await tap('Open field guide');await tap('Edit your resident');
   await p.getByLabel('Name on your badge').fill('Avery');
   await p.getByLabel('Arrival story',{exact:true}).selectOption('maker');
   await tap('Save and begin first morning');await tap('Get up');
   await tap('Inspect A note by the bed');await tap('Walk to Marlow');
   await tap('Find material depots');
   for(const item of ['scrap','timber','supplies']){
    if(item!=='scrap')await p.tap('#places');
    await p.tap('.places-primary [data-destination="'+item+'"]');
    await p.waitForFunction(id=>window.__pilot.snapshot().nearby===id&&!window.__pilot.snapshot().walking,item);
    await p.tap('#interact');await p.tap('[data-collect]');
    await p.waitForFunction(id=>window.__pilot.workshop().inventory[id]===6,item);
    await close();
   }
   await tap('Open field guide');await tap(/Enter your workshop/);
   await p.waitForFunction(()=>window.__pilot.snapshot().room==='workshop');
   await tap('Open field guide');await tap(/Inspect your bench/);
   await tap('Make Optimistic planter');await tap('Collect finished work');
   await p.tap('[data-bench-bag]');await tap('Choose a spot for Optimistic planter');
   await p.tap('[data-slot=north-west]');await tap('Place here');
   await p.waitForFunction(()=>window.__pilot.workshop().placements['north-west']==='planter');
   await close();await p.tap('#bag');await p.tap('[data-bag-pocket=equipment]');
   await p.tap('.maker-pocket summary');await p.tap('[data-pocket=bench]');
   await capture('pocket');await close();
   await route();await tap('Make Bridge repair kit');
   await p.waitForFunction(()=>window.__pilot.workshop().job?.recipe==='bridge-kit');
   const work=await shop();
   assert.equal(work.job.readyAt-work.job.startedAt,43200000);
   assert.deepEqual(work.inventory,{scrap:1,timber:2,supplies:4});
   store('queued',work);
   console.log('Fresh automated route ms',Date.now()-start);
   await capture('queued');
  }else{
   const work=await shop();
   assert.equal(work.placements['north-west'],'planter');
   assert.deepEqual(work.inventory,record.inventory);
   if(work.bridgeKits===1){
    assert.equal(work.job,null);
    assert(Date.now()>=record.job.readyAt);
    store('verified',work);
   }else{
    assert.equal(work.bridgeKits,0);
    assert.deepEqual(work.job,record.job);
    await route();
    if(Date.now()>=work.job.readyAt){
     await tap('Collect finished work');
     await p.waitForFunction(()=>window.__pilot.workshop().bridgeKits===1);
     assert.equal((await shop()).job,null);
     store('collected',await shop());
     await capture('collected');
    }else{
     assert.equal(await p.locator('button:enabled').filter({hasText:'Collect finished work'}).count(),0);
     store('pending',work);
     await capture('pending');
    }
   }
  }
  assert.deepEqual(errors,[]);
 }catch(e){
  await capture('review');console.log(errors,(await p.locator('body').innerText()).slice(-650));throw e;
 }finally{await ctx.close()}
}
await session();
if(record.stage==='queued')await session();
if(record.stage==='pending'&&process.argv.includes('--wait')){
 while(Date.now()<record.job.readyAt)await wait(Math.min(record.job.readyAt-Date.now(),60000));
 await session();
}
if(record.stage==='collected')await session();
