# #68 stage 3: captures/p68-s3/sheet.jpg — every viewpoint before | after by day, before | after by night, with the draws
# and triangles of each (tools/p68-s3-shots.mjs stats.json), and Citadel's square and streets beside them. Run from lba3/.
import json, os
from PIL import Image, ImageDraw, ImageFont
D = 'captures/p68-s3'; W, H, PAD, LAB = 560, 315, 6, 20
COLS = [('before', 'before, day'), ('after', 'after, day'), ('before-night', 'before, night'), ('after-night', 'after, night')]
ST = {c: json.load(open(f'{D}/{c}/stats.json')) for c, _ in COLS}
NAMES = {'00-overview': 'overview from the south', '01-quay': 'the quay by the ferry pier', '02-fish-stall': 'the fish stall', '03-tavern-corner': "the tavern's corner",
  '04-west-green': 'the west green: the old well', '05-kitchen-garden': 'a kitchen garden in the lower town', '06-back-yard-west': "the harbour front's back yard, west",
  '07-back-yard-east': "the harbour front's back yard, east", '08-east-lawn': 'the east lawn: a garden, stepping stones', '09-upper-terrace': 'the upper terrace: paths, a bench, a garden',
  '10-library-gardens': "the Library's gardens", '11-market': "the old grounds' market corner", '12-crops': 'the old grounds: the crops',
  '13-west-pier': "the west landing's pier", '14-west-pier-side': 'the pier from the sand: its posts', '15-west-pier-head': "the pier's head", '16-edrin': 'Edrin (from chapter 11)', '17-tavern-room': 'the tavern: Pember'}
CIT = [('cit-square', "Citadel: the square"), ('cit-twinsen-street', "Citadel: Twinsen's street"), ('cit-harbour', "Citadel: the harbour")]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
rows = list(NAMES); n = len(rows) + 2
S = Image.new('RGB', (PAD + 4 * (W + PAD), 26 + n * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), "#68 stage 3, Principal Island (?principal68=1): before (&p68s3=old: stage 2) | after, by day and by night (&sky=night). Balanced, 1280x720. Automated runtime only (SwiftShader).", fill='#e8e0c8', font=F)
def cell(path, x, y, text):
    if os.path.exists(path): S.paste(Image.open(path).convert('RGB').resize((W, H)), (x, y + LAB))
    else: d.rectangle([x, y + LAB, x + W, y + LAB + H], fill='#22252b'); d.text((x + 12, y + LAB + H // 2), 'not there before stage 3', fill='#8a8f99', font=F)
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
    d.text((PAD + 3 * (W + PAD) + 10, y + LAB + 20), "Citadel, the same run:\nthe budget to match", fill='#e8e0c8', font=F)
S.save(f'{D}/sheet.jpg', quality=84); print(S.size)
# a small one for a first look: six viewpoints, before | after by day
pick = ['01-quay', '03-tavern-corner', '04-west-green', '09-upper-terrace', '13-west-pier', '14-west-pier-side']
T = Image.new('RGB', (4 * 480, 3 * 270), '#14161a')
for i, k in enumerate(pick):
    x, y = (i % 2) * 960, (i // 2) * 270
    T.paste(Image.open(f'{D}/before/{k}.jpg').resize((480, 270)), (x, y)); T.paste(Image.open(f'{D}/after/{k}.jpg').resize((480, 270)), (x + 480, y))
T.save(f'{D}/sheet-small.jpg', quality=84)
