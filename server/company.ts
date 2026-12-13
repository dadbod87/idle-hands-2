import {isLooks,type Look} from '../src/game/saved-looks.ts';
import {visibleDress,pigmentStatus,canWearDyes} from '../src/game/dye-tub.ts';
import {dressSet,isDress,type Dress} from '../src/game/traveler-style.ts';
import {lanternLook,type LanternLook} from '../src/game/lantern-look.ts';
import {withinSurvey} from '../src/game/ledgerwick-survey.ts';
import {pondMarks,watersComplete,SHORES} from '../src/game/two-waters.ts';
import {POST_ACTIONS} from '../src/game/night-post.ts';
import {newMill,millPhase,millSignal,millOrder,workMill,type MillState} from '../src/game/river-mill.ts';
import {openStorm} from './storm-store.ts';
import {emptyWickGarden,tendWick,type WickGarden} from '../src/game/wick-garden.ts';
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import type {Pool} from 'pg';
import {z} from 'zod';
import {COMMONS_STOPS} from '../src/game/town-expansion.ts';

const looks=['aster','bea','casey','devon'] as const;
const credentials=z.object({
 name:z.string().trim().regex(/^[A-Za-z][A-Za-z0-9_-]{2,19}$/),
 password:z.string().min(10).max(128)
}).strict();
const request=z.union([credentials,credentials.extend({invite:z.string().min(1).max(64),look:z.enum(looks)}).strict()]);
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>
 scrypt(password,salt,64,{N:32768,r:8,p:2,maxmem:64*1024*1024},(err,key)=>err?reject(err):resolve(key)));
type Location={room:string;position:{x:number;y:number}};
type Member={id:string;name:string;marks:string[]};
export function companyArrival(id:string){
 const seat=Number(id.split('-').at(-1))-1;
 if(!Number.isInteger(seat)||seat<0||seat>=10)throw Error('Invalid arrival seat');
 return {room:'square' as const,position:{x:[20,22.5,24.5,28.5,30.5][seat%5],y:seat<5?23.5:27}};
}
export function discoveries({room,position:{x,y}}:Location){
 if(room==='workshop'&&Math.hypot(x-5,y-5)<=2)return ['workshop','bench'];
 if(room!=='square')return [room];
 const marks=['square',...pondMarks({x,y})];
 for(const stop of COMMONS_STOPS)if(Math.hypot(stop.point.x-x,stop.point.y-y)<=3)marks.push(stop.id);
 const here={x,y};
 for(let i=0;i<192;i++)if(withinSurvey(i,here))marks.push(String(i));
 return marks;
}

