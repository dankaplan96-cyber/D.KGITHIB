# SIGNS-613: captures/signs613/sheet.jpg, each fixed pair before (?signs613=old) | after, from the play camera.
# Run from lba3/:
#   SERVE=1 Q='signs613=old' node tests/lib/spotshots.mjs captures/signs613/before tools/signs613-spots.json
#   SERVE=1 node tests/lib/spotshots.mjs captures/signs613/after tools/signs613-spots.json
#   python3 tools/signs613-sheet.py        (turns the new .png frames into .jpg, then writes the sheet)
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/signs613'
spots = [{'name': 'bugst', 'label': 'Citadel, lighthouse junction: the Bug St. sign 3.7 m from the finger post (part 1)'}] + json.load(open('tools/signs613-spots.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: F = FB = ImageFont.load_default()
def frame(v, n):
    j, p = f'{D}/{v}/{n}.jpg', f'{D}/{v}/{n}.png'
    if os.path.exists(p) and n not in ('bugst', 'bugst2'):   # (part 1's two frames stay as they were committed)
        Image.open(p).convert('RGB').save(j, quality=86); os.remove(p)
    return Image.open(j if os.path.exists(j) else p).convert('RGB')
W, H, PAD, LAB, TOP = 800, 450, 8, 24, 30
S = Image.new('RGB', (PAD + 2 * (W + PAD), TOP + len(spots) * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 7), 'SIGNS-613: left ?signs613=old (before), right the default (after). Play camera, 1280x720, noon. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
for i, s in enumerate(spots):
    y = TOP + i * (H + LAB + PAD)
    d.text((PAD, y + 3), s.get('label', s['name']), fill='#f0d890', font=FB)
    for k, v in enumerate(['before', 'after']):
        x = PAD + k * (W + PAD)
        S.paste(frame(v, s['name']).resize((W, H), Image.LANCZOS), (x, y + LAB))
        d.rectangle((x, y + LAB, x + 62, y + LAB + 20), fill='#14161a'); d.text((x + 5, y + LAB + 2), v, fill='#e8e0c8', font=F)
S.save(f'{D}/sheet.jpg', quality=84); print(f'{D}/sheet.jpg', S.size)
