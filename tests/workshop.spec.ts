import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const dir=process.env.QA_EVIDENCE_DIR??'test-results/browser';fs.mkdirSync(dir,{recursive:true});
const state=(page:Page)=>page.evaluate(()=>(window as any).__pilot.workshop());
// A restored save may be available before Phaser has painted the room.
const furnitureTextures=(page:Page)=>page.evaluate(()=>
 (window as any).__pilot?.metrics().visual?.home?.furniture.map((item:any)=>item.texture)??[]);
const pos=(page:Page)=>page.evaluate(()=>(window as any).__pilot.snapshot());
async function tapWorld(page:Page,x:number,y:number){const screen=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});const box=(await page.locator('canvas').boundingBox())!;expect(screen.x).toBeGreaterThan(0);expect(screen.y).toBeGreaterThan(0);expect(screen.x).toBeLessThan(box.width);expect(screen.y).toBeLessThan(box.height);if(await page.evaluate(()=>navigator.maxTouchPoints>0))await page.touchscreen.tap(box.x+screen.x,box.y+screen.y);else await page.mouse.click(box.x+screen.x,box.y+screen.y);}
async function walkVisible(page:Page,x:number,y:number){
 const initialRoom=(await pos(page)).room;
 for(let i=0;i<12;i++){if((await pos(page)).room!==initialRoom||(await pos(page)).locked)return;const screen=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y}),box=(await page.locator('canvas').boundingBox())!;
 if(screen.x>20&&screen.x<box.width-20&&screen.y>20&&screen.y<box.height-20){await tapWorld(page,x,y);return;}
 const cx=Math.max(20,Math.min(box.width-20,screen.x)),cy=Math.max(20,Math.min(box.height-20,screen.y));if(await page.evaluate(()=>navigator.maxTouchPoints>0))await page.touchscreen.tap(box.x+cx,box.y+cy);else await page.mouse.click(box.x+cx,box.y+cy);await expect.poll(async()=>(await pos(page)).walking).toBe(false);
 }
 throw Error('Target never became visible');
}
for(const shape of [{name:'desktop',width:1440,height:900},{name:'narrow',width:360,height:640},{name:'short',width:844,height:390}]){
 test.describe(shape.name,()=>{test.use({hasTouch:shape.name==='narrow'});test(`${shape.name}: direct gather, craft, place, reload and queued job`,async({page,baseURL})=>{
  await page.setViewportSize(shape);const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const localOrigin=new URL(baseURL!).origin;
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   // WebKit reports generated same-origin canvas blobs in this route.
   if(url.origin===localOrigin||url.protocol==='data:')return route.continue();
   external.push(url.origin);
   return route.abort();
  });
  await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  const depotViews=await page.evaluate(()=>(window as any).__pilot.metrics().visual.depots);
  expect(depotViews.map((d:any)=>d.key)).toEqual(['depot-scrap','depot-timber','depot-supplies']);
  expect(depotViews.every((depot:any)=>depot.needed)).toBe(true);
  for(const [i,depot] of depotViews.entries()){
   expect(depot.bounds).toMatchObject({x:(21+i*2+.5)*32-28,y:888,width:56,height:48});expect(depot.depth).toBe(928);
   // Nameplates remain inside the original64px interaction area.
   expect(depot.labelBounds.y).toBeGreaterThanOrEqual(880);expect(depot.labelBounds.y+depot.labelBounds.height).toBeLessThanOrEqual(944);
  }
  fs.writeFileSync(`${dir}/${shape.name}-material-depot-geometry.json`,JSON.stringify({disclosure:'Actual compiled scene, fresh ordinary progress and native body-input flow below. No stock or position fixture.',depotViews},null,2));
  await expect(page.locator('#feedback')).toHaveText('Tap a material depot to gather.');
  expect(await page.locator('#feedback').evaluate(el=>el.scrollHeight<=el.clientHeight)).toBe(true);
  await page.screenshot({path:`${dir}/${shape.name}-material-depots.png`});
  await page.locator('#journal').click();
  const lesson=page.locator('[data-lesson-materials]');
  await expect(lesson.locator('.lesson-reward')).toContainText('Optimistic planter');
  await expect(lesson.locator('[data-stocked=false]')).toHaveCount(3);
  await expect(lesson.getByRole('button',{name:'Find Scrap',exact:true})).toBeInViewport({ratio:1});
  await page.keyboard.press('Escape');
  // No destination directory. Actual direct clicks/taps approach the resource and open its panel.
  for(const [resource,x] of [['scrap',21],['timber',23],['supplies',25]] as const){await walkVisible(page,x,shape.name==='narrow'?27.3:28);await expect.poll(async()=>{const s=await pos(page);return s.locked;},{timeout:process.env.CI?30000:10000}).toBe(true);await expect(page.locator('#panel-title')).toHaveText(resource[0].toUpperCase()+resource.slice(1)+' depot');await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('button',{name:'Collect available '+resource}).click();expect((await state(page)).inventory[resource]).toBe(6);await expect(page.locator('[data-collect]')).toBeDisabled();await expect(page.locator('.collection-receipt')).toHaveAttribute('data-collection-quantity','6');await expect(page.locator('.collection-receipt')).toHaveAttribute('data-collection-saved','true');if(resource==='scrap')await page.screenshot({path:`${dir}/${shape.name}-collection-receipt.png`});await page.keyboard.press('Escape');}
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.depots.every((item:any)=>!item.needed))).toBe(true);
  await page.screenshot({path:`${dir}/${shape.name}-workshop-resources.png`});
  await page.locator('#journal').click();
  await expect(lesson.locator('[data-stocked=true]')).toHaveCount(3);
  await expect(lesson.getByRole('button',{name:'Go to the planter bench'})).toBeVisible();
  await page.keyboard.press('Escape');
  // Reach a clear approach, then tap the workshop door and bench rather than HUD Inspect.
  await walkVisible(page,19,25);await expect.poll(async()=>(await pos(page)).walking).toBe(false);
  await walkVisible(page,19.5,20.5);await expect.poll(async()=>(await pos(page)).room).toBe('workshop');await page.waitForTimeout(150);
  await walkVisible(page,5,3.5);await expect.poll(async()=>{const s=await pos(page);return s.locked;},{timeout:process.env.CI?30000:10000}).toBe(true);await expect(page.getByRole('dialog')).toContainText('One job at a time');
  await page.getByRole('button',{name:'Make Optimistic planter'}).click();
  expect((await state(page)).inventory).toEqual({scrap:4,timber:4,supplies:5});
  await expect(page.locator('[data-craft]')).toHaveCount(2);for(const button of await page.locator('[data-craft]').all())await expect(button).toBeDisabled();
  await expect(page.getByRole('button',{name:'Collect finished work'})).toBeEnabled({timeout:8000});await page.getByRole('button',{name:'Collect finished work'}).click();
  expect((await state(page)).owned.planter).toBe(1);await expect(page.locator('[data-claim]')).toBeDisabled();await expect(page.locator('[data-claim]')).toBeHidden();await expect(page.locator('[data-bench-bag]')).toBeVisible();await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Journal',exact:true}).click();await expect(page.locator('[data-quest]')).toContainText('Put down a very small root');
  const firstLayout=(await state(page)).placements;
  await page.getByRole('button',{name:'Preview your planter',exact:true}).click();
  await expect(page.locator('#placement .workshop-plan[open]')).toContainText('Preview');
  const picker=page.getByRole('combobox',{name:'Preview planter location'});
  await picker.selectOption('north-east');
  await expect(picker).toBeFocused();
  await expect(page.locator('#placement .workshop-plan [data-plan-slot="north-east"]')).toBeVisible();
  await page.getByRole('button',{name:'Show current room',exact:true}).click();
  await expect(page.locator('#placement .workshop-plan')).toContainText('Current');
  await page.keyboard.press('Escape');
  expect((await state(page)).placements).toEqual(firstLayout);
  await page.getByRole('button',{name:'Journal',exact:true}).click();
  await page.getByRole('button',{name:'Open bag',exact:true}).click();await page.getByRole('button',{name:'Arrange furniture',exact:true}).click();await page.getByRole('combobox',{name:'Furniture to place'}).selectOption('planter');const before=await state(page);await page.locator('[data-slot="north-east"]').click();await page.getByRole('button',{name:'Cancel preview',exact:true}).click();expect(await state(page)).toEqual(before);
  await page.locator('[data-slot="north-east"]').click();await page.getByRole('button',{name:'Place here',exact:true}).click();expect((await state(page)).placements['north-east']).toBe('planter');await page.getByRole('button',{name:'Open journal',exact:true}).click();await expect(page.locator('[data-quest]')).toContainText('committee requests a kit');await page.getByRole('button',{name:'Open bag',exact:true}).click();await page.getByRole('button',{name:'Arrange furniture',exact:true}).click();
  // Place other starter props, then move one without creating an extra copy.
  await page.getByRole('combobox',{name:'Furniture to place'}).selectOption('rug');await page.locator('[data-slot="south-east"]').click();await page.getByRole('button',{name:'Place here',exact:true}).click();
  await page.locator('[data-slot="south-west"]').click();await page.getByRole('button',{name:'Place here',exact:true}).click();expect((await state(page)).placements['south-east']).toBe(null);expect((await state(page)).placements['south-west']).toBe('rug');
  const scan=await new AxeBuilder({page}).analyze();expect(scan.violations).toEqual([]);fs.writeFileSync(`${dir}/${shape.name}-workshop-axe.json`,JSON.stringify({violations:scan.violations,incomplete:scan.incomplete},null,2));
  await page.screenshot({path:`${dir}/${shape.name}-workshop-inventory.png`});await page.keyboard.press('Escape');await page.screenshot({path:`${dir}/${shape.name}-workshop-furnished.png`});
  await walkVisible(page,5,3.5);await expect.poll(async()=>{const s=await pos(page);return s.locked;},{timeout:process.env.CI?30000:10000}).toBe(true);await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('button',{name:'Make Bridge repair kit'}).click();expect((await state(page)).job.recipe).toBe('bridge-kit');await expect(page.locator('[data-job]')).toContainText('remaining');await page.keyboard.press('Escape');const saved=await state(page);await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await state(page)).placements).toEqual(saved.placements);expect((await state(page)).owned).toEqual(saved.owned);await expect(page.locator('#feedback')).toHaveText('Your workshop. Open the bench to check your work.');
  await page.getByRole('button',{name:'Bag',exact:true}).click();await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const close=(await page.getByRole('button',{name:'Close panel'}).boundingBox())!;expect(close.y).toBeGreaterThanOrEqual(0);expect(close.y+close.height).toBeLessThan(shape.height);await page.screenshot({path:`${dir}/${shape.name}-workshop-text-200.png`});
  expect(errors).toEqual([]);expect(external).toEqual([]);
 });});
}

