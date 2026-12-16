import{test,expect,type Page}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';
import{worlds,TILE,FOOT_RADIUS}from'../src/game/world.ts';
const dir='test-results/browser';mkdirSync(dir,{recursive:true});
const snap=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
const visual=(p:Page)=>p.evaluate(()=>(window as any).__pilot.metrics().visual);
const workshop=(p:Page)=>p.evaluate(()=>{const s=(window as any).__pilot.workshop();return{inventory:s.inventory,owned:s.owned,placements:s.placements,job:s.job,garden:s.garden};});
async function garden(p:Page,weather='clear'){
 await p.goto('/?sky-study=1&phase=day&weather='+weather);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 await p.locator('#journal').click();await p.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).click();await p.getByRole('button',{name:'Walk to the beds',exact:true}).click();await expect(p.locator('#panel-title')).toHaveText('Your rented allotment',{timeout:process.env.CI?40000:20000});await p.getByRole('button',{name:'Close panel',exact:true}).click();await expect.poll(async()=>(await snap(p)).walking).toBe(false);
}
// A zoom can already equal its .75 clamp during an intermediate resize frame.
// Wait for real text mode and the camera/canvas to match the current DOM viewport;
// keep every original crop, target, collision and progress assertion below unchanged.
async function settledGardenViewport(p:Page){
 await expect.poll(()=>p.evaluate(()=>{
  const v=(window as any).__pilot.metrics().visual.camera,world=document.querySelector('.world-wrap')!.getBoundingClientRect(),canvas=document.querySelector('canvas')!.getBoundingClientRect();
  const textMode=parseFloat(getComputedStyle(document.documentElement).fontSize)>20;
  return document.querySelector('.shell')!.classList.contains('large-text')===textMode
   &&Math.abs(v.worldView.width*v.zoom-world.width)<1&&Math.abs(v.worldView.height*v.zoom-world.height)<1
   &&Math.abs(canvas.width-world.width)<1&&Math.abs(canvas.height-world.height)<1;
 })).toBe(true);
}
async function tapWorld(p:Page,x:number,y:number){const b=(await p.locator('canvas').boundingBox())!,point=await p.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x,y),{x,y});await p.touchscreen.tap(b.x+point.x,b.y+point.y);}
async function tapCaption(p:Page,target:string){const v=await visual(p),label=v.garden.labels.find((l:any)=>l.target===target),b=label.hitBounds;const x=b.x+b.width/2,y=target==='garden-desk'?b.y+b.height*.9:b.y+b.height/2;await tapWorld(p,x/TILE-.5,y/TILE-.5);}
function projected(r:{x:number;y:number;width:number;height:number},m:number[]){return{x:m[0]*r.x+m[2]*r.y+m[4],y:m[1]*r.x+m[3]*r.y+m[5],width:r.width*m[0],height:r.height*m[3]};}
test('actual allotment: readable three-bed framing, native phone targets, modal lock and direct exit preserve all progress',async({browser})=>{
 const c=await browser.newContext({viewport:{width:1440,height:900},hasTouch:true}),p=await c.newPage(),errors:string[]=[],api:string[]=[],records=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url());});
 try{await garden(p);const initial=await workshop(p);
  for(const shape of[{name:'desktop',width:1440,height:900,text:100},{name:'phone320',width:320,height:640,text:100},{name:'phone360',width:360,height:640,text:100},{name:'short200',width:844,height:390,text:200}]){
   await p.setViewportSize({width:shape.width,height:shape.height});await p.evaluate(n=>document.documentElement.style.fontSize=n+'%',shape.text);await settledGardenViewport(p);await expect.poll(async()=>{const v=await visual(p);const b=(await p.locator('.world-wrap').boundingBox())!;const z=Math.max(.75,Math.min(1,b.width/376,b.height/312));return Math.max(Math.abs(v.camera.zoom-z),Math.abs(v.camera.matrix[0]-z));}).toBeLessThan(.000001);
   const v=await visual(p),box=(await p.locator('canvas').boundingBox())!;expect(v.garden.bedFeet).toEqual([{x:176,y:352},{x:304,y:352},{x:432,y:352}]);expect(v.garden.bedTextures).toEqual(['garden-bed-empty','garden-bed-empty','garden-bed-empty']);expect(v.garden.labels.map((l:any)=>l.target)).toEqual(['garden-beds','garden-desk','garden-exit']);
   for(const foot of v.garden.bedFeet){const b=projected({x:foot.x-48,y:foot.y-96,width:96,height:112},v.camera.matrix);expect(b.x).toBeGreaterThanOrEqual(-1);expect(b.x+b.width).toBeLessThanOrEqual(box.width+1);expect(b.y).toBeGreaterThanOrEqual(-1);expect(b.y+b.height).toBeLessThanOrEqual(box.height+1);}
   for(const label of v.garden.labels){const b=projected(label.bounds,v.camera.matrix);expect(b.x,label.text+' left').toBeGreaterThanOrEqual(-1);expect(b.x+b.width,label.text+' right').toBeLessThanOrEqual(box.width+1);const hit=projected(label.hitBounds,v.camera.matrix);expect(hit.width).toBeGreaterThanOrEqual(44-.00001);expect(hit.height).toBeGreaterThanOrEqual(44-.00001);}
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await p.screenshot({path:dir+'/allotment-runtime-'+shape.name+'.png'});
   const before=await snap(p),cameraBefore=v.camera;await tapWorld(p,9,10.5);await expect(p.getByRole('dialog')).toBeVisible();await expect.poll(async()=>(await snap(p)).locked).toBe(true);await expect(p.locator('#panel-title')).toHaveText('Your rented allotment');const opened=await snap(p),cameraAtOpen=(await visual(p)).camera;expect(opened.nearby).toBe('garden-beds');expect(cameraAtOpen.zoom).toBe(cameraBefore.zoom);await p.keyboard.down('ArrowRight');await p.waitForTimeout(160);await p.keyboard.up('ArrowRight');expect((await snap(p)).position).toEqual(opened.position);expect((await visual(p)).camera).toEqual(cameraAtOpen);await p.getByRole('button',{name:'Close panel',exact:true}).click();expect((await visual(p)).camera.zoom).toBe(cameraBefore.zoom);records.push({shape,camera:v.camera,labels:v.garden.labels,approach:{from:before.position,to:opened.position}});
  }
  await p.evaluate(()=>document.documentElement.style.fontSize='100%');await p.setViewportSize({width:320,height:640});await settledGardenViewport(p);await expect.poll(async()=>{const v=await visual(p);return Math.max(Math.abs(v.camera.zoom-316/376),Math.abs(v.camera.matrix[0]-316/376));}).toBeLessThan(.000001);await p.locator('canvas').focus();await p.keyboard.down('ArrowUp');await p.waitForTimeout(1000);await p.keyboard.up('ArrowUp');
  const collisionFeet=await snap(p),edge=(worlds.garden.blocked[1][1]+worlds.garden.blocked[1][3])*TILE,footY=(collisionFeet.position.y+.5)*TILE;
  expect(footY).toBeGreaterThanOrEqual(edge+FOOT_RADIUS*TILE-.00001);expect(footY).toBeLessThan(edge+FOOT_RADIUS*TILE+3.3);const renderedEdge=(await visual(p)).garden.bedFeet[1].y;expect(renderedEdge).toBe(edge);await p.screenshot({path:dir+'/allotment-actual-collision-edge.png'});
  await tapCaption(p,'garden-beds');await expect(p.getByRole('dialog')).toBeVisible();await expect(p.locator('#panel-title')).toHaveText('Your rented allotment');await p.getByRole('button',{name:'Close panel',exact:true}).click();
  const desk=worlds.garden.stops.find(s=>s.id==='garden-desk')!,remote=await snap(p);expect(Math.hypot(remote.position.x-desk.point.x,remote.position.y-desk.point.y)).toBeGreaterThan(1.25);
  await p.evaluate(()=>{(window as any).__gardenCaptionArrival=null;const dialog=document.querySelector('dialog')!,watch=new MutationObserver(()=>{if(dialog.open){(window as any).__gardenCaptionArrival=(window as any).__pilot.snapshot();watch.disconnect();}});watch.observe(dialog,{attributes:true,attributeFilter:['open']});});
  await tapCaption(p,'garden-desk');await expect(p.getByRole('dialog')).toBeVisible();await expect.poll(()=>p.evaluate(()=>(window as any).__gardenCaptionArrival)).not.toBeNull();const captionArrival=await p.evaluate(()=>(window as any).__gardenCaptionArrival);expect(captionArrival.locked).toBe(true);expect(Math.hypot(captionArrival.position.x-desk.point.x,captionArrival.position.y-desk.point.y)).toBeLessThanOrEqual(1.25);await expect(p.locator('#panel-title')).toHaveText('Allotment attendant');await p.getByRole('button',{name:'Close panel',exact:true}).click();
  // At the attendant the camera has followed us left. The caption and
  // its touch target must still agree after the pan.
  await expect.poll(async()=>{
   const view=await visual(p),bed=view.garden.labels.find((l:any)=>l.target==='garden-beds');
   const text=projected(bed.bounds,view.camera.matrix),hit=projected(bed.hitBounds,view.camera.matrix);
   const width=(await p.locator('canvas').boundingBox())!.width;
   return text.x>=0&&text.x+text.width<=width&&Math.abs(hit.x+hit.width/2-text.x-text.width/2)<1;
  }).toBe(true);
  await tapWorld(p,5,13.4);await expect(p.getByRole('dialog')).toBeVisible();await expect(p.locator('#panel-title')).toHaveText('Allotment attendant');await p.getByRole('button',{name:'Close panel',exact:true}).click();
  await tapWorld(p,9,16);await expect.poll(async()=>(await snap(p)).room).toBe('square');await expect.poll(async()=>(await visual(p)).camera.zoom).toBe(1);await expect.poll(async()=>(await snap(p)).walking).toBe(false);expect(await workshop(p)).toEqual(initial);
  await p.reload();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);expect((await snap(p)).room).toBe('square');expect((await visual(p)).camera.zoom).toBe(1);expect(await workshop(p)).toEqual(initial);await garden(p);await tapCaption(p,'garden-exit');await expect.poll(async()=>(await snap(p)).room).toBe('square');await expect.poll(async()=>(await visual(p)).camera.zoom).toBe(1);expect(await workshop(p)).toEqual(initial);expect(errors).toEqual([]);expect(api).toEqual([]);
  writeFileSync(dir+'/allotment-runtime-native.json',JSON.stringify({classification:'Actual local game and native touch-emulated travel/menus; cosmetic day/clear and DOM text-size fixtures only. No stock, clock, position, API or reply injection. No physical-phone or full accessibility claim.',records,collision:{feet:collisionFeet,modelEdge:edge,renderEdge:renderedEdge,footY},captionArrival,errors,api,progressUnchanged:true},null,2)+'\n');
 }finally{await c.close();}
});
async function rain(p:Page){return p.evaluate(()=>{const v=(window as any).__pilot.metrics(),node=document.querySelector<HTMLElement>('[data-weather-rain]')!,style=getComputedStyle(node),matrix=new DOMMatrixReadOnly(style.transform),lamp=new DOMMatrixReadOnly(getComputedStyle(document.querySelector('[data-weather-lamps]')!).transform);return{camera:v.visual.camera,fall:v.climate.precipitation.offset,enabled:v.climate.precipitation.enabled,translation:{x:matrix.e,y:matrix.f},lamp:[lamp.a,lamp.b,lamp.c,lamp.d,lamp.e,lamp.f],period:style.backgroundSize.split(' ').map(parseFloat),insets:[style.left,style.right,style.top,style.bottom].map(parseFloat),visibility:style.visibility};});}
function checkRain(r:any){const mod=(n:number,p:number)=>((n%p)+p)%p,nearPeriod=(n:number,p:number)=>Math.min(mod(n,p),p-mod(n,p));expect(r.enabled).toBe(true);expect(r.visibility).toBe('visible');const z=r.camera.zoom,m=r.camera.matrix;expect(r.period[0]).toBeCloseTo(192*z,3);expect(r.period[1]).toBeCloseTo(96*z,3);
 const x=m[0]*304+m[4],y=m[3]*352+m[5];expect(nearPeriod(x-(-192*z+r.translation.x)-304*z,r.period[0])).toBeLessThan(.001);expect(nearPeriod(y-(-192*z+r.translation.y)-(352-r.fall)*z,r.period[1])).toBeLessThan(.001);
 for(let i=0;i<6;i++)expect(r.lamp[i]).toBeCloseTo(m[i],3);for(const n of r.insets)expect(n).toBeCloseTo(-192*z,3);expect(-192*z+r.translation.x).toBeLessThanOrEqual(0);expect(192*z+r.translation.x).toBeGreaterThanOrEqual(0);expect(-192*z+r.translation.y).toBeLessThanOrEqual(0);expect(192*z+r.translation.y).toBeGreaterThanOrEqual(0);
}
test('actual scaled garden rain: both native movement axes and resize preserve world phase, coverage and reduced/hidden policy',async({browser})=>{
 const c=await browser.newContext({viewport:{width:320,height:640},hasTouch:true}),p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 try{await garden(p,'drizzle');const initial=await workshop(p);await expect.poll(async()=>(await rain(p)).enabled).toBe(true);const before=await rain(p);checkRain(before);await p.keyboard.down('ArrowRight');await p.waitForTimeout(350);await p.keyboard.up('ArrowRight');const afterX=await rain(p);checkRain(afterX);expect(Math.abs(afterX.camera.worldView.x-before.camera.worldView.x)).toBeGreaterThan(5);await p.screenshot({path:dir+'/allotment-rain-phone.png'});
  await p.setViewportSize({width:844,height:390});await settledGardenViewport(p);
  // Header/font metrics vary by host. Assert the exact authored312px framing
  // against the presented playfield, rather than an assumed266px CSS height.
  const shortHeight=(await p.locator('.world-wrap').boundingBox())!.height;
  expect(shortHeight).toBeGreaterThanOrEqual(390/2);
  expect((await rain(p)).camera.zoom).toBeCloseTo(shortHeight/312,3);
  // ResizeObserver sets camera.zoom before Phaser's next render aligns the DOM rain.
  // Inspect a presented frame, retaining every exact phase/period/coverage assertion.
  await p.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));const short=await rain(p);checkRain(short);await p.keyboard.down('ArrowUp');await p.waitForTimeout(350);await p.keyboard.up('ArrowUp');const afterY=await rain(p);checkRain(afterY);expect(Math.abs(afterY.camera.worldView.y-short.camera.worldView.y)).toBeGreaterThan(5);expect(afterY.fall).not.toBe(before.fall);await p.screenshot({path:dir+'/allotment-rain-short.png'});
  await p.emulateMedia({reducedMotion:'reduce'});await expect.poll(async()=>(await rain(p)).enabled).toBe(false);expect((await rain(p)).fall).toBe(0);expect((await rain(p)).visibility).toBe('hidden');await p.emulateMedia({reducedMotion:'no-preference'});await expect.poll(async()=>(await rain(p)).enabled).toBe(true);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect.poll(async()=>(await rain(p)).enabled).toBe(false);expect((await rain(p)).fall).toBe(0);expect(await workshop(p)).toEqual(initial);expect(errors).toEqual([]);
  writeFileSync(dir+'/allotment-rain-native.json',JSON.stringify({classification:'Actual local game native keyboard movement and resize, forced cosmetic drizzle; synthetic document.hidden and reduced-motion preference only. No progress/clock/API injection, no physical-device claim.',before,afterX,short,afterY,errors,progressUnchanged:true},null,2)+'\n');
 }finally{await c.close();}
});

