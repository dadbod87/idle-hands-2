import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {TownStore} from '../server/live-store.ts';
import {applyWorkshop,createWorkshop,RESOURCE_IDS} from '../src/game/live-workshop.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {QUAY_FORK,TIDE_MARKS,tideMarks} from '../src/game/quay.ts';

const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.equal(url.port,'56379');
assert.equal(url.pathname,'/ih2_company_test');
assert(!url.search&&!url.hash);
const pool=database(url.href);
const password=process.env.IH2_TEST_PASSWORD;
assert(password&&process.env.IH2_INVITE);
const base='http://127.0.0.1:4298',folder='.local/quay';
const pair=[
 ['Mallow',320,640,'quay',{x:15.5,y:4.55}],
 ['Clove',667,375,'quay',{x:15.5,y:4.55}],
];
const people=[
 ['Laurel',360,740,'square',{x:27,y:62}],
 ['Sorrel',1280,800,'mossbank',QUAY_FORK],
 ['Teasel',320,640,'mossbank',QUAY_FORK],
 ['Bayleaf',667,375,'mossbank',QUAY_FORK],
 ['Kestrel',390,844,'workshop',{x:5,y:5}],
];
async function seed(){
 const directory=(await pool.query("select current_setting('data_directory') as dir")).rows[0].dir;
 assert.match(directory,/^\/(?:private\/)?tmp\/ih2-company\.[a-zA-Z0-9]+\/data$/);
 await migrate(pool);
 const company=await createCompany(pool,process.env.IH2_INVITE);
 await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
 for(const [name,,,room,position] of [...people,...pair]){
  const actor=await company.authenticate({name,password,invite:process.env.IH2_INVITE,look:'casey'});
  assert(actor);
  await new TownStore(pool).ensurePlayer(actor.id,name,undefined,{room,position});
  // Open the ridge sign for two returning walkers. Keep new arrivals
  // available to prove the coastal path is independent of Wren's survey.
  if(name==='Teasel'||name==='Bayleaf'){
   for(const award of Object.values(MOSSBANK_AWARDS)){
    await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[actor.id,award]);
   }
  }
  await company.visit(actor.id,{room:'square',position:{x:27,y:62}});
  // Stage a prior tutorial using the reducer. The next planter is a real
  // eight-hour job started at the bench by the browser below.
  let now=Date.now()-10000,work=createWorkshop(now);
  const apply=command=>{
   const r=applyWorkshop(work,{...command,id:'prep-'+work.revision,expectedRevision:work.revision},now);
   assert(r.ok,r.message);work=r.state;
  };
  for(const resource of RESOURCE_IDS)apply({kind:'gather',resource});
  apply({kind:'craft',recipe:'planter'});now+=5000;apply({kind:'claim'});
  await pool.query('update ih2.players set workshop=$1 where id=$2',[work,actor.id]);
 }
}
async function duet(browser,errors){
 const pages=[];
 try{
  for(const [name,width,height] of pair){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
   pages.push(p);p.setDefaultTimeout(12000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base);await p.locator('#begin').click();
   await p.locator('[name=name]').fill(name);await p.locator('[name=password]').fill(password);
   await p.locator('form button').first().click();await p.waitForURL('**/play?**');
   await p.waitForFunction(()=>window.__pilot?.metrics().presentation?.presentedRoom==='quay');
   await p.locator('#journal').tap();await p.locator('[data-tide-entry] summary').tap();
   await p.getByRole('button',{name:'Walk to Signal beach',exact:true}).tap();
   await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-beach'&&!window.__pilot.snapshot().walking);
  }
  const [a,b]=pages;
  const feet=await Promise.all(pages.map(p=>p.evaluate(()=>window.__pilot.snapshot().position)));
  assert(Math.abs(feet[0].x-feet[1].x)>1,'Residents should stand side by side');
  await a.locator('#quay-wave').tap();
  await b.locator('#wave-back').waitFor();
  assert.equal(await a.evaluate(()=>window.__pilot.metrics().visual.sealVisitor),false);
  await b.locator('#wave-back').tap();
  for(const [i,p] of pages.entries()){
   await p.waitForFunction(()=>window.__pilot.metrics().visual.sealVisitor===true);
   await p.waitForTimeout(400);await p.screenshot({path:folder+'/'+pair[i][1]+'-duet.png'});
   const r=await p.request.get(base+'/api/town/snapshot',{headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA}});
   const data=await r.json();
   assert.deepEqual(tideMarks((data.snapshot??data).quest.awarded),[]);
  }
  await a.waitForFunction(()=>window.__pilot.metrics().visual.sealVisitor===false);
  console.log('Two residents, two waves, one visit, no borrowed credit',feet);
 }catch(e){
  for(const [i,p] of pages.entries()){
   console.log(await p.evaluate(()=>window.__pilot?.snapshot()));
   await p.screenshot({path:folder+'/pair-'+i+'-error.png'});
  }
  throw e;
 }finally{for(const p of pages)await p.close();}
}
async function play(){
 const browser=await chromium.launch({channel:'chrome'});
 const errors=[];
 await mkdir(folder,{recursive:true});
 try{
  if(process.env.IH2_QUAY_WIDTH)assert(people.some(([,width])=>width===Number(process.env.IH2_QUAY_WIDTH)));
  if(!process.env.IH2_QUAY_WIDTH)await duet(browser,errors);
  for(const [name,width,height,room] of people){
   if(process.env.IH2_QUAY_WIDTH&&width!==Number(process.env.IH2_QUAY_WIDTH))continue;
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===667?'reduce':'no-preference'});
   p.setDefaultTimeout(9000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{
    const path=new URL(r.url()).pathname;
    if(r.status()===401&&path==='/api/town/atlas'&&!p.url().includes('/play'))return;
    if(r.status()>=400)errors.push([r.status(),path]);
   });
   p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('401'))errors.push(m.text().slice(0,120));});
   const snapshot=async()=>{
    const r=await p.request.get(base+'/api/town/snapshot',{headers:{origin:base,'x-ih2-schema':TOWN_SCHEMA}});
    assert.equal(r.status(),200);
    const data=await r.json();return data.snapshot??data;
   };
   const shot=async tag=>p.screenshot({path:folder+'/'+width+'-'+tag+'.png'});
   const state=()=>p.evaluate(()=>window.__pilot?.snapshot());
   const use=loc=>width<1000?loc.tap():loc.click();
   const button=title=>use(p.getByRole('button',{name:title,exact:true}));
   const inspectMap=async name=>{
    await use(p.locator('#places'));
    await use(p.locator('.mossbank-map summary'));
    const map=p.locator('[data-coastal-map]');
    await map.waitFor();await map.scrollIntoViewIfNeeded();await shot(name);
    const pins=await map.locator('[data-map-destination]').evaluateAll(items=>items.map(b=>{
     const {x,y,width,height}=b.getBoundingClientRect();return {x,y,width,height,id:b.dataset.mapDestination};
    }));
    assert(pins.length>=5);
    for(const [i,a] of pins.entries()){
     assert(a.width>=44&&a.height>=44,a.id);
     for(const b of pins.slice(i+1)){
      assert(Math.abs(a.x-b.x)>=44||Math.abs(a.y-b.y)>=44,JSON.stringify({a,b}));
     }
    }
    await button('Close panel');
   };
   const ready=async dest=>p.waitForFunction(id=>window.__pilot?.metrics().presentation?.presentedRoom===id&&!document.querySelector('[data-room-frame]'),dest,{timeout:room==='square'&&dest==='quay'?40000:20000});
   try{
    await p.goto(base);
    await p.locator('#begin').click();
    await p.locator('[name=name]').fill(name);
    await p.locator('[name=password]').fill(password);
    await p.locator('form button').first().click();
    await p.waitForURL('**/play?**');
    await ready(room);
    await p.waitForTimeout(450);
    await shot('start');
    let job;
    if(room==='square'){
     for(const term of ['coast','Iona lamp']){
      await use(p.locator('#places'));
      const search=p.getByRole('searchbox');
      await search.fill('chart');
      assert.equal(await p.locator('[data-quay-road]:visible').count(),0);
      await search.fill(term);
      await shot('search');
      await search.press('Enter');
      await p.locator('[data-quay-road] button:focus').press('Enter');
      if(term==='coast'){
       await use(p.locator('#stop-assisted-walk'));
       await p.waitForFunction(()=>!window.__pilot.snapshot().walking);
       assert.equal((await state()).room,'square');
      }
     }
     await ready('quay');
    }else if(room==='workshop'){
     await use(p.locator('#interact'));
     await use(p.locator('[data-craft=planter]'));
     await use(p.locator('[data-bench-outing] summary'));
     await shot('offer');
     job=(await snapshot()).workshop.job;
     assert.equal(job.readyAt-job.startedAt,8*60*60*1000);
     await button('Walk to Bellwether Quay');
     await ready('quay');
    }else{
     await inspectMap('fork-map');
     await use(p.locator('#interact'));
     await ready('quay');
    }
    await p.waitForTimeout(450);
    await shot('steps');
    await inspectMap('sea-map');
    const before=await snapshot();
    assert.equal(before.position.room,'quay');
    assert.deepEqual(tideMarks(before.quest.awarded),[]);
    const tap=async(x,y)=>{
     const pt=await p.evaluate(([x,y])=>window.__pilot.screenPoint(x,y),[x,y]);
     const canvas=p.locator('#world canvas').first();
     if(width<1000)await canvas.tap({position:pt});else await canvas.click({position:pt});
    };
    const order=width===320?['rope','lamp','wall']:['wall','rope','lamp'];
    await tap(order[0]==='rope'?18.5:12.5,4.43);
    for(const [i,mark] of order.entries()){
     const card=p.locator('[data-tide-mark='+mark+']');
     await card.waitFor({timeout:13500});
     assert.equal((await state()).nearby,TIDE_MARKS[mark].id);
     await shot(mark);
     await button('Record tide mark');
     await card.getByRole('status').filter({hasText:i===2?'Lamp lit':'saved'}).waitFor();
     const saved=await snapshot();
     assert.equal(tideMarks(saved.quest.awarded).length,i+1);
     assert.deepEqual(saved.workshop.job,before.workshop.job);
     assert.deepEqual(saved.workshop.inventory,before.workshop.inventory);
     if(i===0&&width===320){
      await p.reload();await ready('quay');
      await use(p.locator('#journal'));await use(p.locator('[data-tide-entry] summary'));
      await shot('journal');
     }
     if(i<2)await button({wall:'West · red line',rope:'East · mooring',lamp:'Middle · Iona'}[order[i+1]]);
    }
    await shot('answer');
    await button('See the light');
    await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-beach'&&!window.__pilot.snapshot().walking);
    await p.waitForTimeout(1850);await shot('lit');
    if(job){
     await use(p.locator('#journal'));
     await use(p.locator('[data-tide-entry] summary'));
     await use(p.locator('[data-tide-entry]').getByRole('button',{name:'Walk to the work bench'}));
     await ready('workshop');
     await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench');
     await shot('back');
     assert.deepEqual((await snapshot()).workshop.job,job);
    }else{
     await use(p.locator('#quay-steps'));await ready('mossbank');
     assert.deepEqual((await snapshot()).position,{room:'mossbank',position:QUAY_FORK});
    }
    console.log(width,(await state()).room,'three marks, supplies unchanged',job?.readyAt??'fork confirmed');
   }catch(e){
    await shot('error');
    console.log(await state(),(await p.locator('body').innerText()).slice(0,550),errors);throw e;
   }finally{await p.close();}
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
}
try{
 if(process.argv.includes('--seed'))await seed();
 else await play();
}finally{await pool.end();}
