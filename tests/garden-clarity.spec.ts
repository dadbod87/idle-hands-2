import {openBrowserDatabase} from '../tools/browser-target.ts';
import{test,expect,type Page,type Locator}from'@playwright/test';
import{mkdirSync,writeFileSync}from'node:fs';
import{createWorkshop,applyWorkshop,type WorkshopState}from'../src/game/live-workshop.ts';
const out=process.env.QA_EVIDENCE_DIR??'test-results/browser';mkdirSync(out,{recursive:true});const state=(p:Page)=>p.evaluate(()=>(window as any).__pilot.workshop()) as Promise<WorkshopState>,feet=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot()),arrival=process.env.CI?40000:15000;
async function boot(p:Page,url='/'){await p.goto(url);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);}
async function beds(p:Page){await p.locator('#journal').click();await p.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await expect(p.locator('[data-garden-facts]')).toBeVisible();}
for(const shape of[{name:'desktop',width:1440,height:900,touch:false},{name:'phone',width:360,height:640,touch:true}])test('planting facts '+shape.name+': selected seed, free cancel, named planting and reloaded actual crop stay clear',async({browser})=>{
 // Default WebKit on macOS uses Option-Tab to include clickable controls.
 const nextControl=browser.browserType().name()==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
 const c=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch}),p=await c.newPage(),errors:string[]=[],api:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url());});const press=async(l:Locator)=>shape.touch?l.tap():l.click();
 try{
  await boot(p);const before=await state(p);await beds(p);const facts=p.locator('[data-garden-facts]');await expect(facts).toContainText('Bed 1 · Radish with ambitions');await expect(facts).toContainText('1 seed · 2 held');await expect(facts).toContainText('5 min real · first crop');await expect(facts).toContainText('1 radish + 1 seed back');await expect(p.locator('[data-garden-quote]')).toBeHidden();await p.screenshot({path:out+'/garden-clear-'+shape.name+'-first-radish.png'});await p.getByLabel(/Out-of-office marigold/).check();await expect(facts).toContainText('4 h real');await expect(facts).toContainText('1 marigold + 1 seed back');await press(p.locator('[data-garden-action=preview-plant]'));await expect(p.locator('[data-garden-action=plant]')).toHaveText('Plant marigold · Bed 1 · 1 seed');await expect(p.locator('[data-garden-action=plant]')).toBeDisabled();await expect(p.locator('[data-garden-quote]')).toContainText('Confirm at your beds');await press(p.locator('[data-garden-action=cancel-preview]'));expect((await state(p)).garden).toEqual(before.garden);
  await press(p.getByRole('button',{name:'Walk to the beds',exact:true}));await expect.poll(async()=>(await feet(p)).room,{timeout:arrival}).toBe('garden');await expect.poll(async()=>(await feet(p)).walking,{timeout:arrival}).toBe(false);await expect(p.locator('#panel-title')).toHaveText('Your rented allotment');if(shape.touch){await p.setViewportSize({width:320,height:640});const button=(await p.locator('[data-garden-action=preview-plant]').boundingBox())!,footer=(await p.locator('.garden-status').boundingBox())!;expect(button.y+button.height).toBeLessThanOrEqual(footer.y+.5);await p.screenshot({path:out+'/garden-clear-narrow-first-action.png'});await p.setViewportSize({width:shape.width,height:shape.height});}await p.getByLabel(/Radish with ambitions/).check();await press(p.locator('[data-garden-action=preview-plant]'));await expect(p.locator('[data-garden-action=plant]')).toHaveText('Plant radish · Bed 1 · 1 seed');await expect(p.locator('[data-garden-action=plant]')).toBeEnabled();await p.locator('[data-garden-action=plant]').focus();await p.keyboard.press('Enter');await expect.poll(async()=>(await state(p)).garden.planted).toBe(1);const planted=await state(p);expect(planted.garden.beds[0]!.readyAt-planted.garden.beds[0]!.plantedAt).toBe(5*60000);expect(planted.garden.seeds).toEqual({radish:1,marigold:1});for(const k of['inventory','owned','job','skills','bridgeKits']as const)expect(planted[k]).toEqual(before[k]);await expect(facts).toContainText('5 min real · first crop');await p.screenshot({path:out+'/garden-clear-'+shape.name+'-planted.png'});await p.reload();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await beds(p);await press(p.locator('[data-garden-bed="0"]'));await p.getByLabel(/Out-of-office marigold/).check();await expect(facts).toContainText('Radish with ambitions');await expect(facts).toContainText('5 min real · first crop');expect((await state(p)).garden.beds[0]).toEqual(planted.garden.beds[0]);await press(p.locator('[data-garden-bed="2"]'));await expect(facts).toContainText('Bed 3 · Out-of-office marigold');await expect(facts).toContainText('4 h real');
  if(shape.touch)for(const v of[{width:320,height:640,text:200},{width:844,height:390,text:200}]){await p.setViewportSize(v);await p.evaluate(n=>document.documentElement.style.fontSize=n+'%',v.text);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await press(p.locator('[data-garden-action=preview-plant]'));await expect(p.locator('[data-garden-quote]')).toBeFocused();await p.keyboard.press(nextControl);await expect(p.locator('[data-garden-action=plant]')).toBeFocused();await p.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));const a=(await p.locator('[data-garden-action=plant]').boundingBox())!,h=(await p.locator('.dialog-head').boundingBox())!,f=(await p.locator('.garden-status').boundingBox())!;expect(a.y).toBeGreaterThanOrEqual(h.y+h.height);expect(a.y+a.height).toBeLessThanOrEqual(f.y+1);expect(a.height).toBeGreaterThanOrEqual(44);await p.screenshot({path:out+'/garden-clear-'+v.width+'-200-confirm.png'});await press(p.locator('[data-garden-action=cancel-preview]'));}
  expect((await state(p)).garden.planted).toBe(1);expect(errors).toEqual([]);expect(api).toEqual([]);writeFileSync(out+'/garden-clear-'+shape.name+'-proof.json',JSON.stringify({disclosure:'Fresh ordinary local defaults, native Journal/seed-switch/free preview/cancel/travel/keyboard planting/reload, no state/stock/position/clock/response injection. Actual5minute/four-hour deadlines observed, not waited. Desktop/touch/short/narrow200Chrome emulation, not physical phone.',shape,oneExplicitPlant:true,firstRadishDurationMs:300000,occupiedCropDidNotFollowSeedPicker:true,otherStatePreserved:true,errors,api},null,2)+'\n');
 }finally{await c.close();}
});
function elapsed():WorkshopState{let at=Date.now()-2*24*3600000,s=createWorkshop(at),serial=0;function act(a:Record<string,unknown>){const r=applyWorkshop(s,{...a,id:'garden-facts-fixture-'+(++serial),expectedRevision:s.revision},at);if(!r.ok)throw new Error(r.message);s=r.state;}
 for(const resource of['scrap','timber','supplies'])act({kind:'gather',resource});act({kind:'craft',recipe:'planter'});at+=5000;act({kind:'claim'});act({kind:'place',prop:'planter',slot:'north-west'});act({kind:'craft',recipe:'bridge-kit'});for(let n=0;n<12;n++){act({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}});at=s.garden.beds[0]!.readyAt;act({kind:'garden',gardenAction:{action:'harvest',bed:0}});}for(const[bed,crop]of[[0,'radish'],[2,'marigold']]as const)act({kind:'garden',gardenAction:{action:'plant',bed,crop}});return s;
}
test('planting facts: elapsed full radish and ready marigold retain their own crop, deadline and explicit harvest output',async({page:p})=>{
 const fixture=elapsed(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(s=>{localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));},fixture);await boot(p);await beds(p);const facts=p.locator('[data-garden-facts]');await expect(facts).toContainText('Bed 3 · Out-of-office marigold');await expect(facts).toContainText('4 h real');await expect(p.getByLabel(/Radish with ambitions/)).toBeChecked();await p.locator('[data-garden-bed="0"]').click();await expect(facts).toContainText('30 min real');await expect(p.locator('.garden-bed-notice')).toContainText('space is full');await expect(p.locator('[data-garden-action=harvest]')).toBeDisabled();await p.getByLabel(/Out-of-office marigold/).check();await expect(facts).toContainText('Radish with ambitions');expect((await state(p)).garden.beds).toEqual(fixture.garden.beds);expect((await state(p)).garden.produce.radish).toBe(12);await p.screenshot({path:out+'/garden-clear-full-radish.png'});await p.locator('[data-garden-bed="2"]').click();await expect(facts).toContainText('Out-of-office marigold');await expect(p.locator('[data-garden-action=harvest]')).toBeEnabled();await p.locator('[data-garden-action=harvest]').click();const after=await state(p);expect(after.garden.produce.marigold).toBe(1);expect(after.garden.seeds.marigold).toBe(1);expect(after.garden.beds[2]).toBeNull();expect(after.garden.beds[0]).toEqual(fixture.garden.beds[0]);for(const k of['inventory','owned','job','skills','bridgeKits']as const)expect(after[k]).toEqual(fixture[k]);expect(errors).toEqual([]);await p.screenshot({path:out+'/garden-clear-harvested.png'});writeFileSync(out+'/garden-clear-elapsed-proof.json',JSON.stringify({disclosure:'Isolated local save legally built using past ordinary/garden commands:12radish harvests, retained ready radish at full12produce, independent marigold and old ordinary job, declared garden position. No fake clock, no actual48hwait, no accepted/real data. Native selection and explicit marigold harvest returns one produce and seed.',fullRadishKept:true,actualCropNotSeedPicker:true,oneMarigoldAndSeed:true,ordinaryStatePreserved:true,errors},null,2)+'\n');
});
test('planting facts: delayed real shared reply cannot overwrite a newly opened garden panel or its chosen focus',async({browser})=>{
 const {pool}=await openBrowserDatabase();const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await c.newPage(),errors:string[]=[],ids:string[]=[];p.on('pageerror',e=>errors.push(e.message));let release=()=>{};
 try{
  await boot(p,'/?town=1');await p.getByRole('button',{name:'Rowan',exact:true}).click();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('clarity-gardener');await beds(p);await p.getByRole('button',{name:'Walk to the beds',exact:true}).click();await expect.poll(async()=>(await feet(p)).room,{timeout:arrival}).toBe('garden');await expect(p.locator('#panel-title')).toHaveText('Your rented allotment');const before=await state(p);expect(before.garden.planted).toBe(0);await p.locator('[data-garden-action=preview-plant]').click();let received!:()=>void;const seen=new Promise<void>(r=>received=r),gate=new Promise<void>(r=>release=r);await p.route('**/api/town/command',async route=>{const raw=route.request().postDataJSON();if(raw.kind!=='garden'||raw.gardenAction.action!=='plant')return route.continue();ids.push(raw.id);const response=await route.fetch();expect(response.ok()).toBe(true);received();await gate;await route.fulfill({response}).catch(()=>{});});await p.locator('[data-garden-action=plant]').click();await seen;await p.getByRole('button',{name:'Close panel'}).click();await beds(p);const notes=p.locator('.garden-options>summary').filter({hasText:'Garden notes & privacy'});await notes.click();await expect(notes).toBeFocused();release();await expect.poll(async()=>(await state(p)).garden.planted).toBe(1);await expect(notes).toBeFocused();await expect(p.locator('.garden-status')).not.toContainText('Planted ');expect(ids).toHaveLength(1);const after=await state(p);expect(after.garden.seeds.radish).toBe(1);expect(after.garden.beds[0]!.readyAt-after.garden.beds[0]!.plantedAt).toBe(300000);for(const k of['inventory','owned','job','skills','bridgeKits']as const)expect(after[k]).toEqual(before[k]);expect(errors).toEqual([]);writeFileSync(out+'/garden-clear-shared-pending.json',JSON.stringify({disclosure:'Fresh fictional Rowan in guarded disposable ih2_browser; native walking and one real5minute planting command. Actual committed server reply held unchanged while closing/reopening Garden and choosing notes focus; no stock/position/clock grants or accepted/real data. Fixture resident deleted after closing to preserve following Rowan cases.',commands:ids.length,newPanelStatusKept:true,chosenFocusKept:true,oneSeedDebit:true,errors},null,2)+'\n');
 }finally{release();await c.close();try{await pool.query("delete from ih2.players where id='clarity-gardener'");}finally{await pool.end();}}
});

