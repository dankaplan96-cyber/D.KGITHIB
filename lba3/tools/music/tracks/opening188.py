"""Opening, the rebuilt film (OPENING-188; src/game/story/opening.js, the '188' cut) — one-shot, ~106 s with its tail,
F major 3/4 like the two cuts before it (opening.py, opening_nb.py), with the same three themes.

Written to the scene's clock: the cue starts 0.5 s into the scene, and each section's tempo is set so its first bar lands
on its shot (OP188_SEG in opening.js and the shot list in docs/lba-maturity/OPENING-188.md). Scene time = 0.5 s + cue time.

  A   1-6    the cold open (cue 0-13.5 s)       under the island: a low D pedal, the Entity cell on celesta, troubled;
                                                the vein's heartbeat on the timpani, a beat every two quarters (the film's
                                                pulses are on these beats); the crystal cracks; a low hit on bar 6, beat 2
  B   7-11   dawn (13.5-25.5 s)                 the theme enters: harp, a pad; the Adventure head on the horn, the flute
                                                answering (the old harbour's colour, A and G of opening.py)
  C   12-18  the Project at the harbour (25.5-40.4 s)   light pizzicato under the oboe: people at work
  D   19-21  the drill, the vein (40.4-47.5 s)  the Entity cell low on cello, the timpani's heartbeat again under it
  E   22-27  home (47.5-59.5 s)                 the Home theme on the clarinet over the guitar
  F   28-35  the tap, the exchange (59.5-77.8 s)   almost nothing: guitar, a soft pad, two celesta notes for Arthur
  G   36-37  "That's warm." (77.8-81.8 s)       the Entity cell on celesta, very quiet
  H   38-41  the decision (81.8-90.5 s)         the Home motif on violins, with a purpose
  I   42-43  the rise (90.5-95.7 s)             strings and harp climb as the camera rises; a timpani roll grows
  J   44-45  the title (95.7-100.1 s)           the hit: the Adventure head, full, on horn and violins over F, timpani
  K   46-48  tail                               F major held, slowing; the game's own Home track follows

One low hit for the crack and one for the title; otherwise nothing loud: the morning is a household problem.
"""
from score import Song, P, pad, arp, bassline
from themes import HOME_A


