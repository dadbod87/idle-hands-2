"""Adapt the original wardrobe study to four facings and a square Gear icon."""
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'public/art/pumpworks'
ink = '#343d3a'
steel, shoulder, highlight, seam, clasp = '#728786', '#94a5a0', '#adbbb0', '#4c615e', '#dcc186'


def path(shape, fill, stroke=ink, width=1.4):
    return (f'<path d="{shape}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" '
            'stroke-linecap="round" stroke-linejoin="round"/>')


front = (
    path('m17 39 6-6 5 2h9l4-2 6 6-4 9-3 9H24l-3-9Z', steel, ink, 1.7)+
    path('M18 39l6-4 4 3-4 7-7-1m30-5-6-4-4 3 4 7 7-1', shoulder, seam, 1.15)+
    path('M26 39q6 4 12 0l2 9-8 5-8-5Z', highlight, seam, 1.1)+
    path('m26 49 6 3 6-3m-14 5 8 2 8-2', 'none', seam, 1.3)+
    path('M31 40h2v8h-2Zm-1 6h4', clasp, clasp, .8)
)
back = (
    path('m17 39 6-6 6 1h6l6-1 6 6-4 10-3 8H24l-3-8Z', steel, ink, 1.7)+
    path('M18 39l6-4 4 3-4 7-7-1m30-5-6-4-4 3 4 7 7-1', shoulder, seam, 1.15)+
    path('M25 38q7-3 14 0l1 15H24Z', highlight, seam, 1.1)+
    path('M32 38v14m-6 2 6 2 6-2', 'none', seam, 1.3)+
    path('M29 46h6v2h-6Z', clasp, seam, .8)
)
east = (
    path('m21 43 4-8 11-2 7 6-4 11-2 7H26l-2-7Z', steel, ink, 1.7)+
    path('M22 40l8-6 6 4-4 8-9-1Z', shoulder, seam, 1.15)+
    path('M33 38l8 1-4 12-7 3 1-10Z', highlight, seam, 1.1)+
    path('m25 49 7 4 6-3m-11 4 6 2 4-2', 'none', seam, 1.25)+
    path('M32 43h5v2h-5Z', clasp, seam, .7)
)


def svg(label, width, height, view, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="{view}">'
            f'<title>{label}</title>{body}</svg>\n')


facings = [front, back, east, '<g transform="translate(64 0) scale(-1 1)">'+east+'</g>']
atlas = ''.join(f'<g transform="translate({index*64} 0)">{art}</g>' for index, art in enumerate(facings))
arts = {
    'plate-vest.svg': svg('Sluicekeeper’s Plate', 64, 64, '11 22 42 42', front),
    'plate-vest-poses.svg': svg('Sluicekeeper’s Plate facings', 256, 80, '0 0 256 80', atlas),
}
if __name__ == '__main__':
    import sys
    for name, body in arts.items():
        path_out = root / name
        if '--check' in sys.argv:
            if path_out.read_text() != body:
                raise SystemExit('Regenerate '+name)
        else:
            path_out.write_text(body)
