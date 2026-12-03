import {armor,armorContact} from './armor-model.mjs';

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
    const {damage,wear} = armorContact(item,impact);
    panels[index].textContent = damage + ' damage taken · ' + wear + ' condition lost';
  });
}

controls.addEventListener('change', showComparison);
showComparison();
