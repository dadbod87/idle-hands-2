import {isHeadwear} from '../art/headwear.ts';

export const INKWOOD_HOOD = 'inkwood' as const;
export const CLERK_CAP = 'clerk' as const;
export const BRASS_VISOR = 'brass' as const;
export const VALVE_HELMET = 'valve' as const;
export const EARNED_HEADWEAR = [INKWOOD_HOOD, CLERK_CAP, BRASS_VISOR, VALVE_HELMET] as const;
export type EarnedHeadwear = typeof EARNED_HEADWEAR[number];
export type TownHeadwear = { owned: boolean; clerkOwned?: boolean; brassOwned?: true; valveOwned?: true; worn: EarnedHeadwear | null };

export function ownsHeadwear(headwear: TownHeadwear, item: EarnedHeadwear): boolean {
  if(item===VALVE_HELMET)return headwear.valveOwned===true;
  if(item===BRASS_VISOR)return headwear.brassOwned===true;
  return item===INKWOOD_HOOD?headwear.owned:headwear.clerkOwned===true;
}

export function townHeadwear(hoodOwned: boolean, worn: unknown, clerkOwned: boolean, brassOwned=false,valveOwned=false): TownHeadwear {
  const wardrobe: TownHeadwear = {owned:hoodOwned,clerkOwned,...(brassOwned?{brassOwned:true as const}:{}),...(valveOwned?{valveOwned:true as const}:{}),worn:null};
  if (isHeadwear(worn) && ownsHeadwear(wardrobe, worn)) wardrobe.worn = worn;
  return wardrobe;
}
