import {ABANDON,BEAT,MEADOW,type Move,type StormView} from '../game/stormhart.ts';

// Share cosmetic light and weather across scene layers without retaining stopped scenes.
type Weather={light:number;rain:boolean};
const daylight:Weather={light:0,rain:false};
const conditions=new WeakMap<object,Weather>();
export function townLight(scene:object,light:number,rain:boolean){
 conditions.set(scene,{light,rain});
}
export const surfaceLight=(scene:object)=>conditions.get(scene)??daylight;

// Project only public timing into the scenery. Never broadcast balances or local names.
type Mark={x:number;y:number};
let signal:{mark?:Mark;strength:number;version:number;offset:number;start:number;last:number;rest:number;active:boolean}|undefined;
export function meadowSignal(view:StormView,elapsed:number){
 if(signal&&view.version<signal.version)return;
 // A teammate can finish before our earlier counter animation lands.
 // Retire that exchange without cutting off our own finishing strike.
 if(!view.fight&&!exchange?.won)exchange=undefined;
 const strength=view.fight?view.fight.max-view.fight.hp:0;
 if(signal&&view.version>signal.version&&strength>signal.strength)strikeAt=elapsed;
 signal={mark:view.fight?.you?.mark,strength,version:view.version,offset:view.clock-elapsed,start:view.fight?.start??0,
  last:view.fight?.last??0,rest:view.restUntil,active:!!view.fight};
}
export function counterMark(now:number){
 if(signal?.active&&now+signal.offset<signal.last+ABANDON)return signal.mark;
}
export const center={x:MEADOW.point.x*32+16,y:MEADOW.point.y*32+16};
// In a short viewport leave room above the forked antlers. Keep the
// counter on the ground even when the animal moves for framing.
export function hartAnchor(top:number){
 return {x:center.x+107,y:Math.min(center.y+15,Math.max(center.y-36,top+130))};
}
export function meadowCue(elapsed:number){
 if(!signal)return 'none';
 const now=elapsed+signal.offset;
 if(now<signal.rest)return 'calm';
 if(!signal.active||now>=signal.last+ABANDON)return 'waiting';
 return (['clear','warning','surge'] as const)[Math.max(0,Math.floor((now-signal.start)/BEAT))%3];
}
export function reflections(ms:number,x:number,y:number,w:number,h:number,weather:Weather){
 const rows=[];
 const night=weather.light>.3;
 for(let i=0;i<12;i++){
  const phase=i*2.39+ms*.0014;
  const cx=(x+w*.53)*32+Math.sin(phase)*9+Math.cos(i)*6;
  const cy=(y+1.32+(h-2.64)*i/11)*32+Math.sin(phase*.44)*2;
  const half=5+(1+Math.cos(phase))*(4+i*.65);
  rows.push({x:cx-half,y:cy,width:half*2,alpha:(night?.31:.13)+.065*Math.sin(phase),color:night?0xffe2a2:0xe4fff6});
 }
 return rows;
}

let strikeAt=-Infinity;
export function stormStrike(elapsed:number){
 const progress=(elapsed-strikeAt)/540;
 return progress>=0&&progress<1?{progress}:undefined;
}

// Only an accepted local command may originate a cast from this traveler.
type Exchange={mark?:Mark;evaded?:boolean;crest?:boolean;move:Move;start:number;dealt:number;change:number;won:boolean;surge:boolean};
let exchange:Exchange|undefined;
export const MARK_REVEAL_MS=1150;
export function castInMeadow(event:Exchange){exchange=event}
export function currentCast(now:number){
 if(!exchange||now<exchange.start||now-exchange.start>=1800)return;
 return {...exchange,age:now-exchange.start};
}

type MeadowLoot={start:number;rare:boolean;seal:boolean};
let loot:MeadowLoot|undefined;
export function showMeadowLoot(event:MeadowLoot){loot=event;}
export function meadowLoot(now:number){
 if(!loot||now-loot.start<550||now-loot.start>=3350)return;
 return {...loot,age:now-loot.start-550};
}
