import {actionSound} from '../src/audio/pan-and-counters.ts';
import {test,expect} from '@playwright/test';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {caveSound} from '../src/audio/moonpool.ts';
import {revealPlace} from './helpers/places.ts';

for(const width of [320,390,568,667,1120])test('Counterclerk · earn and fit a pearl without spending the lamp · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:width===568?320:width===667?375:width===320?660:820},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:18000});
 try{
  await page.addInitScript(()=>{
   const played:number[]=[];
   (window as any).__courtAudio=played;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(!this.loop&&this.buffer)played.push(this.buffer.length);
    start.apply(this,args);
   };
   if(sessionStorage.getItem('tide'))return;
   sessionStorage.setItem('tide','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:lamp','amber/plain');
  });
  await page.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  if(width===390){
   await tap('Sound settings');await tap('Turn on effects');
   await expect(page.getByRole('button',{name:'Turn off effects',exact:true})).toBeVisible();
   await tap('Close panel');
  }
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').tap();await tap('Challenge the Counterclerk');
  const duel=page.locator('.counterclerk');
  await expect(duel).toBeVisible();
  await page.screenshot({path:info.outputPath('start.png')});
  const help=duel.locator('details.clerk-help');
  await expect(help).not.toHaveAttribute('open','');
  await expect(duel.locator('canvas')).toHaveAccessibleName(/Mirror on Middle.*Leap ready/);
  if(width===320){
   await help.locator('summary').tap();
   await expect(help.locator('p')).toContainText('Red claws take a heart');
   await help.locator('summary').tap();
  }
  const choices=duel.locator('.clerk-choices button');
  const reverse=await choices.nth(2).getAttribute('data-intent')==='moon';
  expect(await duel.evaluate(b=>b.scrollWidth<=b.clientWidth+1)).toBe(true);
  const firstTarget=await choices.first().boundingBox();
  for(const [i,n] of [0,1,1,0,2,2,1].entries()){
   if(width===568||width===667){
    expect(await choices.first().boundingBox()).toEqual(firstTarget);
    for(const target of [duel.locator('canvas'),...await choices.all(),duel.locator('.clerk-forecast'),duel.locator('strong')]){
     await expect(target).toBeInViewport({ratio:0.99});
    }
   }
   const button=choices.nth(reverse?2-n:n);
   if(width===390){
    const art=duel.locator('canvas');
    const rect=(await art.boundingBox())!;
    if(!i){
     await art.tap({position:{x:rect.width/2,y:rect.height/3}});
     await expect(duel.locator('strong')).toContainText('Tide 1/');
    }
    await art.tap({position:{x:rect.width*((reverse?2-n:n)+.5)/3,y:rect.height*216/276}});
   }else if(width===1120){
    if(i%2===0)await page.keyboard.press(String((reverse?2-n:n)+1));
    else await button.press('Enter');
   }else await button.tap();
   if(i<6)await expect(duel.locator('strong')).toContainText('Tide '+(i+2)+'/');
   if(i===3)await page.screenshot({path:info.outputPath('split.png')});
  }
  await expect(duel).toContainText('Appeal upheld!');
  await expect(duel.getByRole('img',{name:/pearl in a velvet/})).toBeVisible();
  const audio=await page.evaluate(()=>(window as any).__courtAudio as number[]);
  for(const cue of ['wax-crack','stone-step','appeal-upheld'] as const){
   expect(audio.includes(caveSound(cue,AUDIO_RATE).length)).toBe(width===390);
  }
  await page.screenshot({path:info.outputPath('win.png')});
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:lamp'))).toBe('amber/plain');
  await tap('Fit the pearl at the work bench');
  const carrying=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.carryingPearl);
  await expect.poll(carrying).toBe(true);
  await expect(page.locator('#feedback')).toContainText('Clerk’s pearl');
  await page.screenshot({path:info.outputPath('carrying.png')});
  if(width===390){
   await page.locator('#stop-assisted-walk').tap();
   await expect.poll(carrying).toBe(false);
   expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:lamp'))).toBe('amber/plain');
   await page.locator('#places').tap();
   await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
   await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe('mica-seam');
   await page.locator('#interact').tap();
   await tap('Take the mica to the work bench');
   await expect.poll(carrying).toBe(true);
  }
  await tap('Refit the Moonpool lamp');
  await expect.poll(carrying).toBe(false);
  await tap('Clerk’s pearl');await page.screenshot({path:info.outputPath('pearl.png')});
  await tap('Fit beside the work bench');await tap('Close panel');
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.moonLamp)).toBe('moon-lamp-pearl');
  await expect(page.locator('#feedback')).toContainText('Clerk’s pearl lamp');
  await page.screenshot({path:info.outputPath('home.png')});expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Journal finds a hearing from home and a failed appeal can be retried without a reward',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:25000});
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=dusk');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.locator('#journal').tap();await tap('Walk to Echo Cleft for a hearing');
  await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.screenshot({path:info.outputPath('pool.png')});
  await page.locator('#journal').tap();await tap('Walk to Moon mica for a hearing');
  await tap('Challenge the Counterclerk');
  const choices=page.locator('.clerk-choices button');
  const reverse=await choices.nth(2).getAttribute('data-intent')==='moon';
  for(const n of [1,2,0])await choices.nth(reverse?2-n:n).tap();
  await expect(page.locator('.counterclerk')).toContainText('Office closed');
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:counterclerk'))).toBeNull();
  await tap('Try the other tide');
  await expect(choices.nth(reverse?0:2)).toHaveAttribute('data-intent','moon');
  await tap('Close panel');
  for(const key of ['letter','mica'])expect(await page.evaluate(k=>localStorage.getItem('ih2:solo:moonpool:v1:'+k),key)).toBe('1');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Night court · a clean appeal earns a removable deputy cap over Stamp’s existing mailbag',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:16000});
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('night-court'))return;
   sessionStorage.setItem('night-court','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter','follow','counterclerk'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
   localStorage.setItem('ih2:solo:tiny-tea:v1',JSON.stringify({active:null,carrying:false,served:['mint'],bag:'mint'}));
  });
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await ready();
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#journal').tap();await tap('Walk to Moon mica for a hearing');
  await tap('Night court · Earn Stamp’s deputy cap');
  const duel=page.locator('.counterclerk');
  await page.screenshot({path:info.outputPath('overtime.png')});
  for(let i=1;i<=6;i++){
   await expect(duel.locator('strong')).toContainText('Tide '+i+'/6');
   const beam=duel.locator('[data-intent=moon]');
   if(await beam.count())await beam.tap();
   else await duel.locator('.clerk-choices button').nth(1).tap();
  }
  await expect(duel.getByRole('img',{name:/Stamp models/})).toBeVisible();
  await tap('Give Stamp the deputy cap');
  await page.screenshot({path:info.outputPath('earned.png')});
  await tap('Close panel');
  await page.reload();await ready();
  await page.screenshot({path:info.outputPath('field.png')});
  await page.locator('#journal').tap();
  const deputy=page.getByRole('img',{name:'Deputy Stamp in uniform'});
  await deputy.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('deputy.png')});
  await tap('Remove the deputy cap');
  await expect(page.getByRole('img',{name:'Stamp off duty'})).toBeVisible();
  await page.screenshot({path:info.outputPath('resting.png')});
  await tap('Wear the deputy cap');await expect(deputy).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ih2:solo:tiny-tea:v1')!).bag)).toBe('mint');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const width of [390,1120])test('Moonpool bank run · dodge and return on foot · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:790},hasTouch:true,reducedMotion:width===390?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
 const phase=(key:string)=>page.waitForFunction(k=>(window as any).__pilot.metrics().visual.bankRun?.phase===k,key,{timeout:6000});
 try{
  const {certifiedOuting}=await import('./helpers/woodland-boots.ts');
  await page.addInitScript(outing=>{
   if(sessionStorage.getItem('bank'))return;
   sessionStorage.setItem('bank','1');
   if(outing)localStorage.setItem('ih2:woodland-outing:v1',outing);
   localStorage.setItem('ih2:solo:mosswalk-boots:v1',JSON.stringify(['wind','soft']));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
  },width===390?certifiedOuting():null);
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').tap();
  await expect(page.getByText(/complaint about traction/)).toHaveCount(width===390?1:0);
  await tap('Bank run · Dodge the stamp');
  await expect(page.locator('#interact')).toHaveAccessibleName('Pause run');
  // Take focus while the claw is aiming. Leave the entire tell for the
  // disabled shortcut check, opening Places and walking out of danger.
  await page.locator('canvas').focus();
  await phase('tell');
  await Promise.all([
   expect(page.locator('#interact')).toHaveAccessibleName('Dodge'),
   expect(page.locator('#interact')).toBeDisabled(),
  ]);
  await page.keyboard.press('e');
  await expect(page.locator('#panel')).not.toBeVisible();
  await page.locator('#places').tap();
  const age=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun.age);
  expect(await page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun.boots)).toBe(width===390);
  const paused=await age();await page.waitForTimeout(300);expect(await age()).toBe(paused);
  await tap('Close panel');
  const step=async(dx:number)=>{
   const at=await page.evaluate(x=>{
    const p=(window as any).__pilot,t=p.metrics().visual.bankRun.target;
    const point=p.screenPoint(t.x+x,t.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.left+point.x,y:box.top+point.y};
   },dx);
   await page.touchscreen.tap(at.x,at.y);
  };
  for(let i=0;i<3;i++){
   await phase('tell');
   const dir=i===1?-1:1;
   const out=dir===1?'ArrowRight':'ArrowLeft',back=dir===1?'ArrowLeft':'ArrowRight';
   // Never hold a key for the duration of a screenshot. The near edge
   // of the touch marker must still find dry ground.
   const dodge=async()=>{
    if(width===390)await step(dir*1.91);else await page.keyboard.down(out);
    await page.waitForFunction(d=>{
     const p=(window as any).__pilot;
     return d*(p.snapshot().position.x-p.metrics().visual.bankRun.target.x)>2;
    },dir,{timeout:2200});
    if(width!==390)await page.keyboard.up(out);
   };
   await Promise.all([!i&&page.screenshot({path:info.outputPath('sidestep.png')}),dodge()]);
   await expect(page.locator('#feedback')).toContainText('Clear.',{timeout:1200});
   if(!i)await page.screenshot({path:info.outputPath('claw.png')});
   if(i===1){
    // Act on the splash, before the old return-only input window.
    await phase('impact');
    const early=await page.evaluate(()=>{
     const run=(window as any).__pilot.metrics().visual.bankRun;
     const button=document.querySelector<HTMLButtonElement>('#interact')!;
     return [run.phase,run.counters,!button.disabled,button.getAttribute('aria-label')];
    });
    expect(early).toEqual(['impact',1,true,'Return stamp']);
   }else await phase('return');
   const returnStamp=async()=>{
    if(i===1){
     const stamp=page.getByRole('button',{name:'Return stamp',exact:true});
     await expect(stamp).toBeEnabled({timeout:750});
     if(width===390)await stamp.tap();else await page.keyboard.press('e');
    }else if(width===390)await step(0);else await page.keyboard.down(back);
    await phase('counter');
    if(width!==390&&i!==1)await page.keyboard.up(back);
   };
   await Promise.all([!i&&page.screenshot({path:info.outputPath('seal.png')}),returnStamp()]);
  }
  await tap('Wear the Tide pin');
  await tap('Close panel');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.tidePin)).toBe(true);
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.tidePin)).toBe(true);
  expect(await page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun)).toBeNull();
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

