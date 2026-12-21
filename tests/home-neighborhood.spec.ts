import {createWorkshop} from "../src/game/live-workshop.ts";
import{test,expect,type Page,type Locator}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';import{revealPlace}from'./helpers/places.ts';import{PARCELS,frontForPlot}from'../src/game/neighborhood.ts';import{TOWN_SCHEMA}from'../src/game/protocol-version.ts';
const out='test-results/browser',base=process.env.IH2_NEIGHBORHOOD_URL??'http://127.0.0.1:4196',feet=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot()),town=(p:Page)=>p.evaluate(()=>(window as any).__pilot.town()),visual=(p:Page)=>p.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood),wait=process.env.CI?40000:25000;
async function press(p:Page,l:Locator,touch=false){if(touch)await l.tap();else await l.click();}
async function ready(p:Page,name:string){await p.goto(base+'/?town=1');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await p.getByRole('button',{name,exact:true}).click();await expect(p.getByRole('dialog')).toBeHidden();}
async function choose(p:Page,id:string,touch=false){await press(p,p.locator('#places'),touch);await press(p,await revealPlace(p,'[data-destination="'+id+'"]'),touch);}
async function at(p:Page,id:string,touch=false){await choose(p,id,touch);await expect.poll(async()=>(await feet(p)).walking,{timeout:wait}).toBe(false);await expect.poll(async()=>(await feet(p)).nearby).toBe(id);await press(p,p.locator('#interact'),touch);}
async function room(p:Page,name:string){await expect.poll(async()=>(await feet(p)).room,{timeout:wait}).toBe(name);await expect.poll(async()=>(await feet(p)).locked).toBe(false);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().visual?.home?.room)).toBe(name);if(name==='neighborhood')await expect.poll(async()=>(await visual(p))?.sites?.length).toBe(24);}
async function outside(p:Page,id:string,touch=false){await at(p,'home-door',touch);await room(p,'neighborhood');expect((await feet(p)).position).toEqual(frontForPlot(id).position);await expect.poll(async()=>{const r=await p.request.get(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA}});expect(r.ok()).toBe(true);return(await r.json()).snapshot.position;}).toEqual({room:'neighborhood',...frontForPlot(id)});}

