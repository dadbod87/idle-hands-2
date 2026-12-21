export const YARD_BIRD_TEXTURE='yard-hedge-sparrow';
export const YARD_BIRD_ART='/art/yard-life/hedge-sparrow.svg';
export const BIRD_FRAME={width:26,height:18};
export type BirdPose={x:number;y:number;frame:0|1|2;flip:boolean};
export const baseBirdPose=():BirdPose=>({x:0,y:0,frame:0,flip:false});

export function writeBirdPose(pose:BirdPose,ms:number,slot:number,motion:boolean){
 const period=15_000+slot*83;
 const elapsed=(Math.max(0,ms)+slot*913)%period;
 const hop=motion&&elapsed>=2200&&elapsed<2780;
 const flying=motion&&elapsed>=7800&&elapsed<9430;
 const phase=hop?(elapsed-2200)/580:flying?(elapsed-7800)/1630:0;
 pose.x=flying?Math.sin(phase*Math.PI)*22:0;
 pose.y=hop?-Math.sin(phase*Math.PI)*4:flying?-Math.sin(phase*Math.PI)*15:0;
 pose.frame=flying?(Math.floor(elapsed/110)%2?1:2):0;
 pose.flip=flying&&phase>.5;
}

// A visitor can startle a perched sparrow once per approach. The reload
// radius is larger than the launch radius so tiny steps cannot loop it.
export class SparrowFlight{
 private armed=true;
 private start=-Infinity;
 private side=1;
 reset(){this.armed=true;this.start=-Infinity;}
 update(pose:BirdPose,ms:number,dx:number,dy:number,enabled:boolean){
  if(!enabled){this.start=-Infinity;this.armed=false;return;}
  const gap=Math.hypot(dx,dy);
  if(gap>120)this.armed=true;
  if(ms-this.start>=1700&&this.armed&&gap<=75&&pose.frame===0&&pose.y===0){
   this.armed=false;
   this.start=ms;
   this.side=dx>0?-1:1;
  }
  const t=(ms-this.start)/1700;
  if(t<0||t>=1)return;
  const arc=Math.sin(t*Math.PI);
  const blend=Math.min(1,arc*5);
  pose.x=pose.x*(1-blend)+this.side*arc*51;
  pose.y=pose.y*(1-blend)-arc*43;
  pose.frame=Math.floor(t*17)%2===0?1:2;
  pose.flip=(this.side<0)!==(t>.5);
 }
}
