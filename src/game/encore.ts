// The paired visit already has one server-issued timestamp shared by just
// these two players. No message, reward, new save data or synchronization.
const phrases=['123','321','132','213','231','312','113','331','212','323','131','232'] as const;
export type Bell=1|2|3;
export function splitSong(owner:string,peer:string,until:number){
 if(!owner||!peer||owner===peer||!Number.isSafeInteger(until)||until<=0)return;
 const lead=until%phrases.length;
 const reply=(lead+1+Math.floor(until/phrases.length)%(phrases.length-1))%phrases.length;
 const first=owner<peer; // Both clients must agree regardless of locale.
 return {owner,peer,until,first,send:phrases[first?lead:reply],play:phrases[first?reply:lead]};
}
export type Song=NonNullable<ReturnType<typeof splitSong>>;
export function strike(song:Song,played:string,bell:Bell){
 const next=played+bell;
 if(played===song.play)return played;
 return song.play.startsWith(next)?next:'';
}
