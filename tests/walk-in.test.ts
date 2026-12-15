import assert from 'node:assert/strict';
import {test} from 'node:test';
import {walkable,routeTo,clearSegment} from '../src/game/world.ts';
import {coverOpacity,insideStall} from '../src/game/walk-in.ts';
import {COMMONS_SHELTERS} from '../src/game/town-expansion.ts';
import {RUG_COUNTER,MARKET_SHELTER} from '../src/game/market-shelter.ts';

test('market threshold admits a resident while wings and back stay solid',()=>{
 const stall=COMMONS_SHELTERS[0];
 assert(insideStall(stall,RUG_COUNTER.point));
 assert(!insideStall(stall,MARKET_SHELTER.point));
 assert(clearSegment('square',MARKET_SHELTER.point,RUG_COUNTER.point));
 assert(!clearSegment('square',{x:89,y:22},RUG_COUNTER.point));
 assert(!walkable('square',{x:86,y:26}));
 assert(!walkable('square',{x:93,y:25}));
 const around=routeTo('square',{x:89,y:22},RUG_COUNTER.point);
 assert(around.length>1);
 assert.deepEqual(around.at(-1),RUG_COUNTER.point);
});
test('cutaway is viewer-specific and a quick reversal restores the roof',()=>{
 assert.equal(coverOpacity(1,true,true,0,true),0);
 const moving=coverOpacity(1,true,true,65,false);
 assert(moving>0&&moving<1);
 assert.equal(coverOpacity(moving,false,false,120,false),1);
 assert.equal(coverOpacity(1,false,true,160,false),.55);
});
