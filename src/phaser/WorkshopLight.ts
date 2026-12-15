import {millGarden,gardenPlate,gardenLights,nightLamp,floorLight} from '../art/joinery-garden.ts';
import type Phaser from 'phaser';
import type {TownClimate} from '../game/town-climate.ts';

// One resumable canvas per game. The street never displays an unfinished
// texture. A direct arrival (save reload or fast crossing) drains the same job.
type GardenDraft={expiry:number;canvas:HTMLCanvasElement;paint:ReturnType<typeof millGarden>};
const drafts=new WeakMap<Phaser.Textures.TextureManager,GardenDraft>();
const gardenKey='joinery-garden';
export function prepareGarden(scene:Phaser.Scene,budgetMs:number){
 const manager=scene.textures;
 if(manager.exists(gardenKey))return;
 const deadline=performance.now()+budgetMs;
 let draft=drafts.get(manager);
 if(!draft){
  const canvas=document.createElement('canvas');
  canvas.width=gardenPlate.width;canvas.height=gardenPlate.height;
  const brush=canvas.getContext('2d',{willReadFrequently:true});
  if(!brush)return;
  // Keep the draft through a quick reversal, then let the browser reclaim
  // its 1664 × 1088 backing store if the player has gone elsewhere.
  const expiry=window.setTimeout(()=>drafts.delete(manager),12_000);
  draft={canvas,expiry,paint:millGarden(brush)};
  drafts.set(manager,draft);
 }
 while(budgetMs===Infinity||performance.now()<deadline){
  if(draft.paint.next().done){
   window.clearTimeout(draft.expiry);
   drafts.delete(manager);
   manager.addCanvas(gardenKey,draft.canvas);
   return;
  }
 }
}

