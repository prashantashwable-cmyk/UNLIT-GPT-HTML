# faces.py -- SPP name:out ... : the heads of the family for round buttons
from base import *
a = sys.argv[sys.argv.index('--')+1:]; SPP = int(a[0])
for job in a[1:]:
    n, out = job.split(':'); sc = start(300, 300, SPP, True, .52, bounces=5); world(sc, lin('#EAF1FB'), .75); who(n, 0, 0, 0, 1, 0, pose='down'); studio(1.0, at=(0, 0, .72)); camera((0, -6, .80), (0, 0, .735), ortho=.42, fit='HORIZONTAL'); shoot(out)
