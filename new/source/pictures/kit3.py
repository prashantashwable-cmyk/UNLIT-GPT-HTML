# AIEC people and things, second generation: little people with faces, arms and real clothes (Blender, Cycles).
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from kit import *
from kit import start as start0
import bmesh
import os
HERE = os.path.dirname(os.path.abspath(__file__))
M = {}
def start(w, h, spp, transparent=True, exposure=.25, look='AgX - Punchy', bounces=6, threads=4):
    sc = start0(w, h, spp, transparent, exposure, look, bounces); sc.render.threads = threads; M.clear(); return sc
def m(name, *a, **k):
    if name not in M: M[name] = mat(name, *a, **k)
    return M[name]
def clay(name, col, rough=.52, **k): return m(name, col, rough, coat=k.pop('coat', .12), **k)
BL = {'a': '#C67A52', 'b': '#B06640', 'c': '#D68C64', 'd': '#96553A'}
SKIN = {'a': '#C98A5B', 'b': '#B4754A', 'c': '#D79C6E', 'd': '#9A6240'}
def sss(name, col):
    if name in M: return M[name]
    x = mat(name, col, .46, coat=.10); b = x.node_tree.nodes['Principled BSDF'].inputs; b['Subsurface Weight'].default_value = .10; b['Subsurface Radius'].default_value = (.9, .35, .2); b['Subsurface Scale'].default_value = .03; M[name] = x; return x
