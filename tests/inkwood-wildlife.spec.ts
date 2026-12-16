import {test,expect} from '@playwright/test';
import {sightings,wildlifeKey,type Sketchbook} from '../src/game/inkwood-wildlife.ts';

test('Inkwood tracking · all three sketches survive detours, a reload and a missed approach',async({browser,baseURL},info)=>{
 test.setTimeout(115000);
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(request.url().includes('/api/'))errors.push(request.url());});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:12000});
 const read=async()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),wildlifeKey) as Promise<Sketchbook>;
 const snap=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 const journal=async(n:number)=>{
  await page.locator('#journal').tap();await tap('Inkwood sketchbook · '+n+' / 3');
 };
 try{
  await page.addInitScript(()=>{
   if(sessionStorage.getItem('wildlife-test'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:8}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   sessionStorage.setItem('wildlife-test','1');
  });
  await page.goto(baseURL+'/');
  await journal(0);
  for(let i=0;i<3;i++){
   if(i)await tap('Walk to Birdwatching sign');
   await tap('Look for fresh tracks');
   const id=(await read()).active!;
   const subject=sightings[id];
   const stump=subject.site==='trailhead';
   const right=stump?'Inspection stump':'Retired post';
   if(!i){
    await tap('Walk to '+(stump?'Retired post':'Inspection stump'));
    await expect(page.getByText(/Nothing here but your own/)).toBeVisible({timeout:12000});
    await page.reload();await journal(0);
    expect((await read()).active).toBe(id);
   }
   await tap('Walk to '+right);
   await expect(page.getByRole('img',{name:subject.name})).toBeVisible({timeout:14000});
   await expect(page.locator('#feedback')).toContainText('At ');
   await snap(id);
   await tap(subject.miss);
   await expect(page.getByText(subject.wrong)).toBeVisible();
   expect((await read()).pages).toHaveLength(i);
   await tap('Close panel');await page.waitForTimeout(320);await snap(id+'-trail');
   await journal(i);await tap(subject.action);
   expect((await read()).pages).toHaveLength(i+1);
  }
  await page.reload();await journal(3);
  await expect(page.getByText(/Honorary Underbrush Inspector/)).toBeVisible();
  expect(await page.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
  await snap('album');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('a signed sketch becomes a working clock at the bench and survives a reload',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:320,height:660},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const tap=(name:string)=>button(name).tap({timeout:16000});
 const snap=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
 const read=()=>page.evaluate(()=>localStorage.getItem('ih2:solo:inkwood-clock:v1'));
 const shown=()=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.inkwoodClock);
 try{
  await page.addInitScript(key=>{
   if(sessionStorage.getItem('clock-fixture'))return;
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem(key,JSON.stringify({active:null,pages:['fox','owl','snail']}));
   sessionStorage.setItem('clock-fixture','1');
  },wildlifeKey);
  await page.goto(baseURL+'/');
  await page.locator('#journal').tap();
  await tap('Walk to the bench for the Inkwood clock');
  await tap('Make an Inkwood clock');
  await expect(button('Fit beside the finishing rack')).toBeDisabled();
  await tap('Lamplighter owl');await tap('Jade inlay');
  await tap('First gear ×2');
  await expect(page.getByText(/12 \/ 12 turns/)).toBeVisible();
  await expect(page.getByRole('img',{name:'Lamplighter owl clock in jade and pine'})).toBeVisible();
  expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await snap('clock-phone');
  await tap('Fit beside the finishing rack');
  expect(await read()).toBe('owl/inlay');
  await tap('Close panel');
  await page.setViewportSize({width:1120,height:800});
  await page.reload();
  await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
  await expect.poll(shown).toEqual({carving:'owl',inlaid:true});
  await snap('clock-room');
  await page.locator('#journal').click();await button('Refit the Inkwood clock').click();
  await expect(button('Lamplighter owl')).toHaveAttribute('aria-pressed','true');
  await snap('clock-preview');
  await button('Put the clock away').click();expect(await read()).toBe('stored');
  await tap('Close panel');await expect.poll(shown).toBeNull();await snap('clock-stored');
  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await page.locator('#journal').click();await button('Make an Inkwood clock').click();
  await button('Raincoat snail').focus();await page.keyboard.press('Enter');
  await expect(button('Raincoat snail')).toHaveAttribute('aria-pressed','true');
  expect(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await button('Fit beside the finishing rack').focus();await page.keyboard.press('Enter');
  await expect.poll(read).toBe('snail/pine');
  expect(errors).toEqual([]);
 }finally{await page.close();}
});

test('the landscape trail map follows an active fox trail without changing the sketchbook',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'});
 try{
  await page.addInitScript(key=>{
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:8,y:14}}));
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem(key,JSON.stringify({active:'fox',pages:[]}));
  },wildlifeKey);
  await page.goto(baseURL+'/');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
  await page.locator('#journal').tap();
  await page.getByRole('button',{name:'Inkwood · Trail map',exact:true}).tap();
  const track=page.getByRole('button',{name:'Track the Inkbrush fox'});
  await expect(track).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('guide.png')});
  await track.tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().nearby),{timeout:12000}).toBe('trailhead');
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),wildlifeKey)).toEqual({active:'fox',pages:[]});
 }finally{await page.close();}
});

