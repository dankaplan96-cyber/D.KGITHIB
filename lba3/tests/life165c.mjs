// LIFE-165 phase B (src/game/story/life165c.js): the School chain "The New Examiner" and mini-boss B4. Short, by the
// game's own movement where it is a walk or a press (the player harness steers with the keys):
//   - chapter 4: none of it (no crate, no Teb in the hall, no examiner);
//   - chapter 5, link 1: Teb and Tabata in the entrance hall, clear of its ways; Teb's lines; three shoves from behind
//     take the crate round the basin to beside the practice room's door, which still lets him through; its note;
//   - the practice room: the examiner on its step, out of the fight; the bell without its heart does nothing;
//   - link 2: Hougo's line; the star chest's latch to the ball (and, once more, to a kick): the pearl, magic full;
//   - link 3, B4: the bell starts it; a ball from the front is blocked, from behind (its incoming way set), in the
//     opening and the lightning count; every third bash is wider and slower; at one heart TIME (no Game Over, life back
//     to full, it walks back to its step); rung again, three real bank shots (BANK-1812: he is put at a fixed spot and
//     it at another, held off its bash; he turns to a brass plate with the keys and throws with F; the ball comes off
//     the plate's face and strikes its back) and one from behind: "Passed. Again.", the flags, the board's star and AGAIN; the target puzzle's clay targets and
//     lever as they were; a load mid-fight puts it back;
//   - chapter 6: the pupil throws wooden balls at it;
// then ?life165c=old: none of it; ?bank1812=old: no mirror, and the in-cone throw is blocked by its shield.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);

