# HUD-310: the before | after sheet (1366 x 768) from tools/hud310-shots.mjs's pictures.
#   python3 tools/hud310-sheet.py <shots dir> captures/hud-310/sheet.jpg
# Per spot: the whole frame small, then the goal panel enlarged, shown and frozen 150 ms into its fade-in.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
SRC, OUT = sys.argv[1], sys.argv[2]
font = small = None
for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
    if os.path.exists(f): font = ImageFont.truetype(f, 17); small = ImageFont.truetype(f, 13); break
if font is None: font = small = ImageFont.load_default()
info = {t: json.load(open(os.path.join(SRC, f'info-{t}.json'))) for t in ('before', 'after')}
W, H, HALF = 1366, 768, 683
sheet = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(sheet)
d.text((10, 6), 'HUD-310  goal panel over dark rooms; Quick Setup highlight after a switch to Hebrew', font=font, fill=(255, 255, 255))
d.text((10, 27), 'automated runtime only (SwiftShader), 1366x768.  left: before (?hud310=old)   right: after (default)', font=small, fill=(255, 214, 120))
d.line([(HALF, 46), (HALF, H)], fill=(255, 255, 255), width=2)
SPOTS = [('projoffice', 'Project office (dark)'), ('archive', 'project archive (dark)'), ('square', 'Citadel square, noon (bright)')]
CROP = (1100, 0, 1366, 80)   # the goal panel and the menu button, top right
y = 50
for name, label in SPOTS:
    for k, tag in enumerate(('before', 'after')):
        x = k * HALF + 8
        fr = Image.open(os.path.join(SRC, f'{tag}-{name}.jpg')).resize((192, 108))
        sheet.paste(fr, (x, y + 18))
        f = info[tag]['spots'][name]['fade']
        d.text((x, y), f'{label}', font=small, fill=(255, 255, 255))
        for j, (suf, cap) in enumerate((('', 'shown'), ('-fade', f"fade-in {f['fadeMs']} ms: words x{f['wordsEff']:.2f}"))):
            c = Image.open(os.path.join(SRC, f'{tag}-{name}{suf}.jpg')).crop(CROP).resize((233, 70))
            cx = x + 200 + j * 240
            sheet.paste(c, (cx, y + 18))
            d.text((cx, y + 92), cap, font=small, fill=(220, 220, 220))
    y += 128
# the Quick Setup in Hebrew, switched with the mouse, the pointer moved off
for k, tag in enumerate(('before', 'after')):
    x = k * HALF + 8
    s = info[tag]['setup']
    d.text((x, y), f"Quick Setup, Hebrew picked with the mouse: selected = {s['afterMove']}", font=small, fill=(255, 255, 255))
    im = Image.open(os.path.join(SRC, f'{tag}-setup-he.jpg')).resize((512, 288))
    sheet.paste(im, (x + 40, y + 20))
sheet.save(OUT, quality=86)
print(OUT, sheet.size)
