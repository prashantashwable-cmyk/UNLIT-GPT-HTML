# cabins.py KIND OUT W H SPP : the three cabins again, brighter and seen as a whole: painted steel, stainless steel, premium
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from kit import *
a = sys.argv[sys.argv.index('--')+1:]; KIND, OUT = a[0], a[1]; W, H, SPP = int(a[2]), int(a[3]), int(a[4])
sc = start(W, H, SPP, False, .42 if KIND == 'good' else .50 if KIND == 'better' else .62, look='AgX - Medium High Contrast', bounces=9); world(sc, lin('#C8D4E4'), .18)
brushed = mat('brushed', '#C5C9CD', .30, 1., .10, 3, .10, aniso=.6, stretch=(1, 1, 60)); brushh = mat('brushh', '#B9BEC4', .26, 1., .08, 3, .08, stretch=(60, 1, 1)); mirror = mat('mirror', '#E8ECEF', .02, 1.); brass = mat('brass', '#F0B53A', .24, 1.); ivory = mat('ivory', '#EFE6D2', .38, 0, .02, 30, 0, coat=.25); ivory2 = mat('ivory2', '#5E9BD6', .38, 0, .02, 30, 0, coat=.25); black = mat('black', '#121417', .35); wall = mat('wall', '#EBDCC0', .8, 0, .05, 12, .03); lob = mat('lob', '#D8CBB4', .18, 0, .02, 3, .10, coat=.5)
walnut = mat('walnut', '#8A4F28', .32, 0, .05, 3.2, .42, coat=.5, stretch=(1.2, 1.2, .16)); pvc = mat('pvc', '#7F93A8', .5, 0, .05, 60, .12); gran = mat('gran', '#4A4B4F', .14, 0, 0, 70, .55, coat=.6); marble = mat('marble', '#EAE4DA', .08, 0, 0, 2.2, .16, coat=.8)
led = mat('led', (1, .95, .86), .5, emit=9); ledw = mat('ledw', (1, .80, .50), .5, emit=6); btn = mat('btn', (1, .62, .15), .4, emit=5); disp = mat('disp', (.02, .03, .05), .15); digit = mat('digit', (1, .50, .06), .4, emit=9); redl = mat('redl', (1, .08, .05), .4, emit=5); greenl = mat('greenl', (.15, 1, .45), .4, emit=5)
CW, CD, CH = 1.12, 1.35, 2.22; good, best = KIND == 'good', KIND == 'best'
side = ivory if good else (walnut if best else brushed); fl = pvc if good else (marble if best else gran); trim = brushh if not best else brass
box((0, CD/2, -.02), (CW, CD, .04), fl, bev=0); box((0, CD/2, CH+.02), (CW, CD, .04), wall if not best else brushh, bev=0)
# back wall: three panels
for i in range(3):
    x = (i-1)*CW/3
    if best and i == 1: box((x, CD-.012, 1.52), (CW/3-.02, .012, 1.30), mirror, bev=.002); box((x, CD-.010, .46), (CW/3-.012, .02, .74), walnut, bev=.004); [box((x+s*(CW/6-.008), CD-.02, CH/2+.02), (.010, .012, CH-.16), brass, bev=.002) for s in (-1, 1)]
    else: box((x, CD-.008, CH/2+.03), (CW/3-.010, .022, CH-.16), (ivory if i != 1 else ivory2) if good else side, bev=.005)
box((0, CD+.02, CH/2), (CW, .03, CH), black, bev=0)
for s in (-1, 1):
    box((s*(CW/2+.02), CD/2, CH/2), (.03, CD, CH), black, bev=0)
    for i in range(3): box((s*(CW/2-.006), (i+.5)*CD/3, CH/2+.03), (.022, CD/3-.010, CH-.16), side, bev=.005)
    if best: [box((s*(CW/2-.020), i*CD/3, CH/2+.02), (.010, .010, CH-.16), brass, bev=.002) for i in (1, 2)]
