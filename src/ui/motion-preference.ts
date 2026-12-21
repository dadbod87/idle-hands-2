const key='ih2:reduce-motion';

export class MotionPreference extends EventTarget{
  optedIn=false;
  private system:Pick<MediaQueryList,'matches'|'addEventListener'>;
  private applied?:boolean;
  private apply:(reduced:boolean)=>void;
  constructor(system:Pick<MediaQueryList,'matches'|'addEventListener'>,saved:boolean,apply:(reduced:boolean)=>void){
    super();
    this.system=system;
    this.apply=apply;
    this.optedIn=saved;
    system.addEventListener('change',()=>this.sync());
    this.sync();
  }
  get matches(){return this.optedIn||this.system.matches;}
  private sync(){
    if(this.matches===this.applied)return;
    this.applied=this.matches;
    this.apply(this.matches);
    this.dispatchEvent(new Event('change'));
  }
  set(value:boolean){
    this.optedIn=value;
    this.sync();
  }
}
let preference:MotionPreference|undefined;
export function gameMotion(){
  if(preference)return preference;
  let saved=false;
  try{saved=localStorage.getItem(key)==='on';}catch{}
  preference=new MotionPreference(matchMedia('(prefers-reduced-motion: reduce)'),saved,reduced=>{
    document.documentElement.toggleAttribute('data-reduce-motion',reduced);
  });
  window.addEventListener('storage',event=>{
    if(event.key===key||event.key===null)preference?.set(event.newValue==='on');
  });
  return preference;
}
export function saveMotion(value:boolean){
  gameMotion().set(value);
  try{localStorage.setItem(key,value?'on':'off');}catch{}
}
