import {settleCarpentry} from './carpentry.ts';
import {BENCH_FURNISHING_PROPS,TRELLIS_ID,TRELLIS_RECIPE,TRELLIS_COST,missingTrellisMaterials,furnishingRecipeLock} from './bench-furnishings.ts';
import {createGardenRules} from './garden.ts';
import {createWorkshopRules,createWorkshopCommandSchema,PROPS} from './workshop.ts';
import {cafeWorkshopSchema,CAFE_PROPS,INDOOR_PROPS,CAFE_RECIPE_IDS,CAFE_RECIPES,type CafeWorkshopCandidate} from './cafe-candidate.ts';

/** Candidate-only command context. No version conversion, missing-field defaults,
 * restored produce or hidden café ledger projection is used to run old rules. */
export const cafeOrdinaryCommandSchema=createWorkshopCommandSchema(INDOOR_PROPS,CAFE_RECIPE_IDS);
export const cafeGardenRules=createGardenRules(cafeWorkshopSchema.shape.garden);
function debitRecipe(id:string,next:CafeWorkshopCandidate,now:number){
 if(id!==TRELLIS_ID)return;
 const missing=missingTrellisMaterials(next);
 if(missing.length)return {ok:false,message:'Need '+missing.join(' + ')+'. Nothing was spent.'};
 const {pine,marigold}=TRELLIS_RECIPE.materials;
 const carpentry=settleCarpentry(next.carpentry,now),garden=cafeGardenRules.settleGarden(next.garden,now);
 carpentry.pine.carried-=pine;
 carpentry.pine.spent+=pine;
 carpentry.trellisPine=(carpentry.trellisPine??0)+pine;
 garden.produce.marigold-=marigold;
 garden.consumed.trellisMarigolds=(garden.consumed.trellisMarigolds??0)+marigold;
 next.carpentry=carpentry;
 next.garden=garden;
 return {ok:true,message:TRELLIS_RECIPE.name+' started. Materials spent: '+TRELLIS_COST+'.'};
}
const rules=createWorkshopRules<CafeWorkshopCandidate['garden'],CafeWorkshopCandidate>({
  schema:cafeWorkshopSchema,commands:cafeOrdinaryCommandSchema,garden:cafeGardenRules,
  propIds:CAFE_PROPS,props:{...PROPS,teapot:{name:'Brave teapot'},...BENCH_FURNISHING_PROPS},recipes:CAFE_RECIPES,recipeLock:furnishingRecipeLock,recipeDebit:debitRecipe
});
export const applyCafeOrdinaryCommand=rules.applyWorkshop;
export const settleCafeWorkshopCandidate=rules.settleWorkshop;
