import type Phaser from 'phaser';

// Original town illustrations. Paint once per texture manager, then use
// ordinary world sprites so sorting, roof fading and lighting stay intact.
function prepare(scene:Phaser.Scene,key:string,width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,width*2,height*2);
  if(!texture)return null;
  const ctx=texture.getContext();
  ctx.scale(2,2);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  paint(ctx);
  texture.refresh();
 }
 return key;
}

function illustration(scene:Phaser.Scene,key:string,width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
 if(!prepare(scene,key,width,height,paint))throw Error('Cannot create '+key);
 return scene.add.image(0,0,key).setOrigin(0).setScale(.5);
}

function brushes(c:CanvasRenderingContext2D){
 function path(points:number[],fill:string,stroke='',weight=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke();}
 }
 function box(x:number,y:number,w:number,h:number,fill:string,stroke='',radius=0){
  c.beginPath();c.roundRect(x,y,w,h,radius);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}
 }
 function oval(x:number,y:number,w:number,h:number,color:string,rotation=0){
  c.beginPath();c.ellipse(x,y,w,h,rotation,0,2*Math.PI);c.fillStyle=color;c.fill();
 }
 return {path,box,oval};
}

function glow(c:CanvasRenderingContext2D,x:number,y:number,r:number){
 const light=c.createRadialGradient(x,y,1,x,y,r);
 light.addColorStop(0,'#fff6acba');light.addColorStop(.38,'#ffcc6557');light.addColorStop(1,'#ffba3b00');
 c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
}

// A warp under tension, the same amber seam as Nell's puzzle.
function sampleLoom(c:CanvasRenderingContext2D,x:number,y:number){
 const {path,box,oval}=brushes(c);
 c.save();c.translate(x,y);
 const ink='#412d30';
 oval(32,49,37,6,'#38203166');
 for(const u of [3,55]){
  box(u,1,7,48,'#af6841',ink,2);box(u+1,4,2,40,'#efba70');
  box(u-3,44,13,6,'#854734',ink,2);
 }
 for(const u of [5,54])box(u,6,5,8,'#5d8279',ink,1);
 for(let i=0;i<14;i++)box(12+i*3,6,1.2,32,'#f8d99a');
 box(12,22,41,20,'#266561',ink);
 for(let i=0;i<3;i++){
  const v=23+i*6;
  box(12,v,41,5,['#3c8780','#c95c43','#3c8780'][i]);
  for(const u of [19,32,45])path([u-4,v+2,u,v-1,u+4,v+2,u,v+5],'#ffe19b');
 }
 for(const v of [1,38]){
  box(0,v,65,6,'#b06a42',ink,3);box(2,v+1,60,1.4,'#ffd08a');
  for(const u of [4,57])box(u,v,4,6,'#de9c4d',ink,1);
 }
 path([16,21,22,15,43,13,49,15,43,19,22,22],'#e9a655',ink,1.5);
 box(27,16,11,3,'#ae4041');
 c.restore();
}

