# street.py -- OUT W H SPP : a four-floor society on a quiet lane, the sample for "put a lift on my building"
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, H, SPP = a[0], int(a[1]), int(a[2]), int(a[3]); random.seed(8)
sc = start(W, H, SPP, True, .95, bounces=6); world(sc, lin('#E3EEFA'), .85); g = C()
wall = clay('wall', '#F4E3C6', .85); band_ = clay('bandb', '#C9714B', .75); slabm = clay('slabm', '#FFF9EC', .7); rail = clay('railm', '#2B4766', .5); frm = clay('frm', '#FFFFFF', .5); gls = m('gls', '#3B5F88', .12, coat=1.); lit = m('lit', (1, .86, .62), .5, emit=1.2); conc = clay('conc', '#B9B4A9', .9); road = clay('road', '#9AA1A9', .95); kerb = clay('kerb', '#E9E4D6', .8); grass = clay('grass', '#A9D08C', .95); trunk = clay('trunk', '#7A5A3C', .9)
BW, D, F, G0 = 5.0, 2.6, 4, .85; x0 = -BW/2+.55; xc = x0+BW/2
box((0, 6, -.10), (60, 60, .1), grass, bev=0); box((0, -3.4, -.045), (60, 2.7, .05), road, bev=0); box((0, -1.95, -.02), (60, .26, .10), kerb, bev=.01); [box((-9+i*1.6, -3.4, -.017), (.8, .07, .006), slabm, bev=0) for i in range(12)]
# the ground floor on pillars, parked scooters
box((xc, D/2, G0-.05), (BW, D, .10), conc, bev=.01); [box((x0+.16+i*(BW-.32)/4, y, G0/2-.05), (.22, .22, G0), conc, bev=.01) for i in range(5) for y in (.14, D-.2)]; box((xc, D-.05, G0/2), (BW, .08, G0), clay('dk', '#8E8A80', .9), bev=0); box((xc, 1.2, -.01), (BW+.1, D, .05), conc, bev=0)
for q in (1.05, 2.0, 3.35): things_at('scooter', (x0+q, .42, .02), .62, g)
# four floors: two homes on each, the stair windows between them
for k in range(F):
    z = G0+k; box((xc, D/2, z+.5), (BW, D, 1.0), wall, bev=0); box((xc, -.02, z+.02), (BW+.08, .10, .09), slabm, bev=.01)
    box((xc, -.015, z+.5), (.62, .05, .98), band_, bev=.004); [box((xc, -.045, z+.30+j*.22), (.42, .02, .12), gls, bev=.003) for j in range(3)]
    for s in (-1, 1):
        cx = xc+s*1.42; box((cx+s*.02, .02, z+.50), (.60, .05, .72), frm, bev=.004); box((cx+s*.02, -.012, z+.50), (.54, .03, .66), lit if (k*2+(s > 0)) in (2, 5) else gls, bev=0); box((cx+s*.02, -.03, z+.50), (.022, .02, .66), frm, bev=0)
        box((cx, -.30, z+.045), (1.36, .66, .07), slabm, bev=.01); [box((cx-.64+i*.0985, -.61, z+.22), (.018, .018, .30), rail, bev=0) for i in range(14)]; box((cx, -.61, z+.38), (1.32, .035, .035), rail, bev=.005); [box((cx+q*.655, -.33, z+.38), (.030, .56, .030), rail, bev=.004) for q in (-1, 1)]; [box((cx+q*.655, -.33+j*.14, z+.22), (.016, .016, .30), rail, bev=0) for q in (-1, 1) for j in range(-1, 2)]
        small(lambda: plant(0, 0, g, 1.0, g.red if k % 2 else g.teal), (cx-s*.50, -.42, z+.07), .44)
        if (k+s) % 3 == 0: cyl((cx-.45, -.50, z+.70), (cx+.45, -.50, z+.70), .006, frm, 8); [slab((cx-.30+i*.20, -.50, z+.70-.12), (.15, .012, .24), mm, (0, 0, 2), .003) for i, mm in enumerate((g.org, g.white, g.sky, g.yel))]
        box((xc+s*2.22, -.012, z+.55), (.34, .03, .36), frm, bev=.004); box((xc+s*2.22, -.030, z+.55), (.28, .02, .30), gls, bev=0); box((xc+s*2.22, -.10, z+.24), (.30, .18, .17), slabm, bev=.012)
top = G0+F; box((xc, D/2, top+.03), (BW+.14, D+.14, .10), slabm, bev=.012); [box((xc, y, top+.20), (BW+.06, .07, .30), wall, bev=.006) for y in (0, D)]; [box((xc+s*(BW/2), D/2, top+.20), (.07, D, .30), wall, bev=.006) for s in (-1, 1)]
for q in (.55, 1.12): lathe([(0, 0), (.24, 0), (.25, .02), (.25, .42), (.23, .47), (.08, .53), (.08, .56), (0, .56)], g.dark, (xc+q, .95, top+.30))
box((xc-.55, 1.2, top+.42), (.95, .9, .68), wall, bev=.01); box((xc-.55, 1.2, top+.78), (1.05, 1.0, .07), slabm, bev=.01)
# the wall and the gate, trees, somebody on the way home
[box((x, -1.55, .20), (w, .10, .44), wall, bev=.01) for x, w in ((-7.2, 7.4), (6.1, 5.2))]; [box((x, -1.55, .43), (w, .16, .05), slabm, bev=.006) for x, w in ((-7.2, 7.4), (6.1, 5.2))]
def tree(x, y, s):
    cyl((x, y, 0), (x+.05*s, y, 1.25*s), .085*s, trunk, 14); [ball((x+dx*s, y+dy*s, (1.55+dz)*s), r*s, clay('lf%d' % (i % 3), ('#3E8E4B', '#4FA35A', '#347F45')[i % 3], .8), (1, 1, .9)) for i, (dx, dy, dz, r) in enumerate(((0, 0, 0, .55), (-.42, .1, -.12, .40), (.42, -.05, -.05, .44), (.12, -.2, .34, .42), (-.2, .1, .30, .40)))]
tree(3.55, -1.05, 1.15); tree(-5.0, -.6, 1.15); tree(-6.4, 1.8, 1.5); tree(5.6, 2.2, 1.7)
who('aajoba', -2.62, -1.62, .03, .56, 10); stick(-2.50, -1.70, .03, .24, g); who('aai', 1.55, -1.72, .03, .56, -14); who('mulga', 1.80, -1.78, .03, .38, 8, pose='wave')
for (x, y, z, w, c) in ((-7.5, 9, 0, 5.5, '#E2CDB4'), (8.6, 10, 0, 6, '#D8D3C6'), (0.5, 15, 0, 9, '#CFE0EE')): box((x, y, 2.4), (w, 3, 4.8), clay('far'+c, c, .9), bev=0); [box((x-w/2+.5+i*.9, y-1.52, .9+j*.95), (.42, .03, .5), clay('fw', '#8FA6BE', .5), bev=0) for i in range(int(w/.9)) for j in range(4)]
light('SUN', (-5, -7, 8), 3.0, '#FFEFD2', .06, at=(0, 0, 2)); light('SUN', (6, -6, 3), .5, '#D6E4FF', .4, at=(0, 0, 2))
camera((-1.9, -14.6, 1.70), (-.32, 0, 2.62), lens=62); bpy.context.scene.camera.data.shift_y = 0; shoot(OUT)