def sub(o, lv=2):
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = lv; smooth(o); return o
def lathe(prof, mm, loc=(0, 0, 0), n=48, sx=1., sy=1.):
    """a turned body: [(radius, height), ...]"""
    me = bpy.data.meshes.new('l'); bm = bmesh.new(); rows = []
    for r, z in prof: rows.append([bm.verts.new((math.cos(i/n*math.tau)*r*sx, math.sin(i/n*math.tau)*r*sy, z)) for i in range(n)] if r > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            j = (i+1) % n
            if len(a) == 1: bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1: bm.faces.new((a[i], b[0], a[j]))
            else: bm.faces.new((a[i], b[i], b[j], a[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('l', me); o.location = loc; bpy.context.scene.collection.objects.link(o); me.materials.append(mm); smooth(o); return o
def tube(pts, r, mm, close=False, res=10, taper=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.resolution_u = res; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = min(4, len(pts)); s.use_cyclic_u = close
    for i, (p, q) in enumerate(zip(s.points, pts)): p.co = (*q, 1); p.radius = taper[i] if taper else 1.
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mm); return o
def capsule(a, b, r, mm, r2=None):
    r2 = r if r2 is None else r2; cyl(a, b, r, mm, 28, r2); ball(a, r, mm); return ball(b, r2, mm)
def person(x=0, y=0, z=0, s=1., skin='a', top='#2F6FB2', legs='#1B2B45', hair='short', hairc='#17110D', hat=None, vest=None, tie=None, stache=False, glasses=False, bindi=False, saree=None, coat=None, bag=False, beard=False, pose='down', turn=0., child=False, smile=1., collar=True, badge=False, old=False, look=0., belt=False, prop=None):
    """one little person, feet at z, about 1.0*s high; turn = degrees to the right"""
    first = len(bpy.data.objects); had = set(bpy.data.objects)
    sk = sss('skin'+skin, SKIN[skin]); tp = clay('top'+top, top); lg = clay('leg'+legs, legs, .6); hr = m('hair'+hairc, hairc, .38, coat=.25); wh = m('white', '#FBFBF7', .4, coat=.3); bk = m('eye', '#120D0B', .12, coat=1.); shoe = clay('shoe', '#23201F', .4)
    # legs and shoes
    if saree: lathe([(0, .02), (.150, .02), (.158, .04), (.150, .20), (.142, .34), (.128, .42), (0, .42)], clay('sar'+saree, saree, .5), sy=.86)
    else:
        for q in (-1, 1): capsule((q*.062, 0, .07), (q*.060, 0, .30), .054, lg, .062); ball((q*.066, -.022, .030), .055, shoe, (.95, 1.45, .62))
    # body
    lathe([(0, .26), (.118, .262), (.134, .30), (.136, .38), (.128, .47), (.112, .545), (.080, .590), (.046, .612), (0, .616)], tp, sy=.80)
    if vest:
        vm = clay('vest'+vest, vest, .5); lathe([(.120, .288), (.1405, .300), (.1430, .38), (.1352, .47), (.1195, .545), (.100, .568)], vm, sy=.83); rf = m('refl', '#F3F6DC', .22, .1, coat=.6)
        lathe([(.1445, .345), (.1450, .372)], rf, sy=.835); lathe([(.1425, .415), (.1405, .440)], rf, sy=.835); box((0, -.1165, .42), (.010, .012, .25), m('zip', '#7A3B0A', .5), bev=.003)
    if saree:
        sm = clay('sar'+saree, saree, .5); band((-78, .300), (56, .592), .105, sm, .012, bow=.012, tw=.72); gd = m('zari', '#E8B23A', .3, .9); band((-82, .262), (64, .566), .012, gd, .0165, bow=.012); band((-74, .336), (47, .614), .008, gd, .0165, bow=.010); lathe([(.1525, .050), (.1590, .058), (.1590, .080), (.1535, .088)], gd, sy=.865)
    if coat:
        cm = clay('coat'+coat, coat, .45); lathe([(.124, .262), (.1405, .300), (.1430, .38), (.1352, .47), (.1195, .545), (.082, .592)], cm, sy=.83); o = box((0, -.112, .485), (.062, .030, .17), wh, (math.radians(-9), 0, 0), .010); [box((q*.034, -.1235, .505), (.020, .014, .145), cm, (math.radians(-9), 0, q*math.radians(0)), .005).rotation_euler.rotate_axis('Y', q*.22) for q in (-1, 1)]
    if collar and not saree and not coat:
        for q in (-1, 1): o = box((q*.030, -.076, .588), (.048, .016, .026), tp, (math.radians(-38), q*math.radians(-18), q*math.radians(20)), .006)
    if tie: tm = clay('tie'+tie, tie, .4); box((0, -.128 if coat else -.112, .560), (.026, .016, .024), tm, (math.radians(-15), 0, 0), .006); box((0, -.139 if coat else -.122, .490), (.030, .010, .115), tm, (math.radians(-10), 0, 0), .005)
    if badge: box((.055, -.108, .475), (.046, .008, .058), wh, (math.radians(-12), 0, math.radians(18)), .004); tube([(-.045, -.080, .585), (.02, -.118, .53), (.055, -.114, .505)], .0045, m('lan', '#E8B23A', .5)); tube([(.055, -.085, .585), (.060, -.112, .53), (.055, -.114, .505)], .0045, m('lan', '#E8B23A', .5))
    # neck and head
    cyl((0, 0, .59), (0, 0, .66), .040, sk); hz = .765; hd = ball((0, 0, hz), .128, sk, (1, .96, 1.02))
    for q in (-1, 1): ball((q*.126, .008, hz-.012), .027, sk, (.55, .8, 1.1))
    ball((0, -.126, hz-.020), .0175, sk, (1, .9, .95))
    for q in (-1, 1):
        ball((q*.046, -.1135, hz+.014), .0165, bk, (.92, .55, 1.28)); ball((q*.046+.005, -.1222, hz+.022), .0048, m('spark', '#FFFFFF', .2, emit=1.2))
        if not old: tube([(q*.064, -.111, hz+.050), (q*.046, -.1175, hz+.056), (q*.026, -.1195, hz+.051)], .0048, hr)
        else: tube([(q*.064, -.111, hz+.050), (q*.046, -.1175, hz+.056), (q*.026, -.1195, hz+.051)], .0058, m('greyb', '#C9C6C0', .5))
        ball((q*.076, -.0940, hz-.032), .0185, m('blush'+skin, BL[skin], .6), (1, .30, .70))
    mz = hz-.058; w = .030*smile; tube([(-w, -.1128, mz+.011*smile), (-w*.5, -.1185, mz-.002), (0, -.1205, mz-.006), (w*.5, -.1185, mz-.002), (w, -.1128, mz+.011*smile)], .0044, m('mouth', '#5A1F18', .4))
    if stache: tube([(-.036, -.1155, mz+.014), (-.018, -.1255, mz+.025), (0, -.1275, mz+.021), (.018, -.1255, mz+.025), (.036, -.1155, mz+.014)], .0088, hr if not old else m('greyb', '#C9C6C0', .5), taper=[.35, 1, .8, 1, .35])
    if beard: o = ball((0, -.006, hz-.034), .1305, hr, (1.0, .985, .86)); cut_front(o, hz-.052)
    if glasses:
        gm = m('gls', '#1A1D22', .3, .2)
        for q in (-1, 1): ring((q*.046, -.1255, hz+.012), .030, .0040, gm, (math.radians(90), 0, 0)); tube([(q*.076, -.122, hz+.016), (q*.112, -.06, hz+.018), (q*.128, .01, hz+.012)], .0034, gm)
        tube([(-.017, -.1285, hz+.016), (0, -.1310, hz+.020), (.017, -.1285, hz+.016)], .0036, gm)
    if bindi: ball((0, -.1235, hz+.052), .0072, m('bindi', '#B3121C', .4), (1, .4, 1))
    # hair and hats
    if hair and not hat:
        hm = m('greyh', '#CFCBC4', .5) if old else hr; cap(hz, .1345, hm, hair)
        if hair in ('bun', 'long'):
            for q in (-1, 1): o = ball((q*.052, -.058, hz+.098), .070, hm, (1.12, .92, .62)); o.rotation_euler = (math.radians(24), q*math.radians(34), q*math.radians(-12)); o = ball((q*.108, -.028, hz+.030), .040, hm, (.60, 1.0, 1.45)); o.rotation_euler = (0, q*math.radians(12), 0)
        if hair == 'bun': ball((0, .118, hz+.060), .054, hm); ball((0, .150, hz+.060), .012, m('flower', '#FFF6E8', .6))
        if hair == 'long': curtain(hz, hm)
        if hair == 'side': o = ball((.028, -.075, hz+.108), .062, hm, (1.35, .85, .55)); o.rotation_euler = (.1, .35, .1)
        if hair == 'short': o = ball((-.012, -.070, hz+.110), .060, hm, (1.5, .9, .46))
    if hat:
        hatm = clay('hat'+hat, hat, .30, coat=.7); lathe([(.1475, 0), (.1470, .030), (.140, .066), (.118, .104), (.080, .130), (.036, .142), (0, .144)], hatm, (0, .004, hz+.036), sy=1.04); lathe([(.120, .006), (.1475, .002), (.170, -.004), (.172, .004), (.150, .012), (.143, .014)], hatm, (0, -.008, hz+.036), sy=1.14); tube([(0, -.128, hz+.090), (0, -.085, hz+.160), (0, 0, hz+.186), (0, .085, hz+.160), (0, .135, hz+.080)], .014, hatm)
        for q in (-1, 1): tube([(q*.075, -.112, hz+.082), (q*.066, -.066, hz+.138), (q*.060, 0, hz+.160), (q*.066, .07, hz+.138)], .007, hatm); tube([(q*.132, -.010, hz+.030), (q*.114, -.034, hz-.060), (q*.055, -.026, hz-.122), (0, -.020, hz-.130)], .0040, m('strap', '#20242C', .6))
        ball((0, -.142, hz+.078), .017, m('hbadge', '#0B2A55', .3), (1, .35, 1))
    if hair and hat and hair in ('bun', 'long'): ball((0, .128, hz-.020), .046, hr)
    # arms
    P = {'down': [((-.128, 0, .535), (-.165, -.010, .43), (-.158, -.045, .325)), ((.128, 0, .535), (.165, -.010, .43), (.158, -.045, .325))],
         'hold': [((-.128, 0, .535), (-.172, -.025, .43), (-.090, -.150, .400)), ((.128, 0, .535), (.172, -.025, .43), (.090, -.150, .400))],
         'wave': [((-.128, 0, .535), (-.165, -.010, .43), (-.150, -.050, .325)), ((.128, 0, .535), (.215, -.020, .565), (.215, -.040, .705))],
         'point': [((-.128, 0, .535), (-.165, -.010, .43), (-.150, -.050, .325)), ((.128, 0, .535), (.210, -.060, .50), (.290, -.110, .565))],
         'phone': [((-.128, 0, .535), (-.165, -.010, .43), (-.150, -.050, .325)), ((.128, 0, .535), (.185, -.035, .43), (.110, -.150, .490))],
         'namaste': [((-.128, 0, .535), (-.170, -.030, .43), (-.016, -.158, .480)), ((.128, 0, .535), (.170, -.030, .43), (.016, -.158, .480))],
         'hip': [((-.128, 0, .535), (-.205, .010, .43), (-.135, -.050, .350)), ((.128, 0, .535), (.165, -.010, .43), (.158, -.045, .325))]}[pose]
    slv = clay('coat'+coat, coat, .45) if coat else tp
    for a, b, c in P:
        capsule(a, b, .041, slv, .036); mid = tuple(b[i]+(c[i]-b[i])*.45 for i in range(3)); capsule(b, mid, .036, slv, .035); cyl(mid, c, .029, sk, 24, .026); ball(c, .034, sk)
        d = Vector(c)-Vector(b); d.normalize(); th = Vector(c)+d*.012; ball((th.x+(-.018 if c[0] > 0 else .018), th.y-.014, th.z+.010), .0135, sk)
    if bag: bm_ = clay('bag', '#8A5A2B', .5); box((.158, .01, .285), (.060, .15, .13), bm_, bev=.02, seg=4); box((.192, .01, .30), (.010, .11, .075), clay('bag2', '#70451C', .5), bev=.004); band((-46, .612), (74, .318), .024, bm_, .013)
    if belt: bl = clay('belt', '#6B4322', .5); lathe([(.1375, .292), (.1480, .294), (.1480, .322), (.1390, .324)], bl, sy=.84); box((0, -.1255, .308), (.038, .012, .034), m('buckle', '#D9A92F', .3, 1.), bev=.004); box((-.115, -.070, .270), (.050, .040, .070), bl, (0, 0, math.radians(-50)), .010); cyl((-.112, -.072, .30), (-.116, -.074, .352), .0065, m('tool', '#C9CED4', .25, 1.), 12); cyl((-.100, -.084, .30), (-.102, -.087, .345), .008, m('red', '#D2402F', .35, coat=.5), 12)
    if prop: props(prop)
    new = [o for o in bpy.data.objects if o not in had]; e = bpy.data.objects.new('who', None); bpy.context.scene.collection.objects.link(e)
    for o in new: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, 0, math.radians(turn)); e.scale = (s, s, s); return e
def props(p):
    wh = m('white', '#FBFBF7', .4, coat=.3); dk = m('dark', '#161B24', .25, coat=.6); gd = m('goldm', '#E6AE2E', .28, 1.); nv = clay('navyp', '#16365F', .45); wd = clay('woodp', '#B07B45', .55); red = m('red', '#D2402F', .35, coat=.5)
    if p == 'phone': box((.106, -.176, .520), (.046, .010, .086), dk, (math.radians(-14), 0, math.radians(-18)), .005); box((.104, -.1822, .520), (.038, .003, .074), m('scr', '#8FD0FF', .3, emit=.9), (math.radians(-14), 0, math.radians(-18)), 0)
    if p == 'tablet': box((0, -.182, .432), (.180, .012, .130), dk, (math.radians(-24), 0, 0), .008); box((0, -.190, .4325), (.160, .003, .110), m('scr', '#8FD0FF', .3, emit=.9), (math.radians(-24), 0, 0), 0)
    if p == 'clip':
        box((0, -.180, .438), (.150, .010, .190), wd, (math.radians(-20), 0, 0), .006); box((0, -.188, .433), (.128, .004, .158), wh, (math.radians(-20), 0, 0), .001); box((0, -.160, .522), (.050, .016, .020), m('tool', '#C9CED4', .25, 1.), (math.radians(-20), 0, 0), .004)
        for i in range(4): box((.012, -.1995+i*.0125, .388+i*.0335), (.066, .002, .008), nv, (math.radians(-20), 0, 0), 0); box((-.044, -.1995+i*.0125, .388+i*.0335), (.014, .002, .014), m('okg', '#2E9E5B', .5), (math.radians(-20), 0, 0), 0)
    if p == 'box':
        cr = clay('crate', '#C9975A', .7); box((0, -.215, .425), (.225, .150, .165), cr, bev=.006); box((0, -.2915, .425), (.045, .004, .165), clay('tape', '#E9D3A8', .5), bev=0); box((0, -.215, .5085), (.045, .150, .003), clay('tape', '#E9D3A8', .5), bev=0); box((.068, -.2915, .400), (.050, .003, .038), nv, bev=0)
    if p == 'ledger': box((0, -.182, .435), (.175, .034, .135), nv, (math.radians(-20), 0, 0), .006); box((0, -.200, .436), (.120, .004, .085), m('goldp', '#F0B62F', .4, coat=.5), (math.radians(-20), 0, 0), .002)
    if p == 'plan': o = cyl((-.150, -.180, .405), (.150, -.180, .455), .030, wh, 32); cyl((-.153, -.180, .4045), (.153, -.180, .4555), .020, clay('bp', '#2F6FB2', .5), 32)
    if p == 'key': ring((.215, -.055, .775), .030, .0085, gd, (math.radians(90), 0, 0)); cyl((.215, -.055, .805), (.215, -.055, .900), .0085, gd, 16); box((.232, -.055, .888), (.028, .012, .013), gd, bev=.002); box((.230, -.055, .862), (.022, .012, .012), gd, bev=.002)
    if p == 'wrench': cyl((.215, -.052, .720), (.232, -.058, .840), .0105, m('tool', '#C9CED4', .25, 1.), 16); ring((.236, -.060, .868), .026, .0105, m('tool', '#C9CED4', .25, 1.), (math.radians(90), 0, 0))
    if p == 'tea': gl = m('tea', '#B4672F', .12, coat=1.); cyl((.110, -.176, .487), (.110, -.176, .545), .022, gl, 32, .028); cyl((.110, -.176, .545), (.110, -.176, .551), .0285, m('teat', '#D9A06A', .3), 32)
def cap(hz, r, mm, kind):
    """hair as a cap that leaves the face free"""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(0, .004, hz+.006), segments=48, ring_count=28); o = bpy.context.object; o.scale = (1, .985, 1.03); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [v for v in bm.verts if (v.co.y < -.030 and v.co.z < (.070 if kind != 'long' else .078)-.0*abs(v.co.x)) or (v.co.y < .055 and v.co.z < .010-(.0 if v.co.y > 0 else 0)) or v.co.z < (-.070 if kind in ('short', 'side') else -.085)]
    bmesh.ops.delete(bm, geom=dead, context='VERTS'); bm.to_mesh(o.data); bm.free(); sd = o.modifiers.new('so', 'SOLIDIFY'); sd.thickness = .014; sd.offset = 1; o.data.materials.append(mm); sub(o, 2); return o
def curtain(hz, mm):
    """long hair: open in front, falls behind the shoulders, the ends turn in"""
    me = bpy.data.meshes.new('cu'); bm = bmesh.new(); rows = []; n = 26; pr = [(.137, 0), (.141, -.05), (.143, -.10), (.141, -.15), (.132, -.195), (.112, -.228), (.080, -.244)]
    for r, dz in pr:
        op = 14-26*(-dz/.244)
        rows.append([bm.verts.new((math.cos(math.radians(-op+(180+2*op)*i/n))*r, .012+math.sin(math.radians(-op+(180+2*op)*i/n))*r*.92, hz+.012+dz)) for i in range(n+1)])
    for a, b in zip(rows, rows[1:]):
        for i in range(n): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('cu', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mm); sd = o.modifiers.new('so', 'SOLIDIFY'); sd.thickness = .030; sd.offset = -1; sub(o, 2); return o
def cut_front(o, z):
    pass
PROF = [(.118, .262), (.134, .30), (.136, .38), (.128, .47), (.112, .545), (.080, .590), (.046, .612)]
def rad(z):
    p = PROF
    if z <= p[0][1]: return p[0][0]
    for (r0, z0), (r1, z1) in zip(p, p[1:]):
        if z <= z1: return r0+(r1-r0)*(z-z0)/(z1-z0)
    return p[-1][0]
def band(a, b, w, mm, off=.010, n=36, k=8, sy=.80, th=.006, bow=0., tw=None):
    """a strip on the body from a=(angle in degrees, height) to b; 0 degrees is the front, plus is the right side of the picture"""
    me = bpy.data.meshes.new('b'); bm = bmesh.new(); g = []
    for i in range(n+1):
        t = i/n; an = a[0]+(b[0]-a[0])*t; z = a[1]+(b[1]-a[1])*t+bow*math.sin(math.pi*t); dz = b[1]-a[1]; da = math.radians(b[0]-a[0])*.12; L_ = math.hypot(dz, da) or 1; nz, na = da/L_, -dz/L_; ww = w*(1 if tw is None else 1+(tw-1)*t); row = []
        for j in range(k+1):
            q = (j/k-.5)*2; zz = z+q*ww/2*nz; aa = math.radians(an)+q*ww/2*na/.12; r = rad(zz)+off+.0025*math.sin(q*9.); row.append(bm.verts.new((math.sin(aa)*r, -math.cos(aa)*r*sy, zz)))
        g.append(row)
    for r0, r1 in zip(g, g[1:]):
        for j in range(k): bm.faces.new((r0[j], r0[j+1], r1[j+1], r1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mm); smooth(o); sd = o.modifiers.new('so', 'SOLIDIFY'); sd.thickness = th; sd.offset = 0; bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .0018; bv.segments = 2; return o
def aim(at, frm): return (Vector(at)-Vector(frm)).to_track_quat('-Z', 'Y').to_euler()
def studio(k=1., warm='#FFE3BF', cool='#BFD6FF', at=(0, 0, .5)):
    """soft big light from the left, cool light from the right, a thin rim from behind"""
    light('AREA', (-1.6, -2.0, 2.2), 62*k, '#FFF3E0', 1.5, at=at); light('AREA', (2.2, -1.6, 1.1), 20*k, cool, 1.6, at=at); light('AREA', (1.2, 1.7, 1.9), 46*k, warm, .8, at=at); light('AREA', (-1.4, 1.5, 1.4), 22*k, '#FFFFFF', .6, at=at)
def noshadow():
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and o.location.y > 0: o.data.use_shadow = False
def floor_shadow(z=0., size=6):
    noshadow()
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); o = bpy.context.object; o.is_shadow_catcher = True; return o
