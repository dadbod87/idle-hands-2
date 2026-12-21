import {previewToggle} from './workshop-plan.ts';
import {albumPages} from './field-album.ts';
import { WORKSHOP_PRINTS, type WorkshopPrint } from '../game/workshop-print.ts';

type Prints = { renderRoom:(id:WorkshopPrint)=>HTMLElement; choose: (spot: WorkshopPrint | null) => boolean; visit: () => void; inWorkshop: () => boolean };

export class WorkshopPrintControls {
  readonly root = document.createElement('section');
  private readonly select = document.createElement('select');
  private readonly use = document.createElement('button');
  private readonly remove = document.createElement('button');
  private readonly visit = document.createElement('button');
  private readonly status = document.createElement('p');
  private readonly mounted = document.createElement('p');
  private readonly preview = document.createElement('img');
  private card = document.createElement('figure');
  private story = document.createElement('figcaption');
  private earned = '';
  private sample:ReturnType<typeof previewToggle>;
  private album = document.createElement('section');
  private caption = document.createElement('button');
  private pages = document.createElement('div');
  private recorded:readonly WorkshopPrint[] = [];

  constructor(private readonly actions: Prints) {
    this.root.className = 'river-print-controls';
    const title = document.createElement('h4');
    title.textContent = 'Workshop display';
    const label = document.createElement('label');
    this.select.id = 'river-print-choice';
    label.htmlFor = this.select.id;
    label.textContent = 'Choose a workshop print';
    this.use.type = this.remove.type = this.visit.type = 'button';
    this.use.textContent = 'Display print';
    this.remove.textContent = 'Take print down';
    this.visit.textContent = 'See it in the workshop';
    this.status.setAttribute('role', 'status');
    this.status.tabIndex = -1;
    this.preview.alt = '';
    this.preview.width = 96;
    this.preview.height = 80;
    this.preview.loading = 'lazy';
    this.preview.className = 'workshop-print-preview';
    this.card.className='workshop-postcard';
    this.card.append(this.preview,this.story);
    this.select.onchange = () => this.previewChoice();
    this.use.onclick = () => this.choose(this.select.value as WorkshopPrint);
    this.remove.onclick = () => this.choose(null);
    this.visit.onclick = actions.visit;
    const controls = document.createElement('div');
    controls.className = 'river-print-actions';
    controls.append(this.use, this.remove);
    this.album.className='field-album';
    this.album.append(this.caption,this.pages);
    this.caption.type='button';
    this.caption.setAttribute('aria-expanded','false');
    this.pages.hidden=true;
    this.caption.onclick=()=>{
      this.pages.hidden=!this.pages.hidden;
      this.caption.setAttribute('aria-expanded',String(!this.pages.hidden));
      this.showAlbum();
    };
    this.sample=previewToggle(()=>actions.renderRoom(this.select.value as WorkshopPrint));
    this.root.append(title, this.mounted, label, this.select, this.card, this.sample.root, controls, this.status, this.visit,this.album);
  }

  private showAlbum(){
    if(!this.pages.hidden&&this.pages.dataset.album!==this.earned){
      this.pages.replaceChildren(albumPages(this.recorded,id=>this.focusPreview(id)));
      this.pages.dataset.album=this.earned;
    }
  }

  private choose(spot: WorkshopPrint | null) {
    const saved = this.actions.choose(spot);
    this.status.textContent = saved ? spot ? 'Print displayed.' : 'Print taken down.' : 'The print change could not be saved.';
    this.status.focus({preventScroll: true});
    const dialog = this.status.closest('dialog');
    const header = dialog?.querySelector('.dialog-head');
    if (!dialog || !header) return;
    const status = this.status.getBoundingClientRect();
    const top = header.getBoundingClientRect().bottom + 8;
    const bottom = dialog.getBoundingClientRect().bottom - 12;
    if (status.bottom > bottom) dialog.scrollTop += status.bottom - bottom;
    else if (status.top < top) dialog.scrollTop += status.top - top;
  }

  focusPreview(print: WorkshopPrint) {
    if ([...this.select.options].some(option => option.value === print)) {
      this.select.value = print;
      // Opening a named preview is an explicit request for the artwork.
      this.preview.loading = 'eager';
      this.previewChoice();
    }
    this.select.focus({preventScroll: true});
    this.select.scrollIntoView({block: 'center'});
    // Keep the chosen title and artwork together below the sticky journal header.
    const dialog=this.root.closest('dialog');
    const header=dialog?.querySelector('.dialog-head');
    if(dialog&&header){
      const spare=this.select.getBoundingClientRect().top-header.getBoundingClientRect().bottom-8;
      const overflow=this.use.getBoundingClientRect().bottom-dialog.getBoundingClientRect().bottom+12;
      dialog.scrollTop+=Math.min(spare,Math.max(0,overflow));
    }
  }

  private previewChoice() {
    const print = WORKSHOP_PRINTS[this.select.value as WorkshopPrint];
    this.card.hidden = this.preview.hidden = !print;
    this.story.textContent=print?.story??'';
    if(print)this.sample.refresh();
    if (print && this.preview.getAttribute('src') !== print.art) this.preview.src = print.art;
  }

  update(recorded: readonly WorkshopPrint[], selected: WorkshopPrint | null) {
    const key = recorded.join(',');
    if (key !== this.earned) {
      this.earned = key;
      this.recorded = [...recorded];
      this.caption.textContent='Museum of Questionable Finds · '+recorded.length+'/'+Object.keys(WORKSHOP_PRINTS).length;
      this.showAlbum();
      const current = this.select.value;
      this.select.replaceChildren(...recorded.map(spot => new Option(WORKSHOP_PRINTS[spot].name, spot)));
      if (recorded.some(spot => spot === current)) this.select.value = current;
      else if (selected) this.select.value = selected;
      this.previewChoice();
    }
    const mounted = selected ? 'On display · ' + WORKSHOP_PRINTS[selected].name : 'No print on display.';
    if (this.mounted.textContent !== mounted) this.mounted.textContent = mounted;
    if (this.remove.disabled === !!selected) this.remove.disabled = !selected;
    const showVisit = !!selected && !this.actions.inWorkshop();
    if (this.visit.hidden === showVisit) this.visit.hidden = !showVisit;
    if (this.use.disabled === !!recorded.length) this.use.disabled = !recorded.length;
  }
}
