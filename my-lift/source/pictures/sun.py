# sun.py -- NAME OUT W SPP : things for the solar page: panel (one of many on the roof), sun, t_sun (sign), t_batt (inverter and battery), t_inv, t_bat (each alone)
from base import *
a = sys.argv[sys.argv.index('--')+1:]; N, OUT, W, SPP = a[0], a[1], int(a[2]), int(a[3])
H = int(W*.80) if N == 'panel' else W
sc = start(W, H, SPP, True, .52, bounces=5); world(sc, lin('#EAF1FB'), .8); g = C()
def one(x=0, y=0, z=0, tilt=24, w=.62, h=1.08, k=1.):
    """a panel with its cells, on two legs, leaning to the back"""
    fr = m('alu', '#DDE4EC', .28, 1.); cell = m('cell', '#12386F', .16, .25, coat=1.); cell2 = m('cell2', '#1B4A8E', .16, .25, coat=1.); line = m('busl', '#C9D8EA', .4); leg = m('leg', '#9AA7B6', .3, .9)
    e = bpy.data.objects.new('p', None); bpy.context.scene.collection.objects.link(e); had = set(bpy.data.objects)
    box((0, 0, 0), (w, h, .035), fr, bev=.008, seg=3); box((0, 0, .014), (w-.034, h-.034, .020), line, bev=.001)
    nx, ny = 4, 7; cw, ch = (w-.044)/nx, (h-.044)/ny
    for i in range(nx):
        for j in range(ny): box((-(w-.044)/2+cw*(i+.5), -(h-.044)/2+ch*(j+.5), .020), (cw-.008, ch-.008, .014), cell2 if (i+j) % 2 else cell, bev=.004)
    for o in bpy.data.objects:
        if o not in had and o.parent is None: o.parent = e
    e.rotation_euler = (R(tilt), 0, 0); e.scale = (k, k, k); s, c = math.sin(R(tilt)), math.cos(R(tilt)); e.location = (x, y, z+h/2*s*k+.05)
    for q in (-w*.36*k, w*.36*k):
        cyl((x+q, y+h*.42*c*k, z), (x+q, y+h*.42*c*k, z+h*.92*s*k+.04), .014, leg, 12); cyl((x+q, y-h*.42*c*k, z), (x+q, y-h*.42*c*k, z+.09), .014, leg, 12); box((x+q, y+h*.42*c*k, z+.012), (.09, .09, .024), clay('foot', '#C9C3B6', .8), bev=.004); box((x+q, y-h*.42*c*k, z+.012), (.09, .09, .024), clay('foot', '#C9C3B6', .8), bev=.004)
def ball_sun(x, y, z, r, rays=12):
    s = m('sunb', '#FFB81F', .38, 0, coat=.5, emit=.35); q = m('sunr', '#FF9A1F', .42, 0, coat=.3, emit=.2); ball((x, y, z), r, s)
    for i in range(rays): t = math.tau*i/rays; l = r*(1.72 if i % 2 else 1.55); capsule((x+math.cos(t)*r*1.28, y, z+math.sin(t)*r*1.28), (x+math.cos(t)*l, y, z+math.sin(t)*l), r*.10, q, r*.10)
def panel(): one(tilt=26); studio(1.0, at=(0, 0, .3)); camera((-1.5, -6, 3.0), (0, .02, .27), ortho=1.0, fit='VERTICAL')
def sun(): ball_sun(0, 0, 0, .5); studio(1.0, at=(0, 0, 0)); camera((0, -6, .5), (0, 0, 0), ortho=1.86, fit='VERTICAL')
def t_sun(): ball_sun(.40, .75, .98, .25); one(-.30, 0, 0, 30, .60, 1.0); one(.36, 0, 0, 30, .60, 1.0); studio(1.1, at=(0, 0, .5)); camera((-1.7, -6, 2.7), (.03, .12, .68), ortho=2.06, fit='VERTICAL')
def t_batt(inv=1, bat=1):
    wh = clay('body', '#F2F5F9', .35, coat=.5); nv = g.navy
    if inv:
        box((-.33, .05, .62), (.62, .26, .92), wh, bev=.05, seg=5); box((-.33, -.085, .84), (.44, .012, .24), g.dark if hasattr(g, 'dark') else nv, bev=.012, seg=3); box((-.33, -.095, .84), (.38, .008, .18), g.scr, bev=.006); [ball((-.45+i*.12, -.09, .60), .024, q) for i, q in enumerate((m('gr', '#28B463', .3, emit=1.2), g.yel, g.red))]; [box((-.33, -.083, .34+i*.05), (.36, .010, .018), clay('vent', '#C4CEDA', .5), bev=.003) for i in range(4)]
    if not bat: studio(1.05, at=(0, 0, .45)); camera((-1.9, -6, 2.1), (-.33, 0, .62), ortho=1.2, fit='VERTICAL'); return
    box((.37, -.05, .36), (.62, .40, .60), nv, bev=.04, seg=5); box((.37, -.05, .685), (.62, .40, .07), g.gold, bev=.025, seg=4)
    for x, q in ((.20, g.red), (.54, g.steel)): cyl((x, -.05, .70), (x, -.05, .79), .05, q, 28)
    z = m('bolt', '#FFC22E', .3, .2, coat=.6, emit=.35); me = bpy.data.meshes.new('b'); p = [(.03, .19), (-.10, -.02), (-.01, -.02), (-.04, -.19), (.10, .04), (.01, .04)]; v = [(.37+x*1.15, -.268, .36+q*1.15) for x, q in p]+[(.37+x*1.15, -.24, .36+q*1.15) for x, q in p]; me.from_pydata(v, [], [(0, 1, 2, 5), (5, 2, 3, 4), (6, 11, 8, 7), (11, 10, 9, 8)]+[(i, (i+1) % 6, (i+1) % 6+6, i+6) for i in range(6)]); me.update(); o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(z)
    if not inv: studio(1.05, at=(0, 0, .45)); camera((-1.9, -6, 2.1), (.37, 0, .42), ortho=1.05, fit='VERTICAL'); return
    tube([(-.02, .0, .30), (.02, -.06, .16), (.04, -.06, .10)], .018, g.org)
    studio(1.05, at=(0, 0, .45)); camera((-1.9, -6, 2.1), (.02, 0, .52), ortho=1.52, fit='VERTICAL')
def t_inv(): t_batt(1, 0)
def t_bat(): t_batt(0, 1)
globals()[N](); shoot(OUT)
