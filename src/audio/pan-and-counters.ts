// Short, dry actions. A single voice owns the pan and jar so a fast
// sequence of strokes cannot leave several pans boiling at once.
export const kitchen=['strike-match','snuff','pluck-fruit','crush-fruit','slice-fruit','wooden-spoon','jar-lid'] as const;
export const counters=['ram-stamp','ram-pull','fleece-bell','bat-toss','basket-pop','skep-thump','sling-cake','clasp-riposte','catch-cord','light-prism','cross-claws'] as const;
export type KitchenCue=typeof kitchen[number];
export type CounterCue=typeof counters[number];
const lengths={
 'strike-match':.384,'snuff':.272,'pluck-fruit':.257,'crush-fruit':.187,'slice-fruit':.157,'wooden-spoon':.337,'jar-lid':.227,
 'ram-stamp':.475,'ram-pull':.331,'fleece-bell':.568,'bat-toss':.241,'basket-pop':.276,'skep-thump':.524,'sling-cake':.531,'clasp-riposte':.283,'catch-cord':.197,'light-prism':.467,'cross-claws':.317,
};

export function actionSound(cue:KitchenCue|CounterCue,rate:number){
 const out=new Float32Array(Math.ceil(lengths[cue]*rate));
 let seed=304;
 function note(time:number,hz:number,slope:number,life:number,level:number,rough=0){
  const begin=Math.round(rate*time);
  let grain=0;
  for(let i=begin;i<Math.min(begin+life*rate*6,out.length);i++){
   const t=(i-begin)/rate;
   seed=Math.imul(1664525,seed)+1013904223|0;
   grain=grain*.52+(seed/2147483648)*.48;
   const phase=Math.PI*2*t*(hz+slope*t/2);
   const edge=Math.min(1,t/.002,(out.length-1-i)/(.014*rate));
   out[i]+=level*edge*Math.exp(-t/life)*((1-rough)*Math.sin(phase)+rough*grain);
  }
 }
 switch(cue){
  case 'strike-match':
   note(0,1770,-4800,.025,.09,.87);
   note(.037,277,85,.037,.12,.73);
   note(.11,784,52,.063,.045);
   note(.164,1175,0,.042,.035);
   break;
  case 'snuff':
   note(0,525,-1020,.052,.085,.91);
   note(.036,204,-315,.043,.09,.67);
   break;
  case 'pluck-fruit':
   note(0,460,-320,.042,.09,.94);note(.029,502,1640,.038,.107);
   note(.068,885,470,.047,.058);break;
  case 'crush-fruit':
   note(0,214,-700,.032,.139,.28);
   for(let i=0;i<5;i++)note(.012+i*.018,305+i*58,2400,.008,.06,.34);
   break;
  case 'slice-fruit':
   note(0,1600,-3300,.03,.138,.91);note(.068,222,-660,.019,.13);
   note(.069,612,-240,.011,.071);break;
  case 'wooden-spoon':
   note(0,430,-880,.078,.102,.91);
   for(let i=0;i<6;i++)note(.02+.031*i,260+41*(i%3),1740,.023,.034);
   note(.197,716,0,.027,.068);note(.197,1034,0,.029,.046);break;
  case 'jar-lid':
   note(0,1459,-60,.028,.071);note(.006,2311,-70,.028,.038);
   note(.054,638,-2960,.026,.12);note(.064,309,-960,.031,.102,.26);break;
  case 'ram-stamp':
   for(const t of [0,.21]){
    note(t,181,-421,.052,.18,.46);note(t+.016,107,-135,.064,.09);
   }
   break;
  case 'ram-pull':
   note(0,310,1880,.091,.14,.23);note(.032,435,1160,.058,.082);
   break;
  case 'fleece-bell':
   note(0,982,-14,.104,.13);note(0,2211,-11,.055,.048);
   note(.11,1469,-7,.096,.1);note(.11,3050,-21,.043,.031);
   break;
  case 'bat-toss':
   note(0,845,3810,.026,.32);
   note(.085,1310,-2940,.035,.31);
   break;
  case 'basket-pop':
   note(0,243,-1110,.036,.26,.3);
   note(.037,678,710,.052,.19);
   note(.051,1017,920,.036,.11);
   break;
  case 'skep-thump':
   note(0,128,-204,.058,.15,.36);
   note(.034,341,-290,.029,.07,.62);
   for(let n=0;n<3;n++)note(.078+n*.064,245+16*n,350,.067,.024,.1);
   note(.262,1060,88,.054,.052);
   break;
  case 'sling-cake':
   note(0,250,3900,.065,.08,.75);note(.07,788,-1770,.063,.042);
   note(.355,182,-630,.036,.14,.43);
   note(.376,332,2410,.03,.076,.23);note(.415,682,-400,.018,.059);
   break;
  case 'clasp-riposte':
   // A brass spring gives way, then the loose stamp whistles up.
   note(0,245,-780,.023,.11,.62);note(.005,1512,0,.044,.084);
   note(.008,2277,-40,.031,.052);note(.04,481,3690,.07,.077,.12);
   break;
  case 'catch-cord':
   note(0,183,2050,.047,.115,.16);note(.012,369,3580,.041,.066);
   note(.078,1320,-1300,.019,.053);break;
  case 'light-prism':
   for(const [j,hz] of [740,1109,1480].entries()){
    note(.034*j,hz,0,.095,.063);note(.034*j,hz*2.02,0,.05,.021);
   }
   break;
  case 'cross-claws':
   for(const dir of [-1,1]){
    const at=dir<0?0:.083;
    note(at,179+dir*22,-500,.049,.13,.22);
    note(at,687+dir*135,-560,.021,.111,.54);
    note(at+.017,1428,0,.022,.044);
   }
   break;
 }
 return out;
}
