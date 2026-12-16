import{test,expect,type Page,type Locator}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';import{revealPlace}from'./helpers/places.ts';
import {RECIPES,createWorkshop} from '../src/game/live-workshop.ts';
import {worlds} from '../src/game/world.ts';
import {LODGING_DOOR} from '../src/game/lodging.ts';
import {MOSSBANK_ROAD} from '../src/game/mossbank-room.ts';
import {ORCHARD_STOPS} from '../src/game/orchard.ts';
import {POND_WATCH_STOPS} from '../src/game/pond-watch.ts';
import {PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
import {SPRING} from '../src/game/willow-spring.ts';

const expectedPlaces=[...worlds.square.stops,LODGING_DOOR,...ORCHARD_STOPS,...POND_WATCH_STOPS,PUMPWORKS_DOOR,MOSSBANK_ROAD,SPRING]
 .map(stop=>stop.id).sort();

const out='test-results/browser',state=(p:Page)=>p.evaluate(()=>(window as any).__pilot.workshop()),scene=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
for(const shape of[{name:'desktop',width:1440,height:900,touch:false},{name:'phone',width:360,height:640,touch:true}])test('crafting clarity '+shape.name+': native grouped travel, exact first output, stable real readiness and visible claimed Bag handoff',async({browser,browserName})=>{
 mkdirSync(out,{recursive:true});const c=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch}),p=await c.newPage(),errors:string[]=[],api:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url());});const press=async(l:Locator)=>shape.touch?l.tap():l.click();
 async function close(){await press(p.getByRole('button',{name:'Close panel'}));}
 async function visit(id:string){await press(p.locator('#places'));await press(await revealPlace(p,'[data-destination="'+id+'"]'));await expect.poll(async()=>(await scene(p)).walking,{timeout:process.env.CI?30000:12000}).toBe(false);await expect.poll(async()=>(await scene(p)).nearby).toBe(id);await press(p.locator('#interact'));}
 try{
  await p.goto('/');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);const initial=await state(p);await press(p.locator('#places'));await expect.poll(()=>p.locator('[data-destination]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-destination')).sort())).toEqual(expectedPlaces);
  await expect(p.locator('[data-places-group=town] [data-destination=lodging-door]')).toHaveCount(1);
  for(const id of ['low-branch','two-forks','over-the-path'])await expect(p.locator('[data-destination="orchard-branch-'+id+'"]')).toHaveCount(1);for(const id of['outing-desk','outing-crossing','outing-detour','outing-post'])await expect(p.locator('[data-destination="'+id+'"]')).toHaveCount(1);await expect(p.locator('[data-destination]:visible')).toHaveCount(3);await expect(p.locator('.places-primary')).toContainText('Scrap depot');await expect(p.locator('.places-primary')).toContainText('Timber depot');await expect(p.locator('.places-primary')).toContainText('Supply depot');await p.screenshot({path:out+'/craft-'+shape.name+'-places.png'});const group=p.locator('[data-places-group=work]');await group.locator('summary').focus();await p.keyboard.press('Enter');await expect(group).toHaveAttribute('open','');expect((await state(p)).inventory).toEqual(initial.inventory);await close();
  await visit('workshop');await expect.poll(async()=>(await scene(p)).room).toBe('workshop');await visit('bench');await expect(p.locator('[data-claim]')).toBeHidden();await expect(p.locator('[data-craft=planter]')).toBeDisabled();await expect(p.locator('[data-recipe-reason=planter]')).toContainText('Need 2 scrap + 2 timber + 1 supplies');await expect(p.locator('[data-recipe-card=planter]')).toContainText('1 Optimistic planter');await expect(p.locator('[data-recipe-card=planter]')).toContainText('Bag · Furniture');await expect(p.locator('[data-recipe-time=planter]')).toHaveText('5 seconds · first planter');await p.screenshot({path:out+'/craft-'+shape.name+'-empty.png'});await close();await visit('door');await expect.poll(async()=>(await scene(p)).room).toBe('square');
  for(const id of['scrap','timber','supplies']){await visit(id);await press(p.locator('[data-collect]'));await expect.poll(async()=>(await state(p)).inventory[id]).toBe(6);await close();}
  await visit('workshop');await expect.poll(async()=>(await scene(p)).room).toBe('workshop');await visit('bench');await expect(p.locator('[data-craft=planter]')).toBeEnabled();await expect(p.locator('[data-recipe-reason="bridge-kit"]')).toContainText('Place your first planter');await p.screenshot({path:out+'/craft-'+shape.name+'-recipe.png'});await press(p.getByRole('button',{name:'Make Optimistic planter',exact:true}));const started=await state(p),job=started.job;expect(job.readyAt-job.startedAt).toBe(5000);expect(started.inventory).toEqual({scrap:4,timber:4,supplies:5});expect(started.owned.planter).toBe(0);await expect(p.locator('[data-bench-title]')).toBeFocused();await expect(p.locator('[data-bench-title]')).toBeInViewport();const claim=p.locator('[data-claim]');await expect(claim).toBeDisabled();const held=(await claim.boundingBox())!;await p.screenshot({path:out+'/craft-'+shape.name+'-working.png'});
  if(!shape.touch){await p.mouse.move(held.x+held.width/2,held.y+held.height/2);await p.mouse.down();}
  await expect(claim).toBeEnabled({timeout:9000});expect(await claim.boundingBox()).toEqual(held);expect((await state(p)).owned.planter).toBe(0);expect((await state(p)).job).toEqual(job);await p.screenshot({path:out+'/craft-'+shape.name+'-ready.png'});if(!shape.touch){await p.mouse.move(1,1);await p.mouse.up();expect((await state(p)).owned.planter).toBe(0);}await press(claim);await expect(claim).toBeHidden();await expect(claim).toBeDisabled();const bag=p.locator('[data-bench-bag]');await expect(bag).toBeFocused();await expect(bag).toBeInViewport();expect(await bag.boundingBox()).toEqual(held);await expect(p.locator('[data-bench-work] [data-job]')).toContainText('Collected');await expect(p.locator('[data-bench-work-detail]')).toHaveText('Place it to unlock bridge kits.');
  await expect(p.locator('.bench-practice')).toContainText('1 / 30 XP toward Thumb Survivor');
  await expect(p.locator('.bench-practice progress')).toHaveAttribute('value','1');await expect(p.locator('[data-bench-work] [data-job]')).toBeInViewport();const claimed=await state(p);expect(claimed.owned.planter).toBe(1);expect(claimed.job).toBe(null);expect(claimed.inventory).toEqual(started.inventory);await expect(p.locator('[data-recipe-time=planter]')).toHaveText('8 real hours');await p.screenshot({path:out+'/craft-'+shape.name+'-collected.png'});if(shape.touch){await p.setViewportSize({width:320,height:640});await p.evaluate(()=>document.documentElement.style.fontSize='200%');await bag.focus();await expect(bag).toBeInViewport();expect(await p.locator('[data-bench-work-detail]').evaluate(el=>el.scrollHeight<=el.clientHeight)).toBe(true);const word=await p.locator('[data-bench-title]').evaluate(el=>{const text=el.firstChild!,start=text.textContent!.indexOf('Optimistic'),r=document.createRange();r.setStart(text,start);r.setEnd(text,start+10);return r.getClientRects().length;});expect(word).toBe(1);await p.screenshot({path:out+'/craft-phone-collected200.png'});await p.evaluate(()=>document.documentElement.style.fontSize='100%');await p.setViewportSize({width:shape.width,height:shape.height});}await press(bag);await expect(p.locator('[data-bag-item=planter]').getByRole('heading',{name:'Optimistic planter',exact:true})).toBeVisible();await expect(p.locator('[data-bag-item=planter] .bag-stack-count')).toHaveText('1');await p.screenshot({path:out+'/craft-'+shape.name+'-bag.png'});
  if(shape.touch){await close();await press(p.locator('#journal'));await press(p.locator('[data-activity-open=bench]'));for(const s of[{name:'narrow',width:320,height:640,text:100},{name:'short200',width:844,height:390,text:200},{name:'narrow200',width:320,height:640,text:200}]){await p.setViewportSize({width:s.width,height:s.height});await p.evaluate(n=>document.documentElement.style.fontSize=n+'%',s.text);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const word=await p.locator('[data-recipe-card=planter] h4').evaluate(el=>{const text=el.firstChild!,start=text.textContent!.indexOf('Optimistic'),r=document.createRange();r.setStart(text,start);r.setEnd(text,start+'Optimistic'.length);return r.getClientRects().length;});expect(word,'item name must wrap at a word boundary').toBe(1);await p.getByRole('button',{name:'Close panel'}).focus();const tab=browserName==='webkit'?'Alt+Tab':'Tab';
   await p.keyboard.press(tab);
   await expect(p.locator('.bench-plan summary')).toBeFocused();
   await p.keyboard.press(tab);
   await expect(p.locator('.bench-pin summary')).toBeFocused();
   await p.keyboard.press(tab);
   await expect(p.locator('[data-craft=planter]')).toBeFocused();const a=(await p.locator('[data-craft=planter]').boundingBox())!,head=(await p.locator('.dialog-head').boundingBox())!;expect(a.y).toBeGreaterThanOrEqual(head.y+head.height);expect(a.y+a.height).toBeLessThanOrEqual(s.height);const measurements=await p.locator('#panel-body').evaluate(root=>{
    const closed=[...root.querySelectorAll<HTMLDetailsElement>('details:not([open])')];
    // A closed HTML disclosure can report zero bounds for its descendants.
    // Measure the real controls after revealing them, then restore the panel.
    closed.forEach(node=>{node.open=true;});
    try{
     return [...root.querySelectorAll<HTMLElement>('button, summary')].filter(node=>node.getClientRects().length)
      .map(node=>{const {width,height}=node.getBoundingClientRect();
       return {label:node.textContent,width,height,fits:node.scrollHeight<=node.clientHeight};});
    }finally{closed.forEach(node=>{node.open=false;});}
   });
   for(const action of measurements){
    expect(action.width,action.label??'control').toBeGreaterThanOrEqual(44);
    expect(action.height,action.label??'control').toBeGreaterThanOrEqual(44);
    expect(action.fits,action.label??'control').toBe(true);
   }
   await p.screenshot({path:out+'/craft-responsive-'+s.name+'.png'});}expect((await state(p)).inventory).toEqual(claimed.inventory);expect((await state(p)).owned.planter).toBe(1);}
  expect(errors).toEqual([]);expect(api).toEqual([]);writeFileSync(out+'/craft-'+shape.name+'-proof.json',JSON.stringify({disclosure:'Fresh ordinary local defaults, native keyboard/pointer/touch-emulated travel and gathering, real5secondcraft/explicit claim. Viewport/root200only; no player state, position, clock, stock or response fixture. Desktop held press is cancelled outside before explicit claim. Not physical-device testing.',shape,actualJob:job,initialInventory:initial.inventory,startedInventory:started.inventory,claimedInventory:claimed.inventory,unclaimedOutputStayedZero:true,exactClaimedOutput:1,claimAndBagSameActionBounds:held,errors,api},null,2)+'\n');
 }finally{await c.close();}
});
test('shared crafting: pending server response preserves start and collection focus, closed panel stays closed',async({page:p})=>{
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('/?town=1');await p.getByRole('button',{name:'Ivy',exact:true}).click();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.town()?.playerId)).toBe('craft-maker');
 const close=()=>p.getByRole('button',{name:'Close panel'}).click();async function visit(id:string){await p.locator('#places').click();await(await revealPlace(p,'[data-destination="'+id+'"]')).click();await expect.poll(async()=>(await scene(p)).walking,{timeout:process.env.CI?30000:12000}).toBe(false);await expect.poll(async()=>(await scene(p)).nearby).toBe(id);await p.locator('#interact').click();}
 expect((await state(p)).inventory).toEqual({scrap:0,timber:0,supplies:0});
 await visit('workshop');
 await expect.poll(async()=>(await scene(p)).room).toBe('workshop');
 await visit('bench');
 await p.locator('[data-recipe-depot=planter]').click();
 await expect(p.getByRole('dialog',{name:'Scrap depot'})).toBeVisible();
 expect((await state(p)).inventory.scrap).toBe(0);
 await p.locator('[data-collect=scrap]').click();
 await expect.poll(async()=>(await state(p)).inventory.scrap).toBeGreaterThanOrEqual(2);
 await p.getByRole('button',{name:'Walk back to the work bench',exact:true}).click();
 await expect(p.getByRole('dialog',{name:'Your work bench'})).toBeVisible();
 await expect(p.locator('[data-recipe-depot=planter]')).toHaveText('Find timber depot');
 for(const id of ['timber','supplies']){
  await p.getByRole('button',{name:'Find '+id+' depot',exact:true}).click();
  await p.locator('[data-collect='+id+']').click();
  await expect.poll(async()=>(await state(p)).inventory[id]).toBe(6);
  await p.getByRole('button',{name:'Walk back to the work bench',exact:true}).click();
  await expect(p.getByRole('dialog',{name:'Your work bench'})).toBeVisible();
 }
 await p.locator('[data-craft=planter]').click();await expect(p.locator('[data-bench-title]')).toBeFocused();const job=(await state(p)).job;expect(job.readyAt-job.startedAt).toBe(5000);expect((await state(p)).owned.planter).toBe(0);const head=(await p.locator('.dialog-head').boundingBox())!,title=(await p.locator('[data-bench-title]').boundingBox())!;expect(title.y).toBeGreaterThanOrEqual(head.y+head.height);await expect(p.locator('[data-claim]')).toBeEnabled({timeout:9000});expect((await state(p)).owned.planter).toBe(0);await p.locator('[data-claim]').click();await expect(p.locator('[data-bench-bag]')).toBeFocused();expect((await state(p)).owned.planter).toBe(1);
 let release!:()=>void,received!:()=>void;const held=new Promise<void>(r=>release=r),seen=new Promise<void>(r=>received=r);await p.route('**/api/town/command',async route=>{if(route.request().postDataJSON().kind!=='craft')return route.continue();const response=await route.fetch();expect(response.ok()).toBe(true);received();await held;await route.fulfill({response}).catch(()=>{});});
 try{await p.locator('[data-craft=planter]').click();await seen;await close();release();await expect.poll(async()=>(await state(p)).job?.recipe).toBe('planter');await expect(p.getByRole('dialog')).toBeHidden();await expect(p.locator('[data-bench-title]')).toBeHidden();expect(await p.evaluate(()=>document.activeElement?.matches('[data-bench-title],[data-bench-bag]'))).toBe(false);const after=await state(p);expect(after.job.readyAt-after.job.startedAt).toBe(8*60*60*1000);expect(after.inventory).toEqual({scrap:2,timber:2,supplies:4});expect(after.owned.planter).toBe(1);expect(errors).toEqual([]);mkdirSync(out,{recursive:true});writeFileSync(out+'/craft-shared-proof.json',JSON.stringify({disclosure:'Fresh fictional Ivy on real disposable ih2_browser HTTP/SQL; native gathering and real5secondcraft, explicit claim. Second real server craft reply held unchanged until panel closed. No stock, clock or position injection. Aster/Bea/Casey48kit/2planter existing seeds unused.',firstJob:job,secondJob:after.job,inventory:after.inventory,ownedPlanter:after.owned.planter,closedPanelNotReopened:true,errors},null,2)+'\n');}finally{release();}
});

