# P239 (Peto, 30.11): the asylum hostel's outer walks before and after (tests/asylum-239.mjs: EDGE=old for the before
# pictures, then the default for the after). Run: python3 tools/asylum239-sheet.py [dir]  → <dir>/sheet.jpg
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'captures/hamalayi-239'
ROWS = [('east-walk', 'The east walk (cells x 61-63)'), ('office-corner', 'North end, under the office (statues, rug)'),
        ('upper-walk-door', 'Upper walk, front door: the x 36 pit closed')]
W, H = 640, 360
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 21)
except OSError:
    F = FB = ImageFont.load_default()
sheet = Image.new('RGB', (W * 2 + 30, len(ROWS) * (H + 36) + 120), (24, 26, 30)); d = ImageDraw.Draw(sheet)
d.text((10, 8), 'P239, the asylum hostel: before (left, ?asylumedge=old), after (right). Automated runtime (SwiftShader).', fill=(240, 240, 240), font=FB)
for r, (name, cap) in enumerate(ROWS):
    for c, tag in enumerate(['before', 'after']):
        p = os.path.join(D, f'{tag}-{name}.jpg')
        x, y = 10 + c * (W + 10), 44 + r * (H + 36)
        if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB').resize((W, H)), (x, y))
        d.text((x, y + H + 6), f'{tag}: {cap}', fill=(220, 220, 220), font=F)
Y = 44 + len(ROWS) * (H + 36) + 6
d.text((10, Y), 'Before: the camera-side cut took LBA1\'s slab at the walk\'s edge: a ledge 1.7 m down, the cut pillars on it like merlons;', fill=(200, 200, 160), font=F)
d.text((10, Y + 24), 'dropped onto it, no jump back. After: the edge at the walk\'s height (LBA1\'s layout), a low parapet outside (collider 1.9 m).', fill=(200, 200, 160), font=F)
d.text((10, Y + 48), 'lba1room.js opts.edgeFloors, set for the asylum in lba1places.js. Fixed play camera (the room\'s view).', fill=(160, 160, 160), font=F)
out = os.path.join(D, 'sheet.jpg')
sheet.save(out, quality=82); print('wrote', out)
