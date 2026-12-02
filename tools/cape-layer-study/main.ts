import {FACINGS,type Facing} from '../../src/art/kit.ts';
import {KERCHIEF_OUTLINES,KERCHIEF_RIG_WIDTH} from '../../src/art/field-kerchief.ts';
import {RESIDENT_IDS,residentFrame,type ResidentId} from '../../src/art/variety.ts';
import {WORKSHOP_COAT_SHAPES} from '../../src/art/workshop-coat.ts';
import {CAPE_PALETTES,rainCapeShape,type CapeColor} from '../../src/design/rain-cape-study.ts';
import {armorArtName} from '../../src/game/field-appearance.ts';
import {WORKSHOP_COAT_PALETTES} from '../../src/game/workshop-coat.ts';

const NS='http://www.w3.org/2000/svg';
const ink='#283d37';
const inputs=document.querySelector<HTMLElement>('.controls')!;
const outfits=document.querySelector<HTMLElement>('.outfits')!;
const rigSelect=document.querySelector<HTMLSelectElement>('#rig')!;
const pose=document.querySelector<HTMLSelectElement>('#pose')!;
const dyes=document.querySelector<HTMLElement>('#dyes')!;
const ids=Object.keys(CAPE_PALETTES) as CapeColor[];
const hex=(color:number)=>'#'+color.toString(16).padStart(6,'0');
for(const id of RESIDENT_IDS)rigSelect.add(new Option(id[0].toUpperCase()+id.slice(1),id));
for(const key of ids){
 const label=document.createElement('label'),radio=document.createElement('input');
 radio.type='radio';radio.name='cape-dye';radio.value=key;radio.checked=key==='storm';
 label.append(radio,CAPE_PALETTES[key].name);
 dyes.append(label);
}
function svg<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string|number>={}){
 const result=document.createElementNS(NS,tag);
 for(const [key,value] of Object.entries(attrs))result.setAttribute(key,String(value));
 return result;
}
function image(href:string,width:number,x=0,y=0,height=80){
 return svg('image',{href,width,height,x,y});
}
function frame(href:string,sheetWidth:number,x:number){
 const crop=svg('svg',{width:64,height:80,viewBox:'0 0 64 80',overflow:'hidden'});
 crop.append(image(href,sheetWidth,x));
 return crop;
}
function outline(tag:'polygon'|'polyline',points:{x:number;y:number}[],fill:string,stroke:string,width=1.3){
 return svg(tag,{points:points.map(({x,y})=>x+','+y).join(' '),fill,stroke,'stroke-width':width,'stroke-linejoin':'round'});
}
function cut(path:string,color:string,edge=ink,width=1.4){
 return svg('path',{d:path,fill:color,stroke:edge,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
}
function renderOutfit(facing:Facing,rig:ResidentId,dye:CapeColor,worn:Set<string>){
 const art=svg('svg',{viewBox:'0 0 64 80',role:'img','aria-label':rig+' facing '+facing});
 const shoulders= 'translate(32 0) scale('+KERCHIEF_RIG_WIDTH[rig]+' 1) translate(-32 0)';
 const garment=(identity:string,shape?:string)=>{
  const group=svg('g',{transform:shoulders+(shape??'')});
  group.dataset.studyLayer=identity;
  return group;
 };
 const stride=pose.value==='walk'?3:0;
 const base=frame('/art/variety/resident-'+rig+'.svg',1792,-residentFrame(facing,stride)*64);
 base.dataset.studyLayer='resident';
 const cape=rainCapeShape(facing);
 const palette=CAPE_PALETTES[dye];
 const facingTransform=cape.mirror?' translate(64 0) scale(-1 1)':'';
 if(worn.has('cape')){
  const behind=garment('cape-back',facingTransform);
  behind.append(cut(cape.behind,palette.shade));
  if(facing!=='north')behind.append(cut(cape.fold,'none',palette.edge,1.1));
  art.append(behind);
 }
 art.append(base);
 if(worn.has('coat')){
  const layer=garment('coat'),shape=WORKSHOP_COAT_SHAPES[facing],colors=WORKSHOP_COAT_PALETTES.oxide;
  layer.append(outline('polygon',shape.cloth,hex(colors.cloth),ink),outline('polygon',shape.lapel,hex(colors.lapel),hex(colors.seam)));
  for(const seam of shape.seams)layer.append(outline('polyline',seam,'none',hex(colors.seam),1));
  art.append(layer);
 }
 if(worn.has('vest')){
  const layer=garment('vest');
  layer.append(frame('/art/pumpworks/'+armorArtName('riveted','brass',true)+'.svg',256,-FACINGS.indexOf(facing)*64));
  art.append(layer);
 }
 if(worn.has('cape')){
  const mantle=garment('cape-shoulder',facingTransform);
  mantle.append(cut(cape.mantle,palette.cloth));
  if(facing==='north')mantle.append(cut(cape.fold,'none',palette.edge,1.2));
  if(cape.clasp)mantle.append(svg('circle',{cx:cape.clasp[0],cy:cape.clasp[1],r:1.9,fill:'#ecc674',stroke:ink}));
  art.append(mantle);
 }
 if(worn.has('scarf')){
  const layer=garment('kerchief'),shape=KERCHIEF_OUTLINES.knot[facing];
  layer.append(outline('polygon',shape.cloth,'#c78265',ink,1.25),outline('polyline',shape.seam,'none','#fbdca5',1.05));
  art.append(layer);
 }
 if(pose.value==='tool'){
  const object=image('/art/pumpworks/sounding-rod.svg',24,facing==='west'?7:35,34,40);
  object.dataset.studyLayer='held-gear';
  art.append(object);
 }
 return art;
}
function paint(){
 const rig=RESIDENT_IDS.find(id=>id===rigSelect.value)??RESIDENT_IDS[0];
 const dye=ids.find(id=>dyes.querySelector<HTMLInputElement>('input:checked')?.value===id)??ids[0];
 const worn=new Set(Array.from(inputs.querySelectorAll<HTMLInputElement>('input[type=checkbox]:checked'),input=>input.value));
 outfits.replaceChildren(...FACINGS.map(facing=>{
  const figure=document.createElement('figure'),label=document.createElement('figcaption');
  figure.dataset.facing=facing;
  label.textContent={south:'Front',north:'Back',east:'Right',west:'Left'}[facing];
  figure.append(renderOutfit(facing,rig,dye,worn),label);
  return figure;
 }));
}
inputs.addEventListener('change',paint);
paint();
