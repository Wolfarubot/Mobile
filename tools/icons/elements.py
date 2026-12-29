"""
Draws the damage types' symbols (public/icons/custom/029-039): the framed status symbols the bonuses use too, each in
its type's own colours, so they all belong together. Also the two symbols the status packs lack: a gun and a coin.
"""
import os
from PIL import Image
ICONS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','icons','')
STATUS=['#300f0a','#550f0a','#9b1a0a','#ef692f','#efd8a1']  # the status packs' five colours, darkest first
TYPES=[
('physical','status5/001',['#1c1a1e','#36323a','#6a6672','#a8a4b0','#efe6d4']),
('fire','status5/055',['#3a0d06','#6a160a','#b8300c','#ff8a2a','#f6e0a8']),
('acid','status2/046',['#1a2208','#36480c','#7a9e18','#d6f050','#f2efc0']),
('frost','status2/095',['#0a1c2c','#123a54','#2a78a0','#7fd4f4','#eef4ea']),
('radiant','status3/039',['#3a2408','#6a440c','#b8801a','#ffd84a','#fdf2c4']),
('poison','status1/091',['#0f240a','#1c4614','#33802a','#6fdc5a','#e4efc0']),
('arcane','status5/062',['#160c38','#2c1a6c','#6b3ab3','#c084f2','#efe0ea']),
('decay','status2/081',['#221a10','#40321c','#75603a','#b8a064','#eadfc0']),
('lightning','status5/092',['#0a1040','#18247c','#3a50c4','#8fb4ff','#f0f0d8']),
('void','status1/026',['#1c0620','#46104c','#9a2a8a','#ff5fd7','#f8dcea']),
('special','status5/068',['#102c34','#1c5058','#2c8c8c','#6ae8d8','#f0f4dc']),
]
GUN="""
..............
..............
.xxxxxxxxxxxx.
x############x
x#ooooooooo##x
x############x
.x###xx#xxxxx.
.x####x.#x....
x####xxx#x....
x###x####x....
x###xxxxx.....
x###x.........
.xxx..........
..............
"""
COIN="""
....xxxxxx....
..xx######xx..
.x##########x.
.x##oooooo##x.
x##o######o##x
x#o###xx###o#x
x#o###xx###o#x
x#o###xx###o#x
x#o###xx###o#x
x##o######o##x
.x##oooooo##x.
.x##########x.
..xx######xx..
....xxxxxx....
"""
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
def recolor(key,to):
    im=Image.open(f'{ICONS}{key}.png').convert('RGBA'); px=im.load(); src=[rgb(c) for c in STATUS]
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a: px[x,y]=(*rgb(to[min(range(5),key=lambda j:sum((c-d)**2 for c,d in zip(src[j],(r,g,b))))]),a)
    return im
def glyph(rows):
    im=Image.new('RGBA',(16,16),(0,0,0,0)); c=dict(zip('x.ro#',STATUS))
    for y,r in enumerate(rows.split()):
        assert len(r)==14,(y,r)
        for x,ch in enumerate(r): im.putpixel((x+1,y+1),(*rgb(c[ch]),255))
    return im
if __name__=='__main__':
    for i,(_,key,to) in enumerate(TYPES): recolor(key,to).save(f'{ICONS}custom/{29+i:03d}.png')
    glyph(GUN).save(f'{ICONS}custom/040.png')
    glyph(COIN).save(f'{ICONS}custom/041.png')
