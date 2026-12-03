#!/usr/bin/env python3
"""CRAWL-322: side-by-side clips and a still sheet from tools/crawl322-measure.mjs's frames (CLIP=old,best ...).

Each clip: the same slow camera turn at the user's spot, the variants stacked (old on top), the region of the paving and
the coping cropped and enlarged 2x with whole pixels (a phone's own scaling would hide the crawl), played forward and
back so it loops. MP4 (H.264) and GIF. The sheet: one frame of each variant, the residual heat maps (red: where the
picture changed more than the camera's turn explains, summed over the measured turn) and the metric numbers.
Evidence: automated runtime only (SwiftShader).

    python3 tools/crawl322-clips.py [captures/crawl-322]   (VARIANTS=old,best VIEWS=bed-east,bed-north)
"""
import json, os, subprocess, sys, tempfile, shutil
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else 'captures/crawl-322'
VARIANTS = (os.environ.get('VARIANTS') or 'old,best').split(',')
VIEWS = (os.environ.get('VIEWS') or 'bed-east,bed-north').split(',')
LABEL = {'old': 'old (v218, ?crawl322=old)', 'best': 'new (default: hold + sharp + bias)', 'all4': 'all four parts (calm too)', 'B': 'B only (less sharpening)',
         'C': 'C only (calm far mips)', 'D': 'D only (softer far mips)', 'full-res': 'full resolution (context)'}
CROP = {'bed-east': (0, 236, 640, 476), 'bed-north': (0, 180, 960, 360)}
SCALE = {'bed-east': 2, 'bed-north': 1}
NOTE = 'automated runtime only (SwiftShader) - not a UHD 620'
M = json.load(open(f'{OUT}/metrics.json')) if os.path.exists(f'{OUT}/metrics.json') else {}

def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
F, FS = font(20), font(15)

def label(im, text, sub=None):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, im.width, 30 if not sub else 50], fill=(0, 0, 0))
    d.text((8, 4), text, fill=(255, 255, 255), font=F)
    if sub: d.text((8, 30), sub, fill=(200, 200, 200), font=FS)
    return im

def metric_line(v, view):
    m = M.get(f'{v}/{view}')
    return None if not m else f"crawl (low-pass) {m['crawlLF']:.2f}  raw {m['crawl']:.2f}  detail {m['sharp']:.2f}  scale {m['s']}  sharpen {m['sharpen']:.2f}"

for view in VIEWS:
    dirs = [f'{OUT}/raw/{v}-{view}' for v in VARIANTS]
    if not all(os.path.isdir(d) for d in dirs):
        print('skip', view, 'missing', [d for d in dirs if not os.path.isdir(d)]); continue
    names = sorted(f for f in os.listdir(dirs[0]) if f.endswith('.png'))
    seq = names + names[-2:0:-1]   # forward and back: a loop
    tmp = tempfile.mkdtemp()
    x0, y0, x1, y1 = CROP[view]; k = SCALE[view]
    for i, n in enumerate(seq):
        tiles = []
        for v, d in zip(VARIANTS, dirs):
            im = Image.open(f'{d}/{n}').convert('RGB').crop((x0, y0, x1, y1))
            im = im.resize((im.width * k, im.height * k), Image.NEAREST)
            canvas = Image.new('RGB', (im.width, im.height + 50), (0, 0, 0)); canvas.paste(im, (0, 50))
            tiles.append(label(canvas, LABEL.get(v, v), metric_line(v, view)))
        W = max(t.width for t in tiles); H = sum(t.height for t in tiles) + 28
        fr = Image.new('RGB', (W, H), (0, 0, 0)); y = 0
        for t in tiles: fr.paste(t, (0, y)); y += t.height
        ImageDraw.Draw(fr).text((8, H - 24), NOTE + f'  |  {view}, Balanced, 85 % resolution, 960x540, 2x crop', fill=(255, 220, 120), font=FS)
        if fr.width % 2 or fr.height % 2: fr = fr.crop((0, 0, fr.width - fr.width % 2, fr.height - fr.height % 2))
        fr.save(f'{tmp}/f{i:04d}.png')
    tag = '-vs-'.join(VARIANTS)
    mp4, gif = f'{OUT}/clip-{view}-{tag}.mp4', f'{OUT}/clip-{view}-{tag}.gif'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{tmp}/f%04d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', mp4], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', f'{tmp}/f%04d.png', '-vf', 'fps=10,crop=iw*3/4:ih:0:0,scale=iw/2:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none', gif], check=True)
    shutil.rmtree(tmp)
    print('clip', mp4, os.path.getsize(mp4) // 1024, 'KB;', gif, os.path.getsize(gif) // 1024, 'KB')

# the still sheet: per view, a frame of each variant and its heat map, the numbers under it
rows = []
for view in VIEWS:
    cells = []
    for v in VARIANTS:
        f, h = f'{OUT}/raw/{v}-{view}/f000.png', f'{OUT}/raw/heat-{v}-{view}.png'
        if not os.path.exists(f) or not os.path.exists(h): continue
        a = Image.open(f).convert('RGB').resize((480, 270)); b = Image.open(h).convert('RGB').resize((480, 270))
        c = Image.new('RGB', (960, 270 + 50), (0, 0, 0)); c.paste(a, (0, 50)); c.paste(b, (480, 50))
        cells.append(label(c, f'{view}: {LABEL.get(v, v)}  (right: residual heat, red = crawl)', metric_line(v, view)))
    rows += cells
if rows:
    H = sum(r.height for r in rows) + 30
    sheet = Image.new('RGB', (960, H), (0, 0, 0)); y = 0
    for r in rows: sheet.paste(r, (0, y)); y += r.height
    ImageDraw.Draw(sheet).text((8, H - 24), NOTE, fill=(255, 220, 120), font=FS)
    sheet.save(f'{OUT}/sheet.jpg', quality=85)
    print('sheet', f'{OUT}/sheet.jpg')