test('a missing recipe ingredient offers a round trip on a narrow phone',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage(),control=(name:string)=>page.getByRole('button',{name,exact:true});
  await page.goto('/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  const initial=await state(page);
  await control('Places').tap();
  await (await revealPlace(page,'[data-destination=workshop]')).tap();
  await expect.poll(async()=>(await scene(page)).nearby).toBe('workshop');
  await page.locator('#interact').tap();
  await expect.poll(async()=>(await scene(page)).room).toBe('workshop');
  await control('Places').tap();
  await page.locator('[data-destination=bench]').tap();
  await expect.poll(async()=>(await scene(page)).nearby).toBe('bench');
  await page.locator('#interact').tap();
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  const card=page.locator('[data-recipe-card=planter]');
  await expect(card).toContainText('Need 2 scrap + 2 timber + 1 supplies.');
  const depot=card.getByRole('button',{name:'Find scrap depot',exact:true});
  const reason=card.locator('[data-recipe-reason]');
  await reason.focus();
  await expect(depot).toBeInViewport({ratio:1});
  await expect(depot).toHaveAccessibleDescription('Need 2 scrap + 2 timber + 1 supplies.');
  expect(await reason.evaluate(node=>{
   const title=node.closest('dialog')?.querySelector('header')?.getBoundingClientRect();
   return !!title&&node.getBoundingClientRect().top>=title.bottom&&node.scrollHeight<=node.clientHeight;
  })).toBe(true);
  const size=await depot.boundingBox();
  expect(size?.width).toBeGreaterThanOrEqual(44);
  expect(size?.height).toBeGreaterThanOrEqual(44);
  expect(await page.locator('#panel').evaluate(panel=>panel.scrollWidth<=panel.clientWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('phone-material-route-200.png')});
  await page.locator('.bench-pin summary').tap();
  await page.locator('.bench-pin select').selectOption('planter');
  await expect(page.locator('.bench-pin summary')).toContainText('Pinned · Optimistic planter');
  await depot.tap();
  await expect(page.getByRole('dialog',{name:'Scrap depot'})).toBeVisible();
  const arrived=await state(page);
  expect(arrived.inventory).toEqual(initial.inventory);
  expect(arrived.job).toBeNull();
  await control('Collect available scrap').tap();
  await expect.poll(async()=>(await state(page)).inventory.scrap).toBeGreaterThanOrEqual(2);
  await expect(control('Next · Timber depot')).toBeVisible();
  await control('Walk back to the work bench').tap();
  await expect(page.getByRole('dialog',{name:'Your work bench'})).toBeVisible();
  await expect(card.getByRole('button',{name:'Find timber depot',exact:true})).toBeVisible();
  await control('Close panel').tap();
  await control('Journal').tap();
  const pin=page.locator('[data-tracked-recipe=planter]');
  await expect(pin).toContainText('Need 2 timber + 1 supplies.');
  await pin.evaluate(node=>node.scrollIntoView({block:'start'}));
  const heading=await pin.locator('h3').boundingBox();
  const header=await page.locator('.dialog-head').boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
  const [go,unpin]=await pin.locator('button').evaluateAll(nodes=>nodes.map(node=>{
   const {top,bottom}=node.getBoundingClientRect();return {top,bottom};
  }));
  expect(unpin.top-go.bottom).toBeGreaterThanOrEqual(7);
  await page.screenshot({path:info.outputPath('phone-pinned-planter.png')});
  const inventory=(await state(page)).inventory;
  await pin.locator('.recipe-room > summary').tap();
  await pin.getByLabel('Planned spot').selectOption('south-west');
  const envisioned=pin.locator('[data-plan-slot=south-west]');
  await expect(envisioned).toBeVisible();
  await envisioned.evaluate((img:HTMLImageElement)=>img.decode());
  await envisioned.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-planned-planter.png')});
  expect((await state(page)).placements['south-west']).toBeNull();
  await pin.getByRole('button',{name:'Walk to the timber depot'}).tap();
  await expect(page.getByRole('dialog',{name:'Timber depot'})).toBeVisible();
  expect((await state(page)).inventory).toEqual(inventory);
  expect((await state(page)).job).toBeNull();
  await control('Collect available timber').tap();
  await expect(control('Next · Supplies depot')).toBeVisible();
  const timber=(await state(page)).inventory;
  await control('Next · Supplies depot').tap();
  await expect(page.getByRole('dialog',{name:'Supplies depot'})).toBeVisible({timeout:15000});
  expect((await state(page)).inventory).toEqual(timber);
  await control('Collect available supplies').tap();
  await expect.poll(async()=>(await state(page)).inventory.supplies).toBeGreaterThan(0);
  await expect(page.getByRole('button',{name:/Next ·/})).toHaveCount(0);
  await control('Walk back to the work bench').tap();
  await expect(page.getByRole('dialog',{name:'Your work bench'})).toBeVisible({timeout:15000});
  expect((await state(page)).job).toBeNull();
 }finally{await context.close();}
});