test('isolated elapsed-time fixture: queued kit survives absence and settles once',async({page})=>{
 // Only this isolated browser receives fixture state. No live accounts or requests.
 const {createWorkshop,applyWorkshop}=await import('../src/game/workshop.ts');const now=Date.now();let s=createWorkshop(now-13*3600_000);let n=0;const cmd=(c:object,t=s.observedAt)=>{const r=applyWorkshop(s,{...c,id:'fixture-'+(++n),expectedRevision:s.revision},t);expect(r.ok,r.message).toBe(true);s=r.state;};
 for(const resource of ['scrap','timber','supplies'])cmd({kind:'gather',resource});cmd({kind:'craft',recipe:'planter'});cmd({kind:'claim'},s.job!.readyAt);cmd({kind:'place',prop:'planter',slot:'north-east'});s.inventory={scrap:3,timber:2,supplies:1};cmd({kind:'craft',recipe:'bridge-kit'});
 await page.addInitScript(save=>{if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));},s);
 await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await expect(page.locator('#feedback')).toHaveText('Work ready. Open Journal.');await page.getByRole('button',{name:'Inspect Work bench'}).click();await expect(page.getByRole('button',{name:'Collect finished work'})).toBeEnabled();await page.getByRole('button',{name:'Collect finished work'}).click();expect((await state(page)).bridgeKits).toBe(1);await expect(page.locator('[data-claim]')).toBeDisabled();await expect(page.locator('[data-claim]')).toBeHidden();await expect(page.locator('[data-bench-bag]')).toBeVisible();
 await page.screenshot({path:`${dir}/fixture-kit-collected.png`});
 const collected=await state(page);
 await page.setViewportSize({width:320,height:640});
 await page.locator('[data-bench-bag]').click();
 await expect(page.locator('[data-bag-pocket=materials]')).toHaveAttribute('aria-pressed','true');
 const kit=page.getByRole('button',{name:'Inspect Bridge repair kits',exact:true});
 await expect(kit).toBeFocused();
 await expect(kit).toHaveAttribute('aria-expanded','true');
 await expect(kit).toHaveAccessibleDescription('Bridge repair kits: 1 carried');
 const kitDetail=page.locator('[data-bag-item=bridge-kit] .bag-slot-detail');
 await expect(kitDetail).toHaveText('Kept kits · projects & homes');
 await expect(kitDetail).toBeInViewport({ratio:1});
 expect(await state(page)).toEqual(collected);
 await page.screenshot({path:`${dir}/fixture-kit-bag.png`});
 await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await state(page)).bridgeKits).toBe(1);expect((await state(page)).job).toBe(null);
});