test('selected bed announces harvest readiness once and keeps its growing controls steady', async ({ browser }) => {
 const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true });
 const p = await context.newPage();
 const plantedAt = Date.UTC(2026, 10, 18, 18);
 const planted = applyWorkshop(createWorkshop(plantedAt), {
  id: 'garden-ready-announcement-fixture',
  expectedRevision: 0,
  kind: 'garden',
  gardenAction: { action: 'plant', bed: 0, crop: 'radish' },
 }, plantedAt);
 if (!planted.ok) throw new Error(planted.message);
 const fixture = planted.state;
 const deadline = fixture.garden.beds[0]!.readyAt;
 const errors: string[] = [];
 p.on('pageerror', e => errors.push(e.message));
 try {
  await p.clock.setFixedTime(deadline - 1000);
  await p.addInitScript(s => {
   localStorage.setItem('ih2:workshop:v2', JSON.stringify(s));
   localStorage.setItem('ih2:pilot-position:v1', JSON.stringify({ version: 1, room: 'garden', position: { x: 9, y: 13 } }));
  }, fixture);
  await boot(p);
  await expect.poll(async () => (await feet(p)).room).toBe('garden');
  await beds(p);
  const bed = p.locator('[data-garden-bed="0"]');
  const harvest = p.locator('[data-garden-action=harvest]');
  const status = p.locator('.garden-status');
  await bed.tap();
  await expect(status).toContainText('Plants wait safely');
  await expect(harvest).toBeDisabled();
  await bed.focus();
  const observe = await p.evaluateHandle(() => {
   const status = document.querySelector('.garden-status')!;
   const beds = document.querySelector('.garden-bed-list')!;
   let announcements = 0;
   let artChanges = 0;
   const statusObserver = new MutationObserver(records => { announcements += records.length; });
   const artObserver = new MutationObserver(records => { artChanges += records.length; });
   statusObserver.observe(status, { childList: true });
   artObserver.observe(beds, { subtree: true, attributes: true, attributeFilter: ['src'] });
   return () => ({ announcements, artChanges });
  });
  await p.clock.setFixedTime(deadline);
  await expect(status).toContainText('A harvest is ready');
  await expect(harvest).toBeEnabled();
  await expect(bed).toHaveAccessibleName('Bed 1. Radish. Ready.');
  await expect(bed).toBeFocused();
  // Observe at least two ordinary one-second refreshes after readiness.
  await p.waitForTimeout(2150);
  const changes = await observe.evaluate(read => read());
  expect(changes).toEqual({ announcements: 1, artChanges: 1 });
  expect((await state(p)).garden.beds).toEqual(fixture.garden.beds);
  expect((await state(p)).garden.produce).toEqual(fixture.garden.produce);
  expect(errors).toEqual([]);
  await p.screenshot({ path: out + '/garden-ready-announcement-phone.png' });
  writeFileSync(out + '/garden-ready-announcement.json', JSON.stringify({
   classification: 'Isolated local save generated by a legal plant action with fixed test clock advanced through its real deadline; native narrow Chromium.',
   ...changes, noHarvest: true, selectedFocusRetained: true, errors,
  }, null, 2) + '\n');
 } finally {
  await context.close();
 }
});

