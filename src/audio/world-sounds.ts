import {kitchen,counters,actionSound,type KitchenCue,type CounterCue} from './pan-and-counters.ts';
import {calls,takeoff,woodlandCall,type Call} from './inkwood-calls.ts';
import {gullFlight} from './quay-gulls.ts';
import {lampCrossing} from './lamp-crossing.ts';
import {refrain} from '../game/pond-pavilion.ts';
import {ProximityLoop,streamSamples} from './brook.ts';
import {hingedDoor} from './door.ts';
import {shuttleCues,shuttleSound,type ShuttleCue} from './shuttle.ts';
import {renderStep,steps,type Step} from './footfalls.ts';
import {gearCues,gearSound,type GearCue} from './clock-gears.ts';
import {DACE_CUES,CAVE_CUES,HEARING_CUES,caveSound,type CaveCue} from './moonpool.ts';
import {renderTradeChime,type TradeCue} from './trade-chime.ts';
import {doorSong,POND_NOTES,renderPondBell,renderPicnicChorus,type PondNote} from './pond-bells.ts';
import {FIELD_CUES,renderFieldCue,type FieldCue} from './combat-cues.ts';

import {GARDEN_CUES,renderGardenCue,type GardenCue} from './garden-cues.ts';
import {RIVER_CUES,renderRiverCue,type RiverCue} from './river-cues.ts';

export type WorldCue = KitchenCue | CounterCue | Call | 'gull-flight' | 'lamp-crossing' | ShuttleCue | Step | GearCue | CaveCue | 'door' | 'gather' | 'craft' | TradeCue | FieldCue | GardenCue | RiverCue | PondNote | 'picnic-chorus' | 'workshop-chime';

export const EFFECT_CHANNELS=['combat','activity','weather'] as const;
export type EffectChannel=typeof EFFECT_CHANNELS[number];
export function effectChannel(cue:WorldCue):EffectChannel{
  if(counters.some(c=>c===cue)||HEARING_CUES.some(c=>c===cue))return 'combat';
  return cue!=='equip'&&FIELD_CUES.some(c=>c===cue)?'combat':'activity';
}
export function cueLane(cue:WorldCue){
  if(cue===takeoff||cue==='gull-flight'||cue===calls.fox||cue===calls.owl||cue===calls.snail)return 'street';
  if(steps.some(step=>step===cue))return 'footfall';
  if(cue==='field-rank')return 'field-promotion';
  if(cue==='trade-rank'||cue==='trade-mastery')return 'promotion';
  if(cue==='opening'||cue==='sling-cake'||cue==='catch-cord')return 'opening';
  if(cue==='skep-thump')return 'skep';
  if(cue==='light-prism'||cue==='cross-claws'||cue==='clasp-riposte')return 'impact';
  if(cue==='tunnel-roll'||cue==='double-knock'||cue==='lunge'||cue==='double-croak'||cue==='splash'||cue==='briar-rustle'||cue==='sweep'||cue==='pressure')return 'warning';
  if(cue==='hart-reflect'||cue==='hart-dodge'||cue==='stamp'||cue==='seedpod'||cue==='contact'||cue==='block'||cue==='thud'||cue==='counter')return 'impact';
  return effectChannel(cue);
}

export function fieldEquipCue(action:unknown):'equip'|undefined{
 if(typeof action!=='string')return;
 if(action==='equip'||action.startsWith('equip-')||action.startsWith('fit-')||
  action==='borrow-vest'||action==='borrow-blade'||action==='borrow-bow'||action==='borrow-staff')return 'equip';
}

