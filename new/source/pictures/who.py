# who.py -- NAME full|head OUT  : one person alone on a clear ground
from kit3 import *; from cast import CAST
a = sys.argv[sys.argv.index('--')+1:]
for job in a:
    n, kind, out = job.split(':'); full = kind == 'full'
    sc = start(420, 780, 44) if full else start(288, 288, 48); world(sc, lin('#E4ECF8'), .60); person(0, 0, 0, 1, turn=-7, **CAST[n]); studio(1.45, at=(0, 0, .55)); 
    if full: floor_shadow(); camera((0, -6, 1.02), (.018, 0, .475), lens=50, ortho=1.06)
    else: camera((0, -6, .90), (0, 0, .735), lens=50, ortho=.43)
    shoot(out)