for(const width of [320,1120])test('Tide pin · compare a bank prize on the paper doll · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:720},hasTouch:true});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('tide-doll'))return;
   sessionStorage.setItem('tide-doll','1');
   for(const id of ['letter','mica'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:bank-seal','stored');
  });
  await page.goto(baseURL+'/');
  const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  const gear=async()=>{
   await page.locator('#bag').tap();
   await page.locator('[data-bag-pocket=equipment]').tap();
  };
  await ready();await gear();
  const card=page.locator('.tide-card');
  const art=page.locator('.bag-paper-portrait [data-outfit-layer=tide-pin]');
  await expect(card).toContainText('1.80 s → 2.15 s if worn');
  await expect(art).toHaveCount(0);
  await card.getByRole('button',{name:'Wear the Tide pin'}).tap();
  await expect(card).toContainText('2.15 s → 1.80 s if stored');
  await expect(art).toBeVisible();
  await page.screenshot({path:info.outputPath('tide-doll.png')});
  expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.tidePin)).toBe(true);
  await gear();
  await card.getByRole('button',{name:'Store the Tide pin'}).tap();
  await expect(art).toHaveCount(0);
  await page.getByRole('button',{name:'Close panel',exact:true}).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.tidePin)).toBe(false);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('Rootglass sash catches only the first missed step at Moonpool',async({page,baseURL},info)=>{
 await page.setViewportSize({width:390,height:790});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click();
 await page.addInitScript(()=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
   localStorage.setItem('ih2:solo:rootglass:v1','1');
   for(const id of ['shuttle','orchard','burrow'])localStorage.setItem('ih2:solo:loom:v1:'+id+':2','1');
   localStorage.setItem('ih2:solo:loom:v1:rootglass-sash','worn');
 });
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await expect(page.locator('#feedback')).toContainText('one pinch per Moonpool Bank run');
  await page.locator('#interact').click();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').click();
  await (await revealPlace(page,'[data-destination=mica-seam]')).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').click();
  await tap('Bank run · Dodge the stamp');
  const impact=async(n:number)=>{
   await page.waitForFunction(count=>(window as any).__pilot.metrics().visual.bankRun?.strikes===count,n,{timeout:10000});
   return page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun);
  };
  expect(await impact(1)).toMatchObject({hearts:2,guard:'caught',counters:0});
  await page.screenshot({path:info.outputPath('claw.png')});
  expect(await impact(2)).toMatchObject({hearts:1,guard:'spent',counters:0});
});

