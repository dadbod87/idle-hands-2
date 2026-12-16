import {test,expect} from '@playwright/test';
import {revealPlace} from './helpers/places.ts';
import {INKWOOD_BRIAR_PATH} from '../src/game/briar-hollow-room.ts';

test('Solo Inkwood sparring earns one leaf and returns to the same workshop without a town',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const pilot=()=>page.evaluate(()=>(window as any).__pilot?.snapshot());
 const field=()=>page.evaluate(()=>(window as any).__pilot?.briarPractice()?.field);
 const walk=async(x:number,y:number)=>{
  const at=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});
  await page.locator('canvas').first().tap({position:at});
 };
 try{
  await page.addInitScript(position=>{
   if(sessionStorage.getItem('trail-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   sessionStorage.setItem('trail-test','1');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  const enter=async()=>{
   await button('Inspect Briar Hollow').tap({timeout:7500});
   await button('Enter the safe clearing').tap();
   await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
  };
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.briarWreath)).toBe(false);
  await enter();
  await expect.poll(async()=>(await pilot())?.room).toBe('briar-hollow');
  await page.reload();
  await expect.poll(async()=>(await pilot())?.room).toBe('trail');
  await enter();
  await page.screenshot({path:info.outputPath('safe.png')});
  await walk(12.5,13.35);
  await expect.poll(async()=>(await pilot())?.position.y).toBeLessThan(13.6);
  await expect(page.locator('#feedback')).toContainText('Cross the posts');
  await walk(12.5,10.9);
  const target=await page.waitForFunction(()=>{
   const game=(window as any).__pilot;
   const foe=game.briarPractice()?.field.foe;
   if(foe?.phase!=='warning')return false;
   const feet=game.snapshot().position;
   const point=game.screenPoint(feet.x+1.17,feet.y);
   const box=document.querySelector('canvas')!.getBoundingClientRect();
   return {x:box.left+point.x,y:box.top+point.y};
  },undefined,{timeout:6000});
  const tap=await target.jsonValue();
  await page.touchscreen.tap(tap.x,tap.y);
  await expect(page.locator('#feedback')).toContainText('Dodge onto the footprints');
  await page.screenshot({path:info.outputPath('dodge.png')});
  // Wait on the live frame. Locator retry backoff can consume most of
  // the opening, particularly when several town clients are rendering.
  for(const hp of [7,3]){
   const hit=await page.waitForFunction(hp=>{
    const {foe}=(window as any).__pilot.briarPractice().field;
    const button=document.querySelector('#briar-controls [data-counter]:enabled');
    if(!button||foe.health!==hp||foe.phase!=='opening')return;
    const box=button.getBoundingClientRect();
    return {x:box.left+box.width/2,y:box.top+box.height/2};
   },hp,{timeout:6500});
   const at=await hit.jsonValue();
   await page.touchscreen.tap(at.x,at.y);
  }
  await expect.poll(async()=>(await field())?.foe.phase).toBe('cleared');
  expect((await field()).health).toBe(6);
  await expect(page.locator('#feedback')).not.toContainText('Dodge onto the footprints');
  const proof=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.briarProof);
  await expect.poll(proof).toBe('waiting');
  await page.screenshot({path:info.outputPath('won.png')});
  await button('Walk to the woodland print press').tap();
  await button('Pull woodland print').tap({timeout:10000});
  await expect(button('Display Officially Outdoors')).toBeVisible();
  await expect.poll(proof).toBe('empty');
  await page.screenshot({path:info.outputPath('press.png')});
  await button('Display Officially Outdoors').tap();
  await button('Walk home to the print stand').tap();
  await expect(page.locator('.workshop-print-inspection')).toBeVisible({timeout:25000});
  await page.locator('.print-frames summary').tap();
  await expect(page.locator('[data-frame=midnight]')).toBeDisabled();
  await expect(page.locator('[data-frame=guild]')).toBeDisabled();
  await button('Laurel court').tap();
  await expect(button('Laurel court')).toHaveAttribute('aria-pressed','true');
  await page.screenshot({path:info.outputPath('choice.png')});
  await button('Close panel').tap();
  const frame=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.printTrim);
  await expect.poll(frame).toBe('briar');
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.workshopPrint)).toBe('bailiff-leaf');
  await expect.poll(frame).toBe('briar');
  await page.screenshot({path:info.outputPath('home.png')});
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('A returning winner can find the press through the Journal without another bout',async({browser,baseURL})=>{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:10000});
 try{
  await page.addInitScript(position=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:solo:briar:v1:won','1');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.briarWreath)).toBe(true);
  await tap('Inspect Briar Hollow');
  await tap('Enter the safe clearing');
  await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
  await page.locator('#journal').tap();
  const proof=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.briarProof);
  expect(await proof()).toBe('waiting');
  await tap('Walk to the leaf press');
  await tap('Pull woodland print');
  await expect(page.getByText('Display Officially Outdoors',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>(window as any).__pilot.briarPractice().field.foe.phase)).toBe('patrol');
  await expect.poll(proof).toBe('empty');
  await page.reload();
  await tap('Inspect Briar Hollow');
  await tap('Enter the safe clearing');
  await expect.poll(proof).toBe('empty');
 }finally{await page.close();}
});