def song():
    S = Song('opening188', 750000, meter=(3, 4), title='Opening (OPENING-188)', role='New-game opening scene, the rebuilt film (one-shot; OPENING-188)')
    S.loop = False
    S.end_bars = 48
    S.tail_sec = 6.0
    # section tempi (quarter-note microseconds) so each section starts on its shot
    S.tempo(1, 750000)    # A: 6 bars of 2.25 s
    S.tempo(7, 800000)    # B: 5 bars of 2.40 s
    S.tempo(12, 709524)   # C: 7 bars of 2.1286 s
    S.tempo(19, 788889)   # D: 3 bars of 2.3667 s
    S.tempo(22, 666667)   # E: 6 bars of 2.00 s
    S.tempo(28, 762500)   # F: 8 bars of 2.2875 s
    S.tempo(36, 666667)   # G: 2 bars of 2.00 s
    S.tempo(38, 725000)   # H: 4 bars of 2.175 s
    S.tempo(42, 866667)   # I: 2 bars of 2.60 s
    S.tempo(44, 733333)   # J: 2 bars of 2.20 s
    S.rit(46, 49, 760000, 1050000)
    S.mix = {'room': {'rt60': 2.1, 'predelay': 0.016, 'bright': 0.48}, 'wet': {'front': 0.24, 'mid': 0.3, 'back': 0.36},
             'lufs': -19.0}

    S.chords(1, 'Dm | Dm | Bb7 | Dm6 | Bb7 | Dm')
    S.chords(7, 'F | Bb/F | F | C/E | Dm7')
    S.chords(12, 'Bb | F/A | Gm7 | C | Dm | Bb | Csus4 C')
    S.chords(19, 'Dm6 | Bb7 | A7sus4 A7')
    S.chords(22, 'F | Bb | Gm7 | Csus4 C | F | Dm7')
    S.chords(28, 'Bb | Gm7 | F/A | Bb | Gm7 | C7sus4 | F | F')
    S.chords(36, 'Dm6 | Bb7')
    S.chords(38, 'F/C | Bb | Gm7 | C7')
    S.chords(42, 'Dm7 | Csus4 C')
    S.chords(44, 'F | Bb/D C/E')
    S.chords(46, 'F | F | F')

    fl = S.part('flute', 'flute', stem='front', pan=70, vol=86, legato=True, dyn='p')
    ob = S.part('oboe', 'oboe', stem='front', pan=58, vol=84, legato=True, dyn='p')
    cl = S.part('clarinet', 'clarinet', stem='front', pan=54, vol=94, legato=True, dyn='mp')
    hn = S.part('horn', 'horn', stem='back', pan=46, vol=88, legato=True, dyn='p')
    hp = S.part('harp', 'harp', stem='mid', pan=26, vol=84, dyn='p')
    gt = S.part('guitar', 'nylon', stem='mid', pan=40, vol=92, dyn='p')
    pz = S.part('pizz', 'pizz', stem='mid', pan=36, vol=82, dyn='p')
    ce = S.part('celesta', 'celesta', stem='front', pan=24, vol=82, dyn='p')
    vn = S.part('violins', 'strings', stem='mid', pan=32, vol=88, legato=True, dyn='mp')
    st = S.part('strings', 'strings_slow', stem='mid', pan=64, vol=78, dyn='pp')
    vc = S.part('cello', 'cello', stem='mid', pan=82, vol=88, legato=True, dyn='p')
    cb = S.part('bass', 'contrabass', stem='mid', pan=90, vol=80, dyn='pp')
    tp = S.part('timpani', 'timpani', stem='back', pan=50, vol=84, dyn='pp')

    # A — the cold open: a pedal, the cell, the heartbeat (lub-dub every two quarters from bar 1 beat 3: scene 2.0, 3.5, ...)
    cb.line(1, 'D2:h. | D2:h. | D2:h. | D2:h. | D2:h. | r:q D2:h')
    cb.hairpin(1, 3, 'ppp', 'pp')
    pad(st, 1, 6, n=3, low=P('D3'), high=P('A3'))
    st.hairpin(1, 5, 'ppp', 'pp')
    ce.line(2, 'D5:h A5:q | B5:h G#5:q | F#5:h. | r:h. | D5:h A5:q')
    ce.dyn(2, 'pp')
    for k in range(7):
        q = 2 + 2 * k               # quarters from the cue's start
        b = S.pos(1 + q // 3, q % 3)
        tp.note(b, P('D2'), 0.45, 34 + 3 * k)
        tp.note(b + 0.37, P('D2'), 0.4, 24 + 2 * k)
    tp.note(S.pos(6, 1), P('D2'), 1.8, 96)       # the boom (scene 12.5)
    cb.dyn(6, 'mf', beat=1)
    vc.line(6, 'r:q D2:h')
    vc.dyn(6, 'mf', beat=1)

    # B — dawn: the theme enters
    arp(hp, 7, 12, '0 1 2 3 2 1', step=0.5, n=4, low=P('F3'), high=P('F5'), length=1.6)
    hp.hairpin(7, 9, 'pp', 'p')
    pad(st, 7, 12, n=3, low=P('A3'), high=P('C5'))
    st.hairpin(7, 9, 'pp', 'p')
    bassline(cb, 7, 12, 'R:h.', octave=2)
    cb.dyn(7, 'pp')
    hn.line(8, 'F4:q. C4:e F4:q | A4:h G4:q')
    hn.hairpin(8, 9, 'p', 'mp')
    fl.line(10, 'F5:q. E5:e C5:q | F5:h.')
    fl.hairpin(10, 11, 'p', 'mp')

    # C — the Project at the harbour: people at work
    arp(pz, 12, 19, '0 2 1 2 0 2', step=0.5, n=3, low=P('C3'), high=P('C5'), length=0.3)
    pz.hairpin(12, 14, 'pp', 'p')
    ob.line(13, 'C5:q. A4:e F4:q | Bb4:h D5:q | C5:q. E5:e G5:q | F5:h. | D5:q. C5:e Bb4:q | C5:h.')
    ob.hairpin(13, 16, 'p', 'mp')
    ob.dyn(17, 'p')
    vc.line(12, 'Bb2:h. | A2:h. | G2:h. | C3:h. | D3:h. | Bb2:h. | C3:h.')
    vc.dyn(12, 'pp')
    pad(st, 15, 19, n=3, low=P('A3'), high=P('D5'))

    # D — the drill, the vein: the cell low, the heartbeat under it
    vc.line(19, 'D3:h A3:q | B3:h G#3:q | A3:h.')
    vc.dyn(19, 'p')
    cb.line(19, 'D2:h. | Bb1:h. | A1:h.')
    cb.dyn(19, 'pp')
    pad(st, 19, 22, n=3, low=P('D3'), high=P('D4'))
    st.hairpin(19, 21, 'ppp', 'pp')
    for k in range(4):
        b = S.pos(19 + (2 * k) // 3, (2 * k) % 3)
        tp.note(b, P('D2'), 0.45, 40)
        tp.note(b + 0.37, P('D2'), 0.4, 30)

    # E — home: the Home theme
    arp(gt, 22, 36, '0 1 2 3 2 1', step=0.5, n=4, low=P('C3'), high=P('C5'), length=1.2)
    gt.dyn(22, 'mp')
    gt.dyn(28, 'p')
    cl.line(22, HOME_A + ' | A4:q. G4:e F4:q | F5:h E5:q')
    cl.hairpin(24, 26, 'mp', 'mf')
    cl.dyn(26, 'mp')
    bassline(cb, 22, 28, 'R:h.', octave=2)
    cb.dyn(22, 'pp')

    # F — the tap, the exchange: room for the lines
    pad(st, 28, 36, n=3, low=P('A3'), high=P('D5'))
    st.dyn(28, 'ppp')
    vc.line(30, 'G2:h. | F2:h. | Bb2:h. | G2:h. | C3:h. | F2:h.')
    vc.dyn(30, 'pp')
    ce.line(34, 'r:h C6:q | A5:h.')
    ce.dyn(34, 'p')

    # G — "That's warm.": the cell, barely there
    ce.line(36, 'D5:h A5:q | B5:h G#5:q')
    ce.dyn(36, 'pp')
    pad(st, 36, 38, n=3, low=P('D3'), high=P('D4'))
    cb.line(36, 'D2:h. | Bb1:h.')
    cb.dyn(36, 'pp')

    # H — the decision: the Home motif with a purpose
    vn.line(38, 'A4:q. G4:e F4:q | D5:h C5:q | Bb4:q. A4:e G4:q | C5:h.')
    vn.hairpin(38, 40, 'p', 'mp')
    bassline(vc, 38, 42, 'R:q 5:q 8:q', octave=2)
    vc.dyn(38, 'p')
    pad(hn, 40, 42, n=2, low=P('F3'), high=P('C4'))
    hn.dyn(40, 'pp')

    # I — the rise: up with the camera, the roll growing into the hit
    arp(hp, 42, 44, '0 1 2 3 4 5', step=0.5, n=6, low=P('D3'), high=P('C6'), length=1.2)
    hp.hairpin(42, 44, 'p', 'mf')
    pad(st, 42, 44, n=4, low=P('D3'), high=P('G4'))
    st.hairpin(42, 44, 'p', 'mf')
    vc.line(42, 'D3:h. | C3:h.')
    vc.hairpin(42, 44, 'p', 'mf')
    for k in range(12):          # (a roll on C, sixteenths over the second bar's last two beats... growing)
        b = S.pos(43, 0) + k * 0.25
        tp.note(b, P('C2'), 0.3, 40 + 4 * k)

    # J — the title: the hit, the Adventure head in full
    tp.note(S.pos(44, 0), P('F2'), 2.0, 112)
    cb.line(44, 'F1:h. | Bb1:q C2:h')
    cb.dyn(44, 'f')
    hn.line(44, 'F4:q. C4:e F4:q | A4:h Bb4:q')
    hn.dyn(44, 'f')
    vn.line(44, 'F5:q. C5:e F5:q | A5:h Bb5:q')
    vn.dyn(44, 'f')
    pad(st, 44, 46, n=4, low=P('F3'), high=P('F5'))
    st.dyn(44, 'mf')
    arp(hp, 44, 46, '0 1 2 3 4 3', step=0.5, n=5, low=P('F3'), high=P('A5'), length=2.0)
    hp.dyn(44, 'mf')

    # K — tail: F major held, slowing into the game's Home track
    hn.line(46, 'C5:h.')
    hn.hairpin(46, 47, 'mp', 'p')
    fl.line(46, 'r:q A5:h | G5:h.')
    fl.dyn(46, 'p')
    pad(st, 46, 49, n=4, low=P('F3'), high=P('F5'))
    st.hairpin(46, 49, 'mp', 'ppp')
    arp(hp, 46, 49, '0 1 2 3 4 3', step=0.5, n=5, low=P('F3'), high=P('A5'), length=2.0)
    hp.hairpin(46, 49, 'p', 'pp')
    bassline(cb, 46, 49, 'R:h.', octave=2)
    cb.dyn(46, 'p')
    ce.line(47, 'r:h F6:q | C6:h.')
    ce.dyn(47, 'pp')
    return S
