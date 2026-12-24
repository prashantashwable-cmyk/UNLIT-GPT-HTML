# rooms.py -- room:out[:w:h:spp] ... : the furniture of a room on a clear ground; wall, floor and sky are drawn by the app, so they follow the hour and the look
from things import *; import things, json
H_, W_ = 1.55, 3.875; EL = R(7)
def rot(o, d): o.rotation_euler = tuple(R(x) for x in d); return o
def desk(x, y, w=.95, d=.42, g=None, top=None, side=None):
    slab((x, y, .435), (w, d, .035), top or g.wood, r=.012); slab((x-w/2+.13, y+.02, .21), (.22, d-.06, .41), side or g.navy, r=.012); [slab((x-w/2+.13, y-d/2+.045, .09+i*.135), (.19, .012, .115), side or g.blue, r=.008) for i in range(3)]; [slab((x-w/2+.13, y-d/2+.035, .105+i*.135), (.07, .012, .014), g.gold, r=.004) for i in range(3)]; [cyl((x+w/2-.05, y+q*(d/2-.05), 0), (x+w/2-.05, y+q*(d/2-.05), .42), .018, g.gold, 16) for q in (-1, 1)]
def laptop(x, y, z, g, a=0, s=1., scr=None):
    c, k = math.cos(R(a)), math.sin(R(a)); slab((x, y, z+.008), (.27*s, .18*s, .014), g.steeld, (0, 0, a), .005); o = slab((x-k*.10*s, y+c*.10*s, z+.092*s), (.27*s, .010, .175*s), g.dark, (-14, 0, a), .006); slab((x-k*.092*s, y+c*.092*s, z+.092*s), (.245*s, .006, .15*s), scr or g.scr, (-14, 0, a), .001)
def monitor(x, y, z, g, w=.34, h=.21, a=0): slab((x, y, z+.02), (.12, .10, .012), g.dark, (0, 0, a), .004); cyl((x, y+.01, z+.02), (x, y+.01, z+.12), .012, g.dark, 16); slab((x, y, z+.11+h/2), (w, .022, h), g.dark, (0, 0, a), .012); slab((x+math.sin(R(a))*.013, y-math.cos(R(a))*.013, z+.11+h/2), (w-.025, .006, h-.025), g.scr, (0, 0, a), .002)
def plant(x, y, g, s=1., pot=None, tall=True):
    lathe([(0, 0), (.085*s, 0), (.115*s, .20*s), (.122*s, .215*s), (.105*s, .215*s), (.10*s, .19*s), (0, .19*s)], pot or g.cream, (x, y, 0)); lf = clay('leaf', '#2F8F4E', .42); lf2 = clay('leaf2', '#49AE63', .42); random.seed(int(x*97)+5)
    for i in range(15 if tall else 10):
        t = i*2.4; h = (.30+.045*i if tall else .24+.02*i)*s; r = (.05+.012*(i % 5))*s; ex, ey, ez = x+math.cos(t)*r*2.7, y+math.sin(t)*r*1.6, h+.10*s; tube([(x, y, .18*s), (x+math.cos(t)*r*.6, y+math.sin(t)*r*.4, h*.72), (ex, ey, ez)], .0045*s, lf); o = ball((ex, ey, ez), .075*s, lf2 if i % 3 == 0 else lf, (.62, .16, 1.25)); o.rotation_euler = (math.sin(t)*.7, math.cos(t)*.75, t+1.57)
def sofa(x, y, g, w=.95, mm=None):
    c = mm or g.blue; slab((x, y, .15), (w, .40, .17), c, r=.05, seg=6); slab((x, y+.17, .34), (w, .12, .34), c, r=.05, seg=6); [slab((x+q*(w/2-.03), y-.01, .23), (.12, .42, .30), c, r=.05, seg=6) for q in (-1, 1)]; [slab((x+q*w*.21, y-.03, .265), (w*.38, .33, .085), c, r=.035, seg=6) for q in (-1, 1)]; slab((x-w*.25, y+.04, .385), (.21, .08, .20), g.yel, (-14, 8, 0), .04, 6); [cyl((x+a*(w/2-.08), y+b*.13, 0), (x+a*(w/2-.08), y+b*.13, .07), .014, g.gold, 12) for a in (-1, 1) for b in (-1, 1)]