for(const width of [360,960])test('Double entry · outwit two claws and return wearing star enamel · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:760},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:15000});
 const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
 const phase=(name:string)=>page.waitForFunction(key=>(window as any).__pilot.metrics().visual.bankRun?.phase===key,name,{timeout:6500});
 const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('double-entry'))return;
   sessionStorage.setItem('double-entry','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const key of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
   for(const key of ['letter','mica'])localStorage.setItem('ih2:solo:moonpool:v1:'+key,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:bank-seal','worn');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').tap();
  await tap('Double entry · Face both claws');
  // Sample both claws, cue and canvas in one frame. A separate locator
  // round trip for each can spend the tell measuring instead of dodging.
  const step=async(dx:number)=>{
   const at=await page.evaluate(x=>{
    const p=(window as any).__pilot,lock=p.metrics().visual.bankRun;
    const t=lock.target,point=p.screenPoint(t.x+x,t.y);
    const rect=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:rect.x+point.x,y:rect.y+point.y,lock,cue:document.querySelector('#feedback')?.textContent};
   },dx);
   await page.touchscreen.tap(at.x,at.y);
   return at;
  };
  for(const i of [0,1,2]){
   await phase('tell');
   const direction=i===1?-1:1;
   const {lock,cue}=await step(direction*2.45);
   expect(lock.phase).toBe('tell');
   if(i){
    expect(Math.sign(lock.second.x-lock.target.x)).toBe(-direction);
    expect(cue).toContain(i===1?'Dodge left':'Dodge right');
   }else expect(lock.second).toBeUndefined();
   if(i)await shot('warning'+i);
   await phase('impact');
   if(i===1)await shot('both');
   await phase('return');
   await step(0);await phase('counter');
   expect((await visual()).bankRun.answered).toBe(i);
  }
  await expect(page.locator('#panel-body')).toContainText('Star enamel');
  await expect(page.locator('.tide-presentation svg[data-finish=star]')).toBeVisible();
  await shot('star');
  const rug=()=>page.evaluate(()=>localStorage.getItem('ih2:workshop-rug:v1'));
  await tap('Preview Floor of appeals');
  await expect(page.locator('.room-plan-art')).toHaveAccessibleName(/Floor of appeals/);
  await page.locator('.room-plan-art img').evaluateAll(images=>Promise.all(images.map(i=>(i as HTMLImageElement).decode())));
  await expect(page.getByRole('button',{name:'Preview Floor of appeals'})).toHaveCount(0);
  await shot('appeal');
  expect(await rug()).toBeNull();
  await tap('Keep my current rug');
  expect(await rug()).toBeNull();
  if(width===960){
   await tap('Preview Floor of appeals');
   await tap('Lay rug and walk home');
   for(const room of ['trail','square','workshop']){
    await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room),{timeout:16000}).toBe(room);
   }
   await expect(page.locator('#feedback')).toContainText('Your objection',{timeout:13000});
   expect(await rug()).toBe('appeal');
   await shot('appeal-home');
  }else await tap('Close panel');
  await expect.poll(async()=>(await visual()).starPin).toBe(true);
  await page.reload();await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await expect.poll(async()=>(await visual()).starPin).toBe(true);
  if(width===960)expect(await rug()).toBe('appeal');
  else await expect(page.locator('#feedback')).toContainText('Star enamel earned');
  await page.locator('#bag').tap();
  await page.locator('[data-bag-pocket=equipment]').tap();
  const card=page.locator('.tide-card');
  await expect(card).toContainText('2.14 s → 1.54 s');
  await expect(page.locator('.bag-paper-portrait [data-finish=star]')).toBeVisible();
  await card.scrollIntoViewIfNeeded();await shot('enamel');
  await tap('Store the Tide pin');
  await expect(card).toContainText('1.54 s → 2.14 s');
  await tap('Close panel');
  await expect.poll(async()=>(await visual()).starPin).toBe(false);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});