export function rewardCue(command: Record<string, unknown>): WorldCue | undefined {
  const action = (value: unknown) => (value as { action?: string } | undefined)?.action;
  switch (command.kind) {
    case 'outing':
      switch(action(command.outingAction)){
        case 'start':case 'borrow':return 'equip';
        case 'align':case 'pin':return 'gear-click';
        case 'secure':return 'gear-mesh';
        case 'finish':return 'craft';
        default:return;
      }
    case 'gather': return 'gather';
    case 'claim':
    case 'stamp-trail': return 'craft';
    case 'garden':
      if (action(command.gardenAction) === 'plant') return 'garden-sow';
      if (action(command.gardenAction) === 'harvest') return 'garden-pick';
      if (action(command.gardenAction) === 'submit-request') return 'craft';
      if (action(command.gardenAction) === 'inspect-stake') return 'stake-cut';
      if (action(command.gardenAction) === 'make-marker'||action(command.gardenAction) === 'assemble-marker') return 'marker-bind';
      if (action(command.gardenAction) === 'display-marker'&&(command.gardenAction as {marker?:string}).marker) return 'marker-set';
      break;
    case 'carpentry':
      if (action(command.carpentryAction) === 'gather-pine') return 'gather';
      if (action(command.carpentryAction) === 'claim-easel') return 'craft';
      break;
    case 'wear-mosswalk-boots':
    case 'wear-waterline-pin':
      if(command.wear===true)return 'equip';
      break;
    case 'wear-headwear':
      if(typeof command.item==='string'&&command.item!=='none')return 'equip';
      break;
    case 'tailoring': {
      const fit=command.action as {kind?:string;wear?:unknown;color?:unknown}|undefined;
      if(fit?.wear===true&&['wear-shirt','wear-trousers','wear-gloves','style','style-coat','style-cape'].includes(fit.kind??''))
        return 'equip';
      if(fit?.kind==='wear'&&typeof fit.color==='string'&&fit.color!=='none')return 'equip';
      break;
    }
    case 'commission':
      if (action(command.commissionAction) === 'complete') return 'craft';
      break;
  }
}

export class WorldSounds {
  volume = 0.55;
  enabled = false;
  error = false;
  private context?: AudioContext;
  private firstAction?:{cue:WorldCue;at:number};
  private gain?: GainNode;
  private readonly voices=new Map<ReturnType<typeof cueLane>,AudioBufferSourceNode>();
  private readonly channels=new Map<EffectChannel,GainNode>();
  private readonly levels:Record<EffectChannel,number>={combat:1,activity:1,weather:1};

  level(channel:EffectChannel){return this.levels[channel];}

  setLevel(channel:EffectChannel,value:number){
    if(!Number.isFinite(value)||value<0||value>1)return;
    if(channel==='activity'&&!value)this.firstAction=undefined;
    this.levels[channel]=value;
    const bus=this.channels.get(channel);
    if(bus&&this.context)bus.gain.setTargetAtTime(value,this.context.currentTime,.015);
    if(channel==='weather')this.syncEnvironment();
  }
  private rainVoice?: {source: AudioBufferSourceNode; gain: GainNode};
  private rainBuffer?: AudioBuffer;
  private rainHere = false;
  private sheltered = false;
  private rainPreferred = false;
  private readonly clips = new Map<WorldCue, AudioBuffer>();

  private readonly changed: () => void;

  constructor(changed: () => void) { this.changed = changed; }

  setVolume(value: number) {
    if (!Number.isFinite(value) || value < 0 || value > 1) return;
    if(!value)this.firstAction=undefined;
    this.volume = value;
    if (this.gain) this.gain.gain.value = value;
    this.syncEnvironment();
    this.changed();
  }

  // Several trusted input events can arrive before the audio context resumes.
  async enable(){
    if(!this.context&&!this.error)await this.toggle();
  }

