#!/bin/sh
# Draws every picture of the customer app and puts it, small, into ../../img.   Needs a Python with Blender inside:  pip install bpy==4.5.18 pillow numpy
# Use:  PY=python3 sh all.sh          QUICK=1 draws small and rough, to try a change
cd "$(dirname "$0")" || exit 1; PY=${PY:-python3}; mkdir -p out; O=$PWD/out; q() { if [ -n "$QUICK" ]; then echo "$2"; else echo "$1"; fi; }
[ -n "$SKIP_HOUSE" ] || $PY house.py -- $O/house.png $(q '1000 30' '420 8')
for n in 4 6 8; do $PY cabin.py -- $n $O/cab$n.png $(q '420 40' '300 10'); done
[ -n "$SKIP_HOUSE" ] || POSE=b $PY house.py -- $O/house_b.png $(q '1000 30' '420 8')
$PY tower.py -- $O/tower.png $(q '560 60' '300 12'); $PY climbers.py -- $(q 40 8) $O; FILM=1 $PY everest.py -- $O/peak.png $(q '1500 1500 30' '640 640 8'); $PY street.py -- $O/street.png $(q '1200 1500 44' '400 500 12')
$PY everest.py -- $O/everest.png $(q '1500 1500 30' '640 640 8'); $PY flats.py -- $O/flats.png $(q '2000 28' '900 8'); $PY hills.py -- $O/hills.png $(q '1800 600 24' '900 300 8')
$PY faces.py -- $(q 40 8) aai:$O/w_aai.png baba:$O/w_baba.png aaji:$O/w_aaji.png aajoba:$O/w_ajoba.png tai:$O/w_me.png
for n in elephant kite ladoo chai can gas bag gudi diya modak; do $PY bits.py -- $n $O/b_$n.png $(q '640 48' '260 10'); done
for n in panel sun t_sun t_batt t_inv t_bat; do $PY sun.py -- $n $O/$n.png $(q '640 48' '300 12'); done
for p in wall in doors toran; do $PY door.py -- $p $O/d_$p.png $(q '1000 40' '420 14'); done
$PY cut.py
