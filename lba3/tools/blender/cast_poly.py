# The cast as low-poly LBA-style models (Blender, headless):
#   python tools/blender/cast_poly.py art/characters/skeletons.json assets/poly [names…]   (skeletons: tools/dump-skeletons.mjs)
# Each character is built from its look in src/game/characters.js (race, outfit, colours, accessories) on its
# own game skeleton, so every animation drives it. LBA2's character language throughout: a few big shapes,
# faceted but smooth-shaded, ball hands, flat diamond eyes, Quetch faces with the short forward snout (the
# head sections measured on the original Twinsen, scaled to each head), Grobo trunk and ears, Rabbibunny ears,
# Esmer tall heads with a ridge. Writes <out>/<name>.json per character and <out>/../../art/characters/cast_poly.blend.
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402  (JOINTS-BLENDER: arm_sleeve)
from lbapoly import Builder, Part, box, disc, hand_detail, loft, lerp, mouth_lens, refine, ring, smooth, sphere, strip, strip_tris, trunk_loft, trunk_weights, tube  # noqa: E402

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [a for a in sys.argv[1:] if not a.endswith('.py')]   # (JOINTS-BLENDER: also run inside Blender, its own args before '--')
SKEL, OUTDIR = args[0], args[1]
ONLY = args[2:]
# ORDER-120 (testers 5.12: "the hands are detached, he looks frightened"): a Grobo's hand a big mitt (1.35×), a larger iris and
# pupil, the upper lid a little lower over the iris, the brows relaxed. GROBO120_OLD=1 builds them as before.
G120 = not os.environ.get('GROBO120_OLD')
ALL = json.load(open(SKEL))

# Twinsen's head, horizontal sections (fractions of his height; front centre → side → back centre).
TW_HEAD = [
    (0.822, [(0, 0.143), (0.045, 0.105), (0.055, 0.075), (0.028, 0.045), (0, 0.025)]),
    (0.847, [(0, 0.153), (0.03, 0.134), (0.056, 0.115), (0.077, 0.069), (0.051, 0.02), (0, 0.0)]),
    (0.870, [(0, 0.15), (0.034, 0.13), (0.058, 0.115), (0.076, 0.07), (0.068, 0.02), (0.033, -0.008), (0, -0.016)]),
    (0.890, [(0, 0.141), (0.036, 0.126), (0.058, 0.113), (0.076, 0.07), (0.072, 0.025), (0.035, -0.012), (0, -0.026)]),
    (0.908, [(0, 0.119), (0.035, 0.114), (0.059, 0.1), (0.073, 0.076), (0.071, 0.024), (0.035, -0.014), (0, -0.024)]),
    (0.935, [(0, 0.109), (0.029, 0.105), (0.045, 0.097), (0.06, 0.06), (0.061, 0.02), (0.03, -0.005), (0, -0.011)]),
    (0.950, [(0, 0.08), (0.04, 0.072), (0.054, 0.05), (0.05, 0.02), (0.02, 0.0), (0, -0.005)]),
]
TW_Y0, TW_Y1, TW_W, TW_Z0, TW_Z1 = 0.799, 0.956, 0.077, -0.026, 0.153
# CAST-UNIFORM (WORKLIST #40): the sections round the big round masses (the finish standard, docs/character-review.md):
# a robe or coat that is round (a mole's, an elf's, a trooper's: Twinsen's cape and robe have 24), a Grobo's body (a metre
# across) and its ear flaps
BODY_N, BLOB_N, EAR_N = 20, 20, 24
GCOAT_SKIRT = float(os.environ.get('GCOAT_SKIRT', '0.35'))   # (CAST-POLISH-NAMED: a Grobo's long coat, the skirt bones' share at its hem)


def shade(hexc, k):
    """A colour darker (k < 1) or lighter (k > 1; toward white)."""
    c = [int(hexc.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    c = [min(255, int(v * k)) if k <= 1 else int(v + (255 - v) * (k - 1)) for v in c]
    return '#%02x%02x%02x' % tuple(c)


def lum(hexc):
    c = [int(hexc.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]


# CAST-POLISH (WORKLIST #39): what makes each of the town's people their own, beyond the looks in characters.js (those give
# the race, colours, outfit and height and are unchanged). Face: nose (ball / long / button / none) and its size, brows
# (thickness, how the inner ends sit: + lifted, - frowning), mouth (width, corner lift: + smile, - down, height), the lips'
# colour; clothing: hem band, neck binding, patch pockets, sleeve cuffs...; hat shapes. Read by build() below.
CAST = {
    # ORDER-119 (#68): Principal Island's people (characters.js p68*)
    # ONDINE-FACE (registry row 349; the owner: "the girl's face is scary"): a warm mother's face, not a worried stare: the
    # brows' inner ends lifted less (0.3 -> 0.1), the mouth a smile (its corners 0.3 -> 1.3, a little wider, the lip a shade
    # darker so the line reads at the talk camera); her head and neck the adult Quetch women's (characters.js P349). The
    # model before: assets/poly/p68Hessa_f0.json (?ondineface=old)
    'p68Hessa': dict(browS=1.0, browTilt=0.1, lashes=True, mouthLift=1.3, mouthW=1.08, lip='#8a3a3a', hemH=0.06, bundle='#a8946a', neckerchief='#b8986a'),
    'p68Lio': dict(browS=0.8, browTilt=0.35, mouthW=1.1, mouthLift=1.2, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], hem=0.5, bundle='#7a8a5a', bundleS=0.72),
    'p68Brannoc': dict(browS=1.8, browTilt=-0.2, mouthLift=0.4, mouthW=1.05, rolled=True, keyring=True, pockets=True, pocketY=0.08),
    'p68Merrow': dict(browS=1.3, browTilt=0.15, mouthLift=0.7, pockets=True, pocketY=0.1, glassesRim=True, earBend=(0.6, 0.2), earInCol='#e8b0a8'),
    'doran': dict(placket=True),   # (ORDER-93 step 1, the user's pilot: Doran's coat with a front placket and buttons)
    'p68Edrin': dict(browS=1.0, browTilt=0.25, mouthLift=1.1, mouthW=1.0, rolled=True, keyCord='#5a3a22', apronK=0.78, apronLen=0.72, noseS=0.95),   # (ORDER-122: Brannoc's apprentice)
    'p68Corvel': dict(browS=1.7, browTilt=-0.25, mouthLift=0.2, mouthW=0.95, ropeCoil='#c8b07a', pockets=True, pocketY=0.16, pocketCol='#1e2a40', peakCurved=True, captainCap=True),   # (ORDER-122: the ferry captain)
    'p68Pember': dict(apronG='#e8dcc0', towelG='#f0ece0', towelStripe='#3a6ab0', rolled=True),   # (ORDER-122: Principal Island's tavern keeper, a Grobo: apron, sleeves rolled, a cloth over the shoulder)
    'p68Mayor': dict(browS=1.5, browTilt=0.3, browArch=0.1, mouthLift=0.35, mouthW=1.05, noseS=1.1, hairCuts=[0.0, 0.04, 0.06, 0.08, 0.095], mayorChain='#d8b050', collarTop=0.035, tuftFlat=True, pockets=True, pocketY=0.16, pocketCol='#4a2236'),   # (ORDER-125: the mayor of Citadel)
    'p68Envoy': dict(browS=1.2, mouthLift=0.6, lip='#6a2a4a', envoyCoat='#f2c45a', sash='#d85a90', docCase='#2f7a8a'),   # (ORDER-125: Zeelich's envoy)
    'p68Esmer': dict(browS=1.5, browTilt=-0.15, mouthLift=0.2, mouthW=1.1, noseS=1.15, heatApron='#b4bac0', gogglesE='#4a4038', unionBadge='#c8283a', glovesBelt='#8a5a2e'),   # (ORDER-125: the Esmer workers' representative)
    # ---- the people of Citadel
    'gilbert': dict(browS=1.7, browTilt=-0.25, mouthY=0.834, mouthW=1.15, mouthLift=0.6, noseS=1.1, pockets=True, pocketY=0.12,
                    dome=0.016, fluff=0.046, shoulderDrop=0.022, moustacheSwept=True),   # (G1-ART: a rounded bald crown, a fringe of white tufts, round shoulders; MOUSTACHE-1)
    'tim': dict(hem=0.5, browS=0.8, browTilt=0.5, mouthW=1.25, mouthLift=1.8, mouthH=1.1, noseS=1.0, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], lip='#8a3a3a'),
    'lulu': dict(browS=0.7, browTilt=0.2, mouthW=1.0, mouthLift=1.6, lip='#b04058', lashes=True, bow=True, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], hemH=0.06),
    'nell': dict(browS=1.3, browTilt=-0.2, mouthW=1.1, mouthLift=0.9, rolled=True, glove='#8a5a3a', pockets=True, pocketCol='#7a3a1a', hairCuts=[0.0, 0.03, 0.06, 0.085, 0.1], lip='#8a3a3a', gogglesGlass=True),
    'farmerA': dict(browS=1.3, browTilt=-0.1, mouthW=1.2, mouthLift=1.3, rolled=True, pockets=True, pocketY=0.06, noseS=1.1),
    'farmerA_b': dict(browS=1.6, browTilt=-0.2, mouthW=1.1, mouthLift=0.6, pockets=True, pocketY=0.1, noseS=1.15, moustacheSwept=True),   # (CAST-VARIANTS-1: bare-headed, heavier, a longer smock, sleeves down, a moustache)
    'farmerB_b': dict(browS=1.0, browTilt=0.3, cheekS=1.1, mouthLift=1.0, earBend=(1.1, 0.95), earLen=0.92, earInCol='#e8a8a0', pockets=True, pocketY=0.08),   # (CAST-VARIANTS-1: no apron, patch pockets, both ears folded over: lop ears)
    'farmerB': dict(browS=1.2, browTilt=0.1, cheekS=1.25, mouthLift=1.2, earBend=(0.35, 0.0), earSpread=1.0, earInCol='#e8a8a0'),
    'farmerC': dict(hatStyle='straw', mouthLift=1.3, browS=1.4, earS=0.95),
    'farmerC_b': dict(mouthLift=1.0, browS=1.6, browTilt=-0.15, earS=1.0),   # (CAST-POLISH-DESERT: bare-headed, lighter)
    'bram': dict(browS=2.1, browTilt=-0.3, hatStyle='flatcap', mouthLift=-0.6, mouthW=0.9, earS=1.0, earTurn=0.2, peakCurved=True),
    'pippa': dict(browS=1.0, cheekS=1.35, mouthLift=1.4, earBend=(0.0, 0.7), mouthW=1.1, browCol='#c49e70'),   # (ORDER-136: the brows a darker tan: faces136.py)
    'mira': dict(browTilt=0.4, browS=0.9, earLen=1.08, mouthLift=0.5, glassesRim=True),
    'odile': dict(browS=1.1, browTilt=-0.1, mouthLift=0.2, earSpread=0.9, peakCurved=True),
    'vguard': dict(trim='#c8a050', epaulette='#c8a050', strap='#8a6a30', collar=True, glove='#16141a', boots=0.2, mouthLift=-0.2, mouthW=0.9, browS=1.2, browTilt=-0.4, buckle='#e8c870'),
    'vguardG': dict(trim='#c8a050', epaulette='#c8a050', strap='#8a6a30', glove='#16141a', mouthLift=-0.4, browS=1.8, browTilt=-0.5),
    # ---- the Desert Island and Zeelich
    'ilka': dict(browTilt=0.3, mouthLift=0.9, earBend=(0.0, 0.4), earLen=1.0, pockets=True, pocketY=0.08, browCol='#ac8c64'),   # (ORDER-136: faces136.py)
    'hesk': dict(browS=1.9, browTilt=-0.3, mouthLift=0.6, mouthW=1.0, earLen=0.95),   # (ORDER-93 / P208: a Rabbibunny pilot now; his goggles in the bunny head)
    'hesk_g': dict(browS=1.9, browTilt=-0.3, mouthLift=0.6, mouthW=1.0, earS=1.05, gogglesUp=True),   # (his Grobo body, for the walkers who wear it: CAST-POLISH-NAMED GOGGLES-HESK)
    'tarra': dict(browS=0.9, browTilt=0.3, mouthLift=1.0, noseS=0.95, lip='#8a4a4a', hemH=0.06),
    'dallan': dict(browS=1.6, browTilt=-0.3, mouthLift=-0.3, mouthY=0.834, pockets=True, pocketY=0.12),
    'desertkid': dict(browS=0.8, mouthW=1.2, mouthLift=1.5, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], hem=0.5, noseS=1.0),
    'desertkid_b': dict(browS=0.8, browTilt=0.3, mouthW=1.1, mouthLift=1.7, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], hem=0.5, noseS=0.95),   # (CAST-POLISH-DESERT: the sun hat)
    'desertTrader': dict(hatStyle='straw', browS=1.5, mouthLift=1.2, earS=0.95),
    'weaver': dict(cheekS=1.2, earBend=(0.0, 0.5), mouthLift=1.0, browTilt=0.2, earInCol='#e8a8b8'),
    'councilB': dict(browS=1.0, browTilt=-0.1, lashes=True, mouthLift=0.5, lip='#a83a5a', hemH=0.07, glassesRim=True),   # (GLASSES-SELA)
    'councilC': dict(browS=1.8, browTilt=-0.2, mouthLift=-0.3, earS=1.0, coatLong=0.5),   # (ORDER-96: a frock coat to the knee, it was a robe below it)   # (CAST-POLISH-NAMED: GROBO-COAT, his robe below the knee)
    'archivist': dict(browS=1.2, browTilt=-0.2, mouthLift=-0.4, mouthW=0.9, pockets=True, pocketY=0.1, glassesRim=True),   # (GLASSES-ARCHIVIST)
    'archivist_b': dict(browS=1.1, browTilt=0.1, mouthLift=0.5, mouthW=1.0, pockets=True, pocketY=0.1, rolled=True, strap='#6a4a2a', noseS=1.05),   # (CAST-VARIANTS-3: the field archivist, a sun hat and a satchel strap)
    'worker': dict(browS=1.3, mouthLift=0.8, pockets=True, pocketY=0.1),
    'worker_b': dict(browS=1.6, browTilt=-0.15, mouthLift=0.5, mouthW=1.1, noseS=1.1, pockets=True, pocketY=0.1, rolled=True,
                     moustacheSwept=True, gogglesGlass=True, gogglesN=8, gogglesRimN=4),   # (CAST-POLISH-UNDERGROUND: bare-headed, goggles up, heavier)
    'guard': dict(trim='#c8a050', epaulette='#c8a050', glove='#16141a', mouthLift=-0.2, browS=1.6, visorCurved=True),
    'yorna': dict(hatStyle='fur', browS=2.0, browTilt=-0.2, mouthLift=0.4, earS=0.95, coatLong=0.5),   # (ORDER-96: the felt coat to the knee)   # (CAST-POLISH-NAMED: GROBO-COAT, the felt coat below the knee)
    'pim': dict(hatStyle='bobble', browS=0.9, browTilt=0.4, mouthLift=1.6, mouthW=1.1, earS=0.9),
    'lharMan': dict(browS=1.5, browTilt=-0.2, mouthLift=0.2, pockets=True, pocketY=0.1, moustacheSwept=True),   # (MOUSTACHE-LHAR)
    'lharMan_b': dict(browS=1.8, browTilt=-0.1, mouthLift=0.5, mouthW=1.1, pockets=True, pocketY=0.06, moustacheSwept=True, noseS=1.1),   # (CAST-POLISH-HAMALAYI)
    'lharWoman': dict(lashes=True, mouthLift=1.0, lip='#a03a4a', browTilt=0.2, hemH=0.07),
    'kira': dict(lashes=True, mouthLift=1.2, lip='#a03a4a', browTilt=0.25, browS=1.0, hemH=0.07, rolled=True, glove='#7a5a3a', noseS=0.95),   # (CAST-VARIANTS-2: Kira, the plaza's gardener)
    'lharWoman_b': dict(lashes=True, mouthLift=0.6, lip='#a03a4a', browTilt=0.0, browS=1.1, hemH=0.07, noseS=1.05),   # (CAST-POLISH-HAMALAYI)
    'lharElder': dict(earBend=(0.9, 0.9), earLen=0.95, mouthLift=0.6, browTilt=0.3, cheekS=1.1, glassesRim=True),   # (GLASSES-ELDER)
    'sphero1': dict(mouthLift=0.6),
    'sphero2': dict(mouthLift=-0.8, lidDrop=6, mouthW=1.0),
    # ---- part 3: Zeelich's races and the Esmers (build_esmer / build_bee / build_mole / build_tri / build_vesk)
    'nara': dict(lashes=True, browS=0.9, browTilt=0.3, mouthLift=1.0, noseS=0.9),
    'nara_c': dict(lashes=True, browS=1.1, browTilt=-0.05, mouthLift=0.8, noseS=1.0, headcloth=True, beltBand=True),   # (CAST-VARIANTS-2: an island worker: a headcloth, a belted short robe, broader)
    'nara_b': dict(lashes=True, browS=1.0, browTilt=0.1, mouthLift=0.6, noseS=0.95, robeLong=True, beltBand=True),   # (CAST-POLISH-UNDERGROUND: the long dress)
    'oku': dict(browS=2.0, browTilt=-0.2, browCol='#e8e0d0', mouthLift=-0.6, noseS=1.15),
    'xil': dict(browS=0.9, browTilt=0.4, mouthLift=1.2, noseS=0.95),
    'keeper': dict(browS=1.1, browTilt=0.2, mouthLift=0.6),
    'clerk_b': dict(browS=1.4, browTilt=0.1, mouthLift=0.6, noseS=1.0, headcloth=True, beltBand=True),   # (CAST-VARIANTS-1: a broader Esmer in a headcloth and a belted robe, no spectacles)
    'clerk': dict(browS=1.2, browTilt=-0.15, mouthLift=-0.5, noseS=1.05, glassesRim=True),   # (GLASSES-CLERK)
    'councilChair': dict(browS=1.7, browTilt=-0.3, mouthLift=-0.3, noseS=1.1),
    # (CAST-POLISH-ZEELICH-2, order 24: the shape variants of the most shared Esmer models)
    'keeper_b': dict(browS=1.5, browTilt=-0.35, mouthLift=-0.3, noseS=1.05, helmet=True, beltBand=True),
    'oku_b': dict(browS=1.3, browTilt=0.1, mouthLift=0.4, robeLong=True, headcloth=True),
    'zbee1': dict(browS=1.5, lip='#7a2a30'),
    'zbee1_b': dict(browS=1.7, browTilt=-0.1, lip='#7a2a30'),   # (CAST-VARIANTS-2: a heavier porter)
    'zbee2': dict(browS=0.8, lashes=True, lip='#a02840'),
    'zbee2_b': dict(browS=1.0, lashes=True, lip='#a02840'),   # (CAST-VARIANTS-2: a worker, no crown, slimmer)
    'zmole1': dict(browS=1.9, lidT=0.9, lidShade=0.4, eyeW=0.015, tufts=2),
    'zmole1_b': dict(browS=1.9, lidT=0.9, lidShade=0.4, eyeW=0.015, tufts=0, minerCap=True),   # (CAST-POLISH-ISLES: the Wannies at work)
    'zmole2': dict(lidT=0.45, eyeW=0.021, earIn='#f0b0b8', lipIn='#5a1a2a', tufts=2),
    'zmole2_b': dict(lidT=0.6, eyeW=0.02, earIn='#f0b0b8', lipIn='#5a1a2a', tufts=0, minerCap=True),   # (CAST-VARIANTS-2: a small mole at work: a miner's cap, a belt, no apron)
    'ztri1': dict(fringe=True, browS=0.9, browTilt=0.2, mouthLift=1.0, noseS=1.0),
    'ztri2': dict(rolled=True, browS=1.5, browTilt=-0.1, mouthLift=0.5, noseS=1.1),
    'vesk': dict(browS=1.6, browTilt=-0.55, mouthLift=0.9),
    # ORDER-124 (chapters 1-16): the shape variants (characters.js V124), each a face of its own
    'worker_c': dict(browS=1.0, browTilt=0.25, mouthLift=1.0, mouthW=0.95, noseS=0.95, rolled=True, capStyle='knit', apronK=0.9),
    'farmerA_c': dict(browS=1.0, browTilt=0.15, mouthLift=1.1, mouthW=1.05, noseS=0.9, rolled=True, capStyle='flat', vestPlain=True),
    'farmerB_c': dict(browS=1.3, browTilt=-0.1, cheekS=1.0, mouthLift=0.8, earBend=(0.0, 0.15), earSpread=0.75, earInCol='#e8a8a0', peakCurved=True, capFit=True),
    'desertkid_c': dict(browS=0.9, browTilt=0.1, mouthW=1.15, mouthLift=1.2, hem=0.55, noseS=1.05, capStyle='scarf'),
    'lulu_b': dict(browS=0.8, browTilt=0.05, mouthW=0.95, mouthLift=1.2, lip='#a04050', lashes=True, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], pockets=True, pocketY=0.06, hemH=0.06),
    'lulu_c': dict(browS=0.7, browTilt=0.35, mouthW=1.1, mouthLift=1.8, lip='#b04058', lashes=True, hairCuts=[0.0, 0.035, 0.072, 0.092, 0.11], capStyle='band', hemH=0.06),
    'keeper_c': dict(browS=1.3, browTilt=0.1, mouthLift=0.3, noseS=1.1, robeLong=True, headcloth=True, headclothLight=True),
    'xil_b': dict(browS=1.1, browTilt=0.0, mouthLift=0.8, noseS=1.0, headcloth=True, headclothLight=True, earN=(8, 5), satchel='#8a5a3a'),
    'oku_c': dict(browS=1.6, browTilt=-0.1, mouthLift=0.5, noseS=1.05, beltBand=True, apronE='#8a7a5a'),
    'zbee1_c': dict(browS=1.2, browTilt=0.1, lip='#7a2a30', scarf='#e8e0c8'),
    'zmole1_c': dict(browS=1.6, lidT=0.8, lidShade=0.4, eyeW=0.016, tufts=0, robeK=0.9, stole='#c8a050', skullcap='#3a2a4a'),
}
# ORDER-144 (characters.js V144): the women and children of each people, each on a base look's settings with its own face
# (a woman: lashes, a coloured lip, finer brows; a child: lighter brows, a wider smile, the mouth lifted)
_KIDF = dict(browS=0.8, browTilt=0.35, mouthLift=1.5, mouthW=1.1)
V144 = {
    'bunnyKid1': ('farmerB', dict(_KIDF, mouthLift=1.2, mouthW=1.0, rolled=True, cheekS=1.2, earBend=(0.0, 0.3))),
    'bunnyKid2': ('weaver', dict(_KIDF, mouthLift=1.0, mouthW=1.0, lashes=True, lip='#c05a6a', bow=True, earBend=(0.0, 0.6))),
    'groboW1': ('farmerC', dict(hatStyle=None, coatLong=0.3, apronG='#f2ecd8', lashes=True, lip='#a04a4a', browS=1.0, browTilt=0.2, mouthLift=1.2, rolled=True)),
    'groboW2': ('councilC', dict(coatLong=0.3, lashes=True, lip='#8a3a4a', browS=1.1, browTilt=0.05, mouthLift=0.4, glassesRim=True)),
    'groboW3': ('bram', dict(hatStyle='kerchief', peakCurved=None, coatLong=0.26, lashes=True, lip='#a04a5a', browS=1.0, browTilt=0.2, mouthLift=0.9, mouthW=1.0)),
    'groboKid2': ('pim', dict(_KIDF, hatStyle=None, coatLong=0.3, lashes=True, lip='#c05a6a', bow=True)),
    'esmerW1': ('nara', dict(headcloth=True, headclothLight=True, browS=1.0, browTilt=0.15, mouthLift=0.9, lip='#a04a5a')),
    'esmerW2': ('keeper', dict(lashes=True, glassesRim=True, satchel='#6a4a2a', browS=1.0, browTilt=0.1, mouthLift=0.5, lip='#8a3a4a')),
    'esmerKid1': ('xil', dict(_KIDF, noseS=0.9)),
    'esmerKid2': ('nara', dict(_KIDF, lashes=True, noseS=0.85)),
    'zbeeW1': ('zbee2', dict(scarf='#f4f0e8', browS=0.9)),
    'zbeeKid1': ('zbee1', dict(browS=0.9, lip='#7a2a30')),
    'zbeeKid2': ('zbee2', dict(browS=0.7)),
    'zmoleW1': ('zmole2', dict(lidT=0.5)),
    'zmoleKid1': ('zmole1', dict(browS=1.2, tufts=1, lidT=0.6, eyeW=0.018)),
    'zmoleKid2': ('zmole2', dict(tufts=1)),
    'spheroW1': ('sphero1', dict(mouthLift=0.6)),
    'spheroW2': ('sphero1', dict(mouthLift=0.5)),
    'spheroW3': ('sphero2', dict(mouthLift=-0.4)),
    'spheroKid1': ('sphero1', dict(mouthLift=0.6)),
    'spheroKid2': ('sphero2', dict(mouthLift=1.2, lidDrop=0)),
}
for _n, (_b, _o) in V144.items():
    CAST[_n] = {k: v for k, v in {**CAST.get(_b, {}), **_o}.items() if v is not None}
# ORDER-137 (characters.js V137): the second round of shapes, each on its base's settings with a face of its own
V137 = {
    'farmerA_d': ('farmerA', dict(browS=1.6, browTilt=-0.15, mouthW=1.15, mouthLift=0.9, noseS=1.15, apronK=0.95, pockets=None)),
    'hesk_g_c': ('hesk_g', dict(gogglesUp=None, coatLong=0.42, browS=1.6, browTilt=0.1, mouthLift=1.1, mouthW=1.05, earS=1.0)),
    'ilka_c': ('ilka', dict(lashes=True, lip='#a04a5a', browTilt=0.15, mouthLift=1.2, earBend=(0.7, 0.0), pockets=None)),
    'lharElder_c': ('lharElder', dict(glassesRim=None, earBend=(0.15, 0.25), earLen=1.08, mouthLift=0.3, browTilt=0.45, browS=1.2)),
    'lharMan_c': ('lharMan', dict(moustacheSwept=None, browS=1.1, browTilt=0.2, mouthLift=1.0, mouthW=1.0, noseS=0.92, rolled=True, vestPlain=True)),
    'lharWoman_c': ('lharWoman', dict(capStyle='scarf', mouthLift=1.3, mouthW=1.05, browTilt=0.3, lip='#b04a50', noseS=1.05)),
    'lharWoman_d': ('lharWoman', dict(capStyle='knit', mouthLift=0.5, browTilt=0.05, browS=1.1, lip='#8a3a4a', hemH=None, vestPlain=True, noseS=0.95)),
    'sphero1_c': ('sphero1', dict(mouthLift=0.2, lidDrop=4)),
    'sphero1_d': ('sphero1', dict(mouthLift=-0.9, mouthW=0.9, lidDrop=3)),
    'sphero2_c': ('sphero2', dict(mouthLift=0.9, lidDrop=0, mouthW=1.05)),
    'xil_c': ('xil', dict(browS=1.3, browTilt=-0.1, mouthLift=0.7, noseS=1.05, satchel='#5a4a3a')),
    'archivist_c': ('archivist_b', dict(strap=None, glassesRim=True, mouthLift=0.7, browS=1.3, noseS=1.1, vestPlain=True, rolled=None)),
    'tim_c': ('tim', dict(capStyle='flat', mouthLift=1.4, mouthW=1.15, browTilt=0.3)),
    'lulu_d': ('lulu', dict(bow=None, mouthLift=1.3, mouthW=0.95, browTilt=0.1, lip='#a04a5a')),
    'nara_d': ('nara_b', dict(browS=1.1, browTilt=0.25, mouthLift=0.5, noseS=1.05)),
    'oku_d': ('oku_b', dict(robeLong=None, headcloth=None, beltBand=True, satchel='#4a3a2a', browS=1.4, browTilt=-0.25, mouthLift=0.1)),
    'zmole2_c': ('zmole2', dict(robeK=0.88, tufts=0)),
    'zbee2_c': ('zbee2', dict(browS=1.0)),
    'zmole1_d': ('zmole1_b', dict(minerCap=None, robeK=1.14, tufts=1, skullcap='#b8903a', browS=1.7)),
    'zmole2_d': ('zmole2', dict(robeK=1.14, tufts=0, lidT=0.55)),
}
for _n, (_b, _o) in V137.items():
    CAST[_n] = {k: v for k, v in {**CAST.get(_b, {}), **_o}.items() if v is not None}

# ORDER-93, the light form (details93.py): small details laid on each body as built (buttons, a garment's edge, pockets),
# by look. DET_OFF=1 builds without them; DET_PARTS=1 lists each body's parts (names and extents) to place them.
import details93  # noqa: E402
def _slit(top, bot, col, btn, r=0.011, n=2, dx=0.026):   # (a tunic's neck opening and its buttons beside it)
    ys = [top - (top - bot) * (k + 0.6) / (n + 0.4) for k in range(n)]
    return [('strip', ['torso'], [(0.0, top), (0.0, (top + bot) / 2), (0.0, bot)], 0.007, col), ('buttons', ['torso'], [(dx, y) for y in ys], r, btn)]


def _btns(parts, x, ys, r, col):
    return [('buttons', parts, [(x, y) for y in ys], r, col)]


def _pockets(parts, y, w, h, body, flap, x=0.25):
    return [('pocket', parts, (xx, y), w, h, body, flap) for xx in (x, -x)]


def _edge(parts, x, y0, y1, col, n=5, hw=0.008):   # (a garment's front edge, straight down)
    return [('strip', parts, [(x, y0 + (y1 - y0) * k / (n - 1)) for k in range(n)], hw, col)]


def _wrap(parts, top, bot, col, side=1):   # (a robe's wrapped front: its edge from the collar across to the hem)
    pts = [(-0.12, 0.0), (-0.08, 0.19), (-0.03, 0.4), (0.02, 0.6), (0.06, 0.8), (0.08, 1.0)]
    return [('strip', parts, [(side * x, top - (top - bot) * t) for x, t in pts], 0.008, col)]


CAPS = ['capsule%d' % i for i in range(5)]
DET = {
    # ---- Grobos (the trunk hangs down the middle: details either side of it). Doran's pea coat is built in (placket).
    'bram': _pockets(['coat'], 1.3, 0.13, 0.12, '#4e6c40', '#3a5a2a'),
    'desertTrader': _pockets(['coat'], 1.3, 0.13, 0.12, shade('#2f7a9a', 0.82), shade('#2f7a9a', 0.62)),
    'farmerC': _btns(['coat'], -0.16, (1.02, 1.16, 1.30), 0.016, '#d8a040'),   # (his brother farmerC_b's row is on the other side)
    'farmerC_b': _btns(['coat'], 0.16, (1.02, 1.16, 1.30), 0.016, '#d8a040'),
    'guard': _btns(['coat'], 0.16, (0.86, 0.99, 1.12), 0.015, '#c8a050') + _btns(['coat'], -0.16, (0.86, 0.99, 1.12), 0.015, '#c8a050'),
    'pim': _btns(['coat'], 0.15, (0.78, 0.9, 1.02), 0.014, '#e8c040'),
    'councilC': _edge(['coat', 'coatSkirt'], 0.17, 1.5, 0.6, '#e8e0d0', 7),
    'yorna': _edge(['coat', 'coatSkirt'], -0.17, 1.5, 0.6, '#e8b84a', 7),
    # ---- Quetches (a tunic: its neck opening, buttons; a dress: buttons or a wrapped bodice)
    'lharMan': _slit(1.535, 1.405, '#4e2c14', '#e8c060'),
    'farmerA': _slit(1.535, 1.405, shade('#6a8a3a', 0.6), '#c8a050'),
    'farmerA_b': _slit(1.535, 1.405, shade('#6a8a3a', 0.6), '#c8a050'),
    'gilbert': _btns(['torso'], 0.0, (1.47, 1.39, 1.31), 0.011, '#e8c060'),
    'lharMan_b': _btns(['torso'], 0.0, (1.47, 1.38, 1.29), 0.011, '#e8c060'),
    'tim': _slit(1.2, 1.1, shade('#e0b03a', 0.6), '#a07a20', 0.009, 1, 0.022),
    'desertkid': _slit(1.2, 1.1, shade('#e8d8b0', 0.62), '#c86a3a', 0.009, 1, 0.022),
    'desertkid_b': _btns(['torso'], 0.0, (1.12, 1.04), 0.009, '#c86a3a'),
    'lulu': _btns(['torso'], 0.0, (1.13, 1.06), 0.009, '#f4f2ea'),
    'councilB': _btns(['torso'], 0.0, (1.47, 1.39, 1.31), 0.01, '#f2d070'),
    'lharWoman': _btns(['torso'], 0.0, (1.47, 1.39, 1.31), 0.01, '#f2d8a0'),
    'tarra': _wrap(['torso'], 1.52, 1.06, shade('#7a3a5a', 0.65)),
    'lharWoman_b': _wrap(['torso'], 1.52, 1.06, shade('#2f6a5a', 0.65), -1),
    # ---- Rabbibunnies (a robe: its front edge down the bodice and the skirt; a jacket: breast pockets)
    'mira': [('pocket', ['torso'], (x, 1.22), 0.08, 0.07, '#2a7cc4', '#1f5aa0') for x in (0.12, -0.12)],
    'hesk': [('pocket', ['torso'], (x, 1.22), 0.08, 0.07, shade('#d0703a', 0.82), '#7a3a1a') for x in (0.12, -0.12)],   # (the pilot's jacket)
    'farmerB_b': [('pocket', ['torso'], (x, 1.22), 0.08, 0.07, shade('#d8503a', 0.85), '#8a2a1a') for x in (0.12, -0.12)],
    'bersimon': _edge(['torso'], 0.13, 1.41, 0.93, '#1f6a72', 4) + _edge(['skirt'], 0.15, 0.88, 0.36, '#1f6a72', 4),   # (off the middle: the beard hangs there)
    'magus': _edge(['torso'], 0.13, 1.41, 0.93, '#f2f2f2', 4) + _edge(['skirt'], 0.15, 0.88, 0.18, '#f2f2f2', 5),   # (off the middle: the beard hangs there)
    'lharElder': _edge(['torso'], 0.13, 1.41, 0.93, '#e8c060', 4) + _edge(['skirt'], 0.15, 0.88, 0.47, '#e8c060', 5),   # (off the middle: the beard hangs there)
    # ---- Wannies
    'zmole1': _btns(['robe0', 'robe1'], 0.0, (1.44, 1.31, 1.18), 0.018, '#d8c8a0'),
    'zmole1_h': _btns(['robe0', 'robe1'], 0.0, (1.31, 1.18), 0.018, '#d8c8a0'),   # (zmole1 outdoors: the cowl covers the top one)
    'zmole2_b': _btns(['robe0', 'robe1'], 0.0, (1.44, 1.31, 1.18), 0.018, '#c8b890'),
    # ---- Francos (a tube robe between its bands: a wrapped front, a front edge, or buttons)
    'nara': _wrap(CAPS, 1.31, 0.74, '#b45838'),
    'nara_c': _wrap(CAPS, 1.31, 1.03, '#b45838'),
    'nara_b': _wrap(CAPS, 1.31, 1.03, shade('#3a6a9a', 0.7)),
    'councilChair': _wrap(CAPS, 1.31, 0.74, shade('#5a2a7a', 0.65), -1),
    'oku': _edge(CAPS, 0.06, 1.31, 0.74, shade('#2a6a72', 0.65), 5),
    'oku_b': _edge(CAPS, 0.06, 1.31, 0.5, shade('#2a6a72', 0.65), 6),
    'keeper': _edge(CAPS, -0.06, 1.31, 0.74, shade('#2a3a7a', 0.6), 5),
    'xil': _btns(CAPS, 0.0, (1.22, 1.08, 0.94), 0.014, '#c8a0ff'),
    'clerk': _btns(CAPS, 0.0, (1.22, 1.07, 0.92), 0.013, '#5a4a8a'),
    'clerk_b': _btns(CAPS, 0.0, (1.24, 1.12), 0.013, '#5a4a8a'),
    'keeper_b': _btns(CAPS, 0.0, (1.24, 1.12), 0.013, '#e8e0b0'),
    # ---- the elf
    'joe': _btns(['tunic'], 0.0, (1.1, 0.99, 0.88), 0.011, '#e8c060'),
}
_export_plain = Builder.export


def _export_det(self, path):
    if not os.environ.get('DET_OFF') and (self.name in DET or os.environ.get('DET_PARTS')):
        details93.apply(self, DET.get(self.name, []))
    if os.environ.get('PARTS'):   # (ORDER-124, as ballastra_poly.py: PARTS=1 prints each part's triangles, the heaviest first)
        cnt = {}
        for pt in self.parts:
            k = pt.name.rstrip('LR') if pt.name[-1:] in 'LR' and pt.name[:-1] else pt.name
            cnt[k] = cnt.get(k, 0) + sum(len(f) - 2 for f in pt.f)
        print(self.name, 'PARTS', sorted(cnt.items(), key=lambda q: -q[1]))
    return _export_plain(self, path)


Builder.export = _export_det


def cast_of(name):
    """A character's own CAST settings. CHARS-175 (src/game/characters.js C175): a look may name another look's settings
    (castAs: Arthur's options build on Arthur's own) and add its own on top (cp: {...}); without either, CAST[name]."""
    L = ALL[name]['look']
    return {**CAST.get(L.get('castAs') or name, {}), **(L.get('cp') or {})}


def resample(half, k):
    seg = [math.dist(half[i], half[i + 1]) for i in range(len(half) - 1)]
    tot = sum(seg)
    out = []
    for j in range(k):
        d, i = tot * j / (k - 1), 0
        while i < len(seg) - 1 and d > seg[i]:
            d -= seg[i]
            i += 1
        t = min(1, d / seg[i]) if seg[i] else 0
        out.append((half[i][0] + (half[i + 1][0] - half[i][0]) * t, half[i][1] + (half[i + 1][1] - half[i][1]) * t))
    return out


def brow_strips(part, front, ey, ex, ew, eh, bs=1.0, tilt=0.0, arch=0.0, lift=0.005, drop=0.0):
    """CAST-POLISH: a brow over each eye, three stations (inner, middle, outer) as a ribbon on the face surface front(x, y)."""
    for sxx in (1, -1):
        line = [(sxx * (ex - ew * 0.95), ey + eh * (2.55 + tilt)), (sxx * ex, ey + eh * (2.85 + arch)), (sxx * (ex + ew * 1.05), ey + eh * (2.35 - tilt))]
        line = [(x, y - drop) for x, y in line]
        thick = [eh * 0.42 * bs, eh * 0.38 * bs, eh * 0.24 * bs]
        vv, ff = [], []
        for (x, y), t in zip(line, thick):
            vv += [(x, y - t, front(x, y - t) + lift), (x, y + t, front(x, y + t) + lift)]
        for i in range(len(line) - 1):
            f = [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1]
            a, c, d = vv[f[0]], vv[f[1]], vv[f[3]]
            nz = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])
            ff.append(f if nz > 0 else f[::-1])
        part.add(vv, ff)


def glasses_on(part, front, ey, ex, r, rot=0.0, w=0.004):
    """Round spectacles: a thin ring round each eye on the face, a bridge between them and the arms back over the ears."""
    n = 12
    for sxx in (1, -1):
        cx = sxx * ex
        ring_o = [(cx + r * math.cos(2 * math.pi * k / n), ey + r * 0.9 * math.sin(2 * math.pi * k / n)) for k in range(n)]
        ring_i = [(cx + (r - w) * math.cos(2 * math.pi * k / n), ey + (r - w) * 0.9 * math.sin(2 * math.pi * k / n)) for k in range(n)]
        v = [(x, y, front(x, y) + 0.012) for x, y in ring_o] + [(x, y, front(x, y) + 0.012) for x, y in ring_i]
        part.add(v, [[k, (k + 1) % n, n + (k + 1) % n, n + k] for k in range(n)])
    bw = ex - r
    part.add([(-bw, ey + 0.004, front(0, ey) + 0.013), (bw, ey + 0.004, front(0, ey) + 0.013), (bw, ey - 0.002, front(0, ey) + 0.013), (-bw, ey - 0.002, front(0, ey) + 0.013)], [[0, 3, 2, 1]])


def cord(part, pts, r, n=5, closed=True):
    """CAST-POLISH-CITADEL-2: a thin round cord swept along a line of points (a spectacle rim, a bridge, an arm): rings of
    n round each point, square to the line, joined; a closed loop has no ends, an open line is capped."""
    m_ = len(pts)
    P_ = [Vector(q) for q in pts]
    rings_ = []
    for i, q in enumerate(P_):
        a_ = P_[(i + 1) % m_] if closed or i < m_ - 1 else q
        b_ = P_[(i - 1) % m_] if closed or i > 0 else q
        t_ = (a_ - b_).normalized()
        u_ = t_.cross(Vector((0, 0, 1)) if abs(t_.z) < 0.9 else Vector((1, 0, 0))).normalized()
        w_ = t_.cross(u_).normalized()
        rings_.append([tuple(q + u_ * (r * math.cos(2 * math.pi * k / n)) + w_ * (r * math.sin(2 * math.pi * k / n))) for k in range(n)])
    v_ = [x for rr in rings_ for x in rr]
    segs = m_ if closed else m_ - 1
    f_ = [[i * n + k, ((i + 1) % m_) * n + k, ((i + 1) % m_) * n + (k + 1) % n, i * n + (k + 1) % n] for i in range(segs) for k in range(n)]
    if not closed:
        v_ += [tuple(P_[0]), tuple(P_[-1])]
        f_ += [[k, (k + 1) % n, len(v_) - 2] for k in range(n)] + [[(m_ - 1) * n + (k + 1) % n, (m_ - 1) * n + k, len(v_) - 1] for k in range(n)]
    part.add(v_, f_)


def visor(part, cx, cy, cz, r_in, r_out, ang, drop, thick, n=8, sx=1.0):
    """CAST-POLISH-CITADEL-2: a cap's peak as a curved visor (it was a flat box, a plank from the side and the front): a
    band of the circle round the cap's centre (cx, cz) from r_in (under the crown's edge) out to r_out, `ang` radians
    either side of the front, sloping down by `drop` to its front edge, shorter toward its sides (rounded corners),
    `thick` thick."""
    top, bot = [], []
    for i in range(n + 1):
        a = -ang + 2 * ang * i / n
        k_ = math.cos(a * 0.5 * math.pi / ang) ** 0.6
        ro = r_in + (r_out - r_in) * (0.35 + 0.65 * k_)
        for rr, dd in ((r_in, 0.0), (ro, drop)):
            x, z = cx + math.sin(a) * rr * sx, cz + math.cos(a) * rr
            top.append((x, cy - dd, z))
            bot.append((x, cy - dd - thick, z))
    v_ = top + bot
    N2 = len(top)
    f_ = []
    for i in range(n):
        a0, a1, b0, b1 = 2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 3
        f_.append([a0, b0, b1, a1])
        f_.append([N2 + a0, N2 + a1, N2 + b1, N2 + b0])
        f_.append([a1, b1, N2 + b1, N2 + a1])
    f_.append([0, 1, N2 + 1, N2])
    f_.append([2 * n + 1, 2 * n, N2 + 2 * n, N2 + 2 * n + 1])
    part.add(v_, f_)


def _orient(v_, f_, ref):
    """Each face wound so its normal points away from `ref` (a point inside the solid, or a function of the face's centroid
    giving one): the game shades by the winding."""
    out = []
    for f in f_:
        a, b_, c_ = Vector(v_[f[0]]), Vector(v_[f[1]]), Vector(v_[f[2]])
        n = (b_ - a).cross(c_ - a)
        cen = sum((Vector(v_[i]) for i in f), Vector((0, 0, 0))) / len(f)
        r = Vector(ref(cen) if callable(ref) else ref)
        out.append(f if n.dot(cen - r) >= 0 else f[::-1])
    return out


def brow_ridge(part, front, ey, ex, ew, eh, bs=1.0, tilt=0.0, arch=0.0, lift=0.005, drop=0.0, depth=0.85, sink=0.35):
    """CAST-POLISH-NAMED-2, BROW-RIDGE (a Grobo's brows: 'a ridge of its skin, darker'): the same line over each eye as
    brow_strips (inner, middle, outer: thickness eh*0.42/0.38/0.24*bs) as a rounded ridge on the face instead of a flat
    ribbon. Seven stations along a smooth curve through the three points; each a half-round cross-section, `depth` of its
    half-thickness proud of the face and `sink` of it below the surface (no gap where it meets the skin), tapering to a
    rounded point at both ends."""
    for sxx in (1, -1):
        p3 = [(sxx * (ex - ew * 0.95), ey + eh * (2.55 + tilt)), (sxx * ex, ey + eh * (2.85 + arch)), (sxx * (ex + ew * 1.05), ey + eh * (2.35 - tilt))]
        p3 = [(x, y - drop) for x, y in p3]
        t3 = [eh * 0.42 * bs, eh * 0.38 * bs, eh * 0.24 * bs]
        S = 7
        pts, th = [], []
        for i in range(S):
            s = i / (S - 1)
            # (a quadratic through the three points: s = 0, 0.5, 1)
            l0, l1, l2 = 2 * (s - 0.5) * (s - 1), -4 * s * (s - 1), 2 * s * (s - 0.5)
            x = p3[0][0] * l0 + p3[1][0] * l1 + p3[2][0] * l2
            y = p3[0][1] * l0 + p3[1][1] * l1 + p3[2][1] * l2
            t = t3[0] * l0 + t3[1] * l1 + t3[2] * l2
            taper = math.sin(math.pi * (0.12 + 0.76 * s)) ** 0.5   # (rounded ends, the inner end a little fuller)
            pts.append((x, y)); th.append(t * max(0.25, taper))
        K = 6   # (the cross-section: from below the ridge, over its crest, to above it)
        v_, rings = [], []
        for (x, y), t in zip(pts, th):
            z0 = front(x, y)
            # (the face's normal here, from its slope)
            dzx = (front(x + 0.002, y) - front(x - 0.002, y)) / 0.004
            dzy = (front(x, y + 0.002) - front(x, y - 0.002)) / 0.004
            nrm = Vector((-dzx, -dzy, 1.0)).normalized()
            up = Vector((0, 1, 0)) - nrm * nrm.y
            up.normalize()
            base = Vector((x, y, z0 + lift)) - nrm * (t * sink)
            ring_ = []
            for k in range(K):
                a = math.pi * k / (K - 1)
                q = base + up * (-t * math.cos(a)) + nrm * (t * (depth + sink) * math.sin(a))
                ring_.append(len(v_)); v_.append(tuple(q))
            rings.append(ring_)
        f_ = []
        for i in range(S - 1):
            for k in range(K - 1):
                f_.append([rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]])
        # (the ends closed, and the flat underside against the face)
        f_.append(list(rings[0])); f_.append(list(rings[-1]))
        for i in range(S - 1):
            f_.append([rings[i][0], rings[i][K - 1], rings[i + 1][K - 1], rings[i + 1][0]])
        cen = [Vector((x, y, front(x, y) + lift)) for x, y in pts]

        def ref(c, cen=cen):
            # (inside the ridge: the nearest station's root on the face)
            return min(cen, key=lambda q: (q - c).length)
        part.add(v_, _orient(v_, f_, ref))


def hug_tab(part, ctr, rad, scl, phi0, hw, y0, y1, d0, d1, n=7, m=6, rim=None):
    """CAST-POLISH-NAMED-2, HAT-FLAPS: a thick tab of felt or fur lying on an ellipsoid (centre ctr, radius rad, axis scales
    scl): it spans the angle phi0 ± hw round the y axis (0 = the front, + to the left) and the heights y0 (its bottom) to
    y1 (its top), d0 to d1 off the surface, the top rounded. rim: (part, k) a rolled edge round the top and sides."""
    def surf(phi, y, d):
        fy = (y - ctr[1]) / (rad * scl[1])
        r = rad * math.sqrt(max(0.02, 1 - fy * fy))
        p = Vector((math.sin(phi) * r * scl[0], y, ctr[2] + math.cos(phi) * r * scl[2]))
        nn = Vector((p.x / scl[0] ** 2, (y - ctr[1]) / scl[1] ** 2, (p.z - ctr[2]) / scl[2] ** 2)).normalized()
        return p + nn * d
    grid = []
    for j in range(m):
        tj = j / (m - 1)
        y = y0 + (y1 - y0) * tj
        wf = math.sqrt(max(0.12, 1 - max(0.0, (tj - 0.4) / 0.6) ** 2))   # (the top half rounds off)
        grid.append([(phi0 + hw * wf * (2 * i / (n - 1) - 1), y) for i in range(n)])
    v_ = []

    def idx(j, i, side):
        return (side * m + j) * n + i
    for side, d in ((0, d0), (1, d1)):
        for j in range(m):
            for i in range(n):
                v_.append(tuple(surf(grid[j][i][0], grid[j][i][1], d)))
    f_ = []
    for j in range(m - 1):
        for i in range(n - 1):
            f_.append([idx(j, i, 0), idx(j, i + 1, 0), idx(j + 1, i + 1, 0), idx(j + 1, i, 0)])
            f_.append([idx(j, i, 1), idx(j, i + 1, 1), idx(j + 1, i + 1, 1), idx(j + 1, i, 1)])
    for j in range(m - 1):   # (the two sides)
        for i in (0, n - 1):
            f_.append([idx(j, i, 0), idx(j + 1, i, 0), idx(j + 1, i, 1), idx(j, i, 1)])
    for i in range(n - 1):   # (the bottom and the top edges)
        for j in (0, m - 1):
            f_.append([idx(j, i, 0), idx(j, i + 1, 0), idx(j, i + 1, 1), idx(j, i, 1)])

    def ref(c):
        # (inside the tab: on the middle surface under this point)
        q = c - Vector(ctr)
        q2 = Vector((q.x / scl[0], q.y / scl[1], q.z / scl[2]))
        rr = math.sqrt(max(1e-9, q2.length_squared))
        k = (rad + (d0 + d1) * 0.5) / rr
        return Vector(ctr) + Vector((q2.x * k * scl[0], q2.y * k * scl[1], q2.z * k * scl[2]))
    part.add(v_, _orient(v_, f_, ref))
    if rim:
        rp, rk = rim
        edge = [grid[j][0] for j in range(m)] + grid[m - 1][1:n - 1] + [grid[j][n - 1] for j in range(m - 1, -1, -1)]
        cord(rp, [tuple(surf(phi, y, (d0 + d1) * 0.5)) for phi, y in edge], (d1 - d0) * rk, 5, closed=False)


def grobo_trunk(headY, hipsY, shY, neckY, kneeY, belly, slim=1.0):
    """TRUNK-1: a Grobo's trunk, the centre line and radius [(y, z, r)]: its root buried in the muzzle, then the three
    trunk bones' pivots, then the tip's two points. The same numbers as characters.js groboTrunk() (which places the
    bones): change both together. LBA2's Grobo (body 99): the trunk leaves the face below the eyes, arcs well out in front
    of the belly and hangs to the belt line, about as thick all the way down (±0.057 H); ours tapers a little more, keeps
    clear of the belly by GAP (it sways with the walk) and flicks its tip forward."""
    R, cy, cz, GAP = 0.3 * slim, headY - 0.02, 0.1, 0.085
    F = [(kneeY + 0.02, 0.2), (kneeY + 0.1, 0.34), (hipsY - 0.12, 0.44), (hipsY + 0.05, 0.48), (hipsY + 0.3, 0.45), (shY - 0.08, 0.38), (shY + 0.06, 0.29), (neckY + 0.04, 0.18)]

    def front(y):   # (the body's front at y: the blob's sections in build(), unrefined)
        if y <= F[0][0]:
            return F[0][1] + belly
        for (ya, za), (yb, zb) in zip(F, F[1:]):
            if y <= yb:
                return za + (zb - za) * (y - ya) / (yb - ya) + belly
        return F[-1][1] + belly
    rad = [r * slim for r in (0.125, 0.112, 0.096, 0.083, 0.074, 0.064)]
    y1, yT = cy - 1.2 * R, hipsY - 0.03
    y2 = y1 + (yT - y1) * 0.55
    p0 = (cy - 0.25 * R, cz + 0.8 * R + belly * 0.4)
    p1 = (cy - 0.5 * R, cz + 1.32 * R + belly * 0.9)   # (a belly pushes the chest out under the chin: the trunk leaves the face over it)
    p2 = (y1, max(front(y1) + rad[2] + GAP, p1[1] + 0.05))
    p3 = (y2, max(front(y2) + rad[3] + GAP, p2[1]))
    p4 = (yT + 0.07, max(front(yT + 0.07) + rad[4] + GAP, p3[1] - 0.02))
    p5 = (yT - 0.01, p4[1] + 0.05)
    return [(round(y, 4), round(z, 4), round(r, 4)) for (y, z), r in zip((p0, p1, p2, p3, p4, p5), rad)]


# JOINTS-BLENDER (the user 20.11: "arms … read as connected tubes"; they named the shoulder/elbow and the joins): the
# sleeve was two tubes — the upper arm on a blend, the forearm a rigid tube on the elbow's bone starting at the joint — so a
# bent elbow showed two tubes meeting at a corner. One shell now from the shoulder to the wrist along the bones, its rings
# placed for a form (the upper arm tapering to a slimmer elbow, the forearm swelling below it and widening to the cuff),
# three rings through the elbow with the weight passing from the upper arm's bone to the forearm's over them, so the bend
# rounds instead of creasing. JOINTS_OLD=1 builds the two tubes as before.
JOINTS_OLD = bool(os.environ.get('JOINTS_OLD'))
JOINTS8_OLD = bool(os.environ.get('JOINTS8_OLD'))   # (JOINTS-BLENDER 8, order 66: the cast after Twinsen and Zoé)
ARM_RINGS = [   # (u: 0 the shoulder, 1 the elbow, 2 the wrist; radius × the arm's ra (× the forearm's own factor past the elbow))
    # (the shoulder: the sleeve starts in a dome up into the body instead of a separate ball over its end)
    (-0.16, 0.45), (-0.11, 0.8), (-0.05, 0.98),
    (0.0, 1.05), (0.4, 1.03), (0.75, 0.99), (0.9, 0.96), (1.0, 0.95), (1.12, 0.97), (1.35, 1.02), (1.7, 1.05), (2.0, 1.08),
]


def arm_sleeve(part, S, E, W, ra, fore_k=(1.0, 1.0), n=10, u_max=2.0):
    """One sleeve from S (shoulder) through E (elbow) to W (wrist): rings along the two segments, framed by parallel
    transport so they don't twist at the elbow; vertex weights by u (sh up to 0.8, el from 1.2, blended between)."""
    S, E, W = Vector(S), Vector(E), Vector(W)
    pts = []
    for u, k in ARM_RINGS:
        if u > u_max:
            break
        if u <= 1.0:
            c = S + (E - S) * u
            r = ra * k
        else:
            t = u - 1.0
            c = E.lerp(W, t)
            r = ra * k * (fore_k[0] + (fore_k[1] - fore_k[0]) * t)
        pts.append((u, c, r))
    W_ = {}
    rings, prev_u = [], None
    for i, (u, c, r) in enumerate(pts):
        a = pts[max(0, i - 1)][1]; b = pts[min(len(pts) - 1, i + 1)][1]
        d = (b - a).normalized()
        if prev_u is None:
            up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
            ux = d.cross(up).normalized()
        else:
            ux = (prev_u - d * prev_u.dot(d)).normalized()   # (parallel transport: no twist round the bend)
        wz = d.cross(ux).normalized()
        prev_u = ux
        rr = []
        wt = {'sh': 1.0} if u <= 0.8 else {'el': 1.0} if u >= 1.2 else {'sh': (1.2 - u) / 0.4, 'el': (u - 0.8) / 0.4}
        for q in range(n):
            th = 2 * math.pi * q / n
            v = tuple(c + ux * (math.cos(th) * r) + wz * (math.sin(th) * r))
            rr.append(v); W_[tuple(round(x, 6) for x in v)] = wt
        rings.append(rr)
    if (Vector(rings[0][1]) - S).cross(Vector(rings[0][0]) - S).dot((E - S).normalized()) > 0:
        rings = [list(reversed(r_)) for r_ in rings]
    loft(part, rings, cap_bottom=True, cap_top=u_max < 2.0)
    _cap_weights(part, W_, [(c, {'sh': 1.0} if u <= 0.8 else {'el': 1.0} if u >= 1.2 else {'sh': (1.2 - u) / 0.4, 'el': (u - 0.8) / 0.4}) for u, c, r in pts])
    return W_


def _cap_weights(part, W_, centres):
    """the caps' middle points (loft adds them, no ring holds them): the weight of the nearest ring's centre, so a cap
    at the knee's or the elbow's side moves with its bone instead of staying on the other one (a spike when bent)"""
    for v in part.v:
        k = tuple(round(x, 6) for x in v)
        if k not in W_:
            W_[k] = min(centres, key=lambda cw: (Vector(v) - cw[0]).length)[1]


def leg_shell(part, T, K, A, rt, rk, ra, n=10, calf=1.08):
    """JOINTS-BLENDER: one trouser leg from T (the thigh's top, inside the hem) through K (the knee) to A (the ankle, inside
    the shoe): the thigh tapering to a slimmer knee, the calf swelling below it and narrowing to the ankle; rings framed by
    parallel transport, weights by u (the hip's bone to 0.85, the knee's from 1.15, blended over the bend)."""
    T, K, A = Vector(T), Vector(K), Vector(A)
    RINGS = [(0.0, rt), (0.45, rt + (rk - rt) * 0.55), (0.8, rk * 1.02), (1.0, rk), (1.15, rk * 1.02), (1.35, rk * calf),
             (1.65, rk * (calf + 1.0) / 2 * 0.98), (2.0, ra)]
    pts = [((T + (K - T) * u) if u <= 1.0 else K.lerp(A, u - 1.0), r, u) for u, r in RINGS]
    W_, rings, prev = {}, [], None
    for i, (c, r, u) in enumerate(pts):
        a = pts[max(0, i - 1)][0]; b_ = pts[min(len(pts) - 1, i + 1)][0]
        d = (b_ - a).normalized()
        if prev is None:
            up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
            ux = d.cross(up).normalized()
        else:
            ux = (prev - d * prev.dot(d)).normalized()
        wz = d.cross(ux).normalized()
        prev = ux
        wt = {'hip': 1.0} if u <= 0.85 else {'knee': 1.0} if u >= 1.15 else {'hip': (1.15 - u) / 0.3, 'knee': (u - 0.85) / 0.3}
        rr = [tuple(c + ux * (math.cos(2 * math.pi * q / n) * r) + wz * (math.sin(2 * math.pi * q / n) * r)) for q in range(n)]
        for v in rr:
            W_[tuple(round(x, 6) for x in v)] = wt
        rings.append(rr)
    if (Vector(rings[0][1]) - T).cross(Vector(rings[0][0]) - T).dot((K - T).normalized()) > 0:
        rings = [list(reversed(r_)) for r_ in rings]
    loft(part, rings, cap_bottom=True, cap_top=True)
    _cap_weights(part, W_, [(c, {'hip': 1.0} if u <= 0.85 else {'knee': 1.0} if u >= 1.15 else {'hip': (1.15 - u) / 0.3, 'knee': (u - 0.85) / 0.3}) for c, r, u in pts])
    return W_


def build(name):
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    race = L.get('race', 'quetch')
    cp = cast_of(name)   # (what is this character's own, see CAST above)
    kid, slim = bool(L.get('kid')), (0.86 if L.get('slim') else 1.0)
    # a preteen (ARTHUR-12, characters.js design()): the skeleton gives the proportions; here a slimmer build than an
    # adult's — narrower body, thinner limbs and neck, smaller hands — at full scale
    teen = not kid and bool(L.get('teen'))
    # ARTHUR-LOOK (the user 12.11: "Arthur is really not at the level of Twinsen and Zoé", then "yes, the body too"): his
    # body finished as theirs are: a rounder tunic (16 sides, the shoulders sloping, soft folds in the skirt), a V opening
    # at the neck, a buckle, fuller arms and neck, trousers with a turned-up cuff at the ankle. ARTHUR_LOOK_OLD=1: as before.
    aT = teen and not os.environ.get('ARTHUR_LOOK_OLD')
    limb = ((0.92 if aT else 0.86) if teen else 1.0) * (L.get('limbS') or 1.0)   # (CHARS-175 limbS: fuller arms and legs; 1 = as before)
    grobo, bunny, esmer = race == 'grobo', race == 'bunny', race == 'esmer'
    # (CHARS-175 bulk: a fuller body, the tunic's sections wider and deeper; characters.js design() widens the skeleton's hips the same)
    wide = (1.5 if grobo else 1.0) * slim * (0.92 if kid else 0.9 if teen else 1.0) * (L.get('bulk') or 1.0)
    belly = L.get('belly', 0) or 0
    hs = (L.get('headS') or 1) * (1.3 if kid else 1) * (1.1 if grobo else 1)
    outfit = L.get('outfit', 'tunic')
    hemY = max(0.06, cp.get('hem', L.get('hem', 0.5)))   # (CAST hem: a tunic cut longer than the look's, so a child's hangs over the thigh)
    hemR = (L.get('hemW') or 1) * {'dress': 0.34, 'robe': 0.32}.get(outfit, 0.27) * wide * (0.92 if kid or teen else 1) + belly * 0.4
    hipsY, shY, neckY, headY = bp('hips')[1], bp('shL')[1], bp('neck')[1], bp('head')[1]
    shX = bp('shL')[0]
    legX = bp('hipL')[0]
    stoop = L.get('stoop', 0) or 0
    neckZ, headZ = bp('neck')[2], bp('head')[2]
    tunic, trim = L.get('tunic', '#888888'), cp.get('trim') or L.get('tunicTrim') or L.get('tunic', '#888888')
    skin = L.get('fur') or L.get('skin') or '#f0c49b'
    hair = L.get('hair') or '#3b2414'
    b = Builder(name, B)

    # ---------------------------------------------------------------- torso (waist → collar)
    waistY = hipsY + 0.05
    chestY = shY - 0.11
    zc = lambda y: stoop * 0.5 * smooth(waistY, neckY, y)  # the stoop leans the chest forward
    N = 16 if aT else 12   # (the tunic's rounded box, LBA2's townsfolk's: its flat front and corners are the design; finer, the apron and pockets laid on it sink in)

    # SEAM-1: the tunic's top (torso) and its skirt (hips) met in one ring at the waist, each side rigid to its own bone, so
    # walking (the torso turns against the hips) opened the seam 3-5 cm and the skirt's edge stuck out through the belt in
    # jagged pieces. Both sides of it, the belt and the buckle over it, now hand over from torso to hips the same way
    # across the waist (the hips' share: seam()), so the coincident corners stay together.
    def seam(y):
        return smooth(waistY + 0.07, waistY - 0.07, y)

    def w_waist(p):
        h = seam(p[1])
        return {k: v for k, v in (('torso', 1 - h), ('hips', h)) if v > 1e-4}

    def w_torso(p):
        x, y, z = p
        arm = smooth(shX - 0.07, shX + 0.01, abs(x)) * smooth(chestY - 0.05, shY - 0.02, y)
        s = 'L' if x > 0 else 'R'
        h = seam(y)
        return {k: v for k, v in (('torso', (1 - arm * 0.6) * (1 - h)), ('hips', (1 - arm * 0.6) * h), ('sh' + s, arm * 0.6)) if v > 1e-4}

    gown = outfit == 'gown'
    if grobo:
        # LBA2's Grobo: one great round body from the knees to the shoulders (the original's: ±0.5 m at the hips,
        # its bottom low over the legs, no waist and no neck), the coat above, the trousers below
        def w_blob(p):
            k = smooth(hipsY - 0.15, hipsY + 0.25, p[1])
            return {'hips': 1 - k, 'torso': k}
        kn_ = bp('kneeL')[1]
        bodyR = [(kn_ + 0.02, 0.26, 0.2, -0.17), (kn_ + 0.1, 0.4, 0.34, -0.28), (hipsY - 0.12, 0.48, 0.44, -0.36), (hipsY + 0.05, 0.5, 0.48, -0.38),
                 (hipsY + 0.3, 0.46, 0.45, -0.34), (shY - 0.08, 0.4, 0.38, -0.28), (shY + 0.06, 0.3, 0.29, -0.21), (neckY + 0.04, 0.16, 0.18, -0.12)]
        bl = b.P('_blob', tunic, w_blob, 50)
        bodyR = refine(bodyR, (0, 1, 2, 5, 6))   # (CAST-UNIFORM: the round bottom and shoulders, a section between each)
        loft(bl, [ring(y, hw * slim, zf + belly, zb, BLOB_N, 0.7) for y, hw, zf, zb in bodyR], cap_bottom=True, cap_top=True)
        b.parts.remove(bl)
        cut = hipsY - 0.06 - (0.06 if hemY < 0.5 else 0)   # (the coat's hem; the trousers below)
        sel = [sum(bl.v[i][1] for i in f) / len(f) < cut for f in bl.f]
        b.P('coat', tunic, w_blob, 50).add(bl.v, [f for f, v in zip(bl.f, sel) if not v])
        b.P('trousers', L.get('pants', '#555555'), w_blob, 50).add(bl.v, [f for f, v in zip(bl.f, sel) if v])
        if L.get('belt'):
            def blob_at(y):   # (CAST-UNIFORM: the body's section at y as the loft draws it, so the belt sits just proud of it)
                for (ya, *sa), (yb, *sb) in zip(bodyR, bodyR[1:]):
                    if ya <= y <= yb:
                        t = (y - ya) / (yb - ya)
                        return [u + (v - u) * t for u, v in zip(sa, sb)]
                return bodyR[-1][1:]
            loft(b.P('belt', L['belt'], w_blob, 50), [ring(y_, max(hw_ * 1.012, hw0) * slim, max(zf_ * 1.012, zf0) + belly, min(zb_ * 1.012, zb0), BLOB_N, 0.7)
                                                      for y_, hw0, zf0, zb0 in ((cut - 0.004, 0.495, 0.475, -0.376), (cut + 0.05, 0.5, 0.481, -0.381)) for hw_, zf_, zb_ in [blob_at(y_)]])
        if cp.get('placket'):
            # ORDER-93 (the user 29.11: the people's shapes "too simple, undefined"): a Grobo's trunk hangs down the middle of
            # the belly to the belt, so a centre placket hides behind it. The coat closes double-breasted instead, a boatman's
            # pea coat: the overlap's edge in the trim colour down one side, a hair proud of the coat and following its curve,
            # and two rows of three buttons either side of the trunk (a low dome each). Same material (vertex colours), same bones.
            def sec_at(y):
                for (ya, *sa), (yb, *sb) in zip(bodyR, bodyR[1:]):
                    if ya <= y <= yb:
                        t = (y - ya) / (yb - ya)
                        return [u + (v - u) * t for u, v in zip(sa, sb)]
                return bodyR[-1][1:]

            def coat_z(x, y, d=0.0):   # (the loft's front surface at (x, y), as ring() draws it, d proud)
                hw, zf, zb = sec_at(y)
                s_ = min(0.999, (abs(x) / (hw * slim)) ** (1 / 0.7))
                return (zf + belly) * (1 - s_ * s_) ** (0.5 * 0.7) + d
            y0, y1, rows = cut + 0.06, shY - 0.04, 4   # (the user 29.11: "fewer triangles, not too heavy": 4 rows follow the coat's curve)
            xe, he = 0.17, 0.014
            pk = b.P('placket', trim, w_blob, 50)
            vs, fs = [], []
            for i in range(rows + 1):
                y = y0 + (y1 - y0) * i / rows
                vs += [(xe - he, y, coat_z(xe - he, y, 0.004)), (xe + he, y, coat_z(xe + he, y, 0.004)), (xe, y, coat_z(xe, y, 0.008))]
            for i in range(rows):
                a, b2 = 3 * i, 3 * (i + 1)
                fs += [[a, a + 2, b2 + 2, b2], [a + 2, a + 1, b2 + 1, b2 + 2]]
            pk.add(vs, fs)
            # the buttons: a low dome each, 8 triangles (a ball's back half was inside the coat: 64 triangles a button)
            bt = b.P('button', '#d8c8a0', w_blob, 180)
            for k in range(3):
                y = y0 + (y1 - y0) * (0.18 + 0.32 * k)
                for xb in (-0.12, 0.12):
                    vs = [(xb, y, coat_z(xb, y, 0.009))] + [(xb + 0.016 * math.cos(2 * math.pi * i / 8), y + 0.016 * math.sin(2 * math.pi * i / 8),
                                                              coat_z(xb + 0.016 * math.cos(2 * math.pi * i / 8), y + 0.016 * math.sin(2 * math.pi * i / 8), 0.0)) for i in range(8)]
                    bt.add(vs, [[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)])
        if cp.get('coatLong') and L.get('belt'):
            # CAST-POLISH-NAMED (GROBO-COAT): every Grobo had the same body, the coat cut at the hips over round trousers, so the
            # looks written as long coats and robes (Yorna's felt coat, Councillor Brum's robe) were Doran's and Hesk's shape in
            # other colours. Now the coat goes on from under the belt as a skirt, flaring a little and falling in soft folds to
            # the hem (CAST coatLong = its height), finished with a rolled hem band in the trim colour; the round body stays
            # inside it. It goes with the hips; toward the hem a share of it (GCOAT_SKIRT, 35 %) follows the skirt bones.
            gh_ = cp['coatLong']
            y_top = cut - 0.004
            hw_, zf_, zb_ = blob_at(y_top)

            def w_gcoat(p):
                x, y, z = p
                k = GCOAT_SKIRT * smooth(y_top, gh_ + 0.1, y)   # (more, and the walk kicked its back hem up, a seat folded its front into the body)
                a = math.atan2(x, z - 0.02)
                ca_, sa_ = math.cos(a), math.sin(a)
                w = {bn: v * (1 - k) for bn, v in w_blob(p).items()}
                for bn, v in (('skirtF', max(0, ca_) ** 2), ('skirtB', max(0, -ca_) ** 2), ('skirtL', max(0, sa_) ** 2), ('skirtR', max(0, -sa_) ** 2)):
                    if v > 0:
                        w[bn] = w.get(bn, 0) + k * v
                return {bn: v for bn, v in w.items() if v > 1e-4}
            secs_ = [(y_top, max(hw_ * 1.006, 0.49), max(zf_ * 1.006, 0.47), min(zb_ * 1.006, -0.37), 0.0),
                     (y_top + (gh_ - y_top) * 0.45, 0.505, 0.485, -0.39, 0.012),
                     (gh_ + 0.03, 0.52, 0.5, -0.405, 0.028)]

            def fold_ring(y, hw, zf, zb, amp, d=0.0):
                r_ = ring(y, (hw + d) * slim, zf + belly + d, zb - d, BLOB_N, 0.7)
                return [(x * (1 + amp * math.sin(6 * 2 * math.pi * k / BLOB_N + 0.4)), yy, z * (1 + amp * math.sin(6 * 2 * math.pi * k / BLOB_N + 0.4))) for k, (x, yy, z) in enumerate(r_)]
            loft(b.P('coatSkirt', tunic, w_gcoat, 50), [fold_ring(*s_) for s_ in secs_])
            # the hem band: from just above the skirt's foot, over its edge and back in under it (1.2 cm proud, 2.2 cm thick)
            hy_, hw2, zf2, zb2, a2 = secs_[-1]
            loft(b.P('coatHem', trim, w_gcoat, 50), [fold_ring(hy_ + 0.035, hw2, zf2, zb2, a2, 0.001), fold_ring(hy_ + 0.012, hw2, zf2, zb2, a2, 0.012),
                                                    fold_ring(hy_ - 0.008, hw2, zf2, zb2, a2, 0.008), fold_ring(hy_ - 0.012, hw2, zf2, zb2, a2, -0.01)])
        if cp.get('apronG'):
            # ORDER-122 (#68 stage 2: Principal Island's tavern keeper, a Grobo): a Grobo's apron. The generic one (the
            # tunic's, below) is laid on a Quetch's flat front; on the round body it follows the blob's front instead: a bib
            # from the belt up under the trunk (which hangs in front of it, clear by its GAP), held by a strap up each side
            # of the chest and over the shoulders; below the belt the skirt hangs straight off the belly's curve to above the
            # knee, a little flared, with soft folds, a hem band and a patch pocket. Same bones as the coat (w_blob).
            ac = cp['apronG']
            secA = [(y_, hw_ * slim, zf_ + belly, zb_) for y_, hw_, zf_, zb_ in bodyR]

            def secA_at(y):
                if y <= secA[0][0]:
                    return secA[0][1:]
                for a_, c_ in zip(secA, secA[1:]):
                    if a_[0] <= y <= c_[0]:
                        t = (y - a_[0]) / (c_[0] - a_[0])
                        return [a_[k] + (c_[k] - a_[k]) * t for k in (1, 2, 3)]
                return None

            def front_z(x, y, d=0.0):
                hw, zf, zb = secA_at(y)
                s_ = min(0.999, (abs(x) / hw) ** (1 / 0.7))
                return zf * (1 - s_ * s_) ** (0.5 * 0.7) + d
            yb = cut + 0.075                      # (the apron's waist: just over the belt, which it covers)

            def belt_z(x):   # (the belt's front at x: it stands ~3 cm proud of the body, so the skirt hangs off it)
                s_ = min(0.999, (abs(x) / (0.5 * slim)) ** (1 / 0.7))
                return (0.481 + belly) * (1 - s_ * s_) ** (0.5 * 0.7) if L.get('belt') else 0.0
            yh = kn_ + 0.13                       # (its hem: above the knee, clear of the walk)
            yt = shY - 0.1                        # (the bib's top)
            rows_ = [yh, yh + (yb - yh) * 0.36, yh + (yb - yh) * 0.7, yb] + [yb + (yt - yb) * k / 4 for k in (1, 2, 3, 4)]
            NX = 6
            vs, fs = [], []
            for j, y in enumerate(rows_):
                hwA = 0.33 if y <= yb else 0.31 + (0.17 - 0.31) * (y - yb) / (yt - yb)
                for i in range(NX):
                    x = -hwA + 2 * hwA * i / (NX - 1)
                    if y >= yb:
                        z = front_z(x, y, 0.008 + 0.012 * smooth(yt, yb, y))   # (its quads are wide on the round belly: held clear of the coat's curve)
                    else:   # (hangs straight off the belly: its curve across, a flare and folds toward the hem)
                        k_ = (yb - y) / (yb - yh)
                        x *= 1 + 0.06 * k_
                        z = max(front_z(min(abs(x), 0.4), yb), belt_z(x)) + 0.01 + 0.02 * k_ + 0.012 * k_ * math.cos(3 * math.pi * x / hwA)
                    vs.append((x, y, z))
            for j in range(len(rows_) - 1):
                for i in range(NX - 1):
                    a_, c_ = j * NX + i, (j + 1) * NX + i
                    fs.append([a_, a_ + 1, c_ + 1, c_])
            b.P('apronG', ac, w_blob, 40).add(vs, fs)
            # the hem band (trim), wrapping the skirt's foot front and back
            hb_ = b.P('apronHem', shade(ac, 0.78), w_blob, 40)
            hv = [(x, y - 0.002, z + 0.003) for x, y, z in vs[:NX]] + [(x, y + 0.035, z + 0.003) for x, y, z in vs[:NX]]
            hb_.add(hv, [[i, i + 1, NX + i + 1, NX + i] for i in range(NX - 1)])
            # the patch pocket, low on the skirt (below the trunk's tip), a darker stitch line at its top
            pk_ = b.P('apronPocket', shade(ac, 0.88), w_blob, 40)
            py0, py1, px = yh + 0.07, yh + 0.17, 0.13
            pv = []
            for y in (py0, py1):
                for x in (-px, 0.0, px):
                    k_ = (yb - y) / (yb - yh)
                    pv.append((x * (1 + 0.06 * k_), y, max(front_z(abs(x), yb), belt_z(x)) + 0.01 + 0.02 * k_ + 0.012 * k_ * math.cos(3 * math.pi * x / 0.33) + 0.006))
            pk_.add(pv, [[0, 1, 4, 3], [1, 2, 5, 4]])

            # the straps and the cloth: laid over the body from front to back at fixed x (each point pushed out from a
            # centre in the chest along its angle until it leaves the body, then d proud)
            def inside(x, y, z):
                s_ = secA_at(y)
                if s_ is None:
                    return False
                hw, zf, zb = s_
                zz = zf if z > 0 else -zb
                return (abs(x) / hw) ** (2 / 0.7) + (abs(z) / zz) ** (2 / 0.7) < 1.0

            yc, zc = shY - 0.16, 0.0

            def over(x, th, d):
                dy, dz = math.sin(th), math.cos(th)
                lo, hi = 0.0, 1.2
                for _ in range(22):
                    m_ = (lo + hi) / 2
                    if inside(x, yc + dy * m_, zc + dz * m_):
                        lo = m_
                    else:
                        hi = m_
                return (x, yc + dy * (lo + d), zc + dz * (lo + d))

            def drape(part, xs, ths, d0, d1=None):
                """a sheet over the body: columns xs, rows at angles ths (front low → over the top → back), d0 proud; with
                d1 a slab (its inner face d1 proud and its edges closed)"""
                m_ = len(xs)
                vv = [over(x, th, d0) for th in ths for x in xs]
                ff = [[j * m_ + i, (j + 1) * m_ + i, (j + 1) * m_ + i + 1, j * m_ + i + 1] for j in range(len(ths) - 1) for i in range(m_ - 1)]
                if d1 is not None:
                    o = len(vv)
                    vv += [over(x, th, d1) for th in ths for x in xs]
                    ff += [[o + q for q in reversed(f)] for f in ff[:]]
                    nr = len(ths)
                    for j in range(nr - 1):   # (the two long edges)
                        a_, c_ = j * m_, (j + 1) * m_
                        ff.append([a_, o + a_, o + c_, c_])
                        a_, c_ = j * m_ + m_ - 1, (j + 1) * m_ + m_ - 1
                        ff.append([a_, c_, o + c_, o + a_])
                    for j in (0, nr - 1):     # (the two ends)
                        for i in range(m_ - 1):
                            a_ = j * m_ + i
                            ff.append([a_, a_ + 1, o + a_ + 1, o + a_] if j == 0 else [a_, o + a_, o + a_ + 1, a_ + 1])
                part.add(vv, ff)
            th_b = math.atan2(yt - yc, front_z(0.16, yt, 0.008))   # (the bib's top corner's angle)
            sths = [th_b + (math.radians(200) - th_b) * k / 5 for k in range(6)]
            for sx_ in (1, -1):
                drape(b.P('apronStrap', shade(ac, 0.78), w_blob, 40), [sx_ * 0.145, sx_ * 0.175], sths, 0.011)
            # the cloth over the left shoulder (CAST towelG: its colour; towelStripe: the two bands near its ends)
            if cp.get('towelG'):
                tc, tsc = cp['towelG'], cp.get('towelStripe', '#b84a3a')
                xs_t = [0.1, 0.185, 0.27]
                ths = [math.radians(a_) for a_ in (-28, -14, 6, 32, 60, 90, 120, 148, 176, 196, 212)]
                # stripes: a band near each end (their own part, so their own colour); the rest plain
                runs = [(0, 1, tc), (1, 2, tsc), (2, 8, tc), (8, 9, tsc), (9, 10, tc)]
                for a_, c_, col_ in runs:
                    drape(b.P('towel', col_, w_blob, 40), xs_t, ths[a_:c_ + 1], 0.024, 0.012)
    else:
        gown = outfit == 'gown'  # (LBA2's Zoé: a fitted red outfit, deep V neckline, bare arms, the legs separate)
        torso = b.P('torso', skin if gown else tunic, w_torso, 50)
        tw = 0.168 * wide
        loft(torso, [
            ring(waistY - 0.01, tw, 0.115 * wide + belly * 0.7, -0.095 * wide, N, 0.75, cz=zc(waistY)),
            ring((waistY + chestY) / 2, tw * 1.08 + belly * 0.3, 0.125 * wide + belly, -0.1 * wide, N, 0.72, cz=zc((waistY + chestY) / 2)),
            ring(chestY, 0.2 * wide, 0.135 * wide + belly * 0.5, -0.11 * wide, N, 0.7, cz=zc(chestY)),
        ] + ([ring(shY - 0.025, shX + 0.02 * wide, 0.118 * wide, -0.102 * wide, N, 0.66, cz=zc(shY)),
              ring(shY + 0.015, shX - 0.01 * wide, 0.092 * wide, -0.088 * wide, N, 0.72, cz=zc(shY)),
              ring((shY + neckY) / 2 + 0.01, 0.11 * wide, 0.075 * wide, -0.07 * wide, N, 0.8, cz=(zc(shY) + neckZ) / 2)] if aT else
             [ring(shY + 0.015, shX + 0.035 * wide, 0.095 * wide, -0.09 * wide, N, 0.6, cz=zc(shY))]) + [
            ring(neckY - 0.005, 0.075 * wide, 0.06 * wide, -0.055 * wide, N, 0.9, cz=neckZ),
        ], cap_top=True)
        if aT and not gown:
            # (ARTHUR-LOOK) the V opening at the neck: the skin in a narrow V laid on the tunic's front, edged in the trim
            def tz_(y):   # the tunic's front centre at y (the sections above, straight between)
                pts_ = [(chestY, 0.135 * wide + zc(chestY)), (shY - 0.025, 0.118 * wide + zc(shY)), (shY + 0.015, 0.092 * wide + zc(shY)),
                        ((shY + neckY) / 2 + 0.01, 0.075 * wide + (zc(shY) + neckZ) / 2), (neckY - 0.005, 0.06 * wide + neckZ)]
                for (ya, za), (yb, zb) in zip(pts_, pts_[1:]):
                    if ya <= y <= yb:
                        return za + (zb - za) * (y - ya) / (yb - ya)
                return pts_[0][1] if y < pts_[0][0] else pts_[-1][1]
            vt_, vb_, vw_ = neckY - 0.038, chestY - 0.01, 0.046 * wide   # (its top under the collar band, which covers the neck's foot)
            # (laid on the chest in six rows, each on the tunic's surface: one flat triangle cut into the curved chest)
            on_ = lambda x, y, lift: (x, y, tz_(y) * (1 - 0.55 * abs(x)) + lift)
            e_ = 0.011
            vskin = b.P('vneck', skin, 'torso', 30)
            vtr = b.P('vneckEdge', trim, 'torso', 30)
            NV_ = 6
            ys_ = [vb_ + (vt_ - vb_) * i / NV_ for i in range(NV_ + 1)]
            wv_ = [vw_ * i / NV_ for i in range(NV_ + 1)]
            sv_, sf_ = [], []
            for y_, w_ in zip(ys_, wv_):
                sv_ += [on_(-w_, y_, 0.004), on_(w_, y_, 0.004)]
            for i in range(NV_):
                sf_.append([2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2])
            vskin.add(sv_, sf_)
            for sxx in (1, -1):
                ev_ = []
                for y_, w_ in zip(ys_, wv_):
                    ev_ += [on_(sxx * w_, y_ - (e_ * 0.9 if w_ == 0 else 0), 0.0055), on_(sxx * (w_ + e_), y_ - (e_ * 0.5 if w_ == 0 else 0), 0.0055)]
                vtr.add(ev_, [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] if sxx > 0 else [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1] for i in range(NV_)])
        if gown:
            # the bodice over the skin: the same sections a little larger, the front cut down in a V to the bust
            bod = b.P('bodice', tunic, w_torso, 50)
            vy = chestY - 0.07
            def vcut(r, y):
                out = []
                for (x, yy, z) in r:
                    k = max(0.0, 1 - abs(x) / (0.11 * wide)) if z > 0 else 0.0
                    out.append((x, yy - (yy - vy) * k * smooth(vy, chestY, yy), z))
                return out
            loft(bod, [
                ring(waistY - 0.012, tw * 1.03, 0.118 * wide + belly * 0.7, -0.098 * wide, N, 0.75, cz=zc(waistY)),
                ring((waistY + chestY) / 2, tw * 1.11 + belly * 0.3, 0.129 * wide + belly, -0.103 * wide, N, 0.72, cz=zc((waistY + chestY) / 2)),
                vcut(ring(chestY, 0.206 * wide, 0.139 * wide + belly * 0.5, -0.113 * wide, N, 0.7, cz=zc(chestY)), chestY),
                vcut(ring(shY + 0.012, shX + 0.02 * wide, 0.098 * wide, -0.093 * wide, N, 0.6, cz=zc(shY)), shY),
            ])
        if L.get('collar') or cp.get('collar'):
            tube(b.P('collar', L.get('collarColor') or trim, 'neck', 40), (0, neckY - 0.03, neckZ), (0, neckY + cp.get('collarTop', 0.07), neckZ + 0.005), 0.07, 0.065, 10, cap=False)   # (ORDER-125 collarTop: lower under a CHARS-175 head)
        if cp.get('neckerchief'):
            # ORDER-104 (P176: Arthur's design): a sailor's neckerchief, knotted at the front a little to his left, its point
            # hanging over the chest: the boat-builder's boy, read from the play camera
            nc = cp['neckerchief']
            hs_k = L.get('headS') or 1.0
            loft(b.P('kerchief', nc, w_torso, 45), [ring(neckY - 0.085, 0.135 * wide, 0.118 * wide, -0.1 * wide, 16, 0.85, cz=neckZ),
                                                    ring(neckY - 0.045, 0.118 * wide, 0.104 * wide, -0.088 * wide, 16, 0.85, cz=neckZ),
                                                    ring(neckY - 0.005, 0.095 * wide * hs_k, 0.086 * wide * hs_k, -0.074 * wide * hs_k, 16, 0.9, cz=neckZ)], cap_bottom=False, cap_top=False)
            fz_ = 0.135 * wide + belly * 0.5 + zc(chestY) + 0.016
            kx, ky, kz = 0.03, neckY - 0.075, neckZ + 0.118 * wide
            sphere(b.P('kerchief', shade(nc, 0.85), w_torso, 60), (kx, ky, kz), 0.032, 8, 6, (1.15, 0.9, 0.8))
            tri_ = [(kx - 0.075, ky + 0.01, kz - 0.01), (kx + 0.07, ky + 0.01, kz - 0.008), (kx - 0.01, chestY - 0.035, fz_)]
            b.P('kerchief', nc, w_torso, 40).add(tri_, [[0, 2, 1]])
            b.P('kerchief', shade(nc, 0.8), w_torso, 40).add([(x, y, z - 0.006) for x, y, z in tri_], [[0, 1, 2]])
        if cp.get('neckBand', True) and not L.get('collar') and not cp.get('collar') and not L.get('collarFlat') and not gown and trim != tunic:
            # CAST-POLISH: the neck's binding: a round band of the trim colour where the tunic meets the neck
            loft(b.P('neckBand', trim, w_torso, 40), [ring(neckY - 0.045, 0.108 * wide, 0.088 * wide, -0.075 * wide, N, 0.8, cz=neckZ),
                                                    ring(neckY - 0.004, 0.072 * wide, 0.06 * wide, -0.052 * wide, N, 0.9, cz=neckZ)])
        if L.get('collarFlat'):  # a round flat collar lying on the shoulders
            cl = b.P('collarFlat', L['collarFlat'], w_torso, 40)
            loft(cl, [ring(shY + 0.01, shX * 0.72, 0.11 * wide, -0.095 * wide, N, 0.8, cz=zc(shY)),
                      ring(neckY - 0.01, 0.085 * wide, 0.07 * wide, -0.06 * wide, N, 0.9, cz=neckZ)])
        if L.get('buttons'):
            bt = b.P('buttons', L.get('buckle') or '#d8b04a', 'torso', 30)
            for k in range(4):
                y = chestY + 0.06 - k * 0.12
                if y > waistY:
                    fz = 0.125 * wide + belly * 0.6 + zc(y) + 0.004
                    box(bt, -0.016, 0.016, y - 0.016, y + 0.016, fz - 0.01, fz + 0.012)

        # ---------------------------------------------------------------- skirt / robe / tunic bottom
        coat_legs = L.get('coatLegs') or 0   # (CHAR-OPEN: a coat whose skirt partly rides the thighs, see below)
        # (JOINTS-BLENDER 8, order 66: Arthur's tunic over his one-shell legs. The skirt's front follows the forward leg on a
        # spring and only by its share over each thigh (the front bone's cos² there), so in a run and in his kneel the top
        # of the thigh came through the cloth just above the hem, a pale patch. As the guards' coats (CHAR-OPEN), toward the
        # hem half of it now rides the thigh on its side (0.35 still showed the patch in the kneel). JOINTS8_OLD=1: as before.)
        if aT and not coat_legs and not JOINTS8_OLD:
            coat_legs = float(os.environ.get('ARTHUR_COATLEGS', '0.5'))

        def w_skirt(p):
            x, y, z = p
            k = smooth(waistY - 0.02, waistY - 0.3, y)
            a = math.atan2(x, z - 0.01)
            c, s = math.cos(a), math.sin(a)
            # a long coat's skirt (CHAR-OPEN, vguard): toward the hem a share of it is carried by the thigh on its side,
            # as LBA2 skins its robes, so it stays round the legs whatever they do: knocked out and lying, the skirt
            # bones alone held the stiff cone out from the legs (the hem stood off the body, the feet in the air)
            g = coat_legs * smooth(waistY - 0.1, hemY + 0.05, y) if coat_legs else 0.0
            h = seam(y)
            w = {'hips': (1 - k) * h, 'torso': (1 - k) * (1 - h)}   # (SEAM-1: at the waist as the tunic's top)
            for bn, v in (('skirtF', max(0, c) ** 2), ('skirtB', max(0, -c) ** 2), ('skirtL', max(0, s) ** 2), ('skirtR', max(0, -s) ** 2)):
                if v > 0:
                    w[bn] = k * v * (1 - g)
            if g > 0:
                l = smooth(-0.05, 0.05, x)
                for bn, v in (('hipL', l), ('hipR', 1 - l)):
                    if v > 0:
                        w[bn] = k * g * v
            return w

        if gown:
            hips_ = b.P('skirt', tunic, w_skirt, 50)
            hipR = max(tw * 1.15, legX + 0.11 * wide)
            loft(hips_, [ring(waistY - 0.01, tw * 1.02, 0.117 * wide, -0.097 * wide, N, 0.75, cz=zc(waistY)),
                         ring(hipsY - 0.02, hipR, 0.13 * wide, -0.12 * wide, N, 0.72),
                         ring(hipsY - 0.13, hipR * 0.92, 0.115 * wide, -0.11 * wide, N, 0.72)])
        skirt = b.P('skirt', tunic, w_skirt, 50)
        rings = [ring(waistY - 0.01, tw, 0.115 * wide + belly * 0.7, -0.095 * wide, N, 0.75, cz=zc(waistY))]
        hipR = max(tw * 1.12, legX + 0.1 * wide)
        if hemY < hipsY - 0.12:   # (CAST-POLISH: a tunic ending above that ring (Tim's, a child's at the hips) goes straight to its hem, not back up to it: that folded into a tray)
            rings.append(ring(hipsY - 0.08, hipR, 0.125 * wide + belly * 0.5, -0.11 * wide, N, 0.72))
        if hemY < hipsY - 0.35:
            ym = (hipsY - 0.08 + hemY) / 2
            rings.append(ring(ym, (hipR + hemR) / 2, (0.125 * wide + hemR * 0.85) / 2, -(0.11 * wide + hemR * 0.8) / 2, N, 0.7))
        if hemY >= hipsY - 0.12:   # (a short tunic hangs from the waist over the hips, it does not flare out like a bell: Tim's)
            hemR = min(hemR, hipR * 1.08)
        rings.append(ring(hemY, hemR, hemR * 0.85, -hemR * 0.8, N, 0.7))
        if (outfit in ('dress', 'robe') or hemY < hipsY - 0.4 or aT) and not gown:
            # soft folds below the hips, deeper toward the hem (cloth, not a tube)
            def fold(r, amp):
                return [(x * (1 + amp * math.sin(6 * 2 * math.pi * k / len(r) + 0.4)), y, z * (1 + amp * math.sin(6 * 2 * math.pi * k / len(r) + 0.4))) for k, (x, y, z) in enumerate(r)]
            n_ = len(rings)
            rings = [fold(r, 0.03 * max(0, (i - 1)) / max(1, n_ - 2)) if i >= 2 else r for i, r in enumerate(rings)]
        if not gown:
            loft(skirt, rings)  # (plain cloth, as LBA2's townsfolk wear: no trim at the hem)

            # CAST-POLISH: where the skirt's front surface is at a height / sideways offset (patch pockets, aprons follow it)
            def skirt_z(y, x=0.0):
                for ra, rb in zip(rings, rings[1:]):
                    if ra[0][1] >= y >= rb[0][1]:
                        t = (ra[0][1] - y) / ((ra[0][1] - rb[0][1]) or 1)
                        zf, hw_ = ra[0][2] + (rb[0][2] - ra[0][2]) * t, ra[N // 4][0] + (rb[N // 4][0] - ra[N // 4][0]) * t
                        s_ = min(0.98, (abs(x) / (hw_ or 1)) ** (1 / 0.72))
                        return zf * (1 - s_ * s_) ** (0.5 * 0.72)
                return rings[0][0][2]

            # the hem: a band in the trim colour, a hand's breadth up the skirt, a hair proud of it (cloth turned up and stitched)
            if cp.get('hemBand', True) and trim != tunic:
                hb_ = b.P('hemBand', trim, w_skirt, 50)
                ra_, rb_ = rings[-1], rings[-2]
                bh = min(cp.get('hemH', 0.05), 0.4 * (waistY - hemY))
                t_ = bh / ((rb_[0][1] - ra_[0][1]) or 1)
                top_ = [(a[0] + (c[0] - a[0]) * t_, a[1] + (c[1] - a[1]) * t_, a[2] + (c[2] - a[2]) * t_) for a, c in zip(ra_, rb_)]
                loft(hb_, [[(x * 1.022, y, z * 1.022) for x, y, z in top_], [(x * 1.02, y, z * 1.02) for x, y, z in ra_]])
            # patch pockets on the front, at the hips: a panel in the trim colour laid on the skirt, a flap along its top
            if cp.get('pockets') and hipsY - cp.get('pocketY', 0.1) - 0.1 > hemY + 0.02:
                pc_ = b.P('pocket', cp.get('pocketCol') or trim, w_skirt, 30)
                pf_ = b.P('pocketFlap', shade(cp.get('pocketCol') or trim, 0.78), w_skirt, 30)
                py0 = hipsY - cp.get('pocketY', 0.1)
                for sxx in (1, -1):
                    px = sxx * 0.095 * wide
                    cols = [px - 0.04 * wide, px + 0.04 * wide]
                    rows_ = [py0, py0 - 0.1]
                    # (CONNECT-1: laid 4 mm on the cloth, the flap 7, not 1 cm and 1.3 cm off it: a card standing in front of the coat from the side)
                    po_, pf0_ = (0.01, 0.013) if os.environ.get('CONNECT_OLD') else (0.004, 0.007)
                    v = [(x, y, skirt_z(y, x) + po_) for y in rows_ for x in cols]
                    pc_.add(v, [[0, 2, 3, 1]])
                    fv = [(x, y, skirt_z(y, x) + pf0_) for y in (py0 + 0.012, py0 - 0.02) for x in (cols[0] - 0.004, cols[1] + 0.004)]
                    pf_.add(fv, [[0, 2, 3, 1]])

        belt = b.P('belt', L.get('belt', '#5a3a1a'), w_waist, 50) if not gown else None
        if belt: loft(belt, [ring(waistY - 0.02, tw * 1.03, 0.118 * wide + belly * 0.72, -0.098 * wide, N, 0.75, cz=zc(waistY)),
                    ring(waistY + 0.035, tw * 1.03, 0.118 * wide + belly * 0.72, -0.098 * wide, N, 0.75, cz=zc(waistY))])
        if L.get('vest') and not gown:
            # P127 (the user 24.11: the Joint Project's crew read as Twinsen at the harbour): a hi-vis vest over the crew's
            # orange-yellow overalls. A shell laid just over the torso from the belt's top to under the shoulders (the
            # torso's own sections, a hair larger), two reflective bands round it, and a strap over each shoulder to the
            # back. Its colours are the look's `vest` and `vestBand` (characters.js), not dress roles: every crew member
            # keeps the same vest (DRESS-1 recolours only the cloth under it).
            vcol, vband = L['vest'], L.get('vestBand') or '#e8e6de'
            secs_ = [(waistY - 0.01, tw, 0.115 * wide + belly * 0.7, -0.095 * wide, 0.75),
                     ((waistY + chestY) / 2, tw * 1.08 + belly * 0.3, 0.125 * wide + belly, -0.1 * wide, 0.72),
                     (chestY, 0.2 * wide, 0.135 * wide + belly * 0.5, -0.11 * wide, 0.7),
                     (shY + 0.015, shX + 0.035 * wide, 0.095 * wide, -0.09 * wide, 0.6)]

            def vring(y, grow):   # the torso's section at y (straight between the given ones), `grow` out from it
                for a_, c_ in zip(secs_, secs_[1:]):
                    if a_[0] <= y <= c_[0]:
                        t_ = (y - a_[0]) / (c_[0] - a_[0])
                        hw_, zf_, zb_, p_ = (a_[k] + (c_[k] - a_[k]) * t_ for k in (1, 2, 3, 4))
                        return ring(y, hw_ * (1 + grow) + 0.003, zf_ * (1 + grow) + 0.003, zb_ * (1 + grow) - 0.003, N, p_, cz=zc(y))
                raise ValueError(y)
            vb_, vt_ = waistY + 0.03, chestY + 0.045
            vys_ = [vb_, (waistY + chestY) / 2, chestY, vt_]
            loft(b.P('vest', vcol, w_torso, 50), [vring(y_, 0.035) for y_ in vys_])
            for y0_, y1_ in (() if cp.get('vestPlain') else ((chestY - 0.05, chestY - 0.015), (vb_ + 0.025, vb_ + 0.06))):   # (ORDER-124 vestPlain: a waistcoat, no reflective bands)
                loft(b.P('vestBand', vband, w_torso, 50), [vring(y0_, 0.05), vring(y1_, 0.05)])
            if cp.get('vestPlain'):   # (a waistcoat's buttons down its front)
                for y_ in (vb_ + 0.04, (vb_ + vt_) / 2, vt_ - 0.04):
                    z_ = vring(y_, 0.035)[0][2]
                    sphere(b.P('vestBtn', shade(vcol, 0.6), w_torso, 40), (0, y_, z_ + 0.003), 0.009, 5, 3, (1.0, 1.0, 0.5), exact=True)
            # the straps: a ribbon each side laid on the torso's surface (its sections up to the neck) from the vest's top
            # in front, over the shoulder by the neck, down to the vest's top behind
            ssecs_ = secs_ + [(neckY - 0.005, 0.075 * wide, 0.06 * wide, -0.055 * wide, 0.9)]

            def tsec(y):
                for a_, c_ in zip(ssecs_, ssecs_[1:]):
                    if a_[0] <= y <= c_[0]:
                        t_ = (y - a_[0]) / (c_[0] - a_[0])
                        return [a_[k] + (c_[k] - a_[k]) * t_ for k in (1, 2, 3, 4)]
                return list(ssecs_[-1][1:])

            def tsurf(x, y, front):   # the torso's surface z at (x, y), in front or behind
                hw_, zf_, zb_, p_ = tsec(y)
                s_ = min(0.999, (abs(x) / hw_) ** (1 / p_))
                return zc(y) + (zf_ if front else zb_) * (1 - s_ * s_) ** (p_ / 2)
            xi_, xo_, lift_ = 0.07 * wide, 0.112 * wide, 0.007
            ytop_ = vt_
            while tsec(ytop_ + 0.005)[0] > xo_ * 1.04 and ytop_ < neckY - 0.01:
                ytop_ += 0.005   # (the highest the strap's outer edge stays on the body)
            sys_ = [vt_ - 0.012 + (ytop_ - vt_ + 0.012) * i / 6 for i in range(7)]
            for sxx in (1, -1):
                sv_, sf_ = [], []
                for front in (True, False):
                    rows_ = sys_ if front else sys_[::-1]
                    for y_ in rows_:
                        for x_ in (xi_, xo_):
                            z_ = tsurf(x_, y_, front)
                            sv_.append((sxx * x_, y_ + (lift_ if y_ == ytop_ else 0), z_ + (lift_ if front else -lift_)))
                for r_ in range(len(sv_) // 2 - 1):
                    q_ = 2 * r_
                    sf_.append([q_, q_ + 2, q_ + 3, q_ + 1] if sxx > 0 else [q_, q_ + 1, q_ + 3, q_ + 2])
                b.P('vestStrap', vcol, w_torso, 40).add(sv_, sf_)
        if cp.get('strap'):   # a cross-strap from the right shoulder to the left hip (the guards' bandolier)
            sp_ = [(-0.085 * wide, shY - 0.005, 0.1 * wide), (-0.03 * wide, chestY + 0.04, 0.135 * wide), (0.04 * wide, (chestY + waistY) / 2 + 0.03, 0.135 * wide), (0.12 * wide, waistY + 0.02, 0.12 * wide)]
            for i in range(len(sp_) - 1):
                tube(b.P('strap', cp['strap'], 'torso', 40), sp_[i], sp_[i + 1], 0.021, 0.021, 5, squash=0.35)
        if L.get('bow') or cp.get('bow'):  # a sash bow at the back of the waist
            bw = b.P('bow', L.get('belt', '#f4d27a'), w_waist, 40)
            bz = -0.1 * wide + zc(waistY)
            for sxx in (1, -1):
                sphere(bw, (sxx * 0.05, waistY + 0.01, bz - 0.02), 0.045, 7, 5, (1.2, 0.7, 0.45))
                tube(bw, (sxx * 0.015, waistY - 0.01, bz - 0.02), (sxx * 0.05, waistY - 0.2, bz - 0.03), 0.02, 0.012, 5, squash=0.4)
            sphere(bw, (0, waistY + 0.01, bz - 0.025), 0.022, 6, 4)
        if L.get('pouch') and not gown:
            # (ARTHUR-12) a small tool pouch on the belt at his right hip, flap and all (the pliers' story): on the hips
            # bone, outside the tunic's flare, so a stride swings the cloth past it rather than through it
            px0 = -(max(tw * 1.12, legX + 0.1 * wide) + 0.004)
            pc = b.P('pouch', L['pouch'], w_waist, 30)
            box(pc, px0 - 0.034, px0, waistY - 0.13, waistY - 0.005, -0.045, 0.045)
            box(b.P('pouchFlap', L.get('belt', '#5a3a1a'), w_waist, 30), px0 - 0.04, px0 - 0.026, waistY - 0.06, waistY + 0.004, -0.05, 0.05)
        if cp.get('spyglass'):
            # ORDER-104 (P176): Arthur's own thing: a brass spyglass in a leather loop at his left hip, the eyepiece up
            gx = max(tw * 1.12, legX + 0.1 * wide) + 0.02
            gt, gm, gb = (gx, waistY + 0.03, 0.035), (gx + 0.006, waistY - 0.09, 0.05), (gx + 0.012, waistY - 0.2, 0.064)
            tube(b.P('spyglass', '#c8a050', w_waist, 45), gt, gm, 0.019, 0.019, 10)
            tube(b.P('spyglass', '#b08838', w_waist, 45), gm, gb, 0.024, 0.024, 10)
            for pnt, r_ in ((gt, 0.021), (gm, 0.026), (gb, 0.027)):
                tube(b.P('spyglassRim', '#5a4028', w_waist, 40), (pnt[0], pnt[1] - 0.006, pnt[2]), (pnt[0], pnt[1] + 0.006, pnt[2]), r_, r_, 10, cap=False)
            tube(b.P('spyglassLoop', L.get('belt', '#5a3a1a'), w_waist, 40), (gx - 0.002, waistY - 0.035, 0.044), (gx + 0.004, waistY - 0.005, 0.044), 0.03, 0.03, 10, cap=False)
        if cp.get('bundle'):
            # ORDER-119 (#68: Hessa and Lio came over in Doran's boats with what they could carry): a blanket rolled and tied
            # across the back, two cords round it, a strap from it over the left shoulder down across the chest to the right
            # hip; on the torso, as the tunic under it
            bc_, k_ = cp['bundle'], cp.get('bundleS', 1.0)
            bz_ = -0.11 * wide + zc(chestY) - 0.07 * k_
            by_ = (chestY + waistY) / 2 + 0.03
            tube(b.P('bundle', bc_, w_torso, 50), (-0.2 * wide * k_, by_, bz_), (0.2 * wide * k_, by_, bz_), 0.075 * k_, 0.075 * k_, 10)
            for x_ in (-0.11 * wide * k_, 0.11 * wide * k_):
                tube(b.P('bundleCord', '#8a6a3a', w_torso, 40), (x_ - 0.008, by_, bz_), (x_ + 0.008, by_, bz_), 0.079 * k_, 0.079 * k_, 10, cap=False)
            fz_ = 0.135 * wide + belly * 0.5 + zc(chestY) + 0.012
            tube(b.P('bundleStrap', '#8a6a3a', w_torso, 40), (shX * 0.55, shY + 0.01, -0.02), (shX * 0.45, shY + 0.012, 0.06 * wide), 0.012, 0.012, 6)
            tube(b.P('bundleStrap', '#8a6a3a', w_torso, 40), (shX * 0.45, shY + 0.012, 0.06 * wide), (-tw * 0.9, waistY + 0.05, fz_ - 0.02), 0.012, 0.012, 6)
        if cp.get('keyring'):
            # ORDER-119 (#68: Brannoc the locksmith): an iron ring of keys at his left hip, four keys of different sizes
            kx_ = max(tw * 1.12, legX + 0.1 * wide) + 0.012
            ky_ = waistY - 0.05
            for i_ in range(10):
                a0_, a1_ = 2 * math.pi * i_ / 10, 2 * math.pi * (i_ + 1) / 10
                tube(b.P('keyring', '#6a6a6a', w_waist, 40), (kx_, ky_ + 0.04 * math.cos(a0_), 0.04 * math.sin(a0_)), (kx_, ky_ + 0.04 * math.cos(a1_), 0.04 * math.sin(a1_)), 0.005, 0.005, 4, cap=False)
            for j_, (dz_, ln_, col_) in enumerate(((-0.025, 0.09, '#c8a050'), (-0.008, 0.07, '#a8a8a8'), (0.01, 0.1, '#c8a050'), (0.027, 0.06, '#8a8a8a'))):
                kz0_, ky0_ = dz_, ky_ - 0.035
                box(b.P('key', col_, w_waist, 30), kx_ - 0.005, kx_ + 0.005, ky0_ - ln_, ky0_, kz0_ - 0.006, kz0_ + 0.006)
                box(b.P('key', col_, w_waist, 30), kx_ - 0.006, kx_ + 0.006, ky0_ - 0.004, ky0_ + 0.018, kz0_ - 0.014, kz0_ + 0.014)
                box(b.P('key', col_, w_waist, 30), kx_ - 0.005, kx_ + 0.005, ky0_ - ln_, ky0_ - ln_ + 0.014, kz0_ + 0.006, kz0_ + 0.02)
        if cp.get('keyCord'):
            # ORDER-122 (#68: Brannoc's apprentice, from chapter 11, "the key chain opens"): a key on a cord round his neck,
            # the cord down to a V on the chest, the key hanging from it (a ring, the shaft, two teeth)
            kc = cp['keyCord']
            fzc = 0.135 * wide + belly * 0.5 + zc(chestY) + 0.01
            ky_ = chestY + 0.035
            cord(b.P('keyCord', kc, w_torso, 40), [(0.0, ky_, fzc), (0.04 * wide, neckY - 0.055, neckZ + 0.09 * wide), (0.072 * wide, neckY - 0.03, neckZ + 0.02),
                                                   (0.05 * wide, neckY - 0.025, neckZ - 0.07 * wide), (-0.05 * wide, neckY - 0.025, neckZ - 0.07 * wide),
                                                   (-0.072 * wide, neckY - 0.03, neckZ + 0.02), (-0.04 * wide, neckY - 0.055, neckZ + 0.09 * wide)], 0.0035, 4, True)
            kk = b.P('cordKey', '#c8a050', w_torso, 30)
            cord(kk, [(0.012 * math.cos(2 * math.pi * i / 6), ky_ - 0.016 + 0.012 * math.sin(2 * math.pi * i / 6), fzc + 0.006) for i in range(6)], 0.003, 4, True)
            box(kk, -0.004, 0.004, ky_ - 0.085, ky_ - 0.027, fzc + 0.002, fzc + 0.01)
            for ty_ in (ky_ - 0.084, ky_ - 0.07):
                box(kk, 0.004, 0.016, ty_, ty_ + 0.009, fzc + 0.002, fzc + 0.01)
        if cp.get('mayorChain'):
            # ORDER-125 (chapter 17: the mayor of Citadel): the town's chain of office over the coat: a heavy gold chain over the
            # collar and the shoulders, down to a V on the chest, round plates along it, a hexagonal badge under the V (a red
            # enamel field and a gold boss): a chain of office, not a pendant on a cord like Twinsen's medallion
            mc = cp['mayorChain']
            fzc = 0.135 * wide + belly * 0.5 + zc(chestY) + 0.016
            vy_ = chestY + 0.02
            # (round the foot of the collar, from the front of each side round the back, lying on the coat's shoulders there;
            #  then down from the collar's front to the V)
            # (the coat's top rises to the collar: 1.555 m at 8.5 cm out on the mayor, so the chain lies on it at 9.3 cm)
            cr_, cy_ = 0.093, neckY + 0.002
            ring_ = [(math.sin(math.radians(a_)) * cr_, cy_, neckZ + math.cos(math.radians(a_)) * cr_) for a_ in (32, 75, 120, 165, 195, 240, 285, 328)]
            ch_ = [(0.0, vy_, fzc), (0.034 * wide, (vy_ + cy_) / 2 + 0.008, (fzc + ring_[0][2]) / 2 + 0.014)] + ring_ + [(-0.034 * wide, (vy_ + cy_) / 2 + 0.008, (fzc + ring_[-1][2]) / 2 + 0.014)]
            cord(b.P('chain', shade(mc, 0.8), w_torso, 40), ch_, 0.0055, 4, True)
            pl_ = b.P('chainPlate', mc, w_torso, 40)
            for sxx in (1, -1):
                a_, m_, c_ = Vector(ch_[0]), Vector(ch_[1 if sxx > 0 else -1]), Vector(ring_[0 if sxx > 0 else -1])
                for p_ in (a_.lerp(m_, 0.45), m_, m_.lerp(c_, 0.55)):   # (three plates down each side of the V)
                    facet(pl_, tuple(p_ + Vector((0, 0, 0.007))), (sxx * 0.2, 0.35, 1.0), 0.017, 6)
            bd_ = (0.0, vy_ - 0.048, fzc + 0.006)
            box(b.P('chainLink', shade(mc, 0.8), w_torso, 40), -0.004, 0.004, bd_[1] + 0.03, vy_ + 0.002, fzc - 0.002, fzc + 0.006)
            facet(b.P('badge', mc, w_torso, 40), bd_, (0, 0.15, 1.0), 0.036, 6, math.pi / 6)
            facet(b.P('badgeField', '#a8283a', w_torso, 40), (bd_[0], bd_[1], bd_[2] + 0.003), (0, 0.15, 1.0), 0.025, 6, math.pi / 6)
            sphere(b.P('badgeBoss', shade(mc, 1.1), w_torso, 40), (bd_[0], bd_[1] + 0.001, bd_[2] + 0.004), 0.009, 6, 4, (1.0, 1.0, 0.5))
        if cp.get('ropeCoil'):
            # ORDER-122 (#68: the ferry captain): a coil of rope hung at his left hip from the belt, three turns and a binding
            rc = cp['ropeCoil']
            # (on the front of his left hip, flat against the coat: at the side his hand hangs in front of it)
            ry_, rr_ = waistY - 0.13, 0.1
            rx_ = 0.13 * wide
            try:
                rz_ = skirt_z(ry_, rx_) + 0.014
            except NameError:
                rz_ = 0.118 * wide + belly * 0.72 + zc(waistY) + 0.02
            for j_, (dz_, dr_) in enumerate(((0.0, 0.0), (0.022, -0.006), (0.04, 0.003))):
                cord(b.P('ropeCoil', shade(rc, 1.0 - 0.07 * j_), w_waist, 40),
                     [(rx_ + (rr_ + dr_) * 0.85 * math.sin(2 * math.pi * i / 10), ry_ + (rr_ + dr_) * math.cos(2 * math.pi * i / 10), rz_ + dz_) for i in range(10)], 0.016, 5, True)
            tube(b.P('ropeTie', shade(rc, 0.7), w_waist, 40), (rx_, ry_ + rr_, rz_ - 0.016), (rx_, ry_ + rr_, rz_ + 0.06), 0.026, 0.026, 6)
            tube(b.P('ropeTie', shade(rc, 0.7), w_waist, 40), (rx_, ry_ + rr_, rz_ + 0.01), (rx_, waistY + 0.01, rz_ - 0.004), 0.009, 0.009, 4)
        if (L.get('buckle') or cp.get('buckle')) and not (L.get('bow') or cp.get('bow')) and not gown:
            fz = 0.118 * wide + belly * 0.72 + zc(waistY)
            box(b.P('buckle', L.get('buckle') or cp.get('buckle') or '#d8b04a', w_waist, 20), -0.03, 0.03, waistY - 0.025, waistY + 0.04, fz - 0.01, fz + 0.012)
        elif aT and not gown:   # (ARTHUR-LOOK: a square brass buckle, its middle the belt's colour, as his mother's)
            fz = 0.118 * wide + belly * 0.72 + zc(waistY)
            bk_ = b.P('buckle', '#c8a050', w_waist, 20)
            for x0, x1, y0, y1 in ((-0.028, 0.028, waistY + 0.026, waistY + 0.04), (-0.028, 0.028, waistY - 0.025, waistY - 0.011), (-0.028, -0.016, waistY - 0.011, waistY + 0.026), (0.016, 0.028, waistY - 0.011, waistY + 0.026)):
                box(bk_, x0, x1, y0, y1, fz - 0.006, fz + 0.008)
        if L.get('apron'):
            # CAST-POLISH: an apron that follows the body: a bib on the chest with a strap over each shoulder, the skirt of it
            # laid on the tunic's skirt (it used to be a flat panel the flare cut through), a patch pocket, a trim along the hem
            ap = b.P('apron', L['apron'], w_skirt, 30)
            top, bot = chestY - 0.02, max(hemY + 0.07, hipsY - 0.42)
            # (ORDER-122, CAST apronK / apronLen: an apron too small for him, the apprentice's hand-me-down: narrower, shorter)
            bot = top - (top - bot) * cp.get('apronLen', 1.0)
            rows = [top, chestY - 0.09, waistY, (waistY + bot) / 2, bot]
            halfw = [k_ * wide * cp.get('apronK', 1.0) for k_ in (0.07, 0.095, 0.115, 0.14, 0.165)]
            def az(y, x):
                if y > waistY:
                    return 0.115 * wide + belly * 0.7 + zc(y) + (y - waistY) * 0.12 + 0.012 - (abs(x) / (0.17 * wide)) ** 2 * 0.03
                return skirt_z(y, x) + 0.012
            cols_n = 5
            v, f = [], []
            for r, (y, hw_) in enumerate(zip(rows, halfw)):
                for c_ in range(cols_n):
                    x = -hw_ + 2 * hw_ * c_ / (cols_n - 1)
                    v.append((x, y, az(y, x)))
            for r in range(len(rows) - 1):
                for c_ in range(cols_n - 1):
                    q = r * cols_n + c_
                    f.append([q, q + cols_n, q + cols_n + 1, q + 1])
            ap.add(v, f)
            if cp.get('apronEdge', True):
                # CAST-POLISH-CITADEL (APRON-EDGE): the apron was one sheet 1.2 cm off the tunic, so from the side and at its
                # edges it read as paper. Now its sides, its foot and the bib's top turn back toward the body (1 cm deep: the
                # cloth's thickness and the gap it hangs in), in the apron's own colour, a hard edge between face and side.
                # APRON_EDGE_OLD=1 builds the sheet alone.
                if not os.environ.get('APRON_EDGE_OLD'):
                    R_, C_ = len(rows), cols_n
                    loop = [(0, c_) for c_ in range(C_)] + [(r, C_ - 1) for r in range(1, R_)] + [(R_ - 1, c_) for c_ in range(C_ - 2, -1, -1)] + [(r, 0) for r in range(R_ - 2, 0, -1)]
                    o_ = len(ap.v)
                    front_v = [ap.v[o_ - R_ * C_ + r * C_ + c_] for r, c_ in loop]
                    wall_v = front_v + [(x, y, z - 0.010) for x, y, z in front_v]
                    n_ = len(loop)
                    ap.add(wall_v, [[i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i] for i in range(n_)])
            for sxx in (1, -1):   # (straps up over the shoulders to the back)
                tube(b.P('apronStrap', shade(L['apron'], 0.9), 'torso', 30), (sxx * 0.07 * wide, top + 0.01, az(top, 0) + 0.004), (sxx * 0.075 * wide, shY + 0.012, 0.05 * wide + zc(shY)), 0.012, 0.012, 5, squash=0.5)
            pk_ = b.P('apronPocket', shade(L['apron'], 0.88), w_skirt, 30)
            py_ = (waistY + bot) / 2
            pk_.add([(x, y, az(y, x) + 0.007) for y in (py_ + 0.04, py_ - 0.05) for x in (-0.055 * wide, 0.055 * wide)], [[0, 2, 3, 1]])
            if cp.get('apronHem', True):
                hm_ = b.P('apronHem', shade(L['apron'], 0.8), w_skirt, 30)
                hm_.add([(x, y, az(y, x) + 0.008) for y in (bot + 0.025, bot) for x in (-halfw[-1], halfw[-1])], [[0, 2, 3, 1]])

    if L.get('emblem'):
        ez = (0.48 + belly + 0.005) if grobo else (0.135 * wide + belly * 0.5 + zc(chestY) + 0.012)
        ey = (shY - 0.12) if grobo else chestY
        disc(b.P('emblemRim', '#c8a050', 'torso', 30), (0, ey, ez), 0.055 if grobo else 0.042, 8, 'z', 0.01)
        disc(b.P('emblem', L['emblem'], 'torso', 30), (0, ey, ez + 0.007), 0.038 if grobo else 0.029, 8, 'z', 0.0)
    # ---------------------------------------------------------------- legs and feet
    pants, shoes = L.get('pants', '#555555'), L.get('shoes', '#3a2a1a')
    # (CONNECT-1, the user 11.11: "the ears are in the air … every limb should be connected": the shins stopped 3 cm above
    # the shoe's top (the trousers ended in the air over a loose shoe), a coat or dress to below the shin's start had no leg
    # under it at all (the shoes stood alone under the hem), the ball hand hung 1.5 cm below the cuff with nothing between,
    # and the Rabbibunnies' ears began 1 cm above the skull. Now each shin runs down inside its shoe (to 4.5 cm off the
    # ground, under the shoe's top), a leg shows under any hem higher than the shoe, a wrist joins cuff and hand, and the
    # ears grow from inside the head. CONNECT_OLD=1 builds the old parts.)
    cold = bool(os.environ.get('CONNECT_OLD'))
    shinY = (lambda ft: ft[1] + 0.03) if cold else (lambda ft: 0.045)
    for s, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s), bp('knee' + s), bp('foot' + s)
        r1, r2 = (0.085 if grobo else 0.06) * slim * limb, (0.075 if grobo else 0.05) * slim * limb
        # JOINTS-BLENDER (the user 20.11: the tubes at the joints, on everyone): a leg whose thigh and shin both show (a
        # gown's leg panels, trousers under a hem above the knee) is one shell through a rounded knee instead of the
        # thigh's tube and the shin's rigid tube meeting at the joint; JOINTS_OLD=1 builds the two tubes as before
        LEG1 = not JOINTS_OLD and (gown or (not grobo and hemY > kn[1] - 0.12 and (hemY > ft[1] + 0.08 if cold else hemY > 0.085)))
        if LEG1:
            LW = {}
            lp = b.P('thigh' + s, tunic if gown else pants, lambda p, s=s, LW=LW: {k + s: v for k, v in LW.get(tuple(round(x, 6) for x in p), {'hip': 1.0}).items()}, 50)
            if gown:
                LW.update(leg_shell(lp, (hp[0], hp[1] - 0.04, hp[2]), kn, (ft[0], ft[1] + 0.02 if cold else 0.045, ft[2]), 0.122, 0.1, 0.075, calf=1.0))
            else:
                LW.update(leg_shell(lp, (hp[0], min(hemY + 0.06, hp[1]), hp[2]), kn, (ft[0], shinY(ft), ft[2]), r1, r2 * (1.08 if aT else 1.03),
                                    r2 * (1.0 if aT else 0.9), n=10))
        if LEG1:
            pass
        elif gown:
            # (each leg of the outfit: from the hips, tapering to the ankle, like the original's leg panels)
            thigh = b.P('thigh' + s, tunic, lambda p, s=s, k=kn[1]: {'hip' + s: 1 - smooth(k + 0.08, k - 0.04, p[1]), 'knee' + s: smooth(k + 0.08, k - 0.04, p[1])}, 50)
            tube(thigh, (hp[0], hp[1] - 0.04, hp[2]), kn, 0.122, 0.1, 10)
            tube(b.P('shin' + s, tunic, 'knee' + s, 50), kn, (ft[0], ft[1] + 0.02 if cold else 0.045, ft[2]), 0.1, 0.075, 10)
        elif grobo:
            tube(b.P('shin' + s, pants, 'knee' + s, 50), (kn[0], kn[1] + 0.12, kn[2]), (ft[0], ft[1] + 0.03, ft[2]), 0.11 * slim, 0.1 * slim, 9)
        elif hemY > kn[1] - 0.12:
            thigh = b.P('thigh' + s, pants, lambda p, s=s, k=kn[1]: {'hip' + s: 1 - smooth(k + 0.08, k - 0.04, p[1]), 'knee' + s: smooth(k + 0.08, k - 0.04, p[1])}, 50)
            tube(thigh, (hp[0], min(hemY + 0.06, hp[1]), hp[2]), kn, r1, r2 * 1.05, 8)
        if (hemY > ft[1] + 0.08 if cold else hemY > 0.085) and not gown and not grobo:  # (a mid-length coat still shows the shins; CONNECT-1: any hem above the shoe)
            if not LEG1:
                tube(b.P('shin' + s, pants, 'knee' + s, 50), (kn[0], min(kn[1], hemY + 0.06), kn[2]), (ft[0], shinY(ft), ft[2]), r2 * (1.12 if aT else 1.05), r2 * (1.0 if aT else 0.9), 10 if aT else 8)
            if aT:   # (ARTHUR-LOOK: the trousers' hem turned up into a cuff over the shoe's top)
                tube(b.P('trouserCuff' + s, shade(pants, 0.86), 'knee' + s, 40), (ft[0], 0.13, ft[2]), (ft[0], 0.085, ft[2]), r2 * 1.12, r2 * 1.12, 10)
            if teen and hemY > kn[1] - 0.12:
                # (ARTHUR-12) the knee as a ball on its own bone: kneeling at his boat (kneelWork, 2.3 rad) opened the
                # thigh's and the shin's tube ends into a gap; the ball fills the joint at any bend
                # (JOINTS-BLENDER 8, the user 22.11 via order 66: no ball at the knee in motion. Inside the one-shell leg
                # (JOINTS-BLENDER 4, its knee r2 * 1.08) the ball of r2 * 1.1 stood out a few millimetres at the front of
                # every bent knee, a bump that read as a ball joint. Now it is just inside the shell (r2 * 1.0): unseen
                # walking and running, still there to fill the knee in his kneel at the boat. JOINTS8_OLD=1: as before.)
                sphere(b.P('knee' + s, pants, 'knee' + s, 50), kn, r2 * (1.1 if (JOINTS8_OLD or not LEG1) else 1.0), 8, 6)
        if cp.get('boots') and not grobo:   # (CAST-POLISH: boots to the calf over the trousers)
            tube(b.P('boot' + s, shoes, 'knee' + s, 40), (kn[0], ft[1] + cp['boots'], kn[2] + (ft[2] - kn[2]) * (1 - cp['boots'] / max(0.05, kn[1] - ft[1]))), (ft[0], ft[1] + 0.02, ft[2]), r2 * 1.25, r2 * 1.12, 8)
        fx, fl, fh = (0.07 if grobo else 0.05) * slim, (0.2 if bunny else 0.15 if grobo else 0.13), (0.09 if grobo else 0.07)
        shoe = b.P('shoe' + s, shoes, 'foot' + s, 45)   # (CAST-UNIFORM: Twinsen's slipper's crease angle, was 35)
        if grobo:
            sphere(shoe, (ft[0], 0.06, ft[2] + 0.03), 0.12, 8, 5, (1, 0.6, 1.2))
        else:
            # a shaped shoe: sections from the heel to a rounded toe, the top sloping down to it
            secs = [(-0.05, 0.8, 1.0), (-0.02, 0.95, 1.05), (fl * 0.45, 1.0, 0.85), (fl * 0.8, 0.85, 0.55), (fl, 0.45, 0.32)]
            rings_ = []
            for dz, wk, hk in secs:
                rings_.append([(ft[0] + fx * wk * math.cos(2 * math.pi * k / 10), 0.004 + fh * hk * 0.66 * (1 + math.sin(2 * math.pi * k / 10)), ft[2] + dz) for k in range(10)])
            from lbapoly import loft as _lf  # (rings along z: same quad pattern)
            vv = [p for r in rings_ for p in r]
            ff = [[j * 10 + i, j * 10 + (i + 1) % 10, (j + 1) * 10 + (i + 1) % 10, (j + 1) * 10 + i] for j in range(len(rings_) - 1) for i in range(10)]
            c0 = tuple(sum(p[k] for p in rings_[0]) / 10 for k in range(3)); c1 = tuple(sum(p[k] for p in rings_[-1]) / 10 for k in range(3))
            vv += [c0, c1]
            ff += [[(i + 1) % 10, i, len(vv) - 2] for i in range(10)] + [[40 + i, 40 + (i + 1) % 10, len(vv) - 1] for i in range(10)]
            shoe.add(vv, ff)
            box(b.P('sole' + s, '#3a2a20', 'foot' + s, 30), ft[0] - fx * 0.95, ft[0] + fx * 0.95, 0.0, 0.008, ft[2] - 0.05, ft[2] + fl * 0.95)

    # ---------------------------------------------------------------- arms and hands
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        ra = (0.08 if grobo else 0.066) * slim * (0.92 if kid else 1) * limb
        sleeve = skin if gown else tunic
        rolled = bool(L.get('rolled') or cp.get('rolled')) and not gown   # (sleeves rolled to the elbow: the bare forearm, a roll of cloth)
        ONE = not JOINTS_OLD   # (JOINTS-BLENDER: one sleeve; rolled: to just past the elbow, under the roll)
        ROLL_ = bool(L.get('rolled') or cp.get('rolled')) and not gown
        AW = {}
        up = b.P('upper' + s, sleeve, (lambda p, s=s, AW=AW: {k + s: v for k, v in AW.get(tuple(round(x, 6) for x in p), {'sh': 1.0}).items()}) if ONE else (lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.06, e - 0.04, p[1]), 'el' + s: smooth(e + 0.06, e - 0.04, p[1])}), 50)
        sdrop = cp.get('shoulderDrop', 0.0)   # (G1-ART: the sleeve's top and the shoulder ball lowered onto the tunic's slope: a round shoulder, not a post at the corner)
        # (ARTHUR-LOOK, the user 12.11: "the shoulders are strange": the sleeve's flat top stood above the tunic as a square
        # pad. Now the sleeve starts inside a round shoulder ball of its own width, the ball's top just over the tunic's
        # shoulder line, so the cloth runs from the neck over a round shoulder into the sleeve)
        SB_ = (sh[0] - sx * 0.025, sh[1] - 0.02, sh[2]) if aT else None
        wrist = lerp(el, hd, 0.82)
        if ONE:
            # (JOINTS-BLENDER 8, order 66: the sleeve's dome began 3 cm over the shoulder joint and rose 16 % of the upper arm
            # above that, past the coat's own shoulder line on most of the cast: a round knob at the top of the arm, a ball
            # joint stuck on, plainest walking and talking (Rabbibunnies, Quetch men and women). Now it starts lower by
            # SH8_DROP (into the body; the Grobos' big round shoulders are theirs and stay). JOINTS8_OLD=1: as before.)
            sh8 = 0.0 if (JOINTS8_OLD or grobo) else float(os.environ.get('SH8_DROP', '0.05'))
            AW.update(arm_sleeve(up, SB_ if aT else (sh[0] - sx * 0.02, sh[1] + 0.03 - sdrop * 0.7 - sh8, sh[2]), el, wrist, ra,
                                 fore_k=(0.85, 0.8) if gown else (1.0, 1.0), u_max=1.12 if ROLL_ else 2.0))
        elif aT:
            tube(up, SB_, el, ra * 1.04, ra, 10)
        else:
            tube(up, (sh[0] - sx * 0.02, sh[1] + 0.03 - sdrop * 0.7, sh[2]), el, ra * 1.05, ra, 8)
        if rolled:
            # the forearm bare and slim to the wrist; the sleeve rolled up in a band just below the elbow (it keeps
            # the elbow's crease covered: the roll is on the forearm's bone, the upper sleeve meets it)
            # (it runs on to the hand bone, under the ball hand: a bare forearm stopping at the sleeve's wrist left a
            # gap before the ball that showed in the opening's close-ups)
            if ONE:   # (JOINTS-BLENDER: the bare forearm shaped — a swell just below the elbow, narrowing to a flatter wrist)
                f0 = ra * (0.78 if aT else 0.72)
                fr = [(0.12, 1.0), (0.3, 1.06), (0.5, 0.98), (0.75, 0.86), (1.0, 0.76)]
                fe = b.P('fore' + s, skin, 'el' + s, 50)
                E_, H_ = Vector(el), Vector(hd)
                d_ = (H_ - E_).normalized(); up_ = Vector((0, 0, 1)) if abs(d_.z) < 0.9 else Vector((1, 0, 0)); ux_ = d_.cross(up_).normalized(); wz_ = d_.cross(ux_).normalized()
                rg_ = [[tuple(E_.lerp(H_, t) + ux_ * (math.cos(2 * math.pi * q / 10) * f0 * k) + wz_ * (math.sin(2 * math.pi * q / 10) * f0 * k * (0.85 if t > 0.6 else 1.0))) for q in range(10)] for t, k in fr]
                if (Vector(rg_[0][1]) - E_).cross(Vector(rg_[0][0]) - E_).dot(d_) > 0:
                    rg_ = [list(reversed(r_)) for r_ in rg_]
                loft(fe, rg_, cap_bottom=True, cap_top=True)
            else:
                tube(b.P('fore' + s, skin, 'el' + s, 50), lerp(el, hd, 0.12), hd, ra * (0.78 if aT else 0.72), ra * (0.58 if aT else 0.56), 10 if aT else 8)
            tube(b.P('cuff' + s, trim, 'el' + s, 40), lerp(el, hd, -0.02), lerp(el, hd, 0.2), ra * 1.1, ra * 1.04, 10 if aT else 8)
        elif not ONE:
            tube(b.P('fore' + s, sleeve, 'el' + s, 50), el, wrist, ra * (0.85 if gown else 1), ra * (0.8 if gown else 1.08), 8)  # (sleeves widen a little toward the cuff)
        if not gown and not rolled:
            tube(b.P('cuff' + s, trim, 'el' + s, 40), lerp(el, hd, 0.72), lerp(el, hd, 0.86), ra * 1.12, ra * 1.12, 8)
        hr = (0.075 if grobo else 0.05) * (0.9 if kid else 1) * (L.get('handS') or 1) * (1.35 if grobo and G120 else 1)
        # the hand: LBA2's ball, hanging just out of the cuff
        ax = [hd[i] - wrist[i] for i in range(3)]
        al = math.sqrt(sum(c * c for c in ax)) or 1
        hc_ = tuple(hd[i] + ax[i] / al * hr * 0.55 for i in range(3))
        hp_ = b.P('hand' + s, cp.get('glove') or skin, 'hand' + s, 60)
        sphere(hp_, hc_, hr, 9, 6)
        hand_detail(hp_, hc_, hr, sx, bunny=bunny, grobo=grobo)
        if not cold and not rolled:
            # (CONNECT-1: the wrist, from inside the sleeve's end to the ball's middle, on the hand's bone, so the ball no longer
            # hangs under the cuff with the coat showing between; a rolled sleeve's bare forearm already runs into the ball)
            w0 = lerp(el, hd, 0.74)
            tube(b.P('wrist' + s, cp.get('glove') or skin, 'hand' + s, 60), w0, hc_, hr * 0.52, hr * 0.6, 8)
        # the shoulder: flush with the sleeve, where it meets the body (JOINTS-BLENDER: the one sleeve's dome instead)
        if ONE:
            pass
        elif aT:
            sphere(b.P('shoulder' + s, sleeve, 'sh' + s, 50), SB_, ra * 1.04, 12, 8, (1.0, 1.0, 1.0), exact=True)
        else:
            sphere(b.P('shoulder' + s, sleeve, 'sh' + s, 50), (sh[0] - sx * 0.015, sh[1] + 0.01 - sdrop, sh[2]), ra * 1.06, 9, 6, (1.0, 0.8, 1.0), exact=True)   # (its cap shows)
        if cp.get('epaulette'):   # (CAST-POLISH: a shoulder piece on the guards' coats)
            sphere(b.P('epaulette', cp['epaulette'], 'sh' + s, 40), (sh[0] - sx * 0.012, sh[1] + 0.036, sh[2]), ra * 1.3, 9, 5, (1.3, 0.42, 1.2), exact=True)   # (a flat cushion on the shoulder ball)
        if L.get('brace') and s == 'R':
            tube(b.P('brace', '#c89a48', 'el' + s, 30), lerp(el, hd, 0.35), lerp(el, hd, 0.6), ra * 1.18, ra * 1.12, 8)

    # ---------------------------------------------------------------- neck and head
    head_w = lambda p: {'head': 1.0}
    nr = (0.075 if grobo else 0.052) * (1.0 if not kid else 0.9) * ((1.04 if aT else 0.88) if teen else 1.0) * (L.get('neckS') or 1.0)   # (ARTHUR-LOOK: a boy's neck, not a stalk; CHARS-175 neckS)
    tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.04, p[1]), 'head': smooth(headY - 0.02, headY + 0.04, p[1])}, 60),
         (0, neckY - 0.04, neckZ), (0, headY + 0.08, headZ), nr, nr * 0.95, 8)
    # LBA2 heads are big: scale the design's head about the chin (quetch/esmer ×1.2, bunny ×1.1)
    hk = {'quetch': 1.22, 'esmer': 1.15, 'bunny': 1.1}.get(race, 1.0)
    chin = headY - 0.027 * hs
    Hc = (0, chin + (0.13 + 0.027) * hs * hk, headZ)
    hs = hs * hk
    hw, hh, hd_ = 0.115 * hs * (L.get('skullW') or 1), 0.165 * hs, 0.128 * hs
    egg = (L.get('skullY') or 1.13) if L.get('skull') == 'egg' else 1.0

    # the lid line's colour: the hair's where it is dark, else a deep shade of the skin / fur (grey and white hair reads as a lash)
    lidcol = (hair if lum(hair) < 0.35 else shade(skin, 0.42)) if race == 'quetch' else shade(skin, 0.35 if lum(skin) > 0.4 else 0.6)

    def eyes_on(front, ey, ex, size, color, white='#e4e0f0', calm=False):
        # flat diamonds on a face whose surface depth is front(x, y)
        lidc = L.get('lidColor') or lidcol

        for sx in (1, -1):
            cx = sx * ex
            on = lambda dx, dy, lift=0.0: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
            w, h = size * 0.66, size * 0.36
            ts = [2 * math.pi * k / 10 for k in range(10)]
            # almond white (outer corner a touch higher), a round iris looking slightly inward, the pupil, the upper lid
            wq = [on(w * math.cos(t), h * math.sin(t) + sx * h * 0.12 * math.cos(t)) for t in ts]
            ic, ir = sx * -w * 0.08, h * (0.95 if calm else 0.78)   # (ORDER-120 calm: the iris 1.22×, the pupil 1.41×: no small dot in a big white)
            iq = [on(ic + ir * math.cos(t), ir * math.sin(t), 0.0012) for t in ts]
            pk_ = 0.52 if calm else 0.45
            pq = [on(ic + ir * pk_ * math.cos(t), ir * pk_ * math.sin(t), 0.0022) for t in ts[::1][:10]]
            ld_ = h * 0.46 if calm else 0.0   # (ORDER-120 calm: the upper lid lower, over the iris's top: an easy look, not a stare)
            lid = [on(-w * 1.05, h * 0.15 - ld_ * 0.5, 0.0028), on(-w * 0.5, h * 1.02 - ld_, 0.0028), on(0, h * 1.18 - ld_, 0.0028), on(w * 0.5, h * 1.08 - ld_, 0.0028), on(w * 1.08, h * 0.45 - ld_ * 0.5, 0.0028),
                   on(w * 1.0, h * 0.75 - ld_ * 0.5, 0.0028), on(w * 0.5, h * 1.4 - ld_ * 0.6, 0.0028), on(0, h * 1.5 - ld_ * 0.6, 0.0028), on(-w * 0.5, h * 1.34 - ld_ * 0.6, 0.0028), on(-w * 1.0, h * 0.42 - ld_ * 0.5, 0.0028)]
            quads = [(wq, white), (iq, color), (pq, '#141820')]
            if L.get('lashes') or cp.get('lashes'):   # (CAST-POLISH) a flick at the outer corner of the lid
                fl_ = [on(sx * w * 0.9, h * 0.55, 0.003), on(sx * w * 1.32, h * 1.15, 0.003), on(sx * w * 0.62, h * 0.95, 0.003)]
                if (fl_[1][0] - fl_[0][0]) * (fl_[2][1] - fl_[0][1]) - (fl_[1][1] - fl_[0][1]) * (fl_[2][0] - fl_[0][0]) < 0:
                    fl_ = fl_[::-1]
                quads.append((fl_, lidc))
            if L.get('lids', True):   # (ARTHUR-12; CAST-POLISH: every face) the upper lid line over the eye, as his father's: a strip that blinks with it
                quads.append((lid, lidc, 'strip'))
            b.eye(on(0, 0), quads)

    eyec = L.get('eyes', '#2a2a2a')
    if race == 'quetch':
        # Twinsen's head sections scaled onto this head (snout forward, forehead sloping back)
        y0, y1 = Hc[1] - hh * 0.95, Hc[1] + hh * egg * 0.92
        sx_ = hw / TW_W
        z0, z1 = Hc[2] - hd_ * 0.95, Hc[2] + hd_ * 1.12
        my = lambda y: y0 + (y - TW_Y0) / (TW_Y1 - TW_Y0) * (y1 - y0)
        mz = lambda z: z0 + (z - TW_Z0) / (TW_Z1 - TW_Z0) * (z1 - z0)
        # ARTHUR-LOOK (the user 12.11: "Arthur is really not at the level of Twinsen and Zoé"): his head as his father's new
        # one is drawn: each section's outline rounded (Chaikin) and on 13 points a side instead of 11, the row between
        # sections on a Catmull-Rom curve instead of a straight midpoint, so the egg reads round and not cut from facets;
        # the crown domed under the hair. ARTHUR_LOOK_OLD=1 builds him as before.
        aL = teen and not os.environ.get('ARTHUR_LOOK_OLD')
        K = 13 if aL else 11
        rr = []
        FINE = []
        if aL:
            R25 = [resample(h_, 25) for _, h_ in TW_HEAD]
            nS = len(TW_HEAD)
            for i in range(nS - 1):
                for t in ((0.0, 0.5) if i < nS - 2 else (0.0, 0.5, 1.0)):
                    ia, ib, ic, id_ = max(0, i - 1), i, i + 1, min(nS - 1, i + 2)
                    cr_ = lambda a, b, c, d: 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
                    yv = cr_(TW_HEAD[ia][0], TW_HEAD[ib][0], TW_HEAD[ic][0], TW_HEAD[id_][0])
                    FINE.append((yv, [(max(0.0, cr_(R25[ia][k][0], R25[ib][k][0], R25[ic][k][0], R25[id_][k][0])), cr_(R25[ia][k][1], R25[ib][k][1], R25[ic][k][1], R25[id_][k][1])) for k in range(25)]))
        else:
            for (ya, ha), (yb, hb) in zip(TW_HEAD, TW_HEAD[1:]):
                ra_, rb_ = resample(ha, 25), resample(hb, 25)
                FINE += [(ya, ha), ((ya + yb) / 2, [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(ra_, rb_)])]
            FINE.append(TW_HEAD[-1])
        for y, half in FINE:
            if aL:
                half = [(0.0, half[0][1])] + half[1:-1] + [(0.0, half[-1][1])]
                for _ in range(2):
                    o2 = [half[0]]
                    for (xa, za), (xb, zb) in zip(half, half[1:]):
                        o2 += [(0.75 * xa + 0.25 * xb, 0.75 * za + 0.25 * zb), (0.25 * xa + 0.75 * xb, 0.25 * za + 0.75 * zb)]
                    o2.append(half[-1])
                    half = o2
            h = resample(half, K)
            pts = [(x * sx_, my(y), mz(z)) for x, z in h] + [(-x * sx_, my(y), mz(z)) for x, z in reversed(h[1:-1])]
            rr.append(pts)
        top_ = (0.956, 0.035)
        if cp.get('dome') or aL:
            # G1-ART: a bald crown rounded over (the skull's top section closed on a point leaves a flat lid, which a bald
            # head shows from every side): three rings on a quarter-round over the top section, about its middle
            y_t, half_t = TW_HEAD[-1]
            h_t = resample(half_t, K)
            dome_ = cp.get('dome') or 0.008   # (ARTHUR-LOOK: a low dome, under the hair)
            for th in (30, 55, 75):
                s_, dy_ = math.cos(math.radians(th)), dome_ * math.sin(math.radians(th))
                ring_ = [(x * s_, z_ * s_ + top_[1] * (1 - s_)) for x, z_ in h_t]
                rr.append([(x * sx_, my(y_t + dy_), mz(z)) for x, z in ring_] + [(-x * sx_, my(y_t + dy_), mz(z)) for x, z in reversed(ring_[1:-1])])
            top_ = (y_t + dome_, top_[1])
        hp = b.P('head', skin, head_w, 80)
        loft(hp, rr)
        n = len(rr[0])
        o = len(hp.v)
        hp.add([(0, my(0.799), mz(0.095))], [])
        hp.f += [[(i + 1) % n, i, o] for i in range(n)]
        hp.add([(0, my(top_[0]), mz(top_[1]))], [])
        t0 = (len(rr) - 1) * n
        hp.f += [[t0 + i, t0 + (i + 1) % n, o + 1] for i in range(n)]

        def front(x, y):
            yy = TW_Y0 + (y - y0) / (y1 - y0) * (TW_Y1 - TW_Y0)
            for (ya, ha), (yb, hb) in zip(TW_HEAD, TW_HEAD[1:]):
                if ya <= yy <= yb:
                    t = (yy - ya) / (yb - ya)
                    def fz(hx):
                        pts = resample(hx, 25)
                        for (xa, za), (xb, zb) in zip(pts, pts[1:]):
                            if xa <= abs(x) / sx_ <= xb:
                                u = (abs(x) / sx_ - xa) / (xb - xa) if xb > xa else 0
                                return mz(za + (zb - za) * u)
                        return mz(pts[0][1])
                    return fz(ha) + (fz(hb) - fz(ha)) * t
            return Hc[2] + hd_
        eyes_on(front, my(0.896), 0.037 * sx_, 0.025 * sx_ * (L.get('eyeScale') or 1) * (1.2 if kid else 1), eyec)
        # brows (ARTHUR-12: thin, a little arched, the inner end lifted: alert, not surprised; CAST-POLISH: for every Quetch,
        # thicker / frowning / sorrowing as the character's face wants: CAST browS, browTilt, browCol)
        if L.get('brows', True):
            esz = 0.025 * sx_ * (L.get('eyeScale') or 1)
            ew, eh, ey_, ex_ = esz * 0.66, esz * 0.36, my(0.896), 0.037 * sx_
            bs_, bt_ = cp.get('browS', 1.0), cp.get('browTilt', 0.0)
            bcol = cp.get('browCol') or L.get('browColor') or (hair if lum(hair) < 0.5 else shade(skin, 0.5))
            bw_ = b.P('brows', bcol, head_w, 30)
            for sxx in (1, -1):
                line = [(sxx * (ex_ - ew * 0.95), ey_ + eh * (2.55 + bt_)), (sxx * ex_, ey_ + eh * (2.85 + cp.get('browArch', 0.0))), (sxx * (ex_ + ew * 1.05), ey_ + eh * (2.35 - bt_))]
                thick = [eh * 0.42 * bs_, eh * 0.38 * bs_, eh * 0.24 * bs_]
                vv, ff = [], []
                for (x, y), t in zip(line, thick):
                    vv += [(x, y - t, front(x, y - t) + 0.005), (x, y + t, front(x, y + t) + 0.005)]
                for i in range(len(line) - 1):
                    f = [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1]
                    a, c, d = vv[f[0]], vv[f[1]], vv[f[3]]
                    nz = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])
                    ff.append(f if nz > 0 else f[::-1])   # (facing forward on both sides of the mirror)
                bw_.add(vv, ff)
        # the nose, a little proud of the snout the head sections already give every Quetch: 'ball' (round, the farmer's),
        # 'long' (a drooping hook: the old and the stern), 'button' (a small dab: the young); CAST noseS scales it
        nk = None if teen else L.get('nose')   # (Arthur's face stays as it shipped)
        if aL:
            # ARTHUR-LOOK: his father's new nose (twinsen_poly.py, TWINSEN-LOOK-38) a size smaller: a round tip proud of the
            # face and a short soft bridge into the brow (he had none: the snout of the head sections alone)
            np_ = b.P('nose', shade(skin, 0.97), head_w, 80)
            ty_ = my(0.8625)
            sphere(np_, (0, ty_, front(0, ty_) + 0.0012 * sx_), 0.0072 * sx_, 10, 7, (1.0, 0.9, 1.0))
            ya_, yb_ = my(0.8755), my(0.8645)
            tube(np_, (0, ya_, front(0, ya_) - 0.0025 * sx_), (0, yb_, front(0, yb_) + 0.0005 * sx_), 0.0054 * sx_, 0.0068 * sx_, 10, cap=False, squash=0.62)
        ns_ = cp.get('noseS', 1.0) * (0.9 if nk == 'ball' else 1.0)
        ncol = shade(skin, 0.95)
        if nk == 'ball':
            ny_ = my(0.868)
            sphere(b.P('nose', ncol, head_w, 60), (0, ny_, front(0, ny_) + 0.002), 0.02 * sx_ * ns_, 8, 6, (1.0, 0.92, 1.05))
        elif nk == 'long':
            tube(b.P('nose', ncol, head_w, 60), (0, my(0.88), front(0, my(0.88)) - 0.006), (0, my(0.861), front(0, my(0.861)) + 0.017 * ns_), 0.012 * sx_ * ns_, 0.0075 * sx_ * ns_, 7, squash=0.9)
        elif nk == 'button':
            ny_ = my(0.866)
            sphere(b.P('nose', ncol, head_w, 60), (0, ny_, front(0, ny_) + 0.001), 0.0125 * sx_ * ns_, 7, 5, (1.0, 0.9, 1.0))
        if L.get('glasses') and cp.get('glassesRim'):
            # CAST-POLISH-ZEELICH-2 (GLASSES-SELA, as GLASSES-MIRA): flat wire octagons 1.2 cm off the face, standing in the
            # air round the eyes from the side and ¾. Now a round rim (a thin cord) laid on the face round each eye, a bridge
            # over the snout and an arm back along the side of the head; the same dark colour.
            gz_ = 0.025 * sx_ * (L.get('eyeScale') or 1)
            gl_ = b.P('glasses', '#2a2a30', head_w, 60)
            gy_, gx_, gr_ = my(0.896), 0.037 * sx_, gz_ * 1.3
            for sxx in (1, -1):
                loop_ = [(sxx * gx_ + gr_ * math.cos(2 * math.pi * k / 14), gy_ + gr_ * 0.9 * math.sin(2 * math.pi * k / 14)) for k in range(14)]
                cord(gl_, [(x, y, front(x, y) + 0.004) for x, y in loop_], 0.0026, 5, True)
                ox_ = sxx * (gx_ + gr_)
                cord(gl_, [(ox_, gy_, front(ox_, gy_) + 0.002), (ox_ * 1.18, gy_ + 0.004, front(ox_, gy_) - 0.025), (ox_ * 1.22, gy_ + 0.006, Hc[2])], 0.0021, 5, False)
            bx_ = gx_ - gr_
            cord(gl_, [(-bx_, gy_ + 0.003, front(-bx_, gy_) + 0.004), (0, gy_ + 0.005, front(0, gy_ + 0.005) + 0.005), (bx_, gy_ + 0.003, front(bx_, gy_) + 0.004)], 0.0024, 5, False)
        elif L.get('glasses'):   # (CAST-POLISH) round spectacles, a thin dark frame
            gz_ = 0.025 * sx_ * (L.get('eyeScale') or 1)
            glasses_on(b.P('glasses', '#2a2a30', head_w, 30), front, my(0.896), 0.037 * sx_, gz_ * 1.5, w=0.0055)
        # (FACE-MOUTH) the mouth, as his father's (twinsen_poly.py): a short tapered crescent on the lower face on
        # the head bone, a touch smaller and with the corners lifted more (a younger, readier smile)
        # (FACES-HANDS) his talking mouth: its own small mesh drawn open (a pinched lens) and scaled by the game to the
        # same thin line at rest (0.34 x 0.0092 = the 3 mm half-thickness it had), taller while he speaks (rig.js, voice.js)
        # (CAST-POLISH) every Quetch has one: CAST mouthW / mouthLift (+ smile, - turned down) / mouthH / mouthY / lip
        mhh = 0.0092 * cp.get('mouthH', 1.0)
        mp_, mlens, mt_ = mouth_lens(0.0, my(cp.get('mouthY', 0.846)), 0.019 * sx_ * cp.get('mouthW', 1.0), mhh, 0.0065 * cp.get('mouthLift', 1.0), front, 9, 0.004)
        b.mouth(mp_, [(mlens, cp.get('lip', '#6a2a2a'))], rest=0.34, drop=-0.35 * mhh, tilt=mt_)
        top_y, back_z = my(0.95), mz(-0.05)
        style = L.get('hairStyle', 'cap')
        if L.get('cap') and cp.get('capStyle') == 'scarf':
            style = 'none'   # (ORDER-124: the headcloth covers the hair to the nape: none built under it)
        if style not in ('bald', 'none'):   # (CAST-POLISH: a bun sits on hair, not on a bald head)
            # the hair as a shell 6 mm off the skull, covering the back and the crown, its line rising from behind
            # the ears to the top (long hair covers more of the sides)
            cap = b.P('hair', hair, head_w, 180 if aL else 70)   # (ARTHUR-LOOK: shaded smooth, not in facets)
            M_ = 15 if aL else 13
            zcuts = [0.0, 0.03, 0.05, 0.07, 0.085] if style not in ('longtail', 'bun') else [0.02, 0.05, 0.07, 0.09, 0.1]
            off_ = 0.007
            if L.get('hairCuts') or cp.get('hairCuts'):   # (a fuller head of hair: the line further forward over the top, a little thicker; ARTHUR-12)
                zcuts, off_ = L.get('hairCuts') or cp['hairCuts'], (0.017 if aL else 0.012)   # (ARTHUR-LOOK: a fuller head of hair)
            rows = []
            hsecs = list(zip(TW_HEAD[2:], zcuts))
            if aL:   # (ARTHUR-LOOK: a row between each two, so the hair's outline from behind is round, not a hexagon)
                h2 = []
                for ((ya, ha), za), ((yb, hb), zb) in zip(hsecs, hsecs[1:]):
                    h2 += [((ya, ha), za), (((ya + yb) / 2, [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(resample(ha, 25), resample(hb, 25))]), (za + zb) / 2)]
                hsecs = h2 + [hsecs[-1]]
            for (y, half), zc_ in hsecs:
                full = resample(half, 25)
                pts = [(x, z) for x, z in full if z <= zc_]
                arc = list(reversed(pts)) + [(-x, z) for x, z in pts[1:]]
                seg = [math.dist(arc[i], arc[i + 1]) for i in range(len(arc) - 1)]
                tot = sum(seg) or 1
                row = []
                for j in range(M_):
                    d, i = tot * j / (M_ - 1), 0
                    while i < len(seg) - 1 and d > seg[i]:
                        d -= seg[i]; i += 1
                    t = min(1, d / seg[i]) if seg[i] else 0
                    x = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * t; z = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * t
                    r = math.hypot(x, z - 0.06) or 1
                    row.append((x * sx_ + x / r * off_, my(y), mz(z) + (z - 0.06) / r * off_))
                rows.append(row)
            crown_ = (0, my(0.966), mz(0.045)) if (L.get('hairCuts') or cp.get('hairCuts')) else (0, my(0.962), mz(0.03))
            if aL:   # (ARTHUR-LOOK: the crown rounded over: a row two thirds of the way to the top point, lifted, not a flat fan)
                crown_ = (0, my(0.972), mz(0.035))
                last_ = rows[-1]
                rows.append([(x * 0.55, y + (crown_[1] - y) * 0.75, z + (crown_[2] - z) * 0.55) for x, y, z in last_])
            vv = [p for r in rows for p in r]
            ff = [[(j + 1) * M_ + i, (j + 1) * M_ + i + 1, j * M_ + i + 1, j * M_ + i] for j in range(len(rows) - 1) for i in range(M_ - 1)]
            vv.append(crown_)   # (the crown: over the fuller line's top)
            o_ = (len(rows) - 1) * M_
            ff += [[o_ + i + 1, o_ + i, len(vv) - 1] for i in range(M_ - 1)]
            cap.add(vv, ff)
        tails = [k for k in ('tail0', 'tail1', 'tail2') if k in B]
        if style == 'bun' and len(tails) >= 3:
            for i, r in enumerate((0.044 * 2.1, 0.034 * 2.1, 0.025 * 2.1)):
                sphere(b.P('bun%d' % i, hair, tails[i], 180), tuple(B[tails[i]]['p']), r, 9, 6)
        elif style == 'bun':
            for i, (dy, dz, r) in enumerate(((0.012, -0.075, 0.042), (-0.02, -0.105, 0.03))):
                sphere(b.P('bun%d' % i, hair, tails[i] if i < len(tails) else 'head', 180), (0, my(0.95 + dy), mz(-0.03 + dz)), r * sx_, 9, 6)
        elif style in ('tail', 'longtail'):
            # a ponytail tied high at the back of the crown: tapered segments down the back, each on a tail bone
            long = style == 'longtail'
            # (below the head the points follow the body: the nape, then between the shoulder blades)
            backZ = -0.1 * wide + zc(shY)
            if long:
                pts = [(0, my(0.935), Hc[2] - hd_ * 0.72), (0, my(0.905), Hc[2] - hd_ * 1.08), (0, headY + 0.0, Hc[2] - hd_ * 1.1),
                       (0, shY - 0.05, backZ - 0.06), (0, shY - 0.28, backZ - 0.04)]
            else:
                pts = [(0, my(0.95), Hc[2] - hd_ * 0.82), (0, my(0.9), Hc[2] - hd_ * 1.05), (0, headY + 0.04, Hc[2] - hd_ * 1.08), (0, headY - 0.05, Hc[2] - hd_ * 1.0)]
            rad = [0.04, 0.036, 0.03, 0.02, 0.008] if long else [0.034, 0.03, 0.022, 0.01]
            for i in range(len(pts) - 1):
                bone = tails[min(i, len(tails) - 1)] if tails else 'head'
                tube(b.P('tail%d' % i, hair, bone, 75), pts[i], pts[i + 1], rad[i] * sx_, rad[i + 1] * sx_, 10, squash=0.75)
            sphere(b.P('tie', L.get('tie') or L.get('belt') or hair, tails[0] if tails else 'head', 180), pts[0], 0.022 * sx_, 7, 5)
        elif style == 'tuft' and L.get('tuftSwept'):
            # (ARTHUR-12, Arthur at twelve) the fringe swept up off the forehead into a low quiff, three locks combed back
            # from it over the crown, and a short tuft arching back at the crown that answers his father's knot (the
            # small boy's upright spikes are gone)
            tf = b.P('tuft', hair, head_w, 80 if aL else 40)
            nq_, sq_ = ((14, 9), 10) if aL else ((9, 6), 6)   # (ARTHUR-LOOK: the quiff and the locks on more sides, shaded smooth)
            sphere(tf, (0, my(0.948), mz(0.058)), 1.0, nq_[0], nq_[1], (0.05 * sx_, my(0.964) - my(0.948), mz(0.1) - mz(0.058)))
            if aL:
                # (ARTHUR-LOOK: the three flat locks on the top are gone (they stood up as boards); the crown tuft a round lock
                # that rises and arches back, tapering, as his father's knot does, not a folded stub: two round segments, a
                # ball at the bend and at the tip so neither shows a seam)
                k0, k1, k2 = (0, my(0.956), mz(-0.006)), (0, my(0.975), mz(-0.024)), (0, my(0.969), mz(-0.046))
                tube(tf, k0, k1, 0.019 * sx_, 0.015 * sx_, sq_)
                sphere(tf, k1, 0.015 * sx_, 10, 7)
                tube(tf, k1, k2, 0.015 * sx_, 0.007 * sx_, sq_)
                sphere(tf, k2, 0.007 * sx_, 8, 5)
            else:
                if not cp.get('tuftFlat'):   # (ORDER-125, the mayor: his hair combed flat behind the quiff: no locks, no tuft at the crown)
                    for dx in (-0.024, 0.0, 0.024):
                        tube(tf, (dx * sx_, my(0.958), mz(0.05)), (dx * 1.15 * sx_, my(0.963), mz(0.0)), 0.016 * sx_, 0.004, sq_, squash=0.6)
                    tube(tf, (0, my(0.955), mz(-0.012)), (0, my(0.966), mz(-0.03)), 0.017 * sx_, 0.012 * sx_, sq_, squash=0.8)
                    tube(tf, (0, my(0.966), mz(-0.03)), (0, my(0.958), mz(-0.046)), 0.012 * sx_, 0.004, sq_, squash=0.8)
        elif style == 'tuft' and not L.get('hat'):
            # a spiky tuft over the forehead
            tf = b.P('tuft', hair, head_w, 30)
            for dx, dy, dz in ((-0.025, 0.06, 0.05), (0.0, 0.075, 0.035), (0.025, 0.06, 0.05), (0.0, 0.05, 0.08)):
                tube(tf, (dx * sx_, my(0.94), mz(0.0 + dz * 0.4)), (dx * 1.4 * sx_, my(0.94 + dy), mz(dz)), 0.024 * sx_, 0.003, 6)
        elif style == 'pigtails':
            for sxx in (1, -1):
                pg = b.P('pig', hair, head_w, 60)
                tube(pg, (sxx * 0.068 * sx_, my(0.905), mz(-0.02)), (sxx * 0.095 * sx_, my(0.8), mz(-0.035)), 0.026 * sx_, 0.02 * sx_, 7)
                tube(pg, (sxx * 0.095 * sx_, my(0.8), mz(-0.035)), (sxx * 0.09 * sx_, my(0.7), mz(-0.03)), 0.02 * sx_, 0.008 * sx_, 7)
                sphere(b.P('ribbon', L.get('belt') or '#ffffff', head_w, 40), (sxx * 0.07 * sx_, my(0.905), mz(-0.02)), 0.02 * sx_, 6, 4)
        elif style == 'bald' and L.get('hair') and not L.get('crest'):
            # CAST-POLISH: the hair that is left, a horseshoe round the back and sides from ear to ear, a hand wide (it was two
            # balls over the ears that read as ear muffs)
            fr = b.P('hair', hair, head_w, 70)
            M_, rows = 11, []
            for (y, half), zc_, off_ in zip(TW_HEAD[2:5], cp.get('fringeCuts', [0.052, 0.058, 0.048]), (0.009, 0.01, 0.009)):
                full = resample(half, 25)
                pts = [(x, z) for x, z in full if z <= zc_]
                arc = list(reversed(pts)) + [(-x, z) for x, z in pts[1:]]
                seg = [math.dist(arc[i], arc[i + 1]) for i in range(len(arc) - 1)]
                tot = sum(seg) or 1
                row = []
                for j in range(M_):
                    d, i = tot * j / (M_ - 1), 0
                    while i < len(seg) - 1 and d > seg[i]:
                        d -= seg[i]; i += 1
                    t = min(1, d / seg[i]) if seg[i] else 0
                    x = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * t; z = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * t
                    r = math.hypot(x, z - 0.06) or 1
                    row.append((x * sx_ + x / r * off_, my(y), mz(z) + (z - 0.06) / r * off_))
                rows.append(row)
            fr.add([p for r in rows for p in r], [[(j + 1) * M_ + i, (j + 1) * M_ + i + 1, j * M_ + i + 1, j * M_ + i] for j in range(len(rows) - 1) for i in range(M_ - 1)])
            if cp.get('fluff'):
                # G1-ART: an old man's white fringe, not a band: soft tufts along it from ear to ear (bigger over the
                # ears, where it is thickest), the same round lobes as his moustache, so the two read as one white
                y_f, half_f = TW_HEAD[3]
                full = resample(half_f, 25)
                pts = [(x, z) for x, z in full if z <= 0.058]
                arc = pts + [(-x, z) for x, z in reversed(pts[:-1])]   # (+x, round the back, to −x)
                seg = [math.dist(arc[i], arc[i + 1]) for i in range(len(arc) - 1)]
                tot = sum(seg)
                fl = b.P('hairTufts', hair, head_w, 70)
                for k, (tt, dy_, rk) in enumerate(((0.03, -0.018, 1.12), (0.18, -0.008, 0.98), (0.33, 0.01, 0.84), (0.43, -0.006, 0.9), (0.57, 0.008, 0.88),
                                                   (0.67, -0.008, 0.86), (0.82, 0.002, 1.0), (0.97, -0.018, 1.12))):
                    d, i = tot * tt, 0
                    while i < len(seg) - 1 and d > seg[i]:
                        d -= seg[i]; i += 1
                    t = min(1, d / seg[i]) if seg[i] else 0
                    x = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * t; z = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * t
                    r = math.hypot(x, z - 0.06) or 1
                    off = cp['fluff'] * 0.3   # (sunk into the band: the tufts overlap and hug the head)
                    sphere(fl, (x * sx_ + x / r * off, my(y_f + 0.006 + dy_), mz(z) + (z - 0.06) / r * off), cp['fluff'] * rk, 8, 6, (1.0, 0.9, 0.8))   # (over the band's top edge)
        if L.get('helmetQ'):   # Vesk's guards: a round helmet, a violet visor across the eyes
            hq = b.P('helmetQ', L['helmetQ'], head_w, 40)
            sphere(hq, (0, my(0.925), mz(0.055)), 0.088 * sx_, 12, 7, (1.05, 0.85, 1.12))
            disc(hq, (0, my(0.9), mz(0.06)), 0.1 * sx_, 12, 'y', 0.012)
            vz = front(0, my(0.896))
            box(b.P('visor', L.get('visor', '#c070ff'), head_w, 30), -0.07 * sx_, 0.07 * sx_, my(0.882), my(0.91), vz - 0.012, vz + 0.012)
        if L.get('moustache'):
            # (CAST-POLISH) a moustache over the lip, in two drooping lobes that meet under the nose, the mouth below it
            mo_ = b.P('moustache', hair, head_w, 180)
            if cp.get('moustacheSwept'):
                # CAST-POLISH-CITADEL (MOUSTACHE-1): the three balls a side read as a string of beads in the close-ups. Now each
                # side is one soft lobe swept along the same line (from under the nose, out and down to a tapered tip, over the
                # balls' places and sizes), flat against the lip, the two sides overlapping under the nose, still clear of the
                # mouth. The same part, his hair's colour, smooth.
                MO = [(0.003, 0.8685, 0.0125), (0.015, 0.867, 0.0165), (0.029, 0.8605, 0.0145), (0.039, 0.851, 0.0105), (0.045, 0.8425, 0.006), (0.0475, 0.8385, 0.0025)]
                for sxx in (1, -1):
                    cps = [(sxx * x * sx_, my(y), r * sx_) for x, y, r in MO]
                    path = []
                    for i in range(len(cps) - 1):   # (Catmull-Rom through the points, 3 a span)
                        a_, b_, c_, d_ = cps[max(0, i - 1)], cps[i], cps[i + 1], cps[min(len(cps) - 1, i + 2)]
                        for j in range(3):
                            t = j / 3
                            path.append(tuple(0.5 * (2 * b_[q] + (c_[q] - a_[q]) * t + (2 * a_[q] - 5 * b_[q] + 4 * c_[q] - d_[q]) * t * t + (3 * b_[q] - a_[q] - 3 * c_[q] + d_[q]) * t ** 3) for q in range(3)))
                    path.append(cps[-1])
                    rings_ = []
                    for i, (x, y, r) in enumerate(path):
                        pa_, pb_ = path[min(i + 1, len(path) - 1)], path[max(i - 1, 0)]
                        tx, ty = pa_[0] - pb_[0], pa_[1] - pb_[1]
                        tl = math.hypot(tx, ty) or 1
                        ux, uy = -ty / tl, tx / tl
                        if uy < 0:
                            ux, uy = -ux, -uy
                        zc_ = front(x, y) + 0.0035
                        rings_.append([(x + ux * r * math.cos(2 * math.pi * k / 8), y + uy * r * math.cos(2 * math.pi * k / 8), zc_ + r * 0.72 * math.sin(2 * math.pi * k / 8)) for k in range(8)])
                    v_ = [p for rr in rings_ for p in rr]
                    f_ = [[j * 8 + k, j * 8 + (k + 1) % 8, (j + 1) * 8 + (k + 1) % 8, (j + 1) * 8 + k] for j in range(len(rings_) - 1) for k in range(8)]
                    last = len(rings_) - 1
                    for end, j0 in ((path[0], 0), (path[-1], last)):   # (closed at both ends on a point)
                        v_.append((end[0], end[1], front(end[0], end[1]) + 0.0035))
                        ci = len(v_) - 1
                        f_ += [([j0 * 8 + k, j0 * 8 + (k + 1) % 8, ci] if j0 else [j0 * 8 + (k + 1) % 8, j0 * 8 + k, ci]) for k in range(8)]
                    # (outward: the side quads' normals away from the lobe's centre line)
                    q0 = [Vector(v_[i]) for i in f_[0]]
                    c0 = Vector((path[0][0], path[0][1], front(path[0][0], path[0][1]) + 0.0035))
                    if (q0[1] - q0[0]).cross(q0[2] - q0[0]).dot((q0[0] + q0[2]) / 2 - c0) < 0:
                        f_ = [list(reversed(f)) for f in f_]
                    mo_.add(v_, f_, 180)
            else:
                for sxx in (1, -1):
                    for mx_, my_, mr_, msc in ((0.015, 0.867, 0.017, (1.35, 0.62, 0.9)), (0.032, 0.858, 0.0125, (1.2, 0.8, 0.85)), (0.041, 0.848, 0.009, (0.9, 1.2, 0.8))):
                        sphere(mo_, (sxx * mx_ * sx_, my(my_), front(sxx * mx_ * sx_, my(my_)) + 0.006), mr_ * sx_, 7, 5, msc)
        if L.get('crest'):
            cr = b.P('crest', L['crest'], head_w, 30)
            pts = [(0, my(0.9), mz(0.11)), (0, my(0.985), mz(0.06)), (0, my(0.99), mz(-0.02)), (0, my(0.93), mz(-0.06))]
            cr.add([(x - 0.012, y, z) for x, y, z in pts] + [(x + 0.012, y + 0.035, z) for x, y, z in pts],
                   [[i, i + 1, 5 + i, 4 + i] for i in range(3)] + [[4 + i, 5 + i, i + 1, i][::-1] for i in range(3)])
        if L.get('goggles'):
            gg = b.P('goggles', '#c89a48', head_w, 40)
            if cp.get('gogglesGlass'):
                # CAST-POLISH-CITADEL-2 (GOGGLES-NELL): the goggles were two gold drums with flat gold faces, coins on her
                # brow. Now each is a brass cup with a rolled rim round a dark glass lens set into it (a darker shade of the
                # brass), joined over the nose by a short bridge; the strap as before.
                # (CAST-POLISH-UNDERGROUND: CAST gogglesN / gogglesRimN give a cheaper pair, 12 and 6 round as Nell's by default)
                gn_, gs_ = cp.get('gogglesN', 12), cp.get('gogglesRimN', 6)
                gls_ = b.P('goggleGlass', shade('#c89a48', 0.28), head_w, 60)
                for sxx in (1, -1):
                    c = (sxx * 0.03 * sx_, my(0.935), mz(0.11))
                    e_ = (c[0], c[1] + 0.006, c[2] + 0.03)
                    tube(gg, c, e_, 0.020 * sx_, 0.022 * sx_, gn_, cap=False)
                    d_ = Vector(e_) - Vector(c)
                    d_.normalize()
                    u_ = d_.cross(Vector((1, 0, 0))).normalized()
                    w_ = d_.cross(u_).normalized()
                    rim_ = [tuple(Vector(e_) + u_ * (0.0215 * sx_ * math.cos(2 * math.pi * k / gn_)) + w_ * (0.0215 * sx_ * math.sin(2 * math.pi * k / gn_))) for k in range(gn_)]
                    cord(gg, rim_, 0.0035 * sx_, gs_, True)
                    lens_c = Vector(e_) - d_ * 0.004
                    lv = [tuple(lens_c + u_ * (0.019 * sx_ * math.cos(2 * math.pi * k / gn_)) + w_ * (0.019 * sx_ * math.sin(2 * math.pi * k / gn_))) for k in range(gn_)] + [tuple(lens_c + d_ * 0.003)]
                    gls_.add(lv, [[k, (k + 1) % gn_, gn_] for k in range(gn_)], 180)
                cord(gg, [(-0.012 * sx_, my(0.937), mz(0.118) + 0.012), (0, my(0.94), mz(0.122) + 0.014), (0.012 * sx_, my(0.937), mz(0.118) + 0.012)], 0.003 * sx_, 5, False)
            else:
                for sxx in (1, -1):
                    c = (sxx * 0.03 * sx_, my(0.935), mz(0.11))
                    tube(gg, c, (c[0], c[1] + 0.006, c[2] + 0.03), 0.022 * sx_, 0.022 * sx_, 8)
            strip(b.P('strap', '#3a2a20', head_w, 40), [(-0.075 * sx_, my(0.93), mz(0.06)), (0, my(0.94), mz(0.12)), (0.075 * sx_, my(0.93), mz(0.06))], 0.006)
        if L.get('hat') and not L.get('hardhat'):
            # CAST-POLISH: a farmer's wide straw hat: a brim all round, a low rounded crown, a darker band (the tuft stays under it)
            st_ = b.P('hat', L['hat'], head_w, 40)
            disc(st_, (0, my(0.938), mz(0.055)), 0.135 * sx_, 14, 'y', 0.012)
            sphere(st_, (0, my(0.942), mz(0.055)), 0.083 * sx_, 11, 5, (1.0, 0.78, 1.05))
            tube(b.P('hatBand', shade(L['hat'], 0.55), head_w, 30), (0, my(0.944), mz(0.055)), (0, my(0.96), mz(0.055)), 0.086 * sx_, 0.082 * sx_, 12, cap=False)
        if L.get('hardhat'):
            hh_ = b.P('hardhat', L['hardhat'], head_w, 40)
            sphere(hh_, (0, my(0.935), mz(0.06)), 0.085 * sx_, 10, 6, (1.0, 0.75, 1.05))
            disc(hh_, (0, my(0.925), mz(0.08)), 0.1 * sx_, 12, 'y', 0.01)
        if L.get('cap') and not L.get('hardhat') and not L.get('hat'):
            # ORDER-124 (chapters 1-16: two people of one body side by side read as two): soft headwear on a Quetch, laid on
            # the head's own sections a little out from the hair: 'knit' (a knit cap with a turned-up brim), 'flat' (a flat
            # cap with a short peak), 'scarf' (a headcloth over the crown and down the back, knotted behind), 'band' (a
            # cloth band round the hair)
            cs_ = cp.get('capStyle', 'knit')
            ccol_ = L['cap']
            off0_ = 0.012 if (L.get('hairCuts') or cp.get('hairCuts')) else 0.008   # (the hair's own offset)

            def hsec_(t):   # the head's section at fraction t: half-width, front z, back z (world)
                t = min(max(t, TW_HEAD[0][0]), TW_HEAD[-1][0])
                for (ya, ha), (yb, hb) in zip(TW_HEAD, TW_HEAD[1:]):
                    if ya <= t <= yb:
                        u = (t - ya) / (yb - ya)
                        wa, wb = max(p[0] for p in ha), max(p[0] for p in hb)
                        return ((wa + (wb - wa) * u) * sx_, mz(ha[0][1] + (hb[0][1] - ha[0][1]) * u), mz(ha[-1][1] + (hb[-1][1] - ha[-1][1]) * u))

            def hring_(t, o, n=14, y=None, k=1.0, p=0.8):   # a ring round the head at fraction t, o out from its surface
                w_, zf_, zb_ = hsec_(t)
                cz_ = (zf_ + zb_) / 2
                return ring(my(t) if y is None else y, (w_ + o) * k, ((zf_ - cz_) + o) * k, ((zb_ - cz_) - o) * k, n, p, cz=cz_)
            o_ = off0_ + 0.008
            if cs_ in ('knit', 'flat', 'scarf'):
                cp_ = b.P('cap', ccol_, head_w, 88 if cs_ != 'flat' else 45)   # (knit and cloth: smooth; the flat cap's crown a little faceted)
                yt_ = my(0.956)
                if cs_ == 'flat':
                    rr_ = [hring_(0.905, o_ + 0.002), hring_(0.93, o_ + 0.012), hring_(0.948, o_ + 0.02)]
                    rr_ += [hring_(0.956, o_ + 0.016, y=yt_ + 0.004 * sx_, k=0.86), hring_(0.956, o_, y=yt_ + 0.009 * sx_, k=0.5)]
                elif cs_ == 'knit':
                    rr_ = [hring_(t_, o_ + 0.004) for t_ in (0.9, 0.92, 0.94, 0.952)]
                    rr_ += [hring_(0.956, o_, y=yt_ + 0.012 * sx_, k=0.78), hring_(0.956, o_, y=yt_ + 0.02 * sx_, k=0.45)]
                else:   # scarf: the lower edge at the brow in front, down to the nape behind
                    def edge_(t0, t1):
                        return lambda a: my(t0 + (t1 - t0) * (1 - math.cos(a)) / 2)
                    o_ = 0.012   # (no hair under it)
                    rr_ = [hring_(0.9, o_ + 0.004, 12, y=edge_(0.905, 0.835)), hring_(0.9, o_ + 0.006, 12, y=edge_(0.925, 0.875)),
                           hring_(0.94, o_ + 0.008, 12), hring_(0.952, o_ + 0.006, 12)]
                    rr_ += [hring_(0.956, o_, 12, y=yt_ + 0.01 * sx_, k=0.74), hring_(0.956, o_, 12, y=yt_ + 0.016 * sx_, k=0.4)]
                loft(cp_, rr_, cap_top=True)
                if cs_ == 'knit':   # the turned-up brim, a darker roll round the bottom
                    loft(b.P('capBrim', shade(ccol_, 0.82), head_w, 88), [hring_(0.888, o_ + 0.008), hring_(0.9, o_ + 0.012), hring_(0.912, o_ + 0.01)])
                elif cs_ == 'flat':   # a band round the bottom and a short peak over the brow
                    loft(b.P('capBand', shade(ccol_, 0.78), head_w, 45), [hring_(0.9, o_ + 0.003), hring_(0.912, o_ + 0.004)])
                    w_, zf_, zb_ = hsec_(0.905)
                    cz_ = (zf_ + zb_) / 2
                    visor(b.P('capPeak', shade(ccol_, 0.85), head_w, 35), 0, my(0.903), cz_, (zf_ - cz_) + o_, (zf_ - cz_) + o_ + 0.045 * sx_, 0.9, 0.008 * sx_, 0.005, 8, sx=(w_ + o_) / ((zf_ - cz_) + o_))
                else:   # the scarf's knot at the back of the head and its two short tails
                    w_, zf_, zb_ = hsec_(0.87)
                    kz_ = zb_ - o_ - 0.006
                    kn_ = b.P('capKnot', shade(ccol_, 0.9), head_w, 80)
                    sphere(kn_, (0, my(0.872), kz_), 0.016 * sx_, 6, 4, (1.25, 0.9, 0.8), exact=True)
                    for sxx in (1, -1):
                        tube(kn_, (sxx * 0.006 * sx_, my(0.866), kz_ - 0.004), (sxx * 0.026 * sx_, my(0.81), kz_ - 0.014), 0.012 * sx_, 0.006 * sx_, 5, squash=0.4)
            elif cs_ == 'band':
                loft(b.P('capBand', ccol_, head_w, 70), [hring_(0.912, o_ - 0.002), hring_(0.922, o_ + 0.002), hring_(0.932, o_)])
    elif bunny:
        # LBA2's Rabbibunny head: small, drawn out into a long snout (the original's reaches 0.1 of its height in
        # front of the neck), the eyes high on the sides, two long ears standing up in a V
        hp = b.P('head', skin, head_w, 70)
        c = (0, Hc[1] - 0.04, Hc[2] - 0.01)
        sphere(hp, c, hw * 0.78, *(L.get('headN') or (10, 7)), (1.0, 1.0, 1.05))   # (CHARS-175 headN: a bigger head drawn rounder, its facets as deep as before)
        sn = (0, c[1] - hh * 0.22, c[2] + hd_ * 1.25)
        tube(hp, (0, c[1] - hh * 0.05, c[2] + hd_ * 0.35), sn, hw * 0.62, hw * 0.3, 9, squash=0.85)
        sphere(b.P('nose', L.get('noseC') or '#3a2a2a', head_w, 180), (0, sn[1] + 0.006, sn[2] + 0.004), hw * 0.16, 6, 4)
        # the ears (CAST-POLISH: each pair its own: earLen, earSpread, and earBend = (left, right) the angle the tip folds at 60% of
        # the way up, + out to the side / - toward the other ear, so a floppy ear or a kinked one)
        el_, es_, eb_ = cp.get('earLen', 1.0) * (L.get('earK') or 1.0), cp.get('earSpread', 1.0), cp.get('earBend', (0.0, 0.0))   # (CHARS-175 earK: a bigger head keeps its ears' length)
        for sxx, bend in ((1, eb_[0]), (-1, eb_[1])):
            ear, ein = b.P('ear', skin, head_w, 45), b.P('earIn', cp.get('earInCol', '#f4b8c8'), head_w, 45)
            base = (sxx * hw * 0.32, c[1] + hh * 0.55, c[2] - 0.03)
            tip = (sxx * hw * 0.95 * es_, c[1] + hh * (0.55 + 2.15 * el_), c[2] - 0.08)
            v = [tip[i] - base[i] for i in range(3)]
            mid = tuple(base[i] + v[i] * 0.6 for i in range(3))
            rest_ = [v[i] * 0.4 for i in range(3)]
            ca, sa = math.cos(bend), math.sin(bend)   # (the folded part turns about the z axis: out and down)
            tip2 = (mid[0] + rest_[0] * ca + sxx * rest_[1] * sa, mid[1] + (rest_[1] * ca - sxx * rest_[0] * sa), mid[2] + rest_[2] - abs(bend) * 0.02)
            if not os.environ.get('CONNECT_OLD'):
                # (CONNECT-1: the ear's root sunk 2 cm into the skull under where it was: it began 1 cm above it. Only the hidden
                # root moves; the ear's line from 6 cm up, the inner colour and the tip are where they were)
                r_ = hw * 0.78
                dzz = (base[2] - c[2]) / 1.05
                ys_ = c[1] + math.sqrt(max(0.0, r_ * r_ - base[0] ** 2 - dzz * dzz))
                if os.environ.get('EAR136_OLD'):
                    tube(ear, (base[0], ys_ - 0.02, base[2]), (base[0] + v[0] * 0.1, base[1] + v[1] * 0.1, base[2] + v[2] * 0.1), 0.038, 0.042, 7, squash=0.4, cap=False)
                else:
                    # (ORDER-136, FACES-136.md: the root went straight down into the skull while the ear leans, so its flat
                    # section stood across the ear's, its open top poked out 10 % up the ear and the ear's own bottom made
                    # a ledge over it: a jagged grey band at the dialogue camera. Now the root is the ear carried on down
                    # its own line, 3 cm deeper into the skull: its top ring is the ear's bottom ring (the same size,
                    # sides and turn), so the ear runs into the head in one piece; nothing else moves)
                    vl_ = math.sqrt(sum(x * x for x in v)); vu_ = [x / vl_ for x in v]
                    dn_ = max(0.02, (base[1] - (ys_ - 0.02)) / max(0.2, vu_[1])) + 0.03
                    tube(ear, tuple(base[i] - vu_[i] * dn_ for i in range(3)), base, 0.042, 0.042, 7, squash=0.4, cap=False)
            if abs(bend) < 1e-4:
                tube(ear, base, tip, 0.042, 0.022, 7, squash=0.4)
                tube(ein, (base[0], base[1] + 0.06, base[2] + 0.016), (base[0] + v[0] * 0.96, base[1] + v[1] * 0.93, base[2] + v[2] * 0.96 + 0.016 - 0.044 * 0), 0.02, 0.01, 6, squash=0.3)
            else:
                tube(ear, base, mid, 0.042, 0.031, 7, squash=0.4, cap=False)
                tube(ear, mid, tip2, 0.031, 0.021, 7, squash=0.4)
                tube(ein, (base[0], base[1] + 0.06, base[2] + 0.016), (mid[0], mid[1], mid[2] + 0.016), 0.02, 0.015, 6, squash=0.3, cap=False)
                tube(ein, (mid[0], mid[1], mid[2] + 0.016), (mid[0] + (tip2[0] - mid[0]) * 0.9, mid[1] + (tip2[1] - mid[1]) * 0.9, mid[2] + (tip2[2] - mid[2]) * 0.9 + 0.012), 0.015, 0.009, 6, squash=0.3)
        front = lambda x, y: c[2] + hw * 0.82 * math.sqrt(max(0.05, 1 - (x / (hw * 0.78)) ** 2 - ((y - c[1]) / (hw * 0.78)) ** 2))
        eyes_on(front, c[1] + hh * 0.12, hw * 0.42, hw * 0.24 * (L.get('eyeScale') or 1), eyec)
        # CAST-POLISH: the Rabbibunny's face. Brows in the darker fur; a small mouth under the nose on the snout's tip (its own
        # mesh: it talks), a chin below it and two buck teeth, round cheeks where the snout leaves the head.
        esz_ = hw * 0.24 * (L.get('eyeScale') or 1)
        fd_ = L.get('furDark') or shade(skin, 0.7)
        if L.get('brows', True):
            brow_strips(b.P('brows', cp.get('browCol') or fd_, head_w, 30), front, c[1] + hh * 0.12, hw * 0.42, esz_ * 0.66, esz_ * 0.36, cp.get('browS', 1.0), cp.get('browTilt', 0.0), cp.get('browArch', 0.0), 0.004, cp.get('browDrop', 0.0))
        tz_ = sn[2]
        mfront = lambda x, y: tz_ + 0.002 - max(0.0, sn[1] - y) * 0.15
        mhh = hw * 0.07 * cp.get('mouthH', 1.0)
        my_m = sn[1] - hw * 0.17
        mp_, mlens, mt_ = mouth_lens(0.0, my_m, hw * 0.19 * cp.get('mouthW', 1.0), mhh, hw * 0.035 * cp.get('mouthLift', 1.0), mfront, 9, 0.003)
        b.mouth(mp_, [(mlens, cp.get('lip', '#7a3a3a'))], rest=0.34, drop=-0.35 * mhh, tilt=mt_)
        sphere(hp, (0, my_m - hw * 0.14, tz_ - hw * 0.2), hw * 0.2, 7, 5, (1.0, 0.85, 1.0))   # (the chin under the lip)
        if cp.get('teeth', True):
            tb = b.P('teeth', '#f4f0e4', head_w, 30)
            for x0 in (-0.036, 0.004):
                box(tb, x0 * hw, (x0 + 0.032) * hw, my_m - hw * 0.14, my_m - hw * 0.045, tz_ - hw * 0.025, tz_ + hw * 0.003)
        for sxx in (1, -1):
            sphere(hp, (sxx * hw * 0.36, c[1] - hh * 0.3, c[2] + hd_ * 0.5), hw * 0.21 * cp.get('cheekS', 1.0), 7, 5, (1.0, 0.9, 1.0))
        if L.get('glasses') and cp.get('glassesRim'):
            # CAST-POLISH-CITADEL-2 (GLASSES-MIRA): the spectacles were flat wire rings 1.2 cm off the face and wider than
            # the face at their outer sides, so from the side and three-quarter they stood in the air round the eyes like a
            # scribble. Now each is a round rim (a thin cord) laid on the face round the eye, with a bridge over the snout
            # and an arm back toward the ear; the same dark colour.
            gl_ = b.P('glasses', '#2a2a30', head_w, 60)
            gy_, gx_, gr_ = c[1] + hh * 0.12, hw * 0.40, esz_ * 1.38
            for sxx in (1, -1):
                loop_ = [(sxx * gx_ + gr_ * math.cos(2 * math.pi * k / 14), gy_ + gr_ * 0.9 * math.sin(2 * math.pi * k / 14)) for k in range(14)]
                cord(gl_, [(x, y, front(x, y) + 0.004) for x, y in loop_], 0.0028, 5, True)
                ox_ = sxx * (gx_ + gr_)
                cord(gl_, [(ox_, gy_, front(ox_, gy_) + 0.002), (sxx * hw * 0.82, gy_ + 0.004, c[2] + hd_ * 0.15), (sxx * hw * 0.88, gy_ + 0.006, c[2] - hd_ * 0.25)], 0.0022, 5, False)
            bx_ = gx_ - gr_
            cord(gl_, [(-bx_, gy_ + 0.003, front(-bx_, gy_) + 0.004), (0, gy_ + 0.006, front(0, gy_ + 0.006) + 0.006), (bx_, gy_ + 0.003, front(bx_, gy_) + 0.004)], 0.0026, 5, False)
        elif L.get('glasses'):
            glasses_on(b.P('glasses', '#2a2a30', head_w, 30), front, c[1] + hh * 0.12, hw * 0.42, esz_ * 1.7, w=0.007)
        # LBA2's wizards (bodies 111, 123): a long beard hanging from under the snout, a tall pointed hat between the ears
        if L.get('beard'):
            # CAST-POLISH: a beard that hangs from the chin below the mouth (the mouth stays clear: it talks), full at the cheeks,
            # ending in a point; the whiskers a little forked at the end
            bd = b.P('beard', L['beard'], head_w, 60)
            top_ = (0, my_m - hw * 0.12, tz_ - hw * 0.22)
            mid_ = (0, my_m - hw * 1.1, tz_ - hw * 0.1)
            end_ = (0, my_m - hw * 2.5, tz_ - hw * 0.05)
            tube(bd, top_, mid_, hw * 0.46, hw * 0.5, 9, squash=0.55)
            tube(bd, mid_, end_, hw * 0.5, hw * 0.02, 9, squash=0.5)
            for sxx in (1, -1):
                sphere(bd, (sxx * hw * 0.42, my_m + hw * 0.0, c[2] + hd_ * 0.35), hw * 0.26, 7, 5, (0.9, 1.4, 1.0))
                # a lock to each side of the long point, shorter, turned a little out: the beard is three tongues, not one sheet
                tube(bd, (sxx * hw * 0.3, my_m - hw * 0.5, tz_ - hw * 0.05), (sxx * hw * 0.5, my_m - hw * 1.2, tz_ + hw * 0.02), hw * 0.2, hw * 0.14, 7, squash=0.7)
                tube(bd, (sxx * hw * 0.5, my_m - hw * 1.2, tz_ + hw * 0.02), (sxx * hw * 0.36, my_m - hw * 1.85, tz_ + hw * 0.03), hw * 0.14, 0.004, 7, squash=0.7)
        if L.get('hat'):
            # CAST-POLISH: a uniform cap, a dome over the top of the head that the ears come out of, a gold band, a peak
            cap_ = b.P('hat', L['hat'], head_w, 45)
            thr = c[1] + 0.058 * (L.get('headS') or 1.0)   # (CHARS-175: the rim with the head's size, over the eyes as before)
            thr += 0.03 if cp.get('captainCap') else 0.0   # (ORDER-122: the skipper's cap sits higher, its peak over the brows, not on them)
            if cp.get('capFit'):   # (ORDER-124: on a CHARS-175 head (×1.7) the rim fell above the dome's top: the rim at half the dome's height)
                thr = min(thr, c[1] + 0.005 + hw * 0.84 * 0.92 * 0.45)
            sphere(cap_, (0, c[1] + 0.005, c[2] - 0.004), hw * 0.84, 12, 8, (1.0, 0.92, 1.06))
            cap_.f = [f for f in cap_.f if sum(cap_.v[i][1] for i in f) / len(f) > thr]
            r_band = hw * 0.84 * math.sqrt(max(0.05, 1 - ((thr - (c[1] + 0.005)) / (hw * 0.84 * 0.92)) ** 2))
            tube(b.P('hatBand', L.get('tunicTrim') or '#d8b04a', head_w, 30), (0, thr - 0.012, c[2] - 0.004), (0, thr + 0.008, c[2] - 0.004), r_band * 1.02, r_band * 1.0, 14, cap=False)
            if cp.get('peakCurved'):   # (CAST-POLISH-CITADEL-2, PEAK-ODILE: a curved visor from under the band, not a flat plank)
                visor(b.P('hatPeak', shade(L['hat'], 0.7), head_w, 35), 0, thr - 0.002, c[2] - 0.004, r_band * 0.96, r_band * 1.42, 0.95, 0.018, 0.007, 8)
            else:
                box(b.P('hatPeak', shade(L['hat'], 0.7), head_w, 30), -hw * 0.5, hw * 0.5, thr - 0.012, thr + 0.006, c[2] + r_band * 0.95, c[2] + r_band * 1.35, top_front=thr - 0.016)
            if cp.get('captainCap'):
                # ORDER-122 (#68: the ferry captain): a skipper's cap: over the band a crown rising and widening a little to a
                # flat top (the ears come up through it), a dark ribbon round its foot, a small badge on the front
                cz_ = c[2] - 0.004
                tube(b.P('hat', L['hat'], head_w, 40), (0, thr + 0.004, cz_), (0, thr + 0.058, cz_ - 0.006), r_band * 1.03, r_band * 1.2, 14)
                tube(b.P('hatRibbon', shade(L['hat'], 0.6), head_w, 30), (0, thr + 0.006, cz_), (0, thr + 0.02, cz_), r_band * 1.05, r_band * 1.08, 14, cap=False)
                disc(b.P('hatBadge', L.get('tunicTrim') or '#c8a050', head_w, 30), (0, thr + 0.034, cz_ + r_band * 1.13), 0.012, 6, 'z', 0.004)
        if L.get('goggles'):
            # ORDER-93 / P208 (Hesk, the sand-yacht pilot, a Rabbibunny now): his driving goggles pushed up on his brow between
            # the ears, brass cups round dark glass turned up with the head, a leather band round it. Light: 8-sided cups.
            gg = b.P('goggles', '#c89a48', head_w, 40)
            gls_ = b.P('goggleGlass', shade('#c89a48', 0.28), head_w, 60)
            R_, hs3 = hw * 0.78, (1.0, 1.0, 1.05)

            def on_head(th, dy, out=0.0):
                k_ = math.sqrt(max(0.0, 1 - (dy / (R_ * hs3[1])) ** 2))
                p_ = Vector((R_ * k_ * math.sin(th), dy, R_ * hs3[2] * k_ * math.cos(th)))
                n_ = Vector((p_.x / hs3[0] ** 2, p_.y / hs3[1] ** 2, p_.z / hs3[2] ** 2)).normalized()
                return Vector(c) + p_ + n_ * out, n_
            gn_, gr_ = 8, R_ * 0.2
            for sxx in (1, -1):
                base_, n_ = on_head(sxx * 0.36, R_ * 0.5, -0.004)
                e_ = base_ + n_ * 0.03
                tube(gg, tuple(base_), tuple(e_), gr_ * 0.92, gr_, gn_, cap=False)
                u_ = n_.cross(Vector((0, 1, 0))).normalized()
                w_ = n_.cross(u_).normalized()
                lc_ = e_ - n_ * 0.004
                gls_.add([tuple(lc_ + u_ * (gr_ * 0.95 * math.cos(2 * math.pi * k / gn_)) + w_ * (gr_ * 0.95 * math.sin(2 * math.pi * k / gn_))) for k in range(gn_)] + [tuple(lc_ + n_ * 0.003)],
                         [[k, (k + 1) % gn_, gn_] for k in range(gn_)], 180)
            yb_ = c[1] + R_ * 0.5
            rb_ = R_ * math.sqrt(1 - 0.25) * 1.03
            tube(b.P('strap', '#3a2a20', head_w, 40), (0, yb_ - 0.012, c[2]), (0, yb_ + 0.012, c[2]), rb_ * 1.05, rb_ * 1.04, 12, cap=False)
        if L.get('wizHat'):
            # (a pointed hat with a brim and a band; the point folds over a little, as LBA2's wizards')
            wz = b.P('wizHat', L['wizHat'], head_w, 40)
            base_ = (0, c[1] + hh * 0.45, c[2] - 0.01)
            mid_ = (0, c[1] + hh * 1.9, c[2] - 0.02)
            tip_ = (0, c[1] + hh * 3.2, c[2] - 0.12)
            tube(wz, base_, mid_, hw * 0.62, hw * 0.4, 10)
            tube(wz, mid_, tip_, hw * 0.4, 0.004, 10)
            disc(wz, (0, c[1] + hh * 0.5, c[2] - 0.01), hw * 1.05, 14, 'y', 0.012)
            tube(b.P('wizBand', L.get('tunicTrim') or '#d8b04a', head_w, 30), (0, c[1] + hh * 0.5, c[2] - 0.01), (0, c[1] + hh * 0.95, c[2] - 0.012), hw * 0.635, hw * 0.6, 12, cap=False)
    elif grobo:
        # LBA2's Grobo head: as wide as the body and sunk into it (no neck), a long trunk hanging in front of the
        # belly, and great flat ears standing out to either side (the original's reach ±0.5 of its height)
        R = 0.3 * slim
        c = (0, headY - 0.02, 0.1)
        hp = b.P('head', skin, head_w, 70)
        sphere(hp, c, R, 12, 8, (1.0, 0.92, 1.08))
        sphere(hp, (0, c[1] - R * 0.35, c[2] + R * 0.62), R * 0.55, 9, 6, (1.0, 0.85, 0.9))   # (the muzzle the trunk grows from)
        # TRUNK-1 (the user, 5.11: "their trunk doesn't look good"): it was four straight tubes hung rigid from the head, thin
        # (0.1 → 0.05), kinked at each joint, ringed by squashed balls like pipe clamps, hugging the belly to below the belt.
        # Now one smooth tapering tube on the curve grobo_trunk() gives (out from the face, down in front of the belly to the
        # belt, the tip flicked forward and rounded), three faint wrinkles on its top, weighted along its length to the
        # trunk bones characters.js adds (so rig.js swings it as Baldino's)
        tpts = grobo_trunk(headY, hipsY, shY, neckY, bp('kneeL')[1], belly, slim)
        if 'trunk0' in B:
            for k_ in range(3):   # (the skeleton's bones must sit on this curve: characters.js groboTrunk() has the same numbers)
                by_, bz_ = B['trunk%d' % k_]['p'][1], B['trunk%d' % k_]['p'][2]
                if abs(by_ - tpts[k_ + 1][0]) > 0.002 or abs(bz_ - tpts[k_ + 1][1]) > 0.002:
                    print('WARNING', name, 'trunk%d' % k_, 'at', (by_, bz_), 'off the curve', tpts[k_ + 1][:2], '(re-dump the skeleton)')
        tr = b.P('trunk', skin, head_w, 80)
        tarc = trunk_loft(tr, tpts, 10, 0.065, ridges=((0.2, 0.07), (0.28, 0.07), (0.36, 0.06)))
        if 'trunk0' in B:
            tr.weights = trunk_weights(tarc, [tarc((0, B['trunk%d' % k_]['p'][1], B['trunk%d' % k_]['p'][2])) for k_ in range(3)])
        # the ears: great flat flaps, a little pulled forward at the outer edge, drooping to a rounded tip, a thick rim of skin round a
        # shallower dish in the inner colour (CAST-POLISH: the flat discs read as loudspeakers); CAST earTurn / earS
        eturn, eS = cp.get('earTurn', 0.3), cp.get('earS', 1.0)
        # (CAST-POLISH-NAMED-2, EAR-ROOT, the user 11.11: "the ears are in the air": the flap's inner edge stopped ~4 cm off
        # the side of the head, so from above, behind and the Follow camera the ground showed between ear and head. The
        # centre comes in from 1.95 R to 1.72 R and the flap is 10 % wider across, so its inner edge sinks ~3 cm into the
        # head and its outer edge stays within 5 % of where it was. GEAR_OLD=1: as before)
        gear_old = bool(os.environ.get('GEAR_OLD'))
        ecx, ewid = (1.95, 1.0) if gear_old else (1.72, 1.1)
        outline = []
        for k in range(EAR_N):
            t = 2 * math.pi * k / EAR_N
            px = math.cos(t) * R * 0.98 * eS * (1.0 + 0.1 * math.sin(t)) * ewid
            py = math.sin(t) * R * (1.12 if math.sin(t) < 0 else 0.92) * eS
            outline.append((px, py))
        n_ = len(outline)
        for sxx in (1, -1):
            ec = (sxx * R * ecx, c[1] + R * 0.18, c[2] - R * 0.22)
            # (the flap lies in a plane turned about y by eturn: its outer edge forward; u outward, v up, w out of the face)
            pl = lambda u, v, w: (ec[0] + sxx * u * math.cos(eturn), ec[1] + v, ec[2] + w + u * math.sin(eturn))
            flip = (lambda f: f) if sxx > 0 else (lambda f: f[::-1])
            ear = b.P('ear', skin, head_w, 40)
            ear.add([pl(u, v, -0.02) for u, v in outline] + [pl(u, v, 0.02) for u, v in outline],
                    [flip(list(range(n_, 2 * n_))), flip(list(range(n_ - 1, -1, -1)))] + [flip([i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i]) for i in range(n_)])
            b.P('earIn', L.get('earIn') or '#c8a0a8', head_w, 40).add([pl(u * 0.74, v * 0.74 - R * 0.02, 0.0215) for u, v in outline], [flip(list(range(n_)))])
        front = lambda x, y: c[2] + R * 1.08 * math.sqrt(max(0.05, 1 - (x / R) ** 2 - ((y - c[1]) / (R * 0.92)) ** 2))
        es_ = R * 0.15 * cp.get('eyeS', 1.0) * (L.get('eyeS') or 1.0)   # (CHARS-175 eyeS: a Grobo's bigger, friendlier eyes)
        eyes_on(front, c[1] + R * 0.3, R * 0.36, es_, eyec, calm=G120)
        # CAST-POLISH: heavy brows (a Grobo's are a ridge of its skin, darker), a wide mouth on the muzzle that flanks the trunk
        # (its own mesh: it talks); (the trunk's rounded tip and wrinkles are trunk_loft's since TRUNK-1)
        if L.get('brows', True):
            # (CAST-POLISH-NAMED-2, BROW-RIDGE: every Grobo's brows a rounded ridge, not a flat strip; GBROW_OLD=1 builds the strips)
            if os.environ.get('GBROW_OLD'):
                brow_strips(b.P('brows', cp.get('browCol') or shade(skin, 0.6), head_w, 30), front, c[1] + R * 0.3, R * 0.36, es_ * 0.66, es_ * 0.36, cp.get('browS', 1.7), cp.get('browTilt', 0.0), cp.get('browArch', 0.0), 0.006)
            else:
                brow_ridge(b.P('brows', cp.get('browCol') or shade(skin, 0.6), head_w, 55), front, c[1] + R * 0.3 + es_ * (1 - 1 / (L.get('eyeS') or 1.0)) * 0.4, R * 0.36, es_ * 0.66, es_ * 0.36, cp.get('browS', 1.7) * (L.get('browK') or 1.0), cp.get('browTilt', 0.0) * (0.5 if G120 else 1), cp.get('browArch', 0.0) * (0.5 if G120 else 1), 0.0, drop=es_ * 0.22 if G120 else 0.0)   # (ORDER-120: relaxed, lower, less arched)
        mc_ = (0, c[1] - R * 0.35, c[2] + R * 0.62)
        mfront = lambda x, y: mc_[2] + R * 0.55 * 0.9 * math.sqrt(max(0.02, 1 - (x / (R * 0.55)) ** 2 - ((y - mc_[1]) / (R * 0.55 * 0.85)) ** 2))
        mhh = R * 0.08 * cp.get('mouthH', 1.0)
        # (the trunk hangs over the middle of it: the mouth is a pair of smiles either side of its root, one mesh that opens together)
        gcy = c[1] - R * 0.16
        lens_ = []
        for sxx in (1, -1):
            mp_, ml_, mt_ = mouth_lens(sxx * R * 0.42 * cp.get('mouthW', 1.0), gcy, R * 0.2, mhh, R * 0.07 * cp.get('mouthLift', 1.0), front, 9, 0.004)
            lens_.append(ml_)
        b.mouth((0.0, gcy, mp_[2]), [(lens_[0], cp.get('lip', '#5a2a30')), (lens_[1], cp.get('lip', '#5a2a30'))], rest=0.34, drop=-0.35 * mhh, tilt=mt_)
        if L.get('hat'):
            hs_ = cp.get('hatStyle', 'brim')
            ht = b.P('hat', L['hat'], head_w, 40)
            if hs_ == 'flatcap':
                # a flat cap: a low squashed crown pulled over the brow, a short peak at the front
                sphere(ht, (0, c[1] + R * 0.78, c[2] + R * 0.02), R * 0.86, 12, 6, (1.0, 0.36, 1.0))
                if cp.get('peakCurved'):   # (CAST-POLISH-CITADEL-2, PEAK-BRAM: a short curved peak tucked under the crown's front)
                    visor(b.P('hatPeak', shade(L['hat'], 0.8), head_w, 35), 0, c[1] + R * 0.84, c[2] + R * 0.02, R * 0.74, R * 1.2, 0.95, R * 0.15, R * 0.05, 8)
                else:
                    box(b.P('hatPeak', shade(L['hat'], 0.8), head_w, 30), -R * 0.5, R * 0.5, c[1] + R * 0.8, c[1] + R * 0.86, c[2] + R * 0.78, c[2] + R * 1.18, top_front=c[1] + R * 0.78)
            elif hs_ == 'straw':
                # a wide straw hat: a brim round the head, a rounded crown, a band
                disc(ht, (0, c[1] + R * 0.8, c[2]), R * 1.35, 14, 'y', 0.012)
                sphere(ht, (0, c[1] + R * 0.82, c[2]), R * 0.62, 10, 5, (1.0, 0.8, 1.0))
                tube(b.P('hatBand', shade(L['hat'], 0.55), head_w, 30), (0, c[1] + R * 0.84, c[2]), (0, c[1] + R * 0.99, c[2]), R * 0.64, R * 0.6, 12, cap=False)
            elif hs_ == 'fur':
                # a fur hat: a deep rounded crown, a thick roll round it, a flap hanging at each side
                sphere(ht, (0, c[1] + R * 0.84, c[2]), R * 0.66, 10, 6, (1.0, 0.85, 1.0))
                tube(b.P('hatRoll', shade(L['hat'], 1.18), head_w, 90), (0, c[1] + R * 0.76, c[2]), (0, c[1] + R * 0.98, c[2]), R * 0.72, R * 0.7, 12, cap=False)
                if os.environ.get('HATFLAP_OLD'):
                    for sxx in (1, -1):
                        tube(b.P('hatRoll', shade(L['hat'], 1.18), head_w, 90), (sxx * R * 0.7, c[1] + R * 0.7, c[2] - R * 0.05), (sxx * R * 0.8, c[1] + R * 0.1, c[2] - R * 0.05), R * 0.2, R * 0.15, 7, squash=0.7)
                else:
                    # (CAST-POLISH-NAMED-2, HAT-FLAPS: the side flaps were two tapering tubes standing out from under the roll and read
                    # as little horns beside the head; now they are tied up over the crown, as a mountain fur hat's are on a fine day:
                    # from the top of the roll each a thick rounded tab of the roll's fur lying up the dome toward the top, flat on
                    # it, the two tips nearly meeting. HATFLAP_OLD=1: as before)
                    for sxx in (1, -1):
                        hug_tab(b.P('hatRoll', shade(L['hat'], 1.18), head_w, 90), (0, c[1] + R * 0.84, c[2]), R * 0.66, (1.0, 0.85, 1.0),
                                sxx * math.pi * 0.5, 0.55, c[1] + R * 0.97, c[1] + R * 1.36, 0.003, 0.022, 6, 6)
            elif hs_ == 'kerchief':
                # ORDER-144 (a Grobo market woman): a headscarf over the crown between the ears, down to the nape, its two
                # ends knotted at the back of the head
                sphere(ht, (0, c[1] + R * 0.6, c[2] - R * 0.06), R * 0.84, 12, 6, (1.0, 0.74, 1.06))
                kn_ = b.P('hatRoll', shade(L['hat'], 0.85), head_w, 40)
                sphere(kn_, (0, c[1] + R * 0.34, c[2] - R * 0.86), R * 0.13, 7, 5)
                for sxx in (1, -1):
                    tube(kn_, (sxx * R * 0.04, c[1] + R * 0.3, c[2] - R * 0.9), (sxx * R * 0.16, c[1] + R * 0.02, c[2] - R * 0.86), R * 0.08, R * 0.04, 5)
            elif hs_ == 'bobble':
                # a knitted cap pulled down over the brow with a bobble on top
                sphere(ht, (0, c[1] + R * 0.7, c[2] + R * 0.02), R * 0.78, 10, 6, (1.0, 0.8, 1.0))
                sphere(b.P('hatBobble', shade(L['hat'], 1.5), head_w, 90), (0, c[1] + R * 1.28, c[2]), R * 0.2, 7, 5)
                tube(b.P('hatRoll', shade(L['hat'], 0.8), head_w, 30), (0, c[1] + R * 0.58, c[2] + R * 0.02), (0, c[1] + R * 0.7, c[2] + R * 0.02), R * 0.8, R * 0.79, 12, cap=False)
            else:
                tube(ht, (0, c[1] + R * 0.78, c[2]), (0, c[1] + R * 1.25, c[2]), R * 0.55, R * 0.5, 10)
                disc(ht, (0, c[1] + R * 0.8, c[2]), R * 0.95, 12, 'y', 0.015)
                tube(b.P('hatBand', shade(L['hat'], 0.6), head_w, 30), (0, c[1] + R * 0.8, c[2]), (0, c[1] + R * 0.9, c[2]), R * 0.57, R * 0.56, 12, cap=False)
        if L.get('goggles') and cp.get('gogglesUp'):
            # CAST-POLISH-NAMED (GOGGLES-HESK): his driving goggles were two flat gold drums facing forward off his brow, and
            # the "strap round the head" a stick between them poking out at the sides. Now they sit pushed up on the dome of
            # his head, turned up with it: brass cups with a rolled rim round dark glass (a darker shade of the brass, Nell's),
            # a bridge between them, and a leather band from the cups' outer sides round the back of his head.
            gg = b.P('goggles', '#c89a48', head_w, 40)
            gls_ = b.P('goggleGlass', shade('#c89a48', 0.28), head_w, 60)
            hs3 = (1.0, 0.92, 1.08)
            def on_head(th, dy, out=0.0):
                """the point of the head's ellipsoid at height dy (from its centre) and angle th round from the front, `out` off it"""
                k_ = math.sqrt(max(0.0, 1 - (dy / (R * hs3[1])) ** 2))
                p_ = Vector((R * k_ * math.sin(th), dy, R * hs3[2] * k_ * math.cos(th)))
                n_ = Vector((p_.x / hs3[0] ** 2, p_.y / hs3[1] ** 2, p_.z / hs3[2] ** 2)).normalized()
                return Vector(c) + p_ + n_ * out, n_
            gn_, gr_ = 10, R * 0.15
            inner_ = []
            for sxx in (1, -1):
                th_ = sxx * math.atan2(R * 0.3, R * 0.8)
                base_, n_ = on_head(th_, R * 0.6, -0.004)
                e_ = base_ + n_ * 0.034
                tube(gg, tuple(base_), tuple(e_), gr_ * 0.92, gr_, gn_, cap=False)
                u_ = n_.cross(Vector((0, 1, 0)) if abs(n_.y) < 0.9 else Vector((1, 0, 0))).normalized()
                w_ = n_.cross(u_).normalized()
                cord(gg, [tuple(e_ + u_ * (gr_ * 1.02 * math.cos(2 * math.pi * k / gn_)) + w_ * (gr_ * 1.02 * math.sin(2 * math.pi * k / gn_))) for k in range(gn_)], R * 0.022, 5, True)
                lc_ = e_ - n_ * 0.005
                gls_.add([tuple(lc_ + u_ * (gr_ * 0.95 * math.cos(2 * math.pi * k / gn_)) + w_ * (gr_ * 0.95 * math.sin(2 * math.pi * k / gn_))) for k in range(gn_)] + [tuple(lc_ + n_ * 0.003)],
                         [[k, (k + 1) % gn_, gn_] for k in range(gn_)], 180)
                inner_.append(e_ - n_ * 0.012 - Vector((sxx * gr_, 0, 0)))
            cord(gg, [tuple(inner_[0]), tuple((inner_[0] + inner_[1]) / 2 + Vector((0, 0.006, 0.006))), tuple(inner_[1])], R * 0.02, 5, False)   # (the bridge)
            # the band: from one cup's outer side round the back of the head to the other's, rising to the cups in front
            st_ = b.P('strap', '#3a2a20', head_w, 40)
            th0, NS = math.atan2(R * 0.3, R * 0.8) + 0.12, 18
            rows_ = []
            for j_, (dyy, oo) in enumerate(((-0.012, -0.003), (-0.012, 0.009), (0.012, 0.009), (0.012, -0.003))):
                row_ = []
                for i_ in range(NS + 1):
                    th_ = th0 + (2 * math.pi - 2 * th0) * i_ / NS
                    dy_ = R * (0.43 + 0.17 * math.cos(th_)) + dyy
                    row_.append(tuple(on_head(th_, dy_, oo)[0]))
                rows_.append(row_)
            m_ = NS + 1
            st_.add([p for r_ in rows_ for p in r_], [[j * m_ + i, j * m_ + i + 1, (j + 1) * m_ + i + 1, (j + 1) * m_ + i] for j in range(3) for i in range(NS)])
            for fi_, f_ in enumerate(st_.f):   # (wound to face out of the band: its outside out, its edges up and down)
                i_ = fi_ % NS
                bc_ = sum((Vector(rows_[j][i]) for j in range(4) for i in (i_, i_ + 1)), Vector()) / 8
                a_, b_, c_ = (Vector(st_.v[i]) for i in f_[:3])
                fc_ = sum((Vector(st_.v[i]) for i in f_), Vector()) / len(f_) - bc_
                if (b_ - a_).cross(c_ - a_).dot(fc_) < 0:
                    f_.reverse()
        elif L.get('goggles'):   # (Hesk: goggles pushed up on his brow, a strap round the head)
            gg = b.P('goggles', '#c89a48', head_w, 40)
            for sxx in (1, -1):
                disc(gg, (sxx * R * 0.3, c[1] + R * 0.62, c[2] + R * 0.8), R * 0.15, 10, 'z', R * 0.09)
            tube(b.P('strap', '#3a2a20', head_w, 40), (-R * 0.5, c[1] + R * 0.62, c[2] + R * 0.74), (R * 0.5, c[1] + R * 0.62, c[2] + R * 0.74), R * 0.03, R * 0.03, 6)
        if L.get('helmet'):
            hm = b.P('helmet', L['helmet'], head_w, 45)
            # (CAST-POLISH: the dome stops above the mouth, the dark visor across the eyes, the face's lower half and its smile show)
            sphere(hm, (0, c[1] + R * 0.22, c[2] - 0.01), R * 1.06, 12, 7, (1.0, 0.8, 1.1), exact=True)   # (its cut edge sits over the visor and rim as drawn)
            hm.f = [f for f in hm.f if sum(hm.v[i][1] for i in f) / len(f) > c[1] + R * 0.08]
            rim_r = R * 1.06 * math.sqrt(max(0.05, 1 - ((R * 0.08 - R * 0.22) / (R * 1.06 * 0.8)) ** 2))
            tube(b.P('helmRim', cp.get('trim') or '#c8a050', head_w, 30), (0, c[1] + R * 0.06, c[2] - 0.01), (0, c[1] + R * 0.14, c[2] - 0.01), rim_r * 1.0, rim_r * 1.0, 14, cap=False)
            if cp.get('visorCurved'):
                # CAST-POLISH-CITADEL-3 (VISOR-GUARD): the visor was a flat box across the eyes; its square corners stood off
                # the round helmet and, with the trunk in front of its middle, it read as two black bricks. Now it is a band
                # of the helmet's own curve round the front (116 degrees), 1-1.6 cm proud of it, the same dark glass.
                vz_ = b.P('visor', '#1a2830', head_w, 40)
                n_, a_ = 12, math.radians(58)
                rows_ = []
                for y_, out_ in ((c[1] + R * 0.15, 0.012), (c[1] + R * 0.31, 0.016), (c[1] + R * 0.46, 0.010)):
                    k_ = math.sqrt(max(0.05, 1 - ((y_ - (c[1] + R * 0.22)) / (R * 1.06 * 0.8)) ** 2))   # (the helmet's section there)
                    ex_, ez_ = R * 1.06 * k_, R * 1.06 * 1.1 * k_
                    for dd_ in (out_, -0.006):
                        rows_.append([(math.sin(-a_ + 2 * a_ * i / n_) * (ex_ + dd_), y_, c[2] - 0.01 + math.cos(-a_ + 2 * a_ * i / n_) * (ez_ + dd_)) for i in range(n_ + 1)])
                outer, inner = rows_[0::2], rows_[1::2]
                m_ = n_ + 1
                v_ = [q for r_ in outer for q in r_] + [q for r_ in inner for q in r_]
                I = 3 * m_
                f_ = [[j * m_ + i, j * m_ + i + 1, (j + 1) * m_ + i + 1, (j + 1) * m_ + i] for j in range(2) for i in range(n_)]
                f_ += [[I + (j + 1) * m_ + i, I + (j + 1) * m_ + i + 1, I + j * m_ + i + 1, I + j * m_ + i] for j in range(2) for i in range(n_)]
                f_ += [[i + 1, i, I + i, I + i + 1] for i in range(n_)] + [[2 * m_ + i, 2 * m_ + i + 1, I + 2 * m_ + i + 1, I + 2 * m_ + i] for i in range(n_)]
                f_ += [[j * m_, (j + 1) * m_, I + (j + 1) * m_, I + j * m_] for j in range(2)] + [[(j + 1) * m_ + n_, j * m_ + n_, I + j * m_ + n_, I + (j + 1) * m_ + n_] for j in range(2)]
                vz_.add(v_, f_)
            else:
                box(b.P('visor', '#1a2830', head_w, 30), -R * 0.66, R * 0.66, c[1] + R * 0.14, c[1] + R * 0.46, c[2] + R * 0.8, c[2] + R * 1.04)
    else:  # esmer: a tall egg head, small pointed ears, a ridge over the crown
        hp = b.P('head', skin, head_w, 80)
        c = (0, Hc[1] + hh * 0.15, Hc[2])
        sphere(hp, c, hw * 0.95, 10, 8, (1.0, 1.45, 1.0))
        sphere(hp, (0, c[1] - hh * 0.55, c[2] + hd_ * 0.45), hw * 0.62, 8, 6, (1.0, 0.7, 0.9))
        for sxx in (1, -1):
            tube(b.P('ear', skin, head_w, 40), (sxx * hw * 0.85, c[1] - hh * 0.05, c[2] - 0.01), (sxx * hw * 1.55, c[1] + hh * 0.2, c[2] - 0.06), 0.04, 0.008, 6, squash=0.4)
        rg = b.P('ridge', L.get('ridge', '#3e7a62'), head_w, 30)
        pts = [(0, c[1] + hh * 0.9, c[2] + hd_ * 0.55), (0, c[1] + hh * 1.45, c[2] + hd_ * 0.1), (0, c[1] + hh * 1.25, c[2] - hd_ * 0.6), (0, c[1] + hh * 0.6, c[2] - hd_ * 0.98)]
        rg.add([(x - 0.012, y, z) for x, y, z in pts] + [(x, y + 0.03, z + (0.02 if i < 2 else -0.02)) for i, (x, y, z) in enumerate(pts)],
               [[i, i + 1, 5 + i, 4 + i] for i in range(3)] + [[i + 1, i, 4 + i, 5 + i] for i in range(3)])
        front = lambda x, y: c[2] + hd_ * math.sqrt(max(0.05, 1 - (x / (hw * 0.95)) ** 2 - ((y - c[1]) / (hh * 1.45)) ** 2))
        eyes_on(front, c[1] - hh * 0.05, hw * 0.38, hw * 0.22, eyec, '#f4f0d8')
        if L.get('hat'):
            ht = b.P('hat', L['hat'], head_w, 40)
            disc(ht, (0, c[1] + hh * 0.75, c[2]), hw * 1.5, 12, 'y', 0.015)
            tube(ht, (0, c[1] + hh * 0.75, c[2]), (0, c[1] + hh * 1.1, c[2]), hw * 0.7, hw * 0.55, 10)

    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


# LBA2's Zoé, from the original model's horizontal sections (fractions of her height ZH; arms excluded):
# (y, half-width, front, back). Narrow shoulders (±0.107), a slim waist, wide hips (±0.134) and a full front,
# trousers tapering from the hips to the ankle (the full front softened to 0.12: at 0.143 it reads as a belly in our lighting), long pointed shoes, a narrow head (±0.053) set back on the neck.
ZOE_BODY = [
    (0.404, 0.132, 0.118, -0.107), (0.428, 0.134, 0.122, -0.107), (0.452, 0.127, 0.127, -0.107), (0.476, 0.119, 0.131, -0.107),
    (0.500, 0.111, 0.118, -0.107), (0.524, 0.103, 0.115, -0.103), (0.548, 0.095, 0.11, -0.096), (0.572, 0.087, 0.104, -0.090),
    (0.596, 0.078, 0.096, -0.087), (0.620, 0.072, 0.086, -0.086), (0.644, 0.077, 0.072, -0.086), (0.668, 0.089, 0.073, -0.088),
    (0.692, 0.103, 0.078, -0.089), (0.716, 0.107, 0.069, -0.091), (0.740, 0.107, 0.044, -0.090), (0.764, 0.103, 0.024, -0.088),
    (0.788, 0.094, 0.010, -0.081), (0.812, 0.072, 0.0, -0.064), (0.824, 0.03, -0.004, -0.05),
]
# each trouser leg: (y, centre x, radius across, front, back)
ZOE_LEG = [(0.44, 0.06, 0.066, 0.11, -0.1), (0.404, 0.066, 0.066, 0.112, -0.1), (0.308, 0.065, 0.059, 0.095, -0.09), (0.212, 0.064, 0.052, 0.078, -0.077),
           (0.116, 0.065, 0.045, 0.05, -0.065), (0.05, 0.065, 0.039, 0.044, -0.056)]
ZOE_BUN = ((1.0, -0.135, 0.052), (0.973, -0.188, 0.037), (0.936, -0.204, 0.026))


def build_zoe(name):
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    ZH = 1.95  # her height to the crown, matched to the game skeleton (hips 0.95, shoulders 1.47, neck 1.56)
    red, skin, hair, shoes = L.get('tunic', '#c62c2c'), L.get('skin', '#efc39a'), L.get('hair', '#ecd79a'), L.get('shoes', '#4c9a46')
    b = Builder(name, B)
    N = 20
    # ---- the body: one loft of the measured sections; faces inside the V neckline (front and back) are skin
    def w_body(p):
        x, y, z = p
        hips = 1 - smooth(0.5 * ZH, 0.58 * ZH, y)
        arm = smooth(0.08 * ZH, 0.11 * ZH, abs(x)) * smooth(0.72 * ZH, 0.78 * ZH, y)
        s_ = 'L' if x > 0 else 'R'
        w = {'hips': hips * (1 - arm), 'torso': (1 - hips) * (1 - arm)}
        if arm > 0: w['sh' + s_] = arm
        return {k: v for k, v in w.items() if v > 0}
    # the dress up to the shoulder line; above it bare shoulders and the neck's base (skin, a hair smaller)
    dress = b.P('dress', red, w_body, 50)
    # (its top ring tucked under the shoulders' skin, so no red line shows across the neckline)
    loft(dress, [ring(y * ZH, hw * ZH * k, zf * ZH * k, zb * ZH * k, N, 0.72) for y, hw, zf, zb in ZOE_BODY if y <= 0.79 for k in [0.94 if y > 0.78 else 1.0]])
    loft(b.P('shoulders', skin, w_body, 50), [ring(y * ZH, hw * ZH * 0.975, zf * ZH - 0.004, zb * ZH + 0.004, N, 0.72) for y, hw, zf, zb in ZOE_BODY if y >= 0.71], cap_top=True)
    sec = lambda y: next((a[1] + (c[1] - a[1]) * (y - a[0]) / (c[0] - a[0])) for a, c in zip(ZOE_BODY, ZOE_BODY[1:]) if a[0] <= y <= c[0])
    # the V neckline, front and back: a skin panel laid on the dress (ray-cast onto its surface), its edges straight
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([Vector(v) for v in dress.v], dress.f)
    bare = b.P('neckline', skin, w_body, 60)
    for side_, vy in ((1, 0.672), (-1, 0.665)):   # (the V reaches the bust in front, nearly as low at the back)
        rows, M = 10, 13
        top = 0.787
        grid = []
        for j in range(rows):
            y = vy + (top - vy) * j / (rows - 1)
            xv = min((y - vy) / 0.75, sec(y) * (0.8 if j < rows - 1 else 0.72)) if j else 0.0   # (the dress's edge at the shoulders: the straps)
            row = []
            for i in range(M):
                x = -xv + 2 * xv * i / (M - 1)
                hit = tree.ray_cast(Vector((x * ZH, y * ZH, side_ * 1.0)), Vector((0, 0, -side_)))
                z = hit[0].z if hit[0] is not None else (row[-1][2] - side_ * 0.004 if row else 0.0)
                row.append((x * ZH, y * ZH, z + side_ * 0.007))
            grid.append(row)
        vv = [p for r in grid for p in r]
        ff = [[j * M + i, j * M + i + 1, (j + 1) * M + i + 1, (j + 1) * M + i][::side_] for j in range(rows - 1) for i in range(M - 1)]
        bare.add(vv, ff)
    # ---- the trouser legs (each follows its thigh, then its shin) and the long pointed shoes
    for s_, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s_), bp('knee' + s_), bp('foot' + s_)
        def w_leg(p, s_=s_, kn=kn):
            y = p[1]
            top = smooth(0.47 * ZH, 0.4 * ZH, y)          # (the top of the leg blends into the hips)
            knee = smooth(kn[1] + 0.06, kn[1] - 0.06, y)
            return {k: v for k, v in (('hips', 1 - top), ('hip' + s_, top * (1 - knee)), ('knee' + s_, top * knee)) if v > 0}
        leg = b.P('leg' + s_, red, w_leg, 50)
        loft(leg, [ring(y * ZH, r * ZH, zf * ZH, zb * ZH, 10, 0.8, cx=sx * max(hp[0], cx * ZH * 0.8)) for y, cx, r, zf, zb in reversed(ZOE_LEG)], cap_bottom=True)
        sh = b.P('shoe' + s_, shoes, 'foot' + s_, 40)
        x0 = sx * max(hp[0], 0.065 * ZH * 0.8)
        secs = [(-0.054, 0.03, 0.05), (-0.02, 0.036, 0.06), (0.03, 0.036, 0.05), (0.07, 0.026, 0.032), (0.105, 0.008, 0.012)]
        rings_ = [[(x0 + hw * ZH * math.cos(2 * math.pi * k / 8), 0.004 + h * ZH * 0.5 * (1 + math.sin(2 * math.pi * k / 8)), z * ZH) for k in range(8)] for z, hw, h in secs]
        vv = [p for r in rings_ for p in r]
        ff = [[j * 8 + i, j * 8 + (i + 1) % 8, (j + 1) * 8 + (i + 1) % 8, (j + 1) * 8 + i] for j in range(len(rings_) - 1) for i in range(8)]
        vv.append(tuple(sum(p[k] for p in rings_[0]) / 8 for k in range(3)))
        ff += [[(i + 1) % 8, i, len(vv) - 1] for i in range(8)]
        sh.add(vv, ff)
    # ---- bare thin arms and small hands
    for s_, sx in (('L', 1), ('R', -1)):
        shp, el, hd = bp('sh' + s_), bp('el' + s_), bp('hand' + s_)
        up = b.P('upper' + s_, skin, lambda p, s_=s_, e=el[1]: {'sh' + s_: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s_: smooth(e + 0.05, e - 0.03, p[1])}, 50)
        tube(up, (shp[0] - sx * 0.025, shp[1] + 0.02, shp[2] - 0.02), el, 0.03, 0.025, 8)
        wrist = lerp(el, hd, 0.86)
        tube(b.P('fore' + s_, skin, 'el' + s_, 50), el, wrist, 0.025, 0.019, 8)
        sphere(b.P('hand' + s_, skin, 'hand' + s_, 60), lerp(el, hd, 0.97), 0.03, 8, 6, (0.8, 1.15, 1.0))
    # ---- neck and head: Twinsen's head sections, narrowed to hers and set on her neck
    neckY, headY = bp('neck')[1], bp('head')[1]
    tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.04, p[1]), 'head': smooth(headY - 0.02, headY + 0.04, p[1])}, 60),
         (0, neckY - 0.06, -0.035), (0, 0.87 * ZH, -0.03), 0.04, 0.037, 8)
    sx_ = 0.053 / 0.077
    my = lambda y: (0.849 + (y - TW_Y0) / (TW_Y1 - TW_Y0) * (0.994 - 0.849)) * ZH
    mz = lambda z: (-0.106 + (z - TW_Z0) / (TW_Z1 - TW_Z0) * 0.17) * ZH
    FINE = []
    for (ya, ha), (yb, hb) in zip(TW_HEAD, TW_HEAD[1:]):
        ra_, rb_ = resample(ha, 25), resample(hb, 25)
        FINE += [(ya, ha), ((ya + yb) / 2, [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in zip(ra_, rb_)])]
    FINE.append(TW_HEAD[-1])
    rr = []
    for y, half in FINE:
        h = resample(half, 11)
        rr.append([(x * sx_ * ZH, my(y), mz(z)) for x, z in h] + [(-x * sx_ * ZH, my(y), mz(z)) for x, z in reversed(h[1:-1])])
    hp_ = b.P('head', skin, 'head', 80)
    loft(hp_, rr)
    n_, o_ = len(rr[0]), len(hp_.v)
    hp_.add([(0, my(0.799), mz(0.095)), (0, my(0.956), mz(0.035))], [])
    hp_.f += [[(i + 1) % n_, i, o_] for i in range(n_)] + [[(len(rr) - 1) * n_ + i, (len(rr) - 1) * n_ + (i + 1) % n_, o_ + 1] for i in range(n_)]
    def front(x, y):
        yy = TW_Y0 + (y / ZH - 0.849) / (0.994 - 0.849) * (TW_Y1 - TW_Y0)
        for (ya, ha), (yb, hb) in zip(TW_HEAD, TW_HEAD[1:]):
            if ya <= yy <= yb:
                t = (yy - ya) / (yb - ya)
                def fz(hx):
                    pts = resample(hx, 25)
                    for (xa, za), (xb, zb) in zip(pts, pts[1:]):
                        if xa <= abs(x) / (sx_ * ZH) <= xb:
                            u = (abs(x) / (sx_ * ZH) - xa) / (xb - xa) if xb > xa else 0
                            return mz(za + (zb - za) * u)
                    return mz(pts[0][1])
                return fz(ha) + (fz(hb) - fz(ha)) * t
        return mz(0.1)
    # small almond eyes (white, a green iris) and red lips, as on the original
    ey, ex = my(0.896), 0.037 * sx_ * ZH
    for sxx in (1, -1):
        cx = sxx * ex
        on = lambda dx, dy, lift=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
        ts = [2 * math.pi * k / 10 for k in range(10)]
        w, h = 0.021, 0.0085
        b.eye(on(0, 0), [([on(w * math.cos(t), h * math.sin(t) + sxx * h * 0.25 * math.cos(t)) for t in ts], '#ecebf2'),
                         ([on(-sxx * 0.002 + 0.0075 * math.cos(t), 0.0075 * math.sin(t), 0.0012) for t in ts], '#3f7a4a'),
                         ([on(-sxx * 0.002 + 0.0032 * math.cos(t), 0.0032 * math.sin(t), 0.0022) for t in ts], '#141820')])
    ly = my(0.834)
    lips = b.P('lips', '#a31a1e', 'head', 30)
    lp = [(-0.024, 0.0), (-0.01, 0.006), (0.0, 0.003), (0.01, 0.006), (0.024, 0.0), (0.0, -0.01)]
    lips.add([(x, ly + y, front(x, ly + y) + 0.004) for x, y in lp], [[5, 4, 3, 2, 1, 0]])
    # the bun: the original's three balls, from the crown back and down
    tails = [k for k in ('tail0', 'tail1', 'tail2') if k in B]
    for i, (y, z, r) in enumerate(ZOE_BUN):
        sphere(b.P('bun%d' % i, hair, tails[min(i, len(tails) - 1)], 180), (0, y * ZH, z * ZH), r * ZH, 10, 7)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


# ------------------------------------------------------------------ Zeelich's races, after the original models
def banded(b, name, rings, bands, weights, angle=50, cap0=True, cap1=True):
    """One loft, its faces coloured by height: bands = [(y_top, colour), ...] from the bottom up (shared vertices,
    so the shading stays smooth across a colour change)."""
    tmp = Part(name, '#000000', weights, angle)
    loft(tmp, rings, cap_bottom=cap0, cap_top=cap1)
    for i, (ytop, col) in enumerate(bands):
        ylo = bands[i - 1][0] if i else -1e9
        fs = [f for f in tmp.f if ylo <= sum(tmp.v[k][1] for k in f) / len(f) < ytop]
        if fs:
            b.P('%s%d' % (name, i), col, weights, angle).add(tmp.v, fs)


def ell(y, rx, rz, n=14, cz=0.0):
    return ring(y, rx, rz, -rz, n, 1.0, cz=cz)


def limb_legs(b, bp, color, shoe, r1, r2, foot_len, foot_w, top=None, ZH=2.0, foot=True):
    for s, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s), bp('knee' + s), bp('foot' + s)
        if top is None or top > kn[1]:
            a = (hp[0], min(hp[1], top) if top else hp[1], hp[2])
            tube(b.P('thigh' + s, color, lambda p, s=s, k=kn[1]: {'hip' + s: 1 - smooth(k + 0.06, k - 0.04, p[1]), 'knee' + s: smooth(k + 0.06, k - 0.04, p[1])}, 50), a, kn, r1, r1 * 0.9, 7)
        # (CONNECT-1: the shin ran to 2 cm above the foot bone, over a foot 6 cm tall at most, so the leg ended in the air above
        # a loose foot (the moles, bees, tri-heads, Joe, Keraooc); now it runs down into the foot, to 4 cm off the ground.
        # The Esmers' boots have a shaft over the shin's end: unchanged.)
        sy_ = ft[1] + 0.02 if (callable(foot) or os.environ.get('CONNECT_OLD')) else 0.04
        tube(b.P('shin' + s, color, 'knee' + s, 50), (kn[0], min(kn[1], top) if top else kn[1], kn[2]), (ft[0], sy_, ft[2]), r1 * 0.9, r2, 7)
        if callable(foot):   # (the Esmers' boots are their own: esmer_boots)
            foot(s)
            continue
        secs = [(-0.035 * ZH, 0.8, 1.0), (0.0, 1.0, 1.0), (foot_len * 0.6, 0.9, 0.6), (foot_len, 0.3, 0.2)]
        rr = [[(ft[0] + foot_w * wk * math.cos(2 * math.pi * k / 8), 0.004 + 0.06 * hk * 0.5 * (1 + math.sin(2 * math.pi * k / 8)), ft[2] + dz) for k in range(8)] for dz, wk, hk in secs]
        vv = [q for r in rr for q in r]
        ff = [[j * 8 + i, j * 8 + (i + 1) % 8, (j + 1) * 8 + (i + 1) % 8, (j + 1) * 8 + i] for j in range(len(rr) - 1) for i in range(8)]
        vv.append(tuple(sum(q[k] for q in rr[0]) / 8 for k in range(3)))
        ff += [[(i + 1) % 8, i, len(vv) - 1] for i in range(8)]
        b.P('foot' + s, shoe, 'foot' + s, 50).add(vv, ff)   # (CAST-UNIFORM: smooth like Twinsen's slipper, was 40)


def face_dots(b, front, ey, ex, w, h, white, iris):
    for sxx in (1, -1):
        cx = sxx * ex
        on = lambda dx, dy, lift=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
        ts = [2 * math.pi * k / 10 for k in range(10)]
        quads = [([on(w * math.cos(t), h * math.sin(t)) for t in ts], white)]
        if iris:
            quads.append(([on(w * 0.45 * math.cos(t), h * 0.75 * math.sin(t), 0.0015) for t in ts], iris))
        b.eye(on(0, 0), quads)


# ---------------------------------------------------------------- CAST-POLISH part 3: Zeelich's races and the Esmers
# Helpers: a flat polygon wound to face a normal, a hexagonal facet on a surface, the lidded almond eye of the Quetch on any
# face (white, iris, pupil, a lid line that blinks with the group), the z of a ring() loft's surface, a hand with fingers.
def flat_poly(part, pts, normal):
    a, b_, c = (Vector(p) for p in pts[:3])
    if (b_ - a).cross(c - a).dot(Vector(normal)) < 0:
        pts = list(reversed(pts))
    part.add(pts, [list(range(len(pts)))])
    return part


def facet(part, c, nrm, r, sides=6, rot=0.0):
    n = Vector(nrm).normalized()
    up = Vector((0, 1, 0)) if abs(n.y) < 0.9 else Vector((1, 0, 0))
    u = n.cross(up).normalized()
    v = n.cross(u).normalized()
    pts = [tuple(Vector(c) + (u * math.cos(rot + 2 * math.pi * k / sides) + v * math.sin(rot + 2 * math.pi * k / sides)) * r) for k in range(sides)]
    return flat_poly(part, pts, n)


def eye_set(b, front, ey, ex, w, h, iris, white='#f0ece0', lidc='#2a1a10', lashes=False, sides=(1, -1), pupil='#141820', tilt=0.12, lift=0.004):
    """The lidded almond eye (as eyes_on() in build(): white, iris, pupil, a flick of lash, the upper lid line as a strip that
    blinks with the group), on a face whose surface z is front(x, y); w, h the half width and height of the white."""
    ts = [2 * math.pi * k / 10 for k in range(10)]
    for sx in sides:
        cx = sx * ex
        on = lambda dx, dy, l=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + lift + l)
        wq = [on(w * math.cos(t), h * math.sin(t) + sx * h * tilt * math.cos(t)) for t in ts]
        ic, ir = -sx * w * 0.08, h * 0.78
        iq = [on(ic + ir * math.cos(t), ir * math.sin(t), 0.0012) for t in ts]
        pq = [on(ic + ir * 0.45 * math.cos(t), ir * 0.45 * math.sin(t), 0.0022) for t in ts]
        lid = [on(-w * 1.05, h * 0.15, 0.0028), on(-w * 0.5, h * 1.02, 0.0028), on(0, h * 1.18, 0.0028), on(w * 0.5, h * 1.08, 0.0028), on(w * 1.08, h * 0.45, 0.0028),
               on(w * 1.0, h * 0.75, 0.0028), on(w * 0.5, h * 1.4, 0.0028), on(0, h * 1.5, 0.0028), on(-w * 0.5, h * 1.34, 0.0028), on(-w * 1.0, h * 0.42, 0.0028)]
        quads = [(wq, white), (iq, iris), (pq, pupil)]
        if lashes:
            fl_ = [on(sx * w * 0.9, h * 0.55, 0.003), on(sx * w * 1.32, h * 1.15, 0.003), on(sx * w * 0.62, h * 0.95, 0.003)]
            if (fl_[1][0] - fl_[0][0]) * (fl_[2][1] - fl_[0][1]) - (fl_[1][1] - fl_[0][1]) * (fl_[2][0] - fl_[0][0]) < 0:
                fl_ = fl_[::-1]
            quads.append((fl_, lidc))
        quads.append((lid, lidc, 'strip'))
        b.eye(on(0, 0), quads)


def eye_long(b, front, ey, ex, w, h, iris, white='#f4f0e4', lidc='#2a1a10', lashes=False, pupil='#141820', lift=0.006):
    """CHARS-175 (P177: the Francos' big long eyes): a tall oval white, an oval iris and pupil set low in it and a little
    inward, the upper lid's line as a strip over the top (it blinks with the group), on a face whose surface z is front(x, y)."""
    ts = [2 * math.pi * k / 12 for k in range(12)]
    for sx in (1, -1):
        cx = sx * ex
        on = lambda dx, dy, l=0.0, cx=cx: (cx + dx, ey + dy, front(cx + dx, ey + dy) + lift + l)
        wq = [on(w * math.cos(t), h * math.sin(t)) for t in ts]
        ic, icy = -sx * w * 0.1, -h * 0.12
        iq = [on(ic + w * 0.7 * math.cos(t), icy + h * 0.58 * math.sin(t), 0.0012) for t in ts]
        pq = [on(ic + w * 0.34 * math.cos(t), icy + h * 0.3 * math.sin(t), 0.0022) for t in ts]
        gq = [on(ic + w * 0.32 + w * 0.12 * math.cos(t), icy + h * 0.26 + w * 0.12 * math.sin(t), 0.003) for t in ts[::2]]
        arc = [math.radians(a_) for a_ in (172, 140, 110, 90, 70, 40, 8)]
        lid = [on(w * 1.06 * math.cos(a_), h * 1.04 * math.sin(a_), 0.0028) for a_ in arc] + [on(w * 1.12 * math.cos(a_), h * 1.17 * math.sin(a_) + h * 0.03, 0.0028) for a_ in reversed(arc)]
        quads = [(wq, white), (iq, iris), (pq, pupil), (gq, '#fbf8f0')]
        if lashes:
            fl_ = [on(sx * w * 0.8, h * 0.6, 0.003), on(sx * w * 1.35, h * 1.0, 0.003), on(sx * w * 0.55, h * 0.9, 0.003)]
            if (fl_[1][0] - fl_[0][0]) * (fl_[2][1] - fl_[0][1]) - (fl_[1][1] - fl_[0][1]) * (fl_[2][0] - fl_[0][0]) < 0:
                fl_ = fl_[::-1]
            quads.append((fl_, lidc))
        quads.append((lid, lidc, 'strip'))
        b.eye(on(0, 0), quads)


def ring_z(secs, p, x, y, front=True):
    """The z of the surface of a loft of ring(y, hw, zf, zb, n, p) sections (absolute units, ascending y) at (x, y)."""
    if y <= secs[0][0]:
        hw, zf, zb = secs[0][1:]
    elif y >= secs[-1][0]:
        hw, zf, zb = secs[-1][1:]
    else:
        for a, c in zip(secs, secs[1:]):
            if a[0] <= y <= c[0]:
                t = (y - a[0]) / (c[0] - a[0])
                hw, zf, zb = (a[k] + (c[k] - a[k]) * t for k in (1, 2, 3))
                break
    s = min(0.999, (abs(x) / hw) ** (1 / p))
    cc = (1 - s * s) ** 0.5
    return (zf if front else zb) * cc ** p


def surf_grid(part, xs_by_row, ys, z_at, lift):
    """A grid of quads laid on a surface: row j at height ys[j] with the x stations xs_by_row[j] (same count per row)."""
    vv, ff = [], []
    for y, xs in zip(ys, xs_by_row):
        vv += [(x, y, z_at(x, y) + lift) for x in xs]
    m = len(xs_by_row[0])
    for j in range(len(ys) - 1):
        for i in range(m - 1):
            ff.append([j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i])
    # (counter-clockwise seen from the front: increasing x, then up, faces +z)
    part.add(vv, ff)
    return part


def finger_hand(b, side, sx, hd, ax, skin, palm_r, finger_len, finger_r, n_f=3, thumb=True, glove=None, claw=None, bone=None):
    """A hand with definition: a flat palm, fingers fanned out along the forearm's axis, a thumb forward off the inner side."""
    bone = bone or ('hand' + side)
    col = glove or skin
    if os.environ.get('HANDS_OLD'):   # (HANDS-36: as it was: the fingers fanned sideways, the palm forward, the thumb inward)
        ax = Vector(ax).normalized()
        p1 = (Vector((1, 0, 0)) - ax * ax.x).normalized()
        p2 = ax.cross(p1).normalized()
        if p2.z < 0:
            p2 = -p2
        hp_ = b.P('hand' + side, col, bone, 50)
        c0 = Vector(hd) + ax * palm_r * 0.5
        sphere(hp_, tuple(c0), palm_r, 8, 5, (1.0, 1.0, 0.7))
        fp = b.P('finger' + side, claw or col, bone, 40)
        ks = [(i - (n_f - 1) / 2) for i in range(n_f)]
        for k in ks:
            base = c0 + p1 * (k * palm_r * 0.62) + ax * palm_r * 0.5
            tip = Vector(hd) + ax * (finger_len * (1 - 0.1 * abs(k))) + p1 * (k * palm_r * 0.85) + p2 * (palm_r * 0.15)
            tube(hp_ if claw is None else fp, tuple(base), tuple(tip), finger_r, finger_r * 0.4, 5)
        if thumb:
            base = c0 + p1 * (-sx * palm_r * 0.7) + ax * palm_r * 0.2 + p2 * palm_r * 0.3
            tip = Vector(hd) + ax * finger_len * 0.5 + p1 * (-sx * palm_r * 1.5) + p2 * (palm_r * 1.0)
            tube(hp_, tuple(base), tuple(tip), finger_r * 1.2, finger_r * 0.5, 5)
        return
    # HANDS-36: as a hand hangs at the side: the palm flat toward the thigh, the fingers side by side front to back, each in
    # two joints curling a little in toward the thigh, the thumb off the palm's front edge, forward (it was fanned
    # sideways, the palm forward and the thumb in: from behind, a spread claw)
    ax, fwd, inw = hand_axes(ax, sx)
    hd = Vector(hd)
    hp_ = b.P('hand' + side, col, bone, 50)
    c0 = hd + ax * palm_r * 0.5
    sphere(hp_, tuple(c0), palm_r, 8, 5, (0.7, 1.0, 1.0))
    fp = b.P('finger' + side, claw or col, bone, 40)
    ks = [(i - (n_f - 1) / 2) for i in range(n_f)]
    for k in ks:
        base = c0 - fwd * (k * palm_r * 0.62) + ax * palm_r * 0.5
        ln = finger_len * (1 - 0.1 * abs(k)) - palm_r
        knuckle = base + ax * (ln * 0.5) - fwd * (k * palm_r * 0.1)
        tip = base + ax * ln - fwd * (k * palm_r * 0.2) + inw * (ln * 0.22)
        tube(hp_ if claw is None else fp, tuple(base), tuple(knuckle), finger_r, finger_r * 0.8, 5)
        tube(hp_ if claw is None else fp, tuple(knuckle), tuple(tip), finger_r * 0.8, finger_r * 0.4, 5)
    if thumb:
        base = c0 + fwd * (palm_r * 0.75) + ax * palm_r * 0.1 + inw * (palm_r * 0.2)
        tip = hd + ax * finger_len * 0.5 + fwd * (palm_r * 1.6) + inw * (palm_r * 0.55)
        tube(hp_, tuple(base), tuple(tip), finger_r * 1.2, finger_r * 0.5, 5)


def build_esmer(name):
    # LBA2's Esmer: one capsule for body and head (the original's: ±0.1 H round, from 0.19 H to the top), the face
    # high on it, trousers below, thin arms hanging out from the capsule with cone hands, thin legs, long boots
    # CAST-POLISH (part 3): lidded eyes, brows, a nose, ear nubs, a hand with three fingers and a thumb, cuffs
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    cp = cast_of(name)
    H = S['height'] * 0.98
    skin, cloth, pants, shoes = L.get('skin', '#f0a080'), L.get('tunic', '#c84a3a'), L.get('pants', '#3a3a4a'), L.get('shoes', '#e8e0c8')
    trim = L.get('tunicTrim') or cloth
    b = Builder(name, B)
    headY, neckY, hipsY = bp('head')[1], bp('neck')[1], bp('hips')[1]
    R = 0.1 * H * (0.92 if L.get('slim') else 1.0)
    st = L.get('stoop', 0) or 0
    # CHARS-175 (P177 + the user's zoom on Nara, 28.11: "still sinking"): `face175` is the Francos' new face: big long eyes,
    # a bigger mouth, and the whole face — the skin under it and every part on it — carried by the head alone, so nothing on
    # it moves against the skin in a nod, an expression or a talk (the old face lay on skin shared with the torso: P151).
    F175 = bool(L.get('face175'))
    faceY = 0.82 * H
    mouthY175 = faceY - R * 0.85
    # ORDER-112 (P246, "his head looks a bit detached" in a talk close-up): the bend from the body to the head was 8 cm at the
    # collar (the head's weight 0 → 1 between 1.32 and 1.40 m on Nara): a nod or a turn broke the capsule in one crease right at
    # the collar's top and the head read as a ball sitting in a cup. Now the bend runs from the robe's top, a third of the way
    # down the chest, up to the face (F112_LO … the rigid face), so the collar rides on it, tilting with half the nod, and
    # the collar is a taller soft roll (F112: its top 2 cm higher, its roll fuller) that wraps the neck instead of a lip
    # under the chin. ESMER112_OLD=1 builds the Francos as before.
    F112 = F175 and not os.environ.get('ESMER112_OLD')
    def w_cap(p):
        y = p[1]
        hd = smooth(neckY - 0.02, headY + 0.06, y)
        if F175:   # (the face rigid on the head from 2 cm under the mouth up; the capsule bends below it, over the collar)
            hd = max(hd, smooth(mouthY175 - 0.15, mouthY175 - 0.07, y))
        if F112:
            hd = max(hd, 0.55 * smooth(0.6 * H, 0.705 * H, y), smooth(0.69 * H, mouthY175 - 0.07, y))
        hp = 1 - smooth(hipsY - 0.05, hipsY + 0.15, y)
        return {k: v for k, v in (('hips', hp), ('torso', (1 - hp) * (1 - hd)), ('head', hd)) if v > 0}
    zc = lambda y: st * 0.5 * smooth(hipsY, headY, y)
    # (rings at every colour edge, so each band's faces end on it)
    # CAST-POLISH-ZEELICH, ROBE-EDGE-ESMER (ESMER_OLD=1 builds the old capsule, boots and arms): the robe was paint on the
    # capsule, its hem and collar colour lines with no thickness. Now the robe stands 0.8 cm off the body, its hem a rolled
    # edge (out 1.6 cm, a flat underside back to the trousers) and its collar a rolled edge that turns in to the skin, both
    # in the trim's own hex (DRESS-1 recolours them with the trim). The same rings elsewhere: the same silhouette.
    OLD = bool(os.environ.get('ESMER_OLD'))
    if OLD:
        ys = [0.19, 0.205, 0.24, 0.3, 0.33, 0.36, 0.45, 0.55, 0.66, 0.685, 0.75, 0.82, 0.88, 0.95, 0.985, 1.0]
        ks = [0.55, 0.85, 0.97, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.9, 0.6, 0.15]
        dr = [0.0] * len(ys)
        bands = [(0.33 * H - 1e-4, pants), (0.36 * H - 1e-4, trim), (0.66 * H - 1e-4, cloth), (0.685 * H - 1e-4, trim), (9e9, skin)]
    else:
        tR, tH, tC = 0.008, 0.016, 0.014   # (the robe off the body, the hem's roll, the collar's roll)
        ys = [0.19, 0.205, 0.24, 0.3, 0.33, 0.33, 0.338, 0.36, 0.45, 0.55, 0.66, 0.674, 0.685, 0.685, 0.75, 0.82, 0.88, 0.95, 0.985, 1.0]
        ks = [0.55, 0.85, 0.97, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.9, 0.6, 0.15]
        dr = [0, 0, 0, 0, 0, tH * 0.6, tH, tR, tR, tR, tR, tC, tC * 0.6, 0, 0, 0, 0, 0, 0, 0]
        # (the hem's flat underside, at 0.33 H, is trim; the collar's flat top, at 0.685 H, too)
        bands = [(0.33 * H - 1e-4, pants), (0.36 * H - 1e-4, trim), (0.66 * H - 1e-4, cloth), (0.685 * H + 1e-4, trim), (9e9, skin)]
        if F175 and not os.environ.get('ESMER112_OLD'):   # (ORDER-112: the collar a taller, fuller roll: 0.655-0.705 H)
            ys = [0.19, 0.205, 0.24, 0.3, 0.33, 0.33, 0.338, 0.36, 0.45, 0.55, 0.64, 0.655, 0.672, 0.69, 0.705, 0.705, 0.75, 0.82, 0.88, 0.95, 0.985, 1.0]
            ks = [0.55, 0.85, 0.97, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.985, 1.0, 1.0, 1.0, 0.9, 0.6, 0.15]
            dr = [0, 0, 0, 0, 0, tH * 0.6, tH, tR, tR, tR, tR, tC * 1.3, tC * 1.9, tC * 1.7, tC * 0.9, 0, 0, 0, 0, 0, 0, 0]
            bands = [(0.33 * H - 1e-4, pants), (0.36 * H - 1e-4, trim), (0.64 * H + 1e-4, cloth), (0.705 * H + 1e-4, trim), (9e9, skin)]
        if cp.get('robeLong'):
            # (CAST-POLISH-ZEELICH-2, oku_b: the robe long, flared out over the trousers to just above the boots, the same rolled
            # hem lower down; the trousers only under it, between the legs. The 1.06 bulge below 0.3 H is in the k's here)
            ys = [0.19, 0.205, 0.205, 0.213, 0.235, 0.3, 0.36, 0.45, 0.55, 0.66, 0.674, 0.685, 0.685, 0.75, 0.82, 0.88, 0.95, 0.985, 1.0]
            ks = [0.55, 0.85, 1.12, 1.15, 1.12, 1.08, 1.03, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.9, 0.6, 0.15]
            dr = [0, 0, tR, tR, tR, tR, tR, tR, tR, tR, tC, tC * 0.6, 0, 0, 0, 0, 0, 0, 0]
            bands = [(0.205 * H - 1e-4, pants), (0.235 * H - 1e-4, trim), (0.66 * H - 1e-4, cloth), (0.685 * H + 1e-4, trim), (9e9, skin)]
    bulge = 1.0 if cp.get('robeLong') and not OLD else 1.06
    rings = [ell(y * H, R * k * (bulge if y <= 0.3 else 1.0) + d, R * k * (bulge if y <= 0.3 else 1.0) + d, 16, cz=zc(y * H)) for y, k, d in zip(ys, ks, dr)]
    banded(b, 'capsule', rings, bands, w_cap)
    if F112:
        # (ORDER-112, the user's crop 2.12: turned and nodded, a hole opened inside the collar under the chin, the robe's inside
        #  seen through it. A sleeve of skin inside the collar, a little narrower than the capsule, from under the collar's
        #  foot up past its top, bending with the capsule: whatever the head does, the collar's opening shows skin)
        sl = [ell(y * H, R * k, R * k, 16, cz=zc(y * H)) for y, k in ((0.6, 0.9), (0.64, 0.93), (0.68, 0.955), (0.715, 0.97))]
        loft(b.P('neckSleeve', skin, w_cap, 60), sl)
    if F175:
        # (the capsule's own radius at y, as its rings draw it: the face's parts lie on the skin where the top narrows)
        def front(x, y):
            yy, k = y / H, ks[-1]
            for (ya, ka), (yb, kb) in zip(zip(ys, ks), zip(ys[1:], ks[1:])):
                if ya <= yy <= yb and yb > ya:
                    k = ka + (kb - ka) * (yy - ya) / (yb - ya)
                    break
            r_ = R * k * math.cos(math.pi / 16)   # (the 16-sided ring's flats, not its corners: the part never dips under a facet)
            return zc(y) + math.sqrt(max(0.0, r_ * r_ - x * x))
        ew_, eh_, ex_, lift_ = R * 0.17, R * 0.27, R * 0.3, 0.006
    else:
        front = lambda x, y: zc(y) + math.sqrt(max(0.0, R * R - x * x))
        ew_, eh_, ex_, lift_ = R * 0.27, R * 0.16, R * 0.38, 0.004
    # the eyes: lidded almonds (white, iris, pupil, the lid line that blinks), a brow over each, a nose, ear nubs
    if F175:
        eye_long(b, front, faceY, ex_, ew_, eh_, L.get('eyes', '#2a2a2a'), lidc=shade(skin, 0.4), lashes=bool(cp.get('lashes')), lift=lift_)
        brow_strips(b.P('brows', cp.get('browCol') or shade(skin, 0.5), 'head', 30), front, faceY + eh_ * 0.12, ex_, ew_ * 1.15, eh_ * 0.6, bs=cp.get('browS', 1.0) * 1.3, tilt=cp.get('browTilt', 0.0), lift=lift_)
    else:
        eye_set(b, front, faceY, ex_, ew_, eh_, L.get('eyes', '#2a2a2a'), lidc=shade(skin, 0.4), lashes=bool(cp.get('lashes')), lift=lift_)
        brow_strips(b.P('brows', cp.get('browCol') or shade(skin, 0.5), 'head', 30), front, faceY, ex_, ew_, eh_, bs=cp.get('browS', 1.0), tilt=cp.get('browTilt', 0.0), lift=lift_)
    ny_ = faceY - R * (0.5 if F175 else 0.3)
    sphere(b.P('nose', shade(skin, 0.94), 'head', 60), (0, ny_, front(0, ny_) + 0.002), R * 0.1 * cp.get('noseS', 1.0), 8, 6, (0.9, 1.1, 1.1))
    for sxx in (1, -1):
        if cp.get('earN'):   # (ORDER-124: the nubs on fewer segments, to keep a variant within its body's triangles)
            sphere(b.P('ear', skin, 'head', 60), (sxx * R * 0.98, faceY - R * 0.12, zc(faceY) - R * 0.04), R * 0.24, *cp['earN'], (0.32, 1.0, 0.8), exact=True)
            continue
        sphere(b.P('ear', skin, 'head', 60), (sxx * R * 0.98, faceY - R * 0.12, zc(faceY) - R * 0.04), R * 0.24, 7, 5, (0.32, 1.0, 0.8))
    # (FACES-HANDS) the mouth is the face's talking mouth: a pinched lens on its own small mesh, scaled by the game to the thin
    # line the old quad was (rest 0.29 x 0.014 = 4 mm) and taller while this Esmer speaks (rig.js, voice.js)
    mw = R * 0.28
    if F175:   # (CHARS-175: the mouth taller and darker, and its closed line thicker: read from the talk camera)
        mp_, mlens, mt_ = mouth_lens(0.0, mouthY175, R * 0.3, 0.026, 0.006 * cp.get('mouthLift', 0.0), front, 9, 0.005)
        # (its corners a little off the round face at rest, the middle seated: spread wide and pulled down in a frown, the corners
        #  reach round the capsule's curve and stayed under its skin by ~3 mm; now they stay over it)
        mlens = [(x, y, z + float(os.environ.get('F175_CORNER', '0.006')) * (x / (R * 0.3)) ** 2) for x, y, z in mlens]
        b.mouth(mp_, [(mlens, '#561a22')], rest=0.3, drop=-0.006, tilt=mt_)
    else:
        mp_, mlens, mt_ = mouth_lens(0.0, faceY - R * 0.62 + 0.004, mw, 0.018, 0.004 * cp.get('mouthLift', 0.0), front, 9, 0.003)
        b.mouth(mp_, [(mlens, '#6a2a2a')], rest=0.226, drop=-0.006, tilt=mt_)
    if not OLD and cp.get('helmet'):
        esmer_helmet(b, L, R, H, zc, w_cap)
    if not OLD and cp.get('beltBand'):
        # (CAST-POLISH-ZEELICH-2, keeper_b: a belt round the robe at the waist, 0.8 cm thick, a brass buckle in front)
        r0, r1, y0, y1 = R + 0.008, R + 0.016, 0.47 * H, 0.5 * H
        bl = Part('belt', L.get('belt', '#6a4a2a'), w_cap, 50)
        loft(bl, [ell(y0, r0, r0, 16, cz=zc(y0)), ell(y0, r1, r1, 16, cz=zc(y0)), ell(y1, r1, r1, 16, cz=zc(y1)), ell(y1, r0, r0, 16, cz=zc(y1))])
        b.P('belt', L.get('belt', '#6a4a2a'), w_cap, 50).add(bl.v, bl.f)
        bz = zc(0.485 * H) + r1
        box(b.P('buckle', L.get('buckle', '#e8c870'), w_cap, 20), -0.035, 0.035, y0 - 0.006, y1 + 0.006, bz - 0.004, bz + 0.008)
    if not OLD and cp.get('satchel'):
        # (ORDER-124, the courier: a strap across the robe from the right shoulder to the left hip, a flat satchel hanging there)
        sc_ = cp['satchel']
        pts_ = []
        for i in range(7):
            u = i / 6
            a_ = math.radians(-50 + 140 * u)   # (round the capsule from the right front to the left side)
            y_ = (0.665 - 0.25 * u) * H
            r_ = R * (1.0 if y_ > 0.3 * H else 1.06) + 0.012
            pts_.append((math.sin(a_) * r_, y_, zc(y_) + math.cos(a_) * r_))
        # (a flat ribbon on the robe, 2.6 cm wide, its edges above and below the line)
        sv_ = [q for x_, y_, z_ in pts_ for q in ((x_, y_ + 0.013, z_), (x_, y_ - 0.013, z_))]
        sf_ = []
        for i in range(len(pts_) - 1):
            f_ = [2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2]
            a_, c_, d_ = (Vector(sv_[k]) for k in (f_[0], f_[1], f_[3]))
            out_ = Vector((a_.x, 0, a_.z - zc(a_.y)))
            sf_.append(f_ if (c_ - a_).cross(d_ - a_).dot(out_) > 0 else f_[::-1])
        b.P('satchelStrap', shade(sc_, 0.75), w_cap, 40).add(sv_, sf_)
        bx_, by_ = R * 1.02, 0.4 * H
        bg_ = b.P('satchel', sc_, w_cap, 30)
        box(bg_, bx_ - 0.005, bx_ + 0.045, by_ - 0.11, by_ + 0.01, zc(by_) - 0.07, zc(by_) + 0.07)
    if not OLD and cp.get('apronE'):
        # (ORDER-124, the sweeper: a work apron over the robe, from the belt to the knee, its top edge a little rolled)
        ac_ = cp['apronE']
        rows_ = []
        for y_ in (0.49 * H, 0.4 * H, 0.31 * H, 0.235 * H):
            rr_ = R * (1.0 if y_ > 0.3 * H else 1.06) + 0.014 + (0.49 * H - y_) * 0.04
            rows_.append([(math.sin(a_) * rr_, y_, zc(y_) + math.cos(a_) * rr_) for a_ in [math.radians(-62 + 124 * k / 6) for k in range(7)]])
        ap_ = b.P('apron', ac_, w_cap, 40)
        vv_ = [q for r_ in rows_ for q in r_]
        ap_.add(vv_, [[j * 7 + i, (j + 1) * 7 + i, (j + 1) * 7 + i + 1, j * 7 + i + 1] for j in range(3) for i in range(6)])
    if not OLD and cp.get('heatApron'):
        # ORDER-125 (chapter 17: the Esmer workers' representative): a heat-proof bib apron of silvered cloth over the work
        # jacket, from the chest to the knee, a strap round the back of the neck over the collar, a tie round the waist behind;
        # a darker hem along its foot
        ac_ = cp['heatApron']
        rows_ = []
        for y_, sp_ in ((0.625 * H, 34), (0.56 * H, 40), (0.49 * H, 58), (0.4 * H, 64), (0.31 * H, 64), (0.235 * H, 64)):
            rr_ = R * (1.0 if y_ > 0.3 * H else 1.06) + 0.021 + max(0.0, 0.49 * H - y_) * 0.05
            rows_.append([(math.sin(a_) * rr_, y_, zc(y_) + math.cos(a_) * rr_) for a_ in [math.radians(-sp_ + 2 * sp_ * k / 6) for k in range(7)]])
        ap_ = b.P('heatApron', ac_, w_cap, 40)
        vv_ = [q for r_ in rows_ for q in r_]
        ap_.add(vv_, [[j * 7 + i, (j + 1) * 7 + i, (j + 1) * 7 + i + 1, j * 7 + i + 1] for j in range(len(rows_) - 1) for i in range(6)])
        hm_ = [(x_, y_ - 0.018, z_ + 0.001) for x_, y_, z_ in rows_[-1]]
        b.P('heatApronHem', shade(ac_, 0.6), w_cap, 40).add(rows_[-1] + hm_, [[i, i + 1, 7 + i + 1, 7 + i][::-1] for i in range(6)])
        rc_ = R + tC * 1.9 + 0.008   # (over the collar's roll)
        tl_, tr_ = rows_[0][0], rows_[0][-1]
        cord(b.P('apronStrap', shade(ac_, 0.7), w_cap, 50), [tr_, (rc_ * math.sin(math.radians(40)), 0.7 * H, zc(0.7 * H) + rc_ * math.cos(math.radians(40))),
                                                          (rc_ * math.sin(math.radians(110)), 0.705 * H, zc(0.705 * H) + rc_ * math.cos(math.radians(110))),
                                                          (0.0, 0.71 * H, zc(0.71 * H) - rc_),
                                                          (-rc_ * math.sin(math.radians(110)), 0.705 * H, zc(0.705 * H) + rc_ * math.cos(math.radians(110))),
                                                          (-rc_ * math.sin(math.radians(40)), 0.7 * H, zc(0.7 * H) + rc_ * math.cos(math.radians(40))), tl_], 0.0085, 4, False)
        rt_ = R + tR + 0.005
        ty_ = 0.49 * H
        cord(b.P('apronTie', shade(ac_, 0.7), w_cap, 50), [(math.sin(math.radians(a_)) * rt_, ty_, zc(ty_) + math.cos(math.radians(a_)) * rt_) for a_ in range(52, 309, 32)], 0.006, 4, False)   # (round the back only: in front it is under the bib)
        if cp.get('glovesBelt'):
            # (his heavy work gloves, a pair hung by their cuffs from the tie at his right side, a little behind)
            gc_ = cp['glovesBelt']
            for k_, a_ in enumerate((-112, -132)):
                ar_ = math.radians(a_)
                gx_, gz_ = math.sin(ar_) * (rt_ + 0.018), zc(ty_) + math.cos(ar_) * (rt_ + 0.018)
                top_, bot_ = (gx_, ty_ - 0.005 - k_ * 0.012, gz_), (gx_ * 1.02, ty_ - 0.075 - k_ * 0.012, gz_)
                tube(b.P('glove', shade(gc_, 0.8), w_cap, 40), top_, (gx_, top_[1] - 0.035, gz_), 0.03, 0.028, 6, squash=0.45)
                tube(b.P('glove', gc_, w_cap, 40), (gx_, top_[1] - 0.035, gz_), bot_, 0.026, 0.022, 6, squash=0.45)
                for f_ in (-1, 0, 1):
                    tube(b.P('glove', gc_, w_cap, 40), (bot_[0] + f_ * 0.012 * math.cos(ar_), bot_[1] + 0.004, bot_[2] - f_ * 0.012 * math.sin(ar_)),
                         (bot_[0] + f_ * 0.014 * math.cos(ar_), bot_[1] - 0.04 + abs(f_) * 0.008, bot_[2] - f_ * 0.014 * math.sin(ar_)), 0.009, 0.007, 4)
    if not OLD and cp.get('unionBadge'):
        # (the Project workers' union badge pinned on the jacket's left breast, beside the apron's bib: a gold disc, a red
        #  enamel field, a gold spark at its middle)
        ub_ = cp['unionBadge']
        ba_ = math.radians(50)
        by_ = 0.6 * H
        rb_ = R + tR + 0.003
        bc_ = Vector((math.sin(ba_) * rb_, by_, zc(by_) + math.cos(ba_) * rb_))
        bn_ = (math.sin(ba_), 0.0, math.cos(ba_))
        facet(b.P('union', '#d8b050', w_cap, 40), tuple(bc_), bn_, 0.022, 8)
        facet(b.P('unionField', ub_, w_cap, 40), tuple(bc_ + Vector(bn_) * 0.002), bn_, 0.016, 8)
        facet(b.P('unionSpark', '#f2d070', w_cap, 40), tuple(bc_ + Vector(bn_) * 0.004), bn_, 0.008, 4)
    if not OLD and cp.get('gogglesE'):
        # (work goggles pushed up on his brow: a strap round the capsule above the brows, two round lenses on the front in
        #  brass rims, a bridge between them)
        gc_ = cp['gogglesE']
        gy_ = 0.912 * H
        def rad_at(y):
            yy, k = y / H, ks[-1]
            for (ya, ka), (yb, kb) in zip(zip(ys, ks), zip(ys[1:], ks[1:])):
                if ya <= yy <= yb and yb > ya:
                    k = ka + (kb - ka) * (yy - ya) / (yb - ya)
                    break
            return R * k
        rg_ = rad_at(gy_) + 0.005
        cord(b.P('gogStrap', gc_, 'head', 60), [(math.sin(2 * math.pi * k / 14) * rg_, gy_, zc(gy_) + math.cos(2 * math.pi * k / 14) * rg_) for k in range(14)], 0.011, 4, True)
        for sxx in (1, -1):
            la_ = math.radians(sxx * 27)
            c0_ = Vector((math.sin(la_) * (rg_ - 0.004), gy_ + 0.004, zc(gy_) + math.cos(la_) * (rg_ - 0.004)))
            n_ = Vector((math.sin(la_), 0.25, math.cos(la_))).normalized()
            tube(b.P('gogRim', '#b89048', 'head', 60), tuple(c0_), tuple(c0_ + n_ * 0.03), 0.038, 0.035, 10)
            facet(b.P('gogGlass', '#3a5a5a', 'head', 60), tuple(c0_ + n_ * 0.0305), tuple(n_), 0.028, 10)
        cord(b.P('gogRim', '#b89048', 'head', 60), [(-0.03, gy_ + 0.008, zc(gy_) + rg_ + 0.012), (0.03, gy_ + 0.008, zc(gy_) + rg_ + 0.012)], 0.007, 4, False)
    if not OLD and cp.get('headcloth'):
        esmer_headcloth(b, L, R, H, zc, light=bool(cp.get('headclothLight')))
    elif L.get('hat'):   # a round cap over the top of the capsule
        ht = b.P('hat', L['hat'], 'head', 40)
        sphere(ht, (0, 0.955 * H, zc(H)), R * 1.12, 12, 6, (1.0, 0.62, 1.05))
        disc(ht, (0, 0.93 * H, zc(H) + R * 0.25), R * 1.25, 12, 'y', 0.012)
    if L.get('glasses') and cp.get('glassesRim') and not OLD:
        # CAST-POLISH-ZEELICH-2 (GLASSES-CLERK, as GLASSES-MIRA): flat octagons of strip 0.8 cm off the face, as wide as the
        # face (their outer sides in the air from ¾ and the side). Now a round rim (a thin cord) laid on the face round each
        # eye, a bridge between them and an arm back to the ear; the same dark colour.
        gl = b.P('glasses', '#2a2a30', 'head', 60)
        gx_, gr_ = R * 0.38, R * 0.25
        gry_ = gr_ * 0.85
        if F175:   # (CHARS-175: the rims round the long eyes and their lids, never over them)
            gx_, gr_, gry_ = ex_, ew_ * 1.55, eh_ * 1.42
        for sxx in (1, -1):
            loop_ = [(sxx * gx_ + gr_ * math.cos(2 * math.pi * k / 10), faceY + gry_ * math.sin(2 * math.pi * k / 10)) for k in range(10)]
            cord(gl, [(x, y, front(x, y) + 0.004) for x, y in loop_], 0.003, 3, True)   # (3 sides, 10 steps: the clerk's six wearers are many)
            ox_ = sxx * (gx_ + gr_)
            cord(gl, [(ox_, faceY, front(ox_, faceY) + 0.003), (sxx * R * 0.9, faceY + 0.004, zc(faceY) + R * 0.42), (sxx * R * 1.0, faceY - R * 0.05, zc(faceY) + R * 0.05)], 0.0025, 3, False)
        bx_ = gx_ - gr_
        cord(gl, [(-bx_, faceY + 0.003, front(-bx_, faceY) + 0.004), (0, faceY + 0.006, front(0, faceY) + 0.007), (bx_, faceY + 0.003, front(bx_, faceY) + 0.004)], 0.0028, 3, False)
    elif L.get('glasses'):
        gl = b.P('glasses', '#2a2a30', 'head', 30)
        for sxx in (1, -1):
            c = (sxx * R * 0.36, faceY, front(sxx * R * 0.36, faceY) + 0.008)
            strip(gl, [(c[0] + math.cos(2 * math.pi * k / 8) * R * 0.25, c[1] + math.sin(2 * math.pi * k / 8) * R * 0.2, c[2]) for k in range(9)], 0.004, (0, 0, 0))
    # arms: thin, out from the capsule's side at the shoulder; a hand of three fingers and a thumb (the cone's point kept, as
    # the middle finger), a cuff in the trim colour above it
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        a0 = (sx * R * 0.85, sh[1] + 0.02, sh[2])
        up = b.P('upper' + s, cloth, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50)
        # (ARMS-ESMER: LBA2's Esmer arms are ±0.021-0.027 H thick above the elbow, ±0.027-0.043 H below (bodies 80, 186);
        # ours were sticks of 0.014-0.017 H: now 0.017-0.020 H, as thick as the arm can be and still clear the robe at the elbow)
        ru0, ru1, rf1, rc = (0.034, 0.028, 0.024, (0.031, 0.029)) if OLD else (0.040, 0.034, 0.028, (0.037, 0.035))
        tube(up, a0, el, ru0, ru1, 7)
        wrist = lerp(el, hd, 0.95)
        tube(b.P('fore' + s, skin, 'el' + s, 50), el, wrist, ru1, rf1, 7)
        tube(b.P('cuff' + s, trim, 'el' + s, 40), lerp(el, hd, 0.62), lerp(el, hd, 0.8), rc[0], rc[1], 8)
        ax = [hd[i] - el[i] for i in range(3)]; al = math.sqrt(sum(c * c for c in ax)) or 1
        ax = [c / al for c in ax]
        hnd = b.P('hand' + s, L.get('gloves') or skin, 'hand' + s, 40)
        if os.environ.get('HANDS_OLD'):   # (HANDS-36: the hand as it was, fanned sideways, the thumb inward)
            tube(hnd, tuple(hd[i] - ax[i] * 0.01 for i in range(3)), tuple(hd[i] + ax[i] * 0.17 for i in range(3)), 0.04, 0.006, 7)   # (the long middle finger, as the old cone)
            p1 = Vector((1, 0, 0)) - Vector(ax) * ax[0]
            p1 = p1.normalized()
            for k in (-1, 1):   # the two shorter fingers beside it
                tube(hnd, tuple(Vector(hd) + Vector(ax) * 0.03 + p1 * (k * 0.026)), tuple(Vector(hd) + Vector(ax) * 0.125 + p1 * (k * 0.042)), 0.02, 0.005, 5)
            tube(hnd, tuple(Vector(hd) + Vector(ax) * 0.03 + Vector((-sx * 0.03, 0, 0.03))), tuple(Vector(hd) + Vector(ax) * 0.08 + Vector((-sx * 0.045, 0, 0.07))), 0.017, 0.007, 5)   # the thumb
        else:
            esmer_hand(hnd, Vector(hd), Vector(ax), sx)
    limb_legs(b, bp, pants, shoes, 0.045, 0.04, 0.13 * H * 0.9, 0.04, ZH=H, foot=True if OLD else (lambda s: esmer_boot(b, bp, shoes, H, s)))   # (from the hip joint, inside the capsule: a stride never shows a gap)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def esmer_helmet(b, L, R, H, zc, w_cap):
    """CAST-POLISH-ZEELICH-2, keeper_b: Zeelich's council guard wears LBA2's Esmer guard helmet (body 80: a head piece wider
    than the capsule, ±0.16 H, from 0.78 H at the back to the top, a peak forward over the face, the face bare below it).
    Ours: a shell 1.25 R round, its rim at 0.865 H over the brows, 0.825 H over the ears and down to 0.785 H at the back (a
    neck guard), closed underneath to the head; a curved peak in front. All in the helmet's hex (a DRESS-1 role); the rim
    and the peak's underside a darker multiple of it."""
    hc = L.get('helmet', '#4a6a5a')
    n, Rh = 16, R * 1.25
    yr = lambda t: (0.825 + 0.04 * math.cos(t)) * H
    prof = [('rim', 1.02, None), ('lip', 1.0, 0.02), ('side', 0.99, 0.93), ('crown', 0.9, 0.99), ('top', 0.64, 1.03), ('cap', 0.3, 1.055)]
    rings = []
    for nm, k, yy in prof:
        r_ = []
        for i in range(n):
            t = 2 * math.pi * i / n
            y = yr(t) if yy is None else (yr(t) + yy * H if nm == 'lip' else yy * H)
            r_.append((math.sin(t) * Rh * k, y, zc(y) + math.cos(t) * Rh * k))
        rings.append(r_)
    inner = [(math.sin(2 * math.pi * i / n) * R * 0.98, yr(2 * math.pi * i / n), zc(yr(2 * math.pi * i / n)) + math.cos(2 * math.pi * i / n) * R * 0.98) for i in range(n)]
    hp = Part('helmet', hc, 'head', 45)
    loft(hp, [inner] + rings, cap_top=True)
    b.P('helmet', hc, 'head', 45).add(hp.v, [f for f in hp.f if not all(k < 2 * n for k in f)])
    b.P('helmetRim', shade(hc, 0.72), 'head', 45).add(hp.v, [f for f in hp.f if all(k < 2 * n for k in f)])   # (the underside: inner to rim)
    yf = 0.865 * H + 0.012 * H
    visor(b.P('helmetPeak', hc, 'head', 35), 0, yf, zc(yf), Rh * 0.96, Rh * 1.55, 0.95, 0.02 * H, 0.012, 8)


def esmer_headcloth(b, L, R, H, zc, light=False):
    """CAST-POLISH-ZEELICH-2, oku_b: a cloth wrapped round the top of the head (in place of oku's round cap): a thick wrap
    from 0.9 to 0.99 H, a soft crown over it and a short tail hanging at the back; the hat's hex, the wrap's lower turn a
    darker multiple of it."""
    hc = L.get('hat', '#e8d8b0')
    prof = [(0.895, 0.98), (0.905, 1.1), (0.93, 1.15), (0.95, 1.12), (0.965, 1.15), (0.985, 1.1), (1.0, 0.98), (1.025, 0.72), (1.04, 0.3)]
    if light:   # (ORDER-124 headclothLight: the wrap on 12 sides and five rings, no tail: within a variant's triangles)
        prof = [(0.895, 0.98), (0.915, 1.13), (0.96, 1.14), (1.0, 1.0), (1.04, 0.45)]
    rings = [ell(y * H, R * k, R * k, 12 if light else 16, cz=zc(y * H)) for y, k in prof]
    hp = Part('headcloth', hc, 'head', 50)
    loft(hp, rings, cap_top=True)
    low = [f for f in hp.f if sum(hp.v[k][1] for k in f) / len(f) < 0.95 * H]
    b.P('headcloth', hc, 'head', 50).add(hp.v, [f for f in hp.f if f not in low])
    b.P('headclothLow', shade(hc, 0.82), 'head', 50).add(hp.v, low)
    if light:
        return
    zb = zc(0.95 * H) - R * 1.12
    tube(b.P('headclothTail', hc, 'head', 50), (0.0, 0.95 * H, zb + 0.01), (0.012, 0.86 * H, zb - 0.025), 0.03, 0.018, 8, squash=0.45)


def hand_axes(ax, sx):
    """HANDS-36: the frame of a hand hanging at the side: `ax` down the forearm, `fwd` the body's front (+z) made square to
    it, `inw` toward the thigh (-x on the left hand, +x on the right) made square to both."""
    ax = Vector(ax).normalized()
    fwd = (Vector((0, 0, 1)) - ax * ax.z).normalized()
    inw = ax.cross(fwd).normalized()
    if inw.x * sx > 0:
        inw = -inw
    return ax, fwd, inw


def esmer_hand(part, hd, ax, sx):
    """HANDS-36: the Esmer hand, LBA2's cone kept as its long middle finger. It was built fanned sideways (the fingers
    spread across the body, the palm forward, the thumb pointing in at the hip): from behind, at the Follow camera, a spread
    claw. Now as a hand hangs: a palm flat toward the thigh, the three fingers side by side front to back down from it, each
    in two joints curling a little in toward the thigh (relaxed), the thumb off the palm's front edge, forward. (Thin
    five-sided fingers, their hidden ends open: about +75 triangles a hand.)"""
    ax, fwd, inw = hand_axes(ax, sx)
    # the palm: a ball flattened across (toward the thigh), long down the arm, wide front to back, from the wrist
    tube(part, tuple(hd - ax * 0.035), tuple(hd + ax * 0.02), 0.025, 0.027, 6, cap=False)   # (the wrist, up into the forearm's end)
    sphere(part, tuple(hd + ax * 0.032), 0.034, 7, 5, (0.6, 1.15, 1.0), exact=True)
    for k, ln, r0 in ((1, 0.1, 0.0125), (0, 0.125, 0.0145), (-1, 0.105, 0.0125)):   # front, middle (the cone's point), back
        base = hd + ax * 0.055 + fwd * (k * 0.02)
        knuckle = base + ax * (ln * 0.5) + fwd * (k * 0.004)
        tip = base + ax * ln + fwd * (k * 0.006) + inw * (ln * 0.2)
        tube(part, tuple(base), tuple(knuckle), r0, r0 * 0.85, 5, cap=False)
        tube(part, tuple(knuckle), tuple(tip), r0 * 0.85, r0 * 0.45, 5)
    # the thumb: from the palm's front edge, forward and a little in, curled down
    tb = hd + ax * 0.02 + fwd * 0.024 + inw * 0.004
    tm = tb + ax * 0.028 + fwd * 0.024 + inw * 0.006
    tube(part, tuple(tb), tuple(tm), 0.0135, 0.0115, 5, cap=False)
    tube(part, tuple(tm), tuple(tm + ax * 0.03 + fwd * 0.01 + inw * 0.008), 0.0115, 0.006, 5)


def esmer_boot(b, bp, shoes, H, s):
    """CAST-POLISH-ZEELICH, BOOTS-ESMER: LBA2's Esmers stand on big feet (bodies 80, 186: 0.2 H long from -0.07 to +0.13 H
    about the ankle, 0.09 H wide, 0.05-0.066 H tall); ours were slippers half that (0.04 H wide, 0.03 H tall) under a shin that
    ended in the air above them. Now a boot 0.19 H long, 0.06 H wide (the legs stand 0.084 H apart: wider and they would
    touch), 0.06 H tall at the instep, with a flat sole, a rounded toe and heel, and a shaft round the ankle that covers the
    shin's end. All in the shoes' own hex; the shaft follows the shin above the ankle, the boot the foot."""
    ft = bp('foot' + s)
    w, n = 0.03 * H, 8
    # (dz along the foot, half-width factor, height): heel, instep, ball, toe
    secs = [(-0.055 * H, 0.66, 0.05 * H), (-0.042 * H, 0.92, 0.06 * H), (0.0, 1.0, 0.062 * H), (0.055 * H, 0.98, 0.046 * H),
            (0.1 * H, 0.82, 0.032 * H), (0.122 * H, 0.42, 0.02 * H)]
    rr = []
    for dz, wk, h in secs:
        r_ = []
        for k in range(n):
            t = 2 * math.pi * k / n
            sn = max(math.sin(t), -0.72)   # (the bottom flattened: a sole on the ground)
            r_.append((ft[0] + w * wk * math.cos(t), 0.004 + h * (sn + 0.72) / 1.72, ft[2] + dz))
        rr.append(r_)
    vv = [q for r in rr for q in r]
    ff = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(len(rr) - 1) for i in range(n)]
    for r, flip in ((rr[0], False), (rr[-1], True)):   # (the heel and the toe closed on a point just past their ring)
        c = [sum(q[k] for q in r) / n for k in range(3)]
        c[2] += (0.008 * H) if flip else (-0.006 * H)
        vv.append(tuple(c)); ci = len(vv) - 1; o = 0 if not flip else (len(rr) - 1) * n
        ff += [[o + i, o + (i + 1) % n, ci] if flip else [o + (i + 1) % n, o + i, ci] for i in range(n)]
    b.P('boot' + s, shoes, 'foot' + s, 50).add(vv, ff)
    # the shaft: round the ankle, from inside the boot to above the shin's end
    sh = b.P('bootTop' + s, shoes, lambda p, s=s, y0=ft[1]: {'foot' + s: 1 - smooth(y0 - 0.01, y0 + 0.05, p[1]), 'knee' + s: smooth(y0 - 0.01, y0 + 0.05, p[1])}, 50)
    tube(sh, (ft[0], 0.03 * H, ft[2] - 0.01 * H), (ft[0], ft[1] + 0.035 * H, ft[2]), 0.0245 * H, 0.0235 * H, 8)


def build_bee(name):
    # LBA2's Mosquibee: a big upright oval abdomen (the original's ±0.11 H, 0.29–0.71 H), a small head forward on
    # top with two great eyes, a long proboscis and curled antennae, two long wings on the back, thin dark legs
    # CAST-POLISH (part 3): compound eyes of facets with a brow ridge (lashes on the matron), a face plate, mandibles and a
    # proboscis with a bulb and a lip; the talking mouth is a pair of lenses either side of the proboscis's root; a collar of
    # fuzz; wings with veins and a hind pair; a stinger; jointed legs; foreleg hands with claws and a thumb
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    cp = cast_of(name)
    H = S['height'] * 0.98
    body, stripe, dark, eyec, wing = L.get('tunic', '#d8a040'), L.get('tunicTrim', '#5a3a1a'), L.get('skin', '#5a4a4a'), L.get('eyes', '#3a8a3a'), L.get('wing', '#7ac0a8')
    b = Builder(name, B)
    hipsY, headY, neckY = bp('hips')[1], bp('head')[1], bp('neck')[1]
    def w_abd(p):
        k = smooth(hipsY - 0.1, hipsY + 0.25, p[1])
        return {'hips': 1 - k, 'torso': k}
    R = 0.115 * H * (L.get('belly', 0) * 2 + 1)
    ys = [0.29, 0.31, 0.36, 0.45, 0.55, 0.64, 0.69, 0.71]
    ks = [0.25, 0.6, 0.88, 1.0, 0.97, 0.75, 0.42, 0.12]
    rings = [ell(y * H, R * k, R * k * 0.95, 16, cz=-0.01 * H) for y, k in zip(ys, ks)]
    bands = [(0.35 * H, body)]
    if L.get('stripes', True):
        bands += [(0.41 * H, stripe), (0.47 * H, body), (0.53 * H, stripe), (9e9, body)]
    else:
        bands += [(9e9, body)]
    banded(b, 'abdomen', rings, bands, w_abd)
    tube(b.P('stinger', shade(dark, 0.8), w_abd, 40), (0, 0.34 * H, -0.07 * H), (0, 0.27 * H, -0.135 * H), 0.024 * H, 0.004 * H, 6)
    if L.get('pouch'):
        # (CAST-VARIANTS-2: a porter's satchel: a strap from the front of the right shoulder across the abdomen's front to a
        # bag on the left side, the strap laid on the abdomen's surface; the bag's flap a darker multiple of the pouch's hex)
        def abd_r(y):
            t = y / H
            for i in range(len(ys) - 1):
                if ys[i] <= t <= ys[i + 1]:
                    f = (t - ys[i]) / (ys[i + 1] - ys[i])
                    return R * (ks[i] + (ks[i + 1] - ks[i]) * f)
            return R * ks[-1]
        pc_ = L['pouch']
        strap_ = []
        for i in range(9):
            t = i / 8
            phi = math.radians(40 - 135 * t)   # (from the front-right, over the front, to the left side)
            y = (0.655 - 0.17 * t) * H
            r = abd_r(y) + 0.006 * H
            strap_.append((math.sin(phi) * r, y, -0.01 * H + math.cos(phi) * r * 0.95))
        cord(b.P('strap', shade(pc_, 0.8), w_abd, 40), strap_, 0.007 * H, 5, closed=False)
        yb = 0.47 * H
        xr = abd_r(yb)
        box(b.P('pouch', pc_, w_abd, 35), -xr - 0.05 * H, -xr + 0.012 * H, yb - 0.055 * H, yb + 0.03 * H, -0.06 * H, 0.05 * H)
        box(b.P('pouchFlap', shade(pc_, 0.75), w_abd, 35), -xr - 0.056 * H, -xr - 0.04 * H, yb - 0.005 * H, yb + 0.036 * H, -0.062 * H, 0.052 * H)
    # thorax collar and neck
    tube(b.P('neck', dark, lambda p: {'torso': 1 - smooth(neckY, headY, p[1]), 'head': smooth(neckY, headY, p[1])}, 50), (0, 0.69 * H, 0.0), (0, 0.76 * H, 0.03 * H), 0.05 * H, 0.04 * H, 8)
    fuzz = b.P('fuzz', cp.get('fuzz') or shade(body, 0.82), 'torso', 60)
    for k in range(0 if (cp.get('scarf') or cp.get('envoyCoat')) else 10):   # a ruff of fuzz round the thorax (ORDER-124: under the flier's scarf, none)
        a = 2 * math.pi * k / 10
        tube(fuzz, (math.sin(a) * 0.05 * H, 0.685 * H, 0.0 + math.cos(a) * 0.045 * H), (math.sin(a) * 0.088 * H, 0.705 * H + 0.012 * H * (k % 2), 0.0 + math.cos(a) * 0.08 * H), 0.014 * H, 0.0015 * H, 4, cap=False)
    # head: a flattened oval forward of the neck, the compound eyes on its upper sides, the face plate and mandibles, the proboscis
    hc = (0, 0.79 * H, 0.07 * H)
    hp_ = b.P('head', dark, 'head', 60)
    sphere(hp_, hc, 0.075 * H, 10, 7, (1.25, 0.8, 1.35))
    if cp.get('scarf'):
        # (ORDER-124, the flier: a scarf wound round the neck over the fuzz, its two ends streaming back over the wings' root)
        sc_ = cp['scarf']
        loop_ = [(math.sin(2 * math.pi * (k + 0.5) / 8) * 0.075 * H, 0.72 * H, 0.02 * H + math.cos(2 * math.pi * (k + 0.5) / 8) * 0.078 * H) for k in range(8)]
        cord(b.P('scarf', sc_, 'torso', 60), loop_, 0.027 * H, 4, True)   # (as full in front as the ruff it covers: the open mouth reads against it as against the ruff)
        for sxx in (1, -1):
            tube(b.P('scarfEnd', shade(sc_, 0.9), 'torso', 60), (sxx * 0.02 * H, 0.705 * H, -0.05 * H), (sxx * 0.05 * H, 0.59 * H, -0.12 * H), 0.024 * H, 0.012 * H, 4, cap=False, squash=0.35)
    if cp.get('envoyCoat'):
        # ORDER-125 (chapter 17: Zeelich's envoy): formal dress. The abdomen is the violet coat (the look's plain body); over it a
        # gold stand-up collar round the thorax (in place of the fuzz ruff; its top no higher than the ruff's, under the open
        # mouth), a gold edge down the coat's front with three gold
        # buttons, a rose sash from the right shoulder across the front to a rosette on the left hip, and a document case (a
        # sealed tube with gold caps) hung from the sash behind the hip
        gc_ = cp['envoyCoat']
        def ab_r(y):
            t = y / H
            for i in range(len(ys) - 1):
                if ys[i] <= t <= ys[i + 1]:
                    return R * (ks[i] + (ks[i + 1] - ks[i]) * (t - ys[i]) / (ys[i + 1] - ys[i]))
            return R * ks[-1]
        loft(b.P('envoyCollar', gc_, 'torso', 50), [ell(0.665 * H, 0.066 * H, 0.064 * H, 12, cz=0.004 * H), ell(0.69 * H, 0.072 * H, 0.07 * H, 12, cz=0.01 * H),
                                                    ell(0.714 * H, 0.068 * H, 0.066 * H, 12, cz=0.016 * H)], cap_bottom=False, cap_top=False)
        loft(b.P('envoyCollarIn', shade(body, 0.7), 'torso', 50), [ell(0.714 * H, 0.06 * H, 0.058 * H, 12, cz=0.016 * H), ell(0.675 * H, 0.056 * H, 0.054 * H, 12, cz=0.006 * H)], cap_bottom=False, cap_top=False)
        edge_ = [(0.0, y_ * H, -0.01 * H + ab_r(y_ * H) * 0.95 + 0.004 * H) for y_ in (0.655, 0.62, 0.57, 0.51, 0.45, 0.39, 0.345)]
        cord(b.P('envoyEdge', gc_, w_abd, 40), edge_, 0.0055 * H, 4, closed=False)
        for y_ in (0.6, 0.53, 0.46):
            sphere(b.P('envoyBtn', shade(gc_, 1.1), w_abd, 40), (0.018 * H, y_ * H, -0.01 * H + ab_r(y_ * H) * 0.95 + 0.006 * H), 0.009 * H, 5, 3, (1.0, 1.0, 0.6), exact=True)
        sc_ = cp.get('sash', '#d85a90')
        sv_, sf_ = [], []
        for i in range(9):
            t = i / 8
            phi = math.radians(-38 + 128 * t)   # (from the front of the right shoulder across the front to the left side)
            y = (0.655 - 0.21 * t) * H
            r = ab_r(y) + 0.007 * H
            c_ = Vector((math.sin(phi) * r, y, -0.01 * H + math.cos(phi) * r * 0.95))
            sv_ += [tuple(c_ + Vector((0, 0.026 * H, 0))), tuple(c_ - Vector((0, 0.026 * H, 0)))]
        for i in range(8):
            f_ = [2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2]
            a_, c_, d_ = (Vector(sv_[k]) for k in (f_[0], f_[1], f_[3]))
            out_ = Vector((a_.x, 0, a_.z + 0.01 * H))
            sf_.append(f_ if (c_ - a_).cross(d_ - a_).dot(out_) > 0 else f_[::-1])
        b.P('sash', sc_, w_abd, 40).add(sv_, sf_)
        ry_ = 0.445 * H
        rp_ = Vector((math.sin(math.radians(90)) * (ab_r(ry_) + 0.012 * H), ry_, -0.01 * H))
        sphere(b.P('rosette', sc_, w_abd, 40), tuple(rp_), 0.03 * H, 8, 4, (0.45, 1.0, 1.0), exact=True)
        sphere(b.P('rosetteBoss', gc_, w_abd, 40), tuple(rp_ + Vector((0.012 * H, 0, 0))), 0.011 * H, 5, 3, (0.6, 1.0, 1.0), exact=True)
        dcc_ = cp.get('docCase')
        if dcc_:
            xr_ = ab_r(0.42 * H) + 0.03 * H
            d0_, d1_ = (xr_, 0.47 * H, -0.075 * H), (xr_ + 0.004 * H, 0.33 * H, -0.02 * H)
            tube(b.P('docCase', dcc_, w_abd, 40), d0_, d1_, 0.024 * H, 0.024 * H, 8)
            for e_ in (d0_, d1_):
                sphere(b.P('docCap', gc_, w_abd, 40), e_, 0.027 * H, 8, 3, (1.0, 0.55, 1.0), exact=True)
            facet(b.P('docSeal', '#a8283a', w_abd, 40), (xr_ + 0.025 * H, 0.4 * H, -0.048 * H), (1, 0, 0), 0.011 * H, 6)
            cord(b.P('docCord', shade(sc_, 0.75), w_abd, 40), [tuple(rp_), (xr_, 0.47 * H, -0.06 * H)], 0.004 * H, 4, closed=False)
    hfront = lambda x, y: hc[2] + 0.101 * H * math.sqrt(max(0.05, 1 - (x / (0.094 * H)) ** 2 - ((y - hc[1]) / (0.06 * H)) ** 2)) - 0.002 * H
    for sxx in (1, -1):
        E = Vector((sxx * 0.062 * H, 0.828 * H, 0.148 * H))
        semi = (0.045 * H, 0.0525 * H, 0.0475 * H)
        sphere(b.P('eyeBall', eyec, 'head', 70), tuple(E), 0.05 * H, 10, 7, (0.9, 1.05, 0.95))
        fd = b.P('facet', shade(eyec, 0.62), 'head', 70)
        fh = b.P('facetHi', shade(eyec, 1.3), 'head', 70)
        o = Vector((sxx * 0.5, 0.3, 0.8)).normalized()
        t1 = o.cross(Vector((0, 1, 0))).normalized()
        t2 = o.cross(t1).normalized()
        dirs = [(o, fh, 0.0)] + [((o * math.cos(0.64) + (t1 * math.cos(2 * math.pi * k / 6) + t2 * math.sin(2 * math.pi * k / 6)) * math.sin(0.64)).normalized(), fd, 0.0) for k in range(6)]
        for d, part, rot in dirs:
            P_ = Vector((E.x + semi[0] * d.x, E.y + semi[1] * d.y, E.z + semi[2] * d.z))
            nrm = Vector((d.x / semi[0], d.y / semi[1], d.z / semi[2])).normalized()
            facet(part, tuple(P_ + nrm * 0.0016 * H), tuple(nrm), 0.0125 * H, 6, rot)
        sphere(b.P('glint', '#e8fff0', 'head', 70), (sxx * 0.066 * H, 0.85 * H, 0.185 * H), 0.009 * H, 5, 4)
        bs_ = cp.get('browS', 1.0)
        tube(b.P('brow', shade(dark, 0.7), 'head', 40), (sxx * 0.012 * H, 0.874 * H, 0.172 * H), (sxx * 0.072 * H, 0.9 * H, 0.152 * H), 0.0105 * H * bs_, 0.007 * H * bs_, 5)
        if cp.get('lashes'):   # the matron's lashes: three fine curls off the outer upper eye
            for j in range(3):
                dd = Vector((sxx * (0.6 + 0.12 * j), 0.62 - 0.14 * j, 0.5)).normalized()
                P_ = Vector((E.x + semi[0] * dd.x, E.y + semi[1] * dd.y, E.z + semi[2] * dd.z))
                tube(b.P('lash', shade(dark, 0.55), 'head', 30), tuple(P_), tuple(P_ + dd * 0.022 * H + Vector((sxx * 0.003 * H, 0.008 * H, 0))), 0.0035 * H, 0.001 * H, 3, cap=False)
        ant = b.P('antenna', dark, 'head', 40)
        pts = [(sxx * 0.02 * H, 0.86 * H, 0.12 * H), (sxx * 0.025 * H, 0.97 * H, 0.15 * H), (sxx * 0.03 * H, 1.0 * H, 0.21 * H), (sxx * 0.03 * H, 0.985 * H, 0.27 * H)]
        if not os.environ.get('CONNECT_OLD'):   # (CONNECT-1: the stalk's root 1-1.5 cm off the head: it grows from inside it now)
            pts = [(sxx * 0.016 * H, 0.84 * H, 0.105 * H)] + pts
        for i in range(len(pts) - 1):
            tube(ant, pts[i], pts[i + 1], 0.008 * H, 0.006 * H, 5)
        sphere(ant, pts[-1], 0.012 * H, 5, 4)
        tube(b.P('mandible', shade(dark, 0.7), 'head', 40), (sxx * 0.084 * H, 0.775 * H, 0.108 * H), (sxx * 0.064 * H, 0.73 * H, 0.185 * H), 0.012 * H, 0.002 * H, 5)
    sphere(b.P('facePlate', shade(dark, 1.4), 'head', 60), (0, 0.8 * H, 0.168 * H), 0.03 * H, 7, 5, (1.0, 0.85, 0.55))
    # the proboscis: a bulb at the root, a straw curving a little down, a pale lip at the tip
    pr = L.get('proboscis', '#2a2020')
    pb = b.P('proboscis', pr, 'head', 40)
    sphere(pb, (0, 0.785 * H, 0.172 * H), 0.024 * H, 7, 5, (1.0, 0.95, 0.8))
    tube(pb, (0, 0.785 * H, 0.172 * H), (0, 0.778 * H, 0.3 * H), 0.016 * H, 0.011 * H, 6)
    tube(pb, (0, 0.778 * H, 0.3 * H), (0, 0.765 * H, 0.42 * H), 0.011 * H, 0.007 * H, 6)
    tube(pb, (0, 0.765 * H, 0.42 * H), (0, 0.752 * H, 0.5 * H), 0.007 * H, 0.0035 * H, 6)
    sphere(b.P('proboscisTip', shade(pr, 3.2), 'head', 40), (0, 0.75 * H, 0.505 * H), 0.007 * H, 5, 4)
    # the talking mouth: a lens either side of the proboscis's root, on the face plate's level
    hh_ = 0.015 * H
    lens_ = []
    for sxx in (1, -1):
        mp_, ml_, mt_ = mouth_lens(sxx * 0.046 * H, 0.762 * H, 0.026 * H, hh_, 0.008 * H * cp.get('mouthLift', 1.0), hfront, 9, 0.003)
        lens_.append(ml_)
    b.mouth((0.0, 0.762 * H, mp_[2]), [(lens_[0], cp.get('lip', '#7a2a30')), (lens_[1], cp.get('lip', '#7a2a30'))], rest=0.3, drop=-0.35 * hh_, tilt=mt_)
    # wings: two long flat leaves on the back, angled up and out, and a shorter hind pair below, with veins
    def leaf(sxx, base, span, rise, back, vamp, col, nm, vein):
        w = b.P(nm, col, 'torso', 30)
        pts = []
        K = 14
        for k in range(K):
            t = 2 * math.pi * k / K
            u = 0.5 + 0.5 * math.cos(t)               # 0 at the base, 1 at the tip
            v = math.sin(t) * vamp * (0.4 + 0.6 * math.sin(math.pi * min(1, u * 1.1)))
            pts.append((base[0] + sxx * (u * span), base[1] + u * rise + v, base[2] - u * back))
        w.add(pts + [(x, y, z + 0.004) for x, y, z in pts], [list(range(K)), list(reversed(range(K, 2 * K)))])
        vn = b.P(nm + 'Vein', vein, 'torso', 30)
        at = lambda u, v=0.0: (base[0] + sxx * u * span, base[1] + u * rise + v, base[2] - u * back + 0.002)
        tube(vn, at(0.02), at(0.86), 0.0032 * H, 0.0015 * H, 3, cap=False)
        tube(vn, at(0.35), at(0.78, vamp * 0.55), 0.002 * H, 0.001 * H, 3, cap=False)
        tube(vn, at(0.35), at(0.78, -vamp * 0.55), 0.002 * H, 0.001 * H, 3, cap=False)
    for sxx in (1, -1):
        leaf(sxx, (sxx * 0.03 * H, 0.66 * H, -0.09 * H), 0.16 * H, 0.1 * H, 0.32 * H, 0.07 * H, wing, 'wing', shade(wing, 0.55))
        leaf(sxx, (sxx * 0.03 * H, 0.63 * H, -0.09 * H), 0.12 * H, 0.035 * H, 0.22 * H, 0.05 * H, shade(wing, 0.88), 'wingHind', shade(wing, 0.5))
    # thin legs, with a knee joint; the forelegs as arms with an elbow, a hand with three claws and a thumb
    limb_legs(b, bp, dark, dark, 0.03, 0.02, 0.1 * H * 0.8, 0.03, ZH=H)
    jt = shade(dark, 1.6)
    for s, sx in (('L', 1), ('R', -1)):
        kn, ft = bp('knee' + s), bp('foot' + s)
        sphere(b.P('knee' + s, jt, 'knee' + s, 50), kn, 0.028, 6, 4)
        for k in (-1, 0, 1):   # three toes on each flat foot
            tube(b.P('toe' + s, shade(dark, 0.7), 'foot' + s, 30), (ft[0] + k * 0.014, 0.014, ft[2] + 0.1 * H * 0.6), (ft[0] + k * 0.02, 0.006, ft[2] + 0.1 * H * 0.8 + 0.05), 0.011, 0.002, 4)
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        if os.environ.get('CONNECT_OLD'):
            tube(b.P('upper' + s, dark, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50), (sx * R * 0.8, sh[1], sh[2] + 0.02), el, 0.022, 0.018, 6)
        else:
            # (CONNECT-1: the foreleg began 3 cm out from the thorax, in the air beside the head; it starts inside the thorax now)
            s0 = (sx * R * 0.3, sh[1] - 0.01, sh[2] + 0.02)
            tube(b.P('upper' + s, dark, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50), s0, el, 0.022, 0.018, 6)
        tube(b.P('fore' + s, dark, 'el' + s, 50), el, hd, 0.018, 0.014, 6)
        sphere(b.P('elbow' + s, jt, 'el' + s, 50), el, 0.021, 6, 4)
        hnd = b.P('hand' + s, dark, 'hand' + s, 50)
        sphere(hnd, hd, 0.026, 6, 4)
        cl = b.P('claw' + s, shade(dark, 0.6), 'hand' + s, 30)
        for k in (-1, 0, 1):
            tube(cl, (hd[0] + k * 0.009, hd[1] - 0.01, hd[2] + 0.006), (hd[0] + k * 0.017, hd[1] - 0.058, hd[2] + 0.03), 0.0095, 0.0015, 4)
        tube(hnd, (hd[0] - sx * 0.014, hd[1] + 0.002, hd[2] + 0.012), (hd[0] - sx * 0.032, hd[1] - 0.02, hd[2] + 0.038), 0.009, 0.0035, 4)
    if L.get('crown'):
        cr = b.P('crown', L['crown'], 'head', 30)
        for k in range(5):
            a = 2 * math.pi * k / 5
            tube(cr, (math.sin(a) * 0.03 * H, 0.84 * H, 0.07 * H + math.cos(a) * 0.03 * H), (math.sin(a) * 0.035 * H, 0.89 * H, 0.07 * H + math.cos(a) * 0.035 * H), 0.008 * H, 0.002 * H, 4)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_mole(name):
    # Zeelich's moles (bodies 194, 323, 327, 336: 0.94 of Twinsen's height): a robed pear of a body (±0.19 H, deep
    # ±0.16, from 0.24 H to the rounded top at 0.92 H), no neck: the head is a long pale snout reaching forward
    # from the top of the robe to +0.5 H, small dark eyes on it, a yellow lip under it; long pale arms hanging well
    # out from the sides (±0.31–0.37 H), pale legs and big pale feet pointing forward
    # CAST-POLISH (part 3): a rounded skull the snout grows from, ears, a dark nose and whiskers; the small eyes are beads under
    # a heavy lid; the talking mouth a long line down each side of the snout, opening as it speaks; digging claws
    # on the hands and feet and a thumb; the robe with a hem band, a collar and a belt (the homemaker's apron with a bib, straps and a pocket)
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    cp = cast_of(name)
    H = S['height'] * 0.98
    robe, pale, lip, apron = L.get('tunic', '#5a5068'), L.get('skin', '#e8e0d8'), L.get('lip', '#f0c060'), L.get('apron')
    b = Builder(name, B)
    hipsY, headY, neckY = bp('hips')[1], bp('head')[1], bp('neck')[1]
    def w_b(p):
        y = p[1]
        hd = smooth(neckY, headY + 0.1, y)
        k = smooth(hipsY - 0.1, hipsY + 0.25, y)
        return {kk: v for kk, v in (('hips', 1 - k), ('torso', k * (1 - hd)), ('head', k * hd)) if v > 0}
    secs = [(0.24, 0.17, 0.14), (0.26, 0.19, 0.16), (0.30, 0.19, 0.16), (0.4, 0.19, 0.16), (0.56, 0.185, 0.155), (0.65, 0.172, 0.15), (0.74, 0.15, 0.14), (0.82, 0.12, 0.12), (0.88, 0.08, 0.09), (0.92, 0.03, 0.04)]
    if cp.get('robeK'):   # (ORDER-124: a slimmer or broader robe)
        secs = [(y, hw * cp['robeK'], zf * cp['robeK']) for y, hw, zf in secs]
    rings = [ring(y * H, hw * H, zf * H, -zf * H, BODY_N, 0.8) for y, hw, zf in secs]
    trimc = cp.get('trim') or (shade(apron, 0.78) if apron else shade(robe, 1.7))
    bands = [(0.30 * H, trimc), (0.4 * H, apron), (9e9, robe)] if apron else [(0.30 * H, trimc), (9e9, robe)]
    banded(b, 'robe', rings, bands, w_b, cap0=True, cap1=True)
    sec4 = [(y * H, hw * H, zf * H, -zf * H) for y, hw, zf in secs]
    rz = lambda x, y: ring_z(sec4, 0.8, x, y)
    def band(nm, col, y0, y1, k=1.04):
        rr = []
        for yy in (y0, y1):
            for (ya, wa, za), (yb, wb, zb_) in zip(secs, secs[1:]):
                if ya <= yy / H <= yb:
                    t = (yy / H - ya) / (yb - ya)
                    hw, zf = wa + (wb - wa) * t, za + (zb_ - za) * t
                    break
            rr.append(ring(yy, hw * H * k, zf * H * k, -zf * H * k, BODY_N, 0.8))
        loft(b.P(nm, col, w_b, 50), rr)
    band('collar', trimc, 0.79 * H, 0.83 * H, 1.05)
    if not apron:   # a belt with a brass buckle
        band('belt', shade(robe, 0.62), 0.5 * H, 0.535 * H, 1.035)
        box(b.P('buckle', '#c8a050', w_b, 30), -0.022 * H, 0.022 * H, 0.5 * H, 0.535 * H, 0.163 * H, 0.172 * H)
    else:   # the apron: a bib to the chest on straps, a pocket
        ys_b = [0.40 * H, 0.49 * H, 0.58 * H]
        xs_b = [[w * H * (i / 3 * 2 - 1) for i in range(4)] for w in (0.12, 0.10, 0.075)]
        surf_grid(b.P('bib', apron, w_b, 30), xs_b, ys_b, rz, 0.006 * H)
        for sxx in (1, -1):
            surf_grid(b.P('strap', shade(apron, 0.85), w_b, 30), [[sxx * (0.055 - 0.014 * j * 0.0) * H + dx * H for dx in (-0.007, 0.007)] for j in range(4)], [0.58 * H, 0.64 * H, 0.70 * H, 0.77 * H], rz, 0.007 * H)
        surf_grid(b.P('pocket', shade(apron, 0.8), w_b, 30), [[-0.055 * H, 0.0, 0.055 * H]] * 3, [0.315 * H, 0.345 * H, 0.375 * H], rz, (0.006 if os.environ.get('CONNECT_OLD') else 0.002) * H)   # (CONNECT-1: on the apron, not 1.2 cm off it)
    if cp.get('stole'):
        # (ORDER-124, the chaplain: a stole over the shoulders, its two bands hanging down the robe's front to the hem)
        for sxx in (1, -1):
            xs_ = [[sxx * 0.06 * H - 0.017 * H, sxx * 0.06 * H + 0.017 * H] if sxx > 0 else [sxx * 0.06 * H - 0.017 * H, sxx * 0.06 * H + 0.017 * H]] * 5
            surf_grid(b.P('stole', cp['stole'], w_b, 30), xs_, [0.32 * H, 0.45 * H, 0.58 * H, 0.7 * H, 0.79 * H], rz, 0.008 * H)
    # the skull: a rounded cranium the snout grows from, ears on it
    sk = b.P('skull', pale, 'head', 60)
    sphere(sk, (0, 0.885 * H, 0.06 * H), 0.1 * H, 10, 7, (0.95, 0.93, 1.0))
    for sxx in (1, -1):
        sphere(b.P('ear', pale, 'head', 60), (sxx * 0.088 * H, 0.95 * H, 0.035 * H), 0.034 * H, 7, 5, (0.45, 1.0, 0.9))
        sphere(b.P('earIn', cp.get('earIn', '#e0a8a0'), 'head', 60), (sxx * 0.095 * H, 0.95 * H, 0.04 * H), 0.022 * H, 6, 4, (0.35, 0.95, 0.85))
    if cp.get('minerCap') and L.get('hat'):
        # CAST-POLISH-ISLES (zmole1_b): a miner's cap on the crown between the ears (they come out at its sides), a band, a
        # peak over the snout's root and a lamp on its front; the hat's hex, the band and the lamp's housing darker multiples
        hc = L['hat']
        cz_ = 0.05 * H
        sphere(b.P('hat', hc, 'head', 45), (0, 0.94 * H, cz_), 0.1 * H, 12, 6, (1.0, 0.72, 1.05))
        loft(b.P('hatBand', shade(hc, 0.7), 'head', 45), [ell(0.918 * H, 0.1 * H, 0.104 * H, 16, cz=cz_), ell(0.918 * H, 0.106 * H, 0.11 * H, 16, cz=cz_), ell(0.942 * H, 0.106 * H, 0.11 * H, 16, cz=cz_), ell(0.942 * H, 0.1 * H, 0.104 * H, 16, cz=cz_)])
        visor(b.P('hatPeak', hc, 'head', 35), 0, 0.925 * H, cz_, 0.1 * H, 0.16 * H, 0.85, 0.014 * H, 0.009 * H, 8)
        lz = cz_ + 0.098 * H
        tube(b.P('lamp', shade(hc, 0.6), 'head', 40), (0, 0.965 * H, lz - 0.012 * H), (0, 0.965 * H, lz + 0.02 * H), 0.024 * H, 0.027 * H, 10)
        disc(b.P('lampGlass', '#f4e8b0', 'head', 30), (0, 0.965 * H, lz + 0.0205 * H), 0.021 * H, 10, 'z', 0.0)
    if L.get('hood'):
        # CHARS-175 (P177: on Zeelich's sunny surface the Wannies wear dark hoods against the sun): a deep hood over the skull
        # and the ears, set back so the brow, the eyes and the snout come out of it, and a short cowl over the shoulders
        hc_ = L['hood']
        sphere(b.P('hood', hc_, 'head', 45), (0, 0.905 * H, 0.02 * H), 0.122 * H, 12, 8, (1.0, 1.0, 0.92))
        loft(b.P('cowl', hc_, w_b, 45), [ell(0.86 * H, 0.105 * H, 0.1 * H, 14, cz=0.0), ell(0.8 * H, 0.165 * H, 0.15 * H, 14, cz=0.0), ell(0.74 * H, 0.2 * H, 0.17 * H, 14, cz=0.0)])
    if cp.get('skullcap'):   # (ORDER-124, the chaplain: a round cap on the crown between the ears)
        kc_ = b.P('skullcap', cp['skullcap'], 'head', 60)
        sphere(kc_, (0, 0.885 * H, 0.055 * H), 0.104 * H, 10, 8, (0.97, 0.95, 1.02), exact=True)
        kc_.f = [f for f in kc_.f if sum(kc_.v[i][1] for i in f) / len(f) > 0.948 * H]
    tf = b.P('tuft', shade(pale, 0.8), 'head', 40)
    for k in range(cp.get('tufts', 3)):
        a = (k - (cp.get('tufts', 3) - 1) / 2) * 0.55
        tube(tf, (math.sin(a) * 0.02 * H, 0.962 * H, 0.04 * H), (math.sin(a) * 0.045 * H, 0.99 * H + 0.008 * H * (k % 2), 0.01 * H), 0.014 * H, 0.002 * H, 4, cap=False)
    # the snout: from the front of the skull, forward and a little down, pale; the lip under it, a dark nose at its tip
    sp = [(0, 0.86 * H, 0.08 * H), (0, 0.875 * H, 0.22 * H), (0, 0.87 * H, 0.38 * H), (0, 0.855 * H, 0.5 * H)]
    sr = [0.085 * H, 0.06 * H, 0.04 * H, 0.014 * H]
    sn = b.P('snout', pale, 'head', 50)
    for i in range(3):
        tube(sn, sp[i], sp[i + 1], sr[i], sr[i + 1], 9, squash=0.8)
    tube(b.P('lip', lip, 'head', 50), (0, 0.83 * H, 0.12 * H), (0, 0.835 * H, 0.42 * H), 0.04 * H, 0.008 * H, 7, squash=0.5)
    sphere(b.P('nose', '#3a2a30', 'head', 60), (0, 0.855 * H, 0.505 * H), 0.019 * H, 7, 5, (1.0, 0.9, 1.0))
    for sxx in (1, -1):   # whiskers
        for k in (-1, 0, 1):
            tube(b.P('whisker', shade(pale, 0.5), 'head', 20), (sxx * 0.034 * H, 0.858 * H + k * 0.008 * H, 0.33 * H), (sxx * 0.13 * H, 0.858 * H + k * 0.03 * H, 0.345 * H), 0.0032 * H, 0.0008 * H, 3, cap=False)
    # the snout's side surface at (z, y): its centre line and radius by z, the tube squashed to 0.8 across
    def snout_at(zz):
        for i in range(3):
            if sp[i][2] <= zz <= sp[i + 1][2]:
                t = (zz - sp[i][2]) / (sp[i + 1][2] - sp[i][2])
                return sp[i][1] + (sp[i + 1][1] - sp[i][1]) * t, sr[i] + (sr[i + 1] - sr[i]) * t
        return sp[-1][1], sr[-1]
    def snout_x(zz, yy):
        yc, r = snout_at(zz)
        return 0.8 * r * math.sqrt(max(0.02, 1 - ((yy - yc) / r) ** 2)) * 0.97 + 0.005 * H
    # the eyes: a bead on each side of the snout, a heavy lid and a brow; mole1's are small, mole2's a little larger
    ew = cp.get('eyeW', 0.018) * H
    for sxx in (1, -1):
        ec = Vector((sxx * snout_x(0.2 * H, 0.895 * H), 0.895 * H, 0.2 * H))
        nrm = Vector((sxx * 0.9, 0.35, 0.12)).normalized()
        a2 = (Vector((0, 1, 0)) - nrm * nrm.y).normalized()   # up along the snout's side
        a1 = a2.cross(nrm).normalized()                       # (a1 x a2 = nrm: the polygons face outward; a1 points back on the left side, forward on the right)
        fw = 1 if a1.z > 0 else -1
        pt = lambda cx, cy, off=0.0: tuple(ec + nrm * (0.003 * H + off) + a1 * cx + a2 * cy)
        ts = [2 * math.pi * k / 10 for k in range(10)]
        bead = [pt(ew * math.cos(t), ew * 0.92 * math.sin(t)) for t in ts]
        pupil = [pt(ew * 0.55 * math.cos(t) + ew * 0.12 * fw, ew * 0.55 * math.sin(t), 0.003 * H) for t in ts]
        glint = [pt(ew * 0.22 * math.cos(t) + ew * 0.38 * fw, ew * 0.22 * math.sin(t) + ew * 0.34, 0.006 * H) for t in ts[::2]]
        k = 6
        lo = [pt(1.08 * ew * math.cos(math.radians(170 - 140 * i / (k - 1))), 0.92 * ew * math.sin(math.radians(170 - 140 * i / (k - 1))) * 0.95 - ew * 0.04, 0.004 * H) for i in range(k)]
        up = [pt(1.16 * ew * math.cos(math.radians(170 - 140 * i / (k - 1))), (1.0 + cp.get('lidT', 0.55)) * ew * math.sin(math.radians(170 - 140 * i / (k - 1))) + ew * 0.05, 0.004 * H) for i in range(k)]
        lid = lo + list(reversed(up))
        if (Vector(lid[1]) - Vector(lid[0])).cross(Vector(lid[k * 2 - 2]) - Vector(lid[0])).dot(nrm) < 0:
            lid = lid[::-1]
        # (static parts of the body mesh, not blinking eye groups: the moles had no eye meshes, and the budget is one more call, the mouth)
        flat_poly(b.P('eye', L.get('eyes', '#2a1a1a'), 'head', 30), bead, nrm)
        flat_poly(b.P('pupil', '#0a0808', 'head', 30), pupil, nrm)
        flat_poly(b.P('glint', '#f4f0ee', 'head', 30), glint, nrm)
        b.P('lid', shade(pale, cp.get('lidShade', 0.5)), 'head', 30).add(lid, [list(t) for t in strip_tris(len(lid))])
        bw = cp.get('browS', 1.0)
        tube(b.P('brow', cp.get('browCol') or shade(pale, 0.78), 'head', 40), (sxx * 0.04 * H, 0.93 * H, 0.125 * H), (sxx * 0.056 * H, 0.918 * H, 0.268 * H), 0.012 * H * bw, 0.007 * H * bw, 5)
        if cp.get('lashes'):
            for j in range(3):
                tube(b.P('lash', shade(pale, 0.4), 'head', 30), tuple(ec + nrm * 0.004 * H + a1 * (fw * ew * (0.7 + 0.35 * j)) + a2 * ew * 0.4), tuple(ec + nrm * 0.016 * H + a1 * (fw * ew * (1.0 + 0.5 * j)) + a2 * ew * 1.5), 0.003 * H, 0.001 * H, 3, cap=False)
    # the talking mouth: a long lens down each side of the snout (facing outward), shut to a dark line, opening as it speaks
    zc_, hwz, cy, hhm = 0.275 * H, 0.125 * H, 0.855 * H, 0.016 * H
    lens_ = []
    for sxx in (1, -1):
        lo, up = [], []
        for i in range(9):
            u = i / 8 * 2 - 1
            zz = zc_ + u * hwz
            t = max(0.0, 1.0 - abs(u) ** 2.2) ** 0.62
            xs_ = sxx * snout_x(zz, cy)
            lo.append((xs_, cy - hhm * t, zz))
            up.append((xs_, cy + hhm * t, zz))
        # (a lens facing +x runs its lower edge from the front to the back; facing -x from the back to the front)
        poly = lo + list(reversed(up))
        if sxx > 0:
            poly = list(reversed(lo)) + up
        lens_.append(poly)
    b.mouth((0.0, cy, zc_), [(lens_[0], cp.get('lipIn', '#4a1a22')), (lens_[1], cp.get('lipIn', '#4a1a22'))], rest=0.3, drop=-0.4 * hhm, tilt=0.0)
    # arms: long and pale, hanging well out from the sides; a cuff, a spade of a hand with digging claws and a thumb
    claw = shade(pale, 0.45)
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        out = lambda p, k: (p[0] + sx * k * H, p[1], p[2] + 0.06 * H)
        a0, e2, h2 = (sx * 0.16 * H, 0.74 * H, 0.06 * H), out(el, 0.12), out(hd, 0.14)
        # (the sleeve's end is all the forearm's by the elbow, where the forearm starts: it was 60/40 there and the two came
        # 5 cm apart when he gestured)
        tube(b.P('upper' + s, robe, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.09, e + 0.005, p[1]), 'el' + s: smooth(e + 0.09, e + 0.005, p[1])}, 50), a0, e2, 0.055, 0.045, 8)
        tube(b.P('fore' + s, pale, 'el' + s, 50), e2, h2, 0.045, 0.04, 8)
        tube(b.P('cuff' + s, trimc, 'el' + s, 40), lerp(e2, h2, -0.02), lerp(e2, h2, 0.14), 0.05, 0.048, 8)
        pc = (h2[0], h2[1] - 0.03, h2[2])
        hnd = b.P('hand' + s, pale, 'hand' + s, 50)
        sphere(hnd, pc, 0.045, 7, 5, (0.8, 1.2, 1.0))
        cl = b.P('claw' + s, claw, 'hand' + s, 30)
        for k in (-1, 0, 1):
            tube(cl, (pc[0] + k * 0.026, pc[1] - 0.04, pc[2] + 0.02), (pc[0] + k * 0.036, pc[1] - 0.105, pc[2] + 0.055), 0.017, 0.002, 4)
        tube(hnd, (pc[0] - sx * 0.032, pc[1] + 0.01, pc[2] + 0.018), (pc[0] - sx * 0.05, pc[1] - 0.02, pc[2] + 0.07), 0.015, 0.006, 5)
    limb_legs(b, bp, pale, pale, 0.075, 0.065, 0.22 * H, 0.085, ZH=H)
    for s, sx in (('L', 1), ('R', -1)):
        ft = bp('foot' + s)
        for k in (-1, 0, 1):   # three toe claws at the tip of each big foot
            tube(b.P('toe' + s, claw, 'foot' + s, 30), (ft[0] + k * 0.03, 0.03, ft[2] + 0.22 * H * 0.78), (ft[0] + k * 0.036, 0.012, ft[2] + 0.22 * H + 0.05), 0.017, 0.003, 4)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_tri(name):
    # LBA2's triangle-headed Zeelichians (bodies 84, 430; 1.13 of Twinsen's height): a thin body in a suit (shoulders
    # ±0.13 H, the waist ±0.06), thin arms with pointed hands, thin legs; the head a big inverted triangle from a
    # pointed chin (0.70 H) to the cheekbones (±0.108 H with the ears' points), a flat top (±0.079), the face forward
    # CAST-POLISH (part 3): lidded eyes under brows, a proper nose, a talking mouth on the chin, ears with an inner shade, a
    # fringe or sideburns; the jacket with lapels, buttons, a pocket, a belt (the shirtsleeves' braces, collar and rolled cuffs);
    # hands of fingers and a thumb
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    cp = cast_of(name)
    H = S['height'] * 0.98
    skin, suit, shirt, pants, shoes, hair = L.get('skin', '#c08a68'), L.get('tunic', '#2f6a3a'), L.get('shirt', '#e8e0c8'), L.get('pants', '#9a7a3a'), L.get('shoes', '#4a8a5a'), L.get('hair', '#e0c890')
    b = Builder(name, B)
    hipsY, neckY, headY = bp('hips')[1], bp('neck')[1], bp('head')[1]
    def w_t(p):
        k = smooth(hipsY - 0.05, hipsY + 0.15, p[1])
        return {'hips': 1 - k, 'torso': k}
    secs = [(0.40, 0.065, 0.04, -0.04), (0.47, 0.062, 0.045, -0.04), (0.52, 0.065, 0.05, -0.042), (0.58, 0.1, 0.06, -0.05), (0.65, 0.128, 0.064, -0.05), (0.71, 0.13, 0.06, -0.045), (0.735, 0.08, 0.04, -0.03)]
    rings = [ring(y * H, hw * H, zf * H, zb * H, 16, 0.7) for y, hw, zf, zb in secs]
    banded(b, 'suit', rings, [(0.45 * H, pants), (9e9, suit)], w_t)
    sec4 = [(y * H, hw * H, zf * H, zb * H) for y, hw, zf, zb in secs]
    sz = lambda x, y: ring_z(sec4, 0.7, x, y)
    jacket = bool(L.get('tie'))   # (the clerk wears a jacket, a tie over a shirt; the other is in shirtsleeves)
    if L.get('tie'):   # shirt front and a tie
        sf = b.P('shirt', shirt, 'torso', 30)
        z = lambda y: 0.062 * H + 0.002
        sf.add([(-0.035 * H, 0.735 * H, z(0)), (0.035 * H, 0.735 * H, z(0)), (0.0, 0.6 * H, z(0))], [[0, 2, 1][::-1]])
        tie = b.P('tie', L['tie'], 'torso', 30)
        tie.add([(-0.01 * H, 0.725 * H, z(0) + 0.003), (0.01 * H, 0.725 * H, z(0) + 0.003), (0.014 * H, 0.62 * H, z(0) + 0.003), (0.0, 0.6 * H, z(0) + 0.003), (-0.014 * H, 0.62 * H, z(0) + 0.003)], [[0, 4, 3, 2, 1]])
        sphere(b.P('knot', L['tie'], 'torso', 40), (0, 0.722 * H, z(0) + 0.004), 0.012 * H, 6, 4, (1.0, 0.9, 0.7))
        lap = b.P('lapel', shade(suit, 0.7), w_t, 30)   # lapels either side of the shirt front, a breast pocket with its handkerchief
        for sxx in (1, -1):
            flat_poly(lap, [(sxx * 0.035 * H, 0.735 * H, sz(sxx * 0.035 * H, 0.735 * H) + 0.004 * H), (sxx * 0.085 * H, 0.725 * H, sz(sxx * 0.085 * H, 0.725 * H) + 0.004 * H),
                            (sxx * 0.05 * H, 0.62 * H, sz(sxx * 0.05 * H, 0.62 * H) + 0.004 * H), (0.0, 0.6 * H, sz(0, 0.6 * H) + 0.004 * H)], (0, 0, 1))
        pk = b.P('pocket', shade(suit, 0.82), w_t, 30)
        surf_grid(pk, [[0.045 * H, 0.07 * H, 0.095 * H]] * 3, [0.625 * H, 0.645 * H, 0.665 * H], sz, 0.004 * H)
        flat_poly(b.P('hanky', L['tie'], w_t, 30), [(0.06 * H, 0.665 * H, sz(0.06 * H, 0.665 * H) + 0.006 * H), (0.075 * H, 0.665 * H, sz(0.075 * H, 0.665 * H) + 0.006 * H), (0.068 * H, 0.682 * H, sz(0.068 * H, 0.682 * H) + 0.006 * H)], (0, 0, 1))
        for y_ in (0.57, 0.52, 0.47):
            facet(b.P('button', '#c8a050', w_t, 30), (0, y_ * H, sz(0, y_ * H) + (0.004 if os.environ.get('CONNECT_OLD') else 0.0015) * H), (0, 0, 1), 0.0065 * H, 6)   # (CONNECT-1: sewn on, not 6 mm off the cloth)
    else:   # shirtsleeves: collar flaps, a placket of buttons, a chest pocket, braces over the shoulders
        cl_ = b.P('collar', shade(suit, 0.9), w_t, 30)
        for sxx in (1, -1):
            flat_poly(cl_, [(sxx * 0.01 * H, 0.742 * H, sz(sxx * 0.01 * H, 0.735 * H) + 0.004 * H), (sxx * 0.062 * H, 0.724 * H, sz(sxx * 0.062 * H, 0.724 * H) + 0.004 * H), (sxx * 0.03 * H, 0.688 * H, sz(sxx * 0.03 * H, 0.688 * H) + 0.004 * H)], (0, 0, 1))
        for y_ in (0.68, 0.62, 0.56, 0.5):
            facet(b.P('button', shade(suit, 0.6), w_t, 30), (0, y_ * H, sz(0, y_ * H) + 0.003 * H), (0, 0, 1), 0.0055 * H, 6)
        surf_grid(b.P('pocket', shade(suit, 0.85), w_t, 30), [[0.045 * H, 0.07 * H, 0.095 * H]] * 3, [0.62 * H, 0.64 * H, 0.66 * H], sz, 0.004 * H)
        for sxx in (1, -1):
            surf_grid(b.P('brace', pants, w_t, 30), [[sxx * (0.04 + 0.012 * j / 3) * H + dx * H for dx in (-0.008, 0.008)] for j in range(4)], [0.455 * H, 0.54 * H, 0.64 * H, 0.728 * H], sz, 0.004 * H)
    # a belt where the trousers begin
    def at4(yy):
        for a, c in zip(secs, secs[1:]):
            if a[0] <= yy / H <= c[0]:
                t = (yy / H - a[0]) / (c[0] - a[0])
                return tuple((a[k] + (c[k] - a[k]) * t) * H for k in (1, 2, 3))
    bl = [ring(y_, *(v * 1.035 for v in at4(y_)), 16, 0.7) for y_ in (0.443 * H, 0.462 * H)]
    loft(b.P('belt', shade(pants, 0.55), w_t, 50), bl)
    box(b.P('buckle', '#c8a050', w_t, 30), -0.012 * H, 0.012 * H, 0.443 * H, 0.462 * H, sz(0, 0.45 * H) + 0.003 * H, sz(0, 0.45 * H) + 0.009 * H)
    tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(neckY, headY + 0.05, p[1]), 'head': smooth(neckY, headY + 0.05, p[1])}, 50), (0, 0.72 * H, 0), (0, 0.79 * H, 0.01 * H), 0.03 * H, 0.028 * H, 8)
    # the head: sections from the chin up (y, half-width, front, back), the ears' points at the widest
    hs = [(0.70, 0.004, 0.13, 0.11), (0.74, 0.04, 0.135, 0.0), (0.79, 0.07, 0.135, -0.02), (0.84, 0.092, 0.14, -0.035), (0.885, 0.1, 0.125, -0.05), (0.93, 0.08, 0.105, -0.058), (0.975, 0.078, 0.09, -0.05)]
    hr = [ring(y * H, hw * H, zf * H, zb * H, 16, 0.55) for y, hw, zf, zb in hs]
    hp_ = b.P('head', skin, 'head', 40)
    loft(hp_, hr, cap_bottom=True)
    loft(b.P('hair', hair, 'head', 40), [ring(0.972 * H, 0.08 * H, 0.092 * H, -0.052 * H, 16, 0.55), ring(1.0 * H, 0.078 * H, 0.088 * H, -0.05 * H, 16, 0.55)], cap_top=True)
    for sxx in (1, -1):   # the ears: flat points out of the cheekbones, an inner shade
        ear = b.P('ear', skin, 'head', 30)
        ear.add([(sxx * 0.09 * H, 0.86 * H, 0.03 * H), (sxx * 0.09 * H, 0.91 * H, 0.0), (sxx * 0.15 * H, 0.93 * H, -0.01 * H)], [[0, 1, 2] if sxx > 0 else [2, 1, 0]])
        ear.add([(sxx * 0.09 * H, 0.86 * H, 0.03 * H), (sxx * 0.15 * H, 0.93 * H, -0.01 * H), (sxx * 0.09 * H, 0.91 * H, 0.0)], [[0, 1, 2] if sxx > 0 else [2, 1, 0]])
        ei = b.P('earIn', shade(skin, 0.78), 'head', 30)
        ei.add([(sxx * 0.098 * H, 0.872 * H, 0.0305 * H), (sxx * 0.098 * H, 0.9 * H, 0.0015 * H), (sxx * 0.136 * H, 0.918 * H, -0.006 * H)], [[0, 1, 2] if sxx > 0 else [2, 1, 0]])
        ei.add([(sxx * 0.098 * H, 0.872 * H, 0.0285 * H), (sxx * 0.136 * H, 0.918 * H, -0.008 * H), (sxx * 0.098 * H, 0.9 * H, -0.0005 * H)], [[0, 1, 2] if sxx > 0 else [2, 1, 0]])
    # (the face surface as the loft really is, ring_z; the first sketch's guess sank the eyes into the cheeks)
    hsec4 = [(y * H, hw * H, zf * H, zb * H) for y, hw, zf, zb in hs]
    front = lambda x, y: ring_z(hsec4, 0.55, x, y)
    ey_, ex_, ew_, eh_ = 0.87 * H, 0.04 * H, 0.027 * H, 0.0155 * H
    eye_set(b, front, ey_, ex_, ew_, eh_, L.get('eyes', '#2a2a2a'), lidc=shade(skin, 0.4), tilt=0.1, lift=0.008)
    brow_strips(b.P('brows', cp.get('browCol') or shade(hair, 0.55), 'head', 30), front, ey_, ex_, ew_, eh_, bs=cp.get('browS', 1.0), tilt=cp.get('browTilt', 0.0), lift=0.011)
    # the nose: a wedge down the face to a blunt tip
    nz = front(0, 0.83 * H)
    nsk = b.P('nose', shade(skin, 0.96), 'head', 40)
    tube(nsk, (0, 0.85 * H, front(0, 0.85 * H) - 0.004 * H), (0, 0.815 * H, front(0, 0.815 * H) + 0.014 * H * cp.get('noseS', 1.0)), 0.012 * H, 0.012 * H, 6, squash=0.9)
    sphere(nsk, (0, 0.812 * H, front(0, 0.812 * H) + 0.016 * H * cp.get('noseS', 1.0)), 0.0125 * H, 6, 4, (1.3, 0.9, 1.0))
    # the talking mouth on the lower face
    mhh = 0.0075 * H
    mp_, mlens, mt_ = mouth_lens(0.0, 0.765 * H, 0.028 * H * cp.get('mouthW', 1.0), mhh, 0.003 * H * cp.get('mouthLift', 1.0), front, 9, 0.008)
    b.mouth(mp_, [(mlens, cp.get('lip', '#7a3a3a'))], rest=0.34, drop=-0.35 * mhh, tilt=mt_)
    if cp.get('fringe'):   # a swept fringe over the forehead
        fr = b.P('fringe', hair, 'head', 40)
        xs = [-0.072, -0.036, 0.0, 0.036, 0.072]
        bots = [0.895, 0.925, 0.9, 0.922, 0.9]
        vv = [(x * H, 0.972 * H, front(x * H, 0.972 * H) + 0.006 * H) for x in xs] + [(x * H, yb * H, front(x * H, yb * H) + 0.007 * H) for x, yb in zip(xs, bots)]
        fr.add(vv, [[i + 5, i + 6, i + 1, i] for i in range(4)])
    hz = front
    for sxx in (1, -1):   # sideburns, on the head's side
        sb = b.P('sideburn', hair, 'head', 40)
        pts = [(sxx * xx * H, y_ * H) for xx, y_ in ((0.07, 0.966), (0.084, 0.9), (0.087, 0.86))]
        vv = [(x, y, hz(x, y) + 0.003 * H) for x, y in pts] + [(x - sxx * 0.016 * H, y, hz(x - sxx * 0.016 * H, y) + 0.004 * H) for x, y in pts]
        sb.add(vv, [[3, 4, 1, 0], [4, 5, 2, 1]] if sxx > 0 else [[0, 1, 4, 3], [1, 2, 5, 4]])
    # arms: sleeves (cuffs, or the shirtsleeves rolled), a hand of fingers and a thumb
    rolled = bool(cp.get('rolled'))
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        tube(b.P('upper' + s, suit, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50), (sx * 0.135 * H, 0.71 * H, 0), el, 0.03, 0.026, 7)
        if rolled:
            tube(b.P('fore' + s, skin, 'el' + s, 50), lerp(el, hd, 0.12), hd, 0.022, 0.019, 7)
            tube(b.P('cuff' + s, shade(suit, 0.82), 'el' + s, 40), lerp(el, hd, -0.02), lerp(el, hd, 0.2), 0.034, 0.033, 8)
        else:
            tube(b.P('fore' + s, suit, 'el' + s, 50), el, hd, 0.026, 0.022, 7)
            tube(b.P('cuff' + s, shirt, 'el' + s, 40), lerp(el, hd, 0.8), lerp(el, hd, 0.96), 0.0285, 0.0285, 8)
        ax = [hd[i] - el[i] for i in range(3)]
        finger_hand(b, s, sx, hd, ax, skin, 0.024, 0.115, 0.0085)
    limb_legs(b, bp, pants, shoes, 0.04, 0.034, 0.1 * H * 0.8, 0.032, ZH=H)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_vesk(name):
    # Vesk, the villain: a silhouette of his own, as FunFrock had. A long near-black coat flaring to the floor
    # (each half carried by its leg, like Twinsen's robe), a tall stiff collar standing up behind the head, angular
    # brass pauldrons, a broad brass belt, the project's violet emblem on the chest; a narrow grey-violet egg of a
    # head with a swept crest, a violet monocle, a sharp chin; a heavy brass gauntlet on the right forearm
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    coat, lining, brass, skin, glow, boots = '#1a2a33', '#4a2a6a', '#c8a050', L.get('skin', '#a99cc6'), '#e090ff', '#16141a'
    b = Builder(name, B)
    hipsY, neckY, headY = bp('hips')[1], bp('neck')[1], bp('head')[1]
    shY, shX = bp('shL')[1], bp('shL')[0]
    def w_coat(p):
        x, y, z = p
        if y >= hipsY:
            arm = smooth(shX - 0.04, shX + 0.04, abs(x)) * smooth(shY - 0.15, shY - 0.02, y)
            s_ = 'L' if x > 0 else 'R'
            return {k: v for k, v in (('torso', 1 - arm), ('sh' + s_, arm)) if v > 0}
        k = smooth(hipsY, hipsY - 0.2, y)
        knee = 1 - smooth(0.42, 0.62, y)
        l = smooth(-0.05, 0.05, x)
        w = {'hips': 1 - k}
        for s_, ws in (('L', l), ('R', 1 - l)):
            if ws > 0:
                if 1 - knee > 0: w['hip' + s_] = k * ws * (1 - knee)
                if knee > 0: w['knee' + s_] = k * ws * knee
        return {kk: v for kk, v in w.items() if v > 1e-4}
    st = 0.04
    secs = [(0.03, 0.34, 0.27, -0.29), (0.25, 0.3, 0.24, -0.26), (0.5, 0.25, 0.2, -0.22), (0.75, 0.2, 0.16, -0.18), (hipsY, 0.165, 0.135, -0.14),
            (hipsY + 0.25, 0.18, 0.15, -0.14), (shY - 0.12, 0.21, 0.15, -0.14), (shY, 0.2, 0.12, -0.12), (neckY - 0.02, 0.075, 0.07, -0.06)]
    rings = [ring(y, hw, zf + st * smooth(hipsY, neckY, y), zb, 20, 0.7) for y, hw, zf, zb in secs]
    loft(b.P('coat', coat, w_coat, 50), rings, cap_top=True)
    # the lining shows at the hem: a violet band just inside it
    loft(b.P('lining', lining, w_coat, 60), [ring(0.035, 0.335, 0.265, -0.285, 20, 0.7), ring(0.1, 0.32, 0.255, -0.275, 20, 0.7)])
    # the belt and its buckle; the emblem on the chest
    loft(b.P('belt', brass, 'torso', 50), [ring(hipsY - 0.03, 0.168, 0.138, -0.143, 20, 0.7), ring(hipsY + 0.05, 0.17, 0.142, -0.142, 20, 0.7)])
    box(b.P('buckle', '#e8c870', 'torso', 30), -0.05, 0.05, hipsY - 0.035, hipsY + 0.055, 0.135, 0.16)
    ey_, ez_ = shY - 0.2, 0.17 + st * smooth(hipsY, neckY, shY - 0.2)
    if not os.environ.get('CONNECT_OLD'):
        ez_ -= 0.011   # (CONNECT-1: the emblem stood 1 cm proud of the coat: on it now)
    disc(b.P('emblemRim', brass, 'torso', 30), (0, ey_, ez_), 0.07, 8, 'z', 0.012)
    disc(b.P('emblem', glow, 'torso', 30), (0, ey_, ez_ + 0.008), 0.048, 8, 'z', 0.0)
    # the tall collar: a curved shell standing up behind the head, wider at the top, violet inside
    cv, cf = [], []
    M = 9
    for j, (y, r) in enumerate(((shY + 0.02, 0.14), (neckY + 0.12, 0.17), (headY + 0.22, 0.23))):
        for i in range(M):
            a = math.pi * (0.15 + 0.7 * i / (M - 1))          # the back half, open in front
            cv.append((r * math.cos(a), y, -r * math.sin(a) * 0.9 - 0.01))
    for j in range(2):
        for i in range(M - 1):
            cf.append([j * M + i, j * M + i + 1, (j + 1) * M + i + 1, (j + 1) * M + i])
    b.P('collar', coat, 'torso', 40).add(cv, cf)
    b.P('collarIn', lining, 'torso', 40).add([(x * 0.97, y, z * 0.97 + 0.004) for x, y, z in cv], [f[::-1] for f in cf])
    if not os.environ.get('VESK_OLD'):
        # CAST-POLISH-UNDERGROUND (VESK-COLLAR; VESK_OLD=1 builds the old one): the collar was two bare shells 4 mm apart, its
        # top and its two front edges a paper line against the sky in the close shots. Now the lining rolls over them: a round
        # edge 1.8 cm thick along both fronts and the top, on the shells' middle, in the lining's violet.
        mid = lambda j, i: (lambda q: (q[0] * 0.985, q[1], q[2] * 0.985 + 0.002))(cv[j * M + i])
        edge = [mid(0, 0), mid(1, 0)] + [mid(2, i) for i in range(M)] + [mid(1, M - 1), mid(0, M - 1)]
        cord(b.P('collarEdge', lining, 'torso', 40), edge, 0.009, 6, False)
    # pauldrons: angular brass plates on the shoulders
    for s_, sx in (('L', 1), ('R', -1)):
        sh = bp('sh' + s_)
        sphere(b.P('pauldron' + s_, brass, 'sh' + s_, 25), (sh[0] + sx * 0.02, sh[1] + 0.03, sh[2]), 0.11, 6, 4, (1.15, 0.55, 1.05), hard=True)   # (CAST-UNIFORM: brass armour, faceted on purpose)
    # arms: coat sleeves; the left hand a grey-violet ball, the right forearm a brass gauntlet with claws
    for s_, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s_), bp('el' + s_), bp('hand' + s_)
        tube(b.P('upper' + s_, coat, lambda p, s_=s_, e=el[1]: {'sh' + s_: 1 - smooth(e + 0.06, e - 0.04, p[1]), 'el' + s_: smooth(e + 0.06, e - 0.04, p[1])}, 50), (sh[0], sh[1] + 0.02, sh[2]), el, 0.065, 0.058, 8)
        if s_ == 'R':
            tube(b.P('gauntlet', brass, 'el' + s_, 30), el, lerp(el, hd, 0.95), 0.085, 0.075, 7, hard=True)
            for k in (-1, 0, 1):
                tube(b.P('claw', '#8a6a3a', 'hand' + s_, 30), (hd[0] + k * 0.03, hd[1] + (0.0 if os.environ.get('CONNECT_OLD') else 0.025), hd[2] + 0.02), (hd[0] + k * 0.035, hd[1] - 0.13, hd[2] + 0.07), 0.018, 0.004, 5)   # (CONNECT-1: the claws' roots inside the gauntlet, not 9 mm under it)
            sphere(b.P('gauntletLight', glow, 'el' + s_, 60), lerp(el, hd, 0.5)[:2] + (lerp(el, hd, 0.5)[2] + 0.08,), 0.022, 6, 4)
        else:
            tube(b.P('fore' + s_, coat, 'el' + s_, 50), el, lerp(el, hd, 0.85), 0.058, 0.064, 8)
            hh_ = b.P('hand' + s_, skin, 'hand' + s_, 60)
            sphere(hh_, lerp(el, hd, 1.05), 0.048, 8, 6)
            hand_detail(hh_, lerp(el, hd, 1.05), 0.048, sx)   # (CAST-POLISH: a thumb and knuckle lobes, as every ball hand)
    # boots under the coat
    for s_, sx in (('L', 1), ('R', -1)):
        ft = bp('foot' + s_)
        tube(b.P('shin' + s_, boots, 'knee' + s_, 40), (ft[0], 0.45, ft[2]), (ft[0], 0.06, ft[2]), 0.06, 0.055, 7)
        box(b.P('boot' + s_, boots, 'foot' + s_, 30), ft[0] - 0.055, ft[0] + 0.055, 0.0, 0.07, ft[2] - 0.06, ft[2] + 0.17, 0.035)
    # the neck and head: a narrow egg, the chin sharp, a crest swept back, the monocle on the right eye
    tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.05, p[1]), 'head': smooth(headY - 0.02, headY + 0.05, p[1])}, 60), (0, neckY - 0.05, 0.03), (0, headY + 0.06, 0.06), 0.045, 0.042, 8)
    c = (0, headY + 0.16, 0.07)
    hp_ = b.P('head', skin, 'head', 70)
    sphere(hp_, c, 0.1, 10, 8, (0.85, 1.45, 1.0))
    n0 = len(hp_.v)
    tube(hp_, (0, c[1] - 0.06, c[2] + 0.04), (0, c[1] - 0.2, c[2] + 0.07), 0.07, 0.008, 8)   # the long sharp chin
    if not os.environ.get('VESK_FACE_OLD'):
        # P151 (the user, 27.11: from the side "the face sits as a separate plate in front of a split head"): the chin's top
        # ring stood up to 1.5 cm out of the egg in front, its flat cap a shelf under the nose. The ring and its cap are drawn
        # in toward the egg's centre to 94 % of its size: the chin comes out of the head (tools/vesk-face.mjs, the same on the
        # shipped JSON; VESK_FACE_OLD=1 builds the old head)
        E = lambda q: (q[0] / 0.085) ** 2 + ((q[1] - c[1]) / 0.145) ** 2 + ((q[2] - c[2]) / 0.1) ** 2
        for i in range(n0, len(hp_.v)):
            q = hp_.v[i]
            if q[1] > c[1] - 0.08 and E(q) > 0.94:
                k = math.sqrt(0.94 / E(q))
                hp_.v[i] = (q[0] * k, c[1] + (q[1] - c[1]) * k, c[2] + (q[2] - c[2]) * k)
    tube(b.P('nose', skin, 'head', 40), (0, c[1] + 0.0, c[2] + 0.085), (0, c[1] - 0.05, c[2] + 0.15), 0.022, 0.006, 6)
    cr = b.P('crest', L.get('crest', '#5a4a8a'), 'head', 30)
    pts = [(0, c[1] + 0.1, c[2] + 0.05), (0, c[1] + 0.17, c[2] - 0.02), (0, c[1] + 0.17, c[2] - 0.12), (0, c[1] + 0.08, c[2] - 0.2)]
    if not os.environ.get('VESK_FACE_OLD'):
        # (P151: the crest's foot ran 2.8 cm over the crown, sky between it and the skull: the head looked split. Its two
        #  middle points set down into the skull, the fin still sweeping back behind his head)
        pts[1], pts[2] = (0, c[1] + 0.137, c[2] - 0.02), (0, c[1] + 0.06, c[2] - 0.11)
    cr.add([(x - 0.012, y, z) for x, y, z in pts] + [(x, y + 0.05, z - 0.02) for x, y, z in pts] + [(x + 0.012, y, z) for x, y, z in pts],
           [[i, i + 1, 5 + i, 4 + i] for i in range(3)] + [[4 + i, 5 + i, 9 + i, 8 + i] for i in range(3)])
    front = lambda x, y: c[2] + 0.1 * math.sqrt(max(0.05, 1 - (x / 0.085) ** 2 - ((y - c[1]) / 0.145) ** 2))
    ey = c[1] + 0.035
    cp = cast_of(name)
    # CAST-POLISH (part 3): the open eye is a lidded almond (white, iris, pupil, the lid line that blinks); the other is under the
    # monocle; a frowning brow over each; sharp ears swept back
    eye_set(b, front, ey, 0.038, 0.021, 0.0095, L.get('eyes', '#e0a020'), white='#f0e8d0', lidc='#3a2a4a', sides=(1,), tilt=0.1, pupil='#141018')
    ts = [2 * math.pi * k / 10 for k in range(10)]
    on = lambda dx, dy, lift=0.0, cx=-0.038: (cx + dx, ey + dy, front(cx + dx, ey + dy) + 0.004 + lift)
    b.eye(on(0, 0), [([on(0.026 * math.cos(t), 0.026 * math.sin(t), 0.004) for t in ts], brass), ([on(0.019 * math.cos(t), 0.019 * math.sin(t), 0.006) for t in ts], glow)])   # the monocle: a brass ring, violet glass
    brow_strips(b.P('brow', '#3a2a4a', 'head', 30), front, ey, 0.038, 0.021, 0.0095, bs=cp.get('browS', 1.0), tilt=cp.get('browTilt', 0.0), lift=0.006, drop=-0.012)
    for sxx in (1, -1):
        tube(b.P('ear', skin, 'head', 40), (sxx * 0.07, c[1] + 0.01, c[2] - 0.005), (sxx * 0.14, c[1] + 0.075, c[2] - 0.05), 0.02, 0.003, 5)
    # (FACES-HANDS left his mouth a static slash laid at the face's z, which the long chin stands in front of: it was never
    # seen. CAST-POLISH part 3: the talking mouth is a lens on the chin's own surface, under the nose, a thin dark line at rest)
    my = c[1] - 0.088
    def chin_front(x, y):
        t = max(0.0, min(1.0, (c[1] - 0.06 - y) / 0.14))
        r = 0.07 - 0.062 * t
        return c[2] + 0.04 + 0.03 * t + math.sqrt(max(0.0, r * r - x * x))
    mhh = 0.015
    mp_, mlens, mt_ = mouth_lens(0.0, my, 0.03, mhh, 0.004 * cp.get('mouthLift', 1.0), chin_front, 9, 0.003)
    if not os.environ.get('VESK_FACE_OLD'):
        # (P151: the lens was laid on the chin's round, 9 mm in front of its facet: it is set back onto the chin as it is
        #  drawn, its back 1 mm over it — tools/vesk-face.mjs measures it on the triangles; 0.15925 on today's skeleton)
        dz_ = c[2] + 0.08925 - mp_[2]
        mp_, mlens = (mp_[0], mp_[1], mp_[2] + dz_), [(q[0], q[1], q[2] + dz_) for q in mlens]
    b.mouth(mp_, [(mlens, '#2a0f1c')], rest=0.3, drop=-0.4 * mhh, tilt=mt_)
    # the coat's front: a placket of violet lining down it and brass buttons, so the long black coat has a centre line
    csec = [(y, hw, zf + st * smooth(hipsY, neckY, y), zb) for y, hw, zf, zb in secs]
    cz = lambda x, y: ring_z(csec, 0.7, x, y)
    # (the placket on the coat's centre line, where its halves part with the legs: weighted as the centre line itself, so it
    # stays a narrow strip; weighted across the parting, it spread into a violet wedge 20 cm wide at the hem in every stride)
    surf_grid(b.P('placket', lining, lambda p: w_coat((0.0, p[1], p[2])), 40), [[-0.012, 0.012]] * 5, [0.1, 0.3, 0.55, 0.78, hipsY - 0.04], cz, 0.004)
    for y_ in (0.18, 0.4, 0.62, 0.84):
        facet(b.P('button', brass, lambda p: w_coat((0.0, p[1], p[2])), 30), (0, y_, cz(0, y_) + 0.007), (0, 0, 1), 0.016, 6)   # (on the centre line too)
    hl_ = bp('handL'); el_ = bp('elL')
    tube(b.P('cuffL', brass, 'elL', 30), lerp(el_, hl_, 0.74), lerp(el_, hl_, 0.88), 0.07, 0.068, 8, hard=True)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_elf(name):
    # Joe the Elf, after LBA2's (body 110; 0.86 of Twinsen's height): a small body in a green A-line tunic with a
    # belt, short teal legs and pointed green shoes; a big head with great pointed ears standing out, a long nose,
    # a short white beard; a tall green pointed hat bending back, a yellow pompom at its tip; thin arms, ball hands
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    skin, green, dark, legs, shoes = L.get('skin', '#e8b890'), L.get('tunic', '#3a8a3a'), L.get('tunicTrim', '#2a5a2a'), L.get('pants', '#2a6a6a'), L.get('shoes', '#4a9a4a')
    b = Builder(name, B)
    hipsY, shY, neckY, headY = bp('hips')[1], bp('shL')[1], bp('neck')[1], bp('head')[1]
    kn = bp('kneeL')[1]
    def w_t(p):
        x, y, z = p
        k = smooth(hipsY - 0.05, hipsY + 0.15, y)
        if y < hipsY - 0.05:   # the skirt of the tunic follows the legs a little
            l = smooth(-0.05, 0.05, x)
            leg = smooth(hipsY - 0.05, kn, y) * 0.5
            return {kk: v for kk, v in (('hips', 1 - leg), ('hipL', leg * l), ('hipR', leg * (1 - l))) if v > 1e-4}
        return {kk: v for kk, v in (('hips', 1 - k), ('torso', k)) if v > 0}
    secs = [(kn + 0.06, 0.25, 0.2, -0.19), (hipsY - 0.1, 0.2, 0.16, -0.15), (hipsY + 0.05, 0.15, 0.13, -0.12), (shY - 0.08, 0.15, 0.12, -0.11), (shY + 0.02, 0.13, 0.09, -0.09), (neckY + 0.02, 0.06, 0.05, -0.05)]
    st = L.get('stout', 1.0)   # (Ker'aooc, after body 188: a broad round body)
    if st != 1.0:
        secs = [(y, hw * (st if i < len(secs) - 1 else 1), zf * (st if i < len(secs) - 1 else 1), zb * (st if i < len(secs) - 1 else 1)) for i, (y, hw, zf, zb) in enumerate(secs)]
    loft(b.P('tunic', green, w_t, 50), [ring(y, hw, zf, zb, BODY_N, 0.75) for y, hw, zf, zb in secs], cap_top=True)
    loft(b.P('belt', L.get('belt', '#3a2a1a'), 'torso', 50), [ring(hipsY + 0.02, 0.155 * st, 0.135 * st, -0.125 * st, BODY_N, 0.75), ring(hipsY + 0.07, 0.155 * st, 0.135 * st, -0.125 * st, BODY_N, 0.75)])
    loft(b.P('hem', dark, w_t, 50), [ring(kn + 0.05, 0.253 * st, 0.203 * st, -0.193 * st, BODY_N, 0.75), ring(kn + 0.1, 0.24 * st, 0.19 * st, -0.18 * st, BODY_N, 0.75)])
    for s_, sx in (('L', 1), ('R', -1)):
        hp, k_, ft = bp('hip' + s_), bp('knee' + s_), bp('foot' + s_)
        tube(b.P('thigh' + s_, legs, lambda p, s_=s_, k=k_[1]: {'hip' + s_: 1 - smooth(k + 0.06, k - 0.04, p[1]), 'knee' + s_: smooth(k + 0.06, k - 0.04, p[1])}, 50), hp, k_, 0.055, 0.05, 8)
        # (CONNECT-1: the shin stopped 3 cm above the foot bone, over a shoe 8 cm tall: down into the shoe now)
        tube(b.P('shin' + s_, legs, 'knee' + s_, 50), k_, (ft[0], ft[1] + 0.03 if os.environ.get('CONNECT_OLD') else 0.06, ft[2]), 0.05, 0.045, 8)
        sh = b.P('shoe' + s_, shoes, 'foot' + s_, 40)   # pointed, the toe curling up
        tube(sh, (ft[0], 0.05, ft[2] - 0.05), (ft[0], 0.05, ft[2] + 0.12), 0.06, 0.04, 8, squash=0.7)
        tube(sh, (ft[0], 0.05, ft[2] + 0.12), (ft[0], 0.11, ft[2] + 0.2), 0.04, 0.005, 6)
    for s_, sx in (('L', 1), ('R', -1)):
        shp, el, hd = bp('sh' + s_), bp('el' + s_), bp('hand' + s_)
        tube(b.P('upper' + s_, green, lambda p, s_=s_, e=el[1]: {'sh' + s_: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s_: smooth(e + 0.05, e - 0.03, p[1])}, 50), (shp[0], shp[1] + 0.02, shp[2]), el, 0.042, 0.035, 8)
        tube(b.P('fore' + s_, skin, 'el' + s_, 50), el, hd, 0.03, 0.028, 7)
        if not os.environ.get('CONNECT_OLD'):
            # (CONNECT-1: the sleeve stood 1.7 cm off the tunic's shoulder, the arm hanging beside the body; a round shoulder in
            # the sleeve's green now fills the gap into the tunic)
            sphere(b.P('shoulder' + s_, green, 'sh' + s_, 50), (shp[0] - sx * 0.035, shp[1] + 0.005, shp[2]), 0.05, 8, 6)
        hp_ = b.P('hand' + s_, skin, 'hand' + s_, 60)
        sphere(hp_, hd, 0.055, 8, 6)
        hand_detail(hp_, hd, 0.055, sx)   # (CAST-POLISH)
    # the head: big and round, ears, nose, beard; the hat
    tube(b.P('neck', skin, lambda p: {'neck': 1 - smooth(headY - 0.02, headY + 0.05, p[1]), 'head': smooth(headY - 0.02, headY + 0.05, p[1])}, 60), (0, neckY - 0.04, 0), (0, headY + 0.08, 0.01), 0.05, 0.05, 8)
    c = (0, headY + 0.17, 0.02)
    sphere(b.P('head', skin, 'head', 60), c, 0.17, 12, 9, (1.0, 0.95, 0.95))
    # (Ker'aooc, after body 188, has no great ears, a long pointed beard, star-pointed shoulders and bells on his shoes)
    if not L.get('noEars'):
        for sxx in (1, -1):
            tube(b.P('ear', skin, 'head', 40), (sxx * 0.14, c[1] + 0.02, c[2] - 0.02), (sxx * 0.36, c[1] + 0.14, c[2] - 0.06), 0.06, 0.004, 7, squash=0.35)
    tube(b.P('nose', L.get('noseC', '#e89a80'), 'head', 50), (0, c[1] - 0.01, c[2] + 0.14), (0, c[1] - 0.06, c[2] + 0.27), 0.04, 0.012, 7)
    if L.get('beardLong'):
        tube(b.P('beard', L.get('beard', '#f2f0ea'), lambda p: {'head': 1 - smooth(neckY, shY - 0.15, p[1]), 'torso': smooth(neckY, shY - 0.15, p[1])}, 60), (0, c[1] - 0.06, c[2] + 0.1), (0.03, hipsY - 0.02, c[2] + 0.24), 0.13, 0.01, 9, squash=0.55)
    else:
        sphere(b.P('beard', L.get('beard', '#f2f0ea'), 'head', 60), (0, c[1] - 0.11, c[2] + 0.08), 0.12, 9, 6, (1.0, 0.7, 0.75))
    if L.get('pads'):
        for s_, sx in (('L', 1), ('R', -1)):
            tube(b.P('pad' + s_, green, 'torso', 50), (sx * 0.08, shY - 0.02, 0), (sx * 0.46, shY + 0.04, -0.01), 0.13, 0.012, 8, squash=0.7)
    if L.get('bells'):
        for s_, sx in (('L', 1), ('R', -1)):
            ft = bp('foot' + s_)
            sphere(b.P('bell' + s_, L['bells'], 'foot' + s_, 30), (ft[0], 0.125, ft[2] + 0.2), 0.03, 7, 5)
    front = lambda x, y: c[2] + 0.17 * 0.95 * math.sqrt(max(0.05, 1 - (x / 0.17) ** 2 - ((y - c[1]) / 0.16) ** 2))
    face_dots(b, front, c[1] + 0.04, 0.06, 0.022, 0.014, '#f4f0e8', L.get('eyes', '#7a2a2a'))
    # CAST-POLISH: bushy brows in the beard's white over the eyes, and a mouth: a dark opening in the beard, its own mesh (it talks)
    brow_strips(b.P('brows', L.get('beard', '#f2f0ea'), 'head', 30), front, c[1] + 0.04, 0.06, 0.022, 0.014, 2.0, -0.2, 0.5, 0.006)
    if not L.get('beardLong'):
        by_ = c[1] - 0.11
        bfront = lambda x, y: c[2] + 0.08 + 0.12 * 0.75 * math.sqrt(max(0.05, 1 - (x / 0.12) ** 2 - ((y - by_) / (0.12 * 0.7)) ** 2))
        mp_, ml_, mt_ = mouth_lens(0.0, c[1] - 0.07, 0.04, 0.016, 0.006, bfront, 9, 0.005)
    else:
        bfront = lambda x, y: c[2] + 0.1 + 0.13 * 0.55 * math.sqrt(max(0.05, 1 - (x / 0.13) ** 2)) + (c[1] - 0.06 - y) * 0.03
        mp_, ml_, mt_ = mouth_lens(0.0, c[1] - 0.095, 0.04, 0.016, 0.005, bfront, 9, 0.005)
    b.mouth(mp_, [(ml_, '#4a2a2a')], rest=0.34, drop=-0.35 * 0.016, tilt=mt_)
    hat = b.P('hat', L.get('hat', '#2f7a3a'), lambda p: {'head': 1.0}, 40)
    loft(hat, [ring(c[1] + 0.08, 0.19, 0.18, -0.18, 12, 1.0, cz=c[2]), ring(c[1] + 0.12, 0.17, 0.16, -0.16, 12, 1.0, cz=c[2])], cap_bottom=True)
    pts = [(0, c[1] + 0.12, c[2]), (0, c[1] + 0.34, c[2] - 0.03), (0, c[1] + 0.52, c[2] - 0.1), (0, c[1] + 0.62, c[2] - 0.22)]
    if L.get('hatStraight'):
        pts = [(0, c[1] + 0.12, c[2]), (0, c[1] + 0.36, c[2]), (0, c[1] + 0.58, c[2] - 0.01), (0, c[1] + 0.74, c[2] - 0.02)]
    rad = [0.165, 0.11, 0.06, 0.012]
    for i in range(3):
        tube(hat, pts[i], pts[i + 1], rad[i], rad[i + 1], 10)
    sphere(b.P('pompom', L.get('pompom', '#f2d860'), 'head', 60), pts[-1], 0.05, 7, 5)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_fclone(name):
    # LBA1's FunFrock trooper (bodies 18-20, 62-64; 1196 of Twinsen's 1240 units to the helmet top): a fat body in a
    # greatcoat to the ankles (+-280 units at the hips), red straps crossing the chest to a red belt with a black
    # buckle, a big red pack on the back with a blue bedroll under it, a small head under a round helmet, long arms
    # to below the hips with small ball hands, red boots
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    u = 2.1 / 1240
    coat, red = L.get('tunic', '#576743'), L.get('belt', '#872f1f')
    b = Builder(name, B)
    hipsY = bp('hips')[1]
    def w_coat(p):
        x, y, z = p
        k = smooth(hipsY - 0.05, hipsY + 0.2, y)
        if y < hipsY:
            l = smooth(-0.08, 0.08, x)
            leg = smooth(hipsY, 0.15, y) * 0.45
            return {kk: v for kk, v in (('hips', 1 - leg), ('hipL', leg * l), ('hipR', leg * (1 - l))) if v > 1e-4}
        return {kk: v for kk, v in (('hips', 1 - k), ('torso', k)) if v > 0}
    secs = [(75, 262, 240), (190, 285, 262), (330, 290, 268), (480, 278, 258), (620, 250, 232), (760, 205, 190), (860, 158, 145), (930, 105, 98), (958, 70, 70)]
    loft(b.P('coat', coat, w_coat, 40), [ell(y * u, rx * u, rz * u, BODY_N, cz=10 * u) for y, rx, rz in secs], cap_top=True, cap_bottom=True)
    # the belt and buckle, two straps crossing the chest
    loft(b.P('belt', red, 'torso', 40), [ell(530 * u, 281 * u, 261 * u, BODY_N, cz=10 * u), ell(585 * u, 280 * u, 260 * u, BODY_N, cz=10 * u)])
    box(b.P('buckle', '#070b17', 'torso', 40), -56 * u, 56 * u, 520 * u, 595 * u, 268 * u, 285 * u)
    for sx in (1, -1):
        tube(b.P('strap', red, 'torso', 40), (sx * 110 * u, 900 * u, (125 if os.environ.get('CONNECT_OLD') else 112) * u), (sx * 165 * u, 590 * u, (250 if os.environ.get('CONNECT_OLD') else 238) * u), 18 * u, 18 * u, 5, squash=0.4)   # (CONNECT-1: on the chest, not 1.8 cm off it)
        tube(b.P('strap', red, 'torso', 40), (sx * 110 * u, 900 * u, -120 * u), (sx * 150 * u, 600 * u, -150 * u), 18 * u, 18 * u, 5, squash=0.4)
    old = bool(L.get('old'))   # (ORDER-91, #68: `fcloneOld`, a trooper twelve years on: no pack, a patched coat, a tin medal, a scarf)
    if not old:
        # the pack and its bedroll
        box(b.P('pack', L.get('pack', '#872f1f'), 'torso', 40), -190 * u, 165 * u, 600 * u, 1000 * u, -330 * u, -150 * u)
        tube(b.P('roll', L.get('roll', '#4f9bbf'), 'torso', 50), (-200 * u, 545 * u, -235 * u), (175 * u, 545 * u, -235 * u), 60 * u, 60 * u, 10)
    else:
        # two square patches sewn on the coat (one on the front below the belt, one on the back), a lighter cloth, just
        # proud of the coat's surface; the pack's place on the back is bare, two short strap ends hang where it was
        pc = L.get('patch', '#a29a72')
        box(b.P('patch', pc, lambda q: {'hips': 1.0}, 40), 60 * u, 170 * u, 330 * u, 440 * u, 272 * u, 280 * u)
        box(b.P('patch', pc, 'torso', 40), -150 * u, -50 * u, 640 * u, 720 * u, -222 * u, -214 * u)
        for sx in (1, -1):
            tube(b.P('strapEnd', red, 'torso', 40), (sx * 120 * u, 880 * u, -150 * u), (sx * 128 * u, 790 * u, -170 * u), 16 * u, 14 * u, 5, squash=0.4)
        # the tin medal on the left breast on its ribbon, and a knitted scarf round the neck with one end down the front
        disc(b.P('medal', L.get('medal', '#d8b048'), 'torso', 70), (95 * u, 760 * u, 203 * u), 34 * u, 10, 'z', 0.01)
        box(b.P('ribbon', L.get('scarf', '#b84a3a'), 'torso', 70), 80 * u, 110 * u, 795 * u, 850 * u, 184 * u, 192 * u)
        sc = b.P('scarf', L.get('scarf', '#b84a3a'), lambda q: {'torso': 0.6, 'head': 0.4}, 50)
        loft(sc, [ell(y * u, rx * u, rz * u, 10, cz=10 * u) for y, rx, rz in ((905, 118, 110), (935, 112, 104), (958, 96, 90))], cap_top=False, cap_bottom=False)
        tube(b.P('scarf', L.get('scarf', '#b84a3a'), 'torso', 50), (-40 * u, 915 * u, 120 * u), (-55 * u, 700 * u, 222 * u), 34 * u, 28 * u, 6, squash=0.45)
    # head: a small face under the helmet, a chin strap
    hd = bp('head')
    sk = L.get('skin', '#f3af53')
    sphere(b.P('face', sk, 'head', 60), (0, 1015 * u, 15 * u), 1.0, 10, 7, (90 * u, 70 * u, 85 * u))
    tube(b.P('chin', sk, 'head', 60), (0, 990 * u, 20 * u), (0, 925 * u, 45 * u), 70 * u, 12 * u, 7)   # (the face narrows to a point)
    tube(b.P('nose', sk, 'head', 50), (0, 1020 * u, 90 * u), (0, 995 * u, 130 * u), 24 * u, 9 * u, 6)
    for sx in (1, -1):
        sphere(b.P('eye', '#101418', 'head', 60), (sx * 32 * u, 1035 * u, 88 * u), 11 * u, 6, 4)
    hm = b.P('helmet', L.get('helmet', '#576743'), 'head', 40)
    sphere(hm, (0, 1105 * u, 0), 1.0, 12, 7, (128 * u, 90 * u, 128 * u))
    disc(hm, (0, 1066 * u, 0), 142 * u, 14, 'y', 0.012)
    # long arms from the high shoulders, small ball hands
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd_ = bp('sh' + s), bp('el' + s), bp('hand' + s)
        tube(b.P('upper' + s, coat, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50), sh, el, 62 * u, 52 * u, 8)
        tube(b.P('fore' + s, coat, 'el' + s, 50), el, hd_, 52 * u, 40 * u, 8)
        sphere(b.P('hand' + s, L.get('hands', '#e3a34f'), 'hand' + s, 60), hd_, 38 * u, 8, 6)
    # red boots under the hem
    for s, sx in (('L', 1), ('R', -1)):
        ft = bp('foot' + s)
        bt = b.P('boot' + s, L.get('shoes', '#872f1f'), 'foot' + s, 30)
        tube(bt, (ft[0], 45 * u, ft[2] - 180 * u), (ft[0], 40 * u, ft[2] + 230 * u), 60 * u, 40 * u, 8, squash=0.6)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_sphero(name):
    # LBA1's Sphero (bodies 68-70; 828 of Twinsen's 1240 units tall, measured in the scratchpad): a star-shaped body
    # 0.8 m across the shoulder points, its face (a skin oval with blue eyes, red brows, a nose) in the middle of the
    # front, an orange crest at the top point, arms hanging straight from the shoulder points with big ball hands,
    # short legs with ball knees and flat feet turned out
    S = ALL[name]
    L, B = S['look'], S['bones']
    bp = lambda n: tuple(B[n]['p'])
    u = 2.1 / 1240
    coat, coatD, skin = L.get('tunic', '#5b9f63'), L.get('tunicTrim', '#4f8f57'), L.get('skin', '#d3af87')
    b = Builder(name, B)
    # the star: 5 outer points and 5 inner ones (front view), thicker inside than at the tips. ROUND-SPHERO: the 10 points
    # are only the control points of a closed curve (Catmull-Rom), and the body is a soft cushion over it: an elliptic
    # edge all round and a dome that rises to the middle, smooth-shaded, so it reads as a round body, not facets
    cy = 600
    outer = [(0, 828), (399, 640), (232, 352), (-232, 352), (-399, 640)]
    inner = [(190, 742), (238, 472), (0, 380), (-238, 472), (-190, 742)]
    ctrl = []
    for k in range(5):
        ctrl += [(outer[k][0], outer[k][1], 55), (inner[k][0], inner[k][1], 170)]
    nc, SEG, NT = len(ctrl), 8, 7

    def cr(a, b_, c, d, t):
        return tuple(0.5 * (2 * b_[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b_[i] + 4 * c[i] - d[i]) * t * t
                            + (3 * b_[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in range(3))
    rim = []
    for k in range(nc):
        for j in range(SEG):
            rim.append(cr(ctrl[k - 1], ctrl[k], ctrl[(k + 1) % nc], ctrl[(k + 2) % nc], j / SEG))
    # sections from the back pole to the front pole: th in (-90°, 90°), a point = centre + (rim - centre)·cos th,
    # z = sin th · (the rim's half-thickness, swelling to the 228 of the middle)
    V, F, rings = [], [], []
    for j in range(1, 2 * NT):
        th = -math.pi / 2 + math.pi * j / (2 * NT)
        c_, s_ = math.cos(th), math.sin(th)
        rr = []
        for x, y, t in rim:
            zz = s_ * (t + (228 - t) * abs(s_) ** 1.5)
            rr.append((x * c_ * u, (cy + (y - cy) * c_) * u, zz * u))
        rings.append(rr)
    n = len(rim)
    for r in rings:
        V += r
    for j in range(len(rings) - 1):
        for i in range(n):
            a, c = j * n + i, j * n + (i + 1) % n
            F.append([a, c, c + n, a + n])
    V.append((0, cy * u, -228 * u)); V.append((0, cy * u, 228 * u))
    pb, pf, o = len(V) - 2, len(V) - 1, (len(rings) - 1) * n
    F += [[pb, (i + 1) % n, i] for i in range(n)] + [[o + i, o + (i + 1) % n, pf] for i in range(n)]
    def w_star(p):
        k = smooth(cy * u - 0.1, cy * u + 0.05, p[1])
        return {'torso': 0.4 + 0.6 * k, 'hips': 0.6 - 0.6 * k}
    b.P('star', coat, w_star, 80).add(V, F)
    # the crest at the top point, the face
    if L.get('hat'):
        # CHARS-175 (P183 c, the user 28.11: Ker'aooc the healing wizard is a Sphero, as LBA2 implies): his tall straight blue
        # hat on the star's top point (a brim, a long cone leaning a little back, a white pompom), in place of the crest
        hh_ = b.P('hat', L['hat'], 'torso', 40)
        disc(hh_, (0, 808 * u, -8 * u), 108 * u, 14, 'y', 0.012)
        tube(hh_, (0, 805 * u, -8 * u), (0, 1290 * u, -40 * u), 74 * u, 8 * u, 12)
        loft(b.P('hatBand', L.get('tunicTrim') or '#1f5777', 'torso', 30), [ell(814 * u, 72 * u, 72 * u, 14, cz=-9 * u), ell(846 * u, 68 * u, 68 * u, 14, cz=-11 * u)])
        sphere(b.P('pompom', L.get('pompom', '#f0eef8'), 'torso', 40), (0, 1298 * u, -41 * u), 24 * u, 8, 6)
    elif L.get('kepi'):
        # ORDER-137: a cap on the star's top point in place of the crest: 'peaked' (the colonel's: a straight crown, a flat
        # top wider than the band, a trim band, a stiff peak over the face) or 'flat' (a soft cap leaning forward, a short peak)
        kc_ = L.get('capCol', '#3a3a3a')
        kp_ = b.P('cap', kc_, 'torso', 45)
        if L['kepi'] == 'peaked':
            loft(kp_, [ell(792 * u, 88 * u, 88 * u, 10), ell(866 * u, 98 * u, 98 * u, 10), ell(898 * u, 112 * u, 108 * u, 10, cz=6 * u)], cap_top=True)
            loft(b.P('capBand', L.get('tunicTrim') or '#d8b040', 'torso', 30), [ell(800 * u, 92 * u, 92 * u, 10), ell(826 * u, 94 * u, 94 * u, 10)], cap_bottom=False, cap_top=False)
            sphere(b.P('capPeak', shade(kc_, 0.55), 'torso', 40), (0, 802 * u, 92 * u), 1.0, 8, 3, (78 * u, 7 * u, 58 * u), exact=True)
        else:
            loft(kp_, [ell(792 * u, 90 * u, 90 * u, 10), ell(826 * u, 106 * u, 112 * u, 10, cz=10 * u), ell(846 * u, 98 * u, 106 * u, 10, cz=14 * u)], cap_top=True)
            sphere(b.P('capPeak', shade(kc_, 0.8), 'torso', 40), (0, 800 * u, 98 * u), 1.0, 8, 3, (70 * u, 6 * u, 40 * u), exact=True)
    else:
        tube(b.P('crest', L.get('hair', '#ef7b53'), 'torso', 30), (0, 790 * u, 0), (0, 870 * u, -20 * u), 70 * u, 4 * u, 6)
    if L.get('robe175'):
        # (his blue robe: a bell skirt from under the star to the ankles; toward the hem it rides the skirt bones, as a coat does)
        def w_robe(p):
            x, y, z = p
            k = 0.6 * smooth(420 * u, 90 * u, y)
            a_ = math.atan2(x, z)
            ca_, sa_ = math.cos(a_), math.sin(a_)
            w = {'hips': 1 - k}
            for bn, v in (('skirtF', max(0, ca_) ** 2), ('skirtB', max(0, -ca_) ** 2), ('skirtL', max(0, sa_) ** 2), ('skirtR', max(0, -sa_) ** 2)):
                if v > 0:
                    w[bn] = k * v
            return {bn: v for bn, v in w.items() if v > 1e-4}
        loft(b.P('robe', coat, w_robe, 50), [ell(420 * u, 150 * u, 120 * u, 18), ell(300 * u, 205 * u, 160 * u, 18), ell(170 * u, 232 * u, 180 * u, 18), ell(66 * u, 246 * u, 190 * u, 18)])
        loft(b.P('robeHem', coatD, w_robe, 50), [ell(90 * u, 244 * u, 188 * u, 18), ell(66 * u, 256 * u, 200 * u, 18), ell(52 * u, 246 * u, 190 * u, 18)])
    if L.get('skirt'):
        # (ORDER-144, the Sphero women: a skirt from under the star to the knee, a band at its hem; it rides the skirt bones
        #  toward the hem as the robe does)
        def w_sk(p):
            x, y, z = p
            k = 0.55 * smooth(420 * u, 200 * u, y)
            a_ = math.atan2(x, z)
            ca_, sa_ = math.cos(a_), math.sin(a_)
            w = {'hips': 1 - k}
            for bn, v in (('skirtF', max(0, ca_) ** 2), ('skirtB', max(0, -ca_) ** 2), ('skirtL', max(0, sa_) ** 2), ('skirtR', max(0, -sa_) ** 2)):
                if v > 0:
                    w[bn] = k * v
            return {bn: v for bn, v in w.items() if v > 1e-4}
        loft(b.P('skirt', L['skirt'], w_sk, 50), [ell(420 * u, 150 * u, 120 * u, 18), ell(320 * u, 200 * u, 158 * u, 18), ell(215 * u, 228 * u, 178 * u, 18)])
        loft(b.P('skirtHem', L.get('skirtTrim', shade(L['skirt'], 0.75)), w_sk, 50), [ell(238 * u, 226 * u, 177 * u, 18), ell(215 * u, 234 * u, 183 * u, 18), ell(204 * u, 226 * u, 177 * u, 18)])
    if L.get('bow'):
        # (ORDER-144: a ribbon bow tied at the crest's foot: two loops and a knot, leaning back with the crest)
        bw_ = b.P('bow', L['bow'], 'torso', 40)
        sphere(bw_, (0, 802 * u, 14 * u), 26 * u, 6, 4)
        for sx in (1, -1):
            sphere(bw_, (sx * 60 * u, 810 * u, 10 * u), 1.0, 7, 5, (54 * u, 34 * u, 16 * u))
    fc = (0, 600 * u, 150 * u)
    sphere(b.P('face', skin, 'torso', 70), fc, 1.0, 12, 8, (171 * u, 145 * u, 95 * u))
    if L.get('lashes'):
        # (ORDER-144: lashes, three short dark strokes over each eye's outer top, as the cast's women have)
        lp_ = b.P('lashes', '#2a1a14', 'torso', 40)
        for sx in (1, -1):
            for k_, (x0, y0, dx, dy) in enumerate(((96, 640, 22, 22), (110, 628, 28, 12), (116, 614, 30, 2))):
                tube(lp_, (sx * x0 * u, y0 * u, 236 * u), (sx * (x0 + dx) * u, (y0 + dy) * u, 228 * u), 5 * u, 3 * u, 4, hard=True)
    for sx in (1, -1):
        sphere(b.P('eye', L.get('eyes', '#2787a7'), 'torso', 60), (sx * 68 * u, 612 * u, 236 * u), 1.0, 8, 6, (58 * u, 40 * u, 14 * u))
        sphere(b.P('pupil', '#101820', 'torso', 60), (sx * 55 * u, 612 * u, 250 * u), 13 * u, 6, 4)
        if L.get('browSoft'):   # (ORDER-144, the women and children: a fine raised arch, not the men's heavy frown)
            bp_ = b.P('brow', L.get('brows', '#732717'), 'torso', 40)
            tube(bp_, (sx * 24 * u, 662 * u, 238 * u), (sx * 66 * u, 676 * u, 234 * u), 8 * u, 7 * u, 5)
            tube(bp_, (sx * 66 * u, 676 * u, 234 * u), (sx * 110 * u, 666 * u, 224 * u), 7 * u, 4 * u, 5)
        else:
            tube(b.P('brow', L.get('brows', '#732717'), 'torso', 40), (sx * 20 * u, 652 * u, 236 * u), (sx * 112 * u, 682 * u, 222 * u), 14 * u, 10 * u, 5)
    tube(b.P('nose', '#af7b5b', 'torso', 50), (0, 580 * u, 240 * u), (0, 470 * u, 290 * u), 52 * u, 8 * u, 5)
    if L.get('beard'):
        # (CHARS-175, Ker'aooc: his long white beard from under the beak down over the robe to his knees, flat and pointed)
        bd_ = b.P('beard', L['beard'], 'torso', 40)
        tube(bd_, (0, 470 * u, 222 * u), (0, 330 * u, 262 * u), 92 * u, 70 * u, 10, squash=0.45)
        tube(bd_, (0, 330 * u, 262 * u), (0, 150 * u, 268 * u), 70 * u, 6 * u, 10, squash=0.45)
    # CAST-POLISH: heavy lids over the blue eyes (skin, a little darker), and a mouth: the beak hangs over the middle of the lower
    # face, so it is a pair of lips either side of it, one mesh that opens together as it talks
    cp = cast_of(name)
    lidc = shade(skin, 0.8)
    for sx in (1, -1):
        sphere(b.P('lid', lidc, 'torso', 60), (sx * 68 * u, (626 + cp.get('lidDrop', 0)) * u, 238 * u), 1.0, 8, 4, (62 * u, (24 + cp.get('lidDrop', 0) * 0.8) * u, 17 * u))
    fz_ = lambda x, y: 150 * u + 95 * u * math.sqrt(max(0.05, 1 - (x / (171 * u)) ** 2 - ((y - 600 * u) / (145 * u)) ** 2))
    gcy = 505 * u
    lens_ = []
    mhh = 17 * u * cp.get('mouthH', 1.0)
    for sx in (1, -1):
        mp_, ml_, mt_ = mouth_lens(sx * 80 * u, gcy, 52 * u, mhh, 22 * u * cp.get('mouthLift', 1.0), fz_, 9, 0.004)
        lens_.append(ml_)
    b.mouth((0.0, gcy, mp_[2]), [(lens_[0], '#6a2a2a'), (lens_[1], '#6a2a2a')], bone='torso', rest=0.34, drop=-0.35 * mhh, tilt=mt_)
    # arms from the shoulder points: a small ball at the tip, a thin arm straight down, a big ball hand
    for s, sx in (('L', 1), ('R', -1)):
        sh, el, hd = bp('sh' + s), bp('el' + s), bp('hand' + s)
        sphere(b.P('shBall' + s, coatD, 'sh' + s, 50), sh, 21 * u, 7, 5)
        if JOINTS8_OLD:
            tube(b.P('upper' + s, coat, lambda p, s=s, e=el[1]: {'sh' + s: 1 - smooth(e + 0.05, e - 0.03, p[1]), 'el' + s: smooth(e + 0.05, e - 0.03, p[1])}, 50), sh, el, 14 * u, 13 * u, 6)
            tube(b.P('fore' + s, coat, 'el' + s, 50), el, hd, 13 * u, 12 * u, 6)
        else:
            # (JOINTS-BLENDER 8, order 66: the thin arm was two straight tubes meeting at the elbow, so a bent arm walking
            # or running showed a corner, two sticks on a hinge. Now one thin shell along the bones through rings round the
            # elbow (arm_sleeve, as the cast's sleeves), as thin as before; the ball at the star's tip and the ball hand are
            # LBA1's and stay. JOINTS8_OLD=1: as before.)
            SW = {}
            arm_ = b.P('upper' + s, coat, lambda p, s=s, SW=SW: {k + s: v for k, v in SW.get(tuple(round(x, 6) for x in p), {'sh': 1.0}).items()}, 50)
            SW.update(arm_sleeve(arm_, sh, el, hd, 13.5 * u, fore_k=(0.92, 0.84), n=8))
        hp_ = b.P('hand' + s, '#c3936f', 'hand' + s, 60)
        sphere(hp_, hd, 57 * u, 9, 6)
        hand_detail(hp_, hd, 57 * u, sx, grobo=True)   # (CAST-POLISH: a thumb and knuckles on the big ball)
    # legs: thigh, a ball knee, shin, a flat foot turned out
    for s, sx in (('L', 1), ('R', -1)):
        hp, kn, ft = bp('hip' + s), bp('knee' + s), bp('foot' + s)
        # (CONNECT-1: the thigh began 3 cm under the star's lower edge (the leg hung in the air under the body); it starts
        # inside the body now, 45 units above the hip joint)
        tube(b.P('thigh' + s, coat, lambda p, s=s, k=kn[1]: {'hip' + s: 1 - smooth(k + 0.05, k - 0.03, p[1]), 'knee' + s: smooth(k + 0.05, k - 0.03, p[1])}, 50), hp if os.environ.get('CONNECT_OLD') else (hp[0], hp[1] + 45 * u, hp[2]), kn, 30 * u, 26 * u, 7)
        if not L.get('robe175'):   # (CHARS-175: under Ker'aooc's robe the ball knees came through it in a stride and a seat)
            if L.get('boots'):   # (ORDER-137: tall boots: the knee a smaller, plainer cuff in the boot's leather)
                sphere(b.P('knee' + s, shade(L['boots'], 1.15), 'knee' + s, 50), kn, 36 * u, 6, 4, (1.0, 0.8, 1.0))
            else:
                sphere(b.P('knee' + s, coatD, 'knee' + s, 50), kn, 42 * u, 8, 6)
        # (CONNECT-1: the shin ended 4 cm above its flat foot; now down into it)
        tube(b.P('shin' + s, L.get('boots') or L.get('hair', '#ef7b53'), 'knee' + s, 50), kn, (ft[0], 60 * u if os.environ.get('CONNECT_OLD') else 24 * u, ft[2]), 24 * u, 20 * u, 6)
        f = b.P('foot' + s, L.get('shoes', '#1f4a27'), 'foot' + s, 30)
        tube(f, (ft[0] - sx * 40 * u, 18 * u, ft[2] - 20 * u), (ft[0] + sx * 90 * u, 14 * u, ft[2] + 60 * u), 34 * u, 12 * u, 6, squash=0.5)
    os.makedirs(OUTDIR, exist_ok=True)
    tris = b.export(os.path.join(OUTDIR, name + '.json'))
    print(name, 'tris', tris)
    return name


def build_any(n):
    L = ALL[n]['look']
    if n == 'zoe':
        return build_zoe(n)
    if n == 'vesk':
        return build_vesk(n)
    race = L.get('race')
    if race == 'sphero':
        return build_sphero(n)
    if race == 'fclone':
        return build_fclone(n)
    if race == 'esmer':
        return build_esmer(n)
    if race == 'bee':
        return build_bee(n)
    if race == 'mole':
        return build_mole(n)
    if race == 'tri':
        return build_tri(n)
    if race == 'elf':
        return build_elf(n)
    return build(n)


bpy.ops.wm.read_factory_settings(use_empty=True)
# (Twinsen, Zoé and Baldino have their own scripts: twinsen_poly.py, zoe_poly.py (SRC-1), baldino_poly.py (SRC-2).
# build_zoe below is the earlier Zoé, kept as the rollback: it is built only when named, `cast_poly.py <skel> <out> zoe`;
# Baldino is skipped likewise (his look is now a Grobo on his own skeleton: the generic build would replace his model)
OWN = ('zoe', 'baldino')
# (Ballastra's canal dwellers have their own script, ballastra_poly.py; a look that reuses another's model (poly: 'x', e.g.
# blTrader) has no model of its own to build)
names = [n for n in ALL if n != 'twinsen' and ALL[n]['look'].get('race') != 'canal' and ALL[n]['look'].get('poly', n) == n
         and (n in ONLY if ONLY else n not in OWN)]
built = [build_any(n) for n in names]
# (a build of only some characters goes to its own file, so it never replaces the whole cast's)
blend = os.environ.get('CAST_BLEND') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'characters', 'cast_poly.blend' if not ONLY else 'cast_poly_' + '_'.join(ONLY) + '.blend')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
idx = os.path.join(OUTDIR, 'index.json')
have = sorted(set(json.load(open(idx)) if os.path.exists(idx) else []) | set(built) | {'twinsen'})
json.dump(have, open(idx, 'w'))
print('index', have)
