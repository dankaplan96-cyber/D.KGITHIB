"""Citadel Village, "mysterious" variant (MUSIC-208, 30.11.2026; behind ?music208=1, docs/lba-maturity/MUSIC-208.md).

The same piece as village.py, bar for bar (6/8, 4 + 76 bars, the same tempo and loop points): its three tunes (VA,
VB with Twinsen's hook at bar 25, VC) at the same bars (each first statement note for note, some repeats in long notes), but the jig becomes a barcarolle. The oom-pah
bass and the off-beat accordion go: a nylon guitar rocks in broken chords, the bass holds each bar, a soft pad and
strings sustain, a bass drum and a shaker mark only the two big beats. The town tune is reharmonised toward E minor
(Em7, Cmaj7, Bm7, Am7, Em9 under the same G-major notes), so it starts in shadow and comes home to G at the end of each
phrase. The staccato xylophone, bouncing bassoon and wood block of the B strain become a legato flute over the harp.
The repeats of the town tune and the B strain go in long notes (the tune's skeleton); the guitar plays a note a
beat. The E-minor strain keeps its harmony, on the English horn. Original, written by hand.

  intro  1-4   guitar, pad, the clarinet's pickup (as in the original)
  A1     5-12  the town tune, clarinet
  A2    13-20  the tune in long notes on the flute, the clarinet's low countermelody, harp
  B1    21-28  E minor -> G: the B strain legato on the flute over the harp (bar 25: the hook), cello holds
  B2    29-36  the B strain in long notes on the strings, the celesta answers
  C1    37-44  E minor: the English horn over the guitar, the cello's line
  C2    45-52  the same on the clarinet and violas, the pad
  A3    53-60  the tune on the violins, a bandoneon and a choir holding the chords
  B3    61-68  the clarinet with the B strain, celesta on the hook
  A4    69-76  the tune in long notes on the pan flute, lighter
  link  77-80  guitar and pad back to bar 5
"""
from score import Song, P, pad, arp, bassline, groove
from tracks.village import VA, VB, VC, VC_CH

VA_CH = 'Em7 | Cmaj7 | Bm7 | Em | G6 | Em9 | Am7 | G'
VB_CH = 'Em7 | Am7 | G | Em7 | Cadd9 | Am7 | D | G'
# the repeats in long notes (the tune's skeleton: its first note of each half-bar), so only the first statement of each
# strain runs in eighths
VA_LONG = 'D5:q. B4:q. | E5:q. D5:q. | F#5:q. A4:q. | B4:h. | D5:q. B4:q. | G5:q. F#5:q. | A5:q. C5:q. | G4:h.'
VB_LONG = 'B4:q. G5:q. | E5:q. C5:q. | D5:q. A5:q. | G5:q. D5:q. | E5:q. C6:q. | A5:q. E5:q. | F#5:q. D5:q. | G5:q. r:q.'
CL_LOW = ("G4:q. B4:q. | E4:q. G4:q. | F#4:q. E4:q. | G4:e A4:e B4:e E4:q. | E4:q. G4:q. | G4:q. F#4:e E4:e D4:e |"
          "C4:q. D4:q. | D4:q. r:q.")
CELLO_C = 'B3:q. G3:q. | E3:q. G3:q. | F#3:q. A3:q. | B3:q. D4:q. | C4:q. G3:q. | A3:q. E3:q. | F#3:q. B3:q. | G3:q. B3:q.'
ROCK = '0 r 2 r 1 r'   # (one note a beat: the old jig's guitar played six)
PULSE = {'bd': 'x...........', 'shaker': 'o.....o.....'}


