import {COMMONS_STOPS} from './town-expansion.ts';

export const MEADOW=COMMONS_STOPS.find(s=>s.id==='commons-meadow')!;
export const BEAT=5000,ABANDON=90_000,REST=60_000,GRACE=30_000;
export const MOVES=['spark','shelter','echo'] as const;
export type Move=typeof MOVES[number];
export type StormInput={hunt:number;beat:number;move:Move};
type Member={last:number;at:number;turns:number;stun:number;move:Move};
type Trophy={wins:number;shards:number;misses:number;prisms:number;lastHunt:number;lastRare:boolean};
type Fight={start:number;last:number;hp:number;max:number;party:Record<string,Member>;echo:boolean};
export type Storm={version:number;hunt:number;restUntil:number;fight?:Fight;records:Record<string,Trophy>};
export type StormPlace={room:string;position:{x:number;y:number}};
export const emptyStorm=():Storm=>({version:0,hunt:0,restUntil:0,records:{}});
const beginner=():Trophy=>({wins:0,shards:0,misses:0,prisms:0,lastHunt:0,lastRare:false});
export const nearStorm=(p:StormPlace)=>p.room==='square'&&Math.hypot(p.position.x-MEADOW.point.x,p.position.y-MEADOW.point.y)<=2;
export function stormPhase(s:Storm|StormView,now:number){
 const f=s.fight&&now<s.fight.last+ABANDON?s.fight:undefined;
 const beat=f?Math.floor((now-f.start)/BEAT):0;
 const hunt=f?s.hunt:s.hunt+1;
 const surge=!!f&&beat%3===2;
 return {hunt,beat,surge,active:!!f,ready:now>=s.restUntil,until:f?f.start+(beat+1)*BEAT:s.restUntil};
}
export function stormView(s:Storm,id:string,now:number,name:(key:string)=>string){
 const f=s.fight;
 const crew=Object.entries(f?.party??{}).map(([key,m])=>({name:name(key),turns:m.turns,move:m.move,at:m.at}));
 return {version:s.version,hunt:s.hunt,restUntil:s.restUntil,clock:now,record:s.records[id]??beginner(),
  fight:f?{start:f.start,last:f.last,hp:f.hp,max:f.max,echo:f.echo,crew,you:f.party[id]}:undefined};
}
export type StormView=ReturnType<typeof stormView>;
export function fightStorm(s:Storm,id:string,p:StormPlace,now:number,input:StormInput,draw:(id:string)=>number):Storm|null{
 const phase=stormPhase(s,now);
 if(!nearStorm(p)||!phase.ready||phase.hunt!==input.hunt||phase.beat!==input.beat)return null;
 const {beat,hunt,surge}=phase,{move}=input;
 const prior=phase.active?s.fight:undefined;
 const last=prior?.party[id];
 if(last&&(last.last>=beat||last.stun>beat))return null;
 const size=Object.keys(prior?.party??{}).length;
 if(!last&&size>=10)return null;
 const extra=!last&&size&&beat<2?9:0;
 const f:Fight={start:prior?.start??now,last:now,hp:(prior?.hp??32)+extra,max:(prior?.max??32)+extra,
  party:{...prior?.party},echo:prior?.echo??false};
 const record=s.records[id]??beginner();
 const exposed=surge&&move==='spark';
 if(move==='echo'&&f.echo)return null;
 const damage=move==='echo'?2:move==='shelter'?(surge?7:1):exposed?0:4;
 const boost=f.echo&&move!=='echo'&&damage>0;
 if(boost)f.echo=false;
 if(move==='echo')f.echo=true;
 f.hp=Math.max(0,f.hp-damage-(boost?4:0)-(record.wins>=3&&move==='shelter'&&surge?1:0));
 f.party[id]={last:beat,at:damage?now:last?.at??-1,turns:(last?.turns??0)+Number(damage>0),stun:exposed?beat+2:0,move};
 const next:Storm={...s,hunt,version:s.version+1,fight:f};
 if(f.hp>0)return next;
 delete next.fight;
 next.restUntil=now+REST;
 next.records={...s.records};
 for(const [key,m] of Object.entries(f.party)){
  if(!m.turns||now-m.at>GRACE)continue;
  const old=s.records[key]??beginner();
  const rare=old.misses>=4||draw(key)<.15;
  next.records[key]={wins:old.wins+1,shards:old.shards+1,misses:rare?0:old.misses+1,
   prisms:old.prisms+Number(rare),lastHunt:hunt,lastRare:rare};
 }
 return next;
}
