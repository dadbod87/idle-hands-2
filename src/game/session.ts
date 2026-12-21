import {BEACH,beachApproach,onSignalBeach,QUAY_ENTRY} from './quay.ts';
import {hollowVerge} from './hollow-verge.ts';
import {picnicStop,pavilion} from './pond-pavilion.ts';
import {insideStall} from './walk-in.ts';
import {MOONPOOL,CAVE_START} from './moonpool.ts';
import {ECHO_CLEFT} from './unclaimed-parcel.ts';
import {meadowArrival} from './meadow-arrival.ts';
import {MEADOW} from './stormhart.ts';
import {LOWER_RECOVERY_STOP} from './lower-recovery.ts';
import {patches} from './hollow-preserves.ts';
import {BRIAR_HOLLOW,HOLLOW_START} from './briar-hollow-room.ts';
import {DEPTHS_HATCH, START, LOWER_START, isLowerRoom} from './lower-pumpworks-room.ts';
import {MOSSBANK_VALLEY_ROAD,VALLEY_ENTRY} from './hidden-valley-room.ts';
import {SEWING_TABLE} from './tailoring.ts';
import {MOSSBANK_ENTRY,MOSSBANK_STOPS} from './mossbank-room.ts';
import {PUMPWORKS_ENTRY} from './pumpworks-room.ts';
import {WINDOWSILL_STOP} from './home-windowsill.ts';
import {HOME_GUESTBOOK_STOP} from './home-guestbook.ts';
import {GLASSHOUSE_ENTRY} from './glasshouse-room.ts';
import { HOME_KEEPSAKES, HOME_DISPLAY_FRAMES, HOME_DISPLAY_STOP_IDS, NATURALIST_KEEPSAKE, NOTICE_HANGING, type HomeKeepsake } from './home-keepsake.ts';
import { WORKSHOP_PRINT_STOP } from './workshop-print.ts';
import { SHARED_FIRST_AID_STOPS,TILE,practiceRoom,worlds, canStand, clearSegment, routeTo, type Room, type Point, type Stop,type World } from './world.ts';
import { LODGING_BEDSIDE, LODGING_FRONT, squareWithLodging } from './lodging.ts';

