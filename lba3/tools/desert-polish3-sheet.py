# DESERT-POLISH-3 review sheets (python3 PIL), from the captures of tests/desert-polish3-shots.mjs and -scan.mjs:
#   python3 -I tools/desert-polish3-sheet.py pairs <before dir> <after dir> <out.jpg> <name,name,...>
#   python3 -I tools/desert-polish3-sheet.py aerial <before dir> <after dir> <out.jpg> <title>
# (dirs and out under captures/desert-polish3/; a capture is <name>.png or <name>.jpg). Automated runtime only (SwiftShader).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'captures', 'desert-polish3') + '/'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
def img(d, n):
    for e in ('.png', '.jpg'):
        if os.path.exists(D + d + '/' + n + e): return Image.open(D + d + '/' + n + e).convert('RGB')
    raise FileNotFoundError(D + d + '/' + n)
mode, b, a, out = sys.argv[1:5]
if mode == 'pairs':
    names = sys.argv[5].split(','); W, Hh = 560, 315
    s = Image.new('RGB', (W * 2 + 10, (Hh + 26) * len(names) + 40), 'white'); d = ImageDraw.Draw(s)
    d.text((10, 8), 'before (' + b + ')', font=F, fill='black'); d.text((W + 20, 8), 'after (' + a + ')', font=F, fill='black')
    for i, n in enumerate(names):
        y = 40 + i * (Hh + 26); d.text((10, y), n + '   automated runtime only (SwiftShader), play camera', font=F, fill='black')
        s.paste(img(b, n).resize((W, Hh)), (0, y + 24)); s.paste(img(a, n).resize((W, Hh)), (W + 10, y + 24))
else:
    t = sys.argv[5]; A, B = img(b, 'over-island'), img(a, 'over-island'); box = (180, 180, 1560, 1450); w, h = box[2] - box[0], box[3] - box[1]
    F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    s = Image.new('RGB', (w * 2 + 10, h + 50), 'white'); d = ImageDraw.Draw(s)
    s.paste(A.crop(box), (0, 50)); s.paste(B.crop(box), (w + 10, 50))
    d.text((10, 12), t + ', before (' + b + ')', font=F2, fill='black'); d.text((w + 20, 12), 'after (' + a + '). Debug overhead; automated runtime only (SwiftShader)', font=F2, fill='black')
s.save(D + out, quality=82); print(D + out)
