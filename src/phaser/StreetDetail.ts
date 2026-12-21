import type Phaser from 'phaser';

const span=512;
// Allow whole paving stones at either seam, plus antialiasing.
const bleed=18;
type View={left:number;right:number;top:number;bottom:number};

export function streetInView(left:number,top:number,view:View){
 return view.right>=left-bleed&&view.left<=left+span+bleed&&
  view.bottom>=top-bleed&&view.top<=top+span+bleed;
}

// Keep the street silhouette continuous. Partition small marks only. Test
// the rendering camera itself, including the first frame after a teleport.
// Graphics belong to the scene and carry no extra textures or listeners.
export function streetDetail(scene:Phaser.Scene,depth:number){
 const cells=new Map<string,Phaser.GameObjects.Graphics>();
 return (x:number,y:number)=>{
  const left=Math.floor(x/span)*span,top=Math.floor(y/span)*span;
  const id=left+','+top;
  let ink=cells.get(id);
  if(!ink){
   ink=scene.add.graphics().setDepth(depth);
   const visible=ink.willRender;
   ink.willRender=function(camera){
    return streetInView(left,top,camera.worldView)&&visible.call(this,camera);
   };
   cells.set(id,ink);
  }
  return ink;
 };
}

// Use the camera about to draw the frame. No update listener, stale camera
// snapshot or offscreen texture. The scene owns and destroys the commands.
export function nearbyInk(scene:Phaser.Scene,depth:number,left:number,top:number,right:number,bottom:number,
 paint:(ink:Phaser.GameObjects.Graphics)=>void){
 const ink=scene.add.graphics().setDepth(depth);
 const visible=ink.willRender;
 let painted=false;
 ink.willRender=function(camera){
  const view=camera.worldView;
  if(view.bottom<top||view.top>bottom||view.right<left||view.left>right||!visible.call(this,camera))return false;
  if(!painted){
   paint(ink);
   painted=true;
  }
  return true;
 };
}

// For unscaled, unrotated scenery only. Bounds are relative to the
// drawing origin, including any stroke or shadow. Plates may slide to
// keep lettering in view, so look up the origin at render time.
export function boundInk(ink:Phaser.GameObjects.Graphics,left:number,top:number,right:number,bottom:number){
 const visible=ink.willRender;
 ink.willRender=function(camera){
  const view=camera.worldView;
  return this.y+top<=view.bottom&&this.y+bottom>=view.top&&
   this.x+left<=view.right&&this.x+right>=view.left&&visible.call(this,camera);
 };
}