export type SavedPosition = { version: 1; room: Room; position: Point };
const spawn: Record<Room, Point> = {[MOONPOOL]:CAVE_START,[BRIAR_HOLLOW]:HOLLOW_START,'pumpworks-depths':START,'pumpworks-sluice':LOWER_START, 'hidden-valley':VALLEY_ENTRY, quay:QUAY_ENTRY, mossbank:MOSSBANK_ENTRY, pumpworks:PUMPWORKS_ENTRY, glasshouse:GLASSHOUSE_ENTRY, lodging:LODGING_BEDSIDE, neighborhood:{x:31.5,y:2.5}, square: { x: 24, y: 25 }, workshop: { x: 9, y: 11 }, home: {x:9,y:11}, 'home-expanded': {x:9,y:11},trail:{x:9,y:22},garden:{x:9,y:14} };
const frame=NATURALIST_KEEPSAKE.frame;
const keepsakeStop:Stop={
 id:'home-keepsake',name:NATURALIST_KEEPSAKE.name,text:NATURALIST_KEEPSAKE.story,
 point:{x:frame.x/TILE-.5,y:(frame.y+42)/TILE-.5},
 doorArea:[(frame.x-frame.width/2)/TILE,(frame.y-frame.height/2)/TILE,frame.width/TILE,(frame.height+13)/TILE],
};
const workroomFrame=HOME_DISPLAY_FRAMES.workroom;
const workroomDisplayStop:Stop={
 id:HOME_DISPLAY_STOP_IDS.workroom,name:NATURALIST_KEEPSAKE.name,text:NATURALIST_KEEPSAKE.story,
 point:{x:workroomFrame.x/TILE-.5,y:(workroomFrame.y+42)/TILE-.5},
 doorArea:[(workroomFrame.x-workroomFrame.width/2)/TILE,(workroomFrame.y-workroomFrame.height/2)/TILE,
  workroomFrame.width/TILE,(workroomFrame.height+13)/TILE],
};
export const WALK_SPEED = 5; // World tiles per second; the actor is never snapped to them.
export class Session {
  geometry?:World;
  room: Room = 'square';
  position: Point = { ...spawn.square };
  path: Point[] = [];
  locked = false;
  private moving = false;
  private pendingStop: string | null = null;
  private squareStops: readonly Stop[] = worlds.square.stops;
  private readonly workshopBaseStops:readonly Stop[];
  private workshopStops:readonly Stop[];
  private readonly squareLayout?: World;
  readonly recoveredLodgingFootprint: boolean = false;
  private extraSquareStops?:readonly Stop[];
  private mossbankValleyStops:readonly Stop[]|undefined;
  sharedPumpworks=false;
  private readonly sharedFieldStops = [...worlds.pumpworks.stops,DEPTHS_HATCH];
  private permitsPracticeRoom(room:Room){
    if(room==='hidden-valley')return this.hasLodging||!!this.mossbankValleyStops;
    return isLowerRoom(room) ? this.sharedPumpworks : this.hasLodging || (room==='pumpworks'||room==='lodging')&&this.sharedPumpworks;
  }
  walkingTo(point:Point){
    const goal=this.path.at(-1);
    return !!goal&&goal.x===point.x&&goal.y===point.y;
  }
  get hasLodging(): boolean { return !!this.squareLayout; }
  private roomGeometry(room: Room = this.room): World | undefined {
    if (room==='square') return this.squareLayout;
    if (practiceRoom(room)&&this.permitsPracticeRoom(room)) return worlds[room];
    if (room==='neighborhood') return this.geometry;
  }
  private homeStops={home:worlds.home.stops,'home-expanded':worlds['home-expanded'].stops};
  private keepsakeShown:HomeKeepsake|null=null;
  private workroomKeepsakeShown:HomeKeepsake|null=null;
  private roomNote:Stop|null=null;
  private windowsillShown=false;
  private guestbookShown=false;
  setHomeStops(keepsake:HomeKeepsake|null,note:Stop|null,windowsill=false,workroomKeepsake:HomeKeepsake|null=null,guestbook=false){
    if(keepsake===this.keepsakeShown&&workroomKeepsake===this.workroomKeepsakeShown&&note===this.roomNote&&windowsill===this.windowsillShown&&guestbook===this.guestbookShown)return;
    this.keepsakeShown=keepsake;
    this.workroomKeepsakeShown=workroomKeepsake;
    this.roomNote=note;
    this.windowsillShown=windowsill;
    this.guestbookShown=guestbook;
    const point=keepsake==='notice-hanging'?
      {x:(frame.x+NOTICE_HANGING.approach.xOffset)/TILE-.5,y:(frame.y+NOTICE_HANGING.approach.yOffset)/TILE-.5}:
      keepsakeStop.point;
    const common=[...(keepsake?[{...keepsakeStop,point,name:HOME_KEEPSAKES[keepsake].name,text:HOME_KEEPSAKES[keepsake].story}]:[]),...(windowsill?[WINDOWSILL_STOP]:[]),...(guestbook?[HOME_GUESTBOOK_STOP]:[])];
    const second=workroomKeepsake
      ?[{...workroomDisplayStop,name:HOME_KEEPSAKES[workroomKeepsake].name,text:HOME_KEEPSAKES[workroomKeepsake].story}]:[];
    this.homeStops={
      home:[...worlds.home.stops,...common],
      'home-expanded':[...worlds['home-expanded'].stops,...common,...second,...(note?[note]:[])],
    };
    if(this.pendingStop&&!this.stops.some(stop=>stop.id===this.pendingStop))this.stop();
  }
  private lowerRecovery:Stop|null=null;
  setLowerRecovery(stop:Stop|null){
    const previous=this.lowerRecovery;
    if(previous?.name===stop?.name&&previous?.point.x===stop?.point.x&&previous?.point.y===stop?.point.y)return false;
    this.lowerRecovery=stop;
    if(this.pendingStop===LOWER_RECOVERY_STOP)this.stop();
    return true;
  }
  private readonly fruitStops=[...worlds[BRIAR_HOLLOW].stops,...patches];
  private readonly mailTrail=[...worlds.trail.stops,ECHO_CLEFT];
  private teaTrail?:readonly Stop[];
  setTeaTin(stop:Stop|null){
    if(!this.hasLodging)return;
    this.teaTrail=stop?[...this.mailTrail,stop]:undefined;
    if(this.room==='trail'&&this.pendingStop&&!this.stops.some(s=>s.id===this.pendingStop))this.stop();
  }
  get stops(): readonly Stop[] {
    if(this.room===BRIAR_HOLLOW&&this.hasLodging)return this.fruitStops;
    if(this.room==='trail'&&this.hasLodging)return this.teaTrail??this.mailTrail;
    if(this.room==='square')return this.squareStops;
    if(this.room==='workshop')return this.workshopStops;
    if(this.room==='mossbank')return this.mossbankValleyStops??(this.hasLodging?MOSSBANK_STOPS:worlds.mossbank.stops);
    if(this.room==='home'||this.room==='home-expanded')return this.homeStops[this.room];
    if(this.room==='lodging'&&!this.hasLodging&&this.sharedPumpworks)return SHARED_FIRST_AID_STOPS;
    if(this.room==='pumpworks'&&this.sharedPumpworks)return this.sharedFieldStops;
    const stops=worlds[this.room].stops;
    return this.lowerRecovery&&isLowerRoom(this.room)?[...stops,this.lowerRecovery]:stops;
  }
  setWorkshopPrint(shown:boolean){
    const available=this.workshopStops!==this.workshopBaseStops;
    if(shown===available)return;
    this.workshopStops=shown?[...this.workshopBaseStops,WORKSHOP_PRINT_STOP]:this.workshopBaseStops;
    if(!shown&&this.pendingStop===WORKSHOP_PRINT_STOP.id)this.stop();
  }
  setHiddenValleyRoad(open:boolean){
    if(open===!!this.mossbankValleyStops)return;
    const stops=this.hasLodging?MOSSBANK_STOPS:worlds.mossbank.stops;
    this.mossbankValleyStops=open?[...stops,MOSSBANK_VALLEY_ROAD]:undefined;
    if(!open&&this.pendingStop===MOSSBANK_VALLEY_ROAD.id)this.stop();
  }
  setSquareStops(extra?:readonly Stop[]){
    if(this.extraSquareStops===extra)return;
    this.extraSquareStops=extra;
    const base=this.squareLayout?.stops??worlds.square.stops;
    this.squareStops=extra?.length?[...base,...extra]:base;
  }
  constructor(saved?: unknown, extraSquareStops?: readonly Stop[], localLodging = false) {
    this.workshopBaseStops=localLodging?worlds.workshop.stops.filter(stop=>stop.id!==SEWING_TABLE.id):worlds.workshop.stops;
    this.workshopStops=this.workshopBaseStops;
    if(localLodging){
      this.squareLayout=squareWithLodging(worlds.square);
      this.squareStops=this.squareLayout.stops;
    }
    this.setSquareStops(extraSquareStops);
    if (!saved || typeof saved !== 'object') return;
    const s = saved as Partial<SavedPosition>;
    if (s.version !== 1 || !s.position) return;
    if (s.room === 'square' || s.room === 'workshop' || s.room === 'garden' || (localLodging && s.room && (practiceRoom(s.room)||s.room==='mossbank'||s.room==='trail'))) {
      if (canStand(s.room, s.position, this.roomGeometry(s.room))) {
        this.room = s.room; this.position = { ...s.position };
      } else if (localLodging && s.room === 'square' && canStand(s.room, s.position)) {
        this.position = { ...LODGING_FRONT };
        this.recoveredLodgingFootprint = true;
      }
    }
  }
  stop(): void { this.path = []; this.moving = false; this.pendingStop = null; }
  lock(value: boolean): void { this.locked = value; this.stop(); }
  walk(to: Point): boolean {
    if (this.locked) return false;
    this.stop();
    let geometry=this.roomGeometry();
    // Keep both legs of an assisted fruit trip clear of the dueling ring.
    // Test coordinates because Places may pass a copy of a stop.
    if(this.room===BRIAR_HOLLOW&&this.hasLodging){
      const goal=(s:Stop)=>s.point.x===to.x&&s.point.y===to.y;
      const inReach=patches.some(p=>Math.hypot(p.point.x-this.position.x,p.point.y-this.position.y)<1.5);
      if(patches.some(goal)||inReach&&this.fruitStops.some(goal)){
        if(canStand(this.room,this.position,hollowVerge)&&canStand(this.room,to,hollowVerge))geometry=hollowVerge;
      }
    }
    this.path = routeTo(this.room, this.position, to,geometry);
    return this.path.length > 0;
  }
  walkPath(path: readonly Point[]): boolean {
    if (this.locked || !path.length) return false;
    const geometry = this.roomGeometry();
    if (!path.every((point, index) => clearSegment(this.room, path[index - 1] ?? this.position, point, geometry))) return false;
    this.stop();
    this.path = path.map(point => ({ ...point }));
    return true;
  }
  point(to: Point): boolean {
    if (this.locked) return false;
    const target = this.stops.find(stop => {
      if (!stop.doorArea) return false;
      const [x, y, width, height] = stop.doorArea;
      return to.x + .5 >= x && to.x + .5 <= x + width && to.y + .5 >= y && to.y + .5 <= y + height;
    });
    return target?this.approach(target.id):this.walk(to);
  }
  approach(stopId:string):boolean{
    const target=this.stops.find(stop=>stop.id===stopId);
    if(!target||this.locked)return false;
    const accepted=this.walk(target.standAt??target.point);if(accepted)this.pendingStop=target.id;return accepted;
  }
  canInspect(stop:Stop):boolean {
    // The conductor addresses the entire floor, including the far boards.
    if(stop.id===picnicStop.id)return this.room==='square'&&insideStall(pavilion,this.position);
    if(stop.id===BEACH.id&&this.room==='quay')return onSignalBeach(this.position)&&clearSegment('quay',this.position,BEACH.point);
    if (Math.hypot(this.position.x-stop.point.x,this.position.y-stop.point.y)>1.25) return false;
    const needsClearSight=this.room==='quay'||stop.id==='mossbank-quay'||this.extraSquareStops?.includes(stop)||stop.id==='lodging-door';
    return !needsClearSight||clearSegment(this.room,this.position,stop.point,this.roomGeometry());
  }
  shareBeach(id:string,peers:Parameters<typeof beachApproach>[1]){
    if(this.locked||this.room!=='quay'||this.pendingStop!==BEACH.id||this.path.length!==1)return;
    if(!this.walkingTo(BEACH.point)||Math.hypot(this.position.x-BEACH.point.x,this.position.y-BEACH.point.y)>4)return;
    const spot=beachApproach(id,peers);
    if(spot&&clearSegment('quay',this.position,spot))this.path[0]=spot;
  }
  shareMeadowApproach(id:string,peers:Parameters<typeof meadowArrival>[1]){
    if(this.locked||this.room!=='square'||this.pendingStop!==MEADOW.id||this.path.length!==1)return;
    const end=this.path[0],center=MEADOW.point;
    if(end.x!==center.x||end.y!==center.y||Math.hypot(this.position.x-center.x,this.position.y-center.y)>4)return;
    const spot=meadowArrival(id,peers);
    if(spot&&clearSegment(this.room,this.position,spot,this.roomGeometry()))this.path[0]=spot;
  }
  // Adjacent bins share a narrow strip of floor. Finish a guided walk
  // where Inspect will still select the chosen depot after the panel closes.
  depotApproachClear(target:Stop):boolean {
    return this.room!=='square'||(target.id!=='scrap'&&target.id!=='timber'&&target.id!=='supplies')||
      this.nearby()?.id===target.id;
  }
  takeArrival(): Stop | undefined {
    if (this.locked || !this.pendingStop) return;
    const target = this.stops.find(stop => stop.id === this.pendingStop);
    if (!target || !this.canInspect(target)) return;
    // Finish a shared approach even if the path crosses the inspection radius.
    const end=this.path.at(-1);
    if(end&&(target.standAt||!this.depotApproachClear(target)))return;
    if(target.id===MEADOW.id&&end&&(end.x!==target.point.x||end.y!==target.point.y))return;
    this.stop();
    return target;
  }
  private move(dx: number, dy: number): void {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .1));
    for (let i = 0; i < steps; i++) {
      const both = { x: this.position.x + dx / steps, y: this.position.y + dy / steps };
      if (canStand(this.room, both,this.roomGeometry())) { this.position = both; continue; }
      const xOnly = { x: both.x, y: this.position.y };
      if (canStand(this.room, xOnly,this.roomGeometry())) this.position = xOnly;
      const yOnly = { x: this.position.x, y: both.y };
      if (canStand(this.room, yOnly,this.roomGeometry())) this.position = yOnly;
    }
  }
  tick(delta: number, direction?: Point): void {
    this.moving = false;
    if (this.locked) return;
    const amount = Math.min(Math.max(delta, 0), 50) / 1000 * WALK_SPEED;
    const before = { ...this.position };
    if (direction && (direction.x || direction.y)) {
      this.path = []; this.pendingStop = null;
      const length = Math.hypot(direction.x, direction.y);
      this.move(direction.x / length * amount, direction.y / length * amount);
    } else {
      let remaining = amount;
      // A microscopic tail at a corner is not a blocked next leg. Keep its route queued.
      while (this.path.length && remaining > .00001) {
        const target = this.path[0], dx = target.x - this.position.x, dy = target.y - this.position.y, distance = Math.hypot(dx, dy);
        if (distance < .00001) { this.path.shift(); continue; }
        const step = Math.min(distance, remaining), prior = { ...this.position };
        this.move(dx / distance * step, dy / distance * step); remaining -= step;
        if (Math.hypot(this.position.x - target.x, this.position.y - target.y) < .00001) { this.position = { ...target }; this.path.shift(); }
        else if (Math.hypot(this.position.x - prior.x, this.position.y - prior.y) < .00001) { this.path = []; break; }
      }
    }
    this.moving = Math.hypot(this.position.x - before.x, this.position.y - before.y) > .00001;
  }
  nearby(): Stop | undefined { return this.stops.find(stop=>this.canInspect(stop)); }
  enter(room: Room, arrival: Point = spawn[room]): void {
    if (practiceRoom(room) && !this.permitsPracticeRoom(room)) throw new Error('This room belongs to browser practice.');
    if (!canStand(room, arrival,this.roomGeometry(room))) throw new Error('Transition arrival must be collision-safe.');
    this.stop(); this.room = room; this.position = { ...arrival };
  }
  save(): SavedPosition { return { version: 1, room: this.room, position: { ...this.position } }; }
  snapshot() { return { ...this.save(), locked: this.locked, walking: this.moving || this.path.length > 0, nearby: this.nearby()?.id ?? null }; }
}
