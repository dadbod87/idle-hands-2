const trellis = document.querySelector('#trellis');
const planter = document.querySelector('.planter');
const place = document.querySelector('#place');
const reset = document.querySelector('#reset');
const moveDetail = document.querySelector('#move-detail');
const result = document.querySelector('#result');
const choices = [...document.querySelectorAll('button[data-side]')];

let side = 'left';
let placed = null;
let planterPacked = false;

function render() {
  const preview = placed !== side;
  trellis.dataset.side = side;
  trellis.dataset.preview = String(preview);
  trellis.alt = 'Orchard trellis ' + (preview ? 'preview ' : '') + side + ' of the door';
  const replacesPlanter = side === 'right' && !planterPacked;
  planter.hidden = planterPacked || replacesPlanter;
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.side === side)));
  place.disabled = !preview;
  place.textContent = !preview ? 'Trellis placed'
    : replacesPlanter ? 'Place and pack planter' : 'Place trellis';
  reset.disabled = placed === null;
  moveDetail.textContent = !preview ? 'The path remains clear.'
    : replacesPlanter ? 'The planter returns to the Bag.' : 'This spot leaves the path clear.';
}

choices.forEach(button => button.addEventListener('click', () => {
  side = button.dataset.side;
  result.textContent = '';
  render();
}));
place.addEventListener('click', () => {
  const packedNow = side === 'right' && !planterPacked;
  placed = side;
  planterPacked ||= packedNow;
  result.textContent = packedNow ? 'Trellis placed. Planter packed.' : 'Trellis placed beside the path.';
  render();
});
reset.addEventListener('click', () => {
  placed = null;
  planterPacked = false;
  side = 'left';
  result.textContent = 'Original yard restored.';
  render();
});
render();
