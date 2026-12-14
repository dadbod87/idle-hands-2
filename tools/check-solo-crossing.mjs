// Exercise the file edition without seeding storage or advancing the audio clock.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const start=pathToFileURL(resolve(process.argv[2]??'.local/Portable/The-Last-Ferry.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[320,640],[844,390],[1440,900]]){
  const reducedMotion=width===320?'reduce':'no-preference';
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion,offline:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push([r.url().slice(0,100),r.failure(),r.resourceType()]));
  const button=name=>p.getByRole('button',{name,exact:true}).click();
  const ready=()=>p.waitForFunction(()=>window.__pilot?.metrics().ready);
  const wardrobe=async()=>{await p.keyboard.press('c');await button('Wardrobe');await p.locator('.style-sets').waitFor()};
  try{
   await p.goto(start);
   await p.click('#begin');
   const words=p.locator('[data-spoken] [aria-hidden=true] span');
   await words.first().waitFor({state:'attached'});
   if(reducedMotion==='reduce'){
    assert(await words.evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).opacity==='1'&&getComputedStyle(n).visibility==='visible')));
   }else{
    await p.waitForFunction(()=>{
     const nodes=[...document.querySelectorAll('[data-spoken] [aria-hidden=true] span')];
     return nodes.filter(n=>+n.style.opacity>0&&+n.style.opacity<1).length>=2;
    });
    await button('Ⅱ Pause');
    await p.waitForTimeout(150);
    const read=()=>words.evaluateAll(nodes=>nodes.map(n=>n.style.opacity));
    const paused=await read();
    await p.waitForTimeout(350);
    assert.deepEqual(await read(),paused);
   }
   // Allow the reduced-motion performance to finish naturally. Skipping it
   // immediately can abort the initial media request before it starts playing.
   if(reducedMotion==='reduce')await p.getByText('↻ Replay',{exact:true}).waitFor({timeout:45000});
   else await button('Show all');
   assert.equal(await words.count(),0);
   await p.getByRole('link',{name:'Enter Ledgerwick'}).click();
   await ready();await wardrobe();await button('Carpenter');
   for(const selector of ['.compare-look','.traveler-style .primary']){
    const box=await p.locator(selector).boundingBox();
    assert(box&&box.y>=0&&box.y+box.height<=height&&box.height>=44,selector);
   }
   await p.locator('.dye-tub:not(.saved-looks) summary').click();
   await button('Lagoon');await button('Wear outfit');
   await p.locator('dialog[open]').waitFor({state:'hidden'});
   await p.reload();await ready();await wardrobe();
   assert.match(await p.locator('.compare-look canvas').getAttribute('aria-label'),/Lagoon/);
   assert.deepEqual(errors,[]);
   console.log(width,'crossing, fitting room and saved dye passed');
  }finally{await p.close()}
 }
}finally{await browser.close()}
