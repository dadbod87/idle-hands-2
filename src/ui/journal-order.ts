const orderTime=new Intl.DateTimeFormat(undefined,{
 month:'short',day:'numeric',hour:'numeric',minute:'2-digit',
});

export function paintJournalOrder(note:HTMLParagraphElement,readyAt:number,now:number,readyMessage:string){
 const ready=now>=readyAt;
 const version=ready?'ready':String(readyAt);
 if(note.dataset.orderDeadline===version)return;
 note.dataset.orderDeadline=version;
 if(ready){
  note.textContent=readyMessage;
  return;
 }
 const date=new Date(readyAt);
 const time=document.createElement('time');
 time.dateTime=date.toISOString();
 time.textContent=orderTime.format(date);
 note.replaceChildren('Ready ',time,'.');
}
