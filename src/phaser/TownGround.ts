import {TILE,worlds} from '../game/world.ts';
import {COMMONS_TREES} from '../game/town-expansion.ts';
import {roadSurface} from './TownRoads.ts';

const pines=worlds.square.stops.filter(stop=>stop.id.startsWith('pine-')).map(({point})=>({
 x:(point.x+.5)*TILE,y:(point.y+.5)*TILE
}));

// Sample once at contact in the same world pixels as the road painter.
// A stone lane under an overhanging tree is still stone.
export function townGround(x:number,y:number){
 const base=roadSurface(x,y);
 if(base!=='grass')return base;
 if(pines.some(p=>((x-p.x)/102)**2+((y-p.y)/61)**2<1))return 'needles';
 if(COMMONS_TREES.some(tree=>(tree.x*TILE-x)**2+(tree.y*TILE-y)**2<82**2))return 'leaf';
 return base;
}