test('the first town frame defers indoor garden files and the named walk waits for their first render',async({browser})=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 let release!:()=>void,held=false;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 try{
  const page=await context.newPage(),requests=new Set<string>(),errors:string[]=[];
  page.on('request',request=>requests.add(new URL(request.url()).pathname));
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({
   version:1,room:'square',position:{x:17,y:37},
  })));
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  expect(requests.has('/art/garden/garden-gate.svg')).toBe(true);
  expect(requests.has('/art/garden/garden-registry.svg')).toBe(true);
  expect([...requests].some(path=>path.startsWith('/art/allotment/')||path.startsWith('/art/travelers/garden-actions-')||
   /^\/art\/garden\/garden-(ground|bed|actions|radish|marigold)/.test(path))).toBe(false);
  await page.route('**/art/garden/garden-ground.svg',async route=>{
   held=true;
   await gate;
   await route.continue();
  });
  await page.locator('#journal').tap();
  await page.getByRole('button',{name:'Your allotment · crops, markers & quests',exact:true}).tap();
  await page.getByRole('button',{name:'Walk to the beds',exact:true}).tap();
  await expect.poll(()=>held,{timeout:8000}).toBe(true);
  await expect.poll(async()=>(await snap(page)).room).toBe('garden');
  await expect(page.getByRole('dialog')).toBeHidden();
  release();
  await expect(page.getByRole('heading',{name:'Your rented allotment',exact:true})).toBeVisible();
  await expect.poll(async()=>(await visual(page)).garden.bedTextures).toEqual(Array(3).fill('garden-bed-empty'));
  await page.unrouteAll({behavior:'wait'});
  for(const asset of [
   '/art/garden/garden-ground.svg','/art/travelers/garden-actions-devon.svg','/art/garden/garden-radish-ready.svg',
   '/art/garden/garden-marigold-ready.svg','/art/allotment/study-meadow-detail.svg',
  ])expect(requests.has(asset)).toBe(true);
  expect(requests.has('/art/travelers/garden-actions-aster.svg')).toBe(false);
  expect([...requests].some(path=>path.startsWith('/api/'))).toBe(false);
  expect(errors).toEqual([]);
 }finally{release();await context.close();}
});

