# CLUTTER-203 (P203): the contact sheet for the user, one row per area: the play camera before and after, the high view
# before and after, the draw calls and the people counted. Run after tools/clutter203-shots.mjs <dir> before and <dir> after:
#   python3 tools/clutter203-sheet.py <dir> captures/clutter-203/sheet.png
# The second pass (the user's picks of 30.11: the well's two residents' stops, Zeelich's plaza, Tobb's pile), its own
# shots dir (before = the pass as approved, after = with the picks), a JPEG under 1.5 MB:
#   python3 tools/clutter203-sheet.py <dir> captures/clutter-203/sheet-2.jpg set2
import sys, json, os, textwrap
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
SET2 = len(sys.argv) > 3 and sys.argv[3] == 'set2'
ROWS = [
    ('harbour', "Citadel's harbour", 'two crate stacks of the corner\'s three (3 crates), two barrels of four, a street bin (and 3 buried spare crates nobody sees)'),
    ('square', 'The plaza / well square', 'counted: nothing cut (the people: a question in the doc)'),
    ('lane', 'The lane', 'three street bins and a flower tub'),
    ('kesh', "Kesh's plaza", 'counted: nothing crowds; nothing cut'),
    ('portludo', 'Port Ludo', 'counted: nothing crowds; nothing cut'),
    ('zeelich', "Zeelich's street", 'counted: nothing cut (ZEELICH-29 is the user\'s pick; a question in the doc)'),
    ('ballastra', "Ballastra's harbour", 'two of the cargo quay\'s four crate stacks (5 crates)'),
]
if SET2:
    ROWS = [
        ('square', 'The well square', "Brix's and Tibbo's stops at the well left out (both keep their other stops): nobody walks to them"),
        ('zeelich', "Zeelich's plaza", 'the two bench bins, and the lamp at the plaza\'s east side whose twin stands 1.3 m off (the twins shared one night glow; it stays, now the twin\'s)'),
        ('pile', "Citadel's quay", "Tobb's crate pile beside the Esmer cargo: 6 crates when full, now 4 (shown full; his round unchanged)"),
    ]
def info(tag):
    try: return json.load(open(os.path.join(src, 'info-%s.json' % tag)))
    except Exception: return {}
IB, IA = info('before'), info('after')
TW, TH, PAD, LW = 480, 270, 8, 300
W = LW + 4 * (TW + PAD) + PAD
H = 92 + len(ROWS) * (TH + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 8), 'CLUTTER-203, second pass (the user, 30.11): remove only (?clutter203=old the world before the pass)' if SET2 else 'CLUTTER-203 (P203): a calmer world, remove or thin, never add (?clutter203=1; off by default)', fill=(240, 240, 240), font=fb)
d.text((PAD, 34), 'automated runtime only (SwiftShader). Medium, Follow camera. Columns: play camera before | after, high view before | after.', fill=(255, 210, 120), font=f)
for j, lab in enumerate(['play, before', 'play, after', 'high, before', 'high, after']):
    d.text((LW + PAD + j * (TW + PAD), 62), lab, fill=(200, 220, 255), font=f)
for i, (area, name, what) in enumerate(ROWS):
    y = 92 + i * (TH + PAD)
    d.text((PAD, y + 6), name, fill=(240, 240, 240), font=fb)
    yy = y + 34
    for line in textwrap.wrap(what[0].upper() + what[1:] if what.startswith('counted') else 'Cut: ' + what, 34)[:7 if SET2 else 99]:
        d.text((PAD, yy), line, fill=(200, 200, 205), font=f); yy += 19
    b, a = IB.get(area, {}), IA.get(area, {})
    def dc(r): return ('%d + %d' % (r['main'], r['shadow'])) if 'main' in r else 'n/a'
    yy += 6
    d.text((PAD, yy), 'draws (main + shadow):', fill=(255, 210, 120), font=f); yy += 19
    d.text((PAD, yy), '  before %s, after %s' % (dc(b), dc(a)), fill=(255, 210, 120), font=f); yy += 19
    d.text((PAD, yy), 'people in the area: %s -> %s' % (len(b.get('people', [])) if b else 'n/a', len(a.get('people', [])) if a else 'n/a'), fill=(255, 210, 120), font=f)
    for j, (tag, view) in enumerate([('before', 'play'), ('after', 'play'), ('before', 'high'), ('after', 'high')]):
        p = os.path.join(src, '%s-%s-%s.png' % (area, tag, view))
        if not os.path.exists(p): p = p[:-4] + '.jpg'
        x = LW + PAD + j * (TW + PAD)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB'); im.thumbnail((TW, TH)); sheet.paste(im, (x, y))
        else:
            d.rectangle([x, y, x + TW, y + TH], outline=(80, 80, 90)); d.text((x + 10, y + 10), 'no picture', fill=(150, 150, 150), font=f)
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
if out.lower().endswith('.jpg'): sheet.save(out, quality=82, optimize=True)
else: sheet.save(out, optimize=True)
print('wrote', out, sheet.size)
