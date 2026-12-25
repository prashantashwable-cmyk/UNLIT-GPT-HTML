# flats.py -- OUT W SPP : the homes of a society seen from the street: eight tiles in two rows. Row 1: nobody voted, no, a question, yes. Row 2: four more yes, each with another neighbour.
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, SPP = a[0], int(a[1]), int(a[2]); random.seed(5)
TW, TH = 1.0, .92; NX, NY = 4, 2; H = int(W*(NY*TH)/(NX*TW)); sc = start(W, H, SPP, False, .62, bounces=6); world(sc, lin('#E6EDF8'), .62); g = C()
wall = clay('wall', '#FFF1DB', .7); band_ = clay('bandw', '#E98A5B', .6); slabm = clay('slabm', '#FFFDF7', .5); rail = clay('railm', '#173B6B', .45); frm = clay('frm', '#FFFFFF', .4); darkg = m('darkg', '#27466F', .16, coat=1.); inn = clay('inn', '#F7C98C', .8)
def tile(i, j, kind, p=None, room='#FFD79A', pose='wave'):
    x0, z0 = i*TW, (NY-1-j)*TH; cx = x0+TW/2; f = z0+.10
    box((cx, .16, z0+TH/2), (TW, .10, TH), wall, bev=0) if kind == 'dark' or kind == 'no' else [box((cx+q*.37, .16, z0+TH/2), (.26, .10, TH), wall, bev=0) for q in (-1, 1)]+[box((cx, .16, z0+.835), (.48, .10, .17), wall, bev=0), box((cx, .16, z0+.05), (.48, .10, .10), wall, bev=0)]
    box((x0+.011, .09, z0+TH/2), (.022, .05, TH), band_, bev=0); box((x0+TW-.011, .09, z0+TH/2), (.022, .05, TH), band_, bev=0)
    # the door to the balcony
    w, h, zc = .50, .64, f+.33
    [box((cx+q*(w/2+.012), .10, zc), (.030, .05, h+.03), frm, bev=.004) for q in (-1, 1)]; box((cx, .096, zc+h/2), (w+.058, .060, .034), frm, bev=.004)
    if kind == 'dark': box((cx, .115, zc), (w, .02, h), darkg, bev=0); box((cx, .098, zc), (.022, .03, h), frm, bev=.003); [slab((cx-w*.36+q*.05, .100, zc+.13-q*.09), (.018, .004, .34), m('shine', '#7FA6D6', .3), (0, 24, 0), .001) for q in range(2)]
    if kind == 'no': box((cx, .115, zc), (w, .02, h), m('grl', '#C9BFAE', .8), bev=0); [slab((cx-w/2+.03+k*.0627, .10, zc), (.052, .026, h-.02), clay('cur', '#B7AFA6', .8), r=.012) for k in range(8)]
    if kind in ('yes', 'ask'):
        rm = clay('room'+room, room, .8); box((cx, .85, zc), (w+.5, .02, h+.3), rm, bev=0); [box((cx+q*(w/2+.2), .52, zc), (.02, .7, h+.3), rm, bev=0) for q in (-1, 1)]; box((cx, .5, f), (w+.5, .8, .02), m('fl', '#C99A63', .5), bev=0); box((cx, .5, zc+h/2+.10), (w+.5, .8, .02), frm, bev=0)
        light('AREA', (cx, .42, zc+h/2+.02), 7.5, '#FFDFA6', .5, (0, 0, 0), .5); light('AREA', (cx, -.62, f+.62), 3.0, '#FFF0D6', .5, (R(80), 0, 0), .5); small(lambda: plant(0, 0, g, 1.0, g.red), (cx+.17, .55, f), .42); slab((cx-.10, .835, zc+.12), (.20, .012, .15), g.gold, r=.004); slab((cx-.10, .826, zc+.12), (.165, .010, .115), g.sky, r=.002)
        o = {}
        who(p, cx-.01, -.02, f+.012, .76, random.choice((-6, 6, 0)), pose=pose, **o)
    # the balcony
    box((cx, -.06, z0+.050), (.86, .46, .055), slabm, bev=.010); box((cx, -.292, z0+.052), (.86, .012, .060), band_, bev=.003)
    if kind in ('yes', 'ask'): pass
    [box((cx-.41+k*.0586, -.27, f+.115), (.012, .012, .20), rail, bev=.002) for k in range(15)]; box((cx, -.27, f+.225), (.85, .030, .024), rail, bev=.006)
    [box((cx+q*.415, -.07, f+.225), (.024, .40, .024), rail, bev=.004) for q in (-1, 1)]
    if kind != 'no': small(lambda: plant(0, 0, g, 1.0, g.org if kind == 'dark' else g.teal, False), (cx-.33, -.14, f-.02), .44)
    if kind == 'dark': lathe([(0, 0), (.05, 0), (.062, .07), (.055, .07), (0, .05)], g.red, (cx+.33, -.14, f-.02))
tile(0, 0, 'dark'); tile(1, 0, 'no'); tile(2, 0, 'ask', 'kaka', '#CFE3F6', 'phone'); tile(3, 0, 'yes', 'aaji', '#FFD79A')
tile(0, 1, 'yes', 'baba', '#FFC9A0'); tile(1, 1, 'yes', 'tai', '#FFE29A'); tile(2, 1, 'yes', 'aajoba', '#FFD0B0'); tile(3, 1, 'yes', 'didi', '#FFDB8C')
light('SUN', (0, -5, 9), 2.0, '#FFF1DA', .08, at=(1.8, 0, 5.2)); light('SUN', (4, -5, 2), .5, '#D6E4FF', .3, at=(0, 0, 1.2))
camera((NX*TW/2, -15, NY*TH/2), (NX*TW/2, 0, NY*TH/2), ortho=NX*TW, fit='HORIZONTAL'); shoot(OUT)
