import {test,expect} from '@playwright/test';
import {lightKey} from '../src/game/moonpool.ts';
import {postmarkKey} from '../src/game/return-post.ts';
import {WORKSHOP_PRINT_KEY} from '../src/game/workshop-print.ts';
import {FRAME_KEY} from '../src/game/print-frame.ts';

for(const [width,height] of [[390,844],[667,375],[1280,800]])test('Return post · follow a light west, frame the reply and reload · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
 try{
  await page.addInitScript(key=>{
   if(sessionStorage.getItem('post'))return;
   sessionStorage.setItem('post','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'square',position:{x:25.3,y:12.65}}));
   localStorage.setItem(key+'mica','1');localStorage.setItem(key+'lamp','lagoon/plain');
   localStorage.setItem(key+'lens:lagoon','2');
  },lightKey);
  await page.goto(baseURL+'/');await ready();
  await page.screenshot({path:info.outputPath('signal.png')});
  if(width===1280){
   await page.keyboard.down('ArrowLeft');
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.x<21.8);
   await page.keyboard.up('ArrowLeft');
  }else{
   const position=await page.evaluate(()=>(window as any).__pilot.screenPoint(21.45,12.6));
   await page.locator('canvas').first().tap({position});
  }
  await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.x<22.4,null,{timeout:7000});
  await page.locator('#bag').tap();await page.waitForTimeout(1050);
  expect(await page.evaluate(k=>localStorage.getItem(k),postmarkKey)).toBeNull();
  await tap('Close panel');
  await expect(page.locator('#feedback')).toContainText('Postage paid');
  await page.screenshot({path:info.outputPath('reply.png')});
  expect(await page.evaluate(k=>localStorage.getItem(k),WORKSHOP_PRINT_KEY)).toBeNull();
  await page.locator('#journal').tap();await page.locator('[data-workshop-prints] summary').tap();
  await page.locator('#river-print-choice').selectOption('post-boat');
  await tap('Display print');await tap('See it in the workshop');
  await page.waitForFunction(()=>(window as any).__pilot.metrics().visual.workshopPrint==='post-boat');
  const picture=await page.evaluate(()=>(window as any).__pilot.screenPoint(11.85,9.6));
  await page.locator('canvas').first().tap({position:picture});
  await expect(page.locator('.workshop-print-inspection')).toBeVisible();
  await page.locator('.print-frames summary').tap();await tap('Return postage');
  await tap('Close panel');await page.reload();await ready();
  expect(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[postmarkKey,WORKSHOP_PRINT_KEY,FRAME_KEY])).toEqual(['1','post-boat','post']);
  expect(await page.evaluate(()=>(window as any).__pilot.metrics().visual)).toMatchObject({workshopPrint:'post-boat',printTrim:'post'});
  await page.screenshot({path:info.outputPath('stand.png')});
  expect(errors).toEqual([]);
 }finally{await page.close();}
});
