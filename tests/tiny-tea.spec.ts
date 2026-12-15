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
