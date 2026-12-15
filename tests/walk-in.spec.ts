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
