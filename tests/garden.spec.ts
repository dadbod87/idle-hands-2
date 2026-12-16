import {bagPocket,inspectBagItem} from './bag-ui.ts';
import {preCommissionWorkshop} from './legacy-workshop.ts';
import {test,expect,type Page} from '@playwright/test';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createWorkshop,applyWorkshop} from '../src/game/workshop.ts';
import {STAKE_IDS,STAKE_STUDIES} from '../src/game/garden.ts';
const dir=process.env.QA_EVIDENCE_DIR??'test-results/browser';mkdirSync(dir,{recursive:true});
const state=(p:Page)=>p.evaluate(()=>(window as any).__pilot.workshop());
const feet=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
async function ready(p:Page){await p.goto('/');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);}
async function close(p:Page){await p.getByRole('button',{name:'Close panel',exact:true}).click();}
test('phone garden: seed stack walks, direct beds, free preview, stable planting and short enlarged layout',async({browser,baseURL},info)=>{
 const origin=new URL(baseURL!).origin;
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),page=await context.newPage();const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===origin||u.protocol==='data:')return route.continue();external.push(u.origin);return route.abort();});
 try{
  await ready(page);const base=await state(page);
  await page.locator('#bag').tap();
  await bagPocket(page,'garden').tap();
  await inspectBagItem(page,'Radish seeds',true);
  const route=page.getByRole('button',{name:'Walk to the allotment beds · Radish seeds',exact:true});
  await expect(route).toBeVisible();
  await route.tap();
  await expect.poll(async()=>(await feet(page)).room,{timeout:process.env.CI?40000:20000}).toBe('garden');
  await expect(page.locator('#panel-title')).toHaveText('Your rented allotment');
  const preview=page.locator('[data-garden-action=preview-plant]');
  await expect(preview).toBeFocused();
  await page.setViewportSize({width:320,height:640});
  await expect(preview).toHaveAccessibleName('Preview radish planting · free');
  await expect(preview).toBeInViewport({ratio:1});
  await expect(page.getByRole('radio',{name:'Radish with ambitions'})).toBeChecked();
  expect((await state(page)).garden.seeds).toEqual(base.garden.seeds);
  await page.screenshot({path:info.outputPath('phone-bag-to-radish-bed.png')});
  await page.setViewportSize({width:360,height:640});
  await close(page);await page.screenshot({path:dir+'/garden-phone-empty.png'});
  const point=await page.evaluate(()=>(window as any).__pilot.screenPoint(9,10)),box=(await page.locator('canvas').boundingBox())!;expect(point.x).toBeGreaterThan(0);expect(point.y).toBeGreaterThan(0);expect(point.x).toBeLessThan(box.width);expect(point.y).toBeLessThan(box.height);await page.touchscreen.tap(box.x+point.x,box.y+point.y);await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('[data-garden-action=preview-plant]').click();await page.locator('[data-garden-action=cancel-preview]').click();expect((await state(page)).garden.planted).toBe(0);
  await page.locator('[data-garden-action=preview-plant]').click();const harvest=page.locator('[data-garden-action=harvest]');await harvest.scrollIntoViewIfNeeded();const before=(await harvest.boundingBox())!;await page.locator('[data-garden-action=plant]').click();await expect.poll(async()=>(await state(page)).garden.planted).toBe(1);await harvest.scrollIntoViewIfNeeded();const after=(await harvest.boundingBox())!;expect(Math.abs(after.y-before.y)).toBeLessThan(2);await expect(harvest).toBeDisabled();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.garden.lastAction?.renderedFrames??0)).toBeGreaterThan(0);const action=await page.evaluate(()=>(window as any).__pilot.metrics().visual.garden.lastAction);expect(action.action).toBe('sow');
  await close(page);
  await page.locator('#bag').tap();
  await bagPocket(page,'garden').tap();
  await inspectBagItem(page,'Marigold seeds',true);
  await page.getByRole('button',{name:'Plan planting · Marigold seeds',exact:true}).tap();
  await expect(preview).toBeFocused();
  await expect(preview).toHaveAccessibleName('Preview marigold planting · free');
  await expect(page.getByRole('radio',{name:'Out-of-office marigold'})).toBeChecked();
  await page.locator('[data-garden-bed="2"]').click();await page.locator('[data-garden-action=preview-plant]').click();await page.locator('[data-garden-action=plant]').click();await expect.poll(async()=>(await state(page)).garden.planted).toBe(2);const planted=await state(page);expect(planted.garden.beds[0].readyAt-planted.garden.beds[0].plantedAt).toBe(300000);expect(planted.garden.beds[2].readyAt-planted.garden.beds[2].plantedAt).toBe(4*3600000);
  for(const key of ['inventory','owned','placements','job','stats','skills','bridgeKits'])expect(planted[key]).toEqual(base[key]);
  const receipt=page.locator('[data-planting-receipt]');
  await expect(receipt).toContainText('Bed 3 planted · 1 bound seed used.');
  await expect(receipt.locator('[data-garden-action=plant]')).toBeHidden();
  await receipt.getByRole('button',{name:'Close planting receipt'}).evaluate(button=>button.scrollIntoView({block:'center'}));
  await expect(receipt.getByRole('button',{name:'Close planting receipt'})).toBeInViewport({ratio:1});
  await page.screenshot({path:dir+'/garden-phone-planted-controls.png'});await close(page);await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.garden.bedTextures.length)).toBe(3);await page.screenshot({path:dir+'/garden-phone-planted-world.png'});
  await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await feet(page)).room).toBe('garden');expect((await state(page)).garden.beds.map((b:any)=>b?.readyAt??null)).toEqual(planted.garden.beds.map((b:any)=>b?.readyAt??null));await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await page.setViewportSize({width:844,height:390});await page.evaluate(()=>document.documentElement.style.fontSize='200%');await expect.poll(()=>page.locator('#panel-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);const nav=page.getByRole('button',{name:'Walk to the beds',exact:true});await nav.focus();await expect(nav).toBeFocused();expect((await nav.boundingBox())!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:dir+'/garden-short-text-200.png'});await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();const x=(await feet(page)).position.x;await page.keyboard.down('ArrowRight');await expect.poll(async()=>(await feet(page)).position.x).toBeGreaterThan(x+.15);await page.keyboard.up('ArrowRight');await page.locator('#field-guide').click();await page.locator('#guide-workshop').click();await expect.poll(async()=>(await feet(page)).room,{timeout:process.env.CI?40000:15000}).toBe('square');expect((await feet(page)).position).toEqual({x:17,y:36.3});
  expect(errors).toEqual([]);expect(external).toEqual([]);writeFileSync(dir+'/garden-phone.json',JSON.stringify({disclosure:'Actual local input, real first5m/four-hour deadlines observed without waiting for harvest. No time, position or inventory grants. Emulated touch/short200%, not a physical phone.',action,protectedKeys:['inventory','owned','placements','job','stats','skills','bridgeKits'],errors,external},null,2));
 }finally{await context.close();}
});
test('garden runtime art: all growth, seed, produce, marker and four-facing action frames render inside their authored bounds',async({page,baseURL})=>{
 const artRoot=new URL('/art/garden/',baseURL).href;
 const catalog=JSON.parse(readFileSync('public/art/garden/catalog.json','utf8'));const measurements=[];
 for(const asset of catalog.assets.filter((a:any)=>a.kind==='action-sheet')){const svg=readFileSync('public/art/garden/'+asset.id+'.svg','utf8');await page.setContent(svg);const boxes=await page.locator('svg>g').evaluateAll(els=>els.map(el=>{const b=(el as SVGGraphicsElement).getBBox();return{x:b.x,y:b.y,right:b.x+b.width,bottom:b.y+b.height};}));expect(boxes.length).toBe(24);for(const b of boxes){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);expect(b.right).toBeLessThanOrEqual(64);expect(b.bottom).toBeLessThanOrEqual(80);}measurements.push({id:asset.id,boxes});}
 const figures=catalog.assets.filter((a:any)=>a.kind!=='action-sheet').map((a:any)=>`<figure><img src="${artRoot}${a.id}.svg" alt="${a.id}"><figcaption>${a.id}</figcaption></figure>`).join('');
 const actions=catalog.assets.filter((a:any)=>a.kind==='action-sheet').map((a:any)=>`<h2>${a.id} · south / north / east / west, sow / inspect / harvest</h2><section class="actions">${Array.from({length:24},(_,i)=>`<div><span style="background-image:url(${artRoot}${a.id}.svg);background-position:-${i*64}px 0"></span><small>Frame ${i}</small></div>`).join('')}</section>`).join('');
 await page.setViewportSize({width:1200,height:900});await page.setContent(`<style>body{margin:24px;background:#f8f1df;color:#343c36;font-family:Georgia}h1{font-size:28px}.items{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}figure{margin:0;border:1px solid #8d9a7c;padding:8px;text-align:center;height:170px}figure img{width:120px;height:135px;object-fit:contain}figcaption{font-size:12px;overflow-wrap:anywhere}.actions{display:grid;grid-template-columns:repeat(12,1fr);gap:8px}.actions>div{display:grid;justify-items:center}.actions span{display:block;width:64px;height:80px}.actions small{font-size:11px}</style><h1>Original garden runtime art · 31 vectors</h1><p>Actual candidate asset files; this sheet is an art inspection, not a gameplay screenshot. No imported media.</p><section class="items">${figures}</section>${actions}`);await expect.poll(()=>page.locator('img').evaluateAll(els=>els.every(el=>(el as HTMLImageElement).complete&&(el as HTMLImageElement).naturalWidth>0))).toBe(true);await page.screenshot({path:dir+'/garden-runtime-art-sheet.png',fullPage:true});writeFileSync(dir+'/garden-art-bounds.json',JSON.stringify({disclosure:'Browser-rendered original runtime SVGs; all96 action poses inspected for frame containment. Static gallery, not movement or authority proof.',measurements},null,2));
});
test('local save migration keeps legacy job and stock; a simulated old writer and unsupported current save cannot overwrite it',async({page,context})=>{
 let s=createWorkshop(Date.now()-3600000),n=0,now=s.observedAt;const cmd=(a:Record<string,unknown>)=>{const r=applyWorkshop(s,{...a,id:'legacy-'+(++n),expectedRevision:s.revision},now);expect(r.ok).toBe(true);s=r.state;};for(const resource of ['scrap','timber','supplies'])cmd({kind:'gather',resource});cmd({kind:'craft',recipe:'planter'});now+=5000;cmd({kind:'claim'});cmd({kind:'place',prop:'planter',slot:'north-west'});cmd({kind:'craft',recipe:'bridge-kit'});const legacy:any=preCommissionWorkshop(s);delete legacy.garden;delete legacy.carpentry;delete legacy.owned.easel;const encoded=JSON.stringify(legacy);
 await page.addInitScript(raw=>{if(!sessionStorage.getItem('garden-legacy-fixture')){localStorage.setItem('ih2:workshop:v1',raw);sessionStorage.setItem('garden-legacy-fixture','1');}},encoded);await ready(page);await expect.poll(()=>page.evaluate(()=>localStorage.getItem('ih2:workshop:v2')!==null)).toBe(true);const updated=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2')!);const migrated=JSON.parse(updated);for(const key of ['inventory','placements','job','stats','skills','bridgeKits','receipts'])expect(migrated[key]).toEqual(legacy[key]);expect(migrated.owned).toEqual({...legacy.owned,easel:0,letterbox:0,teapot:0});expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v1'))).toBe(encoded);
 const legacyWriter=await context.newPage();await legacyWriter.route('**/legacy-writer',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Isolated legacy writer protocol fixture</title>'}));await legacyWriter.goto('/legacy-writer');
 expect(await legacyWriter.evaluate(()=>navigator.locks.request('ih2:workshop-writer',{ifAvailable:true},lock=>!!lock)),'The current game holds the original writer lock during migration.').toBe(false);await page.close();
 const simulated:any=createWorkshop(Date.now());delete simulated.garden;const oldEncoded=JSON.stringify(simulated);
 const wrote=await legacyWriter.evaluate(raw=>navigator.locks.request('ih2:workshop-writer',{ifAvailable:true},lock=>{if(!lock)return false;localStorage.setItem('ih2:workshop:v1',raw);return true;}),oldEncoded);expect(wrote).toBe(true);expect(await legacyWriter.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(updated);await legacyWriter.close();
 const control=await context.newPage();await control.goto('/');await expect.poll(()=>control.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await state(control)).job).toEqual(legacy.job);expect((await state(control)).inventory).toEqual(legacy.inventory);
 const unsupported={...JSON.parse(updated),garden:{...JSON.parse(updated).garden,version:99}};await control.evaluate(raw=>localStorage.setItem('ih2:workshop:v2',raw),JSON.stringify(unsupported));await control.reload();await expect.poll(()=>control.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await expect(control.locator('#feedback')).toContainText('kept unchanged');expect(await control.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(JSON.stringify(unsupported));expect(await control.evaluate(()=>localStorage.getItem('ih2:workshop:v1'))).toBe(oldEncoded);await control.screenshot({path:dir+'/garden-unsupported-save-readonly.png'});writeFileSync(dir+'/garden-save-migration.json',JSON.stringify({disclosure:'Isolated browser localStorage legacy job fixture built with pure ordinary commands. A blank same-origin document and localStorage data are controlled fixtures. Writer coordination is real; an old-version recovery write to v1 is simulated, not execution of the old compiled app. Unsupported future data intentionally injected; no real account.',legacyJob:legacy.job,protectedKeys:['inventory','owned','placements','job','stats','skills','bridgeKits','receipts'],unsupportedRetained:true},null,2));
});
test('isolated elapsed fixture: ready crops wait at full capacity, another family harvests, a request frees space and the old job remains exact',async({page})=>{
 const lamps=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.garden.harvestLampX);
 const epoch=Date.now()-13*3600000;let at=epoch,s=createWorkshop(at),n=0;const act=(a:Record<string,unknown>)=>{const r=applyWorkshop(s,{...a,id:'elapsed-'+(++n),expectedRevision:s.revision},at);expect(r.ok).toBe(true);s=r.state;};
 for(const resource of ['scrap','timber','supplies'])act({kind:'gather',resource});act({kind:'craft',recipe:'planter'});at+=5000;act({kind:'claim'});act({kind:'place',prop:'planter',slot:'north-west'});act({kind:'craft',recipe:'bridge-kit'});const initial=at;
 for(const [bed,crop]of [[0,'radish'],[1,'radish'],[2,'marigold']] as const)act({kind:'garden',gardenAction:{action:'plant',bed,crop}});
 for(let i=1;i<=12;i++){at=initial+i*3600000;act({kind:'garden',gardenAction:{action:'harvest',bed:0}});act({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}});}const job=structuredClone(s.job),old={inventory:s.inventory,owned:{...s.owned,teapot:0},skills:s.skills,stats:s.stats,bridgeKits:s.bridgeKits};
 await page.addInitScript(seed=>{if(!sessionStorage.getItem('garden-elapsed-fixture')){localStorage.setItem('ih2:workshop:v2',JSON.stringify(seed));localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:13}}));sessionStorage.setItem('garden-elapsed-fixture','1');}},s);await ready(page);await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.garden.bedTextures.filter((s:string)=>s.endsWith('ready')).length)).toBe(3);
 await expect.poll(lamps).toEqual([176,304,432]);
 await page.screenshot({path:dir+'/garden-desktop-held-ready.png'});
 await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await expect(page.locator('[data-garden-bed="2"]')).toHaveAttribute('aria-pressed','true');await page.locator('[data-garden-bed="0"]').click();await expect(page.locator('[data-garden-action=harvest]')).toBeDisabled();await expect(page.locator('.garden-bed-notice')).toContainText('space is full');await page.screenshot({path:dir+'/garden-full-family-held.png'});await page.locator('[data-garden-bed="2"]').click();const practice=(await state(page)).garden.practice;await page.locator('[data-garden-action=harvest]').click();await expect.poll(async()=>(await state(page)).garden.produce.marigold).toBe(1);expect((await state(page)).garden.practice,'Empty bonus bank still gives base practice.').toBe(practice+1);
 await expect.poll(lamps).toEqual([176,304]);
 await page.getByRole('button',{name:'Visit the allotment attendant',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Allotment attendant');await page.locator('[data-garden-action=submit-request]').click();await expect.poll(async()=>(await state(page)).garden.requests).toBe(1);expect((await state(page)).garden.produce.radish).toBe(11);await expect(page.locator('[data-garden-action=submit-request]')).toBeDisabled();await expect(page.locator('.garden-timer')).toContainText('Next request in');
 await page.getByRole('button',{name:'Return to your beds',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Your rented allotment');await page.locator('[data-garden-bed="0"]').click();await page.locator('[data-garden-action=harvest]').click();await expect.poll(async()=>(await state(page)).garden.produce.radish).toBe(12);
 await expect.poll(lamps).toEqual([304]);
 const final=await state(page);expect(final.job).toEqual(job);for(const key of Object.keys(old))expect(final[key]).toEqual(old[key as keyof typeof old]);expect(final.garden.beds[0]).toBeNull();expect(final.garden.beds[1].crop).toBe('radish');await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await state(page)).garden.requests).toBe(1);expect((await state(page)).job).toEqual(job);writeFileSync(dir+'/garden-elapsed-fixture.json',JSON.stringify({disclosure:'Seeded isolated local save built via pure ordinary costs/commands at past timestamps, plus a declared starting-position fixture. Not an actual13-hour wait, real player or server-authority proof.',job,basePracticeWhenBonusEmpty:true,readyHeldThenSpaceFreed:true},null,2));
});
test('real shared garden: hand-made and quest markers, wrong-choice recovery, chosen owner projection and old property preservation',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const requests:Array<{kind:string;action?:string;id:string}> = [];page.on('request',req=>{if(req.url().endsWith('/api/town/command')){const p=req.postDataJSON();requests.push({kind:p.kind,action:p.gardenAction?.action,id:p.id});}});
 try{
  await page.goto('/?town=1');await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await page.getByRole('dialog').getByRole('button',{name:'Casey',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('casey');const before=await state(page);
  await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await page.getByRole('button',{name:'Visit the allotment attendant',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Allotment attendant',{timeout:process.env.CI?40000:15000});await page.locator('[data-garden-action=accept-errand]').click();await expect.poll(async()=>(await state(page)).garden.errand.accepted).toBe(true);
  for(const station of STAKE_IDS){await page.getByRole('button',{name:'Find '+STAKE_STUDIES[station].name.toLowerCase(),exact:true}).click();await expect(page.locator('#panel-title')).toHaveText(STAKE_STUDIES[station].name,{timeout:process.env.CI?40000:15000});if(station==='forked'){await page.locator('[data-stake-choice=paint-mark]').click();await expect(page.locator('.garden-status')).toContainText('unbroken');expect((await state(page)).garden.errand.pieces).not.toContain('forked');}await page.locator(`[data-stake-choice="${STAKE_STUDIES[station].answer}"]`).click();await expect.poll(async()=>(await state(page)).garden.errand.pieces.includes(station)).toBe(true);await page.getByRole('button',{name:'Return to the allotment attendant',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Allotment attendant',{timeout:process.env.CI?40000:15000});}
  await page.locator('[data-garden-action=assemble-marker]').click();await expect.poll(async()=>(await state(page)).garden.markers.includes('almost-straight')).toBe(true);expect((await state(page)).garden.selectedMarker).toBeNull();await page.getByRole('button',{name:'Preview owned markers',exact:true}).click();await page.locator('[data-marker-preview=almost-straight]').click();await page.locator('[data-garden-action=display-marker]').click();await expect.poll(async()=>(await state(page)).garden.selectedMarker).toBe('almost-straight');await page.screenshot({path:dir+'/garden-shared-quest-marker.png'});
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.plotMarker)).toBe('garden-marker-almost-straight');
  await page.getByRole('button',{name:'Make a design at the field',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Field clippings · hand-made markers',{timeout:process.env.CI?40000:15000});await page.locator('[data-marker-preview=sunburst]').click();await page.locator('[data-garden-action=make-marker]').click();await expect.poll(async()=>(await state(page)).garden.markers.includes('sunburst')).toBe(true);expect((await state(page)).garden.selectedMarker).toBe('almost-straight');await page.getByRole('button',{name:'See owned markers',exact:true}).click();await page.getByRole('button',{name:'Walk to the display registry',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Garden displays · chosen, not automatic',{timeout:process.env.CI?40000:15000});
  const after=await state(page);for(const key of ['inventory','owned','placements','job','skills','stats','bridgeKits','sketches'])expect(after[key]).toEqual(before[key]);await page.reload();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.town()?.playerId)).toBe('casey');expect((await state(page)).garden.selectedMarker).toBe('almost-straight');await page.locator('#resident').click();await page.getByRole('dialog').getByRole('button',{name:'Bea',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('bea');expect((await state(page)).garden.markers).toEqual([]);await page.locator('#journal').click();await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await page.getByRole('button',{name:'See chosen garden displays',exact:true}).click();await expect(page.locator('#panel-title')).toHaveText('Garden displays · chosen, not automatic',{timeout:process.env.CI?40000:15000});await expect(page.locator('[data-marker-owner=casey]')).toContainText('Casey');await expect(page.locator('[data-marker-owner=casey]')).toContainText('Officially almost straight');expect((await state(page)).garden.produce).toEqual({radish:0,marigold:0});await page.locator('[data-marker-owner=casey]').scrollIntoViewIfNeeded();await page.screenshot({path:dir+'/garden-shared-other-owner.png'});expect(errors).toEqual([]);expect(requests.every(r=>r.kind==='garden')).toBe(true);writeFileSync(dir+'/garden-shared.json',JSON.stringify({disclosure:'Real UI→HTTP→isolatedSQL→reload and different signed fictional resident. No API/time/position interceptions or new grants. Uses existing browser Casey/Bea48kit/2planter fixtures; not real accounts or hosted authentication.',requests,protectedKeys:['inventory','owned','placements','job','skills','stats','bridgeKits','sketches'],errors},null,2));
 }finally{await context.close();}
});

test('five mixed requests carry into town, the sixth earns a visiting bee and reload awards nothing twice',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 let now=Date.now()-8*86400000,save=createWorkshop(now);
 const act=(gardenAction:Record<string,unknown>)=>{
  const result=applyWorkshop(save,{id:'sixth-flower-'+save.revision,kind:'garden',gardenAction,expectedRevision:save.revision},now);
  expect(result.ok).toBe(true);
  save=result.state;
 };
 for(let i=0;i<6;i++){
  act({action:'plant',bed:0,crop:'radish'});
  act({action:'plant',bed:1,crop:'marigold'});
  now+=5*3600000;
  for(const bed of [0,1])act({action:'harvest',bed});
  if(i<5)act({action:'submit-request'});
  now+=20*3600000;
 }
 await page.addInitScript(s=>{
  if(localStorage.getItem('ih2:workshop:v2'))return;
  localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:20,y:37}}));
 },save);
 const show=()=>page.evaluate(()=>{
  const garden=(window as any).__pilot?.metrics().visual?.garden;
  return [garden?.blooms,garden?.bee,garden?.welcomeTexture];
 });
 await page.goto('/');
 await expect.poll(show).toEqual([5,false,'garden-welcome-collecting']);
 await page.locator('#interact').click();
 const send=page.locator('[data-garden-action=submit-request]');
 await expect(page.locator('.garden-request-progress')).toContainText('5/6');
 await send.click();
 await expect(send).toBeDisabled();
 const full=[6,true,'garden-welcome-open'];
 await expect.poll(show).toEqual(full);
 await close(page);
 const after=(await state(page)).garden;
 expect(after.requests).toBe(6);
 expect(after.produce).toEqual({radish:0,marigold:0});
 await page.reload();
 await expect.poll(show).toEqual(full);
 expect((await state(page)).garden).toEqual(after);
});