// The market occupies the existing nine by four tile footprint. Leave the
// center of the counter quiet behind the traveler and the fair ribbon.
export function prepareHall(scene:Phaser.Scene){
 return prepare(scene,'market-hall-v1',320,220,c=>{
  c.translate(0,28);
  const {box,path,oval}=brushes(c);
  const ink='#413b34',dark='#593e32',wood='#986044',light='#dd9d60';
  oval(160,177,149,13,'#48432d47');
  box(22,76,276,87,dark,ink);
  for(let i=0;i<17;i++){
   const u=24+i*16;
   box(u,80,15,78,i%3?'#76503b':'#6b4938');
   box(u+1,84,1,64,'#ae795457');
  }
  box(23,108,274,5,wood,ink);
  box(23,109,274,1,light);
  for(const flip of [false,true]){
   c.save();
   if(flip){c.translate(320,0);c.scale(-1,1);}
   path([30,74,88,74,30,127,30,114,66,81,30,81],wood,ink,2);
   box(26,74,12,94,wood,ink,2);box(28,78,3,80,light);
   for(const y of [90,148])box(25,y,14,6,'#4b5b51',ink,1);
   // Warm glass corner lamps.
   path([13,77,13,100,28,100],'',ink,2);
   box(6,97,14,18,'#f6b94f',ink,3);
   box(9,100,4,11,'#fff4b0', '',2);
   path([3,98,13,91,23,98],'#497066',ink,1.6);
   box(6,114,14,3,ink);
   c.restore();
  }
  // The awning casts a soft band of shade across the back wall.
  const shade=c.createLinearGradient(0,82,0,130);
  shade.addColorStop(0,'#281a26ae');shade.addColorStop(1,'#281a2600');
  c.fillStyle=shade;c.fillRect(25,83,270,47);
  for(const u of [13,307])glow(c,u,106,30);
  for(const u of [65,229]){
   box(u,88,24,29,dark,ink,2);
   for(const dx of [3,13])for(const dy of [3,15])box(u+dx,88+dy,8,10,'#ffcf73');
   box(u-2,116,28,3,wood,ink,1);glow(c,u+12,101,29);
  }
  // A copper ridge and staggered terracotta shingles.
  path([2,76,60,6,260,6,318,76],wood,ink,3);
  const tiles=['#b75037','#cc6746','#da7851','#b6593d','#c15a3d'];
  for(let row=0;row<5;row++){
   const top=7+row*13,left=60-row*11,count=11+row;
   for(let i=0;i<count;i++){
    const a=left+i*(320-2*left)/count,b=left+(i+1)*(320-2*left)/count;
    const d=(i/count-.5)*22;
    path([a,top,b,top,b+d+22/count,top+13,a+d,top+13],tiles[(i*7+row*3+i*row)%5],'#854532',1);
    path([a+2,top+2,a+d+2,top+11],'','#f5a264',1.3);
    path([a+d+1,top+12,b+d+22/count-1,top+12],'','#973f30',2);
   }
  }
  box(55,3,210,6,'#b95836',ink,3);box(58,4,204,2,'#ffbb75');
  box(3,71,314,9,wood,ink,2);box(5,72,310,2,light);
  // Painted canvas trim. The separate progress flags hang below this edge.
  for(let i=0;i<22;i++){
   const u=6+i*14;
   box(u,76,14,12,i%2?'#26635d':'#ffe4ab',ink,4);
   box(u+1,77,12,4,i%2?'#488978':'#fff2cd');
  }
  box(88,47,144,29,dark,ink,5);
  box(91,49,138,23,'#1e514b','#dca65a',4);
  for(const u of [99,221])path([u-3,60,u,55,u+3,60,u,65],'#f7c473');
  c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#fff1cd';
  c.fillText('MARKET SHELTER',160,64,108);
  // Baskets of orchard fruit and folded cloth.
  for(const [u,col,glint] of [[48,'#cb4930','#ff9564'],[92,'#95ab42','#e5e778']] as const){
   for(let i=0;i<7;i++){
    const a=u+5+(i%4)*9+(i<4?0:4),b=i<4?133:126;
    oval(a,b,5.5,5.5,ink);oval(a,b,4.6,4.6,col);oval(a-1,b-2,1.7,1,glint);
    oval(a+2,b-5,3,1.4,'#649151',-.5);
   }
   box(u,135,38,10,wood,ink,2);box(u,136,38,3,light);
  }
  for(let i=0;i<3;i++){
   box(183+i*2,137-i*7,42-i*2,8,['#d79151','#56877c','#efcd89'][i],ink,4);
   box(191+i*2,138-i*7,3,5,'#ffe3ae');
  }
  for(let i=0;i<3;i++){
   const u=233+10*i;
   box(u+2,124,5,9,light,ink);box(u,130,10,14,'#b66435',ink,3);box(u+1,134,8,6,'#f3d59c');
  }
  box(18,146,284,36,wood,ink,4);
  for(let i=0;i<20;i++)box(21+i*14,152,12,27,i%3?'#af724a':'#a26748');
  box(16,144,288,8,light,ink,3);box(18,145,284,2,'#f5c587');
  box(19,176,282,5,dark,ink,1);
  for(const u of [44,102,189,247]){
   box(u,152,22,24,'#326762',ink,1);
   path([u+5,164,u+11,156,u+17,164,u+11,172],'#d1a256');
   oval(u+11,164,3,4,'#33615b');
  }
  // The cut through the counter follows the three-tile walkable entrance.
  c.clearRect(112,138,96,54);
  // Cloth pennants lead the eye into the gap in the front counter.
  for(const u of [117,185]){
   path([u,88,u+18,88,u+18,112,u+9,121,u,112],'#235858',ink,1.5);
   path([u+3,102,u+9,94,u+15,102,u+9,110],'#f0bb63');
   oval(u+9,102,2,3,'#b24936');
  }
  for(const u of [106,208])box(u,135,7,48,wood,ink,2);
 // A wheel gable in the roof, spindle finials and a deep tiled return.
 for(const sign of [-1,1]){
  c.save();c.translate(160,0);c.scale(sign,1);
  path([102,4,160,74,153,75,95,6],'#623937',ink,2);
  path([99,6,154,72],'','#ffb070',2);
  for(let i=1;i<5;i++){
   const u=100+i*10.8,v=6+i*13;
   path([u-4,v+1,u+2,v-3],'','#51343a',2);
  }
  box(97,-8,9,18,wood,ink,3);box(96,-6,11,4,light,ink,2);
  oval(101.5,-10,6,7,ink);oval(101.5,-11,4.5,5.5,'#d8893c');oval(100,-13,2,2,'#ffda83');
  c.restore();
 }
 path([107,39,160,-4,218,41,203,52,116,51],'#4b302687');
 path([118,48,118,24,160,-11,202,24,202,48],'#573529',ink,2);
 path([122,47,122,27,160,-6,198,27,198,47],'#d59964');
 for(let i=-3;i<=3;i++){
  const u=160+i*10;
  path([u,Math.abs(i)*8+2,u,46],'','#9f5c3e',1.5);
 }
 path([106,33,160,-16,214,33],'','#342e32',10);
 path([106,32,160,-17,214,32],'','#853d37',6);
 path([106,30,160,-19,214,30],'','#fa9c63',2);
 oval(160,26,22,22,ink);oval(160,26,20,20,'#c17a49');oval(160,26,17,17,'#184548');
 for(let i=0;i<8;i++){
  c.save();c.translate(160,26);c.rotate(i*Math.PI/4);
  path([0,0,0,-16],'','#d89552',2);oval(0,-16,2,2,'#ffdd85');c.restore();
 }
 oval(160,26,7,7,ink);oval(160,26,5,5,'#f8c95d');oval(159,24,2,2,'#ffecab');
 // Dye herbs spill over the corners, clear of the central aisle.
 for(const side of [0,1]){
  c.save();c.translate(side?320:0,0);if(side)c.scale(-1,1);
  oval(42,181,39,6,'#38272161');
  box(16,158,53,23,'#6c4339',ink,5);
  for(let i=0;i<5;i++)box(18+i*10,160,8,19,i%2?'#a86644':'#bc8052');
  box(14,157,57,5,'#e0a15f',ink,2);box(17,174,51,4,'#47615d',ink);
  for(let i=0;i<16;i++){
   const x=16+i*3.4,y=152+Math.sin(i*7+side)*5;
   oval(x,y,7,10,'#304637',i);
   oval(x-1,y-2,5,8,i%2?'#62834b':'#4f7953',i);
   oval(x-2,y-4,2,4,'#a1ab54',i);
  }
  for(let i=0;i<5;i++){
    const x=16+i*12,y=149+Math.sin(i*3.6+side)*5;
    for(let k=0;k<5;k++)oval(x+Math.cos(k*1.257)*3,y+Math.sin(k*1.257)*3,2.7,2.7,side?'#f7aa61':'#ded1ed');
    oval(x,y,2.3,2.3,'#854031');
  }
  c.restore();
 }
 });
}

