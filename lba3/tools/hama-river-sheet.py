# python3 -I tools/hama-river-sheet.py
# HAMA-RIVER before/after sheet: captures/hama-river/sheet.jpg. Pictures from tests/hama-river.mjs (QUERY=hamariver=old
# writes before/, the default after/): the game camera's view with Twinsen put at the spot, chapter 6 (base-09-trip1).
# Automated runtime only (SwiftShader): a software renderer; the look on a real GPU was not checked.
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/hama-river/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = FS = ImageFont.load_default()
W, H, PAD, HEAD = 800, 450, 8, 30
ROWS = [
    ('1. From the river (x 14), wading, looking west up the gorge to the tree bridge', 'river.png'),
    ('2. From the ramp at the gorge\'s east end, looking west over the ice shelf', 'ramp.png'),
    ('3. From the south bank at the tree bridge, looking north across the river', 'bridge.png'),
    ('4. From the river west of the bridge (x -34), looking east', 'west.png'),
    ('5. From the south bank (x -22), looking across and down', 'bank.png'),
]
h = HEAD + 26 + len(ROWS) * (H + 24 + PAD)
img = Image.new('RGB', (PAD * 3 + W * 2, h), (245, 242, 235)); d = ImageDraw.Draw(img)
d.text((PAD, 6), 'HAMA-RIVER: the Hamalayi gorge river\'s water, chapters 6-7 (automated runtime only, SwiftShader)', font=F, fill=(20, 20, 20))
d.text((PAD, HEAD), 'before (?hamariver=old)', font=FS, fill=(150, 30, 30)); d.text((PAD * 2 + W, HEAD), 'after (default)', font=FS, fill=(20, 110, 40))
y = HEAD + 22
for cap, f in ROWS:
    d.text((PAD, y), cap, font=FS, fill=(20, 20, 20)); y += 20
    for i, side in enumerate(('before', 'after')):
        p = D + side + '/' + f
        if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
        else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + side + '/' + f, font=FS, fill=(150, 30, 30))
    y += H + 4 + PAD
img.save(D + 'sheet.jpg', quality=88)
print('wrote', D + 'sheet.jpg', img.size)
