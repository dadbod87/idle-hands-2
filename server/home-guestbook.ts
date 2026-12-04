import {PAPER_DUCK_COOLDOWN} from '../src/game/paper-duck.ts';
import type {PoolClient} from 'pg';
import {HOME_NOTE_LIMIT,homeGuestbookNotesSchema,type HomeGuestbookAction} from '../src/game/home-guestbook.ts';

export async function updateHomeGuestbook(client:PoolClient,plotId:string,playerId:string,action:HomeGuestbookAction,now:number){
  const {rows:[plot]}=await client.query(
    'select owner_id,guestbook_open,guestbook_notes,guestbook_ducks,guestbook_duck_at,guestbook_duck_name from ih2.plots where id=$1 for update',
    [plotId],
  );
  const declined=(message:string)=>({ok:false as const,message});
  if(!plot)return declined('This home is no longer available.');
  const notes=homeGuestbookNotesSchema.parse(plot.guestbook_notes);
  const owner=plot.owner_id===playerId;
  let open=plot.guestbook_open as boolean;
  let message:string;
  let written=notes;
  let ducks=plot.guestbook_ducks as boolean;
  let duckAt=plot.guestbook_duck_at===null?null:Number(plot.guestbook_duck_at);
  let duckName=plot.guestbook_duck_name as string|null;
  if(action.kind==='ducks-open'){
    if(!owner||!open)return declined('Open your own guestbook to invite paper ducks.');
    if(ducks===action.enabled)return declined('That invitation is already saved.');
    ducks=action.enabled;
    if(!ducks)duckName=null;
    message=ducks?'Visitors can leave paper ducks.':'Paper duck invitation closed.';
  }else if(action.kind==='leave-duck'){
    if(owner||!open||!ducks)return declined('This homeowner has not invited paper ducks from visitors.');
    if(duckAt!==null&&now<duckAt+PAPER_DUCK_COOLDOWN)return declined('The duck shift is already covered. Try again later.');
    if(now>Number.MAX_SAFE_INTEGER-PAPER_DUCK_COOLDOWN)return declined('The next duck shift could not be set.');
    const {rows:[visitor]}=await client.query('select name from ih2.players where id=$1',[playerId]);
    if(!visitor)return declined('The visiting resident could not be confirmed.');
    duckAt=now;
    duckName=visitor.name;
    message='Paper duck delivered. Inspection is now a formality.';
  }else if(action.kind==='remove-duck'){
    if(!owner||!duckName)return declined('Only the homeowner may clear their paper duck.');
    duckName=null;
    message='The paper duck is off duty.';
  }else if(action.kind==='set-open'){
    if(!owner)return declined('Only the homeowner can open the guestbook.');
    if(action.open===open)return declined(open?'Your guestbook is already open.':'Your guestbook is already closed.');
    open=action.open;
    if(!open)duckName=null;
    message=open?'Guestbook open to visitors.':'Guestbook closed. Your notes are private.';
  }else if(action.kind==='sign'){
    if(owner)return declined('Leave a note at a neighbor’s home.');
    if(!open)return declined('The homeowner has closed the guestbook.');
    if(notes.some(note=>note.guestId===playerId&&note.stamp===action.stamp))
      return declined('That note is already here.');
    written=[{guestId:playerId,stamp:action.stamp,at:now},...notes.filter(note=>note.guestId!==playerId)].slice(0,HOME_NOTE_LIMIT);
    message='Guestbook signed.';
  }else{
    if(!owner&&action.guestId!==playerId)return declined('You can take back your own note.');
    written=notes.filter(note=>note.guestId!==action.guestId);
    if(written.length===notes.length)return declined('That note is already gone.');
    message='Note removed.';
  }
  await client.query(
    `update ih2.plots set guestbook_open=$2,guestbook_notes=$3,guestbook_ducks=$4,
       guestbook_duck_at=$5,guestbook_duck_name=$6 where id=$1`,
    [plotId,open,JSON.stringify(homeGuestbookNotesSchema.parse(written)),ducks,duckAt,duckName],
  );
  return {ok:true as const,message};
}
