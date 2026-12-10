#!/usr/bin/env python3
"""VISUAL-286: the before/after sheet (1280 x 720) from tools/visual286-shots.mjs's pictures, info-*.json and spots.json
(tools/sky279-sheet.py's pattern, in one screen).
   python3 tools/visual286-sheet.py <shots dir> <out.jpg> [view,view,view]
Three columns (the views), two rows: BEFORE (?visual286=old) over AFTER (the default), each with the frame's counts;
under them the same spot enlarged (2x the sky, 1.5x a school), before | after (the horizon for the rain, the school for the fish)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
COLS = (sys.argv[3] if len(sys.argv) > 3 else 'rain-dusk-w,desert-fish,knartas-fish').split(',')
NAMES = {'rain-dusk': 'Citadel pier, rain, dusk (south)', 'rain-dusk-w': 'Citadel pier, rain, dusk (west)', 'storm-noon': 'Citadel pier, storm, noon',
         'clear-noon': 'Citadel pier, clear noon', 'desert-fish': 'Desert Island shallows, noon', 'p68-fish': 'Principal Island shallows, noon',
         'knartas-fish': "Zeelich: Knartas' harbour, noon"}
W, H, PAD, HEAD = 1280, 720, 8, 44
# (the rain views' crop centre: a shaft in the play camera's sky strip, picked from the after picture; CROPC=x,y overrides)
SKYC = {'rain-dusk-w': (900, 40), 'rain-dusk': (1000, 35), 'storm-noon': (1000, 35)}
# (the fish views: 1.5x, so a whole school fits; the school's centre nudged to where it swam in the frame)
ZOOM = {'desert-fish': 1.5, 'p68-fish': 1.5, 'knartas-fish': 1.5}
OFF = {'knartas-fish': (-45, -45)}
if os.environ.get('CROPC'): SKYC[COLS[0]] = tuple(int(t) for t in os.environ['CROPC'].split(','))
TW = (W - PAD * 4) // 3; TH = TW * 9 // 16; LAB = 30
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(12), font(10), font(15)
info, spots = {}, {}
for tag in ('before', 'after'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info.update(json.load(open(p))['res'])
if os.path.exists(os.path.join(D, 'spots.json')): spots = json.load(open(os.path.join(D, 'spots.json')))
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 6), 'VISUAL-286: rain shafts and fish in more seas. BEFORE (?visual286=old) | AFTER (default). High, 1280x720, play camera (Near)', fill=(240, 240, 240), font=FT)
d.text((PAD, 26), 'automated runtime only (SwiftShader, headless Chromium): the look and one frame\'s counts; no GPU time. Bottom: the same spot enlarged, before | after', fill=(220, 200, 140), font=FS)
CY = HEAD + 2 * (TH + LAB)
CH = H - CY - 22
for c, v in enumerate(COLS):
    x = PAD + c * (TW + PAD)
    for r, tag in enumerate(('before', 'after')):
        y = HEAD + r * (TH + LAB)
        p = os.path.join(D, f'{v}-{tag}.png')
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            S.paste(im.resize((TW, TH), Image.LANCZOS), (x, y))
            # the enlarged crop: half the column each, 2x
            w, h = im.size
            cw, ch = TW // 2 - 2, CH
            sp = spots.get(v, {})
            if 'sx' in sp: cx, cy = int(sp['sx']) + OFF.get(v, (0, 0))[0], int(sp['sy']) + OFF.get(v, (0, 0))[1]
            else: cx, cy = SKYC.get(v, (w // 2, int(h * 0.06)))   # (the rain: the sky strip over the horizon)
            z = ZOOM.get(v, 2.0); bw, bh = int(cw / z), int(ch / z)
            x0 = max(0, min(w - bw, cx - bw // 2)); y0 = max(0, min(h - bh, cy - bh // 2))
            S.paste(im.crop((x0, y0, x0 + bw, y0 + bh)).resize((cw, ch), Image.LANCZOS), (x + r * (cw + 4), CY))
        k = info.get(f'{v}-high-{tag}', {})
        d.text((x, y + TH + 1), f"{NAMES.get(v, v)} - {tag.upper()}", fill=(255, 220, 120) if tag == 'after' else (210, 210, 210), font=F)
        if k.get('calls') is not None:
            d.text((x, y + TH + 15), f"draws {k['calls']} · {round(k.get('tris', 0) / 1000)}k tris · programs {k['programs']} · textures {k['textures']} · fish drawn {k.get('fishDrawn', 0)}", fill=(170, 170, 170), font=FS)
    d.text((x, CY + CH + 3), f'enlarged {ZOOM.get(v, 2.0):g}x: BEFORE | AFTER', fill=(170, 170, 170), font=FS)
S.save(OUT, quality=88, optimize=True)
print('wrote', OUT, S.size)
