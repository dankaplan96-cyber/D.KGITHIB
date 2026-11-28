# NPCS-179: the picture sheet for the user: one frame per new character in place, the spaceport's Zeelichians, and the
# busiest square before and after (P178). Run after tools/npcs179-shots.mjs:
#   python3 tools/npcs179-sheet.py <shots dir> captures/npcs-179/sheet.png
import sys, os
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
FRAMES = [
    ('zed', 'Zed (Grobo) - Citadel, at his warm mushroom ring, ch 1 on'),
    ('felix', 'Felix (Rabbibunny) - Citadel quay, his rod over the water'),
    ('amos', 'Amos, the Quetch in love - the plateau tree'),
    ('missbloop', "Miss Bloop (Grobo) - her corner of Mr Bazoo's shop"),
    ('oldtim', "Old Tim (Rabbibunny waiter) - Chez Luc"),
    ('ferdi', 'Ferdi (Grobo pilot) - Citadel Spaceport terminal'),
    ('leone', "Leone (Sphero) - beside Ker'aooc, School of Magic, ch 4 on"),
    ('tabata', 'Tabata (Quetch wizard) - the classroom, ch 4 on'),
    ('bowls', 'Anatole (Sphero) and Carlo (Quetch) - bowls by Kesh\'s yacht stop'),
    ('johnny', "Johnny Rocket (Sup, new outfit) - the Imperial's pool, Otringal"),
    ('astrid', 'Queen Astrid (Mosquibee) - the great hive'),
    ('kropt_lhar', 'Colonel Kroptman (Sphero, LBA1) - Lhar, ch 6'),
    ('gleb', 'Gleb the Chronicler (Sphero) - by Citadel\'s notice board'),
    ('vrell_g', 'P184: Vrell (Esmer traveller) - the terminal, grounded'),
    ('maun', 'P184: Maun (Esmer ship crew) - the terminal, flying'),
    ('tosk', 'P184: Tosk (Esmer loader) - the apron, beside Gurt'),
    ('square-before', 'P178 BEFORE: 12 street residents; 6.95 avg within 30 m'),
    ('square-after', 'P178 AFTER: 9 + Zed, Felix; 6.23 avg within 30 m'),
]
TW, TH, PAD, CAP = 480, 270, 10, 26
cols = 3
rows = (len(FRAMES) + cols - 1) // cols
W = cols * (TW + PAD) + PAD
H = 60 + rows * (TH + CAP + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 26, 32))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception:
    f = fb = ImageFont.load_default()
d.text((PAD, 10), 'NPCS-179: LBA2\'s people twelve years on, Esmers at the spaceport, a quarter fewer street walkers', fill=(240, 240, 240), font=fb)
d.text((PAD, 36), 'automated runtime only (SwiftShader)', fill=(255, 200, 90), font=f)
for i, (name, label) in enumerate(FRAMES):
    r, c = divmod(i, cols)
    x, y = PAD + c * (TW + PAD), 60 + r * (TH + CAP + PAD)
    p = os.path.join(src, name + '.png')
    if os.path.exists(p):
        im = Image.open(p).convert('RGB')
        # (a 16:9 crop round the middle, the character there)
        w, h = im.size
        tw = min(w, int(h * 16 / 9)); th = int(tw * 9 / 16)
        im = im.crop(((w - tw) // 2, (h - th) // 2, (w - tw) // 2 + tw, (h - th) // 2 + th)).resize((TW, TH))
        sheet.paste(im, (x, y))
    else:
        d.rectangle([x, y, x + TW, y + TH], outline=(120, 60, 60)); d.text((x + 10, y + 10), 'missing', fill=(255, 120, 120), font=f)
    d.text((x + 2, y + TH + 4), label, fill=(230, 230, 230), font=f)
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out)
print('wrote', out, sheet.size)
