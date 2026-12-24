# tower.py -- MODE OUT W H SPP : the building of a job. lit / dark = the whole house with and without light, carN = the cabin with one person.
# Measures are the same as in the first building: the app puts the cabin and the light by them.
from rooms import *; from cast import CAST
a = sys.argv[sys.argv.index('--')+1:]; MODE, OUT = a[0], a[1]; W, H, SPP = int(a[2]), int(a[3]), int(a[4]); random.seed(3)
LIT = MODE != 'dark'; CAR = int(MODE[3:]) if MODE.startswith('car') else 0
sc = start(W, H, SPP, True, .30, bounces=7); world(sc, lin('#BFD3F2'), .42); g = C()
LX, SL, RX, DP = -1.16, -.12, 1.98, 1.05; F = 7; TK = .075; r90 = math.radians(90)
fr = clay('frame', '#F2E9D8', .55); fr2 = clay('frame2', '#E3D5BB', .55); nv = clay('nv', '#153A6C', .5); shw = m('shaftw', '#24528F', .7); shl = m('shaftlit', (.35, .62, 1), .5, emit=1.6); lampm = m('lampm', (1, .82, .56), .5, emit=8 if LIT else .02); fl = m('floorw', '#C08F5B', .5, 0, .05, 7, .22, stretch=(1, 7, 1)); conc = clay('conc', '#B9B4AA', .85)
WALL = ['#8CC9F0', '#F3C2A8', '#D8C6EE', '#BFE3F7', '#CBE0C4', '#A9CBEA', '#F6D98F']
bx = lambda c, s, mm, rot=(0, 0, 0), b=.006: box(c, s, mm, rot, b, 3)
# ---------- the house ----------
for k in range(F+1): bx(((SL+RX)/2+.01, DP/2+.02, k), (RX-SL+.13, DP+.04, TK), fr, b=.010); bx(((SL+RX)/2+.01, -.004, k-.0), (RX-SL+.13, .020, .018), g.gold, b=.003)
bx(((LX+SL)/2, DP/2, F+.62), (SL-LX+.20, DP+.08, TK), fr, b=.010); bx((LX-.035, DP/2, F/2+.29), (.07, DP+.04, F+.60), fr, b=.010); bx((RX+.035, DP/2, F/2), (.07, DP+.04, F+TK), fr, b=.010)
box(((LX+SL)/2, DP+.03, F/2+.31), (SL-LX+.1, .06, F+.62), shw, bev=0)
for k in range(F):
    wm = clay('w%d' % k, WALL[k], .8, coat=0); z = k+TK/2
    if k not in (0, 3): box(((SL+RX)/2, DP+.03, k+.5), (RX-SL, .06, 1-TK), wm, bev=0)
    else: box(((SL+RX)/2, DP+.05, k+.5), (RX-SL, .02, 1-TK), m('skyw%d' % k, WALL[k], .9, emit=.55 if LIT else .04), bev=0)
    box((RX-.004, DP/2, k+.5), (.008, DP, 1-TK), wm, bev=0); box(((SL+RX)/2, DP/2, z+.006), (RX-SL, DP, .012), fl if k not in (0, 3) else clay('road', '#6B7686', .8) if k == 0 else conc, bev=0)
    for y, s in ((.13, .26), (.92, .26)): box((SL, y, k+.5), (.06, s, 1-TK), fr if y < .5 else wm, bev=.004)
    box((SL, .5, k+.90), (.06, .60, .17), fr, bev=.004); box((SL-.02, .5, k+.40), (.018, .54, .74), g.steel, bev=.004)
    if k not in (0, 3): box(((SL+RX)/2, DP-.008, z+.035), (RX-SL, .02, .055), fr2, bev=.004)
    if LIT: box(((SL+RX)/2, .62, k+1-TK/2-.012), (RX-SL-.7, .10, .016), lampm, bev=.004); light('AREA', ((SL+RX)/2, .50, k+1-TK/2-.03), 11.5, '#FFE2B6', 1.6, (0, 0, 0), .55); light('AREA', ((SL+RX)/2, -.75, k+.66), 5.2, '#FFF0DA', 1.7, (math.radians(82), 0, 0), .5)
# the shaft: rails, brackets, light lines
for x in (LX+.10, SL-.10): box((x, .80, F/2+.3), (.030, .05, F+.6), g.steel, bev=.002)
for k in range(F*2):
    for x in (LX+.05, SL-.05): box((x, .84, .25+k*.5), (.09, .05, .035), g.steeld, bev=.002)
