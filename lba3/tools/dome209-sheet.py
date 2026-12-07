# DOME-209: captures/dome209/sheet.jpg from tools/dome209-shots.mjs's pictures (before = ?dome209=old, after = the
# default). Run from lba3/.
from PIL import Image, ImageDraw, ImageFont
D = 'captures/dome209'; W, H, PAD, LAB = 640, 360, 8, 22
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = ImageFont.load_default()
ROWS = [
    [('before/a1-air', 'before (?dome209=old): from the air'), ('after/a1-air', 'now: from the air'), ('after/a2-ring', 'now: set down in the chalk ring (play camera)')],
    [('before/a4-stones', 'before: the top'), ('after/a4-stones', 'now: the top, three chime stones (1, 2, 3 rings)'), ('after/b4-two-lit', 'two struck in order: lit')],
    [('after/a3-door', 'the door sealed'), ('after/c3-door-open', 'all three: the slab rolled aside, the heart awake'), ('after/e6-inside', 'inside: the heart (E: life and magic whole)')],
    [('after/a5-nook', 'the coffer in the nook, sealed'), ('after/c5-nook-unsealed', 'unsealed: its sign lit'), ('after/d5-nook-taken', 'opened: 60 kashes taken')],
]
im = Image.new('RGB', (PAD + 3 * (W + PAD), PAD + len(ROWS) * (H + LAB + PAD)), '#1c1f24'); d = ImageDraw.Draw(im)
for r, row in enumerate(ROWS):
    for c, (f, t) in enumerate(row):
        x, y = PAD + c * (W + PAD), PAD + r * (H + LAB + PAD)
        d.text((x + 2, y + 3), t, fill='#e8e0c8', font=F)
        try: im.paste(Image.open(f'{D}/{f}.jpg').convert('RGB').resize((W, H)), (x, y + LAB))
        except Exception as e: d.text((x + 10, y + 60), 'missing: ' + f, fill='#f66', font=F)
im.save(f'{D}/sheet.jpg', quality=88); print(im.size)
