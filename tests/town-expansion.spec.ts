import {test,expect,type Page} from '@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';import{revealPlace}from'./helpers/places.ts';
const dir='test-results/browser';mkdirSync(dir,{recursive:true});const state=(p:Page)=>p.evaluate(()=>(window as any).__pilot.snapshot());
async function ready(p:Page){await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);}
async function coverage(p:Page){await p.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));await expect.poll(()=>p.evaluate(()=>{const c=(window as any).__pilot.metrics().visual.camera,b=document.querySelector('canvas')!.getBoundingClientRect(),v=c.worldView;return Math.abs(v.width*c.zoom-b.width)<1&&Math.abs(v.height*c.zoom-b.height)<1&&v.x>=-.01&&v.y>=-.01&&v.x+v.width<=4096.01&&v.y+v.height<=3072.01;})).toBe(true);}
test('2K and 4K: authored ground covers the native viewport; direct eastbound travel, menu lock, southern loop and reload work',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:2560,height:1440});await page.goto('/?sky-study=1&phase=day&weather=clear');await ready(page);await coverage(page);
 const original=await page.evaluate(()=>(window as any).__pilot.workshop());await page.screenshot({path:dir+'/town-2k-square.png'});
 await page.setViewportSize({width:3840,height:2160});await coverage(page);await page.screenshot({path:dir+'/town-4k-square.png'});
 // The former north/south road border ran through the east road at this point.
 // Isolated dark setts can remain, but an interior stripe must not cross the junction.
 const junction=await page.evaluate(()=>{
  const pilot=(window as any).__pilot;
  return {start:pilot.screenPoint(67.4,26.1),end:pilot.screenPoint(68.25,27.65)};
 });
 const field=(await page.locator('canvas').boundingBox())!;
 const band=await page.screenshot({clip:{
  x:Math.ceil(field.x+junction.start.x),y:Math.ceil(field.y+junction.start.y),
  width:Math.round(junction.end.x-junction.start.x),height:Math.round(junction.end.y-junction.start.y),
 }});
 const stripe=await page.evaluate(async encoded=>{
  const bitmap=await fetch('data:image/png;base64,'+encoded).then(res=>res.blob()).then(createImageBitmap);
  const sample=document.createElement('canvas');sample.width=bitmap.width;sample.height=bitmap.height;
  const context=sample.getContext('2d')!;context.drawImage(bitmap,0,0);bitmap.close();
  const {width,height}=sample,data=context.getImageData(0,0,width,height).data;
  let longest=0;
  for(let x=0;x<width;x++){
   let dark=0;
   for(let y=0;y<height;y++){
    const i=(y*width+x)*4;
    if(data[i]<207&&data[i+1]<191&&data[i+2]<151)dark++;
   }
   longest=Math.max(longest,dark);
  }
  return longest/height;
 },band.toString('base64'));
 expect(stripe,'the road verge never bisects the junction').toBeLessThan(.6);
 const b=(await page.locator('canvas').boundingBox())!,target=await page.evaluate(()=>(window as any).__pilot.screenPoint(65,29));await page.mouse.click(b.x+target.x,b.y+target.y);
 await expect(page.locator('#panel-title')).toHaveText('East Commons',{timeout:30000});const arrived=await state(page);expect(arrived.position.x).toBeCloseTo(65,1);await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');expect((await state(page)).position).toEqual(arrived.position);await page.getByRole('button',{name:'Close panel'}).click();
 await page.locator('#places').click();await(await revealPlace(page,'[data-destination="commons-pond"]')).click();await expect.poll(async()=>(await state(page)).nearby,{timeout:30000}).toBe('commons-pond');await page.locator('#interact').click();await expect(page.locator('#panel-title')).toHaveText('Founders’ pond');await page.getByRole('button',{name:'Close panel'}).click();await coverage(page);await page.screenshot({path:dir+'/town-4k-pond.png'});
 const before=await state(page);await page.reload();await ready(page);expect((await state(page)).position).toEqual(before.position);expect(await page.evaluate(()=>(window as any).__pilot.workshop())).toEqual(original);expect(errors).toEqual([]);
 writeFileSync(dir+'/town-expansion-native.json',JSON.stringify({classification:'Native local browser-only travel from ordinary spawn. Forced cosmetic daytime; no progress/API interception or clock alteration. Emulation, not physical devices.',arrived,before,errors,progressUnchanged:true},null,2));
});
for(const shape of [{name:'phone320',width:320,height:640},{name:'phone360',width:360,height:780},{name:'short200',width:844,height:390}])test('expanded town '+shape.name+': native touch, keyboard, resize and controls',async({browser})=>{
 const c=await browser.newContext({viewport:shape,hasTouch:true}),p=await c.newPage(),errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 // Start on clear ground south of the packing table so a ground tap cannot open its control.
 await p.addInitScript(()=>{if(!sessionStorage.getItem('town-position-fixture')){localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:105,y:49}}));sessionStorage.setItem('town-position-fixture','1');}});
 try{await p.goto('/?sky-study=1&phase=day&weather=clear');await ready(p);if(shape.name==='short200')await p.evaluate(()=>document.documentElement.style.fontSize='200%');await coverage(p);const before=await state(p);await p.keyboard.down('ArrowRight');await p.waitForTimeout(300);await p.keyboard.up('ArrowRight');expect((await state(p)).position.x).toBeGreaterThan(before.position.x);
  const pos=(await state(p)).position,target={x:pos.x+1.2,y:pos.y+.2};
  const at=await p.evaluate(v=>(window as any).__pilot.screenPoint(v.x,v.y),target),box=(await p.locator('canvas').boundingBox())!;
  await p.touchscreen.tap(box.x+at.x,box.y+at.y);
  await expect.poll(async()=>(await state(p)).position.x).toBeCloseTo(target.x,1);
  await expect.poll(async()=>(await state(p)).walking).toBe(false);
  expect((await state(p)).position.y).toBeCloseTo(target.y,1);
  await expect(p.getByRole('dialog')).toBeHidden();
  await p.locator('#places').scrollIntoViewIfNeeded();await p.locator('#places').click();expect(await(await revealPlace(p,'[data-destination="commons-riverwalk"]')).isVisible()).toBe(true);await p.getByRole('button',{name:'Close panel'}).click();expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await p.screenshot({path:dir+'/town-'+shape.name+'.png'});expect(errors).toEqual([]);
 }finally{await c.close();}
});