[box((x, .99, F/2+.3), (.014, .02, F+.5), shl, bev=0) for x in (LX+.012, SL-.045)]
for k in range(F): light('AREA', ((LX+SL)/2, -.5, k+.5), 3.0, '#BFD6FF', .6, (r90, 0, 0), .8)
if not CAR:
    P = lambda n, x, y, k, s, t=0, **o: person(x, y, k+TK/2+.012, s, turn=t, **{**CAST[n], **o}); Z = lambda k: k+TK/2+.012; TA = things_at
    def tab(x, y, z, r, h): cyl((x, y, z), (x, y, z+.012), r*.55, g.navy, 40); cyl((x, y, z), (x, y, z+h), .020, g.navy, 20); cyl((x, y, z+h), (x, y, z+h+.022), r, g.wood, 56)
    def small(fn, at, s):
        had = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in had]; e = bpy.data.objects.new('at', None); bpy.context.scene.collection.objects.link(e)
        for o in new:
            if o.type == 'LIGHT': o.data.energy *= s*s*(1 if LIT else 0)
            if o.parent is None: o.parent = e
        e.scale = (s, s, s); e.location = at; return e
    # 1 the lead: a road, a site, the scooter, the one who found it
    z = Z(0); [box((.05+i*.40, .13, z+.002), (.20, .026, .004), g.white, bev=0) for i in range(5)]; box((.93, .82, z+.02), (2.05, .44, .04), clay('foot', '#DDD6C8', .7), bev=.006)
    for q in range(3): box((.44, .90, z+.06+q*.235), (.74, .24, .026), conc, bev=.004); [box((.10+i*.227, .80, z+.17+q*.235), (.026, .026, .235), conc, bev=.003) for i in range(4)]
    for q in range(2): [box((.213+i*.227, .86, z+.175+q*.235), (.180, .02, .200), clay('brk', '#C4573A', .75) if (i+q) % 3 else g.navyd, bev=.002) for i in range(3)]
    cyl((1.80, .84, z), (1.80, .84, z+.30), .018, g.wood, 12); [ball((1.80+dx, .84, z+.40+dz), r, clay('leaf', '#2F8F4E', .5)) for dx, dz, r in ((0, 0, .145), (-.08, -.05, .095), (.07, -.06, .09))]
    TA('scooter', (.62, .36, z), .56, g); P('field', 1.26, .40, 0, .74, -10); TA('pin', (1.60, .60, z+.42), .34, g)
    # 2 the price: desk, chart, sales
    z = Z(1); small(lambda: desk(0, 0, 1.18, .44, g), (.62, .46, z), .74); small(lambda: laptop(0, 0, 0, g, 6, 1.1, m('scr2', '#BFE4FF', .3, emit=1.1 if LIT else .05)), (.50, .42, z+.336), .86); TA('tea', (.86, .38, z+.336), .10, g); TA('calc', (.26, .38, z+.336), .12, g); P('sales', 1.36, .42, 1, .76, -12); plant_ = small(lambda: plant(0, 0, g, 1.0, g.red), (1.78, .72, z), .56)
    slab((.62, .985, z+.60), (.62, .02, .40), g.navy, r=.010); slab((.62, .972, z+.60), (.58, .012, .36), g.white, r=.004); [slab((.42+i*.13, .962, z+.46+h/2), (.080, .008, h), mm, r=.003) for i, (h, mm) in enumerate(((.09, g.sky), (.15, g.blue), (.21, g.teal), (.27, g.yel)))]
    # 3 the deal: two people shake on it over a paper and coins
    z = Z(2); tab(.90, .44, z, .30, .27); TA('pen', (.82, .40, z+.292), .17, g); TA('coins', (1.02, .40, z+.292), .15, g); P('salesf', .36, .46, 2, .74, 14); P('cust', 1.44, .46, 2, .74, -14, pose='phone', prop='tea'); small(lambda: plant(0, 0, g, 1.0, g.yel), (1.80, .76, z), .54); small(lambda: shelf(0, 0, 0, .70, g, seed=4), (.90, .96, z+.60), .86)
    # 4 the site: brick wall, open shaft, the checker with the list
    z = Z(3); b1, b2 = clay('brk', '#C4573A', .75), clay('brk2', '#AD4730', .75)
    for r in range(11):
        for i in range(19):
            x = -.04+i*.112+(r % 2)*.056
            if x > 1.90 or (.66 < x < 1.20 and r < 10) or r > 7+(3 if x < .5 else 0)+(1 if .5 < x < 1.35 else 0): continue
            box((x, .90, z+.032+r*.062), (.105, .10, .054), b1 if (i*7+r*3) % 5 else b2, bev=.005)
    box((.93, .86, z+.668), (.72, .16, .07), conc, bev=.006); [box((.93+q*.31, .86, z+.32), (.05, .14, .64), conc, bev=.005) for q in (-1, 1)]; box((.93, .96, z+.32), (.58, .03, .64), g.navyd, bev=0); [slab((.93, .775, z+q), (.66, .02, .050), g.yel, r=.005) for q in (.24, .38)]; [slab((.68+i*.125, .763, z+q), (.055, .004, .052), g.dark, (0, 25, 0), 0) for i in range(5) for q in (.24, .38)]
    TA('bricks', (.30, .46, z), .36, g); P('qc', 1.52, .42, 3, .74, -10); TA('tape', (.98, .34, z), .20, g)
    # 5 the material: racks, crates, rails, the supplier
    z = Z(4); [box((.60, .84, z+.03+i*.27), (1.14, .30, .022), g.org, bev=.004) for i in range(3)]; [box((x, y, z+.40), (.028, .028, .80), g.blue, bev=.003) for x in (.04, .60, 1.16) for y in (.70, .98)]; random.seed(6); [crate(.17+j*.215, .84, z+.042+i*.27, random.choice((.16, .18, .20)), g, random.choice((-4, 0, 5))) for i in range(2) for j in range(5)]; crate(.26, .84, z+.582, .19, g); crate(.88, .84, z+.582, .22, g, 6); TA('rail', (.62, .36, z), .50, g); P('sup', 1.42, .42, 4, .76, -10); crate(1.79, .70, z, .28, g, 6); crate(1.79, .70, z+.28, .21, g, -8)
    # 6 the installation: door frame, ladder, tools, the technician
    z = Z(5); small(lambda: liftdoor(0, 0, g, .56, 1.0, .55), (.54, .95, z), .70); TA('ladder', (1.66, .70, z), .72, g); TA('toolbox', (.92, .34, z), .27, g); P('tech', 1.24, .42, 5, .77, -10); [box((.12, .60+i*.03, z+.27), (.040, .016, .54), g.steel, bev=.002) for i in range(4)]; slab((.54, .52, z+.012), (.60, .30, .016), clay('cloth', '#E9DDC6', .8), r=.004); TA('gear', (.40, .46, z+.02), .19, g)
    # 7 the handover: a home, the family, the key
    z = Z(6); small(lambda: sofa(0, 0, g, .95, g.teal), (.50, .66, z), .82); small(lambda: lamp(0, 0, g, 1.02), (.02, .84, z), .74); P('custf', 1.02, .44, 6, .73, 10, pose='down', prop=None); P('cust', 1.44, .46, 6, .75, -8); P('kid', 1.22, .27, 6, .50, 0); small(lambda: plant(0, 0, g, 1.2, g.navy), (1.80, .74, z), .56); small(lambda: pic(0, 0, 0, .52, .34, g, g.sky), (.50, .985, z+.62), .90); cyl((.60, .966, z+.66), (.60, .960, z+.66), .036, g.yel, 32); [slab((.50+d, .964, z+.505+h/2), (.060, .008, h), mm, r=.002) for d, h, mm in ((-.14, .08, g.teal), (-.06, .15, g.navy), (.02, .10, g.red), (.10, .06, g.teal))]
    if not LIT:
        for o in bpy.data.objects:
            if o.type == 'LIGHT' and o.data.type == 'POINT': o.data.energy = 0
        for n_ in ('shade', 'glow', 'scr', 'glowp'):
            if n_ in M: M[n_].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .02
