import {expect,test} from '@playwright/test';
import {blends,teaKey,teaMenu,teaStops} from '../src/game/tiny-tea.ts';
import {lightKey} from '../src/game/moonpool.ts';

test('Stamp finds the café caches, carries a label through a reload and earns three reversible mailbags',async({browser,baseURL},info)=>{
 test.setTimeout(170000);
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(18000);
 const errors:string[]=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),teaKey);
 const visual=()=>p.evaluate(()=>{const v=(window as any).__pilot?.metrics()?.visual;return [v?.teaTin,v?.stampBag]});
 const btn=(name:string)=>p.getByRole('button',{name,exact:true});
 const tap=(name:string)=>btn(name).tap();
 const snap=(name:string)=>p.screenshot({path:info.outputPath(name+'.png')});
 const journal=()=>p.locator('#journal').tap();
 try{
  await p.addInitScript(key=>{
   if(sessionStorage.getItem('tea-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:30,y:22}}));
   for(const k of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+k,'1');
   localStorage.setItem(key+'letter','1');localStorage.setItem(key+'follow','1');
   sessionStorage.setItem('tea-test','1');
  },lightKey);
  await p.goto(baseURL+'/');
  await journal();await tap('Café rumor · A table for three');await snap('rumor');
  for(const [i,id] of blends.entries()){
   const order=teaMenu[id];
   if(i>0)await tap('Walk to the café for tea orders');
   await tap('Find '+order.name);await snap(id+'-map');
   await tap('Walk to '+teaStops[order.from]);
   if(i===1)await p.emulateMedia({reducedMotion:'no-preference'});
   await tap(i===0?'Search the clearing':'Send Stamp to scout');
   if(i>0)await expect.poll(()=>p.evaluate(()=>(window as any).__pilot.metrics().visual.scouting)).toBe(true);
   await expect.poll(async()=>(await visual())[0]).toBe(id);
   await p.waitForTimeout(350);await snap(id+'-trail');
   const target=await p.evaluate(({x,y})=>(window as any).__pilot.screenPoint(x,y),order);
   const canvas=p.locator('canvas').first(),box=(await canvas.boundingBox())!;
   expect(target.x).toBeGreaterThan(0);expect(target.x).toBeLessThan(box.width);
   await canvas.tap({position:target});
   await expect(btn('Lift the tea tin')).toBeVisible({timeout:9000});
   await snap(id+'-tin');await tap('Lift the tea tin');
   await expect.poll(async()=>(await visual())[0]).toBeNull();
   if(i===0){
    await p.reload();await journal();await tap('Read the tea label');
    await tap('Bring the tin to Birdwatching sign');
    await expect(p.getByText(order.wrong)).toBeVisible({timeout:15000});
    expect((await read()).served).toEqual([]);
   }
   await tap('Bring the tin to '+teaStops[order.to]);await tap('Serve '+order.name);
   expect((await read()).served).toEqual(blends.slice(0,i+1));
   await tap(order.bag+' mailbag');
   await expect(p.getByRole('img',{name:'Stamp with '+order.bag+' mailbag'})).toBeVisible();
   await snap(id+'-served');
   await tap('Close panel');await expect.poll(async()=>(await visual())[1]).toBe(id);
   await snap(id+'-worn');
   if(!i)await p.setViewportSize({width:1120,height:800});
   if(i===1)await p.setViewportSize({width:320,height:660});
   await journal();await tap(i===2?'Stamp’s mailbags':'Tiny tea round · '+(i+1)+' / 3');
  }
  await tap('Original envelope');
  expect((await read()).bag).toBeNull();
  await expect.poll(visual).toEqual([null,null]);
  expect(errors).toEqual([]);
 }finally{await p.close();}
});

test('the café offers a keyboard route while Stamp rests and refuses a stale tea order',async({browser,baseURL},info)=>{
 const context=await browser.newContext({viewport:{width:844,height:390}});
 const [a,b]=await Promise.all([context.newPage(),context.newPage()]);
 const errors:string[]=[];
 const order=(page:typeof a,name:string)=>page.getByRole('button',{name,exact:true});
 const press=async(page:typeof a,name:string)=>{
  const button=order(page,name);
  await button.focus();
  await button.press('Enter');
 };
 try{
  await context.addInitScript(key=>{
   if(localStorage.getItem(key+'letter'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:30,y:22}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem(key+'letter','1');localStorage.setItem(key+'follow','0');
  },lightKey);
  for(const page of [a,b]){
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(baseURL+'/');
   await expect(order(page,'Inspect Café tasting counter')).toBeEnabled();
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   await press(page,'Inspect Café tasting counter');await press(page,'Tiny tea round · 0 / 3');
  }
  await press(a,'Find Moss mint');
  await press(b,'Find Quince cordial');
  await expect(b.getByText(/order changed or could not be saved/)).toBeVisible();
  expect(await b.evaluate(key=>JSON.parse(localStorage.getItem(key)!).active,teaKey)).toBe('mint');
  await b.close();await a.bringToFront();
  const help=a.locator('#panel summary').filter({hasText:'Need help finding the tin?'});
  await help.press('Enter');
  await press(a,'Follow the scent to the tin');
  await expect(order(a,'Lift the tea tin')).toBeVisible({timeout:21000});
  expect(await a.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await a.screenshot({path:info.outputPath('tea-short.png')});
  await press(a,'Lift the tea tin');await press(a,'Bring the tin to Inspection stump');
  await expect(order(a,'Serve Moss mint')).toBeVisible({timeout:14000});
  await press(a,'Serve Moss mint');
  expect(await a.evaluate(key=>localStorage.getItem(key+'follow'),lightKey)).toBe('0');
  await press(a,'Call Stamp');
  await expect.poll(()=>a.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.postMoth)).toBe(true);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('A fitted mailbag takes the next order in the same clearing, even after reload',async({page:p},info)=>{
 await p.setViewportSize({width:360,height:740});
 await p.addInitScript(({lightKey,teaKey})=>{
  if(sessionStorage.getItem('posted'))return;
  sessionStorage.setItem('posted','1');
  for(const k of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+k,'1');
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:11.5,y:13}}));
  localStorage.setItem(lightKey+'letter','1');localStorage.setItem(lightKey+'follow','1');
  localStorage.setItem(teaKey,JSON.stringify({served:['blueberry'],active:null,bag:null,carrying:false}));
 },{teaKey,lightKey});
 const press=(name:string)=>p.getByRole('button',{name,exact:true}).click({timeout:5000});
 const open=async()=>{await p.locator('#journal').click();await press('Tiny tea round · 1 / 3');};
 await p.goto('/');await open();
 const ticket='Stamp’s next order · Quince cordial';
 await expect(p.getByText(/Fit a mailbag/)).toBeVisible();
 await press('Midnight blue mailbag');
 await expect(p.getByRole('button',{name:ticket})).toBeVisible();
 await p.reload();await open();
 await p.screenshot({path:info.outputPath('next.png')});
 await press(ticket);
 await press('Send Stamp to scout');
 await expect(p.locator('#feedback')).toContainText('red lid');
 expect(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),teaKey)).toEqual({served:['blueberry'],bag:'blueberry',active:'quince',carrying:false});
 expect(await p.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('trail');
});