def lamp(x, y, g, h=1.12): cyl((x, y, 0), (x, y, .02), .095, g.gold, 32); cyl((x, y, .02), (x, y, h), .010, g.gold, 14); lathe([(.135, 0), (.075, .19)], m('shade', '#FFE9BF', .6, emit=1.0), (x, y, h-.05)); light('POINT', (x, y-.02, h+.02), 1.5, '#FFD79A', .06)
def clock(x, y, z, g, r=.12): cyl((x, y, z), (x, y-.03, z), r, g.navy, 48); cyl((x, y-.028, z), (x, y-.036, z), r*.84, g.white, 48); slab((x, y-.04, z+r*.24), (.012, .006, r*.52), g.dark, r=.002); slab((x+r*.17, y-.041, z), (r*.40, .006, .010), g.red, r=.002)
def pic(x, y, z, w, h, g, mm=None): slab((x, y, z), (w, .022, h), g.gold, r=.006); slab((x, y-.010, z), (w-.035, .012, h-.035), mm or g.navy, r=.002)
def shelf(x, y, z, w, g, n=9, seed=1):
    slab((x, y, z), (w, .15, .024), g.wood, r=.005); random.seed(seed); q = x-w/2+.03; cs = (g.navy, g.red, g.yel, g.teal, g.cream, g.blue, g.vio)
    while q < x+w/2-.05: b = random.choice((.034, .042, .05)); h = random.choice((.15, .17, .19)); slab((q+b/2, y, z+.012+h/2), (b-.004, .12, h), random.choice(cs), r=.004); q += b
def window(x, z, w, h, y, g, fr=None, bars=2, sill=True):
    f = fr or g.navy; t = .035; slab((x, y, z+h/2), (w+t+.012, .072, t), f, r=.006); slab((x, y, z-h/2), (w+t+.012, .072, t), f, r=.006); [slab((x+q*w/2, y, z), (t, .06, h), f, r=.006) for q in (-1, 1)]; [slab((x-w/2+w*(i+1)/bars, y, z), (.020, .035, h), f, r=.004) for i in range(bars-1)]; slab((x, y, z+h*.18), (w, .030, .016), f, r=.004)
    if sill: slab((x, y-.05, z-h/2-.022), (w+.13, .16, .028), g.cream, r=.008)
def walls(y, holes, g, x0=-2.3, x1=2.3, top=1.9):
    """the wall catches shadows only; windows stay open"""
    def pl(a, b, c, d):
        if b-a < .001 or d-c < .001: return
        bpy.ops.mesh.primitive_plane_add(size=1, location=((a+b)/2, y, (c+d)/2), rotation=(R(90), 0, 0)); o = bpy.context.object; o.scale = (b-a, d-c, 1); o.is_shadow_catcher = True
    xs = x0
    for (hx, hz, w, h) in sorted(holes): pl(xs, hx-w/2, 0, top); pl(hx-w/2, hx+w/2, 0, hz-h/2); pl(hx-w/2, hx+w/2, hz+h/2, top); xs = hx+w/2
    pl(xs, x1, 0, top); bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y-1.0, 0)); o = bpy.context.object; o.scale = (x1-x0, 2.0, 1); o.is_shadow_catcher = True
