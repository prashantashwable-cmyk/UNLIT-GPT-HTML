# door.py -- PART OUT W SPP : the lift door of the invitation, in four layers with the same camera:  wall (the opening is empty), in (the cabin), doors (closed), toran (flowers over the door).
from base import *
a = sys.argv[sys.argv.index('--')+1:]; PART, OUT, W, SPP = a[0], a[1], int(a[2]), int(a[3]); random.seed(5)
H = int(W*16/9); sc = start(W, H, SPP, True, .42 if PART == 'wall' else .30, bounces=7); world(sc, lin('#F1ECE2'), .55); g = C()
OW, OH, FW, FH = .98, 2.02, 1.62, 2.88
gold = m('fr', '#D9A441', .30, 1., .10, 9, stretch=(1, 1, 14)); steel = m('st', '#C9CFD8', .30, 1., .12, 7, stretch=(1, 1, 22), aniso=.4); wood = m('wd', '#A9713F', .45, 0, .05, 5, .22, coat=.35, stretch=(6, 6, .5)); woodd = m('wdd', '#7C4E2A', .5, 0, .05, 5, .2, coat=.2, stretch=(6, 6, .5)); cream = m('crm', '#F6EAD6', .6)
if PART == 'wall':
    back = m('bk', '#7A4A27', .6)
    for s in (-1, 1): box((s*(OW/2+.09+.30), .10, 1.4), (.60, .06, 3.2), back, bev=0)
    box((0, .10, OH+.32+.30), (1.9, .06, .62), back, bev=0)
    x = OW/2+.105                                      # slats of wood left and right of the frame
    while x < .95:
        for s in (-1, 1): box((s*(x+.021), .045, (OH+.33)/2), (.042, .07, OH+.33), wood, bev=.008, seg=3)
        x += .058
    x = -.93
    while x < .95: box((x, .045, OH+.345+.33), (.042, .07, .66), wood, bev=.008, seg=3); x += .058
    for s in (-1, 1): box((s*(OW/2+.045), 0, OH/2+.02), (.09, .22, OH+.05), gold, bev=.012, seg=4)
    box((0, -.006, OH+.155), (OW+.186, .236, .31), gold, bev=.012, seg=4); box((0, -.122, OH+.140), (.46, .012, .19), g.dark, bev=.02, seg=4)
    fl = m('fl', '#E9DFD0', .16, 0, 0, 2, .06, coat=.6); box((0, -1.2, -.03), (4, 2.7, .06), fl, bev=0)
    P = [('#F28C1A', .40, 26, .030), ('#FFC23D', .345, 24, .026), ('#D94F72', .285, 20, .030), ('#FDFDFB', .225, 18, .022), ('#1C918A', .17, 14, .026), ('#FFC23D', .11, 9, .026), ('#C8324A', .045, 5, .026)]
    for c, r, n, s in P:                                # rangoli
        for i in range(n): q = i*math.tau/n; o = ball((math.cos(q)*r, -.80+math.sin(q)*r, .004), s, m('r'+c, c, .8), (1.25, .75, .16)); o.rotation_euler = (0, 0, q)
    for i in range(12): q = i*math.tau/12; o = ball((math.cos(q)*.475, -.80+math.sin(q)*.475, .004), .045, m('r#2E9E5B', '#2E9E5B', .8), (1.3, .5, .12)); o.rotation_euler = (0, 0, q)
    light('AREA', (0, -3.2, 3.4), 95, '#FFF0DC', 2.2, at=(0, 0, 1.2)); light('AREA', (-2.4, -2.4, 1.6), 34, '#D8E6FF', 1.4, at=(0, 0, 1.2)); light('AREA', (0, -.9, 2.6), 9, '#FFDFA8', .7, at=(0, 0, 1.9))
