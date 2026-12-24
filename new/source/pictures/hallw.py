# hallw.py -- OUT W H SPP : the same hall, wide, for a laptop: the three lifts stand in the same place, with a seat on the left and a reception on the right
from rooms import *
from cast import CAST
a = sys.argv[sys.argv.index('--')+1:]; OUT = a[0]; W, H, SPP = int(a[1]), int(a[2]), int(a[3])
sc = start(W, H, SPP, False, exposure=.58); world(sc, lin('#EAF0FA'), .70); g = C()
P, DW, DH = 1.0, .70, 1.62                                   # distance between lifts, door width, door height
wall = clay('wallc', '#F0DFC2', .7); wall2 = clay('wall2', '#F7EBD6', .7); slat = clay('slat', '#D9A05B', .5); terr = m('terr', '#F6E9D2', .16, 0, 0, 40, .10, coat=.6); cab = clay('cab', '#F6E7CC', .5); warm = m('warmc', '#FFE6B8', .5, emit=3.0)
# wall with three holes
z1 = DH+.34; slab((0, .20, z1+(6.2-z1)/2), (20, .20, 6.2-z1), wall, r=0)
xs = [-10.0]+[c+s*(DW/2+.05) for c in (-P, 0, P) for s in (-1, 1)]+[10.0]
for i in range(0, 8, 2): slab(((xs[i]+xs[i+1])/2, .20, z1/2), (xs[i+1]-xs[i], .20, z1), wall, r=0)
# slats of light wood between and above the lifts, up to a rail
x = -1.62
while x < 1.63:
    if not any(abs(x-c) < DW/2+.115 for c in (-P, 0, P)): slab((x, .085, (z1+.16)/2), (.030, .035, z1+.16), slat, r=.008, seg=2)
    x += .058
slab((0, .075, z1+.20), (20, .07, .05), g.gold, r=.012)
for c in (-P, 0, P):
    slab((c, .07, DH+.19), (DW+.22, .10, .30), g.navy, r=.03); [slab((c+s*(DW/2+.055), .07, DH/2+.02), (.11, .10, DH+.06), g.gold, r=.02) for s in (-1, 1)]; slab((c, .065, DH+.035), (DW+.20, .11, .07), g.gold, r=.02)
    slab((c, .012, DH+.19), (.30, .02, .17), g.dark, r=.03)
    # the lit cabin
    slab((c, 1.02, DH/2), (DW+.22, .03, DH+.1), cab, r=0); [slab((c+s*(DW/2+.09), .62, DH/2), (.03, .84, DH+.1), cab, r=0) for s in (-1, 1)]; slab((c, .62, DH+.05), (DW+.2, .84, .03), warm, r=0); slab((c, .60, -.005), (DW+.2, .90, .03), clay('cfl', '#D9B27C', .5), r=0)
    cyl((c-DW/2-.05, .985, .74), (c+DW/2+.05, .985, .74), .020, g.gold, 20); slab((c, 1.0, 1.24), (.46, .012, .56), m('mirr', '#DCE9F4', .10, .85), r=.02)
    light('AREA', (c, .56, DH-.02), 11, '#FFE3AE', .60, (0, 0, 0), .5); slab((c, .10, .006), (DW+.06, .26, .014), g.steel, r=.004)
for c in (-P/2, P/2):
    slab((c, .045, .92), (.10, .035, .26), g.steel, r=.02); [(cyl((c, .030, .92+q*.062), (c, .010, .92+q*.062), .030, g.white, 32), ring((c, .012, .92+q*.062), .031, .006, m('rl', '#FFB52E', .4, emit=5.), (R(90), 0, 0))) for q in (-1, 1)]
