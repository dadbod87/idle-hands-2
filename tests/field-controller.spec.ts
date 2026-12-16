import {test,expect,type Page} from '@playwright/test';
import {revealPlace} from './helpers/places.ts';
import {INKWOOD_BRIAR_PATH} from '../src/game/briar-hollow-room.ts';
import {bankKey} from '../src/game/bank-run.ts';

async function controller(page:Page,baseURL:string,area:'square'|'clearing'|'cave'|'stump'){
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({area,entry})=>{
  const host=window as any;
  host.samples=0;host.pad={x:0,button:-1,connected:true};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{
   host.samples++;
   const {x,y=0,button,connected}=host.pad;
   return connected?[{index:0,mapping:'standard',connected,axes:[x,y],
    buttons:Array.from({length:16},(_,i)=>({pressed:i===button,value:Number(i===button)}))}]:[];
  }});
  if(sessionStorage.getItem('started'))return;
  sessionStorage.setItem('started','1');
  localStorage.setItem('ih2:world-effects','off');localStorage.setItem('ih2:local-music','off');
  if(area==='square')return;
  localStorage.setItem('ih2:field-controller:v1','1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:area==='stump'?{x:6,y:19}:area==='cave'?{x:4,y:14}:entry}));
  for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
  for(const id of ['mica','letter'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
 },{area,entry:INKWOOD_BRIAR_PATH.point});
 await page.goto(baseURL+'/');
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
 await ready();
 const set=(x=0,button=-1,connected=true)=>page.evaluate(s=>{(window as any).pad=s;},{x,button,connected});
 // Use the browser's input polling clock. IPC and trace snapshots
 // between neutral, press and release can cost an entire opening.
 const press=(id:number,counter=false)=>page.evaluate(async({id,counter})=>{
  const w=window as any;
  async function until(read:()=>boolean,ms:number){
   const deadline=performance.now()+ms;
   while(!read()){
    if(performance.now()>=deadline)throw Error('No controller poll or visible counter opening');
    await new Promise(requestAnimationFrame);
   }
  }
  const sampled=async(button:number)=>{
   const start=w.samples;
   w.pad={x:0,button,connected:true};
   await until(()=>w.samples>start,2500);
  };
  await sampled(-1);
  if(counter)await until(()=>!!document.querySelector('[data-counter]:enabled')?.getClientRects().length,6500);
  try{await sampled(id);}finally{w.pad.button=-1;}
 },{id,counter});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).click();
 const x=()=>page.evaluate(()=>(window as any).__pilot.snapshot().position.x);
 return {errors,ready,press,tap,set,x};
}

test('Standard controller · opt in, neutral gate, release on disconnect and respect saved off',async({page,baseURL})=>{
 const {errors,ready,tap,set,x}=await controller(page,baseURL!,'square');
 const origin=await x();
 await set(1);await page.waitForTimeout(350);expect(await x()).toBe(origin);
 await page.locator('#field-guide').click();await page.locator('#guide-pad').click();await tap('Close panel');
 await page.waitForTimeout(400);expect(await x()).toBe(origin);
 await set();await page.waitForTimeout(180);
 await set(1);await expect.poll(x).toBeGreaterThan(origin+.28);
 await set(0,-1,false);await page.waitForTimeout(150);const end=await x();
 await set(-1);await page.waitForTimeout(350);expect(await x()).toBe(end);
 await set();await page.waitForTimeout(150);await set(0,14);
 await expect.poll(x).toBeLessThan(end-.26);await set();
 await page.locator('#field-guide').click();await page.locator('#guide-pad').click();await tap('Close panel');
 await page.reload();await ready();await page.waitForTimeout(250);const saved=await x();
 await set(-1);await page.waitForTimeout(350);expect(await x()).toBe(saved);
 expect(errors).toEqual([]);
});

test('Standard controller · survive a silent Moonpool retry with three physical returns',async({page,baseURL},info)=>{
 const {errors,tap,press,set}=await controller(page,baseURL!,'cave');
 await expect(page.locator('#interact')).toHaveAccessibleName('Inspect Echo Cleft');
 await press(0);await tap('Descend to Moonpool');
 await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
 await page.locator('#places').click();await (await revealPlace(page,'[data-destination=mica-seam]')).click();
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='mica-seam');
 await page.locator('#interact').click();await tap('Bank run · Dodge the stamp');
 await expect(page.getByRole('dialog',{name:'Overdrawn'})).toBeVisible({timeout:14000});
 expect(await page.evaluate(k=>localStorage.getItem(k),bankKey)).toBeNull();
 await tap('Try another bank run');
 await page.addStyleTag({content:'#feedback{visibility:hidden!important}'});
 const phase=(key:string)=>page.waitForFunction(key=>(window as any).__pilot.metrics().visual.bankRun?.phase===key,key,{timeout:7000});
 for(const side of [1,-1,1]){
  await phase('tell');await set(side);
  await page.waitForFunction(side=>{
   const p=(window as any).__pilot;
   return side*(p.snapshot().position.x-p.metrics().visual.bankRun.target.x)>1.87;
  },side,{timeout:1700});
  await set();
  if(side===-1){
   await phase('impact');
   await press(5);
  }else{
   await phase('return');
   await set(-side);
  }
  await phase('counter');await set();
 }
 await expect(page.getByRole('dialog',{name:'Return to sender'})).toBeVisible();
 await page.screenshot({path:info.outputPath('controller-return.png')});
 expect(await page.evaluate(k=>localStorage.getItem(k),bankKey)).toBe('stored');
 expect(errors).toEqual([]);
});

