import {test,expect} from '@playwright/test';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {caveSound} from '../src/audio/moonpool.ts';
import {revealPlace} from './helpers/places.ts';

for(const width of [320,390,1120])test('Counterclerk · earn and fit a pearl without spending the lamp · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:width===320?660:820},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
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
  const choices=duel.locator('.clerk-choices button');
  const reverse=await choices.nth(2).getAttribute('data-intent')==='moon';
  expect(await duel.evaluate(b=>b.scrollWidth<=b.clientWidth+1)).toBe(true);
  for(const [i,n] of [0,1,1,0,2,2,1].entries()){
   const button=choices.nth(reverse?2-n:n);
   if(width===1120)await button.press('Enter');else await button.tap();
   if(i<6)await expect(duel.locator('strong')).toContainText('Tide '+(i+2)+'/');
   if(i===3)await page.screenshot({path:info.outputPath('split.png')});
  }
  await expect(duel).toContainText('Appeal upheld!');
  const audio=await page.evaluate(()=>(window as any).__courtAudio as number[]);
  for(const cue of ['wax-crack','stone-step','appeal-upheld'] as const){
   expect(audio.includes(caveSound(cue,AUDIO_RATE).length)).toBe(width===390);
  }
  await page.screenshot({path:info.outputPath('win.png')});
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:lamp'))).toBe('amber/plain');
  await tap('Fit the pearl at the work bench');await tap('Refit the Moonpool lamp');
  await tap('Clerk’s pearl');await page.screenshot({path:info.outputPath('pearl.png')});
  await tap('Fit beside the work bench');await tap('Close panel');
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.moonLamp)).toBe('moon-lamp-pearl');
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
