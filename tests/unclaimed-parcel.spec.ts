import {renderStep} from '../src/audio/footfalls.ts';
import {test,expect} from '@playwright/test';
import {CAVE_CUES,caveSound} from '../src/audio/moonpool.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {revealPlace} from './helpers/places.ts';

test('a solo letter crosses Inkwood, survives reload and returns to Pip without changing supplies',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(request.url().includes('/api/'))errors.push(request.url());});
 const tap=async(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:18000});
 const stock=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
 const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 try{
  await page.goto(baseURL+'/');await ready();
  const before=await stock();
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=bridge]')).tap();
  await expect(page.locator('#feedback')).toContainText('At Bridge committee',{timeout:15000});
  await page.locator('#interact').tap();
  await tap('Inkwood · a parcel for a tree');
  await tap('Take the parcel · track the cart');
  await expect(page.locator('#panel-body')).toContainText('A trail of sawdust',{timeout:18000});
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('trail');
  await page.screenshot({path:info.outputPath('inkwood.png')});
  await page.locator('#journal').tap();
  await tap('Inkwood · follow the parcel');
  await tap('Look for the wren at the bird sign');
  await tap('Inspect the retired post');
  await expect(page.getByRole('img',{name:/bare twig nest/})).toBeVisible({timeout:15000});
  await tap('Close panel');
  await page.screenshot({path:info.outputPath('bare.png')});
  await page.locator('#interact').tap();
  await tap('In the hollow at the roots');
  await expect(page.locator('#panel-body')).toContainText('A vole');
  await tap('Between the arrows');
  await expect(page.getByRole('img',{name:/red wool liner/})).toBeVisible();
  await tap('Close panel');
  await page.screenshot({path:info.outputPath('lined.png')});
  await page.locator('#interact').tap();
  await tap('Walk to Pip');
  await tap('Inkwood · follow the parcel');
  await tap('Keep the signed receipt');
  await expect(page.locator('#panel-title')).toHaveText('Signed for in Inkwood');
  await page.screenshot({path:info.outputPath('receipt.png')});
  await tap('Inkwood · Trail map');
  await expect(page.getByRole('button',{name:'Walk to Echo Cleft'})).toBeVisible();
  await page.screenshot({path:info.outputPath('receipt-map.png')});
  await tap('Back to signed receipt');
  await tap('Follow the bells');
  await expect(page.locator('#panel-title')).toHaveText('Echo Cleft',{timeout:18000});
  await tap('Close panel');
  await page.screenshot({path:info.outputPath('cleft.png')});
  await page.locator('#interact').tap();
  const bell=(name:string)=>page.locator('[data-bell='+name+']').tap();
  await bell('Wing');
  await expect(page.locator('#panel-body')).toContainText('resets the latch');
  await page.locator('.echo-hint summary').tap();
  await bell('Star');
  await page.screenshot({path:info.outputPath('chimes.png')});
  await bell('Root');await bell('Wing');
  await expect(page.locator('#panel-body')).toContainText('brass printing plate');
  await tap('Close panel');
  await page.reload();await ready();
  await page.locator('#journal').tap();
  await page.locator('[data-activity-open=bench]').tap();
  await tap('Take the brass plate to the bench');
  await expect(page.getByRole('button',{name:'Print the bat’s night post'})).toBeInViewport({timeout:18000});
  await tap('Print the bat’s night post');
  await tap('Ink the plate');await tap('Pull the print');
  await expect(page.locator('.night-shift-art')).toBeVisible();
  await page.screenshot({path:info.outputPath('print.png')});
  const display=()=>page.evaluate(()=>localStorage.getItem('ih2:river-print:v1'));
  expect(await display()).toBeNull();
  await tap('Display The night shift');
  await tap('Walk to the print stand');
  await expect(page.locator('.workshop-print-inspection')).toBeVisible();
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.workshopPrint)).toBe('night-shift');
  await page.screenshot({path:info.outputPath('stand.png')});
  expect(await display()).toBe('night-shift');
  expect(await stock()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Moonpool redirects the beam and Stamp can travel home or rest',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:1120,height:800},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:7500});
 const game=()=>page.evaluate(()=>(window as any).__pilot?.snapshot());
 const moth=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.postMoth);
 const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 try{
  await page.addInitScript(()=>{
   const played:number[]=[];
   (window as any).__caveAudio=played;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(!this.loop&&this.buffer)played.push(this.buffer.length);
    start.apply(this,args);
   };
   if(sessionStorage.getItem('cleft-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   sessionStorage.setItem('cleft-test','1');
  });
  await page.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
  await page.goto(baseURL+'/');
  await expect.poll(async()=>(await game())?.room).toBe('trail');
  await page.locator('#interact').tap();
  await tap('Descend to Moonpool');
  await expect.poll(async()=>(await game())?.room).toBe('moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await shot('entry');
  const audio=()=>page.evaluate(()=>(window as any).__caveAudio as number[]);
  expect(await audio()).toEqual([]);
  await tap('Sound settings');await tap('Turn on effects');
  await expect(page.getByRole('button',{name:'Turn off effects',exact:true})).toBeVisible();
  await tap('Close panel');
  const walk=async(id:string)=>{
   await page.locator('#places').tap();
   await (await revealPlace(page,'[data-destination='+id+']')).tap({timeout:4000});
   await expect.poll(async()=>(await game())?.nearby,{timeout:10000}).toBe(id);
  };
  await walk('post-map');
  await page.locator('#interact').tap();
  await tap('Walk to West mirror');
  for(let i=0;i<3;i++)await tap('Turn clockwise');
  await tap('Walk to East mirror');
  await expect(page.getByText(/Facing east/)).toBeVisible({timeout:9000});
  await tap('Close panel');await shot('beam');
  await page.setViewportSize({width:360,height:740});
  await page.locator('#interact').tap();
  for(let i=0;i<3;i++)await tap('Turn clockwise');
  await tap('Walk to Dead letter office');
  await tap('Invite Stamp to follow');
  await tap('Close panel');
  await expect.poll(moth).toBe(true);
  await shot('stamp');
  const played=await audio();
  for(const step of ['pool-left','pool-right'] as const){
   expect(played).toContain(renderStep(step,AUDIO_RATE).length);
  }
  for(const cue of CAVE_CUES)expect(played).toContain(caveSound(cue,AUDIO_RATE).length);
  await page.reload();
  await expect.poll(async()=>(await game())?.room).toBe('trail');
  await expect.poll(moth).toBe(true);
  await shot('trail');
  await page.locator('#journal').tap();
  await tap('Let Stamp rest at the office');
  await tap('Close panel');
  await expect.poll(moth).toBe(false);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Moon mica crosses the trail into a reversible workshop lamp without spending bag supplies',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:10000});
 const lamp=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.moonLamp);
 const bag=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('mica-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:west','east');
   localStorage.setItem('ih2:solo:moonpool:v1:east','north');
   sessionStorage.setItem('mica-test','1');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  const before=await bag();
  await page.locator('#interact').tap();
  await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=east-mirror]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:10000}).toBe('east-mirror');
  await page.locator('#interact').tap();
  for(let i=0;i<3;i++)await tap('Turn clockwise');
  await tap('Walk to Moon mica');
  await tap('Gather moon mica');
  await tap('Take the mica to the work bench');
  await page.getByRole('button',{name:'Make a Moonpool lamp',exact:true}).tap({timeout:30000});
  await expect(page.getByRole('button',{name:/Violet opal/})).toBeDisabled();
  await expect(page.getByRole('button',{name:/Brass vines/})).toBeDisabled();
  await expect(page.getByText('Put the lamp away',{exact:true})).toBeHidden();
  await tap('Honey');
  await expect(page.locator('#panel')).toContainText('follow the moths to Inkwood Glasshouse');
  await page.screenshot({path:info.outputPath('cut.png')});
  await tap('Fit beside the work bench');
  await tap('Close panel');
  await expect.poll(lamp).toBe('moon-lamp-amber');
  await page.reload();
  await expect.poll(lamp).toBe('moon-lamp-amber');
  await page.screenshot({path:info.outputPath('installed.png')});
  await page.locator('#interact').tap();
  await tap('Refit the Moonpool lamp');
  await tap('Put the lamp away');
  await tap('Close panel');
  await expect.poll(lamp).toBeNull();
  expect(await bag()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('a signed parcel starts a personal trail of town gossip that leads back to the lookout',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const press=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:18000});
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:browser-resident:v1',JSON.stringify({version:1,name:'Nell',look:'bea'}));
   for(const key of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  const stock=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
  const before=await stock();
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=courier]')).tap();
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='courier');
  await page.locator('#interact').tap();
  for(const [text,label] of [['forwarded','Ask Marlow about the worm'],['paperwork','Visit Jun about the nest'],['tracks','Walk to the birdwatching sign']]){
   const line=page.locator('.inkwood-news');
   await expect(line).toContainText(text,{timeout:16000});
   await expect(line).toContainText('Nell');
   await expect(page.getByRole('button',{name:label,exact:true})).toBeInViewport({ratio:0.99});
   await page.screenshot({path:info.outputPath(text+'.png')});
   await press(label);
  }
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='lookout');
  await expect(page.locator('#panel[open]')).toBeVisible();
  expect(await stock()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const [width,height] of [[320,640],[568,320],[1280,800],[390,790]])test('Toll Mole · '+(width===390?'walk from the dig to Nell’s loom':'dodge, cut Rootglass and return to the lit workshop')+' at '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:18000});
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('dig'))return;
   sessionStorage.setItem('dig','1');
   for(const key of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:mica','1');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');await ready();
  const stock=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
  const before=await stock();
  await page.locator('#journal').tap();
  await tap('Follow the rumbling to the stump');
  await page.getByRole('button',{name:'Toll Mole · Dig for Rootglass',exact:true}).waitFor({timeout:18000});
  await tap('Close panel');await page.screenshot({path:info.outputPath('stump-'+width+'.png')});
  await page.locator('#interact').tap();
  await tap('Toll Mole · Dig for Rootglass');
  const tiles=page.locator('.mole-bank button'),status=page.locator('.toll-mole [role=status]');
  await expect(tiles).toHaveCount(9);
  await expect(status).toBeInViewport({ratio:.99});
  for(const tile of await tiles.all()){
   await expect(tile).toBeInViewport({ratio:.99});
   expect((await tile.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await page.screenshot({path:info.outputPath('mole-'+width+'.png')});
  if(width===320){
   for(let i=0;i<2;i++)await page.locator('.mole-bank button:enabled[aria-label*="Tunnel"]').first().tap();
   await expect(status).toContainText('Dig adjourned');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:rootglass:v1'))).toBeNull();
   await tap('Dig again');
  }
  const first=(await tiles.first().getAttribute('aria-label'))!.includes('Crystal')?0:2;
  for(const [i,step] of [first,4,8-first,4].entries()){
   if(width===1280)await page.keyboard.press(String(step+1));
   else await tiles.nth(step).tap();
   await expect(status).toContainText(i===3?'Rootglass earned':(6-i)+' moves');
  }
  await expect(page.locator('.toll-mole')).toContainText('One crystal does both.');
  await page.screenshot({path:info.outputPath('won-'+width+'.png')});
  if(width===390){
   await tap('Walk to Nell · Learn to weave a sash');
   await expect(page.getByRole('button',{name:'Weave Flying shuttle'})).toBeVisible({timeout:38000});
   expect(await page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('rug-counter');
   expect(await stock()).toEqual(before);expect(errors).toEqual([]);
   await expect(page.locator('.loom-desk')).toContainText('Rootglass sash · Weave Windfall first.');
   await page.screenshot({path:info.outputPath('nell.png')});
   return;
  }
  await tap('Take Rootglass to the bench');await tap('Make a Moonpool lamp');
  await tap('Rootglass');await page.screenshot({path:info.outputPath('cut-'+width+'.png')});
  await tap('Fit beside the work bench');await tap('Close panel');
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual?.moonLamp)).toBe('moon-lamp-rootglass');
  await page.screenshot({path:info.outputPath('home-'+width+'.png')});
  expect(await stock()).toEqual(before);expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const reduced of [false,true])test('Inkwood bridge prepares the far bank and returns to the same town feet · '+(reduced?'still':'stride'),async({browser},info)=>{
 const page=await browser.newPage({viewport:{width:reduced?360:1100,height:760},hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'});
 const requests:string[]=[],errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{
  const path=new URL(request.url()).pathname;
  if(/\/trail-(ground|landmark-.+)\.svg$/.test(path))requests.push(path);
 });
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:12.6}}));
  });
  await page.goto('/?sky-study=1&phase=dusk&weather=clear');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  const state=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
  const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
  expect((await state()).nearby).toBe('trail-gate');
  await expect.poll(()=>new Set(requests).size).toBe(4);
  await page.evaluate(()=>{
   const stride=(window as any).bridgeSteps={out:0,back:0};
   const sample=()=>{
    const v=(window as any).__pilot.metrics().visual;
    if(v?.crossing?.to==='trail')stride.out=Math.max(stride.out,v.landingOffset);
    if(v?.crossing?.to==='square')stride.back=Math.min(stride.back,v.landingOffset);
    if(v?.crossing?.to!=='square'||v.landingOffset)requestAnimationFrame(sample);
   };
   requestAnimationFrame(sample);
  });
  const cross=async(to:string)=>{
   await page.locator('#interact').tap();
   await expect.poll(async()=>(await visual())?.crossing?.to).toBe(to);
   await expect.poll(async()=>(await visual()).landingOffset).toBe(0);
   await page.screenshot({path:info.outputPath(to+'.png')});
   return (await visual()).crossing;
  };
  const out=await cross('trail');
  expect((await state()).position).toEqual({x:9,y:22});
  await page.keyboard.down('ArrowDown');
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='trail-exit',null,{timeout:3000});
  await page.keyboard.up('ArrowDown');
  const back=await cross('square');
  await expect(page.locator('#feedback')).toContainText('Pip’s footbridge');
  expect((await state()).position).toEqual({x:25.5,y:12.6});
  const steps=await page.evaluate(()=>(window as any).bridgeSteps);
  const {writeFileSync}=await import('node:fs');
  writeFileSync(info.outputPath('bridge.json'),JSON.stringify({out,back,steps,requests}));
  if(reduced)expect(steps).toEqual({out:0,back:0});
  else{expect(steps.out).toBeGreaterThan(0);expect(steps.back).toBeLessThan(0);}
  if(reduced){
   // Tapping the boards themselves should work twice without a menu or
   // another round of requests, including a short landscape return.
   for(const [width,height,x,y,room] of [[320,690,25.5,11,'trail'],[844,390,9,24,'square']] as const){
    await page.setViewportSize({width,height});
    // CSS can already report the new width while screenPoint still
    // projects onto the previous frame. Wait for the displayed playfield.
    await expect.poll(()=>page.evaluate(()=>{
     const v=(window as any).__pilot.metrics().visual.camera;
     const world=document.querySelector('.world-wrap')!.getBoundingClientRect();
     const canvas=document.querySelector('canvas')!.getBoundingClientRect();
     return canvas.width>innerWidth*.9&&Math.abs(canvas.width-world.width)<1&&Math.abs(canvas.height-world.height)<1&&
      Math.abs(v.worldView.width*v.zoom-world.width)<1&&Math.abs(v.worldView.height*v.zoom-world.height)<1;
    })).toBe(true);
    const tap=await page.evaluate(([x,y])=>{
     const p=(window as any).__pilot.screenPoint(x,y);
     const rect=document.querySelector('canvas')!.getBoundingClientRect();
     return {x:rect.x+p.x,y:rect.y+p.y};
    },[x,y]);
    await page.touchscreen.tap(tap.x,tap.y);
    await expect.poll(async()=>(await visual())?.crossing?.to).toBe(room);
   }
   expect((await state()).position).toEqual({x:25.5,y:12.6});
  }
  expect(requests).toHaveLength(4);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('a dropped Inkwood preview retries on entry without changing the parcel or buying a second crossing',async({page},info)=>{
 let tries=0;
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/art/trail/trail-ground.svg',route=>++tries===1?route.abort():route.continue());
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:12.6}}));
 });
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 await expect.poll(()=>tries).toBe(1);
 const parcel=()=>page.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('ih2:solo:unclaimed:')).sort());
 const before=await parcel();
 await page.keyboard.down('ArrowDown');
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y>=17.7);
 await page.keyboard.up('ArrowDown');
 await page.keyboard.down('ArrowUp');
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='trail-gate');
 await page.keyboard.up('ArrowUp');
 expect(tries).toBe(1);
 await page.locator('#interact').click();
 await page.waitForFunction(()=>(window as any).__pilot.metrics().visual?.crossing?.to==='trail');
 const state=await page.evaluate(()=>(window as any).__pilot.snapshot());
 expect(state).toMatchObject({room:'trail',position:{x:9,y:22}});
 expect(tries).toBe(2);
 expect(await parcel()).toEqual(before);
 await page.screenshot({path:info.outputPath('recovered.png')});
 expect(errors).toEqual([]);
});