test('second tab cannot overwrite local workshop progress',async({page,context})=>{
 await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await tapWorld(page,21,28);await page.getByRole('button',{name:'Collect available scrap'}).click();const original=await state(page);
 const second=await context.newPage();await second.goto('/');await expect.poll(()=>second.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await tapWorld(second,23,28);await second.getByRole('button',{name:'Collect available timber'}).click();await expect(second.locator('.workshop-status')).toContainText('another tab');expect((await state(second)).inventory).toEqual(original.inventory);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')!).inventory)).toEqual(original.inventory);
 await page.close();await second.reload();await expect.poll(()=>second.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await tapWorld(second,23,28);await second.getByRole('button',{name:'Collect available timber'}).click();expect((await state(second)).inventory).toEqual({scrap:6,timber:6,supplies:0});await second.close();
});

test('save failures remain visible after a successful practice action',async({page,browserName})=>{
 const tab=browserName==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
 await page.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='ih2:workshop:v2')throw new DOMException('Fixture quota failure','QuotaExceededError');return original.call(this,key,value);};});
 await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await tapWorld(page,21,28);await page.getByRole('button',{name:'Collect available scrap'}).click();await expect(page.locator('.workshop-status')).toContainText('Local save failed');await expect(page.locator('.pilot-tag span')).toContainText('Unsaved practice');expect((await state(page)).inventory.scrap).toBe(6);await expect(page.locator('.collection-receipt')).toHaveAttribute('data-collection-saved','false');await expect(page.locator('.collection-status')).not.toContainText('Saved.');await expect(page.locator('.collection-next')).toBeHidden();await page.setViewportSize({width:320,height:640});await page.evaluate(()=>document.documentElement.style.fontSize='200%');await page.getByRole('button',{name:'Close panel'}).focus();await page.keyboard.press(tab);await page.keyboard.press(tab);await expect(page.locator('.collection-status-wrap')).toBeFocused();await page.keyboard.press('End');if(await page.locator('.collection-status-wrap').evaluate(e=>e.scrollHeight>e.clientHeight))await expect.poll(()=>page.locator('.collection-status-wrap').evaluate(e=>e.scrollTop)).toBeGreaterThan(0);await page.screenshot({path:dir+'/collection-local-unsaved-phone200.png'});
});

