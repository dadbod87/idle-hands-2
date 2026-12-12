// The mill and nursery are safe hubs. Only the ten wild stops have sketches.
export const notes=[
 ['Mill','The miller folds a sheet of bark paper into your satchel.'],
 ['Lantern beetle','A beetle under the bracken blinks in time with your footsteps.'],
 ['Velvet bee','A silver bee returns with two orange saddlebags of pollen.'],
 ['Copper kestrel','A kestrel hangs motionless over the spire, watching the grass.'],
 ['Glass newt','You can see a tiny heart beating behind the newt’s clear ribs.'],
 ['Bark owl','One yellow eye opens in the knot of the old oak. Then a second.'],
 ['Ink hare','A black hare leaves a trail of violet paw prints in the clay.'],
 ['Mist swift','A swift slips through the falls. Its nest is dry behind the water.'],
 ['Cairn mouse','A mouse has stacked three acorn caps beside the stones.'],
 ['Ribbon snake','A green ribbon uncoils from the arch and slides into the moss.'],
 ['Reed stag','For a moment the rushes have antlers. Then the stag bounds away.'],
 ['Nursery','The keeper shakes the dew from your seed packets.']
] as const;
export const fieldTotal=notes.length-2;
export function owl(){
 return `<g data-field-owl="true" stroke="#412c2c" stroke-width="2.5" stroke-linejoin="round">
 <ellipse rx="25" ry="7" fill="#183c3a55" stroke="none"/>
 <path d="M-7 0L-5-34H5L7 0Z" fill="#8d5535"/>
 <path d="M-17-29H17V-37H-17Z" fill="#d0954b"/>
 <path d="M-15-44Q-23-53-18-72L-8-65Q0-68 8-65L18-72Q23-53 15-44Q13-31 0-33Q-13-31-15-44Z" fill="#683d37"/>
 <path d="M-12-51Q0-60 12-51L6-36H-6Z" fill="#edb46e"/>
 ${[-8,8].map(x=>`<circle cx="${x}" cy="-55" r="8" fill="#ffe28b"/><circle cx="${x}" cy="-55" r="3" fill="#2a343a"/>`).join('')}
 <path d="M-3-49H3L0-44Z" fill="#ffbd40" stroke-width="1.4"/>
 </g>`;
}
