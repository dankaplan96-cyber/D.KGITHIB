// Chapter 4 (The Dig, Desert Island): Mother Tarra and the wind-pump (ADV-2: the jammed gear by ball from the
// west, the shaken pipe joint pushed home), Hesk and the rope, the sand-yacht to Ilka's camp, the notebook from the
// research post in a sandstorm, the dig's gate (the keypad: 4 · 1 · 7 from the notebook), down the terraces, the
// three warm seals (ball), into the Temple of Bù, the great carving. CAMPAIGN-4 (story/digtest.js): out of the post with
// the notebook, Dallan's hail at the bore's test stand; the cutoff pulled on the red, the second needle's kicks after the
// stop; the drill run up again by the lever, cut on the red again; the carbon torn off. Then the dig.
export const steps = [
  ['continue (Desert Island)', () => { P.settle(); return { room: game.room?.id, chapter: game.flags.chapterKey }; }],
  ['Mother Tarra', () => ({ ...P.talk('tarra', { run: true }), task: game.flags.c4_pumpTask, fail: game.flags.c4_pumpTask ? null : 'tarra' })],
  ['the pump\'s jammed gear (ball, from the west where its face looks)', () => {
    const G = game, out = [];
    for (const tg of G.room.ballTargets.filter((t) => t.gear != null)) {
      for (let k = 0; k < 6 && !tg.done; k++) { const r = 4 + (k % 3) * 0.6, off = [0, 0.4, -0.3][k % 3]; P.go(tg.x - r, tg.z + off, { tol: 0.4, run: true, maxT: 60 }); P.settle(); P.tap('F1'); P.throwAt(tg.x, tg.z); P.settle(); }
      out.push(tg.done);
    }
    P.wait(1); P.settle();
    return { gears: out, state: G.rooms.desert.pump.state, fail: G.flags.c4_gear1 ? null : 'gear' };
  }],
  ['the pipe joint pushed home', () => { const J = game.rooms.desert.pump.joint; const r = P.use(J.x, J.z, { kind: 'c4joint', run: true }); P.wait(1.5); P.settle(); return { ...r, pump: game.flags.c4_pump, fail: game.flags.c4_pump ? null : 'pump' }; }],
  ['Tarra trusts him', () => ({ ...P.talk('tarra', { run: true }), trust: game.flags.c4_trust, fail: game.flags.c4_trust ? null : 'trust' })],
  ['Hesk', () => ({ ...P.talk('hesk', { run: true }), ask: game.flags.c4_heskAsk })],
  ['the rope from the pier', () => { const R = game.rooms.desert.rope; P.tap('F4'); const r = P.use(R.x, R.z, { run: false }); P.settle(); P.tap('F1');   // (PUZZLES-205, the default since 30.11: Doran sleeps on the coil; eased out in Discreet) return { ...r, rope: game.flags.c4_rope, fail: game.flags.c4_rope ? null : 'rope' }; }],
  ['the sand-yacht to the camp', () => { const r = P.talk('hesk', { run: true }); P.settle(60); return { ...r, yacht: game.flags.c4_yacht, fail: game.flags.c4_yacht ? null : 'ride' }; }],
  ['Ilka', () => ({ ...P.talk('ilka', { run: true }), ilka: game.flags.c4_ilka, fail: game.flags.c4_ilka ? null : 'ilka' })],
  ['the notebook (in a sandstorm)', () => {
    const G = game, Post = G.rooms.desert.post;
    P.go(Post.gate.x + 6, Post.gate.z, { tol: 1.5, run: true });
    let t = 0; while (!G.story.cur.stormy && t < 120) { G.step(0.25); t += 0.25; if (G.state !== 'play') P.settle(); }
    // (DESERT-BAR: the notebook is on the foreman's desk inside the office: in through the office's door, Search at the desk)
    const e = P.enter('ih_post_cabin0'); const d = G.story.cur.deskSpot();
    // (from the place to stand before it, as the prompt measures it — dig.js: within 1.5 m of front.desk; walked to the desk's
    //  middle the bot came round to its side, 1.67 m off that place, and the room's Look answered: LBA3-RUN progression)
    const r = d ? P.use(d.x, d.z, { near: 0.6, kind: 'c4desk' }) : { r: 'no desk' }; P.wait(1); P.settle();
    const out = P.exitTo('ih_post_cabin0-out');
    return { waited: t, stormy: G.story.cur.stormy, enter: e.r, ...r, out: out.to, notebook: G.flags.c4_notebook, fail: G.flags.c4_notebook ? null : 'notebook' };
  }],
  // CAMPAIGN-4: the bore test (a game from before the thread, whose dig gate was already open, has none: skipped)
  ['out of the post: Dallan at the test stand', () => {
    const G = game, T = G.story._dt, f = G.flags, Post = G.rooms.desert.post;
    if (!T?.on) return { r: 'no thread (an older save)' };
    const r = P.go(Post.gate.x - 6, Post.gate.z + 3, { tol: 1.5, run: true, stopWhen: () => f.dt_hail });
    P.settle();
    return { r: r.r, hail: !!f.dt_hail, fail: f.dt_hail ? null : 'no hail' };
  }],
  ['the test: the cutoff on the red, the ground kicks after the stop', () => {
    const G = game, T = G.story._dt, f = G.flags; if (!T?.on) return { r: 'skipped' };
    const S = G.rooms.desert.stand, n0 = P.kicks = 0; const k0 = S.kick; S.kick = () => { P.kicks++; k0(); };
    const p = S.cut.touch(); const r = P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut' });
    for (let i = 0; i < 80 && !f.dt_second; i++) { G.step(0.25); P.settle(); }
    S.kick = k0;
    return { ...r, kicks: P.kicks - n0, second: !!f.dt_second, fail: f.dt_second ? null : 'no second needle' };
  }],
  ['again: lever up, the bit down to the red, cut', () => {
    const G = game, T = G.story._dt, f = G.flags; if (!T?.on) return { r: 'skipped' };
    const S = G.rooms.desert.stand; P.kicks = 0; const k0 = S.kick; S.kick = () => { P.kicks++; k0(); };
    let p = S.cut.touch(); P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut' });
    let t = 0; while (S.load < 0.97 && t < 15) { G.step(0.25); t += 0.25; }
    p = S.cut.touch(); P.use(p.x, p.z, { near: 0.9, kind: 'dt_cut' });
    for (let i = 0; i < 80 && !f.dt_again; i++) { G.step(0.25); P.settle(); }
    S.kick = k0;
    return { waited: t, kicks: P.kicks, again: !!f.dt_again, early: f.dt_early || 0, fail: f.dt_again ? null : 'no second run' };
  }],
  ['the carbon torn off', () => {
    const G = game, T = G.story._dt, f = G.flags; if (!T?.on) return { r: 'skipped' };
    const S = G.rooms.desert.stand; const r = P.use(S.strip.x, S.strip.z, { near: 0.9, kind: 'dt_strip' });
    for (let i = 0; i < 40 && !f.dt_strip; i++) { G.step(0.25); P.settle(); }
    return { ...r, strip: !!f.dt_strip, item: G.story.items().some((i) => i.id === 'tstrip'), fail: f.dt_strip ? null : 'carbon' };
  }],
  ['the dig\'s gate (the keypad)', () => { const g = game.rooms.desert.dig.gate; const r = P.use(g.x, g.z, { run: true, kind: 'c4gate' }); const m = P.menuPick(1); P.wait(1); P.settle(); return { ...r, menu: m.r, open: game.flags.c4_digOpen, fail: game.flags.c4_digOpen ? null : 'gate' }; }],
  ['down to the bottom', () => { const D = game.rooms.desert.dig; let r; for (let k = 0; k < 4 && Math.abs(game.hero.pos.y - D.bottomY) >= 0.8; k++) { r = P.go(D.x + 1.5, D.z - 1.0, { tol: 1.0, maxT: 120 }); P.settle(); }   /* (a line on the way down: settle it, walk on) */ return { r: r.r, y: +game.hero.pos.y.toFixed(2), bottom: D.bottomY, fail: Math.abs(game.hero.pos.y - D.bottomY) < 0.8 ? null : 'not at the bottom' }; }],
  // (ADV-1: five discs, the three warm ones are the `seal` targets; a stray ball on a cold disc shuts the open ones,
  // so passes repeat until the door opens, as a player would start again)
  ['the warm seals (ball)', () => {
    const G = game, D = G.rooms.desert.dig; let out = [], pass = 0;
    for (; pass < 4 && !G.flags.c4_seals3; pass++) {
      out = [];
      for (const tg of G.room.ballTargets.filter((t) => t.seal != null)) {
        // from the floor's side, in front of the disc's face
        for (let k = 0; k < 6 && !tg.done; k++) { const a = Math.atan2(D.x - tg.x, D.z - tg.z) + [0, 0.35, -0.35, 0.7, -0.7, 0][k], r = 2.8 + (k % 2) * 0.6; P.go(tg.x + Math.sin(a) * r, tg.z + Math.cos(a) * r, { tol: 0.5, maxT: 40 }); P.settle(); P.tap('F1'); P.throwAt(tg.x, tg.z); P.settle(); }
        out.push(tg.done);
      }
      P.wait(1); P.settle();
    }
    return { seals: out, passes: pass, cold: G.flags.c4_coldHits || 0, fail: G.flags.c4_seals3 ? null : 'seals' };
  }],
  ['into the temple', () => { const d = game.rooms.desert.dig.door; const r = P.through(d.x, d.z); return { ...r, seen: game.flags.c4_templeSeen, fail: game.room?.id === 'butemple' ? null : 'temple' }; }],
  ['the great carving → chapter 5', () => { const c = game.rooms.butemple.carving; const r = P.use(c.x, c.z); P.settle(60); P.settle(30); return { ...r, carving: game.flags.c4_carving, chapter: game.flags.chapterKey, fail: game.flags.chapterKey === 'steam' ? null : 'no chapter 5' }; }],
];