def song():
    S = Song('village_m', 385000, meter=(6, 8), title='Citadel Village (mysterious)', role='Citadel town, harbour (MUSIC-208 variant)')
    S.intro_bars, S.body_bars = 4, 76
    S.mix = {'room': {'rt60': 2.2, 'predelay': 0.02, 'bright': 0.45}, 'wet': {'front': 0.24, 'mid': 0.3, 'back': 0.4},
             'lufs': -17.0}

    S.chords(1, 'Em7 | Cmaj7 | Am7 | D')
    for b in (5, 13, 53, 69):
        S.chords(b, VA_CH)
    for b in (21, 29, 61):
        S.chords(b, VB_CH)
    for b in (37, 45):
        S.chords(b, VC_CH)
    S.chords(77, 'Em7 | Cmaj7 | Am7 | D')

    cl = S.part('clarinet', 'clarinet', stem='front', pan=56, vol=98, legato=True, dyn='mp')
    fl = S.part('flute', 'flute', stem='front', pan=68, vol=88, legato=True, dyn='mp')
    eh = S.part('ehorn', 'ehorn', stem='front', pan=48, vol=100, legato=True, dyn='mp')
    pf = S.part('panflute', 'panflute', stem='front', pan=60, vol=90, legato=True, dyn='mp')
    ce = S.part('celesta', 'celesta', stem='front', pan=26, vol=90, dyn='p')
    gt = S.part('guitar', 'nylon', stem='mid', pan=30, vol=90, dyn='mp')
    hp = S.part('harp', 'harp', stem='mid', pan=78, vol=84, dyn='p')
    bd = S.part('bandoneon', 'bandoneon', stem='mid', pan=36, vol=66, dyn='pp')
    vn = S.part('violins', 'strings', stem='mid', pan=42, vol=90, legato=True, dyn='mp')
    va = S.part('violas', 'viola', stem='mid', pan=56, vol=80, legato=True, dyn='p')
    vc = S.part('cello', 'cello', stem='mid', pan=82, vol=84, legato=True, dyn='p')
    wp = S.part('pad', 'warmpad', stem='mid', pan=64, vol=60, dyn='pp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=50, vol=74, dyn='pp')
    ch = S.part('choir', 'oohs', stem='back', pan=60, vol=60, dyn='pp')
    cb = S.part('bass', 'contrabass', stem='mid', pan=64, vol=86, legato=True, dyn='mp')
    dr = S.part('perc', 'drums', stem='back', pan=64, vol=66, dyn='p')

    def bed(b0, b1, lvl='mp', guitar=True, perc=True):
        if guitar:
            gt.dyn(b0, lvl)
            arp(gt, b0, b1, ROCK, step=0.5, n=4, low=P('E3'), high=P('E5'), length=1.0)
        cb.dyn(b0, 'mp' if lvl != 'p' else 'p')
        bassline(cb, b0, b1, 'R:h.', octave=2)
        if perc:
            dr.dyn(b0, 'p' if lvl != 'p' else 'pp')
            groove(dr, b0, b1, PULSE)

    # ------------------------------------------------------------ intro (1-4)
    bed(1, 5, 'p', perc=False)
    wp.hairpin(1, 5, 'pp', 'p')
    pad(wp, 1, 5, n=3, low=P('G3'), high=P('G4'))
    cl.dyn(4, 'mp')
    cl.line(4, 'r:q. D4:e G4:e B4:e')

    # ------------------------------------------------------------ A1 (5-12): clarinet
    cl.line(5, VA)
    bed(5, 13)
    wp.dyn(5, 'pp')
    pad(wp, 5, 13, n=3, low=P('G3'), high=P('G4'))
    ce.line(8, 'r:q. G5:e A5:e B5:e')
    ce.line(12, 'r:q. D5:e G5:e B5:e')

    # ------------------------------------------------------------ A2 (13-20): flute, the clarinet low, harp
    fl.dyn(13, 'mp')
    fl.line(13, VA_LONG)
    cl.dyn(13, 'p')
    cl.line(13, CL_LOW)
    hp.dyn(13, 'p')
    arp(hp, 13, 21, '0 1 2 1 2 1', step=0.5, n=3, low=P('G4'), high=P('G5'), length=0.8)
    bed(13, 21)
    st.dyn(13, 'pp')
    pad(st, 13, 21, n=2, low=P('B2'), high=P('B3'))

    # ------------------------------------------------------------ B1 (21-28): the B strain legato on the flute, harp
    fl.dyn(21, 'mp')
    fl.line(21, VB)
    hp.dyn(21, 'p')
    arp(hp, 21, 29, '0 1 2 3 2 1', step=0.5, n=4, low=P('E3'), high=P('E5'), length=0.8)
    vc.dyn(21, 'p')
    vc.line(21, 'E3:h. | A2:h. | D3:h. | E3:h. | C3:h. | A2:h. | D3:h. | G2:h.')
    wp.dyn(21, 'pp')
    pad(wp, 21, 29, n=3, low=P('G3'), high=P('G4'))
    cb.dyn(21, 'p')
    bassline(cb, 21, 29, 'R:h.', octave=2)
    dr.dyn(21, 'pp')
    groove(dr, 21, 29, {'bd': 'x...........', 'tri': '............ ......x.....'})

    # ------------------------------------------------------------ B2 (29-36): muted strings, celesta answers
    vn.dyn(29, 'mp')
    vn.line(29, VB_LONG)
    ce.dyn(29, 'p')
    ce.line(32, 'r:q. B5:e A5:e G5:e')
    ce.line(36, 'r:q. D6:e B5:e G5:e')
    bed(29, 37)
    st.dyn(29, 'pp')
    pad(st, 29, 37, n=3, low=P('E3'), high=P('E4'))

    # ------------------------------------------------------------ C1 (37-44): E minor, English horn, guitar, cello
    eh.dyn(37, 'mp')
    eh.line(37, VC)
    vc.dyn(37, 'p')
    vc.line(37, CELLO_C)
    bed(37, 45, 'mp', perc=False)
    dr.dyn(37, 'pp')
    groove(dr, 37, 45, {'bd': 'x...........', 'tri': '............ ......x.....'})

    # ------------------------------------------------------------ C2 (45-52): clarinet and violas, glass
    cl.dyn(45, 'mp')
    cl.line(45, VC)
    va.dyn(45, 'p')
    va.line(45, VC, transpose=-12)
    wp.hairpin(45, 49, 'pp', 'p')
    pad(wp, 45, 53, n=3, low=P('B3'), high=P('B4'))
    hp.dyn(45, 'p')
    arp(hp, 45, 53, '0 2 1 2 0 2', step=0.5, n=3, low=P('E4'), high=P('E5'), length=0.8)
    bed(45, 53, 'mp')
    cl.line(52, 'r:q. D4:e G4:e B4:e')

    # ------------------------------------------------------------ A3 (53-60): violins, bandoneon, choir
    vn.dyn(53, 'mp')
    vn.line(53, VA)
    bd.dyn(53, 'pp')
    pad(bd, 53, 61, n=3, low=P('G3'), high=P('E4'))
    ch.dyn(53, 'pp')
    pad(ch, 53, 61, n=3, low=P('B3'), high=P('B4'))
    bed(53, 61)

    # ------------------------------------------------------------ B3 (61-68): clarinet, celesta on the hook
    cl.dyn(61, 'mp')
    cl.line(61, VB)
    ce.dyn(65, 'p')
    ce.line(65, 'E6:e F#6:e G6:e C7:q B6:e')
    bed(61, 69)
    wp.dyn(61, 'pp')
    pad(wp, 61, 69, n=3, low=P('G3'), high=P('G4'))

    # ------------------------------------------------------------ A4 (69-76): pan flute, lighter
    pf.dyn(69, 'mp')
    pf.line(69, VA_LONG)
    bed(69, 77, 'p')
    st.dyn(69, 'pp')
    pad(st, 69, 77, n=2, low=P('B2'), high=P('B3'))

    # ------------------------------------------------------------ link (77-80): back to bar 5
    bed(77, 81, 'p', perc=False)
    wp.dyn(77, 'pp')
    pad(wp, 77, 81, n=3, low=P('G3'), high=P('G4'))
    ce.dyn(79, 'p')
    ce.line(79, 'r:q. A4:e C5:e E5:e | D5:q. r:q.')
    cl.dyn(80, 'mp')
    cl.line(80, 'r:q. D4:e G4:e B4:e')
    return S
