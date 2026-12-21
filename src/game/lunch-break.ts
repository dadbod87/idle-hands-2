// A tabletop diversion. No inventory, clock, town command or persistent reward.
export const SIZE=5;
export type Pool={name:string;rocks:readonly number[];lunch:readonly number[];par:number;reply:string};
export const POOLS:readonly Pool[]=[
 {name:'First bite',rocks:[21,8,3],lunch:[0],par:2,
  reply:'Iona counts the sandwiches. “He’s brought back the paper.”'},
 {name:'The narrows',rocks:[21,12,15,2],lunch:[3,8],par:4,
  reply:'Two empty wrappers. The rescue is going very well for someone.'},
 {name:'Crumb cove',rocks:[4,23,0,19,14],lunch:[12,3,9],par:6,
  reply:'The gulls have filed a complaint. It is mostly footprints.'},
 {name:'Second helpings',rocks:[24,8,10,2,13,11],lunch:[6,4,18],par:8,
  reply:'“You’re meant to bring them back.” He brings back a tomato.'},
 {name:'Last orders',rocks:[2,11,17,20,18,14],lunch:[10,1,13],par:10,
  reply:'Iona promotes him to Secretary of Meals. He accepts in crumbs.'},
];
export const DIRECTIONS=['up','left','right','down'] as const;
export type Direction=typeof DIRECTIONS[number];
const stride={up:-SIZE,left:-1,right:1,down:SIZE};
export type Swim={at:number;left:readonly number[];moves:number};
export const startSwim=(pool:Pool):Swim=>({at:22,left:pool.lunch,moves:0});

export function swim(pool:Pool,state:Swim,direction:Direction):Swim|null{
 if(!state.left.length)return null;
 const step=stride[direction];
 let at=state.at;
 const through=new Set<number>();
 for(;;){
  const next=at+step;
  if(next<0||next>=SIZE*SIZE||pool.rocks.includes(next))break;
  if(Math.abs(step)===1&&Math.floor(next/SIZE)!==Math.floor(at/SIZE))break;
  through.add(next);at=next;
 }
 if(!through.size)return null;
 return {at,left:state.left.filter(n=>!through.has(n)),moves:state.moves+1};
}

// Breadth first over at most 25 positions and eight possible sets of food.
// A missed turning can leave a sandwich unreachable. Undo is always free.
export function lunchHint(pool:Pool,state:Swim):Direction|null{
 const queue:[Swim,Direction|null][]=[[state,null]];
 const seen=new Set<string>();
 for(let i=0;i<queue.length;i++){
  const [current,first]=queue[i];
  if(!current.left.length)return first;
  const key=[current.at,...current.left].join(',');
  if(seen.has(key))continue;
  seen.add(key);
  for(const direction of DIRECTIONS){
   const next=swim(pool,current,direction);
   if(next)queue.push([next,first??direction]);
  }
 }
 return null;
}

// A tab-local bookmark. Rebuild from legal strokes instead of trusting
// serialized coordinates or counts. It awards nothing in the town.
export function resumePool(saved:string|null){
 const fresh=()=>({round:0,path:'',state:startSwim(POOLS[0]),history:[] as Swim[]});
 if(!saved||saved.length>514||!/^[0-4]:[ulrd]*$/.test(saved))return fresh();
 const round=Number(saved[0]),pool=POOLS[round],path=saved.slice(2);
 const history:Swim[]=[];
 let state=startSwim(pool);
 for(const code of path){
  const d=DIRECTIONS.find(dir=>dir[0]===code);
  const next=d&&swim(pool,state,d);
  if(!next)return fresh();
  history.push(state);state=next;
 }
 return {round,path,state,history:history.slice(-64)};
}
