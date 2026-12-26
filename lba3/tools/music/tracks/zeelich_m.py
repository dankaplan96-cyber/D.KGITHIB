"""Zeelich, "mysterious" variant (MUSIC-208, 30.11.2026; behind ?music208=1, docs/lba-maturity/MUSIC-208.md).

The same piece as zeelich.py, bar for bar (A lydian, 7/8 grouped 2+2+3, 150, 4 + 56 bars, the same loop points): the
cloud tune (ZA) on the ocarina, the koto's F#-minor strain (ZB) and Twinsen's hook bent into 7/8 (ZC) at the same
bars (first statements note for note; two repeats in long notes). Zeelich was already strange; this variant gives it room. The kit groove (kick, bongos, congas,
shaker on every eighth) becomes a soft hand drum on the bar's first and last group; the kalimba plays its ostinato
with rests in it and only where the tune is quiet; the bass holds each chord instead of sliding; glass, a halo pad
and a soft choir hold the lydian chords. The cloud tune leans on F# minor (F#m9 under its third bar, where the original
has A) and holds A under its sixth bar (the tune's own D# is the lydian colour there, not a held chord), the koto's strain has D(add9) where it had Dmaj7 (the held D of the tune no longer rubs on a C#),
and the steel drum of the hook's second statement becomes the vibraphone with a slow tremolo-free touch, doubled by
the flute an octave down. Original, written by hand.

  intro  1-4   glass pad, the kalimba alone, a hand drum enters
  A      5-12  the cloud tune, ocarina
  A'    13-20  the tune in long notes (its skeleton) on the vibraphone and the flute, the violins' held line
  B     21-28  F# minor: the koto's tune, the sitar's answers, a choir
  B'    29-36  the same on the violins and the koto, the kalimba
  C     37-44  Twinsen's hook in 7/8 lydian, celesta and harp, halo pad
  C'    45-52  the hook on the vibraphone and the low flute
  A''   53-60  the cloud tune on the ocarina, the violins below it in long notes, thinning to the loop point (bar 5)
"""
from score import Song, P, pad, arp, bassline, groove
from tracks.zeelich import ZA, ZB, ZC, ZC_CH, SITAR

ZA_CH = 'Aadd9 | B/A | F#m9 | F#m7 | Aadd9 | Aadd9 | G#m7:h C#m7:q. | B'
ZB_CH = 'Dadd9/F# | E | D | C#m | Dadd9/F# | D | A:h E:q. | E'
ZA_LONG = 'E5:q A5:q E5:q. | D#5:q F#5:q B5:q. | C#6:q A5:q E5:q. | F#5:q E5:q C#5:q. | E5:q A5:q D#6:q. | E6:q. D#6:q B5:q | B5:q G#5:q C#6:q. | B5:q. r:q r:q'
OSTI = '0 2 1 r 0 r r'
HAND = {'conga': 'x.............', 'tumba': '........x.....', 'shaker': '....o.........'}
VN_A = ('C#4:q. B3:q. r:e | D#4:q. F#4:q. r:e | E4:q. C#4:q. r:e | C#4:q. A3:q. r:e |'
        'C#4:q. E4:q. r:e | F#4:q. D#4:q. r:e | D#4:q. E4:q. r:e | D#4:q. F#4:q. r:e')


