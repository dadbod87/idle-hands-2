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
