import {actionSound} from '../src/audio/pan-and-counters.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {test,expect} from '@playwright/test';
import {revealPlace} from './helpers/places.ts';
import {INKWOOD_BRIAR_PATH} from '../src/game/briar-hollow-room.ts';

function recordWorkshopSounds(){
   const played:number[]=[];
   (window as any).preserveSounds=played;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(!this.loop&&this.buffer)played.push(this.buffer.length);
    start.apply(this,args);
   };
}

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
  await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow'&&!document.querySelector('[data-room-frame]'));
  if(touch){
   await page.locator('#field-guide').tap();
   await page.locator('.footwork-guide summary').tap();
   const guide=button('Briar Hollow · Chalk guides');
   await expect(guide).toHaveAttribute('aria-pressed','true');
   await guide.tap();
   await expect(guide).toHaveAttribute('aria-pressed','false');
   await button('Close panel').tap();
  }
  const walk=async(x:number,y:number)=>{
   // Project on the live camera. Locator stability checks can shift a
   // moving target by several frames between projection and release.
   const at=await page.evaluate(p=>{
    const point=(window as any).__pilot.screenPoint(p.x,p.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.left+point.x,y:box.top+point.y};
   },{x,y});
   if(touch)await page.touchscreen.tap(at.x,at.y);else await page.mouse.click(at.x,at.y);
  };
  const state=()=>page.evaluate(()=>(window as any).__pilot.briarPractice().field);
  await walk(12.5,13.35);
  await expect.poll(async()=>(await state()).player.y).toBeLessThan(13.6);
  await walk(12.5,10.8);
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='warning',null,{timeout:4500});
  const {from,target}=(await state()).foe.warning;
  await walk(from.x+.52*(target.x-from.x),from.y+.52*(target.y-from.y));
  const hit=async(drive=false)=>{
   // Test the enabled cue and the end of the approach in the same frame.
   // Project the bear with the camera that is current when we read its position.
   await page.waitForFunction(drive=>{
    const button=document.querySelector('#briar-controls [data-counter]:enabled');
    return !!button&&(!drive||(!(window as any).__pilot.snapshot().walking&&button.textContent==='Drive'));
   },drive,{timeout:drive?4800:8000});
   if(touch){
    const at=await page.evaluate(()=>{
     const pilot=(window as any).__pilot;
     const bear=pilot.briarPractice().field.foe.position;
     const point=pilot.screenPoint(bear.x,bear.y-.85);
     const box=document.querySelector('canvas')!.getBoundingClientRect();
     return {x:box.left+point.x,y:box.top+point.y};
    });
    await page.touchscreen.tap(at.x,at.y);
   }else await page.keyboard.press('Space');
  };
  await hit(true);
  await expect.poll(async()=>(await state()).foe.health,{timeout:1000}).toBe(3);
  const {field,votes}=await page.evaluate(()=>{
   const pilot=(window as any).__pilot;
   return {field:pilot.briarPractice().field,votes:pilot.metrics().visual.briarVotes};
  });
  expect(field.health).toBe(6);
  const end=field.foe.position;
  expect(Math.hypot(end.x-field.player.x,end.y-field.player.y)).toBeCloseTo(2.35,1);
  expect(votes).toBe(0);
  await Promise.all([
   page.screenshot({path:info.outputPath('guard-broken.png')}),
   walk((field.player.x+end.x)/2,(field.player.y+end.y)/2).then(()=>hit()),
  ]);
  await expect.poll(async()=>(await state()).foe.phase).toBe('cleared');
  expect((await state()).health).toBe(6);
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.briarVotes)).toBe(2);
  await page.screenshot({path:info.outputPath('jury.png')});
  await button('Walk to the practice post').click();
  await button('Start another bout').click({timeout:9000});
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.rematch);
  await walk(12.5,13.35);
  await page.waitForFunction(()=>!(window as any).__pilot.snapshot().walking);
  await walk(12.5,10.8);
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.warning?.kind==='sweep',null,{timeout:4100});
  const sweep=(await state()).foe.warning;
  const a=Math.atan2(sweep.target.y-sweep.from.y,sweep.target.x-sweep.from.x);
  await walk(sweep.from.x-Math.cos(a)*1.12,sweep.from.y-Math.sin(a)*1.12);
  await page.waitForFunction(()=>document.querySelector('#briar-controls [data-counter]')?.textContent==='Tug',null,{timeout:4800});
  const [,turned]=await Promise.all([
   page.screenshot({path:info.outputPath('tails.png')}),
   (touch?walk(sweep.from.x+1.16,sweep.from.y-.65):hit()).then(state),
  ]);
  expect(turned.foe.phase).toBe('chase');
  expect(turned.foe.health).toBe(3);
  expect(turned.health).toBe(6);
  await expect(page.locator('#feedback')).toContainText('coat tails object',{timeout:500});
  await page.screenshot({path:info.outputPath('tug.png')});
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.warning?.kind==='lunge',null,{timeout:6000});
  const rush=(await state()).foe.warning;
  await walk(rush.target.x+1.18,rush.target.y);
  await hit();
  await expect.poll(async()=>(await state()).foe.phase,{timeout:4800}).toBe('cleared');
  expect((await state()).health).toBe(6);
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

