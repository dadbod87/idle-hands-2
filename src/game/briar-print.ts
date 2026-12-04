export const BRIAR_WIN_AWARD='briar-first-bout-v1';
export const MOSSWARD_WIN_AWARD='briar-mossward-drill-v1';
export const BRIAR_PRINT_AWARD='briar-officially-outdoors-v1';
export const BRIAR_PRINT={
 id:'briar-print',
 name:'Officially Outdoors',
 art:'/art/briar/officially-outdoors.svg',
 alt:'Framed print with an amber pressed leaf and a red approval stamp',
 story:'The Briar Bailiff has certified that you were, at least briefly, outside.',
} as const;

export function ownsBriarPrint(awarded:unknown){
 return Array.isArray(awarded)&&awarded.includes(BRIAR_PRINT_AWARD);
}

export function wonBriarBout(awarded:unknown){
 return Array.isArray(awarded)&&awarded.includes(BRIAR_WIN_AWARD);
}
