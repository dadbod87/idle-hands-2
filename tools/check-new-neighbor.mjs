import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {tideMarks} from '../src/game/quay.ts';
const target=new URL(process.env.IH2_DATABASE_URL);
assert.equal(target.host,'127.0.0.1:56379');
assert.equal(target.pathname,'/ih2_company_test');
assert(!target.search&&!target.hash);
const check=process.argv[2]==='check';
const arrival=process.argv.includes('--arrival');
assert(check||process.argv[2]===(arrival?'arrival':'first'));
const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('IH2_')&&!key.startsWith('PG')));
const browser=await chromium.launch({channel:existsSync(chromium.executablePath())?'chromium':'chrome',headless:check,env});
const p=await browser.newPage(check?{viewport:{width:320,height:640},hasTouch:true}:{viewport:null});
p.setDefaultTimeout(18000);
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
const button=name=>p.getByRole('button',{name,exact:true});
const tap=name=>button(name).tap();
const prefix=arrival?'arrival':'first';
const shot=tag=>p.screenshot({path:'.local/quay/320-'+prefix+'-'+tag+'.png'});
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
 assert.equal(first.workshop.job,null);assert.equal(first.bridge.phase==='open',arrival);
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
 await tap('Back to the work bench');
 await p.locator('[data-craft=bridge-kit]').tap();
 await p.locator('[data-lunch-break]').waitFor();
 const queued=await state();
 assert.equal(queued.workshop.job.readyAt-queued.workshop.job.startedAt,12*3600000);
 if(arrival)return finishDay(queued,first);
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
 console.log('Three depots, real craft, placement, twelve-hour kit, puzzle and reload. Bridge stayed closed.');
}
// Company account, no player seed. Combine the first job, the minute of
// orientation and Bellwether without a time advance, teleport or reload grant.
async function finishDay(queued,first){
 const close=()=>tap('Close panel');
 const inspect=()=>p.locator('#interact').tap();
 const room=id=>p.waitForFunction(r=>window.__pilot?.metrics().presentation?.presentedRoom===r&&
   !document.querySelector('[data-room-frame]'),id,{timeout:48000});
 await button('Walk to Bellwether Quay').waitFor();
 await close();await inspect();
 await p.locator('.maintenance-note').filter({hasText:'1 of each material'}).waitFor();
 await shot('offer');
 await tap('Orientation maintenance');
 await p.locator('[data-lesson-start]').tap();
 await p.waitForFunction(()=>window.__pilot.town()?.lesson.startedAt!=null);
 const paid=await state();
 assert.equal(paid.lesson.readyAt-paid.lesson.startedAt,60000);
 assert.equal(await p.locator('[data-lesson-complete]').isDisabled(),true);
 await shot('upkeep');
 await p.reload();await room('workshop');
 await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench');
 await tap('Journal');
 await p.getByText('Skills & town progress',{exact:true}).tap();
 await tap('Since your last visit');
 assert.match(await p.getByRole('dialog').innerText(),/bench job is still running/);
 assert.match(await p.getByRole('dialog').innerText(),/paid orientation maintenance is (preparing|ready to collect)/);
 await shot('recap');
 console.log('Room, order and paid lesson recovered in the open town.');
 await close();await inspect();
 await p.locator('.maintenance-note').filter({hasText:'s left'}).waitFor();
 await shot('countdown');
 await tap('Walk to Bellwether Quay');
 await room('quay');await p.waitForTimeout(550);
 await shot('first-look');
 console.log('Arrived on the coast',Date.now()-paid.lesson.startedAt,'ms after paying for upkeep');
 const position=await p.evaluate(()=>window.__pilot.screenPoint(12.5,4.43));
 await p.locator('#world canvas').first().tap({position});
 for(const [i,mark] of ['wall','rope','lamp'].entries()){
  const card=p.locator('[data-tide-mark='+mark+']');
  await card.waitFor();await tap('Record tide mark');
  await card.getByRole('status').filter({hasText:i===2?'Lamp lit':'saved'}).waitFor();
  assert.equal(tideMarks((await state()).quest.awarded).length,i+1);
  if(i<2)await tap(i?'Middle · Iona':'East · mooring');
 }
 await shot('lamp');
 await tap('See the light');
 await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='quay-beach'&&!window.__pilot.snapshot().walking);
 await p.waitForTimeout(1800);await shot('beach');
 await tap('Journal');
 await p.locator('[data-tide-entry][open]').getByRole('button',{name:'Walk to the work bench'}).tap();
 await room('workshop');
 await p.waitForFunction(()=>window.__pilot.snapshot().nearby==='bench'&&!window.__pilot.snapshot().walking);
 console.log('Back at the bench',Date.now()-paid.lesson.startedAt,'ms after paying for upkeep');
 await p.getByRole('dialog',{name:'Your work bench',exact:true}).waitFor();await shot('returned');
 const ticket=p.locator('.bench-maintenance.ready');
 await ticket.waitFor({timeout:66000});
 assert.match(await ticket.innerText(),/Collect your maintenance credit/);
 assert.equal((await state()).lesson.completed,false);
 for(const [width,height] of [[1280,800],[667,375],[568,320],[320,568]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(320);
  const box=await button('Orientation maintenance').boundingBox();
  const head=await p.locator('dialog header').boundingBox();
  await p.screenshot({path:'.local/quay/'+width+'-ready-minute.png'});
  assert(box.y>=head.y+head.height&&box.height>=44&&box.y+box.height<height,'Ready credit in view '+width);
 }
 await tap('Orientation maintenance');
 const complete=p.locator('[data-lesson-complete]');
 await complete.tap({timeout:65000});
 await p.waitForFunction(()=>window.__pilot.town()?.lesson.completed);
 const result=await state();
 assert.deepEqual(result.workshop.inventory,paid.workshop.inventory);
 assert.deepEqual(result.workshop.job,queued.workshop.job);
 assert.deepEqual(result.bridge,first.bridge);
 assert.equal(result.workshop.placements['north-east'],'planter');
 assert.equal(tideMarks(result.quest.awarded).length,3);
 assert.equal(result.lesson.startedAt,paid.lesson.startedAt);
 await shot('credit');
 console.log('Foxglove made and placed the planter, took all three readings and collected upkeep. Same twelve-hour kit, supplies and bridge.');
}
try{await start();assert.deepEqual(errors,[]);}
catch(e){
 if(check&&await p.locator('#world').count()){
  await shot('error');console.log((await p.locator('body').innerText()).slice(-680));
 }
 throw e;
}finally{await browser.close();}