for(const [width,height] of [[360,740],[667,375],[1280,800]])test('Preserving · both verges to the home pan · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const tap=(name:string)=>button(name).tap({timeout:8500});
 const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 const journal=()=>page.locator('#journal').tap({timeout:4000});
 try{
  await page.addInitScript(recordWorkshopSounds);
  await page.addInitScript(position=>{
   if(sessionStorage.getItem('berry-trip'))return;
   sessionStorage.setItem('berry-trip','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
  await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
  await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow');
  const harvest=async(name:string,id:string)=>{
   if(width!==1280&&id==='berry'){
    const at=await page.evaluate(()=>(window as any).__pilot.screenPoint(308/32-.5,562/32-.5));
    await page.locator('canvas').first().tap({position:at});
   }else{await journal();await tap('Forage · '+name);}
   await page.waitForFunction(id=>localStorage.getItem('ih2:solo:preserves:v1:picked:'+id)==='1',id,{timeout:14000});
   await expect(page.locator('#feedback')).toContainText('picked!');
   await shot(id);
   expect(await page.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
  };
  await harvest('West brambles','berry');
  await harvest('East plum tree','plum');
  await journal();await tap('Walk to the bench for preserves');
  await expect(button('Cook Blackberry jam')).toBeVisible({timeout:47000});
  await tap('Cook Blackberry jam');await shot('pan');
  const draw=async(dx:number,dy:number)=>{
   const canvas=page.locator('#panel canvas').first();
   await canvas.scrollIntoViewIfNeeded();
   const box=(await canvas.boundingBox())!;
   await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
   await page.mouse.down();await page.mouse.move(box.x+box.width/2+dx,box.y+box.height/2+dy,{steps:4});await page.mouse.up();
  };
  await draw(0,39);await draw(45,0);await draw(0,39);
  await expect(page.locator('#panel')).toContainText('Jam apprentice');
  await tap('Cook Golden plum butter');await draw(42,0);await draw(0,-36);await draw(0,39);
  await tap('Cook Contempt of tart');
  for(const name of ['Slice across the plums','Press the blackberries down','Fold the fruit upward','Stir across the pan','Press the lid down'])
   await button(name).press('Enter',{timeout:3000});
  await expect(page.locator('#panel')).toContainText('Keeper of the Lid');
  await expect(button('Press the lid down')).toHaveCount(0);
  await expect(page.locator('.preserve-pan [role=status]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button('Take preserves to the Hollow sign')).toBeFocused();
  const heard=await page.evaluate(()=>(window as any).preserveSounds as number[]);
  for(const id of ['pluck-fruit','crush-fruit','slice-fruit','wooden-spoon','jar-lid'] as const)expect(heard,id).toContain(actionSound(id,AUDIO_RATE).length);
  await shot('finished');await tap('Close panel');
  await page.reload();
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().presentation?.presentedRoom==='workshop',null,{timeout:9000});
  await shot('shelf');await journal();
  await expect(page.locator('#panel')).toContainText('Preserving 3/3');
  await expect(button('Cook Contempt of tart')).toHaveCount(0);
  if(width===360){
   await tap('Take preserves to the Hollow sign');
   await expect(button('Enter the safe clearing')).toBeVisible({timeout:41000});
   await tap('Enter the safe clearing');
   await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow');
   const food=button('Eat jam oatcake, up to 4 Health, one left');
   await expect(food).toBeDisabled();
   for(const y of [13.1,10.7]){
    const at=await page.evaluate(y=>(window as any).__pilot.screenPoint(12.5,y),y);
    await page.locator('canvas').first().tap({position:at});
    await page.waitForFunction(y=>(window as any).__pilot.snapshot().position.y<y+.12,y,{timeout:2000});
   }
   await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.health===2,null,{timeout:9500});
   await shot('hurt');await food.tap();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
   await expect(button('Eat jam oatcake, up to 4 Health, none left')).toBeDisabled();
   await shot('healed');
  }
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Tapping fruit walks to it and steering away leaves the harvest intact',async({page,baseURL},info)=>{
 await page.setViewportSize({width:1280,height:800});
 await page.addInitScript(position=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
 },INKWOOD_BRIAR_PATH.point);
 await page.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click({timeout:8000});
 await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
 await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow');
 const fruit=()=>page.evaluate(()=>localStorage.getItem('ih2:solo:preserves:v1:picked:berry'));
 const pick=async()=>{
  const position=await page.evaluate(()=>(window as any).__pilot.screenPoint(1.8,9.9));
  await page.locator('canvas').first().click({position});
 };
 await page.screenshot({path:info.outputPath('ripe.png')});
 await pick();
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().walking,null,{timeout:1700});
 await page.keyboard.down('ArrowRight');
 try{await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.x>12.75,null,{timeout:2200});}
 finally{await page.keyboard.up('ArrowRight');}
 expect(await fruit()).toBe(null);
 await pick();await expect.poll(fruit,{timeout:7000}).toBe('1');
 await expect(page.locator('#feedback')).toContainText('Blackberries picked!');
 await page.screenshot({path:info.outputPath('blossom.png')});
 await page.keyboard.press('e');
 await expect(page.locator('#feedback')).toContainText('Already picked');
 expect(await fruit()).toBe('1');
});

test('Touch the recovering Bailiff twice to follow through without a stray walk',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
 try{
  await page.addInitScript(position=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:world-effects','off');
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  const tap=async(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:9000});
  await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
  await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
  const walk=async(x:number,y:number)=>{
   const position=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});
   await page.locator('canvas').first().tap({position});
  };
  await walk(12.5,13.35);
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<13.6);
  await walk(12.5,10.9);
  const target=await page.waitForFunction(()=>{
   const p=(window as any).__pilot;
   const {foe,player}=p.briarPractice().field;
   return foe.phase==='warning'&&player;
  },null,{timeout:5500});
  const feet=await target.jsonValue();
  await walk(feet.x+1.17,feet.y);
  await page.waitForFunction(()=>!(window as any).__pilot.snapshot().walking&&(window as any).__pilot.briarPractice().field.foe.phase==='opening',null,{timeout:8500});
  const planted=await page.evaluate(()=>(window as any).__pilot.briarPractice().field.player);
  for(const mode of ['data-counter','data-follow-up']){
   const live=await page.waitForFunction(mode=>{
    const p=(window as any).__pilot;
    const {foe}=p.briarPractice().field;
    if(foe.phase!=='opening'||!document.querySelector('#briar-controls ['+mode+']:enabled'))return;
    const point=p.screenPoint(foe.position.x,foe.position.y-.85);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.left+point.x,y:box.top+point.y};
   },mode,{timeout:8500});
   const at=await live.jsonValue();
   await page.touchscreen.tap(at.x,at.y);
  }
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='cleared',null,{timeout:2600});
  const state=await page.evaluate(()=>(window as any).__pilot.briarPractice().field);
  expect(state.health).toBe(6);
  expect(state.player).toEqual(planted);
  expect(await page.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBeFalsy();
  await page.screenshot({path:info.outputPath('return-swing.png')});
 }finally{await page.close();}
});

