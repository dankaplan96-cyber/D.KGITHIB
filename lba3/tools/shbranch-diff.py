# SHADER-BRANCH: captures/shbranch/old vs new, pixel by pixel; a sheet old | new | difference x8. Run from lba3/.
import os
from PIL import Image, ImageChops, ImageDraw, ImageFont
D = 'captures/shbranch'; names = sorted(f for f in os.listdir(f'{D}/new') if f.endswith('.png'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = ImageFont.load_default()
W, H, PAD, LAB = 480, 270, 6, 20
S = Image.new('RGB', (PAD + 3 * (W + PAD), 26 + len(names) * (H + LAB + PAD)), '#14161a'); d = ImageDraw.Draw(S)
d.text((PAD, 6), 'SHADER-BRANCH: ?shbranch=old | as it is now | difference x8. Balanced, 1280x720, frozen. Automated runtime only (SwiftShader).', fill='#e8e0c8', font=F)
for r, n in enumerate(names):
    a = Image.open(f'{D}/old/{n}').convert('RGB'); b = Image.open(f'{D}/new/{n}').convert('RGB'); df = ImageChops.difference(a, b)
    px = list(df.getdata()); mx = max(max(p) for p in px); cnt = sum(1 for p in px if max(p) > 2); mean = sum(sum(p) for p in px) / (3 * len(px))
    print(f'{n}: max difference {mx}/255, pixels over 2/255: {cnt} ({100 * cnt / len(px):.3f} %), mean {mean:.4f}')
    y = 26 + r * (H + LAB + PAD)
    for c, (im, lab) in enumerate([(a, 'old'), (b, 'new'), (df.point(lambda v: min(255, v * 8)), f'difference x8 (max {mx}, {100 * cnt / len(px):.3f} % of pixels over 2/255)')]):
        S.paste(im.resize((W, H)), (PAD + c * (W + PAD), y + LAB)); d.text((PAD + c * (W + PAD), y + 3), f'{n[:-4]}: {lab}', fill='#d8d0b8', font=F)
S.save(f'{D}/sheet.jpg', quality=88)