export function marketHall(scene:Phaser.Scene,x:number,y:number){
 const key=prepareHall(scene);
 if(!key)throw Error('Cannot create market-hall-v1');
 return scene.add.image(x-16,y-74,key).setOrigin(0).setScale(.5);
}

export function wildflowers(scene:Phaser.Scene,x:number,y:number,seed:number){
 return illustration(scene,'commons-blooms-'+seed,124,56,c=>{
  const {oval,path}=brushes(c);
  let state=seed+19;
  const random=()=>((state=state*16807%2147483647)/2147483647);
  for(let i=0;i<18;i++){
   const u=16+random()*92,v=21+random()*20;
   oval(u,v,12,6,'#596f454d');
  }
  for(let i=0;i<48;i++){
   const u=10+random()*104,v=20+i*.55;
   for(let j=-1;j<=1;j++)oval(u+j*3,v-3,2,4+random()*3,j===1?'#597d50':'#779148',j*.75);
   if(random()<.49)continue;
   const h=v-7-random()*8;
   path([u,v,u+1,h],'','#436448',1.3);
   const color=['#ffdfa1','#f3a044','#d5796c','#fff2ce'][(i+seed)%4];
   for(let j=0;j<5;j++)oval(u+1+Math.sin(j*1.257)*2,h+Math.cos(j*1.257)*2,1.6,1.6,color);
   oval(u+1,h,1.5,1.5,'#a05a35');
  }
 }).setPosition(x-6,y-10).setDepth(-989);
}