test('page cache lifecycle keeps job timer and single-writer ownership usable',async({page})=>{
 const {createWorkshop,applyWorkshop}=await import('../src/game/workshop.ts');let s=createWorkshop(Date.now());s.inventory={scrap:2,timber:2,supplies:1};s=applyWorkshop(s,{kind:'craft',recipe:'planter',id:'lifecycle-fixture',expectedRevision:0},s.observedAt).state;
 await page.addInitScript(save=>{localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));},s);
 await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await page.getByRole('button',{name:'Inspect Work bench'}).click();
 // Explicit synthetic lifecycle events exercise our handlers; this is not a claim of every browser's bfcache policy.
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));await page.waitForTimeout(100);await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
 await expect(page.getByRole('button',{name:'Collect finished work'})).toBeEnabled({timeout:8000});await page.getByRole('button',{name:'Collect finished work'}).click();expect((await state(page)).owned.planter).toBe(1);
});

test('craft and place a two-person bench with its own art at phone size',async({browser},info)=>{
 const {createWorkshop,applyWorkshop}=await import('../src/game/live-workshop.ts');
 const {BENCH_ID,BENCH_RECIPE}=await import('../src/game/two-person-bench.ts');
 const now=Date.now();
 let save=createWorkshop(now-6000);
 const apply=(id:string,body:object,at=save.observedAt)=>{
  const result=applyWorkshop(save,{id,expectedRevision:save.revision,...body},at);
  expect(result.ok,result.message).toBe(true);save=result.state;
 };
 for(const resource of ['scrap','timber','supplies'])apply('load-'+resource,{kind:'gather',resource});
 apply('orient-start',{kind:'craft',recipe:'planter'});
 apply('orient-claim',{kind:'claim'},save.job!.readyAt);
 apply('orient-place',{kind:'place',prop:'planter',slot:'north-east'});
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const control=(name:string)=>page.getByRole('button',{name,exact:true});
 try{
  await page.addInitScript(workshop=>{
   if(localStorage.getItem('ih2:workshop:v2'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(workshop));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
  },save);
  await page.clock.setFixedTime(now);
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await control('Inspect Work bench').tap();
  const recipe=page.locator('[data-recipe-card='+BENCH_ID+']');
  await expect(recipe).toContainText('1 real hour');
  await expect(recipe).toContainText('1 scrap · 3 timber · 2 supplies');
  await control('Make Two-Person Bench').tap();
  await expect(control('Collect finished work')).toBeDisabled();
  await page.clock.setFixedTime(now+BENCH_RECIPE.durationMs+1000);
  await expect(control('Collect finished work')).toBeEnabled();
  await control('Collect finished work').tap();
  await expect(page.locator('[data-bench-title]')).toContainText('Two-Person Bench');
  await page.locator('[data-bench-bag]').tap();
  const bag=control('Inspect Two-Person Bench');
  await expect(bag).toBeVisible();
  const inspected=page.locator('[data-bag-item=two-person-bench][data-bag-item-inspected]');
  const art=(await inspected.locator('img').boundingBox())!;
  const count=(await inspected.locator('.bag-stack-count').boundingBox())!;
  expect(count.y).toBeGreaterThanOrEqual(art.y+art.height);
  await page.screenshot({path:info.outputPath('phone-finished-two-person-bench.png')});
  await control('Arrange furniture').tap();
  await page.getByRole('combobox',{name:'Furniture to place'}).selectOption(BENCH_ID);
  await page.locator('[data-slot=south-middle]').tap();
  await control('Place here').tap();
  await expect.poll(async()=>(await state(page)).placements['south-middle']).toBe(BENCH_ID);
  await control('Close panel').tap();
  await expect.poll(()=>furnitureTextures(page))
   .toContain('home-two-person-bench-world');
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  const pixels=async()=>{
   const snapshot=await page.locator('canvas').screenshot();
   return page.evaluate(async encoded=>{
    const source=new Image();
    source.src='data:image/png;base64,'+encoded;
    await source.decode();
    // Night foliage can be darker than the former brightness cutoff.
    // Sample local detail in each cell. Both black and the renderer’s
    // light green clear color must fail when the room misses a resize.
    const raster=document.createElement('canvas');
    const side=10;
    raster.width=20*side;raster.height=14*side;
    const renderer=raster.getContext('2d',{willReadFrequently:true})!;
    const coverage=()=>{
     const {width,height}=raster;
     const data=renderer.getImageData(0,0,width,height).data;
     let painted=0;
     for(let y=0;y<height;y+=side)for(let x=0;x<width;x+=side){
      for(let channel=0;channel<3;channel++){
       let lo=255,hi=0;
       for(let v=y;v<y+side;v++)for(let u=x;u<x+side;u++){
        const sample=data[(v*width+u)*4+channel];
        lo=Math.min(lo,sample);hi=Math.max(hi,sample);
       }
       if(hi-lo>=9){painted++;break;}
      }
     }
     return painted/(20*14);
    };
    renderer.fillStyle='#a3b090';
    renderer.fillRect(0,0,raster.width,raster.height);
    if(coverage()!==0)throw Error('Blank canvas passed the coverage check');
    renderer.drawImage(source,0,0,raster.width,raster.height);
    const result=coverage();
    renderer.fillStyle='black';
    renderer.fillRect(0,0,raster.width/4,raster.height);
    if(coverage()>.75)throw Error('Clipped canvas passed the coverage check');
    return result;
   },snapshot.toString('base64'));
  };
  const resizeStarted=Date.now(),samples:Array<{elapsedMs:number;visible:number}>=[];
  await expect.poll(async()=>{
   const visible=await pixels();
   samples.push({elapsedMs:Date.now()-resizeStarted,visible});
   return visible;
  }).toBeGreaterThan(.85);
  fs.writeFileSync(info.outputPath('bench-resize-samples.json'),JSON.stringify(samples,null,2)+'\n');
  await page.screenshot({path:info.outputPath('desktop-two-person-bench.png')});
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>!!(window as any).__pilot?.metrics().ready)).toBe(true);
  await expect.poll(async()=>(await state(page)).owned[BENCH_ID]).toBe(1);
  await expect.poll(async()=>(await state(page))?.placements['south-middle']).toBe(BENCH_ID);
  const {BOOT_RACK_ID,BOOT_RACK_RECIPE}=await import('../src/game/bench-furnishings.ts');
  await control('Inspect Work bench').click();
  const rackRecipe=page.locator('[data-recipe-card='+BOOT_RACK_ID+']');
  await expect(rackRecipe).toContainText('25m real time');
  await expect(rackRecipe).toContainText('Cost: 1 timber · 1 supplies');
  await control('Make Damp-Boot Rack').click();
  await expect(control('Collect finished work')).toBeDisabled();
  await expect.poll(async()=>(await state(page)).job?.recipe).toBe(BOOT_RACK_ID);
  await page.clock.setFixedTime(now+BENCH_RECIPE.durationMs+1000+BOOT_RACK_RECIPE.durationMs+500);
  await expect(control('Collect finished work')).toBeEnabled();
  await control('Collect finished work').click();
  await page.locator('[data-bench-bag]').click();
  await expect(control('Inspect Damp-Boot Rack')).toBeVisible();
  await control('Arrange furniture').click();
  await page.getByRole('combobox',{name:'Furniture to place'}).selectOption(BOOT_RACK_ID);
  await page.locator('[data-slot=south-east]').click();
  await control('Place here').click();
  await expect.poll(async()=>(await state(page)).placements['south-east']).toBe(BOOT_RACK_ID);
  await control('Close panel').click();
  await expect.poll(()=>furnitureTextures(page))
   .toContain('home-damp-boot-rack-world');
  await page.screenshot({path:info.outputPath('desktop-damp-boot-rack.png')});
 }finally{await context.close();}
});

