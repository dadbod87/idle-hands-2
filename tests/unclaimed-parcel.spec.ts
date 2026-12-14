import {test,expect} from '@playwright/test';
import {revealPlace} from './helpers/places.ts';

test('a solo letter crosses Inkwood, survives reload and returns to Pip without changing supplies',async({browser,baseURL},info)=>{
 const page=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(request.url().includes('/api/'))errors.push(request.url());});
 const tap=async(name:string)=>page.getByRole('button',{name,exact:true}).tap({timeout:18000});
 const stock=()=>page.evaluate(()=>(window as any).__pilot.workshop().inventory);
 const ready=()=>expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().ready)).toBe(true);
 try{
  await page.goto(baseURL+'/');await ready();
  const before=await stock();
  await page.locator('#places').tap();
  await (await revealPlace(page,'[data-destination=bridge]')).tap();
  await expect(page.locator('#feedback')).toContainText('At Bridge committee',{timeout:15000});
  await page.locator('#interact').tap();
  await tap('Inkwood · a parcel for a tree');
  await tap('Take the parcel · track the cart');
  await expect(page.locator('#panel-body')).toContainText('A trail of sawdust',{timeout:18000});
  await page.reload();await ready();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.snapshot().room)).toBe('trail');
  await page.screenshot({path:info.outputPath('inkwood.png')});
  await page.locator('#journal').tap();
  await tap('Inkwood · follow the parcel');
  await tap('Look for the wren at the bird sign');
  await tap('Inspect the retired post');
  await expect(page.getByRole('img',{name:/bare twig nest/})).toBeVisible({timeout:15000});
  await tap('Close panel');
  await page.screenshot({path:info.outputPath('bare.png')});
  await page.locator('#interact').tap();
  await tap('In the hollow at the roots');
  await expect(page.locator('#panel-body')).toContainText('A vole');
  await tap('Between the arrows');
  await expect(page.getByRole('img',{name:/red wool liner/})).toBeVisible();
  await tap('Close panel');
  await page.screenshot({path:info.outputPath('lined.png')});
  await page.locator('#interact').tap();
  await tap('Walk to Pip');
  await tap('Inkwood · follow the parcel');
  await tap('Keep the signed receipt');
  await expect(page.locator('#panel-title')).toHaveText('Signed for in Inkwood');
  await page.screenshot({path:info.outputPath('receipt.png')});
  expect(await stock()).toEqual(before);
  expect(errors).toEqual([]);
 }finally{await page.close();}
});
