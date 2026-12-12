# #68 stage 7: a 10 m grid (local metres) over tools/p68-s7-map.mjs's tiles, to read places off the pictures. Run from lba3/:
#   python3 tools/p68-s7-grid.py [captures/p68-s7/map]
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1] if len(sys.argv) > 1 else 'captures/p68-s7/map'
ST = json.load(open(f'{D}/stats.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception: F = ImageFont.load_default()
for name, s in ST.items():
    p = f'{D}/{name}.jpg'
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB'); W, H = im.size; d = ImageDraw.Draw(im)
    x0, z0 = s['cx'] - s['spanX'] / 2, s['cz'] - s['spanZ'] / 2; kx, kz = W / s['spanX'], H / s['spanZ']
    step = 10 if s['spanZ'] <= 120 else 20
    for gx in range(int(x0 // step) * step, int(x0 + s['spanX']) + 1, step):
        px = (gx - x0) * kx; d.line([(px, 0), (px, H)], fill=(255, 255, 0) if gx % 50 == 0 else (255, 255, 255), width=1); d.text((px + 2, 2), str(gx), fill='yellow', font=F)
    for gz in range(int(z0 // step) * step, int(z0 + s['spanZ']) + 1, step):
        pz = (gz - z0) * kz; d.line([(0, pz), (W, pz)], fill=(255, 255, 0) if gz % 50 == 0 else (255, 255, 255), width=1); d.text((2, pz + 2), str(gz), fill='yellow', font=F)
    im.save(f'{D}/{name}-grid.jpg', quality=85)
print('ok')