test('addressed homes: actual owner/phone visitor, direct door, exact exit and reload preserve one home',async({browser})=>{
 test.setTimeout(process.env.CI?240000:120000);mkdirSync(out,{recursive:true});const a=await browser.newContext({viewport:{width:1440,height:900}}),b=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),owner=await a.newPage(),visitor=await b.newPage(),errors:string[]=[],commands:string[]=[];for(const p of[owner,visitor]){p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().endsWith('/api/town/command'))commands.push(r.postDataJSON().kind);});}
 try{
  await ready(owner,'Avery · test neighbor');const initial=await town(owner);expect(initial.plots).toHaveLength(25);await at(owner,'plot');await expect(owner.locator('.town-plot:visible')).toHaveCount(1);await expect(owner.locator('[data-registry-records]')).not.toHaveAttribute('open','');await owner.screenshot({path:out+'/neighborhood-registry-desktop.png'});await owner.locator('[data-registry-records] summary').focus();await owner.keyboard.press('Enter');await expect(owner.locator('.town-plot:visible')).toHaveCount(25);await owner.getByRole('button',{name:'Close panel'}).click();await choose(owner,'residential-gate');await room(owner,'neighborhood');expect((await visual(owner)).districtId).toBe('1');await expect.poll(async()=>(await visual(owner)).sites.length).toBe(24);expect((await visual(owner)).sites.every((s:any)=>s.plotId)).toBe(true);await owner.locator('#places').click();await expect(owner.locator('[data-destination]')).toHaveCount(26);await expect(owner.locator('.places-primary [data-destination]')).toHaveCount(3);await expect(owner.locator('[data-places-group]')).toHaveCount(4);await owner.screenshot({path:out+'/neighborhood-desktop-places.png'});await owner.getByRole('button',{name:'Close panel'}).click();
  await choose(owner,'home-site-1');await room(owner,'home');expect((await town(owner)).position).toMatchObject({homePlotId:'1',districtId:'1'});await owner.screenshot({path:out+'/neighborhood-owner-interior.png'});
  await ready(visitor,'Visitor');const guestInitial=await town(visitor);expect(guestInitial.workshop.owned.planter).toBe(0);await at(visitor,'plot',true);await expect(visitor.locator('.town-plot:visible')).toHaveCount(0);await expect(visitor.locator('[data-housing-review]')).toBeEnabled(); /* Free review remains available with no kits; confirmation enforces affordability. */await visitor.screenshot({path:out+'/neighborhood-registry-phone.png'});await visitor.getByRole('button',{name:'Close panel'}).tap();await choose(visitor,'residential-gate',true);await room(visitor,'neighborhood');await choose(visitor,'home-site-1',true);await room(visitor,'home');expect((await town(visitor)).position).toMatchObject({homePlotId:'1',districtId:'1'});await visitor.locator('#bag').tap();await visitor.getByRole('button',{name:'Inspect or arrange a house',exact:true}).tap();await expect(visitor.locator('#panel-title')).toHaveText('Visiting');await expect(visitor.getByRole('dialog')).toContainText('only the owner');await expect(visitor.locator('[data-home-place]')).toHaveCount(0);await visitor.screenshot({path:out+'/neighborhood-phone-visiting.png'});await visitor.getByRole('button',{name:'Close panel'}).tap();
  await outside(owner,'1');await owner.screenshot({path:out+'/neighborhood-desktop-doorstep.png'});const parcel=PARCELS[0],screen=await owner.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x:parcel.foot.x-.5,y:parcel.foot.y-.6}),canvas=(await owner.locator('canvas').boundingBox())!;expect(screen.x).toBeGreaterThan(0);expect(screen.y).toBeGreaterThan(0);await owner.mouse.click(canvas.x+screen.x,canvas.y+screen.y);await room(owner,'home');expect((await town(owner)).position.homePlotId).toBe('1');await owner.reload();await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await room(owner,'home');expect((await town(owner)).position.districtId).toBe('1');await outside(owner,'1');await outside(visitor,'1',true);await visitor.screenshot({path:out+'/neighborhood-phone-doorstep.png'});
  const after=await town(owner);expect(after.workshop.inventory).toEqual(initial.workshop.inventory);expect(after.workshop.owned).toEqual(initial.workshop.owned);expect(after.plot).toEqual(initial.plot);expect(after.workshop.job).toEqual(initial.workshop.job);expect((await town(visitor)).workshop.owned).toEqual(guestInitial.workshop.owned);expect(commands.every(c=>['enter-neighborhood','enter-home'].includes(c))).toBe(true);expect(errors).toEqual([]);
  writeFileSync(out+'/neighborhood-native-visits.json',JSON.stringify({disclosure:'Dedicated fictional neighborhood HTTP/SQL/SSE with25fictional historical earned homes and one ordinary guest. Population uses legal pure crafting at declared past clocks/proximity and validated stored fixture state; native test uses no API interception, position, stock or time injection. Separate from protected practice and original16resident testbackend. Chrome desktop/touch emulation, not physical devices.',url:base,fixtureBackend:base==='http://localhost:4176'?'ih2_neighborhood_tour':'ih2_neighborhood_browser',plot:'1',sameStreetEntrance:true,directDoorReentry:true,exitAndReloadSameDoor:true,ownerAndVisitorHoldingsPreserved:true,onlyEntryCommands:commands,errors},null,2)+'\n');
 }finally{await a.close();await b.close();}
});

