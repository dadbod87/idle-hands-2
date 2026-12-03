import {BENCH_FURNISHING_PROPS,furnishingRecipeLock} from './bench-furnishings.ts';
import {createGardenRules} from './garden.ts';
import {createWorkshopRules,createWorkshopCommandSchema,PROPS} from './workshop.ts';
import {cafeWorkshopSchema,CAFE_PROPS,INDOOR_PROPS,CAFE_RECIPE_IDS,CAFE_RECIPES,type CafeWorkshopCandidate} from './cafe-candidate.ts';

/** Candidate-only command context. No version conversion, missing-field defaults,
 * restored produce or hidden café ledger projection is used to run old rules. */
export const cafeOrdinaryCommandSchema=createWorkshopCommandSchema(INDOOR_PROPS,CAFE_RECIPE_IDS);
export const cafeGardenRules=createGardenRules(cafeWorkshopSchema.shape.garden);
const rules=createWorkshopRules<CafeWorkshopCandidate['garden'],CafeWorkshopCandidate>({
  schema:cafeWorkshopSchema,commands:cafeOrdinaryCommandSchema,garden:cafeGardenRules,
  propIds:CAFE_PROPS,props:{...PROPS,teapot:{name:'Brave teapot'},...BENCH_FURNISHING_PROPS},recipes:CAFE_RECIPES,recipeLock:furnishingRecipeLock
});
export const applyCafeOrdinaryCommand=rules.applyWorkshop;
export const settleCafeWorkshopCandidate=rules.settleWorkshop;
