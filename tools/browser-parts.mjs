// Keep the full local shard map authoritative. Only whole files can move to
// an isolated companion job. New specs default to the primary job.
const companion={
 '1':['allotment-runtime','allotment-study','commons-life','map-landmark-walk',
      'places-search','town-variety','weather-readability','workbench-outing','workshop',
      'loom','pilot','scenery-retention','workshop-rugs','return-post'],
 '2':['design-commission','design-garden','design-woodland','gathering-family','gathering-study',
      'market-shelter','mossbank','neighborhood-study','riverwalk-crew','serving-family',
      'survey-annex','woodland-outing','town-expansion','first-morning','orchard-practice',
      'solo-hollow','field-controller'],
 '3':['home-builders','lower-pumpworks','shared-pumpworks','shared-trades','unclaimed-parcel'],
};

export function browserPart(groups,shard,part){
 const files=groups[shard];
 if(!Object.hasOwn(companion,shard)||!['primary','companion'].includes(part))
  throw Error('Choose an existing browser shard and part.');
 const split=new Set(companion[shard].map(name=>name+'.spec.ts'));
 if(!files||split.size>=files.length||[...split].some(file=>!files.includes(file)))
  throw Error('Reconcile the browser part with its complete shard.');
 return files.filter(file=>split.has(file)===(part==='companion'));
}

// Compare with independent Playwright collection of the full group. A green
// exit alone could include skips, retries, focused tests or an empty file.
export function verifyBrowserPart(files,collection,report){
 function* specs(suites){
  for(const suite of suites){
   yield* suite.specs??[];
   yield* specs(suite.suites??[]);
  }
 }
 const ids=(source,actual)=>{
  const seen=new Set(),covered=new Set();
  if(source.errors.length)throw Error('Browser runner errors.');
  for(const spec of specs(source.suites)){
   if(!files.includes(spec.file)){
    if(actual)throw Error('Unexpected file '+spec.file);
    continue;
   }
   for(const test of spec.tests){
    const key=JSON.stringify([spec.file,spec.id,test.projectId]);
    if(!spec.id||seen.has(key))throw Error('Missing or duplicate identity in '+spec.file);
    if(actual&&(test.expectedStatus!=='passed'||test.status!=='expected'||
     test.results.length!==1||test.results[0].status!=='passed'))
     throw Error('Expected exactly one pass for '+spec.title);
    seen.add(key);
    covered.add(spec.file);
   }
  }
  if(covered.size!==files.length)throw Error('Incomplete browser file coverage.');
  return seen;
 };
 const expected=ids(collection,false),actual=ids(report,true);
 if(expected.size!==actual.size||[...expected].some(key=>!actual.has(key)))
  throw Error('Browser case identities differ from collection.');
 return actual.size;
}
