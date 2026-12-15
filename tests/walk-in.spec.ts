import {test,expect} from '@playwright/test';

for(const width of [360,1160])test('Market Shelter stays on the same street through entry, reload and reversal at '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:760},hasTouch:true,reducedMotion:width===360?'reduce':'no-preference'});
 try{
  await page.addInitScript(()=>{
   if(!localStorage.getItem('ih2:pilot-position:v1'))localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:89,y:28}}));
  });
  const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:7500});
  const feet=()=>page.evaluate(()=>(window as any).__pilot.snapshot());
  const shot=(where:string)=>page.screenshot({path:info.outputPath(where+'-'+width+'.png')});
  await page.goto(baseURL+'/?sky-study=1&phase=dusk&weather=clear');await ready();
  await shot('outside');
  await page.locator('#interact').tap();
  await tap('Walk inside to Nell’s rug counter');
  await expect(page.getByText('Fitted · Hearth star')).toBeVisible();
  await tap('Close panel');
  expect(await feet()).toMatchObject({room:'square',nearby:'rug-counter'});
  await shot('inside');
  await page.reload();await ready();
  expect(await feet()).toMatchObject({room:'square',nearby:'rug-counter'});
  await page.locator('#interact').tap();await tap('Step outside to the makers’ board');
  await expect(page.getByText('Walk inside to Nell’s rug counter')).toBeVisible();
  expect(await feet()).toMatchObject({room:'square',nearby:'commons-market'});
 }finally{await page.close();}
});

test('the open market muffles a single running drizzle loop through rapid reversals',async({page,baseURL})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:89,y:28}}));
  localStorage.setItem('ih2:outdoor-rain-sound','on');
  const levels:number[]=[];
  (window as any).__roofLevels=levels;
  const ramp=AudioParam.prototype.linearRampToValueAtTime;
  AudioParam.prototype.linearRampToValueAtTime=function(value:number,time:number){
   if(value===.075||value===.022)levels.push(value);
   return ramp.call(this,value,time);
  };
 });
 await page.goto(baseURL+'/?sky-study=1&phase=day&weather=drizzle');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
 await page.getByRole('button',{name:'Sound settings',exact:true}).click();
 await page.getByRole('button',{name:'Close panel',exact:true}).click();
 const levels=()=>page.evaluate(()=>(window as any).__roofLevels);
 await expect.poll(levels).toEqual([.075]);
 await page.locator('canvas').focus();
 for(let i=0;i<3;i++){
  for(const [key,inside] of [['ArrowUp',true],['ArrowDown',false]] as const){
   await page.keyboard.down(key);
   await page.waitForFunction(inside=>{
    const p=(window as any).__pilot.snapshot().position;
    return inside?p.y<25.5:p.y>27;
   },inside,{timeout:2500});
   await page.keyboard.up(key);
  }
 }
 expect(await levels()).toEqual([.075,.022,.075,.022,.075,.022,.075]);
 expect(await page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('square');
});

for(const width of [360,1160])test('weave straight from the exposed loom at '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height:760},hasTouch:width===360});
 try{
  await page.addInitScript(()=>{
   if(!localStorage.getItem('ih2:pilot-position:v1'))localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:89,y:24.7}}));
  });
  const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics()?.ready);
  async function select(x:number){
   const position=await page.evaluate(u=>(window as any).__pilot.screenPoint(u,22.35),x);
   const canvas=page.locator('canvas').first();
   if(width===360)await canvas.tap({position});else await canvas.click({position});
  }
  await page.goto(baseURL+'/');await ready();
  await select(86.45);
  await expect(page.locator('.loom-frame')).toBeVisible();
  for(const [i,d] of ['left','right','left'].entries()){
   await page.getByRole('button',{name:new RegExp('Band '+(i+1)+' · shift '+d)}).click();
  }
  await expect(page.locator('.loom-frame')).toContainText('window agrees');
  await page.reload();await ready();await select(86.45);
  await expect(page.locator('.loom-desk')).toContainText('Shuttle hand');
  await page.getByRole('button',{name:'Close panel'}).click();
  await expect(page.locator('#feedback')).toContainText('Tap the loom');
  await page.screenshot({path:info.outputPath('stall.png')});
  await select(89);
  await expect(page.locator('.loom-desk')).toContainText('Shuttle hand');
 }finally{await page.close();}
});
