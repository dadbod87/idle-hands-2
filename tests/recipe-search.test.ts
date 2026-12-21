import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop,RECIPE_IDS} from '../src/game/live-workshop.ts';
import {recipeView} from '../src/game/crafting-view.ts';
import {matchesRecipe,recipeWords} from '../src/ui/recipe-search.ts';

test('bench matches actual ingredients, placement and stock, independently of unlock status',()=>{
 const state=createWorkshop(100);
 const matches=(query:string,stock='all')=>RECIPE_IDS.filter(id=>{
  const view=recipeView(state,id);
  return matchesRecipe(recipeWords(view),query,stock,!!view.missing.length);
 });
 assert.deepEqual(matches('yard pine marigold'),['orchard-trellis']);
 assert.deepEqual(matches('Mabel’s trellis'),['orchard-trellis']);
 assert.deepEqual(matches('indoor boot timber'),['damp-boot-rack']);
 assert.deepEqual(matches('boot scrap'),[]);
 assert.deepEqual(matches('repair kit','short'),['bridge-kit']);
 state.inventory={timber:2,scrap:3,supplies:1};
 assert.deepEqual(matches('repair kit','enough'),['bridge-kit']);
 assert.deepEqual(matches('repair kit','short'),[]);
 assert.ok(recipeView(state,'bridge-kit').reason);
});
