import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from things import *
sc = start(900, 900, 90, exposure=.30); world(sc, lin('#E6EEFA'), .75); draw('lift'); studio(1.7, at=(0, 0, .5)); noshadow()
d = Vector((-.50, -1, .42)).normalized(); cam = camera(tuple(Vector((0, 0, .5))+d*6), (0, 0, .5), lens=50, ortho=1.3); frame(sc, cam); shoot(HERE + '/out/icon_lift.png')
