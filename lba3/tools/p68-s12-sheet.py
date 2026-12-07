# #68 stages 1-2: captures/p68-s12/sheet.jpg — every viewpoint before | after by day, before | after by night, with the
# draws and triangles of each (tools/p68-s12-shots.mjs stats.json), and Citadel's streets beside them. Run from lba3/.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-s12'; W, H, PAD, LAB = 560, 315, 6, 20
COLS = [('before', 'before, day'), ('after', 'after, day'), ('before-night', 'before, night'), ('after-night', 'after, night')]
ST = {c: json.load(open(f'{D}/{c}/stats.json')) for c, _ in COLS}
NAMES = {'00-overview': 'overview from the south', '01-quay': 'the quay, up the street', '02-quay-west': 'the quay, west', '03-quay-east': 'the quay, east',
  '04-embassy': "Zeelich's embassy from the quay", '05-embassy-court': "the embassy's forecourt", '06-tavern': 'the tavern', '07-locksmith': 'the locksmith',
  '08-upper-town': 'the upper terrace', '09-library': 'the Library', '10-library-gardens': "the Library's gardens", '11-heat-column': "the heat column at the Library",
  '12-old-grounds': 'the old grounds: the market corner', '13-crops': 'the old grounds: the crops', '14-hq-gate': "the headquarters' gate", '15-hq-panel': 'the valve panel at the headquarters',
  '16-harbour-front': 'the harbour front from the pier', '17-washing': 'a washing line in the lower town', '18-shore-west': "the shore: the west landing's beach", '19a-shore-east': 'the shore: the east beach', '19b-horizon': 'the horizon from the quay', '20-library-hall': "the Library's hall", '21-tavern-room': 'the tavern, inside',
  '22-locksmith-room': "the locksmith's shop", '23-embassy-hall': "the embassy's hall (new)"}
CIT = [('cit-square', "Citadel: the square"), ('cit-twinsen-street', "Citadel: Twinsen's street"), ('cit-harbour', "Citadel: the harbour")]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
rows = list(NAMES) ; n = len(rows) + 2
S = Image.new('RGB', (PAD + 4 * (W + PAD), 26 + n * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), "#68 stages 1-2, Principal Island (?principal68=1): before (&p68s2=old) | after, by day and by night (&sky=night). Balanced, 1280x720. Automated runtime only (SwiftShader).", fill='#e8e0c8', font=F)
def cell(path, x, y, text):
    if os.path.exists(path): S.paste(Image.open(path).convert('RGB').resize((W, H)), (x, y + LAB))
    else: d.rectangle([x, y + LAB, x + W, y + LAB + H], fill='#22252b'); d.text((x + 12, y + LAB + H // 2), 'not there before stage 2', fill='#8a8f99', font=F)
    d.text((x, y + 3), text, fill='#d8d0b8', font=F)
for r, k in enumerate(rows):
    y = 26 + r * (H + LAB + PAD)
    for c, (col, lab) in enumerate(COLS):
        s = ST[col].get(k); t = f"{lab}: {NAMES[k]}" + (f"  ({s['calls']} draws, {round(s['tris'] / 1000)}k tris)" if s else '')
        cell(f'{D}/{col}/{k}.jpg', PAD + c * (W + PAD), y, t)
for r, (col, lab) in enumerate([('after', 'day'), ('after-night', 'night')]):
    y = 26 + (len(rows) + r) * (H + LAB + PAD)
    for c, (k, name) in enumerate(CIT):
        s = ST[col].get(k); cell(f'{D}/{col}/{k}.jpg', PAD + c * (W + PAD), y, f"{name}, {lab}  ({s['calls']} draws, {round(s['tris'] / 1000)}k tris)")
    d.text((PAD + 3 * (W + PAD) + 10, y + LAB + 20), "Citadel, the same run:\nthe look and the budget to match", fill='#e8e0c8', font=F)
S.save(f'{D}/sheet.jpg', quality=84); print(S.size)
# a small one for a first look: six viewpoints, after by day and by night, and Citadel
pick = ['01-quay', '04-embassy', '06-tavern', '09-library', '18-shore-west', '16-harbour-front']
T = Image.new('RGB', (3 * 640, 4 * 360 + 360), '#14161a')
for i, k in enumerate(pick):
    T.paste(Image.open(f'{D}/after/{k}.jpg').resize((640, 360)), ((i % 3) * 640, (i // 3) * 360)); T.paste(Image.open(f'{D}/after-night/{k}.jpg').resize((640, 360)), ((i % 3) * 640, 720 + (i // 3) * 360))
for i, (k, _) in enumerate(CIT): T.paste(Image.open(f'{D}/after/{k}.jpg').resize((640, 360)), (i * 640, 1440))
T.save(f'{D}/sheet-small.jpg', quality=84)
