import {test,expect} from '@playwright/test';
import {createWorkshop} from '../src/game/workshop.ts';
import {RUG_KEY} from '../src/game/workshop-rugs.ts';

for(const [width,height] of [[320,640],[390,844],[667,375],[1280,800]]){
 test('Workshop rugs · preview, apply, reload and restore at '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:'reduce'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const save=createWorkshop(Date.now());
  const full=width===390;
  const maker=width===320||width===1280;
  if(maker)save.owned.planter=save.stats.plantersCrafted=save.stats.crafted=1;
  try{
   await page.addInitScript(({save,maker,full})=>{
    if(localStorage.getItem('ih2:workshop:v2'))return;
    localStorage.setItem('ih2:workshop:v2',JSON.stringify(save));
    localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'workshop',position:{x:9,y:10}}));
    if(!maker)localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
     version:1,revision:18,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
     fight:null,recovering:false,cleared:true,reported:true,rematch:false,...(full?{bow:'packed',staff:'packed',blade:'packed',drySocks:['rod','bow','staff','blade']}:{drySocks:['rod']}),
    }));
   },{save,maker,full});
   await page.goto('/');
   const panel=page.locator('.workshop-rugs');
   const selection=()=>page.evaluate(key=>localStorage.getItem(key),RUG_KEY);
   const open=async()=>{
    await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
    await page.locator('#journal').click();
    await panel.locator('summary').click();
    await expect(panel.getByRole('status')).toBeVisible();
   };
   const press=async(name:string)=>{
    const button=panel.getByRole('button',{name,exact:true});
    if(width<1000)await button.tap();else await button.click();
   };
   await open();
   await press((maker?'Under the bridge':'Marigold field')+' · Locked');
   await expect(panel.getByRole('button',{name:'Lay this rug'})).toBeDisabled();
   if(!full){
    await press('Royal laundry · Locked');
    await expect(panel.getByRole('button',{name:'Lay this rug'})).toBeDisabled();
   }
   const label=full?'Royal laundry':maker?'Marigold field':'Under the bridge';
   await press(label);
   await panel.locator('img').evaluate((img:HTMLImageElement)=>img.decode());
   await panel.scrollIntoViewIfNeeded();
   await page.screenshot({path:info.outputPath('preview-'+width+'.png')});
   expect(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   expect(await selection()).toBeNull();
   await press('Lay this rug');
   expect(await selection()).toBe(full?'laundry':maker?'marigold':'sluice');
   await page.reload();
   await expect(page.locator('#location')).toHaveAttribute('data-room','workshop');
   await page.screenshot({path:info.outputPath('laid-'+width+'.png')});
   await open();
   await expect(panel.getByRole('status')).toContainText(label);
   await press('Hearth star');
   await press('Lay this rug');
   expect(await selection()).toBe('hearth');
   expect(errors).toEqual([]);
  }finally{await page.close();}
 });
}