  async toggle() {
    if (this.context) {
      this.disable();
      return;
    }
    if (document.hidden) return;
    let context: AudioContext | undefined;
    this.error = false;
    try {
      context = new AudioContext();
      this.context = context;
      const [, { AUDIO_RATE, renderAccent }] = await Promise.all([
        context.resume(),
        import('../design/audio-sketch.ts'),
      ]);
      if (this.context !== context) return;
      if (context.state !== 'running' || document.hidden) {
        this.disable();
        return;
      }
      const gain = context.createGain();
      gain.gain.value = this.volume;
      gain.connect(context.destination);
      this.gain = gain;
      for(const channel of EFFECT_CHANNELS){
        const bus=context.createGain();
        bus.gain.value=this.levels[channel];
        bus.connect(gain);
        this.channels.set(channel,bus);
      }
      this.chimeRate=AUDIO_RATE;
      const output=context;
      const add=(cue:WorldCue,samples:Float32Array<ArrayBuffer>)=>{

        const buffer = output.createBuffer(1, samples.length, AUDIO_RATE);
        buffer.copyToChannel(samples, 0);
        this.clips.set(cue, buffer);
      };
      add('door',hingedDoor(renderAccent('door'),AUDIO_RATE));
      for(const cue of ['gather','craft'] as const)add(cue,renderAccent(cue));
      for(const cue of ['trade-rank','trade-mastery'] as const)add(cue,renderTradeChime(cue,AUDIO_RATE));
      for(const cue of [...kitchen,...counters])add(cue,actionSound(cue,AUDIO_RATE));
      for(const cue of FIELD_CUES)add(cue,renderFieldCue(cue,AUDIO_RATE));
      for(const cue of shuttleCues)add(cue,shuttleSound(cue,AUDIO_RATE));
      for(const call of [...Object.values(calls),takeoff] as const)add(call,woodlandCall(call,AUDIO_RATE));
      add('gull-flight',gullFlight(AUDIO_RATE));
      add('lamp-crossing',lampCrossing(AUDIO_RATE));
      for(const step of steps)add(step,renderStep(step,AUDIO_RATE));
      for(const cue of gearCues)add(cue,gearSound(cue,AUDIO_RATE));
      for(const cue of [...CAVE_CUES,...HEARING_CUES,...DACE_CUES])add(cue,caveSound(cue,AUDIO_RATE));
      add('picnic-chorus',renderPicnicChorus(refrain,AUDIO_RATE));
      for(const note of POND_NOTES)add(note,renderPondBell(note,AUDIO_RATE));
      for(const cue of GARDEN_CUES)add(cue,renderGardenCue(cue,AUDIO_RATE));
      for(const cue of RIVER_CUES)add(cue,renderRiverCue(cue,AUDIO_RATE));
      context.onstatechange = () => {
        if (this.context === context && context?.state !== 'running') this.disable();
      };
      this.enabled = true;
      const first=this.firstAction;
      this.firstAction=undefined;
      if(first&&performance.now()-first.at<=240)this.play(first.cue);
      this.syncEnvironment();
      this.changed();
    } catch {
      if (!context || this.context === context) {
        this.error = true;
        this.disable();
      }
    }
  }

  chime(notes:string,enter:boolean){
    const ctx=this.context;
    if(!ctx||!this.enabled||!this.volume||!this.levels.activity||document.hidden)return;
    const key=String(enter)+notes;
    if(this.lastChime!==key||!this.clips.has('workshop-chime')){
      const samples=doorSong(notes,this.chimeRate,enter?this.clips.get('door')?.getChannelData(0):undefined);
      if(!samples)return;
      const clip=ctx.createBuffer(1,samples.length,this.chimeRate);
      clip.copyToChannel(samples,0);
      this.clips.set('workshop-chime',clip);
      this.lastChime=key;
    }
    return this.play('workshop-chime');
  }
  private chimeRate=0;
  private lastChime='';
  play(cue: WorldCue) {
    const context = this.context;
    // A tap can both unlock the context and finish a nearby interaction.
    // Keep only its latest activity while the buffers are being prepared.
    // Never replay footsteps, combat timing or background simulation.
    if(context&&!this.enabled&&this.volume&&this.levels.activity&&
       !document.hidden&&cueLane(cue)==='activity'){
      this.firstAction={cue,at:performance.now()};
      return;
    }
    const clip = this.clips.get(cue);
    if (!this.enabled || !this.volume || document.hidden || context?.state !== 'running' || !clip || !this.gain) return;
    try {
      const channel=effectChannel(cue);
      const bus=this.channels.get(channel);
      if(!bus||!this.levels[channel])return;
      const lane=cueLane(cue);
      this.stopVoice(lane);
      const voice = context.createBufferSource();
      this.voices.set(lane,voice);
      voice.buffer = clip;
      voice.connect(bus);
      voice.onended = () => {
        if(this.voices.get(lane)===voice)this.voices.delete(lane);
        voice.disconnect();
      };
      voice.start();
      return true;
    } catch {
      this.error = true;
      this.disable();
    }
  }

