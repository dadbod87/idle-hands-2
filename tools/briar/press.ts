// A visit-local souvenir. Only the Phaser clearing canvas is drawn on the
// card. No DOM screenshot, player identifier, storage or network request.
export function paperWindow(width:number,height:number){
 const scale=Math.min(width/448,height/464);
 return {x:(width-448*scale)/2,y:(height-464*scale)/2,w:448*scale,h:464*scale};
}

export function verdict(summary:string){
 if(summary.startsWith('Acorn audit'))return 'All figures verified by a squirrel in a waistcoat.';
 if(summary.startsWith('Paw shuffle'))return 'He shuffled twice and still drew the short paw.';
 if(summary.includes('scratch'))return 'The scratches were present when we rented it.';
 if(summary.startsWith('Mossward'))return 'The hedge has requested a desk job.';
 if(summary.startsWith('Final'))return 'The court is out of appeals. And chairs.';
 if(summary.startsWith('Appeal'))return 'Overruled. Please return the gavel.';
 return 'No bears were consulted in this ruling.';
}

export function pullPrint(scene:HTMLCanvasElement,summary:string,health:number,circuit:string){
 const paper=document.createElement('canvas');
 paper.width=960;paper.height=1280;
 const pen=paper.getContext('2d');
 if(!pen||!scene.width||!scene.height)return;
 const ink='#163e36',gold='#deb060',cream='#fff0c9';
 const block=(x:number,y:number,w:number,h:number,color:string)=>{
  pen.fillStyle=color;pen.fillRect(x,y,w,h);
 };
 const line=(text:string,x:number,y:number,font:string,color:string,width=860)=>{
  pen.fillStyle=color;pen.font=font;pen.fillText(text,x,y,width);
 };
 block(0,0,960,1280,ink);
 block(14,14,932,1252,gold);
 block(18,18,924,1244,ink);
 block(27,27,906,1226,cream);
 pen.textAlign='center';
 line('I D L E   H A N D S   2     /     I N K W O O D   P R E S S',480,72,'bold 22px sans-serif',ink);
 line('Briar Hollow',480,148,'bold 78px Georgia, serif',ink);
 block(70,176,820,849,ink);
 const {x,y,w,h}=paperWindow(scene.width,scene.height);
 pen.drawImage(scene,x,y,w,h,76,182,808,837);
 block(70,1025,820,6,gold);
 // Wax paw and its two folded tails.
 pen.save();pen.translate(820,977);pen.rotate(.19);
 for(const side of [-1,1]){
  pen.save();pen.scale(side,1);pen.fillStyle='#973f2e';
  pen.beginPath();pen.moveTo(2,34);pen.lineTo(47,28);pen.lineTo(57,107);
  pen.lineTo(31,90);pen.lineTo(9,110);pen.fill();pen.restore();
 }
 const oval=(a:number,b:number,r:number,h:number,color:string)=>{
  pen.fillStyle=color;pen.beginPath();pen.ellipse(a,b,r,h,0,0,Math.PI*2);pen.fill();
 };
 oval(0,4,65,65,'#612c24');oval(0,0,65,65,'#bc5031');
 oval(0,0,55,55,gold);oval(0,0,51,51,'#933421');
 if(summary.startsWith('Acorn audit')){
  oval(0,7,20,26,gold);
  block(-3,-34,7,14,cream);
  oval(0,-13,26,11,cream);
  oval(-9,9,3,8,cream);
 }else{
 oval(0,15,24,17,cream);
 for(const i of [-3,-1,1,3])oval(i*9,Math.abs(i)*6-31,7,10,cream);
 }
 pen.restore();
 line(summary,480,1102,'bold 48px Georgia, serif',ink,760);
 line(verdict(summary),480,1158,'italic 33px Georgia, serif',ink,818);
 block(76,1186,808,2,'#c69a53');
 line((circuit?circuit+'   /   ':'')+health+' HP LEFT     •     CERTIFIED BY PIP',480,1228,'bold 23px sans-serif',ink);
 return paper.toDataURL('image/png');
}

export class WoodlandPress{
 private last='';
 get ready(){return !!this.last;}
 keep(scene:HTMLCanvasElement,summary:string,health:number,circuit:string){
  const png=pullPrint(scene,summary,health,circuit);
  if(!png)return;
  this.last=png;
  const image=document.getElementById('souvenir') as HTMLImageElement;
  image.src=png;
  image.alt='Briar Hollow · '+summary+' · '+(circuit?circuit+' · ':'')+health+' HP left. '+verdict(summary);
  const save=document.getElementById('keepPrint') as HTMLAnchorElement;
  save.href=png;
  document.getElementById('press')!.hidden=false;
 }
}