Y = .62; HOLE = []
def liftdoor(x, y, g, w=.56, h=1.08, open_=.0, glow=True):
    slab((x, y, h/2+.045), (w+.16, .05, h+.09), g.gold, r=.012); slab((x, y-.012, h/2), (w+.02, .05, h), g.glow if open_ else g.dark, r=.002); [slab((x+q*(w/4+w*open_*.42), y-.036, h/2), (w/2-.004, .020, h-.01), g.steel, r=.004) for q in (-1, 1)]; slab((x, y-.045, h+.055), (.22, .02, .055), g.dark, r=.006); [rot(cyl((x+q*.055, y-.056, h+.055), (x+q*.055, y-.060, h+.055), .017, g.yel, 3), (90, 180 if q > 0 else 0, 0)) for q in (-1, 1)]; slab((x+w/2+.20, y-.01, .60), (.085, .03, .20), g.steel, r=.01); [cyl((x+w/2+.20, y-.022, .56+i*.075), (x+w/2+.20, y-.036, .56+i*.075), .022, g.glow if i else g.yel, 24) for i in range(2)]
def crate(x, y, z, s, g, a=0): slab((x, y, z+s/2), (s, s*.9, s), g.card, (0, 0, a), .010); slab((x, y, z+s/2), (s*.20, s*.905, s*1.003), g.cream, (0, 0, a), .002)
def build(n):
    g = C(); HOLE.clear(); win = (.62, .94, 1.16, .80)
    if n == 'hq':
        HOLE.append((.55, .93, 1.42, .92)); window(.55, .93, 1.42, .92, Y, g, g.gold, 3); sofa(-.62, .30, g, 1.0, g.navy); slab((-1.42, .22, .20), (.30, .30, .024), g.wood, r=.01); cyl((-1.42, .22, 0), (-1.42, .22, .19), .025, g.gold); things_at('tower', (-1.42, .22, .21), .30, g); lamp(-1.70, .38, g); plant(1.62, .34, g, 1.35, g.navy)
        clock(-1.24, Y-.02, 1.16, g, .105)
    if n == 'office':
        HOLE.append(win); window(*win, Y, g, None, 3); desk(-.52, .16, 1.18, .44, g); laptop(-.62, .10, .455, g, 8); monitor(-.20, .20, .455, g, a=-12); slab((-.93, .12, .475), (.19, .15, .035), g.cream, (0, 0, 12), .003); slab((-.92, .12, .500), (.18, .14, .018), g.yel, (0, 0, 6), .003); things_at('tea', (-.02, .02, .455), .115, g); shelf(-1.42, Y-.08, .92, .62, g, seed=4); shelf(-1.42, Y-.08, .62, .62, g, seed=9); plant(1.52, .34, g, 1.15); plant(-1.30, .30, g, .62, g.yel, False)
    if n == 'sales':
        HOLE.append((.92, .94, .86, .80)); window(.92, .94, .86, .80, Y, g, None, 2); slab((.10, Y-.03, .96), (.60, .03, .50), g.navy, r=.012); slab((.10, Y-.05, .96), (.55, .02, .45), g.white, r=.004); [slab((-.08+i*.12, Y-.066, .80+h/2), (.075, .012, h), mm, r=.004) for i, (h, mm) in enumerate(((.10, g.sky), (.17, g.blue), (.25, g.teal), (.33, g.yel)))]
        cyl((-.55, .16, 0), (-.55, .16, .02), .20, g.navy, 48); cyl((-.55, .16, 0), (-.55, .16, .43), .030, g.navy, 24); cyl((-.55, .16, .425), (-.55, .16, .455), .36, g.wood, 64); things_at('lift', (-.66, .20, .455), .22, g); laptop(-.42, .10, .455, g, -10, .85)
        for x, a in ((-1.06, 28), (-.06, -28)): slab((x, .18, .27), (.26, .25, .04), g.red, (0, 0, a), .018); o = slab((x-(.115 if x < -.5 else -.115), .20, .42), (.035, .25, .28), g.red, (0, -8 if x < -.5 else 8, a*.5), .016); [cyl((x+p*.09, .18+q*.09, 0), (x+p*.09, .18+q*.09, .26), .011, g.gold, 10) for p in (-1, 1) for q in (-1, 1)]
        plant(1.60, .32, g, 1.2, g.red); slab((-1.55, .34, .52), (.36, .04, .74), g.gold, (0, 0, 14), .01); slab((-1.548, .318, .52), (.32, .02, .69), g.steel, (0, 0, 14), .004); cyl((-1.55, .36, 0), (-1.55, .36, .20), .10, g.navy, 32, .02)
    if n == 'fin':
        HOLE.append(win); window(*win, Y, g, None, 3); slab((-1.30, .30, .29), (.50, .44, .58), g.navy, r=.03); slab((-1.30, .075, .29), (.42, .03, .50), g.navyd, r=.02); cyl((-1.30, .055, .31), (-1.30, .020, .31), .085, g.gold, 48); [cyl((-1.30, .030, .31), (-1.30+math.cos(a)*.11, .030, .31+math.sin(a)*.11), .010, g.gold, 12) for a in (.5, 2.6, 4.7)]; things_at('coins', (-1.30, .28, .58), .22, g); desk(-.42, .16, 1.0, .44, g); things_at('calc', (-.66, .06, .455), .15, g); laptop(-.34, .12, .455, g, -6); things_at('coins', (-.03, .10, .455), .15, g); shelf(-.62, Y-.08, .98, .72, g, seed=12); plant(1.54, .34, g, 1.15, g.vio)
    if n == 'store':
        for i in range(3):
            slab((-.98, .38, .10+i*.42), (1.36, .36, .030), g.org, r=.006)
        [slab((x, y, .62), (.036, .036, 1.24), g.blue, r=.004) for x in (-1.66, -.98, -.30) for y in (.21, .55)]
        random.seed(6); [crate(-1.52+j*.27, .38, .115+i*.42, random.choice((.20, .23, .25)), g, random.choice((-4, 0, 5))) for i in range(2) for j in range(5)]; crate(-1.45, .38, .955, .22, g); crate(-.62, .38, .955, .26, g, 6)
        things_at('rail', (.42, .32, 0), .62, g); crate(1.02, .34, 0, .40, g, 6); crate(1.06, .36, .40, .30, g, -8); crate(1.52, .30, 0, .46, g, -5); things_at('siren', (-1.02, .36, .955), .13, g); slab((.45, Y-.02, 1.10), (.74, .03, .34), g.navy, r=.012); T('AIEC', (.45, Y-.060, 1.10), .24, g.yel, .008)
    if n == 'site':
        for r in range(15):
            for i in range(26):
                x = -2.05+i*.160+(r % 2)*.080
                if .22 < x < 1.02 and r < 13: continue
                if r > 11+(2 if x < -1.2 else 0)+(1 if x > 1.3 else 0): continue
                slab((x, .56, .045+r*.088), (.150, .12, .076), clay('brk' if (i*7+r*3) % 5 else 'brk2', '#C4573A' if (i*7+r*3) % 5 else '#AD4730', .75), r=.008, seg=2)
        slab((.62, .52, 1.19), (1.02, .20, .10), clay('conc', '#B9B4AA', .85), r=.01); [slab((.62+q*.44, .50, .57), (.07, .16, 1.14), clay('conc', '#B9B4AA', .85), r=.008) for q in (-1, 1)]; slab((.62, .60, .57), (.80, .04, 1.14), g.navyd, r=0); light('AREA', (.62, .50, 1.05), 3, '#FFD9A0', .6, (0, 0, 0)); [slab((.62, .40, z), (.98, .03, .075), g.yel, r=.008) for z in (.40, .62)]; [slab((.22+i*.20, .383, z), (.085, .006, .078), g.dark, (0, 25, 0), 0) for i in range(5) for z in (.40, .62)]
        slab((-.32, .36, .56), (.05, .03, 1.10), g.yel, r=.006); [slab((-.32, .343, .08+i*.10), (.05, .006, .035), g.dark, r=0) for i in range(11)]; things_at('ladder', (-1.05, .30, 0), .95, g); things_at('toolbox', (-.62, .10, 0), .30, g); things_at('bricks', (1.52, .22, 0), .40, g); slab((-1.55, .20, .10), (.42, .24, .18), clay('cem', '#CFC8BA', .8), (0, 0, 6), .05, 5); slab((-1.53, .20, .25), (.40, .24, .14), clay('cem', '#CFC8BA', .8), (0, 0, -8), .05, 5)
    if n == 'shop':
        HOLE.append((1.02, .96, .70, .70)); window(1.02, .96, .70, .70, Y, g, None, 2); slab((-.42, Y-.02, 1.00), (1.30, .03, .60), clay('peg', '#E8D3AE', .6), r=.01); desk(-.42, .22, 1.45, .46, g, g.wood, g.org)
        for i, k in enumerate(('wr', 'wr', 'hm', 'sd', 'wr')):
            x = -.92+i*.25
            if k == 'wr': cyl((x, Y-.05, .84), (x, Y-.05, 1.10), .014, g.steel, 14); ring((x, Y-.05, 1.145), .036, .014, g.steel, (R(90), 0, 0)); ring((x, Y-.05, .815), .028, .012, g.steel, (R(90), 0, 0))
            if k == 'hm': cyl((x, Y-.05, .82), (x, Y-.05, 1.12), .014, g.wood, 14); slab((x, Y-.06, 1.14), (.14, .05, .055), g.dark, r=.01)
            if k == 'sd': cyl((x, Y-.05, .82), (x, Y-.05, .96), .024, g.red, 18); cyl((x, Y-.05, .96), (x, Y-.05, 1.16), .009, g.steel, 12)
        things_at('gear', (-.90, .18, .455), .26, g); things_at('toolbox', (-.36, .14, .455), .30, g); things_at('helmet', (.10, .16, .455), .22, g); things_at('rail', (-1.50, .32, 0), .46, g); plant(1.62, .34, g, 1.0)
    if n == 'lobby':
        liftdoor(.62, Y-.03, g, .60, 1.12, .0); sofa(-.70, .30, g, .92, g.teal); slab((-.02, .24, .18), (.28, .28, .02), g.wood, r=.008); cyl((-.02, .24, 0), (-.02, .24, .17), .020, g.gold); lathe([(0, 0), (.030, 0), (.042, .05), (.022, .10), (.026, .12)], g.cream, (-.02, .24, .19)); [ball((-.02+math.cos(a*2.1)*.03, .24+math.sin(a*2.1)*.03, .345), .026, g.red if a % 2 else g.yel) for a in range(4)]; plant(1.52, .32, g, 1.35, g.gold); plant(-1.42, .32, g, 1.0, g.cream); pic(-.66, Y-.01, 1.02, .52, .34, g, g.sky); cyl((-.52, Y-.018, 1.07), (-.52, Y-.026, 1.07), .045, g.yel, 40); [slab((-.66+d, Y-.022, .90+h/2), (.075, .010, h), mm, r=.002) for d, h, mm in ((-.16, .10, g.teal), (-.07, .17, g.navy), (.02, .12, g.red), (.11, .08, g.teal))]
        pic(-1.26, Y-.01, 1.06, .30, .42, g, g.navy); slab((-1.26, Y-.022, 1.04), (.15, .010, .27), g.gold, r=.002); [slab((-1.26+q*.034, Y-.028, 1.03), (.062, .008, .24), g.steel, r=.002) for q in (-1, 1)]
    if n == 'street':
        slab((0, .30, -.02), (4.4, 1.3, .04), clay('road', '#5B6574', .8), r=0); [slab((-1.9+i*.55, .06, .002), (.28, .035, .006), g.white, r=0) for i in range(8)]; slab((0, .74, .03), (4.4, .34, .07), clay('foot', '#D9D3C6', .7), r=.01)
        for (bx, bw, fl, c) in ((.55, 1.05, 4, g.cream), (-1.18, .66, 3, g.sky)):
            for k in range(fl): slab((bx, 1.08, .07+k*.34), (bw+.08, .50, .045), clay('conc', '#B9B4AA', .85), r=.006); [slab((bx-bw/2+bw*i/3, .86, .24+k*.34), (.045, .045, .34), clay('conc', '#B9B4AA', .85), r=.004) for i in range(4)]
            for k in range(fl-1): [slab((bx-bw/2+bw*(i+.5)/3, 1.02, .24+k*.34), (bw/3-.05, .03, .29), clay('brk', '#C4573A', .75) if (i+k) % 3 else g.navyd, r=.002) for i in range(3)]
        for i in range(8): cyl((.03+i*.147, .82, .05), (.03+i*.147, .82, 1.16), .010, g.wood, 8)
        for k in range(3): cyl((-.02, .82, .30+k*.34), (1.12, .82, .30+k*.34), .010, g.wood, 8)
        things_at('scooter', (-.52, .22, 0), .62, g); [ (cyl((x, .60, .05), (x, .60, .42), .022, g.wood, 12), ball((x, .60, .60), .22, clay('leaf', '#2F8F4E', .5), (1, .8, .95)), ball((x+.12, .56, .50), .14, clay('leaf2', '#49AE63', .5)), ball((x-.12, .58, .52), .15, clay('leaf2', '#49AE63', .5))) for x in (1.62, -1.72)]
