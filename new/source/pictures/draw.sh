#!/bin/sh
# Draws the pictures of the new look and puts them, small, into ../assets/img. Every person, room and thing is a few lines of Python.
# Needs a Python with Blender inside:  pip install bpy==4.5.18 pillow numpy
# Use:  sh draw.sh people|things|rooms|house|steps|halls|cabins|icon [names]     PY=python3 QUICK=1 (small and rough, to try a change)
cd "$(dirname "$0")" || exit 1; PY=${PY:-python3}; W=$1; [ -n "$W" ] || { sed -n 2,5p "$0"; exit 1; }; shift; mkdir -p out/t out/r out/b out/s
q() { if [ -n "$QUICK" ]; then echo "$2"; else echo "$1"; fi; }
case $W in
  people) J=""; for n in ${*:-tech techf field fieldf sales salesf admin adminm qc qcf fin finm owner ownerf sup supf part partf cust custf kid}; do J="$J $n:full:out/w_$n.png $n:head:out/h_$n.png"; done; $PY who.py -- $J && $PY small.py people ;;
  things) A="helmet camera coins lift bell chat clip truck siren pin pen key cal scale toolbox tea calc wallet phone shield lock cap trophy box warn hourglass scooter folder ladder horn search gear chart cloud star team plan lang power help mic gift bank card bill bulb stop home bin print medal flag person target bricks rail tape sun eye spark puzzle clock car tower"
    Z="ok no id mail send video image book barrier f1 f2 f3 f4 f5 moon rain crown door qr tag party aid motor deal mobile call paper wrench palette map"; J=""; K=""
    for n in ${*:-$A $Z}; do case " $A " in *" $n "*) J="$J $n:out/t/$n.png" ;; *) K="$K $n:out/t/$n.png" ;; esac; done
    [ -z "$J" ] || $PY things.py -- $J || exit 1; [ -z "$K" ] || $PY things2.py -- $K || exit 1; $PY small.py things ;;
  rooms) J=""; for n in ${*:-hq office sales fin store site shop lobby street}; do J="$J $n:out/r/$n.png:1500:600:$(q 36 6)"; done; $PY rooms.py -- $J && $PY small.py rooms ;;
  house) for i in ${*:-1 2 3 4 5 6 7 8 9 10 11}; do $PY tower.py -- car$i out/b/car$i.png 440 540 $(q 40 6) || exit 1; done; for n in lit dark; do $PY tower.py -- $n out/b/$n.png $(q '1000 2500 30' '400 1000 6') || exit 1; done; $PY small.py house floors ;;
  steps) for i in ${*:-0 1 2 3 4 5 6 7 8 9 10 11 12}; do $PY steps3.py -- $i out/s/s$i.png $(q '660 868 28' '330 434 6') || exit 1; done; $PY small.py steps ;;
  halls) $PY hall.py -- out/hall.png $(q '860 1861 40' '430 930 6') && $PY hallw.py -- out/hallw.png $(q '1760 866 40' '880 433 6') && $PY small.py hall ;;
  cabins) for n in ${*:-good better best}; do $PY cabins.py -- $n out/c_$n.png $(q '1120 900 44' '560 450 8') || exit 1; done; $PY small.py cabins ;;
  icon) $PY icon3.py && $PY icon_make.py ;;
  *) echo "not known: $W"; exit 1 ;;
esac