const HELP = () => {
  const G = game, S = G.story, C = S.l165c, r2 = (v) => +v.toFixed(2);
  window.G = G; window.S = S;
  // (what was said, as its line key where it is one of ours or the board's)
  const KT = new Map(window.__keys.map((k) => [window.__t(k), k]));
  window.SAID = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) window.SAID.push(KT.get(String(l)) ?? String(l)); return say(n, lines, ...x); };
  window.LC = {
    chapter: (key) => { const f = G.flags, i = S.chapters.findIndex((c) => c.key === key); Object.assign(f, { prologueDone: true, intro: true, chapterKey: key, chapter: i }); G.hero.hasBall = true; S.refreshCast?.(); P.settle(); return S.cur?.key; },
    room: (id) => { G.enterRoom(id, null, true, false); G.frame?.(1 / 60, false); for (let k = 0; k < 20; k++) G.step(1 / 30); P.settle(); return G.room?.id; },
    loc: (x, z) => { const c = G.room.center; return { x: c.x + x, z: c.z + z }; },
    clear: () => { window.SAID.length = 0; },
    person: (id) => {
      const n = P.npc(id), R = G.room; if (!n) return { id, r: 'none' };
      const x = n.pos.x, z = n.pos.z, y = n.pos.y, ph = G.physics;
      const inside = (R.colliders || []).filter((c) => c.enabled !== false && c.top > y + 0.3 && (c.bottom ?? -Infinity) < y + 1.6 && ph._inside(c, x, z, 0.2)).length;
      const near = R.exits.filter((e) => Math.hypot(e.x - x, e.z - z) < 1.4).map((e) => e.room || e.to);
      return { id, present: !!n.present, at: [r2(x - R.center.x), r2(z - R.center.z)], floor: G.onRoomFloor(R, { x, z }), inside, near };
    },
    talk: (id) => { LC.clear(); const r = P.talk(id); P.settle(); return { r: r.r, said: window.SAID.slice() }; },
    things: () => { const o = []; S.l165.interactables((d, r, it) => o.push(it.id), () => 0); return o; },
    // a shove as a player gives it: walk behind the crate (away from where it goes), face it, E
    shove: () => {
      const i = C.legs(), p = C.crateAt(i), q = C.crateAt(i + 1), dx = q.x - p.x, dz = q.z - p.z, L = Math.hypot(dx, dz);
      const bx = p.x - dx / L * 1.15, bz = p.z - dz / L * 1.15;
      LC.clear(); const g = P.go(bx, bz, { tol: 0.3 }); P.face(p.x, p.z); const tg = P.target();
      P.tap('KeyE', 0.1); for (let k = 0; k < 40 && (C.slide || G.state !== 'play'); k++) { P.settle(); G.step(0.1); } G.step(0.2);
      const c = G.room.group.getObjectByName('l165c_crate').position;
      return { go: g.r, prompt: tg?.label, legs: C.legs(), at: [r2(c.x), r2(c.z)], sm1: !!G.flags.l165_sm1 };
    },
    use: (lx, lz) => { LC.clear(); const w = LC.loc(lx, lz); const u = P.use(w.x, w.z, { kind: 'l165c' }); P.settle(); return { r: u.r, label: u.target?.label, said: window.SAID.slice() }; },
    // the practice room's puzzle as it stands: the clay targets broken or not, the lever's arm
    puzzle: () => { const Pr = G.room.practice; return { broken: Pr.targets.map((t) => t.done), lever: r2(Pr.lever.arm.rotation.z) }; },
    E: () => { const E = C.E; return E ? { state: E.state, on: E.on, hits: E.hits, inEnemies: G.enemies.includes(E), at: [r2(E.pos.x - G.room.center.x), r2(E.pos.z - G.room.center.z)] } : null; },
    // one hit at the examiner, its incoming way given: 'front' (from Twinsen's side), 'back' (from behind it)
    ball: (way) => {
      const E = C.E, h = G.hero, a = E.angle, fx = Math.sin(a), fz = Math.cos(a);
      const p = new THREE.Vector3(E.pos.x + fx * (way === 'back' ? -0.4 : 0.4), E.pos.y + 1.0, E.pos.z + fz * (way === 'back' ? -0.4 : 0.4));
      const v = way === 'back' ? { x: fx * 12, y: 0, z: fz * 12 } : { x: -fx * 12, y: 0, z: -fz * 12 };
      void h; return E.ballHit({ damage: 1, vel: v, charged: false, hits: new Set() }, p);
    },
    // BANK-1812, a real bank shot: Twinsen stood at T, the examiner (in its fight) at Ep facing him, off its bash for the
    // throw (`hold`: kept on its spot, as it walks at him from over 1.9 m); he turns to plate pi's face with the keys and
    // throws (F: the game's own aim and launch); what the ball touched first, the aim's target, and whether it struck
    // the examiner's back (its hits up by one)
    bank: (T, Ep, pi, hold) => {
      const E = S.l165c.E, h = G.hero, B = G.ball, ph = G.physics, c = G.room.center;
      for (let k = 0; k < 300 && B.state !== 'idle'; k++) G.step(1 / 30);
      const [px, pz] = PR161.plates[pi], ry = Math.atan2(PR161.mark.x - px, PR161.mark.z - pz), face = { x: c.x + px + Math.sin(ry) * 0.16, z: c.z + pz + Math.cos(ry) * 0.16 };
      h.mp = h.mpMax; h.hp = h.maxHp;
      h.pos.set(c.x + T[0], ph.groundAt(c.x + T[0], c.z + T[1], 5), c.z + T[1]);
      const ex = c.x + Ep[0], ez = c.z + Ep[1];
      E.pos.set(ex, ph.groundAt(ex, ez, 5), ez); E.state = 'chase'; E.stateT = 0; E.coolT = 99; E.angle = E.angleTo(h); E.kb?.set(0, 0);
      G.step(0.3); P.face(face.x, face.z);
      let tgt = null; const L = B.launch; B.launch = function (hh, b, l, o = {}) { tgt = o.target?.bank ? 'plate' : o.target?.alive !== undefined ? 'enemy' : o.target ? 'other' : null; return L.call(this, hh, b, l, o); };
      const res = [], HT = G.ballHitTest; G.ballHitTest = function (p, b) { const x = HT.call(this, p, b); if (x) res.push(x.result); return x; };
      const h0 = E.hits; P.tap('KeyF', 0.02);
      for (let k = 0; k < 150; k++) { if (hold) { E.pos.x = ex; E.pos.z = ez; } G.step(1 / 60); if (E.hits > h0 || (B.state !== 'fly' && k > 20)) break; }
      B.launch = L; G.ballHitTest = HT; E.coolT = 0.6;
      const first = B.contacts?.[0];
      return { hit: E.hits === h0 + 1, hits: E.hits, tgt, res, first: first ? { kind: first.kind, mirror: !!first.c?.mirror, at: [r2(first.x - c.x), r2(first.z - c.z)] } : null, n: B.contacts?.length };
    },
  };
};
const boot = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'new');
  await ev(() => { const G = game, f = G.flags; f.prologueDone = true; f.intro = true; for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); } });
  await page.evaluate(async () => { const m = await import('./src/game/i18n.js'); window.__t = m.t; window.__keys = Object.keys(m.STR.en).filter((k) => /^l165c_|^dp1_board$/.test(k)); window.THREE = await import('three'); window.PR161 = (await import('./src/game/rooms161d.js')).PRACTICE161; });
  await ev(HELP);
};

