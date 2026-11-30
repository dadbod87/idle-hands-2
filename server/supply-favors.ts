import {randomUUID} from 'node:crypto';
import type {Pool,PoolClient} from 'pg';
import {
 SUPPLY_FAVOR_LIMIT,SUPPLY_FAVOR_MS,SUPPLY_FAVOR_LABELS,supplyFavorsSchema,transferOneSupply,type SupplyFavorAction,
} from '../src/game/supply-favors.ts';
import {isCurrentWorkshop,type WorkshopState,type ResourceId} from '../src/game/live-workshop.ts';

type FavorRow={
 id:string;sender_id:string;recipient_id:string;resource:ResourceId;
 placed_at:string;expires_at:string;state:'waiting'|'accepted'|'withdrawn'|'declined'|'expired';
};
type FavorIntent=Exclude<SupplyFavorAction,{kind:'offer'}>;
type Result=
 | {ok:true;message:string;peerId:string;senderUpdate?:WorkshopState;inventory?:WorkshopState['inventory']}
 | {ok:false;message:string};

export async function readFavorSender(db:PoolClient,actorId:string,offerId:string){
 const {rows}=await db.query<{sender_id:string}>(
  'select sender_id from ih2.supply_favors where id=$1 and recipient_id=$2',[offerId,actorId],
 );
 return rows[0]?.sender_id??null;
}

export async function lockFavor(db:PoolClient,actorId:string,action:FavorIntent){
 const column=action.kind==='withdraw'?'sender_id':'recipient_id';
 const {rows}=await db.query<FavorRow>(
  'select id,sender_id,recipient_id,resource,placed_at,expires_at,state from ih2.supply_favors where id=$1 and '+column+'=$2 for update',
  [action.offerId,actorId],
 );
 return rows[0]??null;
}

export async function applySupplyFavor(
 db:PoolClient,actorId:string,actor:WorkshopState,action:SupplyFavorAction,offer:FavorRow|null,
 peer:{id:string;workshop?:WorkshopState}|null,now:number,
):Promise<Result>{
 if(action.kind==='offer'){
  const name=SUPPLY_FAVOR_LABELS[action.resource];
  if(!peer||peer.id===actorId)return {ok:false,message:'Choose a neighbor who has entered the town.'};
  if(!actor.inventory[action.resource])return {ok:false,message:'Bring one '+name+' in your Bag.'};
  if(now>Number.MAX_SAFE_INTEGER-SUPPLY_FAVOR_MS)return {ok:false,message:'The shelf clock needs to settle.'};
  await db.query("update ih2.supply_favors set state='expired',resolved_at=$2 where sender_id=$1 and state='waiting' and expires_at<=$2",[actorId,now]);
  const outgoing=await db.query("select 1 from ih2.supply_favors where sender_id=$1 and state='waiting'",[actorId]);
  if(outgoing.rowCount)return {ok:false,message:'Withdraw your current offer before posting another.'};
  const waiting=await db.query<{count:number}>(
   "select count(*)::int as count from ih2.supply_favors where recipient_id=$1 and state='waiting' and expires_at>$2",[peer.id,now],
  );
  if(waiting.rows[0].count>=SUPPLY_FAVOR_LIMIT)return {ok:false,message:'This neighbor’s shelf is full. Try again later.'};
  await db.query('insert into ih2.supply_favors(id,sender_id,recipient_id,resource,placed_at,expires_at) values($1,$2,$3,$4,$5,$6)',
   [randomUUID(),actorId,peer.id,action.resource,now,now+SUPPLY_FAVOR_MS]);
  return {ok:true,peerId:peer.id,message:'Offer posted. The material stays in your Bag until accepted.'};
 }
 if(!offer||offer.state!=='waiting'||now<Number(offer.placed_at)||now>=Number(offer.expires_at))
  return {ok:false,message:'This offer is no longer available.'};
 if(action.kind==='withdraw'||action.kind==='decline'){
  const withdrawn=action.kind==='withdraw';
  await db.query('update ih2.supply_favors set state=$2,resolved_at=$3 where id=$1',[offer.id,withdrawn?'withdrawn':'declined',now]);
  return {ok:true,peerId:withdrawn?offer.recipient_id:offer.sender_id,
   message:withdrawn?'Offer withdrawn. No material left your Bag.':'Offer declined. The sender keeps the material.'};
 }
 if(!peer?.workshop||peer.id!==offer.sender_id)
  return {ok:false,message:'The sender’s available material could not be confirmed.'};
 const before=peer.workshop;
 if(before.revision>=1_000_000||now<before.observedAt)
  return {ok:false,message:'The sender’s Bag could not be confirmed.'};
 const move=transferOneSupply(before,actor,offer.resource);
 if(!move.ok)return move;
 const senderUpdate={...before,inventory:move.sender,revision:before.revision+1,observedAt:now,
  lastMessage:'A neighbor accepted your supply favor.'};
 if(!isCurrentWorkshop(senderUpdate))throw Error('Supply transfer would invalidate the sender inventory.');
 await db.query("update ih2.supply_favors set state='accepted',resolved_at=$2 where id=$1",[offer.id,now]);
 return {ok:true,peerId:peer.id,senderUpdate,inventory:move.recipient,
  message:SUPPLY_FAVOR_LABELS[offer.resource]+' added to your Bag. Consider the favor logged.'};
}

export async function readSupplyFavors(db:Pool,actorId:string,now:number,roster?:readonly string[]){
 const {rows}=await db.query(
  `select (workshop->>'revision')::int as revision,
    (select jsonb_build_object('id',p.id,'name',n.name,'resource',p.resource,'placedAt',p.placed_at,'expiresAt',p.expires_at)
       from ih2.supply_favors p join ih2.players n on n.id=p.recipient_id
      where p.sender_id=$1 and p.state='waiting' and p.expires_at>$2) as outgoing,
    coalesce((select jsonb_agg(i.offer order by i.placed_at,i.id) from
      (select p.placed_at,p.id,
       jsonb_build_object('id',p.id,'name',n.name,'resource',p.resource,'placedAt',p.placed_at,'expiresAt',p.expires_at) as offer
       from ih2.supply_favors p join ih2.players n on n.id=p.sender_id
       where p.recipient_id=$1 and p.state='waiting' and p.expires_at>$2
       order by p.placed_at,p.id limit ${SUPPLY_FAVOR_LIMIT}) i),'[]') as incoming,
    coalesce((select jsonb_agg(n order by n.name,n.id) from
      (select id,name from ih2.players where id<>$1 and ($3::text[] is null or id=any($3)) order by name,id limit 32) n),'[]') as neighbors
    from ih2.players where id=$1`,[actorId,now,roster??null],
 );
 return supplyFavorsSchema.parse({...rows[0],serverTime:now});
}
