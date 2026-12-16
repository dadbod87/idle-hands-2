import {test,expect} from '@playwright/test';
import {createWorkshop} from '../src/game/workshop.ts';
import {weaves} from '../src/game/loom.ts';
import {RUG_KEY} from '../src/game/workshop-rugs.ts';

for(const [width,height] of [[320,640],[667,375],[1160,800]]){
 test('Nell teaches three weaves and sends a finished rug home at '+width,async({browser,baseURL},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:14000});
  const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'-'+width+'.png')});
  const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  try{
   const save=createWorkshop(Date.now());
   save.owned.planter=save.stats.plantersCrafted=save.stats.crafted=1;
   await page.addInitScript(save=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:89,y:25}}));
    for(const key of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
    localStorage.setItem('ih2:solo:rootglass:v1','1');
   },save);
   await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');await ready();
   const stock=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
   const before=await stock();
   await page.locator('#interact').tap();
   await expect(page.getByRole('button',{name:'Weave Windfall'})).toBeDisabled();
   await shot('counter');
   for(const weave of weaves){
    await tap('Weave '+weave.name);
    const frame=page.locator('.loom-frame');
    await expect(frame).toBeVisible();
    expect(await frame.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    await shot(weave.id);
    for(const [i,v] of weave.bands.entries()){
     const control=frame.locator('.loom-band').nth(i).locator('button').nth(v>0?0:1);
     for(let k=0;k<Math.abs(v);k++){
      if(width===1160)await control.press('Enter');else await control.tap();
     }
    }
    await expect(frame.getByRole('status')).toContainText('Fine weave');
    if(weave.id!=='burrow')await tap('Back to Nell');
   }
   await expect(page.locator('.loom-frame')).toContainText('Master of Loose Ends');
   await expect(page.locator('.loom-frame')).toContainText('your colors over the market');
   await shot('master');
   await tap('Wear the Rootglass sash');
   await expect(page.locator('.loom-frame')).toContainText('Sash worn');
  await tap('Fit in my workshop');await tap('Visit workshop');
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().room==='workshop');
   await page.reload();await ready();
   expect(await page.evaluate(key=>localStorage.getItem(key),RUG_KEY)).toBe('burrow');
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.fineRug)).toBe(true);
   expect(await stock()).toEqual(before);
   await shot('placed');
   const quality=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.sash);
   await expect.poll(quality).toBe(2);
   await page.locator('#bag').tap();
   await page.locator('[data-bag-pocket=equipment]').tap();
   const card=page.locator('.sash-card'),layer=page.locator('.bag-paper-portrait [data-outfit-layer=rootglass-sash]');
   await expect(card).toContainText('1 → 0');
   await expect(layer).toBeVisible();
   await card.scrollIntoViewIfNeeded();
   expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   expect(await card.locator('div').evaluate(el=>el.clientWidth)).toBeGreaterThan(105);
   await shot('sash');
   await tap('Store the Rootglass sash');
   await expect(layer).toHaveCount(0);
   await expect(card).toContainText('0 → 1');
   await tap('Wear the Rootglass sash');
   await expect(layer).toBeVisible();
   await page.keyboard.press('Escape');
   await expect.poll(quality).toBe(2);
   expect(await stock()).toEqual(before);
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}


test('Nell hangs the two cloths for three fine patterns only and folds them with the roof',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  if(localStorage.getItem('ih2:pilot-position:v1'))return;
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:89,y:28}}));
  for(const weave of ['shuttle','burrow'])localStorage.setItem('ih2:solo:loom:v1:'+weave+':2','1');
  localStorage.setItem('ih2:solo:loom:v1:orchard:1','1');
 });
 const shown=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.guildCloth);
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');await ready();
 expect(await shown()).toBe(false);
 await page.evaluate(()=>localStorage.setItem('ih2:solo:loom:v1:orchard:2','1'));
 await page.reload();await ready();await expect.poll(shown).toBe(true);
 await page.screenshot({path:info.outputPath('guild.png')});
 await page.locator('canvas').focus();
 for(const [key,outside] of [['ArrowUp',false],['ArrowDown',true]] as const){
  await page.keyboard.down(key);
  await page.waitForFunction(outside=>{
   const y=(window as any).__pilot.snapshot().position.y;
   return outside?y>27.5:y<25.3;
  },outside);
  await page.keyboard.up(key);
  await expect.poll(shown).toBe(outside);
 }
});