// ---------------------------------------------------------------- on
await boot('');
let r = await ev(() => [LC.chapter('dig'), LC.room('schoolfoyer'), LC.things(), !!P.npc('l165_teb')?.present]);
check('chapter 4 (dig): the entrance hall has no crate and no Teb of ours', r[0] === 'dig' && r[1] === 'schoolfoyer' && !r[2].includes('crate') && !r[3], r);
r = await ev(() => [LC.room('schoolpractice'), LC.E()]);
check('chapter 4: no examiner in the practice room', r[0] === 'schoolpractice' && r[1] === null, r);

r = await ev(() => [LC.chapter('steam'), LC.room('schoolfoyer'), LC.person('l165_teb'), LC.person('l165_tabata')]);
const clear = (p) => p.present && p.floor && !p.inside && !p.near.length;
check('chapter 5: Teb on the waiting bench and Tabata by the practice room\'s door, on the floor, clear of the ways', r[0] === 'steam' && r[1] === 'schoolfoyer' && clear(r[2]) && clear(r[3]), r);
r = await ev(() => [LC.talk('l165_teb'), LC.talk('l165_teb'), LC.talk('l165_tabata')]);
check('Teb: the fighting machine, then where the crate goes; Tabata: the sand', r[0].said.includes('l165c_teb_0') && r[1].said.includes('l165c_teb_crate') && r[2].said.includes('l165c_tabata_0'), r);
const legs = [];
for (let k = 0; k < 3; k++) legs.push(await ev(() => LC.shove()));
// (SCHOOL-1912: LBA2's chain, no door from the entrance hall to the practice room; the crate's way ends 1.2 m nearer the
//  middle, at the waiting bench under the notice board; ?school1912=old: beside the practice room's door, at (-7.9, 3.9))
const CZ = await ev(() => (G.rooms.schoolfoyer.exits.some((e) => e.room === 'schoolpractice') ? 3.9 : 2.7));
check('link 1: three shoves from behind take the crate round the basin to its end (beside the practice room\'s door; SCHOOL-1912: under the notice board)', legs.every((s) => s.prompt === 'p_shove') && legs[2].legs === 3 && legs[2].sm1 && Math.hypot(legs[2].at[0] + 7.9, legs[2].at[1] - CZ) < 0.05, legs);
r = await ev((CZ) => { const R = G.room, c = R.center, w = { x: c.x - 7.9, z: c.z + CZ };
  const ways = [...R.exits, ...Object.values(R.entries || {}), R.spawn].map((e) => Math.hypot(e.x - w.x, e.z - w.z)), d = +Math.min(...ways).toFixed(2);
  return { exit: d, entry: d, note: LC.use(-7.9, CZ) }; }, CZ);
check('the crate stands clear of the door (its exit and its way in over 1.5 m off) and reads its note', r.exit > 1.5 && r.entry > 1.5 && r.note.said.includes('l165c_crate_note'), r);
r = await ev(() => { const e = G.room.exits.find((x) => x.room === 'schoolpractice'); const t = e ? P.through(e.x, e.z) : P.enter('schoolpractice'); return { r: t.r, room: G.room?.id, E: LC.E(), teb2: LC.person('l165_teb2') }; });
check('through the practice room\'s door past the crate; the examiner rests on its step (not in the fight), Teb watches from the bench', r.room === 'schoolpractice' && r.E?.state === 'rest' && !r.E.inEnemies && clear(r.teb2), r);
r = await ev(() => { const b = LC.use(0.82, -6.0); return { b, E: LC.E() }; });
check('the bell before its heart: it rings, the sentry does not stir', r.b.label === 'p_l165c_ring' && r.b.said.includes('l165c_bell_cold') && r.E.state === 'rest' && !r.E.inEnemies, r);

