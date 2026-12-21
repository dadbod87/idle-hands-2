import type {Point,Stop,World} from './world.ts';

export const HOLLOW_HEALTH=6,HOLLOW_FOE_HEALTH=7;
export const BRIAR_HOLLOW='briar-hollow' as const;
export const HOLLOW_START={x:12.5,y:15.6} as const satisfies Point;
export const HOLLOW_NORTH=4.25;
export const HOLLOW_POSTS={left:7.5,right:18.5,y:12.5};
export const HOLLOW_INKWOOD_FRONT={x:12.2,y:17.2} as const satisfies Point;

export const INKWOOD_BRIAR_PATH={
 id:'inkwood-briar-path',name:'Briar Hollow',point:{x:13.4,y:17.05},
 doorArea:[12.8,16.3,1.6,1.45],transition:BRIAR_HOLLOW,arrival:HOLLOW_START,
 text:'Cross the posts to spar. The Bailiff is a bear. He ran unopposed.',
} as const satisfies Stop;

export const HOLLOW_EXIT={
 id:'briar-inkwood-exit',name:'Inkwood trail',point:{x:12.5,y:16.8},
 doorArea:[10.8,16.5,3.5,1.3],transition:'trail',arrival:HOLLOW_INKWOOD_FRONT,
 text:'Step back to the Inkwood trail.',
} as const satisfies Stop;

export const BRIAR_PRINT_STOP={
 id:'briar-print-press',name:'Woodland print press',point:{x:10.55,y:14.35},
 doorArea:[9.9,13.85,1.25,1.3],text:'Best the Bailiff, then pull a pressed-leaf print.',
} as const satisfies Stop;

export const MOSSWARD_POST={
 id:'mossward-practice-post',name:'Mossward practice',point:{x:17.65,y:14.4},
 doorArea:[17.3,13.7,1.05,1.4],text:'Beat the Bailiff first. Practice dodging a wide sweep. Please do not prune the instructor.',
} as const satisfies Stop;

export const BRIAR_PRACTICE_SIGN={x:15.9,y:14.25};
export const BRIAR_PRACTICE_POST={
 id:'briar-practice-post',name:'Practice post',point:{x:15,y:14.25},
 doorArea:[15.25,13.25,1.3,1.65],text:'Finish your bout, then return for a rematch. The bear calls it an appeal.',
} as const satisfies Stop;

export const HOLLOW_WORLD:World={
 width:26,height:19,
 blocked:[[6,6,3,2],[17,6,3,2],[4,13,3,3],[19,13,3,3]],
 stops:[HOLLOW_EXIT,BRIAR_PRINT_STOP,BRIAR_PRACTICE_POST,MOSSWARD_POST],
};
