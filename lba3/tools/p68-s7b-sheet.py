# #68 stage 7b: captures/p68-s7b/sheet.jpg — every viewpoint of stage 7 and the new close-ups, before (&p68s7b=old: stage 7
# as merged) | after, by day, with the draws and triangles of each (tools/p68-s3-shots.mjs stats.json); the overview from
# above at scale 1 (1280x720), before over after. Run from lba3/.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-s7b'; W, H, PAD, LAB = 640, 360, 6, 20
COLS = [('before', 'before (stage 7)'), ('after', 'after (stage 7b)')]
ST = {c: (json.load(open(f'{D}/{c}/stats.json')) if os.path.exists(f'{D}/{c}/stats.json') else {}) for c, _ in COLS}
NAMES = {'40-pave-east': "new: the market's east floor, its edge into the grass", '41-pave-west': "new: the west floor's corner (was stepped)",
  '44-pave-west-far': 'new: the west floor from the street', '42-pave-fountain': "new: the fountain's cobbles into the lawn", '43-market-above': 'new: the market from above',
  '45-orchard': 'new: the orchard by the east shore road', '46-bowling-green': 'new: the bowling green', '47-hay-meadow': 'new: the hay meadow', '48-hedgerow': 'new: the hedgerow on the north slope',
  '34-market': 'the market on the street', '39-fountain': 'the fountain on the lawn by the tavern', '35-west-lane': 'the west lane', '36-mill-yard': "the mill's yard",
  '37-north-fields': 'the north fields', '38-quay-cargo': "the quay's cargo", '30-approach': "the ferry's way in", '33-pier-seaward': 'from the pier, seaward',
  '31-tide-line': 'the west beach: the tide line', '20-beach-boat': 'the beached boats', '32-door-path': "a house's door path", '26-west-houses': 'the houses west of the green',
  '27-east-houses': 'the houses along the east shore path', '29-north-farm': 'the north farm', '21-west-meadow': 'the west meadow', '08-east-lawn': 'the east lawn', '18-windmill': 'the windmill',
  '00-overview': 'overview from the south', '01-quay': 'the quay', '22-street-bunting': 'the street from the quay', '03-tavern-corner': "the tavern's corner", '23-lookout': 'the lookout',
  '17-tavern-room': "the tavern's room (indoors)"}
OV = ('49-above', 'overview from above, the east half (top: the bowling green, the hay meadow; bottom: the market, the fountain, the orchard)')
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
rows = list(NAMES); RW = PAD + 2 * (W + PAD)
S = Image.new('RGB', (max(RW, 1280 + 2 * PAD), 26 + len(rows) * (H + LAB + PAD) + 2 * (720 + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), '#68 stage 7b, Principal Island (?principal68=1): before (&p68s7b=old) | after, by day. Balanced, 1280x720. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
def cell(path, x, y, text, w=W, h=H):
    if os.path.exists(path): S.paste(Image.open(path).convert('RGB').resize((w, h)), (x, y + LAB))
    else: d.rectangle([x, y + LAB, x + w, y + LAB + h], fill='#22252b')
    d.text((x, y + 3), text, fill='#d8d0b8', font=F)
lab = lambda col, k: (lambda s: f"  ({s['calls']} draws, {round(s['tris'] / 1000)}k tris)" if s else '')(ST[col].get(k))
for r, k in enumerate(rows):
    y = 26 + r * (H + LAB + PAD)
    for c, (col, name) in enumerate(COLS): cell(f'{D}/{col}/{k}.jpg', PAD + c * (W + PAD), y, f'{name}: {NAMES[k]}' + lab(col, k))
for c, (col, name) in enumerate(COLS):
    y = 26 + len(rows) * (H + LAB + PAD) + c * (720 + LAB + PAD); cell(f'{D}/{col}/{OV[0]}.jpg', PAD, y, f'{name}: {OV[1]}, scale 1' + lab(col, OV[0]), 1280, 720)
S.save(f'{D}/sheet.jpg', quality=84); print(S.size)
