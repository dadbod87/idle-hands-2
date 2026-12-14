// Shared illustration for the signpost and Pip's paper receipt. 112 × 90.
export function inkwoodNest(c:CanvasRenderingContext2D,lined:boolean){
 const ink='#373c32';
 function path(d:string,color:string,stroke=ink,width=2){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
 }
 function oval(x:number,y:number,w:number,h:number,color:string){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 oval(56,78,40,6,'#382c2250');
 path('M15 52Q43 35 98 51Q90 85 50 80Q23 80 15 52Z','#825736');
 oval(56,53,39,10,'#452e27');
 path('M11 54Q57 74 100 52M18 51Q55 27 97 54','','#b88848',4);
 // The eggs sit inside the basket. The wool catches on the lip.
 for(const [x,y,a] of [[43,51,-.35],[60,49,.15],[76,52,.48]]){
  c.save();c.translate(x,y);c.rotate(a);
  path('M0 -11C9 -10 12 11 0 11C-12 11 -9 -10 0 -11Z','#92c9b7');
  oval(-2,-3,4,6,'#ddf1d6');oval(-4,-4,1,1,'#93624b');oval(3,3,1.5,1,'#926449');
  c.restore();
 }
 path('M14 54Q52 67 97 54Q82 86 37 75Z','#aa7441');
 for(const d of ['M12 58L47 69L97 60','M25 68L64 76L92 66','M38 73L69 67L86 68','M29 59L62 68L97 58']){
  path(d,'','#583929',4);path(d,'','#e3ae5e',1.7);
 }
 if(lined){
  path('M13 52Q50 65 98 51L97 59Q57 74 13 60Z','#be5641');
  path('M17 56L24 61L31 59L37 63L45 60L53 64L60 61L69 63L76 58L84 60L93 55','','#ffe4a5',2);
  path('M74 64Q77 71 70 79Q87 79 88 61Z','#b44639');
  path('M74 75L82 72','','#ffd279',2.5);
 }
 // Short cocked tail, dark eye stripe, chest and folded wing.
 path('M18 42L3 15L13 18L22 33Q26 15 41 18Q49 2 64 10Q74 15 70 28Q62 47 48 52Q29 56 18 42Z','#a45d36');
 path('M68 18L83 22L70 25Z','#e7ac55');
 path('M29 42Q42 33 49 24Q55 28 69 25Q58 47 45 49Q37 50 29 42Z','#f9d89c','');
 path('M27 25Q43 15 51 29Q44 46 16 39Z','#895034');
 path('M26 30Q34 23 42 25M22 36L37 33M46 18Q55 11 65 16','','#efb869',2.6);
 oval(60,20,5,5,ink);oval(61,18.5,1.7,1.7,'#fffceb');
 path('M30 48L27 55L32 55M37 50L35 57L40 57','',ink,2);
 c.restore();
}
