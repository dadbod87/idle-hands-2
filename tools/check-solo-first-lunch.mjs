// Play a fresh extraction with no prior resident, injected stock, clocks or replies.
import {chromium} from 'playwright';
import {expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';

const file=pathToFileURL(process.argv[2]??'.local/Portable/Play.html');
const output='.local/first-lunch';
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[320,640],[667,375],[1280,800]]){
  const touch=width<1000;
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,offline:true});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const shot=async label=>{
   // Let the room crossfade and the panel entrance finish for visual review.
   await page.evaluate(()=>document.fonts.ready.then(()=>true));
   await page.waitForTimeout(650);
   await page.screenshot({path:output+'/'+width+'-'+label+'.png'});
  };
  const press=l=>touch?l.tap():l.click();
  const select=q=>press(page.locator(q));
  const button=name=>press(page.getByRole('button',{name,exact:true}));
  const work=()=>page.evaluate(()=>window.__pilot.workshop());
  const travel=async id=>{
   await select('#journal');
   const action=page.locator('[data-lesson-materials] button');
   if(id==='scrap'){
    await expect(action).toHaveAccessibleName('Find Scrap');
    await shot('start');
   }
   await press(action);
   // The Journal opens the panel itself. Make sure Inspect agrees.
   const name=id==='bench'?'Make Optimistic planter':'Collect available '+id;
   await expect(page.getByRole('button',{name,exact:true})).toBeEnabled({timeout:24000});
   const nearby=await page.evaluate(()=>window.__pilot.snapshot().nearby);
   expect(nearby).toBe(id);
  };
  try{
   const started=Date.now();
   await page.goto(file.href);
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   expect((await work()).owned.planter).toBe(0);
   for(const id of ['scrap','timber','supplies']){
    await travel(id);
    const receipt=page.locator('.collection-status');
    await expect(receipt).toContainText('Choose Collect');
    await select('[data-collect]');
    await expect(page.locator('.collection-receipt')).toHaveAttribute('data-collection-quantity','6');
    await expect(receipt).not.toContainText('This bin is empty');
    expect((await work()).inventory[id]).toBe(6);
    await button('Close panel');
    await select('#interact');
    await expect(page.locator('#panel-title')).toHaveText(id[0].toUpperCase()+id.slice(1)+' depot');
    await expect(page.locator('[data-collect]')).toBeDisabled();
    await expect(receipt).toHaveText('This bin is empty. Check Journal for your next stop.');
    await expect(receipt).toBeInViewport({ratio:1});
    await expect(page.locator('[data-collect]')).toBeInViewport({ratio:1});
    if(id==='supplies')await shot('reopen');
    expect((await work()).inventory[id]).toBe(6);
    await button('Close panel');
   }
   await travel('bench');
   await button('Make Optimistic planter');
   const first=(await work()).job;
   expect(first.readyAt-first.startedAt).toBe(5000);
   await button('Collect finished work');
   await select('[data-bench-bag]');
   await button('Choose a spot for Optimistic planter');
   await select('[data-slot=north-west]');
   await button('Place here');
   expect((await work()).placements['north-west']).toBe('planter');
   await button('Close panel');
   await shot('placed');
   await select('#journal');
   await select('[data-activity-open=bench]');
   await select('[data-craft=planter]');
   const before=await work();
   expect(before.job.readyAt-before.job.startedAt).toBe(8*3600000);
   await select('[data-lunch-break]');
   await select('[data-swim=up]');
   await page.waitForTimeout(210);
   await select('[data-swim=left]');
   await expect(page.locator('.lunch-break')).toHaveAttribute('data-done','true');
   await button('Next pool');
   await button('Back to the bench');
   await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete));
   await page.reload();
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   await select('#journal');
   await select('[data-activity-open=bench]');
   await select('[data-lunch-break]');
   await expect(page.locator('.lunch-break')).toHaveAttribute('data-round','2');
   await expect(page.getByRole('button',{name:'Back to the bench'})).toBeInViewport({ratio:1});
   await page.waitForFunction(()=>window.__pilot.metrics().presentation?.presentedRoom==='workshop');
   await shot('resume');
   const after=await work();
   expect(after.placements['north-west']).toBe('planter');
   expect(after.job).toEqual(before.job);
   expect(after.inventory).toEqual(before.inventory);
   expect(errors).toEqual([]);
   console.log(width,'fresh offline, placed, 8h deadline and supplies intact, second pool after reload',Date.now()-started,'ms');
  }catch(e){
   await shot('error');
   console.error(width,await page.locator('#feedback').textContent(),await page.locator('#panel-title').textContent());
   throw e;
  }finally{await page.close();}
 }
}finally{await browser.close();}