test('new civic roof softens behind the player while its solid footprint remains blocked',async({page:p})=>{
 await p.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:86,y:22.2}})));
 await p.goto('/?sky-study=1&phase=day&weather=clear');await ready(p);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().visual.commons.shelters[0].alpha)).toBe(.55);const before=await state(p);await p.keyboard.down('ArrowDown');await p.waitForTimeout(500);await p.keyboard.up('ArrowDown');expect((await state(p)).position.y).toBeLessThan(22.27);expect((await state(p)).position.y).toBeGreaterThanOrEqual(before.position.y);await p.screenshot({path:dir+'/town-market-occlusion.png'});
});

test('deferred workshop art loads on entry while a resized playfield keeps its painted frame',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const artwork:string[]=[];
 const issues:string[]=[];
 page.on('request',request=>{
  const path=new URL(request.url()).pathname;
  if(path.startsWith('/art/'))artwork.push(path);
 });
 page.on('pageerror',error=>issues.push(error.message));
 page.on('console',message=>{if(/texture.*(?:not found|missing|does not exist)/i.test(message.text()))issues.push(message.text());});
 page.on('response',response=>{if(response.status()>=400)issues.push(String(response.status())+' '+new URL(response.url()).pathname);});
 const route='**/art/joinery/home-stool-world.svg';
 const {promise:released,resolve:release}=Promise.withResolvers<void>();
 try{
  await page.goto('/?sky-study=1&phase=day&weather=clear');
  await ready(page);
  const before=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
  expect(artwork).toContain('/art/neighborhood/housing-registry.svg');
  expect(artwork).toContain('/art/footbridge/trail-bridge-collecting.svg');
  expect(artwork).not.toContain('/art/joinery/home-stool-world.svg');
  expect(artwork).not.toContain('/art/trail/trail-ground.svg');
  expect(artwork).not.toContain('/art/homes/home-starter-interior.svg');
  expect(artwork).not.toContain('/art/neighborhood/neighborhood-ground.svg');
  expect(artwork).not.toContain('/art/neighborhood/connected-streets.svg');
  await page.route(route,async request=>{
   await released;
   await request.continue();
  });
  async function enter(id:string,label:string){
   await page.locator('#places').tap();
   await(await revealPlace(page,'[data-destination="'+id+'"]')).tap();
   await page.getByRole('button',{name:label,exact:true}).tap();
  }
  await enter('workshop','Enter workshop');
  await expect.poll(()=>artwork.filter(path=>path.endsWith('/home-stool-world.svg')).length).toBe(1);
  await expect(page.locator('[data-room-frame]')).toBeVisible();
  for(const size of [{width:320,height:640},{width:844,height:390},{width:1440,height:900}]){
   await page.setViewportSize(size);
   const rendered=await page.locator('#world').screenshot({path:info.outputPath('workshop-art-held-'+size.width+'.png')});
   const colors=await page.evaluate(async encoded=>{
    const bitmap=await fetch('data:image/png;base64,'+encoded).then(response=>response.blob()).then(createImageBitmap);
    const canvas=document.createElement('canvas');canvas.width=20;canvas.height=14;
    const render=canvas.getContext('2d')!;
    render.drawImage(bitmap,0,0,20,14);
    bitmap.close();
    const data=render.getImageData(1,1,18,12).data;
    const colors=new Set<string>();
    for(let i=0;i<data.length;i+=4)colors.add([data[i]>>4,data[i+1]>>4,data[i+2]>>4].join(','));
    return colors.size;
   },rendered.toString('base64'));
   expect(colors).toBeGreaterThan(8);
  }
  release();
  await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
  await expect(page.locator('[data-room-frame]')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('workshop-art-arrived.png')});
  await enter('door','Enter town square');
  await expect(page.locator('#location')).toHaveAttribute('data-room','square');
  await expect(page.locator('[data-room-frame]')).toHaveCount(0);
  await enter('workshop','Enter workshop');
  await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
  await expect(page.locator('[data-room-frame]')).toHaveCount(0);
  expect(artwork.filter(path=>path.endsWith('/home-stool-world.svg'))).toHaveLength(1);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(before);
  expect(issues).toEqual([]);
 }finally{
  release();
  await context.close();
 }
});

