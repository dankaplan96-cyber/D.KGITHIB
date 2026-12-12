# python3 -I tools/desert-anchors.py  (after: OUT=anchors VIEWS='island:-5,-35,330' SERVE=1 node tests/desert-polish3-scan.mjs)
# DESERT-POLISH-3 anchor overhead: the current island (debug overhead render) with the original's section grid,
# door zones and landmark bodies (tools/worldscore/ref/desert.json, numbers only) drawn in our frame (DESERT_FIT).
import json, math, base64, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
src = Image.open(ROOT + 'captures/desert-polish3/anchors/over-island.' + ('png' if os.path.exists(ROOT + 'captures/desert-polish3/anchors/over-island.png') else 'jpg')).convert('RGB')
v = json.load(open(ROOT + 'captures/desert-polish3/anchors/over-island.json'))
N = src.size[0]; K = N / v['span']; CX, CZ = v['cx'], v['cz']
P = lambda x, z: (N / 2 + (x - CX) * K, N / 2 + (z - CZ) * K)
img = src.copy(); d = ImageDraw.Draw(img, 'RGBA')
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except Exception:
    F = FS = FB = ImageFont.load_default()
C = math.cos(math.radians(275)); S = math.sin(math.radians(275)); W, D = 219.16, 273.95; SEC = 32768 * 2.07 / 1238
ours = lambda ox, oz: (C * ox - S * oz - 4, S * ox + C * oz - 40)
def orig(x, z): qx, qz = x + 4, z + 40; return (C * qx + S * qz, -S * qx + C * qz)
# the original's high ground (>= 6 m) as a dark outline: sample the original heights per pixel
lay = open(ROOT + 'src/game/desert-layout.js').read()
hs = lay.split("HEIGHTS = '")[1].split("'")[0]; G = np.frombuffer(base64.b64decode(hs), dtype=np.uint8).astype(float) * 0.05
NX, NZ, CELL = 129, 161, 1.7122; G = G.reshape(NZ, NX)
ys, xs = np.mgrid[0:N:2, 0:N:2]; X = CX + (xs - N / 2) / K; Z = CZ + (ys - N / 2) / K
qx, qz = X + 4, Z + 40; OX = C * qx + S * qz; OZ = -S * qx + C * qz
gi = np.clip(((OX + W / 2) / CELL).astype(int), 0, NX - 1); gj = np.clip(((OZ + D / 2) / CELL).astype(int), 0, NZ - 1)
Hh = G[gj, gi]; hi = Hh >= 6.0
edge = hi & ~(np.roll(hi, 1, 0) & np.roll(hi, -1, 0) & np.roll(hi, 1, 1) & np.roll(hi, -1, 1))
for (j, i) in zip(*np.nonzero(edge)): d.rectangle([i * 2, j * 2, i * 2 + 1, j * 2 + 1], fill=(70, 30, 10, 230))
# the section grid with each cube's number and name
cube = [[None, 59, 64, 69], [55, 60, 65, 70], [56, 61, 66, 71], [57, 62, 67, 72], [58, 63, 68, 73]]
lab = {59: 'lighthouse', 64: 'bell shore', 69: 'Pearl cave', 55: 'Dino-Fly headland', 60: 'square / Baldino', 65: 'ferry / Esmer landing', 70: 'landing outskirts',
       56: 'camel / oasis', 61: 'cemetery / School', 66: 'Bald Mtn / dunes', 71: 'Bald Mtn approach', 57: 'Von Kournil track', 62: 'jump / Balsam rock',
       67: 'TEMPLE PARK', 72: 'Hacienda', 58: 'track outskirts', 63: 'temple approach', 68: 'behind the park', 73: 'offshore islet'}
for r in range(5):
    for c in range(4):
        cu = cube[r][c]
        if not cu: continue
        ox0, oz0 = -W / 2 + c * SEC, -D / 2 + r * SEC
        pts = [P(*ours(ox0 + a * SEC, oz0 + b * SEC)) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1), (0, 0))]
        d.line(pts, fill=(255, 255, 255, 150), width=2)
        cx, cz = ours(ox0 + SEC / 2, oz0 + SEC / 2); px, py = P(cx, cz)
        t = f'{cu} {lab[cu]}'; w = d.textlength(t, font=FS)
        d.rectangle([px - w / 2 - 4, py - 11, px + w / 2 + 4, py + 11], fill=(255, 255, 255, 120)); d.text((px - w / 2, py - 9), t, font=FS, fill=(40, 40, 60, 255))
def dot(x, z, col, r=7): px, py = P(x, z); d.ellipse([px - r, py - r, px + r, py + r], fill=col, outline=(0, 0, 0, 255), width=2); return px, py
def tag(x, z, t, col, dx=10, dy=-12):
    px, py = dot(x, z, col); w = d.textlength(t, font=F)
    bx = px + dx if dx >= 0 else px + dx - w
    d.rectangle([bx - 3, py + dy - 2, bx + w + 3, py + dy + 21], fill=(255, 255, 255, 215)); d.text((bx, py + dy), t, font=F, fill=col)
