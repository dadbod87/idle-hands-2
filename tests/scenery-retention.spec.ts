import {test,expect} from '@playwright/test';

for(const forest of [true,false])test('distant paintings release and rebuild · '+(forest?'bridge':'workshop'),async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/texture.*(?:not found|missing|does not exist|already in use)/i.test(m.text()))errors.push(m.text());});
 await page.setViewportSize({width:390,height:760});
 await page.addInitScript(forest=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  const position=forest?{x:25.5,y:14}:{x:19.5,y:25.3};
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position}));
 },forest);
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const pilot=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
 const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
 const loaded=async()=>forest?(await visual()).trailPaint===2:(await visual()).gardenReady;
 const walk=async(key:string,limit:number)=>{
  await page.locator('canvas').focus();
  await page.keyboard.down('Arrow'+key);
  try{
   await page.waitForFunction(({key,limit})=>{
    const {x,y}=(window as any).__pilot.snapshot().position;
    return key==='Up'?y<limit:key==='Down'?y>limit:key==='Right'?x>limit:x<limit;
   },{key,limit},{timeout:5000});
  }finally{await page.keyboard.up('Arrow'+key);}
 };
 const receipt=()=>page.evaluate(()=>localStorage.getItem('ih2:solo:unclaimed:v1:pass'));
 if(!forest)await walk('Up',22.7);
 await expect.poll(loaded).toBe(true);
 const before=await receipt();
 if(forest)await walk('Down',23);
 else{await walk('Down',25);await walk('Right',29);}
 expect(await loaded()).toBe(true);
 await expect.poll(async()=>(await visual()).releasedPaint,{timeout:10000}).toBe(forest?2:1);
 expect(await loaded()).toBe(false);
 if(!forest){
  // Release can lag behind the frame that crossed the threshold. Align
  // with the door before walking up, just as on a manual approach.
  await walk('Left',20.35);
  if((await pilot()).position.x<19.25)await walk('Right',19.75);
  expect(Math.abs((await pilot()).position.x-20)).toBeLessThan(.8);
 }
 await walk('Up',forest?13.2:22.7);
 await expect.poll(loaded).toBe(true);
 expect((await pilot()).room).toBe('square');
 await expect(page.locator('#interact')).toBeEnabled();
 await page.locator('#interact').click();
 await expect.poll(async()=>(await visual()).crossing?.to).toBe(forest?'trail':'workshop');
 await page.screenshot({path:info.outputPath('revisited.png')});
 expect(await receipt()).toBe(before);
 expect(await loaded()).toBe(true);
 expect(errors).toEqual([]);
});

test('Inkwood shallows follow walking feet, clear offscreen and respect reduced motion',async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:724});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:7,y:22}}));
 });
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const activity=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.ford);
 await expect.poll(async()=>(await activity())?.frame).toBeGreaterThan(-1);
 await page.locator('canvas').focus();
 await page.keyboard.down('ArrowDown');
 try{
  await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.ford.rings>0,null,{timeout:3200});
 }finally{await page.keyboard.up('ArrowDown');}
 await page.waitForTimeout(180);
 await page.screenshot({path:info.outputPath('splash.png')});
 await expect.poll(async()=>(await activity()).rings).toBe(0);
 expect((await activity()).wet).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(activity).toEqual({frame:-1,rings:0,wet:false});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await expect.poll(async()=>(await activity()).frame).toBeGreaterThan(-1);
 await page.keyboard.down('ArrowUp');
 try{
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<14,null,{timeout:5400});
 }finally{await page.keyboard.up('ArrowUp');}
 await expect.poll(activity).toEqual({frame:-1,rings:0,wet:false});
 expect(errors).toEqual([]);
});

test('a northward turn prepares the far bank before the approach zone without entering',async({page})=>{
 let loads=0;
 page.on('request',r=>{if(r.url().endsWith('/art/trail/trail-ground.svg'))loads++;});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:18.8}}));
 });
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 await page.locator('canvas').focus();
 await page.evaluate(()=>{
  document.addEventListener('keyup',event=>{
   if(event.key==='ArrowUp')(window as any).__releasedAt=(window as any).__pilot.snapshot().position;
  },{capture:true});
 });
 for(const key of ['ArrowDown','ArrowUp']){
  await page.keyboard.down(key);
  try{
   await page.waitForFunction(key=>{
    const y=(window as any).__pilot.snapshot().position.y;
    return key==='ArrowDown'?y>20:y<19.25;
   },key,{timeout:4000});
  }finally{await page.keyboard.up(key);}
  if(key==='ArrowDown')expect(loads).toBe(0);
 }
 await expect.poll(()=>loads).toBe(1);
 // Input ends on keyup. Walking reports the last simulation tick, which
 // can predate keyup if the preload already completed during the turn.
 const released=await page.evaluate(()=>(window as any).__releasedAt);
 expect(released).toBeDefined();
 await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().walking),{timeout:1000,intervals:[16,32]}).toBe(false);
 const state=await page.evaluate(()=>(window as any).__pilot.snapshot());
 expect(state.position).toEqual(released);
 expect(state.position.y).toBeGreaterThan(17.25);
 expect(state.room).toBe('square');
 expect(state.walking).toBe(false);
 await expect(page.locator('#panel')).not.toBeVisible();
});

