export const FIT_KIT={
 blade:{name:'Clearing blade',role:'Quick close-range attacks',slot:'main',hands:1,source:'Pumpworks inspection',rarity:'Uncommon'},
 bow:{name:'Field bow',role:'More reach · stand still to draw',slot:'main',hands:2,source:'Survey locker',rarity:'Common'},
 maul:{name:'Gatekeeper’s Maul',role:'Heavy counter · longer recovery',slot:'main',hands:2,source:'Smith’s order concept',rarity:'Rare'},
 buckler:{name:'Wicket Buckler',role:'Pairs with a one-hand item · timed Brace',slot:'off',hands:1,source:'Carpenter’s order concept',rarity:'Uncommon'},
} as const;
type KitId=keyof typeof FIT_KIT;
type Main=Exclude<KitId,'buckler'>;
type Fit={revision:number;main:Main|null;off:'buckler'|null};
export const firstFit=():Fit=>({revision:0,main:'blade',off:'buckler'});

export function inspectFit(fit:Fit,item:KitId){
 const choice=FIT_KIT[item];
 const already=fit[choice.slot]===item;
 let main=fit.main;
 let off=fit.off;
 if(!already){
  if(item==='buckler'){
   off=item;
   if(main&&FIT_KIT[main].hands===2)main=null;
  }else{
   main=item;
   if(choice.hands===2)off=null;
  }
 }
 const packed=[fit.main!==main?fit.main:null,fit.off!==off?fit.off:null].filter((id):id is KitId=>id!==null);
 return {item,revision:fit.revision,already,main,off,packed};
}

export function confirmFit(fit:Fit,intent:{item:KitId;revision:number}){
 if(fit.revision!==intent.revision)return null;
 const selected=inspectFit(fit,intent.item);
 if(selected.already)return fit;
 return {revision:fit.revision+1,main:selected.main,off:selected.off};
}
