import {BENCH_ID,BENCH_PROP,BENCH_RECIPE} from './two-person-bench.ts';

export const BOOT_RACK_ID='damp-boot-rack' as const;
export const BOOT_RACK_RECIPE={
 name:'Damp-Boot Rack',
 cost:{scrap:0,timber:1,supplies:1},
 durationMs:25*60_000,
} as const;

export const CABINET_ID='apothecary-cabinet' as const;
export const CABINET_RECIPE={
 name:'Apothecary Cabinet',
 cost:{scrap:1,timber:2,supplies:2},
 durationMs:2*60*60_000,
} as const;

export const BENCH_FURNISHING_IDS=[BENCH_ID,BOOT_RACK_ID,CABINET_ID] as const;
export const BENCH_FURNISHING_RECIPES={
 [BENCH_ID]:BENCH_RECIPE,
 [BOOT_RACK_ID]:BOOT_RACK_RECIPE,
 [CABINET_ID]:CABINET_RECIPE,
};
export const BENCH_FURNISHING_PROPS={
 [BENCH_ID]:BENCH_PROP,
 [BOOT_RACK_ID]:{name:BOOT_RACK_RECIPE.name,art:'home-damp-boot-rack-world'},
 [CABINET_ID]:{name:CABINET_RECIPE.name,art:'home-apothecary-cabinet-world'},
};

export type BenchFurnishing=typeof BENCH_FURNISHING_IDS[number];
export function isBenchFurnishing(id:string):id is BenchFurnishing{
 return BENCH_FURNISHING_IDS.some(furnishing=>furnishing===id);
}

export function furnishingRecipeLock(
 id:string,state:{stats:{planterPlacedAfterCraft:boolean};owned:Readonly<Record<string,number|undefined>>},
){
 if(!isBenchFurnishing(id))return null;
 if(!state.stats.planterPlacedAfterCraft)return 'Place your first planter to unlock this furnishing.';
 if(id===CABINET_ID&&!state.owned.teapot)return 'Earn the Brave teapot at the café to unlock this recipe.';
 return null;
}
