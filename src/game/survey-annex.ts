import {z} from 'zod';
import type {Stop} from './world.ts';

export const ANNEX_ACTIONS=['intake','drain','permit'] as const;
export type AnnexAction=typeof ANNEX_ACTIONS[number];
export const ANNEX_STOPS={
 intake:{id:'annex-intake',name:'Intake wheel',point:{x:27.4,y:15.1},text:'Set the intake to the depth marked on your Archive Waterline Chart.'},
 drain:{id:'annex-drain',name:'Drain wheel',point:{x:32.5,y:15.1},text:'Open the release and let the old gauge return to zero.'},
 permit:{id:'annex-permit',name:'Survey desk',point:{x:30,y:13.25},text:'Restore both wheels to print the old drainage permit.'},
} as const satisfies Record<AnnexAction,Stop>;
export const DRAINAGE_PERMIT={
 id:'drainage-permit',
 name:'Permit to Let It Drain',
 art:'/art/pumpworks/drainage-permit.svg',
 alt:'Blue enamel permit with an embossed copper wheel and two inspection stamps',
 story:'Permission to drain water. The water declined to sign.',
} as const;

export const surveyAnnexSchema=z.object({
 intake:z.boolean(),drain:z.boolean(),permit:z.boolean(),
}).strict().refine(state=>!state.permit||state.intake&&state.drain);
export type SurveyAnnex=z.infer<typeof surveyAnnexSchema>;
export const emptyAnnex:Readonly<SurveyAnnex>={intake:false,drain:false,permit:false};

export function workSurveyAnnex(before:SurveyAnnex,action:AnnexAction,hasChart:boolean):
 {next:SurveyAnnex;message:string}|{message:string}{
 if(before[action])return {message:action==='permit'?'The permit is already in your Journal.':'This wheel is already set.'};
 if(!hasChart)return {message:'Bring the Archive Waterline Chart to identify the safe pressure.'};
 if(action==='permit'&&(!before.intake||!before.drain))return {message:'Set the intake and drain wheels first.'};
 return {next:{...before,[action]:true},message:
  action==='intake'?'Intake set to the chart’s waterline.':
  action==='drain'?'Drain open. The gauge is falling.':
  DRAINAGE_PERMIT.name+' added to your Journal.'};
}
