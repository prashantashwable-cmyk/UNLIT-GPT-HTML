# things.py -- name:out ... : one object of the lift trade, on a clear ground, always seen from the same side in the same light
from kit3 import *
import bpy, kit
LAT, DEV = HERE + '/letters/lat800x.ttf', HERE + '/letters/dev800x.ttf'
R = math.radians
def C():  # the palette
    g = lambda: None
    g.navy = clay('navy', '#173B6B', .42, ); g.navyd = clay('navyd', '#0E2748', .45); g.blue = clay('blue', '#2F76C4', .42); g.sky = clay('sky', '#9CC9F2', .45); g.red = clay('red', '#DB3A2B', .38, coat=.35); g.org = clay('org', '#F2711C', .42); g.yel = clay('yel', '#F6AE16', .36, coat=.4); g.green = clay('green', '#2E9E5B', .42); g.cream = clay('cream', '#FBF1DF', .5); g.white = clay('white', '#FDFDFB', .42); g.wood = clay('wood', '#B98048', .55); g.card = clay('cardb', '#CF9C5E', .65); g.pink = clay('pink', '#D94F72', .42); g.teal = clay('teal', '#1C918A', .42); g.vio = clay('vio', '#7657B0', .42); g.grey = clay('grey', '#8C98A8', .45); g.dark = clay('dark', '#1B212B', .32, coat=.4)
    g.gold = m('gold', '#E9AE2C', .24, 1.); g.steel = m('steel', '#CDD3DB', .25, 1.); g.steeld = m('steeld', '#8792A0', .32, 1.); g.glow = m('glow', '#FFE2A8', .4, emit=3.2); g.scr = m('scr', '#9AD4FF', .3, emit=.75); g.glass = m('glass', '#CFE6FA', .06, 0, trans=.92, coat=1.); return g
def T(s, c, size, mm, depth=.02, rot=(90, 0, 0), font=None, bev=.006):
    f = kit.FONT; kit.FONT = font or (DEV if s == '₹' else LAT); o = text(s, c, size, mm, depth, tuple(R(x) for x in rot), 'CENTER', bev); kit.FONT = f; o.data.align_y = 'CENTER'; return o
def slab(c, s, mm, rot=(0, 0, 0), r=.03, seg=5): return box(c, s, mm, tuple(R(x) for x in rot), r, seg)
def person_mini(x, y, s, **k): return person(x, y, 0, s, **k)
def coin(c, r=.17, h=.05, g=None, rot=(0, 0, 0), mark=True):
    a = Vector((0, 0, h/2)); e = mathutils_rot(rot); cyl(tuple(Vector(c)-e@a), tuple(Vector(c)+e@a), r, g.gold, 56); return None
def mathutils_rot(rot):
    from mathutils import Euler; return Euler(tuple(R(x) for x in rot)).to_matrix()
