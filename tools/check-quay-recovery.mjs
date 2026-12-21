// One lost HTTP reply after a genuine commit, followed by a cold return on
// the same disposable cluster. The shell owns the two process restarts.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {database} from '../server/db.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {tideMarks} from '../src/game/quay.ts';

import {glassProgress} from '../src/game/salt-glass.ts';

const shade=process.env.IH2_QUAY_SHADE==='1';
const [phase,dir]=process.argv.slice(2);
assert(['interrupt','return'].includes(phase));
assert.match(dir,/^\/tmp\/ih2-company\.[a-zA-Z0-9]+$/);
const file=dir+'/proof.json';
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.host,'127.0.0.1:56379');
assert.equal(url.pathname,'/ih2_company_test');
assert(!url.search&&!url.hash);
const pool=database(url.href);
try{
 const {rows:[row]}=await pool.query("select current_setting('data_directory') as dir");
 assert.equal(row.dir.replace(/^\/private\//,'/'),dir+'/data');
}finally{await pool.end();}
const base='http://127.0.0.1:4298';
const browser=await chromium.launch({channel:existsSync(chromium.executablePath())?'chromium':'chrome'});
const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
page.setDefaultTimeout(15000);
const errors=[],lost=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('requestfailed',req=>{
 if(req.url()===base+'/api/town/command')lost.push(req.failure()?.errorText);
});
const tap=name=>page.getByRole('button',{name,exact:true}).tap();
const shot=name=>page.screenshot({path:'.local/quay/390-'+name+'.png'});
const ready=room=>page.waitForFunction(id=>window.__pilot?.metrics().presentation?.presentedRoom===id&&
 !document.querySelector('[data-room-frame]'),room,{timeout:45000});
const snapshot=async()=>{
 const r=await page.request.get(base+'/api/town/snapshot',{headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA}});
 assert.equal(r.status(),200);
 const data=await r.json();return data.snapshot??data;
};
function retained(s){
 const {job,inventory,revision}=s.workshop;
 return {job,inventory,revision,glass:glassProgress(s.quest.awarded),position:s.position,marks:tideMarks(s.quest.awarded)};
}
try{
 await mkdir('.local/quay',{recursive:true});
 await page.goto(base);await page.locator('#begin').click();
 await page.locator('[name=name]').fill('Kestrel');
 await page.locator('[name=password]').fill(process.env.IH2_TEST_PASSWORD);
 await page.locator('form button').first().click();
 await page.waitForURL('**/play?**');
 if(phase==='interrupt'){
  await ready('workshop');
  await page.locator('#interact').tap();
  await page.locator('[data-craft=planter]').tap();
  await tap('Walk to Bellwether Quay');
  await ready('quay');
  await page.locator('#journal').tap();
  await page.locator('[data-tide-entry][open] [data-job]').filter({hasText:'remaining'}).waitFor();
  await tap('West · red line');
  await page.locator('[data-tide-mark=wall]').waitFor();
  const before=retained(await snapshot());
  assert.deepEqual(before.marks,[]);
  assert.equal(before.job.readyAt-before.job.startedAt,8*3600000);
  if(shade){
   for(const label of [null,'East · mooring','Middle · Iona']){
    if(label)await tap(label);
    await tap('Record tide mark');
    await page.locator('[data-tide-mark] [role=status]').filter({hasText:label==='Middle · Iona'?'Lamp lit':'saved'}).waitFor();
   }
   for(const label of ['Make a salt-glass shade','East · glass at the mooring','Pick up sea glass',
    'West · glass at the wall','Pick up amber glass','Return to Iona'])await tap(label);
   for(let i=0;i<4;i++)await tap('Help · Align one pane');
   await page.getByRole('button',{name:'Fit above my bench'}).waitFor();
  }
  const checkpoint=retained(await snapshot());
  assert.equal(checkpoint.glass.made,false);
  const commands=[];
  await page.route('**/api/town/command',async route=>{
   const body=route.request().postDataJSON();
   commands.push(body);
   if(commands.length!==1)return route.continue();
   assert.equal(body.kind,shade?'salt-glass':'quay-mark');
   if(shade)assert.equal(body.step,'shade');
   const actual=await route.fetch();
   assert.equal((await actual.json()).ok,true);
   await route.abort('connectionreset');
  });
  await tap(shade?'Fit above my bench':'Record tide mark');
  await page.getByRole('button',{name:'Retry the same request'}).waitFor();
  const saved=retained(await snapshot());
  assert.equal(saved.revision,checkpoint.revision+1);
  assert.deepEqual(saved.marks,shade?['wall','rope','lamp']:['wall']);
  assert.equal(saved.glass.made,shade);
  assert.deepEqual(saved.job,before.job);
  assert.deepEqual(saved.inventory,before.inventory);
  if(!shade)await page.getByText('High-water line · No reply from the town.',{exact:true}).waitFor();
  await shot(shade?'shade-dropped':'dropped');
  await tap('Retry the same request');
  if(shade)await page.getByRole('button',{name:'Retry the same request'}).waitFor({state:'hidden'});
  else await page.locator('[data-tide-mark=wall] [role=status]').filter({hasText:'1/3 saved'}).waitFor();
  assert.equal(commands.length,2);
  assert.deepEqual(commands[0],commands[1]);
  assert.deepEqual(lost,['net::ERR_CONNECTION_RESET']);
  assert.deepEqual(retained(await snapshot()),saved);
  await writeFile(file,JSON.stringify(saved),{flag:'wx'});
  console.log('One committed action, one dropped reply, one identical retry, one revision.');
 }else{
  const saved=JSON.parse(await readFile(file,'utf8'));
  await ready('quay');
  assert.deepEqual(retained(await snapshot()),saved);
  await page.locator('#journal').tap();
  if(shade){
   await tap('View my salt-glass shade');
   await tap('See my workshop light');await ready('workshop');
   await page.waitForFunction(()=>window.__pilot.metrics().visual.saltGlass);
   await shot('shade-restored');
  }else{
   await page.locator('[data-tide-entry][open] [data-job]').filter({hasText:'remaining'}).waitFor();
   await page.getByText(/✓ High-water line/).waitFor();
   await shot('resumed');
   for(const label of ['East · mooring','Middle · Iona']){
    await tap(label);await tap('Record tide mark');
   }
   await page.getByRole('status').filter({hasText:'Lamp lit!'}).waitFor();
   await tap('Walk to the work bench');await ready('workshop');
  }
  await page.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench');
  const end=retained(await snapshot());
  assert.deepEqual(end.marks,['wall','rope','lamp']);
  assert.equal(end.revision,saved.revision+(shade?0:2));
  assert.equal(end.glass.made,shade);
  assert.deepEqual(end.job,saved.job);
  assert.deepEqual(end.inventory,saved.inventory);
  assert.deepEqual(lost,[]);
  console.log('Cold login and return with three marks, same real eight-hour job and inventory.',{shade});
 }
 assert.deepEqual(errors,[]);
}catch(error){
 console.log((await page.locator('body').innerText()).slice(-540),errors,lost);
 await shot('recovery-error');throw error;
}finally{await browser.close();}
