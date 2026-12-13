import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop,RECIPES} from '../src/game/live-workshop.ts';
import {RecipePin,nextIngredient} from '../src/ui/recipe-pin.ts';

test('one optional pin stays in this visit, can be replaced, and never crosses residents',()=>{
 const note=new RecipePin();
 note.set('a','planter');
 assert.equal(note.read('b'),undefined);
 assert.equal(new RecipePin().read('a'),undefined);
 note.set('a','bridge-kit');
 assert.equal(note.read('a'),'bridge-kit');
 note.set('a');
 assert.equal(note.read('a'),undefined);
});
test('a live shopping list follows available stock and never spends materials',()=>{
 const state=createWorkshop(500);
 const before=structuredClone(state);
 const read=()=>nextIngredient(state,'planter',false);
 const first=read().action;
 assert.equal(first.kind,'depot');
 assert.deepEqual(state,before);
 if(first.kind!=='depot')return;
 state.nodes[first.id].stock=0;
 assert.notDeepEqual(read().action,first);
 state.inventory={...RECIPES.planter.cost};
 assert.equal(read().action.kind,'bench');
 assert.match(read().line,/Materials ready/);
 assert.doesNotMatch(nextIngredient(state,'bridge-kit',false).line,/Materials ready/);
});