// link 2: the study hall
r = await ev(() => { Object.assign(G.flags, { a_pearl: true, ml_hougo: true }); LC.room('school'); return [G.room?.id, LC.talk('magus')]; });
check('link 2: Hougo, the heartless examiner and the star chest', r[0] === 'school' && r[1].said.includes('l165c_hougo_chest'), r);
r = await ev(() => { const C = S.l165c, L = C.latch, h = G.hero; h.mp = 0; LC.clear();
  const hit = G.ballHitTest(new THREE.Vector3(L.x, L.y, L.z), { damage: 1, hits: new Set(), vel: new THREE.Vector3(0, 0, -10) }); P.settle();
  return { hit: hit?.result, sm2: !!G.flags.l165_sm2, said: window.SAID.slice(), mp: h.mp === h.mpMax, latch: L.done }; });
check('the ball on the chest\'s latch: the sand out, Hougo takes one pearl and tops up the magic', r.hit === 'switch' && r.sm2 && r.said.includes('l165c_chest_ball') && r.said.includes('l165c_hougo_pearl') && r.mp && r.latch, r);
r = await ev(() => { delete G.flags.l165_sm2; S.l165c.showProps(); G.hero.mp = 0; const s = S.l165c.constructor; void s;
  const CH = { x: (55.5 - 22) * 0.89 - 41 * 0.89 / 2, z: -39 * 0.89 / 2 + 0.33 }; const k = LC.use(CH.x, CH.z + 0.85); const a = LC.use(CH.x, CH.z + 0.85);
  return { k, a, sm2: !!G.flags.l165_sm2, mp: G.hero.mp === G.hero.mpMax }; });
check('or a kick, walked up to it on the dais: the same; then its look', r.k.label === 'p_l165_kick' && r.k.said.includes('l165c_chest_kick') && r.sm2 && r.mp && r.a.said.includes('l165c_chest_after'), r);

// link 3: the examiner
r = await ev(() => { LC.room('schoolpractice'); const pz0 = LC.puzzle(); const b = LC.use(0.82, -6.0); G.step(1.2); return { pz0, b, E: LC.E(), bar: !!document.querySelector('#bossbar:not(.hidden), #boss:not(.hidden)') }; });
check('link 3: the bell wakes it; the fight is on', r.b.label === 'p_l165c_ring' && r.E.on && r.E.inEnemies && ['wake', 'enter', 'chase', 'windup', 'bash', 'open'].includes(r.E.state), r);
const pz0 = r.pz0;
// FIGHT-1812c (PLAY-1812b: "the fight happens in the corner by the desk; Twinsen partly under the wall, Teb crowds the
// frame"): rung, it walks off its step down to the dais's star and the fight is in the open middle: with him staying at
// the bell it never comes back into the north strip (the desk's step, the bench), yet from the ring's edge its bash
// reaches him there (no safe spot by the bell) and it stands open after; Teb steps back to the west wall
const OLD1812 = /fight1812=old/.test((process.env.QUERY || '') + (process.env.Q || ''));
if (!OLD1812) {
  r = await ev(() => { const C = S.l165c, E = C.E, c = G.room.center, h = G.hero, seen = new Set(); let maxN = -99, mark = 99, t0 = null, hits = 0;
    for (let k = 0; k < 60 * 9; k++) { h.hp = h.maxHp; G.step(1 / 60); seen.add(E.state); if (h.hp < h.maxHp) hits++;
      if (E.state === 'enter' || E.state === 'wake') mark = Math.min(mark, Math.hypot(E.pos.x - c.x - 0.3, E.pos.z - c.z + 0.75));
      else { if (t0 == null) { t0 = +(k / 60).toFixed(2); mark = Math.min(mark, Math.hypot(E.pos.x - c.x - 0.3, E.pos.z - c.z + 0.75)); } maxN = Math.max(maxN, -(E.pos.z - c.z)); } }
    return { seen: [...seen], t0, hits, mark: +mark.toFixed(2), north: +maxN.toFixed(2), hero: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)], teb: LC.person('l165_teb2'), tebA: +S.l165c.npc('l165_teb2').angle.toFixed(2) }; });
  check('FIGHT-1812c: rung, it walks down onto the star in the middle (within 0.4 m of its mark) and the fight is there: with him at the bell it never comes north of the ring\'s edge (z -4.2, the desk\'s step out of it), yet its bash from the edge reaches him there, and it stands open', r.seen.includes('enter') && r.t0 != null && r.t0 < 6 && r.mark < 0.4 && r.north <= 4.2 + 0.01 && r.seen.includes('windup') && r.seen.includes('open') && r.hits >= 1 && r.hero[1] < -5, r);
  check('FIGHT-1812c: Teb has stepped back to the west wall (-5.5, -4.8), on the floor, clear of the ways', Math.hypot(r.teb.at[0] + 5.5, r.teb.at[1] + 4.8) < 0.3 && clear(r.teb), r.teb);
}
r = await ev(() => { const E = S.l165c.E; E.state = 'chase'; E.angle = E.angleTo(G.hero); const f = LC.ball('front'), h1 = E.hits, b = LC.ball('back'), h2 = E.hits;
  E.state = 'open'; E.stateT = 0; const o = LC.ball('front'), h3 = E.hits;
  E.state = 'chase'; E.angle = E.angleTo(G.hero); const fake = { damage: 2, charged: true, hits: new Set(), arsenal: true }; const l = E.ballHit(fake, E.pos.clone()), h4 = E.hits;
  return { f, h1, b, h2, o, h3, l, h4, st: E.state }; });
