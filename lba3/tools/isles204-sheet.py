# ISLES-204: the contact sheet for the user (docs/lba-maturity/ISLES-204.md). Run after tools/isles204-shots.mjs <dir>
# with TAG=before and TAG=after:
#   python3 tools/isles204-sheet.py <dir> captures/isles-204/sheet.jpg
# Top: Ballastra — before (no hours: the same picture at every hour) and after at morning, noon, golden hour, sunset,
# night; the Arch District and the Water Gardens at night; Oren's room at night. Below: each Zeelich isle before (the
# street's commonest state, clear) and after (its typical state under its own mix). Thumbnails, JPEG, under ~2 MB.
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
def info(tag):
    try: return json.load(open(os.path.join(src, 'info-%s.json' % tag)))['res']
    except Exception: return {}
IB, IA = info('before'), info('after')
TW, TH, PAD = 384, 216, 6
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception:
    f = fb = ImageFont.load_default()

def dc(r): return '%d+%d' % (r['main'], r['shadow']) if r and 'main' in r else ''
def cell(sheet, d, x, y, name, tag, label):
    p = os.path.join(src, '%s-%s.png' % (name, tag))
    if os.path.exists(p):
        im = Image.open(p).convert('RGB'); im.thumbnail((TW, TH)); sheet.paste(im, (x, y))
    else:
        d.rectangle([x, y, x + TW, y + TH], outline=(80, 80, 90)); d.text((x + 10, y + 10), 'no picture', fill=(150, 150, 150), font=f)
    r = (IA if tag == 'after' else IB).get('%s-high-%s' % (name, tag), {})
    t = label + ('   draws %s' % dc(r) if dc(r) else '')
    d.rectangle([x, y + TH - 22, x + TW, y + TH], fill=(0, 0, 0))
    d.text((x + 6, y + TH - 20), t, fill=(255, 230, 160), font=f)

BAL = [('bal-noon', 'before', 'before: Ballastra today (every hour)'), ('bal-morning', 'after', 'after: morning'), ('bal-noon', 'after', 'after: noon (= today)'),
       ('bal-golden', 'after', 'after: golden hour'), ('bal-sunset', 'after', 'after: sunset'), ('bal-night', 'after', 'after: night')]
BAL2 = [('bal-dusk', 'after', 'after: the blue hour'), ('arches-noon', 'before', 'Arch District, before'), ('arches-night', 'after', 'Arch District, night'),
        ('gardens-night', 'after', 'Water Gardens, night'), ('oren-noon', 'before', "Oren's room, before"), ('oren-night', 'after', "Oren's room, night (fade only)")]
BAL3 = [('crank-night', 'before', 'harbour crank, before'), ('crank-night', 'after', 'harbour crank, night'), ('bell-night', 'after', 'bell tower, night'),
        ('gauge-night', 'after', 'garden gauge, night'), ('pump-night', 'after', 'pump room, night (fade)'), ('kiln-night', 'after', 'kiln, night (fade)')]
ISLES = [('zeelich', 'Street', 'clear'), ('otringal', 'Otringal', 'clear 72 %'), ('knartas', 'Knartas', 'overcast 49 %'),
         ('mosquibee', 'Mosquibee', 'mist 47 %'), ('celebration', 'Celebration', 'overcast 27 %'), ('undergas', 'Under Celebr.', 'mist 68 %'),
         ('platform', 'Platform', 'mist 38 %'), ('liftdock', 'Lift Dock', 'mist 32 %'), ('orchard', 'Orchard', 'petals 23 %'),
         ('oldwatch', 'Old Watch', 'gusts 54 %')]
COLS = 6
W = PAD + COLS * (TW + PAD)
isle_rows = (len(ISLES) * 2 + COLS - 1) // COLS
H = 86 + 3 * (TH + PAD) + 40 + isle_rows * (TH + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
d.text((PAD, 8), "ISLES-204: each Zeelich isle its own weather mix; Ballastra's hours  (?isles204=1; off by default)", fill=(240, 240, 240), font=fb)
d.text((PAD, 32), 'automated runtime only (SwiftShader), headless Chromium 1280x720, High, ?weather=1 with the weather pinned (state and hour), Near camera. draws = main+shadow, mean of 6 frames.', fill=(255, 210, 120), font=f)
d.text((PAD, 52), "Ballastra: Twinsun's clock (phase 0.15 morning, 0.3 noon, 0.74 golden, 0.8 sunset, 0.865 blue hour, 0.93 night). Before, the hours did not reach it.", fill=(200, 220, 255), font=f)
y = 86
for row in (BAL, BAL2, BAL3):
    for j, (name, tag, label) in enumerate(row): cell(sheet, d, PAD + j * (TW + PAD), y, name, tag, label)
    y += TH + PAD
d.text((PAD, y + 8), "Zeelich's isles, noon: before = the street's shared mix (clear the commonest, 66 %); after = the isle's typical state under its own mix (time share). The states themselves are unchanged.", fill=(200, 220, 255), font=f)
y += 40
k = 0
for name, title, typ in ISLES:
    for tag in ('before', 'after'):
        x = PAD + (k % COLS) * (TW + PAD); yy = y + (k // COLS) * (TH + PAD)
        cell(sheet, d, x, yy, name, tag, '%s %s: %s' % (title, tag, 'clear' if tag == 'before' else typ))
        k += 1
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
sheet.save(out, quality=82, optimize=True)
print('wrote', out, sheet.size, os.path.getsize(out) // 1024, 'KB')
