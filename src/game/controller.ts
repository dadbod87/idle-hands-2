type Sample=Pick<Gamepad,'index'|'mapping'|'connected'|'axes'|'buttons'>;
export type PadAction='strike'|'step'|'eat'|'menu'|'previous'|'next'|'less'|'more';
type PadFrame={action?:PadAction;button?:number;direction?:{x:number;y:number};lost?:boolean};
const commands=[[9,'menu'],[4,'step'],[1,'step'],[5,'strike'],[0,'strike'],[3,'eat'],[12,'previous'],[13,'next'],[14,'less'],[15,'more']] as const;
export class ClearingPad{
 private slot?:number;
 private held=0;
 private armed=false;
 private stick=false;
 get connected(){return this.slot!==undefined;}
 reset(){
  this.held=0;this.armed=false;this.stick=false;
 }
 disconnect(){this.slot=undefined;this.reset();}
 read(pads:readonly (Sample|null)[],swap=false):PadFrame{
  const valid=(p:Sample|null):p is Sample=>!!p?.connected&&p.mapping==='standard';
  const pad=pads.find(p=>valid(p)&&(this.slot===undefined||p.index===this.slot));
  if(!pad){
   const lost=this.connected;
   this.disconnect();
   return {lost};
  }
  this.slot=pad.index;
  let held=0;
  for(const [i] of commands)if(pad.buttons[i]?.pressed)held|=1<<i;
  const x=pad.axes[0]??0,y=pad.axes[1]??0;
  const length=Math.hypot(x,y);
  if(!Number.isFinite(length)){this.reset();return {};}
  // After a handover, reconnect or pause, wait for a full release before
  // accepting any action. A held thumbstick cannot walk through a menu.
  if(!this.armed){
   if(!held&&length<.2)this.armed=true;
   return {};
  }
  const edge=held&~this.held;
  this.held=held;
  // Remap the two face edges before resolving simultaneous presses.
  // The bumpers stay fixed, and Step wins over Hit.
  const edges=swap?(edge&~3)|((edge&1)<<1)|((edge&2)>>1):edge;
  const command=commands.find(([i])=>edges&(1<<i));
  this.stick=length>=(this.stick ? .19 : .28);
  const down=(i:number)=>Number(!!(held&(1<<i)));
  const dx=down(15)-down(14),dy=down(13)-down(12);
  const direction=dx||dy?{x:dx,y:dy}:this.stick?{x:x/length,y:y/length}:undefined;
  return {action:command?.[1],button:command?.[0],direction};
 }
}