// Persistent floor and counter. Never fade the exit with the roof.
export function prepareInside(scene:Phaser.Scene){
 return prepare(scene,'market-inside-v1',320,192,c=>{
  const {box,oval,path}=brushes(c);
  const ink='#382c30',oak='#975836',brass='#f8c675';
  box(16,40,288,134,'#563736',ink,5);
  for(let i=0;i<11;i++){
   const v=65+10*i;
   box(19,v,282,9,i%2?'#bd8352':'#b67b51');
   box(20,v,280,1,'#e3ac68');
   for(let j=0;j<3;j++)box(43+j*90+(i%2)*40,v,2,9,'#79503d');
  }
  box(114,86,92,86,'#285352',ink,4);box(119,91,82,76,'#427472',brass,3);
  for(const v of [108,136,156])path([151,v,160,v-7,169,v,160,v+7],brass);
  // Make the unwalkable wings read as shelves. Leave the aisle clear.
  const dyes=['#c95242','#cc8d41','#55827a','#7e5267'];
  for(const u of [18,273]){
   box(u,41,29,128,oak,ink,3);
   for(let k=0;k<4;k++){
    const v=45+k*30;
    box(u+2,v,25,24,'#543039',ink,2);
    for(let i=0;i<3;i++){
     const a=u+9+i%2*11,b=v+7+Math.floor(i/2)*9;
     oval(a,b,6,6,ink);oval(a,b,5,5,dyes[(k+i)%4]);
     path([a-4,b,a-1,b-3,a+3,b-3],'','#ffdfa78a',1.6);
     oval(a,b,2,2,'#53312e');
    }
    box(u+2,v+25,25,2,brass);
   }
  }
  for(const u of [47,208]){
   box(u,142,65,32,oak,ink,2);box(u,142,65,7,'#dfa264',ink,2);
   for(let i=0;i<4;i++)box(u+5+i*15,151,12,20,'#733e32');
   box(u+10,140,45,30,'#254d51',ink,1);
   for(const v of [144,164])box(u+11,v,43,2,brass);
   for(const a of [u+20,u+32,u+44])path([a-5,155,a,149,a+5,155,a,161],brass);
   for(let i=0;i<11;i++)box(u+11+i*4,170,2,4,'#f2d099');
  }
  box(45,19,230,58,'#493139',ink,5);
  for(let i=0;i<14;i++)box(48+i*16,22,14,36,i%2?'#653e36':'#6d4339');
  box(42,15,236,8,oak,ink,3);box(44,16,231,2,brass);
  for(const u of [111,188]){
   box(u,23,23,32,'#452e31',ink,2);
   for(const dx of [3,13])for(const dy of [3,16])box(u+dx,23+dy,8,11,'#ffcd71');
   glow(c,u+12,39,36);
  }
  box(45,54,232,6,oak,ink,2);
  // Rolled cloth, a winding spindle and a freshly cut bolt.
  for(let j=0;j<4;j++){
   const u=218+j*12;
   box(u,30+j*3,12,29-j*3,dyes[j],ink,3);
   box(u+2,33+j*3,2,15-j*3,'#fff3ba73');
   box(u,49,12,4,'#ffda91');
  }
  for(const u of [249,265]){
   box(u-7,56,13,5,oak,ink,2);box(u-2,32,4,26,brass,ink,2);
   for(let i=0;i<6;i++)box(u-6,39+i*3,12,3,i%2?'#4e9387':'#397268');
  }
  // Nell's spectacles, scarf knot and measuring tape.
  box(145,47,30,24,'#327471',ink,7);
  for(const u of [151,166])box(u,48,4,16,brass,ink,1);
  oval(160,35,15,17,ink);oval(160,36,12,14,'#d99966');
  for(const u of [154,166]){
   oval(u,36,6,5,ink);oval(u,36,4.8,3.8,'#f6c286');
   oval(u,36,1.4,2.4,ink);oval(u-2,34,1.5,.9,'#fff6c6');
   oval(u,42,2.7,1.3,'#b45949');
  }
  path([157,44,160,45,163,43],'',ink,1.4);
  oval(160,25,16,10,ink);oval(160,25,14,9,'#ae453a');
  oval(172,19,6,5,ink);oval(172,19,5,4,'#ce5538');
  box(145,25,30,5,'#db7445',ink,2);
  for(const u of [149,156,163,170])oval(u,27,1.2,1.2,brass);
  box(45,67,230,13,oak,ink,3);box(44,64,232,7,'#edb46b',ink,2);
  box(47,65,226,1,'#ffe5a0');
  for(const u of [148,172])oval(u,64,5,4,'#e6ab79');
  sampleLoom(c,46,16);
  for(let i=0;i<3;i++){
   box(202+i*2,65-i*5,39-i*2,6,dyes[i],ink,3);
   box(209+i*2,66-i*5,3,4,brass);
  }
 });
}