check('B4: from the front blocked; from behind a hit; in the opening a hit; the lightning breaks its guard (3 of 4)', r.f === 'blocked' && r.h1 === 0 && r.b === 'hit' && r.h2 === 1 && r.o === 'hit' && r.h3 === 2 && r.l === 'hit' && r.h4 === 3 && r.st === 'stagger', r);
// every third bash: a longer tell
r = await ev(() => { const E = S.l165c.E, h = G.hero; h.hp = h.maxHp; E.state = 'chase'; E.stateT = 1; E.coolT = 0; E.bashes = 2; const out = { wide: null, tell: 0 };
  const w = { x: E.pos.x + Math.sin(E.angle) * 1.8, z: E.pos.z + Math.cos(E.angle) * 1.8 }; h.pos.x = w.x; h.pos.z = w.z;
  for (let k = 0; k < 240 && E.state !== 'windup'; k++) G.step(1 / 60);
  out.wide = E.wide; out.bashes = E.bashes; for (let k = 0; k < 240 && E.state === 'windup'; k++) { G.step(1 / 60); out.tell += 1 / 60; }
  out.tell = +out.tell.toFixed(2); return out; });
check('every third bash is wider, with a longer tell (over the 0.7 s)', r.wide === true && r.bashes === 3 && r.tell > 0.9, r);
// PLAY-1812b: held at its ring's edge with him just out of reach, it no longer stands still: the wide bash from there, then open
if (!/fight1812=old/.test((process.env.QUERY || '') + (process.env.Q || ''))) {
  r = await ev(() => { const E = S.l165c.E, h = G.hero, c = E.mod.c; h.hp = h.maxHp; h.invuln = 99;
    // (FIGHT-1812c: at the ring's south edge, him 2.75 m south of it on the floor; at its west edge, as before, he stood
    //  in the west wall and was pushed back within its reach, and the knock of the hit before moved it)
    E.kb?.set?.(0, 0); E.pos.x = c.x + 2.0; E.pos.z = c.z + 4.25; E.state = 'chase'; E.stateT = 1; E.coolT = 0; E.stuckT = 0; const seen = new Set(); let wide = null;
    let at = null;
    for (let k = 0; k < 240; k++) { h.pos.x = E.pos.x; h.pos.z = E.pos.z + 2.75; h.vel?.set?.(0, 0, 0); const s0 = E.state, d0 = Math.hypot(h.pos.x - E.pos.x, h.pos.z - E.pos.z), st0 = E.stuckT || 0, b0 = E.bashes; G.step(1 / 60); seen.add(E.state);
      if (E.state === 'windup' && wide == null) { wide = E.wide; at = { k, s0, d0: +d0.toFixed(2), st0: +st0.toFixed(2), b0, b: E.bashes, E: [+(E.pos.x - c.x).toFixed(2), +(E.pos.z - c.z).toFixed(2)], h: [+(h.pos.x - c.x).toFixed(2), +(h.pos.z - c.z).toFixed(2)] }; } }
    h.invuln = 0; return { seen: [...seen], wide, at, d: +Math.hypot(h.pos.x - E.pos.x, h.pos.z - E.pos.z).toFixed(2) }; });
  check('stuck at its ring\'s edge with him 2.75 m out: within 4 s the wide bash, then it stands open (no hang)', r.seen.includes('windup') && r.wide === true && r.seen.includes('open'), r);
}
// at one heart: TIME
r = await ev(() => { const E = S.l165c.E, h = G.hero; h.hp = 4; h.invuln = 0; E.state = 'chase'; E.coolT = 0; let minHp = h.hp, over = false; LC.clear();
  for (let k = 0; k < 900 && S.l165c.fight; k++) { h.pos.x = E.pos.x + Math.sin(E.angle) * 1.4; h.pos.z = E.pos.z + Math.cos(E.angle) * 1.4; G.step(1 / 60); minHp = Math.min(minHp, h.hp); if (G.state === 'gameover') over = true; }
  const said = window.SAID.slice(); P.settle(); for (let k = 0; k < 300 && E.state !== 'rest'; k++) G.step(1 / 30);
  for (let k = 0; k < 150 && S.l165c.npc('l165_teb2')?.controlled; k++) G.step(1 / 30);
  return { fight: !!S.l165c.fight, minHp: +minHp.toFixed(2), over, dead: h.dead, hp: h.hp === h.maxHp, said, E: LC.E(), teb: LC.person('l165_teb2'), tebC: !!S.l165c.npc('l165_teb2')?.controlled }; });
