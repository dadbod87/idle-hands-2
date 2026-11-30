import type {PoolClient} from 'pg';
import {HOME_NOTE_LIMIT,homeGuestbookNotesSchema,type HomeGuestbookAction} from '../src/game/home-guestbook.ts';

export async function updateHomeGuestbook(client:PoolClient,plotId:string,playerId:string,action:HomeGuestbookAction,now:number){
  const {rows:[plot]}=await client.query(
    'select owner_id,guestbook_open,guestbook_notes from ih2.plots where id=$1 for update',
    [plotId],
  );
  const declined=(message:string)=>({ok:false as const,message});
  if(!plot)return declined('This home is no longer available.');
  const notes=homeGuestbookNotesSchema.parse(plot.guestbook_notes);
  const owner=plot.owner_id===playerId;
  let open=plot.guestbook_open as boolean;
  let message:string;
  let written=notes;
  if(action.kind==='set-open'){
    if(!owner)return declined('Only the homeowner can open the guestbook.');
    if(action.open===open)return declined(open?'Your guestbook is already open.':'Your guestbook is already closed.');
    open=action.open;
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
  await client.query('update ih2.plots set guestbook_open=$2,guestbook_notes=$3 where id=$1',
    [plotId,open,JSON.stringify(homeGuestbookNotesSchema.parse(written))]);
  return {ok:true as const,message};
}