for(const [width,height] of [[360,740],[667,375],[1280,800]])test('Spend one jam ration to turn the rush and counter at the basket · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({hasTouch:true,viewport:{width,height},reducedMotion:width===667?'reduce':'no-preference'});
 const faults:string[]=[];
 page.on('pageerror',e=>faults.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))faults.push(r.url());});
 try{
  await page.addInitScript(({entry,pad})=>{
   const w=window as any;
   w.key=-1;
   if(pad){
    localStorage.setItem('ih2:field-controller:v1','1');
    Object.defineProperty(navigator,'getGamepads',{value:()=>[{mapping:'standard',axes:[0,0],connected:true,index:0,
     buttons:Array.from({length:16},(_,i)=>({pressed:i===w.key,value:Number(i===w.key)}))}]});
   }
   localStorage.setItem('ih2:briar-chalk:v1','off');
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:entry}));
   for(const mark of ['picked:berry','made:berry'])localStorage.setItem('ih2:solo:preserves:v1:'+mark,'1');
  },{entry:INKWOOD_BRIAR_PATH.point,pad:width===667});
  await page.goto(baseURL+'/');
  const field=()=>page.evaluate(()=>(window as any).__pilot.briarPractice().field);
  const tap=async(x:number,y:number)=>{
   const pt=await page.evaluate(p=>{
    const spot=(window as any).__pilot.screenPoint(p.x,p.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.left+spot.x,y:box.top+spot.y};
   },{x,y});
   await page.touchscreen.tap(pt.x,pt.y);
  };
  await page.getByRole('button',{name:'Inspect Briar Hollow'}).tap();
  await page.getByRole('button',{name:'Enter the safe clearing'}).tap();
  await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow'&&!document.querySelector('[data-room-frame]'));
  await page.screenshot({path:info.outputPath('picnic.png')});
  await tap(12.5,13.35);
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<13.6);
  await tap(12.5,10.8);
  await page.waitForFunction(()=>document.querySelector('#feedback')?.textContent?.startsWith('Throw jam'),null,{timeout:5800});
  const x=width===360?9.6:15.4;
  if(width===360)await tap(x,10.12);
  if(width===1280)await page.keyboard.press('Digit2');
  if(width===667)await page.evaluate(()=>{(window as any).key=1;});
  await page.waitForFunction(()=>!(window as any).__pilot.briarPractice().field.snack,null,{timeout:1800});
  await page.evaluate(()=>{(window as any).key=-1;});
  await page.keyboard.press('Digit1');
  const aimed=await field();
  expect(aimed.foe.warning.target).toEqual({x,y:10.55});
  await page.screenshot({path:info.outputPath('toss.png')});
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='opening',null,{timeout:5900});
  const stuck=await field();
  expect(stuck.health).toBe(6);expect(stuck.foe.health).toBe(7);
  expect(stuck.foe.position).toEqual({x,y:10.55});
  await Promise.all([
   page.screenshot({path:info.outputPath('sticky.png')}),
   tap(x+(x<12.5?1.15:-1.15),10.55),
  ]);
  for(const hp of [7,3]){
   await page.waitForFunction(hp=>(window as any).__pilot.briarPractice().field.foe.health===hp&&!!document.querySelector('#briar-controls [data-counter]:enabled'),hp,{timeout:4500});
   await tap(x,9.7);
  }
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='cleared',null,{timeout:2000});
  expect((await field()).snack).toBe(false);
  expect((await field()).health).toBe(6);
  await page.screenshot({path:info.outputPath('won.png')});
  expect(faults).toEqual([]);
 }finally{await page.close();}
});

