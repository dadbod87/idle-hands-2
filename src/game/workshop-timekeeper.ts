export const TIMEKEEPER_ID='workshop-timekeeper' as const;
export const TIMEKEEPER_RECIPE={
 name:'Department Timekeeper',
 cost:{scrap:1,timber:1,supplies:1},
 durationMs:40*60_000,
} as const;

export function clockHands(minute:number){
 // Town time is cosmetic. Step to a readable five-minute increment.
 const dialMinute=Math.floor(minute/5)*5%720;
 const hand=(angle:number,length:number)=>({x:Math.sin(angle)*length,y:-Math.cos(angle)*length});
 return {
  hour:hand(dialMinute/720*Math.PI*2,7),
  minute:hand(dialMinute%60/60*Math.PI*2,11),
 };
}
