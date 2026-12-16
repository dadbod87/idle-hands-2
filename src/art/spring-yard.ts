// Local coordinates in display pixels from the centre of the hatch sill.
// Stable masonry, grass and wear stay on two small cached sheets.
type C=CanvasRenderingContext2D;
const ink='#37353a';
function ellipse(c:C,x:number,y:number,w:number,h:number,color:string,turn=0){
 c.beginPath();c.ellipse(x,y,w,h,turn,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function line(c:C,d:string,color:string,width:number){
 c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d));
}
function fill(c:C,d:string,color:string,edge?:string,width=2){
 const p=new Path2D(d);
 c.fillStyle=color;c.fill(p);
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
}
function stone(c:C,x:number,y:number,w:number,h:number,face:string){
 c.beginPath();c.roundRect(x,y+2,w,h,3);c.fillStyle='#65584b';c.fill();
 c.beginPath();c.roundRect(x,y,w,h,3);c.fillStyle=face;c.fill();
 c.lineWidth=1.3;c.strokeStyle='#594e45';c.stroke();
 line(c,'M'+(x+2)+' '+(y+2)+'h'+(w-5),'#fce6ad99',1.5);
}
function bloom(c:C,x:number,y:number,hue:string){
 ellipse(c,x-2,y+5,6,2.4,'#52653c',.63);
 ellipse(c,x+3,y+4,6,2,'#7d9653',-.8);
 for(let j=0;j<5;j++){
  const a=j*1.257;
  ellipse(c,x+Math.sin(a)*2.8,y+Math.cos(a)*2.3,2.4,2.3,hue);
 }
 ellipse(c,x,y,2.2,1.9,'#713a2b');
}
export function springLane(c:C){
 c.scale(2,2);c.translate(98,112);c.lineCap='round';c.lineJoin='round';
 // A worn run of flagstones branches from the broad east road.
 const tread='M-35 1Q83 9 151 8 C223 7 239 37 323 35';
 for(const [w,color] of [[62,'#796c4731'],[54,'#93845655'],[47,'#c9b489'],[39,'#dac298']] as const)line(c,tread,color,w);
 for(let i=0;i<64;i++){
  const x=-43+((i*57)%359),y=Math.max(0,x-142)*.18+(i*43%38)-11;
  ellipse(c,x,y,i%3+1,.83,i%3?'#ae895959':'#fff0ac85',Math.sin(i)*.44);
 }
 for(let i=0;i<14;i++){
  const x=-34+i*25,y=6+Math.max(0,x-143)*.17+Math.sin(i)*3;
  c.save();c.translate(x,y);c.rotate(.09*Math.cos(i));c.globalAlpha=Math.max(.26,1-i*.047);
  stone(c,-9,-6,20+i%3,11+i%4,['#c6a783','#d1b994','#bfa57c'][i%3]);c.restore();
 }
 ellipse(c,14,-30,81,42,'#58422934',.12);
 ellipse(c,25,-22,69,31,'#382c322e',.2);
 ellipse(c,122,-21,61,24,'#322a2b30',.12);
 // Iron runoff grate, shallower than a step. No hidden collision.
 stone(c,183,-23,55,21,'#91806c');
 for(let i=0;i<7;i++)line(c,'M'+(191+6*i)+' -18l-2 11','#433c37',3.6);
 for(let i=0;i<6;i++){
  const x=170+i*20,y=50+Math.sin(i)*4;
  ellipse(c,x+3,y+3,15,5,'#51663d4d');
  ellipse(c,x,y,11,5,'#607940');
  ellipse(c,x-4,y-3,8,4,'#8da455');
 }
 for(let i=0;i<13;i++)bloom(c,169+i*9,43+Math.sin(i*2)*4,i%2?'#f0c767':'#fff3bb');
 for(let i=0;i<9;i++)bloom(c,-56+i*6,16+Math.sin(i)*5,i%2?'#dc8259':'#ffe4a2');
 for(const [x,y] of [[-65,-10],[60,9],[161,18],[271,-7],[307,58],[-39,32]]){
  for(let i=-1;i<=1;i++)ellipse(c,x+i*3,y,1.8,5,i?'#738343':'#95a757',i*.71);
 }
}