for(const [reduced,latePreview] of [[true,false],[false,false],[true,true]])test('workshop approach warms the doorway, backs out and recovers a stuck arrival · '+reduced+(latePreview?' · interrupted preview':''),async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:reduced?360:840,height:740},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'});
 const faults:string[]=[],warm:string[]=[];
 page.on('pageerror',e=>faults.push(e.message));
 page.on('request',req=>{
  const path=new URL(req.url()).pathname;
  if(path.startsWith('/art/interiors/joinery-'))warm.push(path);
 });
 page.on('console',msg=>{if(/texture key already in use/i.test(msg.text()))faults.push(msg.text());});
 const blocked=Promise.withResolvers<void>();
 let attempts=0;
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:19.5,y:25.3}}));
  });
  // Leave one street image in flight. The room must be able to claim
  // its required copy before that request completes.
  if(latePreview)await page.route('**/art/interiors/joinery-bench.svg',async route=>{
   if(route.request().resourceType()==='image')await blocked.promise;
   await route.continue().catch(()=>{});
  });
  await page.route('**/art/joinery/home-stool-world.svg',async route=>{
   attempts++;
   if(!reduced&&attempts===1)await blocked.promise;
   await route.continue().catch(()=>{});
  });
  await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');
  await ready(page);
  const before=await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'));
  const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
  const walk=async(near:boolean)=>{
   const key=near?'ArrowUp':'ArrowDown';
   await page.locator('canvas').focus();
   await page.keyboard.down(key);
   await page.waitForFunction(near=>{
    const p=(window as any).__pilot.snapshot().position;
    return near?p.y<22.6:p.y>24.9;
   },near,{timeout:3500});
   await page.keyboard.up(key);
   await expect.poll(async()=>(await visual()).doorOpening).toBe(near?1:0);
  };
  await page.screenshot({path:info.outputPath('street.png')});
  expect((await visual()).gardenReady).toBe(false);
  await walk(true);
  await expect.poll(()=>new Set(warm).size).toBe(3);
  await expect.poll(async()=>(await visual()).gardenReady).toBe(true);
  await page.screenshot({path:info.outputPath('open.png')});
  await walk(false);
  expect((await state(page)).room).toBe('square');
  expect((await visual()).crossing).toBeNull();
  await walk(true);
  expect(warm).toHaveLength(3);
  await page.evaluate(()=>{
   const probe=(window as any).doorFrames={inside:0,outside:0};
   const sample=()=>{
    const {landingOffset,crossing}=(window as any).__pilot.metrics().visual;
    if(crossing?.to==='workshop')probe.inside=Math.max(probe.inside,landingOffset);
    if(crossing?.to==='square')probe.outside=Math.min(probe.outside,landingOffset);
    if(crossing?.to!=='square'||landingOffset)requestAnimationFrame(sample);
   };
   requestAnimationFrame(sample);
  });
  await page.getByRole('button',{name:'Enter workshop',exact:true}).tap();
  if(!reduced){
   await expect(page.locator('.room-wait')).toContainText('Opening the workshop');
   const retry=page.getByRole('button',{name:'Retry artwork'});
   await expect(retry).toBeVisible({timeout:6000});
   await page.screenshot({path:info.outputPath('late.png')});
   await retry.tap();
   await expect.poll(()=>attempts,{timeout:6000}).toBe(2);
   blocked.resolve();
  }
  await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
  await expect(page.locator('[data-room-frame],.room-wait')).toHaveCount(0);
  const crossing=(await visual()).crossing;
  expect(crossing).toMatchObject({from:'square',to:'workshop',retries:reduced?0:1});
  expect((await state(page)).position).toEqual({x:9,y:11});
  if(latePreview){
   blocked.resolve();
   expect(warm.filter(path=>path.endsWith('/joinery-bench.svg'))).toHaveLength(2);
  }
  expect(warm).toHaveLength(latePreview?4:3);
  await page.locator('#places').tap();
  await(await revealPlace(page,'[data-destination=door]')).tap();
  await page.getByRole('button',{name:'Enter town square',exact:true}).tap();
  await expect(page.locator('#location')).toHaveAttribute('data-room','square');
  await expect(page.locator('[data-room-frame],.room-wait')).toHaveCount(0);
  expect((await state(page)).position).toEqual({x:19.5,y:22.3});
  const back=(await visual()).crossing;
  expect(back.to).toBe('square');
  await expect.poll(async()=>(await visual()).landingOffset).toBe(0);
  const offsets=await page.evaluate(()=>(window as any).doorFrames);
  if(reduced)expect(offsets).toEqual({inside:0,outside:0});
  else{
   expect(offsets.inside).toBeGreaterThan(20);
   expect(offsets.outside).toBeLessThan(-10);
  }
  expect((await state(page)).position).toEqual({x:19.5,y:22.3});
  for(const sample of [crossing,back]){
   const phases=[sample.captureMs,sample.restartMs,sample.loadMs,sample.createMs,sample.paintMs];
   expect(phases.every(ms=>Number.isFinite(ms)&&ms>=0)).toBe(true);
   expect(phases.reduce((a,b)=>a+b,0)).toBeCloseTo(sample.durationMs,3);
  }
  if(!reduced)expect(crossing.loadMs).toBeGreaterThan(3000);
  writeFileSync(info.outputPath('timings.json'),JSON.stringify({crossing,back},null,2));
  expect(await page.evaluate(()=>localStorage.getItem('ih2:workshop:v2'))).toBe(before);
  expect(faults).toEqual([]);
 }finally{blocked.resolve();await page.close();}
});