test('the café cabinet recipe names its unlock and appears in the furnished room',async({browser},info)=>{
 const {applyWorkshop}=await import('../src/game/live-workshop.ts');
 const {CABINET_ID,CABINET_RECIPE}=await import('../src/game/bench-furnishings.ts');
 const {tastingFixture}=await import('./helpers/playable-cafe.ts');
 const now=Date.now();
 let save=tastingFixture(now-6000,2).state;
 save.inventory={scrap:5,timber:5,supplies:5};
 const assigned=(id:string,command:object,at:number)=>{
  const result=applyWorkshop(save,{id,expectedRevision:save.revision,...command},at);
  expect(result.ok,result.message).toBe(true);
  save=result.state;
 };
 assigned('start-first',{kind:'craft',recipe:'planter'},now-5500);
 assigned('finish-first',{kind:'claim'},now-500);
 assigned('place-first',{kind:'place',prop:'planter',slot:'north-west'},now-300);
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage();
  const control=(name:string)=>page.getByRole('button',{name,exact:true});
  await page.addInitScript(workshop=>{
   if(localStorage.getItem('ih2:workshop:v2'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(workshop));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
  },save);
  await page.clock.setFixedTime(now);
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await control('Inspect Work bench').tap();
  const card=page.locator('[data-recipe-card='+CABINET_ID+']');
  const make=control('Make Apothecary Cabinet');
  await expect(card).toContainText('Earn the Brave teapot at the café');
  await expect(make).toBeDisabled();
  await card.getByRole('button',{name:'Walk to the café tasting counter',exact:true}).tap();
  await expect(page.locator('#panel-title')).toHaveText('The Almost Open Café',{timeout:30_000});
  await expect(page.locator('[data-cafe-personal]')).toContainText('2/3');
  const radishes=(await state(page)).garden.produce.radish;
  expect((await state(page)).revision).toBe(save.revision);
  await control('Review tasting').tap();
  expect((await state(page)).garden.produce.radish).toBe(radishes);
  await control('Confirm · serve 1 radish').tap();
  await expect(page.locator('[data-cafe-personal]')).toContainText('Teapot earned');
  expect((await state(page)).garden.produce.radish).toBe(radishes-1);
  await control('Return to your cabinet recipe').tap();
  await expect(card.getByRole('heading')).toBeFocused({timeout:30_000});
  await expect(card.getByRole('button',{name:'Walk to the café tasting counter',exact:true})).toHaveCount(0);
  await expect(card).toContainText('2 real hours');
  await expect(make).toBeEnabled();
  await make.tap();
  await expect(control('Collect finished work')).toBeDisabled();
  await page.clock.setFixedTime(now+CABINET_RECIPE.durationMs+1000);
  await expect(control('Collect finished work')).toBeEnabled();
  await control('Collect finished work').tap();
  await page.locator('[data-bench-bag]').tap();
  await expect(control('Inspect Apothecary Cabinet')).toBeInViewport();
  await page.screenshot({path:info.outputPath('phone-apothecary-cabinet.png')});
  await control('Arrange furniture').tap();
  await page.getByRole('combobox',{name:'Furniture to place'}).selectOption(CABINET_ID);
  await page.locator('[data-slot=south-east]').tap();
  await control('Place here').tap();
  await expect.poll(async()=>(await state(page)).placements['south-east']).toBe(CABINET_ID);
  await control('Close panel').tap();
  await expect.poll(()=>furnitureTextures(page))
   .toContain('home-apothecary-cabinet-world');
  await page.setViewportSize({width:1440,height:900});
  await page.reload();
  await expect.poll(()=>furnitureTextures(page))
   .toContain('home-apothecary-cabinet-world');
  await page.screenshot({path:info.outputPath('desktop-apothecary-cabinet.png')});
 }finally{await context.close();}
});