test('Standard controller · dodge and answer the Bailiff twice with the feedback covered',async({page,baseURL},info)=>{
 const {errors,tap,press}=await controller(page,baseURL!,'clearing');
 await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
 await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
 await page.addStyleTag({content:'#feedback{visibility:hidden!important}'});
 const step=async(y:number)=>{
  const position=await page.evaluate(y=>(window as any).__pilot.screenPoint(12.5,y),y);
  await page.locator('canvas').first().click({position});
 };
 await page.waitForFunction(()=>(window as any).__pilot.metrics().presentation?.presentedRoom==='briar-hollow',null,{timeout:5500});
 await step(13.35);await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y<13.6,null,{timeout:3800});
 await step(10.9);
 const phase=(key:string)=>page.waitForFunction(key=>(window as any).__pilot.briarPractice()?.field.foe.phase===key,key,{timeout:6500});
 await phase('warning');
 // Release the stick in the browser. A round trip to the trace writer
 // between seeing the landing and releasing can run past counter range.
 const stride=await page.evaluate(async()=>{
  const w=window as any,start=w.__pilot.snapshot().position.x,until=performance.now()+1500;
  w.pad.x=1;
  try{
   while(performance.now()<until){
    await new Promise(requestAnimationFrame);
    const dx=w.__pilot.snapshot().position.x-start;
    if(dx>1.06)return dx;
   }
   return 0;
  }finally{w.pad.x=0;}
 });
 expect(stride).toBeGreaterThan(1.06);
 await press(0,true);await press(5,true);
 await phase('cleared');await page.screenshot({path:info.outputPath('controller-briar.png')});
 expect(await page.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
 expect(errors).toEqual([]);
});


test('Standard controller · answer one clasp at Moonpool and walk back twice',async({page,baseURL},info)=>{
 const {errors,tap,press,set}=await controller(page,baseURL!,'cave');
 await expect(page.locator('#interact')).toHaveAccessibleName('Inspect Echo Cleft');
 await press(0);await tap('Descend to Moonpool');
 await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
 await page.locator('#places').click();await (await revealPlace(page,'[data-destination=mica-seam]')).click();
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='mica-seam');
 await page.locator('#interact').click();await tap('Bank run · Dodge the stamp');
 await page.addStyleTag({content:'#feedback{visibility:hidden!important}'});
 const phase=(key:string)=>page.waitForFunction(key=>(window as any).__pilot.metrics().visual.bankRun?.phase===key,key,{timeout:7000});
 await phase('tell');
 await page.evaluate(async()=>{
  const w=window as any,start=w.__pilot.metrics().visual.bankRun.target.x;
  const deadline=performance.now()+1000;
  w.pad.x=1;
  try{
   while(w.__pilot.snapshot().position.x<start+.61){
    if(performance.now()>deadline)throw Error('No movement toward the clasp');
    await new Promise(requestAnimationFrame);
   }
  }finally{w.pad.x=0;}
 });
 // Sample on frames. Default assertion backoff can skip the entire 480 ms opening.
 await page.waitForFunction(()=>document.querySelector('#interact')?.getAttribute('aria-label')==='Parry',null,{timeout:1800});
 await press(5);await phase('counter');
 expect(await page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun)).toMatchObject({hearts:2,parried:true,counters:1});
 for(const side of [-1,1]){
  await phase('tell');await set(side);
  await page.waitForFunction(side=>{
   const p=(window as any).__pilot;
   return side*(p.snapshot().position.x-p.metrics().visual.bankRun.target.x)>1.87;
  },side,{timeout:1700});
  await set();
  if(side===-1){
   await phase('impact');
   await press(5);
  }else{
   await phase('return');
   await set(-side);
  }
  await phase('counter');await set();
 }
 await expect(page.getByRole('dialog',{name:'Return to sender'})).toBeVisible();
 await page.screenshot({path:info.outputPath('controller-return.png')});
 expect(await page.evaluate(k=>localStorage.getItem(k),bankKey)).toBe('stored');
 expect(errors).toEqual([]);
});

