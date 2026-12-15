import {lampCrossing} from '../src/audio/lamp-crossing.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {test,expect} from '@playwright/test';
test('Inkwood responds to the fitted cut across tabs without a duplicate flake',async({context,page,baseURL},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('loaded'))return;
  sessionStorage.setItem('loaded','yes');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:9,y:22}}));
  for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
  localStorage.setItem('ih2:solo:moonpool:v1:mica','1');
  localStorage.setItem('ih2:solo:moonpool:v1:lamp','amber/plain');
 });
 await page.goto(baseURL+'/');
 const trail=()=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.lampTrail);
 await expect.poll(trail).toBe('amber');
 await page.screenshot({path:info.outputPath('amber.png')});
 const bench=await context.newPage();
 await bench.goto(baseURL+'/');
 const fit=(value:string)=>bench.evaluate(v=>localStorage.setItem('ih2:solo:moonpool:v1:lamp',v),value);
 await fit('lagoon/plain');
 await expect.poll(trail).toBe('lagoon');
 await page.reload();
 await expect.poll(trail).toBe('lagoon');
 await page.screenshot({path:info.outputPath('lagoon.png')});
 await fit('pearl/plain');
 await expect.poll(trail).toBe(null);
 await fit('amber/plain');
 await expect.poll(trail).toBe('amber');
 await fit('stored');
 await expect.poll(trail).toBe(null);
 expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:mica'))).toBe('1');
 expect(errors).toEqual([]);
});

for(const mute of [true,false])test('a fitted lamp names the crossing and answers once · '+(mute?'muted':'default'),async({browser,baseURL},info)=>{
 const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
 try{
  await p.addInitScript(mute=>{
   const plays:number[]=[];
   (window as any).__boardClips=plays;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
    if(this.buffer&&!this.loop)plays.push(this.buffer.length);
    start.apply(this,args);
   };
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.5,y:12.6}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem('ih2:solo:moonpool:v1:mica','1');
   localStorage.setItem('ih2:solo:moonpool:v1:lamp','amber/plain');
   if(mute)localStorage.setItem('ih2:world-effects','off');
  },mute);
  await p.goto(baseURL+'/');
  await p.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  await p.locator('#journal').tap();
  await p.getByRole('button',{name:'Close panel',exact:true}).tap();
  await p.locator('#interact').tap();
  await expect(p.locator('#feedback')).toContainText('Follow the moths to Inkwood Glasshouse');
  await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().visual.lampTrail)).toBe('amber');
  await p.screenshot({path:info.outputPath('ford.png')});
  const clips=await p.evaluate(()=>(window as any).__boardClips as number[]);
  expect(clips.filter(n=>n===lampCrossing(AUDIO_RATE).length)).toHaveLength(mute?0:1);
 }finally{await p.close();}
});
