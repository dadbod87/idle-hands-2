import{bagPocket,inspectBagItem}from'./bag-ui.ts';
import{revealPlace}from'./helpers/places.ts';
import{test,expect,type Page}from'@playwright/test';import{mkdirSync}from'node:fs';
test.use({baseURL:'http://127.0.0.1:4231'});const out='test-results/browser',state=(p:Page)=>p.evaluate(()=>(window as any).__pilot.town());
async function ready(p:Page,name:string){await p.goto('/?town=1');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await p.getByRole('button',{name,exact:true}).click();await expect.poll(async()=>(await state(p))?.name).toBe(name);}
async function registry(p:Page){await p.locator('#places').click();const b=p.locator('[data-destination="plot"]');const details=p.locator('details').filter({has:b});if(await details.count())await details.locator('summary').click();await b.click();await p.getByRole('button',{name:'Inspect Housing Registry',exact:true}).click();await expect(p.locator('#panel-title')).toHaveText('Housing registry');}
for(const shape of[{name:'2k',width:2560,height:1440,player:'Aster'},{name:'phone320',width:320,height:640,player:'Bea'}])test('native shared housing '+shape.name+' reviewed cost, fixed builders, yard, visible street and reload',async({page,request})=>{
 test.setTimeout(process.env.CI?180000:90000);mkdirSync(out,{recursive:true});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize(shape);await ready(page,shape.player);await registry(page);await expect(page.locator('[data-housing-plan]')).toHaveCount(6);const before=await state(page);await page.locator('[data-housing-plan="pocket-cottage-1"]').click();await page.locator('[data-housing-review]').click();await expect(page.locator('[data-housing-close]')).toBeFocused();await expect(page.locator('.housing-quote')).toContainText('Total: 12');await expect(page.locator('.housing-quote')).toContainText('remaining: 36');await page.screenshot({path:out+'/housing-game-'+shape.name+'-quote.png'});await page.locator('[data-housing-close]').click();expect((await state(page)).workshop).toEqual(before.workshop);await page.locator('[data-housing-review]').click();await page.locator('[data-housing-confirm]').click();await expect(page.locator('[data-housing-finish]')).toBeDisabled();let s=await state(page);expect(s.workshop.bridgeKits).toBe(36);expect(s.plot).toBeNull();const deadline=s.housing.build.readyAt;await page.screenshot({path:out+'/housing-game-'+shape.name+'-building.png'});
 // Separate guarded fixture clock; no game endpoint or real clock modified.
 await request.post('http://127.0.0.1:4232/advance-six-hours');await page.getByRole('button',{name:'Close panel'}).click();await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await registry(page);expect((await state(page)).housing.build.readyAt).toBe(deadline);await expect(page.locator('[data-housing-finish]')).toBeEnabled();await page.locator('[data-housing-finish]').click();await expect(page.getByRole('heading',{name:'Make your yard yours'})).toBeVisible();s=await state(page);expect(s.plot.planId).toBe('pocket-cottage-1');expect(s.workshop.owned).toEqual(before.workshop.owned);await page.locator('[data-yard-slot="front-left"][data-yard-prop=planter]').click();await expect.poll(async()=>(await state(page)).plot.yard['front-left']).toBe('planter');const side=shape.name==='2k'?'side-left':'side-right';
 const original=side==='side-left'?'side-right':'side-left';
 await page.locator('[data-yard-slot="'+original+'"][data-yard-prop=planter]').click();
 await expect.poll(async()=>(await state(page)).plot.yard[original]).toBe('planter');
 const beforeMove=(await state(page)).workshop;
 expect(beforeMove.owned.planter).toBe(2);
 await expect(page.locator('[data-yard-prop=planter]')).toHaveCount(0);
 const move=page.locator('[data-yard-move="'+original+'"]');
 await move.click();
 const choices=page.locator('[data-yard-move-choices]');
 await expect(choices.getByText('Move Optimistic planter to an empty spot.')).toBeFocused();
 await expect(choices.getByRole('button',{name:'Move to front left'})).toHaveCount(0);
 await page.screenshot({path:out+'/housing-game-'+shape.name+'-move.png'});
 await choices.getByRole('button',{name:'Cancel move'}).click();
 await expect(move).toBeFocused();
 expect((await state(page)).workshop.revision).toBe(beforeMove.revision);
 await move.click();
 await choices.getByRole('button',{name:'Move to '+side.replace('-',' ')}).click();
 await expect.poll(async()=>(await state(page)).plot.yard[side]).toBe('planter');
 const afterMove=await state(page);
 expect(afterMove.plot.yard[original]).toBeNull();
 expect(afterMove.workshop.revision).toBe(beforeMove.revision+1);
 expect(afterMove.workshop.owned).toEqual(beforeMove.owned);
 expect(afterMove.workshop.inventory).toEqual(beforeMove.inventory);
 expect(afterMove.workshop.bridgeKits).toBe(beforeMove.bridgeKits);
 await expect(page.locator('[data-yard-move="'+side+'"]')).toBeFocused();
 await page.reload();
 await expect.poll(async()=>(await state(page))?.plot?.yard[side]).toBe('planter');
 expect((await state(page)).plot.yard[original]).toBeNull();
 await registry(page);
 await page.getByRole('button',{name:'Arrange your yard'}).click();
 await page.screenshot({path:out+'/housing-game-'+shape.name+'-yard.png'});
 await page.getByRole('button',{name:'Close panel'}).click();await page.locator('#places').click();const gate=page.locator('[data-destination=residential-gate]');const details=page.locator('details').filter({has:gate});if(await details.count())await details.locator('summary').click();await gate.click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('neighborhood');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood.sites.some((s:any)=>s.texture==='housing-pocket-cottage-1'))).toBe(true);await page.locator('#places').click();const address=(await state(page)).plot.id;await page.locator('[data-destination="home-site-'+address+'"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('home');await page.screenshot({path:out+'/housing-game-'+shape.name+'-interior.png'});await page.locator('#places').click();await page.locator('[data-destination="home-door"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('home-door');await page.locator('#interact').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('neighborhood');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood.yardItems.length)).toBeGreaterThanOrEqual(2);await page.screenshot({path:out+'/housing-game-'+shape.name+'-street.png'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
 if(shape.name==='2k'){
  // Same existing actor: pay only the2-kit remodel, keep the old home open, then return displaced yard copies without reminting.
  await page.locator('#places').click();await page.locator('[data-destination="neighborhood-exit"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:40000}).toBe('neighborhood-exit');await page.locator('#interact').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('square');await registry(page);await page.getByRole('button',{name:'Browse other home plans'}).click();await page.locator('[data-housing-plan="porch-house-1"]').click();await page.locator('[data-housing-review]').click();await expect(page.locator('.housing-quote')).toContainText('Total: 2');await expect(page.locator('.housing-quote')).toContainText('1 yard placement');await page.locator('[data-housing-confirm]').click();await expect(page.locator('[data-housing-finish]')).toBeDisabled();expect((await state(page)).plot.planId).toBe('pocket-cottage-1');await page.getByRole('button',{name:'Walk to your home',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('home');expect((await state(page)).plot.planId).toBe('pocket-cottage-1');await page.locator('#bag').click();await page.getByRole('button',{name:'Inspect or arrange a house',exact:true}).click();await page.locator('[data-home-secondary] summary').click();await page.getByRole('button',{name:'Home plans & yard',exact:true}).click();await request.post('http://127.0.0.1:4232/advance-six-hours');await page.getByRole('button',{name:'Refresh housing information'}).click();await expect(page.locator('[data-housing-finish]')).toBeEnabled();await page.locator('[data-housing-finish]').click();await expect.poll(async()=>(await state(page)).plot.planId).toBe('porch-house-1');const after=await state(page);expect(after.workshop.bridgeKits).toBe(34);expect(after.workshop.owned.planter).toBe(2);expect(after.plot.yard['side-left']).toBeNull();expect(after.plot.yard['front-left']).toBe('planter');await page.screenshot({path:out+'/housing-game-remodel-bag-return.png'});
  // Current native expansion also upgrades an already-present phone visitor through SSE.
  const guestContext=await page.context().browser()!.newContext({viewport:{width:360,height:640},hasTouch:true}),guest=await guestContext.newPage();try{await guest.goto('http://127.0.0.1:4231/?town=1');await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await guest.getByRole('button',{name:'Drew',exact:true}).click();await guest.locator('#places').click();const gate=guest.locator('[data-destination=residential-gate]'),section=guest.locator('details').filter({has:gate});if(await section.count())await section.locator('summary').click();await gate.click();await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('neighborhood');await guest.locator('#places').click();await (await revealPlace(guest,'[data-destination="home-site-'+address+'"]')).click();await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('home');
  await page.getByRole('button',{name:'Browse other home plans'}).click();await page.locator('[data-housing-plan="garden-studio-2"]').click();await page.locator('[data-housing-review]').click();await expect(page.locator('.housing-quote')).toContainText('Total: 24');await page.locator('[data-housing-confirm]').click();
  // The guarded fixture clock must not overtake the in-flight purchase and expire its quote.
  await expect.poll(async()=>(await state(page)).housing.build?.target).toBe('garden-studio-2');
  expect((await state(page)).workshop.bridgeKits).toBe(10);expect((await state(page)).plot.level).toBe(1);await request.post('http://127.0.0.1:4232/advance-six-hours');await page.getByRole('button',{name:'Refresh housing information'}).click();await expect(page.locator('[data-housing-finish]')).toBeEnabled();await page.locator('[data-housing-finish]').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('home-expanded');await expect.poll(()=>guest.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('home-expanded');expect((await state(page)).plot.level).toBe(2);expect((await state(page)).workshop.bridgeKits).toBe(10);expect((await state(page)).workshop.owned.planter).toBe(2);await guest.screenshot({path:out+'/housing-game-phone-live-expanded-visitor.png'});await page.screenshot({path:out+'/housing-game-expanded-owner.png'});
  }finally{await guestContext.close();}
  await page.getByRole('button',{name:'Close panel',exact:true}).click();await page.setViewportSize({width:3840,height:2160});await page.locator('#places').click();await page.locator('[data-destination="home-door"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('home-door');await page.locator('#interact').click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('neighborhood');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood.sites.some((s:any)=>s.texture==='housing-garden-studio-2'))).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:out+'/housing-game-4k-expanded-street.png'});

 }
});

test('ordinary newcomer can compare prices, use keyboard free exit and cannot spend missing kits on short enlarged layout',async({page})=>{
 await page.setViewportSize({width:844,height:390});await ready(page,'Casey');await registry(page);await page.evaluate(()=>document.documentElement.style.fontSize='200%');const before=await state(page);expect(before.workshop.bridgeKits).toBe(0);await page.locator('[data-housing-plan="garden-studio-2"]').click();await page.locator('[data-housing-review]').focus();await page.keyboard.press('Enter');await expect(page.locator('[data-housing-close]')).toBeFocused();await expect(page.locator('[data-housing-close]')).toBeInViewport();await expect(page.locator('.housing-quote')).toContainText('36 more');await expect(page.locator('[data-housing-confirm]')).toBeDisabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:out+'/housing-game-short200-no-kits.png'});await page.locator('[data-housing-close]').click();expect((await state(page)).workshop).toEqual(before.workshop);
});

