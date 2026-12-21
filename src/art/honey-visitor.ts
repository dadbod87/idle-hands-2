// Ink-and-gold plate for Jun's field notes. The same eyespots and split
// wings are visible on the little visitors beside the western sign.
export function honeyVisitor(c:CanvasRenderingContext2D){
 const ink='#402c29';
 c.save();
 c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
 function shape(path:string,color:string,line=ink){
  const p=new Path2D(path);c.fillStyle=color;c.fill(p);
  if(line){c.strokeStyle=line;c.stroke(p);}
 }
 function circle(x:number,y:number,r:number,color:string){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 circle(94,80,75,'#153936');circle(94,80,71,'#ecb45b');circle(94,80,68,'#225551');
 for(const [x,y] of [[46,44],[122,18],[171,92],[70,140],[21,109]]){
  circle(x,y,7,'#ffcb5233');circle(x,y,3,'#ffdb89');
 }
 c.translate(97,82);c.rotate(-.16);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  shape('M8 3 Q57 -4 49 36 Q38 61 12 37 L5 14Z','#cf5e31');
  shape('M9 1 Q21 -68 80 -46 Q97 -20 60 9 Q34 29 10 15Z','#e59433');
  shape('M19 -4 Q35 -49 74 -41 Q67 -8 19 3Z','#ffe187','');
  shape('M15 9 Q51 4 80 -26 Q50 16 15 12Z','#fff2c1','');
  circle(48,-21,11,ink);circle(48,-21,7,'#498d78');circle(46,-24,3,'#fff3c1');
  circle(32,29,8,ink);circle(32,29,4,'#fbd776');
  shape('M3 -12 Q5 -36 21 -48','transparent');circle(21,-48,4,ink);
  c.restore();
 }
 shape('M-10 -3 Q-16 35 0 43 Q16 35 10 -3Z','#ffd067');
 shape('M-8 15 L8 15 M-7 26 L7 26','transparent');
 circle(0,-8,17,ink);circle(0,-9,13,'#c97a39');
 for(const s of [-1,1]){circle(s*7,-10,5,ink);circle(s*7-1,-12,1.8,'#fff2c9');}
 c.restore();
}
