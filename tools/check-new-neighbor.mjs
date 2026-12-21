import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {revealPlace} from '../tests/helpers/places.ts';
import {tideMarks} from '../src/game/quay.ts';
const target=new URL(process.env.IH2_DATABASE_URL);
assert.equal(target.host,'127.0.0.1:56379');
assert.equal(target.pathname,'/ih2_company_test');
assert(!target.search&&!target.hash);
const check=process.argv[2]==='check';
assert(check||process.argv[2]==='first');
const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('IH2_')&&!key.startsWith('PG')));
const browser=await chromium.launch({channel:existsSync(chromium.executablePath())?'chromium':'chrome',headless:check,env});
const p=await browser.newPage(check?{viewport:{width:320,height:640},hasTouch:true}:{viewport:null});
p.setDefaultTimeout(18000);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
const button=name=>p.getByRole('button',{name,exact:true});
const tap=name=>button(name).tap();
const shot=tag=>p.screenshot({path:'.local/quay/320-first-'+tag+'.png'});
const state=()=>p.evaluate(()=>window.__pilot.town());
async function start(){
 await p.goto('http://127.0.0.1:4298/');
 await p.locator('#begin').click();await p.locator('#switch').click();
 await p.locator('[name=invite]').fill(process.env.IH2_INVITE);
 await p.locator('[name=look]').first().check();
 await p.locator('[name=name]').fill('Foxglove');
 await p.locator('[name=password]').fill(process.env.IH2_TEST_PASSWORD);
 const now=Date.now();
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');await button('Explore on my own').waitFor();
 if(!check){
  console.log('Close the window when finished. This town disappears when you close it.');
  if(!p.isClosed())await new Promise(resolve=>p.once('close',resolve));
  return;
 }
 await mkdir('.local/quay',{recursive:true});
 const first=await state();
 assert.deepEqual(first.workshop.inventory,{scrap:0,timber:0,supplies:0});
 assert.equal(first.workshop.job,null);assert.notEqual(first.bridge.phase,'open');
 assert.deepEqual(tideMarks(first.quest.awarded),[]);
 await shot('letter');
 await tap('Walk to the work bench');
 await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench'&&!window.__pilot.snapshot().walking);
 await p.waitForTimeout(800);await shot('bench');
 console.log('Walk to work bench',Date.now()-now);
 for(const [width,height] of [[1280,800],[667,375],[568,320],[320,640]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(220);
  await p.screenshot({path:'.local/quay/'+width+'-choice.png'});
  const bounds=await p.locator('.ferry-letter>button').evaluateAll(list=>list.map(el=>{
   const dialog=el.closest('dialog'),rect=el.getBoundingClientRect();
   return rect.height>=44&&rect.top>=dialog.querySelector('.dialog-head').getBoundingClientRect().bottom&&
    rect.bottom<=dialog.getBoundingClientRect().bottom;
  }));
  assert.deepEqual(bounds,[true,true,true],String(width));
 }
 await tap('Mara’s planter · Find scrap');
 for(const [material,next] of [['scrap','Timber depot'],['timber','Supplies depot'],['supplies','the work bench']]){
  await tap('Collect available '+material);
  await p.locator('[data-collection-saved=true]').waitFor();
  await shot(material);
  await tap('Walk to '+next);
 }
 const gathered=await state();
 assert.deepEqual(gathered.workshop.inventory,{scrap:6,timber:6,supplies:6});
 await tap('Make Optimistic planter');
 await p.waitForFunction(()=>window.__pilot.town()?.workshop.job?.recipe==='planter');
 const job=(await state()).workshop.job;
 assert.equal(job.readyAt-job.startedAt,5000);
 await tap('Collect finished work');
 await p.locator('[data-bench-bag]').waitFor();
 console.log('First planter',Date.now()-now);
 await shot('made');
 await p.locator('[data-bench-bag]').tap();
 await p.waitForTimeout(500);await shot('bag');
 await tap('Choose a spot for Optimistic planter');
 await p.locator('[data-slot=north-east]').tap();
 await tap('Place here');
 await p.waitForFunction(()=>window.__pilot.town()?.workshop.placements['north-east']==='planter');
 await button('Walk over to Optimistic planter').waitFor();
 await p.waitForTimeout(300);await shot('confirmed');
 const visit=await button('Walk over to Optimistic planter').boundingBox();
 const head=await p.locator('dialog header').boundingBox();
 assert(visit.y>=head.y+head.height&&visit.y+visit.height<p.viewportSize().height-16,'Visit the saved planter without scrolling');
 await tap('Walk over to Optimistic planter');
 await p.waitForFunction(()=>{
  const {walking,position}=window.__pilot.snapshot();
  return !walking&&Math.hypot(position.x-13,position.y-8)<2;
 });
 await p.waitForTimeout(500);await shot('placed');
 const saved=await state();
 await tap('Talk to mouse');
 for(const [width,height] of [[1280,800],[667,375],[320,640]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(250);
  await p.screenshot({path:'.local/quay/'+width+'-mouse.png'});
 }
 await tap('Offer breakfast');
 await button('Walk to the garden beds').waitFor();
 await shot('breakfast');
 for(const [width,height] of [[1280,800],[667,375],[320,640]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(250);
  await p.screenshot({path:'.local/quay/'+width+'-garden-invite.png'});
 }
 await tap('Close panel');
 assert.deepEqual((await state()).workshop,saved.workshop);
 await tap('Back to the work bench');
 await p.locator('[data-craft=bridge-kit]').tap();
 await p.locator('[data-lunch-break]').waitFor();
 const queued=await state();
 assert.equal(queued.workshop.job.readyAt-queued.workshop.job.startedAt,12*3600000);
 assert.equal(await button('Walk to Bellwether Quay').count(),0);
 await shot('working');
 await p.locator('[data-lunch-break]').tap();
 await p.locator('[data-swim=up]').tap();
 await p.waitForTimeout(250);await p.locator('[data-swim=left]').tap();
 await button('Next pool').tap();await tap('Back to the bench');
 await p.reload();await p.waitForFunction(()=>window.__pilot?.snapshot().nearby==='bench');
 await p.locator('#interact').tap();
 await p.locator('[data-lunch-break]').tap();
 await p.locator('.lunch-break[data-round="2"]').waitFor();
 await p.locator('.lunch-seal').evaluate(image=>image.decode());
 await p.evaluate(()=>Promise.all(['pool','reef','lunch'].map(piece=>{
  const image=new Image();image.src='/art/quay/'+piece+'.svg';return image.decode();
 })));
 await shot('round-two');
 const returned=await state();
 assert.deepEqual(returned.workshop.job,queued.workshop.job);
 assert.deepEqual(returned.workshop.inventory,queued.workshop.inventory);
 assert.equal(returned.workshop.placements['north-east'],'planter');
 assert.deepEqual(returned.bridge,first.bridge);
 if(process.env.IH2_MOUSE_GARDEN==='1'){
  await tap('Close panel');
  const hearing=async()=>{
   await p.locator('#journal').tap();
   await p.locator('.mouse-hearing summary').tap();
  };
  await hearing();
  await tap('Walk to the garden beds');
  await p.locator('[data-garden-action=preview-plant]').tap();
  await p.locator('[data-garden-action=plant]').tap();
  await p.waitForFunction(()=>window.__pilot.town()?.workshop.garden.beds[0]?.crop==='radish');
  const crop=(await state()).workshop.garden.beds[0];
  assert.equal(crop.readyAt-crop.plantedAt,300000);
  await shot('garden');
  console.log('Radish planted. Waiting for real return',new Date(crop.readyAt));
  await p.reload();
  await p.waitForFunction(()=>window.__pilot?.snapshot().room==='garden');
  assert.equal((await state()).workshop.garden.beds[0].readyAt,crop.readyAt);
  await p.locator('#interact').tap();
  // During growth a fresh visit selects an empty bed. Reselect the planted bed.
  await p.locator('[data-garden-bed="0"]').tap();
  const harvest=p.locator('[data-garden-action=harvest]');
  await harvest.waitFor();
  assert(await harvest.isDisabled());
  await p.waitForFunction(()=>document.querySelector('[data-garden-action=harvest]')?.disabled===false,
   undefined,{polling:1000,timeout:320000});
  await harvest.tap();
  await p.waitForFunction(()=>window.__pilot.town()?.workshop.garden.harvested.radish===1);
  await tap('Close panel');
  await hearing();
  await tap('Call a jury');
  await button('Walk to the café counter').waitFor();
  await shot('jury');
  assert.deepEqual((await state()).workshop.job,queued.workshop.job);
  assert.equal((await state()).workshop.garden.produce.radish,1);
  await tap('Walk to the café counter');
  await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='cafe');
  await p.waitForTimeout(800);await shot('cafe');
  console.log('Real five-minute radish, one harvest and a jury. Same bench order. Reached the café.');
  await p.locator('[data-cafe-review]').tap();
  assert.equal((await state()).workshop.garden.produce.radish,1);
  await p.locator('[data-cafe-confirm]').tap();
  await p.waitForFunction(()=>window.__pilot.town()?.workshop.cafe.totalServes===1);
  assert.equal((await state()).workshop.garden.produce.radish,0);
  await tap('Close panel');
  await hearing();await tap('Demand a ruling');
  await p.locator('.mouse-hearing h3').filter({hasText:'Soup Landlord'}).waitFor();
  await shot('ruling');
  await p.reload();await p.waitForFunction(()=>window.__pilot?.snapshot().room==='square');
  await p.locator('#places').tap();
  await (await revealPlace(p,'[data-destination=workshop]')).tap();
  await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='workshop'&&!window.__pilot.snapshot().walking);
  await tap('Enter workshop');
  await p.waitForFunction(()=>window.__pilot.metrics().visual.planterTenant?.record==='001');
  assert.equal(await p.evaluate(()=>window.__pilot.metrics().visual.petition),null);
  await p.waitForTimeout(800);await shot('moved-in');
  const point=await p.evaluate(()=>{
   const {x,y}=window.__pilot.metrics().visual.planterTenant;
   return window.__pilot.screenPoint(x/32-.5,y/32-.5);
  });
  const canvas=p.locator('canvas').first();
  const frame=await canvas.boundingBox();
  assert(point.x>22&&point.x<frame.width-22&&point.y>27&&point.y<frame.height-22);
  await canvas.tap({position:point});
  await p.locator('#feedback').filter({hasText:'swimming pool'}).waitFor();
  await shot('greeting');
  const settled=await state();
  assert.equal(settled.workshop.cafe.totalServes,1);
  assert.equal(settled.workshop.garden.produce.radish,0);
  assert.deepEqual(settled.workshop.job,queued.workshop.job);
  console.log('One tasting, one radish spent, Soup Landlord and a resident tenant after reload.');
 }
 console.log('Three depots, real craft, placement, twelve-hour kit, puzzle and reload. Bridge stayed closed.');
}
try{await start();assert.deepEqual(errors,[]);}
catch(e){
 if(check&&await p.locator('#world').count()){
  await shot('error');console.log((await p.locator('body').innerText()).slice(-680));
 }
 throw e;
}finally{await browser.close();}
