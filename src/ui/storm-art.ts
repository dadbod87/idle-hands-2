// Original paper-cut silhouette. No outside assets or font requests.
export const stormArt=`
<style>
.ih2-storm {margin:12px 0;padding:12px;color:#f4ede0;background:#102838;border:1px solid #54706e;border-radius:12px}
.ih2-storm summary{cursor:pointer;font:600 18px Georgia,serif;padding:8px;color:#ffe2a0}
.ih2-storm svg{display:block;width:100%;max-height:190px;border-radius:8px;margin:6px auto}
.ih2-storm p{color:#d0e5df;margin:8px 0;line-height:1.4;font-size:15px}
.ih2-storm .storm-impact{min-height:1.3em;color:#9dffdf;font-weight:700;margin:0 0 4px}
.ih2-storm progress{width:100%;height:14px;accent-color:#7be3cf}
.ih2-storm [role=status]{color:#ffdc8f;font-weight:600;min-height:1.5em}
.ih2-storm .commands{display:flex;gap:6px;flex-wrap:wrap}
.ih2-storm .commands button{min-height:46px;flex:1 1 85px;white-space:normal;padding:8px;background:#d6efd9;color:#112629;font-weight:600}
.ih2-storm .commands button:disabled{opacity:.58}
.ih2-storm[data-sigil=dawn] .rack{stroke:#ffb277}
.ih2-storm[data-sigil=chorus] .rack{stroke:#b2b1ff}
.ih2-storm[data-sigil=aurora] .rack{stroke:#ffb1e0}
.ih2-storm .flash{opacity:0}
.ih2-storm[data-surge=true] .flash{opacity:1}
.ih2-storm[data-surge=true] .rack{stroke:#ffcb77}
.ih2-storm[data-surge=true] progress{accent-color:#ffcb77}
@media(prefers-reduced-motion:no-preference){
 .ih2-storm .mist{animation:meadowMist 12s ease-in-out infinite alternate}
 .ih2-storm .hart{animation:meadowBreath 3s ease-in-out infinite alternate}
 .ih2-storm .sparkles{animation:meadowLight 2s ease-in-out infinite alternate}
}
@keyframes meadowMist{to{transform:translateX(35px)}}
@keyframes meadowBreath{to{transform:translateY(3px)}}
@keyframes meadowLight{to{opacity:.35}}
</style>
<svg viewBox="0 0 420 180" aria-hidden="true">
<defs>
 <linearGradient id="hart-sky" x2="0" y2="1"><stop stop-color="#0b192f"/><stop offset="1" stop-color="#578f8e"/></linearGradient>
 <radialGradient id="hart-glow"><stop stop-color="#9afff6" stop-opacity=".52"/><stop offset="1" stop-color="#57ccc2" stop-opacity="0"/></radialGradient>
 <path id="hart-rack" d="M197 90Q195 66 164 64Q114 60 111 18M138 58L128 34L133 20M158 63Q142 42 157 10M157 36L175 19M179 67L173 51L182 36M120 44L99 40L87 23"/>
 <path id="hart-fir" d="M0 0L-10 27L-4 24L-16 47L-8 42L-22 67H22L9 44L16 47L5 24L11 28Z"/>
</defs>
<path fill="url(#hart-sky)" d="M0 0H420V180H0Z"/>
<circle cx="210" cy="75" r="110" fill="url(#hart-glow)"/>
<circle cx="210" cy="69" r="45" fill="#fff2c9" opacity=".84"/>
<path fill="#244451" d="M0 31L40 62L92 49L158 109L309 62L350 82L420 36V170H0Z"/>
<g fill="#132f3e"><use href="#hart-fir" x="40" y="40"/><use href="#hart-fir" x="12" y="64"/><use href="#hart-fir" x="79" y="56"/><use href="#hart-fir" x="392" y="35"/><use href="#hart-fir" x="356" y="67"/></g>
<path d="M0 95Q104 111 221 130Q277 118 420 92V180H0Z" fill="#15303c"/>
<g class="mist" fill="#b8e6e4" opacity=".18"><ellipse cx="58" cy="113" rx="125" ry="4"/><ellipse cx="332" cy="130" rx="174" ry="6"/></g>
<path class="flash" fill="#ffdb8e" d="M73 0L36 58L61 48L47 100L84 34L58 43L94 0ZM340 0L372 43L354 40L381 95L335 31L355 35L323 0Z"/>
<g class="hart">
 <g class="rack" stroke="#a2f6e1" stroke-width="5" fill="none" stroke-linecap="round"><use href="#hart-rack"/><use href="#hart-rack" transform="translate(420 0) scale(-1 1)"/></g>
 <path fill="#091929" stroke="#89c4bc" stroke-width="1.6" d="M151 173Q184 142 187 99L160 87L151 72L180 77L192 85L201 76H219L228 85L240 77L269 72L260 87L233 99Q236 142 269 173Z"/>
 <path fill="#305060" d="M190 95L204 86L210 104L216 86L230 95L219 120L217 135H203L201 120Z"/>
 <path fill="#091825" d="M199 120H221L217 132L210 136L203 132Z"/>
 <path fill="#ffda90" d="M191 99L202 102L203 106L196 105ZM229 99L218 102L217 106L224 105ZM210 78L214 87L210 96L206 87Z"/>
</g>
<path fill="#0a1b29" d="M0 120L47 153L41 138L84 159L105 147L151 165L187 160L221 171L302 148L285 163L353 139L346 154L420 118V180H0Z"/>
<g class="sparkles" fill="#ffe29b"><circle cx="78" cy="127" r="2"/><circle cx="111" cy="118" r="1.8"/><circle cx="124" cy="143" r="2"/><circle cx="296" cy="111" r="2"/><circle cx="330" cy="138" r="2.3"/><circle cx="364" cy="113" r="1.8"/></g>
</svg>`;
