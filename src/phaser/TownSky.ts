import {gardenLightStrength} from '../art/garden-lights.ts';
import {WorkshopLight} from './WorkshopLight.ts';
import {townLight} from '../art/storm-weather.ts';
import type Phaser from 'phaser';
import type {WalkIn} from '../game/walk-in.ts';
import {TILE} from '../game/world.ts';
import {rainLayer,rainOpening} from '../art/rain.ts';
import {cosmeticStep} from '../art/variety.ts';
import {climateAt,type TownClimate} from '../game/town-climate.ts';

/** Disposable compositor layers. No progress, commands, clocks or network writes. */
export class TownSky {
 private workshop?:WorkshopLight;
 private overlay:HTMLDivElement;
 private shade:HTMLDivElement;
 private lamps:HTMLDivElement;
 private windowLights:HTMLDivElement;
 private furnitureLights:HTMLDivElement;
 private rain:HTMLDivElement;
 private eaves=document.createElement('div');
 private dry?:WalkIn;
 private masked?:WalkIn;
 shelter(stall?:WalkIn){this.dry=stall;}
 private lampTime=0;private lampTick=-1;
 private offset=0;
 private enabled=false;
 private state:TownClimate=climateAt(0);
 private effectiveAlpha=0;
 private fixture=false;
 private interior=false;
 private lastSecond=-1;
 private cameraX=NaN;
 private cameraY=NaN;
 private rainTransform='';
 private cameraZoom=NaN;
 setWindows(windows:Array<{x:number;y:number;width:number;height:number}>){this.windowLights.replaceChildren();
  for(const box of windows){
   const fill=document.createElement('div');fill.style.cssText=`position:absolute;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;background:radial-gradient(ellipse at 48% 60%,var(--lamp-heart),var(--lamp-fill));box-shadow:0 0 12px 3px var(--lamp-rim),0 2px 29px 12px var(--lamp-spill);`;
   const edge=document.createElement('div');edge.style.cssText=`position:absolute;left:${box.x-2.5}px;top:${box.y-2.5}px;width:${box.width+5}px;height:${box.height+5}px;border:3px solid var(--lamp-edge);box-sizing:border-box;`;
   this.windowLights.append(fill,edge);
  }
 }
 setFurnitureLights(points:readonly {x:number;y:number}[]){
  const glows=points.map(({x,y})=>{
   const glow=document.createElement('div');
   glow.className='furniture-light';
   glow.style.left=x+'px';
   glow.style.top=y+'px';
   return glow;
  });
  this.furnitureLights.replaceChildren(...glows);
 }
 constructor(private scene:Phaser.Scene,windows:Array<{x:number;y:number;width:number;height:number}>,workshop=false){
  if(workshop)this.workshop=new WorkshopLight(scene);
  this.overlay=document.createElement('div');this.overlay.className='town-sky-overlay';this.overlay.setAttribute('aria-hidden','true');
  // Keep this stacking context inside #world, beneath later location/guide DOM.
  // CSS compositing avoids a full-viewport alpha pass in each WebGL context.
  this.overlay.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict;isolation:isolate;';
  this.shade=document.createElement('div');this.shade.style.cssText='position:absolute;inset:0;';
  this.lamps=document.createElement('div');this.lamps.dataset.weatherLamps='';this.lamps.style.cssText='position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;';
  this.windowLights=document.createElement('div');
  this.furnitureLights=document.createElement('div');
  this.furnitureLights.dataset.furnitureLights='';
  this.lamps.append(this.windowLights,this.furnitureLights);
  this.setWindows(windows);
  this.rain=document.createElement('div');this.rain.dataset.weatherRain='';
  const pattern='<svg xmlns="http://www.w3.org/2000/svg" width="192" height="96" viewBox="0 0 192 96"><path d="M15 3l-3 11M53 38l-3 10M89 11l-3 12M125 64l-3 10M162 28l-3 11M185 80l-3 12" fill="none" stroke="#425b65" stroke-opacity=".22" stroke-width="2.2"/><path d="M15 3l-3 11M53 38l-3 10M89 11l-3 12M125 64l-3 10M162 28l-3 11M185 80l-3 12" fill="none" stroke="#edf4ed" stroke-opacity=".58" stroke-width="1.2"/></svg>';
  // One cached repeating bitmap; only its compositor transform changes per frame.
  this.rain.style.cssText=`position:absolute;left:-192px;right:-192px;top:-192px;bottom:-192px;background-image:url("data:image/svg+xml,${encodeURIComponent(pattern)}");background-repeat:repeat;background-size:192px 96px;visibility:hidden;will-change:transform;`;
  this.eaves.style.cssText='position:absolute;inset:0;';
  this.eaves.append(this.rain);
  this.overlay.append(this.shade,this.lamps,this.eaves);
  scene.game.canvas.parentElement!.append(this.overlay);
  scene.events.once('shutdown',()=>this.overlay.remove());
  // Camera follow updates inside cameras.render; align DOM glows afterwards,
  // before this animation frame is composited by the browser.
  const align=()=>this.alignCamera();scene.events.on('render',align);
  scene.events.once('shutdown',()=>scene.events.off('render',align));
 }
 private alignCamera(){
  const camera=this.scene.cameras.main,x=camera.worldView.x,y=camera.worldView.y,zoom=camera.zoom;
  if(zoom!==this.cameraZoom){
   const inset=192*zoom;for(const side of ['left','right','top','bottom'] as const)this.rain.style[side]=`${-inset}px`;
   this.rain.style.backgroundSize=`${192*zoom}px ${96*zoom}px`;
  }
  const moved=x!==this.cameraX||y!==this.cameraY||zoom!==this.cameraZoom;
  const cover=this.enabled?this.dry:undefined;
  if(cover!==this.masked||(cover&&moved)){
   this.masked=cover;
   this.eaves.style.clipPath=cover?rainOpening(cover,TILE,x,y,zoom):'';
  }
  if(moved){
   this.cameraX=x;this.cameraY=y;this.cameraZoom=zoom;
   this.lamps.style.transform=`translate(${-x*zoom}px,${-y*zoom}px) scale(${zoom})`;
  }
  if(this.enabled)this.alignRain();
 }
 private alignRain(){const p=rainLayer(this.cameraX,this.cameraY,this.offset,this.cameraZoom);const transform=`translate(${p.x}px,${p.y}px)`;if(transform!==this.rainTransform){this.rainTransform=transform;this.rain.style.transform=transform;}}
 update(now:number,delta:number,interior:boolean,motion:boolean,fixture:TownClimate|null){
  const second=Math.floor(now/1000);
  if(second!==this.lastSecond||interior!==this.interior||!!fixture!==this.fixture){
   this.lastSecond=second;this.interior=interior;this.fixture=!!fixture;this.state=fixture??climateAt(now);
   this.workshop?.update(this.state);
   townLight(this.scene,this.state.lampStrength,this.state.weather==='drizzle');
   this.effectiveAlpha=this.state.tint.alpha*(interior?.25:1);
   const color=this.state.tint.color;this.shade.style.backgroundColor=`rgba(${(color>>16)&255},${(color>>8)&255},${color&255},${this.effectiveAlpha})`;
   this.windowLights.hidden=interior||this.state.lampStrength<=0;
   this.furnitureLights.hidden=!interior||this.state.lampStrength<=0;
   this.furnitureLights.style.opacity=String(this.state.lampStrength);
   const warmth=Math.sqrt(this.state.lampStrength);
   this.lamps.style.setProperty('--lamp-heart',`rgba(255,241,163,${warmth*.94})`);
   this.lamps.style.setProperty('--lamp-fill',`rgba(255,197,91,${warmth*.46})`);
   this.lamps.style.setProperty('--lamp-rim',`rgba(255,200,88,${warmth*.54})`);
   this.lamps.style.setProperty('--lamp-spill',`rgba(255,174,75,${warmth*.31})`);
   this.lamps.style.setProperty('--lamp-edge',`rgba(242,197,104,${this.state.lampStrength*.18})`);
  }
  this.alignCamera();this.motion(delta,motion);
 }
 motion(delta:number,motion:boolean){
  this.workshop?.motion(delta,motion);
  const strength=motion&&!this.interior&&this.state.lampStrength>0;
  if(strength)this.lampTime+=cosmeticStep(delta);
  const tick=strength?Math.floor(this.lampTime/160):-1;
  if(tick!==this.lampTick){
   this.lampTick=tick;
   this.windowLights.style.opacity=strength?String(.94+.038*Math.sin(tick*.37)+.02*Math.sin(tick*.81)):'1';
  }
  const wasEnabled=this.enabled;
  this.enabled=motion&&!this.interior&&this.state.weather==='drizzle';
  if(!this.enabled){
   if(wasEnabled){
    this.offset=0;
    this.rain.style.visibility='hidden';
   }
   return;
  }
  this.offset=(this.offset+cosmeticStep(delta)*.085)%96;
  this.alignRain();
  if(!wasEnabled)this.rain.style.visibility='visible';
 }
 gardenLights(){return gardenLightStrength(this.state);}
 minuteOfDay(){return this.state.minute;}
 lampStrength(){return this.state.lampStrength;}
 calmNight(){return this.state.phase==='night'&&this.state.weather==='clear';}
 snapshot(){return {...this.state,tint:{...this.state.tint},effectiveAlpha:this.effectiveAlpha,fixture:this.fixture,interior:this.interior,precipitation:{enabled:this.enabled,offset:this.offset}};}
}
