#!/usr/bin/env python3
"""SKY-279: the before/after sheet from tools/sky279-shots.mjs's pictures and info-*.json (tools/sky261-sheet.py's layout).
   python3 tools/sky279-sheet.py <shots dir> <out.jpg> [view,view,...]
   Each row: <view>-before.png and <view>-after.png side by side, with the frame's counts under them; CROP=1 adds the
   sky strip (the top fifth) enlarged under each row."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
ROWS = (sys.argv[3] if len(sys.argv) > 3 else 'zeelich-dusk,zeelich-dusk-up,zeelich-night,zeelich-night-up,zeelich-noon,zeelich-harbour-noon,zeelich-harbour-night,dawn,dawn-sun,noon,title-dawn,title-noon,title-noon-up').split(',')
NAMES = {'dawn-sun': 'dawn from the pier, towards the rising sun', 'zeelich-dusk': 'Zeelich: the sky pier in the blue hour', 'zeelich-night': 'Zeelich at night, towards its moon',
         'zeelich-noon': 'Zeelich by day', 'zeelich-dusk-up': 'Zeelich, blue hour: camera tipped up (the dome)', 'zeelich-night-up': 'Zeelich, night: camera tipped up (the dome)',
         'zeelich-harbour-noon': 'Zeelich: Knartas harbour (its sea) by day', 'zeelich-harbour-night': 'Zeelich: Knartas harbour at night',
         'title-dawn': 'the title fly-over at dawn', 'title-noon': 'the title fly-over at noon', 'title-noon-up': 'the title at noon: camera tipped up (its clouds)','dawn': 'dawn from the pier, south over the sea', 'noon': 'noon, the pier towards the lighthouse', 'golden': 'the golden hour, the same view',
         'sunset': 'sunset from the pier', 'blue': 'the blue hour, towards the lighthouse', 'night': 'night, towards the lighthouse', 'night-lh': 'night, towards the lighthouse', 'title-sunset': 'the title fly-over at sunset', 'title-night': 'the title fly-over at night',
         'rain': 'the pier in the rain (noon)', 'zeelich': 'Zeelich: the landing at sunset', 'zeelich-night': 'Zeelich at night'}
TW, TH, PAD, HEAD = int(os.environ.get('TW', 600)), int(os.environ.get('TH', 338)), 8, 74
CROP = os.environ.get('CROP') == '1'
CH = int(TW * 0.22) if CROP else 0   # (the sky strip's height on the sheet)
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(15), font(12), font(19)
info = {}
for tag in ('before', 'after'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info.update(json.load(open(p))['res'])
W = PAD + 2 * (TW + PAD)
RH = TH + CH + 44 + PAD
H = HEAD + len(ROWS) * RH + 10
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 10), 'SKY-279: the sky, before (?sky279=old: SKY-261) | after (the default), High, 1280x720, the play camera (Near)', fill=(240, 240, 240), font=FT)
d.text((PAD, 40), 'automated runtime only (SwiftShader, headless Chromium): the pictures show the look; counts are one frame\'s; no GPU time', fill=(220, 200, 140), font=FS)
y = HEAD
for r in ROWS:
    for i, tag in enumerate(('before', 'after')):
        p = os.path.join(D, f'{r}-{tag}.png')
        x = PAD + i * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            S.paste(im.resize((TW, TH), Image.LANCZOS), (x, y))
            if CROP:
                w, h = im.size
                S.paste(im.crop((w // 4, 0, w * 3 // 4, int(w * 0.5 * CH / TW))).resize((TW, CH), Image.LANCZOS), (x, y + TH))   # (the middle half's top: the sky, about twice as large)
        k = info.get(f'{r}-high-{tag}', {})
        d.text((x, y + TH + CH + 3), f"{NAMES.get(r, r)}  -  {tag.upper()}", fill=(255, 220, 120) if tag == 'after' else (210, 210, 210), font=F)
        if k and k.get('calls') is not None:
            d.text((x, y + TH + CH + 23), f"draws {k.get('calls')}  ·  {round(k.get('tris', 0) / 1000)}k tris  ·  programs {k.get('programs')}  ·  textures {k.get('textures')}  ·  sky {k.get('state')}", fill=(170, 170, 170), font=FS)
    y += RH
if os.environ.get('NOTE'): d.text((PAD, 56), os.environ['NOTE'], fill=(200, 200, 200), font=FS)
S.save(OUT, quality=86, optimize=True)
print('wrote', OUT, S.size)