for(const mode of ['prepared','interrupted','unsupported'] as const)test('Inkwood bank painting · '+mode,async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:760});
 await page.addInitScript(mode=>{
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:12.6}}));
  // Stall only the optional forest painter. Leave music workers alone.
  const painters=new WeakSet<Worker>();
  const counters=(window as any).painting={started:0,stopped:0};
  const send=Worker.prototype.postMessage;
  const stop=Worker.prototype.terminate;
  Worker.prototype.postMessage=function(data,options?:any){
   if(data?.ridge&&data?.bank){
    painters.add(this);counters.started++;
    if(mode==='interrupted')return;
    if(mode==='unsupported')throw new Error('Simulated worker startup failure');
   }
   return send.call(this,data,options);
  };
  Worker.prototype.terminate=function(){
   if(painters.delete(this))counters.stopped++;
   return stop.call(this);
  };
 },mode);
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
 const counts=()=>page.evaluate(()=>(window as any).painting);
 await expect.poll(async()=>(await counts()).started).toBe(1);
 if(mode==='prepared'){
  await expect.poll(async()=>(await visual()).trailPaint).toBe(2);
  expect((await counts()).stopped).toBe(1);
 }else expect((await visual()).trailPaint).toBe(0);
 await page.locator('#interact').click();
 await expect.poll(async()=>(await visual())?.crossing?.to).toBe('trail');
 expect((await counts()).stopped).toBe(1);
 expect((await visual()).trailPaint).toBe(2);
 await expect.poll(async()=>(await visual()).landingOffset).toBe(0);
 await page.screenshot({path:info.outputPath('forest.png')});
 expect(errors).toEqual([]);
});

