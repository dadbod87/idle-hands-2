import {boundInk} from './StreetDetail.ts';
import type Phaser from 'phaser';

/** Follow only nearby landmarks and leave room for the earned wax seal. */
export function fitTrailSign(x:number,width:number,left:number,right:number,seal:boolean,limit=Infinity){
  const low=Math.ceil(left+width/2+6),high=Math.floor(right-width/2-(seal?15:6));
  const center=Math.max(low,Math.min(high,Math.round(x)));
  // Fade across the last half tile. A sign pinned indefinitely to the edge
  // can make a distant landmark look like a nearby interaction.
  const alpha=low>high?0:Math.max(0,Math.min(1,(Math.min(x-left,right-x)+8)/16));
  // A directory with adjacent plates has only a few pixels of travel
  // before one starts covering its neighbour. Fade before crossing it.
  const clearance=limit-Math.abs(center-x);
  return {center,alpha:alpha*Math.max(0,Math.min(1,clearance/8))};
}

// Town signs yield to the resident's silhouette. Distance drives the
// blend directly, so stopping or turning back never starts a timer.
export function signVisibility(dx:number,dy:number,width:number,height:number){
  const margin=Math.max(Math.abs(dx)-width/2-16,Math.abs(dy-31)-height/2-35);
  return Math.min(1,Math.max(0,margin/14));
}

type Follow=boolean|{seal?:Phaser.GameObjects.Graphics;hidden?:()=>boolean};
type Sign=Phaser.GameObjects.Image|Phaser.GameObjects.Text;
const style=(route:boolean)=>({
  fontFamily:'Georgia,serif',fontStyle:'bold',fontSize:13,
  color:route?'#382914':'#fff3d1',padding:{x:8,y:4}
});

// Share the typesetter only during the synchronous construction pass.
// Each label still has its own pixels and each visit its own sign.
const printers=new WeakMap<Phaser.Scene,Map<string,Phaser.GameObjects.Text>>();

// Keep only raster lettering from the finite town map. The image, board,
// occlusion, hit bounds and camera listeners still belong to the new scene.
// Never pass player strings, progress labels or inventory here.
export function townLettering(scene:Phaser.Scene,x:number,y:number,title:string,kind:'route'|'landmark'|'commons'|'survey'){
  const key='town-ink-'+kind+'-'+title;
  if(!scene.textures.exists(key)){
    const font=kind==='commons'?{fontFamily:'Georgia',fontSize:12,color:'#fff2c7',align:'center'}:
      kind==='survey'?{fontFamily:'Georgia,serif',fontSize:13,color:'#343c36',backgroundColor:'#f3e6c5',padding:{x:9,y:5}}:
      style(kind==='route');
    let batch=printers.get(scene);
    if(!batch){
      const group=new Map<string,Phaser.GameObjects.Text>();
      printers.set(scene,group);
      batch=group;
      queueMicrotask(()=>{
        printers.delete(scene);
        for(const text of group.values())text.destroy();
      });
    }
    let original=batch.get(kind);
    if(original)original.setText(title);
    else{
      original=scene.add.text(0,0,title,font).setVisible(false);
      batch.set(kind,original);
    }
    const canvas=original.canvas;
    const cached=scene.textures.createCanvas(key,canvas.width,canvas.height);
    if(!cached)return scene.add.text(x,y,title,font);
    cached.context.drawImage(canvas,0,0);
    cached.refresh();

  }
  return scene.add.image(x,y,key);
}

export function townWayplate(scene:Phaser.Scene,x:number,y:number,title:string,route:boolean,depth=y,resident?:()=>{x:number;y:number},limit=Infinity){
  const text=townLettering(scene,x,y,title,route?'route':'landmark');
  return mount(scene,x,y,text,route,route,depth,resident,limit);
}

export function wayplate(scene:Phaser.Scene,x:number,y:number,title:string,route=false,keepInView:Follow=false,depth=y,resident?:()=>{x:number;y:number}){
  return mount(scene,x,y,scene.add.text(x,y,title,style(route)),route,keepInView,depth,resident);
}

function mount<T extends Sign>(scene:Phaser.Scene,x:number,y:number,text:T,route:boolean,keepInView:Follow,depth:number,resident?:()=>{x:number;y:number},limit=Infinity){
  text.setOrigin(route?0:.5,.5).setDepth(depth);
  const w=text.width,h=text.height,left=-w/2,top=-h/2;
  const plate=scene.add.graphics().setPosition(x+(route?w/2:0),y).setDepth(depth-.01);
  boundInk(plate,left-3,top-3,w/2+4,h/2+9);
  plate.fillStyle(0x182e29,.24).fillRoundedRect(left+1,top+3,w,h,4);
  plate.fillStyle(route?0xffda89:0x183c34).fillRoundedRect(left,top,w,h,4);
  plate.lineStyle(1,0x78582f,.9).strokeRoundedRect(left,top,w,h,4);
  plate.lineStyle(1,0xffebbc,.35).lineBetween(left+4,top+1,w/2-4,top+1);
  plate.beginPath().moveTo(0,h/2-4).lineTo(5,h/2+1).lineTo(0,h/2+6).lineTo(-5,h/2+1).closePath();
  plate.fillStyle(0xffdd92).fillPath().lineStyle(1,0x77582d).strokePath();
  if((resident&&!keepInView)||(route&&keepInView)){
    const clear=()=>{
      const view=scene.cameras.main.worldView;
      const anchor=x+(route?w/2:0);
      const {center,alpha:edge}=fitTrailSign(anchor,w,view.left,view.right,false,limit);
      const actor=resident?.();
      const alpha=edge*(actor?signVisibility(actor.x-center,actor.y-y,w,h):1);
      if(alpha>0&&plate.x!==center){
        plate.setX(center);
        text.setX(route?center-w/2:center);
      }
      if(alpha!==text.alpha){text.setAlpha(alpha);plate.setAlpha(alpha);}
    };
    scene.events.on('postupdate',clear);
    text.once('destroy',()=>scene.events.off('postupdate',clear));
  }
  if(keepInView&&!route){
    // Hollow markers retain their wider margin for approaching a post.
    const follow=()=>{
      const view=scene.cameras.main.worldView;
      if(typeof keepInView==='object'){
        const {seal}=keepInView;
        const {center,alpha:horizontal}=fitTrailSign(x,w,view.left,view.right,Boolean(seal?.visible));
        const clearance=Math.min(y-view.top-h/2-(seal?.visible?9:1),view.bottom-y-h/2-7);
        const alpha=keepInView.hidden?.()?0:horizontal*Math.max(0,Math.min(1,clearance/10));
        if(text.x!==center){text.setX(center);plate.setX(center);seal?.setX(center+w/2);}
        if(text.alpha!==alpha){text.setAlpha(alpha);plate.setAlpha(alpha);seal?.setAlpha(alpha);}
        return;
      }
      const left=view.left+w/2+6,right=view.right-w/2-6;
      const center=Math.round(Math.max(left,Math.min(right,x)));
      const visible=left<=right&&Math.abs(x-center)<=w/2+20;
      if(text.visible!==visible){text.setVisible(visible);plate.setVisible(visible);}
      if(visible&&text.x!==center){text.setX(center);plate.setX(center);}
    };
    scene.events.on('postupdate',follow);
    text.once('destroy',()=>scene.events.off('postupdate',follow));
  }
  return text;
}
