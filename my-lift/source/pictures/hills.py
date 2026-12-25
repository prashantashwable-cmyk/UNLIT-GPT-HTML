# hills.py -- OUT W H SPP : what stands behind the house: hills, trees and small houses on a clear sky (the app draws the sky)
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, H, SPP = a[0], int(a[1]), int(a[2]), int(a[3]); random.seed(4)
sc = start(W, H, SPP, True, .62, bounces=5); world(sc, lin('#DCE9FA'), .85); g = C(); VW = 6.4
far = clay('far', '#8FB8D9', .9, coat=0); mid = clay('mid', '#7DB79A', .9, coat=0); near = clay('near', '#6DB36B', .85, coat=0); front_ = clay('front_', '#86C46C', .85, coat=0)
for x, z, r, s in ((-2.3, -.35, 1.25, 1.9), (.1, -.55, 1.45, 1.7), (2.5, -.45, 1.3, 1.8)): ball((x, 6, z), r, far, (s, .3, 1))
for x, z, r, s in ((-2.9, -.55, 1.05, 1.9), (-.7, -.70, 1.1, 1.8), (1.4, -.62, 1.0, 1.9), (3.1, -.50, 1.1, 1.5)): ball((x, 4, z), r, mid, (s, .3, 1))
for x, z, r, s in ((-2.2, -.92, 1.05, 2.3), (.7, -.98, 1.1, 2.4), (2.9, -.90, 1.0, 1.9)): ball((x, 2, z), r, near, (s, .4, 1))
box((0, 0, -.45), (9, 2.4, .9), front_, bev=.05)
def tree(x, y, s, c='leaf'): z = .0; cyl((x, y, z), (x, y, z+.20*s), .022*s, g.wood, 10); ball((x, y, z+.38*s), .19*s, clay('leaf', '#2F8F4E', .5), (1, .9, 1.15)); ball((x+.10*s, y-.05, z+.28*s), .12*s, clay('leaf2', '#49AE63', .5)); ball((x-.10*s, y-.03, z+.30*s), .11*s, clay('leaf2', '#49AE63', .5))
for x, y, s in ((-3.0, .3, 1.0), (-2.62, -.2, .8), (-1.95, .5, .75), (3.02, .2, 1.05), (2.62, -.3, .8), (2.1, .6, .7), (-1.2, .8, .6), (1.3, .8, .6)): tree(x, y, s)
def hut(x, y, w, h, wallc, roofc): slab((x, y, h/2), (w, .3, h), clay('hw'+wallc, wallc, .6), r=.012); plate([(x-w*.62, h), (x+w*.62, h), (x, h+w*.44)], .40, clay('hr'+roofc, roofc, .5), y, bev=.01); slab((x, y-.155, h*.36), (w*.24, .02, h*.62), g.navy, r=.006); [slab((x+q*w*.30, y-.155, h*.55), (w*.18, .02, h*.28), g.glow, r=.004) for q in (-1, 1)]
hut(-2.28, .6, .50, .34, '#FFF1DB', '#DB5A3C'); hut(2.40, .9, .46, .32, '#FBE0C8', '#C24A32'); hut(-3.2, .9, .44, .30, '#E8F1FA', '#2F76C4')
light('SUN', (-3, -5, 8), 2.5, '#FFF1DA', .10, at=(1.0, 0, 1.0))
vh = VW*H/W; el = R(4); c = Vector((0, 0, vh/2-.42)); dd = Vector((0, -math.cos(el), math.sin(el))); camera(tuple(c+dd*20), tuple(c), ortho=VW, fit='HORIZONTAL'); shoot(OUT)
