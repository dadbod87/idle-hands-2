import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WORKSHOP_PRINTS,type WorkshopPrint} from '../src/game/workshop-print.ts';
import {fieldAlbum} from '../src/ui/field-album.ts';

test('Every combination of earned prints exposes only its own curator reports',()=>{
 const ids=Object.keys(WORKSHOP_PRINTS) as WorkshopPrint[];
 assert.equal(ids.length,13);
 for(let mask=0;mask<2**ids.length;mask++){
  const earned=ids.filter((_,i)=>mask&(1<<i));
  const groups=fieldAlbum(earned);
  const items=groups.flatMap(group=>group.items);
  assert.deepEqual(items.map(i=>i.id).sort(),[...ids].sort());
  assert.ok(items.every(item=>item.clue&&item.earned===earned.includes(item.id)));
  for(const group of groups)assert.equal(!!group.note,group.items.every(i=>i.earned));
 }
});