if PART == 'in':
    cw, cd, ch = 1.22, 1.15, 2.26; y0 = .14; bw = m('bw', '#C98A4E', .34, 0, .04, 4, .2, coat=.5, stretch=(5, 5, .4)); lit = m('lit', (1, .86, .58), .5, emit=9)
    box((0, y0+cd, ch/2), (cw, .03, ch), bw, bev=0); [box((s*cw/2, y0+cd/2, ch/2), (.03, cd, ch), cream, bev=0) for s in (-1, 1)]; box((0, y0+cd/2, -.02), (cw, cd+.4, .04), m('cf', '#EADCC6', .18, coat=.5), bev=0); box((0, y0+cd/2, ch), (cw, cd, .03), cream, bev=0)
    for x in (-.40, .40): box((x, y0+cd-.022, ch/2), (.012, .012, ch), g.gold, bev=0)
    [box((s*(cw/2-.03), y0+cd-.03, ch/2), (.022, .022, ch), lit, bev=0) for s in (-1, 1)]; box((0, y0+cd-.05, ch-.03), (cw-.1, .03, .02), lit, bev=0)
    for i in range(3): cyl((-.34+i*.34, y0+cd*.55, ch-.03), (-.34+i*.34, y0+cd*.55, ch-.018), .075, lit, 40)
    cyl((-.46, y0+cd-.09, .92), (.46, y0+cd-.09, .92), .018, g.gold, 24); [cyl((s*.44, y0+cd-.09, .92), (s*.44, y0+cd, .92), .012, g.gold, 16) for s in (-1, 1)]
    light('AREA', (0, y0+cd*.5, ch-.05), 42, '#FFE6BD', .9, (0, 0, 0), .8); light('AREA', (0, -1.6, 1.5), 16, '#FFF2DF', 1.2, at=(0, 1, 1.1))
if PART == 'doors':
    for s in (-1, 1):
        box((s*OW/4, .06, OH/2), (OW/2-.004, .04, OH), steel, bev=.004); q = s*OW/4
        for z, r in ((1.44, .23),):                    # a gold lotus, half on each door leaf
            for k in range(5):
                an = R(-64+k*32); cx, cz = 0, z
                if (math.sin(an)*s) >= -.01: tube([(cx, .036, cz-.10), (cx+math.sin(an)*r*.55-math.cos(an)*.055*s, .034, cz-.10+math.cos(an)*r*.75+.02), (cx+math.sin(an)*r*1.35, .034, cz-.10+math.cos(an)*r*1.5+.03), (cx+math.sin(an)*r*.55+math.cos(an)*.055*s, .034, cz-.10+math.cos(an)*r*.75+.02), (cx, .036, cz-.10)], .0068, g.gold)
        for z in (.40, .46, 1.02, 1.08, 1.80, 1.86): box((q, .036, z), (OW/2-.03, .008, .010), g.gold, bev=.002)
        box((s*(OW/2-.035), .036, OH/2), (.010, .008, OH-.06), g.gold, bev=.002); box((s*.03, .036, OH/2), (.010, .008, OH-.06), g.gold, bev=.002)
    light('AREA', (0, -3.0, 3.2), 80, '#FFF0DC', 2.0, at=(0, 0, 1.1)); light('AREA', (-2.4, -2.0, 1.4), 40, '#CFE0FF', 1.2, at=(0, 0, 1.1)); light('AREA', (2.2, -1.6, .6), 14, '#FFD9A0', .8, at=(0, 0, .9))
if PART == 'toran':
    o1 = m('ma', '#F28C1A', .75, 0, .6, 40); o2 = m('mb', '#FFB81E', .75, 0, .6, 40); lf = m('lf', '#2F8A43', .5, coat=.2); lfd = m('lfd', '#236C35', .5, coat=.2); y = -.17; top = OH+.455
    def flower(x, z, r, mm): ball((x, y, z), r, mm, (1, .8, .86)); ball((x, y-.012, z), r*.62, mm, (1, .9, .9))
    n = 27
    for i in range(n): flower(-.62+i*1.24/(n-1), top, .029, o1 if i % 2 else o2)
    for k in range(4):                                 # four bows
        x0, x1 = -.60+k*.30, -.30+k*.30
        for i in range(12): t = i/11; flower(x0+(x1-x0)*t, top-.02-.115*math.sin(math.pi*t), .022, o2 if i % 2 else o1)
    for k in range(5):                                 # a string and mango leaves between the bows
        x = -.60+k*.30
        for i in range(8 if k in (0, 4) else 1): flower(x, top-.05-i*.047, .025, o1 if i % 2 else o2)
        zz = top-.05-(8 if k in (0, 4) else 1)*.047
        for q in (-26, 0, 26): e = ball((x+math.sin(R(q))*.045, y-.01, zz-.035), .055, lf if q else lfd, (.30, .12, 1.)); e.rotation_euler = (0, -R(q)*-1, 0)
    light('AREA', (0, -3.0, 3.6), 80, '#FFF0DC', 1.6, at=(0, 0, 2.1)); light('AREA', (-2.2, -2.0, 1.4), 24, '#DCE8FF', 1.2, at=(0, 0, 2.0))
camera((0, -6.2, 1.30), (0, 0, 1.30), 6.2*36/FH, shift=(0, (1.11-1.30)/FH)); shoot(OUT)