test('beacon prepares on approach, survives a short ford visit and rebuilds after release',async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:24}}));
 });
 await page.goto('/');
 const ready=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.bluffReady);
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 expect(await ready()).toBe(false);
 const walk=async(key:string,stop:string)=>{
  await page.locator('canvas').first().focus();
  await page.keyboard.down(key);
  try{await page.waitForFunction(id=>(window as any).__pilot.snapshot().nearby===id,stop,{timeout:7000});}
  finally{await page.keyboard.up(key);}
 };
 const cross=async(room:string)=>{
  await page.locator('#interact').click();
  await page.waitForFunction(room=>{
   const p=(window as any).__pilot;
   const view=p.metrics().visual;
   return p.snapshot().room===room&&view?.crossing?.to===room&&!view.landingOffset&&
    !document.querySelector('[data-room-frame]');
  },room);
 };
 await walk('ArrowUp','trail-gate');expect(await ready()).toBe(true);
 await cross('trail');expect(await ready()).toBe(true);
 await expect.poll(ready,{timeout:11000}).toBe(false);
 await walk('ArrowDown','trail-exit');await cross('square');
 expect(await ready()).toBe(true);
 await page.screenshot({path:info.outputPath('beacon-return.png')});
 expect(errors).toEqual([]);
});

for(const miss of [false,true])test('cold workshop exit · '+(miss?'retry one failed preview at the door':'warm ground while walking'),async({page},info)=>{
 let requests=0;
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/texture.*(?:not found|missing|does not exist|already in use)/i.test(m.text()))errors.push(m.text());});
 await page.setViewportSize({width:390,height:800});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:8}}));
 });
 await page.route('**/art/variety/town-terrain.svg',route=>{
  requests++;
  return miss&&requests===1?route.abort():route.continue();
 });
 await page.goto('/');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const painted=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.squareGroundReady);
 expect(await painted()).toBe(false);expect(requests).toBe(0);
 await page.keyboard.down('ArrowDown');
 try{await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='door');}
 finally{await page.keyboard.up('ArrowDown');}
 await expect.poll(()=>requests).toBe(1);
 await expect.poll(painted).toBe(!miss);
 await page.locator('#interact').click();
 await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.crossing?.to==='square');
 expect(await painted()).toBe(true);expect(requests).toBe(miss?2:1);
 await page.screenshot({path:info.outputPath('square.png')});
 expect(errors).toEqual([]);
});

test('Mill window light stays through a reversal, leaves with the pond and rebuilds on return',async({page},info)=>{
 test.setTimeout(50000);
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/texture.*(?:not found|missing|does not exist|already in use)/i.test(m.text()))errors.push(m.text());});
 await page.setViewportSize({width:1280,height:800});
 await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',
  JSON.stringify({version:1,room:'square',position:{x:36,y:69.5}})));
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 const room=async(name:string)=>page.waitForFunction(room=>{
  const p=(window as any).__pilot;
  return p?.metrics().presentation?.presentedRoom===room&&p.snapshot().room===room;
 },name,{timeout:9000});
 const count=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.millPaint);
 const press=(name:string)=>page.getByRole('button',{name,exact:true}).click({timeout:4000});
 const enter=async()=>{
  await press('Enter the Pumpworks');await room('pumpworks');
  expect(await count()).toBe(2);
 };
 const exit=async()=>{
  await press('Places');await page.locator('[data-destination="pumpworks-exit"]').click({timeout:3000});
  await press('Return to Willow meadow');await room('square');
  expect(await count()).toBe(2);
 };
 await room('square');
 await enter();await exit();await enter();await exit();
 const walk=async(x:number)=>{
  const point=await page.evaluate(x=>(window as any).__pilot.screenPoint(x,69.5),x);
  await page.locator('canvas').click({position:point,timeout:2400});
  await page.waitForFunction(x=>Math.abs((window as any).__pilot.snapshot().position.x-x)<.3,x,{timeout:7000});
 };
 await walk(26);
 await expect.poll(count,{timeout:10000}).toBe(0);
 await walk(36);
 await enter();
 await page.screenshot({path:info.outputPath('reentry.png')});
 expect(errors).toEqual([]);
});
