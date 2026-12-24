# things2.py -- name:out ... : more small objects, the same hand, the same light
from things import *; import things
old = things.draw
def face5(g, k):
    y = m('facey', '#FFC61A', .30, emit=.16, coat=.8); ball((0, 0, .5), .445, y, (1, .80, .97)); d = m('fdark', '#3A1D08', .3, coat=.6); wh = g.white
    if k == 5:
        for q in (-1, 1): tube([(q*.165-.075, -.315, .575), (q*.165, -.325, .655), (q*.165+.075, -.315, .575)], .026, d)
        o = plate([(math.cos(R(180+i*10))*.21, .47+math.sin(R(180+i*10))*.21) for i in range(19)], .05, d, -.335, bev=.02); slab((0, -.375, .438), (.30, .02, .055), wh, r=.012); ball((0, -.352, .325), .070, g.red, (1.25, .35, .7))
    else:
        for q in (-1, 1): ball((q*.150, -.325, .60), .050, d, (.86, .5, 1.25)); ball((q*.150+.016, -.352, .622), .014, m('spk', '#FFFFFF', .2, emit=1.2))
        c = {1: [(-.17, -.290, .315), (-.08, -.325, .385), (0, -.332, .400), (.08, -.325, .385), (.17, -.290, .315)], 2: [(-.14, -.305, .345), (-.06, -.328, .378), (.06, -.328, .378), (.14, -.305, .345)], 3: [(-.14, -.318, .37), (0, -.336, .37), (.14, -.318, .37)], 4: [(-.18, -.305, .425), (-.09, -.330, .345), (0, -.334, .325), (.09, -.330, .345), (.18, -.305, .425)]}[k]; tube(c, .024, d)
        if k == 1: [tube([(q*.225, -.300, .725), (q*.14, -.325, .690), (q*.075, -.330, .655)], .020, d) for q in (-1, 1)]; ball((.235, -.300, .455), .045, m('drop', '#7CC6F5', .1, coat=1.), (.75, .5, 1.3))
        if k == 2: [tube([(q*.215, -.305, .705), (q*.14, -.325, .715), (q*.085, -.330, .735)], .016, d) for q in (-1, 1)]
    for q in (-1, 1): ball((q*.290, -.270, .435), .055, m('fbl', '#FF8A5B', .5), (1, .35, .7))