export function springArch(c:C){
 c.scale(2,2);c.translate(91,157);c.lineJoin='round';c.lineCap='round';
 fill(c,'M-58 -13V-59Q-55 -113 0 -113Q55 -113 58 -59V-13Z','#514c46',ink,3);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   stone(c,side===1?32:-58,-59+j*16,26,15,['#a28a68','#ae9a78','#958668'][j]);
  }
 }
 for(let i=0;i<11;i++){
  c.save();c.translate(0,-58);c.rotate((i-5)*Math.PI/11);
  fill(c,'M-7 -54L-4 -32H4L7 -54Z',i%2?'#a59679':'#b6a585','#65574c',1.4);
  line(c,'M-5 -52H4','#f9d795',2);
  c.restore();
 }
 fill(c,'M-32 -11V-58A32 32 0 0 1 32 -58V-11Z','#38373b',ink);
 fill(c,'M-23 -11V-53A23 23 0 0 1 23 -53V-11Z','#326165','#201f28');
 for(let i=-2;i<=2;i++){
  const x=i*9;
  line(c,'M'+x+' -13V'+(-52-Math.sqrt(441-x*x)),'#193e42',2);
  line(c,'M'+(x+2)+' -14V'+(-51-Math.sqrt(441-x*x)),'#538380',1.2);
 }
 fill(c,'M-5 -108L-8 -88L0 -83L8 -88L5 -108Z','#d8944f',ink);
 // Brass pressure dial over the door.
 for(const [r,col] of [[14,ink],[12,'#ca8239'],[10,'#ffdc8a'],[8,'#28474c']] as const)ellipse(c,0,-94,r,r,col);
 for(let i=0;i<7;i++)ellipse(c,-6*Math.cos(i*.52),-94-6*Math.sin(i*.52),.7,.8,'#f8e1ad');
 line(c,'M-1 -93l5 -5','#ffe099',1.8);
 for(const y of [-45,-25]){
  stone(c,-26,y,52,5,'#564538');
  for(const x of [-21,21])ellipse(c,x,y+2,1.5,1.5,'#f2c679');
 }
 ellipse(c,10,-35,4,4,ink);ellipse(c,9,-36,2.6,2.6,'#ecaf54');
 stone(c,-35,-14,70,9,'#8b7b66');stone(c,-41,-6,82,7,'#ad977d');
 line(c,'M-56 -22V-91Q-54 -118 -29 -125L-20 -126',ink,11);
 line(c,'M-56 -22V-91Q-54 -118 -29 -125L-20 -126','#af6038',7);
 line(c,'M-58 -28V-91Q-56 -117 -29 -126','#e5a85e',2);
 for(const y of [-87,-67,-38])stone(c,-64,y,16,5,'#c18846');
 fill(c,'M-28 -126L-32 -141H-8L-11 -126Z','#805445',ink);
 fill(c,'M-34 -141H-6V-135H-34Z','#cb884c',ink);
 for(let i=0;i<13;i++){
  const x=18+3*i,y=-108+i*i*.29;
  ellipse(c,x,y,9,5,'#425d40',i*.25);
  ellipse(c,x-2,y-3,7,3.5,i%2?'#637e46':'#8b9951',i*.25);
  if(i%4===0)bloom(c,x,y-4,'#fff4c7');
 }
 for(const x of [-39,39]){
  const glow=c.createRadialGradient(x,-49,3,x,-49,37);
  glow.addColorStop(0,'#ffd35d99');glow.addColorStop(1,'#ffca4e00');
  c.fillStyle=glow;c.fillRect(x-37,-86,74,74);
  c.save();c.translate(x,-49);
  fill(c,'M-7 -7L0 -14L7 -7V9H-7Z','#735236',ink);
  fill(c,'M-4 -6H4V6H-4Z','#ffe89d');
  line(c,'M-2 -4V2','#fffbd5',2);
  c.restore();
 }
}
