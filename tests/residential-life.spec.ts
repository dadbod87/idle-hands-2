import{test,expect,type Page}from'@playwright/test';
import{mkdirSync,writeFileSync}from'node:fs';
import{RESIDENTIAL_ASSETS,homeExteriorForPlot}from'../src/art/residential.ts';
import{PARCELS,frontForPlot}from'../src/game/neighborhood.ts';
import{revealPlace}from'./helpers/places.ts';
const out='test-results/browser',base=process.env.IH2_NEIGHBORHOOD_URL??'http://127.0.0.1:4196',wait=process.env.CI?40000:25000;
const visual=(p:Page)=>p.evaluate(()=>(window as any).__pilot.metrics().visual.neighborhood),feet=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
const holdings=(p:Page)=>p.evaluate(()=>{const s=(window as any).__pilot.workshop();return{inventory:s.inventory,owned:s.owned,placements:s.placements,job:s.job,stats:s.stats,bridgeKits:s.bridgeKits};});
async function choose(p:Page,id:string){await p.locator('#places').click();await(await revealPlace(p,'[data-destination="'+id+'"]')).click();}
async function room(p:Page,name:string){await expect.poll(async()=>(await feet(p)).room,{timeout:wait}).toBe(name);await expect.poll(async()=>(await feet(p)).locked).toBe(false);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().visual.home.room)).toBe(name);}
async function inspect(p:Page,id:string){await choose(p,id);await expect.poll(async()=>(await feet(p)).walking,{timeout:wait}).toBe(false);await expect.poll(async()=>(await feet(p)).nearby).toBe(id);await p.locator('#interact').click();}
async function boot(p:Page,phase='day'){
 await p.goto(base+'/?town=1&sky-study=1&phase='+phase+'&weather=clear');
 await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 const login=p.getByRole('button',{name:'Visitor',exact:true});await expect.poll(async()=>await login.isVisible()||await p.evaluate(()=>(window as any).__pilot.town()?.playerId==='town-visitor')).toBe(true);if(await login.isVisible())await login.click();
 await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.town()?.playerId)).toBe('town-visitor');
 const current=(await feet(p)).room;if(current.startsWith('home')){await inspect(p,'home-door');await room(p,'neighborhood');}else if(current==='square'){await choose(p,'residential-gate');await room(p,'neighborhood');}
 if((await visual(p)).districtId!=='1'){await inspect(p,'neighborhood-directory');await p.locator('[data-neighborhood-enter="1"]').click();await room(p,'neighborhood');}
 await expect.poll(async()=>(await visual(p)).sites.filter((s:any)=>s.plotId).length).toBe(24);
}
test('original residential illustrations: three starter/expanded identities and cosmetic textures decode at authored bounds',async({page})=>{
 mkdirSync(out,{recursive:true});await page.setViewportSize({width:1440,height:900});const entries=[{id:'home-starter-exterior',path:'homes/home-starter-exterior.svg',width:208,height:248},{id:'home-expanded-exterior',path:'homes/home-expanded-exterior.svg',width:208,height:248},...RESIDENTIAL_ASSETS.map(a=>({...a,path:'residential/'+a.file}))];
 await page.setContent('<style>body{background:#ece1cb;color:#343c36;font:16px Georgia}main{display:flex;flex-wrap:wrap;gap:16px}figure{margin:0;padding:16px;background:#afbb98;border:2px solid #343c36;border-radius:8px;width:208px}img{display:block;margin:auto}figcaption{text-align:center;margin-top:8px}</style><h1>Original residential artwork · render check</h1><main>'+entries.map(a=>'<figure><img data-art="'+a.id+'" src="'+base+'/art/'+a.path+'" width="'+a.width+'" height="'+a.height+'"><figcaption>'+a.id+'</figcaption></figure>').join('')+'</main>');
 for(const a of entries){await expect.poll(()=>page.locator('[data-art="'+a.id+'"]').evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true);expect(await page.locator('[data-art="'+a.id+'"]').evaluate((e:HTMLImageElement)=>({w:e.naturalWidth,h:e.naturalHeight}))).toEqual({w:a.width,h:a.height});}
 await page.screenshot({path:out+'/residential-family-gallery.png',fullPage:true});
});
test('actual residential street: native visits preserve identity while occupied smoke, windows and reduced/hidden/culling remain cosmetic',async({browser})=>{
 test.setTimeout(process.env.CI?240000:120000);mkdirSync(out,{recursive:true});const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'}),p=await c.newPage(),errors:string[]=[],commands:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().endsWith('/api/town/command'))commands.push(r.postDataJSON().kind);});
 try{
  await boot(p);const before=await holdings(p),initial=await visual(p);expect(initial.life.gardenLights).toBe(0);expect(initial.life.allocated).toBe(72);expect(new Set(initial.sites.map((s:any)=>s.texture)).size).toBe(6);
  const expectedWindows=[];for(const site of initial.sites){const meta=homeExteriorForPlot(site.plotId,Number(site.plotId)%3===0?2:1),parcel=PARCELS[site.slot-1];expect(site.texture).toBe(meta.id);expect(site.bounds.width).toBe(208);expect(site.bounds.height).toBe(248);for(const w of meta.lightingWindows)expectedWindows.push({...w,x:parcel.foot.x*32-104+w.x,y:parcel.foot.y*32-240+w.y});}expect(initial.windows).toEqual(expectedWindows);
  await expect.poll(async()=>(await visual(p)).life.puffs.filter((x:any)=>x.visible&&x.alpha>0).length).toBeGreaterThan(0);const poses:Array<Array<{visible:boolean;alpha:number;y:number}>>=[];for(let i=0;i<6;i++){poses.push((await visual(p)).life.puffs);await p.waitForTimeout(200);}expect(poses.some((sample:any[])=>sample.some((x:any,i:number)=>x.visible&&x.y!==poses[0][i].y))).toBe(true);expect(poses.every((sample:any[])=>sample.every((x:any)=>x.alpha>=0&&x.alpha<=.180001&&(!x.visible?x.alpha===0:true)))).toBe(true);expect(poses[0].filter((x:any)=>x.visible).length).toBeLessThan(72);expect((await visual(p)).life.generation).toBe(initial.life.generation);await p.screenshot({path:out+'/residential-desktop-street.png'});
  await p.locator('#bag').click();await p.getByRole('button',{name:'Close panel'}).click();await p.locator('#journal').click();await p.getByRole('button',{name:'Close panel'}).click();expect((await visual(p)).life.generation).toBe(initial.life.generation);
  await p.emulateMedia({reducedMotion:'reduce'});await expect.poll(async()=>(await visual(p)).life.puffs.every((x:any)=>!x.visible&&x.alpha===0&&x.y===x.anchorY)).toBe(true);await p.screenshot({path:out+'/residential-reduced-still.png'});await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});expect((await visual(p)).life.puffs.every((x:any)=>!x.visible&&x.alpha===0)).toBe(true);await p.evaluate(()=>{delete(document as any).hidden;document.dispatchEvent(new Event('visibilitychange'));});await expect.poll(async()=>(await visual(p)).life.puffs.some((x:any)=>x.visible&&x.alpha>0)).toBe(true);
  // Cosmetic smoke resumes before the shared-town visibility refresh confirms position.
  await expect.poll(async()=>(await feet(p)).locked).toBe(false);
  await p.setViewportSize({width:360,height:640});for(const id of ['3','6','9']){await choose(p,'home-site-'+id);await room(p,'home-expanded');expect((await visual(p)).life).toBeNull();await inspect(p,'home-door');await room(p,'neighborhood');expect((await feet(p)).position).toEqual(frontForPlot(id).position);expect((await visual(p)).life.allocated).toBe(72);await p.screenshot({path:out+'/residential-phone-door-'+id+'.png'});}
  await inspect(p,'neighborhood-directory');
  await p.getByText('Take a garden walk',{exact:true}).click();
  const stops=p.locator('[data-garden-walk]');
  await expect(stops).toHaveCount(3);
  await expect(p.locator('[data-neighborhood-enter="2"]')).toContainText('1 home');
  await p.locator('.housing-fences').scrollIntoViewIfNeeded();
  await p.locator('.housing-fences').screenshot({path:out+'/residential-garden-walk.png'});
  const visits=commands.filter(kind=>kind==='enter-home').length;
  await p.locator('[data-garden-walk="2"]').click();
  await expect.poll(async()=>(await feet(p)).nearby,{timeout:wait}).toBe('home-site-2');
  await expect.poll(async()=>(await feet(p)).walking).toBe(false);
  expect((await feet(p)).room).toBe('neighborhood');
  expect(commands.filter(kind=>kind==='enter-home')).toHaveLength(visits);
  await boot(p,'night');await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().climate.lampStrength)).toBe(1);expect((await visual(p)).windows).toEqual(expectedWindows);
  await expect.poll(async()=>(await visual(p)).life.gardenLights).toBeGreaterThan(0);
  const frame=(await visual(p)).life.gardenFrame;
  await expect.poll(async()=>(await visual(p)).life.gardenFrame).toBeGreaterThan(frame);
  await p.screenshot({path:out+'/residential-phone-night.png'});
  await p.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(async()=>(await visual(p)).life.gardenLights).toBe(0);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await expect.poll(async()=>(await visual(p)).life.gardenLights).toBeGreaterThan(0);
  await p.setViewportSize({width:844,height:390});await p.evaluate(()=>document.documentElement.style.fontSize='200%');await p.locator('#places').click();expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(p.getByRole('button',{name:'Close panel'})).toBeVisible();await p.screenshot({path:out+'/residential-short200-places.png'});expect(await holdings(p)).toEqual(before);expect(errors).toEqual([]);expect(commands.every(kind=>['enter-neighborhood','enter-home'].includes(kind))).toBe(true);
  writeFileSync(out+'/residential-life-proof.json',JSON.stringify({disclosure:'Actual dedicated fictional neighborhood HTTP/SQL/SSE population:25historically earned homes, no grants/interception/stock/position/production-clock injection during native visits. Appearance-only day/night URL and synthetic document.hidden getter are declared presentation fixtures. Chrome desktop/viewport emulation, not physical phone/Safari/full accessibility/cloud capacity.',url:base,allocatedPuffs:72,threeFamiliesBothTiers:true,originalDoorFeetPreserved:true,reducedAndSyntheticHiddenSuppressed:true,offscreenSuppressed:true,unchangedProjectionGenerationOnIdleAndMenus:true,allWindowsMatchAuthoredFamily:true,commands,errors},null,2)+'\n');
 }finally{await c.close();}
});
