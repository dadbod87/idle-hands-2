import './item-origin.css';

const QUALITY_NAMES={
 common:'Common',
 uncommon:'Uncommon',
 rare:'Rare',
} as const;

export type ItemOrigin={quality:keyof typeof QUALITY_NAMES;source:string};

const ORIGINS:Readonly<Partial<Record<string,ItemOrigin>>>={
 'field:rod':{quality:'common',source:'Survey locker'},
 'field:bow':{quality:'common',source:'Survey locker'},
 'field:staff':{quality:'common',source:'Survey locker'},
 'field:vest':{quality:'common',source:'Loan from the survey locker'},
 'field:blade':{quality:'uncommon',source:'Pumpworks inspection reward'},
 'field:riveted':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'field:maul':{quality:'rare',source:'Crafted at the Dry-side forge after your survey'},
 'field:buckler':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'field:lantern':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'hat:inkwood':{quality:'uncommon',source:'Inkwood trail reward'},
 'hat:clerk':{quality:'uncommon',source:'Pine workshop reward'},
 'hat:brass':{quality:'rare',source:'Collector’s Gauge and Archive Chart'},
 coat:{quality:'uncommon',source:'Crafted at the sewing table'},
 'mosswalk-boots':{quality:'uncommon',source:'Both woodland repair routes'},
 'rain-cape':{quality:'uncommon',source:'Crafted at the sewing table'},
 naturalist:{quality:'common',source:'Neighborhood tree studies'},
 'woodland-certificate':{quality:'uncommon',source:'Woodland repair quest'},
 'alder-swatch':{quality:'uncommon',source:'Wren’s Mossbank survey'},
 'cider-print':{quality:'rare',source:'Hidden Valley’s first pressing'},
 'notice-hanging':{quality:'rare',source:'Crafted at the sewing table'},
 'archive-chart':{quality:'uncommon',source:'Flooded Archive chest'},
 'collector-gauge':{quality:'rare',source:'Collector’s chest'},
 'collector-dial':{quality:'rare',source:'Collector rematch'},
};

export function itemOrigin(id:string){return Object.hasOwn(ORIGINS,id)?ORIGINS[id]:undefined;}

export function originLabel(origin:ItemOrigin){
 const info=document.createElement('span');
 info.className='item-origin';
 info.dataset.quality=origin.quality;
 const name=document.createElement('strong');
 name.className='item-quality';
 name.textContent=QUALITY_NAMES[origin.quality];
 const source=document.createElement('span');
 source.textContent=origin.source;
 info.append(name,source);
 return info;
}
