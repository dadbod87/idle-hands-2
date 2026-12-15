import {inkwoodNest} from '../art/inkwood-nest.ts';
import {readParcel,recordParcel,type ParcelMark} from '../game/unclaimed-parcel.ts';

type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;
 body:HTMLElement;
 open:(title:string)=>void;
 walk:(room:'square'|'trail',id:string)=>void;
 update:(open:boolean,seals:string[])=>void;
 receipt:(back:()=>void)=>void;
 chime:()=>void;
};
type Place='courier'|'bridge'|'journal'|'trailhead'|'lookout'|'old-sign';
const clues={
 trailhead:'A trail of sawdust ends at two cart ruts. A brass tag reads “Sent to Highways. Still employed.”',
 lookout:'The wren has drawn last spring’s nest. It sits between two arrows, one pointing each way.',
};
const error='The local post could not confirm this stamp. Check browser storage, then try again.';

function element<K extends keyof HTMLElementTagNameMap>(tag:K,text=''){
 const e=document.createElement(tag);e.textContent=text;return e;
}

export class UnclaimedParcel{
 constructor(private host:Host){this.refresh();}
 private refresh(){
  const marks=readParcel(this.host.storage);
  const seals:string[]=[];
  if(marks?.has('trailhead'))seals.push('trailhead');
  if(marks?.has('lookout'))seals.push('lookout');
  if(marks?.has('delivered'))seals.push('old-sign');
  this.host.update(!!marks?.has('pass'),seals);
 }
 private button(text:string,action:()=>void){
  const b=element('button',text);b.type='button';b.className='destination';b.onclick=action;
  this.host.body.append(b);
 }
 link(place:'courier'|'bridge'|'journal'){
  const found=readParcel(this.host.storage);
  this.button(found?.has('receipt')?'Inkwood · signed receipt':found?.has('pass')?'Inkwood · follow the parcel':'Inkwood · a parcel for a tree',()=>this.show(place));
 }
 show(place:Place){
  const {body,open,storage,walk}=this.host;
  const marks=readParcel(storage);
  open(marks?.has('receipt')?'Signed for in Inkwood':'The unclaimed parcel');
  const say=(text:string)=>body.append(element('p',text));
  if(!marks){say(error);return;}
  const status=element('p');status.setAttribute('role','status');
  const save=(mark:ParcelMark)=>{
   if(!recordParcel(storage,mark)){status.textContent=error;return false;}
   this.refresh();this.host.chime();return true;
  };
  const travel=(id:'lookout'|'trailhead'|'old-sign',label:string)=>this.button(label,()=>walk('trail',id));
  const pip=()=>this.button('Walk to Pip',()=>walk('square','courier'));
  if(marks?.has('delivered')||place==='old-sign'){
   const art=element('canvas');
   art.width=224;art.height=180;art.style.cssText='display:block;width:142px;max-width:100%;margin:4px auto';
   art.setAttribute('role','img');art.setAttribute('aria-label',marks?.has('delivered')?'A wren and three eggs snug in the red wool liner':'A wren guards three eggs in a bare twig nest');
   const brush=art.getContext('2d');
   if(brush){brush.scale(2,2);inkwoodNest(brush,marks.has('delivered'));body.append(art);}
  }else{
   const stamp=element('img');
   stamp.src=place==='trailhead'||place==='lookout'?'/art/trail/trail-landmark-'+place+'.svg':'/art/commission/pip-work-surface.svg';
   stamp.width=94;stamp.height=86;stamp.alt='';stamp.style.cssText='float:right;object-fit:contain;margin:0 0 6px 8px';
   body.append(stamp);
  }
  if(!marks.has('pass')){
   say('Pip turns a parcel over. “To the third pine past the bridge. Forwarding address, wherever they put me.”');
   say('Inside is a knitted nest liner. The wren would like it delivered before her eggs hatch.');
   say('The footbridge is repaired for the solo mail run. No materials, timer or shared bridge credit.');
   if(place==='courier'||place==='bridge'){
    say('Follow the cart tracks to the stump, or take the long path to the bird sign first.');
    this.button('Take the parcel · track the cart',()=>{if(save('pass'))walk('trail','trailhead');});
    this.button('Take the parcel · follow birdsong',()=>{if(save('pass'))walk('trail','lookout');});
   }else pip();
  }else if(marks.has('receipt')){
   say('INKWOOD POST  ·  SPECIAL DELIVERY');
   say('One nest liner. Delivered to the retired wayfinding post, formerly the third pine. Signed with two tiny feet.');
   say('Pip has filed this under “Branch transfers.”');
   this.host.receipt(()=>this.show(place));
   if(place==='old-sign'){
    say('Three warm eggs. Two tiny signatures. One outstanding invoice for yarn.');
    pip();
   }else travel('old-sign','Visit the nest');
  }else if(marks.has('delivered')){
   say('A wren tucks the liner under three speckled eggs. She steps in the ink and walks across your docket.');
   if(place==='courier'){
    say('“Two signatures,” says Pip. “That’s a first for a tree.”');
    this.button('Keep the signed receipt',()=>{if(save('receipt'))this.show(place);});
   }else pip();
  }else{
   if((place==='trailhead'||place==='lookout')&&!marks.has(place)){
    if(save(place))marks.add(place);
   }
   say('Find the third pine’s new address. The nest liner is still warm.');
   for(const id of ['trailhead','lookout'] as const){
    if(marks.has(id))say((id==='trailhead'?'Stump  ·  ':'Lookout  ·  ')+clues[id]);
    else travel(id,id==='trailhead'?'Check the inspection stump':'Look for the wren at the bird sign');
   }
   if(marks.has('trailhead')&&marks.has('lookout')){
    if(place==='old-sign'){
     say('Where does the parcel go?');
     this.button('Between the arrows',()=>{if(save('delivered'))this.show(place);});
     this.button('In the hollow at the roots',()=>{status.textContent='A vole hands it straight back. Check the wren’s drawing.';});
    }else travel('old-sign','Inspect the retired post');
   }
  }
  body.append(status);
 }
}