test('the solo planting receipt becomes a harvest reminder without picking the crop',async({page})=>{
 await page.clock.setFixedTime(Date.now());
 await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}})));
 await boot(page);
 await page.locator('#interact').click();
 await page.locator('[data-garden-bed="0"]').click();
 await page.locator('[data-garden-action=preview-plant]').click();
 await page.locator('[data-garden-action=plant]').click();
 await page.getByRole('button',{name:'Close panel',exact:true}).click();
 await expect(page.locator('#feedback')).toContainText('First radish planted');
 const before=(await state(page)).garden;
 await page.clock.setFixedTime(before.beds[0]!.readyAt);
 await expect(page.locator('#feedback')).toContainText('Bed 1 · Radish ready');
 expect((await state(page)).garden.beds).toEqual(before.beds);
 expect((await state(page)).garden.produce).toEqual(before.produce);
 await page.locator('#interact').click();
 await page.locator('[data-garden-action=harvest]').click();
 await expect(page.getByText(/One radish, two job offers/)).toBeVisible();
 await page.getByRole('button',{name:'Walk to the café · keep my radish'}).click();
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='cafe');
 expect((await state(page)).garden.produce.radish).toBe(1);
});

test('returning to the garden restores a growing reminder, then a harvest and café lead',async({page})=>{
 const start=Date.now();
 await page.clock.setFixedTime(start);
 const planted=applyWorkshop(createWorkshop(start),{
  id:'return-garden-fixture',expectedRevision:0,kind:'garden',
  gardenAction:{action:'plant',bed:0,crop:'radish'},
 },start);
 if(!planted.ok)throw Error(planted.message);
 await page.addInitScript(fixture=>{
  if(sessionStorage.getItem('garden-return'))return;
  sessionStorage.setItem('garden-return','1');
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(fixture));
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));
 },planted.state);
 await boot(page);
 const note=page.locator('#feedback');
 await expect(note).toContainText('Bed 1 · Radish growing');
 await page.clock.setFixedTime(planted.state.garden.beds[0]!.readyAt);
 await expect(note).toContainText('Radish ready');
 await page.reload();
 await expect(note).toContainText('Inspect the beds to harvest');
 expect((await state(page)).garden.produce.radish).toBe(0);
 await page.locator('#interact').click();
 await page.locator('[data-garden-bed="0"]').click();
 await page.locator('[data-garden-action=harvest]').click();
 await expect(page.getByText(/One radish, two job offers/)).toBeVisible();
 await page.getByRole('button',{name:'Close panel',exact:true}).click();
 await page.reload();
 await expect(note).toContainText('Pip’s letterbox or visit the café');
 expect((await state(page)).garden.produce.radish).toBe(1);
});

