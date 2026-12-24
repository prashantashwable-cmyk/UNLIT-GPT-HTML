# hall.py -- OUT W H SPP : the entrance hall for the first page: three open lifts, empty and lit; people, doors and words are put in by the app
from rooms import *
a = sys.argv[sys.argv.index('--')+1:]; OUT = a[0]; W, H, SPP = int(a[1]), int(a[2]), int(a[3])
sc = start(W, H, SPP, False, exposure=.58); world(sc, lin('#EAF0FA'), .70); g = C()
P, DW, DH = 1.0, .70, 1.62                                   # distance between lifts, door width, door height
wall = clay('wallc', '#F0DFC2', .7); wall2 = clay('wall2', '#F7EBD6', .7); slat = clay('slat', '#D9A05B', .5); terr = m('terr', '#F6E9D2', .16, 0, 0, 40, .10, coat=.6); cab = clay('cab', '#F6E7CC', .5); warm = m('warmc', '#FFE6B8', .5, emit=3.0)
# wall with three holes
z1 = DH+.34; slab((0, .20, z1+(6.2-z1)/2), (6, .20, 6.2-z1), wall, r=0)
xs = [-3.0]+[c+s*(DW/2+.05) for c in (-P, 0, P) for s in (-1, 1)]+[3.0]
for i in range(0, 8, 2): slab(((xs[i]+xs[i+1])/2, .20, z1/2), (xs[i+1]-xs[i], .20, z1), wall, r=0)
# slats of light wood between and above the lifts, up to a rail
x = -1.62
while x < 1.63:
    if not any(abs(x-c) < DW/2+.115 for c in (-P, 0, P)): slab((x, .085, (z1+.16)/2), (.030, .035, z1+.16), slat, r=.008, seg=2)
    x += .058
slab((0, .075, z1+.20), (3.6, .07, .05), g.gold, r=.012)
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
slab((0, -3.4, -.03), (8, 7.0, .06), terr, r=0); [slab((c, -3.4, .002), (.016, 6.7, .004), g.gold, r=0) for c in (-P*1.5, -P*.5, P*.5, P*1.5)]; [slab((0, y, .002), (8, .016, .004), g.gold, r=0) for y in (-.62, -1.75, -3.2)]
[slab((c, -.30, .006), (DW+.02, .52, .012), mm, r=.004) for c, mm in ((-P, g.red), (0, g.teal), (P, g.blue))]
plant(-1.62, -.10, g, 1.25, g.navy); plant(1.64, -.10, g, 1.15, g.red)
light('AREA', (-2.6, -4.6, 4.8), 330, '#FFF0D8', 2.8, at=(0, .2, 1.5)); light('AREA', (3.0, -3.6, 2.6), 100, '#D6E4FF', 2.4, at=(0, .2, 1.2)); light('AREA', (0, -1.6, 5.6), 90, '#FFEBCB', 3.2, at=(0, .2, 3.0))
vis = 3.10; dist = 9.0; asp = H/W; hz = 1.75
camera((0, -dist, hz), (0, 0, hz), lens=36*dist/(vis*asp), shift=(0, -.2015)); shoot(OUT)