# the company sign on the wall
SZ = 2.545; slab((0, .045, SZ), (2.30, .10, .86), g.navy, r=.08, seg=8); slab((0, .060, SZ), (2.39, .08, .95), g.gold, r=.10, seg=8)
T('AIEC', (.22, -.020, SZ+.075), .55, g.yel, .05, bev=.012); T('ALL INDIA ELEVATORS COMPANY', (0, -.012, SZ-.295), .134, g.white, .016, bev=.003)
slab((-.72, -.01, SZ+.10), (.33, .06, .47), g.gold, r=.04); slab((-.72, -.03, SZ+.10), (.27, .05, .41), g.navyd, r=.02); [slab((-.72+q*.063, -.055, SZ+.10), (.118, .03, .37), g.steel, r=.01) for q in (-1, 1)]
[slab((q*.85, .02, 3.6), (.018, .018, 1.2), g.gold, r=.004) for q in (-1, 1)]
# three lamps from the ceiling
for c in (-1.18, 0, 1.18):
    cyl((c, -.62, 3.62), (c, -.62, 6.2), .010, g.dark, 10); lathe([(.05, .22), (.10, .20), (.23, 0), (.215, 0), (.09, .18), (0, .19)], g.navy if c else g.red, (c, -.62, 3.42)); ball((c, -.62, 3.46), .075, m('blb2', '#FFE3A6', .4, emit=9.)); light('SPOT', (c, -.62, 3.40), 62, '#FFE0A8', .10, (R(-12), 0, 0)); o = bpy.context.scene.collection.objects[-1]; o.data.spot_size = R(78); o.data.spot_blend = .8
# floor, inlay lines to every door, a runner, plants
slab((0, -3.4, -.03), (22, 7.0, .06), terr, r=0); [slab((c, -3.4, .002), (.016, 6.7, .004), g.gold, r=0) for c in (-P*6.5,-P*5.5,-P*4.5,-P*3.5,-P*2.5,-P*1.5, -P*.5, P*.5, P*1.5,P*2.5,P*3.5,P*4.5,P*5.5,P*6.5)]; [slab((0, y, .002), (22, .016, .004), g.gold, r=0) for y in (-.62, -1.75, -3.2)]
[slab((c, -.30, .006), (DW+.02, .52, .012), mm, r=.004) for c, mm in ((-P, g.red), (0, g.teal), (P, g.blue))]
plant(-1.62, -.10, g, 1.25, g.navy); plant(1.64, -.10, g, 1.15, g.red)
light('AREA', (-2.6, -4.6, 4.8), 330, '#FFF0D8', 2.8, at=(0, .2, 1.5)); light('AREA', (3.0, -3.6, 2.6), 100, '#D6E4FF', 2.4, at=(0, .2, 1.2)); light('AREA', (0, -1.6, 5.6), 90, '#FFEBCB', 3.2, at=(0, .2, 3.0))

# --- the wide part ---------------------------------------------------------
def grown(fn, x0, y0, k, z0=0.):
    """build something of the small rooms and let it grow by k, standing at x0,y0"""
    had = set(bpy.data.objects); fn(); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o not in had]:
        if o.parent: continue
        o.location = (x0+o.location.x*k, y0+o.location.y*k, z0+o.location.z*k); o.scale = tuple(v*k for v in o.scale)
K = 1.42
for x0, x1 in ((-5.05, -2.05), (2.05, 5.35)):                      # panels of light wood behind the seat and the reception
    x = x0
    while x < x1: slab((x, .085, (z1+.16)/2), (.034, .035, z1+.16), slat, r=.008, seg=2); x += .066