for(const width of [360,1160])test('signed Inkwood receipt brings a garden visitor · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:740},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const now=Date.now();
 await page.clock.setFixedTime(now);
 const first=applyWorkshop(createWorkshop(now),{
  id:'wren-garden-marigold',expectedRevision:0,kind:'garden',
  gardenAction:{action:'plant',bed:0,crop:'marigold'},
 },now);
 const second=applyWorkshop(first.state,{
  id:'wren-garden-radish',expectedRevision:first.state.revision,kind:'garden',
  gardenAction:{action:'plant',bed:2,crop:'radish'},
 },now);
 if(!first.ok||!second.ok)throw Error(first.message+second.message);
 try{
  await page.addInitScript(fixture=>{
   if(sessionStorage.getItem('wren-visit'))return;
   sessionStorage.setItem('wren-visit','1');
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(fixture));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
  },second.state);
  await boot(page,baseURL+'/?sky-study=1&phase=dusk&weather=clear');
  const perch=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.wrenBed);
  await expect.poll(perch).toBe(0);
  await page.screenshot({path:info.outputPath('visit.png')});
  await page.locator('#interact').tap();
  await page.locator('[data-garden-bed="0"]').tap();
  await expect(page.locator('.garden-visitor')).toBeVisible();
  await page.locator('[data-garden-action=observe]').tap();
  await expect(page.locator('.garden-status')).toContainText('two tiny feet');
  await expect(page.locator('[data-garden-action=observe]')).toBeDisabled();
  await page.getByRole('button',{name:'Close panel',exact:true}).tap();
  await page.clock.setFixedTime(second.state.garden.beds[2]!.readyAt);
  await expect.poll(perch).toBe(2);
  await page.waitForTimeout(1100);
  await page.screenshot({path:info.outputPath('ripe.png')});
  const garden=(await state(page)).garden;
  expect(garden.beds[0]).toEqual({...second.state.garden.beds[0],cared:true});
  expect(garden.beds[2]).toEqual(second.state.garden.beds[2]);
  expect(garden.practice).toBe(second.state.garden.practice);
  expect(garden.produce).toEqual(second.state.garden.produce);
  const flowers=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.gardenFlowers);
  expect(await flowers()).toBe(0);
  await page.locator('#interact').tap();
  await page.locator('[data-garden-bed="2"]').tap();
  await page.locator('[data-garden-action=harvest]').tap();
  await expect.poll(async()=>(await state(page)).garden.practice).toBe(2);
  await page.getByRole('button',{name:'Close panel',exact:true}).tap();
  await expect.poll(flowers).toBe(1);
  await page.waitForTimeout(1000);
  await page.screenshot({path:info.outputPath('rosette.png')});
  await page.evaluate(()=>localStorage.removeItem('ih2:solo:unclaimed:v1:receipt'));
  await page.reload();await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  expect(await perch()).toBeNull();
  await expect.poll(flowers).toBe(1);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('four Gardening borders persist after fourteen rested harvests without taking walking space',async({page},info)=>{
 let t=Date.now()-16*86400000;
 let ledger=createWorkshop(t);
 for(let i=0;i<14;i++){
  const crop=i%2?'radish':'marigold';
  for(const action of ['plant','harvest'] as const){
   const receipt=applyWorkshop(ledger,{
    id:'garden-border-'+i+'-'+action,expectedRevision:ledger.revision,kind:'garden',
    gardenAction:action==='plant'?{action,bed:1,crop}:{action,bed:1},
   },t);
   if(!receipt.ok)throw Error(receipt.message);
   ledger=receipt.state;t+=12*3600000;
  }
 }
 expect(ledger.garden.practice).toBe(28);
 await page.setViewportSize({width:390,height:800});
 await page.addInitScript(s=>{
  if(sessionStorage.getItem('border'))return;
  sessionStorage.setItem('border','1');
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));
 },ledger);
 await boot(page,'/?sky-study=1&phase=day&weather=clear');
 const flowers=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.gardenFlowers);
 await expect.poll(flowers).toBe(4);
 await page.screenshot({path:info.outputPath('flowers.png')});
 const point=await page.evaluate(()=>(window as any).__pilot.screenPoint(7.72,3.45));
 const box=(await page.locator('canvas').boundingBox())!;
 await page.mouse.click(box.x+point.x,box.y+point.y);
 await expect.poll(async()=>(await feet(page)).position.y,{timeout:7000}).toBeLessThan(4);
 await page.reload();await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
 await expect.poll(flowers).toBe(4);
 expect((await state(page)).garden.practice).toBe(28);
});

