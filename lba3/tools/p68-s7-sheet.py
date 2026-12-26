# #68 stage 7: captures/p68-s7/sheet.jpg — every viewpoint before (&p68s7=old: stage 6) | after by day | after by night,
# with the draws and triangles of each (tools/p68-s3-shots.mjs stats.json), and Citadel's three beside them. Run from lba3/.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-s7'; W, H, PAD, LAB = 640, 360, 6, 20
COLS = [('before', 'before (stage 6), day'), ('after', 'after, day'), ('after-night', 'after, night')]
ST = {c: (json.load(open(f'{D}/{c}/stats.json')) if os.path.exists(f'{D}/{c}/stats.json') else {}) for c, _ in COLS}
NAMES = {'30-approach': "the ferry's way in", '33-pier-seaward': 'from the pier, seaward', '31-tide-line': 'the west beach: the tide line', '20-beach-boat': 'the beached boats and the net racks',
  '32-door-path': "a new house's door path", '26-west-houses': 'the houses west of the green', '27-east-houses': 'the houses along the east shore path', '29-north-farm': 'the north farm',
  '21-west-meadow': 'the west meadow', '08-east-lawn': 'the east lawn', '18-windmill': 'the windmill', '00-overview': 'overview from the south', '01-quay': 'the quay by the ferry pier',
  '22-street-bunting': 'the street from the quay', '03-tavern-corner': "the tavern's corner", '23-lookout': 'the west hill: the lookout',
  '34-market': 'new: the market on the street', '39-fountain': 'new: the fountain on the lawn by the tavern', '35-west-lane': 'new: the west lane, the mended fence',
  '36-mill-yard': "new: the mill's yard", '37-north-fields': 'new: the north fields', '38-quay-cargo': "new: the quay's cargo"}
CIT = [('cit-square', 'Citadel: the square'), ('cit-twinsen-street', "Citadel: Twinsen's street"), ('cit-harbour', 'Citadel: the harbour')]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
rows = list(NAMES); n = len(rows) + 1
S = Image.new('RGB', (PAD + 3 * (W + PAD), 26 + n * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), '#68 stage 7, Principal Island (?principal68=1): before (&p68s7=old: stage 6) | after by day | after by night. Balanced, 1280x720. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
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
for i in range(0, len(rows), 4):
    y0 = 26 + i * (H + LAB + PAD); S.crop((0, y0, S.size[0], min(S.size[1], y0 + 4 * (H + LAB + PAD)))).save(f'{D}/sheet-{i // 4 + 1}.jpg', quality=86)