for(const width of [320,667,1120])test('Meet the raised clasp and volley one stamp · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:width===667?375:700},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
 const run=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun);
 try{
  await page.addInitScript(mute=>{
   const samples:number[]=[];
   (window as any).played=samples;
   const play=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof play>){
    if(!this.loop&&this.buffer)samples.push(this.buffer.length);
    play.apply(this,args);
   };
   if(mute)localStorage.setItem('ih2:world-effects','off');localStorage.setItem('ih2:local-music','off');
   if(sessionStorage.getItem('bank'))return;
   sessionStorage.setItem('bank','1');
   localStorage.setItem('ih2:solo:mosswalk-boots:v1',JSON.stringify(['wind','soft']));
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
  },width!==667);
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').tap();
  await tap('Bank run · Dodge the stamp');
  const point=async(x:number,y:number)=>{
   const tap=await page.evaluate(p=>{
    const at=(window as any).__pilot.screenPoint(p.x,p.y);
    const box=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:box.x+at.x,y:box.y+at.y};
   },{x,y});
   await page.touchscreen.tap(tap.x,tap.y);
  };
  await page.addStyleTag({content:'#feedback{visibility:hidden!important}'});
  await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.bankRun?.phase==='tell');
  const target=(await run()).target;
  await point(target.x+.75,target.y);
  await page.waitForFunction(()=>document.querySelector('#interact')?.textContent?.includes('Parry'),null,{timeout:1800});
  // Keep the real screenshot without putting image encoding in the input path.
  const parry=async()=>{
   if(width===320)await point(target.x+70/32,166/32-.5);
   else if(width===667){
    // A locator tap spent 524 ms stabilizing in a 480 ms window.
    // Aim at the accessible button, then send a trusted touch directly.
    const at=await page.getByRole('button',{name:'Parry',exact:true}).evaluate(button=>{
     const box=button.getBoundingClientRect();
     if(button.matches(':disabled')||!box.width||!box.height)throw Error('No active Parry button');
     return {x:box.left+box.width/2,y:box.top+box.height/2};
    });
    await page.touchscreen.tap(at.x,at.y);
   }else await page.keyboard.press('e');
   await expect.poll(async()=>(await run())?.phase,{timeout:440,intervals:[14]}).toBe('counter');
  };
  await Promise.all([page.screenshot({path:info.outputPath('wrist.png')}),parry()]);
  expect(await run()).toMatchObject({hearts:2,strikes:1,counters:1,parried:true,answered:0});
  await page.screenshot({path:info.outputPath('volley.png')});
  await page.keyboard.press('e');
  expect((await run()).counters).toBe(1);
  const played:number[]=await page.evaluate(()=>(window as any).played);
  expect(played.filter(n=>n===actionSound('clasp-riposte',AUDIO_RATE).length)).toHaveLength(width===667?1:0);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:bank-seal'))).toBeNull();
 }finally{await page.close();}
});