const tebHome = (r) => !!r.teb?.at && Math.hypot(r.teb.at[0] + 2.2, r.teb.at[1] + 5.95) < 0.3 && clear(r.teb) && !r.tebC;
check('at one heart: TIME, never under 1 life point, no Game Over; Hougo puts him back to full; it walks back to its step', !r.fight && r.minHp >= 1 && !r.over && !r.dead && r.hp && r.said.includes('l165c_hougo_time') && r.E.state === 'rest' && !r.E.inEnemies, r);
check('FIGHT-1812c: after TIME Teb walks back to the pupils\' bench and is free again (not held by the walk)', tebHome(r), { teb: r.teb, tebC: r.tebC });
// a load mid-fight: back on its step, out of the fight
r = await ev(() => { const pz1 = LC.puzzle(); LC.use(0.82, -6.0); G.step(0.5); const on = !!S.l165c.fight; G.save(false);
  G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); G.step(0.2);
  return { on, pz1, pz2: LC.puzzle(), room: G.room?.id, fight: !!S.l165c.fight, E: LC.E(), teb: LC.person('l165_teb2'), tebC: !!S.l165c.npc('l165_teb2')?.controlled }; });
check('the target puzzle as it was after the first fight (its bashes, TIME): the clay targets and the lever untouched', JSON.stringify(r.pz1) === JSON.stringify(pz0), { before: pz0, after: r.pz1 });
const pz2 = r.pz2;   // (the load entered the room again: desertpolish1.js stands the targets up and throws the lever, as on any visit)
check('a save mid-fight loads with the examiner back on its step and no fight on', r.on && r.room === 'schoolpractice' && !r.fight && r.E?.state === 'rest' && !r.E.inEnemies, r);
check('FIGHT-1812c: a save mid-fight loads with Teb by the pupils\' bench, free', tebHome(r), { teb: r.teb, tebC: r.tebC });
// rung again: three real bank shots off the brass plates (BANK-1812), then one from behind: passed
// (near: he on the dais's top step, it 1.85 m off on the lower one, standing; far: he by the north-west clay target, it
//  6 m off by the south plate; in the cone: he in the south-east corner throwing at the south plate, it 0.25 rad off
//  his aim and nearer, where the old aim took the ball to its shield. The far ones kept on their spot: each its back,
//  the aim on the plate, not on it)
const NEAR = [[-0.75, 1.25], [0.97, 1.9], 4, false], FAR = [[-2.5, -5.5], [0.41, 1.83], 1, true], CONE = [[5.5, -3.5], [-1.15, 2.36], 4, true];
r = await ev(([NEAR, FAR, CONE]) => { const h = G.hero; h.hp = h.maxHp; LC.use(0.82, -6.0); G.step(1.0);
  const at = h.pos.clone(), out = { mirrors: G.room.colliders.filter((c) => c.mirror).length, on: !!S.l165c.fight, near: LC.bank(...NEAR), far: LC.bank(...FAR), cone: LC.bank(...CONE), E: LC.E() };
  h.pos.copy(at); G.step(0.2); return { ...out, room: G.room?.id }; }, [NEAR, FAR, CONE]);   // (back where he rang the bell)
