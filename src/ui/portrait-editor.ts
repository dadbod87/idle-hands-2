import {FACINGS} from '../art/kit.ts';
import {residentFrame,type ResidentId} from '../art/variety.ts';
import {paintTravelerSheet,paintPortrait} from '../art/portrait.ts';
import {features,firstPortrait,portraitOptions,type Portrait} from '../game/portrait.ts';
import {isHeadwear} from '../art/headwear.ts';

const labels:Record<keyof Portrait,string>={
 skin:'Skin tone',shape:'Face shape',style:'Hair style',hair:'Hair color',eyes:'Eyes',
 expression:'Expression',beard:'Facial hair',beardColor:'Beard color',brows:'Eyebrows',detail:'Markings',
};
const turn=['Front','Right','Back','Left'];
export function portraitEditor(initial:Portrait|null,rig:()=>ResidentId,headwear:HTMLSelectElement){
 const root=document.createElement('details');
 root.className='portrait-editor';
 const title=document.createElement('summary');title.textContent='Face, hair & expression';root.append(title);
 const layout=document.createElement('div');layout.className='portrait-layout';root.append(layout);
 const stage=document.createElement('div');stage.className='portrait-stage';layout.append(stage);
 const picture=document.createElement('canvas');picture.width=680;picture.height=388;picture.setAttribute('role','img');
 const brush=picture.getContext('2d')!;
 const direction=document.createElement('div');direction.className='portrait-tools';
 const facing=document.createElement('span');facing.setAttribute('aria-live','polite');
 const note=document.createElement('p');note.textContent='A sitting at the Ledgerwick studio. No need to hold your breath.';
 stage.append(picture,direction,note);
 const tools=document.createElement('div');tools.className='portrait-tools';stage.append(tools);
 const selectors=document.createElement('div');selectors.className='portrait-selectors';layout.append(selectors);
 let draft=initial,angle=0;
 const history:(Portrait|null)[]=[];
 const fields=new Map<keyof Portrait,HTMLSelectElement>();
 const original=new Image(),hat=new Image();
 const sheet=document.createElement('canvas');
 sheet.width=3584;sheet.height=160;
 const ctx=sheet.getContext('2d')!;
 const button=(label:string,action:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b;
 };
 direction.append(button('↶',()=>{angle=(angle+3)%4;paint();}),facing,button('↷',()=>{angle=(angle+1)%4;paint();}));
 direction.firstElementChild!.setAttribute('aria-label','Turn left');
 direction.lastElementChild!.setAttribute('aria-label','Turn right');
 const undo=button('Undo',()=>{if(history.length){draft=history.pop()!;update();}});
 function change(next:Portrait|null){
  history.push(draft);if(history.length>32)history.shift();
  draft=next;update();
 }
 function roll(key:keyof Portrait,from:Portrait){
  const choices=Object.keys(portraitOptions[key]).filter(value=>value!==(from[key]??firstPortrait[key]));
  return {...from,[key]:choices[Math.floor(Math.random()*choices.length)]};
 }
 tools.append(button('Shuffle',()=>{
  let next=draft??firstPortrait;
  for(const key of features)next=roll(key,next);
  change(next);
 }),undo,button('Original',()=>change(null)));
 for(const key of features){
  const label=document.createElement('label');label.textContent=labels[key];
  const select=document.createElement('select');select.id='portrait-'+key;label.htmlFor=select.id;
  select.append(new Option('Original',''));
  for(const [value,text] of Object.entries(portraitOptions[key]))select.append(new Option(text,value));
  select.onchange=()=>change({...draft??firstPortrait,[key]:select.value});
  fields.set(key,select);
  const random=button('⚄',()=>change(roll(key,draft??firstPortrait)));
  random.setAttribute('aria-label','Randomize '+labels[key].toLowerCase());
  const row=document.createElement('div');row.append(label,select,random);selectors.append(row);
 }
 function paint(){
  if(!root.open)return;
  const dir=FACINGS[[0,2,1,3][angle]];
  facing.textContent=turn[angle];
  picture.setAttribute('aria-label',turn[angle]+' portrait and full figure · '+(draft?
   [portraitOptions.skin[draft.skin],portraitOptions.hair[draft.hair],portraitOptions.style[draft.style],portraitOptions.expression[draft.expression],
    portraitOptions.brows[draft.brows??'classic']+' brows',
    draft.beard==='none'?'Clean shaven':portraitOptions.beard[draft.beard]+' · '+portraitOptions.beardColor[draft.beardColor??'match']].join(', '):'Original look'));
  brush.clearRect(0,0,picture.width,picture.height);
  if(!original.complete||!original.naturalWidth)return;
  const frame=residentFrame(dir,0);
  brush.save();brush.scale(2,2);
  const sky=brush.createLinearGradient(0,0,0,194);sky.addColorStop(0,'#17423d');sky.addColorStop(1,'#47745d');
  brush.fillStyle=sky;brush.fillRect(0,0,340,194);
  brush.beginPath();brush.arc(95,94,81,0,Math.PI*2);brush.fillStyle='#ead09b';brush.fill();
  brush.strokeStyle='#ffefc2';brush.lineWidth=3;brush.stroke();
  brush.save();brush.clip();
  // Keep the knot and forked beard inside the same circular crop on every turn.
  brush.translate(-24,17);brush.scale(3.72,3.72);
  const draw=(body:boolean)=>{
   if(body)brush.drawImage(sheet,frame*128,0,128,160,0,0,64,80);
   if(isHeadwear(headwear.value)&&hat.complete&&hat.naturalWidth)brush.drawImage(hat,frame*64,0,64,80,0,0,64,80);
  };
  draw(true);
  if(draft){paintPortrait(brush,draft,dir);draw(false);}
  brush.restore();
  brush.translate(194,17);brush.scale(2,2);draw(true);brush.restore();
 }
 function bake(){
  if(!root.open||!original.complete||!original.naturalWidth)return;
  if(draft)paintTravelerSheet(ctx,original,rig(),draft,2);
  else{ctx.clearRect(0,0,sheet.width,sheet.height);ctx.drawImage(original,0,0,sheet.width,sheet.height);}
  paint();
 }
 function update(){
  undo.disabled=!history.length;
  for(const [key,select] of fields){
   select.options[0].disabled=!!draft;
   select.value=draft?(draft[key]??firstPortrait[key]):'';
  }
  note.textContent=draft?'Save changes below to wear this look. Your old jacket is relieved.':'Pick a feature to start a custom portrait. Original brings back the whole preset.';
  bake();
 }
 function refresh(){
  if(!root.open)return;
  const head=root.closest('dialog')?.querySelector('.dialog-head')?.getBoundingClientRect();
  root.style.setProperty('--portrait-top',(head?.height??80)+'px');
  original.src='/art/travelers/resident-'+rig()+'.svg';
  if(isHeadwear(headwear.value))hat.src='/art/headwear/'+headwear.value+'.svg';
  else hat.removeAttribute('src');
  update();
 }
 original.onload=bake;hat.onload=paint;
 root.ontoggle=()=>{
  refresh();
  if(root.open&&window.innerHeight>=560)root.scrollIntoView({block:'start'});
 };
 headwear.addEventListener('change',refresh);
 return {root,refresh,value:()=>draft};
}
