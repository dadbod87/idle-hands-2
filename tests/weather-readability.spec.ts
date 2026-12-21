import{test,expect,type Page}from'@playwright/test';import{mkdirSync,writeFileSync}from'node:fs';
const out='test-results/browser',sky=(p:Page)=>p.evaluate(()=>(window as any).__pilot.metrics().climate),ambient=(p:Page)=>p.evaluate(()=>(window as any).__pilot.metrics().visual.variety.ambient);
const held=(p:Page)=>p.evaluate(()=>{const s=(window as any).__pilot.workshop();return{revision:s.revision,inventory:s.inventory,owned:s.owned,placements:s.placements,job:s.job,skills:s.skills,stats:s.stats,bridgeKits:s.bridgeKits};});
async function boot(p:Page,phase:string,weather:string){await p.goto('/?sky-study=1&phase='+phase+'&weather='+weather);await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);await expect.poll(async()=>(await sky(p)).phase).toBe(phase);}
test('weather readability: real idle motion, clear art, visible drizzle and distinct night preserve controls and holdings',async({browser})=>{
 mkdirSync(out,{recursive:true});const observations=[];
 for(const shape of[{name:'desktop',width:1440,height:900},{name:'phone',width:360,height:640}]){const c=await browser.newContext({viewport:shape,hasTouch:true,reducedMotion:'no-preference'}),p=await c.newPage(),errors:string[]=[],requests:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))requests.push(r.url());});await boot(p,'day','clear');const before=await held(p),samples:number[][]=[];for(let i=0;i<13;i++){samples.push((await ambient(p)).canopies.map((x:any)=>x.offsetX));await p.waitForTimeout(250);}const spans=samples[0].map((_,i)=>Math.max(...samples.map(x=>x[i]))-Math.min(...samples.map(x=>x[i])));expect(Math.max(...spans),'at least one visible canopy moves more than the old subpixel range').toBeGreaterThan(1);expect(samples.flat().every(n=>Math.abs(n)<=2.201)).toBe(true);expect((await sky(p)).tint.alpha).toBe(0);await p.screenshot({path:out+'/weather-'+shape.name+'-clear.png'});
 await boot(p,'dusk','drizzle');await expect.poll(async()=>(await sky(p)).precipitation.enabled).toBe(true);expect((await sky(p)).tint.alpha).toBeLessThan(.15);const first=(await sky(p)).precipitation.offset;await p.waitForTimeout(350);expect((await sky(p)).precipitation.offset).not.toBe(first);expect(await p.locator('[data-weather-rain]').evaluate(e=>getComputedStyle(e).visibility)).toBe('visible');await p.screenshot({path:out+'/weather-'+shape.name+'-drizzle-a.png'});await p.waitForTimeout(350);await p.screenshot({path:out+'/weather-'+shape.name+'-drizzle-b.png'});
 await boot(p,'night','clear');expect((await sky(p)).tint.alpha).toBe(.24);expect((await sky(p)).lampStrength).toBe(1);await p.screenshot({path:out+'/weather-'+shape.name+'-night.png'});expect(await held(p)).toEqual(before);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);for(const b of await p.locator('.game-controls button:visible').all()){const rect=(await b.boundingBox())!;expect(rect.width).toBeGreaterThanOrEqual(44);expect(rect.height).toBeGreaterThanOrEqual(44);}expect(errors).toEqual([]);expect(requests).toEqual([]);observations.push({shape,spans,economyUnchanged:true,errors,apiRequests:requests});await c.close();}
 writeFileSync(out+'/weather-motion-proof.json',JSON.stringify({fixture:'Only explicitly labelled visual-only sky-study URL overrides in fresh local defaults. Real waits and idle renderer; no position/state/production clock/stock interception. Native touch/viewport emulation, not physical phone.',observations},null,2)+'\n');
});
test('weather readability: reduced motion and hidden views stay still; guide explains cosmetic sky without touching production',async({page})=>{
 await page.setViewportSize({width:320,height:640});await page.emulateMedia({reducedMotion:'reduce'});await boot(page,'dusk','drizzle');const before=await held(page);await expect.poll(async()=>(await sky(page)).precipitation).toEqual({enabled:false,offset:0});expect((await ambient(page)).canopies.every((x:any)=>x.offsetX===0)).toBe(true);await page.locator('#field-guide').click();await page.locator('.sky-notes summary').click();await expect(page.locator('.sky-notes')).toContainText('48 real minutes');await expect(page.locator('.sky-notes')).toContainText('12 minutes');await expect(page.locator('.sky-notes')).toContainText('device requests reduced motion');expect((await page.locator('.sky-notes summary').boundingBox())!.height).toBeGreaterThanOrEqual(44);await page.screenshot({path:out+'/weather-reduced-guide.png'});await page.keyboard.press('Escape');await page.emulateMedia({reducedMotion:'no-preference'});await expect.poll(async()=>(await sky(page)).precipitation.enabled).toBe(true);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect.poll(async()=>(await sky(page)).precipitation).toEqual({enabled:false,offset:0});expect((await ambient(page)).canopies.every((x:any)=>x.offsetX===0)).toBe(true);await page.evaluate(()=>{delete(document as any).hidden;document.dispatchEvent(new Event('visibilitychange'));});await expect.poll(async()=>(await sky(page)).precipitation.enabled).toBe(true);expect(await held(page)).toEqual(before);
});