test('holding a direction walks across the solo bridge and back without opening Places',async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:760});
 await page.addInitScript(()=>{
  const streams={starts:0,ends:0};
  (window as any).__streams=streams;
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&this.buffer?.sampleRate===12000&&this.buffer.duration===6){
    streams.starts++;
    this.addEventListener('ended',()=>streams.ends++);
   }
   return start.apply(this,args);
  };
  localStorage.setItem('ih2:solo:unclaimed:v1:pass','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:16}}));
 });
 await page.goto('/?sky-study=1&phase=dusk&weather=clear');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const state=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
 const streams=()=>page.evaluate(()=>(window as any).__streams);
 await page.getByRole('button',{name:'Sound settings',exact:true}).click();
 await page.getByRole('button',{name:'Close panel',exact:true}).click();
 await expect.poll(streams).toEqual({starts:1,ends:0});
 await page.locator('canvas').focus();
 await page.keyboard.down('ArrowUp');
 await page.waitForFunction(()=>{
  const s=(window as any).__pilot.snapshot();
  return s.room==='trail'&&s.position.y<21.6;
 },null,{timeout:6000});
 await page.keyboard.up('ArrowUp');
 await page.screenshot({path:info.outputPath('north.png')});
 await page.keyboard.down('s');
 await page.waitForFunction(()=>{
  const s=(window as any).__pilot.snapshot();
  return s.room==='square'&&s.position.y>13;
 },null,{timeout:6000});
 await page.keyboard.up('s');
 await expect.poll(async()=>(await state()).walking).toBe(false);
 const returned=await state();
 expect(returned.position.x).toBe(25.5);
 await page.screenshot({path:info.outputPath('south.png')});
 await expect(page.locator('#panel')).not.toBeVisible();
 expect((await state()).position).toEqual(returned.position);
 expect(await streams()).toEqual({starts:1,ends:0});
 await page.keyboard.down('s');
 try{await expect.poll(streams,{timeout:6500}).toEqual({starts:1,ends:1});}
 finally{await page.keyboard.up('s');}
 expect(errors).toEqual([]);
});

