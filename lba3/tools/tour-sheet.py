# A contact sheet of a picture tour (tools/tour-shots.mjs): every NN-<area>.jpg in the folder, 3 to a row, each
# scaled to 480 x 270 with its area's name under it, into <dir>/sheet-N.jpg (12 pictures to a sheet).
#   python3 tools/tour-sheet.py <out dir>
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1] if len(sys.argv) > 1 else 'captures/tour'
files = sorted(f for f in glob.glob(os.path.join(d, '[0-9][0-9]-*.jpg')))
W, H, L, COLS, PER = 480, 270, 22, 3, 12
for s in range(0, len(files), PER):
    chunk = files[s:s + PER]
    rows = (len(chunk) + COLS - 1) // COLS
    sheet = Image.new('RGB', (W * COLS, (H + L) * rows), (20, 20, 24))
    dr = ImageDraw.Draw(sheet)
    for i, f in enumerate(chunk):
        x, y = (i % COLS) * W, (i // COLS) * (H + L)
        sheet.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y))
        dr.text((x + 6, y + H + 5), os.path.basename(f)[:-4], fill=(235, 235, 235))
    out = os.path.join(d, f'sheet-{s // PER + 1}.jpg')
    sheet.save(out, quality=85)
    print(out, len(chunk))
