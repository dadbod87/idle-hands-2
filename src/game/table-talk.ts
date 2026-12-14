import {visitors} from './open-house.ts';

// Each pair has a single conversation. Seating order never changes the punchline.
const exchanges:Record<string,readonly [string,string]>={
 '0-1':['I brought the menu back. Somebody ate the corner.','That was the children’s portion.'],
 '0-2':['There’s a boot in my book bag.','Keep it. I’ve got a spare foot coming on Thursday.'],
 '0-3':['Do you ever get a word in with that chair?','We had a falling-out. I leaned back too far.'],
 '0-4':['I’ve been waiting for my parcel since nine.','Good news. It’s still nine.'],
 '0-5':['Sign here to say you received the berries.','I can do a paw print. You’ll have to hold the paper down.'],
 '1-2':['Your spare boot has a lovely view. Is it taken?','You can have it till spring. Then I’ll need the toe back.'],
 '1-3':['My upstairs neighbor drags a chair about at all hours.','Terribly sorry. We’re learning to waltz.'],
 '1-4':['My rent is due at ten.','I can get you another hour. How long do you need it to last?'],
 '1-5':['Does the court recognize a lease written on a leaf?','It did. Then the clerk pressed it into the wrong book.'],
 '2-3':['I found a sock wedged down the side of your chair.','Keep your voice down. It’s a surprise for the footstool.'],
 '2-4':['Can you put me down for a wake-up call at six?','Certainly. Which day shall I start trying?'],
 '2-5':['How do you keep all four paws dry?','I step in the same puddle four times. Saves wondering.'],
 '3-4':['I’d like a table for two at nine.','Very good. Will your chair require a chair?'],
 '3-5':['My chair would like to dispute a parking ticket.','It was standing in a loading bay. All four legs.'],
 '4-5':['The fine doubles for every hour you’re late.','I’ve seen your clock. I’ll risk it.'],
};

export function tableTalk(signed:readonly boolean[],first:number,second:number){
 if(first===second||!Number.isInteger(first)||!Number.isInteger(second)||!signed[first]||!signed[second])return;
 const a=Math.min(first,second),b=Math.max(first,second);
 const lines=exchanges[a+'-'+b];
 if(!lines)return;
 return [{name:visitors[a][0],line:lines[0]},{name:visitors[b][0],line:lines[1]}];
}