def song():
    S = Song('zeelich_m', 400000, meter=(7, 8), title='Zeelich (mysterious)', role='Zeelich island (Esmer town) (MUSIC-208 variant)')
    S.intro_bars, S.body_bars = 4, 56
    S.mix = {'room': {'rt60': 2.8, 'predelay': 0.024, 'bright': 0.5}, 'wet': {'front': 0.26, 'mid': 0.34, 'back': 0.44, 'pluck': 0.34},
             'lufs': -17.0}
    S.chords(1, 'A | B/A | F#m9 | B/A')
    for b in (5, 13, 53):
        S.chords(b, ZA_CH)
    for b in (21, 29):
        S.chords(b, ZB_CH)
    for b in (37, 45):
        S.chords(b, ZC_CH)

    oc = S.part('ocarina', 'ocarina', stem='front', pan=58, vol=100, legato=True, dyn='mp')
    fl = S.part('flute', 'flute', stem='front', pan=72, vol=90, legato=True, dyn='mp')
    ko = S.part('koto', 'koto', stem='front', pan=46, vol=116, dyn='mp')
    ce = S.part('celesta', 'celesta', stem='front', pan=30, vol=108, dyn='mp')
    vb = S.part('vibes', 'vibes', stem='mid', pan=70, vol=90, dyn='mp')
    # (the kalimba on a stem of its own, as in the original: a shared synth changed its voice order between the passes)
    ka = S.part('kalimba', 'kalimba', stem='pluck', pan=22, vol=80, dyn='p')
    hp = S.part('harp', 'harp', stem='mid', pan=84, vol=82, dyn='p')
    si = S.part('sitar', 'sitar', stem='mid', pan=88, vol=68, dyn='p')
    gl = S.part('glass', 'glass', stem='pad', pan=50, vol=62, dyn='pp')
    hl = S.part('halo', 'halo', stem='pad', pan=60, vol=56, dyn='pp')
    ch = S.part('choir', 'oohs', stem='back', pan=56, vol=60, dyn='pp')
    vn = S.part('violins', 'strings', stem='mid', pan=38, vol=86, legato=True, dyn='p')
    bs = S.part('bass', 'fretless', stem='mid', pan=64, vol=76, dyn='mp')
    dr = S.part('kit', 'kit', stem='back', pan=64, vol=68, dyn='p')

    def bed(b0, b1, lvl='mp', osti=True, hand=True):
        if osti:
            ka.dyn(b0, 'p')
            arp(ka, b0, b1, OSTI, step=0.5, n=3, low=P('E4'), high=P('E5'), length=0.6)
        bs.dyn(b0, 'mp' if lvl != 'p' else 'p')
        bassline(bs, b0, b1, 'R:h.+e', octave=2)
        if hand:
            dr.dyn(b0, 'p' if lvl != 'p' else 'pp')
            groove(dr, b0, b1, HAND)

    # ------------------------------------------------------------ intro (1-4)
    ka.dyn(1, 'p')
    arp(ka, 1, 5, OSTI, step=0.5, n=3, low=P('E4'), high=P('E5'), length=0.6)
    gl.hairpin(1, 5, 'pp', 'p')
    pad(gl, 1, 5, n=3, low=P('C#4'), high=P('C#5'))
    bs.dyn(3, 'p')
    bassline(bs, 3, 5, 'R:h.+e', octave=2)
    dr.dyn(3, 'pp')
    groove(dr, 3, 5, HAND)

    # ------------------------------------------------------------ A (5-12): ocarina
    oc.dyn(5, 'mp')
    oc.line(5, ZA)
    bed(5, 13)
    gl.dyn(5, 'pp')
    pad(gl, 5, 13, n=3, low=P('C#4'), high=P('C#5'))
    # (the vibraphone, not the harp, under the tune's second half: the loop seam lies in bar 11, and the harp's voice
    #  there renders a little differently on the two passes, as in the original; the vibraphone's does not)
    vb.dyn(9, 'p')
    arp(vb, 9, 13, '0 1 2 3 2 1 0', step=0.5, n=4, low=P('A3'), high=P('A5'), length=0.9)

    # ------------------------------------------------------------ A' (13-20): vibraphone + flute, violins held
    vb.dyn(13, 'mp')
    vb.line(13, ZA_LONG)
    fl.dyn(13, 'p')
    fl.line(13, ZA_LONG, transpose=-12)
    vn.dyn(13, 'p')
    vn.line(13, VN_A)
    hl.dyn(13, 'pp')
    pad(hl, 13, 21, n=3, low=P('E3'), high=P('E4'))
    bed(13, 21, 'mp', osti=False)

    # ------------------------------------------------------------ B (21-28): koto in F# minor, sitar answers, choir
    ko.dyn(21, 'mp')
    ko.line(21, ZB)
    si.dyn(21, 'p')
    si.line(21, SITAR)
    ch.dyn(21, 'pp')
    pad(ch, 21, 29, n=3, low=P('C#4'), high=P('C#5'))
    hp.dyn(21, 'p')
    arp(hp, 21, 29, '0 1 2 3 2 1 0', step=0.5, n=4, low=P('F#3'), high=P('F#5'), length=0.9)
    bed(21, 29, 'mp', osti=False)

    # ------------------------------------------------------------ B' (29-36): violins + koto, the kalimba
    vn.dyn(29, 'mp')
    vn.line(29, ZB)
    ko.dyn(29, 'p')
    ko.line(29, ZB, transpose=12)
    gl.dyn(29, 'pp')
    pad(gl, 29, 37, n=3, low=P('C#4'), high=P('C#5'))
    bed(29, 37, 'mp')

    # ------------------------------------------------------------ C (37-44): Twinsen's hook, celesta and harp, halo
    ce.dyn(37, 'mp')
    ce.line(37, ZC)
    hp.dyn(37, 'p')
    hp.line(37, ZC, transpose=-12)
    hl.dyn(37, 'pp')
    pad(hl, 37, 45, n=3, low=P('E4'), high=P('E5'))
    bed(37, 45, 'mp', osti=False)

    # ------------------------------------------------------------ C' (45-52): the hook on the vibraphone and the low flute
    vb.dyn(45, 'mp')
    vb.line(45, ZC)
    fl.dyn(45, 'p')
    fl.line(45, ZC, transpose=-12)
    vn.dyn(45, 'p')
    pad(vn, 45, 53, n=3, low=P('E4'), high=P('E5'))
    ch.dyn(45, 'pp')
    pad(ch, 45, 53, n=3, low=P('A3'), high=P('A4'))
    bed(45, 53, 'mp')

    # ------------------------------------------------------------ A'' (53-60): ocarina + violins, thinning
    oc.dyn(53, 'mp')
    oc.line(53, ZA)
    vn.dyn(53, 'p')
    vn.line(53, ZA_LONG, transpose=-12)
    hp.dyn(53, 'p')
    arp(hp, 53, 61, '0 1 2 1 2 1 0', step=0.5, n=3, low=P('A3'), high=P('A4'), length=0.9)
    gl.dyn(53, 'pp')
    pad(gl, 53, 61, n=3, low=P('C#4'), high=P('C#5'))
    bed(53, 59, 'mp', osti=False)
    bed(59, 61, 'p')
    return S
