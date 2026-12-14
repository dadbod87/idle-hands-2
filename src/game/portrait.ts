// Stable values for the local portrait. Display names can change independently.
export const portraitOptions={
 skin:{porcelain:'Porcelain',peach:'Peach',honey:'Honey',copper:'Copper',umber:'Umber',ebony:'Ebony'},
 shape:{soft:'Soft',broad:'Broad',taper:'Tapered'},
 style:{crop:'Windswept',curls:'Curls',bob:'Bob',knot:'Topknot',shaved:'Shaved'},
 hair:{charcoal:'Charcoal',walnut:'Walnut',auburn:'Auburn',wheat:'Wheat',silver:'Silver',plum:'Plum'},
 eyes:{brown:'Chestnut',green:'Moss',blue:'Lagoon'},
 expression:{kind:'Kind',bold:'Determined',wry:'One raised brow'},
 beard:{none:'None',whiskers:'Moustache',full:'Short beard'},
 detail:{none:'None',freckles:'Freckles',scar:'Cheek scar',lines:'Smile lines'},
} as const;
export type Portrait={-readonly [K in keyof typeof portraitOptions]:keyof typeof portraitOptions[K]};
export const features=Object.keys(portraitOptions) as (keyof Portrait)[];
export function validPortrait(value:unknown):value is Portrait{
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===features.length&&
  features.every(key=>{
   const option=(value as Record<string,unknown>)[key];
   return typeof option==='string'&&Object.hasOwn(portraitOptions[key],option);
  });
}
export const firstPortrait:Portrait={skin:'honey',shape:'soft',style:'crop',hair:'walnut',eyes:'brown',expression:'kind',beard:'none',detail:'none'};
