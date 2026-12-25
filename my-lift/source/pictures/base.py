# base.py : the people, rooms and things of the big app's pictures, used here again. Nothing in ../../../new is changed.
import sys, os; HERE_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE_, '../../../new/source/pictures'))
from rooms import *; from cast import CAST
FAMILY = {
 'aaji':   dict(skin='c', top='#7E67B8', saree='#1C918A', hair='bun', old=True, glasses=True, bindi=True),
 'aajoba': dict(skin='b', top='#F7F1E4', legs='#8A6B45', hair='short', old=True, stache=True, glasses=True),
 'aai':    dict(skin='c', top='#1F7A4D', saree='#C8324A', hair='bun', bindi=True),
 'baba':   dict(skin='a', top='#2F6FB2', legs='#2B3950', hair='side', stache=True),
 'mulga':  dict(skin='c', top='#F2A900', legs='#2F6FB2', hair='short', child=True),
 'mulgi':  dict(skin='a', top='#E0577A', legs='#3B4F86', hair='long', child=True),
 'tai':    dict(skin='b', top='#D94F72', legs='#2B3950', hair='long'),
 'dada':   dict(skin='d', top='#2E9E5B', legs='#2B3950', hair='short', beard=False),
 'kaka':   dict(skin='d', top='#F4F6FA', legs='#33404F', hair='side', stache=True),
 'didi':   dict(skin='c', top='#F2711C', legs='#33404F', hair='long', glasses=True),
}
def who(n, x, y, z, s, t=0, **o): return person(x, y, z, s, turn=t, **{**FAMILY[n], **o})
def small(fn, at, s, lit=True):
    """builds something at the zero point and puts it small at its place"""
    had = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in had]; e = bpy.data.objects.new('at', None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.type == 'LIGHT': o.data.energy *= s*s*(1 if lit else 0)
        if o.parent is None: o.parent = e
    e.scale = (s, s, s); e.location = at; return e
def stick(x, y, z, h, g, lean=4): cyl((x, y, z), (x+math.sin(R(lean))*h, y, z+h), .010, g.wood, 12); tube([(x+math.sin(R(lean))*h, y, z+h), (x+math.sin(R(lean))*h+.004, y, z+h+.035), (x+math.sin(R(lean))*h-.030, y, z+h+.050), (x+math.sin(R(lean))*h-.055, y, z+h+.028)], .011, g.wood)
def steps(x0, y, z, w, n, rise, run, d, mm):
    for i in range(n): box((x0+i*run+run/2, y, z+rise*(i+.5)), (run, d, rise*(i+1) if False else rise), mm, bev=.004)