test('Standard controller · meet the charge and run down the Bailiff with no feedback text or sound',async({page,baseURL})=>{
 const {errors,tap,press}=await controller(page,baseURL!,'clearing');
 await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
 await expect(page.locator('.briar-phase')).toHaveText('Safe trail');
 await page.addStyleTag({content:'#feedback,#briar-controls{visibility:hidden!important}'});
 // The safe-trail heading can appear before the first unlocked pad poll.
 // A held stick across a modal must stay inert until the neutral gate opens.
 await press(-1);
 // Aim the stick at the shoulders and release as the clasp opens.
 const advance=()=>page.evaluate(async()=>{
  const w=window as any,deadline=performance.now()+5000;
  try{
   while(performance.now()<deadline){
    const field=w.__pilot.briarPractice().field;
    if(document.querySelector('[data-counter]:enabled'))return field.foe.phase;
    const dx=field.foe.position.x-field.player.x,dy=field.foe.position.y-field.player.y;
    const length=Math.hypot(dx,dy);
    if(length>1.25){w.pad.x=dx/length;w.pad.y=dy/length;}
    else w.pad.x=w.pad.y=0;
    await new Promise(requestAnimationFrame);
   }
   return 'timeout';
  }finally{w.pad.x=w.pad.y=0;}
 });
 expect(await advance()).toBe('warning');
 await press(5);
 await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.health===3,null,{timeout:1000});
 expect(await advance()).toBe('opening');
 await press(0);
 await page.waitForFunction(()=>(window as any).__pilot.briarPractice().field.foe.phase==='cleared',null,{timeout:1200});
 expect(await page.evaluate(()=>(window as any).__pilot.briarPractice().field.health)).toBe(6);
 expect(errors).toEqual([]);
});

test('Standard controller · bait the mole through both seams using the stick and A or RB',async({page,baseURL})=>{
 const {press,tap,errors}=await controller(page,baseURL!,'stump');
 await press(0);await tap('Lure the mole · On the trail');
 const move=async(x:number,y:number)=>page.evaluate(async target=>{
  const w=window as any;
  const deadline=performance.now()+3800;
  try{
   while(performance.now()<deadline){
    const feet=w.__pilot.snapshot().position;
    const dx=target.x-feet.x,dy=target.y-feet.y,d=Math.hypot(dx,dy);
    if(d<.22)return;
    w.pad={x:dx/d,y:dy/d,button:-1,connected:true};
    await new Promise(requestAnimationFrame);
   }
   throw Error('Stick did not reach cover');
  }finally{w.pad={x:0,y:0,button:-1,connected:true};}
 },{x,y});
 await expect(page.locator('#interact')).toHaveText('Stomp');
 await press(-1);
 await move(9.15,20.05);
 await expect(page.locator('#interact')).toHaveText('Stomp!');await press(5);
 await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.moleRun?.broken===1);
 await move(5.25,22.35);
 await expect(page.locator('#interact')).toHaveText('Stomp!');await press(0);
 await expect(page.getByRole('heading',{name:'Grounds for complaint'})).toBeVisible();
 expect(errors).toEqual([]);
});

test('Standard controller · pull the Moonpool cord with a stick reversal',async({page,baseURL})=>{
 await page.addInitScript(key=>localStorage.setItem(key,'worn'),bankKey);
 const {errors,tap,press,set}=await controller(page,baseURL!,'cave');
 await expect(page.locator('#interact')).toHaveAccessibleName('Inspect Echo Cleft');
 await press(0);await tap('Descend to Moonpool');
 await expect(page.locator('#interact')).toHaveAccessibleName('Return to Inkwood');
 await page.locator('#places').click();await (await revealPlace(page,'[data-destination=mica-seam]')).click();
 await page.waitForFunction(()=>(window as any).__pilot.snapshot().nearby==='mica-seam');
 await page.locator('#interact').click();await tap('Double entry · Face both claws');
 await page.addStyleTag({content:'#feedback,#interact{visibility:hidden!important}'});
 const phase=(key:string)=>page.waitForFunction(key=>(window as any).__pilot.metrics().visual.bankRun?.phase===key,key,{timeout:6000});
 const run=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.bankRun);
 for(const i of [0,1,2]){
  await phase('tell');await set(1);
  if(i===1){
   await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.bankRun?.hooked,null,{timeout:1250});
  }else{
   await page.waitForFunction(()=>{
    const p=(window as any).__pilot;
    return p.snapshot().position.x-p.metrics().visual.bankRun.target.x>1.86;
   },null,{timeout:1400});
   await set();await phase('return');
  }
  await set(-1);await phase('counter');await set();
  if(i===1)expect(await run()).toMatchObject({crossedClaws:true,answered:1,counters:2,strikes:2});
 }
 await expect(page.getByRole('dialog',{name:'Return to sender'})).toContainText('Star enamel');
 expect(errors).toEqual([]);
});