const bankOk = (b) => b.hit && b.tgt === 'plate' && b.first?.kind === 'wall' && b.first.mirror && !b.res.includes('blocked');
check('B4\'s bank shot, played: he turns to a brass plate and throws; the ball comes off its face (angle in = angle out) and strikes the examiner\'s back, three times (near, standing; far; with it in the aim\'s cone, nearer than the plate)', r.mirrors === 5 && r.on && bankOk(r.near) && bankOk(r.far) && bankOk(r.cone) && r.cone.hits === 3 && r.E.on, r);
r = await ev(() => { const h = G.hero; h.mp = 0; h.hp = h.maxHp; const E = S.l165c.E; LC.clear();
  for (let i = 0; i < 4 && S.l165c.fight; i++) { E.state = 'chase'; E.angle = E.angleTo(G.hero); LC.ball('back'); }
  const said = window.SAID.slice(); P.settle(); for (let k = 0; k < 300 && E.state !== 'rest'; k++) G.step(1 / 30);
  return { said, all: window.SAID.slice(), f: { sm3: !!G.flags.l165_sm3, b: !!G.flags.l165_b_examiner }, mp: h.mp === h.mpMax, E: LC.E(), pz: LC.puzzle() }; });
check('then one from behind (four hits): "Passed. Again.", l165_sm3 and l165_b_examiner, magic full, back on its step', r.all.includes('l165c_hougo_passed') && r.f.sm3 && r.f.b && r.mp && r.E.state === 'rest' && !r.E.inEnemies, r);
check('and after the second (four hits): the clay targets and the lever untouched', JSON.stringify(r.pz) === JSON.stringify(pz2), { before: pz2, after: r.pz });
check('passed, it walks back onto its step', Math.hypot(r.E.at[0] - 2.85, r.E.at[1] + 5.85) < 0.05, r.E);
r = await ev(() => { for (let k = 0; k < 60 * 6; k++) G.step(1 / 60); return LC.person('l165_teb2'); });
check('and Teb is back by the pupils\' bench', Math.hypot(r.at[0] + 2.2, r.at[1] + 5.95) < 0.3 && clear(r), r);
r = await ev(() => { const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { sm1: s.flags.l165_sm1, sm2: s.flags.l165_sm2, sm3: s.flags.l165_sm3, b: s.flags.l165_b_examiner }; });
check('the chain\'s flags are in the save', r.sm1 && r.sm2 && r.sm3 && r.b, r);
// rung once more, then out through the door mid-fight: no bar, no enemy left behind; back in, it rests on its step
r = await ev(() => { const h = G.hero; h.hp = h.maxHp; LC.use(0.82, -6.0); G.step(1.0); const on = !!S.l165c.fight, bar0 = !document.querySelector('#bossbar').classList.contains('hidden');
  const E0 = S.l165c.E; const e = G.room.exits.find((x) => x.room === 'schoolfoyer' || x.room === 'school'); const t = P.through(e.x, e.z, { fight: false }); P.settle();   // (walked out as one leaving it: not fought on the way)
  const out = { on, bar0, r: t.r, room: G.room?.id, via: e.room, fight: !!S.l165c.fight, bar: !document.querySelector('#bossbar').classList.contains('hidden'), left: G.enemies.includes(E0) };
  const b = G.room?.exits.find((x) => x.room === 'schoolpractice'); if (!b) return { ...out, back: null, trace: (P.trace || []).slice(-6) }; P.through(b.x, b.z); P.settle(); G.step(0.5);
  return { ...out, back: G.room?.id, E: LC.E(), teb: LC.person('l165_teb2'), tebC: !!S.l165c.npc('l165_teb2')?.controlled }; });