def draw(n):
    g = C()
    if n == 'lift':
        slab((0, .10, .52), (.86, .34, 1.04), g.navy, r=.05); slab((0, -.07, .47), (.66, .04, .86), g.gold, r=.02); slab((0, -.085, .46), (.58, .03, .80), g.glow, r=.005)
        slab((-.235, -.115, .46), (.21, .03, .79), g.steel, r=.008); slab((.235, -.115, .46), (.21, .03, .79), g.steel, r=.008); slab((0, -.085, .965), (.30, .03, .085), g.dark, r=.012)
        for q in (-1, 1): o = cyl((q*.06, -.100, .965), (q*.06, -.108, .965), .026, g.yel, 3); o.rotation_euler = (R(90), R(180 if q > 0 else 0), 0)
        light('POINT', (0, -.30, .5), 2.2, '#FFD9A0', .1)
    if n == 'tower':
        slab((0, .06, .60), (.62, .42, 1.20), g.navy, r=.03); slab((-.17, -.150, .60), (.17, .03, 1.10), g.dark, r=.01); slab((-.17, -.172, .72), (.13, .03, .19), g.gold, r=.01); slab((-.17, -.190, .72), (.10, .01, .155), g.glow, r=.002)
        for i in range(5):
            for j in range(2): slab((.055+j*.155, -.150, .17+i*.215), (.115, .025, .135), g.glow if (i*2+j) % 3 else g.sky, r=.008)
        slab((.02, .06, 1.225), (.70, .50, .05), g.gold, r=.015); slab((0, .02, .02), (.90, .70, .04), g.cream, r=.015); cyl((.16, .10, 1.25), (.16, .10, 1.37), .075, g.dark, 32)
    if n == 'helmet':
        lathe([(.50, 0), (.50, .10), (.47, .25), (.40, .37), (.28, .46), (.12, .50), (0, .505)], g.yel, (0, 0, .10), sy=1.12, n=64); lathe([(.42, .02), (.50, .01), (.60, -.02), (.605, .005), (.52, .035), (.48, .04)], g.yel, (0, -.03, .10), sy=1.20, n=64)
        tube([(0, -.55, .27), (0, -.38, .50), (0, 0, .635), (0, .38, .50), (0, .55, .22)], .045, g.yel); [tube([(q*.24, -.46, .25), (q*.21, -.28, .47), (q*.19, 0, .575), (q*.21, .28, .47), (q*.24, .46, .22)], .026, g.yel) for q in (-1, 1)]; o = ball((0, -.565, .29), .062, g.navy, (1, .35, 1)); slab((0, 0, .06), (.80, .90, .05), g.dark, r=.02)
    if n == 'camera':
        slab((0, 0, .34), (.98, .34, .62), g.navy, r=.09, seg=6); slab((-.02, -.01, .67), (.36, .26, .12), g.navy, r=.05); cyl((0, -.14, .34), (0, -.27, .34), .245, g.gold, 56); cyl((0, -.18, .34), (0, -.31, .34), .205, g.dark, 56); ball((0, -.275, .34), .150, m('lens', '#2C62B8', .05, coat=1.), (1, .42, 1)); ball((-.05, -.342, .40), .026, m('sp', '#FFFFFF', .2, emit=2.)); slab((.34, -.165, .53), (.15, .03, .09), g.glow, r=.012); cyl((-.33, 0, .62), (-.33, 0, .69), .07, g.red, 32)
    if n == 'clip':
        slab((0, 0, .50), (.74, .06, .98), g.wood, (-12, 0, 0), .035); slab((0, -.042, .47), (.60, .02, .80), g.white, (-12, 0, 0), .01); slab((0, -.03, .955), (.28, .09, .10), g.steel, (-12, 0, 0), .025)
        for i in range(3):
            z = .24+i*.215; y = -.055-.105+z*.213; slab((-.19, y, z), (.12, .022, .12), g.green, (-12, 0, 0), .012); tick((-.19, y-.016, z), .085, g.white); slab((.085, y, z+.022), (.33, .014, .040), g.navy, (-12, 0, 0), .008); slab((.045, y+.012, z-.045), (.25, .014, .032), g.sky, (-12, 0, 0), .006)
    if n == 'coins':
        for k, (x, y, c) in enumerate(((-.30, .06, 4), (.04, .16, 7), (.30, -.04, 5))):
            for i in range(c): cyl((x+.008*math.sin(i*2.1), y+.008*math.cos(i*1.7), i*.072+.004), (x+.008*math.sin(i*2.1), y+.008*math.cos(i*1.7), i*.072+.066), .185, g.gold, 56); ring((x+.008*math.sin(i*2.1), y+.008*math.cos(i*1.7), i*.072+.066), .160, .010, g.gold)
        o = cyl((-.06, -.345, .215), (-.075, -.295, .225), .215, g.gold, 64); o2 = ring((-.058, -.350, .214), .185, .012, g.gold, (R(80), 0, R(-16))); T('₹', (-.055, -.352, .215), .30, g.navy, .012, (80, 0, -16), bev=.004)
    if n == 'wallet':
        slab((0, .05, .30), (.96, .16, .60), clay('lea', '#7A4524', .5), r=.05); slab((.05, .02, .56), (.78, .05, .34), g.green, (0, 4, 0), .012); slab((-.02, -.01, .55), (.78, .04, .30), clay('nt', '#7FC49A', .5), (0, -3, 0), .012); slab((0, -.055, .27), (.96, .10, .54), clay('lea2', '#94552D', .5), r=.05); slab((.36, -.115, .30), (.26, .05, .17), clay('lea', '#7A4524', .5), r=.05); cyl((.33, -.14, .30), (.33, -.16, .30), .040, g.gold, 32)
    if n == 'calc':
        slab((0, 0, .50), (.70, .14, 1.0), g.navy, (-14, 0, 0), .07); slab((0, -.115, .82), (.54, .03, .20), m('lcd', '#BFE3C8', .3, emit=.5), (-14, 0, 0), .015)
        for i in range(4):
            for j in range(3): z = .12+i*.145; y = -.075-.110+z*.25; slab((-.18+j*.18, y, z), (.13, .05, .105), g.yel if (i, j) == (0, 2) else g.white if j < 2 else g.sky, (-14, 0, 0), .02)
    if n == 'scale':
        cyl((0, 0, 0), (0, 0, .05), .26, g.navy, 48); cyl((0, 0, .05), (0, 0, .92), .030, g.gold, 24); ball((0, 0, .95), .060, g.gold); o = cyl((-.46, 0, .86), (.46, 0, .80), .022, g.gold, 20)
        for q, z in ((-1, .858), (1, .802)):
            for a in range(3): x = q*.45; cyl((x, 0, z), (x+math.cos(a*2.09)*.17, math.sin(a*2.09)*.17, z-.40), .006, g.steel, 8)
            lathe([(0, 0), (.12, .010), (.19, .055), (.20, .075), (.185, .070), (.11, .028), (0, .020)], g.gold, (q*.45, 0, z-.45))
        for i in range(3): cyl((-.45, 0, .44+i*.045), (-.45, 0, .478+i*.045), .080, g.yel, 32)
        slab((.45, 0, .41), (.14, .14, .12), g.blue, r=.02)
    if n == 'cal':
        slab((0, .02, .44), (.92, .14, .84), g.white, (-10, 0, 0), .06); slab((0, .045, .80), (.925, .150, .20), g.red, (-10, 0, 0), .06); [ (cyl((q*.24, -.03, .86), (q*.24, .03, 1.0), .035, g.steel, 20)) for q in (-1, 1)]
        for i in range(3):
            for j in range(4): z = .16+i*.17; y = -.075-.055+z*.176; slab((-.285+j*.19, y, z), (.125, .03, .11), g.yel if (i, j) == (1, 2) else g.sky, (-10, 0, 0), .018)
    if n == 'bell':
        lathe([(0, .13), (.40, .13), (.44, .15), (.43, .19), (.36, .27), (.32, .42), (.29, .62), (.22, .77), (.11, .86), (0, .88)], g.gold, n=64); ball((0, -.02, .10), .095, g.navy); ring((0, 0, .93), .060, .022, g.gold, (R(90), 0, 0)); lathe([(.437, .145), (.452, .160), (.437, .185)], g.yel, n=64)
        for q in (-1, 1): tube([(q*.50, -.02, .60), (q*.56, -.02, .70), (q*.54, -.02, .82)], .018, g.yel); tube([(q*.60, -.02, .56), (q*.68, -.02, .70), (q*.65, -.02, .88)], .018, g.yel)
    if n == 'chat':
        slab((.14, .14, .62), (.78, .22, .50), g.blue, r=.10, seg=8); o = cyl((.36, .14, .40), (.44, .14, .22), .09, g.blue, 24, .005); slab((-.14, -.08, .38), (.76, .22, .46), g.yel, r=.10, seg=8); cyl((-.34, -.08, .18), (-.44, -.08, .02), .09, g.yel, 24, .005); [ball((-.32+i*.18, -.20, .38), .048, g.navy, (1, .5, 1)) for i in range(3)]
    if n == 'phone':
        slab((0, 0, .54), (.54, .09, 1.06), g.dark, (-8, 0, 0), .07, 6); slab((0, -.050, .535), (.47, .012, .95), g.scr, (-8, 0, 0), .03); slab((0, -.075, .60), (.30, .02, .30), g.white, (-8, 0, 0), .04); tick((0, -.100, .60), .20, g.green); slab((0, -.115, .28), (.34, .02, .10), g.yel, (-8, 0, 0), .03)
    if n == 'key':
        ring((-.02, 0, .84), .165, .055, g.gold, (R(90), 0, 0)); cyl((.06, 0, .70), (.30, 0, .10), .048, g.gold, 28); slab((.36, 0, .22), (.17, .07, .075), g.gold, (0, 68, 0), .012); slab((.40, 0, .10), (.17, .07, .075), g.gold, (0, 68, 0), .012); ring((-.10, 0, .69), .085, .014, g.steel, (R(90), 0, R(20))); slab((-.25, -.03, .42), (.30, .06, .42), g.navy, (0, 14, 0), .05); T('7', (-.25, -.068, .42), .28, g.yel, .01, (90, 14, 0))
    if n == 'shield':
        me = [(0, .02), (.24, .16), (.38, .40), (.42, .70), (.41, .86), (.22, .90), (0, 1.0)]
        for sc_, mm, y in ((1., g.gold, .04), (.86, g.navy, -.02)):
            pts = [(x*sc_, z*sc_+.52*(1-sc_)) for x, z in me]; pts = pts+[(-x, z) for x, z in reversed(pts[1:-1])]; plate(pts, .13, mm, y)
        tick((0, -.105, .52), .34, g.yel)
    if n == 'lock':
        slab((0, 0, .32), (.72, .30, .60), g.yel, r=.09, seg=6); tube([(-.22, 0, .58), (-.22, 0, .84), (-.12, 0, 1.0), (.12, 0, 1.0), (.22, 0, .84), (.22, 0, .58)], .055, g.steel); cyl((0, -.14, .36), (0, -.165, .36), .070, g.navy, 32); slab((0, -.155, .25), (.055, .02, .17), g.navy, r=.012)
    if n == 'cap':
        slab((0, .02, .10), (.80, .58, .13), g.red, (0, 0, 8), .02); slab((.02, .02, .10), (.74, .54, .09), g.white, (0, 0, 8), .01); slab((0, 0, .235), (.72, .52, .12), g.blue, (0, 0, -6), .02); slab((.02, -.005, .235), (.66, .48, .08), g.white, (0, 0, -6), .01)
        lathe([(.24, .30), (.25, .42), (.20, .47), (0, .48)], g.navyd, n=48); slab((0, 0, .50), (.80, .80, .045), g.navy, (0, 0, 45), .012); ball((0, 0, .535), .035, g.yel); tube([(0, 0, .53), (.22, -.22, .54), (.34, -.34, .46), (.345, -.345, .30)], .012, g.yel); cyl((.345, -.345, .32), (.345, -.345, .20), .030, g.yel, 16, .045)
    if n == 'trophy':
        cyl((0, 0, 0), (0, 0, .12), .26, g.navy, 48); cyl((0, 0, .12), (0, 0, .16), .20, g.gold, 48); lathe([(.05, .16), (.06, .32), (.16, .42), (.30, .56), (.36, .78), (.37, .98), (.345, .985), (.33, .80), (.26, .60), (0, .50)], g.gold, n=64); [tube([(q*.33, 0, .90), (q*.52, 0, .88), (q*.52, 0, .66), (q*.27, 0, .56)], .030, g.gold) for q in (-1, 1)]; star((0, -.345, .78), .15, g.white)
    if n == 'box':
        slab((0, 0, .34), (.84, .74, .66), g.card, r=.018); slab((0, -.372, .34), (.16, .012, .66), g.cream, r=.002); slab((0, 0, .672), (.16, .75, .012), g.cream, r=.002); slab((.25, -.378, .20), (.20, .008, .16), g.navy, r=.004); T('AIEC', (.25, -.384, .20), .075, g.yel, .001, bev=.001); [o for o in ()]
        o = cyl((-.26, -.377, .47), (-.26, -.384, .47), .075, g.navy, 3); o.rotation_euler = (R(90), 0, 0)
    if n == 'truck':
        slab((.12, 0, .46), (.86, .46, .56), g.cream, r=.04); slab((.12, -.234, .46), (.60, .012, .16), g.yel, r=.003); T('AIEC', (.12, -.244, .46), .15, g.navy, .002, bev=.002); slab((-.47, 0, .36), (.30, .44, .38), g.navy, r=.07); slab((-.50, 0, .49), (.27, .40, .16), g.glass, r=.03); slab((-.02, 0, .165), (1.20, .40, .05), g.dark, r=.01)
        for x in (-.42, .22, .42):
            for y in (-.21, .21): cyl((x, y-.04, .12), (x, y+.04, .12), .118, g.dark, 40); cyl((x, y-.045, .12), (x, y+.045, .12), .060, g.steel, 32)
    if n == 'warn':
        plate(rnd([(-.52, 0), (.52, 0), (0, .92)], .10), .15, g.yel, 0); slab((0, -.085, .43), (.085, .03, .30), g.dark, r=.03); ball((0, -.09, .19), .052, g.dark, (1, .5, 1))
    if n == 'hourglass':
        for z in (.05, 1.0): cyl((0, 0, z-.045), (0, 0, z+.045), .33, g.navy, 56); ring((0, 0, z), .33, .022, g.gold)
        for a in range(3): x, y = math.cos(a*2.09+.5)*.27, math.sin(a*2.09+.5)*.27; cyl((x, y, .06), (x, y, .98), .022, g.gold, 16)
        lathe([(.20, .10), (.215, .20), (.17, .38), (.035, .52), (.17, .66), (.215, .84), (.20, .94)], g.glass, n=48); lathe([(0, .10), (.19, .10), (.185, .20), (.08, .30), (0, .34)], g.yel, n=40); lathe([(0, .55), (.045, .57), (.13, .66), (.15, .72), (0, .74)], g.yel, n=40); cyl((0, 0, .30), (0, 0, .57), .009, g.yel, 10)
    if n == 'siren':
        cyl((0, 0, 0), (0, 0, .15), .42, g.dark, 56); cyl((0, 0, .15), (0, 0, .20), .36, g.steel, 56); lathe([(.31, .20), (.31, .46), (.27, .62), (.15, .72), (0, .745)], m('redg', '#E5281C', .12, 0, emit=.55, coat=1.), n=56); ball((.0, -.10, .45), .09, m('hot', '#FFD0B0', .3, emit=6.))
        for a in (-60, -25, 25, 60): x, z = math.sin(R(a)), math.cos(R(a)); cyl((x*.52, 0, .42+z*.52), (x*.70, 0, .42+z*.70), .028, g.yel, 14)
    if n == 'pin':
        for i, c in enumerate((g.cream, clay('mapg', '#BFE0B8', .5), g.cream)): slab((-.33+i*.33, 0, .035), (.335, .74, .03), c, (0, 7 if i % 2 else -7, 0), .006)
        slab((0, -.05, .065), (1.0, .07, .012), g.yel, (0, 0, 14), .002); slab((.16, .02, .070), (.06, .70, .012), g.sky, (0, 0, -8), .002)
        ball((0, 0, .72), .255, g.red); cyl((0, 0, .62), (0, 0, .09), .235, g.red, 48, .004); ball((0, -.165, .75), .115, g.white)
    if n == 'scooter':
        for x in (-.40, .42): ring((x, 0, .14), .105, .040, g.dark, (R(90), 0, 0)); cyl((x, -.035, .14), (x, .035, .14), .068, g.steel, 32)
        slab((.02, 0, .19), (.52, .16, .07), g.red, r=.03); slab((-.27, 0, .33), (.40, .21, .27), g.red, r=.09, seg=7); slab((-.22, 0, .505), (.46, .19, .075), g.dark, r=.035, seg=6); slab((.32, 0, .40), (.085, .25, .52), g.red, (0, -14, 0), .04, 6); cyl((.42, 0, .16), (.23, 0, .74), .026, g.steel); cyl((.24, -.20, .73), (.24, .20, .73), .020, g.dark); ball((.295, 0, .66), .070, g.glow, (.7, 1, 1)); slab((-.47, 0, .62), (.24, .26, .22), g.yel, r=.03); tube([(-.45, 0, .27), (-.54, 0, .22), (-.50, 0, .20)], .03, g.red); [ball((.25, q*.24, .84), .040, g.steel, (.4, 1, 1)) for q in (-1, 1)]; [cyl((.24, q*.18, .73), (.25, q*.24, .84), .008, g.steel, 10) for q in (-1, 1)]
    if n == 'pen':
        slab((0, .03, .52), (.78, .03, 1.0), g.white, (-10, 0, 0), .012); slab((0, -.005, .90), (.52, .02, .07), g.navy, (-10, 0, 0), .01)
        for i in range(4): slab((-.03 if i < 3 else -.14, -.030-.012*i, .77-i*.105), (.56 if i < 3 else .34, .012, .030), g.sky, (-10, 0, 0), .006)
        tube([(-.24, -.12, .22), (-.16, -.12, .32), (-.10, -.125, .19), (-.02, -.12, .31), (.05, -.125, .21), (.14, -.12, .27)], .012, g.blue); cyl((.16, -.17, .26), (.40, -.30, .74), .040, g.navy, 28); cyl((.16, -.17, .26), (.125, -.150, .19), .040, g.gold, 28, .006); cyl((.40, -.30, .74), (.425, -.314, .79), .042, g.gold, 28); ball((-.24, -.085, .35) if False else (.27, -.045, .16), .085, g.red, (1, .3, 1))
    if n == 'folder':
        slab((0, .10, .42), (.98, .06, .74), clay('fd', '#E89A10', .42), (-4, 0, 0), .03); slab((-.28, .10, .82), (.36, .06, .12), clay('fd', '#E89A10', .42), (-4, 0, 0), .03); slab((.02, .04, .52), (.84, .03, .72), g.white, (-3, 2, 0), .01); slab((-.03, .0, .48), (.84, .03, .72), g.cream, (-3, -2, 0), .01); slab((0, -.07, .35), (.98, .06, .62), g.yel, (-12, 0, 0), .035); slab((.0, -.13, .34), (.36, .02, .14), g.white, (-12, 0, 0), .012)
    if n == 'toolbox':
        slab((0, 0, .27), (.98, .46, .46), g.red, r=.05); slab((0, 0, .53), (1.0, .48, .09), clay('redd', '#B52A1D', .4), r=.03); tube([(-.24, 0, .56), (-.24, 0, .74), (-.16, 0, .80), (.16, 0, .80), (.24, 0, .74), (.24, 0, .56)], .038, g.dark); [slab((q*.27, -.245, .47), (.12, .03, .13), g.steel, r=.012) for q in (-1, 1)]; slab((0, -.236, .25), (.30, .012, .15), g.yel, r=.004); T('AIEC', (0, -.246, .25), .105, g.navy, .002, bev=.001)
        cyl((.34, -.05, .50), (.50, -.05, .92), .030, g.steel, 20); ring((.535, -.05, 1.01), .080, .030, g.steel, (R(90), 0, 0))
    if n == 'ladder':
        for q in (-1, 1): cyl((q*.30, -.24, 0), (q*.16, .0, 1.08), .034, g.yel, 20); cyl((q*.30, .30, 0), (q*.16, .04, 1.08), .028, g.org, 20)
        for i in range(5): z = .15+i*.19; w = .30-.13*z; y = -.24+.222*z; slab((0, y, z), (w*2, .11, .035), g.steel, r=.01)
        slab((0, .0, 1.08), (.42, .24, .055), g.red, r=.02)
    if n == 'horn':
        o = cyl((-.30, 0, .42), (.34, 0, .66), .10, g.yel, 48, .36); cyl((.338, 0, .659), (.375, 0, .673), .365, g.navy, 56, .372); cyl((-.46, 0, .36), (-.29, 0, .424), .115, g.navy, 40, .115); slab((-.20, 0, .20), (.11, .10, .32), g.navy, (0, -14, 0), .04); ball((.375, 0, .673), .11, g.cream, (.5, 1, 1))
        for a in (-24, 6, 36): x, z = math.cos(R(a)), math.sin(R(a)); cyl((.40+x*.32, -.02, .67+z*.32), (.40+x*.46, -.02, .67+z*.46), .026, g.red, 14)
    if n == 'search':
        ring((-.10, 0, .66), .30, .055, g.gold, (R(90), 0, 0)); cyl((-.10, -.012, .66), (-.10, .012, .66), .285, g.glass, 56); cyl((.13, 0, .43), (.42, 0, .13), .062, g.navy, 28); cyl((.10, 0, .455), (.17, 0, .39), .072, g.gold, 28); ball((.42, 0, .13), .062, g.navy); tube([(-.27, -.03, .72), (-.22, -.03, .82), (-.11, -.03, .87)], .016, m('sp', '#FFFFFF', .2, emit=1.))
    if n == 'gear':
        for (x, z, r, k, mm) in ((-.14, .42, .32, 10, g.navy), (.30, .74, .20, 8, g.yel)):
            cyl((x, -.09, z), (x, .09, z), r, mm, 56); ring((x, -.09, z), r*.62, .022, mm, (R(90), 0, 0))
            for i in range(k): a = i/k*math.tau+.2; slab((x+math.cos(a)*r*1.05, 0, z+math.sin(a)*r*1.05), (r*.30, .18, r*.32), mm, (0, -math.degrees(a), 0), .02)
            cyl((x, -.115, z), (x, .10, z), r*.30, g.steel, 32)
    if n == 'chart':
        slab((0, 0, .03), (1.02, .40, .06), g.navy, r=.02)
        for i, (h, mm) in enumerate(((.28, g.sky), (.46, g.blue), (.68, g.yel))): slab((-.31+i*.31, 0, .06+h/2), (.21, .22, h), mm, r=.025)
        tube([(-.42, -.16, .46), (-.14, -.16, .62), (.10, -.16, .74), (.36, -.16, 1.0)], .026, g.green); cyl((.35, -.16, .985), (.47, -.16, 1.115), .080, g.green, 24, .002)
    if n == 'cloud':
        for x, z, r in ((-.32, .40, .21), (-.08, .56, .29), (.24, .46, .24), (.02, .36, .24)): ball((x, 0, z), r, g.white, (1, .75, 1))
        slab((-.02, 0, .30), (.86, .30, .28), g.white, r=.13, seg=8); slab((0, -.27, .36), (.10, .06, .28), g.green, r=.02); plate([(-.17, .47), (.17, .47), (0, .68)], .07, g.green, -.27)
    if n == 'star': star((0, 0, .50), .54, g.gold, .20, True)
    if n == 'team':
        from cast import CAST
        k = dict(CAST['tech']); k.update(pose='down', prop=None); person(0, -.08, 0, 1, **k); k = dict(CAST['salesf']); k.update(pose='down', prop=None); person(-.36, .16, 0, .94, turn=8, **k); k = dict(CAST['owner']); person(.36, .16, 0, .98, turn=-8, **k)
    if n == 'plan':
        slab((0, .02, .05), (1.02, .72, .025), clay('bpl', '#2C6DB8', .5), (0, 0, 0), .006); cyl((-.51, .38, .10), (.51, .38, .10), .070, clay('bpl', '#2C6DB8', .5), 40)
        for a in ((-.18, .02, .40, .012), (-.18, -.20, .40, .012), (.24, -.06, .26, .012)): slab((a[0], a[1], .066), (a[2], a[3], .004), g.white, r=0)
        for a in ((-.38, -.09, .012, .22), (.02, -.09, .012, .22), (-.18, -.09, .012, .22), (.12, -.10, .012, .20), (.36, -.10, .012, .20)): slab((a[0], a[1], .066), (a[2], a[3], .004), g.white, r=0)
        slab((.10, -.16, .11), (.82, .13, .035), g.yel, (0, 0, -16), .008); [slab((-.26+i*.10, -.030-.0287*i-.055, .131), (.010, .05, .004), g.dark, (0, 0, -16), 0) for i in range(8)]; cyl((.16, .20, .10), (.46, .02, .22), .026, g.red, 6); cyl((.16, .20, .10), (.115, .227, .082), .026, g.cream, 16, .003)
    if n == 'lang':
        slab((-.24, .06, .27), (.52, .52, .52), g.blue, (0, 0, 14), .06, 6); slab((.27, -.02, .24), (.46, .46, .46), g.yel, (0, 0, -12), .055, 6); T('अ', (-.175, -.215, .27), .40, g.white, .012, (90, 0, 14), DEV); T('A', (.222, -.262, .24), .36, g.navy, .012, (90, 0, -12))
    if n == 'power': plate([(.10, 1.05), (-.34, .46), (-.04, .46), (-.16, 0), (.34, .62), (.05, .62), (.24, 1.05)], .16, g.yel, 0, bev=.03)
    if n == 'tea':
        lathe([(0, .02), (.36, .03), (.46, .075), (.47, .095), (.36, .055), (0, .045)], g.white, n=64); ch = clay('chai', '#BC7434', .22, coat=.9); lathe([(0, .055), (.168, .055), (.190, .10), (.205, .34), (.232, .545), (0, .555)], ch, n=48); lathe([(.232, .545), (.246, .640), (.254, .640), (.254, .625), (.240, .540)], m('rim', '#EAF4FF', .12, coat=1., emit=.12), n=48); lathe([(0, .558), (.226, .552), (.200, .566), (0, .570)], clay('mlk', '#E3B27E', .4), n=48); [lathe([(r, z), (r+.010, z+.006), (r+.010, z+.020), (r, z+.026)], ch, n=48) for r, z in ((.196, .20), (.203, .29))]
        for i, x in enumerate((-.08, .06)): tube([(x, 0, .66), (x+.06, 0, .76), (x-.04, 0, .87), (x+.03, 0, .98)], .016, m('stm', '#FFFFFF', .6, emit=.4), taper=[.4, 1, 1, .2])
        slab((.36, -.10, .115), (.22, .15, .035), clay('bis', '#D9A25A', .6), (0, 0, 24), .014); slab((.38, -.07, .150), (.22, .15, .035), clay('bis', '#D9A25A', .6), (0, 0, 40), .014)
    if n == 'help': T('?', (0, 0, .56), 1.25, g.yel, .09, bev=.03); cyl((0, .02, -.02), (0, .02, .02), .36, g.navy, 48)
    if n == 'mic':
        lathe([(0, .52), (.13, .54), (.19, .64), (.19, .86), (.13, .97), (0, 1.0)], g.steel, n=48); lathe([(.195, .70), (.205, .71), (.205, .75), (.195, .76)], g.gold, n=48); tube([(-.30, 0, .72), (-.30, 0, .52), (-.18, 0, .38), (0, 0, .35), (.18, 0, .38), (.30, 0, .52), (.30, 0, .72)], .032, g.navy); cyl((0, 0, .36), (0, 0, .10), .032, g.navy, 24); cyl((0, 0, .0), (0, 0, .08), .24, g.navy, 48)
    if n == 'gift': slab((0, 0, .32), (.76, .66, .56), g.red, r=.03); slab((0, 0, .64), (.84, .74, .14), clay('redd', '#B52A1D', .4), r=.03); slab((0, -.01, .38), (.13, .75, .70), g.yel, r=.01); [ring((q*.13, 0, .80), .115, .040, g.yel, (R(90), 0, R(q*20))) for q in (-1, 1)]
    if n == 'bank':
        slab((0, 0, .04), (1.0, .60, .08), g.cream, r=.02); slab((0, 0, .11), (.88, .52, .07), g.cream, r=.02); [cyl((-.30+i*.20, -.16, .14), (-.30+i*.20, -.16, .60), .052, g.cream, 28) for i in range(4)]; slab((0, .08, .37), (.74, .30, .46), g.navy, r=.01); slab((0, 0, .635), (.90, .54, .075), g.cream, r=.015); plate([(-.50, .67), (.50, .67), (0, .94)], .50, g.yel, 0, bev=.02); coin2((0, -.275, .765), .085, g)
    if n == 'card':
        slab((.06, .10, .56), (.94, .035, .58), g.yel, (-8, -14, 0), .05, 6); slab((-.04, -.02, .44), (.94, .035, .58), g.navy, (-8, 8, 0), .05, 6); slab((-.03, -.050, .56), (.93, .012, .10), g.dark, (-8, 8, 0), .002); slab((-.30, -.065, .37), (.16, .02, .12), g.gold, (-8, 8, 0), .015); slab((.10, -.080, .29), (.40, .012, .045), g.sky, (-8, 8, 0), .01)
    if n == 'bill':
        plate([(-.34, .06), (-.26, 0), (-.17, .06), (-.085, 0), (0, .06), (.085, 0), (.17, .06), (.26, 0), (.34, .06), (.34, 1.02), (-.34, 1.02)], .05, g.white, 0, bev=.008); T('₹', (0, -.035, .80), .30, g.green, .010); [slab((-.05 if i < 3 else .06, -.034, .58-i*.115), (.44 if i < 3 else .22, .012, .042), g.sky if i < 3 else g.navy, r=.008) for i in range(4)]
    if n == 'bulb':
        lathe([(0, .34), (.13, .34), (.15, .42), (.25, .56), (.30, .72), (.27, .90), (.15, 1.02), (0, 1.05)], m('blb', '#FFD66B', .15, 0, emit=1.1, coat=1.), n=56); [cyl((0, 0, .16+i*.055), (0, 0, .205+i*.055), .125-.012*(2-i), g.steel, 40) for i in range(3)]; ball((0, 0, .15), .07, g.dark)
        for a in (-70, -35, 0, 35, 70): x, z = math.sin(R(a)), math.cos(R(a)); cyl((x*.42, 0, .70+z*.42), (x*.54, 0, .70+z*.54), .024, g.org, 14)
    if n == 'stop': plate([(math.sin(R(22.5+45*i))*.52, .53+math.cos(R(22.5+45*i))*.52) for i in range(8)], .12, g.white, .02); plate([(math.sin(R(22.5+45*i))*.46, .53+math.cos(R(22.5+45*i))*.46) for i in range(8)], .13, g.red, -.02); slab((0, -.10, .53), (.56, .03, .13), g.white, r=.02)
    if n == 'home': slab((0, .02, .32), (.74, .56, .60), g.cream, r=.02); plate([(-.52, .56), (.52, .56), (0, 1.02)], .70, g.red, .02, bev=.03); slab((-.12, -.27, .24), (.20, .03, .44), g.navy, r=.012); slab((.18, -.27, .36), (.20, .03, .20), g.glow, r=.012); slab((.26, .10, .90), (.12, .12, .30), g.wood, r=.01)
    if n == 'bin': lathe([(0, .02), (.26, .02), (.33, .70), (.345, .72), (.32, .72), (.25, .05), (0, .05)], g.blue, n=48); lathe([(0, .74), (.37, .74), (.38, .78), (.34, .82), (0, .85)], g.navy, n=48); tube([(-.10, 0, .84), (-.10, 0, .92), (.10, 0, .92), (.10, 0, .84)], .024, g.navy); [slab((math.sin(R(a))*.300, -math.cos(R(a))*.300, .38), (.035, .02, .48), g.sky, (5, 0, a), .008) for a in (-40, -13, 13, 40)]
    if n == 'print': slab((0, 0, .34), (.96, .60, .36), g.navy, r=.06); slab((0, .10, .62), (.66, .05, .40), g.white, (-10, 0, 0), .008); slab((0, -.36, .22), (.66, .44, .02), g.white, (-8, 0, 0), .005); slab((0, -.302, .34), (.72, .02, .06), g.dark, r=.01); ball((.38, -.30, .44), .026, m('led', '#5FE08A', .3, emit=4.)); [slab((-.05, -.38+i*.07, .236-i*.0098), (.44, .025, .004), g.sky, (-8, 0, 0), 0) for i in range(3)]
    if n == 'medal': [slab((q*.13, .03, .86), (.17, .03, .46), g.red if q < 0 else g.blue, (0, q*20, 0), .008) for q in (-1, 1)]; cyl((0, -.045, .36), (0, .045, .36), .34, g.gold, 64); ring((0, -.045, .36), .29, .022, g.gold, (R(90), 0, 0)); star((0, -.075, .36), .19, g.yel)
    if n == 'flag':
        cyl((-.38, 0, 0), (-.38, 0, 1.08), .028, g.steel, 20); ball((-.38, 0, 1.10), .045, g.gold)
        for i in range(4):
            for j in range(6): slab((-.285+j*.135, .03*math.sin(j*.9), .53+i*.135), (.137, .03, .137), g.dark if (i+j) % 2 else g.white, (0, 0, 14*math.cos(j*.9)), .002)
    if n == 'person':
        from cast import CAST
        k = dict(CAST['sales']); k.update(pose='down', prop=None); person(0, 0, 0, 1, **k)
    if n == 'target': [cyl((0, -.03-i*.018, .54), (0, .05, .54), r, mm, 64) for i, (r, mm) in enumerate(((.50, g.white), (.40, g.red), (.29, g.white), (.18, g.red), (.075, g.yel)))]; cyl((0, -.12, .54), (.34, -.52, .84), .020, g.navy, 14); [slab((.36+q*.0, -.54, .86+q*.05), (.13, .02, .09), g.blue, (0, -40, q*30), .008) for q in (-1, 1)]
    if n == 'bricks':
        for r in range(5):
            nb = 4 if r < 4 else 2
            for i in range(nb): slab((-.40+i*.27+(r % 2)*.13, 0, .085+r*.165), (.255, .24, .15), clay('brk' if (i+r) % 3 else 'brk2', '#C4573A' if (i+r) % 3 else '#AD4730', .7), r=.016)
        slab((.30, -.03, .80), (.30, .17, .02), g.steel, (0, -8, 24), .006); cyl((.44, .04, .83), (.58, .12, .88), .030, g.wood, 20)
    if n == 'rail':
        for i in range(3): slab((0, -.20+i*.20, .07), (1.06, .13, .035), g.steel, r=.008); slab((0, -.20+i*.20, .125), (1.06, .035, .09), g.steel, r=.008)
        for i in range(2): slab((0, -.10+i*.20, .235), (1.06, .13, .035), g.steel, r=.008); slab((0, -.10+i*.20, .29), (1.06, .035, .09), g.steel, r=.008)
        [slab((x, 0, .20), (.07, .66, .40), g.yel, r=.02) for x in (-.30, .30)]
    if n == 'tape': lathe([(0, .06), (.40, .06), (.44, .10), (.44, .36), (.40, .40), (0, .40)], g.yel, n=64); slab((.30, -.26, .23), (.34, .30, .34), g.yel, r=.06); cyl((0, 0, .40), (0, 0, .42), .22, g.navy, 48); slab((.62, -.38, .12), (.50, .012, .13), g.white, r=.002); [slab((.44+i*.055, -.388, .145 if i % 2 else .155), (.010, .004, .05 if i % 2 else .075), g.dark, r=0) for i in range(8)]; slab((.87, -.38, .10), (.02, .05, .18), g.steel, r=.004)
    if n == 'sun': ball((0, 0, .52), .30, m('sn', '#FFC22E', .3, emit=.55, coat=.6)); [cyl((math.cos(a*.785)*.40, 0, .52+math.sin(a*.785)*.40), (math.cos(a*.785)*.54, 0, .52+math.sin(a*.785)*.54), .036, g.org, 16) for a in range(8)]
    if n == 'eye': ball((0, .02, .5), .5, g.white, (1, .4, .62)); cyl((0, -.17, .5), (0, -.215, .5), .20, g.blue, 48); ball((0, -.20, .5), .105, g.dark, (1, .3, 1)); ball((-.05, -.235, .56), .030, m('sp', '#FFFFFF', .2, emit=2.))
    if n == 'spark': star4((-.10, 0, .52), .46, g.yel); star4((.36, 0, .86), .20, g.org); star4((.34, 0, .18), .16, g.blue)
    if n == 'puzzle':
        slab((-.16, 0, .32), (.50, .16, .50), g.blue, r=.05); cyl((.10, -.08, .32), (.10, .08, .32), .10, g.blue, 32); cyl((-.16, -.08, .60), (-.16, .08, .60), .10, g.blue, 32); slab((.32, 0, .82), (.46, .16, .44), g.yel, (0, 14, 0), .05); cyl((.28, -.08, .57), (.28, .08, .57), .09, g.yel, 32)
    if n == 'clock': cyl((0, -.05, .52), (0, .06, .52), .48, g.navy, 64); cyl((0, -.075, .52), (0, 0, .52), .40, g.white, 64); ring((0, -.055, .52), .44, .040, g.gold, (R(90), 0, 0)); slab((0, -.09, .64), (.045, .02, .26), g.dark, r=.01); slab((.09, -.10, .52), (.22, .02, .040), g.red, r=.01); cyl((0, -.08, .52), (0, -.115, .52), .038, g.gold, 24); [slab((math.sin(R(30*i))*.33, -.08, .52+math.cos(R(30*i))*.33), (.026, .012, .060), g.navy, (0, 30*i, 0), .004) for i in range(12)]
    if n == 'car': [slab((0, y, z), (.90, .06, .06), g.gold, r=.015) for y in (-.26, .26) for z in (.06, .98)]; [slab((q*.44, y, .52), (.06, .06, .96), g.gold, r=.015) for q in (-1, 1) for y in (-.26, .26)]; [slab((q*.44, 0, z), (.06, .56, .06), g.gold, r=.015) for q in (-1, 1) for z in (.06, .98)]; slab((0, 0, .08), (.84, .52, .04), g.wood, r=.005); slab((0, .26, .52), (.84, .02, .90), g.cream, r=.004); slab((0, 0, .965), (.60, .36, .02), g.glow, r=.004); slab((0, 0, 1.06), (.44, .12, .09), g.steel, r=.02); [cyl((-.09+i*.06, 0, 1.08), (-.09+i*.06, 0, 1.34), .010, g.steel, 10) for i in range(4)]; light('AREA', (0, 0, .92), 3.5, '#FFE0B0', .5, (0, 0, 0))
