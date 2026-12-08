# #68 stage 4: captures/p68-s4/sheet.jpg — every viewpoint before (&p68s4=old: stage 3) | after by day | after by night,
# with the draws and triangles of each (tools/p68-s3-shots.mjs stats.json), and Citadel's three beside them. Run from lba3/.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-s4'; W, H, PAD, LAB = 640, 360, 6, 20
COLS = [('before', 'before (stage 3), day'), ('after', 'after, day'), ('after-night', 'after, night')]
ST = {c: (json.load(open(f'{D}/{c}/stats.json')) if os.path.exists(f'{D}/{c}/stats.json') else {}) for c, _ in COLS}
NAMES = {'00-overview': 'overview from the south', '01-quay': 'the quay by the ferry pier', '22-street-bunting': "the street from the quay: bunting", '03-tavern-corner': "the tavern's corner",
  '04-west-green': 'the west green: the old well', '21-west-meadow': 'the west meadow', '18-windmill': 'the windmill on the west lawn', '19-bandstand': 'the bandstand on the east lawn',
  '20-beach-boat': 'a boat drawn up on the west beach', '05-kitchen-garden': 'a kitchen garden in the lower town', '07-back-yard-east': "the harbour front's back yard, east",
  '08-east-lawn': 'the east lawn', '09-upper-terrace': 'the upper terrace', '10-library-gardens': "the Library's gardens", '11-market': "the old grounds' market corner", '12-crops': 'the old grounds: the crops',
  '13-west-pier': "the west landing's pier"}
CIT = [('cit-square', 'Citadel: the square'), ('cit-twinsen-street', "Citadel: Twinsen's street"), ('cit-harbour', 'Citadel: the harbour')]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
rows = list(NAMES); n = len(rows) + 1
S = Image.new('RGB', (PAD + 3 * (W + PAD), 26 + n * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), '#68 stage 4, Principal Island (?principal68=1): before (&p68s4=old: stage 3) | after by day | after by night. Balanced, 1280x720. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
def cell(path, x, y, text):
    if os.path.exists(path): S.paste(Image.open(path).convert('RGB').resize((W, H)), (x, y + LAB))
    else: d.rectangle([x, y + LAB, x + W, y + LAB + H], fill='#22252b')
    d.text((x, y + 3), text, fill='#d8d0b8', font=F)
for r, k in enumerate(rows):
    y = 26 + r * (H + LAB + PAD)
    for c, (col, lab) in enumerate(COLS):
        s = ST[col].get(k); cell(f'{D}/{col}/{k}.jpg', PAD + c * (W + PAD), y, f'{lab}: {NAMES[k]}' + (f"  ({s['calls']} draws, {round(s['tris'] / 1000)}k tris)" if s else ''))
y = 26 + len(rows) * (H + LAB + PAD)
for c, (k, name) in enumerate(CIT):
    s = ST['after'].get(k); cell(f'{D}/after/{k}.jpg', PAD + c * (W + PAD), y, name + (f"  ({s['calls']} draws, {round(s['tris'] / 1000)}k tris)" if s else ''))
S.save(f'{D}/sheet.jpg', quality=84); print(S.size)
small = ['00-overview', '18-windmill', '21-west-meadow', '22-street-bunting', '08-east-lawn', '19-bandstand']
T = Image.new('RGB', (PAD + 2 * (W + PAD), 26 + len(small) * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(T); S = T
d.text((PAD, 6), '#68 stage 4: before (stage 3) | after, by day. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
for r, k in enumerate(small):
    for c, (col, lab) in enumerate(COLS[:2]): cell(f'{D}/{col}/{k}.jpg', PAD + c * (W + PAD), 26 + r * (H + LAB + PAD), f'{lab}: {NAMES[k]}')
T.save(f'{D}/sheet-small.jpg', quality=84); print(T.size)
