// Stable values for the local portrait. Display names can change independently.
const colors={charcoal:'Charcoal',walnut:'Walnut',auburn:'Auburn',wheat:'Wheat',silver:'Silver',plum:'Plum'};
export const portraitOptions={
 skin:{porcelain:'Porcelain',peach:'Peach',honey:'Honey',copper:'Copper',umber:'Umber',ebony:'Ebony'},
 shape:{soft:'Soft',broad:'Broad',taper:'Tapered'},
 style:{crop:'Windswept',curls:'Curls',bob:'Bob',knot:'Topknot',shaved:'Shaved'},
 hair:colors,
 eyes:{brown:'Chestnut',green:'Moss',blue:'Lagoon'},
 expression:{kind:'Kind',bold:'Determined',wry:'One raised brow'},
 beard:{none:'None',whiskers:'Moustache',full:'Short beard',fork:'Forked beard'},
 beardColor:{match:'Match hair',...colors},
 brows:{classic:'Classic',fine:'Fine arch',bushy:'Bushy',notch:'Split brow'},
 detail:{none:'None',freckles:'Freckles',scar:'Cheek scar',lines:'Smile lines'},
} as const;
type AllTraits={-readonly [K in keyof typeof portraitOptions]:keyof typeof portraitOptions[K]};
// Old version-four portraits omit both. Keep them readable without a write on load.
export const defaults={beardColor:'match',brows:'classic'} as const;
export type Portrait=Omit<AllTraits,keyof typeof defaults>&Partial<Pick<AllTraits,keyof typeof defaults>>;
export const features=Object.keys(portraitOptions) as (keyof Portrait)[];
export function validPortrait(value:unknown):value is Portrait{
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>Object.hasOwn(portraitOptions,k))&&
  features.every(key=>{
   if(!Object.hasOwn(value,key))return Object.hasOwn(defaults,key);
   const option=(value as Record<string,unknown>)[key];
   return typeof option==='string'&&Object.hasOwn(portraitOptions[key],option);
  });
}
export const firstPortrait:AllTraits={...defaults,skin:'honey',shape:'soft',style:'crop',hair:'walnut',eyes:'brown',expression:'kind',beard:'none',detail:'none'};
