import {chartLabels} from './chart-label.ts';
import type {Facing} from '../art/kit.ts';
import {surveyBook,type SurveyPin} from './survey-book.ts';
import {chartRoute,destinations,markedStop} from '../game/atlas-route.ts';
import {COMMONS_PATHS,COMMONS_PONDS,COMMONS_TREES} from '../game/town-expansion.ts';
import type {Point} from '../game/world.ts';

export function townChart(marks:Set<string>,point:Point|undefined,walk:(id:string)=>void,pin?:SurveyPin,heading?:Facing){
 const group=document.createElement('section');
 const viewport=document.createElement('div');
 viewport.style.cssText='overflow:auto;overflow-anchor:none;scroll-margin-top:72px;max-height:45vh;border:2px solid #a78550;border-radius:10px;margin:10px auto;max-width:520px';
 const canvas=document.createElement('canvas');
 canvas.width=768;canvas.height=576;canvas.style.cssText='display:block;width:100%;max-width:none;touch-action:pan-x pan-y';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Charted destination');
 select.style.cssText='display:block;width:100%;min-height:44px;font:inherit;padding:6px';
 select.add(new Option('Choose a discovered place',''));
 const stops=destinations(marks);
 for(const s of stops)select.add(new Option(s.name,s.id));
 const zoom=document.createElement('button'),go=document.createElement('button');
 for(const b of [zoom,go]){b.type='button';b.style.cssText='margin:4px 4px 0 0;min-height:44px;white-space:normal';}
 const caption=document.createElement('p');caption.setAttribute('role','status');
 viewport.append(canvas);group.append(viewport,select,zoom,go,caption);
 zoom.textContent='Zoom in';
 let expanded=false,sector:number|undefined;
 const book=surveyBook(marks,point,id=>{
  sector=id;
  if(id!==undefined)select.value='';
  paint();if(expanded)center();
 },pin);
 group.append(book);
 function center(){
  const target=sector!==undefined?{x:sector%16*8+4,y:Math.floor(sector/16)*8+4}:stops.find(s=>s.id===select.value)?.point??point??{x:64,y:48};
  viewport.scrollLeft=target.x/128*canvas.clientWidth-viewport.clientWidth/2;
  viewport.scrollTop=target.y/96*canvas.clientHeight-viewport.clientHeight/2;
 }
 // Narration and the dialog scrollbar can both resize the chart after a
 // selection. Follow those layout changes, without fighting manual pans.
 const layout=new ResizeObserver(()=>{
  if(!group.isConnected){layout.disconnect();return;}
  if(expanded)center();
 });
 layout.observe(viewport);
 zoom.onclick=()=>{
  expanded=!expanded;
  canvas.style.width=expanded?'220%':'100%';
  zoom.textContent=expanded?'Zoom out':'Zoom in';
  viewport.scrollIntoView({block:'nearest'});
  requestAnimationFrame(center);
 };
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect();
  const id=markedStop(marks,{x:128*(e.clientX-r.left)/r.width,y:96*(e.clientY-r.top)/r.height},Math.max(2,128*16/r.width));
  if(id){book.open=false;sector=undefined;select.value=id;paint();}
 };
 select.onchange=()=>{book.open=false;sector=undefined;paint();center();};
 go.onclick=()=>{if(select.value)walk(select.value);};
 function paint(){
 const route=chartRoute(marks,point,select.value);
 const chosen=stops.find(s=>s.id===select.value);
 go.hidden=!chosen;
 go.disabled=!!point&&!route;
 go.textContent='Guide me to '+(chosen?.name??'');
 caption.textContent=sector!==undefined?'The outlined sector is still uncharted. Walk toward it to reveal the land.':!chosen?'Gold squares mark familiar places. Tap a square or choose a destination above.':
  route?'Dotted line to '+chosen.name+' · Hidden stretches stay dark. Move manually to cancel the walk.':
  point?'No clear route from here. Step onto open ground and try again.':'Return to Ledgerwick to preview this route.';
 const g=canvas.getContext('2d')!;
 g.setTransform(6,0,0,6,0,0);g.fillStyle='#182e37';g.fillRect(0,0,128,96);
 g.strokeStyle='#415156';g.lineWidth=.15;g.beginPath();
 for(let i=0;i<192;i++){
  const x=i%16*8,y=Math.floor(i/16)*8;
  g.strokeRect(x,y,8,8);if(marks.has(String(i)))g.rect(x,y,8,8);
 }
 g.save();g.clip();g.fillStyle='#88ae79';g.fillRect(0,0,128,96);
 g.fillStyle='#debe82';for(const rect of COMMONS_PATHS)g.fillRect(rect[0],rect[1],rect[2],rect[3]);
 g.fillStyle='#478c9b';for(const rect of COMMONS_PONDS)g.fillRect(rect[0],rect[1],rect[2],rect[3]);
 g.fillStyle='#355f4c';for(const p of COMMONS_TREES){g.beginPath();g.arc(p.x,p.y,.9,0,Math.PI*2);g.fill();}
 if(route&&point){
  g.beginPath();g.moveTo(point.x,point.y);
  for(const p of route.path)g.lineTo(p.x,p.y);
  g.strokeStyle='#163b44';g.lineWidth=1.45;g.stroke();
  g.strokeStyle='#ffefb5';g.lineWidth=.8;g.setLineDash([1.5,1]);g.stroke();
 }
 g.restore();
 if(sector!==undefined){
  const x=sector%16*8,y=Math.floor(sector/16)*8;
  g.lineWidth=.7;g.strokeStyle='#ffdc7c';g.strokeRect(x+.4,y+.4,7.2,7.2);
  g.font='bold 3.4px Georgia';g.textAlign='center';g.fillStyle='#ffdc7c';
  g.fillText(String.fromCharCode(65+sector%16)+(1+Math.floor(sector/16)),x+4,y+5,6.8);
 }
 const labels=[];
 const place=chartLabels(point,sector);
 for(const stop of [...stops].sort((a,b)=>Number(b.id===select.value)-Number(a.id===select.value))){
  labels.push(stop.name);const {x,y}=stop.point;
  g.fillStyle='#263748';g.fillRect(x-1.1,y-1.1,2.2,2.2);
  g.fillStyle='#ffe69d';g.fillRect(x-.78,y-.78,1.56,1.56);
  if(stop.id===select.value){
   g.beginPath();g.arc(x,y,3.1,0,Math.PI*2);g.strokeStyle='#ffdf75';g.lineWidth=.85;g.stroke();
  }
  if(!stop.id.startsWith('commons-')&&stop.id!==select.value)continue;
  g.font='bold 3.2px Georgia';g.textAlign='center';g.strokeStyle='#162c33';g.lineWidth=1;
  const label=place(stop.point,g.measureText(stop.name).width);
  if(label){
   g.textBaseline='middle';
   g.strokeText(stop.name,label.x,label.y);g.fillText(stop.name,label.x,label.y);
   g.textBaseline='alphabetic';
  }
 }
 if(point){
  g.save();g.translate(point.x,point.y);
  g.fillStyle='#fff8dc';g.strokeStyle='#291d16';g.lineWidth=.7;g.lineJoin='round';
  if(heading){
   g.rotate(({north:0,east:1,south:2,west:3})[heading]*Math.PI/2);
   // The long point faces the same direction as the traveler sprite.
   g.beginPath();g.moveTo(0,-4);g.lineTo(2.7,2.6);g.lineTo(0,1.55);g.lineTo(-2.7,2.6);
   g.closePath();g.fill();g.stroke();
   g.fillStyle='#9d3522';g.beginPath();g.moveTo(0,-2.35);g.lineTo(1.35,1.25);g.lineTo(-1.35,1.25);g.fill();
  }else{
   g.beginPath();g.arc(0,0,1.7,0,Math.PI*2);g.fill();g.stroke();
  }
  g.restore();
 }
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',(point&&heading?'Facing '+heading+'. North is up. ':'')+'Discovered landmarks · '+(labels.join(', ')||'none yet'));
 }
 paint();
 return group;
}
