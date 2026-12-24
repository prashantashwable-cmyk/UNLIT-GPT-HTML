# The same shaft at each of the 12 installation steps, as a cutaway model. usage: steps.py -- K out W H SPP
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from rooms import *; from cast import CAST
a = sys.argv[sys.argv.index('--')+1:]; K = int(a[0]); OUT = a[1]; W, H, SPP = int(a[2]), int(a[3]), int(a[4]); random.seed(5)
sc = start(W, H, SPP, True, .30, look='AgX - Punchy', bounces=7); world(sc, lin('#9DBCE4'), .30)
navy = clay('frame', '#F2E9D8', .55); edge = clay('gedge', '#E9C46A', .4); w1 = clay('w1', '#F3C2A8', .8, coat=0); w2 = clay('w2', '#A9CBEA', .8, coat=0); conc = mat('conc', '#C9C4B8', .9, 0, .25, 3.2, .14); concd = mat('concd', '#A7A298', .92, 0, .3, 4, .18); white = mat('white', '#F3EEE4', .85, 0, .08, 9, .03); floorw = mat('floorw', '#B98A58', .5, 0, .05, 7, .22, stretch=(1, 7, 1))
steel = mat('steel', '#C9CED4', .26, 1.); steeld = mat('steeld', '#8A949E', .4, 1.); gold = mat('gold', '#E6AE2E', .28, 1.); goldp = mat('goldp', '#F0B62F', .4, 0, coat=.5); wood = mat('wood', '#B47C46', .6, 0, .2, 6, .25, stretch=(6, 1, 1)); black = mat('black', '#15181C', .4); red = mat('red', '#C8321F', .35, 0, coat=.6); orange = mat('orange', '#EA6A17', .42); blue = mat('blue', '#2F6FB2', .5); paper = mat('paper', '#FFFFFF', .7); skin = mat('skin', '#B97F55', .55); rope = mat('rope', '#2A2D31', .45, .6)
lampm = mat('lampm', (1, .80, .52), .5, emit=7); led = mat('led', (1, .93, .80), .5, emit=6); greenl = mat('greenl', (.10, .95, .35), .4, emit=7); redl = mat('redl', (1, .08, .05), .4, emit=5); ringl = mat('ringl', (1, .62, .16), .4, emit=8); net = mat('net', '#2E9E57', .7); grey = mat('grey', '#DDE2E7', .4, 0, coat=.3)
XL, XR, R, D = -.98, .72, 1.86, 1.05; PIT, F1, F2, TOP = -.62, 0., 1.50, 3.00; T = .10; cx = (XL+XR)/2
# shell: outer walls, slabs, back wall
box((XL-.06, D/2, (PIT+TOP)/2), (.12, D, TOP-PIT+.12), conc, bev=.004); box((XL-.06, -.006, (PIT+TOP)/2), (.12, .014, TOP-PIT+.12), navy, bev=.002)
box((cx, D+.04, (PIT+TOP)/2), (XR-XL+.24, .08, TOP-PIT+.1), conc, bev=0); box((cx, D/2, PIT-.05), (XR-XL+.24, D, .10), concd, bev=.004); box((cx, -.006, PIT-.05), (XR-XL+.24, .014, .10), navy, bev=.002)
for z in [PIT+.30+i*.42 for i in range(8)]: box((cx, D-.002, z), (XR-XL, .006, .008), concd, bev=0)
box(((XL+R)/2-.03, D/2, TOP), (R-XL+.18, D+.06, T), navy, bev=.004); box(((XL+R)/2-.03, -.024, TOP), (R-XL+.18, .014, T+.004), edge, bev=.002)
for z in (F1, F2):
    box(((XR+R)/2+.02, D/2, z-T/2), (R-XR+.04, D+.02, T), navy, bev=.004); box(((XR+R)/2+.02, -.012, z-T/2), (R-XR+.04, .014, T+.004), edge, bev=.002); box(((XR+R)/2+.03, D/2, z+.006), (R-XR-.06, D-.02, .012), floorw, bev=0)
    ww = w1 if z == F1 else w2; box(((XR+R)/2, D+.03, z+.725), (R-XR, .06, 1.45), ww, bev=0); box((R-.004, D/2, z+.725), (.02, D, 1.45), ww, bev=0); box(((XR+R)/2, D-.012, z+.05), (R-XR, .02, .08), navy, bev=.004); box((R+.03, D/2, z+.70), (.07, D+.02, 1.42), navy, bev=.004); box((R+.03, -.012, z+.70), (.07, .014, 1.42), edge, bev=.002)
    # wall between shaft and lobby with the door opening
    for y, s in ((.10, .20), (.95, .20)): box((XR+.05, y, z+.70), (.10, s, 1.40), conc, bev=.003)
    box((XR+.05, .525, z+1.22), (.10, .66, .36), conc, bev=.003); box((XR+.05, -.008, z+.70), (.102, .014, 1.42), navy, bev=.002)
    box(((XR+R)/2, .55, z+1.385), (.60, .10, .016), lampm, bev=.004); light('AREA', ((XR+R)/2, .48, z+1.35), 15, '#FFD9A6', 1.0, (0, 0, 0), .5); light('AREA', ((XR+R)/2, -.7, z+.8), 5, '#FFE9CF', 1.2, (math.radians(84), 0, 0), .7)
