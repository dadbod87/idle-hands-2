import {favoritePlaces} from './places-favorites.ts';
import {nearbyOutfitList,type OutfitScope} from './nearby-outfits.ts';
import {placesView} from '../game/places-view.ts';
import type {WorkshopState} from '../game/live-workshop.ts';
import type {Point, Room, Stop} from '../game/world.ts';
import {townMap,type MapResident} from './town-map.ts';
import {regionalMap} from './mossbank-map.ts';
import {isLowerRoom} from '../game/lower-pumpworks-room.ts';
import type {LowerProgress} from '../game/lower-pumpworks.ts';
import {lowerPumpworksMap} from './lower-pumpworks-map.ts';
type PlacesRefresh=(peers:readonly MapResident[]|null,lowerProgress?:LowerProgress)=>void;

export function renderPlaces(body: HTMLElement, options: {
 room: Room; position: Point; stops: Stop[]; state: WorkshopState; goal: {id: string; destination?: string};
 now: number; wave?:()=>Promise<void>; peers?:readonly MapResident[]|null; neighborhood?: {districtId: string; ownerPlotId?: string}; walk: (stop: Stop) => void; inspectOutfit?:(id:string)=>void; outfitScope?:OutfitScope;
 lowerProgress?:LowerProgress;
 focusDestination?:string;
 favoriteOwner?:string;
 coastalTrip?:HTMLElement;
}):PlacesRefresh {
 if(isLowerRoom(options.room)){
  const chart=lowerPumpworksMap(options.room,options.position,options.stops,options.lowerProgress??null,options.walk);
  body.append(chart.element);
  if(options.focusDestination)chart.focusStop(options.focusDestination);
  return (_peers,progress)=>{if(progress)chart.updateProgress(progress);};
 }
 const view = placesView(options.room, options.stops, options.state, options.goal, options.now, options.neighborhood);
 const regionalRoom=options.room==='quay'||options.room==='mossbank'||options.room==='hidden-valley'?options.room:null;
 if(!regionalRoom){
  const intro = document.createElement('p');
  intro.className = 'places-intro';
  intro.textContent = 'Choose a place to walk. Inspect or enter when you arrive.';
  body.append(intro);
 }

 const appendStops = (host: HTMLElement, stops: Stop[]) => {
  for (const stop of stops) {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'destination';
   button.textContent = 'Walk to ' + stop.name + ' →';
   button.dataset.destination = stop.id;
   button.onclick = () => options.walk(stop);
   host.append(button);
  }
 };

 const browse = document.createElement('div');
 const favorites=options.room==='square'&&options.favoriteOwner
  ?favoritePlaces(options.stops,options.favoriteOwner,options.walk):undefined;
 if(favorites)browse.append(favorites.shortcuts);
 const regional=regionalRoom?regionalMap(regionalRoom,options.position,options.stops,options.walk,options.peers,options.wave):undefined;
 if(regional)browse.append(regional.element);
 const outfits=options.inspectOutfit?nearbyOutfitList(options.room,options.position,options.outfitScope??{},options.inspectOutfit):undefined;
 if(outfits){outfits.update(options.peers);browse.append(outfits.section);}
 const updateResidents=(peers:readonly MapResident[]|null)=>{
  outfits?.update(peers);
  regional?.updateResidents(peers);
  map?.updateResidents(peers);
 };
 if (view.primary.length) {
  const heading = document.createElement('h3');
  heading.textContent = view.heading;
  const primary = document.createElement('section');
  primary.className = 'places-primary';
  primary.setAttribute('aria-label', view.heading);
  appendStops(primary, view.primary);
  browse.append(heading, primary);
 }
 const trip=options.coastalTrip;
 const berth=document.createElement('div');
 if(trip){berth.append(trip);browse.append(berth)}
 const map = options.room==='square'?townMap(options.position,options.stops,options.walk,options.peers,options.wave):undefined;
 if (map) browse.append(map.element);
 for (const group of view.groups) {
  const detail = document.createElement('details');
  const summary = document.createElement('summary');
  detail.className = 'places-group';
  detail.dataset.placesGroup = group.id;
  summary.textContent = group.title + ' · ' + group.stops.length;
  detail.append(summary);
  appendStops(detail, group.stops);
  browse.append(detail);
 }
 if(favorites)browse.append(favorites.editor);
 body.append(browse);

 if (!view.groups.length) return updateResidents;
 const label = document.createElement('label');
 label.className = 'places-search';
 label.textContent = 'Find a place';
 const input = document.createElement('input');
 input.type = 'search';
 input.autocomplete = 'off';
 input.enterKeyHint = 'search';
 label.append(input);

 const status = document.createElement('p');
 status.className = 'places-search-status';
 status.setAttribute('role', 'status');
 const results = document.createElement('section');
 results.setAttribute('aria-label', 'Matching places');
 results.hidden = true;

 // Chromium does not account for the sticky title when tabbing to a result.
 const keepFocusInView = (event: FocusEvent) => {
  const target = event.target;
  const dialog = body.closest('dialog');
  const header = dialog?.querySelector('.dialog-head');
  if (!(target instanceof HTMLElement) || !target.matches(':focus-visible') || !dialog || !header) return;
  const bounds = target.getBoundingClientRect();
  const top = header.getBoundingClientRect().bottom + 8;
  const bottom = dialog.getBoundingClientRect().bottom - 8;
  if (bounds.top < top) dialog.scrollTop += bounds.top - top;
  else if (bounds.bottom > bottom) dialog.scrollTop += bounds.bottom - bottom;
 };
 label.addEventListener('focusin', keepFocusInView);
 results.addEventListener('focusin', keepFocusInView);
 browse.addEventListener('focusin', keepFocusInView);

 // This field belongs to a dialog form. Its Search key should stay within
 // the results, with walking still a separate action.
 input.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  if (!results.hidden) results.querySelector('button')?.focus();
 });

 const searchKey = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
 const searchable = options.stops.map(stop => ({stop, name: searchKey(stop.name)}));
 input.addEventListener('input', () => {
  const query = searchKey(input.value).trim();
  browse.hidden = query.length > 0;
  results.hidden = !query;
  results.replaceChildren();
  if (!query) {
   if(trip)berth.append(trip);
   status.textContent = '';
   return;
  }
  const terms = query.split(/\s+/);
  const matches = searchable.filter(({name}) => terms.every(term => name.includes(term)));
  const keywords='bellwether quay coast tide survey '+(trip?.hasAttribute('data-quay-road')?'marks beach iona lamp signal':'chart');
  const coast=trip&&terms.every(term=>keywords.includes(term));
  const count=matches.length+Number(!!coast);
  status.textContent = count === 0 ? 'No matching places here.' : count === 1 ? '1 place found' : count + ' places found';
  if(coast)results.append(trip);
  appendStops(results, matches.map(({stop}) => stop));
 });
 body.insertBefore(label, browse);
 body.insertBefore(status, browse);
 body.insertBefore(results, browse);
 return updateResidents;
}
