import {isYardOnlyFurnishing,TRELLIS_ID,TRELLIS_RECIPE} from '../game/bench-furnishings.ts';
import type {RecipeView} from '../game/crafting-view.ts';

function plain(text:string){
 return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
export function recipeWords(view:RecipeView){
 const supplies=view.id===TRELLIS_ID?TRELLIS_RECIPE.materials:view.cost;
 const ingredients=Object.entries(supplies).filter(([,count])=>count>0).map(([id])=>id);
 const destination=isYardOnlyFurnishing(view.id)?'yard':view.pocket==='Furniture'?'indoor':'materials';
 return plain([view.name,view.pocket,destination,...ingredients].join(' '));
}
export function matchesRecipe(words:string,query:string,stock:string,missing:boolean){
 if(stock==='enough'&&missing||stock==='short'&&!missing)return false;
 return plain(query).split(' ').every(word=>words.includes(word));
}
