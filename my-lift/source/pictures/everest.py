# everest.py -- OUT W H SPP : a mountain made of stairs. Grandmother climbs it with her stick; next to it a lift goes straight up.
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, H, SPP = a[0], int(a[1]), int(a[2]), int(a[3]); random.seed(11)
FILM = os.environ.get('FILM') == '1'          # for the film: the mountain alone, and where its steps are
sc = start(W, H, SPP, True, .62, bounces=6); world(sc, lin('#DCE9FA'), .80); g = C()
N = 30; HT = 3.05; dz = HT/N; R0 = 1.72
def rad_(t): return R0*(1-t)**.92*(1+.05*math.sin(t*17))+.10
cols = ['#5FA463', '#74B06A', '#8DB56E', '#B29A6B', '#A8876A', '#9A8A86', '#AFAFBC', '#EAF1FA', '#FFFFFF']
import bmesh
ph = [random.uniform(0, 6.28) for _ in range(4)]
def outline(t, n=44): return [(rad_(t)*(1+.075*math.sin(3*q+ph[0]+t*1.4)+.045*math.sin(5*q+ph[1]-t*2)+.02*math.sin(9*q+ph[2])), q) for q in [i/n*math.tau for i in range(n)]]
for i in range(N):
    t = i/N; r = outline(t); c = cols[min(len(cols)-1, int((t**1.05)*len(cols)))]; mm = clay('mt'+c, c, .75, coat=.05); me = bpy.data.meshes.new('mt'); bm = bmesh.new(); z0, z1 = i*dz, (i+1)*dz+.004
    lo = [bm.verts.new((math.cos(q)*k, math.sin(q)*k*.62, z0)) for k, q in r]; hi = [bm.verts.new((math.cos(q)*k*.992, math.sin(q)*k*.62*.992, z1)) for k, q in r]; n = len(r)
    for j in range(n): bm.faces.new((lo[j], lo[(j+1) % n], hi[(j+1) % n], hi[j]))
    bm.faces.new(hi); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('mt', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mm); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'
def front(x, z):  # how far the mountain comes forward at this place
    t = max(0, min(.999, z/HT)); k = rad_(t); return -math.sqrt(max(.0, 1-min(.98, (x/k)**2)))*k*.62*1.07-.03
# the zigzag stairs
stc = clay('stc', '#FFF3DC', .5); stg = g.gold; z = .04; x = -.92; d = 1; path = []; FL = [(-.98, .74), (.78, -.62), (-.58, .52), (.48, -.38), (-.34, .24), (.22, -.06)]
NS = sum(max(3, int(abs(q-p)/.088)) for p, q in FL); SH = (HT-.03)/NS; zz = .015
for a_, b_ in FL:
    n = max(3, int(abs(b_-a_)/.088)); 
    for i in range(n):
        xx = a_+(b_-a_)*(i+.5)/n; y = front(xx, zz)-.03; box((xx, y, zz+SH/2-.03), (abs(b_-a_)/n+.004, .20, SH+.06), stc, bev=.006); box((xx-(b_-a_)/n*.5, y-.09, zz+SH-.006), (.012, .16, .014), stg, bev=.002); path.append((xx, y, zz+SH)); zz += SH
rl = clay('rl', '#173B6B', .45)
k = 0
for a_, b_ in FL:
    n = max(3, int(abs(b_-a_)/.088)); q = path[k:k+n]; k += n; tube([(p[0], p[1]-.088, p[2]+.150) for p in q], .009, rl); [cyl((p[0], p[1]-.088, p[2]), (p[0], p[1]-.088, p[2]+.150), .006, rl, 8) for p in q[::2]]