grown(lambda: sofa(0, 0, g, 1.28, g.teal), -3.55, -.42, K); grown(lambda: lamp(0, 0, g, 1.16), -4.82, -.30, K); plant(-2.28, -.34, g, 1.75, g.navy)
cyl((-3.55, -1.35, .001), (-3.55, -1.35, .012), .92, clay('rug', '#E8B04A', .8), 72); cyl((-3.55, -1.35, .012), (-3.55, -1.35, .016), .80, clay('rug2', '#2F6FB2', .8), 72)
cyl((-3.55, -1.35, .30), (-3.55, -1.35, .335), .36, g.wood, 48); cyl((-3.55, -1.35, 0), (-3.55, -1.35, .30), .035, g.gold, 24); cyl((-3.55, -1.35, .016), (-3.55, -1.35, .035), .20, g.gold, 32); [slab((-3.60, -1.35, .355+i*.034), (.30-.02*i, .21, .030), c, (0, 0, 8-9*i), .006) for i, c in enumerate((g.red, g.navy, g.yel))]
for i, (c, h) in enumerate(((g.navy, .62), (g.teal, .62), (g.red, .62))):       # three framed pictures of buildings
    X = -4.30+i*.75; pic(X, .045, 1.58, .60, .74, g, g.cream); [slab((X-.15+j*.10, .018, 1.30+q/2), (.082, .012, q), (c, g.sky, g.yel)[(i+j) % 3], r=.004) for j, q in enumerate(((.24, .40, .30, .46), (.44, .28, .38, .22), (.30, .46, .24, .36))[i])]
CX = 3.62                                                           # the reception with someone who greets
slab((CX, -.62, .46), (2.05, .52, .92), g.navy, r=.06, seg=8); slab((CX, -.62, .945), (2.20, .64, .06), g.wood, r=.025); slab((CX, -.885, .10), (2.07, .03, .05), g.gold, r=.01); slab((CX, -.885, .80), (2.07, .03, .035), g.gold, r=.01)
slab((CX, -.895, .45), (.62, .02, .44), g.gold, r=.03); slab((CX, -.903, .45), (.56, .02, .38), g.navyd, r=.025); [slab((CX+q*.125, -.918, .45), (.235, .02, .34), g.steel, r=.012) for q in (-1, 1)]
grown(lambda: monitor(0, 0, 0, g, .36, .24, 24), CX+.62, -.60, 1., .975)
lathe([(0, .0), (.075, .0), (.075, .012), (.066, .03), (.040, .062), (0, .070)], g.gold, (CX-.62, -.72, .975)); ball((CX-.62, -.72, 1.052), .012, g.gold)
who = dict(CAST['salesf']); who.update(top='#C2375B', prop=None, pose='wave'); person(CX-.05, -.16, .40, 1.40, **who)
plant(5.28, -.30, g, 1.85, g.red); shelf(CX-.62, .06, 1.62, .86, g, 14, 4); shelf(CX+.62, .06, 1.62, .86, g, 14, 7); clock(CX, .055, 1.86, g, .20)
for c in (-2.36, -3.54, -4.72, -5.9, 2.36, 3.54, 4.72, 5.9):        # the row of lamps goes on
    cyl((c, -.62, 3.62), (c, -.62, 6.2), .010, g.dark, 10); lathe([(.05, .22), (.10, .20), (.23, 0), (.215, 0), (.09, .18), (0, .19)], g.navy if round(abs(c)/1.18) % 2 else g.red, (c, -.62, 3.42)); ball((c, -.62, 3.46), .075, m('blb2', '#FFE3A6', .4, emit=9.)); light('SPOT', (c, -.62, 3.40), 58, '#FFE0A8', .10, (R(-12), 0, 0)); o = bpy.context.scene.collection.objects[-1]; o.data.spot_size = R(78); o.data.spot_blend = .8
for s_ in (-1, 1): light('AREA', (s_*5.4, -4.6, 4.6), 250, '#FFF0D8', 2.8, at=(s_*4.6, .2, 1.2)); light('AREA', (s_*5.0, -1.6, 5.6), 80, '#FFEBCB', 3.2, at=(s_*5.0, .2, 3.0))
dist = 9.0; hz = 1.75
camera((0, -dist, hz), (0, 0, hz), lens=36*dist/(3.10*1861/860), shift=(0, -.2015)); shoot(OUT)
