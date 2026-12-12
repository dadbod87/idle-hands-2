import {earnedFieldCertificate,type OutingState} from './outing.ts';

export const MOSSWALK_BOOTS='Mosswalk Boots';
export const MOSSWALK_ICON='/art/outfitting/mosswalk-boots-icon.svg';
export const MOSSWALK_SHEET='/art/outfitting/mosswalk-boots-worn.svg';

export function townMosswalkBoots(outing:OutingState,worn:unknown){
 const owned=earnedFieldCertificate(outing.journal);
 return {owned,worn:owned&&worn===true};
}