for(const width of [360,667,1120])test('Double entry · snag a cord and turn both claws against the clerk · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:width===667?375:760},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:15000});
 const visual=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
 const phase=(name:string)=>page.waitForFunction(key=>(window as any).__pilot.metrics().visual.bankRun?.phase===key,name,{timeout:6500});
 const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('double-entry'))return;
   sessionStorage.setItem('double-entry','1');
   localStorage.setItem('ih2:local-music','off');localStorage.setItem('ih2:world-effects','off');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
   for(const key of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+key,'1');
   for(const key of ['letter','mica'])localStorage.setItem('ih2:solo:moonpool:v1:'+key,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:bank-seal','worn');
  });
  await page.goto(baseURL+'/?sky-study=1&phase=night');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await page.locator('#interact').tap();await tap('Descend to Moonpool');
  await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=mica-seam]')).tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:16000}).toBe('mica-seam');
  await page.locator('#interact').tap();
  await tap('Double entry · Face both claws');
  // Sample both claws, cue and canvas in one frame. A separate locator
  // round trip for each can spend the tell measuring instead of dodging.
  const step=async(dx:number)=>{
   const at=await page.evaluate(x=>{
    const p=(window as any).__pilot,lock=p.metrics().visual.bankRun;
    const t=lock.target,point=p.screenPoint(t.x+x,t.y);
    const rect=document.querySelector('canvas')!.getBoundingClientRect();
    return {x:rect.x+point.x,y:rect.y+point.y,lock,cue:document.querySelector('#feedback')?.textContent};
   },dx);
   await page.touchscreen.tap(at.x,at.y);
   return at;
  };
  await page.addStyleTag({content:'#feedback,#interact{visibility:hidden!important}'});
  await phase('tell');await step(2.45);await phase('return');await step(0);
  await phase('counter');await phase('tell');
  const r=(await visual()).bankRun;
  expect(r.second.x).toBeGreaterThan(r.target.x);
  if(width===1120)await page.keyboard.down('ArrowRight');
  else await step((r.second.x-r.target.x)*.56);
  try{
   await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.bankRun?.hooked,null,{timeout:1200});
  }finally{if(width===1120)await page.keyboard.up('ArrowRight');}
  // The captured hook lasts less than a round trip through a slow screenshot.
  const cross=async()=>{
   if(width===1120)await page.keyboard.down('ArrowLeft');
   else await step(0);
   try{await phase('counter');}finally{if(width===1120)await page.keyboard.up('ArrowLeft');}
  };
  await Promise.all([shot('cord'),cross()]);
  await shot('crossed');
  expect((await visual()).bankRun).toMatchObject({counters:2,strikes:2,answered:1,hearts:2,crossedClaws:true});
  await phase('tell');
  const next=(await visual()).bankRun;
  expect(next.second.x).toBeLessThan(next.target.x);
  await step(2.45);await phase('return');await step(0);
  await expect(page.locator('#panel-body')).toContainText('Star enamel');
  await page.reload();await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:bank-seal-star'))).toBe('1');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});
