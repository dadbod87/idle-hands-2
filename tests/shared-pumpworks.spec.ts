import {test,expect,type Page} from '@playwright/test';
import type {SharedFieldView} from '../src/game/shared-field.ts';
import type {Point} from '../src/game/world.ts';

type Pilot={
 sharedField():SharedFieldView|null;
 metrics():{visual:{camera:{zoom:number;worldView:{height:number}};lostPropertySign:{sign:{y:number;height:number};resident:{y:number}}|null}};
 snapshot():{room:string;nearby:string|null;position:Point;walking:boolean};
};
const view=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.sharedField());
const snapshot=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.snapshot());
const zoom=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.camera.zoom);

for(const shape of [
 {member:'Tamsin',width:1440,height:900,touch:false,name:'desktop'},
 {member:'Milo',width:320,height:640,touch:true,name:'phone'},
]){
 test('Shared Pumpworks shows server telegraphs, saves training and keeps a private encounter · '+shape.name,
 async({browser,baseURL},info)=>{
  test.setTimeout(105000);
  const context=await browser.newContext({viewport:{width:shape.width,height:shape.height},hasTouch:shape.touch});
  const page=await context.newPage();
  const errors:string[]=[],fieldStatuses:number[]=[];
  let applied=0;
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{
   if(!response.url().endsWith('/api/town/field'))return;
   fieldStatuses.push(response.status());
   if(response.request().method()==='POST')applied++;
  });
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const act=(name:string)=>shape.touch?button(name).tap():button(name).click();
  const walk=async(id:string)=>{
   await act('Places');
   const item=page.locator('[data-destination="'+id+'"]');
   if(shape.touch)await item.tap();else await item.click();
  };
  const shot=(name:string)=>page.screenshot({path:info.outputPath(shape.name+'-'+name+'.png')});
  try{
   // Dedicated fictional residents start outside the hatch with ordinary gear,
   // health and inventory. All movement, field updates and saves are native.
   await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
   await act(shape.member);
   await expect(page.locator('#location')).toHaveAttribute('data-room','square');
   await expect.poll(async()=>(await snapshot(page))?.nearby).toBe('pumpworks-door');
   await act('Enter the Pumpworks');
   await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
   await expect.poll(async()=>(await view(page))?.encounter,{timeout:15000}).toEqual(expect.any(String));
   if(!shape.touch){
    await page.setViewportSize({width:2560,height:1440});
    await expect.poll(()=>zoom(page)).toBeGreaterThan(1.5);
    await shot('wide-framing');
    await page.setViewportSize({width:shape.width,height:shape.height});
    await expect.poll(()=>zoom(page)).toBeLessThan(1.3);
   }
   await walk('pumpworks-locker');
   await act('Inspect Survey locker');
   await act('Equip rod and take kit');
   await expect.poll(async()=>(await view(page))?.state.rod).toBe('equipped');
   await act('Borrow padded vest');
   await expect.poll(async()=>(await view(page))?.state.vest).toBe('equipped');
   await act('Close panel');
   await walk('pumpworks-bell');
   await expect(page.locator('#pump-controls')).toContainText('Try a swing');
   await act('Strike');
   await expect.poll(async()=>(await view(page))?.impact?.kind,{intervals:[30]}).toBe('bell');
   expect((await view(page))?.state.weaponPractice).toBeUndefined();
   await shot('practice');
   await walk('pumpworks-hopper');
   await expect.poll(async()=>(await view(page))?.hopper.phase,{timeout:18500,intervals:[45]}).toBe('windup');
   const warning=await view(page);
   expect(warning?.hopper.aim).toBeTruthy();
   expect(warning?.playerId).toBe(shape.member==='Milo'?'field-milo':'field-tamsin');
   await shot('lunge');
   if(shape.touch){
    await page.setViewportSize({width:844,height:390});
    // A short playfield zooms out to keep the hopper and its windup in
    // view. Check the actual visible arena after rotation, including chat.
    await expect.poll(()=>page.evaluate(()=>{
     const camera=(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.camera;
     if(!camera)return false;
     const h=document.querySelector('#world canvas')!.getBoundingClientRect().height;
     return h<260&&camera.zoom>=.76&&camera.zoom<1&&
      Math.abs(camera.worldView.height-260)<2;
    })).toBe(true);
    for(const name of ['Strike','Brace','Places','Bag','Journal'])await expect(button(name)).toBeInViewport({ratio:1});
    await shot('short');
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    for(const name of ['Strike','Brace','Places','Bag','Journal'])await expect(button(name)).toBeInViewport({ratio:1});
    expect(await page.locator('#pump-controls .pump-action-row').evaluate(row=>row.scrollWidth<=row.clientWidth)).toBe(true);
    await shot('short-enlarged');
    await page.evaluate(()=>document.documentElement.style.fontSize='100%');
    await page.setViewportSize({width:320,height:640});
    await act('Bag');
    await expect(page.locator('#panel')).not.toBeVisible();
    await expect(page.locator('#feedback')).toContainText('Step back across the footbridge');
   }
   const started=performance.now();
   while(!(await view(page))?.state.weaponPractice?.rod&&performance.now()-started<16000){
    const live=await view(page);
    if(live?.hopper.phase==='recover'&&await button('Strike').isEnabled()){
     if(shape.touch)await act('Strike');else await page.keyboard.press('Space');
    }
    if(live?.state.health===0)break;
    await page.waitForTimeout(50);
   }
   const marks=(await view(page))?.state.weaponPractice?.rod;
   expect(marks).toBeGreaterThan(0);
   await shot('practice-earned');
   await page.reload();
   await expect.poll(async()=>(await view(page))?.state.weaponPractice?.rod,{timeout:15000}).toBe(marks);
   await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
   expect(await page.evaluate(()=>localStorage.getItem('ih2:pumpworks:v1'))).toBeNull();
   expect(applied).toBeGreaterThanOrEqual(4);
   expect(fieldStatuses.every(status=>status===200)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await context.close();}
 });
}

test('One satchel route reaches the upper shelf without waking the hopper',async({browser},info)=>{
 test.setTimeout(75000);
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 try{
  await page.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Cattail').tap();
  await expect(page.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(async()=>(await view(page))?.state.satchel).toBe('at-pump');
  const mark=page.locator('#journal-ready-mark');
  await expect(mark).toHaveAttribute('data-kind','satchel');
  await expect(button('Journal')).toHaveAccessibleDescription('Lost property has your field satchel. Check its timer in the Journal.');

  const walk=async()=>{
   await button('Journal').tap();
   await expect(page.locator('[data-pump-journal]').getByRole('timer')).toContainText('Shelf clears in');
   await button('Walk to the lost property shelf').tap();
  };
  await walk();
  await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
  await expect(button('Stop walking')).toBeVisible();
  await button('Stop walking').tap();
  await expect.poll(async()=>(await snapshot(page))?.walking).toBe(false);
  expect((await snapshot(page))?.nearby).not.toBe('pumpworks-cache');

  await walk();
  const inspect=button('Inspect Lost property shelf');
  await expect(inspect).toBeEnabled({timeout:20000});
  const arrived=await view(page);
  expect(arrived?.state.health).toBe(8);
  expect(arrived?.state.fight).toBeNull();
  expect(arrived?.state.satchel).toBe('at-pump');
  const sign=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.lostPropertySign);
  await expect.poll(async()=>{const marks=await sign();return marks?marks.resident.y-marks.sign.y-marks.sign.height:0;}).toBeGreaterThan(3);
  await page.screenshot({path:info.outputPath('phone-satchel-shelf-arrival.png')});
  await page.setViewportSize({width:1440,height:900});
  await expect(inspect).toBeInViewport({ratio:.99});
  await page.screenshot({path:info.outputPath('desktop-satchel-shelf-arrival.png')});
  await page.setViewportSize({width:320,height:640});
  await inspect.tap();
  await button('Recover your field satchel').tap();
  await expect.poll(async()=>(await view(page))?.state.satchel).toBe('carried');
  expect((await view(page))?.state.oatcake).toBe('packed');
  await expect(mark).toBeHidden();
  await page.reload();
  await expect.poll(async()=>(await view(page))?.state.satchel).toBe('carried');
 }finally{await context.close();}
});

test('An expired lost-property cue leads to an empty replacement without adding a ration',async({browser})=>{
 test.setTimeout(45000);
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 try{
  await page.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Rill').tap();
  const mark=page.locator('#journal-ready-mark');
  await expect(mark).toHaveAttribute('data-kind','replacement');
  await expect(button('Journal')).toHaveAccessibleDescription('Find a replacement satchel in the Journal.');
  await button('Journal').tap();
  const report=page.locator('[data-pump-journal]');
  await expect(report.getByRole('timer')).toBeHidden();
  await button('Find a replacement satchel').tap();
  await expect(page.locator('[data-pumpworks=bench]')).toBeVisible({timeout:18000});
  await button('Take replacement satchel').tap();
  await expect.poll(async()=>(await view(page))?.state.satchel).toBe('carried');
  expect((await view(page))?.state.oatcake).toBe('used');
  await expect(mark).toBeHidden();
 }finally{await context.close();}
});