test('the rose gate opens, reverses and reuses the garden approach without entering on its own',async({page})=>{
 const requests:string[]=[],errors:string[]=[];
 page.on('request',r=>requests.push(new URL(r.url()).pathname));
 page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({
  version:1,room:'square',position:{x:17,y:40},
 })));
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 const count=()=>requests.filter(url=>url==='/art/garden/garden-ground.svg').length;
 expect(count()).toBe(0);
 for(const key of ['ArrowUp','ArrowDown','ArrowUp']){
  const toward=key==='ArrowUp';
  await page.keyboard.down(key);
  try{
   await page.waitForFunction(up=>{
    const {y}=(window as any).__pilot.snapshot().position;
    return up?y<37.25:y>38.8;
   },toward,{timeout:5000});
  }finally{await page.keyboard.up(key);}
  await expect.poll(async()=>(await visual(page)).doorOpening).toBe(toward?1:0);
  expect((await snap(page)).room).toBe('square');
  await expect.poll(count).toBe(1);
  expect(requests).toContain('/art/allotment/study-meadow-detail.svg');
  expect(requests).not.toContain('/art/garden/garden-radish-ready.svg');
 }
 await page.getByRole('button',{name:'Enter your allotment',exact:true}).click();
 await expect.poll(async()=>(await snap(page)).room).toBe('garden');
 await expect.poll(async()=>(await visual(page)).garden?.bedTextures).toEqual(Array(3).fill('garden-bed-empty'));
 expect(count()).toBe(1);
 expect(errors).toEqual([]);
});