test('phone later block: own address, cross-block directory, expanded neighbor and responsive street menu',async({browser,browserName})=>{
 const tab=browserName==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
 test.setTimeout(process.env.CI?240000:120000);mkdirSync(out,{recursive:true});const c=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));try{
  await ready(p,'Lane · test neighbor');const initial=await town(p);expect(initial.plot.id).toBe('25');await choose(p,'residential-gate',true);await room(p,'neighborhood');expect((await visual(p)).districtId).toBe('2');expect((await visual(p)).sites.filter((s:any)=>s.plotId)).toHaveLength(1);expect((await visual(p)).sites.filter((s:any)=>s.texture==='future-home-site')).toHaveLength(23);await p.screenshot({path:out+'/neighborhood-phone-later-block.png'});await choose(p,'home-site-1',true);await room(p,'home');expect((await town(p)).position).toMatchObject({homePlotId:'25',districtId:'2'});await outside(p,'25',true);
  await at(p,'neighborhood-directory',true);await expect(p.locator('[data-neighborhood-enter]')).toHaveCount(2);await p.locator('[data-neighborhood-enter="1"]').tap();await room(p,'neighborhood');expect((await visual(p)).districtId).toBe('1');await choose(p,'home-site-24',true);await room(p,'home-expanded');expect((await town(p)).position).toMatchObject({homePlotId:'24',districtId:'1'});await p.screenshot({path:out+'/neighborhood-phone-expanded-visit.png'});await outside(p,'24',true);await p.screenshot({path:out+'/neighborhood-phone-larkspur.png'});
  const layouts=[];for(const shape of[{name:'narrow',width:320,height:640,text:100},{name:'short200',width:844,height:390,text:200},{name:'narrow200',width:320,height:640,text:200}]){await p.setViewportSize({width:shape.width,height:shape.height});await p.evaluate(n=>document.documentElement.style.fontSize=n+'%',shape.text);await p.locator('#places').tap();await expect(p.locator('[data-destination]')).toHaveCount(26);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await p.getByRole('button',{name:'Close panel'}).focus();
   await p.keyboard.press(tab);
   await expect(p.getByRole('searchbox',{name:'Find a place'})).toBeFocused();
   await p.keyboard.press(tab);
   const focused=p.locator('[data-destination=neighborhood-directory]');
   await expect(focused).toBeFocused();const box=(await focused.boundingBox())!,head=(await p.locator('.dialog-head').boundingBox())!;expect(box.y).toBeGreaterThanOrEqual(head.y+head.height);expect(box.y+box.height).toBeLessThanOrEqual(shape.height);expect(box.height).toBeGreaterThanOrEqual(44);await p.screenshot({path:out+'/neighborhood-menu-'+shape.name+'.png'});layouts.push({shape,focused:box,header:head});await p.getByRole('button',{name:'Close panel'}).tap();}
  expect((await town(p)).workshop.inventory).toEqual(initial.workshop.inventory);expect((await town(p)).workshop.owned).toEqual(initial.workshop.owned);expect((await town(p)).plot).toEqual(initial.plot);expect(errors).toEqual([]);writeFileSync(out+'/neighborhood-later-block.json',JSON.stringify({disclosure:'Same dedicated populated fictional SQLfixture, actual phone-emulated native travel/entry/exit/reload and text/viewport changes only. No intercepted API or injected state during test.',url:base,fixtureBackend:base==='http://localhost:4176'?'ih2_neighborhood_tour':'ih2_neighborhood_browser',ownPlot:'25',ownBlock:'2',neighbor:'24',neighborExpanded:true,vacantSites23:true,layouts,errors},null,2)+'\n');
 }finally{await c.close();}
});

test('phone browser-only gate offers shared practice without importing or overwriting local progress',async({browser})=>{
 const c=await browser.newContext({viewport:{width:360,height:640},hasTouch:true}),p=await c.newPage(),commands:string[]=[],errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().endsWith('/api/town/command'))commands.push(r.postData()??'');});try{await p.goto(base+'/');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await at(p,'timber',true);await p.locator('[data-collect]').tap();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.workshop().inventory.timber)).toBe(6);await p.getByRole('button',{name:'Close panel'}).tap();await at(p,'plot',true);await expect(p.getByRole('dialog')).toContainText('upgrade a house');await expect(p.locator('[data-open-town]')).toBeVisible();await p.getByRole('button',{name:'Close panel'}).tap();await at(p,'residential-gate',true);await expect(p.getByRole('dialog')).toContainText('Your browser-only workshop stays saved');const saved=await p.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));expect(saved).not.toBeNull();await p.screenshot({path:out+'/neighborhood-local-to-shared.png'});await p.locator('[data-open-town]').tap();await expect(p).toHaveURL(/town=1/);await p.getByRole('button',{name:'Visitor',exact:true}).tap();await expect.poll(async()=>(await town(p))?.playerId).toBe('town-visitor');expect((await town(p)).workshop.inventory.timber).toBe(0);expect(await p.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(saved);expect(commands).toEqual([]);expect(errors).toEqual([]);writeFileSync(out+'/neighborhood-local-mode-proof.json',JSON.stringify({disclosure:'Fresh ordinary local native timber gathering6; explicit mode navigation and choosing existing fictional Visitor in dedicated neighborhood SQLfixture. No state/API/clock/position injection, no protected identity. Local save bytes retained; no town command/import.',localTimber:6,sharedTimber:0,localSaveUnchanged:true,commands,errors},null,2)+'\n');}finally{await c.close();}
});