test('native shared housing a First Pressing trellis goes from bench to a visible yard',async({page,request})=>{
 test.setTimeout(process.env.CI?180000:120000);
 mkdirSync(out,{recursive:true});
 await page.setViewportSize({width:360,height:680});
 await ready(page,'Linn');
 const openBench=async()=>{
  if(await page.locator('dialog[open] #panel-title').textContent({timeout:500}).catch(()=>null)==='Your work bench')return;
  await page.locator('#interact').click();
  await expect(page.locator('#panel-title')).toHaveText('Your work bench');
 };
 await openBench();
 const recipe=page.locator('[data-recipe-card="orchard-trellis"]');
 await expect(recipe).toContainText('Cost: 2 pine bundles · 1 cut marigold');
 await expect(recipe).toContainText('1 real hour');
 const make=recipe.getByRole('button',{name:'Make Mabel’s Orchard Trellis',exact:true});
 const beforeRoute=(await state(page)).workshop;
 const commands:string[]=[];
 page.on('request',request=>{
  if(request.method()==='POST'&&request.url().endsWith('/api/town/command'))commands.push(request.postDataJSON().kind);
 });
 await expect(make).toBeDisabled();
 await expect(recipe).toContainText('Need 1 cut marigold');
 const find=recipe.getByRole('button',{name:'Walk to the marigold beds',exact:true});
 await find.focus();
 await page.screenshot({path:out+'/orchard-trellis-phone-material-route.png'});
 await find.press('Enter');
 await expect(page.locator('#panel-title')).toHaveText('Your rented allotment',{timeout:35_000});
 expect((await state(page)).workshop.revision).toBe(beforeRoute.revision);
 expect(commands).toEqual([]);
 await page.locator('[data-garden-action=harvest]').click();
 await expect.poll(async()=>(await state(page)).workshop.garden.produce.marigold).toBe(1);
 await page.getByRole('button',{name:'Return to your trellis recipe',exact:true}).click();
 await expect(recipe.getByRole('heading')).toBeFocused({timeout:35_000});
 await expect(make).toBeEnabled();
 expect(commands).toEqual(['garden']);
 await make.click();
 await expect.poll(async()=>(await state(page)).workshop.job?.recipe).toBe('orchard-trellis');
 const paid=(await state(page)).workshop;
 expect(paid.carpentry.pine.carried).toBe(1);
 expect(paid.garden.produce.marigold).toBe(0);
 await expect(page.locator('[data-claim]')).toBeDisabled();
 await request.post('http://127.0.0.1:4232/advance-six-hours');
 await page.reload();
 await expect.poll(async()=>(await state(page))?.workshop?.job?.recipe).toBe('orchard-trellis');
 await openBench();
 await page.locator('[data-claim]').click();
 await expect.poll(async()=>(await state(page)).workshop.owned['orchard-trellis']).toBe(1);
 await page.locator('[data-bench-bag]').click();
 const trellis=page.locator('[data-bag-item="orchard-trellis"]');
 await expect(trellis).toContainText('Workshop bench after First Pressing');
 await expect(trellis).toContainText('Place outdoors via Housing Registry');
 const choose=trellis.getByRole('button',{name:'Choose a yard spot for Mabel’s Orchard Trellis',exact:true});
 await expect(choose).toBeFocused();
 await page.screenshot({path:out+'/orchard-trellis-phone-bag.png'});
 await choose.click();
 const position=page.locator('[data-yard-slot="front-left"][data-yard-prop="orchard-trellis"]');
 await expect(position).toBeFocused({timeout:40_000});
 expect((await state(page)).plot.yard['front-left']).toBeNull();
 await position.click();
 await expect.poll(async()=>(await state(page)).plot.yard['front-left']).toBe('orchard-trellis');
 const previous=(await state(page)).workshop;
 const replace=page.locator('[data-yard-replace="front-left"]');
 await replace.click();
 const chooseReplacement=page.locator('[data-yard-replace-choices]');
 await expect(chooseReplacement).toContainText('Mabel’s Orchard Trellis will go back into the Bag.');
 await chooseReplacement.getByRole('button',{name:'Cancel replacement'}).click();
 await expect(replace).toBeFocused();
 expect((await state(page)).workshop.revision).toBe(previous.revision);
 await replace.click();
 await page.screenshot({path:out+'/orchard-trellis-phone-replace.png'});
 await chooseReplacement.getByRole('button',{name:'Place Optimistic planter here',exact:true}).click();
 await expect.poll(async()=>(await state(page)).plot.yard['front-left']).toBe('planter');
 const replaced=await state(page);
 expect(replaced.workshop.revision).toBe(previous.revision+1);
 expect(replaced.workshop.owned).toEqual(previous.owned);
 expect(replaced.workshop.inventory).toEqual(previous.inventory);
 await page.locator('[data-yard-slot="front-right"][data-yard-prop="orchard-trellis"]').click();
 await expect.poll(async()=>(await state(page)).plot.yard['front-right']).toBe('orchard-trellis');
 await page.getByRole('button',{name:'Walk to your home',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:40000}).toBe('home');
 await page.locator('#places').click();
 await (await revealPlace(page,'[data-destination="home-door"]')).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('home-door');
 await page.locator('#interact').click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood.yardItems.some((item:any)=>item.texture==='home-orchard-trellis-world'))).toBe(true);
 await page.screenshot({path:out+'/orchard-trellis-phone-yard.png'});
 await page.setViewportSize({width:1440,height:900});
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:out+'/orchard-trellis-desktop-yard.png'});
});