// The joinery-room floor includes a daylight view, three shafts of sun
// and two fixed sconces. Keep the changing sky underneath movable objects.
export class WorkshopLight{
 private current:Phaser.GameObjects.Graphics;
 private elapsed=0;
 private tick=-1;
 private twilight:Phaser.GameObjects.Container;
 private ink:Phaser.GameObjects.Graphics;
 private backdrop:Phaser.GameObjects.Graphics;
 private stars:Phaser.GameObjects.Graphics;
 private shade=-1;
 private weather?:TownClimate['weather'];
 constructor(scene:Phaser.Scene){
  // Keep the spaces outside the playable floor quiet on wide screens.
  // This layer sits behind the floor and cannot cover a walkable tile.
  this.backdrop=scene.add.graphics().setDepth(-1001);
  const stars=this.stars=scene.add.graphics().setDepth(-1000.5);
  for(let i=0;i<96;i++){
   const x=-1100+(i*307)%2790,y=-180+(i*113)%290;
   stars.fillStyle(0xffedbd,.18+.075*(i%4)).fillCircle(x,y,i%5===0?1.6:1);
  }
  const key=gardenKey;
  prepareGarden(scene,Infinity);
  if(scene.textures.exists(key))scene.add.image(gardenPlate.left,gardenPlate.top,key).setOrigin(0).setDepth(-1000.4);
  if(!scene.textures.exists('joinery-glow')){
   const t=scene.textures.createCanvas('joinery-glow',128,128);
   if(t){nightLamp(t.context);t.refresh();}
  }
  this.current=scene.add.graphics().setDepth(-1000.3);
  const shade=scene.add.rectangle(288,256,8192,8192,0x11203e,.62);
  this.twilight=scene.add.container(0,0,[shade,...gardenLights.map(([x,y])=>scene.add.image(x,y-34,'joinery-glow'))]).setDepth(-1000.2);
  if(!scene.textures.exists('joinery-shade')){
   const t=scene.textures.createCanvas('joinery-shade',576,512);
   if(t){floorLight(t.context);t.refresh();}
  }
  if(scene.textures.exists('joinery-shade'))scene.add.image(0,0,'joinery-shade').setOrigin(0).setDepth(-999.7);
  this.ink=scene.add.graphics().setDepth(-999);
 }
 motion(delta:number,enabled:boolean){
  if(enabled)this.elapsed+=Math.max(0,Math.min(64,delta));
  const tick=enabled?Math.floor(this.elapsed/110):-1;
  if(tick===this.tick)return;
  this.tick=tick;
  const g=this.current.clear();
  if(!enabled)return;
  // Keep the bridge, dry path and all floor positions clear of ripples.
  for(const [i,[x,y]] of [[-264,15],[-304,67],[-305,93],[-201,309],[-228,347],[-265,404],[-287,493],[-279,554]].entries()){
   const t=(tick+13*i)%48/48;
   const a=Math.sin(t*Math.PI);
   g.lineStyle(1.4,0xc5f1df,.63*a).strokeEllipse(x+Math.sin(6*t)*3,y+10*t,6+28*t,2+10*t);
   g.fillStyle(0xfff1c4,.66*a).fillEllipse(x-8*t,y-2+6*t,4,1.5);
  }
  if(this.shade<18)return;
  for(let i=0;i<18;i++){
   const x=i%2?-86-(i*27)%62:634+(i*31)%93;
   const u=x+19*Math.sin(tick*.08+i),v=65+(i*113)%415+11*Math.cos(tick*.13+i*.4);
   const light=(.55+.43*Math.cos(i+tick*.17))*this.shade/64;
   g.fillStyle(0xfce875,.18*light).fillCircle(u,v,6);
   g.fillStyle(0xfff796,light).fillCircle(u,v,1.8);
  }
 }
 private forest(strength:number){
  // Blend the palette once per change, not each overlapping branch.
  // Otherwise the layers show through each other at dusk.
  const step=Math.round(strength*64);
  if(this.shade===step)return;
  this.shade=step;
  const trees=this.backdrop.clear();

  const mix=(tone:number)=>{
   let result=0;
   for(const shift of [0,8,16]){
    const day=(0x28483e>>shift)&255,night=(tone>>shift)&255;
    result|=Math.round(day+(night-day)*step/64)<<shift;
   }
   return result;
  };
  trees.fillStyle(mix(0x23364a)).fillRect(-4096,-4096,8192,8192);
  for(let row=0;row<3;row++){
   const tone=[0x2e4656,0x233c48,0x172f38][row];
   trees.fillStyle(mix(tone));
   trees.fillRect(-2020,455+row*106,4650,4096);
   for(let i=-26;i<=26;i++){
    const x=288+84*i+19*row;
    const y=200+106*row+Math.sin(i*2.3+row)*33+Math.sin(i*.58)*55;
    trees.fillTriangle(x,y+106,x-162,y+460,x+162,y+460);
    for(let branch=0;branch<4;branch++){
     const w=20+branch*12+5*Math.sin(i),top=y+branch*33;
     trees.fillTriangle(x+Math.sin(i*13)*4,top,x-w,top+71,x+w,top+74);
    }
   }
  }
  for(let i=5;i>0;i--)trees.fillStyle(0x0d1825,.1*strength).fillRoundedRect(15-i*4,21-i*3,546+i*8,479+i*8,12+i*4);
 }
 update({weather,lampStrength}:TownClimate){
  const g=this.ink;
  this.forest(lampStrength);
  this.twilight.setAlpha(lampStrength);
  this.stars.setAlpha(weather==='clear'?lampStrength:0);
  g.setAlpha(lampStrength);
  if(!lampStrength||this.weather===weather)return;
  this.weather=weather;
  const clear=weather==='clear';
  g.clear();
  g.fillStyle(0x172347,.32).fillRoundedRect(16,18,544,477,10);
  // Cool the three strips of baked sunlight. Taper the wash before the rug.
  for(const x of [248,276,304]){
   for(let band=0;band<12;band++){
    const a=band/12,b=(band+1)/12;
    g.fillStyle(0x729ad0,.35*(1-a)).beginPath().moveTo(x+45*a,92+161*a)
     .lineTo(x+22+57*a,92+161*a).lineTo(x+22+57*b,92+161*b)
     .lineTo(x+45*b,92+161*b).closePath().fillPath();
   }
  }
  g.fillStyle(0x172746).fillRect(248,34,80,44);
  for(let i=0;i<15;i++)g.fillStyle(0x76b9bc,.026).fillRect(248,38+i*2,80,40-i*2);
  if(clear){
   for(const [x,y] of [[253,46],[264,39],[281,49],[295,42],[307,47],[324,39]]){
    g.fillStyle(0xffefd0).fillRect(x,y,2,2);
   }
   g.fillStyle(0xffebad).fillCircle(285,43,7);
   g.fillStyle(0x192e4c).fillCircle(288,41,6);
  }else{
   for(const [x,y] of [[264,44],[280,40],[302,46],[318,43]]){
    g.fillStyle(0x8094aa,.54).fillEllipse(x,y,20,7);
   }
  }
  for(const [x,y,r] of [[260,55,12],[278,51,16],[302,56,13],[314,53,14]]){
   g.fillStyle(0x37566b).fillTriangle(x-r,72,x,y,x+r,72);
  }
  g.fillStyle(0x193643).fillRect(248,69,80,9);
  for(const [x,y] of [[255,56],[265,63],[311,58],[320,55]]){
   g.fillTriangle(x-7,73,x,y,x+7,73);
  }
  if(weather==='drizzle'){
   g.lineStyle(1,0xd6f4ff,.73);
   for(let i=0;i<14;i++){
    const x=252+i*5.5,y=36+(i*13)%32;
    g.lineBetween(x,y,x-2,y+5);
   }
  }
  g.fillStyle(0x513b34).fillRect(272,34,4,44).fillRect(300,34,4,44).fillRect(248,52,80,4);
  for(const x of [75,489]){
   for(let r=40;r>=8;r-=4)g.fillStyle(0xffbf52,.055).fillCircle(x,52,r);
   g.fillStyle(0xfff4b5).fillRoundedRect(x-4,46,8,12,2);
  }
 }
}