test('housing construction is legible in the street and Places without granting a visit',async({browser,baseURL},info)=>{
 for(const shape of [
  {name:'owner-desktop',width:1440,height:900,touch:false,owner:true},
  {name:'visitor-phone',width:320,height:640,touch:true,owner:false},
 ]){
  const context=await browser.newContext({viewport:shape,hasTouch:shape.touch});
  const page=await context.newPage();
  const identity=shape.owner?{id:'fixture-builder',name:'Cedar'}:{id:'fixture-visitor',name:'Alder'};
  const position={room:'neighborhood',...frontForPlot('1')};
  const workshop=createWorkshop(Date.now());
  let stage='building',authorized=false;
  const commands:unknown[]=[];
  const snapshot=()=>({playerId:identity.id,name:identity.name,position,workshop,
   housingSites:[{plotId:'1',ownerId:'fixture-builder',ownerName:'Cedar',phase:stage}],
   plot:null,plots:[],quest:{contentVersion:1,awarded:[]},
   bridge:{contributed:0,target:3,restored:false},seasonKey:'2026-12-02',scores:[],serverTime:Date.now()});
  await page.addInitScript(()=>{
   Object.defineProperty(window,'EventSource',{value:class extends EventTarget{
    readyState=1;
    close(){this.readyState=2;}
   }});
  });
  await page.route('**/api/town/**',async route=>{
   const endpoint=new URL(route.request().url()).pathname.split('/').at(-1);
   if(endpoint==='fixtures')return route.fulfill({json:{fixtures:[identity]}});
   if(endpoint==='login'){authorized=true;return route.fulfill({json:{snapshot:snapshot()}});}
   if(endpoint==='snapshot')return authorized?route.fulfill({json:{snapshot:snapshot()}}):route.fulfill({status:401});
   if(endpoint==='command')commands.push(route.request().postDataJSON());
   return route.fulfill({status:404});
  });
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  try{
   await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
   await press(page,button(identity.name),shape.touch);
   await room(page,'neighborhood');
   const label=async()=>(await visual(page)).sites.find((site:{slot:number})=>site.slot===1).label;
   await expect.poll(label).toContain('Builders at work');
   if(shape.touch){
    const plaque=page.locator('#location');
    await expect(plaque).toHaveText(/Neighborhood 1/);
    expect((await plaque.boundingBox())!.height).toBeLessThan(38);
   }
   await page.locator('canvas').screenshot({path:info.outputPath(shape.name+'-building.png')});
   await press(page,button('Places'),shape.touch);
   const search=page.getByRole('searchbox',{name:'Find a place'});
   await search.fill('Cedar');
   await expect(button('Walk to 1 Clover Court · Cedar · Builders at work →')).toBeVisible();
   await press(page,button('Close panel'),shape.touch);
   await press(page,page.locator('#interact'),shape.touch);
   const dialog=page.getByRole('dialog');
   await expect(dialog).toContainText('Visits open after the owner collects the keys.');
   const registry=button('Walk to Housing Registry');
   if(shape.owner)await expect(registry).toBeVisible();else await expect(registry).toHaveCount(0);
   stage='ready';
   await page.reload();
   await room(page,'neighborhood');
   await expect.poll(label).toContain('Ready for the owner');
   await page.locator('canvas').screenshot({path:info.outputPath(shape.name+'-ready.png')});
   await press(page,page.locator('#interact'),shape.touch);
   await expect(dialog).toContainText('Ready for the owner · Cedar');
   await expect(dialog).toContainText('Visits open after they collect the keys.');
   expect(commands).toEqual([]);
   expect((await feet(page)).room).toBe('neighborhood');
  }finally{await context.close();}
 }
});

