import './item-origin.css';

const QUALITY_NAMES={
 common:'Common',
 uncommon:'Uncommon',
 rare:'Rare',
} as const;

export type ItemOrigin={quality:keyof typeof QUALITY_NAMES;source:string};

const ORIGINS:Readonly<Partial<Record<string,ItemOrigin>>>={
 'catalog-apron':{quality:'uncommon',source:'Sewing table after crafting two different furnishings'},
 'copperwork-gloves':{quality:'uncommon',source:'Sewing table after collecting gold edging'},
 'field:rod':{quality:'common',source:'Survey locker'},
 'field:bow':{quality:'common',source:'Survey locker'},
 'field:staff':{quality:'common',source:'Survey locker'},
 'field:vest':{quality:'common',source:'Loan from the survey locker'},
 'field:blade':{quality:'uncommon',source:'Pumpworks inspection reward'},
 'field:riveted':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'field:plate':{quality:'rare',source:'Crafted at the Dry-side forge after claiming the Overdue Gauge'},
 'field:river-pin':{quality:'uncommon',source:'Completed all three Riverwalk survey finds'},
 'field:stormglass':{quality:'rare',source:'Forged after finishing Wren’s Mossbank survey'},
 'field:repeater':{quality:'uncommon',source:'Forged after recovering the Flooded Archive chart'},
 'field:pike':{quality:'uncommon',source:'Crafted at the Dry-side forge after your survey'},
 'field:maul':{quality:'rare',source:'Crafted at the Dry-side forge after your survey'},
 'field:buckler':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'field:field-dressing':{quality:'common',source:'Folded at the sewing table after your survey'},
 'field:night-lantern':{quality:'rare',source:'Dry-side forge after the Collector’s Gauge'},
 'field:lantern':{quality:'uncommon',source:'Crafted at the Dry-side forge'},
 'tool:saw':{quality:'common',source:'Nella’s free carpentry lesson'},
 kerchief:{quality:'common',source:'Crafted at the sewing table'},
 'field:jerkin':{quality:'uncommon',source:'Sewing table after two woodland repairs'},
 'work-trousers':{quality:'common',source:'Sewing table after your trail kerchief'},
 'market-shirt':{quality:'common',source:'Sewing table after your trail kerchief'},
 'hat:inkwood':{quality:'uncommon',source:'Inkwood trail reward'},
 'hat:clerk':{quality:'uncommon',source:'Pine workshop reward'},
 'hat:valve':{quality:'uncommon',source:'Mite cache in Lower Pumpworks'},
 'hat:brass':{quality:'rare',source:'Collector’s Gauge and Archive Chart'},
 coat:{quality:'uncommon',source:'Crafted at the sewing table'},
 'mosswalk-boots':{quality:'uncommon',source:'Wind and soft-bank repairs'},
 'rain-cape':{quality:'uncommon',source:'Crafted at the sewing table'},
 naturalist:{quality:'common',source:'Neighborhood tree studies'},
 'woodland-certificate':{quality:'uncommon',source:'Woodland repair quest'},
 'alder-swatch':{quality:'uncommon',source:'Wren’s Mossbank survey'},
 'cider-print':{quality:'rare',source:'Hidden Valley’s first pressing'},
 'notice-hanging':{quality:'rare',source:'Crafted at the sewing table'},
 'bag:alder-offcut':{quality:'uncommon',source:'Sawmill drying rack after Wren’s survey'},
 'bag:alder-bird-box':{quality:'uncommon',source:'Made to order at Wren’s sawmill'},
 'drainage-permit':{quality:'rare',source:'Restored the Survey Annex in Lower Pumpworks'},
 'makers-ribbon':{quality:'uncommon',source:'Finished two kinds of work for the Market Shelter'},
 'pond-print':{quality:'uncommon',source:'Founders’ Pond observations'},
 'briar-print':{quality:'uncommon',source:'Won the Briar Hollow practice bout'},
 'quay-print':{quality:'uncommon',source:'Recorded three tide marks at Bellwether Quay'},
 'river-crew-card':{quality:'uncommon',source:'Completed a paired Riverwalk reading and stamped the card'},
 'mossward-plaque':{quality:'uncommon',source:'Passed the wide-sweep drill in Briar Hollow'},
 'filter-mite-key':{quality:'uncommon',source:'Filter mite cache in the Valve gallery'},
 'archive-chart':{quality:'uncommon',source:'Flooded Archive chest'},
 'collector-gauge':{quality:'rare',source:'Collector’s chest'},
 'collector-dial':{quality:'rare',source:'Collector rematch'},
 'bag:planter':{quality:'common',source:'Crafted at the workshop bench'},
 'bag:stool':{quality:'common',source:'Starter furnishing'},
 'bag:rug':{quality:'common',source:'Starter furnishing'},
 'bag:lamp':{quality:'common',source:'Starter furnishing'},
 'bag:crate':{quality:'common',source:'Starter furnishing'},
 'bag:shelf':{quality:'common',source:'Starter furnishing'},
 'bag:easel':{quality:'uncommon',source:'Crafted at the pine finishing rack'},
 'bag:letterbox':{quality:'uncommon',source:'Neighborhood letterbox commission'},
 'bag:teapot':{quality:'uncommon',source:'Three café tastings'},
 'bag:two-person-bench':{quality:'common',source:'Crafted at the workshop bench'},
 'bag:damp-boot-rack':{quality:'common',source:'Crafted at the workshop bench'},
 'bag:committee-wind-chime':{quality:'uncommon',source:'Workshop bench after Pond Watch'},
 'bag:orchard-trellis':{quality:'uncommon',source:'Workshop bench after First Pressing'},
 'bag:kiln-patchwork-screen':{quality:'uncommon',source:'Workshop bench after opening the Silt kiln chest'},
 'bag:river-reed-runner':{quality:'uncommon',source:'Workshop bench after the Riverwalk survey'},
 'bag:workshop-timekeeper':{quality:'uncommon',source:'Workshop bench after your first planter'},
 'bag:apothecary-cabinet':{quality:'uncommon',source:'Workshop bench after the Brave teapot'},
 'bag:orchard-snack':{quality:'common',source:'Packed from two orchard apples'},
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
