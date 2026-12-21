import {ownsQuayPrint,type Mark} from './quay.ts';

export const SHORE_WORK=['amber','sea','shade'] as const;
export type GlassStep=typeof SHORE_WORK[number];
export const GLASS_STOP={amber:'wall',sea:'rope',shade:'lamp'} as const satisfies Record<GlassStep,Mark>;
export const GLASS_ID={amber:'glass-amber-v1',sea:'glass-sea-v1',shade:'glass-sunrise-v1'} as const;
export const GLASS_READY='Salt-glass shade fitted above your work bench.';
export function glassProgress(awards:unknown){
 const lit=ownsQuayPrint(awards);
 const amber=lit&&Array.isArray(awards)&&awards.includes(GLASS_ID.amber);
 const sea=lit&&Array.isArray(awards)&&awards.includes(GLASS_ID.sea);
 const made=amber&&sea&&Array.isArray(awards)&&awards.includes(GLASS_ID.shade);
 return {lit,amber,sea,made};
}
export type GlassProgress=ReturnType<typeof glassProgress>;

// The brass corner of each piece goes outside the frame. Turns are
// clockwise quarter-turns from the original scrambled position.
export const START_ANGLES=[1,3,2,1] as const;
export function angle(index:number,turns:number){return (START_ANGLES[index]+turns)%4;}
export function aligned(turns:readonly number[]){
 return turns.length===4&&START_ANGLES.every((_,i)=>
  Number.isInteger(turns[i])&&turns[i]>=0&&turns[i]<4&&angle(i,turns[i])===0);
}
export function checkGlass(progress:GlassProgress,step:GlassStep,turns?:readonly number[]){
 if(!progress.lit)return 'Light Iona’s lamp with all three marks first.';
 if(progress.made)return 'Your shade is already fitted.';
 if(step!=='shade')return progress[step]?'You already collected that glass.':null;
 if(!progress.amber||!progress.sea)return 'Bring glass from both the wall and the mooring.';
 if(!turns||!aligned(turns))return 'Turn the four corners outward to join the sunrise.';
 return null;
}