box((XR+.05, D/2, PIT/2-.05), (.10, D, -PIT-.02), concd, bev=.003); box((XR+.05, -.006, PIT/2-.05), (.10, .014, -PIT), navy, bev=.002); box(((XR+R)/2+.06, D/2, PIT/2-.10), (R-XR+.02, D+.02, -PIT-.10), navy, bev=.004)
# work light in the shaft (off when the cabin has its own light)
if K < 6: cyl((cx+.34, .40, TOP-.05), (cx+.34, .40, 2.52), .006, black, 8); cyl((cx+.34, .40, 2.52), (cx+.34, .40, 2.46), .028, black); ball((cx+.34, .40, 2.42), .05, mat('bulb', (1, .84, .58), .5, emit=22)); light('POINT', (cx+.34, .32, 2.36), 20, '#FFD9A0', .07)
light('AREA', (cx, -.9, 1.3), 26, '#DCE8FF', 1.3, (math.radians(88), 0, 0), 3.4)
g = C(); gm = lambda: g
CZ = F1 if K < 12 else F2                                             # floor the car stands on
zt = (F2 if K in (4, 5, 9, 10, 11) else F1)+.012; HOW = {0: ('hip', None), 1: ('hip', None), 2: ('point', None), 3: ('wave', 'wrench'), 4: ('wave', 'wrench'), 5: ('hold', 'plan'), 6: ('wave', 'wrench'), 7: ('hold', 'clip'), 8: ('hip', None), 9: ('wave', 'wrench'), 10: ('hold', 'tablet'), 11: ('hold', 'clip')}
if K < 12: po, pr = HOW[K]; person(1.42 if K != 1 else 1.50, .42, zt, 1.12, turn=-14, **{**CAST['tech'], 'pose': po, 'prop': pr})
zo = F1+.012 if zt > 1 else F2+.012
if K < 9: things_at('toolbox', (1.30, .50, zo), .36, g); things_at('gear', (1.62, .62, zo), .26, g)
if K >= 9: e = bpy.data.objects.new('pl', None); had = set(bpy.data.objects); plant(0, 0, g, 1.0, g.yel); bpy.context.scene.collection.objects.link(e); [setattr(o, 'parent', e) for o in bpy.data.objects if o not in had and o is not e]; e.scale = (.86, .86, .86); e.location = (1.58, .72, zo if K < 12 else F1+.012)
# 1 safety: barriers, net, helmet and belt
if K <= 8:
    for z in (F1, F2):
        for h in ((.24, .56) if K == 1 else (.30,)):
            t = .085 if K == 1 else .045; box((cx, -.035, z+h), (XR-XL+.10, .03, t), goldp, bev=.004)
            for i in range(9): o = box((XL+.10+i*.193, -.036, z+h), (.075, .032, t*1.02), black, bev=0)
if K == 1:
    for i in range(9): cyl((XL+.02+i*(XR-XL-.04)/8, .04, .02), (XL+.02+i*(XR-XL-.04)/8, D-.02, .02), .006, net, 6)
    for i in range(7): cyl((XL+.02, .06+i*.155, .02), (XR-.02, .06+i*.155, .02), .006, net, 6)
    ball((1.02, .34, .115), .105, goldp, (1, 1.12, .92)); cyl((1.02, .34, .072), (1.02, .34, .086), .135, goldp, 40); [ring((1.02, .80, .03+.028*i), .11-.006*i, .015, orange) for i in range(3)]
# 2 scaffold and plumb lines
if 2 <= K <= 4:
    for x in (XL+.24, XR-.24):
        for y in (.24, .84): cyl((x, y, PIT), (x, y, 2.70), .020, steeld)
    for z in (.36, 1.24, 2.12):
        for y in (.24, .84): cyl((XL+.10, y, z), (XR-.10, y, z), .017, steeld)
        for i in range(3): box((cx, .36+i*.18, z+.038), (XR-XL-.20, .155, .030), wood, (0, 0, random.uniform(-.02, .02)), .003)
    for x in (XL+.115, XR-.115): cyl((x, .13, -.36), (x, .13, 2.94), .0045, paper, 6); cyl((x, .13, -.36), (x, .13, -.47), .026, gold, 20, .003)
