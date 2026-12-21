export const FIELD_CUES=['lunge','splash','briar-rustle','sweep','pressure','swing','thud','block','bell','heal','bow','staff','equip','contact','counter','stamp','seedpod','quickstep','opening','skim','night-bell','silent-bell','double-croak','pair-step','hart-echo','hart-dodge','hart-reflect','field-rank','vent-pop'] as const;
export type FieldCue=typeof FIELD_CUES[number];

const shape:Record<FieldCue,{body:number;tail:number;seconds:number;noise:number;gain:number}>={
 'vent-pop':{body:775,tail:104,seconds:.158,noise:.32,gain:.132},
 'field-rank':{body:587.33,tail:880,seconds:.172,noise:0,gain:.112},
 'hart-echo':{body:440,tail:660,seconds:.177,noise:0,gain:.124},
 'hart-dodge':{body:740,tail:1480,seconds:.137,noise:.08,gain:.082},
 'hart-reflect':{body:196,tail:988,seconds:.173,noise:.18,gain:.128},
 'pair-step':{body:392,tail:784,seconds:.104,noise:.04,gain:.106},
 skim:{body:1350,tail:1770,seconds:.114,noise:0,gain:.046},
 'night-bell':{body:392,tail:393,seconds:.18,noise:0,gain:.102},
 'silent-bell':{body:1046.5,tail:1568,seconds:.18,noise:0,gain:.064},
 quickstep:{body:155,tail:78,seconds:.162,noise:.76,gain:.108},
 opening:{body:659.25,tail:987.77,seconds:.179,noise:0,gain:.075},
 stamp:{body:156,tail:51,seconds:.178,noise:.22,gain:.15},
 seedpod:{body:450,tail:174,seconds:.174,noise:.33,gain:.14},
 'double-croak':{body:184,tail:298,seconds:.18,noise:.1,gain:.1},
 lunge:{body:145,tail:225,seconds:.17,noise:.24,gain:.09},
 splash:{body:199,tail:285,seconds:.17,noise:.68,gain:.11},
 'briar-rustle':{body:155,tail:313,seconds:.18,noise:.53,gain:.115},
 sweep:{body:510,tail:190,seconds:.179,noise:.32,gain:.128},
 pressure:{body:258,tail:98,seconds:.176,noise:.06,gain:.14},
 contact:{body:185,tail:83,seconds:.095,noise:.35,gain:.14},
 counter:{body:315,tail:64,seconds:.17,noise:.22,gain:.17},
 swing:{body:238,tail:104,seconds:.12,noise:.44,gain:.11},
 thud:{body:114,tail:67,seconds:.15,noise:.31,gain:.18},
 block:{body:345,tail:194,seconds:.11,noise:.13,gain:.13},
 bell:{body:724,tail:701,seconds:.175,noise:.05,gain:.08},
 heal:{body:311,tail:406,seconds:.14,noise:.10,gain:.09},
 bow:{body:315,tail:133,seconds:.13,noise:.22,gain:.10},
 staff:{body:181,tail:485,seconds:.165,noise:.09,gain:.105},
 equip:{body:312,tail:245,seconds:.09,noise:.38,gain:.095},
};