test('A woodland tailor collects and wears a Hedgehide Jerkin that is visible in town',async({browser,request},info)=>{
 test.setTimeout(process.env.CI?180_000:105_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,guest]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url='http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear';
 const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const errors:string[]=[];
 for(const page of [owner,guest])page.on('pageerror',error=>errors.push(error.message));
 try{
  await Promise.all([owner,guest].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner,guest].map(page=>page.goto(url)));
  await Promise.all([action(owner,'Dove').tap(),action(guest,'Rowan').click()]);
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await action(owner,'Inspect Woodland work desk').tap();
  await action(owner,'Use your jerkin pattern').tap();
  await expect(owner.locator('[data-pumpworks="sewing-table"]')).toContainText('1 Scrap · 2 Supplies · 45 min',{timeout:40_000});
  await action(owner,'Sew Hedgehide Jerkin').tap();
  await expect(action(owner,'Collect Hedgehide Jerkin')).toBeDisabled();
  await expect.poll(async()=>(await state(owner)).workshop.inventory.supplies).toBe(2);
  await request.post('http://127.0.0.1:4232/advance-six-hours');
  await owner.reload();
  await action(owner,'Inspect Sewing table').tap();
  await action(owner,'Check jerkin order').tap();
  await action(owner,'Collect Hedgehide Jerkin').tap();
  await action(owner,'Open Gear · Hedgehide Jerkin').tap();
  const equip=action(owner,'Equip hedgehide jerkin');
  await expect(equip).toBeFocused();
  await equip.tap();
  await expect(owner.locator('[data-bag-gear-slot="armor"]')).toContainText('Hedgehide Jerkin');
  await expect(owner.locator('[data-pump-bag="jerkin"]')).toContainText('Condition 36/36');
  await owner.screenshot({path:info.outputPath('jerkin-phone-gear.png')});
  await action(owner,'Close panel').tap();
  await owner.locator('#places').tap();
  await (await revealPlace(owner,'[data-destination="door"]')).tap();
  await action(owner,'Enter town square').tap();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot?.metrics().visual.fieldArmorArt)).toBe('pumpworks-jerkin-vest-poses');
  await guest.locator('#places').click();
  await guest.locator('.nearby-outfits summary').click();
  await action(guest,'See Dove’s outfit').click();
  await expect(guest.locator('.resident-outfit')).toContainText('Hedgehide Jerkin');
  await expect(guest.locator('.resident-outfit')).not.toContainText('36/36');
  await guest.screenshot({path:info.outputPath('jerkin-desktop-outfit.png')});
  await owner.reload();
  await action(owner,'Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Hedgehide Jerkin',true);
  await action(owner,'Pack hedgehide jerkin').tap();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot?.metrics().visual.fieldArmorArt)).toBeNull();
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});