for(const touch of [true,false])test('Break the Bailiff guard and pursue on '+(touch?'touch':'keyboard'),async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:touch?360:1000,height:740},hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'});
 try{
  await page.addInitScript(position=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  await button('Inspect Briar Hollow').click({timeout:9000});
  await button('Enter the safe clearing').click();
  await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
  const walk=async(x:number,y:number)=>{
   const position=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});
   const canvas=page.locator('canvas').first();
   if(touch)await canvas.tap({position});else await canvas.click({position});
  };
  const state=()=>page.evaluate(()=>(window as any).__pilot.briarPractice().field);
  await walk(12.5,13.35);
  await expect.poll(async()=>(await state()).player.y).toBeLessThan(13.6);
  await walk(12.5,10.8);
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='warning',null,{timeout:4500});
  const {from,target}=(await state()).foe.warning;
  await walk(from.x+.52*(target.x-from.x),from.y+.52*(target.y-from.y));
  const hit=async()=>{
   await page.waitForFunction(()=>!!document.querySelector('#briar-controls [data-counter]:enabled'),null,{timeout:2400});
   if(touch){
    const bear=(await state()).foe.position;
    await walk(bear.x,bear.y-.85);
   }else await page.keyboard.press('Space');
  };
  // The rod does not cancel a walk. Finish the approach before measuring knockback.
  await page.waitForFunction(()=>!(window as any).__pilot.snapshot().walking&&document.querySelector('#briar-controls [data-counter]')?.textContent==='Drive',null,{timeout:1400});
  await hit();
  await expect.poll(async()=>(await state()).foe.health,{timeout:1000}).toBe(3);
  const field=await state();
  expect(field.health).toBe(6);
  const end=field.foe.position;
  expect(Math.hypot(end.x-field.player.x,end.y-field.player.y)).toBeCloseTo(2.35,1);
  expect(await page.evaluate(()=>(window as any).__pilot.metrics().visual.briarVotes)).toBe(0);
  await page.screenshot({path:info.outputPath('guard-broken.png')});
  await walk((field.player.x+end.x)/2,(field.player.y+end.y)/2);
  await hit();
  await expect.poll(async()=>(await state()).foe.phase).toBe('cleared');
  expect((await state()).health).toBe(6);
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.briarVotes)).toBe(2);
  await page.screenshot({path:info.outputPath('jury.png')});
 }finally{await page.close();}
});

for(const [width,height] of [[360,740],[667,375],[1280,800]])test('The first painted clearing keeps the press under one tap · '+width,async({browser,baseURL})=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true});
 try{
  await page.addInitScript(position=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:solo:briar:v1:won','1');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:7000});
  await tap('Inspect Briar Hollow');
  await page.evaluate(()=>{
   const w=window as any;
   w.pressFrames=[];
   const sample=()=>{
    const pilot=w.__pilot;
    if(pilot.metrics().presentation.presentedRoom==='briar-hollow')w.pressFrames.push(pilot.screenPoint(10.55,14.35));
    if(w.pressFrames.length<6)requestAnimationFrame(sample);
   };
   sample();
  });
  await tap('Enter the safe clearing');
  await page.waitForFunction(()=>(window as any).pressFrames.length===6,null,{timeout:5500});
  const frames=await page.evaluate(()=>(window as any).pressFrames as {x:number;y:number}[]);
  for(const point of frames)expect(Math.hypot(point.x-frames[0].x,point.y-frames[0].y)).toBeLessThan(2);
  await page.locator('canvas').first().tap({position:frames[0]});
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:3000}).toBe('briar-print-press');
  expect(await page.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
 }finally{await page.close();}
});