def draw2(n):
    g = C()
    if n in ('ok', 'no'):
        mm = g.green if n == 'ok' else g.red; lathe([(0, -.10), (.44, -.10), (.50, -.06), (.52, 0), (.50, .06), (.44, .10), (0, .10)], mm, (0, 0, .5), n=72).rotation_euler = (R(90), 0, 0)
        lathe([(.405, -.115), (.430, -.120), (.455, -.112)], g.white, (0, 0, .5), n=72).rotation_euler = (R(90), 0, 0)
        if n == 'ok': tick((0, -.150, .50), .52, g.white)
        else: [cyl((-.19, -.150, .5-q*.19), (.19, -.150, .5+q*.19), .058, g.white, 28) for q in (-1, 1)]; [ball((x, -.150, .5+z), .058, g.white) for x in (-.19, .19) for z in (-.19, .19)]
    elif n == 'id':
        slab((0, 0, .46), (.92, .06, .64), g.white, r=.05); slab((0, -.034, .705), (.90, .02, .15), g.navy, r=.02); slab((-.25, -.040, .41), (.30, .02, .36), g.sky, r=.03); ball((-.25, -.055, .47), .075, sss('skinc', SKIN['c']), (1, .5, 1)); lathe([(0, 0), (.115, 0), (.105, .06), (.05, .10), (0, .105)], g.org, (-.25, -.050, .245), sy=.3); ball((-.25, -.045, .500), .080, clay('hr', '#17110D', .4), (1, .5, .8)); [slab((.18, -.040, z), (w, .02, .05), mm, r=.01) for z, w, mm in ((.53, .36, g.blue), (.43, .36, g.sky), (.33, .26, g.sky))]; slab((0, 0, .82), (.20, .05, .10), g.gold, r=.02); [tube([(q*.05, .01, .86), (q*.12, .02, 1.02), (q*.05, .03, 1.16)], .022, g.red) for q in (-1, 1)]
    elif n == 'mail':
        slab((0, .02, .42), (1.0, .10, .66), g.cream, r=.04); plate([(-.48, .73), (.48, .73), (0, .36)], .04, g.sky, -.035, bev=.02); [tube([(q*.47, -.045, .12), (q*.12, -.045, .42)], .012, g.sky) for q in (-1, 1)]; lathe([(0, 0), (.11, 0), (.12, .02), (.10, .045), (0, .05)], g.red, (0, -.060, .40), n=40).rotation_euler = (R(90), 0, 0)
    elif n == 'send':
        me = bpy.data.meshes.new('pl'); v = [(.56, -.02, .86), (-.52, -.10, .56), (-.10, -.06, .42), (.04, -.04, .06), (-.10, .10, .30)]; me.from_pydata(v, [], [(0, 1, 2), (0, 2, 3), (0, 4, 2), (2, 4, 3)]); o = bpy.data.objects.new('pl', me); bpy.context.scene.collection.objects.link(o); me.materials.append(g.blue); sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = .035; b = o.modifiers.new('b', 'BEVEL'); b.width = .01; b.segments = 3
        me = bpy.data.meshes.new('pm'); me.from_pydata([(.56, -.03, .865), (-.52, -.11, .575), (-.10, -.075, .435)], [], [(0, 1, 2)]); o = bpy.data.objects.new('pm', me); bpy.context.scene.collection.objects.link(o); me.materials.append(g.sky); sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = .02
        [cyl((-.30-i*.10, 0, .30-i*.085), (-.24-i*.10, 0, .335-i*.085), .018, g.yel, 14) for i in range(3)]
    elif n == 'video':
        slab((-.12, 0, .40), (.74, .34, .48), g.navy, r=.06); plate([(.27, .32), (.27, .50), (.52, .64), (.52, .18)], .22, g.blue, 0, bev=.03); [cyl((-.30+i*.32, -.03, .78), (-.30+i*.32, .10, .78), .165, g.dark, 48) for i in range(2)]; [cyl((-.30+i*.32, -.05, .78), (-.30+i*.32, -.02, .78), .075, g.gold, 32) for i in range(2)]; ball((-.36, -.175, .50), .040, m('rec', '#FF3B2B', .3, emit=2.)); slab((-.06, -.178, .32), (.36, .02, .06), g.sky, r=.01)
    elif n == 'image':
        slab((0, 0, .46), (.98, .07, .78), g.gold, r=.04); slab((0, -.032, .46), (.86, .03, .66), g.sky, r=.01); cyl((.24, -.045, .64), (.24, -.060, .64), .085, g.yel, 40); plate([(-.42, .15), (-.42, .34), (-.18, .58), (.06, .30), (.18, .42), (.42, .20), (.42, .15)], .02, g.green, -.052, bev=.004); plate([(-.42, .14), (-.42, .20), (.10, .34), (.42, .16), (.42, .14)], .02, g.teal, -.066, bev=.004)
    elif n == 'book':
        slab((0, 0, .10), (.92, .66, .06), g.red, r=.02); slab((.01, 0, .17), (.86, .60, .12), g.cream, r=.01); slab((0, 0, .245), (.92, .66, .05), g.red, r=.02); slab((.04, -.02, .285), (.74, .52, .04), g.blue, (0, 0, 14), .015); slab((.05, -.02, .345), (.68, .46, .09), g.cream, (0, 0, 14), .01); slab((.04, -.02, .405), (.74, .52, .04), g.blue, (0, 0, 14), .015); o = star((.03, -.02, .435), .13, g.yel); o.rotation_euler = (R(-90), 0, 0) if o else (0, 0, 0)
    elif n == 'barrier':
        [slab((0, 0, z), (1.06, .06, .17), g.white, r=.015) for z in (.62, .34)]; [plate([(-.46+i*.25, z-.085), (-.34+i*.25, z-.085), (-.26+i*.25, z+.085), (-.38+i*.25, z+.085)], .070, g.org, 0, bev=.004) for i in range(4) for z in (.62, .34)]; [slab((q*.38, .02, .42), (.07, .05, .82), g.steeld, r=.012) for q in (-1, 1)]; [slab((q*.38, 0, .03), (.10, .44, .06), g.dark, r=.02) for q in (-1, 1)]; [ball((q*.38, .0, .88), .070, m('lampo', '#FF8A1F', .2, emit=1.6, coat=1.)) for q in (-1, 1)]
    elif n[0] == 'f' and n[1:].isdigit(): face5(g, int(n[1:]))
    elif n == 'moon':
        me = [(math.cos(R(a))*.48, .5+math.sin(R(a))*.48) for a in range(62, 300, 7)]; inn = [(.20+math.cos(R(a))*.40, .56+math.sin(R(a))*.40) for a in range(276, 86, -7)]; plate(me+inn, .15, m('moonm', '#FFD36B', .35, emit=.25, coat=.6), 0, bev=.06); star((.26, -.02, .74), .13, g.yel); star((.42, 0, .42), .085, g.sky)
    elif n == 'rain':
        [ball((x, 0, z), r, g.white, (1, .8, 1)) for x, z, r in ((-.22, .62, .22), (.04, .74, .28), (.30, .62, .20), (.04, .58, .24))]; [ball((x, -.04, z), .055, g.blue, (.8, .8, 1.5)) for x, z in ((-.26, .26), (-.04, .14), (.18, .27), (.36, .15))]
    elif n == 'crown':
        plate([(-.44, .14), (-.52, .72), (-.24, .44), (0, .86), (.24, .44), (.52, .72), (.44, .14)], .16, g.gold, 0, bev=.03); [ball((x, -.02, z), .062, mm) for x, z, mm in ((-.52, .76, g.red), (0, .92, g.blue), (.52, .76, g.red))]; slab((0, -.09, .22), (.80, .03, .09), g.navy, r=.02); [ball((x, -.11, .22), .032, g.yel) for x in (-.26, 0, .26)]
    elif n == 'door':
        slab((0, .02, .52), (.66, .10, 1.06), g.cream, r=.02); slab((0, -.035, .50), (.54, .03, .98), g.navy, r=.01); slab((0, -.06, .50), (.50, .05, .94), g.red, r=.02); [slab((0, -.090, z), (.34, .02, .32), clay('redd', '#B92E22', .4), r=.02) for z in (.72, .30)]; ball((.18, -.125, .50), .042, g.gold); slab((0, -.16, .01), (.74, .30, .03), g.teal, r=.01)
    elif n == 'qr':
        slab((0, 0, .5), (.92, .07, .92), g.white, r=.07); random.seed(4)
        for (x, z) in ((-.27, .77), (.27, .77), (-.27, .23)): slab((x, -.040, z), (.27, .02, .27), g.navy, r=.02); slab((x, -.048, z), (.17, .02, .17), g.white, r=.01); slab((x, -.056, z), (.09, .02, .09), g.navy, r=.01)
        [slab((.06+i*.085-.0, -.040, .10+j*.085), (.070, .02, .070), g.navy, r=.006) for i in range(5) for j in range(5) if random.random() > .42]; [slab((-.04+i*.085, -.040, .52+j*.085), (.070, .02, .070), g.navy, r=.006) for i in range(2) for j in range(4) if random.random() > .35]
    elif n == 'tag':
        o = plate([(-.46, .50), (-.20, .80), (.46, .80), (.46, .20), (-.20, .20)], .07, g.green, 0, bev=.03); ring((-.26, -.045, .50), .065, .022, g.gold, (R(90), 0, 0)); T('₹', (.14, -.050, .50), .46, g.white, .012); tube([(-.27, -.05, .50), (-.44, -.10, .62), (-.52, -.02, .86), (-.40, .04, 1.0)], .014, g.cream)
    elif n == 'party':
        o = cyl((-.38, 0, .06), (.02, 0, .52), .02, g.red, 48, .22); [ring((-.38+.40*t, 0, .06+.46*t), .02+.20*t, .012, g.yel, (0, R(41), 0)) for t in (.45, .72, 1.)]; random.seed(3)
        for i in range(26): a = R(random.uniform(8, 84)); d = random.uniform(.30, .78); slab((.02+math.cos(a)*d*.8, random.uniform(-.14, .14), .50+math.sin(a)*d*.72), (.062, .016, .040), random.choice((g.red, g.blue, g.yel, g.teal, g.vio, g.green)), (random.uniform(0, 180), random.uniform(0, 180), 0), .006)
        tube([(.06, 0, .60), (.18, 0, .78), (.10, 0, .92), (.26, 0, 1.04)], .018, g.blue); tube([(.14, 0, .52), (.34, 0, .56), (.40, 0, .42), (.56, 0, .44)], .018, g.yel)
    elif n == 'aid':
        slab((0, 0, .36), (.96, .40, .62), g.white, r=.07); slab((0, -.205, .36), (.98, .03, .06), g.steeld, r=.01); tube([(-.18, 0, .66), (-.18, 0, .80), (.18, 0, .80), (.18, 0, .66)], .035, g.red); slab((0, -.215, .36), (.36, .03, .12), g.red, r=.015); slab((0, -.216, .36), (.12, .03, .36), g.red, r=.015)
    elif n == 'motor':
        slab((0, 0, .06), (1.04, .52, .10), g.org, r=.02); cyl((-.02, 0, .42), (.42, 0, .42), .27, g.blue, 56); [cyl((.02+i*.075, 0, .42), (.045+i*.075, 0, .42), .295, g.blue, 56) for i in range(5)]; slab((.20, 0, .17), (.36, .42, .16), g.blue, r=.03); cyl((-.40, 0, .42), (-.12, 0, .42), .28, g.gold, 64); [ring((-.37+i*.055, 0, .42), .278, .013, g.dark, (0, R(90), 0)) for i in range(5)]; [cyl((x, 0, .42), (x+.035, 0, .42), .335, g.gold, 64) for x in (-.45, -.12)]; slab((.20, -.10, .74), (.20, .14, .12), g.dark, r=.02)
    elif n == 'deal':
        for q, sk, sl in ((-1, 'c', g.navy), (1, 'b', g.red)): cyl((q*.60, 0, .40), (q*.30, 0, .48), .125, sl, 40, .115); cyl((q*.31, 0, .475), (q*.25, 0, .490), .118, g.white, 40); capsule((q*.24, 0, .49), (q*.04, -.02*q, .52), .090, sss('skin'+sk, SKIN[sk]), .100)
        [capsule((-.02+i*.012, -.115, .60-i*.062), (.13+i*.010, -.105, .565-i*.062), .034, sss('skinc', SKIN['c'])) for i in range(4)]; capsule((.02, -.06, .62), (-.10, -.085, .655), .036, sss('skinb', SKIN['b'])); [cyl((math.cos(R(a))*.30, 0, .66+math.sin(R(a))*.30), (math.cos(R(a))*.40, 0, .66+math.sin(R(a))*.40), .018, g.yel, 12) for a in (50, 90, 130)]
    elif n == 'mobile':
        slab((0, 0, .54), (.54, .09, 1.06), g.dark, (-8, 0, 0), .07, 6); slab((0, -.050, .535), (.47, .012, .95), g.navy, (-8, 0, 0), .03); slab((0, -.068, .60), (.26, .03, .34), g.gold, (-8, 0, 0), .02); [slab((q*.058, -.085, .598), (.105, .02, .30), g.steel, (-8, 0, 0), .008) for q in (-1, 1)]; slab((0, -.110, .25), (.32, .02, .08), g.yel, (-8, 0, 0), .02)
    elif n == 'call':
        pts = [(-.30, 0, .92), (-.42, 0, .70), (-.36, 0, .42), (-.14, 0, .18), (.14, 0, .10), (.36, 0, .20)]; tube(pts, .105, g.green, res=16)
        for (x, z, a) in ((-.20, .90, 28), (.34, .32, 62)): capsule((x-.10*math.cos(R(a)), 0, z+.10*math.sin(R(a))-.04), (x+.06*math.cos(R(a)), 0, z-.06*math.sin(R(a))-.0), .135, g.green)
        [tube([(.06+math.cos(R(a))*r, 0, .62+math.sin(R(a))*r) for a in range(8, 84, 9)], .030, mm) for r, mm in ((.20, g.yel), (.36, g.yel))]
    elif n == 'paper':
        slab((.05, .05, .50), (.70, .03, .94), g.sky, (0, 5, 0), .02); slab((0, 0, .50), (.70, .035, .94), g.white, r=.02); slab((-.12, -.025, .84), (.30, .012, .09), g.navy, r=.01); [slab((-.02+(0 if i < 3 else -.09), -.025, .70-i*.105), (.52 if i < 3 else .34, .010, .040), g.sky, r=.008) for i in range(5)]
        lathe([(0, 0), (.12, 0), (.13, .02), (.11, .045), (0, .05)], g.red, (.18, -.020, .20), n=40).rotation_euler = (R(90), 0, 0); star((.18, -.075, .20), .075, g.yel)
    elif n == 'wrench':
        cyl((-.24, 0, .24), (.24, 0, .76), .075, g.blue, 36); o = ring((.33, 0, .855), .145, .062, g.steel, (R(90), 0, 0)); a0 = 48
        plate([(-.33+math.cos(R(a0+b))*.20, .145+math.sin(R(a0+b))*.20) for b in range(-140, 141, 14)]+[(-.33+math.cos(R(a0+b))*.10, .145+math.sin(R(a0+b))*.10) for b in range(130, -131, -14)], .11, g.steel, 0, bev=.02).rotation_euler = (0, 0, 0)
        cyl((.24, 0, .755), (.275, 0, .79), .085, g.steel, 30); cyl((-.21, 0, .27), (-.255, 0, .225), .088, g.steel, 30)
    elif n == 'palette':
        plate([(math.cos(R(a))*(.50+.03*math.sin(R(3*a))), .50+math.sin(R(a))*(.40+.03*math.cos(R(2*a)))) for a in range(0, 360, 8)], .08, g.wood, 0, bev=.025); [ball((x, -.05, z), .085, mm, (1, .45, 1)) for x, z, mm in ((-.30, .60, g.red), (-.10, .74, g.yel), (.14, .74, g.green), (.32, .58, g.blue), (-.30, .38, g.vio))]; cyl((.06, -.06, .34), (.06, .06, .34), .085, g.navyd, 36); cyl((.10, -.16, .20), (.50, -.16, .96), .026, g.navy, 20); cyl((.07, -.16, .14), (.10, -.16, .20), .040, g.gold, 20, .030); ball((.045, -.16, .09), .055, g.org, (.8, .8, 1.3))
    elif n == 'map':
        for i, (q, mm) in enumerate(((-1, g.green), (0, g.sky), (1, g.green))): slab((q*.32, 0, .42), (.335, .030, .72), g.cream, (0, 0, 16 if i % 2 else -16), .012); slab((q*.32, -.020, .42), (.30, .016, .66), mm, (0, 0, 16 if i % 2 else -16), .006)
        tube([(-.40, -.09, .20), (-.20, -.05, .36), (.02, -.05, .30), (.24, -.08, .52)], .020, g.white); cyl((.24, -.09, .54), (.24, -.09, .74), .020, g.steel, 14); ball((.24, -.09, .86), .125, g.red); ball((.24, -.200, .87), .045, g.white, (1, .4, 1))
    else: return old(n)
things.draw = draw2
NAMES = 'ok no id mail send video image book barrier f1 f2 f3 f4 f5 moon rain crown door qr tag party aid motor deal mobile call paper wrench palette map'.split()
if __name__ == '__main__':
    if sys.argv[-1] == 'dry':
        import traceback
        for n in NAMES:
            try: start(64, 32, 1); draw2(n); print('ok', n, len(bpy.data.objects))
            except Exception: print('BAD', n); traceback.print_exc(limit=-2)
        sys.exit()
    for job in sys.argv[sys.argv.index('--')+1:]:
        n, out = job.split(':'); sc = start(240, 240, 56, exposure=.30); world(sc, lin('#E6EEFA'), .75); draw2(n); studio(1.7, at=(0, 0, .5)); noshadow()
        d = Vector((-.50, -1, .42)).normalized() if n[0] != 'f' and n not in ('deal',) else Vector((-.10, -1, .14)).normalized(); cam = camera(tuple(Vector((0, 0, .5))+d*6), (0, 0, .5), lens=50, ortho=1.3); frame(sc, cam); shoot(out)