test('the pocket bestiary turns from clues to portraits without spending supplies',async({browser,baseURL},info)=>{
 const p=await browser.newPage({viewport:{width:320,height:660},hasTouch:true,reducedMotion:'reduce'});
 const tap=(name:string)=>p.getByRole('button',{name,exact:true}).tap();
 const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(baseURL+'/');
  await p.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await p.evaluate(()=>{
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
  });
  const inventory=()=>p.evaluate(()=>(window as any).__pilot.workshop().inventory);
  const before=await inventory();
  await p.locator('#journal').tap();await tap('Inkwood bestiary · 1 / 6');
  const title=p.locator('.wild-book h3');
  await expect(title).toHaveText('Waypost wren');
  await tap('Next ›');await expect(title).toHaveText('Four ink marks');
  await p.screenshot({path:info.outputPath('clue.png')});
  await p.evaluate(key=>{
   localStorage.setItem('ih2:solo:unclaimed:v1:plate','1');
   for(const id of ['letter','mica'])localStorage.setItem('ih2:solo:moonpool:v1:'+id,'1');
   localStorage.setItem(key,JSON.stringify({active:null,pages:['fox','owl','snail']}));
  },wildlifeKey);
  await p.reload();await p.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  await p.locator('#journal').tap();await tap('Inkwood bestiary · 6 / 6');
  for(const [i,name] of ['Waypost wren','Inkbrush fox','Lamplighter owl','Raincoat snail','Stamp the post moth','The Counterclerk'].entries()){
   await expect(title).toHaveText(name);
   expect(await p.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   await p.screenshot({path:info.outputPath('leaf-'+i+'.png')});
   await tap('Next ›');
  }
  await expect(title).toHaveText('Waypost wren');
  await p.setViewportSize({width:844,height:390});
  await p.getByRole('button',{name:'Next ›'}).focus();
  await p.keyboard.press('ArrowLeft');
  await expect(title).toHaveText('The Counterclerk');
  await p.screenshot({path:info.outputPath('clerk-wide.png')});
  expect(await inventory()).toEqual(before);expect(errors).toEqual([]);
 }finally{await p.close();}
});

test('Sew a leaf at the press, walk back to the fox and keep the print on reload',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'});
 const tap=(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:7500});
 const ink=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.guideInk);
 try{
  await page.addInitScript(key=>{
   if(sessionStorage.getItem('leaf-test'))return;
   sessionStorage.setItem('leaf-test','1');
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:13.4,y:17.05}}));
   localStorage.setItem('ih2:solo:briar:v1:won','1');
   for(const id of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+id,'1');
   localStorage.setItem(key,JSON.stringify({active:'fox',pages:[]}));
  },wildlifeKey);
  await page.goto(baseURL+'/');
  await tap('Inspect Briar Hollow');await tap('Enter the safe clearing');
  await page.locator('#journal').tap();await tap('Walk to the leaf press');await tap('Pull woodland print');
  await tap('Bind a tracking guide');await tap('Eyelet 1');await tap('Close panel');
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:leaf-binding:v1'))).toBeNull();
  await tap('Preview woodland print');await tap('Bind a tracking guide');
  for(const i of [1,5,3,6,2,4]){
   if(i===6)await page.screenshot({path:info.outputPath('sewing.png')});
   await tap('Eyelet '+i);
  }
  await page.screenshot({path:info.outputPath('bound.png')});
  await tap('Walk to the Inkwood exit');await tap('Return to Inkwood');
  await expect.poll(ink).toBe('fox');
  await page.screenshot({path:info.outputPath('paws.png')});
  await page.reload();await expect.poll(ink).toBe('fox');
  expect(await page.evaluate(()=>localStorage.getItem('ih2:solo:briar:v1:print'))).toBe('1');
  await page.locator('#journal').tap();await tap('Inkwood sketchbook · 0 / 3');
  await page.getByRole('button',{name:/Walk to .*stump/i}).tap();
  await tap(sightings.fox.action);await tap('Close panel');
  await expect.poll(ink).toBe('leaf');
  await page.screenshot({path:info.outputPath('leaves.png')});
 }finally{await page.close();}
});