check('left through the door mid-fight: the bar gone, the examiner out of the enemies; back in, it rests on its step', r.on && r.bar0 && r.room === r.via && !r.fight && !r.bar && !r.left && r.back === 'schoolpractice' && r.E?.state === 'rest' && !r.E.inEnemies && Math.hypot(r.E.at[0] - 2.85, r.E.at[1] + 5.85) < 0.05, r);
check('FIGHT-1812c: left mid-fight and back in, Teb is not held by the walk, and if he is in the room he is by the pupils\' bench (on coming back in he can be away, as before)', !r.tebC && (!r.teb?.present || tebHome(r)), { teb: r.teb, tebC: r.tebC });
// the board, Teb after
r = await ev(() => { LC.room('schoolfoyer'); const again = G.room.group.getObjectByName('l165c_again')?.visible; const R = G.room; const b = R.dp1Board; LC.clear(); const u = P.use(b.x, b.z, { kind: 'dp1_read' }); P.settle(); const said = window.SAID.slice(); return { again, said, teb: LC.talk('l165_teb') }; });
check('the foyer\'s board: the second star and AGAIN, read with the old line; Teb: "Now it examines us."', r.again === true && r.said.includes('dp1_board') && r.said.includes('l165c_board_again') && r.teb.said.includes('l165c_teb_after'), r);
// chapter 6: the pupil's wooden balls
r = await ev(() => { LC.chapter('pass'); LC.room('schoolpractice'); const C = S.l165c; let tosses = 0; for (let k = 0; k < 60 * 45 && tosses < 2; k++) { const was = !!C.toss; G.step(1 / 60); if (!was && C.toss) tosses++; } return { tosses, E: LC.E() }; });
check('chapter 6: the examiner stays; the pupil throws wooden balls at it between his turns', r.tosses >= 1 && r.E?.state === 'rest', r);
await browser.close();

// ---------------------------------------------------------------- ?life165c=old
({ browser, page } = await launch());
await boot('&life165c=old');
r = await ev(() => { LC.chapter('steam'); LC.room('schoolfoyer'); const f = [LC.things(), G.npcs.filter((n) => /^l165_(teb|tabata)/.test(n.def.id)).length, S.l165c.on, !!G.room.group.getObjectByName('l165c_crate')]; LC.room('schoolpractice'); return [...f, S.l165c.E, !!G.room.group.getObjectByName('l165c_bell')]; });
check('?life165c=old: no crate, no Teb or Tabata of ours, no examiner, no bell', !r[0].includes('crate') && r[1] === 0 && r[2] === false && !r[3] && r[4] === null && !r[5], r);
await browser.close();

// ---------------------------------------------------------------- ?bank1812=old
({ browser, page } = await launch());
await boot('&bank1812=old');
r = await ev((CONE) => { LC.chapter('steam'); Object.assign(G.flags, { l165_sm1: true, l165_sm2: true }); LC.room('schoolpractice'); LC.use(0.82, -6.0); G.step(1.0);
  return { on: !!S.l165c.fight, mirrors: G.room.colliders.filter((c) => c.mirror).length, plates: (G.room.bankPlates || []).length, cone: LC.bank(...CONE) }; }, CONE);
check('?bank1812=old: the old round posts (no mirror, no plate offered to the aim); the in-cone throw at the plate goes to the examiner\'s shield (blocked), as before', r.on && r.mirrors === 0 && r.plates === 0 && !r.cone.hit && r.cone.tgt === 'enemy' && r.cone.res.includes('blocked'), r);
await browser.close();
done();
