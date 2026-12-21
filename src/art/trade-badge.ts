// The clerk stamps each trade application with the object in its story.
const stamps={
 'two-trades':`<path fill="#91a7a1" d="M11 9h22v19l-11 6-11-6z"/>
  <path fill="#397468" d="M14 17h16v9l-8 5-8-5z"/>
  <path fill="none" stroke="#ffe0a5" stroke-width="1.4" stroke-dasharray="2 3" d="M17 20v5l5 3 5-3v-5"/>
  <path fill="#c87647" d="M10 11h24v6H10z"/><circle fill="#ffe192" cx="22" cy="15" r="2.5"/>`,
 anvil:`<path fill="#718187" d="M6 16h30v6h-6q-4 4 2 7l1 3H15l1-3q5-2 2-7h-5q-5-1-7-6z"/>
  <path fill="none" stroke="#d6e3d8" d="M11 18h22"/>
  <path fill="#bd5730" d="M21 11V5l7 2-7 2"/><ellipse fill="#bd5730" cx="18.5" cy="12" rx="3" ry="2"/>`,
 needle:`<g transform="rotate(15 22 21)"><path fill="#cc6845" d="M15 11h14v19H15z"/>
  <path stroke="#f6ad77" d="M16 17l12-2m-12 7 12-2m-12 7 12-2"/>
  <path fill="#d6a361" d="M12 9h20v4H12zm0 19h20v4H12z"/></g>
  <circle fill="#478778" cx="29" cy="26" r="7"/><path d="M27 24l4 4m0-4-4 4"/>`,
};
export function tradeBadge(id:string,earned:boolean){
 if(!Object.hasOwn(stamps,id))return;
 const stamp=stamps[id as keyof typeof stamps];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 48" stroke="#343d35" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
  <path fill="${earned?'#da9a3d':'#d7c9a8'}" d="M2 3h40v23q-3 12-20 19Q5 38 2 26Z"/>
  <path fill="#fff2cf" stroke-width="1" d="M5 6h34v19q-3 10-17 16Q8 35 5 25Z"/>
  ${stamp}</svg>`;
 const img=document.createElement('img');
 img.alt='';img.width=36;img.height=40;img.className='trade-badge';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 return img;
}
