const shapes:Record<string,string>={
 Glass:'<path fill="#83dfdb" d="M4 12l8-8h10l6 8-12 17z"/><path fill="#d8ffff" d="M4 12h24M12 4l-1 8 5 17 5-17-3-8"/>',
 Brass:'<path fill="#c77b36" d="M3 17l10-11h14l3 9-10 11H5z"/><path fill="#ffda78" d="M3 17h14L27 6H13zM17 17l3 9"/>',
 Flax:'<path fill="#eebd65" d="M8 28L21 6m-7 12Q1 16 7 6q10 1 7 12Q26 10 27 21q-10 4-13-3M18 12Q13 1 24 2q3 7-6 10"/>',
 relic:'<path fill="#eda952" d="M16 1l5 10 10 5-10 5-5 10-5-10-10-5 10-5z"/><circle cx="16" cy="16" r="5" fill="#56bdac"/>',
 seal:'<circle cx="16" cy="16" r="12" fill="#fbd070"/><path fill="#cd6050" d="M16 6l7 15H9z"/>',
 cache:'<rect x="3" y="8" width="26" height="19" rx="4" fill="#c2844a"/><path d="M3 16h26M7 9v16M25 9v16"/><rect x="13" y="14" width="6" height="6" fill="#ffe296"/>',
 air:'<g fill="#a7edf7"><circle cx="12" cy="20" r="8"/><circle cx="22" cy="7" r="5"/><circle cx="26" cy="21" r="3"/></g>',
 surge:'<path fill="#ec7951" d="M1 26Q7 1 24 8q-18 7 6 18z"/>',
 channel:'<path stroke="#74bcbc" stroke-width="3" d="M3 14q6-6 13 0t13 0M3 21q6-6 13 0t13 0"/>',
 exit:'<path fill="#fff0b2" d="M5 29V13a11 11 0 0 1 22 0v16H20V13a4 4 0 0 0-8 0v16z"/>',
 entry:'<path d="M5 24h22M10 28V4m12 24V4M10 8h12M10 16h12"/>',
 here:'<path fill="#fff6dd" d="M16 2l12 26-12-7-12 7z"/>'
};
export const icon=(id:string)=>`<svg class="icon" aria-hidden="true" viewBox="0 0 32 32" stroke="#43392c" stroke-width="1.8" stroke-linejoin="round" fill="none">${shapes[id]}</svg>`;
