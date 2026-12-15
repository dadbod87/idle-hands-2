import {createOuting} from '../../src/game/outing.ts';

export function certifiedOuting(){
 return JSON.stringify({version:1,state:{...createOuting(40),runs:2,revision:12,journal:[
  {id:'wind',variant:'wind',route:'detour',finishedAt:20},
  {id:'soft',variant:'soft-bank',route:'main',finishedAt:40}
 ]},receipts:[]});
}
