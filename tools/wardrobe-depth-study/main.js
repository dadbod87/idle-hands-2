const options = [
  { id: 'jerkin', name: 'Hedgehide Jerkin', slot: 'torso', label: 'Uncommon', detail: 'Soft leather, laced front. A woodland tailoring pattern.' },
  { id: 'plate', name: 'Sluicekeeper’s Plate', slot: 'torso', label: 'Rare', detail: 'Overlapping plates and wide shoulders. A Dry-side forge pattern.' },
  { id: 'visor', name: 'Brass Visor', slot: 'head', label: 'Uncommon', detail: 'An open face for a deep-works challenge reward.' },
  { id: 'boots', name: 'Mosswalk Boots', slot: 'feet', label: 'Common', detail: 'Green leather and deep soles. A lesson in finding the dry part of a trail.' },
];
const areas = ['torso', 'head', 'feet'];
const fit = {};
const artFrames = { torso: '16 30 32 30', head: '15 3 34 31', feet: '15 54 36 22' };
const svgNamespace = 'http://www.w3.org/2000/svg';
const deck = document.querySelector('#options');
const caption = document.querySelector('#worn');
const detail = document.querySelector('#detail');

const choices = options.map(item => {
  const control = document.createElement('button');
  control.type = 'button';
  const art = document.createElementNS(svgNamespace, 'svg');
  art.classList.add('item-art');
  art.setAttribute('aria-hidden', 'true');
  art.setAttribute('viewBox', artFrames[item.slot]);
  const tile = document.createElementNS(svgNamespace, 'image');
  tile.setAttribute('href', './art/' + item.id + '.svg');
  tile.setAttribute('width', '64');
  tile.setAttribute('height', '80');
  art.append(tile);
  const name = document.createElement('strong');
  name.textContent = item.name;
  const origin = document.createElement('small');
  origin.textContent = item.label + ' · ' + item.slot;
  origin.dataset.quality = item.label.toLowerCase();
  control.append(art, name, origin);
  control.onclick = () => {
    const previous = fit[item.slot];
    if (previous === item) delete fit[item.slot];
    else fit[item.slot] = item;
    detail.textContent = (previous === item ? 'Packed. ' : previous ? previous.name + ' packed. ' : '') + item.detail;
    render();
  };
  deck.append(control);
  return control;
});

function render() {
  options.forEach((item, index) => choices[index].setAttribute('aria-pressed', String(fit[item.slot] === item)));
  for (const slot of areas) {
    const sprite = document.getElementById(slot);
    const item = fit[slot];
    if (item) sprite.src = './art/' + item.id + '.svg';
    sprite.hidden = !item;
  }
  const names = areas.flatMap(slot => fit[slot] ? [fit[slot].name] : []);
  const worn = names.length ? names.join(' · ') : 'Everyday clothes';
  caption.textContent = worn;
  document.querySelector('#outfit').setAttribute('aria-label', 'Preview outfit · ' + worn);
}
render();
