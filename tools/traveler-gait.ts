import {readFileSync} from 'node:fs';
import type {Facing} from '../src/art/kit.ts';

// Pixel coordinates relative to one 64 × 80 authored frame. The profile is
// drawn facing east and mirrored as a whole. The same data drives the body.
type Foot=[number,number];
const gait:Record<'side'|'front',[Foot,Foot][]>=JSON.parse(
 readFileSync(new URL('./traveler-gait.json',import.meta.url),'utf8'));
export function footPair(facing:Facing,pose:number){
 const side=facing==='east'||facing==='west';
 return gait[side?'side':'front'][pose];
}
