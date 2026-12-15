import {test,expect} from '@playwright/test';
import {lampKey,micaKey} from '../src/game/moon-mica.ts';

for(const [width,height] of [[320,640],[667,375],[1120,760]])test('Lampworking · cut, clip, reload and pack a travel light · '+width,async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'});
 const tap=(name:string|RegExp)=>width===1120?button(name).press('Enter'):button(name).tap();
 const ready=()=>page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const lens=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual.beltLens);
 const bench=async()=>{
  await page.locator('#interact').tap();
  await tap('Refit the Moonpool lamp');
 };
 try{
  await page.addInitScript(([lamp,mica])=>{
   if(sessionStorage.getItem('cut'))return;
   sessionStorage.setItem('cut','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
   localStorage.setItem(mica,'1');localStorage.setItem(lamp,'lagoon/plain');
  },[lampKey,micaKey]);
  await page.goto(baseURL+'/');await ready();await bench();
  await tap('Make a travel lens · Lagoon');
  await expect(button('Clip lens to belt')).toBeHidden();
  await page.screenshot({path:info.outputPath('rings.png')});
  await tap(/Turn middle ring/);await tap('Reset rings');
  if(width===320){
   const art=page.locator('.lens-bench canvas'),box=(await art.boundingBox())!;
   await art.tap({position:{x:box.width*.15,y:box.height*.5}});
   await expect(button(/Turn outer ring clockwise, pointing up/)).toBeVisible();
  }else await tap(/Turn outer ring/);
  await tap(/Turn inner ring/);await tap(/Turn inner ring/);
  await expect(page.locator('.lens-bench')).toContainText('Precision cut');
  await tap('Clip lens to belt');
  await expect(button('Clip lens to belt')).toBeHidden();
  await expect(page.locator('.lens-bench')).toContainText('Wick Inspector');
  await tap('Close panel');
  await page.reload();await ready();
  await expect.poll(lens).toEqual({cut:'lagoon',quality:2});
  await page.screenshot({path:info.outputPath('light.png')});
  await page.locator('#bag').tap();await page.locator('[data-bag-pocket=equipment]').tap();
  await expect(page.locator('.bag-paper-portrait [data-outfit-layer=travel-lens]')).toHaveCount(1);
  await expect(page.locator('#panel')).toContainText('Lagoon · Precision');
  await page.screenshot({path:info.outputPath('doll.png')});
  await tap('Close panel');await bench();await tap('Put the lamp away');
  await expect.poll(lens).toBeNull();
  await tap('Fit beside the work bench');
  await expect.poll(lens).toEqual({cut:'lagoon',quality:2});
  expect(await page.evaluate(k=>localStorage.getItem(k),micaKey)).toBe('1');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});
