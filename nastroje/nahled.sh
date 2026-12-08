#!/bin/bash
# nahled.sh PLAN out.png casy...
cd "$(dirname "$0")/../vizual3d"; P=$1; O=$2; shift 2; files=()
for t in "$@"; do z=$(python3 -c "
import json;p=json.load(open('plan/$P.json'));print(next((i for i,z in enumerate(p['zabery']) if z['od']<=$t<z['do']),len(p['zabery'])-1))")
node render.js still out/n-$t.png $t "plan=$P&zaber=$z" >/dev/null 2>/tmp/nahled-err.txt || cat /tmp/nahled-err.txt; files+=(out/n-$t.png); done
python3 - "$O" "${files[@]}" <<'PY'
import sys
from PIL import Image, ImageDraw, ImageFont
o=sys.argv[1]; fs=sys.argv[2:]; W,H=360,640
c=Image.new('RGB',(W*len(fs),H)); f=ImageFont.truetype('fonts/Anton-Regular.ttf',36)
for i,p in enumerate(fs):
    im=Image.open(p).resize((W,H)); d=ImageDraw.Draw(im); d.text((8,4),p.split('n-')[1][:-4]+'s',font=f,fill='red'); c.paste(im,(i*W,0))
c.save(o)
PY