# 3 brackets
if K >= 3:
    for z in (-.30, .34, .98, 1.62, 2.26, 2.80):
        for s, x in ((1, XL), (-1, XR)):
            if x == XR and (F1 < z < 1.05 or F2 < z < 2.55): pass
            box((x+s*.055, .52, z), (.11, .13, .055), goldp if K == 3 else steeld, bev=.004); box((x+s*.012, .52, z), (.024, .26, .095), goldp if K == 3 else steeld, bev=.004)
# 4 guide rails
if K >= 4:
    for s, x in ((1, XL), (-1, XR)): box((x+s*.120, .52, (PIT+TOP)/2), (.018, .11, TOP-PIT-.06), steel, bev=.002); box((x+s*.148, .52, (PIT+TOP)/2), (.055, .022, TOP-PIT-.06), steel, bev=.002)
# 5 machine on beams
mz = TOP+T/2
if K >= 5:
    for y in (.28, .74): box((cx, y, mz+.055), (1.30, .07, .11), orange, bev=.006)
    box((cx+.04, .52, mz+.125), (.86, .52, .035), steeld, bev=.004)
    cyl((cx+.16, .52, mz+.40), (cx+.50, .52, mz+.40), .225, blue, 56); [cyl((cx+.19+i*.05, .52, mz+.40), (cx+.21+i*.05, .52, mz+.40), .245, blue, 56) for i in range(6)]; box((cx+.33, .52, mz+.19), (.30, .36, .12), blue, bev=.015); box((cx+.33, .30, mz+.52), (.17, .08, .11), black, bev=.01)
    cyl((cx-.10, .52, mz+.40), (cx+.10, .52, mz+.40), .245, gold, 64); [ring((cx-.075+i*.0375, .52, mz+.40), .243, .010, black, (0, math.radians(90), 0)) for i in range(5)]; cyl((cx-.14, .52, mz+.40), (cx-.10, .52, mz+.40), .285, gold, 64); cyl((cx+.10, .52, mz+.40), (cx+.14, .52, mz+.40), .285, gold, 64); box((cx-.24, .52, mz+.27), (.07, .20, .28), steeld, bev=.01)
# 6 car frame and cabin
cw, cd, ch = 1.18, .68, 1.12
if K >= 6:
    z = CZ+.02
    for x in (cx-cw/2-.02, cx+cw/2+.02): box((x, .52, z+ch/2+.04), (.055, .10, ch+.26), orange, bev=.005)
    box((cx, .52, z+ch+.17), (cw+.10, .12, .075), orange, bev=.005); box((cx, .52, z-.085), (cw+.10, .12, .075), orange, bev=.005)
    box((cx, .52, z-.022), (cw-.02, cd, .045), steeld, bev=.004); box((cx, .52, z+.006), (cw-.05, cd-.02, .012), floorw, bev=0)
    for i in range(3): box((cx+(i-1)*(cw-.05)/3, .52+cd/2-.01, z+ch/2), ((cw-.05)/3-.012, .02, ch-.04), steel, bev=.004)
    box((cx-cw/2+.018, .56, z+ch/2), (.02, cd-.08, ch-.04), steel, bev=.004); box((cx, .52, z+ch+.02), (cw-.03, cd, .04), grey, bev=.004)
    box((cx, .50, z+ch-.012), (cw-.34, .30, .018), led, bev=.003); light('AREA', (cx, .50, z+ch-.04), 15 if K < 12 else 26, '#FFE6C0', .8, (0, 0, 0), .35); light('AREA', (cx, -.35, z+.62), 3, '#FFEBD0', .9, (math.radians(90), 0, 0), .8)
# 7 counterweight
if K >= 7:
    wz = 2.06 if K < 12 else .10; x0 = cx-.30
    box((x0, D-.09, wz+.36), (.46, .10, .80), goldp, bev=.006); [box((x0, D-.155, wz+.07+i*.088), (.40, .06, .076), black, bev=.004) for i in range(7)]
    for x in (x0-.27, x0+.27): box((x, D-.05, (PIT+TOP)/2), (.022, .05, TOP-PIT-.06), steel, bev=.002)
# 8 ropes
if K >= 8:
    for i in range(5):
        x = cx-.075+i*.0375; cyl((x, .30, mz+.40), (x, .30, TOP-.02), .0085, rope, 8); cyl((x, .50, CZ+ch+.22), (x, .50, TOP+.02), .0085, rope, 8)
        cyl((cx-.38+i*.0375, D-.12, (2.06 if K < 12 else .10)+.76), (cx-.38+i*.0375, D-.12, TOP), .0085, rope, 8)
