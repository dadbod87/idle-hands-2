import {VALLEY_PRESS_AWARD} from '../src/game/valley-print.ts';
import {openBrowserDatabase} from '../tools/browser-target.ts';
import{revealPlace}from'./helpers/places.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {test,expect,type Page} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createWorkshop,applyWorkshop} from '../src/game/live-workshop.ts';
import {randomUUID} from 'node:crypto';
const dir=process.env.QA_EVIDENCE_DIR??'test-results/browser';
const saved=(page:Page)=>page.evaluate(()=>(window as any).__pilot.workshop());
const feet=(page:Page)=>page.evaluate(()=>(window as any).__pilot.snapshot());
test('pending garden save: lost committed planting is recovered once before a requested Places walk',async({browser})=>{
 test.setTimeout(process.env.CI?120000:60000);mkdirSync(dir,{recursive:true});
 const {pool}=await openBrowserDatabase();
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),page=await context.newPage(),commands:Array<{id:string;body:string}>=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('/?town=1');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.getByRole('button',{name:'Rowan',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('clarity-gardener');
  const before=await saved(page);expect(before.garden.planted).toBe(0);expect(before.garden.seeds.radish).toBe(2);
  await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await page.getByRole('button',{name:'Walk to the beds',exact:true}).click();
  await expect(page.locator('#panel-title')).toHaveText('Your rented allotment',{timeout:process.env.CI?40000:15000});await expect.poll(async()=>(await feet(page)).room).toBe('garden');
  const position=(await feet(page)).position;let lost=false;
  await page.route('**/api/town/command',async route=>{const payload=route.request().postDataJSON();if(payload.kind==='garden'&&payload.gardenAction.action==='plant'){commands.push({id:payload.id,body:route.request().postData()!});if(!lost){lost=true;const response=await route.fetch();expect(response.ok()).toBe(true);await route.abort();return;}}await route.continue();});
  await page.locator('[data-garden-action=preview-plant]').click();await page.locator('[data-garden-action=plant]').click();await expect(page.locator('[data-garden-action=retry]')).toBeEnabled();
  await expect(page.locator('[data-garden-action=plant]')).toBeDisabled();await page.keyboard.press('Escape');
  await page.locator('#places').click();await (await revealPlace(page,'[data-destination=garden-exit]')).click();await expect(page.locator('#panel-title')).toHaveText('Confirm pending request');
  expect((await feet(page)).room).toBe('garden');expect((await feet(page)).position).toEqual(position);await page.screenshot({path:dir+'/clarity-phone-pending-route.png'});
  await page.getByRole('button',{name:'Retry the same request',exact:true}).click();await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect.poll(async()=>(await saved(page)).garden.planted).toBe(1);expect(commands).toHaveLength(2);expect(commands[1]).toEqual(commands[0]);
  const after=await saved(page);expect(after.garden.seeds.radish).toBe(1);expect(after.garden.beds.filter(Boolean)).toHaveLength(1);expect(after.garden.beds[0].readyAt-after.garden.beds[0].plantedAt).toBe(300000);
  await page.waitForTimeout(1000);expect((await feet(page)).room).toBe('garden');expect((await feet(page)).position).toEqual(position);expect((await feet(page)).walking).toBe(false);
  for(const key of ['inventory','owned','placements','job','stats','skills','bridgeKits'])expect(after[key]).toEqual(before[key]);expect(errors).toEqual([]);
  writeFileSync(dir+'/clarity-garden-pending.json',JSON.stringify({disclosure:'Actual UI/HTTP/isolated ih2_browser PostgreSQL with a dedicated ordinary-zero-progress fictional Rowan. First successful committed planting response deliberately aborted. Same exact command body/UUID retried; one seed debit, no position/time/inventory grants, no queued exit. Emulated touch, not a physical phone or hosted test.',commands,position,planted:after.garden.planted,seeds:after.garden.seeds,errors},null,2));
 }finally{await context.close();try{await pool.query("delete from ih2.players where id='clarity-gardener'");}finally{await pool.end();}}
});