  setRainPreference(enabled: boolean) {
    this.rainPreferred = enabled;
    this.syncEnvironment();
  }

  // Cross a walk-in threshold without restarting the rain loop or changing
  // the listener's mix. Reversals ramp from the current audible level.
  setSheltered(inside:boolean){
    if(inside===this.sheltered)return;
    this.sheltered=inside;
    const level=this.rainVoice?.gain.gain;
    if(!level||!this.context)return;
    const now=this.context.currentTime;
    const current=level.value;
    level.cancelScheduledValues(now);
    level.setValueAtTime(current,now);
    level.linearRampToValueAtTime(inside?.022:.075,now+.18);
  }

  setOutdoorDrizzle(active: boolean) {
    if (this.rainHere === active) return;
    this.rainHere = active;
    this.syncEnvironment();
  }

  private makeRain(context: AudioContext) {
    const rate = 12_000;
    const buffer = context.createBuffer(1, rate * 8, rate);
    const samples = buffer.getChannelData(0);
    let random = 104107;
    let soft = 0;
    let slow = 0;
    for (let i = 0; i < samples.length; i++) {
      random = (Math.imul(1664525, random) + 1013904223) >>> 0;
      const noise = random / 2147483648 - 1;
      soft += (noise - soft) * .46;
      slow += (soft - slow) * .04;
      // A short taper joins the loop without a click.
      const seam = Math.min(1, i / 360, (samples.length - i - 1) / 360);
      samples[i] = (soft - slow) * seam;
    }
    return buffer;
  }

  private brook=new ProximityLoop(streamSamples);
  private water=0;
  setBrook(level:number){
    if(!Number.isFinite(level)||level<0||level>1||level===this.water)return;
    this.water=level;
    this.syncEnvironment();
  }

  private syncEnvironment() {
    const context = this.context;
    const weather=this.channels.get('weather');
    if (!weather || !this.levels.weather || !this.volume || document.hidden ||
        !this.enabled || context?.state !== 'running' || !this.gain) {
      if(context)this.brook.stop(context);
      this.stopRain();
      return;
    }
    this.brook.mix(context,weather,.105*this.water);
    if(!this.rainHere||!this.rainPreferred){this.stopRain();return;}
    if (this.rainVoice) return;
    const source = context.createBufferSource();
    this.rainBuffer ??= this.makeRain(context);
    source.buffer = this.rainBuffer;
    source.loop = true;
    const gain = context.createGain();
    const time = context.currentTime;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(this.sheltered?.022:.075, time + .2);
    source.connect(gain);
    gain.connect(weather);
    this.rainVoice = {source, gain};
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }

  private stopRain(immediate = false) {
    const rain = this.rainVoice;
    this.rainVoice = undefined;
    if (!rain || !this.context) return;
    const time = this.context.currentTime;
    rain.gain.gain.cancelScheduledValues(time);
    if (immediate) {
      rain.gain.disconnect();
      rain.source.stop();
      return;
    }
    // A short fade makes a doorway or weather change a soft transition.
    rain.gain.gain.setTargetAtTime(0, time, .035);
    rain.source.stop(time + .16);
  }

  private stopVoice(lane:ReturnType<typeof cueLane>) {
    const voice=this.voices.get(lane);
    this.voices.delete(lane);
    if (!voice) return;
    voice.onended = null;
    try { voice.stop(); } catch { /* The source may not have started. */ }
    voice.disconnect();
  }

  disable() {
    this.firstAction=undefined;
    this.enabled = false;
    for(const lane of this.voices.keys())this.stopVoice(lane);
    if(this.context)this.brook.stop(this.context,true);
    this.stopRain(true);
    for(const bus of this.channels.values())bus.disconnect();
    this.channels.clear();
    this.gain?.disconnect();
    this.gain = undefined;
    const context = this.context;
    this.context = undefined;
    if (context) {
      context.onstatechange = null;
      if (context.state !== 'closed') void context.close().catch(() => {});
    }
    this.changed();
  }
}
