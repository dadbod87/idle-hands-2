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
