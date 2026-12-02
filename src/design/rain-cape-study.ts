import type {Facing} from '../art/kit.ts';

export const CAPE_PALETTES={
 storm:{name:'Storm blue',cloth:'#507688',shade:'#38536a',edge:'#b3c8bf'},
 moss:{name:'Moss green',cloth:'#658266',shade:'#405d4c',edge:'#c3c99a'},
 mulberry:{name:'Mulberry',cloth:'#8b576c',shade:'#593747',edge:'#d3adb3'},
} as const;
export type CapeColor=keyof typeof CAPE_PALETTES;

type CapeShape={behind:string;mantle:string;fold:string;clasp?:readonly [number,number]};
const south:CapeShape={
 behind:'M24 31 Q32 28 40 31 L45 36 49 63 Q43 67 37 65 Q31 70 25 65 Q18 67 14 63 L19 37Z',
 mantle:'M23 31 27 32 24 36 20 43 18 42 19 36Z M41 31 37 32 40 36 44 43 46 42 45 36Z',
 fold:'M17 60 Q22 63 26 60 M38 60 Q42 63 46 60',
 clasp:[43,38],
};
const north:CapeShape={
 behind:south.behind,
 mantle:'M22 32 27 30 32 32 37 30 42 32 46 39 49 61 Q40 66 32 63 Q21 66 15 61 L19 39Z',
 fold:'M22 36 Q31 40 42 36 M27 42 23 60 M36 43 39 59',
};
const side:CapeShape={
 behind:'M26 31 33 32 38 36 35 43 32 49 29 66 Q20 69 11 64 L18 58 22 37Z',
 mantle:'M26 31 32 32 35 35 33 39 27 41 23 51 20 49 23 36Z',
 fold:'M24 42 Q22 57 16 61',
 clasp:[32,36],
};

export function rainCapeShape(facing:Facing){
 const shape=facing==='north'?north:facing==='south'?south:side;
 return {...shape,mirror:facing==='west'};
}
