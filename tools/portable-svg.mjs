// The Phaser data-URL path supplies atob output as responseText. Keep that
// transport ASCII so XML parsing, including on file://, restores the glyphs.
export function inlineDrawing(svg){
 const ascii=svg.replace(/[^\x00-\x7f]/gu,ch=>'&#'+ch.codePointAt(0)+';');
 return 'data:image/svg+xml;base64,'+Buffer.from(ascii,'ascii').toString('base64');
}
