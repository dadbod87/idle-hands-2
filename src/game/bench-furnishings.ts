import {KILN_SCREEN_ID,KILN_SCREEN_RECIPE} from './kiln-screen.ts';
import {RIVER_RUNNER_ID,RIVER_RUNNER_RECIPE} from './river-reed-runner.ts';
import {TIMEKEEPER_ID,TIMEKEEPER_RECIPE} from './workshop-timekeeper.ts';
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

export const TRELLIS_ID='orchard-trellis' as const;
export const TRELLIS_RECIPE={
 name:'Mabel’s Orchard Trellis',
 cost:{scrap:0,timber:0,supplies:0},
 materials:{pine:2,marigold:1},
 durationMs:60*60_000,
} as const;

export const POND_CHIME_ID='committee-wind-chime' as const;
export const POND_CHIME_RECIPE={
 name:'Committee Wind Chime',
 cost:{scrap:2,timber:1,supplies:1},
 durationMs:60*60_000,
} as const;
export const POND_CHIME_UNLOCK='Record all three Pond Watch observations to learn this pattern.';
export const isYardOnlyFurnishing=(id:unknown):id is typeof TRELLIS_ID|typeof POND_CHIME_ID=>id===TRELLIS_ID||id===POND_CHIME_ID;

export const BENCH_FURNISHING_IDS=[BENCH_ID,BOOT_RACK_ID,CABINET_ID,TRELLIS_ID,TIMEKEEPER_ID,RIVER_RUNNER_ID,KILN_SCREEN_ID,POND_CHIME_ID] as const;
export const TRELLIS_COST='2 pine bundles · 1 cut marigold';
export function missingTrellisMaterials(state:{carpentry:{pine:{carried:number}};garden:{produce:{marigold:number}}}){
 const missing=TRELLIS_RECIPE.materials.pine-state.carpentry.pine.carried;
 return [...(missing>0?[missing===1?'1 pine bundle':'2 pine bundles']:[]),
  ...(state.garden.produce.marigold<TRELLIS_RECIPE.materials.marigold?['1 cut marigold']:[])];
}
export const YARD_ONLY_FURNISHING='Set it outdoors in your yard.';
export const TRELLIS_UNLOCK='Pull a First Pressing print at the Cider court to learn the trellis pattern.';
export const BENCH_FURNISHING_RECIPES={
 [BENCH_ID]:BENCH_RECIPE,
 [BOOT_RACK_ID]:BOOT_RACK_RECIPE,
 [CABINET_ID]:CABINET_RECIPE,
 [TRELLIS_ID]:TRELLIS_RECIPE,
 [TIMEKEEPER_ID]:TIMEKEEPER_RECIPE,
 [RIVER_RUNNER_ID]:RIVER_RUNNER_RECIPE,
 [KILN_SCREEN_ID]:KILN_SCREEN_RECIPE,
 [POND_CHIME_ID]:POND_CHIME_RECIPE,
};
export const BENCH_FURNISHING_PROPS={
 [BENCH_ID]:BENCH_PROP,
 [BOOT_RACK_ID]:{name:BOOT_RACK_RECIPE.name,art:'home-damp-boot-rack-world'},
 [CABINET_ID]:{name:CABINET_RECIPE.name,art:'home-apothecary-cabinet-world'},
 [TRELLIS_ID]:{name:TRELLIS_RECIPE.name,art:'home-orchard-trellis-world'},
 [TIMEKEEPER_ID]:{name:TIMEKEEPER_RECIPE.name,art:'home-workshop-timekeeper-world'},
 [RIVER_RUNNER_ID]:{name:RIVER_RUNNER_RECIPE.name,art:'home-river-reed-runner-world'},
 [KILN_SCREEN_ID]:{name:KILN_SCREEN_RECIPE.name,art:'home-kiln-patchwork-screen-world'},
 [POND_CHIME_ID]:{name:POND_CHIME_RECIPE.name,art:'home-committee-wind-chime-world'},
};

export type BenchFurnishing=typeof BENCH_FURNISHING_IDS[number];
export function isBenchFurnishing(id:string):id is BenchFurnishing{
 return BENCH_FURNISHING_IDS.some(furnishing=>furnishing===id);
}

export function furnishingRecipeLock(
 id:string,state:{stats:{planterPlacedAfterCraft:boolean};owned:Readonly<Record<string,number|undefined>>},
){
 if(id===TRELLIS_ID||!isBenchFurnishing(id))return null;
 if(!state.stats.planterPlacedAfterCraft)return 'Place your first planter to unlock this furnishing.';
 if(id===CABINET_ID&&!state.owned.teapot)return 'Earn the Brave teapot at the café to unlock this recipe.';
 return null;
}