test('Stamp leaves the bed sign legible after entry and rotation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:14}}));
  for(const id of ['letter','follow'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
 });
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 for(const [width,height] of [[360,740],[667,375],[320,640],[1120,760]]){
  await page.setViewportSize({width,height});
  await settledGardenViewport(page);
  await expect.poll(async()=>{
   const v=await visual(page),mark=v.garden.labels.find((l:any)=>l.target==='garden-beds').hitBounds;
   return v.postMoth&&v.postPerch.x+15<mark.x;
  }).toBe(true);
 }
});

test('Stamp clears the bed sign mid-flight on the way to harvest',async({page},info)=>{
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'garden',position:{x:9,y:15.6}}));
  for(const id of ['letter','follow'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
 });
 await page.setViewportSize({width:360,height:740});
 await page.goto('/');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().visual?.postPerch);
 await settledGardenViewport(page);
 const flight=page.evaluate(async()=>{
  const samples=[];
  const end=performance.now()+1800;
  while(performance.now()<end){
   const v=(window as any).__pilot.metrics().visual;
   const b=v.garden.labels[0].bounds,p=v.postPerch;
   samples.push({x:p.x-b.x,y:p.y-b.y,w:b.width,h:b.height});
   await new Promise(requestAnimationFrame);
  }
  return samples;
 });
 await page.keyboard.down('ArrowUp');
 await page.waitForTimeout(470);
 await page.keyboard.up('ArrowUp');
 await page.screenshot({path:info.outputPath('stamp.png')});
 const samples=await flight;
 expect(samples.length).toBeGreaterThan(5);
 expect(samples.some(s=>s.y>s.h+15)).toBe(true);
 expect(samples.filter(s=>s.x>-15&&s.x<s.w+15&&s.y>-15&&s.y<s.h+15)).toEqual([]);
});