test('a locked bridge stays shut and a release during a delayed crossing stops at the landing',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:12.6}}));
 });
 await page.goto('/?sky-study=1&phase=day&weather=clear');
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const state=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
 await ready();
 await page.keyboard.down('w');
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<=12.07);
 await page.keyboard.up('w');
 expect((await state()).room).toBe('square');
 await page.evaluate(()=>localStorage.setItem('ih2:solo:unclaimed:v1:pass','1'));
 let tries=0;
 const gate=Promise.withResolvers<void>();
 await page.route('**/art/trail/trail-ground.svg',async route=>{
  if(++tries===1){await route.abort();return;}
  await gate.promise;
  await route.continue();
 });
 try{
  await page.reload();await ready();
  await expect.poll(()=>tries).toBe(1);
  await page.keyboard.down('w');
  await expect.poll(()=>tries).toBe(2);
  await page.keyboard.up('w');
 }finally{gate.resolve();}
 await page.waitForFunction(()=>(window as any).__pilot.metrics().visual?.crossing?.to==='trail');
 await page.waitForTimeout(450);
 expect(await state()).toMatchObject({room:'trail',walking:false,position:{x:9,y:22}});
});

for(const [width,height] of [[320,568],[360,760],[667,375],[960,760]])test('Lantern dace · walk the three glints and bring Sunscale home at '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:25000});
 const snap=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const step=async(x:number,y:number)=>{
  const pt=await page.evaluate(([x,y])=>(window as any).__pilot.screenPoint(x,y),[x,y]);
  await page.locator('canvas').first().tap({position:pt});
 };
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('dace-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const k of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+k,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:mica','1');
   sessionStorage.setItem('dace-test','1');
  });
  await page.goto(baseURL+'/');await ready();
  const bag=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
  const before=await bag();
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  const note=page.locator('#feedback');
  await expect(note).toContainText('Lantern dace');
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().room==='moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  const paintings=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.cavePaint);
  if(width===360){
   await expect.poll(paintings).toBe(2);
   await tap('Return to Inkwood');
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().room==='trail');
   expect(await paintings()).toBe(2);
   await page.locator('#interact').tap();await tap('Descend to Moonpool');
   await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
   await expect.poll(paintings).toBe(2);
  }
  await snap('shore');
  await step(16,12.5);await expect(note).toContainText('1 / 3');
  await snap('first');
  await step(13,13.5);await expect(note).toContainText('2 / 3');
  await step(11,13.5);await expect(note).toContainText('Sunscale unlocked');
  await snap('found');
  await page.locator('#journal').tap();
  await tap('Walk to the bench for the Moonpool lamp');
  await tap('Make a Moonpool lamp');await tap('Sunscale');
  await snap('lamp');
  await tap('Fit beside the work bench');await tap('Close panel');
  if(width===360)await expect.poll(paintings,{timeout:12000}).toBe(0);
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.moonLamp)).toBe('moon-lamp-sunscale');
  await snap('workshop');
  expect(await bag()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]])test('Stump lure · play the bend with cover and keep one Rootglass · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 page.setDefaultTimeout(4800);
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.moleRun);
 const walk=async(x:number,y:number)=>{
  const point=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});
  const rect=(await page.locator('canvas').first().boundingBox())!;
  expect(point.x).toBeGreaterThan(0);expect(point.x).toBeLessThan(rect.width);
  expect(point.y).toBeGreaterThan(0);expect(point.y).toBeLessThan(rect.height);
  await page.touchscreen.tap(rect.x+point.x,rect.y+point.y);
  await page.waitForFunction(p=>{
   const s=(window as any).__pilot.snapshot();
   return !s.walking&&Math.hypot(s.position.x-p.x,s.position.y-p.y)<.2;
  },{x,y});
 };
 const save=(stage:string)=>page.screenshot({path:info.outputPath(stage+'.png')});
 try{
  await page.addInitScript(()=>{
   for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:6,y:19}}));
   localStorage.setItem('ih2:local-music','off');localStorage.setItem('ih2:world-effects','off');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().presentation?.presentedRoom==='trail');
  const goggles=async()=>{
   const pt=await page.evaluate(()=>(window as any).__pilot.screenPoint(5.09,17.19));
   const box=(await page.locator('canvas').first().boundingBox())!;
   await page.touchscreen.tap(box.x+pt.x,box.y+pt.y);
  };
  if(width===667)await goggles();
  else{
   await page.locator('#interact').tap();
   await page.getByRole('button',{name:'Lure the mole · On the trail'}).tap();
  }
  await expect.poll(run).toMatchObject({phase:'listen'});
  if(width===1280){
   await walk(8.5,17);
   await expect.poll(run).toBeNull();
   await goggles();
   await expect.poll(run).toMatchObject({phase:'listen',broken:0});
  }
  await save('listen');
  const button=page.locator('#interact');
  if(width===320){
   for(let i=0;i<2;i++){
    await button.tap();
    if(!i)await expect.poll(run).toMatchObject({phase:'listen',bumps:1});
   }
   await expect(page.getByRole('heading',{name:'Two bumps'})).toBeVisible();
   expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:rootglass:v1'))).toBeNull();
   await page.getByRole('button',{name:'Lure the mole again'}).tap();
  }
  await walk(9.15,20.05);
  await expect(button).toHaveText('Stomp!');await save('lined-up');
  if(width===1280)await page.keyboard.press('e');
  else await button.tap();
  await expect.poll(run).toMatchObject({broken:1,bumps:0});
  await save('shatter');
  await walk(5.25,22.35);
  await expect(button).toHaveText('Stomp!');
  await button.tap();
  await expect(page.getByRole('heading',{name:'Grounds for complaint'})).toBeVisible();
  await expect(page.getByText(/Rootglass earned/)).toBeVisible();
  await save('receipt');
  await page.reload();
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  expect(await run()).toBeNull();
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:rootglass:v1'))).toBe('1');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const state of ['comb','lit'] as const)test('Jun notices wild wax and sends a resident to the right stop · '+state,async({browser},info)=>{
 const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
 try{
  await p.addInitScript(state=>{
   localStorage.setItem('ih2:browser-resident:v1',JSON.stringify({version:1,name:'Nell',look:'bea'}));
   for(const key of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
   localStorage.setItem('ih2:solo:briar:v1:comb','1');
   if(state==='lit')localStorage.setItem('ih2:solo:preserves:v1:wax','lit');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:32,y:25}}));
  },state);
  await p.goto('/');
  await p.waitForFunction(()=>(window as any).__pilot?.snapshot().nearby==='caretaker');
  await p.locator('#interact').tap();
  const note=p.locator('.inkwood-news');
  await expect(note).toContainText('Nell,');
  await expect(note).toContainText(state==='lit'?'both paths':'third cell');
  await p.screenshot({path:info.outputPath('jun.png')});
  await p.getByRole('button',{name:state==='lit'?'Walk to the Hollow for honey moths':'Walk home to the candle bench'}).tap();
  await expect(p.getByRole('button',{name:state==='lit'?'Enter the safe clearing':'Roll a beeswax candle'})).toBeVisible({timeout:34000});
  expect(await p.evaluate(()=>localStorage.getItem('ih2:solo:preserves:v1:wax'))).toBe(state==='lit'?'lit':null);
  await p.screenshot({path:info.outputPath('there.png')});
 }finally{await p.close();}
});

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Willow spring · rebuild from an out-of-order survey and keep the finish · '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  const key='ih2:solo:willow-spring:v1';
  const tap=async(name:string)=>p.getByRole('button',{name,exact:true}).tap({timeout:12000});
  const shot=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
  const journal=async()=>{await p.tap('#journal');await tap('Story · The dry address');};
  await p.addInitScript(()=>{
   if(localStorage.getItem('ih2:pumpworks:v1'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:36,y:69.5}}));
   localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:4,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',fight:null,recovering:false,reported:true,cleared:true,rematch:false}));
   for(const mark of ['picked:berry','made:berry'])localStorage.setItem('ih2:solo:preserves:v1:'+mark,'1');
   for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
   localStorage.setItem('ih2:solo:loom:v1:shuttle:2','1');
   localStorage.setItem('ih2:solo:briar:v1:comb','1');
   localStorage.setItem('ih2:solo:preserves:v1:wax','cool');
  });
  try{
   await p.goto('/');
   await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   const before=await p.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'));
   await shot('before');
   await journal();await shot('lead');await tap('Walk to Willow spring');
   await expect(p.locator('[data-spring=wheel]')).toBeVisible();
   const at=await p.evaluate(()=>(window as any).__pilot.snapshot().position);
   expect(at.x).toBeCloseTo(39.5,1);expect(at.y).toBeCloseTo(70.15,1);
   await tap('Fit left');await tap('Fit top');
   await expect(p.getByText(/tips the axle/)).toBeVisible();
   await tap('Keep exploring');await shot('dry');
   expect(await p.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
   await p.tap('#interact');await tap('Fit bottom');await tap('Fit top');await tap('Fit right');await tap('Fit left');
   await shot('ready');await tap('Open the sluice');
   await expect.poll(()=>p.evaluate(k=>localStorage.getItem(k),key)).toBe('flow');
   await p.waitForTimeout(380);await shot('flow');
   await p.reload();await journal();
   if(await p.getByRole('button',{name:'Walk to Willow spring'}).isVisible())await tap('Walk to Willow spring');
   await shot('choice');
   const sail=width===320;
   await tap(sail?'Stretch a woven sun sail':'Hang a beeswax lantern');
   await expect.poll(()=>p.evaluate(k=>localStorage.getItem(k+':roof'),key)).toBe(sail?'sail':'lantern');
   await p.waitForTimeout(520);await shot('open');
   await p.tap('#interact');
   for(let i=0;i<3;i++)await tap('Pour spring water');
   await expect(p.getByText(/doorstop/)).toBeVisible();
   await tap('Start the mixture over');
   await tap('Spoon preserves');await tap('Pour spring water');await tap('Spoon preserves');
   await shot('glaze');await tap('Set the glaze');
   await expect(p.getByText(/Spring glaze learned/)).toBeVisible();
   expect(await p.evaluate(k=>localStorage.getItem(k+':glaze'),key)).toBe('1');
   await p.reload();await journal();
   await expect(p.getByText(/Paid in full/)).toBeVisible();
   await expect(p.getByRole('button',{name:'Hang a beeswax lantern'})).toHaveCount(0);
   await tap('Keep exploring');
   expect(await p.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'))).toBe(before);
   expect(errors).toEqual([]);
  }finally{await p.close();}
 });
}
test('The dry address can be put down or resumed at Pip on a new character',async({page})=>{
 await page.goto('/');
 const story=async()=>{
  await page.click('#journal');
  await page.getByRole('button',{name:'Story · The dry address'}).click();
 };
 await story();await page.getByRole('button',{name:'Keep exploring'}).click();
 expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:unclaimed:v1:pass'))).toBeNull();
 await story();
 await page.getByRole('button',{name:'Walk to Pip for the parcel'}).click();
 await expect(page.getByRole('button',{name:/Take the parcel · follow/})).toBeVisible({timeout:12000});
});

