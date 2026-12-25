# tower.py -- OUT W SPP : a glass lift to stand on the photo of a real building. Seen level, a little from the side, so the app can stack as many floors as the building has.
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, SPP = a[0], int(a[1]), int(a[2]); random.seed(3)
TT, TB, VW = 4.62, -.30, 1.06; H = int(W*(TT-TB)/VW); sc = start(W, H, SPP, True, .55, bounces=8); sc.cycles.transparent_max_bounces = 24; world(sc, lin('#E6EDF8'), .75); g = C()
S = .60; h = S/2; NF = 4; fr = m('frame', '#2B3542', .34, .75, coat=.5); fr2 = m('frame2', '#5C6B7C', .30, .85, coat=.4); gold = m('goldp', '#FFBE2E', .30, .30, coat=.8); wh = m('cabw', '#FFF8EC', .5); cl = m('carlit', (1, .90, .70), .5, emit=7); conc = clay('conc', '#BDB8AE', .85)
def glass(name, col, k, em=0.):
    """clear enough to see the wall behind it: k is how much of the wall it covers"""
    mt = bpy.data.materials.new(name); mt.use_nodes = True; n = mt.node_tree; n.nodes.clear(); o = n.nodes.new('ShaderNodeOutputMaterial'); mix = n.nodes.new('ShaderNodeMixShader'); t = n.nodes.new('ShaderNodeBsdfTransparent'); p = n.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = (*lin(col)[:3], 1); p.inputs['Roughness'].default_value = .08
    if em: p.inputs['Emission Color'].default_value = (*lin(col)[:3], 1); p.inputs['Emission Strength'].default_value = em
    mix.inputs[0].default_value = k; n.links.new(t.outputs[0], mix.inputs[1]); n.links.new(p.outputs[0], mix.inputs[2]); n.links.new(mix.outputs[0], o.inputs[0]); return mt
gl = glass('gl', '#9CCBEE', .15, .30); gb = glass('gb', '#7FB2DA', .30, .10); st = glass('st', '#FFFFFF', .17, 1.0)
def quad(p, mm):
    me = bpy.data.meshes.new('q'); me.from_pydata(p, [], [tuple(range(len(p)))]); me.update(); o = bpy.data.objects.new('q', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mm); return o
top = NF; bev = .008
for x in (-h, h):
    for y in (-h, h): box((x, y, top/2), (.050, .050, top), fr, bev=bev, seg=3)
for k in range(NF+1):
    for y in (-h, h): box((0, y, k), (S, .046, .060), fr, bev=bev, seg=3)
    for x in (-h, h): box((x, 0, k), (.046, S, .060), fr, bev=bev, seg=3)
    box((0, 0, k-.004), (S-.04, S-.04, .012), gb, bev=0)
for k in range(NF):
    for y in (-h,): box((0, y, k+.5), (S, .020, .022), fr2, bev=.003)
    for x in (-h, h): box((x, 0, k+.5), (.020, S, .022), fr2, bev=.003)
    quad([(-h, -h, k), (h, -h, k), (h, -h, k+1), (-h, -h, k+1)], gl); quad([(h, -h, k), (h, h, k), (h, h, k+1), (h, -h, k+1)], gb)
    y = -h-.004; quad([(-.20, y, k+.10), (-.06, y, k+.10), (.18, y, k+.93), (.04, y, k+.93)], st); quad([(.00, y, k+.10), (.035, y, k+.10), (.245, y, k+.86), (.210, y, k+.86)], st)
[box((x, .16, top/2), (.026, .040, top), fr2, bev=.002) for x in (-h+.05, h-.05)]; [cyl((-.045+i*.03, .02, 2.86), (-.045+i*.03, .02, top+.10), .0055, fr2, 8) for i in range(4)]
# the cabin with the family, on the third level
cz = 2.05; cw, cd, ch = .47, .40, .74
box((0, 0, cz+.015), (cw, cd, .03), m('cabf', '#D8B98A', .4)); box((0, 0, cz+ch), (cw, cd, .05), gold, bev=.012, seg=3); box((0, 0, cz+ch-.034), (cw-.1, cd-.1, .012), cl, bev=0); box((0, cd/2-.008, cz+ch/2), (cw-.02, .012, ch-.05), wh, bev=0); box((-cw/2+.008, 0, cz+ch/2), (.012, cd-.02, ch-.05), wh, bev=0)
for x in (-cw/2, cw/2):
    for y in (-cd/2, cd/2): box((x, y, cz+ch/2), (.034, .034, ch), gold, bev=.010, seg=3)
box((0, 0, cz), (cw+.03, cd+.03, .040), gold, bev=.010, seg=3); box((0, 0, cz+ch+.05), (.24, .08, .05), g.steel)
light('AREA', (0, 0, cz+ch-.05), 3.0, '#FFE9C8', .35, (0, 0, 0), .3); light('AREA', (.25, -.55, cz+.5), 4.2, '#FFF0DA', .4, (R(84), 0, R(24)), .4)
who('aajoba', -.10, .04, cz+.032, .62, 16); who('aaji', .115, .02, cz+.032, .60, 6); who('mulgi', .02, -.10, cz+.032, .42, 14, pose='wave')
# the entrance: two steps, a roof over the door, plants
for i in range(2): box((0, -h-.10-.07*(1-i), -.055+i*.05-.02), (S+.10, .26, .05), conc, bev=.006)
box((0, 0, -.13), (S+.24, S+.24, .20), conc, bev=.012); quad([(-.17, -h-.010, .03), (.17, -h-.010, .03), (.17, -h-.010, .80), (-.17, -h-.010, .80)], glass('dr', '#DFF0FC', .45, .35)); [box((x, -h-.012, .415), (.026, .026, .79), g.steel, bev=.004) for x in (-.18, 0, .18)]; box((0, -h-.012, .815), (.39, .030, .030), g.steel, bev=.004); box((0, -h-.09, .885), (.50, .22, .022), gold, bev=.006); box((.245, -h-.02, .42), (.045, .020, .10), g.steel, bev=.006); cyl((.245, -h-.028, .435), (.245, -h-.036, .435), .010, m('btn', (1, .75, .2), .4, emit=6), 20)
small(lambda: plant(0, 0, g, 1.0, g.navy), (-.36, -.40, -.03), .40)
# the top: roof plate and the machine's hood
box((0, 0, top+.05), (S+.14, S+.14, .045), fr, bev=.012, seg=3); box((0, 0, top+.19), (S-.10, S-.10, .24), wh, bev=.02, seg=3); box((0, 0, top+.33), (S-.02, S-.02, .035), gold, bev=.010, seg=3); [box((-.12+i*.06, -h+.045, top+.19), (.030, .012, .12), fr2, bev=.002) for i in range(5)]
light('SUN', (-4, -6, 8), 2.4, '#FFF1DA', .12, at=(0, 0, 2)); light('SUN', (6, -5, 3), .7, '#D6E4FF', .3, at=(0, 0, 2))
az = R(27); camera((math.sin(az)*15+.02, -math.cos(az)*15, (TT+TB)/2), (.02, 0, (TT+TB)/2), ortho=TT-TB, fit='VERTICAL'); shoot(OUT)
