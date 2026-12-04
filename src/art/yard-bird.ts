export const YARD_BIRD_TEXTURE='yard-hedge-sparrow';
export const YARD_BIRD_ART='/art/residential/hedge-sparrow.svg';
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