export function marketInside(scene:Phaser.Scene,x:number,y:number){
 const key=prepareInside(scene);
 if(!key)throw Error('Cannot create market-inside-v1');
 return scene.add.image(x-16,y-46,key).setOrigin(0).setScale(.5);
}

// The two award cloths are a local view of existing fine-weave marks.
// Both are attached to the roof and leave with the cutaway.
export function guildCloths(scene:Phaser.Scene){
 return illustration(scene,'market-fine-cloth',320,220,c=>{
  c.translate(0,28);
  const {path,oval,box}=brushes(c);
  for(const u of [71,249]){
   c.save();c.translate(u,23);
   const ink='#3f3036';
   path([-17,3,20,3,20,36,13,54,3,47,-8,54,-15,38],'#1d22245e');
   path([-17,0,17,0,17,32,10,48,0,42,-10,48,-17,32],'#163c45',ink,2);
   path([-14,3,14,3,14,31,9,43,0,38,-9,43,-14,31],'#22635c','#ffd276',1.5);
   for(const d of [-1,1]){
    path([0,6,11*d,19,0,34],'','#f8ca66',2);
    path([0,10,7*d,19,0,29],'','#85ded0',2);
    oval(d*10,47,2.5,3,'#ffc859');
   }
   path([0,11,4,19,0,26,-4,19],'#eab34b',ink);
   oval(-1,17,1.7,2,'#fff6bf');
   box(-20,-2,40,5,'#ffcd74',ink,2);
   c.restore();
  }
  // A closer pair at the door is readable on short screens where the
  // ridge rises above the camera. Keep the entrance itself clear.
  for(const x of [91,229]){
   path([x-9,145,x+9,145,x+9,165,x,175,x-9,165],'#13454b','#ffd582',1.4);
   path([x,149,x+6,159,x,169,x-6,159],'#7bd5b2','#e7bb6d');
   oval(x,159,2,4,'#285361');
  }
  // A spool and crossed shuttles over the wheel.
  oval(160,26,14,14,'#214645');
  for(const dir of [-1,1]){
   c.save();c.translate(160,26);c.rotate(dir*.79);
   path([0,-15,3,0,0,15,-3,0],'#f9ca63','#604137',1);
   c.restore();
  }
  box(154,19,12,14,'#65d3b2','#503035',2);
  for(const y of [17,32])box(152,y,16,4,'#ffce69','#553630',2);
  for(let i=0;i<3;i++)path([156,24+i*3,164,21+i*3],'','#d7ffb9',1.4);
 });
}