export async function createCompany(pool:Pool,invite:string){
 if(!invite.trim()||invite.length>64)throw Error('A private invitation is required.');
 await pool.query('create schema if not exists ih2_company; revoke all on schema ih2_company from public; create table if not exists ih2_company.members (seat integer primary key check(seat between 1 and 10), id text unique not null, name text not null, salt text not null, digest bytea not null, marks text[] not null default array[]::text[]); create unique index if not exists member_handle on ih2_company.members (lower(name));');
 await pool.query('create table if not exists ih2_company.gardens (id text primary key references ih2_company.members(id), state jsonb not null)');
 await pool.query('create table if not exists ih2_company.mill (singleton boolean primary key check(singleton),state jsonb not null)');
 await pool.query('insert into ih2_company.mill(singleton,state) values(true,$1) on conflict do nothing',[newMill()]);
 const readMill=async():Promise<MillState>=>(await pool.query('select state from ih2_company.mill where singleton')).rows[0].state;
 let mill=await readMill();
 const members=new Map<string,Member>();
 for(const row of (await pool.query<Member>('select id,name,marks from ih2_company.members')).rows)members.set(row.id,row);
 await pool.query('create table if not exists ih2_company.wardrobe (id text primary key references ih2_company.members(id), revision integer not null, outfit jsonb not null)');
 await pool.query("alter table ih2_company.wardrobe add column if not exists looks jsonb not null default '[]'::jsonb");
 const clothes=new Map<string,{revision:number;outfit:Dress;looks?:Look[]}>();
 for(const row of (await pool.query('select id,revision,outfit,looks from ih2_company.wardrobe')).rows){
  if(isDress(row.outfit))clothes.set(row.id,{revision:row.revision,outfit:row.outfit,...(isLooks(row.looks)&&row.looks.length?{looks:row.looks}:{})});
 }
 const lights=new Map<string,LanternLook>();
 for(const row of (await pool.query('select id,state from ih2_company.gardens')).rows){
  const look=lanternLook(row.state);
  if(look)lights.set(row.id,look);
 }
 const storm=await openStorm(pool,id=>members.get(id)?.name??'Traveler');
 const sessions=new Map<string,string>();
 const attempts:number[]=[];
 return {
  // Stable IDs let the existing game resolve the right sprite even for offline owners.
  roster:looks.flatMap(look=>Array.from({length:10},(_,i)=>({id:'crew-'+look+'-'+(i+1),name:'Traveler'}))),
  ...storm,
  member:(id:string)=>members.get(id),
  outfits:()=>Array.from(clothes,([id,state])=>[id,visibleDress(state.outfit)]),
  wearing:(id:string)=>clothes.get(id)??{revision:0,outfit:dressSet('plain')},
  async pigments(id:string,now:number){
   const garden=await this.garden(id);
   const marks=members.get(id)?.marks??[];
   return pigmentStatus(SHORES.filter(mark=>marks.includes(mark)).length,storm.stormView(id,now).record.wins,garden.post?.completed??0,garden.songs??0);
  },
  async changeOutfit(id:string,input:unknown,now:number){
   const {revision,outfit,looks=clothes.get(id)?.looks??[]}=z.object({revision:z.number().int().nonnegative().max(2147483646),outfit:z.custom<Dress>(isDress),looks:z.custom<Look[]>(isLooks).optional()}).strict().parse(input);
   if(!members.has(id))return null;
   const dresses=[outfit,...looks.map(look=>look.dress)];
   if(dresses.some(d=>d.dyes)){
    const {pigments:earned}=await this.pigments(id,now);
    if(!dresses.every(d=>canWearDyes(d,earned)))return 'locked';
   }
   const book=JSON.stringify(looks);
   const saved=revision===0?
    await pool.query('insert into ih2_company.wardrobe(id,revision,outfit,looks) values($1,1,$2,$3) on conflict do nothing',[id,outfit,book]):
    await pool.query('update ih2_company.wardrobe set revision=revision+1,outfit=$2,looks=$4 where id=$1 and revision=$3',[id,outfit,revision,book]);
   if(saved.rowCount!==1)return null;
   const state={revision:revision+1,outfit,...(looks.length?{looks}:{})};
   clothes.set(id,state);
   return state;
  },
  lights:()=>Array.from(lights.entries()),
  pondCharms:()=>Array.from(members.values()).filter(m=>watersComplete(m.marks)).map(m=>m.id),
  issue(id:string){const token=randomBytes(24).toString('hex');sessions.set(id,token);return token;},
  valid:(id:string,key:unknown)=>typeof key==='string'&&sessions.get(id)===key,
  revoke:(id:string)=>sessions.delete(id),
  millSignal:(now:number)=>millSignal(mill,now),
  millView(id:string,now:number){
   const crew=Object.entries(mill.workers).filter(([,w])=>w.count).map(([actor,w])=>({name:members.get(actor)?.name??'Traveler',count:w.count}));
   return {...millOrder(mill,id,now),crew};
  },
  async millWork(id:string,location:Location,now:number,input:unknown){
   const {version}=z.object({version:z.number().int().nonnegative()}).strict().parse(input);
   const before=mill;
   const next=workMill(before,id,location,now,version);
   if(!next)return false;
   const saved=await pool.query('update ih2_company.mill set state=$1 where singleton and state=$2::jsonb',[next,before]);
   const confirmed=saved.rowCount===1?next:await readMill();
   if(confirmed.version>mill.version)mill=confirmed;
   return saved.rowCount===1;
  },
  async garden(id:string):Promise<WickGarden>{
   const result=await pool.query('select state from ih2_company.gardens where id=$1',[id]);
   return result.rows[0]?.state??emptyWickGarden();
  },
  async tend(id:string,location:Location,now:number,payload:unknown){
   const data=z.object({revision:z.number().int().nonnegative(),action:z.enum(['sow','cut','make','kindle','plant-lily','north','south','east','west','dive','song','glass0','glass1','glass2','glass3',...POST_ACTIONS])}).strict().parse(payload);
   const member=members.get(id);
   if(!member?.marks.includes('commons-west'))return null;
   const before=await this.garden(id);
   const phase=millPhase(mill,now);
   const after=tendWick(before,now,location,data.action,data.revision,phase.open,phase.level);
   if(!after)return null;
   const saved=before.revision===0?
    await pool.query('insert into ih2_company.gardens(id,state) values ($1,$2) on conflict do nothing',[id,after]):
    await pool.query('update ih2_company.gardens set state=$2 where id=$1 and state=$3::jsonb',[id,after,before]);
   if(saved.rowCount!==1)return null;
   const look=lanternLook(after);
   if(look)lights.set(id,look);else lights.delete(id);
   return after;
  },
  async visit(id:string,location:Location){
   const member=members.get(id)!;
   const fresh=discoveries(location).filter(mark=>!member.marks.includes(mark));
   if(!fresh.length)return;
   await pool.query('update ih2_company.members set marks=array(select distinct unnest(marks || $2::text[])) where id=$1',[id,fresh]);
   const hadCharm=watersComplete(member.marks);
   // Another movement may have completed while this write was in flight.
   for(const mark of fresh)if(!member.marks.includes(mark))member.marks.push(mark);
   return !hadCharm&&watersComplete(member.marks);
  },
  async authenticate(input:unknown){
   const parsed=request.safeParse(input);
   if(!parsed.success)return null;
   const data=parsed.data;
   const now=Date.now();
   while(attempts.length&&attempts[0]<now-60_000)attempts.shift();
   if(attempts.length>=30)return null;
   attempts.push(now);
   if('invite' in data){
    if(data.invite!==invite)return null;
    const salt=randomBytes(16).toString('hex'),digest=await derive(data.password,salt);
    const client=await pool.connect();
    try{
     await client.query('begin');
     await client.query('lock table ih2_company.members in share row exclusive mode');
     const result=await client.query<Member>(
      "insert into ih2_company.members(seat,id,name,salt,digest) select n,'crew-'||$1::text||'-'||n,$2,$3,$4 from generate_series(1,10) n where not exists(select 1 from ih2_company.members where seat=n) order by n limit 1 on conflict do nothing returning id,name,marks",
      [data.look,data.name,salt,digest]);
     await client.query('commit');
     const member=result.rows[0];
     if(member)members.set(member.id,member);
     return member??null;
    }catch(error){await client.query('rollback');throw error;}finally{client.release();}
   }
   const {rows:[row]}=await pool.query('select id,salt,digest from ih2_company.members where lower(name)=lower($1)',[data.name]);
   const digest=await derive(data.password,row?.salt??randomBytes(16).toString('hex'));
   return row&&timingSafeEqual(row.digest,digest)?members.get(row.id):null;
  }
 };
}
export type Company=Awaited<ReturnType<typeof createCompany>>;