test('saved home visits search 25 addresses and still use the real street and door',async({browser},info)=>{
 test.setTimeout(150_000);
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [visitor,neighbor]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const commands:string[]=[],errors:string[]=[];
 visitor.on('request',request=>{if(request.url().endsWith('/api/town/command'))commands.push(request.postDataJSON().kind);});
 for(const page of [visitor,neighbor])page.on('pageerror',error=>errors.push(error.message));
 const saved=(page:Page)=>page.getByRole('region',{name:'Saved homes',exact:true});
 const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const records=(page:Page)=>page.locator('[data-registry-records]');
 async function openRegistry(page:Page,touch=false){
  // Earlier cases use the same fictional residents and keep their confirmed doorsteps.
  if((await feet(page)).room.startsWith('home')){
   await at(page,'home-door',touch);
   await room(page,'neighborhood');
  }
  if((await feet(page)).room==='neighborhood'){
   await at(page,'neighborhood-exit',touch);
   await expect.poll(async()=>(await feet(page)).room,{timeout:wait}).toBe('square');
  }
  await at(page,'plot',touch);
 }
 try{
  await ready(visitor,'Visitor');
  await openRegistry(visitor,true);
  const first=await town(visitor);
  expect(first.plots).toHaveLength(25);
  await records(visitor).locator('summary').tap();
  const search=visitor.getByRole('searchbox',{name:'Find a home'});
  const sameName='Blair · test neighbor';
  const addresses=['5 Birch Bend · neighborhood 1','2 Larkspur Lane · neighborhood 1'];
  await search.fill('blair');
  await expect(records(visitor).getByRole('status')).toHaveText('2 homes found.');
  for(const address of addresses){
   const save=button(visitor,'Save '+sameName+'’s home at '+address);
   await save.tap();
   await expect(saved(visitor).getByRole('button',{name:'Visit '+sameName+' at '+address,exact:true})).toBeVisible();
  }
  await saved(visitor).scrollIntoViewIfNeeded();
  await visitor.screenshot({path:info.outputPath('phone-saved-homes-matching-names.png')});
  for(const address of addresses){
   await button(visitor,'Remove '+sameName+'’s home at '+address+' from saved homes').tap();
   await expect(visitor.getByText('Removed '+sameName+'’s home at '+address+' from saved homes.',{exact:true})).toBeVisible();
  }
  await expect(saved(visitor)).toBeHidden();
  await expect(records(visitor).locator('summary')).toBeFocused();
  await search.fill('no such street');
  await expect(records(visitor).getByRole('status')).toHaveText('No homes match.');
  await search.fill('lane clover');
  await expect(records(visitor).getByRole('status')).toHaveText('1 home found.');
  await expect(records(visitor).locator('.housing-record-row:visible')).toHaveCount(1);
  const lane=button(visitor,'Save Lane · test neighbor’s home');
  await lane.tap();
  await expect(lane).toHaveAttribute('aria-pressed','true');
  await expect(saved(visitor).getByRole('button',{name:'Visit Lane · test neighbor'})).toBeVisible();
  expect(commands).toEqual([]);
  await saved(visitor).scrollIntoViewIfNeeded();
  await visitor.screenshot({path:info.outputPath('phone-saved-home-visit.png')});
  await visitor.reload();
  await at(visitor,'plot',true);
  await expect(saved(visitor)).toBeVisible();
  await button(visitor,'Remove Lane · test neighbor’s home from saved homes').tap();
  await expect(saved(visitor)).toBeHidden();
  await expect(records(visitor).locator('summary')).toBeFocused();
  await records(visitor).locator('summary').tap();
  await search.fill('lane clover');
  await lane.tap();

  for(const name of ['Morgan','Robin']){
   await search.fill(name);
   await button(visitor,'Save '+name+' · test neighbor’s home').tap();
  }
  await search.fill('Jules');
  await button(visitor,'Save Jules · test neighbor’s home').tap();
  await expect(visitor.getByText('Three homes saved. Remove one to make room.',{exact:true})).toBeVisible();
  await expect(saved(visitor).getByRole('button',{name:/^Visit /})).toHaveCount(3);
  for(const name of ['Morgan','Robin']){
   await button(visitor,'Remove '+name+' · test neighbor’s home from saved homes').tap();
   await expect(visitor.getByText('Removed '+name+' · test neighbor’s home from saved homes.',{exact:true})).toBeVisible();
  }
  await visitor.evaluate(()=>document.documentElement.style.fontSize='200%');
  const quickVisit=saved(visitor).getByRole('button',{name:'Visit Lane · test neighbor'});
  await expect(quickVisit).toBeVisible();
  expect((await quickVisit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await saved(visitor).evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  expect(await visitor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await saved(visitor).scrollIntoViewIfNeeded();
  const caption=saved(visitor).locator('.housing-saved-row p');
  const remove=button(visitor,'Remove Lane · test neighbor’s home from saved homes');
  const header=visitor.locator('#panel .dialog-head');
  await expect(caption).toBeInViewport({ratio:.95});
  await expect(quickVisit).toBeInViewport({ratio:.95});
  await expect(remove).toBeInViewport({ratio:.95});
  expect((await caption.boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.y+(await header.boundingBox())!.height);
  expect((await remove.boundingBox())!.height).toBeLessThan(120);
  await visitor.screenshot({path:info.outputPath('phone-saved-home-large-text.png')});
  await visitor.evaluate(()=>document.documentElement.style.fontSize='100%');

  await ready(neighbor,'Avery · test neighbor');
  await openRegistry(neighbor);
  await expect(saved(neighbor)).toBeHidden();
  await records(neighbor).locator('summary').focus();
  await neighbor.keyboard.press('Enter');
  const desktopSearch=neighbor.getByRole('searchbox',{name:'Find a home'});
  await desktopSearch.fill('lane clover');
  await desktopSearch.press('Enter');
  await expect(button(neighbor,'Visit Lane · test neighbor')).toBeFocused();
  await desktopSearch.scrollIntoViewIfNeeded();
  await neighbor.screenshot({path:info.outputPath('desktop-find-neighbor-home.png')});

  await saved(visitor).getByRole('button',{name:'Visit Lane · test neighbor'}).tap();
  await room(visitor,'home');
  expect((await town(visitor)).position).toMatchObject({homePlotId:'25',districtId:'2'});
  const after=(await town(visitor)).workshop;
  for(const key of ['inventory','owned','bridgeKits','placements','job','stats'])
   expect(after[key],key).toEqual(first.workshop[key]);
  expect(commands).toEqual(['enter-neighborhood','enter-home']);
  await outside(visitor,'25',true);
  await at(visitor,'neighborhood-directory',true);
  await expect(saved(visitor).getByRole('button',{name:'Visit Lane · test neighbor'})).toBeVisible();
  await expect(visitor.locator('[data-neighborhood-enter]')).toHaveCount(2);
  await visitor.screenshot({path:info.outputPath('phone-neighborhood-saved-visit.png')});

  await button(neighbor,'Walk to your home').click();
  await room(neighbor,'home');
  expect((await town(neighbor)).position.homePlotId).toBe('1');
  await button(neighbor,'Bag').click();
  await button(neighbor,'Inspect or arrange a house').click();
  await neighbor.locator('[data-home-secondary] summary').click();
  await button(neighbor,'Home plans & yard').click();
  await records(neighbor).locator('summary').click();
  await desktopSearch.fill('lane clover');
  await button(neighbor,'Visit Lane · test neighbor').click();
  await expect.poll(async()=>(await town(neighbor)).position.homePlotId,{timeout:40000}).toBe('25');
  await room(neighbor,'home');
  expect((await town(neighbor)).plot.id).toBe('1');
  expect(errors).toEqual([]);
 }finally{await phone.close();await desktop.close();}
});
