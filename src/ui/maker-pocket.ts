import {isPocket,pocketNames,type Pocket} from '../game/maker-pocket.ts';

const key='ih2:solo-maker-pocket:v1';
export function readPocket():Pocket{
 try{
  const value=localStorage.getItem(key);
  return isPocket(value)?value:'plain';
 }catch{return 'plain'}
}
export function pocketPicker(repaint:()=>void){
 const root=document.createElement('details');
 root.className='maker-pocket';
 const title=document.createElement('summary');
 const note=document.createElement('p');
 note.textContent='Pin a route to your Journal. Switching is free. Jobs and supplies stay as they are.';
 const group=document.createElement('div');
 const status=document.createElement('div');
 status.setAttribute('role','status');
 function update(){
  const value=readPocket();
  title.textContent=value==='plain'?'Fit a maker’s pocket':pocketNames[value]+' · Change';
  for(const choice of Array.from(group.querySelectorAll('button')))
   choice.setAttribute('aria-pressed',String(choice.dataset.pocket===value));
 }
 for(const [id,name] of Object.entries(pocketNames)){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;button.dataset.pocket=id;
  button.onclick=()=>{
   try{
    localStorage.setItem(key,id);
    status.textContent=id==='plain'?'Journal shortcut removed.':'Fitted. Your route is in the Journal.';
    update();repaint();
   }catch{status.textContent='Could not save this choice in this browser.'}
  };
  group.append(button);
 }
 root.append(title,note,group,status);
 update();
 root.addEventListener('toggle',update);
 return root;
}
export function drawPocket(avatar:SVGSVGElement,kind:Pocket){
 if(kind==='plain')return;
 const satchel=document.createElementNS('http://www.w3.org/2000/svg','g');
 satchel.setAttribute('aria-hidden','true');
 satchel.dataset.wornPocket=kind;
 satchel.setAttribute('transform','translate(35 46)');
 satchel.innerHTML='<path d="M0 0h12v11l-6 2-6-2Z" fill="#975f36" stroke="#392e29" stroke-width="1.6"/>'+
  '<path d="M0 0h12v4L6 6 0 4Z" fill="#edb461" stroke="#392e29"/>'+
  (kind==='garden'?'<path d="M6 9Q-2 7 3 1Q9 3 6 9Q6 1 11 1Q13 7 6 9" fill="#a1d26e" stroke="#304727"/>':
  '<path d="M3 2h7v3H6v6H3Z" fill="#ffdd83" stroke="#4e3522"/>');
 avatar.append(satchel);
}