for zz, hh in ((.045, .09),): box((0, CD-.022, zz), (CW, .012, hh), brushh if not best else brass, bev=.002); [box((s*(CW/2-.022), CD/2, zz), (.012, CD, hh), brushh if not best else brass, bev=.002) for s in (-1, 1)]
# handrail
if not good or True:
    hz = .92; cyl((-CW/2+.13, CD-.075, hz), (CW/2-.13, CD-.075, hz), .017, trim)
    for x in (-CW/2+.16, CW/2-.16): cyl((x, CD-.075, hz), (x, CD-.02, hz), .010, trim)
    if not good:
        for s in (-1,): cyl((s*(CW/2-.075), .30, hz), (s*(CW/2-.075), CD-.17, hz), .017, trim); [cyl((s*(CW/2-.075), y, hz), (s*(CW/2-.02), y, hz), .010, trim) for y in (.36, CD-.23)]
# ceiling lights
if good:
    for x in (-.26, .26): box((x, .70, CH-.012), (.16, .82, .014), led, bev=.004); light('AREA', (x, .70, CH-.04), 13, '#FFF6EA', .16, (0, 0, 0), .8)
elif not best:
    box((0, .70, CH-.028), (.86, 1.02, .02), brushh, bev=.006)
    for x in (-.28, 0, .28):
        for y in (.38, .70, 1.02): cyl((x, y, CH-.046), (x, y, CH-.036), .038, led, 28)
    light('AREA', (0, .70, CH-.07), 27, '#FFF4E6', .8, (0, 0, 0), .9)
    ledb = mat('ledb', (.30, .62, 1), .5, emit=5.); [box((s*(CW/2-.030), CD-.030, CH/2+.02), (.012, .012, CH-.20), ledb, bev=.003) for s in (-1, 1)]; box((0, CD-.030, CH-.05), (CW-.06, .012, .012), ledb, bev=.003)
else:
    box((0, .70, CH-.050), (.80, .96, .03), brushh, bev=.01); box((0, .70, CH-.024), (.90, 1.06, .012), ledw, bev=0)
    random.seed(8)
    for i in range(46): x, y = random.uniform(-.36, .36), random.uniform(.26, 1.14); cyl((x, y, CH-.069), (x, y, CH-.064), random.choice((.005, .007, .011)), led, 12)
    light('AREA', (0, .70, CH-.09), 31, '#FFE7C6', .75, (0, 0, 0), .9)
    [box((s*(CW/2-.034), CD-.034, CH/2+.02), (.012, .012, CH-.20), ledw, bev=.003) for s in (-1, 1)]
# car operating panel on the right wall
px = CW/2-.028; box((px, .40, 1.28), (.016, .235, 1.30), brushh if not best else mat('blackglass', '#0C0F14', .06, 0, coat=1), bev=.004); box((px-.010, .40, 1.76), (.008, .165, .20), disp, bev=.003); text('5', (px-.016, .40, 1.705), .16, digit, .001, (math.radians(90), 0, math.radians(-90)), bev=0)
for i in range(3):
    for j in range(2): y = .355+j*.09; z = 1.12+i*.13; cyl((px-.006, y, z), (px-.018, y, z), .029, brushed, 28); ring((px-.018, y, z), .029, .0035, btn if (i, j) == (2, 0) else (brass if best else brushh), (0, math.radians(90), 0))
for y, m in ((.355, greenl), (.445, redl)): cyl((px-.006, y, .95), (px-.017, y, .95), .024, brushed, 24); cyl((px-.017, y, .95), (px-.019, y, .95), .010, m, 16)
# landing: door frame, wall, open door edges, sill, light curtain
OW = .90; OH = 2.08; jamb = brushed if not best else brass
for s in (-1, 1):
    box((s*(OW/2+.055), -.10, OH/2), (.11, .16, OH), jamb, bev=.006); box((s*(OW/2+.11+.9), -.09, 1.5), (1.8, .12, 3.2), wall, bev=0); box((s*(OW/2-.012), -.02, OH/2), (.035, .035, OH), brushh, bev=.003)
    box((s*(CW/2+.0), .03, CH/2), (.13, .04, CH), brushed, bev=.004)
    if not good: box((s*(OW/2-.034), -.022, 1.0), (.010, .026, 1.84), black, bev=.002); [box((s*(OW/2-.040), -.022, .16+i*.12), (.003, .008, .010), redl, bev=0) for i in range(15)]
