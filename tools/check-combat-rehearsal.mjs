import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {revealPlace} from '../tests/helpers/places.ts';
import {mkdir} from 'node:fs/promises';
const root='http://127.0.0.1:4396',errors=[];
const browser=await chromium.launch({channel:'chrome'});
const out='.local/combat-proof/';
await mkdir(out,{recursive:true});
try{
 for(const [path,width,height] of [['bear',1280,800],['hart',1280,800],['bear',390,844],['hart',390,844],['hart',844,390],['hopper',1280,800],['hopper',390,844]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width<1000?'reduce':'no-preference'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  await page.goto(root+'/'+path);
  await page.waitForURL('**/play?**');
  const shot=label=>page.screenshot({path:out+path+'-'+width+'-'+label+'.png'});
  try{
   const hud=page.locator(path==='bear'?'#briar-controls':path==='hopper'?'#pump-controls':'#meadow-fight');
   await hud.waitFor({timeout:15000});
   await page.locator('canvas').first().waitFor();
   await page.waitForTimeout(800);
   await shot('start');
   assert.equal(await page.locator('dialog[open]').count(),0);
   assert(await hud.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
   if(path==='bear'&&width===1280){
    const approach=async()=>{
     await page.keyboard.down('w');
     try{await page.locator('#briar-controls[data-phase=windup]').waitFor({timeout:7000});}
     finally{await page.keyboard.up('w');}
    };
    await approach();
    // The Bailiff may approach diagonally. Step away from the marked
    // origin while remaining within reach of the end of the rush.
    const dodge=await page.evaluate(()=>{
     const pilot=window.__pilot,lane=pilot.briarPractice().field.foe.warning;
     if(!lane||lane.kind!=='lunge')throw Error('Expected the opening rush');
     const side=lane.from.x>lane.target.x?-1:1;
     return pilot.screenPoint(lane.target.x+side*1.17,lane.target.y);
    });
    await page.locator('canvas').click({position:dodge});
    await page.locator('#briar-controls [data-counter]:enabled').waitFor({timeout:4000});
    assert.equal(await page.evaluate(()=>window.__pilot.briarPractice().field.health),6);
    await page.keyboard.press('Space');
    await page.waitForTimeout(630);
    await page.keyboard.press('Space');
    await page.locator('.briar-phase').filter({hasText:'Cleared'}).waitFor({timeout:3500});
    await page.locator('#places').click();
    await (await revealPlace(page,'[data-destination=briar-practice-post]')).click();
    await page.getByRole('button',{name:'Start another bout'}).click();
    await page.locator('#feedback').filter({hasText:'Another round is ready'}).waitFor({timeout:4000});
    await approach();
    await page.locator('.briar-phase').filter({hasText:'Sweep'}).waitFor({timeout:1300});
    await shot('rematch');
    await page.locator('.briar-phase').filter({hasText:'Rush'}).waitFor({timeout:4500});
    await shot('followup');
   }
   if(path==='hopper'&&width===1280){
    await page.keyboard.down('d');
    try{await page.waitForTimeout(390);}finally{await page.keyboard.up('d');}
    await page.locator('#pump-controls[data-phase=windup]').waitFor({timeout:6500});
    await shot('lunge');
    await page.keyboard.down('d');
    try{await page.locator('#pump-controls[data-window=clear]').waitFor({timeout:1700});}
    finally{await page.keyboard.up('d');}
    await shot('clear');
    await page.locator('#pump-controls[data-phase=recover]').waitFor({timeout:3000});
    await shot('opening');
   }
   if(path==='hart'&&width===1280){
    const fire=async()=>{
     const pending=page.waitForResponse(r=>r.url()===root+'/api/town/storm'&&r.request().method()==='POST',{timeout:5000});
     await page.keyboard.press('1');
     const res=await pending;assert.equal(res.status(),200);return (await res.json()).fight.you;
    };
    const first=await fire();
    await page.getByText(/Step out of the ring/).waitFor({timeout:7000});
    await shot('ring');
    await page.keyboard.down('a');
    try{await page.locator('#meadow-fight output').filter({hasText:'Clear ·'}).waitFor({timeout:2300});}
    finally{await page.keyboard.up('a');}
    await page.locator('#meadow-fight [data-move=spark]:enabled').waitFor({timeout:6500});
    await shot('clear');
    const second=await fire();
    assert.equal(second.evaded,true);assert.equal(second.health,first.health);
    await page.waitForTimeout(1000);await shot('dodge');
   }
   console.log(path,width,'passed');
  }catch(e){await shot('failed');throw e;}
  finally{await page.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