for(const id of ['fox','snail','owl'] as const)test('Touch the roaming '+id+' to walk to its sketch encounter',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:667,height:375},hasTouch:true});
 const site=sightings[id].site;
 try{
  await page.addInitScript(({id,key,site})=>{
   const position=site==='trailhead'?{x:11,y:18}:{x:8,y:12};
   localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position}));
   for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
   localStorage.setItem(key,JSON.stringify({active:id,pages:[]}));
  },{id,key:wildlifeKey,site});
  await page.goto(baseURL+'/');
  await page.waitForFunction(()=>(window as any).__pilot?.metrics().ready);
  const spot=await page.evaluate(stump=>(window as any).__pilot.screenPoint(stump?8.9:9.1,stump?16.8:10.8),site==='trailhead');
  const tap=()=>page.locator('canvas').first().tap({position:spot});
  if(id==='fox'){
   await tap();
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().walking,null,{timeout:1800});
   await page.keyboard.down('ArrowDown');
   await page.waitForFunction(()=>(window as any).__pilot.snapshot().position.y>18.25,null,{timeout:2000});
   await page.keyboard.up('ArrowDown');
   await expect(page.getByRole('dialog')).toBeHidden();
   Object.assign(spot,await page.evaluate(()=>(window as any).__pilot.screenPoint(8.9,16.8)));
  }
  await tap();
  const animal=sightings[id];
  await expect(page.getByRole('dialog',{name:animal.name})).toBeVisible({timeout:5500});
  expect(await page.evaluate(()=>(window as any).__pilot.snapshot().nearby)).toBe(site);
  await page.screenshot({path:info.outputPath(id+'.png')});
  await page.getByRole('button',{name:animal.miss,exact:true}).tap();
  await expect(page.getByText(animal.wrong,{exact:true})).toBeVisible();
  await page.getByRole('button',{name:animal.action,exact:true}).tap();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),wildlifeKey)).toEqual({active:null,pages:[id]});
 }finally{await page.close();}
});

for(const restored of [false,true])test('A sketched die leads across town to the '+(restored?'forge':'locker'),async({page},info)=>{
 await page.setViewportSize({width:360,height:740});
 await page.addInitScript(({restored,key})=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:6,y:18}}));
  for(const mark of ['pass','trailhead','lookout','delivered','receipt'])localStorage.setItem('ih2:solo:unclaimed:v1:'+mark,'1');
  for(const mark of ['won','print'])localStorage.setItem('ih2:solo:briar:v1:'+mark,'1');
  localStorage.setItem('ih2:solo:leaf-binding:v1','bound');
  localStorage.setItem(key,JSON.stringify({active:null,pages:['fox']}));
  if(restored)localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({version:1,revision:5,health:8,rod:'equipped',
   oatcake:'packed',satchel:'carried',fight:null,recovering:false,cleared:true,reported:true,rematch:false}));
 },{restored,key:wildlifeKey});
 await page.goto('/');
 await page.locator('#journal').click();
 await page.getByRole('button',{name:'Inkwood sketchbook · 1 / 3'}).click();
 await page.screenshot({path:info.outputPath('route.png')});
 await page.getByRole('button',{name:'Take the sketch to the '+(restored?'forge':'survey locker')}).click({timeout:4500});
 const room=()=>page.evaluate(()=>(window as any).__pilot.snapshot().room);
 await expect.poll(room,{timeout:7000}).toBe('square');
 await expect.poll(room,{timeout:24000}).toBe('pumpworks');
 await expect(page.locator('[data-pumpworks='+(restored?'forge':'locker')+']')).toBeVisible({timeout:12000});
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),wildlifeKey)).toEqual({active:null,pages:['fox']});
});
