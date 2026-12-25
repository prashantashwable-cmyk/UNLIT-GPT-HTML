# cabin.py -- N OUT W SPP : the lift cabin alone, in the same measure as house.py. N = 4, 6 or 8 persons: 2, 3 or 4 of the family stand in it.
from base import *
a = sys.argv[sys.argv.index('--')+1:]; N, OUT, W, SPP = int(a[0]), a[1], int(a[2]), int(a[3]); random.seed(3)
VW, VH = 1.06, 1.30; H = int(W*VH/VW); sc = start(W, H, SPP, True, .62, bounces=7); world(sc, lin('#E6EDF8'), .62); g = C()
cx, cy, cz, cw, cd, ch = 0, .46, 0, .82, .58, .84; gp = m('goldp', '#FFBE2E', .30, .30, coat=.8); wh = m('cabw', '#FFF8EC', .5); cl = m('carlit', (1, .90, .70), .5, emit=6); wood = m('cabwd', '#C98A4E', .4, 0, .03, 4, .25, coat=.3, stretch=(1.2, 1.2, .2))
for x in (cx-cw/2, cx+cw/2): [box((x, y, cz+ch/2), (.052, .052, ch), gp, bev=.016, seg=4) for y in (cy-cd/2, cy+cd/2)]
for zz in (cz+.02, cz+ch-.02): [box((cx, y, zz), (cw+.052, .054, .054), gp, bev=.016, seg=4) for y in (cy-cd/2, cy+cd/2)]; [box((x, cy, zz), (.050, cd, .050), gp, bev=.012, seg=3) for x in (cx-cw/2, cx+cw/2)]
box((cx, cy, cz+.03), (cw, cd, .03), m('cabf', '#D8B98A', .4)); box((cx, cy, cz+ch-.045), (cw-.12, cd-.1, .014), cl, bev=0); box((cx, cy+cd/2-.01, cz+ch/2), (cw-.05, .012, ch-.08), wh, bev=0); [box((cx+q*cw*.34, cy+cd/2-.02, cz+ch/2), (.13, .012, ch-.10), wood, bev=.003) for q in (-1, 1)]; [box((cx+q*(cw/2-.02), cy, cz+ch/2), (.010, cd-.05, ch-.08), wh, bev=0) for q in (-1, 1)]; cyl((cx-cw/2+.06, cy+cd/2-.05, cz+.33), (cx+cw/2-.06, cy+cd/2-.05, cz+.33), .010, g.gold, 16)
light('AREA', (cx, cy, cz+ch-.07), 4.0, '#FFE9C8', .5, (0, 0, 0), .4); light('AREA', (cx, -.75, cz+.55), 3.2, '#FFF0DA', .6, (R(84), 0, 0), .6)
box((cx, cy, cz+ch+.045), (.42, .10, .06), g.steel); [cyl((cx-.06+i*.04, cy, cz+ch+.05), (cx-.06+i*.04, cy, cz+1.30), .0065, g.steel, 8) for i in range(4)]
f0 = cz+.046
if N == 4: who('aaji', cx-.13, cy, f0, .74, 8); who('mulga', cx+.17, cy-.06, f0, .55, -8, pose='wave')
if N == 6: who('aajoba', cx-.21, cy+.04, f0, .74, 8); who('aaji', cx+.20, cy+.04, f0, .72, -8); who('mulgi', cx+.01, cy-.13, f0, .52, 0, pose='wave')
if N == 8: who('aajoba', cx-.27, cy+.05, f0, .72, 8); who('aaji', cx-.02, cy+.09, f0, .72, 0); who('aai', cx+.25, cy+.05, f0, .73, -8); who('mulga', cx+.10, cy-.15, f0, .50, -4, pose='wave'); who('mulgi', cx-.15, cy-.15, f0, .49, 4)
light('SUN', (0, -5, 9), 1.6, '#FFF1DA', .12, at=(1.6, 0, 6.2)); light('SUN', (4, -5, 2), .5, '#D6E4FF', .3, at=(0, 0, 1.2))
camera((0, -15, VH/2-.02), (0, 0, VH/2-.02), ortho=VH, fit='VERTICAL'); shoot(OUT)