box((0, -.10, OH+.055), (OW+.22, .16, .11), jamb, bev=.006); box((0, -.09, OH+.11+.5), (OW+.22, .12, 1.0), wall, bev=0); box((0, .02, OH+.08), (CW, .05, .16), brushh, bev=0); box((0, -.05, -.012), (OW+.1, .16, .03), brushh, bev=.002)
box((0, -2.2, -.03), (5, 4.4, .04), lob, bev=0)
glow = mat('glow', (1, .90, .74), .6, emit=.55); box((0, -4.3, 1.5), (5, .05, 3.2), glow, bev=0); box((0, -4.25, .5), (5, .04, 1.0), walnut, bev=0)
# what the mirror and the steel show: a warm hall with a window, a plant and a lamp
skyw = mat('skyw', '#8CC8F6', .5, emit=1.1); box((-.62, -4.24, 1.72), (.86, .04, 1.10), skyw, bev=0); [box((-.62+dx, -4.21, 1.72), (.035, .03, 1.16), brass, bev=0) for dx in (-.44, 0, .44)]; [box((-.62, -4.21, 1.72+dz), (.92, .03, .035), brass, bev=0) for dz in (-.56, .1, .56)]
leafg = mat('leafg', '#2F9A52', .45); stemg = mat('stemg', '#2C7F47', .5); potm = mat('potm', '#1F4F96', .35, coat=.4)
cyl((.40, -3.85, .45), (.40, -3.85, .92), .19, potm, 28, .24)
for q in range(11):
    an = q*2.4; rr = .10+.026*q; top = (.40+math.cos(an)*rr, -3.85+math.sin(an)*rr*.7, 1.16+(q*37 % 11)*.052); cyl((.40, -3.85, .90), top, .009, stemg, 8); ball(top, .085, leafg, (.78, .30, 1.25))
for sx in (-1, 1): box((sx*2.3, -2.2, 1.5), (.05, 4.2, 3.2), wall, bev=0)
box((0, -2.2, 3.05), (5, 4.4, .05), wall, bev=0)
for yy in (-3.2, -1.9): box((0, yy, 3.0), (2.6, .16, .02), led, bev=0)
light('AREA', (0, -1.6, 2.9), 26, '#FFEBD2', 1.6, (math.radians(18), 0, 0), .8)
# slats of light wood on both sides, as in the entrance hall
slt = mat('slt', '#DDA562', .5, 0, .04, 3.2, .20, stretch=(1.2, 1.2, .16)); x = OW/2+.11+.05
while x < 1.5: [box((q*x, -.165, 1.05), (.030, .03, 2.28), slt, bev=.006) for q in (-1, 1)]; x += .060
# the frame of the door has a level sign and a call button
lb = text('5', (0, -.186, OH+.018), .085, digit, .001, bev=0); box((0, -.183, OH+.052), (.26, .006, .078), disp, bev=.003)
box((OW/2+.30, -.186, 1.12), (.12, .016, .32), brushed, bev=.006); [ring((OW/2+.30, -.197, 1.12+d), .026, .0045, btn, (math.radians(90), 0, 0)) for d in (.055, -.055)]
light('AREA', (-1.2, -2.4, 2.6), 22, '#FFF0DC', 1.2, (math.radians(48), 0, math.radians(-22)), .8)
D = 2.30; camera((-.12, -D, 1.42), (.020, .9, 1.17), lens=36*D/2.08)
import os
if os.environ.get('CROP'):
    x0, y0, x1, y1 = [float(v) for v in os.environ['CROP'].split(',')]; r = bpy.context.scene.render; r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0/W, x1/W, 1-y1/H, 1-y0/H
shoot(OUT)
