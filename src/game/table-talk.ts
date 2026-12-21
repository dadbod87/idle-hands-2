import {visitors} from './open-house.ts';

// Each pair has two courses. Seating order never changes the punchline.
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

// A second round follows the first joke without spending food or recording a visit.
const seconds:typeof exchanges={
 '0-1':['The children sent me a thank-you note.','They signed it in crumbs. Please keep it flat.'],
 '0-2':['It’s Thursday. Where do I deliver this foot?','Leave it on the step. It knows the way from there.'],
 '0-3':['I brought a letter of apology from the chair.','In pencil. It knows how I feel about permanent markers.'],
 '0-4':['My parcel says NEXT DAY.','That’s a lovely theory.'],
 '0-5':['Your paw print went through to the next parcel.','Then I’ll have that one too, thank you.'],
 '1-2':['I’ve put curtains up in the boot.','Lovely. Could you open them? I’m trying to find my toes.'],
 '1-3':['The waltz is coming along nicely.','We’ve entered the pairs competition. It’s bringing a stool.'],
 '1-4':['Could I pay last month’s rent tomorrow?','You already did. I’ll give you yesterday’s receipt.'],
 '1-5':['Where did you find my lease?','Under L. We’ve had a word with the clerk.'],
 '2-3':['Did the footstool like the sock?','Very much. It’s asked for three more.'],
 '2-4':['You woke the whole street.','You asked for a call at six. I didn’t catch the house number.'],
 '2-5':['There are five wet paw prints on my floor.','I went back to check.'],
 '3-4':['The chair would like a cushion.','Of course. Has it mentioned any allergies?'],
 '3-5':['The chair has decided to pay the fine.','Excellent. We accept loose change from between the cushions.'],
 '4-5':['Your fine is now a hundred and twenty years overdue.','It was nine when I sat down.'],
};

export function tableTalk(signed:readonly boolean[],first:number,second:number,course:1|2=1){
 if(first===second||!Number.isInteger(first)||!Number.isInteger(second)||!signed[first]||!signed[second])return;
 const a=Math.min(first,second),b=Math.max(first,second);
 const lines=(course===2?seconds:exchanges)[a+'-'+b];
 if(!lines)return;
 return [{seat:a,name:visitors[a][0],line:lines[0]},{seat:b,name:visitors[b][0],line:lines[1]}];
}
