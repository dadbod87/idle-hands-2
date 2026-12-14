// Synthetic traveler. Use the real café, bench and placement rules before loading
// the packaged game. Visiting the new recipe must not queue or pay for anything.
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {cafeFixture,CAFE_FIXTURE_AT} from '../tests/helpers/cafe.ts';
import {serveLocalCafeCandidate} from '../src/game/cafe-candidate.ts';
import {applyWorkshop} from '../src/game/live-workshop.ts';

let s=cafeFixture(),now=CAFE_FIXTURE_AT;
for(let i=0;i<3;i++){
 const reply=serveLocalCafeCandidate(s,{expectedRevision:s.revision,presentation:'slices'},now);
 assert.ok(reply.ok,reply.message);
 s=reply.state;
 now+=14400000;
}
const beforePlanter=s;
function act(command){
 const receipt=applyWorkshop(s,{...command,id:'cabinet-'+s.revision,expectedRevision:s.revision},now);
 assert.ok(receipt.ok,receipt.message);
 s=receipt.state;
}
for(const resource of ['scrap','timber','supplies'])act({kind:'gather',resource});
act({kind:'craft',recipe:'planter'});
now+=5000;
act({kind:'claim'});
const beforePlacement=s;
act({kind:'place',prop:'planter',slot:'north-west'});
act({kind:'place',prop:'teapot',slot:'south-west'});
const browser=await chromium.launch({headless:true});
try{
 for(const [width,height,seed,mode] of [
  [320,640,beforePlanter,'start'],
  [320,640,s,'earned'],[667,375,s,'earned'],[1280,800,s,'earned'],[320,640,beforePlacement,'arrange'],
 ]){
  const phone=width<1000;
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,reducedMotion:'reduce',offline:true});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const open=async locator=>phone?locator.tap():locator.press('Enter');
  const snap=name=>page.screenshot({path:'.local/cabinet-'+width+'-'+name+'.png'});
  try{
   await page.addInitScript(data=>{
    if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(data));
   },seed);
   if(mode==='earned')await page.clock.setFixedTime(new Date());
   await page.goto(pathToFileURL('.local/Portable/Play.html').href);
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   const kept=()=>page.evaluate(()=>{
    const {inventory,owned,job,placements,revision}=window.__pilot.workshop();
    return {inventory,owned,job,placements,revision};
   });
   const start=await kept();
   await open(page.locator('#journal'));
   await open(page.getByText('Skills & town progress',{exact:true}));
   const card=page.locator('[data-discipline=cooking]');
   const review=card.getByRole('button',{name:'View cabinet recipe'});
   await card.scrollIntoViewIfNeeded();
   await snap(mode);
   if(mode==='earned'){
    await open(review);
    const cabinet=page.locator('[data-recipe-card=apothecary-cabinet]');
    await cabinet.waitFor();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await snap('bench');
    assert.match(await cabinet.innerText(),/1 scrap · 2 timber · 2 supplies/);
    assert.match(await cabinet.innerText(),/2 real hours/);
    assert.ok(await cabinet.locator('h4').evaluate(h=>{
     const box=h.getBoundingClientRect(),header=h.closest('dialog').querySelector('header').getBoundingClientRect();
     return document.activeElement===h&&box.top>=header.bottom-1&&box.bottom<=innerHeight;
    }),'The focused cabinet heading must clear the sticky header');
   }else{
    assert.equal(await review.count(),0);
    assert.match(await card.innerText(),/Place your first planter/);
    if(mode==='arrange'){
     await open(card.getByRole('button',{name:'Walk to the workshop'}));
     await page.waitForFunction(()=>window.__pilot.snapshot().room==='workshop',null,{timeout:18000});
     await open(page.locator('#journal'));
     await open(page.getByText('Skills & town progress',{exact:true}));
     await open(card.getByRole('button',{name:'Arrange the planter'}));
     await page.locator('[data-slot]').first().waitFor();
    }
   }
   assert.deepEqual(await kept(),start);
   if(mode==='earned'){
    await open(page.locator('[data-craft=apothecary-cabinet]'));
    const paid=await kept();
    assert.equal(paid.job.recipe,'apothecary-cabinet');
    assert.equal(paid.job.readyAt-paid.job.startedAt,7200000);
    assert.deepEqual(paid.inventory,{scrap:start.inventory.scrap-1,timber:start.inventory.timber-2,supplies:start.inventory.supplies-2});
    assert.equal(paid.revision,start.revision+1);
    const claim=page.locator('[data-claim]');
    assert.ok(await claim.isDisabled());
    await page.clock.setFixedTime(new Date(paid.job.readyAt-1));
    await page.reload();
    await page.waitForFunction(()=>window.__pilot?.metrics().ready);
    assert.deepEqual(await kept(),paid);
    await open(page.locator('#journal'));
    await open(page.getByText('Skills & town progress',{exact:true}));
    await open(review);
    assert.ok(await claim.isDisabled());
    await page.clock.setFixedTime(new Date(paid.job.readyAt));
    await page.waitForFunction(()=>document.querySelector('[data-claim]')?.disabled===false);
    await open(claim);
    const done=await kept();
    assert.equal(done.job,null);
    assert.equal(done.owned['apothecary-cabinet'],1);
    assert.deepEqual(done.inventory,paid.inventory);
    assert.deepEqual(done.placements,start.placements);
    assert.equal(done.revision,paid.revision+1);
    await snap('collected');
    await open(page.locator('[data-bench-bag]'));
    const item=page.locator('[data-bag-item=apothecary-cabinet]');
    await item.waitFor();
    assert.ok(await item.evaluate(el=>el.contains(document.activeElement)));
    await snap('bag');
    await page.reload();
    await page.waitForFunction(()=>window.__pilot?.metrics().ready);
    assert.deepEqual(await kept(),done);
   }
   assert.deepEqual(errors,[]);
   console.log(width,mode,'passed');
  }catch(error){await snap('error');throw error;}
  finally{await page.close();}
 }
}finally{await browser.close()}
