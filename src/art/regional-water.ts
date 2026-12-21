export function regionalGroundArt(room:'mossbank'|'hidden-valley'|'quay'){
 if(room==='quay')return '/art/quay/strand.svg';
 return '/art/'+room+'/ground-water.svg';
}