test('a definite failed planting retry cannot become a paid receipt after a later free bed swap',async({browser})=>{
 test.setTimeout(process.env.CI?120000:60000);mkdirSync(dir,{recursive:true});
 const {pool}=await openBrowserDatabase();
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),page=await context.newPage(),commands:unknown[]=[],errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('/?town=1');await page.getByRole('button',{name:'Rowan',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('clarity-gardener');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();
  await page.getByRole('button',{name:'Walk to the beds',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Your rented allotment',{timeout:process.env.CI?40000:15000});
  const before=await saved(page);expect(before.garden.planted).toBe(0);
  let aborted=false;
  await page.route('**/api/town/command',async route=>{
   const body=route.request().postDataJSON();
   if(body.kind==='garden'&&body.gardenAction.action==='plant'){
    commands.push(body);if(!aborted){aborted=true;await route.abort();return;}
   }
   await route.continue();
  });
  await page.locator('[data-garden-action=preview-plant]').click();await page.locator('[data-garden-action=plant]').click();
  await expect(page.locator('[data-garden-action=retry]')).toBeEnabled();
  // Simulate a second same-resident client with a real legal HTTP command.
  // The intercepted first request never reached SQL; this advances revision once.
  const other=await page.request.post('/api/town/command',{headers:{Origin:new URL(page.url()).origin,'X-IH2-Schema':TOWN_SCHEMA},data:{id:randomUUID(),expectedRevision:before.revision,kind:'garden',gardenAction:{action:'plant',bed:1,crop:'radish'}}});
  expect(other.status()).toBe(200);
  await page.locator('[data-garden-action=retry]').click();
  await expect(page.locator('[data-garden-action=retry]')).toBeHidden();
  await expect.poll(async()=>(await saved(page)).garden.planted).toBe(1);
  expect(commands).toHaveLength(2);expect(commands[1]).toEqual(commands[0]);
  expect((await saved(page)).garden.beds[0]).toBeNull();
  await page.getByText('Practice, bed arrangement & growing notes',{exact:true}).click();
  await page.getByLabel('Other bed to swap with').selectOption('1');await page.locator('[data-garden-action=swap-beds]').click();
  await expect.poll(async()=>(await saved(page)).garden.beds[0]?.crop).toBe('radish');
  await expect(page.locator('[data-garden-quote]')).toBeHidden();
  await expect(page.locator('[data-planting-receipt]')).toHaveCount(0);
  const final=await saved(page);expect(final.garden.planted).toBe(1);expect(final.garden.seeds.radish).toBe(1);
  for(const key of ['inventory','owned','placements','job','stats','skills','bridgeKits'])expect(final[key]).toEqual(before[key]);
  expect(errors).toEqual([]);
  writeFileSync(dir+'/garden-rejected-retry-receipt.json',JSON.stringify({classification:'Actual isolated ih2_browser HTTP/SQL plus explicit uncommitted-request interception',disclosure:'Fictional ordinary Rowan. First planting request aborted before server; another legal same-resident API planting advances revision. Identical retry is definitively stale, then actual free UI swap must not fabricate a receipt. No practice/real accounts or grants.',commands,planted:final.garden.planted,seeds:final.garden.seeds,receiptHidden:true,errors},null,2));
 }finally{await context.close();try{await pool.query("delete from ih2.players where id='clarity-gardener'");}finally{await pool.end();}}
});

test('elapsed garden fixture: readiness does not steal bed focus, goal-flower confirmation stays fixed and old work survives',async({page})=>{
 mkdirSync(dir,{recursive:true});let at=Date.now()-4*3600000-1000,s=createWorkshop(at),serial=0;
 const act=(command:Record<string,unknown>)=>{const result=applyWorkshop(s,{...command,id:'clarity-elapsed-'+(++serial),expectedRevision:s.revision},at);expect(result.ok,result.message).toBe(true);s=result.state;};
 for(const resource of ['scrap','timber','supplies'])act({kind:'gather',resource});act({kind:'craft',recipe:'planter'});at+=5000;act({kind:'claim'});act({kind:'place',prop:'planter',slot:'north-west'});act({kind:'craft',recipe:'bridge-kit'});
 act({kind:'garden',gardenAction:{action:'plant',bed:2,crop:'marigold'}});
 at=Date.now()-300000+6000;act({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}});const original=structuredClone(s),deadline=s.garden.beds[0]!.readyAt;
 await page.addInitScript(seed=>{localStorage.setItem('ih2:workshop:v2',JSON.stringify(seed));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));},s);
 await page.setViewportSize({width:360,height:640});await page.goto('/');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();
 const empty=page.locator('[data-garden-bed="1"]');await empty.click();await empty.focus();const before=(await empty.boundingBox())!;
 await expect(page.locator('[data-garden-bed="0"]')).toHaveAccessibleName(/Ready\./,{timeout:12000});await expect(empty).toBeFocused();await expect(empty).toHaveAttribute('aria-pressed','true');
 const after=(await empty.boundingBox())!;expect(Math.abs(after.y-before.y)).toBeLessThan(1);expect((await saved(page)).garden.beds[0].readyAt).toBe(deadline);expect((await saved(page)).garden.harvested.radish).toBe(0);
 for(const bed of [0,2]){await page.locator(`[data-garden-bed="${bed}"]`).click();await page.locator('[data-garden-action=harvest]').click();}
 await expect.poll(async()=>(await saved(page)).garden.produce.marigold).toBe(1);
 await page.getByRole('button',{name:'Visit the allotment attendant',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Allotment attendant',{timeout:15000});
 await expect(page.locator('.garden-status')).toContainText('Choose a quest or request');
 const request=page.locator('[data-garden-action=submit-request]');await expect(request).toContainText('spend goal flower');await expect(page.locator('.garden-timer')).toContainText('last easel-goal flower');await request.focus();
 const requestBefore=(await request.boundingBox())!;await page.screenshot({path:dir+'/clarity-phone-goal-flower.png'});await page.keyboard.press('Enter');await expect.poll(async()=>(await saved(page)).garden.requests).toBe(1);await expect(request).toBeDisabled();
 const requestAfter=(await request.boundingBox())!;expect(Math.abs(requestAfter.y-requestBefore.y)).toBeLessThan(1);expect(requestAfter.height).toBe(requestBefore.height);await expect(page.locator('.garden-timer')).toContainText('Next request in');
 const final=await saved(page);expect(final.carpentry.keepEaselGoal).toBe(true);for(const key of ['inventory','owned','placements','job','stats','skills','bridgeKits'])expect(final[key]).toEqual(original[key as keyof typeof original]);
 writeFileSync(dir+'/clarity-elapsed-layout.json',JSON.stringify({disclosure:'Isolated browser save and garden starting-position fixture built with valid pure commands at past times; last six seconds of radish deadline pass in actual UI. Not a real four-hour wait or shared/server proof. Actual harvest and explicit goal-flower request; no real player or accepted practice modified.',deadline,before,after,requestBefore,requestAfter,oldJob:final.job,goalRetained:final.carpentry.keepEaselGoal},null,2));
});

for(const stage of ['new','ready','picked','flower'])test('Ada remembers the allotment · '+stage,async({browser,baseURL},info)=>{
 const p=await browser.newPage({hasTouch:true,viewport:{width:stage==='ready'?320:360,height:740}});
 const errors:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));
 try{
  const now=Date.now()-1000,plantAt=now-(stage==='flower'?14401000:301000);
  let state=createWorkshop(plantAt);
  const act=(action:string,time:number)=>{
   const result=applyWorkshop(state,{kind:'garden',id:'ada-crop-'+action,
    expectedRevision:state.revision,gardenAction:action==='plant'?{action,bed:0,crop:stage==='flower'?'marigold':'radish'}:{action,bed:0}},time);
   expect(result.ok,result.message).toBe(true);
   state=result.state;
  };
  if(stage!=='new')act('plant',plantAt);
  if(stage==='picked'||stage==='flower')act('harvest',now);
  await p.addInitScript(s=>{
   if(sessionStorage.getItem('ada'))return;
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));
   sessionStorage.setItem('ada','1');
  },state);
  await p.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
  await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  const shot=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
  await shot('gate');
  const position=await p.evaluate(()=>(window as any).__pilot.screenPoint(5,13.4));
  await p.locator('canvas').first().tap({position});
  const lead=p.locator('.ada-lead');
  await expect.poll(()=>lead.locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(288);
  await expect(p.locator('canvas')).toHaveCount(1);
  await expect(lead).toContainText(stage==='ready'?'bed 1 is ready':stage==='picked'?'witness':stage==='flower'?'portrait':'small scandal',{ignoreCase:true});
  const ripe=p.getByText('Walk to the ripe crop',{exact:true});
  const cafe=p.getByText('Walk to the café · keep my radish',{exact:true});
  await expect(ripe).toBeVisible({visible:stage==='ready'});
  await expect(cafe).toBeVisible({visible:stage==='picked'});
  await shot('advice');
  await expect(p.getByText('Walk to the trellis recipe',{exact:true})).toBeHidden();
  const print=p.getByText('Preview the marigold portrait',{exact:true});
  await expect(print).toBeVisible({visible:stage==='flower'});
  if(stage==='flower'){
   await print.tap();
   await expect(p.locator('[data-workshop-prints] select')).toHaveValue('marigold');
   await shot('print');
  }else if(stage!=='new'){
   await (stage==='ready'?ripe:cafe).tap();
   await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:30000})
    .toBe(stage==='ready'?'garden-beds':'cafe');
   await shot('destination');
  }
  const after=(await saved(p)).garden;
  for(const key of ['produce','beds','practice','seeds','errand'] as const)expect(after[key]).toEqual(state.garden[key]);
  expect(errors).toEqual([]);
 }finally{await p.close();}
});