/** Short original cues, synthesized once when game effects are enabled. */
export function renderFieldCue(cue:FieldCue,rate:number){
 const {body,tail,seconds,noise,gain}=shape[cue];
 const frames=Math.round(rate*seconds),clip=new Float32Array(frames);
 let phase=0,seed=9137,rustle=0;
 for(let i=0;i<frames;i++){
  const part=i/(frames-1);
  // A double brush for the fan and a falling pulse for the pressure wave.
  const brush=part<.5?part*2:(part-.5)*2;
  const fade=cue==='sweep'?Math.sin(brush*Math.PI)**2:
   cue==='pressure'?Math.sin(part*Math.PI)**2:Math.min(i/Math.max(1,.007*rate),1)*(1-part)**2;
  phase+=2*Math.PI*(body+(tail-body)*part)/rate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const grain=(seed/4294967296-.5)*2;
  let sample=fade*(Math.sin(phase)*(1-noise)+grain*noise);
  if(cue==='swing'||cue==='sweep'||cue==='briar-rustle'||cue==='splash'){
   // The passing air peaks mid-stroke. A sweep has two distinct brushes,
   // the rustle gathers into a rush and the splash trails off in droplets.
   const band=cue==='splash'?3100:cue==='swing'?1250:1950;
   rustle+=(1-Math.exp(-2*Math.PI*band/rate))*(grain-rustle);
   const arc=Math.sin(Math.PI*part)**2;
   if(cue==='swing')sample=arc*(1.12*rustle+.24*Math.sin(phase));
   if(cue==='sweep')sample=fade*(.8*rustle+.46*Math.sin(phase));
   if(cue==='briar-rustle'){
    const paw=Math.sin(Math.PI*part*2)**2;
    sample=arc*(.35*Math.sin(phase)+rustle*(.55+.63*paw));
   }
   if(cue==='splash'){
    const drops=Math.sin(phase*3.2)*Math.sin(phase*.71);
    sample=fade*(.89*rustle+.26*Math.sin(phase))+.34*arc*drops;
   }
  }else if(cue==='contact'||cue==='counter'||cue==='block'||cue==='thud'){
   // Leave room for the swish. The dry knock comes first, a successful
   // counter or block then rings out above the low body of the impact.
   const t=i/rate;
   const attack=Math.min(t/.0025,1);
   const knock=attack*Math.exp(-t*92)*grain;
   const weight=Math.sin(phase)*fade;
   if(cue==='thud')sample=.77*weight+.34*knock+.14*fade*Math.sin(phase*2.08);
   else if(cue==='contact')sample=.65*weight+.41*knock+.17*fade*Math.sin(phase*2.54);
   else {
    const block=cue==='block',pitch=block?1190:784;
    const ring=Math.max(0,(part-.12)/.88);
    const metal=.32*Math.sin(2*Math.PI*pitch*t)+.12*Math.sin(2*Math.PI*pitch*1.506*t);
    sample=.61*weight+.31*knock+metal*Math.sin(Math.PI*ring)**2;
   }
  }else if(cue==='pressure'||cue==='lunge'){
   // A hollow chamber resonating, versus a short run-up with a rising pitch.
   const pulse=cue==='pressure'?Math.sin(Math.PI*part)**2:fade;
   sample=pulse*(.71*Math.sin(phase)+.23*Math.sin(phase*2.03)+noise*grain);
  }else if(cue==='field-rank'){
   // Leave the initial impact free. Two brass overtones bloom together
   // like a struck medal, distinct from the rising opening cue.
   const t=Math.max(0,i/rate-.047);
   const env=Math.sin(Math.PI*t/(seconds-.047))**2;
   sample=env*(.63*Math.sin(2*Math.PI*body*t)+.34*Math.sin(2*Math.PI*tail*t)+
    .12*Math.sin(2*Math.PI*body*2.02*t));
  }else if(cue==='hart-echo'){
   // The same struck glass answers from further away.
   const t=i/rate;
   const note=(time:number)=>time<=0||time>=.08?0:Math.sin(Math.PI*time/.08)**2*
    (.74*Math.sin(2*Math.PI*body*time)+.26*Math.sin(2*Math.PI*tail*time));
   sample=note(t)+.64*note(t-.093);
  }else if(cue==='hart-dodge'){
   // A short rising breath when the fork misses the player.
   sample=Math.sin(Math.PI*part)**2*(.75*Math.sin(phase)+noise*grain);
  }else if(cue==='hart-reflect'){
   // A shield impact followed by a bright ring on the return stroke.
   const t=i/rate,ring=Math.max(0,(part-.2)/.8);
   sample=fade*(.78*Math.sin(2*Math.PI*body*t)+noise*grain)+
    .5*Math.sin(Math.PI*ring)**2*Math.sin(2*Math.PI*tail*t);
  }else if(cue==='double-croak'){
   // Two low calls, with a silent gap under the higher Skim sound.
   const t=i/rate;
   const reply=t>=.098;
   const local=reply?t-.098:t;
   const f=reply?tail:body;
   const env=local<.078?Math.sin(Math.PI*local/.078)**2:0;
   sample=env*(.7*Math.sin(2*Math.PI*f*local)+.24*Math.sin(4*Math.PI*f*local)+grain*noise);
  }else if(cue==='pair-step'){
   // One dry tap, leaving space before the next tell. Reserve the rising
   // two-note answer for a real opening.
   const t=i/rate;
   sample=fade*(.74*Math.sin(2*Math.PI*body*t)+
    .21*Math.exp(-36*t)*Math.sin(2*Math.PI*tail*t)+grain*noise);
  }else if(cue==='skim'){
   // A tiny skip across the surface. Leave the low end to the splash.
   sample=Math.sin(phase)*Math.sin(Math.PI*part)**2*Math.exp(-2*part);
  }else if(cue==='night-bell'){
   // A heavy brass cup with a slightly sharp upper partial.
   sample=fade*(.72*Math.sin(phase)+.42*Math.sin(2.71*phase)+.2*Math.sin(4.13*phase));
  }else if(cue==='silent-bell'){
   const t=i/rate;
   const second=Math.max(0,t-.065);
   sample=.73*Math.sin(2*Math.PI*body*t)*Math.sin(Math.PI*part)**2+
    .56*Math.sin(2*Math.PI*tail*second)*Math.sin(Math.PI*second/(seconds-.065))**2;
  }else if(cue==='quickstep'){
   // Filter the brush of dry leaves and give the boot a softer landing.
   rustle+=(1-Math.exp(-2*Math.PI*1600/rate))*(grain-rustle);
   const contact=Math.max(0,(part-.64)/.36);
   sample=(rustle*1.65+.18*Math.sin(phase))*Math.sin(Math.PI*part)**2+
    .42*Math.sin(phase)*Math.sin(Math.PI*contact)**2;
  }else if(cue==='opening'){
   // A rising wooden fifth, separate from both the warning and the swing.
   const reply=Math.max(0,(part-.31)/.69);
   sample=.68*Math.sin(Math.PI*part)*Math.sin(2*Math.PI*body*i/rate)*(1-part)+
    .6*Math.sin(Math.PI*reply)**2*Math.sin(2*Math.PI*tail*i/rate);
  }else if(cue==='stamp'||cue==='seedpod'){
   // A wooden knock followed by a small brass ring or two dry seeds.
   const after=Math.max(0,(part-.32)/.68);
   const ring=cue==='stamp'?Math.sin(2*Math.PI*850*i/rate):Math.sin(2*phase)*Math.cos(3*Math.PI*after);
   sample=.78*sample+.4*ring*Math.sin(Math.PI*after)**2;
  }
  clip[i]=i===frames-1?0:gain*sample;
 }
 return clip;
}
