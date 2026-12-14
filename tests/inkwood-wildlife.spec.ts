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