test('a crafted workshop clock keeps town time and survives a reload',async({browser},info)=>{
 const {applyWorkshop,createWorkshop}=await import('../src/game/live-workshop.ts');
 const {TIMEKEEPER_ID,TIMEKEEPER_RECIPE}=await import('../src/game/workshop-timekeeper.ts');
 const now=Date.now();
 let save=createWorkshop(now-10000);
 save.inventory={scrap:5,timber:5,supplies:5};
 for(const [id,at,command] of [
  ['first-clock-start',now-8000,{kind:'craft',recipe:'planter'}],
  ['first-clock-collect',now-1000,{kind:'claim'}],
  ['first-clock-place',now-500,{kind:'place',prop:'planter',slot:'north-west'}],
 ] as const){
  const result=applyWorkshop(save,{...command,id,expectedRevision:save.revision},at);
  expect(result.ok,result.message).toBe(true);
  save=result.state;
 }
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage(),control=(name:string)=>page.getByRole('button',{name,exact:true});
  const clockReading=()=>page.evaluate(()=>{
   const {visual,climate}=(window as any).__pilot.metrics();
   if(!visual)return {count:0,drawn:null,minute:null};
   return {count:visual.timekeepers.length,drawn:visual.timekeepers[0]?.minute??null,
    minute:climate?.minute===undefined?null:Math.floor(climate.minute/5)*5};
  });
  await page.addInitScript(workshop=>{
   if(localStorage.getItem('ih2:workshop:v2'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(workshop));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
  },save);
  await page.clock.setFixedTime(now);
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await control('Inspect Work bench').tap();
  await expect(page.locator('[data-recipe-card='+TIMEKEEPER_ID+']')).toContainText('40m real time');
  await control('Make Department Timekeeper').tap();
  await expect(control('Collect finished work')).toBeDisabled();
  await page.clock.setFixedTime(now+TIMEKEEPER_RECIPE.durationMs+1000);
  await expect(control('Collect finished work')).toBeEnabled();
  await control('Collect finished work').tap();
  await page.locator('[data-bench-bag]').tap();
  await expect(control('Inspect Department Timekeeper')).toBeInViewport();
  await control('Arrange furniture').tap();
  await page.getByRole('combobox',{name:'Furniture to place'}).selectOption(TIMEKEEPER_ID);
  await page.locator('[data-slot=north-middle]').tap();
  await control('Place here').tap();
  await expect.poll(async()=>(await state(page)).placements['north-middle']).toBe(TIMEKEEPER_ID);
  await control('Close panel').tap();
  await expect.poll(async()=>{const reading=await clockReading();return reading.count===1&&reading.drawn===reading.minute}).toBe(true);
  const day=await clockReading();
  await walkVisible(page,9.25,9.10);
  await expect.poll(async()=>{
   const position=(await pos(page)).position;
   return Math.hypot(position.x-9.25,position.y-9.10);
  }).toBeLessThan(.5);
  await page.screenshot({path:info.outputPath('phone-department-timekeeper.png')});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?sky-study=1&phase=night&weather=clear');
  await expect.poll(async()=>{const reading=await clockReading();return reading.count===1&&reading.drawn===reading.minute&&reading.drawn!==day.drawn}).toBe(true);
  await page.screenshot({path:info.outputPath('desktop-department-timekeeper.png')});
 }finally{await context.close();}
});