test('the rose arch reports only ripe beds, respects the harvest receipt and updates on return and reload',async({page:p})=>{
 await p.setViewportSize({width:320,height:650});
 const then=Date.now()-5*3600000;
 let save=createWorkshop(then);
 for(const [bed,crop] of ['radish','marigold','radish'].entries()){
  const result=applyWorkshop(save,{id:'arch-plant-'+bed,expectedRevision:save.revision,kind:'garden',gardenAction:{action:'plant',bed,crop}},then+bed);
  expect(result.ok).toBe(true);
  save=result.state;
 }
 await p.addInitScript(s=>{
  if(localStorage.getItem('ih2:workshop:v2'))return;
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:17,y:37}}));
 },save);
 await boot(p);
 const gate=p.getByRole('button',{name:'Enter your allotment',exact:true});
 const all='Ready · Radish in bed 1 · Marigold in bed 2 · Radish in bed 3.';
 await expect(gate).toHaveAccessibleDescription(all);
 await expect(p.locator('#feedback')).toHaveText(all);
 await beds(p);
 await p.getByRole('button',{name:'Walk to the beds',exact:true}).click();
 await p.locator('[data-garden-bed="1"]').click({timeout:20000});
 await p.locator('[data-garden-action=harvest]').click();
 await expect.poll(async()=>(await state(p)).garden.produce.marigold).toBe(1);
 await p.getByRole('button',{name:'Close panel'}).click();
 await p.keyboard.down('ArrowDown');
 try{
  await p.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='garden-exit',null,{timeout:5000});
 }finally{await p.keyboard.up('ArrowDown');}
 await p.locator('#interact').click();
 const pair='Ready · Radish in bed 1 · Radish in bed 3.';
 await expect(gate).toHaveAccessibleDescription(pair);
 await expect(p.locator('#feedback')).not.toHaveText(pair);
 const after=(await state(p)).garden;
 expect(after.harvested.marigold).toBe(1);
 await p.reload();
 await expect(gate).toHaveAccessibleDescription(pair);
 expect((await state(p)).garden).toEqual(after);
});
