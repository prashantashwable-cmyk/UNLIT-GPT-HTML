# climbers.py -- SPP OUTDIR : the five of the family, standing and waving, for the film
from base import *
a = sys.argv[sys.argv.index('--')+1:]; SPP, D = int(a[0]), a[1]
for n, out in (('aai', 'aai'), ('baba', 'baba'), ('aaji', 'aaji'), ('aajoba', 'ajoba'), ('tai', 'me')):
    for pose in ('down', 'wave'):
        sc = start(400, 640, SPP, True, .56, bounces=5); world(sc, lin('#EAF1FB'), .75); who(n, 0, 0, 0, 1, -6, pose=pose); studio(1.05, at=(0, 0, .5)); camera((0, -6, .47), (0, 0, .47), ortho=1.04, fit='VERTICAL'); shoot(D+'/c_%s_%s.png' % (out, pose[0]))
