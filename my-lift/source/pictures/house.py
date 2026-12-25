# house.py -- OUT W SPP : the customer's house. Ground floor, seven homes one above the other, and the roof. cut.py cuts it into strips, the app stacks as many as the customer pulls.
from base import *
a = sys.argv[sys.argv.index('--')+1:]; OUT, W, SPP = a[0], int(a[1]), int(a[2]); random.seed(3)
B = os.environ.get('POSE') == 'b'          # the same house with everybody in a second pose: the app changes between the two, so people wave
F = 8; LX, SL, RX, DP = -1.16, -.12, 1.98, 1.05; TK = .075; r90 = R(90); VW = 3.5; TOP = F+1.16; BOT = -.20; H = int(W*(TOP-BOT)/VW)
sc = start(W, H, SPP, True, .80, bounces=7); world(sc, lin('#E6EDF8'), .72); g = C(); lampm = m('lampm', (1, .82, .56), .5, emit=8)
fr = clay('frame', '#FFF6E8', .5); fr2 = clay('frame2', '#EBDCC0', .55); shw = m('shaftw', '#1F5FB4', .7); shl = m('shaftlit', (.40, .68, 1), .5, emit=1.7); fl = m('floorw', '#C99A63', .45, 0, .05, 7, .20, stretch=(1, 7, 1)); conc = clay('conc', '#C9C3B7', .85); tile = clay('tile', '#E9E2D4', .5)
WALL = ['#BFDDF2', '#F6C9A9', '#BFE3C9', '#F7DC8E', '#C9BEEC', '#F3B8B0', '#A9D6E8', '#F4D3B2']
bx = lambda c, s, mm, rot=(0, 0, 0), b=.006: box(c, s, mm, rot, b, 3)
for k in range(F+1): bx(((SL+RX)/2+.01, DP/2+.02, k), (RX-SL+.13, DP+.04, TK), fr, b=.010); bx(((SL+RX)/2+.01, -.004, k), (RX-SL+.13, .020, .018), g.gold, b=.003)
bx(((LX+SL)/2, DP/2, F+.66), (SL-LX+.20, DP+.08, TK), fr, b=.010); bx((LX-.035, DP/2, F/2+.31), (.07, DP+.04, F+.64), fr, b=.010); bx((RX+.035, DP/2, F/2), (.07, DP+.04, F+TK), fr, b=.010)
box(((LX+SL)/2, DP+.03, F/2+.33), (SL-LX+.1, .06, F+.66), shw, bev=0)
for k in range(F):
    wm = clay('w%d' % k, WALL[k], .8, coat=0); z = k+TK/2
    if k: box(((SL+RX)/2, DP+.03, k+.5), (RX-SL, .06, 1-TK), wm, bev=0)
    else: box(((SL+RX)/2, DP+.05, k+.5), (RX-SL, .02, 1-TK), m('skyw%d' % k, WALL[k], .9, emit=.45), bev=0)
    box((RX-.004, DP/2, k+.5), (.008, DP, 1-TK), wm, bev=0); box(((SL+RX)/2, DP/2, z+.006), (RX-SL, DP, .012), fl if k else tile, bev=0)
    for y, s in ((.13, .26), (.92, .26)): box((SL, y, k+.5), (.06, s, 1-TK), fr if y < .5 else wm, bev=.004)
    box((SL, .5, k+.90), (.06, .60, .17), fr, bev=.004); box((SL-.02, .5, k+.40), (.018, .54, .74), g.steel, bev=.004)
    if k: box(((SL+RX)/2, DP-.008, z+.035), (RX-SL, .02, .055), fr2, bev=.004)
    box(((SL+RX)/2, .62, k+1-TK/2-.012), (RX-SL-.7, .10, .016), lampm, bev=.004); light('AREA', ((SL+RX)/2, .50, k+1-TK/2-.03), 9.5, '#FFE6C0', 1.6, (0, 0, 0), .55)
for x in (LX+.10, SL-.10): box((x, .80, F/2+.3), (.030, .05, F+.6), g.steel, bev=.002)
for k in range(F*2):
    for x in (LX+.05, SL-.05): box((x, .84, .25+k*.5), (.09, .05, .035), g.steeld, bev=.002)