for(const [width,height] of [[320,640],[360,740],[667,375],[1280,800]])test('Lure a rush into the western hive without jam or chalk · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({hasTouch:true,viewport:{width,height},reducedMotion:width===667?'reduce':'no-preference'});
 const faults:string[]=[];
 page.on('pageerror',e=>faults.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))faults.push(r.url());});
 try{
  await page.addInitScript(entry=>{
   localStorage.setItem('ih2:briar-chalk:v1','off');
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:entry}));
  },INKWOOD_BRIAR_PATH.point);
  await page.goto(baseURL+'/');
  const field=()=>page.evaluate(()=>(window as any).__pilot.briarPractice().field);
  const tap=async(x:number,y:number)=>{
   const pt=await page.evaluate(p=>{
    const spot=(window as any).__pilot.screenPoint(p.x,p.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.left+spot.x,y:box.top+spot.y};
   },{x,y});
   await page.touchscreen.tap(pt.x,pt.y);
   return pt;
  };
  await page.getByRole('button',{name:'Inspect Briar Hollow'}).tap();
  await page.getByRole('button',{name:'Enter the safe clearing'}).tap();
  await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow'&&!document.querySelector('[data-room-frame]'));
  const walk=async(x:number,y:number)=>{
   await page.waitForTimeout(65);
   await tap(x,y);
   await page.waitForFunction(({x,y})=>{
    const p=(window as any).__pilot.snapshot().position;
    return Math.hypot(x-p.x,y-p.y)<.27&&!(window as any).__pilot.snapshot().walking;
   },{x,y},{timeout:1800}).catch(async e=>{
    console.log(x,y,(await field()).player);
    await page.screenshot({path:info.outputPath('miss.png')});throw e;
   });
  };
  if(width===1280){
   // Still free to ignore the scout and walk every step.
   await walk(9.58,15.35);
   await walk(7.28,15.26);
   await walk(7.22,14.6);
   await walk(7.22,12.8);
   await walk(7.22,10.8);
   await walk(7.22,8.72);
   await walk(8.36,8.72);
  }else{
   await page.screenshot({path:info.outputPath('scout-gate.png')});
   if(width===320){
    await tap(8.48,15.12);
    await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.x<11.8,null,{timeout:1600});
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(230);
    await page.keyboard.up('ArrowRight');
    await page.waitForTimeout(250);
    expect((await field()).player.x).toBeGreaterThan(11);
    expect(await page.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBe(false);
   }
   if(width===360){
    await tap(8.48,15.12);
    await page.waitForTimeout(120);
    await walk(11.7,15.4); // fresh ground interrupts, even inside the repeat window
   }
   const petals=await tap(8.48,15.12);
   if(width===360){
    // Fingers land on the same glass while the camera follows the walk.
    await page.waitForTimeout(220);
    await page.touchscreen.tap(petals.x,petals.y);
   }
   await page.waitForFunction(()=>{
    const s=(window as any).__pilot.snapshot();
    return Math.hypot(s.position.x-7.22,s.position.y-10.8)<.08&&!s.walking;
   },null,{timeout:4300});
   await page.waitForTimeout(300);
   expect((await field()).foe.phase).toBe('patrol');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:comb'))).toBeNull();
   await page.screenshot({path:info.outputPath('scout-near.png')});
   await page.waitForTimeout(65);
   await tap(7.04,7.29); // aim at the straw, not the walkable stones
   await page.waitForFunction(()=>{
    const s=(window as any).__pilot.snapshot();
    return Math.hypot(s.position.x-8.36,s.position.y-8.72)<.27&&!s.walking;
   },null,{timeout:2200});
   expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:comb'))).toBeNull();
  }
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='warning',null,{timeout:4500});
  await page.screenshot({path:info.outputPath('aim.png')});
  await walk(9.25,10.12);
  await page.waitForFunction(()=>localStorage.getItem('ih2:solo:briar:v1:comb')==='1',null,{timeout:2400});
  await page.waitForTimeout(250);
  const f=await field();
  expect(f.foe.health).toBe(7);
  expect(f.health).toBe(6);
  expect(f.snack).toBe(true);
  // The swarm screenshot alone took 842 ms on the public runner. Keep
  // both real taps inside the same opening while encoding the image.
  const counter=async()=>{
   for(const hp of [7,3]){
    await page.waitForFunction(hp=>(window as any).__pilot.briarPractice().field.foe.health===hp&&!!document.querySelector('#briar-controls [data-counter]:enabled'),hp,{timeout:2000});
    await tap(f.foe.position.x,f.foe.position.y-.85);
   }
  };
  await Promise.all([page.screenshot({path:info.outputPath('swarm.png')}),counter()]);
  await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='cleared',null,{timeout:2000});
  await page.reload();
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:comb'))).toBe('1');
  expect(faults).toEqual([]);
 }finally{await page.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]])test('Roll wild wax, leave mid-turn, light one candle and call the honey moth · '+width,async({browser},info)=>{
 const page=await browser.newPage({hasTouch:true,viewport:{width,height},reducedMotion:width===667?'reduce':'no-preference'});
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const shot=async(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 const status=()=>page.evaluate(()=>localStorage.getItem('ih2:solo:preserves:v1:wax'));
 try{
  await page.addInitScript(recordWorkshopSounds);
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:solo:briar:v1:comb','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
  });
  await page.goto('/');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await shot('bare');
  const start=async()=>{
   await page.locator('#journal').tap();
   await button('Roll a beeswax candle').tap({timeout:4000});
  };
  await start();
  await button('Turn the wax').tap();
  await button('Close panel').tap();
  expect(await status()).toBeNull();
  await start();await shot('sheet');
  if(width===1280){
   const box=(await page.locator('.preserve-pan canvas').boundingBox())!;
   await page.mouse.move(box.x+box.width*.12,box.y+box.height*.42);
   await page.mouse.down();
   await page.mouse.move(box.x+box.width*.89,box.y+box.height*.42,{steps:10});
   await page.mouse.up();
  }else for(let n=0;n<6;n++){
   if(width===667)await page.keyboard.press('Enter');else await button('Turn the wax').tap();
  }
  await button('Light the wick').tap({timeout:2500});
  expect(await status()).toBe('lit');
  const heard=()=>page.evaluate(()=>(window as any).preserveSounds as number[]);
  expect(await heard()).toContain(actionSound('strike-match',AUDIO_RATE).length);
  await shot('lit');
  await button('Close panel').tap();
  await page.reload();
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  expect(await status()).toBe('lit');
  await page.waitForTimeout(425);await shot('home');
  // The wick is stationary at home. A locator stability wait and a
  // cross-process status read can exceed the entire 440 ms double-tap
  // guard on software graphics. Check the intermediate save in the page
  // as the next trusted pointer arrives, before the game sees that tap.
  const wick=await page.evaluate(()=>{
   const canvas=document.querySelector('canvas')!;
   const point=(window as any).__pilot.screenPoint(8.5,2.75);
   const rect=canvas.getBoundingClientRect();
   const hits:{at:number;wax:string|null}[]=[];
   (window as any).wickHits=hits;
   canvas.addEventListener('pointerdown',e=>{
    if(e.isTrusted&&e.pointerType==='touch')hits.push({
     at:performance.now(),wax:localStorage.getItem('ih2:solo:preserves:v1:wax'),
    });
   },true);
   return {x:rect.x+point.x,y:rect.y+point.y};
  });
  const tapWick=()=>page.touchscreen.tap(wick.x,wick.y);
  await tapWick();
  await page.waitForTimeout(90);
  await tapWick();
  const hits=await page.evaluate(()=>(window as any).wickHits as {at:number;wax:string|null}[]);
  expect(hits.map(hit=>hit.wax)).toEqual(['lit','cool']);
  expect(hits[1].at-hits[0].at).toBeLessThan(440);
  expect(await status()).toBe('cool');
  await page.waitForTimeout(500);
  expect(await status()).toBe('cool');
  await shot('cool');
  await tapWick();
  await expect.poll(status,{timeout:2200}).toBe('lit');
  const played=await heard();
  for(const id of ['strike-match','snuff'] as const){
   expect(played.filter(n=>n===actionSound(id,AUDIO_RATE).length),id).toHaveLength(1);
  }
  for(const name of ['Snuff beeswax candle','Relight beeswax candle']){
   await page.locator('#journal').tap();
   await button(name).tap();
   expect(await status()).toBe(name.startsWith('Snuff')?'cool':'lit');
   await button('Close panel').tap();
  }
 }finally{await page.close();}
});

