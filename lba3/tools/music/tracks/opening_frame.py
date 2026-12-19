"""Opening, the framed film (OPENING-FRAME; src/game/story/opening.js, the 'frame' cut, ?opening=frame) — one-shot, ~124 s
with its tail. The rebuilt film's cue (opening188.py) note for note, after a notebook intro of its own, with the notebook's
clarinet coming back as the book closes.

Written to the scene's clock: the cue starts 0.5 s into the scene. Scene time = 0.5 s + cue time.

  N   1-6    the notebook (cue 0-12.0 s)    the notebook cut's opening (opening_nb.py A, bars 1-6, a little quicker): harp
                                           and a pad as the cover opens; the flute with the Adventure head as "My dad,
                                           Twinsen" (bar 3); Dm7 as the page turns to the storm (bar 5); the oboe for the
                                           children brought home (bar 6), its Bb leading into the cold open's D
  7-54   opening188.py bars 1-48 unchanged, 6 bars later (cue 12.0 s on = its own 0 s on: the cold open at scene 12.5);
         over its tail (bars 52-53, its 46-47) the clarinet's Home motif, the notebook's, as Arthur closes the book

The film's clock: OPENING_FRAME in opening.js (F0 = 12.0 s: everything of the rebuilt film plays 12.0 s later, and the
close's 3.0 s go in after its title). Nothing loud but the two hits the rebuilt cue already has.
"""
from score import Song, P, pad, arp, bassline
from tracks import opening188 as O8

INTRO = 6   # bars of the notebook before the rebuilt film's bar 1 (6 x 2.0 s = F0)


class FrameSong(Song):
    """A Song whose bar numbers can be written `off` bars later (the rebuilt cue's own bars, as written), and whose parts
    are made once (the intro's parts are the rebuilt cue's: S.part returns the one already made)."""
    off = 0

    def pos(self, bar, beat=0.0):
        return (bar - 1 + self.off) * self.bar_beats + beat

    def part(self, name, instr, **kw):
        for p in self.parts:
            if p.name == name:
                return p
        p = super().part(name, instr, **kw)
        p._dyn0 = kw.get('dyn', 'mf')
        return p


def song():
    S = FrameSong('opening_frame', 666667, meter=(3, 4), title='Opening (OPENING-FRAME)', role='New-game opening scene, the framed film (one-shot; OPENING-FRAME, ?opening=frame)')
    # the rebuilt cue's parts, as it makes them (so its own S.part calls get these)
    fl = S.part('flute', 'flute', stem='front', pan=70, vol=86, legato=True, dyn='p')
    ob = S.part('oboe', 'oboe', stem='front', pan=58, vol=84, legato=True, dyn='p')
    cl = S.part('clarinet', 'clarinet', stem='front', pan=54, vol=94, legato=True, dyn='mp')
    S.part('horn', 'horn', stem='back', pan=46, vol=88, legato=True, dyn='p')
    hp = S.part('harp', 'harp', stem='mid', pan=26, vol=84, dyn='p')
    S.part('guitar', 'nylon', stem='mid', pan=40, vol=92, dyn='p')
    S.part('pizz', 'pizz', stem='mid', pan=36, vol=82, dyn='p')
    S.part('celesta', 'celesta', stem='front', pan=24, vol=82, dyn='p')
    S.part('violins', 'strings', stem='mid', pan=32, vol=88, legato=True, dyn='mp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=64, vol=78, dyn='pp')
    vc = S.part('cello', 'cello', stem='mid', pan=82, vol=88, legato=True, dyn='p')
    cb = S.part('bass', 'contrabass', stem='mid', pan=90, vol=80, dyn='pp')
    S.part('timpani', 'timpani', stem='back', pan=50, vol=84, dyn='pp')

    # N — the notebook (opening_nb.py's A, bars 1-6)
    S.tempo(1, 666667)    # 6 bars of 2.0 s
    S.chords(1, 'F | Bb/F | F | C/E | Dm7 | Bb')
    arp(hp, 1, 7, '0 1 2 3 2 1', step=0.5, n=4, low=P('F3'), high=P('F5'), length=1.6)
    hp.hairpin(1, 3, 'pp', 'p')
    hp.hairpin(5, 7, 'p', 'pp')
    pad(st, 2, 7, n=3, low=P('A3'), high=P('C5'))
    st.hairpin(2, 4, 'ppp', 'pp')
    st.hairpin(5, 7, 'pp', 'ppp')
    bassline(cb, 1, 7, 'R:h.', octave=2)
    fl.line(3, 'F5:q. C5:e F5:q | A5:h G5:q | F5:q. E5:e C5:q')
    fl.hairpin(3, 5, 'p', 'mp')
    fl.dyn(5, 'p')
    vc.line(5, 'D3:h.')                       # the storm: the cello under Dm7
    vc.dyn(5, 'pp')
    ob.line(6, 'D5:q. C5:e Bb4:q')            # the children brought home
    ob.dyn(6, 'p')
    # (each part back at the level the rebuilt cue makes it with, so its notes are as loud as they are there)
    for p in S.parts:
        p.dyn(INTRO + 1, p._dyn0)

    # the rebuilt cue, bar for bar, INTRO bars later
    S.off = INTRO
    make, O8.Song = O8.Song, (lambda *a, **k: S)
    try:
        O8.song()
    finally:
        O8.Song = make
    # (its tail, bars 46-47: the notebook's clarinet, the Home motif, as Arthur closes the book)
    cl.dyn(46, 'p')
    cl.line(46, 'A4:q. G4:e F4:q | D5:h C5:q')
    cl.hairpin(46, 48, 'p', 'pp')
    S.off = 0
    S.end_bars += INTRO
    S.name = 'opening_frame'
    return S
