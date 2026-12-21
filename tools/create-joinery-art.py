"""Paint the playable furniture and inventory variants over the archived home vectors."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]/'public/art'
OUT=ROOT/'joinery'
OUT.mkdir(exist_ok=True)
INK='#343c36';PAPER='#f8f1df'
def rect(x,y,w,h,c,rx=0,stroke=INK,sw=2):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
def path(d,c='none',stroke=INK,sw=2):return f'<path d="{d}" fill="{c}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
def ellipse(x,y,rx,ry,c,stroke='none',sw=2):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" stroke="{stroke}" stroke-width="{sw}"/>'
# Highlights are separate from the recolorable faces. Share the same
# details in the placed furniture and its scaled inventory illustration.
shade='#2926374d';sun='#fff0bc';gold='#f1c66e'
finish={
 'stool':path('M13 37q17 9 38 0l-2-4q-16 7-35 0Z',shade,'none')+
         path('M10 19q5-7 22-6M14 26l6 2M17 42l-1 4M47 42l1 4',stroke=sun,sw=2)+
         path('M37 14q18 3 19 8-4 10-28 9 21-6 9-17Z',shade,'none'),
 'planter':path('M16 54h32l-5 17H32l6-13H17Z',shade,'none')+
           path('M15 48h20M20 58l2 8M19 24l7 6M39 24l8-4',stroke=sun,sw=2)+
           path('M32 23q-9-5-4-11 3-4 6 0 8-4 6 4Z','#bd5342',INK,1.5)+ellipse(33,15,2,2,gold),
 'lamp':path('M14 41l10-27h8l-3 27Z','#fff6c2','none')+
        path('M38 15l12 26h-8Z',shade,'none')+ellipse(32,44,13,2.5,sun)+
        path('M31 51v25M18 84q4-4 10-3',stroke=sun,sw=2)+
        ellipse(32,61,5,7,gold,INK)+ellipse(31,59,2,3,sun),
 'crate':path('M6 13l7-7h38l7 7Z','#d3ab76')+
         path('M7 25h50v4H7ZM7 47h50v4H7ZM49 17h8v35h-8Z',shade,'none')+
         path('M13 11h29M15 19l34 31M15 49l12-12M37 27l10-9',stroke=sun,sw=1.5),
 'shelf':path('M14 12h52v6H14ZM14 39h52v5H14ZM14 65h52v4H14ZM60 12h6v67h-6Z',shade,'none')+
         path('M10 9h47M10 13v29M11 35h55M11 61h55M19 20h6M31 23h7M45 18h8',stroke=sun,sw=2)+
         rect(28,49,7,7,gold,1,sw=1.5)+ellipse(53,49,2,2,sun),
 'rug':path('M7 55h82v5H7Z',shade,'none')+
       path('M10 10h75M10 13v38M22 32l12-11 8 8M51 32l11-11 8 8',stroke=sun,sw=1.6)+
       ''.join(path(f'M{x} 32l5-6 5 6-5 6Z','#38716b',INK,1.5)for x in (29,57)),
 'easel':path('M14 25h50M15 27v31M27 88l-2 11M55 88l2 11',stroke=sun,sw=2)+
         path('M19 29h42v5H19ZM56 34h5v39h-5ZM25 83h36v4H25Z',shade,'none')+
         path('M37 59q-14 0-12-9 9 0 12 9M42 62q3-10 11-8 0 8-11 8','#749763',INK,1)+
         ellipse(37,39,2,3,sun)
}

def layer(source,extra):
 return source.replace('</svg>',extra+'</svg>')

for name,extra in finish.items():
 for view in ('world','icon'):
  file=f'home-{name}-{view}.svg'
  source=(ROOT/'homes'/file).read_text()
  result=layer(source,extra) if view=='world' else source.replace('</g></svg>',extra+'</g></svg>')
  assert result!=source
  (OUT/file).write_text(result)

def easel(folder):
 return re.sub(r'^<svg[^>]*>|</svg>\s*$|<title>.*?</title>','',(folder/'home-easel-world.svg').read_text())
for name in ('easel-preview',):
 file=name+'.svg'
 source=(ROOT/'carpentry'/file).read_text()
 assert easel(ROOT/'homes') in source
 (OUT/file).write_text(source.replace(easel(ROOT/'homes'),easel(OUT)))

def drying_rack(state):
 # Side braces, recessed shelf and brass shoes cast a shared floor shadow.
 b=ellipse(65,115,60,9,'#44312849')+ellipse(67,115,46,5,'#412c2566')
 b+=path('M18 76H108L117 110H10Z','#72513a')
 b+=rect(24,81,80,23,'#493729')+path('M26 98H102L111 108H17Z','#af7548')
 for x in [18,99]:
  b+=rect(x,76,12,40,'#945033',2)+path(f'M{x+3} 81v30',stroke='#d99957',sw=2)
  b+=rect(x-1,108,14,9,'#554439',2)+rect(x+2,110,8,3,'#e4ad61',1,'none')
 # Two lengths of seasoned pine, with an end-grain knot.
 for y in [91,98]:
  b+=rect(34,y,45,6,'#c0834e',1,INK,1.3)+rect(35,y+1,10,4,'#edbf7d',1,'none')
  b+=path(f'M49 {y+2}h25',stroke='#edbe7d',sw=1)
 b+=path('M9 64L18 54H109L119 64V77L114 81H14L9 77Z','#8a5134')
 b+=path('M9 64L18 54H109L119 64Z','#e2a861')
 b+=rect(10,65,108,12,'#b77746',2)+path('M13 66H115M19 59H108',stroke='#ffd38a',sw=1.8)
 for x in [16,102]:
  b+=rect(x,65,10,13,'#51605b',2,INK,1.4)+ellipse(x+5,71,2,2,'#ffd37c')
 b+=path('M32 73q14-5 25-2t35-1',stroke='#8e5436',sw=1.6)
 if state=='empty':
  # Pin the day's sheet to a raised rail beside the varnish and brush.
  b+=rect(21,46,54,12,'#895238',2)+rect(24,39,42,21,'#e6bc7e',2)
  b+=path('M32 37H59L56 61H28Z',PAPER,INK,1.3)
  b+=path('M36 45H53M35 50H46M34 55H41',stroke='#806049',sw=1.4)
  b+=ellipse(46,38,3,3,'#bd5341',INK,1)
  b+=path('M91 51L101 31L106 33L98 54Z','#edb966')
  b+=rect(82,44,20,16,'#41776c',3)+ellipse(92,44,10,3,'#443929','#d7aa65',2)
  b+=path('M85 50V55M86 58H98',stroke='#bcd6af',sw=1.7)
  b+=ellipse(92,52,3,3,'#f5bf5e',INK,1)
 return b

ease=easel(OUT)
for state in ['empty','working','ready']:
 b=drying_rack(state)
 if state!='empty':b+='<g transform="translate(36 0) scale(.84)">'+ease+'</g>'
 if state=='working':b+=rect(12,20,27,35,PAPER,2)+path('M18 30h15M18 36h15M18 42h8',stroke='#a48b61',sw=1.6)+ellipse(25,51,3,3,'#b77966',INK,1)
 if state=='ready':b+=ellipse(20,33,13,13,'#d8b660',INK,1.5)+path('M13 33l5 5 10-11',stroke='#48685f',sw=3)
 key='finishing-rack-'+state
 (OUT/(key+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><title>{key.replace("-"," ")}</title>{b}</svg>\n')

scrap=path('M7 30l22-13 20 8-4 24-22 6-16-12Z','#87999a')+path('M13 31l15-8 13 5-2 14-16 5-10-7Z','#b0bdb3')+ellipse(45,45,12,11,'#b9bc9f',INK)+ellipse(45,45,5,5,PAPER,INK)+rect(12,8,26,9,'#a7b3ad',2)+path('M18 10v5M31 10v5',stroke='#677f79',sw=2)
timber=rect(8,15,46,11,'#bf9c6c',2)+rect(12,28,46,11,'#d7b887',2)+rect(6,41,46,11,'#b88f5f',2)+path('M14 20h31M18 33h31M12 46h31',stroke='#88694b',sw=1.5)+path('M24 13v41M41 13v41',stroke='#70816a',sw=5)+ellipse(14,21,1.2,1.2,INK)+ellipse(50,33,1.2,1.2,INK)
supplies=rect(9,29,46,29,'#bc9969',2)+rect(15,9,19,27,PAPER,1)+path('M19 16h10M19 21h10M19 26h8',stroke='#748272',sw=1)+rect(39,13,11,24,'#839d91',2)+path('M39 16h11M39 32h11',stroke='#5c7d70',sw=2)+path('M9 29l-5-8 22 3 7 5M55 29l5-8-20 3-7 5','#d9ba88')+path('M25 36h15v17H25Z','#e2c894',stroke='#a18058',sw=1)
# The same bundles appear in the Bag, on the bench and on receipts.
# Keep the silhouettes broad at 32px and leave space for quantity badges.
def bundle(body,detail):
 return ellipse(33,55,26,5,'#2e392f32')+body+detail
scrap=bundle(scrap,
 path('M8 31l15 12 20-6-1 11-19 6-15-11Z','#25314468','none')+
 path('M15 32l13-8 10 4-13 8Z','#e5f4db','none')+
 path('M13 10h22M12 28l13-8M37 42q4-7 12-5',stroke='#fff4c9',sw=2.6)+
 path('M36 48q6 10 17 1M14 15h21',stroke='#53606a',sw=2)+
 ellipse(24,11,2,2,'#fff4c9'))
timber=bundle(timber,
 ''.join(path(f'M{x} {y}h42v7h-7v-4h-35Z','#4a302942','none')+
         path(f'M{x} {y+1}h12m5 0h10',stroke='#ffe0a3',sw=1.5)+
         path(f'M{x+37} {y+2}q4 3 0 5',stroke='#664534',sw=1.5)
         for x,y in [(10,16),(14,29),(8,42)])+
 ''.join(rect(x,11,6,44,'#426860',2,sw=1.5)+path(f'M{x+2} 14v30',stroke='#8cb295',sw=1.5)+
         rect(x-1,30,8,6,'#efb75e',1,sw=1.5)+path(f'M{x+1} 32h3',stroke='#fff3bc',sw=1.5) for x in [21,38]))
supplies=bundle(supplies,
 path('M10 30l12 4h26l6-4v27H10v-5h35V37H10Z','#5d382660','none')+
 path('M7 23l18 3 4 3M40 26l16-3M12 39v11M17 11v14',stroke='#ffe2ab',sw=2)+
 path('M43 16v14',stroke='#cde2b7',sw=2)+
 path('M27 45l-1 10 6-3 4 3 1-10Z','#a23c33',INK,1.5)+
 ellipse(32,43,7,7,'#b84a35',INK,1.5)+ellipse(32,43,4,4,'#e97e49')+
 path('M30 41v4M34 41v4',stroke='#ffedbc',sw=1.5))
for name,body in [('scrap',scrap),('timber',timber),('supplies',supplies)]:
 key='home-'+name+'-icon'
 (OUT/(key+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><title>{key.replace("-"," ")}</title>{body}</svg>\n')
