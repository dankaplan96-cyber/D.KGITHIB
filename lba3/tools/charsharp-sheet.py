#!/usr/bin/env python3
"""CHAR-SHARP: the before/after sheet from tools/charsharp-shots.mjs's pictures (docs/lba-maturity/CHAR-SHARP.md).
   python3 tools/charsharp-sheet.py <shots dir> <out.png>
   Each row: <shot>-before.png | <shot>-after.png (deviceScaleFactor 2: 2732x1536), cropped round the people, with one
   frame's draws / triangles / programs under it, and the edge energy (mean luma gradient, 0-255 a pixel) of the crop.
   The last rows: the High-DPI candidate (not in the switch) and Twinsen's hair lock, measured."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D, OUT = sys.argv[1], sys.argv[2]
TW, PAD, HEAD = 1100, 10, 110
FAR = (780, 520, 1960, 960)
CLOSE = (250, 60, 2600, 1460)
HERO = (1240, 600, 1500, 1000)
ROWS = [
    ('far-noon', 'Noon, the play camera (Follow, Far): Twinsen, Zoe, a Grobo, a Quetch, a Rabbibunny, a Sphero, a Wannie, a Franco', FAR),
    ('closeL-noon', 'Noon, a closer camera (3.5 m): Twinsen, Zoe, the Grobo (Doran), the Quetch woman', CLOSE),
    ('closeR-noon', 'Noon, a closer camera (3.5 m): the Rabbibunny (Mira), the Sphero, the Wannie, the Franco (Nara)', CLOSE),
    ('side-noon', 'Noon, the left four from 55 degrees round (lit from the side)', CLOSE),
    ('far-dusk', 'Dusk (the blue hour, lamps on), the play camera (Follow, Far)', FAR),
    ('closeL-dusk', 'Dusk, the closer camera: Twinsen, Zoe, the Grobo, the Quetch woman', CLOSE),
    ('closeR-dusk', 'Dusk, the closer camera: the Rabbibunny, the Sphero, the Wannie, the Franco', CLOSE),
    ('far-low-noon', 'Low preset (pixel ratio 0.85, no MSAA, no bloom), the play camera', FAR),
    ('house', 'The house where a new game starts, the game\'s own interior camera (High, noon): Twinsen and the child by the toys', (880, 520, 1720, 1240)),
    ('closeR-nobloom-noon', 'Noon, the closer camera with the bloom off: the white Rabbibunny with and without the bloom (compare the row above)', CLOSE),
]
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F, FS, FT = font(19), font(16), font(26)
info = {}
for tag in ('before', 'after', 'strong', 'pairall'):
    p = os.path.join(D, f'info-{tag}.json')
    if os.path.exists(p): info[tag] = json.load(open(p))['res']
def edge(im):
    a = np.asarray(im.convert('L')).astype(float)
    return float((np.abs(np.diff(a, axis=0))[:, :-1] + np.abs(np.diff(a, axis=1))[:-1, :]).mean())
def tile(name, box, w=TW):
    p = os.path.join(D, name + '.png')
    if not os.path.exists(p): return None, None
    im = Image.open(p).convert('RGB').crop(box)
    e = edge(im)
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS), e
def counts(tag, key):
    r = info.get(tag, {}).get(key)
    return f"{r['calls']} draws, {r['tris']:,} triangles, {r['programs']} programs, pixel ratio {r['pr']}" if r else ''
tiles = []
for shot, cap, box in ROWS:
    a, ea = tile(shot + '-before', box); b, eb = tile(shot + '-after', box)
    if a is None or b is None: continue
    tiles.append((cap, [(a, f'BEFORE  {counts("before", shot)}  edge {ea:.1f}'), (b, f'AFTER ?charsharp=1  {counts("after", shot)}  edge {eb:.1f}')]))
# the faces at the picture's own pixels (1:1 of the 2x capture): Twinsen and Zoe, then Doran; the game now | 1 | 2
for box, who in (((430, 160, 1330, 640), 'Twinsen and Zoe'), ((1290, 100, 2190, 580), 'the Grobo (Doran)'), ((420, 120, 1320, 600), 'the Rabbibunny and the Sphero')):
    src = 'closeR-noon' if 'Rabbi' in who else 'closeL-noon'
    c3 = [tile(f'{src}-{t}', box, (2 * TW + PAD) // 3 - PAD) for t in ('before', 'after', 'strong')]
    if all(x[0] is not None for x in c3):
        tiles.append((f'Noon, the closer camera, {who}, enlarged: the game now | ?charsharp=1 | ?charsharp=2', [(c3[0][0], f'BEFORE  edge {c3[0][1]:.1f}'), (c3[1][0], f'?charsharp=1  edge {c3[1][1]:.1f}'), (c3[2][0], f'?charsharp=2  edge {c3[2][1]:.1f}')]))
# Twinsen and Zoe: what changed (the pixels that differ, x4), and the question: the form and the eyes for them too
TZ = (380, 100, 1340, 1240)
pa = os.path.join(D, 'closeL-noon-before.png'); pb = os.path.join(D, 'closeL-noon-after.png')
if os.path.exists(pa) and os.path.exists(pb):
    A = np.asarray(Image.open(pa).convert('RGB').crop(TZ)).astype(int); B = np.asarray(Image.open(pb).convert('RGB').crop(TZ)).astype(int)
    dd = np.abs(A - B).sum(-1) / 3
    heat = Image.fromarray(np.clip(dd * 4, 0, 255).astype('uint8')).convert('RGB')
    w3x = (2 * TW + PAD) // 3 - PAD
    hs = heat.resize((w3x, round(heat.height * w3x / heat.width)), Image.LANCZOS)
    a3, _ = tile('closeL-noon-before', TZ, w3x); b3, _ = tile('closeL-noon-after', TZ, w3x)
    note = 'Only their outline lights up; the bright shapes behind them are walkers that moved between the two runs'
    if a3 is not None and b3 is not None:
        tiles.append(('Twinsen and Zoe get the contour only (their colours, shading, eyes and hair as they were): before | after | what changed, x4. ' + note,
                      [(a3, 'BEFORE'), (b3, 'AFTER ?charsharp=1'), (hs, 'the difference x4 (black: unchanged)')]))
    c2 = [tile(f'closeL-noon-{t}', TZ, w3x) for t in ('before', 'after', 'pairall')]
    if all(x[0] is not None for x in c2):
        tiles.append(('A question: Twinsen and Zoe with the form and the eyes\' tones too (&csform=all): the game now | ?charsharp=1 (contour only) | ?charsharp=1&csform=all',
                      [(c2[0][0], 'BEFORE'), (c2[1][0], '?charsharp=1'), (c2[2][0], '?charsharp=1&csform=all')]))
# the stronger level (?charsharp=2: uniforms only, the same program) next to the game now
for shot, cap, box in ROWS[:3]:
    a, ea = tile(shot + '-before', box); b, eb = tile(shot + '-strong', box)
    if a is None or b is None: continue
    tiles.append(('Stronger, for comparison: ' + cap[0].lower() + cap[1:], [(a, f'BEFORE  edge {ea:.1f}'), (b, f'STRONGER ?charsharp=2  {counts("strong", shot)}  edge {eb:.1f}')]))
# the High-DPI candidate (renderer, not in the switch): the game now | the upscaled picture pre-sharpened | the cap lifted
w3 = (2 * TW + PAD) // 3 - PAD
c = [tile(n, FAR, w3) for n in ('far-noon-before', 'far-presharp-noon-before', 'far-pr2-noon-before')]
if all(x[0] is not None for x in c):
    tiles.append(('Not in the switch: High on an integrated GPU at a high-density screen (here devicePixelRatio 2) draws at pixel ratio 1.25 and the browser enlarges it',
                  [(c[0][0], f'now: pixel ratio 1.25  edge {c[0][1]:.1f}'), (c[1][0], f'+ the output pass sharpening 0.35  edge {c[1][1]:.1f}'), (c[2][0], f'pixel ratio 2 (cap lifted)  edge {c[2][1]:.1f}')]))
# Twinsen's hair: the hero from behind, the same frame drawn with the contour's uniforms at the identity and at the default
h = [tile(n, HERO, 540) for n in ('hairab-ident', 'hairab-cs')]
hair_note = ''
pi, pc = os.path.join(D, 'hairab-ident.png'), os.path.join(D, 'hairab-cs.png')
if os.path.exists(pi) and os.path.exists(pc):
    A = np.asarray(Image.open(pi).convert('RGB')).astype(int); B = np.asarray(Image.open(pc).convert('RGB')).astype(int)
    d = np.abs(A - B).sum(-1) / 3
    y0, y1, x0, x1 = 640, 800, 1300, 1430
    S = A[y0:y1, x0:x1]; r, g, bb = S[..., 0], S[..., 1], S[..., 2]
    lock = (r < 170) & (r - bb > 55) & (r > 70)
    inner = np.asarray(Image.fromarray((lock * 255).astype('uint8')).filter(ImageFilter.MinFilter(7))) > 0
    Dd = d[y0:y1, x0:x1]
    hair_note = f'the lock: {int(lock.sum())} px, mean change {Dd[lock].mean():.2f}; its inside (over 3 px from its edge, {int(inner.sum())} px) {Dd[inner].mean():.2f}, max {Dd[inner].max():.0f} of 255'
if all(x[0] is not None for x in h):
    tiles.append(("Twinsen's hair, from behind (High, the same frame twice): the contour's uniforms at the identity | at the default. " + hair_note,
                  [(h[0][0], 'identity (the old picture)'), (h[1][0], 'the default')]))
H = HEAD + sum(36 + max(t[0].height for t in ts) + 30 + PAD for _, ts in tiles) + 10
W = PAD + 2 * (TW + PAD)
S = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(S)
d.text((PAD, 10), 'CHAR-SHARP: the people crisper without changing their meshes  -  BEFORE (the game now) | AFTER (?charsharp=1)', fill=(240, 240, 240), font=FT)
d.text((PAD, 48), 'Automated runtime only (SwiftShader, headless Chromium), 1366x768 at deviceScaleFactor 2, Quality High picked by hand, automatic resolution off; Citadel\'s square. Nobody has played it.', fill=(220, 200, 140), font=FS)
d.text((PAD, 72), 'The contour, the form shading and the eyes\' tones are in the people\'s own material: the same draws, triangles and programs in every pair. "edge": mean luma gradient of the crop (higher: crisper).', fill=(200, 190, 150), font=FS)
y = HEAD
for cap, ts in tiles:
    d.text((PAD, y), cap, fill=(235, 235, 235), font=F); y += 36
    x = PAD
    for im, lab in ts:
        S.paste(im, (x, y)); d.text((x, y + im.height + 4), lab, fill=(190, 190, 200), font=FS); x += im.width + PAD
    y += max(t[0].height for t in ts) + 30 + PAD
S.save(OUT, quality=88, optimize=True) if OUT.endswith('.jpg') else S.save(OUT, optimize=True)
print('sheet', OUT, S.size)
