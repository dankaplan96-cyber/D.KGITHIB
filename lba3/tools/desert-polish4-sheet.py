# DESERT-POLISH-4 review sheet (python3 PIL), from tests/desert-polish4-scan.mjs (over-*.png, up = -z) and
# tests/desert-polish3-shots.mjs with SPOTS=desert-polish4-spots.json (t*.png), before and after:
#   python3 -I tools/desert-polish4-sheet.py <out.jpg> <over,over,...> <shot,shot,...>
# Writes captures/desert-polish4/<out.jpg>: aerials first (debug overhead, up = -z), then play-camera pairs.
# Automated runtime only (SwiftShader).
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'captures', 'desert-polish4') + '/'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
def img(d, n):
    for e in ('.png', '.jpg'):
        if os.path.exists(D + d + '/' + n + e): return Image.open(D + d + '/' + n + e).convert('RGB')
    raise FileNotFoundError(D + d + '/' + n)
out, overs, shots = sys.argv[1], [s for s in sys.argv[2].split(',') if s], [s for s in sys.argv[3].split(',') if s]
W = 640; AH = 640; SH = 360
rows = [(n, AH, 'debug overhead, up = -z') for n in overs] + [(n, SH, 'play camera (Follow)') for n in shots]
s = Image.new('RGB', (W * 2 + 10, 40 + sum(h + 26 for _, h, _ in rows)), 'white'); d = ImageDraw.Draw(s)
d.text((10, 8), 'before (?desertpolish4=old)', font=F, fill='black'); d.text((W + 20, 8), 'after (default)', font=F, fill='black')
y = 40
for n, h, kind in rows:
    d.text((10, y), n + '   ' + kind + '; automated runtime only (SwiftShader)', font=F, fill='black')
    s.paste(img('before', n).resize((W, h)), (0, y + 24)); s.paste(img('after', n).resize((W, h)), (W + 10, y + 24))
    y += h + 26
s.save(D + out, quality=82); print(D + out, s.size)