test('workbench keeps recipe controls quiet as the clock advances',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:646},hasTouch:true});
 try{
  const page=await context.newPage();
  const save=createWorkshop(Date.now()-1500);
  save.inventory={...RECIPES.planter.cost};
  await page.addInitScript(saved=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(saved)),save);
  await page.goto('/');
  await expect(page.locator('.pilot-tag span')).toContainText('saved here');
  await page.getByRole('button',{name:'Journal',exact:true}).tap();
  await page.locator('[data-activity-open=bench]').tap();
  const craft=page.locator('[data-craft=planter]');
  await expect(craft).toBeEnabled();
  await craft.tap();
  const clock=page.locator('[data-job]');
  const work=page.locator('[data-bench-work]');
  const claim=page.locator('[data-claim]');
  await expect(work).toHaveAttribute('data-phase','running');
  await expect(claim).toBeDisabled();
  await page.evaluate(()=>{
   const panel=document.querySelector('#panel-body')!;
   const targets='[data-recipe-card],[data-bench-title],[data-bench-work-detail],[data-bench-work],[data-claim],[data-bench-bag]';
   const count={recipes:0,workSummary:0,clock:0};
   const monitor=new MutationObserver(records=>{
    for(const record of records){
     const target=record.target instanceof Element?record.target:record.target.parentElement;
     if(target?.closest('[data-job]'))count.clock++;
     else if(target?.closest('[data-recipe-card]'))count.recipes++;
     else if(target?.matches(targets))count.workSummary++;
    }
   });
   monitor.observe(panel,{childList:true,subtree:true,characterData:true,attributes:true});
   Object.defineProperty(window,'__benchRefresh',{get:()=>({...count})});
   const finish=new MutationObserver(()=>{if(panel.querySelector('[data-bench-work]')?.getAttribute('data-phase')==='ready'){monitor.disconnect();finish.disconnect();}});
   finish.observe(panel.querySelector('[data-bench-work]')!,{attributes:true,attributeFilter:['data-phase']});
  });
  const starting=await clock.textContent();
  await expect(clock).not.toHaveText(starting!);
  const counts=await page.evaluate(()=>(window as Window&{__benchRefresh?:Record<string,number>}).__benchRefresh);
  expect(counts?.clock,'The countdown still moves in the running phase.').toBeGreaterThan(0);
  await info.attach('stable-workbench-dom',{body:JSON.stringify(counts),contentType:'application/json'});
  expect(counts?.recipes,'Recipe controls remain untouched while the same job runs.').toBe(0);
  expect(counts?.workSummary,'The job summary stays put while the timer changes.').toBe(0);
  await expect(claim).toBeEnabled({timeout:8000});
  await expect(clock).toHaveText('✓ Ready to collect');
  await claim.tap();
  await expect(page.locator('[data-bench-bag]')).toBeVisible();
  await expect(clock).toHaveText('✓ Collected');
  await expect(page.locator('[data-recipe-time=planter]')).toContainText('8 real hours');
 }finally{await context.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Bench project pools new jobs without reserving stock at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  try{
   const save=createWorkshop(Date.now()-1500);
   save.inventory={...RECIPES.planter.cost};
   await page.addInitScript(saved=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(saved)),save);
   await page.goto('/');
   await expect(page.locator('.pilot-tag span')).toContainText('saved here');
   await page.getByRole('button',{name:'Journal',exact:true}).tap();
   await page.locator('[data-activity-open=bench]').tap();
   const initial=await state(page);
   const plan=page.locator('.bench-plan');
   await plan.locator('summary').tap();
   await plan.locator('select').selectOption('planter');
   const add=plan.getByRole('button',{name:'Add to plan'});
   await add.tap();
   await add.tap();
   await expect(plan).toContainText('8h 5s at the bench · +2 Making XP');
   await expect(plan).toContainText('4 scrap · 2 held · Need 2');
   await plan.locator('[role=status]').scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('plan-'+width+'.png')});
   await expect(plan).toContainText('28 more collections after this plan to reach Thumb Survivor.');
   const review=plan.getByRole('button',{name:/Review .* recipe/});
   await review.tap();
   const recipe=page.locator('[data-recipe-card=planter]');
   await expect(recipe.locator('h4')).toBeFocused();
   const back=recipe.getByRole('button',{name:'Back to plan'});
   await back.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('planned-recipe-'+width+'.png')});
   await back.tap();
   await expect(review).toBeFocused();
   await expect(plan).toContainText('2 × ');
   await plan.getByRole('button',{name:/Remove one/}).tap();
   await expect(plan).toContainText('2 scrap · 2 held · Ready');
   await plan.getByRole('button',{name:'Clear plan'}).tap();
   await expect(plan.locator('select')).toBeFocused();
   const after=await state(page);
   expect(after.inventory).toEqual(initial.inventory);
   expect(after.job).toBeNull();
   expect(after.revision).toBe(initial.revision);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Journal errands survive detours without starting work at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  try{
   const load=async()=>{
    await page.goto('/');
    await expect(page.locator('.pilot-tag span')).toContainText('saved here');
    await page.getByRole('button',{name:'Journal',exact:true}).tap();
    await page.locator('.journal-round summary').tap();
   };
   await load();
   const round=page.locator('.journal-round'),select=round.locator('select');
   for(const id of ['bench','sketch','crops']){
    await select.selectOption(id);
    await round.getByRole('button',{name:'Add stop'}).tap();
   }
   await expect(select).toBeHidden();
   await round.getByRole('button',{name:'Visit Work bench'}).tap();
   await expect(page.locator('[data-craft=planter]')).toBeVisible();
   expect((await state(page)).job).toBeNull();
   await load();
   await expect(round.locator('li')).toHaveCount(3);
   await page.screenshot({path:info.outputPath('errands-'+width+'.png')});
   await round.getByRole('button',{name:'Cross off Work bench'}).tap();
   await expect(select).toBeFocused();
   await expect(round.locator('summary')).toContainText('Town sketchbook');
   await load();
   await expect(round.locator('li')).toHaveCount(2);
  }finally{await page.close();}
 });
}

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Journal index finds an existing page without starting an errand at '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height},hasTouch:true});
  try{
   await p.goto('/');
   await expect(p.locator('.pilot-tag span')).toContainText('saved here');
   const before=await p.evaluate(()=>(window as any).__pilot.workshop().revision);
   await p.locator('#journal').tap();
   const open=p.getByRole('button',{name:'Find a page',exact:true});
   await open.tap();
   const input=p.getByRole('searchbox',{name:'Search journal pages'});
   await expect(input).toBeFocused();
   await input.fill('crab that is not here');
   await expect(p.locator('.journal-finder')).toContainText('denies everything');
   await input.press('Escape');
   await expect(open).toBeFocused();
   await open.tap();
   await input.fill('garden');
   await p.screenshot({path:info.outputPath('find.png')});
   await input.press('Enter');
   await expect(p.locator('.journal-finder button').first()).toBeFocused();
   await p.keyboard.press('Enter');
   await expect(p.locator('#panel-body button:focus')).toContainText(/allotment/i);
   await expect(p.locator('#panel-body button:focus')).toBeInViewport();
   await open.tap();
   await input.fill('skills');
   await p.locator('.journal-finder button').first().tap();
   await expect(p.locator('.journal-progress summary').first()).toBeFocused();
   await expect(p.locator('.journal-progress')).toHaveAttribute('open','');
   await expect(p.locator('#panel-title')).toHaveText('Journal');
   await p.screenshot({path:info.outputPath('skills.png')});
   expect(await p.evaluate(()=>(window as any).__pilot.workshop().revision)).toBe(before);
   expect(await p.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBe(false);
   expect(await p.locator('#panel-body').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  }finally{await p.close();}
 });
}
