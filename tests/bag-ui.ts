import {expect,type Page} from '@playwright/test';

export async function inspectBagItem(page:Page,name:string,touch=false){
 const tile=page.getByRole('button',{name:'Inspect '+name,exact:true});
 await expect(tile).toBeVisible();
 if(await tile.getAttribute('aria-expanded')!=='true'){
  if(touch)await tile.tap();
  else await tile.click();
 }
 await expect(tile).toHaveAttribute('aria-expanded','true');
}

export function bagPocket(page:Page,pocket:'furniture'|'materials'|'garden'|'equipment'){
 return page.locator('[data-bag-pocket="'+pocket+'"]');
}
