// Pixel coordinates in the existing Pumpworks painting. Footsteps and
// reflected light use the same pools. The bridge runs between the metal lips.
export const SEEPAGE=[[72,376,53,13],[208,276,56,16],[419,182,93,32],
 [451,416,61,17],[630,324,93,24],[757,461,72,31],[573,132,39,12]] as const;

export function millSurface(x:number,y:number){
 if(x>=239&&x<=398&&y>=352&&y<=406)return 'board';
 if(x<31||x>799||(x>248&&x<390))return 'stone';
 for(const [u,v,w,h] of SEEPAGE){
  if(Math.abs(y-v)>h)continue;
  if(((x-u)/w)**2+((y-v)/h)**2<=.7)return 'pool';
 }
 return 'stone';
}
