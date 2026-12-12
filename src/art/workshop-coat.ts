import type {Facing} from './kit.ts';
import type {Point} from '../game/world.ts';

type CoatShape={cloth:Point[];lapel:Point[];seams:Point[][]};
const points=(tuples:Array<[number,number]>):Point[]=>tuples.map(([x,y])=>({x,y}));
const front:CoatShape={
 cloth:points([[19,34],[25,31],[32,34],[39,31],[45,34],[43,47],[44,63],[34,65],[31,60],[28,65],[20,63],[21,46]]),
 lapel:points([[25,32],[32,35],[39,32],[36,40],[32,43],[28,39]]),
 seams:[points([[32,43],[32,60]]),points([[22,54],[28,55],[28,59],[22,58]]),points([[37,55],[42,54],[42,58],[37,59]])],
};
const back:CoatShape={
 cloth:points([[19,34],[25,31],[32,33],[39,31],[45,34],[43,47],[44,63],[34,65],[32,60],[29,65],[20,63],[21,47]]),
 lapel:points([[24,32],[32,34],[40,32],[39,38],[25,38]]),
 seams:[points([[23,44],[32,45],[41,44]]),points([[32,45],[32,62]])],
};
const east:CoatShape={
 cloth:points([[23,34],[28,31],[35,32],[41,35],[39,44],[40,62],[36,65],[26,65],[23,62],[24,47]]),
 lapel:points([[29,32],[35,33],[40,35],[37,40],[34,41]]),
 seams:[points([[24,45],[32,46]]),points([[28,50],[34,50],[33,55],[28,55]]),points([[37,41],[37,61]])],
};
const mirror=(line:Point[])=>line.map(({x,y})=>({x:64-x,y}));
export const WORKSHOP_COAT_SHAPES:Record<Facing,CoatShape>={
 south:front,north:back,east,
 west:{cloth:mirror(east.cloth),lapel:mirror(east.lapel),seams:east.seams.map(mirror)},
};
export const WORKSHOP_COAT_INK=0x343c35;

const apronFront:CoatShape={
 cloth:points([[24,45],[27,44],[27,34],[37,34],[37,44],[40,45],[41,62],[23,62]]),
 lapel:points([[27,49],[37,49],[36,56],[28,56]]),
 seams:[points([[25,45],[39,45]]),points([[32,50],[32,56]]),points([[34,47],[34,51]]),points([[26,59],[38,59]])],
};
const apronSide:CoatShape={
 cloth:points([[27,44],[34,43],[34,35],[39,36],[38,45],[40,61],[29,62],[29,51],[24,49],[24,46]]),
 lapel:points([[33,49],[38,49],[38,55],[33,56]]),
 seams:[points([[28,45],[38,45]]),points([[31,59],[39,58]])],
};
const apronBack:CoatShape={
 cloth:points([[20,44],[26,44],[26,33],[28,33],[34,44],[38,44],[38,33],[40,33],[40,44],[44,45],[44,50],[20,50]]),
 lapel:points([[30,44],[36,44],[36,50],[30,50]]),
 seams:[points([[21,47],[29,47]]),points([[37,47],[43,47]])],
};
export const CATALOG_APRON_SHAPES:Record<Facing,CoatShape>={
 south:apronFront,north:apronBack,east:apronSide,
 west:{cloth:mirror(apronSide.cloth),lapel:mirror(apronSide.lapel),seams:apronSide.seams.map(mirror)},
};
