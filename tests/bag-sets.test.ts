import test from 'node:test';
import assert from 'node:assert/strict';
import {compareSet,parseSet,rackKey,wornPieces} from '../src/ui/gear-sets.ts';
const item=(key:string,amount='Worn')=>({key:'gear:'+key,name:'Green coat',amount,open:()=>assert.fail('No automatic changes')});
test('Gear checklists use stable item keys, preserve unavailable pieces and never equip a fallback',()=>{
 const kit=[item('coat'),item('boots'),item('hood','Packed')];
 const pieces=wornPieces(kit);
 assert.equal(pieces.length,2);
 const saved=parseSet(JSON.stringify({name:'Mossbank',pieces}))!;
 const now=[item('coat','Packed'),item('hood')];
 const before=JSON.stringify(now);
 const result=compareSet(saved,now);
 assert.deepEqual(result.found.map(p=>p.status),['Packed','Unavailable']);
 assert.equal(result.matched,0);
 assert.equal(result.extra[0]?.key,'gear:hood');
 assert.equal(JSON.stringify(now),before);
 assert.equal(compareSet(saved,kit).matched,2);
});
test('Rack preferences are per resident and ignore malformed copies',()=>{
 const one={key:'gear:field:rod',name:'Test'};
 for(const pieces of [[],[null],[one,one],[{...one,key:'stack:chair'}],[{...one,name:'hi\nthere'}]]){
  assert.equal(parseSet(JSON.stringify({name:'Bad file',pieces})),undefined);
 }
 assert.equal(parseSet('broken'),undefined);
 assert.notEqual(rackKey('a',0),rackKey('b',0));
 assert.notEqual(rackKey('a',0),rackKey('a',1));
});

test('old sets and damaged optional builds keep their pieces but cannot request illegal training',()=>{
 const set={name:'The gardener',pieces:[{key:'gear:boots',name:'Boots'}]};
 for(const training of [undefined,null,{strength:2,dexterity:2},{strength:-1,dexterity:2},{strength:0,dexterity:0},{strength:1,dexterity:0,xp:40}]){
  assert.deepEqual(parseSet(JSON.stringify({...set,training})),set);
 }
 const training={strength:1,dexterity:0,intelligence:2};
 assert.deepEqual(parseSet(JSON.stringify({...set,training})),{...set,training});
});
