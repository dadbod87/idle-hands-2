import {expect,type Page} from '@playwright/test';
import {revealPlace} from './places.ts';
import {TOWN_SCHEMA} from '../../src/game/protocol-version.ts';

export const arrival=process.env.CI?40_000:12_000;
export const town=(page:Page)=>page.evaluate(()=>(window as any).__pilot.town());
export const actor=(page:Page)=>page.evaluate(()=>(window as any).__pilot.snapshot());
export async function close(page:Page){await page.getByRole('button',{name:'Close panel',exact:true}).tap();}
export async function walk(page:Page,id:string){
 await page.getByRole('button',{name:'Places',exact:false}).tap();
 await (await revealPlace(page,`[data-destination="${id}"]`)).tap();
 await expect.poll(async()=>(await actor(page)).walking,{timeout:arrival}).toBe(false);
 await expect.poll(async()=>(await actor(page)).nearby).toBe(id);
}
export async function inspect(page:Page){await page.locator('#interact').tap();await expect(page.getByRole('dialog')).toBeVisible();}
export async function point(page:Page,x:number,y:number){
 const screen=await page.evaluate(p=>(window as any).__pilot.screenPoint(p.x,p.y),{x,y});
 const canvas=(await page.locator('canvas').boundingBox())!;
 expect(screen.x).toBeGreaterThan(0);expect(screen.x).toBeLessThan(canvas.width);
 expect(screen.y).toBeGreaterThan(0);expect(screen.y).toBeLessThan(canvas.height);
 await page.touchscreen.tap(canvas.x+screen.x,canvas.y+screen.y);
}
export async function openPersonalJournal(page:Page){await page.getByRole('button',{name:'Journal',exact:true}).tap();const completed=page.locator('[data-completed-orientation]');if(await completed.isVisible())await completed.locator('summary').tap();await expect(page.locator('[data-quest]')).toBeVisible();}
export async function snapshot(page:Page){const response=await page.request.get('/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA}});expect(response.status()).toBe(200);return(await response.json()).snapshot;}

export async function makeFirstPlanterAndQueueKit(page:Page,guidance:Record<string,string>){
  // Actual visible depot bodies, not synthetic actor relocation.
  for(const [resource,x] of [['scrap',21],['timber',23],['supplies',25]] as const){
   await point(page,x,28);await expect(page.locator(`[data-collect="${resource}"]`)).toBeVisible({timeout:arrival});await page.locator(`[data-collect="${resource}"]`).tap();await expect.poll(async()=>(await town(page)).workshop.inventory[resource]).toBe(6);await close(page);
  }
  await walk(page,'workshop');await page.locator('#interact').tap();await expect.poll(async()=>(await actor(page)).room,{timeout:arrival}).toBe('workshop');
  await walk(page,'bench');await inspect(page);await page.locator('[data-craft="planter"]').tap();
  await expect.poll(async()=>(await town(page)).workshop.job?.recipe).toBe('planter');const planterJob=(await town(page)).workshop.job;expect(planterJob.readyAt-planterJob.startedAt).toBe(5000);
  await expect(page.locator('[data-claim]')).toBeEnabled({timeout:10_000});await page.locator('[data-claim]').tap();await expect.poll(async()=>(await town(page)).workshop.owned.planter).toBe(1);await expect(page.locator('[data-craft="planter"]')).toHaveText('Make Optimistic planter');await expect(page.locator('[data-recipe-time=planter]')).toContainText('8 real hours');await close(page);
  await openPersonalJournal(page);await page.getByRole('button',{name:'Open bag',exact:true}).tap();await page.getByRole('button',{name:'Arrange furniture',exact:true}).tap();await page.getByRole('combobox',{name:'Furniture to place'}).selectOption('planter');await page.locator('[data-slot="north-west"]').tap();await page.getByRole('button',{name:'Place here',exact:true}).tap();await expect.poll(async()=>(await town(page)).workshop.stats.planterPlacedAfterCraft).toBe(true);await page.getByRole('button',{name:'Open journal',exact:true}).tap();await expect(page.locator('[data-quest]')).toContainText('Leave useful work on the bench');guidance.placed=(await page.locator('[data-quest]').textContent())!;await close(page);
  await inspect(page);await page.locator('[data-craft="bridge-kit"]').tap();await expect.poll(async()=>(await town(page)).workshop.job?.recipe).toBe('bridge-kit');const queued=structuredClone((await town(page)).workshop.job);expect(queued.readyAt-queued.startedAt).toBe(43_200_000);
  return queued;
}