print('steps', len(path), 'top', zz)
# the flag on the top
tp = (0, -.10, HT)
if not FILM: cyl((0, -.02, HT-.02), (0, -.02, HT+.46), .014, g.steeld, 12); slab((.155, -.02, HT+.36), (.30, .014, .19), g.org, (0, 4, 0), .006)
# grandmother on the way, a child in front of her
def at(k): return path[max(0, min(len(path)-1, k))]
p = at(int(len(path)*.36))
if not FILM: who('aaji', p[0]+.02, p[1]-.10, p[2]-.02, .98, -22); stick(p[0]-.20, p[1]-.24, p[2]-.02, .42, g, -6)
for q, (dx, dz_) in enumerate(((-.20, .90), (-.25, .80), (.21, .92)) if not FILM else ()): o = ball((p[0]+dx, p[1]-.20, p[2]+dz_), .026, m('drop', '#5DB4F5', .1, coat=1.), (.8, .8, 1.35))
# clouds
wc = m('cloudw', '#FFFFFF', .6)
for (x, y, z, s) in ((-1.05, -.50, 2.32, .34), (.98, -.72, 1.94, .30), (-.62, .4, 3.02, .22)): [ball((x+dx*s, y, z+dz_*s), r*s, wc) for dx, dz_, r in ((-.62, 0, .40), (0, .16, .58), (.62, .02, .42), (.22, -.10, .46), (-.28, -.12, .42))]
# the lift beside it: a glass way with a golden cabin near the top
if not FILM:
    lx = 1.90; [cyl((lx+q*.20, -.62, 0), (lx+q*.20, -.62, 3.28), .018, g.steel, 12) for q in (-1, 1)]; [cyl((lx-.20, -.62, .18+i*.31), (lx+.20, -.62, .18+i*.31), .008, g.steel, 8) for i in range(11)]; slab((lx, -.62, 3.30), (.56, .30, .06), g.navy, r=.02); slab((lx, -.60, .02), (.62, .44, .07), g.navy, r=.02)
    cz = 2.36; gp = m('goldp', '#FFBE2E', .30, .30, coat=.8); [slab((lx+q*.215, -.70, cz+.29), (.040, .30, .58), gp, r=.012) for q in (-1, 1)]; [slab((lx, -.70, cz+q), (.46, .30, .040), gp, r=.012) for q in (.01, .57)]; slab((lx, -.56, cz+.29), (.42, .02, .54), m('cabw', '#FFF4DE', .5, emit=.35), r=.002); who('aajoba', lx-.02, -.70, cz+.03, .55, -4, pose='wave'); light('AREA', (lx, -1.3, cz+.4), 4, '#FFF0D6', .5, (R(84), 0, 0), .5)
# trees at the foot
for (x, y, s) in ((-1.86, -.55, .9), (-1.62, -.85, .7), (1.16, -1.02, .62), (-1.30, -1.10, .55), (2.34, -.30, .9)): cyl((x, y, 0), (x, y, .22*s), .024*s, g.wood, 10); ball((x, y, .40*s), .20*s, clay('leaf', '#2F8F4E', .5), (1, .9, 1.15)); ball((x+.10*s, y-.05, .30*s), .13*s, clay('leaf2', '#49AE63', .5))
bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, 0)); o = bpy.context.object; o.is_shadow_catcher = True
light('SUN', (-3, -5, 8), 2.6, '#FFF1DA', .10, at=(1.0, 0, 1.0)); light('AREA', (3.6, -4, 2.2), 90, '#CFE0FF', 3, at=(0, 0, 1.4))
el = R(9); VW = 4.95; c = Vector((.10, 0, 1.76)); dd = Vector((0, -math.cos(el), math.sin(el))); camera(tuple(c+dd*14), tuple(c), ortho=VW if W/H > VW/4.3 else VW, fit='HORIZONTAL'); shoot(OUT)
if FILM:
    import json; up = lambda y, z: y*math.sin(el)+(z-1.76)*math.cos(el); pt = lambda x, y, z: [round((x-.10)/VW+.5, 4), round(.5-up(y, z)/VW, 4)]
    json.dump({'steps': [pt(*q) for q in path], 'top': pt(0, -.10, HT), 'foot': pt(-1.10, -1.2, 0)}, open(HERE_+'/out/path.json', 'w'))
