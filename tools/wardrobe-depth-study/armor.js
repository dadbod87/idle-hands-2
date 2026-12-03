const armor = [
  {
    key: 'jerkin',
    name: 'Hedgehide Jerkin',
    absorb: 1,
    wear: { glancing: 1, heavy: 3 },
    service: 'Patch at the sewing table',
    source: 'Woodland tailoring pattern',
  },
  {
    key: 'plate',
    name: 'Sluicekeeper’s Plate',
    absorb: 2,
    wear: { glancing: 2, heavy: 4 },
    service: 'Refit at the forge',
    source: 'Dry-side forge pattern',
  },
];

const impacts = { glancing: 2, heavy: 4 };
const comparison = document.querySelector('#armor-comparison');
const controls = document.querySelector('#impact');
const panels = armor.map(item => {
  const panel = document.createElement('article');
  const heading = document.createElement('h3');
  heading.textContent = item.name;
  const source = document.createElement('p');
  source.className = 'armor-source';
  source.textContent = item.source;
  const readout = document.createElement('p');
  readout.className = 'impact-tally';
  const service = document.createElement('p');
  service.textContent = item.service;
  panel.append(heading, source, readout, service);
  comparison.append(panel);
  return readout;
});
comparison.setAttribute('aria-live', 'polite');

function showComparison() {
  const impact = controls.querySelector('input:checked').value;
  armor.forEach((item, index) => {
    const damage = Math.max(1, impacts[impact] - item.absorb);
    panels[index].textContent = damage + ' damage taken · ' + item.wear[impact] + ' condition lost';
  });
}

controls.addEventListener('change', showComparison);
showComparison();
