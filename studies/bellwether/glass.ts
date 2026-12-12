// A two-color leaded panel. Any composition that fits the customer's brief wins.
export const finishes=[
 ['Lagoon','#194e54','#86efe0'],['Marigold','#783d24','#ffdc66'],
 ['Wild rose','#722449','#ff98a0'],['Foxglove','#3f306c','#d8b2ff'],
 ['Seaglass','#165461','#ecffcd'],['Kiln fire','#472732','#ff8051']
] as const;
export const commissions=[
 ['Harbor star','0010001110111110111000100'],
 ['First sail','0010000110011110000011111'],
 ['North fir','0010001110001001111100100'],
 ['Signal fire','0001000110011011111101110'],
 ['Pear harvest','0001000100011101111101110'],
 ['Home light','0010001110111111101111011'],
 ['Breakers','0000001110100100000111111'],
 ['Shell','0111011111101010111000100'],
 ['Ferry bell','0010001110011101111100100'],
 ['Sounding line','0010000100101010111000100'],
 ['Reed pool','1000110101011100010011111'],
 ['Moon gate','0111011011100011000110001']
] as const;
export type Panel={bits:string;finish:number};
export type Glass={completed:number;front:Panel|null;gallery:Panel[]};
export const freshGlass=():Glass=>({completed:0,front:null,gallery:[]});
export const finishCount=(books:number)=>Math.min(finishes.length,Math.floor(books/2)+1);
export function order(n:number){
 const [name,bits]=commissions[n%commissions.length];
 let cells:string=bits;
 for(let i=0;i<Math.floor(n/commissions.length)%4;i++){
  const previous=cells;
  cells=Array.from({length:25},(_,j)=>previous[(4-j%5)*5+Math.floor(j/5)]).join('');
 }
 return {name,bits:cells};
}
export function counts(bits:string){
 const rows=[0,0,0,0,0],cols=[0,0,0,0,0];
 for(let i=0;i<25;i++)if(bits[i]==='1'){rows[Math.floor(i/5)]++;cols[i%5]++}
 return [...rows,...cols];
}
export function matches(n:number,bits:string){
 if(typeof bits!=='string'||!/^[01]{25}$/.test(bits))return false;
 const target=counts(order(n).bits);
 return counts(bits).every((v,i)=>v===target[i]);
}
export function fire(glass:Glass,book:number,job:number,panel:Panel){
 if(book<2||glass.completed!==job||!matches(job,panel.bits)||!Number.isInteger(panel.finish)||
    panel.finish<0||panel.finish>=finishCount(book))return glass;
 const piece={bits:panel.bits,finish:panel.finish};
 return {completed:job+1,front:piece,gallery:[piece,...glass.gallery].slice(0,12)};
}
export function pane({bits,finish}:Panel){
 const [,dark,light]=finishes[finish];
 return '<rect x="-2" y="-2" width="54" height="54" rx="3" fill="#f3cc7d" stroke="#442f2c" stroke-width="2"/>'+
  Array.from(bits,(v,i)=>`<rect x="${10*(i%5)}" y="${10*Math.floor(i/5)}" width="10" height="10" fill="${v==='1'?light:dark}" stroke="#342929" stroke-width="1"/>`).join('');
}