[box((x, .99, F/2+.3), (.014, .02, F+.5), shl, bev=0) for x in (LX+.012, SL-.045)]; [box(((LX+SL)/2, 1.0, k+.5), (.80, .012, .010), shl, bev=0) for k in range(F)]
for k in range(F): light('AREA', ((LX+SL)/2, -.5, k+.5), 3.4, '#CFE0FF', .6, (r90, 0, 0), .8)
TA = things_at; Z = lambda k: k+TK/2+.012; YB = DP
def tab(x, y, z, r, h): cyl((x, y, z), (x, y, z+.012), r*.55, g.navy, 40); cyl((x, y, z), (x, y, z+h), .020, g.navy, 20); cyl((x, y, z+h), (x, y, z+h+.022), r, g.wood, 56)
def win(x, z, w, h, c='#A9DDFB'): slab((x, YB-.012, z), (w, .02, h), g.white, r=.004); slab((x, YB-.024, z), (w-.05, .01, h-.05), m('sky'+c, c, .4, emit=.75), r=.001); slab((x, YB-.032, z), (.016, .012, h-.03), g.white, r=.002); slab((x, YB-.032, z), (w-.03, .012, .016), g.white, r=.002)
def curtain2(x, z, w, h, mm): [slab((x+q*(w/2+.02)+i*.026*-q, YB-.05, z), (.034, .034, h), mm, r=.014) for q in (-1, 1) for i in range(3)]; cyl((x-w/2-.07, YB-.05, z+h/2+.02), (x+w/2+.07, YB-.05, z+h/2+.02), .010, g.gold, 12)
# 0 the ground floor: pillars, the scooter, the steps, grandfather with his stick waits for the lift
z = Z(0); [box((x, .92, z+.45), (.10, .10, .92), conc, bev=.006) for x in (.42, 1.90)]; [box((1.06+i*.20, 1.00, z+.20), (.05, .03, .40), g.navy, bev=.004) for i in range(4)]; box((1.36, 1.00, z+.40), (.76, .035, .035), g.navy, bev=.004); box((1.36, 1.00, z+.08), (.76, .035, .03), g.navy, bev=.004)
[ball((.62+i*.19, .97, z+.10+.02*(i % 2)), .085, clay('leaf', '#2F8F4E', .5), (1, .8, .9)) for i in range(3)]; TA('scooter', (1.34, .42, z), .60, g); who('aajoba', .34, .40, z, .74, 8, pose='wave' if B else 'down'); stick(.485, .28, z, .30, g); small(lambda: plant(0, 0, g, 1.0, g.red), (1.80, .30, z), .50); slab((.74, .30, z+.055), (.13, .09, .11), clay('bagg', '#3E8F5A', .6), r=.02); [ball((.71+i*.03, .30, z+.125), .024, g.org if i % 2 else g.red) for i in range(3)]
# 1 the living room: grandmother, sofa, lamp, tea
z = Z(1); small(lambda: sofa(0, 0, g, 1.05, g.teal), (.62, .70, z), .80); small(lambda: lamp(0, 0, g, 1.02), (.05, .84, z), .70); win(1.30, z+.56, .46, .40); curtain2(1.30, z+.55, .46, .46, g.org); small(lambda: pic(0, 0, 0, .46, .32, g, g.sky), (.62, .985, z+.64), .86); tab(.70, .30, z, .16, .16); TA('tea', (.70, .28, z+.185), .10, g); who('aaji', 1.16, .42, z, .74, -8, pose='wave' if B else 'down'); small(lambda: plant(0, 0, g, 1.15, g.navy), (1.78, .76, z), .56); slab((.72, .42, z+.006), (1.05, .48, .010), clay('rug', '#D94F72', .8), r=.004)
# 2 the kitchen: shelf with tins, stove, mother
z = Z(2); slab((.56, .82, z+.17), (1.12, .36, .34), g.cream, r=.012); slab((.56, .80, z+.352), (1.16, .42, .030), g.navyd, r=.008); [slab((.14+i*.28, .632, z+.17), (.25, .012, .28), g.white, r=.006) for i in range(4)]; [slab((.14+i*.28, .622, z+.27), (.09, .012, .014), g.gold, r=.003) for i in range(4)]
slab((.62, .92, z+.66), (1.05, .20, .022), g.wood, r=.005); [cyl((.20+i*.14, .90, z+.672), (.20+i*.14, .90, z+.672+h), .050, g.steel, 32) for i, h in enumerate((.13, .16, .11, .15, .13, .10))]; cyl((.40, .74, z+.37), (.40, .74, z+.375), .075, g.dark, 32); lathe([(0, 0), (.065, 0), (.078, .07), (.072, .075), (0, .075)], g.steel, (.40, .74, z+.378)); cyl((.70, .76, z+.37), (.70, .76, z+.47), .048, g.red, 32); lathe([(0, 0), (.030, 0), (.045, .03), (0, .06)], g.yel, (.92, .74, z+.37)); slab((1.42, .86, z+.36), (.34, .30, .72), g.sky, r=.03); slab((1.42, .702, z+.36), (.30, .012, .012), g.white, r=.002); [slab((1.31, .695, z+q), (.016, .02, .10), g.steel, r=.004) for q in (.26, .50)]; who('aai', 1.06, .38, z, .75, -6, pose='wave' if B else 'hold'); TA('tea', (1.06, .265, z+.335), .085, g) if not B else None; small(lambda: plant(0, 0, g, 1.0, g.yel), (1.80, .60, z), .50)
# 3 the children's room: desk, books, a globe, two children
z = Z(3); small(lambda: desk(0, 0, 1.10, .44, g, None, g.red), (.56, .72, z), .72); small(lambda: laptop(0, 0, 0, g, 4, 1.1), (.44, .70, z+.327), .80); small(lambda: shelf(0, 0, 0, .74, g, seed=9), (.50, .96, z+.60), .86); TA('book', (.78, .66, z+.327), .14, g); win(1.34, z+.58, .44, .38, '#C9E8FF'); who('mulgi', 1.02, .40, z, .56, 6, pose='down' if B else 'wave'); who('mulga', 1.46, .36, z, .53, -10, pose='wave' if B else 'down'); TA('star', (1.74, .985, z+.70), .16, g); slab((1.24, .40, z+.006), (.86, .44, .010), clay('rug2', '#2F76C4', .8), r=.004); ball((1.76, .34, z+.075), .068, g.red); small(lambda: plant(0, 0, g, 1.0, g.white), (1.82, .78, z), .46)
# 4 the bedroom: bed, lamp, moon in the window
z = Z(4); slab((.62, .70, z+.12), (1.06, .52, .13), g.wood, r=.02); slab((.62, .68, z+.215), (1.02, .50, .11), g.white, r=.045, seg=6); slab((.78, .67, z+.245), (.72, .52, .09), g.blue, r=.04, seg=6); slab((.20, .72, z+.300), (.20, .32, .075), g.cream, (0, -10, 0), .035, 6); slab((.07, .74, z+.30), (.05, .54, .44), g.wood, r=.02); win(.72, z+.68, .50, .30, '#1D4C8C'); TA('moon', (.80, YB-.045, z+.60), .15, g); tab(1.32, .82, z, .10, .24); small(lambda: lamp(0, 0, g, .34), (1.32, .82, z+.262), .55); who('baba', 1.60, .42, z, .77, -10, pose='wave' if B else 'down'); small(lambda: clock(0, 0, 0, g, .12), (1.36, .99, z+.72), .80); slab((.86, .34, z+.006), (.90, .30, .010), clay('rug3', '#F6AE16', .8), r=.004)
# 5 work at home: two screens, a young woman
z = Z(5); small(lambda: desk(0, 0, 1.20, .46, g), (.60, .72, z), .76); small(lambda: monitor(0, 0, 0, g, .40, .24, 6), (.44, .74, z+.345), .80); small(lambda: laptop(0, 0, 0, g, -8, 1.0), (.82, .68, z+.345), .78); small(lambda: shelf(0, 0, 0, .62, g, seed=4), (.66, .96, z+.76), .80); who('didi', 1.28, .42, z, .75, -10, pose='wave' if B else 'phone', prop=None if B else 'tea'); win(1.44, z+.62, .36, .34, '#BDE4FF'); small(lambda: plant(0, 0, g, 1.3, g.teal), (1.80, .74, z), .56)
# 6 guests: a small table with food, two friends
z = Z(6); tab(.88, .50, z, .27, .26); TA('tea', (.78, .44, z+.285), .10, g); TA('tea', (.98, .46, z+.285), .10, g); lathe([(0, 0), (.05, 0), (.085, .035), (.080, .038), (0, .02)], g.white, (.88, .56, z+.285)); [ball((.86+i*.03, .56+.02*(i % 2), z+.33), .022, g.yel if i % 2 else g.org) for i in range(3)]; who('tai', .40, .46, z, .75, 14, pose='wave' if B else 'down'); who('dada', 1.40, .46, z, .78, -14, pose='namaste' if B else 'down'); win(.88, z+.62, .60, .34, '#CDEBFF'); curtain2(.88, z+.60, .60, .44, g.teal); small(lambda: plant(0, 0, g, 1.1, g.red), (1.80, .78, z), .54); small(lambda: lamp(0, 0, g, 1.0), (.05, .86, z), .66)
# 7 music and plants: the home under the roof
z = Z(7); small(lambda: sofa(0, 0, g, .95, g.red), (.60, .72, z), .80); win(1.34, z+.56, .52, .42, '#FFD9A8'); [small(lambda: plant(0, 0, g, 1.0, pm), (x, y, z), s) for x, y, s, pm in ((.04, .84, .56, g.yel), (1.82, .76, .60, g.navy))]; who('kaka', 1.20, .42, z, .77, -6, pose='hip' if B else 'down'); who('mulgi', .86, .30, z, .50, 6, pose='wave' if B else 'down'); small(lambda: pic(0, 0, 0, .56, .32, g, g.teal), (.60, .985, z+.66), .86); slab((.90, .36, z+.006), (1.00, .40, .010), clay('rug4', '#7657B0', .8), r=.004)
# the roof: a railing, the water tank, clothes on a line, plants, the sun panel, the machine over the shaft
z = F+TK/2; box((RX-.32, .66, z+.05), (.50, .50, .10), conc); lathe([(0, 0), (.19, 0), (.20, .02), (.20, .33), (.185, .37), (.07, .42), (.07, .45), (0, .45)], g.dark, (RX-.32, .66, z+.10)); [ring((RX-.32, .66, z+.16+i*.085), .20, .010, g.dark) for i in range(4)]
for y in (.03, 1.0): box(((SL+RX)/2+.03, y, z+.26), (RX-SL-.04, .024, .024), g.white, bev=.006); [box((SL+.12+i*.2215, y, z+.13), (.018, .018, .26), g.white, bev=.004) for i in range(10)]
[cyl((x, .55, z), (x, .55, z+.62), .012, g.steeld, 12) for x in (.18, 1.20)]; cyl((.18, .55, z+.60), (1.20, .55, z+.60), .005, g.white, 8); [slab((.32+i*.19, .55, z+.60-h/2), (.15, .012, h), mm, (0, 0, 3*(-1)**i), .004) for i, (h, mm) in enumerate(((.24, g.red), (.30, g.yel), (.22, g.white), (.28, g.teal), (.20, g.pink)))]
small(lambda: plant(0, 0, g, 1.0, g.red), (.10, .26, z), .52); small(lambda: plant(0, 0, g, .8, g.yel, False), (1.34, .24, z), .56)
mz = F+.66+TK/2; box(((LX+SL)/2, .5, mz+.03), (.62, .30, .05), g.steeld); cyl(((LX+SL)/2-.02, .34, mz+.20), ((LX+SL)/2-.02, .44, mz+.20), .145, g.gold, 48); cyl(((LX+SL)/2-.02, .44, mz+.20), ((LX+SL)/2-.02, .78, mz+.20), .115, g.navy, 40); box(((LX+SL)/2+.22, .55, mz+.13), (.14, .20, .20), g.blue, bev=.02)
box(((LX+RX)/2, DP/2-.05, -.10), (RX-LX+.36, DP+.30, .13), conc, bev=.02)
# the same light on every floor, so any strip fits on any other
light('SUN', (0, -5, 9), 2.1, '#FFF1DA', .12, at=(1.6, 0, 6.2)); light('SUN', (4, -5, 2), .55, '#D6E4FF', .3, at=(0, 0, 1.2))
cxm = (LX+RX)/2; camera((cxm, -15, (TOP+BOT)/2), (cxm, 0, (TOP+BOT)/2), ortho=max(VW, TOP-BOT), fit='VERTICAL' if TOP-BOT > VW else 'HORIZONTAL')
print('size', W, H, 'objects', len(bpy.data.objects), flush=True); shoot(OUT)