# ---------- the roof: name, tank, machine ----------
z = F+TK/2; box((RX-.32, .62, z+.05), (.50, .50, .10), conc); lathe([(0, 0), (.19, 0), (.20, .02), (.20, .33), (.185, .37), (.07, .42), (.07, .45), (0, .45)], g.dark, (RX-.32, .62, z+.10)); [ring((RX-.32, .62, z+.16+i*.085), .20, .010, g.dark) for i in range(4)]
sgm = m('sign', '#F7B52C', .30, .6, coat=.5); o = T('AIEC', (.58, .10, z+.33), .62, sgm, .05, bev=.010); o.data.space_character = 1.07; box((.58, .10, z+.075), (1.34, .09, .028), g.steeld, bev=.006); [box((x, .10, z+.035), (.035, .05, .07), g.steeld, bev=.004) for x in (.05, .58, 1.11)]
light('AREA', (.58, -1.15, z+.02), 17, '#FFE0A0', 1.5, at=(.58, .10, z+.33), sy=.25); light('AREA', (.58, -.9, z+1.3), 10, '#FFF0D0', 1.4, at=(.58, .10, z+.3), sy=.3)
mz = F+.62+TK/2; box(((LX+SL)/2, .5, mz+.03), (.62, .30, .05), g.steeld); cyl(((LX+SL)/2-.02, .34, mz+.20), ((LX+SL)/2-.02, .44, mz+.20), .145, g.gold, 48); cyl(((LX+SL)/2-.02, .44, mz+.20), ((LX+SL)/2-.02, .78, mz+.20), .115, g.navy, 40); box(((LX+SL)/2+.22, .55, mz+.13), (.14, .20, .20), g.blue, bev=.02)
BEFORE = list(bpy.data.objects)
if CAR:
    # ---------- the cabin: a gold frame with a lit room ----------
    N = 4; cz = N-1+TK/2+.015; cx = (LX+SL)/2; cw, cd, ch = .74, .56, .80; cy = .46; gp = m('goldp', '#F6B21F', .32, .35, coat=.7); wh = m('cabw', '#FFF6E6', .5); cl = m('carlit', (1, .88, .66), .5, emit=6)
    for x in (cx-cw/2, cx+cw/2): [box((x, y, cz+ch/2), (.052, .052, ch), gp, bev=.016, seg=4) for y in (cy-cd/2, cy+cd/2)]
    for zz in (cz+.02, cz+ch-.02): [box((cx, y, zz), (cw+.052, .054, .054), gp, bev=.016, seg=4) for y in (cy-cd/2, cy+cd/2)]; [box((x, cy, zz), (.050, cd, .050), gp, bev=.012, seg=3) for x in (cx-cw/2, cx+cw/2)]
    box((cx, cy, cz+.03), (cw, cd, .03), m('cabf', '#C89A63', .4)); box((cx, cy, cz+ch-.045), (cw-.12, cd-.1, .014), cl, bev=0); box((cx, cy+cd/2-.01, cz+ch/2), (cw-.05, .012, ch-.08), wh, bev=0); [box((cx+q*(cw/2-.02), cy, cz+ch/2), (.010, cd-.05, ch-.08), wh, bev=0) for q in (-1, 1)]; cyl((cx-cw/2+.06, cy+cd/2-.05, cz+.33), (cx+cw/2-.06, cy+cd/2-.05, cz+.33), .010, g.gold, 16)
    light('AREA', (cx, cy, cz+ch-.07), 4.3, '#FFE6BE', .5, (0, 0, 0), .4); light('AREA', (cx, -.75, cz+.55), 2.9, '#FFF0DA', .6, (math.radians(84), 0, 0), .6)
    box((cx, cy, cz+ch+.045), (.40, .10, .06), g.steel); [cyl((cx-.06+i*.04, cy, cz+ch+.05), (cx-.06+i*.04, cy, F+.62), .0065, g.steel, 8) for i in range(4)]
    f0 = cz+.046; S_ = .735; who = {1: 'field', 2: 'sales', 3: 'salesf', 4: 'qc', 5: 'part', 6: 'tech', 8: 'fin', 9: 'owner', 10: 'sup', 11: 'admin'}
    if CAR == 7: person(cx-.17, cy, f0, .68, turn=8, **{**CAST['custf'], 'pose': 'down', 'prop': None}); person(cx+.16, cy+.03, f0, .70, turn=-8, **{**CAST['cust'], 'pose': 'down', 'prop': None}); person(cx, cy-.14, f0, .46, **CAST['kid'])
    else: person(cx-(.03 if CAR in (6,) else 0), cy-.02, f0, S_, turn=-6, **CAST[who[CAR]])
# ---------- the ground, the light from outside, the view ----------
box(((LX+RX)/2, DP/2-.05, -.09), (RX-LX+.40, DP+.30, .11), conc, bev=.02); light('AREA', (-3.4, -6, 8.5), 300 if LIT else 250, '#D6E4FF', 4, at=(.4, 0, 3.5)); light('AREA', (4.5, -6, 2.5), 130 if LIT else 80, '#FFE8CC', 4, at=(.4, 0, 3.5))
cxm = (LX+RX)/2; top = F+1.10; bot = -.17; hgt = top-bot; dist = 15.
if CAR:
    for o in BEFORE:
        if o.type != 'LIGHT': o.visible_camera = False
    for o in bpy.data.objects:
        if o not in BEFORE and o.type != 'LIGHT' and o.parent is None and o.location.z < 0: o.visible_camera = False
    vis = 1.22*(dist+.2)/dist; camera((cxm, -dist, cz+.47), (cxm, 0, cz+.47), lens=36*dist/1.22, shift=((cx-cxm)/vis, 0))
else: camera((cxm, -dist, (top+bot)/2), (cxm, 0, (top+bot)/2), lens=36*dist/hgt)
import time; print('objects', len(bpy.data.objects), flush=True); shoot(OUT)
