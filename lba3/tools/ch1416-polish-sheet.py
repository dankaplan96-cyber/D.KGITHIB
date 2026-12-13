# python3 -I tools/ch1416-polish-sheet.py [audit|fixes|village]
# CH1416-POLISH sheets (chapters 14-16 and the epilogue): captures/ch1416-polish/audit.jpg, the places and their links
# as the audit found them (tests/ch1416-scan.mjs into scan/, tests/ch1416-polish-shots.mjs into probe/); and
# captures/ch1416-polish/sheet-fixes.jpg, before/after (the same spots with QUERY=ch1416polish=old into before/, without
# into after/). The game camera's view with Twinsen put at the spot; "nearer": the camera moved toward the thing along
# its own line of sight. Automated runtime only (SwiftShader).
import os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
D = ROOT + 'captures/ch1416-polish/'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: F = FS = ImageFont.load_default()
T = ' (automated runtime only, SwiftShader)'
BG, INK, RED, GREEN = (245, 242, 235), (20, 20, 20), (150, 30, 30), (0, 110, 50)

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

def pairs(name, title, rows, sides=('before', 'after'), heads=('before (?ch1416polish=old)', 'after (default)'), W=640, H=360, PAD=8, HEAD=30):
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
    S, P = 'scan/', 'probe/'
    grid('audit.jpg', 'CH1416-POLISH audit: where chapters 14-16 and the epilogue play, as found' + T, [
        ('Chapter 14, the network: five stations and the bore (saves base-13, base-13-cit, base-13-desert, new-13-ham, new-13-five)', [
            ('Zeelich: Baldino\'s workshop (start)', S + 'base-13_workshop_in.png'), ('Zeelich: the workshop door', P + 'zdoor.png'), ('Zeelich: Irsa on Mill Lane (the isolator)', P + 'zirsa.png'), ('Zeelich: the old mill (station 1)', P + 'zmill.png'),
            ('Zeelich: the spaceport gate (to Citadel)', P + 'zport.png'), ('Citadel: the water office (Mira)', S + 'base-13-cit_office_in.png'), ('Citadel: the valve room (station 2; down with Mira)', S + 'base-13-cit_valves_in.png'), ('Citadel: the lighthouse door', P + 'lhdoor.png'),
            ('Citadel: the lamp room (station 3)', S + 'base-13-cit_lighttop_in.png'), ('Citadel: Hesk\'s glider at the landing', P + 'landing.png'), ('Desert: the bore vent (station 4)', P + 'bore.png'), ('Hamalayi: the dome\'s door', S + 'new-13-ham_hamalayi_d-obsv.png'),
            ('Hamalayi: Sefa\'s dome (station 5)', S + 'new-13-ham_obsv_in.png'), ('Citadel: the station yard, all five lit (Baldino, the code line)', P + 'yardC.png'), ('Citadel: the yard from the west', P + 'yardE.png'), ('Citadel: the yard\'s crates by the east wall', P + 'yardB.png')]),
        ('Chapter 15, the shell: the shaft\'s foot, the machinery, the galleries, Sendell (saves base-14, base-14-gal); each way out with its look back', [
            ('the shaft\'s foot: in from the lift', S + 'base-14_c3shaft_in.png'), ('the shaft: before the lift up', S + 'base-14_c3shaft_x-c3-up.png'), ('the shaft: before the tunnel', S + 'base-14_c3shaft_x-c3-deep.png'), ('the machinery: in', S + 'base-14_c3deep_in.png'),
            ('the machinery: before the shutter', S + 'base-14_c3deep_x-c3-gallery.png'), ('the galleries: in', S + 'base-14-gal_c3gallery_in.png'), ('the galleries: before the old arch', S + 'base-14-gal_c3gallery_x-c3-sendell.png'), ('Sendell\'s chamber: in', S + 'base-14-gal_c3sendell_in.png'),
            ('Sendell\'s chamber: before the core\'s door', S + 'base-14-gal_c3sendell_x-c3-core.png'), ('Sendell\'s chamber: back to the galleries', S + 'base-14-gal_c3sendell_x-c3-gallery.png')]),
        ('Chapter 16, the core, and the epilogue (saves base-15, new-15-last; the epilogue staged by its flags over new-15-last)', [
            ('the core: in (the fight)', S + 'base-15_c3core_in.png'), ('the core: the last act', S + 'new-15-last_c3core_in.png'), ('epilogue: home', S + 'new-15-last@home_house_in.png'), ('epilogue: the lamp room', S + 'new-15-last@home_lighttop_in.png'),
            ('epilogue: the station\'s control room', S + 'new-15-last@home_control_in.png'), ('epilogue: Vesk\'s holding room (Zeelich)', S + 'new-15-last@home_zcell_in.png'), ('epilogue: the shaft\'s foot, the council\'s guard', S + 'new-15-last@home_c3shaft_in.png'), ('epilogue: Baldino\'s workshop', S + 'new-15-last@home_workshop_in.png')])])
if what in ('fixes', 'all'):
    pairs('sheet-fixes.jpg', 'CH1416-POLISH: the fixes' + T, [
        ('1. Citadel, the station yard\'s crates (nearer), chapter 14: a strip behind them that held him / set against the wall', 'crates.png'),
        ('2. the crystal galleries, the survey post by the old arch (chapter 15): a 0.64 m slot behind it / against the wall', 'postG3.png'),
        ('3. the crystal galleries, the survey post by the crew\'s crates: a 0.66 m slot / standing clear', 'postG1.png'),
        ('4. Zeelich, the pit lift\'s deck with the cart on it (chapter 14): two 0.7 m slots at the gate posts / the gate\'s side bars across them', 'liftcart.png'),
        ('5. Desert Island, up the Esmer base\'s shaft: facing the hole he climbed out of / facing the ramp', 'hatchOut.png'),
        ('6. Citadel, the water office after Mira\'s talk (chapter 14): no way down to be seen / the trapdoor, open, E goes down', 'hatch.png'),
        ('7. Citadel, the lighthouse at noon, its station set (nearer): the lantern dark / the lantern signalling', 'lantern.png'),
        ('8. Hamalayi, the dome, its station set: no sign / the answer light on its mast', 'dome.png')])
if what in ('village', 'all'):
    # the dome's answer light from Lhar's square at noon (SKY=noon; tests/ch1416-polish-shots.mjs into village/): the
    # camera at its place behind Twinsen on the square, turned to the dome 84 m off; the same frame's middle enlarged 4x
    V = D + 'village/'
    for side in ('before', 'after'):
        p = V + 'lharLook-' + side + '.png'
        if os.path.exists(p): Image.open(p).convert('RGB').crop((420, 232, 620, 345)).resize((960, 540), Image.LANCZOS).save(V + 'lharCrop-' + side + '.png')
    grid('sheet-village.jpg', 'CH1416-POLISH: the dome\'s answer light from Lhar\'s square, noon, its station set' + T, [
        ('The square in Lhar, the camera turned to the dome (84 m)', [('before (?ch1416polish=old)', 'village/lharLook-before.png'), ('after (default)', 'village/lharLook-after.png')]),
        ('The same frames, their middle enlarged 4x', [('before', 'village/lharCrop-before.png'), ('after', 'village/lharCrop-after.png')]),
        ('From the ridge path (52 m) and by the dome', [('the ridge path, before', 'village/pathLook-before.png'), ('the ridge path, after', 'village/pathLook-after.png'), ('by the dome, after', 'village/near-after.png'), ('the square as the game frames it (the dome is behind the camera\'s top edge)', 'village/lhar-after.png')])], cols=2, W=640, H=360)