def things_at(n, at, s, g):
    """puts one of the small objects somewhere, s = its height or width"""
    had = set(bpy.data.objects); draw(n); new = [o for o in bpy.data.objects if o not in had]; e = bpy.data.objects.new('at', None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.type == 'LIGHT': o.data.energy *= s*s
        if o.parent is None: o.parent = e
    e.scale = (s, s, s); e.location = at; return e
if __name__ == '__main__':
    pos = {}
    for job in sys.argv[sys.argv.index('--')+1:]:
        q = job.split(':'); n, out = q[0], q[1]; w, h, spp = (int(q[2]), int(q[3]), int(q[4])) if len(q) > 4 else (1500, 600, 40); sc = start(w, h, spp, exposure=.32); world(sc, lin('#EAF0FA'), .80); build(n)
        if n != 'street': walls(Y+.03, HOLE, None)
        else: bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -.6, -.01)); o = bpy.context.object; o.scale = (6, 1.2, 1); o.is_shadow_catcher = True
        light('AREA', (-2.4, -3.0, 3.0), 210, '#FFF1DC', 2.2, at=(0, .3, .5)); light('AREA', (2.8, -2.4, 1.6), 60, '#D6E4FF', 2.2, at=(0, .3, .5)); light('AREA', (0, -.4, 2.3), 40, '#FFE8C8', 2.6, (0, 0, 0), .8)
        d = Vector((0, -math.cos(EL), math.sin(EL))); c = camera(tuple(Vector((0, .3, .715))+d*8), (0, .3, .715), lens=50, ortho=W_, fit='HORIZONTAL'); bpy.context.view_layer.update(); inv = c.matrix_world.inverted()
        for hx, hz, hw, hh in HOLE:
            a, b = inv @ Vector((hx-hw/2, Y, hz+hh/2)), inv @ Vector((hx+hw/2, Y, hz-hh/2)); hv = W_*h/w; pos[n] = [round((a.x/W_+.5)*100, 2), round((.5-a.y/hv)*100, 2), round((b.x-a.x)/W_*100, 2), round((a.y-b.y)/hv*100, 2)]
        fl = inv @ Vector((0, Y, 0)); pos[n+'_floor'] = round((.5-fl.y/(W_*h/w))*100, 2); shoot(out)
    print('POS', json.dumps(pos))
