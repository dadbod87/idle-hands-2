export const BENCH_ID='two-person-bench' as const;
export const BENCH_RECIPE={
 name:'Two-Person Bench',
 cost:{scrap:1,timber:3,supplies:2},
 durationMs:60*60_000,
} as const;
export const BENCH_PROP={name:BENCH_RECIPE.name,art:'home-two-person-bench-world'} as const;
