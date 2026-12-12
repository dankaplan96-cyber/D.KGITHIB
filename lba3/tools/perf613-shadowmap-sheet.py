# PERF-RESEARCH-613: the sheet from tools/perf613-shadowmap-sheet.mjs: per place, the frame (Balanced | Medium's map |
# 2048 over ±36 m) and below it the same 240×135 window of each, enlarged 2×, where the three differ most.
#   python3 tools/perf613-shadowmap-sheet.py <dir with the pngs> <sheet.jpg>
import sys, os
from PIL import Image, ImageDraw, ImageChops, ImageStat
src, out = sys.argv[1], sys.argv[2]
places = [('street', 'the street'), ('plateau', 'the plateau'), ('square', "Citadel's square")]
cols = [('balanced', 'Balanced now: 2048 over ±48 m (4.7 cm texels)'), ('medium', "Medium's: 1024 over ±36 m (7 cm)"), ('alt', '2048 over ±36 m (3.5 cm)')]
FW, FH, ZW, ZH, pad, top = 480, 270, 240, 135, 6, 16
rows = []
for pid, name in places:
    ims = [Image.open(os.path.join(src, f'{pid}-{c}.png')).convert('RGB') for c, _ in cols]
    W, H = ims[0].size
    dd = ImageChops.difference(ims[0], ims[1]).convert('L')
    d = dd.point(lambda v: 255 if v > 24 else 0); dw = dd.point(lambda v: 1 if v > 8 else 0)   # (the window: where shadow edges differ, even faintly)
    best, bx, by = -1, 0, 0
    for y in range(0, H - ZH * 2 + 1, 24):
        for x in range(0, W - ZW * 2 + 1, 24):
            s = ImageStat.Stat(dw.crop((x, y, x + ZW * 2, y + ZH * 2))).sum[0]
            if s > best: best, bx, by = s, x, y
    n = ImageStat.Stat(d.point(lambda v: 1 if v else 0)).sum[0]
    rows.append((name, ims, (bx, by), n, W * H))
sheet = Image.new('RGB', (3 * FW + 4 * pad, len(rows) * (FH + ZH * 2 // 1 + 2 * top + 2 * pad) + pad), (24, 24, 28)); dr = ImageDraw.Draw(sheet)
y = pad
for name, ims, (bx, by), n, tot in rows:
    for c, (im, (_, label)) in enumerate(zip(ims, cols)):
        x = pad + c * (FW + pad)
        dr.text((x + 2, y), f'{name}: {label}', fill=(230, 230, 230))
        sheet.paste(im.resize((FW, FH), Image.LANCZOS), (x, y + top))
        dr.text((x + 2, y + top + FH + 1), 'window at 1:1 pixels, enlarged 2× (position %d,%d)' % (bx, by), fill=(160, 160, 170))
        sheet.paste(im.crop((bx, by, bx + ZW, by + ZH)).resize((FW, ZH * 2 * FW // (ZW * 2)), Image.NEAREST).crop((0, 0, FW, ZH * 2)), (x, y + top + FH + top))
    dr.text((pad, y + top + FH + top + ZH * 2 + 1), f'{name}: pixels that differ by more than 24 levels between Balanced and Medium\'s map: {n} of {tot} ({100 * n / tot:.2f} %)', fill=(200, 200, 120))
    y += FH + ZH * 2 + 2 * top + 2 * pad
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
sheet.crop((0, 0, sheet.width, y)).save(out, quality=74, optimize=True); print(out, os.path.getsize(out) // 1024, 'KB')