for(const [width,height] of [[360,740],[667,375],[1280,800]])test('Mossward · catch light at the flank and close to finish · '+width,async({browser,baseURL},info)=>{
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 p.setDefaultTimeout(6000);
 const button=(name:string)=>p.getByRole('button',{name,exact:true});
 const field=()=>p.evaluate(()=>(window as any).__pilot.briarPractice()?.field);
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 const aim=async(x:number,y:number)=>{
  const {pt,rect}=await p.evaluate(pos=>({
   pt:(window as any).__pilot.screenPoint(pos.x,pos.y),
   rect:document.querySelector('canvas')!.getBoundingClientRect().toJSON(),
  }),{x,y});
  expect(pt.y).toBeGreaterThan(0);expect(pt.y).toBeLessThan(rect.height);
  await p.touchscreen.tap(rect.x+pt.x,rect.y+pt.y);
 };
 const reach=async(x:number,y:number)=>{
  await aim(x,y);
  await p.waitForFunction(pt=>{
   const s=(window as any).__pilot.snapshot();
   return Math.hypot(s.position.x-pt.x,s.position.y-pt.y)<.24;
  },{x,y},{timeout:2600});
 };
 try{
  await p.addInitScript(({position,width})=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   for(const key of ['unclaimed:v1:pass','briar:v1:won','moonpool:v1:mica'])localStorage.setItem('ih2:solo:'+key,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:lamp','lagoon/plain');
   localStorage.setItem('ih2:solo:moonpool:v1:lens:lagoon',width===360?'1':'2');
   localStorage.setItem('ih2:local-music','off');localStorage.setItem('ih2:world-effects','off');
  },{position:INKWOOD_BRIAR_PATH.point,width});
  await p.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
  await button('Inspect Briar Hollow').tap();await button('Enter the safe clearing').tap();
  await p.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow');
  await p.locator('#places').tap();
  await (await revealPlace(p,'[data-destination=mossward-practice-post]')).tap();
  await button('Start Mossward drill').tap();
  await expect.poll(async()=>(await field())?.foe.variant).toBe('mossward');
  await p.addStyleTag({content:'#feedback,#briar-controls{visibility:hidden!important}'});
  await reach(14.35,15.2);await reach(12.45,13.3);
  await aim(12.55,10.4);
  await p.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='warning');
  const {from,target}=(await field()).foe.warning;
  const theta=Math.atan2(target.y-from.y,target.x-from.x)+(from.x<12.5?-1:1)*Math.PI/2;
  const offset=(r:number)=>[from.x+r*Math.cos(theta),from.y+r*Math.sin(theta)] as const;
  await aim(...offset(2.22));
  await p.waitForFunction(()=>document.querySelector('[data-counter]:enabled')?.textContent==='Flash',null,{timeout:1600});
  await p.screenshot({path:info.outputPath('petals.png')});
  if(width===1280)await p.keyboard.press('Space');
  else await aim(from.x+Math.sign(Math.cos(theta))*.75,from.y-.9);
  await p.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.health===3,null,{timeout:800});
  await p.screenshot({path:info.outputPath('beam.png')});
  await aim(...offset(.97));
  await p.waitForFunction(()=>!!document.querySelector('[data-counter]:enabled'),null,{timeout:1350});
  await aim(from.x,from.y-.8);
  await expect.poll(async()=>(await field()).foe.phase).toBe('cleared');
  expect((await field()).health).toBe(6);
  await p.reload();
  expect(await p.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:mossward'))).toBe('1');
  expect(errors).toEqual([]);
 }finally{await p.close();}
});
