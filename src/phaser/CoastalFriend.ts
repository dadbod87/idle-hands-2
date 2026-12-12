import type Phaser from 'phaser';
import {friends,flying,portrait} from '../art/coastal-companions.ts';
import {CompanionTrail} from '../game/companion-trail.ts';
export const companionRoom=(room:string)=>room==='square'||room==='garden'||room==='workshop';
const texture=(i:number)=>'shore-friend-'+i;
export function loadFriends(load:(name:string,url:string)=>void){
 for(const i of friends.keys()){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -22 60 44" width="120" height="88">'+portrait(i)+'</svg>';
  load(texture(i),'data:image/svg+xml;base64,'+btoa(svg));
 }
}
export class CoastalFriend{
 private trail=new CompanionTrail();
 private shadow:Phaser.GameObjects.Ellipse;
 private sprite:Phaser.GameObjects.Image;
 constructor(scene:Phaser.Scene,private id:number){
  this.shadow=scene.add.ellipse(0,0,22,7,0x20342b,.23);
  this.sprite=scene.add.image(0,0,texture(id)).setScale(.4);
 }
 paint(id:number,x:number,y:number,moving:boolean,quiet:boolean){
  if(this.id!==id){
   this.id=id;this.trail=new CompanionTrail();this.sprite.setTexture(texture(id));
  }
  const p=this.trail.follow(x,y);
  const lift=flying(id)?26+(quiet?0:3*Math.sin(performance.now()/280)):8+(moving&&!quiet?Math.abs(Math.sin(p.distance/8))*4:0);
  this.sprite.setPosition(p.x,p.y-lift).setFlipX(p.facing<0).setDepth(p.y);
  this.shadow.setPosition(p.x,p.y).setDepth(p.y-.1);
 }
 snapshot(){return {id:this.id,x:this.sprite.x,y:this.sprite.y,ground:this.shadow.y}}
 destroy(){this.sprite.destroy();this.shadow.destroy()}
}
