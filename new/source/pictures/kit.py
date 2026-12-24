# Shared helpers for the AIEC pictures (Blender, Cycles on the processor).
import bpy, math, random
from mathutils import Vector
import os
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = HERE + '/letters/anek700.ttf'
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]; return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def start(w, h, spp, transparent=True, exposure=0., look='AgX - Medium High Contrast', bounces=6):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_denoising = True; c.max_bounces = bounces; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
    r = sc.render; r.resolution_x = w; r.resolution_y = h; r.film_transparent = transparent; r.threads_mode = 'FIXED'; r.threads = 4; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if transparent else 'RGB'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look; sc.view_settings.exposure = exposure; return sc
def world(sc, col, s):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = s; return w
def mat(name, col, rough=.55, metal=0., bump=0., scale=6., var=0., emit=0., coat=0., aniso=0., trans=0., ior=1.45, stretch=None):
    if isinstance(col, str): col = lin(col)
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .12; I['Anisotropic'].default_value = aniso; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior
    if emit: I['Emission Color'].default_value = (*col, 1); I['Emission Strength'].default_value = emit
    if var or bump:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs['Vector'])
        if stretch: mp.inputs['Scale'].default_value = stretch
        ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = scale; ns.inputs['Detail'].default_value = 9; ns.inputs['Roughness'].default_value = .62; l.new(mp.outputs['Vector'], ns.inputs['Vector'])
        if var:
            r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[1].position = .72; e[0].color = (*[c*(1-var) for c in col], 1); e[1].color = (*[min(1, c*(1+var*.7)) for c in col], 1); l.new(ns.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], I['Base Color'])
        if bump:
            n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = scale*5; n2.inputs['Detail'].default_value = 5; l.new(mp.outputs['Vector'], n2.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01; l.new(n2.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], I['Normal'])
    return m
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
def _new(me, m, loc=(0, 0, 0), rot=None, scale=None):
    o = bpy.data.objects.new('o', me); o.location = loc
    if rot is not None: o.rotation_euler = rot
    if scale is not None: o.scale = scale
    bpy.context.scene.collection.objects.link(o); me.materials.append(m); return o
def _mesh(v, f, sm=False):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f)
    if sm: me.polygons.foreach_set('use_smooth', [True]*len(f))
    me.update(); return me
def box(c, s, m, rot=(0, 0, 0), bev=.006, seg=2):
    x, y, z = (q/2 for q in s); v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    o = _new(_mesh(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], bool(bev)), m, c, rot)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(s)*.45); b.segments = seg; o.modifiers.new('wn', 'WEIGHTED_NORMAL')
    return o
def cyl(a, b, r, m, v=24, r2=None):
    a, b = Vector(a), Vector(b); d = b-a; h = d.length/2; r2 = r if r2 is None else r2; cs = [(math.sin(math.tau*i/v), math.cos(math.tau*i/v)) for i in range(v)]
    vs = [(x*r, y*r, -h) for x, y in cs]+[(x*r2, y*r2, h) for x, y in cs]; fs = [(i, i+v, (i+1) % v+v, (i+1) % v) for i in range(v)]+[tuple(range(v)), tuple(range(2*v-1, v-1, -1))]
    o = _new(_mesh(vs, fs, True), m, (a+b)/2, d.to_track_quat('Z', 'Y').to_euler()); e = o.modifiers.new('es', 'EDGE_SPLIT'); e.split_angle = math.radians(50); return o
_BALL = []
def ball(c, r, m, s=(1, 1, 1)):
    if not _BALL:
        n, k = 32, 18; v = [(0, 0, 1)]+[(math.sin(math.pi*j/k)*math.cos(math.tau*i/n), math.sin(math.pi*j/k)*math.sin(math.tau*i/n), math.cos(math.pi*j/k)) for j in range(1, k) for i in range(n)]+[(0, 0, -1)]
        q = lambda j, i: 1+(j-1)*n+i % n; f = [(0, q(1, i), q(1, i+1)) for i in range(n)]+[(q(j, i), q(j+1, i), q(j+1, i+1), q(j, i+1)) for j in range(1, k-1) for i in range(n)]+[(q(k-1, i), len(v)-1, q(k-1, i+1)) for i in range(n)]; _BALL.extend((v, f))
    v, f = _BALL; return _new(_mesh([(x*r, y*r, z*r) for x, y, z in v], f, True), m, c, None, s)
def ring(c, R, r, m, rot=(0, 0, 0)):
    n, k = 40, 14; v = [((R+r*math.cos(math.tau*j/k))*math.cos(math.tau*i/n), (R+r*math.cos(math.tau*j/k))*math.sin(math.tau*i/n), r*math.sin(math.tau*j/k)) for i in range(n) for j in range(k)]
    return _new(_mesh(v, [(i*k+j, (i+1) % n*k+j, (i+1) % n*k+(j+1) % k, i*k+(j+1) % k) for i in range(n) for j in range(k)], True), m, c, rot)
def text(s, c, size, m, depth=.02, rot=(math.radians(90), 0, 0), align='CENTER', bev=.004, space=1.):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.font = bpy.data.fonts.load(FONT, check_existing=True); cu.size = size; cu.extrude = depth; cu.bevel_depth = bev; cu.align_x = align; cu.space_character = space; o = bpy.data.objects.new('t', cu); o.location = c; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o
def light(kind, loc, energy, col=(1, 1, 1), size=.3, rot=None, sy=None, at=None):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = lin(col) if isinstance(col, str) else col
    if kind == 'AREA':
        d.size = size
        if sy: d.shape = 'RECTANGLE'; d.size_y = sy
    if kind in ('POINT', 'SPOT'): d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); o.location = loc
    if rot: o.rotation_euler = rot
    if at: o.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o
def camera(p, t, lens=50, ortho=None, fit='VERTICAL', shift=(0, 0), fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; o.location = p; o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = fit; c.sensor_height = 36; c.sensor_width = 36; c.lens = lens; c.shift_x, c.shift_y = shift
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus)-Vector(p)).length
    return o
def shoot(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True); print('done', path)
