# python3 -I tools/ch1718-polish-sheet.py [audit|fixes]
# CH1718-POLISH sheets (chapters 17-18, Principal Island): captures/ch1718-polish/audit.jpg, the places and their links
# as the audit found them (tests/ch1718-scan.mjs into scan/, tests/ch1718-polish-shots.mjs into probe/); and
# captures/ch1718-polish/sheet-fixes.jpg, before/after (the same spots with QUERY=ch1718polish=old into before/, without
# into after/). The game camera's view with Twinsen put at the spot; "nearer": the camera moved toward the thing along
# its own line of sight. Automated runtime only (SwiftShader).
import os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/ch1718-polish/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = FS = ImageFont.load_default()
T = ' (automated runtime only, SwiftShader)'
BG, INK, RED, GREEN = (245, 242, 235), (20, 20, 20), (150, 30, 30), (0, 110, 50)

FIXES = [
    ('1. the embassy hall, the hearing\'s morning (nearer): the two guards in the bench ends / in the aisle, clear of them', 'guards.png'),
    ('2. the Library after chapter 17\'s new list, on a save where the families came in: chapter 8\'s bedrolls stay / their marks on the floor', 'library.png'),
    ('3. the column\'s joint by the Library\'s wall, chapter 17: the prompt alone, wall and tree in the frame / E enlarges the collar first', 'joint.png')]

def grid(name, title, groups, cols=4, W=400, H=225, PAD=6):
    rows = sum((len(g[1]) + cols - 1) // cols for g in groups)
    img = Image.new('RGB', (PAD + cols * (W + PAD), 34 + len(groups) * 26 + rows * (H + 20 + PAD)), BG); d = ImageDraw.Draw(img)
    d.text((PAD, 6), title, font=F, fill=INK); y = 34
    for head, cells in groups:
        d.text((PAD, y + 3), head, font=F, fill=GREEN); y += 26
        for i, (cap, f) in enumerate(cells):
            x = PAD + (i % cols) * (W + PAD); yy = y + (i // cols) * (H + 20 + PAD)
            d.text((x, yy), cap, font=FS, fill=INK)
            p = D + f
            if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (x, yy + 18))
            else: d.text((x + 8, yy + 30), 'missing: ' + f, font=FS, fill=RED)
        y += ((len(cells) + cols - 1) // cols) * (H + 20 + PAD)
    img.save(D + name, quality=84); print(D + name, img.size)

def pairs(name, title, rows, sides=('before', 'after'), heads=('before (?ch1718polish=old)', 'after (default)'), W=640, H=360, PAD=8, HEAD=30):
    img = Image.new('RGB', (PAD * 3 + W * 2, HEAD + 26 + len(rows) * (H + 24 + PAD)), BG); d = ImageDraw.Draw(img)
    d.text((PAD, 6), title, font=F, fill=INK); d.text((PAD, HEAD), heads[0], font=FS, fill=RED); d.text((PAD * 2 + W, HEAD), heads[1], font=FS, fill=GREEN)
    y = HEAD + 22
    for cap, f in rows:
        d.text((PAD, y), cap, font=FS, fill=INK); y += 20
        for i, side in enumerate(sides):
            p = D + side + '/' + f
            if os.path.exists(p): img.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), (PAD + i * (W + PAD), y))
            else: d.text((PAD + i * (W + PAD) + 10, y + 10), 'missing: ' + side + '/' + f, font=FS, fill=RED)
        y += H + 4 + PAD
    img.save(D + name, quality=86); print(D + name, img.size)

what = sys.argv[1] if len(sys.argv) > 1 else 'all'
if what in ('audit', 'all'):
    S, P = 'scan/staged-', 'probe/'
    grid('audit.jpg', 'CH1718-POLISH audit: Principal Island in chapters 17-18, as found' + T, [
        ('Chapter 17, the joint council: the island\'s doors from outside (staged saves c17-arrive, c17-open, c17-mid, c17-done)', [
            ('the ferry landing (c17-done)', P + 'landing.png'), ('the embassy door', S + 'c17-open_p68_d-p68_embassy.png'), ('the tavern door', S + 'c17-open_p68_d-p68_tavern.png'), ('the lock keeper\'s door', S + 'c17-open_p68_d-p68_lock.png'),
            ('the Library door', S + 'c17-open_p68_d-p68_library.png'), ('the HQ gate (the guardroom\'s door)', S + 'c17-mid_p68_d-p68_hq.png'), ('the old junction (Mira)', P + 'junction.png'), ('the column\'s joint by the Library', P + 'joint.png')]),
        ('Chapter 17: the rooms, in and looking back at the way out', [
            ('the hall, the council sitting (c17-mid)', S + 'c17-mid_p68_embassy_in.png'), ('the hall: back to the door', S + 'c17-mid_p68_embassy_x-p68.png'), ('the tavern', S + 'c17-open_p68_tavern_in.png'), ('the tavern: back', S + 'c17-open_p68_tavern_x-p68.png'),
            ('the lock keeper', S + 'c17-open_p68_lock_in.png'), ('the lock keeper: back', S + 'c17-open_p68_lock_x-p68.png'), ('the Library (c17-mid)', S + 'c17-mid_p68_library_in.png'), ('the Library: back', S + 'c17-mid_p68_library_x-p68.png'),
            ('the guardroom', S + 'c17-mid_p68_hq_in.png'), ('the guardroom: back', S + 'c17-mid_p68_hq_x-p68.png'), ('the market row, the stall (c17-done)', P + 'stall.png'), ('the hall after the chapter (c17-done)', S + 'c17-done_p68_embassy_in.png')]),
        ('Chapter 18, the judgement: the hall before, during and after (c18-morning, c18-morning-jory, c18-heard, c18-heard-jory)', [
            ('the hearing\'s morning, Jory asleep', S + 'c18-morning_p68_embassy_in.png'), ('the hearing\'s morning, Jory awake', S + 'c18-morning-jory_p68_embassy_in.png'), ('heard, before the last word', S + 'c18-heard_p68_embassy_in.png'), ('heard, Jory awake', S + 'c18-heard-jory_p68_embassy_in.png'),
            ('the morning: back to the door', S + 'c18-morning_p68_embassy_x-p68.png')]),
        ('Chapter 18: after each verdict (c18-repair, c18-partial, c18-prison, c18-prison-new)', [
            ('repair: the hall, Vesk at the water counter', S + 'c18-repair_p68_embassy_in.png'), ('partial: the hall, Vesk questioned', S + 'c18-partial_p68_embassy_in.png'), ('prison: the hall', S + 'c18-prison_p68_embassy_in.png'), ('prison: the holding room (Zeelich)', S + 'c18-prison_zcell_in.png'),
            ('repair: the embassy door', S + 'c18-repair_p68_d-p68_embassy.png'), ('repair: the HQ gate, open', S + 'c18-repair_p68_d-p68_hq.png'), ('prison: the embassy door', S + 'c18-prison_p68_d-p68_embassy.png'), ('repair: the Library', S + 'c18-repair_p68_library_in.png'),
            ('prison-new: the hall', S + 'c18-prison-new_p68_embassy_in.png'), ('the east field\'s fence on the slope', P + 'fence.png'), ('the market counters\' goods', P + 'goods.png'), ('the bandstand', P + 'band.png')])])
if what in ('fixes', 'all'):
    pairs('sheet-fixes.jpg', 'CH1718-POLISH: the fixes' + T, FIXES)