for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('Hydraulic Ram · grab and pull in the meadow · '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width===320?'reduce':'no-preference'});
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  const key='ih2:solo:willow-spring:v1';
  const shot=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
  await p.addInitScript(k=>{
   if(localStorage.getItem(k))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:39.5,y:70.15}}));
   localStorage.setItem(k,'flow');localStorage.setItem(k+':roof','lantern');
  },key);
  const mark=()=>p.evaluate(k=>localStorage.getItem(k+':fleece'),key);
  const ram=()=>p.evaluate(()=>(window as any).__pilot.metrics().visual.ram);
  const start=async()=>{
   await p.click('#interact');await p.getByRole('button',{name:'Untangle the Hydraulic Ram'}).click({timeout:5000});
   await expect.poll(ram).toBeTruthy();
  };
  const phase=async(name:string)=>p.waitForFunction(n=>(window as any).__pilot.metrics().visual.ram?.phase===n,name,{timeout:6000});
  try{
   await p.goto('/');
   await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
   if(width===1280){
    await start();await expect.poll(ram,{timeout:22000}).toBeNull();
    expect(await mark()).toBeNull();
   }
   await start();
   for(let i=0;i<2;i++){
    await phase('paw');await shot('paw'+i);
    await p.waitForFunction(()=>document.querySelector('#interact')?.getAttribute('aria-label')==='Grab!',null,{timeout:3500});
    if(width===1280)await p.keyboard.press('Space');else await p.tap('#interact',{timeout:1100});
    await phase('hold');await shot('hold'+i);
    if(width===1280){
     const k=i?'ArrowLeft':'ArrowRight';
     await p.keyboard.down(k);await phase('pluck');await p.keyboard.up(k);
    }else{
     const pos=await p.evaluate(x=>{
      const c=document.querySelector('canvas')!.getBoundingClientRect(),pt=(window as any).__pilot.screenPoint(x,70.23);
      return [c.left+pt.x,c.top+pt.y];
     },i?39.5:41.36);
     await p.touchscreen.tap(pos[0],pos[1]-8);await phase('pluck');
    }
    await shot('burr'+i);
   }
   await expect.poll(mark).toBe('free');await expect.poll(ram).toBeNull();
   await p.reload();await expect.poll(()=>p.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.ramFree)).toBe(true);
   await shot('free');
   // A real sideways pull can leave the player beyond the counter. After
   // reload, walk back via Places before checking that a replay is offered.
   await p.locator('#places').click({timeout:5000});
   await (await revealPlace(p,'[data-destination="willow-spring"]')).click({timeout:5000});
   await p.waitForFunction(()=>{
    const s=(window as any).__pilot.snapshot();
    return !s.walking&&s.nearby==='willow-spring';
   },null,{timeout:5500});
   await p.click('#interact',{timeout:3000});
   await expect(p.getByRole('button',{name:'Play with Hydraulic again'})).toBeVisible({timeout:3000});
   expect(errors).toEqual([]);
  }finally{await p.close();}
 });
}