test('A lit candle calls a fruit guide and walking away cancels its first trip',async({browser},info)=>{
 const p=await browser.newPage({hasTouch:true,viewport:{width:360,height:740},reducedMotion:'reduce'});
 const berry=()=>p.evaluate(()=>localStorage.getItem('ih2:solo:preserves:v1:picked:berry'));
 try{
  await p.addInitScript(position=>{
   localStorage.setItem('ih2:solo:briar:v1:comb','1');
   localStorage.setItem('ih2:solo:preserves:v1:wax','lit');
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
  },INKWOOD_BRIAR_PATH.point);
  await p.goto('/');
  for(const name of ['Inspect Briar Hollow','Enter the safe clearing'])await p.getByRole('button',{name}).tap();
  await p.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow'&&!document.querySelector('[data-room-frame]'));
  const moth=async()=>{
   const at=await p.evaluate(()=>(window as any).__pilot.screenPoint(7.95,16.54));
   await p.locator('canvas').first().tap({position:at});
   await expect(p.locator('#feedback')).toContainText('Walking to West brambles',{timeout:2000});
  };
  await p.screenshot({path:info.outputPath('guides.png')});
  await moth();
  await p.keyboard.down('ArrowUp');await p.waitForTimeout(120);await p.keyboard.up('ArrowUp');
  await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBe(false);
  expect(await berry()).toBeNull();
  await moth();
  await expect.poll(berry,{timeout:8200}).toBe('1');
  expect(await p.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
  await p.screenshot({path:info.outputPath('flowers.png')});
 }finally{await p.close();}
});
