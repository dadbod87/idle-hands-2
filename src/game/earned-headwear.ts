import {isHeadwear} from '../art/headwear.ts';

export const INKWOOD_HOOD = 'inkwood' as const;
export const CLERK_CAP = 'clerk' as const;
export const BRASS_VISOR = 'brass' as const;
export const EARNED_HEADWEAR = [INKWOOD_HOOD, CLERK_CAP, BRASS_VISOR] as const;
export type EarnedHeadwear = typeof EARNED_HEADWEAR[number];
export type TownHeadwear = { owned: boolean; clerkOwned?: boolean; brassOwned?: true; worn: EarnedHeadwear | null };

export function ownsHeadwear(headwear: TownHeadwear, item: EarnedHeadwear): boolean {
  if(item===BRASS_VISOR)return headwear.brassOwned===true;
  return item===INKWOOD_HOOD?headwear.owned:headwear.clerkOwned===true;
}

export function townHeadwear(hoodOwned: boolean, worn: unknown, clerkOwned: boolean, brassOwned=false): TownHeadwear {
  const wardrobe: TownHeadwear = {owned:hoodOwned,clerkOwned,...(brassOwned?{brassOwned:true as const}:{}),worn:null};
  if (isHeadwear(worn) && ownsHeadwear(wardrobe, worn)) wardrobe.worn = worn;
  return wardrobe;
}