import {doorSong} from '../src/audio/pond-bells.ts';
for(const [width,height] of [[320,640],[667,375],[1280,800]]){
 test('The second cup · call Ivo, write four notes and walk home · '+width,async({browser},info)=>{
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
  const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
  const key='ih2:solo:willow-spring:v1';
  const call=width===320?'stamp':'bells';
  const shot=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
  const tap=(name:string)=>p.getByRole('button',{name,exact:true}).tap({timeout:6000});
  await p.addInitScript(({k,via,mute})=>{
   const played:number[]=[];(window as any).songs=played;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(!this.loop&&this.buffer)played.push(this.buffer.length);
    start.apply(this,args);
   };
   if(localStorage.getItem(k))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:39.5,y:70.15}}));
   localStorage.setItem(k,'flow');localStorage.setItem(k+':roof','sail');
   if(mute)localStorage.setItem('ih2:world-effects','off');
   if(via==='bells')localStorage.setItem(k+':fleece','free');
   else{
    localStorage.setItem('ih2:solo:moonpool:v1:letter','1');
    localStorage.setItem('ih2:solo:moonpool:v1:follow','0');
   }
  },{k:key,via:call,mute:width===667});
  const visual=()=>p.evaluate(()=>(window as any).__pilot?.metrics().visual);
  const chime=()=>p.evaluate(k=>localStorage.getItem(k+':second-cup:chime'),key);
  try{
   await p.goto('/');
   await p.tap('#interact');await tap('Next story · The second cup');await shot('story');
   await tap(call==='bells'?'Ring both bells for Ivo':'Send Stamp with the spare cup');
   await expect.poll(async()=>(await visual())?.ivo).toBe(call);
   await p.waitForTimeout(1520);await shot('cart');await p.waitForTimeout(2300);await shot('ivo');
   await p.tap('#interact');await tap('The second cup · Ivo’s chimes');
   await tap('Make a door chime');
   await tap('Low');await tap('Middle');await tap('Undo a note');await tap('High');await tap('Middle');await tap('Low');
   await expect.poll(chime).toBeNull();await tap('Hear the tune');await shot('tune');
   await tap('Hang on my workshop door');
   await expect.poll(chime).toBe('0210');
   await tap('Walk home to hear it');
   await expect.poll(async()=>(await visual())?.homeSong,{timeout:55000}).toBe('0210');
   await p.waitForTimeout(280);await shot('door');
   if(width===320)expect((await visual()).sounding).toBe(-1);
   await expect.poll(async()=>(await visual()).sounding).toBe(-1);
   const plays=await p.evaluate(()=>(window as any).songs as number[]);
   expect(plays.filter(length=>length===doorSong('0210',AUDIO_RATE,new Float32Array(1))!.length)).toHaveLength(width===667?0:1);
   await p.reload();await expect.poll(async()=>(await visual())?.homeSong).toBe('0210');
   await p.tap('#journal');await tap('Story · The dry address');await tap('The second cup · Ivo’s chimes');
   await expect(p.getByRole('button',{name:'Visit Ivo to tune the workshop door'})).toBeVisible();
   expect(await p.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:follow'))).toBe(call==='stamp'?'0':null);
   expect(errors).toEqual([]);
  }finally{await p.close();}
 });
}
