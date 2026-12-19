# python3 -I tools/citadel-anchors.py  (after: CH=1 SERVE=1 node tests/citadel-polish1-scan.mjs)
# CITADEL-POLISH-1 anchor overhead: the current island (debug overhead render) with the original's section grid, exterior
# door zones and landmark bodies (tools/worldscore/ref/citadel.json, numbers only) drawn in our frame (world.js LAYOUT:
# ours = original + (-76, +16), no turn), our anchors, and the relations between them. No original graphics.
import json, math, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/citadel-polish1/'
src = Image.open(D + 'scan/over-island.' + ('png' if os.path.exists(D + 'scan/over-island.png') else 'jpg')).convert('RGB')
v = json.load(open(D + 'scan/over-island.json')); ref = json.load(open(ROOT + 'tools/worldscore/ref/citadel.json'))
N = src.size[0]; K = N / v['span']; CX, CZ = v['cx'], v['cz']
P = lambda x, z: (N / 2 + (x - CX) * K, N / 2 + (z - CZ) * K)
img = src.copy(); d = ImageDraw.Draw(img, 'RGBA')
ft = lambda n, s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + n + '.ttf', s)
try: F, FS, FB = ft('-Bold', 15), ft('', 13), ft('-Bold', 22)
except Exception: F = FS = FB = ImageFont.load_default()
DX, DZ, SEC = -76, 16, 219.2 / 4
ours = lambda ox, oz: (ox + DX, oz + DZ)
# the section grid; each section's scene number is read from the door zones' own 'from' scene
scene = {}
for x, z, y, to, fr in ref['doors']: scene[(int((x + 109.6) // SEC), int((z + 109.6) // SEC))] = fr
scene[(1, 3)] = 46   # (the S49>S46 edge zone names the section west of S49)
for c in range(4):
    for r in range(4):
        x0, z0 = -109.6 + c * SEC, -109.6 + r * SEC
        d.line([P(*ours(x0 + a * SEC, z0 + b * SEC)) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1), (0, 0))], fill=(255, 255, 255, 120), width=2)
        if (c, r) in scene:
            px, py = P(*ours(x0 + 3, z0 + 3)); t = f'S{scene[(c, r)]}'; d.rectangle([px - 2, py - 2, px + d.textlength(t, font=F) + 3, py + 18], fill=(255, 255, 255, 150)); d.text((px, py), t, font=F, fill=(40, 40, 60, 255))
def dot(x, z, col, r=6): px, py = P(x, z); d.ellipse([px - r, py - r, px + r, py + r], fill=col, outline=(0, 0, 0, 255), width=2); return px, py
def tag(x, z, t, col, dx=9, dy=-10, r=6):
    px, py = dot(x, z, col, r); w = d.textlength(t, font=F); bx = px + dx if dx >= 0 else px + dx - w
    d.rectangle([bx - 3, py + dy - 2, bx + w + 3, py + dy + 17], fill=(255, 255, 255, 215)); d.text((bx, py + dy), t, font=F, fill=col)
def arrow(a, b, col, w=3, head=True):
    (x0, y0), (x1, y1) = P(*a), P(*b); d.line([(x0, y0), (x1, y1)], fill=col, width=w)
    if head:
        ang = math.atan2(y1 - y0, x1 - x0)
        for s in (-0.45, 0.45): d.line([(x1, y1), (x1 - 14 * math.cos(ang + s), y1 - 14 * math.sin(ang + s))], fill=col, width=w)
RED, BLUE, GREEN, PURP = (200, 30, 30, 255), (20, 60, 200, 255), (0, 120, 60, 255), (120, 40, 150, 255)
# relations (blue lines): the walked links between our anchors
REL = [((-46.2, 77.2), (-44.5, 66)), ((-44.5, 66), (-46, 40)), ((-46, 40), (-46.1, 27.2)), ((-46, 31), (-66.3, 41.1)), ((-66.3, 41.1), (-88.8, 30.6)), ((-88.8, 32), (-99.1, 31.6)),
       ((-99.1, 33), (-118, 43)), ((-118, 43), (-125.5, 52.2)), ((-46, 31), (-28.5, 27.6)), ((-28.5, 27.6), (-14.4, 40)), ((-46, 27), (-42, -4)), ((-42, -4), (-58.3, -8.8)),
       ((-58.3, -8.8), (-56.6, -13.4)), ((-42, -4), (-65.6, 11)), ((-42, -4), (-26.8, -20.2)), ((-42, -4), (-34, -36)), ((-34, -36), (-48, -56)), ((-48, -56), (-45, -65)),
       ((-45, -65), (-26.5, -50)), ((-48, -56), (-75, -70)), ((-75, -70), (-96.3, -71)), ((-75, -70), (-80.7, -82.4)), ((-44.5, 74), (-58, 73)), ((-58, 73), (-86, 93)), ((-86, 93), (-107.5, 94.2)),
       ((-44.5, 74), (-30.4, 75.3)), ((-56.6, -13.4), (-69.4, -22.8)), ((-69.4, -22.8), (-56, -44))]
for a, b in REL: arrow(a, b, (20, 60, 200, 170), 3, False)
# the vertical links (purple, dashed look: thin): ways under the town
for a, b in [((-28.5, 27.6), (-25.1, -31.5)), ((-25.1, -31.5), (-96.3, -71)), ((-46.1, 27.2), (-28.5, 27.6)), ((-42, -4), (-65.6, 11))]: arrow(a, b, (120, 40, 150, 150), 2, False)
# the original's door zones (red rings) and bodies
for x, z, y, to, fr in ref['doors']:
    px, py = P(*ours(x, z)); d.ellipse([px - 9, py - 9, px + 9, py + 9], outline=RED, width=3)
O = [(-45.6, 79.9, 'O S0 house', 10, 4), (-30.6, 75.3, 'O S9', 10, -18), (-46.1, 27.8, 'O S3', 10, 4), (-66.2, 41.1, 'O S14', -10, 8), (-88.9, 30.5, 'O S8', 8, -22), (-99.1, 30.5, 'O S7', -10, -22),
     (-28.5, 27.5, 'O S17 (street lift)', 10, -20), (-65.3, 10.9, 'O S15', -10, -4), (-68.5, 9.2, 'O S15 upper', -10, -22), (-58.5, -8.9, 'O S22', -10, 4), (-56.8, -13.4, 'O S5', -10, -22), (-30.0, -21.5, 'O S37', -10, 6),
     (-25.1, -31.5, 'O S17 upper', 10, -4), (-24.5, -63.2, 'O S51 south', 10, 8), (-25.9, -82.0, 'O S51 north', 10, -18), (-80.7, -73.0, 'O S2', 10, 2), (-101.2, -67.4, 'O S21 tent', -10, -22),
     (-159.8, 0.0, 'O S26 dome', 10, -22), (-75.6, 72.5, 'O S49>S46 edge', -10, 4), (-106.9, 89.8, 'O lighthouse (b.75)', -10, -22), (-115.6, 54.7, 'O harbour bldg (b.56)', -10, 12), (-41.65, -4.4, 'O statue (b.24)', 10, -22)]
for x, z, t, dx, dy in O: tag(x, z, t, RED, dx, dy, 4)
U = [(-46.15, 77.2, 'house', -10, -8), (-30.35, 75.3, 'nbrhouse (ch2+)', 10, 2), (-47.4, 65.6, 'pump room (ch8+)', -10, -6), (-107.5, 94.2, 'lighthouse door (ch14+)', 10, 6), (-46.1, 27.15, 'tavern', -10, -10),
     (-66.25, 41.1, 'bazoo', 10, -18), (-58.25, -8.8, 'pharmacy', 10, 2), (-56.55, -13.4, 'baggage room', 10, -8), (-88.8, 30.55, 'ticket', 8, 6), (-99.1, 31.55, 'nellhouse', -10, 6),
     (-65.55, 11.0, 'office (ch2+)', 10, 4), (-26.84, -20.23, 'cschool', 10, -10), (-42, -4, 'well', -10, 4), (-43.2, -10.4, 'statue', -10, -22), (-33.55, -1.1, 'shop (shut)', 10, 2), (-31.75, 21.6, 'pink (shut)', 10, -10),
     (-28.5, 27.6, '', 0, 0), (-25.1, -31.5, '', 0, 0), (-14.35, 40, 'terminal (2 doors)', 10, 4), (-118, 43, 'pier', 10, -22), (-112.7, 50.95, 'harbour shed', 10, 0), (-129.7, 49.4, 'ferry', -10, -6),
     (-26.5, -50.03, 'asylum', 10, -8), (-9.55, -65, 'asylum E', 10, -8), (-25.7, -58.5, 'control (ch8+)', -10, -20), (-45, -65, 'fort gate', -10, -6), (-75, -70, 'depot', -10, 6), (-96.25, -71, 'wtent', 10, 4),
     (-80.7, -82.35, 'tralucave', 10, -6), (-26.8, -61.6, 'passageS (shut)', -10, 4), (-25.9, -85.6, 'passageN (shut)', 10, 4), (-56, -44, 'Whispering Cliffs', -10, 4), (-156.4, 4, 'islet figure', 10, 6)]
for x, z, t, dx, dy in U:
    if t: tag(x, z, t, BLUE, dx, dy)
    else: dot(x, z, BLUE)
# the biggest mismatches (green arrows from ours to the original's)
for a, b in [((-80.7, -82.35), (-80.7, -73.0)), ((-96.25, -71), (-101.2, -67.4)), ((-112.7, 50.95), (-115.6, 54.7)), ((-26.84, -20.23), (-30.0, -21.5))]: arrow(a, b, (0, 150, 60, 230), 4)
# open notes (purple squares)
for x, z, t, dx, dy in [(-82.78, -81.34, 'open: depot-rail corner', -10, 6), (8.76, 47.07, 'open: crate notch', -10, 6)]:
    px, py = P(x, z); d.rectangle([px - 6, py - 6, px + 6, py + 6], outline=PURP, width=3); w = d.textlength(t, font=F); bx = px + dx if dx >= 0 else px + dx - w
    d.rectangle([bx - 3, py + dy - 2, bx + w + 3, py + dy + 17], fill=(255, 255, 255, 215)); d.text((bx, py + dy), t, font=F, fill=PURP)
for x, z, t in [(-170, 60, 'SEA'), (0, -60, 'SEA'), (-150, -80, 'SEA'), (-10, 110, 'SEA')]: px, py = P(x, z); d.text((px - 20, py - 12), t, font=FB, fill=(20, 60, 120, 220))
L = ['CITADEL-POLISH-1 anchor sheet (automated runtime only, SwiftShader; debug overhead of chapter 1, not a play camera)',
     'white squares: the original\'s 54.8 m sections (scene no. from its own door zones), in our frame: ours = original + (-76, +16), no turn',
     'red rings / red O: the original\'s exterior door zones and bodies (tools/worldscore/ref/citadel.json, numbers only)   blue: ours now',
     'blue lines: walked links   purple lines: links under the town (lifts, cellar fall, tent stair, well)   green arrows: biggest offsets',
     'north is up (-z); purple squares: open notes from earlier work']
y0 = N - 21 * len(L) - 12; d.rectangle([0, y0 - 6, N, N], fill=(255, 255, 255, 225))
for i, t in enumerate(L): d.text((10, y0 + i * 21), t, font=F, fill=(20, 20, 20, 255))
out = D + 'anchors.jpg'; img.save(out, quality=86); print(out, img.size)
