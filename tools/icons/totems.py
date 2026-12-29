"""Draws the Totems (public/icons/custom/017-028): one carved pole, with each area's own crown, sides and colours."""
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','icons','custom','')
BODY="""
......KKKKKKKKKK
.....KLLLLLLLLLL
.....KLMMMMMMMMM
.....KLKKKKKMMMM
.....KMKEEEEKKMM
.....KMKKEEEEKML
.....KMMMKKKKMML
.....KMMMMMMMMLL
.....KMDDDDDDDDD
.....KMKKKKKKKKK
.....KMKWKWWKWWK
.....KDKKKKKKKKK
.....KDDDDDDDDDD
......KKKKKKKKKK
.......KLLLLLLLL
.......KMMDDDMME
.......KMDDDMMEE
.......KDDDDDDDE
......KKKKKKKKKK
.....KTTTTTTTTTT
....KTSSSSSSSSSS
....KSSSSSSSSSSS
....KKKKKKKKKKKK
""".split()
TOPS={
'forest':"""
................
..KK......KKK...
..KAAK...KAAK.KK
...KAAK.KAAAK.KA
...KBAAKKBAAKKAA
....KBAAKBBAAKAA
.....KBBAKBBAKBA
......KBBKKBBKBB""",
'glade':"""
...........KKKKK
........KKKAAAAA
......KKAAAAAWWA
.....KAWWAAAAWWA
....KAAWWAAAAAAA
....KBBBBBBBBBBB
.....KKKKKKKKKKK
..........KWWWWW""",
'graveyard':"""
..........KKKKKK
.........KWWWWWW
........KWWWWWWW
........KWKKKWWW
........KWKKKWWK
........KWWWWWWW
.........KWKWKWK
.........KKKKKKK""",
'crypt':"""
.............KKK
............KBAA
.....KK.....KBAA
....KABK...KBAAW
....KAABK..KBAAW
.....KAABK.KBAAA
......KAABKKBBAA
.......KKBBKKBBA""",
'depths':"""
...........KKKKK
.........KKWWWWW
.......KKWWWWEEE
......KWWWWEEEKK
......KWWWWEEEKK
.......KKWWWWEEE
.........KKWWWWW
...........KKKKK""",
'caves':"""
...KK..........K
..KWWK........KA
..KWWK.......KAA
..KWWWK..K..KAAE
...KWWWKKAK.KAEE
...KKWWWKAAKAAEE
....KKWWWKAAAAEE
.....KKWWKKAAAEE""",
'mines':"""
..............KK
..............KA
........KK...KAW
........KAK..KAW
.....KK.KAAK.KAA
.....KAKKBAAKKBA
.....KBAKBBAAKBA
.....KBBAKBBAKBB""",
'peaks':"""
...............K
..............KW
.....K........KW
.....KK..K...KWA
.....KWK.KK..KWA
.....KWAKKWK.KWA
.....KWAAKWAKWAA
.....KBAAKWAAWAA""",
'cliffs':"""
...............K
..KK..........KA
.KWWKK.......KAA
.KWWWWKK....KAAE
..KWWWWWKK..KAEE
..KKBWWWWWKKKAAE
....KKBBWWWWKKAA
......KKKBBBBKKA""",
'fortress':"""
................
.........KKKK...
.......KKWWWWKKK
......KWWWWWWWWW
....KKWWWWWWWWWW
...KWWWWWWWWWWWW
...KBBBBBBBBBBBB
....KKKKKKKKKKKK""",
'meteors':"""
...............K
..............KA
.............KAA
......KKKKKKKKAA
.......KBAAAAAAE
........KBAAAAEE
.........KBAAAAA
........KBAABKKB""",
'rift':"""
...KK......KKKKK
..KAAK...KKAAAAA
..KAAK..KAAEEEAA
..KBAAK.KAEEKKEE
...KBAAKKAEKKKKK
...KKBAAKAEEKKEE
....KKBAAKAAEEEA
.....KKBBKKAAAAA""",
}
SIDES={  # rows 9-17, columns 0-5
'wing':["KKK..","KWWKK","KBWWK",".KBWK",".KKBK","..KKK"],
'leaf':[".....",".KKK.","KAAAK","KBAAK",".KBBK","..KK."],
'horn':["KK...","KWK..","KWWKK",".KWWK","..KKK","....."],
'ear':[".....","...KK","..KMK","..KDK","...KK","....."],
'gem':[".....","..KK.",".KAAK",".KBAK","..KBK","...KK"],
}
P={ # D M L (wood), A B (crown light/dark), E (eyes), W (pale)
'forest':(('#5a3418','#8a5426','#b87a3a'),('#7fb83a','#4a7a22'),'#ffe07a','#efd8a1','leaf'),
'glade':(('#4a3a5a','#765a86','#a585b0'),('#e0503a','#a02c26'),'#8ff0c8','#f6ead0','leaf'),
'graveyard':(('#4a4a46','#737068','#9c988a'),('#efe6cc','#b0a68a'),'#8fe06a','#efe6cc','ear'),
'crypt':(('#3c2e2a','#62493c','#8a6a52'),('#5a5668','#34303e'),'#ff8a3a','#c8bca8','wing'),
'depths':(('#28203c','#43345e','#68528a'),('#8a6ac0','#54408a'),'#c05aff','#efe6f4','ear'),
'caves':(('#4a1c14','#7c2e1c','#ad4a26'),('#ff7a2a','#c23a14'),'#ffd84a','#efd8a1','horn'),
'mines':(('#2a4028','#456640','#6a8f58'),('#b06af0','#6a34a8'),'#c6f03a','#e8f0c8','gem'),
'peaks':(('#3a5068','#5c7c98','#8fb0c6'),('#8fdcff','#4a94c4'),'#4ae0ff','#f2faff','gem'),
'cliffs':(('#6a4a2a','#a07a40','#d0a860'),('#ffd05a','#c08a2a'),'#6ad0ff','#fbf4e2','wing'),
'fortress':(('#3a3e78','#5a64ac','#8c9ada'),('#ffe04a','#c89a1a'),'#ffe04a','#f4f6ff','wing'),
'meteors':(('#2c2a4a','#4a4676','#7470a4'),('#ffb03a','#d4681e'),'#ff7ad0','#f4e8d8','gem'),
'rift':(('#240c36','#451a5c','#70308c'),('#d04ae0','#7a2492'),'#ff5fd7','#e8c8f4','horn'),
}
def draw(area):
    (dk,md,lt),(a,b),e,w,side=P[area]
    c={'K':'#1c120c','D':dk,'M':md,'L':lt,'A':a,'B':b,'E':e,'W':w,'S':'#5c564e','T':'#8c8478'}
    rows=TOPS[area].split()+BODY
    g=[list(r.ljust(16,'.')) for r in rows]
    for i,r in enumerate(SIDES[side]):
        for x,ch in enumerate(r):
            if ch!='.' and g[10+i][x]=='.': g[10+i][x]=ch
    im=Image.new('RGBA',(32,32),(0,0,0,0)); px=im.load()
    for y,r in enumerate(g):
        assert len(r)==16,(area,y,len(r))
        for x,ch in enumerate(r):
            if ch=='.': continue
            h=c[ch]; v=(*[int(h[i:i+2],16) for i in (1,3,5)],255); px[x,y]=v; px[31-x,y]=v
    return im
if __name__=='__main__':
    for i,area in enumerate(P): draw(area).save(f'{OUT}{17+i:03d}.png')
