import type {Animal} from '../game/inkwood-wildlife.ts';

// The same die fits the bench, the paper doll and the walking pose.
export function burnishedMark(c:CanvasRenderingContext2D,id:Animal){
 c.save();
 c.lineCap='round';c.lineJoin='round';
 const brass=c.createLinearGradient(-36,-45,34,44);
 for(const [at,tone] of [[0,'#fff1b5'],[.36,'#fdd87a'],[.6,'#b87638'],[1,'#f3c56d']] as const)brass.addColorStop(at,tone);
 const disc=(x:number,y:number,r:number,ink:string|CanvasGradient)=>{
  c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 };
 disc(0,0,50,'#382627');disc(0,0,45,brass);disc(0,0,38,'#64412d');disc(0,0,35,'#133e3c');
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  disc(41*Math.cos(a),41*Math.sin(a),2.2,'#774321');
 }
 c.fillStyle=brass;c.strokeStyle=brass;
 if(id==='fox'){
  c.fill(new Path2D('M-22 15 Q-20 4 -9 -4 Q0 -12 9 -4 Q21 3 22 15 Q22 26 9 23 Q0 19 -9 23 Q-22 26 -22 15Z'));
  for(const side of [-1,1]){disc(9*side,-19,7,brass);disc(22*side,-8,6,brass);}
 }else if(id==='owl'){
  c.fill(new Path2D('M-15 15 Q-23 -18 22 -24 Q24 -9 16 -3 L9 -3 L13 1 Q2 17 -15 15'));
  c.lineWidth=6;c.beginPath();c.moveTo(-22,23);c.lineTo(-7,7);c.stroke();
  c.strokeStyle='#163b38';c.lineWidth=3;c.stroke(new Path2D('M-14 14 L14 -15 M-6 6 L-7 -7 M2 -2 L10 -2'));
 }else{
  c.lineWidth=8;
  c.stroke(new Path2D('M-20 20 H17 Q27 20 27 9 M-15 18 C-39 -3 -12 -37 11 -22 C34 -6 11 21 -4 10 C-18 0 -4 -14 5 -6'));
  disc(27,6,5,brass);
 }
 c.restore();
}

// Cache the three small badges so cloning a Bag tile retains its artwork.
const badges=new Map<Animal,string>();
export function badgeURL(id:Animal){
 const cached=badges.get(id);
 if(cached)return cached;
 const disc=document.createElement('canvas');disc.width=disc.height=100;
 const ctx=disc.getContext('2d')!;ctx.translate(50,50);burnishedMark(ctx,id);
 const uri=disc.toDataURL();badges.set(id,uri);return uri;
}
