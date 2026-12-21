"""Draw layered street trees. Coordinates share the original canopy masks and feet."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'public/art/grove'
INK = '38483d'


def shape(d, color, stroke='none', width=1.6):
    fill = 'none' if color == 'none' else '#' + color
    line = 'none' if stroke == 'none' else '#' + stroke
    return f'<path d="{d}" fill="{fill}" stroke="{line}" stroke-width="{width}"/>'


def write(key, w, h, title, art):
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / (key + '.svg')).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" stroke-linejoin="round" stroke-linecap="round">\n'
        f'<title>{title}</title>\n' + '\n'.join(art) + '\n</svg>\n')


def trunk(kind, w, h):
    birch = kind == 'birch'
    bark, light, dark = ('e7dfbf','fff4d9','a7a688') if birch else ('966341','d79c61','624539')
    x, y = w//2, h-8
    # A fork, fluted roots and an asymmetric patch of sedge at the foot.
    art = [f'<ellipse cx="{x}" cy="{y+1}" rx="{min(34,x-9)}" ry="5" fill="#394536" opacity=".22"/>',
           f'<g transform="translate({x} {y})">']
    if birch:
        art += [shape('M-9 0Q-3-6-5-43L-18-65-14-65-4-54-3-94H4V-72L15-84 18-82 4-62Q3-4 10 0L3-1 0 2-4-1Z',bark,INK),
                shape('M0-62L4-65Q3-6 8-1L3-2 1 0Z',dark),
                shape('M-3-8V-42L-1-46-1-15Z',light),
                shape('M-4-12h5M0-21h4M-4-31h4M1-35h2M-4-45h6M-3-26h2','none','66584a',2)]
    else:
        art += [shape('M-15 1Q-6-6-8-26L-23-48-19-49-6-37-3-59H6L5-44 23-58 24-53 7-33Q5-6 16 0L7-2 3 2-2-1-7 2-7-2Z',bark,INK),
                shape('M-19-45L-3-34 1-41 3-50 5-42 21-55 5-34Q4-8 12-2L6-4 3 0 1-5 2-22-2-17 0-27Z',dark),
                shape('M-6-29Q-4-9-10-2L-5-6-5-3Q-1-19-6-29Z',light),
                shape('M-2-4Q0-8-1-13M5-15l1 6M-4-29l3 4','none','573e32',1.3)]
    art += [shape('M-18 2Q-22-4-25-4Q-19-5-17-2L-18-9Q-14-8-14-2L-10-6-12 2Z','678256',INK,1),
            shape('M-16 1l-1-5M14 2l5-5M18 2l5-1','none','b4c571',1.6),'</g>']
    write('tree-'+kind+'-trunk',w,h,kind.title()+' roots and sedge',art)


# Three silhouettes, with darker undergrowth and two planes of sunlit leaves.
outline = {
    'oak':'M9 58Q-1 50 8 39Q4 31 15 27Q12 15 24 15Q26 7 38 10Q47 0 56 7Q68 4 72 17Q87 13 88 25Q99 31 93 42Q101 56 90 60Q92 72 80 72Q78 82 64 77Q57 86 46 80Q33 87 26 75Q12 78 13 69Q3 68 9 58Z',
    'fruit':'M9 51Q1 39 13 31Q10 22 24 21Q24 12 36 13Q44 2 56 9Q70 3 76 16Q87 11 91 23Q103 22 101 36Q112 42 104 54Q110 65 96 67Q96 79 81 75Q73 85 61 78Q50 87 39 78Q29 82 25 73Q11 76 13 65Q3 62 9 51Z',
    'birch':'M12 72Q2 65 12 54Q6 41 18 38Q13 27 24 24Q21 12 33 13Q40 1 47 12Q60 11 58 25Q68 27 64 40Q74 45 67 55Q77 63 67 73L64 81 58 76Q53 89 44 81Q35 93 27 80Q19 88 12 72Z'
}


def crown(kind, w, h):
    # Each branch has its own pool of light. The cooler underside stays
    # visible between branches, even with the night tint over the street.
    shadow, low, mid, sun, tip = {
        'oak':('213e40','30594d','49745a','789650','b3c96b'),
        'fruit':('203c3d','2d5145','3e6a4b','719450','c1cd70'),
        'birch':('314849','456445','698744','95a950','e1d878'),
    }[kind]
    art = [shape(outline[kind],shadow,'25383a',2.2),
        f'<defs><clipPath id="crown"><path d="{outline[kind]}"/></clipPath>',
        '<radialGradient id="bough" cx=".32" cy=".18" r=".88">'
        f'<stop stop-color="#{sun}"/><stop offset=".51" stop-color="#{mid}"/>'
        f'<stop offset=".87" stop-color="#{low}"/><stop offset="1" stop-color="#{shadow}"/></radialGradient>',
        '<g id="leaves">',
        '<path d="M-18 2Q-23-6-14-9Q-10-17-4-13Q3-19 8-11Q17-13 16-5Q24 1 16 7Q14 14 7 12Q0 19-6 13Q-16 16-16 8Q-23 7-18 2Z" fill="url(#bough)"/>',
        shape('M-15-4Q-14-10-9-7Q-6-13-1-10Q-7-10-8-5Q-12-7-15-4M-2-4Q3-10 6-5Q3-6-2-4',sun),
        shape('M-10-8q0-4 4-3q0 3-4 3M-3-9q2-4 5-2q-1 3-5 2M-13-4q-1-3 2-2l1 3Z',tip),
        shape('M-12 5Q-10 1-7 4L-9 7ZM-4 9Q-3 5 1 6L0 9ZM6 2Q9-3 13-2L10 2ZM1 1L2-3 6 0Z',mid),
        '</g></defs><g clip-path="url(#crown)">']
    spread = {'oak':1,'fruit':1.08,'birch':.68}[kind]
    # Back to front, placing the strongest glints on the upper-left side.
    for x,y,s,angle in [(77,59,1.03,16),(29,62,1.08,-13),(53,66,1.07,-9),
                        (79,38,1.04,14),(59,21,1,-4),(26,40,1.17,-23),
                        (40,24,.94,-14),(58,44,1.14,9),(42,52,.87,-26)]:
        px = round(w/2+(x-50)*spread,2)
        art.append(f'<use href="#leaves" transform="translate({px} {y}) scale({spread} 1) rotate({angle}) scale({s})"/>')
    if kind=='fruit':
        for x,y in [(19,45),(36,60),(45,29),(63,48),(81,33),(83,62),(34,34),(55,63),(68,23)]:
            art.append(f'<g transform="translate({x} {y})">')
            art += [shape('M-3 4Q0 9 7 4L4-1Z',shadow),
                    shape('M0-3C7-6 6 5 1 5C-5 7-7-6 0-3Z','b33d32','493732',1.1),
                    shape('M0-3Q-2-8 5-8Q5-5 0-3','94ad55'),
                    shape('M-3 0l1-1','none','ffc173',1.9),'</g>']
    art.append('</g>')
    write('tree-'+kind+'-canopy',w,h,kind.title()+' crown in afternoon light',art)


if __name__ == '__main__':
    for species,width,height in [('oak',100,112),('fruit',112,104),('birch',80,140)]:
        trunk(species,width,height)
        crown(species,width,height)


def depot(kind, name, paths):
    # Glaze the side faces individually so metal catches a tight glint
    # while planed wood and waxed canvas have a broad band of light.
    art = [
        '<defs>',
        '<radialGradient id="floor"><stop stop-color="#213a32" stop-opacity=".62"/><stop offset="1" stop-color="#213a32" stop-opacity="0"/></radialGradient>',
        '<linearGradient id="grain" x2=".65" y2="1"><stop stop-color="#fff5c0" stop-opacity=".62"/><stop offset=".46" stop-color="#ffde94" stop-opacity="0"/><stop offset="1" stop-color="#3f1d1b" stop-opacity=".43"/></linearGradient>',
        '<linearGradient id="glint" x2=".95" y2=".3"><stop stop-color="#31443e" stop-opacity=".19"/><stop offset=".29" stop-color="#ffffdf" stop-opacity=".67"/><stop offset=".48" stop-color="#fafff1" stop-opacity="0"/><stop offset="1" stop-color="#132e36" stop-opacity=".56"/></linearGradient>',
        '</defs>',
        '<ellipse cx="29" cy="42" rx="27" ry="6" fill="url(#floor)"/>',
        '<ellipse cx="28" cy="43" rx="20" ry="2" fill="#21322b" opacity=".3"/>']
    for part in paths:
        art.append(shape(*part))
        if part[1]=='none':
            continue
        sheen = 'glint' if kind=='scrap' or part[1]=='c6974e' else 'grain'
        art.append(f'<path d="{part[0]}" fill="url(#{sheen})"/>')
    detail = {
        'timber': [('M6 18L14 15M20 13L30 9M36 7L40 6M28 29L31 28M44 23L47 22','none','ffefb9',1.3),
                   ('M7 22Q13 24 14 29M8 34L12 37','none','b47649',1)],
        'scrap': [('M7 22H31M40 22H48M22 12L26 11M40 7L43 8M11 11L16 9','none','fff2c7',1.3),
                  ('M11 28H47','none','354942',1.5),('M12 37L16 39H28M33 31H42','none','ffe5a8',1)],
        'supplies': [('M7 20H45M12 7L29 5M27 31L29 30','none','fff6c4',1.4),
                     ('M8 25H48M12 39H16M40 39H44','none','684231',1.4)]}
    write('depot-'+kind,56,48,name,art+[shape(*p) for p in detail[kind]])


if __name__ == '__main__':
    depot('timber','Cedar boards bound with green webbing',[
        ('M4 29L39 15 52 22V30L17 44 4 37Z','955a39',INK,2),
        ('M4 29L39 15 52 22 17 36Z','dba669',INK),
        ('M4 29L17 36V44L4 37Z','edc389',INK),
        ('M4 18L39 5 52 12V20L17 34 4 27Z','b67442',INK,2),
        ('M4 18L39 5 52 12 17 26Z','ecc388',INK),
        ('M4 18L17 26V34L4 27Z','ffda9b',INK),
        ('M10 18L31 10M18 22L44 12M21 28L45 18M26 36L48 27M7 24Q10 23 13 29M7 35Q12 35 13 40','none','905732',1.2),
        ('M14 14L19 12 32 20V38L27 40V22ZM30 8L35 6 48 14V32L43 34V16Z','52766c',INK,1.4),
        ('M15 14L27 21M31 8L43 15','none','b6c594',1.5),
        ('M26 28L33 25V31L26 34ZM42 22L49 19V25L42 28Z','c6974e',INK,1.4)])
    depot('scrap','Patched blue bin with a brass cog and bent pipe',[
        ('M6 21L16 16H42L50 21V26L46 41H10L6 26Z','496063',INK,2),
        ('M14 23L7 10 18 5 21 10 15 13 22 23Z','90a6a1',INK,2),
        ('M33 20L39 5 46 8 42 23Z','b7714c',INK,2),
        ('M16 20L17 15 21 15 21 10 27 9 29 13 33 11 37 15 35 18 39 21 37 26H18Z','e1b456',INK,2),
        ('M23 21A4 4 0 1 1 31 21A4 4 0 1 1 23 21Z','5b6156',INK),
        ('M7 24H49L46 41H10Z','6d9192',INK),
        ('M12 26H28L23 39H14Z','8db0ac'),
        ('M5 21H51V26H5Z','9cb5ae',INK,2),
        ('M32 30H45L44 38H31Z','cb875d',INK,1.4),
        ('M34 33h1M41 35h1M14 30h1M15 36h1','none',INK,2)])
    depot('supplies','Canvas mail tote with a sealed letter and rolled plans',[
        ('M5 19L15 13H42L51 19 46 42H10Z','805538',INK,2),
        ('M15 22L10 6 35 4 38 23Z','fff0cb',INK,2),
        ('M16 11L30 10M17 15L26 14','none','ba9167'),
        ('M32 24L39 6Q43 1 49 9L43 26Z','b4c8c4',INK,2),
        ('M39 7Q46 5 49 10M38 12L46 15','none','57767d',2),
        ('M6 20H50L46 42H10Z','ae7949',INK,2),
        ('M11 23H44L42 39H14Z','d8a761'),
        ('M14 20V41H18V20ZM38 20V41H42V20Z','875138',INK,1.3),
        ('M4 18H52L49 24H7Z','edc789',INK,2),
        ('M18 26H38V38H18Z','fff2cf',INK),
        ('M19 27L28 33 37 27','none','9a7347'),
        ('M25 32A3 3 0 1 1 31 32A3 3 0 1 1 25 32Z','bf4e38','783f2c',1)])
