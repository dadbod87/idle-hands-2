export const HEADWEAR = ['clerk','inkwood','brass','valve'] as const;
export type Headwear = typeof HEADWEAR[number];

export const headwearName: Record<Headwear,string> = {
 clerk:'Clerk cap',
 inkwood:'Inkwood hood',
 brass:'Brass Visor',
 valve:'Valve-runner Helmet',
};

export function isHeadwear(value:unknown):value is Headwear {
 return HEADWEAR.some(item=>item===value);
}