test('world rain: native desktop and touch walking keep both world axes anchored, resize covers edges and fall continues',async({browser})=>{
 const observations=[];mkdirSync(out,{recursive:true});
 for(const shape of[{name:'desktop',width:1440,height:900},{name:'phone',width:360,height:640}]){
  const c=await browser.newContext({viewport:shape,hasTouch:shape.name==='phone',reducedMotion:'no-preference'}),p=await c.newPage(),errors:string[]=[],requests:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/api/'))requests.push(r.url());});await boot(p,'dusk','drizzle');const before=await held(p),samples:any[]=[];
  const sample=()=>p.evaluate(()=>{const point=(window as any).__pilot.screenPoint(0,0),camera={x:16-point.x,y:16-point.y},rain=document.querySelector<HTMLElement>('[data-weather-rain]')!,m=new DOMMatrix(getComputedStyle(rain).transform),box=rain.getBoundingClientRect(),world=document.querySelector('canvas')!.getBoundingClientRect(),fall=(window as any).__pilot.metrics().climate.precipitation.offset;return{camera,fall,translation:{x:m.e,y:m.f},phase:{x:camera.x+m.e,y:camera.y+m.f-fall},covered:box.left<=world.left&&box.right>=world.right&&box.top<=world.top&&box.bottom>=world.bottom};});
  const check=async()=>{const s=await sample();for(const[k,period]of[['x',192],['y',96]]as const){const phase=((s.phase[k]%period)+period)%period;expect(Math.min(phase,period-phase),'rain phase remains fixed in world '+k).toBeLessThan(.002);}expect(s.covered).toBe(true);samples.push(s);};
  await check();await p.screenshot({path:out+'/rain-world-'+shape.name+'-before.png'});
  for(const key of['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']){if(shape.name==='desktop'){await p.keyboard.down(key);for(let i=0;i<5;i++){await p.waitForTimeout(200);await check();}await p.keyboard.up(key);}else{const actor=await p.evaluate(()=>(window as any).__pilot.snapshot().position),target={x:actor.x+(key==='ArrowRight'?3:key==='ArrowLeft'?-3:0),y:actor.y+(key==='ArrowDown'?3:key==='ArrowUp'?-3:0)},screen=await p.evaluate(v=>(window as any).__pilot.screenPoint(v.x,v.y),target),canvas=(await p.locator('canvas').boundingBox())!;await p.touchscreen.tap(canvas.x+screen.x,canvas.y+screen.y);for(let i=0;i<5;i++){await p.waitForTimeout(200);await check();}await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBe(false);}}
  for(const axis of['x','y']as const)expect(Math.max(...samples.map(s=>s.camera[axis]))-Math.min(...samples.map(s=>s.camera[axis])),'actual camera travel '+axis).toBeGreaterThan(32);
  expect(new Set(samples.map(s=>s.fall)).size).toBeGreaterThan(5);await p.screenshot({path:out+'/rain-world-'+shape.name+'-after.png'});
  await p.setViewportSize({width:shape.name==='phone'?844:1000,height:shape.name==='phone'?390:700});await p.waitForTimeout(300);await check();await p.screenshot({path:out+'/rain-world-'+shape.name+'-resize.png'});expect(await held(p)).toEqual(before);expect(errors).toEqual([]);expect(requests).toEqual([]);observations.push({shape,samples,economyUnchanged:true,errors,apiRequests:requests});await c.close();
 }
 writeFileSync(out+'/rain-world-proof.json',JSON.stringify({disclosure:'Fresh ordinary local defaults; explicit appearance-only drizzle URL. Real native keyboard or touch walking and resize, actual camera/DOM transform/elapsed rain observations. No state, position, production-clock, stock or response fixtures. Emulation is not a physical device.',observations},null,2)+'\n');
});