# 9 landing doors with call buttons
if K >= 9:
    OW, OH = 1.00, 1.10
    for z in (F1, F2):
        here = (z == F1) == (K < 12); op = .74 if here else 0.
        box((cx, -.02, z-.03), (XR-XL+.04, .12, .06), steeld, bev=.004)
        for s in (-1, 1): box((cx+s*(OW/2+.045), -.045, z+OH/2), (.09, .09, OH), gold, bev=.008); box((cx+s*(OW/4+op*OW/2), .012, z+OH/2), (OW/2-.004, .022, OH), steel, bev=.004)
        box((cx, -.045, z+OH+.065), (OW+.18, .09, .13), gold, bev=.008); box((cx, -.094, z+OH+.065), (.30, .012, .078), black, bev=.004); [ball((cx-.03+.06*q, -.10, z+OH+.065), .014, ringl if here else redl) for q in (0, 1)]
        box((XR+.05, -.030, z+.60), (.075, .02, .22), steel, bev=.006); [ring((XR+.05, -.044, z+.60+d), .024, .007, ringl, (math.radians(90), 0, 0)) for d in (.05, -.05)]
# 10 controller, wiring, travelling cable
if K >= 10:
    bx = 1.44; box((bx, .55, mz+.43), (.44, .30, .84), grey, bev=.015); box((bx, .395, mz+.43), (.38, .012, .76), white, bev=.006); box((bx, .386, mz+.66), (.20, .010, .10), black, bev=.004); [ball((bx-.11+i*.075, .384, mz+.52), .019, (greenl, greenl, ringl, redl)[i]) for i in range(4)]; box((bx+.13, .384, mz+.32), (.022, .02, .12), black, bev=.004)
    pts = [(bx-.22, .62, mz+.07), (cx+.52, .62, mz+.07)]; cyl(pts[0], pts[1], .020, orange); cyl((XL+.05, .80, TOP), (XL+.05, .80, PIT+.2), .016, orange); [box((XL+.05, .80, z), (.05, .05, .03), black, bev=.002) for z in (.2, .9, 1.6, 2.3)]
    bot = CZ-.12; n = 18; low = PIT+.12 if K < 12 else .55; x1, x2 = cx-.36, cx-.52
    prev = None
    for i in range(n+1): t = i/n*math.pi; p = ((x1+x2)/2+math.cos(t)*(x1-x2)/2, .24, low+.08-math.sin(t)*.08); prev and cyl(prev, p, .012, black, 8); prev = p
    cyl((x1, .24, low+.08), (x1, .24, bot), .012, black, 8); cyl((x2, .24, low+.08), (x2, .24, 1.45), .012, black, 8)
# 11 safety: buffers, governor, emergency switch
if K >= 11:
    for x in (cx-.26, cx+.26):
        cyl((x, .46, PIT), (x, .46, PIT+.04), .10, steeld, 32); [ring((x, .46, PIT+.065+i*.040), .070, .014, red) for i in range(5)]; cyl((x, .46, PIT+.255), (x, .46, PIT+.285), .085, red, 32)
    ring((XL+.24, .20, mz+.17), .12, .022, red, (math.radians(90), 0, 0)); cyl((XL+.24, .17, mz+.17), (XL+.24, .23, mz+.17), .05, black); [cyl((XL+.24+s*.12, .20, mz+.17), (XL+.24+s*.12, .20, PIT+.12), .0055, red, 8) for s in (-1, 1)]; ring((XL+.24, .20, PIT+.12), .12, .016, red, (math.radians(90), 0, 0))
# 12 test run
if K == 12: person(cx+.03, .40, F2+.03, 1.02, turn=-4, **{**CAST['tech'], 'pose': 'wave', 'prop': None}); person(1.44, .42, F2+.012, 1.08, turn=-16, **{**CAST['qc'], 'pose': 'hold', 'prop': 'clip'}); cyl((1.10, .55, F2+1.30), (1.10, .55, F2+1.36), .05, black); ball((1.10, .55, F2+1.27), .055, greenl); light('POINT', (1.10, .40, F2+1.2), 4, '#5BFF9A', .05)
box(((XL+R)/2-.03, D/2, PIT-.14), (R-XL+.50, D+.36, .08), concd, bev=.02)
light('AREA', (-3.2, -5, 6), 250, '#BFD8FF', 3.4, at=(.3, 0, 1.6)); light('AREA', (3.6, -5, 1.6), 95, '#FFE3C0', 3.4, at=(.3, 0, 1.4))
top, bot = 3.98, PIT-.20; hgt = top-bot; dist = 11.; xm = (XL+R)/2-.03
camera((xm+.35, -dist, (top+bot)/2+.55), (xm, .1, (top+bot)/2), lens=36*dist/hgt)
shoot(OUT)
