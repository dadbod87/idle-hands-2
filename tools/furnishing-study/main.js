const options = [
  { id: 'settle', name: 'Two-Person Bench', source: 'Carpentry', description: 'Pine and woven cushions. Assembly instructions are widely disputed.' },
  { id: 'boot-rack', name: 'Damp-Boot Rack', source: 'Carpentry', description: 'A tidy landing place for a very untidy afternoon.' },
  { id: 'cabinet', name: 'Apothecary Cabinet', source: 'Carpentry and glasswork', description: 'Little drawers and two prop jars. There is no extra storage.' },
];
const nooks = [
  { id: 'left', name: 'Left nook' },
  { id: 'window', name: 'Window wall' },
  { id: 'door', name: 'By the door' },
];

const catalog = document.querySelector('#catalog');
const nookPicker = document.querySelector('#nooks');
const place = document.querySelector('#place');
const clear = document.querySelector('#clear');
const result = document.querySelector('#result');
const description = document.querySelector('#description');
const placed = document.querySelector('#placed');

const layout = new Map();
let furnishing = options[0];
let nook = nooks[0];

function picture(item) {
  const image = document.createElement('img');
  image.src = './art/' + item.id + '.svg';
  image.alt = '';
  return image;
}

function button(text) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = text;
  return control;
}

const furnitureButtons = options.map(item => {
  const control = button(item.name);
  const label = document.createElement('strong');
  label.textContent = item.name;
  control.replaceChildren(picture(item), label);
  control.onclick = () => { furnishing = item; result.textContent = ''; render(); };
  catalog.append(control);
  return control;
});
const nookButtons = nooks.map(spot => {
  const control = button(spot.name);
  control.onclick = () => { nook = spot; result.textContent = ''; render(); };
  nookPicker.append(control);
  return control;
});

function render() {
  options.forEach((item, i) => furnitureButtons[i].setAttribute('aria-pressed', String(item === furnishing)));
  nooks.forEach((spot, i) => {
    nookButtons[i].setAttribute('aria-pressed', String(nook === spot));
    nookButtons[i].textContent = spot.name + (layout.has(spot) ? ' · furnished' : '');
  });
  placed.replaceChildren(...nooks.flatMap(spot => {
    const contents = layout.get(spot);
    if (!contents && spot !== nook) return [];
    const previewing = spot === nook && contents !== furnishing;
    const shown = previewing ? furnishing : contents;
    const image = picture(shown);
    image.dataset.nook = spot.id;
    image.dataset.item = shown.id;
    if (previewing) image.className = 'ghost';
    image.alt = shown.name + (previewing ? ' preview at ' : ' at ') + spot.name.toLowerCase();
    return [image];
  }));
  description.textContent = furnishing.source + '. ' + furnishing.description;
  const source = nooks.find(spot => layout.get(spot) === furnishing);
  const current = layout.get(nook);
  place.textContent = source && source !== nook ? 'Move here' : 'Place here';
  if (current && current !== furnishing) place.textContent += ' and pack ' + current.name;
  place.disabled = source === nook;
  clear.disabled = !current;
}

place.onclick = () => {
  const source = nooks.find(spot => layout.get(spot) === furnishing);
  if (source) layout.delete(source);
  const packed = layout.get(nook);
  layout.set(nook, furnishing);
  result.textContent = furnishing.name + (source ? ' moved into place.' : ' placed.') + (packed ? ' ' + packed.name + ' packed.' : '');
  render();
};
clear.onclick = () => {
  const removed = layout.get(nook);
  if (!removed) return;
  layout.delete(nook);
  result.textContent = removed.name + ' packed.';
  render();
};
render();
