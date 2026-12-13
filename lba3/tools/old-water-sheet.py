# python3 -I tools/old-water-sheet.py
# OLD-WATER before/after sheet: captures/old-water/sheet.jpg. Pictures from tests/old-water.mjs (QUERY=oldwater=old
# writes before/, the default after/): one row per place; in each row the game's follow camera at player height (old,
# new), then one wider held view (old, new). Balanced, 960x540, deviceScaleFactor 1.
# Automated runtime only (SwiftShader): a software renderer; the look on a real GPU was not checked.
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/old-water/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = FS = ImageFont.load_default()
W, H, PAD, HEAD = 560, 315, 8, 30
ROWS = [
    ('1. Citadel, the garden pond by Twinsen\'s house (chapter 1 on)', 'pond'),
    ('2. Citadel\'s old sewers hall (the room\'s own camera; wide: over the basin)', 'sewer'),
    ('3. Desert Island, the oasis before the pump (level 0.15, chapters 4-5)', 'oasis'),
    ('4. Desert Island, the oasis full (level 1, after the pump)', 'oasisfull'),
    ('5. Ballastra, the harbour\'s sea by the landing pad (chapters 11-13)', 'harbour'),
    ('6. Ballastra, the Water Gardens\' channel on the west plaza (flows on)', 'gardens'),
]
COLS = [('before', 'play'), ('after', 'play'), ('before', 'wide'), ('after', 'wide')]
h = HEAD + 26 + len(ROWS) * (H + 24 + PAD)
img = Image.new('RGB', (PAD * 5 + W * 4, h), (245, 242, 235)); d = ImageDraw.Draw(img)
d.text((PAD, 6), 'OLD-WATER: the rest of the old water in the gorge river\'s family (automated runtime only, SwiftShader)', font=F, fill=(20, 20, 20))
for i, (side, view) in enumerate(COLS):
    lab = ('before (?oldwater=old)' if side == 'before' else 'after (default)') + (', play camera' if view == 'play' else ', wider view')
    d.text((PAD + i * (W + PAD), HEAD), lab, font=FS, fill=(150, 30, 30) if side == 'before' else (20, 110, 40))
y = HEAD + 22
for cap, f in ROWS:
    d.text((PAD, y), cap, font=FS, fill=(20, 20, 20)); y += 20
    for i, (side, view) in enumerate(COLS):
        p = D + side + '/' + f + '-' + view + '.png'
        if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
        else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + side + '/' + f + '-' + view, font=FS, fill=(150, 30, 30))
    y += H + 4 + PAD
img.save(D + 'sheet.jpg', quality=86)
print('wrote', D + 'sheet.jpg', img.size)
