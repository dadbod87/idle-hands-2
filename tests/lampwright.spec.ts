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

test('quick gear turns stay in sync, then the fitted light leads to the bank without claiming the letter',async({page})=>{
 await page.setViewportSize({width:667,height:375});
 await page.addInitScript(([lamp,mica])=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
  localStorage.setItem(mica,'1');localStorage.setItem(lamp,'lagoon/plain');
 },[lampKey,micaKey]);
 await page.goto('/');
 await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await page.locator('#interact').click();
 await button('Refit the Moonpool lamp').click();
 await button('Make a travel lens · Lagoon').click();
 const dial=page.locator('.lens-bench canvas');
 const pixels=()=>dial.evaluate(el=>(el as HTMLCanvasElement).toDataURL());
 const turn=()=>page.locator('.lens-bench > div button').evaluateAll(buttons=>{
  for(const i of [0,2,2])(buttons[i] as HTMLButtonElement).click();
 });
 const original=await pixels();
 await turn();
 await expect.poll(pixels).not.toBe(original);
 await button('Reset rings').click();
 await page.emulateMedia({reducedMotion:'reduce'});
 expect(await pixels()).toEqual(original);
 await turn();
 const solved=await pixels();
 expect(solved).not.toEqual(original);
 await expect(dial).toHaveAccessibleName('Outer gem points up. Middle gem points up. Inner gem points up');
 const walk=button('Walk to the bridge · Find the post boat');
 await expect(walk).toBeHidden();
 await button('Clip lens to belt').click();
 await expect(walk).toBeInViewport({ratio:.99});
 await walk.click();
 await expect(page.locator('#feedback')).toContainText('Follow the bank left',{timeout:20000});
 const view=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual);
 expect((await view()).postmark).toBe(false);
 const point=await page.evaluate(()=>(window as any).__pilot.screenPoint(21.45,12.6));
 await page.locator('#world canvas').first().click({position:point});
 await expect.poll(async()=>(await view()).postmark,{timeout:9000}).toBe(true);
});

for(const [width,height] of [[360,740],[667,375],[1280,800]])test('Mossward flowers · no orphan drill, keeper crown and storage changes · '+width,async({browser,baseURL},info)=>{
 const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
 const page=await context.newPage();
 const bloom=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.lampFlowers);
 const capture=async(name:string)=>{
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().presentation?.presentedRoom==='workshop');
  await page.screenshot({path:info.outputPath(name+'.png')});
 };
 try{
  await page.addInitScript(([lamp,mica])=>{
   if(sessionStorage.getItem('planted'))return;
   sessionStorage.setItem('planted','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:5,y:5}}));
   localStorage.setItem(mica,'1');localStorage.setItem(lamp,'lagoon/plain');
   localStorage.setItem('ih2:solo:briar:v1:mossward','1');
  },[lampKey,micaKey]);
  await page.goto(baseURL+'/?sky-study=1&phase=day&weather=clear');
  await capture('before');expect(await bloom()).toBe('none');
  const other=await page.context().newPage();
  await other.goto(baseURL+'/');
  await other.evaluate(()=>localStorage.setItem('ih2:solo:briar:v1:won','1'));
  await expect.poll(bloom).toBe('briar');
  await capture('after');
  await other.evaluate(()=>{
   for(const cut of ['lagoon','amber','opal'])localStorage.setItem('ih2:solo:moonpool:v1:lens:'+cut,'2');
  });
  await expect.poll(bloom).toBe('keeper');
  await other.close();
  await page.reload();await capture('keeper');expect(await bloom()).toBe('keeper');
  await page.locator('#interact').tap();
  const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap();
  await tap('Refit the Moonpool lamp');await tap('Put the lamp away');
  await expect.poll(bloom).toBe('none');
  await tap('Fit beside the work bench');await expect.poll(bloom).toBe('keeper');
  await tap('Close panel');
  const step=()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.petalStep);
  await page.keyboard.down('ArrowRight');
  try{
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.x>=8.25,null,{timeout:2500});
  }finally{await page.keyboard.up('ArrowRight');}
  await expect.poll(step).toBe(width===667?12:0);
  await page.keyboard.down('ArrowLeft');
  try{await expect.poll(step,{timeout:2500}).toBe(12);}
  finally{await page.keyboard.up('ArrowLeft');}
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:mossward'))).toBe('1');
 }finally{await page.context().close();}
});
