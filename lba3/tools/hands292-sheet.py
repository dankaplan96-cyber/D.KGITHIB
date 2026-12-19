# HANDS-292: the before/after sheets from tools/hands292-shots.mjs's pictures (TAG=before with ?hands292=old, TAG=after).
#   python3 tools/hands292-sheet.py <shots dir> captures/hands-292/sheet.jpg
#   python3 tools/hands292-sheet.py <shots dir> captures/hands-292/cast.jpg farmerB,weaver,...   (the rest of the cast)
# sheet.jpg rows: before / after. Columns: the play camera (Twinsen walked up to Mira by the well, cropped round her), her
# talk beside Twinsen (a fixed lens during her line), the row Twinsen, Zoe, Mira, Odile, Pippa, a Quetch woman (one
# camera) with each in three-quarters under it, and the right hand close of Mira, Odile, Pippa beside Twinsen's (a fixed
# camera). cast.jpg: per look, three-quarters and its right hand close, before over after. Automated runtime only
# (SwiftShader).
import json
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
W, H = 1280, 720
sheet = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(sheet)


def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(f, n)
        except OSError:
            pass
    return ImageFont.load_default()


F1, F2, F3 = font(17), font(13), font(11)
d.text((12, 8), "HANDS-292  Mira's hands ('really small'): they hung inside the sleeve (built on the skeleton from before CHARS-175)", fill=(240, 240, 240), font=F1)
d.text((12, 30), 'before: ?hands292=old (as shipped)   after: the default (hands on the current hand bone, 1.4x; Pippa\'s rolled forearm rebuilt)   automated runtime only (SwiftShader)', fill=(190, 190, 200), font=F2)


def pic(name, tag, box, size):
    im = Image.open(f'{src}/{name}-{tag}.png').convert('RGB')
    return im.crop(box).resize(size, Image.LANCZOS)


def around(tag, shot, size, pad):
    # the crop round Mira as the shots tool found her in that picture (feet, head top), the panel's aspect, kept in frame
    m = json.load(open(f'{src}/info-{tag}.json'))['res'][shot + 'Mira']
    (fx, fy), (hx, hy) = m['feet'], m['head']
    h = max(60, (fy - hy) * pad)
    w = h * size[0] / size[1]
    cx, cy = (fx + hx) / 2, (fy + hy) / 2
    x0 = min(max(0, cx - w / 2), 1280 - w)
    y0 = min(max(0, cy - h / 2), 720 - h)
    return (int(x0), int(y0), int(x0 + w), int(y0 + h))


if len(sys.argv) > 3:
    # the rest of the cast: a column per look, three-quarters before / after, the right hand before / after
    looks = sys.argv[3].split(',')
    d.text((12, 8), 'HANDS-292  the rest of the Rabbibunnies built on the old skeleton or the same hand: before (?hands292=old) over after (the default)', fill=(240, 240, 240), font=F2)
    d.text((12, 28), 'each: three-quarters, whole figure (one lens), then its right hand close (one lens); automated runtime only (SwiftShader)', fill=(190, 190, 200), font=F3)
    cw = (W - 20) // len(looks)
    for i, n in enumerate(looks):
        x = 10 + i * cw
        d.text((x, 46), n, fill=(230, 230, 235), font=F3)
        for r, tag in enumerate(('before', 'after')):
            sheet.paste(pic('c3-' + n, tag, (470, 0, 820, 600), (min(cw - 6, 99), 170)), (x, 62 + r * 176))
            hw = cw - 6
            sheet.paste(pic('h-' + n, tag, (390, 150, 890, 550), (hw, int(hw * 0.8))), (x, 420 + r * (int(hw * 0.8) + 6)))
    for r, tag in enumerate(('before', 'after')):
        d.text((W - 60, 62 + r * 176), tag, fill=(255, 210, 120) if tag == 'before' else (140, 230, 160), font=F3)
    sheet.save(out, quality=90)
    print('wrote', out)
    sys.exit(0)

TOP, RH = 52, 330
cols = [
    ('play camera (crop round her)', 'play', 1.5, (180, 240)),
    ('her talk beside Twinsen: a fixed lens (crop)', 'talk2', (100, 0, 1100, 720), (300, 216)),
    ('Twinsen  Zoe  Mira  Odile  Pippa  Quetch woman', 'row', (90, 120, 1190, 520), (400, 145)),
]
for r, tag in enumerate(('before', 'after')):
    y0 = TOP + r * (RH + 6)
    d.rectangle((0, y0, W, y0 + RH), fill=(34, 34, 40))
    d.text((10, y0 + 4), tag.upper(), fill=(255, 210, 120) if tag == 'before' else (140, 230, 160), font=F1)
    x = 10
    for label, name, box, size in cols:
        im = pic(name, tag, box if isinstance(box, tuple) else around(tag, name, size, box), size)
        sheet.paste(im, (x, y0 + 46))
        d.text((x, y0 + 28), label, fill=(210, 210, 215), font=F3)
        x += size[0] + 8
    # under the row: each three-quarters, the whole figure (the same lens for each)
    rx0 = 10 + 180 + 8 + 300 + 8
    d.text((rx0, y0 + 196), 'three-quarters, whole figure: Mira  Odile  Pippa  Zoe  Twinsen', fill=(210, 210, 215), font=F3)
    for i, n in enumerate(('mira', 'odile', 'pippa', 'zoe', 'twinsen')):
        sheet.paste(pic('c3-' + n, tag, (470, 0, 820, 600), (64, 110)), (rx0 + i * 80, y0 + 212))
    # the right hands close: Mira, Odile, Pippa, Twinsen (2 x 2)
    hx0 = x
    for i, (n, lab) in enumerate((('mira', 'Mira'), ('odile', 'Odile'), ('pippa', 'Pippa (rolled sleeves)'), ('twinsen', 'Twinsen (unchanged)'))):
        cx, cy = hx0 + (i % 2) * 182, y0 + 28 + (i // 2) * 150
        im = pic('h-' + n, tag, (390, 150, 890, 550), (176, 141))
        sheet.paste(im, (cx, cy + 6))
        d.text((cx, cy - 6), lab, fill=(210, 210, 215), font=F3)
    if r == 0:
        d.multiline_text((198, y0 + 268), 'Mira: 0.5 cm of her hand below the cuff\n(the fingertips). Odile (built on the current\nskeleton): the hand shows, small for the sleeves.', fill=(200, 200, 205), font=F3, spacing=3)
    else:
        d.multiline_text((198, y0 + 268), 'All eleven Rabbibunnies: the same hand on its\nbone, 1.4x (palm 8.4 -> 11.8 cm). Triangles, draws,\nprograms unchanged. Twinsen, Zoe untouched.', fill=(200, 200, 205), font=F3, spacing=3)
sheet.save(out, quality=90)
print('wrote', out)
