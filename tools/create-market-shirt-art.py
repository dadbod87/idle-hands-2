"""Draw the original Market shirt and its four-facing torso layer."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'public/art/tailoring'
OPEN = 'M28 34 Q32 36 36 34 L42 38 41 54 Q32 57 23 54 L22 38Z'
BACK = 'M26 35 Q32 33 38 35 L42 39 41 54 Q32 57 23 54 L22 39Z'
SIDE = 'M27 34 Q33 33 37 36 L39 42 38 55 H26 L24 41Z'
FRONT_COLLAR = 'M27 35 L32 38 37 35 36 42 32 40 28 42Z'
INK, FABRIC, STRIPE, CREAM = '#453b34', '#bd7761', '#eab895', '#f4dfb4'


def path(shape, fill, stroke, width):
    return (f'<path d="{shape}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" '
            'stroke-linecap="round" stroke-linejoin="round"/>')


def cloth(body, stripes, collar):
    return (path(body, FABRIC, INK, 1.45)
            + path(stripes, 'none', STRIPE, 1.3)
            + path(collar, CREAM, INK, .85))


def svg(title, width, height, view, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="{view}">'
            f'<title>{title}</title>{body}</svg>\n')


front = cloth(OPEN, 'M24 46h16M24 50h16', FRONT_COLLAR)
back = cloth(BACK, 'M24 46h16M24 50h16', 'M27 35q5-1 10 0l-1 3q-4-1-8 0Z')
side = cloth(SIDE, 'M26 46h12M26 50h12', 'M28 35q4-1 7 1l1 5-5-3-2 3Z')
icon = cloth('M27 34q5 2 10 0l11 6-3 9-5-2 1 10H23l1-10-5 2-3-9Z',
             'M25 47h14M25 52h14', FRONT_COLLAR)
frames = [front, back, side, f'<g transform="translate(64 0) scale(-1 1)">{side}</g>']
sheet = ''.join(f'<g transform="translate({i*64} 0)">{frame}</g>' for i, frame in enumerate(frames))
palettes = {
    '': (FABRIC, STRIPE),
    '-moss': ('#678269', '#b7bc8e'),
    '-indigo': ('#626e9a', '#a8b8d3'),
}
for suffix, (fabric, stripe) in palettes.items():
    (ROOT / f'market-shirt{suffix}.svg').write_text(
        svg('Market shirt facings', 256, 80, '0 0 256 80', sheet.replace(FABRIC, fabric).replace(STRIPE, stripe)))
    (ROOT / f'market-shirt{suffix}-icon.svg').write_text(
        svg('Market shirt', 52, 52, '12 24 40 40', icon.replace(FABRIC, fabric).replace(STRIPE, stripe)))