def rnd(p, r, k=8):
    out = []; n = len(p)
    for i in range(n):
        a, b, c = Vector(p[i-1]), Vector(p[i]), Vector(p[(i+1) % n]); u, v = (a-b).normalized(), (c-b).normalized(); d = r/math.tan(u.angle(v)/2); s0, s1 = b+u*d, b+v*d
        for j in range(k+1): t = j/k; q = s0.lerp(b, t).lerp(b.lerp(s1, t), t); out.append((q.x, q.y))
    return out
def plate(pts, th, mm, y=0, bev=.018):
    """a flat shape standing upright: points are (x, z)"""
    me = bpy.data.meshes.new('p'); bm = bmesh.new(); vs = [bm.verts.new((x, y, z)) for x, z in pts]; bm.faces.new(vs); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mm); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; s.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = R(40); smooth(o); o.modifiers.new('wn', 'WEIGHTED_NORMAL'); return o
def star(c, r, mm, th=.05, big=False): return plate([(c[0]+math.sin(i*math.pi/5)*(r if i % 2 == 0 else r*.52), c[2]+math.cos(i*math.pi/5)*(r if i % 2 == 0 else r*.52)) for i in range(10)], th, mm, c[1], .05 if big else .01)
def star4(c, r, mm): return plate([(c[0]+math.sin(i*math.pi/4)*(r if i % 2 == 0 else r*.36), c[2]+math.cos(i*math.pi/4)*(r if i % 2 == 0 else r*.36)) for i in range(8)], .13, mm, c[1], .03)
def tick(c, s, mm): return tube([(c[0]-s*.42, c[1], c[2]+s*.02), (c[0]-s*.10, c[1], c[2]-s*.30), (c[0]+s*.48, c[1], c[2]+s*.38)], s*.11, mm)
def coin2(c, r, g): cyl((c[0], c[1]-.012, c[2]), (c[0], c[1]+.02, c[2]), r, g.navy, 40); T('₹', (c[0], c[1]-.018, c[2]), r*1.5, g.yel, .004, bev=.002)
def frame(sc, cam, pad=1.10):
    """moves and sizes the view so that the object fills the picture"""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); inv = cam.matrix_world.inverted(); xs, ys = [], []
    for o in sc.objects:
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.is_shadow_catcher: continue
        e = o.evaluated_get(dg); me = e.to_mesh()
        if me:
            mw = o.matrix_world
            for v in me.vertices: p = inv @ (mw @ v.co); xs.append(p.x); ys.append(p.y)
        e.to_mesh_clear()
    w, h = max(xs)-min(xs), max(ys)-min(ys); cx, cy = (max(xs)+min(xs))/2, (max(ys)+min(ys))/2; k = cam.data; k.ortho_scale = max(w, h)*pad; cam.location = cam.matrix_world @ Vector((cx, cy, 0))
if __name__ == '__main__':
    for job in sys.argv[sys.argv.index('--')+1:]:
        n, out = job.split(':'); sc = start(240, 240, 56, exposure=.30); world(sc, lin('#E6EEFA'), .75); draw(n); studio(1.7, at=(0, 0, .5)); noshadow()
        d = Vector((-.50, -1, .42)).normalized() if n not in ('team', 'person') else Vector((-.12, -1, .12)).normalized(); cam = camera(tuple(Vector((0, 0, .5))+d*6), (0, 0, .5), lens=50, ortho=1.3); frame(sc, cam); shoot(out)
