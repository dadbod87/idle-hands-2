import {test,expect} from '@playwright/test';
import {town,snapshot,openPersonalJournal,close,makeFirstPlanterAndQueueKit} from './helpers/new-maker.ts';

// No grant, SQL, clock change, movement injection, response interception or
// staged bridge opening. Group 1 never depends on group 2's completed town.
test('a solo newcomer can place a planter and leave work running before anyone has donated',async({browser},info)=>{
 test.setTimeout(process.env.CI?180000:90000);
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true});
 const page=await context.newPage();
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{
  const path=new URL(r.url()).pathname;
  if(r.status()>=400&&!(r.status()===401&&path==='/api/town/snapshot'))errors.push(r.status()+' '+path);
 });
 try{
  await page.goto('/?town=1');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  const start=Date.now();
  await page.getByRole('dialog').getByRole('button',{name:'Tess',exact:true}).tap();
  await expect.poll(async()=>(await town(page))?.playerId).toBe('new-arrival');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  const before=await snapshot(page);
  expect(before.bridge).toMatchObject({phase:'collecting',restored:false,contributed:0});
  expect(before.workshop).toMatchObject({inventory:{scrap:0,timber:0,supplies:0},bridgeKits:0,stats:{plantersCrafted:0}});
  const guidance:Record<string,string>={};
  await openPersonalJournal(page);
  guidance.arrival=await page.locator('[data-quest]').innerText();
  await page.screenshot({path:info.outputPath('closed-bridge-arrival.png')});
  await close(page);
  const queued=await makeFirstPlanterAndQueueKit(page,guidance);
  const elapsedMs=Date.now()-start;
  await page.reload();
  await expect.poll(async()=>(await town(page))?.playerId).toBe('new-arrival');
  const saved=await snapshot(page);
  expect(saved.workshop.job).toEqual(queued);
  expect(saved.workshop.stats.planterPlacedAfterCraft).toBe(true);
  expect(saved.bridge).toEqual(before.bridge);
  expect(saved.workshop.bridgeKits).toBe(0);
  await openPersonalJournal(page);
  await page.screenshot({path:info.outputPath('closed-bridge-return.png')});
  await info.attach('closed-bridge-journey',{contentType:'application/json',
   body:JSON.stringify({elapsedMs,guidance,queued,bridge:saved.bridge})});
  expect(errors).toEqual([]);
 }finally{await context.close();}
});
