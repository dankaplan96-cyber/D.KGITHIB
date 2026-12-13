# python3 -I tools/hama-audit.py  (after: SERVE=1 STATES=c6-land node tests/hama-polish1-scan.mjs)
# HAMA-POLISH-1 audit overhead (docs/world-polish/HAMALAYI-AUDIT.he.md): the Hamalayi as built (debug overhead render, not a
# play camera) with its areas, the doors the story offers out here, the walked links between them, the levels, and the
# audit's findings (numbered as in the audit sheet). Local Hamalayi metres (world x - 4300). No original graphics.
import json, math, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/hama-polish1/'
src = Image.open(D + 'scan/over-all.png').convert('RGB')
v = json.load(open(D + 'scan/over-all.json'))
N = src.size[0]; K = N / v['span']; CX, CZ = v['cx'] - 4300, v['cz']
P = lambda x, z: (N / 2 + (x - CX) * K, N / 2 + (z - CZ) * K)
img = src.copy(); d = ImageDraw.Draw(img, 'RGBA')
ft = lambda n, s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + n + '.ttf', s)
try: F, FB = ft('-Bold', 15), ft('-Bold', 20)
except Exception: F = FB = ImageFont.load_default()
RED, BLUE, GREEN, PURP, DARK = (200, 30, 30, 255), (20, 60, 200, 255), (0, 120, 60, 255), (120, 40, 150, 255), (30, 30, 30, 255)
def dot(x, z, col, r=6): px, py = P(x, z); d.ellipse([px - r, py - r, px + r, py + r], fill=col, outline=(0, 0, 0, 255), width=2); return px, py
def tag(x, z, t, col, dx=9, dy=-10, r=6, font=None):
    font = font or F; px, py = dot(x, z, col, r) if r else P(x, z); w = d.textlength(t, font=font); bx = px + dx if dx >= 0 else px + dx - w
    d.rectangle([bx - 3, py + dy - 2, bx + w + 3, py + dy + 18], fill=(255, 255, 255, 215)); d.text((bx, py + dy), t, font=font, fill=col)
def line(pts, col, w=3): d.line([P(*p) for p in pts], fill=col, width=w)
# walked links (blue): the first route of chapter 6 and the climb of chapter 7 (tests/hama-polish1-tour.mjs ROUTE6/ROUTE7)
R6 = [(4, 84), (-3, 60), (-6, 50), (-6, 35), (16, 34), (30, 25), (12, 9), (-8, 9), (-8.2, 1), (-9, -10), (20.8, -18), (24, -19.5)]
R7 = [(24, -31), (34, -33.5), (34, -40), (34, -42.4), (50, -38), (18, -40), (6, -56), (-14, -64.5), (-11, -60.5), (-22, -66), (-34, -58), (-46, -46), (-36, -44)]
line(R6, (20, 60, 200, 170)); line(R7, (20, 60, 200, 170))
line([(22, 0), (38, -6), (50, -18)], (120, 40, 150, 170))   # the ledge and the slide (purple)
# areas (dark labels)
for x, z, t, dx, dy in [(4, 86, 'LANDING (L0 3)', 10, 6), (-12, 80, 'HUT', -10, -26), (-60, 43, 'GORGE + river', 0, -34), (-6, 43, 'bridge', 10, 4),
                         (23, 24, 'TRAIL', 10, -10), (-8, 12, 'LHAR (L1 12)', -12, 26), (-21, 27, 'goats', -10, -10), (38, -6, 'LEDGE / SLIDE', 10, -6),
                         (24, -22.2, 'LIFT foot (L1)', 10, 6), (24, -28.5, 'LIFT top (L3 22)', -10, -26), (34, -44, 'MONASTERY', 60, -36), (55, -37, 'camp + tag lawn', 10, -28),
                         (-14, -72, 'OBSERVATORY (L4 30)', 12, -30), (-12.6, -59.7, "Sefa's shutter yard", 12, 4), (-48, -46, 'ICE BASIN (LB 16)', -12, 34), (-50, -48, 'vent', -10, -8)]:
    tag(x, z, t, DARK, dx, dy, 4)
# doors (red): story.doors() out here, all chapters 6-7 (obsv: chapter 7 only)
for x, z, t, dx, dy in [(-11.07, 82.05, 'landing hut', -10, 6), (-21.26, 6.55, 'lhar0', -10, -8), (-12.12, -1.25, 'lhar1', -10, -22), (1.49, -0.5, 'lhar2', 10, -22),
                         (-22.81, 22.14, 'lhar3', -10, 4), (4.54, 20.09, 'lhar4', 10, 4), (-22.02, -76.01, "Sefa's house", -10, 6), (34, -44.95, 'ham_hall', -10, 6), (-14, -66, 'obsv (ch7)', 10, 4)]:
    tag(x, z, t, RED, dx, dy, 6)
# findings (purple squares, numbered as HAMALAYI-AUDIT.he.md)
for x, z, t, dx, dy in [(55, -36.6, 'H1 tag pair: swing on leaving the game', 10, 14), (-6, 12, 'H2 legacy trip headline', -12, -40), (39, 43, 'H3 river ends in the ramp', 10, 8),
                         (24, -22.2, 'H5 unseen pillar under the raised platform', 14, 36), (-12, -4, 'H6 old save: on the roof', -12, -30)]:
    px, py = P(x, z); d.rectangle([px - 7, py - 7, px + 7, py + 7], outline=PURP, width=4); w = d.textlength(t, font=F); bx = px + dx if dx >= 0 else px + dx - w
    d.rectangle([bx - 3, py + dy - 2, bx + w + 3, py + dy + 18], fill=(255, 255, 255, 225)); d.text((bx, py + dy), t, font=F, fill=PURP)
L = ['HAMA-POLISH-1 audit overhead (automated runtime only, SwiftShader; debug overhead of chapter 6 from base-09, not a play camera)',
     'north is up (-z); local metres (world x - 4300); levels L0 3, L1 12, L3 22, L4 30, basin 16',
     'red: doors the story offers out here   blue: the walked first route (ch6) and the climb (ch7)   purple line: the ledge and the slide',
     'purple squares: findings H1-H6 (HAMALAYI-AUDIT.he.md; H4 is text only)']
y0 = N - 21 * len(L) - 12; d.rectangle([0, y0 - 6, N, N], fill=(255, 255, 255, 225))
for i, t in enumerate(L): d.text((10, y0 + i * 21), t, font=F, fill=(20, 20, 20, 255))
out = D + 'audit.jpg'; img.save(out, quality=86); print(out, img.size)