test('find an earned bench recipe without hiding the current job or spending on search',async({browser},info)=>{
 const {applyWorkshop,createWorkshop,RESOURCE_IDS}=await import('../src/game/live-workshop.ts');
 let now=Date.now()-10_000,fixture=createWorkshop(now),sequence=0;
 const apply=(command:object)=>{
  const result=applyWorkshop(fixture,{...command,id:'find-recipe-'+ ++sequence,expectedRevision:fixture.revision},now);
  expect(result.ok,result.message).toBe(true);
  fixture=result.state;
 };
 for(const resource of RESOURCE_IDS)apply({kind:'gather',resource});
 apply({kind:'craft',recipe:'planter'});
 now+=5000;apply({kind:'claim'});
 apply({kind:'place',prop:'planter',slot:'north-west'});
 for(const phone of [false,true]){
  const viewport=phone?{width:320,height:640}:{width:1440,height:900};
  const context=await browser.newContext({viewport,hasTouch:phone});
  try{
   const page=await context.newPage();
   await page.addInitScript(save=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(save)),fixture);
   await page.goto('/');
   await page.evaluate(value=>document.documentElement.style.fontSize=value,phone?'200%':'100%');
   await page.locator('#journal').click();
   await page.locator('[data-activity-open=bench]').click();
   const search=page.getByRole('searchbox',{name:'Find a recipe'});
   const cards=page.locator('.recipe-card:visible');
   const total=await cards.count();
   expect(total).toBeGreaterThanOrEqual(6);
   const before=await state(page);
   await search.fill('a recipe nobody has approved');
   await expect(cards).toHaveCount(0);
   await expect(page.locator('.bench-search-status')).toHaveText('No recipes match.');
   await search.press('Enter');
   expect(await state(page)).toEqual(before);
   await search.press('Escape');
   await expect(search).toBeFocused();
   await expect(cards).toHaveCount(total);
   await search.fill('repair kit timber');
   const materialFilter=page.getByRole('combobox',{name:'Filter by materials'});
   await materialFilter.selectOption('short');
   await expect(cards).toHaveCount(0);
   await materialFilter.selectOption('enough');
   await expect(cards).toHaveCount(1);
   const project=page.locator('.bench-plan');
   await project.locator('summary').click();
   await project.locator('select').selectOption('planter');
   await project.getByRole('button',{name:'Add to plan'}).click();
   const review=project.getByRole('button',{name:/Review .* recipe/});
   await review.press('Enter');
   const planter=page.locator('[data-recipe-card=planter]');
   await expect(planter.locator('h4')).toBeFocused();
   await expect(page.locator('.bench-search-status')).toHaveText('Showing a planned recipe outside your filters.');
   await planter.getByRole('button',{name:'Back to plan'}).click();
   await expect(review).toBeFocused();
   await expect(search).toHaveValue('repair kit timber');
   await expect(materialFilter).toHaveValue('enough');
   await expect(planter).toBeHidden();
   await expect(cards).toHaveCount(1);
   await project.locator('summary').click();
   await materialFilter.selectOption('all');
   await search.fill('repair kit');
   const card=page.locator('[data-recipe-card=bridge-kit]');
   await expect(cards).toHaveCount(1);
   await expect(card).toBeVisible();
   const make=card.locator('[data-craft=bridge-kit]');
   await search.press('Enter');
   await expect(make).toBeFocused();
   expect(await state(page)).toEqual(before);
   expect((await search.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await expect(make).toBeInViewport({ratio:.95});
   await page.screenshot({path:info.outputPath((phone?'phone':'desktop')+'-find-recipe.png')});
   if(phone)await make.tap();
   else await page.keyboard.press('Enter');
   const work=page.locator('[data-bench-work]');
   await expect(work).toBeVisible();
   await expect(work).toContainText('Bridge repair kit');
   const queued=await state(page);
   expect(queued.job.readyAt-queued.job.startedAt).toBe(12*3600_000);
   await search.fill('not a recipe');
   await expect(work).toBeVisible();
   expect(await state(page)).toEqual(queued);
  }finally{await context.close();}
 }
});

for(const [width,height] of [[320,640],[667,375],[1280,800]])test('newcomer can follow the compass to the planter without Places · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true});
 try{
  await page.goto(baseURL+'/');
  const first=page.getByRole('button',{name:'Find scrap',exact:true});
  await expect(first).toBeEnabled();
  await page.screenshot({path:info.outputPath('first.png')});
  const count=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory.scrap);
  const before=await count();
  if(width===1280)await page.keyboard.press('e');else await first.tap();
  await expect(page.locator('[data-collect]')).toBeVisible();
  expect(await count()).toEqual(before);
  for(const next of ['Timber depot','Supplies depot','the work bench']){
   await page.locator('[data-collect]').tap();
   await page.getByRole('button',{name:'Walk to '+next,exact:true}).tap({timeout:6500});
  }
  await expect(page.locator('[data-craft=planter]')).toBeEnabled({timeout:11000});
  expect(await page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('workshop');
  await page.screenshot({path:info.outputPath('bench.png')});
 }finally{await page.close();}
});
