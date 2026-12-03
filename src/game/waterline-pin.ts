import {RIVER_SPOT_IDS,type SharedRiverSurvey} from './river-survey.ts';

export const WATERLINE_PIN_NAME='Riverwalk Waterline Pin';
export const WATERLINE_PIN_ART='/art/river/waterline-pin.svg';

export function waterlinePin(survey:SharedRiverSurvey|undefined){
 const owned=!!survey&&survey!=='unavailable'&&survey.recorded.length===RIVER_SPOT_IDS.length;
 return {owned,worn:owned&&survey.pinWorn===true};
}
