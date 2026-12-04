import type { Stop } from '../game/world.ts';

const LIMIT = 3;

export function favoritePlaces(stops: readonly Stop[], owner: string, walk: (stop: Stop) => void) {
  const key = 'ih2:square-favorites:v1:' + owner;
  const byId = new Map(stops.map(stop => [stop.id, stop]));
  const read = (): string[] => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (!Array.isArray(stored)) return [];
      return [...new Set(stored.filter(id => typeof id === 'string' && byId.has(id)))].slice(0, LIMIT);
    } catch {
      return [];
    }
  };

  const shortcuts = document.createElement('section');
  shortcuts.className = 'places-favorites';
  shortcuts.setAttribute('aria-label', 'Favorite places');
  const heading = document.createElement('h3');
  heading.textContent = 'Favorite places';
  const list = document.createElement('div');
  shortcuts.append(heading, list);

  const editor = document.createElement('details');
  editor.className = 'places-group places-favorite-editor';
  const summary = document.createElement('summary');
  summary.textContent = 'Manage favorite places';
  const label = document.createElement('label');
  label.textContent = 'Place to save';
  const select = document.createElement('select');
  label.append(select);
  const placeholder = new Option('Choose a place', '');
  select.add(placeholder);
  const options = [...stops].sort((a, b) => a.name.localeCompare(b.name));
  for (const stop of options) select.add(new Option(stop.name, stop.id));
  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Save favorite';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  editor.append(summary, label, save, status);

  function persist(ids: string[]) {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
      return true;
    } catch {
      status.textContent = 'Favorites could not be saved in this browser.';
      return false;
    }
  }

  function paint() {
    const ids = read();
    shortcuts.hidden = ids.length === 0;
    list.replaceChildren();
    for (const id of ids) {
      const stop = byId.get(id)!;
      const row = document.createElement('div');
      const go = document.createElement('button');
      go.type = 'button';
      go.className = 'destination';
      go.textContent = 'Walk to ' + stop.name;
      go.onclick = () => walk(stop);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Remove ' + stop.name + ' from favorites');
      remove.onclick = () => {
        if (!persist(read().filter(saved => saved !== id))) {
          editor.open = true;
          status.scrollIntoView({ block: 'nearest' });
          return;
        }
        paint();
        status.textContent = stop.name + ' removed.';
        const next = list.querySelector<HTMLButtonElement>('button') ?? summary;
        next.focus({ preventScroll: true });
      };
      row.append(go, remove);
      list.append(row);
    }
    for (const option of select.options) option.disabled = ids.includes(option.value);
    select.value = '';
    select.disabled = ids.length === LIMIT;
    save.disabled = true;
    status.textContent = ids.length === LIMIT ? 'Three favorites saved. Remove one to make room.' : '';
  }

  select.onchange = () => { save.disabled = !select.value; };
  save.onclick = () => {
    const stop = byId.get(select.value);
    const ids = read();
    if (!stop || ids.includes(stop.id) || ids.length >= LIMIT) { paint(); return; }
    if (!persist([...ids, stop.id])) return;
    paint();
    status.textContent = stop.name + ' saved.' +
      (ids.length + 1 === LIMIT ? ' Remove a favorite to make room.' : '');
    (select.disabled ? summary : select).focus({ preventScroll: true });
  };
  paint();
  return { shortcuts, editor };
}
