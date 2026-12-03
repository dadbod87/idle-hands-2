const actor = document.querySelector('#actor');
const rig = document.querySelector('#rig');
const facing = document.querySelector('#facing');
const shirt = document.querySelector('#shirt-fit');
const trousers = document.querySelector('#trousers-fit');
const walk = document.querySelector('#walk');
const status = document.querySelector('#motion-status');
const worn = document.querySelector('#worn');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let timer = 0;
let sheet;

function draw(pose = 0) {
  const frame = Number(facing.value) * 7 + pose;
  actor.style.backgroundPositionX = -frame * 128 + 'px';
  actor.dataset.frame = String(frame);
}

async function refresh() {
  clearInterval(timer);
  status.textContent = '';
  walk.disabled = true;
  const pieces = [];
  if (shirt.checked) pieces.push('Market shirt');
  if (trousers.checked) pieces.push('Work trousers');
  const fit = pieces.length === 2 ? 'both' : shirt.checked ? 'market' : trousers.checked ? 'work' : null;
  sheet = fit ? './generated/' + rig.value + '-' + fit + '.svg' : '/art/variety/resident-' + rig.value + '.svg';
  const requested = sheet;
  const image = new Image();
  image.src = requested;
  try {
    await image.decode();
  } catch {
    if (sheet === requested) status.textContent = 'Generate the motion artwork before opening this study.';
    return;
  }
  if (sheet !== requested) return;
  actor.style.backgroundImage = 'url(' + requested + ')';
  const description = pieces.join(' and ') || 'Everyday clothes';
  worn.textContent = description;
  actor.setAttribute('aria-label', rig.selectedOptions[0].textContent + ' in ' + description);
  draw();
  walk.disabled = false;
}

[rig, facing, shirt, trousers].forEach(control => control.addEventListener('change', refresh));
walk.addEventListener('click', () => {
  clearInterval(timer);
  if (reduced.matches) {
    draw();
    status.textContent = 'Still pose shown for reduced motion.';
    return;
  }
  let pose = 1;
  draw(pose);
  status.textContent = 'Walking.';
  timer = setInterval(() => {
    if (++pose < 7) draw(pose);
    else {
      clearInterval(timer);
      draw();
      status.textContent = 'Walk complete.';
    }
  }, 115);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInterval(timer);
    draw();
    status.textContent = '';
  }
});
reduced.addEventListener('change', refresh);
void refresh();
