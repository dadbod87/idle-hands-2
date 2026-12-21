// Run after packing using the repository's file build. No saved game or server.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createWorkshop,applyWorkshop,RESOURCE_IDS,PLACEMENT_SLOTS} from '../src/game/live-workshop.ts';
import {hearingKey} from '../src/game/mouse-hearing.ts';
const url=pathToFileURL(process.argv[2]??'.local/Portable/Play.html').href;
const out='.local/mouse';
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
const key=hearingKey('local');
try{
 for(const [index,slot] of PLACEMENT_SLOTS.entries()){
  const [width,height]=[[320,640],[667,375],[1280,800]][index%3];
  const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:width<1000,
   reducedMotion:width===667?'reduce':'no-preference'});
  page.setDefaultTimeout(14000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  const read=()=>page.evaluate(()=>window.__pilot.workshop());
  const vote=()=>page.evaluate(key=>localStorage.getItem(key),key);
  const button=name=>page.getByRole('button',{name,exact:true});
  const press=async name=>width>=1000?button(name).press('Enter'):button(name).tap();
  const shot=tag=>page.screenshot({path:out+'/'+slot.id+'-'+tag+'.png'});
  try{
   let time=Date.now()-10000,s=createWorkshop(time);
   const act=command=>{
    const r=applyWorkshop(s,{...command,id:'visit-'+s.revision,expectedRevision:s.revision},time);
    assert(r.ok,r.message);s=r.state;
   };
   for(const resource of RESOURCE_IDS)act({kind:'gather',resource});
   act({kind:'craft',recipe:'planter'});time+=5000;act({kind:'claim'});
   act({kind:'place',prop:'planter',slot:slot.id});
   await page.addInitScript(({s,slot})=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',
     position:{x:slot.x+1.45,y:slot.y+.75}}));
   },{s,slot});
   const ready=()=>page.waitForFunction(()=>window.__pilot?.metrics().visual.petition);
   await page.goto(url);
   await ready();await page.waitForTimeout(450);
   await shot('arrival');
   const who=await page.evaluate(()=>window.__pilot.metrics().visual.petition);
   await button('Talk to mouse').waitFor();
   if(width===1280)await page.keyboard.press('e');
   else if(width===667)await press('Talk to mouse');
   else{
    const point=await page.evaluate(({x,y})=>window.__pilot.screenPoint(x/32-.5,y/32-.5),who);
    await page.locator('canvas').first().tap({position:point});
   }
   await button('Ask for rent').waitFor();
   await page.getByText(/Your reply changes the story/).waitFor();
   await shot('choices');
   const fits=await page.locator('.pot-letter section button').evaluateAll(items=>items.every(el=>{
    const hit=el.getBoundingClientRect(),box=el.closest('dialog');
    return hit.height>=44&&hit.top>=box.querySelector('header').getBoundingClientRect().bottom&&
     hit.bottom<=box.getBoundingClientRect().bottom&&hit.width>=44;
   }));
   assert(fits,'Both choices should be visible without scrolling');
   if(index===0){
    await page.evaluate(key=>{
     const write=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){
      if(k===key){Storage.prototype.setItem=write;throw Error('Test interruption');}
      return write.call(this,k,v);
     };
    },key);
    await press('Ask for rent');
    assert.equal(await vote(),null);
    await page.getByText(/Could not file your choice/).waitFor();
    await shot('retry');
   }
   await press('Ask for rent');
   await button('Walk to the garden beds').waitFor();
   assert.equal(await vote(),'1');
   await shot('choice');
   await page.reload();await ready();await button('Talk to mouse').waitFor();
   await press('Talk to mouse');await button('Walk to the garden beds').waitFor();
   assert.equal(await vote(),'1');
   const end=await read();
   assert.equal(end.revision,s.revision);
   assert.deepEqual(end.inventory,s.inventory);
   assert.deepEqual(end.placements,s.placements);
   assert.equal(end.garden.harvested.radish,0);
   if(index===5){
    // Move the same object. Walk to the caller from across the workshop.
    const arrange=async()=>{
     await press('Close panel');await page.locator('#bag').click();
     await page.locator('.bag-arrangement summary').click();
     await page.getByRole('combobox',{name:'Furniture to place'}).selectOption('planter');
     await page.locator('[data-slot=north-west]').click();
    };
    await arrange();await press('Place here');
    await press('Close panel');
    await page.waitForFunction(()=>window.__pilot.metrics().visual.petition?.x<260);
    const point=await page.evaluate(()=>{
     const {x,y}=window.__pilot.metrics().visual.petition;
     return window.__pilot.screenPoint(x/32-.5,y/32-.5);
    });
    await page.locator('canvas').first().click({position:point});
    await button('Talk to mouse').waitFor();
    await page.waitForFunction(()=>!window.__pilot.snapshot().walking);
    assert.equal(await page.locator('dialog[open]').count(),0);
    await press('Talk to mouse');await button('Walk to the garden beds').waitFor();
    await arrange();await press('Return this furniture to bag');
    await press('Close panel');
    await page.waitForFunction(()=>!window.__pilot.metrics().visual.petition);
    assert.equal(await button('Talk to mouse').count(),0);
    assert.equal((await read()).owned.planter,1);
    assert.equal(await vote(),'1');
    console.log('Same mouse after moving, no prompt after removal, one planter still owned');
   }
   assert.deepEqual(errors,[]);
   console.log(slot.id,width,'visit, choice, reload, no award');
  }catch(e){console.log(slot.id,(await page.locator('body').innerText()).slice(-460),errors);await shot('error');throw e;}
  finally{await page.close();}
 }
}finally{await browser.close();}