RED, BLUE, GREEN = (200, 30, 30, 255), (20, 60, 200, 255), (0, 120, 60, 255)
# the original's anchors (red): door zones and landmark bodies, in our frame
O = [(-115.0, -99.1, 'O Pearl door (sc.113)', 10, -12), (-125.7, -67.0, 'O board end (body 7)', -12, -12), (-117.2, -61.8, 'O bell rock? (body 2)', 10, 4),
     (-117.8, -31.9, 'O sec.59 figure (body 0)', 10, 6), (-64.0, -7.6, '', 0, 0), (-44.5, -4.0, 'O Baldino door (sc.38)', 10, -30),
     (4.1, -0.2, 'O School door (sc.28)', 10, 4), (-4.4, -21.0, 'O graves (59/60)', -12, 4), (53.5, -54.3, 'O park gate pillars (80/81)', 10, -12),
     (49.6, -67.5, 'O well (75) / door sc.127', 10, -12), (49.7, -83.8, 'O temple door (sc.10)', 10, -12), (43.0, 26.4, 'O track gate (64-66)', 10, -30),
     (36.6, 60.7, 'O high deck (68/70)', 10, 4), (55.6, -119.7, '', 0, 0), (117.8, -120.8, 'O islet cave (sc.183)', -12, 8), (-67.8, -61.7, 'O hall (48) / mask (43)', 10, -30)]
for x, z, t, dx, dy in O:
    if t: tag(x, z, t, RED, dx, dy)
    else: dot(x, z, RED)
# ours (blue): the current anchors
U = [(-108, 4, 'quay / pier', -12, 6), (-78.6, -1.3, 'Port Ludo square', -12, 8), (-50.7, -1.6, '', 0, 0), (-12.4, -16.4, 'cemetery steps', -12, 12),
     (35.0, 55.3, 'Temple of Bu hall door', -12, 8), (38.4, 29.4, 'park kiosk (DP2)', -12, 8), (64, 28, 'the dig', 10, 16), (42, -21, 'research post', 10, 4),
     (45.9, -119.0, 'Hacienda yard / well', -12, 10), (57.9, -116.7, 'telescope', 10, 12)]
for x, z, t, dx, dy in U:
    if t: tag(x, z, t, BLUE, dx, dy)
    else: dot(x, z, BLUE)
def arrow(a, b, col, w=5):
    (x0, y0), (x1, y1) = P(*a), P(*b); d.line([(x0, y0), (x1, y1)], fill=col, width=w)
    ang = math.atan2(y1 - y0, x1 - x0)
    for s in (-0.45, 0.45): d.line([(x1, y1), (x1 - 22 * math.cos(ang + s), y1 - 22 * math.sin(ang + s))], fill=col, width=w)
# the biggest mismatches (green arrows: from ours toward the original's relation)
arrow((35.0, 50.0), (50.5, -60.0), (0, 140, 60, 200))      # Temple Park: ours at the dig, the original's in section 67
arrow((-104, 0), (-82, -40), (0, 140, 60, 200))           # the quay: ours on the west shore (section 59), the original's ferry in 65 by the inlet
# proposed coast items (green)
for x, z, t, dx, dy in [(-124, -37, 'P lighthouse', -12, -30), (-123, -66, 'P bell + board end', -12, 12), (-113, -101, 'P Pearl mouth (closed)', -12, 14),
                        (116.0, -120.8, 'P low islet cave (view only)', -12, -34)]:
    tag(x, z, t, GREEN, dx, dy)
# sea sides
for x, z, t in [(-140, -80, 'SEA'), (-140, -20, 'SEA'), (130, -140, 'SEA'), (60, 85, 'SEA'), (-40, -155, 'SEA')]:
    px, py = P(x, z); d.text((px - 20, py - 12), t, font=FB, fill=(20, 60, 120, 220))
# legend
L = ['DESERT-POLISH-3 anchor sheet (automated runtime only, SwiftShader; debug overhead, not a play camera)',
     'white squares: the original\'s 19 sections (cube no.), turned into our frame by desert.js DESERT_FIT (275 deg, -4, -40)',
     'red O: the original\'s door zones / bodies (tools/worldscore/ref/desert.json, numbers only)   blue: ours now',
     'green P: proposed coast items   green arrows: biggest mismatches   dark outline: the original\'s ground >= 6 m (ridges/rock)',
     'north is up (-z); 1 grid label = one 54.8 m section']
y0 = N - 26 * len(L) - 14; d.rectangle([0, y0 - 6, N, N], fill=(255, 255, 255, 225))
for i, t in enumerate(L): d.text((12, y0 + i * 26), t, font=F, fill=(20, 20, 20, 255))
out = ROOT + 'captures/desert-polish3/anchors.jpg'; img.save(out, quality=86); print(out, img.size)