for(const own of [true,false])test('Ada shared · earned recipe '+own,async({page},info)=>{
 const {pool}=await openBrowserDatabase();
 try{
 const now=Date.now()-2000,then=now-14400000;
 let s=createWorkshop(then);
 for(const action of ['plant','harvest']){
  const r=applyWorkshop(s,{kind:'garden',id:'fixture-ada-'+action,expectedRevision:s.revision,gardenAction:action==='plant'?{action,bed:1,crop:'marigold'}:{action,bed:1}},action==='plant'?then:now);expect(r.ok).toBe(true);s=r.state;
 }
 const id=own?'bloom-maker':'bloom-starter',name=own?'Petal':'Cress';
 await pool.query('insert into ih2.players(id,name,workshop,position) values($1,$2,$3,$4)',[id,name,s,{room:'garden',position:{x:5,y:14}}]);
 if(own)await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[id,VALLEY_PRESS_AWARD]);
 await page.setViewportSize({width:360,height:740});
 await page.goto('/?town=1');
 await page.getByRole('button',{name,exact:true}).click({timeout:10000});
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.town()?.playerId)).toBe(id);
 await expect(page.locator('#interact')).toBeEnabled();await page.locator('#interact').click();
 await expect(page.locator('.ada-lead')).toContainText(own?'volunteered':'First Pressing');
 const route=page.getByText('Walk to the trellis recipe',{exact:true});
 await expect(route).toBeVisible({visible:own});
 await expect(page.getByText('Preview the marigold portrait')).toBeHidden();
 await page.screenshot({path:info.outputPath('choice.png')});
 if(own){
  await route.click();
  await expect(page.locator('[data-recipe-card="orchard-trellis"]')).toBeInViewport({timeout:30000});
  await page.screenshot({path:info.outputPath('bench.png')});
 }
 const after=(await pool.query('select workshop from ih2.players where id=$1',[id])).rows[0].workshop;
 expect(after.garden.produce.marigold).toBe(1);
 }finally{await pool.end()}
});
