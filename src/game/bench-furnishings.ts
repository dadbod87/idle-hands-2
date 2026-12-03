import {BENCH_ID,BENCH_PROP,BENCH_RECIPE} from './two-person-bench.ts';

export const BOOT_RACK_ID='damp-boot-rack' as const;
export const BOOT_RACK_RECIPE={
 name:'Damp-Boot Rack',
 cost:{scrap:0,timber:1,supplies:1},
 durationMs:25*60_000,
} as const;

export const BENCH_FURNISHING_IDS=[BENCH_ID,BOOT_RACK_ID] as const;
export const BENCH_FURNISHING_RECIPES={
 [BENCH_ID]:BENCH_RECIPE,
 [BOOT_RACK_ID]:BOOT_RACK_RECIPE,
};
export const BENCH_FURNISHING_PROPS={
 [BENCH_ID]:BENCH_PROP,
 [BOOT_RACK_ID]:{name:BOOT_RACK_RECIPE.name,art:'home-damp-boot-rack-world'},
};

export type BenchFurnishing=typeof BENCH_FURNISHING_IDS[number];
export function isBenchFurnishing(id:string):id is BenchFurnishing{
 return BENCH_FURNISHING_IDS.some(furnishing=>furnishing===id);
}