test('two Commons workers use different paths and rest in place with reduced motion',async({browser},info)=>{
 for(const check of [
  {id:'market-carrier',width:1440,height:900,touch:false,position:{x:90,y:28.9}},
  {id:'orchard-keeper',width:320,height:640,touch:true,position:{x:103,y:45.35}},
 ]){
  const context=await browser.newContext({viewport:{width:check.width,height:check.height},hasTouch:check.touch});
  const page=await context.newPage();
  const errors:string[]=[];
  const requests:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))requests.push(request.url());});
  try{
   await page.addInitScript(position=>{
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position}));
   },check.position);
   await page.goto('/?sky-study=1&phase=day&weather=clear');
   await expect(page.locator('#location')).toContainText(check.id==='market-carrier'?'Market Shelter':'Orchard walk');
   const workers=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.commons.life?.workers as
    Array<{id:string;x:number;y:number;frame:number;walking:boolean}>|undefined);
   const worker=async()=>(await workers())?.find(w=>w.id===check.id);
   await expect.poll(async()=>(await worker())?.walking).toBe(true);
   const earlier=await worker();
   await expect.poll(async()=>(await worker())?.x).not.toBe(earlier?.x);
   await expect.poll(async()=>(await worker())?.frame).not.toBe(earlier?.frame);
   await page.screenshot({path:info.outputPath(check.id+'-walking.png')});
   await page.emulateMedia({reducedMotion:'reduce'});
   await expect.poll(async()=>(await worker())?.walking).toBe(false);
   const resting=await worker();
   expect(resting?.frame).toBe(0);
   await expect.poll(worker).toEqual(resting);
   await page.screenshot({path:info.outputPath(check.id+'-resting.png')});
   expect(await page.evaluate(()=>(window as any).__pilot.snapshot().position)).toEqual(check.position);
   expect(errors).toEqual([]);
   expect(requests).toEqual([]);
  }finally{await context.close();}
 }
});

test('market footfalls follow real movement and disappear under reduced motion',async({page},info)=>{
 await page.setViewportSize({width:360,height:640});
 await page.addInitScript(()=>localStorage.setItem('ih2:pilot-position:v1',
  JSON.stringify({version:1,room:'square',position:{x:87,y:30.5}})));
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const steps=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.footfalls);
 expect((await steps()).contacts).toBe(0);
 await page.keyboard.down('w');
 try{
  await expect.poll(async()=>(await steps()).active,{intervals:[25]}).toContain('grass');
  await expect.poll(async()=>(await steps()).active,{intervals:[25]}).toContain('stone');
  await page.screenshot({path:info.outputPath('market-pack.png')});
 }finally{await page.keyboard.up('w');}
 await expect.poll(async()=>(await steps()).active).toEqual([]);
 const atRest=await steps();
 await page.emulateMedia({reducedMotion:'reduce'});
 const start=await page.evaluate(()=>(window as any).__pilot.snapshot().position.y);
 await page.keyboard.down('s');
 try{await page.waitForFunction(y=>(window as any).__pilot.snapshot().position.y>y+1,start);}
 finally{await page.keyboard.up('s');}
 expect(await steps()).toEqual(atRest);
});

test('boots change from turf to pine needles and back on the way to the woodland desk',async({page},info)=>{
 const {renderStep}=await import('../src/audio/footfalls.ts');
 const {AUDIO_RATE}=await import('../src/design/audio-sketch.ts');
 await page.setViewportSize({width:390,height:760});
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:34,y:42}}));
  const played:number[]=[];
  (window as any).walkingAudio=played;
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
   if(!this.loop&&this.buffer)played.push(this.buffer.length);
   start.apply(this,args);
  };
 });
 await boot(page,'dusk','clear');
 await page.locator('canvas').focus();
 const walk=async(key:string,target:number)=>{
  await page.keyboard.down(key);
  try{
   await page.waitForFunction(({key,target})=>{
    const x=(window as any).__pilot.snapshot().position.x;
    return key==='ArrowRight'?x>=target:x<=target;
   },{key,target},{timeout:5000});
  }finally{await page.keyboard.up(key);}
 };
 await walk('ArrowRight',40);
 await page.screenshot({path:info.outputPath('pine.png')});
 await walk('ArrowRight',47);
 await page.screenshot({path:info.outputPath('desk.png')});
 await walk('ArrowLeft',34.3);
 const played:number[]=await page.evaluate(()=>(window as any).walkingAudio);
 const steps=played.map(n=>{
  for(const floor of ['grass','needles'] as const)for(const foot of ['left','right'] as const){
   if(n===renderStep(`${floor}-${foot}`,AUDIO_RATE).length)return floor;
  }
 }).filter(Boolean);
 expect(steps.filter((floor,i)=>floor!==steps[i-1])).toEqual(['grass','needles','grass','needles','grass']);
 expect(await page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('square');
});