test('boarding house threshold warms once and returns a guest to the same street',async({page},info)=>{
 await page.setViewportSize({width:390,height:760});
 const errors:string[]=[],requests:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().endsWith('/art/lodging/rented-room.svg'))requests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:10.5,y:24}})));
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');await ready(page);
 await page.locator('canvas').focus();
 await page.keyboard.down('ArrowUp');
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<=21.85,null,{timeout:4000});
 await page.keyboard.up('ArrowUp');
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.doorOpening)).toBe(1);
 expect(requests).toHaveLength(1);
 await page.screenshot({path:info.outputPath('inn.png')});
 const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
 for(let visit=0;visit<2;visit++){
  await click('Enter boarding house');
  await expect(page.locator('#location')).toHaveAttribute('data-room','lodging');
  await click('Inspect A note by the bed');
  await click('Step outside');
  await expect(page.locator('#location')).toHaveAttribute('data-room','square');
  await expect(page.locator('[data-room-frame],.room-wait')).toHaveCount(0);
  expect((await state(page)).position).toEqual({x:10.5,y:21.7});
 }
 expect(requests).toHaveLength(1);
 expect(errors).toEqual([]);
});

for(const [width,height] of [[360,740],[960,720],[667,375]])test('Pavilion · walk through the opening, play the boards and bring a visitor home at '+width,async({browser,baseURL},info)=>{
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 p.setDefaultTimeout(10000);
 const errors:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));
 const shot=(id:string)=>p.screenshot({path:info.outputPath(id+'.png')});
 const visit=async(id:string)=>{
  await p.locator('#places').tap();
  await (await revealPlace(p,'[data-destination="'+id+'"]')).tap();
 };
 const tap=(name:string)=>p.getByRole('button',{name,exact:true}).tap({timeout:10000});
 const visual=()=>p.evaluate(()=>(window as any).__pilot.metrics().visual);
 const roof=async()=>(await visual()).commons.shelters[1].alpha;
 const step=async(x:number,y:number)=>{
  const pt=await p.evaluate(([x,y])=>(window as any).__pilot.screenPoint(x,y),[x,y]);
  await p.locator('canvas').first().tap({position:pt,timeout:4000});
 };
 try{
  await p.addInitScript(()=>{
   if(sessionStorage.getItem('pavilion'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:64.5,y:63.5}}));
   localStorage.setItem('ih2:pond-watch:v1',JSON.stringify({version:1,recorded:['pond-reeds','pond-water','pond-bank']}));
   localStorage.setItem('ih2:river-print:v1','pond');
   sessionStorage.setItem('pavilion','1');
  });
  await p.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');
  await ready(p);await expect.poll(roof).toBe(1);await shot('front');
  const bag=()=>p.evaluate(()=>(window as any).__pilot.workshop().inventory);
  const before=await bag();
  await visit('picnic-pavilion');
  await expect.poll(roof).toBe(0);
  await expect.poll(async()=>(await state(p)).nearby).toBe('picnic-pavilion');
  await expect.poll(async()=>(await state(p)).position.y).toBeCloseTo(59.32,1);
  expect((await state(p)).room).toBe('square');
  await shot('inside');
  for(const [i,x] of [64.72,63.5,62.28,63.5,64.72].entries()){
   await step(x,58.4);
   await expect.poll(async()=>(await visual()).pavilion.played).toBe(i+1);
   if(i===1)await shot('playing');
  }
  await expect(p.locator('#feedback')).toContainText('Encore');
  await expect.poll(async()=>(await state(p)).nearby).toBe('picnic-pavilion');
  await shot('encore');
  await p.locator('#interact').tap({timeout:4500});
  await expect(p.getByRole('dialog',{name:'Picnic pavilion'})).toContainText('requested crumbs');
  await tap('Close panel');
  await step(63.5,61.3);
  await expect.poll(roof).toBe(1);await expect(p.getByRole('dialog')).toHaveCount(0);await shot('outside');
  await visit('workshop');
  await p.getByRole('button',{name:'Enter workshop',exact:true}).tap({timeout:35000});
  await expect.poll(async()=>(await state(p)).room,{timeout:35000}).toBe('workshop');
  await p.reload();await ready(p);
  await expect.poll(async()=>(await visual()).pavilion.perched).toBe(true);
  await visit('workshop-print');
  await expect.poll(async()=>(await state(p)).nearby).toBe('workshop-print');
  await expect(p.locator('#stop-assisted-walk')).toBeHidden();
  await shot('guest');
  await p.locator('#interact').tap();
  await tap('Ask the moorhen for an encore');
  await expect(p.getByText(/bows to her portrait/)).toBeVisible();
  expect(await bag()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await p.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]])test('A personal encore brings Hydraulic around town · '+width,async({browser},info)=>{
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 const k='ih2:solo:willow-spring:v1';
 const shot=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
 const tap=(name:string)=>p.getByRole('button',{name,exact:true}).tap({timeout:5000});
 const visual=()=>p.evaluate(()=>(window as any).__pilot.metrics().visual);
 const at=async(x:number,y:number)=>{
  const pt=await p.evaluate(([x,y])=>(window as any).__pilot.screenPoint(x,y),[x,y]);
  await p.locator('canvas').first().tap({position:pt,timeout:5000});
 };
 const story=async()=>{
  await p.tap('#journal');await tap('Story · The dry address');
 };
 await p.addInitScript(key=>{
  if(localStorage.getItem(key))return;
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:64.5,y:63.5}}));
  for(const [suffix,v] of Object.entries({'':'flow',':roof':'sail',':fleece':'free',':second-cup':'bells',':second-cup:chime':'2201'}))localStorage.setItem(key+suffix,v);
 },k);
 try{
  await p.goto('/');await ready(p);await story();await shot('lead');
  await tap('Call Hydraulic at the picnic pavilion');
  await tap('Play my door chime for Hydraulic');await shot('start');
  await at(62.28,58.4);await p.waitForTimeout(650);
  expect((await visual()).pavilion.played).toBe(0);
  await at(64.72,58.4);
  await expect.poll(async()=>(await visual()).pavilion.played).toBe(1);
  await p.waitForTimeout(330);expect((await visual()).pavilion.played).toBe(1);
  await shot('repeat');
  await at(63.5,59.65);
  await expect.poll(async()=>(await state(p)).position.y).toBeCloseTo(59.65,1);
  for(const [i,x] of [64.72,62.28,63.5].entries()){
   await at(x,58.4);await expect.poll(async()=>(await visual()).pavilion.played).toBe(i+2);
  }
  await expect.poll(async()=>(await visual()).sheep).toBe(true);
  expect(await p.evaluate(()=>localStorage.getItem('ih2:solo:pavilion:v1'))).toBeNull();
  await p.waitForTimeout(425);await shot('joined');
  await at(63.5,61.08);await expect.poll(async()=>(await visual()).pavilion.active).toBe(false);
  await p.keyboard.down('s');await p.waitForTimeout(510);await p.keyboard.up('s');
  await expect.poll(async()=>(await visual()).hoof).toBeTruthy();
  await shot('outside');await p.reload();await ready(p);
  expect((await visual()).sheep).toBe(true);
  await story();
  // Hold the repair lock across the preference change until navigation.
  // A queued write would disappear with the old document.
  await p.evaluate(key=>new Promise<void>(ready=>{
   void navigator.locks.request(key,()=>{ready();return new Promise<void>(()=>{});});
  }),k);
  await tap('Let Hydraulic graze');
  await p.reload();await ready(p);
  expect(await p.evaluate(key=>localStorage.getItem(key+':shepherd'),k)).toBe('pasture');
  await expect.poll(async()=>(await visual()).sheep).toBe(false);
  await story();
  await tap('Invite Hydraulic on town walks');await tap('Keep exploring');
  expect(await p.evaluate(key=>localStorage.getItem(key+':shepherd'),k)).toBe('walk');
  expect(errors).toEqual([]);
 }finally{await p.close();}
});
