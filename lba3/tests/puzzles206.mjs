// PUZZLES-206 (docs/lba-maturity/PUZZLES-206A.md; the default since APPROVALS-1, ?puzzles206=1 too, src/game/puzzles206.js): two "told, then one press" beats
// made into watch-then-act puzzles, each solved with the switch on and its old way confirmed with it off (?puzzles206=old),
// and saves crossing the switch.
//   A  chapter 1, the well's rusted lid (story/prologue.js), in two halves (LID-HALVES, the default): the weak hinge is
//      the front half's (−z). ON: pulled (E), the padlock gone, one hinge squeaks and flakes and Twinsen says so; the
//      journal keeps it; pulled again it squeaks again; in Aggressive a kick from the side (by the roof's post) only
//      thuds (and the weak hinge squeaks in answer), the first miss line; a save there and Continue; Gilbert now says
//      "kick the one that complains"; a kick from the back (the sound hinge's side): the second miss line; a kick from the
//      front (the weak hinge's side) opens it (the old outcome, pr_lidOpen); staged back, a third miss from the side
//      shakes it loose (the floor). The kick prompt is a kick (not a resident's talk) along the weak hinge's arc. OFF: no
//      squeak line, a kick from the front opens it; both halves swing out together (closed, mid-swing, open) and are open
//      after a load. A save taken mid-puzzle ON loads OFF (any kick) and one taken OFF loads ON (the pull squeaks, a kick
//      from the side thuds).
//   B  chapter 2, the Whispering Cliffs (cliffs206.js, world.js, chapter1.js). ON: Mira passes on only the saying; the
//      objective asks for the right old target; three targets alike (dull hoops, the ball's curve offered to all three, no
//      rocking); walking up, Twinsen asks which one; a gust: the whistle, the grind under the edge, the live board jerks,
//      the two old ones stay still, his line; E at a post: its rope (rotted, or taut into the rock); a ball at an old one:
//      a knock, the first miss line, no stones; a save there and Continue; the second; the third lights the live hoop;
//      the ball at the live one raises the stones (the old outcome, `target`). The draws at the spot with the two old ones
//      shown and hidden. OFF: one target, glowing and rocking, Mira's old line; a save mid-puzzle ON loads OFF (the old
//      target glowing, one throw) and one OFF with the target hit loads ON (the stones up).
// Staged (logged ISO): the chapter by its flags, Mira's key in chapter 1 (her scene is tests/well-town.mjs's), the walks
// across town skipped (the hero put down near the thing). Each step is then played by input (tests/lib/player.js: walking,
// E, the behaviour keys, the ball's key F). Automated runtime only (SwiftShader, headless Chromium).
// Run: SERVE=1 node tests/puzzles206.mjs   [ONLY=A|B]  [SHOTS=dir: the play-camera pictures for the sheet]
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const ONLY = process.env.ONLY || 'AB';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const { check, done } = checker({ info: 'always' });
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };
const shot = async (n) => {
  if (!SHOTS) return;
  await ev(() => { game.renderer.render(); });
  await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
};
const SAVE = 'lba3_save_v1';
const snap = () => ev((k) => localStorage.getItem(k), SAVE);
const has = (l, re) => l.some((x) => re.test(x));
// boot with the switch on or off; 'new' or 'continue' (a saved game put back first, when given)
const boot = async (on, mode, saved = null) => {
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + '?nocine' + (on ? '&puzzles206=1' : '&puzzles206=old'), { waitUntil: 'load', timeout: 240000 });
  if (saved != null) await ev(([k, v]) => localStorage.setItem(k, v), [SAVE, saved]);
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  if (mode === 'new' && await page.isVisible('#confirmnew [data-act="newyes"]')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 60000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => {
    const G = window.game; G.testFreeze = true; P.yardFirst = false;
    window.SAID = []; window.TOASTS = []; window.SOUNDS = [];
    const say0 = G.say.bind(G), toast0 = G.hud.toast.bind(G.hud), play0 = G.audio.play.bind(G.audio);
    G.say = (name, lines, ...rest) => { window.SAID.push(...[].concat(lines)); return say0(name, lines, ...rest); };
    G.hud.toast = (k, ...rest) => { window.TOASTS.push(k); return toast0(k, ...rest); };
    G.audio.play = (n, ...rest) => { window.SOUNDS.push(n); return play0(n, ...rest); };
    window.T = {
      said() { return window.SAID.splice(0); },
      toasts() { return window.TOASTS.splice(0); },
      sounds() { return window.SOUNDS.splice(0); },
      // (ISO: the hero put down at a spot, facing a point: the walks across town skipped)
      tp(x, z, fx, fz) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.atan2(fx - x, fz - z); h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.3); P.settle(); },
      beh(n) { P.tap('Digit' + n, 0.1); return G.hero.behaviour; },
      obj() { G.updateObjective(); return document.querySelector('#pause-objective')?.textContent || ''; },
      journal() { return G.story.journal()[0].lines.map((l) => l.key); },
    };
    if (G.state === 'dialog') P.settle();
  });
};

// ================================================================== A: the lid
// out of the house by input (the ball from the cupboard first), then Mira's key by its flags (her scene: well-town.mjs)
const toKey = () => ev(() => {
  const G = game; P.settle();
  if (G.room) { const s = G.room.searches[0]; P.use(s.x, s.z); const e = G.room.exits.find((x) => !x.room); P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { wellSeen: true, pr_row: true, pr_kettle: true, key: true }); G.hero.hasKey = true; G.updateObjective();
  const w = G.world.well; T.tp(w.x - 2.5, w.z - 3.5, w.x, w.z);   // (the walk across town skipped)
  return { room: G.room?.id ?? 'out', ball: G.hero.hasBall };
});
const lid = () => ev(() => { const L = game.story.chapters[0].lid, f = game.flags; return { stuck: !!f.pr_lidStuck, open: !!f.pr_lidOpen, miss: f.p206_lidMiss || 0, rot: +L.pivot.rotation.x.toFixed(2) }; });
// E at the well from where he stands now (Normal: the pull); the lines and the sounds
const pull = () => ev(() => { const G = game, w = G.world.well; T.said(); T.sounds(); T.toasts(); const u = P.use(w.x, w.z, { near: 2.0, kind: 'well' }); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); return { u: u.r, said: T.said(), sounds: T.sounds(), toasts: T.toasts() }; });
// a kick from a bearing round the well (0 = the hinges' side, +z; radians, + toward +x), by input: Aggressive, walk there,
// face the well, E (the prompt is read first)
const kickFrom = (a, r = 1.75) => ev(([a, r]) => {
  const G = game, w = G.world.well; T.said(); T.sounds();
  if (G.hero.behaviour !== 'aggressive') T.beh(3);
  const x = w.x + Math.sin(a) * r, z = w.z + Math.cos(a) * r;
  P.go(x, z, { tol: 0.3 }); P.face(w.x, w.z); G.step(0.1);
  const tg = P.target(), at = { x: +(G.hero.pos.x - w.x).toFixed(2), z: +(G.hero.pos.z - w.z).toFixed(2) };
  P.tap('KeyE', 0.1); for (let i = 0; i < 12; i++) G.step(0.1); P.settle(); for (let i = 0; i < 8; i++) G.step(0.1); P.settle();
  T.beh(1);
  return { prompt: tg?.label, kind: tg?.kind, at, said: T.said(), sounds: T.sounds() };
}, [a, r]);
const WEAK = Math.PI;   // (the weak hinge's bearing: the front half's outer edge, −z)

if (ONLY.includes('A')) {
  // ---------------------------------------------------------------- A ON
  await boot(true, 'new');
  iso('out of the house by input, then Mira\'s key by its flags: ' + JSON.stringify(await toKey()));
  const a1 = await pull();
  const l1 = await lid();
  is('A ON INPUT: the lid pulled (E): rusted to the rim; one hinge squeaked (the squeak played), the other did not', { a1, l1 }, (v) => v.l1.stuck && !v.l1.open && has(v.a1.said, /rusted to the rim/) && has(v.a1.said, /One hinge squeaked/) && v.a1.sounds.includes('tapSqueak'));
  is('A ON: the journal keeps the squeak (p206_j_lid), the objective is the old one', { j: await ev(() => T.journal()), o: await ev(() => T.obj()) }, (v) => v.j.includes('p206_j_lid') && /Open the rusted lid/.test(v.o));
  const a2 = await pull();
  is('A ON INPUT: pulled again: the same hinge squeaks again', a2, (v) => has(v.said, /same hinge squeaks/) && v.sounds.includes('tapSqueak'));
  // (the picture: from the weak hinge's side, the squeak's flakes staged for it)
  if (SHOTS) { await ev(() => { const C = game.story.chapters[0], L = C.lid, w = game.world.well; T.tp(w.x + 1.2, w.z - 2.7, L.hinge.x, L.hinge.z); C.lidSqueak(); game.step(0.25); }); await shot('a-on-1-hinge'); }
  const k1 = await kickFrom(-Math.PI / 2);
  const lk1 = await lid();
  if (SHOTS) { await ev(() => { const w = game.world.well; T.tp(w.x - 2.6, w.z - 0.6, w.x, w.z); }); await shot('a-on-2-miss'); }
  is('A ON INPUT: Aggressive, a kick from the side (by the roof\'s post): the prompt is a kick; it only thuds, the weak hinge squeaks; "that side hasn\'t moved"', { k1, lk1 }, (v) => v.k1.prompt === 'p_kick' && !v.lk1.open && v.lk1.miss === 1 && has(v.k1.said, /hasn't moved in years/) && v.k1.sounds.includes('thump') && v.k1.sounds.includes('tapSqueak'));
  await ev(() => game.save(false));
  const S1 = await snap();
  await boot(true, 'continue', S1);
  is('A ON: save, Continue: the lid still stuck, one miss kept', await lid(), (v) => v.stuck && !v.open && v.miss === 1);
  const g1 = await ev(() => { T.said(); const r = P.talk('gilbert'); P.settle(); return { r: r.r, said: T.said() }; });
  is('A ON INPUT: Gilbert, asked after the miss: "kick the one that complains"', g1, (v) => has(v.said, /Kick the one that complains/));
  const k2 = await kickFrom(-0.3);
  is('A ON INPUT: a kick from the back (the sound hinge\'s side): a thud, "the squeaky hinge is the weak one"', { k2, l: await lid() }, (v) => !v.l.open && v.l.miss === 2 && has(v.k2.said, /squeaky hinge is the weak one/));
  // the weak hinge's arc: the prompt is a kick (not Gilbert's or Mira's talk) from its middle and both its edges
  const arc = await ev((WEAK) => { const G = game, w = G.world.well, out = []; T.beh(3);
    for (const d of [-0.5, 0, 0.5]) { const a = WEAK + d; P.go(w.x + Math.sin(a) * 1.75, w.z + Math.cos(a) * 1.75, { tol: 0.3 }); P.face(w.x, w.z); G.step(0.1); out.push({ d, label: P.target()?.label, weak: G.story.chapters[0].lidWeakSide(G.hero.pos.x, G.hero.pos.z) }); }
    T.beh(1); return out; }, WEAK);
  is('A ON INPUT: along the weak hinge\'s arc (±0.5 rad round it) the prompt is a kick and the spot counts as the weak side', arc, (v) => v.every((s) => s.label === 'p_kick' && s.weak));
  const k3 = await kickFrom(WEAK - 0.2);
  const lk3 = await lid();
  is('A ON INPUT: a kick from the weak hinge\'s side: the lid swings open (pr_lidOpen), "years of rust, one kick"', { k3, lk3 }, (v) => v.lk3.open && v.lk3.rot > 1.5 && has(v.k3.said, /one kick/));
  if (SHOTS) { await ev(() => { const w = game.world.well; T.tp(w.x + 1.2, w.z - 2.7, w.x, w.z); }); await shot('a-on-3-open'); }
  // the floor: staged back to two misses, a third kick from the side (away from the weak hinge) shakes it loose
  await ev(() => { const C = game.story.chapters[0], f = game.flags; f.pr_lidOpen = false; f.pr_lidStuck = true; f.p206_lidMiss = 2; C.setLid('stuck'); game.step(0.2); });
  iso('staged back: the lid stuck, two misses');
  const k4 = await kickFrom(-Math.PI / 2);
  is('A ON INPUT: the third miss (from the side) shakes the weak hinge loose: the lid opens, its own line', { k4, l: await lid() }, (v) => v.l.open && has(v.k4.said, /shook the weak hinge loose/));

  // ---------------------------------------------------------------- saves across the switch
  await boot(false, 'continue', S1);
  const x1 = await kickFrom(Math.PI);
  is('A saves: the ON mid-puzzle save loaded OFF: a kick from the front opens it (the old way)', { x1, l: await lid() }, (v) => v.l.open && has(v.x1.said, /one kick/));
  // an OFF save with the lid stuck, loaded ON
  await boot(false, 'new');
  await toKey();
  const o1 = await pull();
  if (SHOTS) { await ev(() => { const w = game.world.well; T.tp(w.x - 1.3, w.z + 2.6, w.x, w.z); }); await shot('a-off-1-stuck'); }
  is('A OFF INPUT: the lid pulled: rusted, Gilbert\'s kick, no squeak line, the old journal line', { o1, j: await ev(() => T.journal()) }, (v) => has(v.o1.said, /rusted to the rim/) && !has(v.o1.said, /hinge/) && v.j.includes('pr_j_lid'));
  await ev(() => game.save(false));
  const S2 = await snap();
  await boot(true, 'continue', S2);
  const x2 = await pull();
  const x3 = await kickFrom(-Math.PI / 2);
  is('A saves: an OFF save (lid stuck) loaded ON: the pull squeaks, a kick from the side only thuds', { x2, x3, l: await lid() }, (v) => has(v.x2.said, /same hinge squeaks/) && !v.l.open && v.l.miss === 1);
  // ---------------------------------------------------------------- A OFF
  await boot(false, 'continue', S2);
  // LID-HALVES (the user, 30.11: the default, both modes): the lid is two halves. LID-AWAY (APPROVALS-1, the user 1.12:
  // "into Twinsen's face"): the back half swings up and back on its outer hinge; LID-ACCORDION (ANSWERS-269, the user 1.12):
  // the front half, hinged to it along the seam, folds against it like an accordion, both ending folded on the far rim;
  // nothing rises toward the front, where he kicks. Closed, mid-swing and open, from the front (the kick by input from the
  // front, as before). away(): the lid's world box against the shut lid's, every frame of the swing: never further to the
  // front (−z) nor higher over the front half than shut; at rest both halves behind the middle
  const halves = () => ev(() => { const L = game.story.chapters[0].lid; return L.pivots.map((p) => +p.rotation.x.toFixed(2)); });
  // (LID-ACCORDION, ANSWERS-269: and the well's top, well-local as town.js builds it: the posts' boxes (x ±0.93 … ±1.07,
  //  z ±0.07), the beam (r 0.07 along x, 0.83 m over the lid), the roof's eaves (1.38 m over it): the nearest approach)
  const boxOf = () => ev(() => { const L = game.story.chapters[0].lid, w = game.world.well, B = new L.pivot.position.constructor(), b = { zMin: 9, frontTop: -9, zMid: 0, n: 0, post: 9, beam: 9, roof: 9 };
    L.pivot.updateWorldMatrix(true, true);
    L.pivot.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { B.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const x = B.x - w.x, y = B.y - L.y, z = B.z - w.z; b.zMin = Math.min(b.zMin, z); if (z < -0.6) b.frontTop = Math.max(b.frontTop, y); b.zMid += z; b.n++;
      b.post = Math.min(b.post, Math.hypot(Math.max(0.93 - Math.abs(x), 0, Math.abs(x) - 1.07), Math.max(0, Math.abs(z) - 0.07), Math.max(0, y - 1.38)));
      if (Math.abs(x) < 1.15) b.beam = Math.min(b.beam, Math.hypot(y - 0.83, z) - 0.07); b.roof = Math.min(b.roof, 1.38 - y); } });
    return { zMin: +b.zMin.toFixed(3), frontTop: +b.frontTop.toFixed(3), zMid: +(b.zMid / b.n).toFixed(3), post: +b.post.toFixed(3), beam: +b.beam.toFixed(3), roof: +b.roof.toFixed(3) }; });
  const shut0 = await boxOf();
  const h0 = await halves();
  if (SHOTS) { await ev(() => { const w = game.world.well; T.tp(w.x - 0.5, w.z - 3.0, w.x, w.z); }); await shot('l-1-closed'); }
  const mid = await ev(() => {
    const G = game, w = G.world.well, L = G.story.chapters[0].lid; T.said();
    T.beh(3); P.go(w.x, w.z - 1.75, { tol: 0.3 }); P.face(w.x, w.z); G.step(0.1);
    const label = P.target()?.label; P.tap('KeyE', 0.05);
    for (let i = 0; i < 60 && L.t == null; i++) G.step(1 / 30);
    for (let i = 0; i < 2; i++) G.step(1 / 30);   // (the swing's ease is quick: two frames in, about half-way)
    return { label, k: L.pivots.map((p) => +p.rotation.x.toFixed(2)) };
  });
  // (LID-AWAY: the rest of the swing frame by frame, the lid's box read each frame)
  const swing = [];
  for (let i = 0; i < 14; i++) { swing.push(await boxOf()); await ev(() => game.step(1 / 30)); }
  const worst = { zMin: Math.min(...swing.map((b) => b.zMin)), frontTop: Math.max(...swing.map((b) => b.frontTop)), post: Math.min(shut0.post, ...swing.map((b) => b.post)), beam: Math.min(...swing.map((b) => b.beam)), roof: Math.min(...swing.map((b) => b.roof)) };
  if (SHOTS) await shot('l-2-mid');
  const o2 = await ev(() => { const G = game; for (let i = 0; i < 20; i++) G.step(0.1); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1); T.beh(1); return { said: T.said() }; });
  if (SHOTS) { await ev(() => { const w = game.world.well; T.tp(w.x - 0.5, w.z - 3.0, w.x, w.z); }); await shot('l-3-open'); }
  const h1 = await halves();
  const open1 = await boxOf();
  is('A OFF INPUT: a kick from the front opens it at once (as before); LID-HALVES: both halves were shut; LID-ACCORDION: mid-swing the back half part-way up and back, the front half folding against it on the seam (a ^, the seam on top); at rest the back half past upright and the front one folded flat against it (an accordion closed)',
    { h0, mid, o2, h1, l: await lid() }, (v) => v.mid.label === 'p_kick' && v.l.open && has(v.o2.said, /one kick/) && v.h0.every((r) => r === 0)
      && v.mid.k[0] > 0.2 && v.mid.k[0] < 1.7 && v.mid.k[1] < -v.mid.k[0] && v.mid.k[1] > -Math.PI && v.h1[0] > 1.7 && Math.abs(v.h1[1] + Math.PI) < 0.01);
  is('LID-AWAY: nothing swings toward the front (his side): every frame of the swing (from the mid-swing reading, two frames in, to the rest) the lid reaches no further to the front and no higher over its front third than shut; LID-ACCORDION: at rest the whole lid stands on the far rim (nothing nearer the front than 0.5 m behind the middle: the near side open to climb in)',
    { shut0, worst, open1 }, (v) => v.worst.zMin >= v.shut0.zMin - 0.01 && v.worst.frontTop <= v.shut0.frontTop + 0.06 && v.open1.zMid > 0.6 && v.open1.zMin > 0.5);
  is('LID-ACCORDION: the well\'s top clear, shut and every frame of the swing and at rest: the roof\'s posts (the lid\'s sides cut along their line), the beam, the roof',
    { shut0, worst, open1 }, (v) => v.worst.post > 0.01 && v.open1.post > 0.01 && v.worst.beam > 0.05 && v.open1.beam > 0.05 && v.worst.roof > 0.2 && v.open1.roof > 0.2);
  await ev(() => game.save(false));
  const S5 = await snap();
  await boot(false, 'continue', S5);
  is('A OFF: Save, Continue: both halves open, the way down offered (the well\'s prompt leads in with the rope)', { h: await halves(), open: (await lid()).open }, (v) => v.open && v.h[0] > 1.7 && v.h[1] < -2.5);
}

// ================================================================== B: the cliffs
// chapter 2 (the code's chapter 1) by its flags, Vesk's task and Mira's map by theirs; out at the street by the cliffs
const toCh2 = () => ev(() => {
  const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true }); G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); P.settle();
  Object.assign(G.flags, { c1_home: true, c1_arrived: true, c1_task: true });
  if (G.room) G.exitRoom({ x: -62, z: 2, a: 0 }, true);   // (in the street, 32 m from the targets: not yet arrived) P.settle(); G.step(0.5); G.updateObjective();
  return { ch: G.flags.chapter, room: G.room?.id ?? 'out' };
});
// Mira's saying, by input at the water office's pipe map (the office entered by its door, as tests/chapter1.mjs)
const pipeMap = () => ev(() => {
  const G = game, hw = G.world.houses.find((x) => x.id === 'water'); T.said();
  P.enter?.('office');
  if (G.room?.id !== 'office') { const d = hw.door; T.tp(d.x, d.z + 1.5, d.x, d.z); P.go(d.x, d.z, { tol: 0.3 }); for (let i = 0; i < 20 && G.room?.id !== 'office'; i++) G.step(0.1); P.settle(); }
  const s = G.room?.searches?.find((x) => x.id === 'pipemap');
  const u = s ? P.use(s.x, s.z, { kind: 'pipemap' }) : { r: 'no map' };
  P.settle(); const said = T.said();
  const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle();
  return { u: u.r, room: G.room?.id ?? 'out', map: !!G.flags.c1_map, said };
});
const cliffs = () => ev(() => { const W = game.world, T0 = W.target; return { posts: W.posts206 ? W.posts206.posts.length : 0, hit: !!T0.hit, flag: !!game.flags.target, risen: !!W.stonesRisen, glow: T0.ringMat.emissive.getHex(), miss: game.flags.p206_postMiss || 0 }; });
// a throw by input at a post (i: 0, 1 the old ones, 2 the live one), from 5 m off, from a side where no other post is in
// the ball's way (the live one from the south-south-east, the old ones from the east), facing it; the ball's key F
const throwAt = (i) => ev((i) => {
  const G = game, W = G.world, p = W.posts206 ? W.posts206.posts[i] : W.target; T.said(); T.sounds();
  if (G.hero.behaviour !== 'normal') T.beh(1);
  const dir = [[1, 0.35], [1, 0.12], [0.35, 1]][W.posts206 ? i : 2], dl = Math.hypot(dir[0], dir[1]);
  for (let k = 0; k < 3; k++) {
    T.tp(p.x + dir[0] / dl * 5 - dir[1] / dl * (k - 1) * 0.4, p.z + dir[1] / dl * 5 + dir[0] / dl * (k - 1) * 0.4, p.x, p.z); G.ball.state = 'idle'; G.hero.mp = Math.max(G.hero.mp, 3);
    const m0 = G.flags.p206_postMiss || 0, h0 = W.target.hit;
    P.tap('KeyF', 0.05); for (let t = 0; t < 70 && G.state === 'play'; t++) G.step(1 / 30);
    for (let t = 0; t < 40 && G.ball.state !== 'idle' && G.state === 'play'; t++) G.step(1 / 30);
    if ((G.flags.p206_postMiss || 0) > m0 || W.target.hit !== h0) break;
  }
  for (let t = 0; t < 12; t++) G.step(0.1); P.settle();
  return { said: T.said(), sounds: T.sounds() };
}, i);
// watch a gust from where he stands: the live board's largest swing and the old ones' (merged: never moved)
const watchGust = () => ev(() => {
  const G = game, W = G.world, D = W.target.disc; let maxLive = 0; T.said(); T.sounds();
  const C = G.story.cliffs206; C.gustT = 0.05;
  const pose = () => W.posts206.grp.children.map((c) => c.matrixWorld.elements.join(',')).join('|'), before = pose();
  for (let t = 0; t < 60; t++) { G.step(0.1); maxLive = Math.max(maxLive, Math.abs(D.rotation.z)); if (G.state === 'dialog') P.settle(); }
  P.settle();
  return { maxLive: +maxLive.toFixed(2), oldMoved: pose() !== before, said: T.said(), sounds: T.sounds() };
});

if (ONLY.includes('B')) {
  // ---------------------------------------------------------------- B ON
  await boot(true, 'new');
  iso('chapter 2 by its flags (Vesk\'s task): ' + JSON.stringify(await toCh2()));
  const m1 = await pipeMap();
  is('B ON INPUT: the pipe map at the water office (E): Mira passes on only the saying ("he never said which")', m1, (v) => v.map && has(v.said, /He never said which/) && !has(v.said, /hit the old target to raise/));
  is('B ON: the objective asks for the right old target', await ev(() => T.obj()), (v) => /the right old target/.test(v));
  const c0 = await ev(() => { const G = game, W = G.world, P0 = W.posts206; return { n: P0?.posts.length, glow: W.target.ringMat.emissive.getHex(), aims: G.ballAimTargets().filter((t2) => P0.posts.some((p) => Math.hypot(p.x - t2.x, p.z - t2.z) < 0.3)).length, gap: Math.min(...P0.posts.filter((p) => !p.live).map((p) => Math.hypot(p.x - W.target.x, p.z - W.target.z))) }; });
  is('B ON: three targets under the cliff; the live hoop dull like the old ones; the ball curves toward all three; > 3.5 m apart', c0, (v) => v.n === 3 && v.glow === 0 && v.aims === 3 && v.gap > 3.5);
  const r0 = await ev(() => { const D = game.world.target.disc, C = game.story.cliffs206; let m = 0; C.gustT = 99; C.g = null; C.tw = null; D.rotation.z = 0; for (let t = 0; t < 20; t++) { game.step(0.1); m = Math.max(m, Math.abs(D.rotation.z)); } return +m.toFixed(3); });
  is('B ON: with no wind the live board hangs still (no rocking to give it away)', r0, (v) => v === 0);
  // walking up from the street by input: his question, then the first gust
  const w1 = await ev(() => { const G = game, Tg = G.world.target; T.said(); T.tp(Tg.x + 4, Tg.z + 17, Tg.x, Tg.z); G.story.cliffs206.gustT = 99; P.go(Tg.x + 1.5, Tg.z + 9, { tol: 0.6 }); for (let t = 0; t < 30; t++) { G.step(0.1); if (G.state === 'dialog') break; } P.settle(); return { said: T.said(), arrived: G.story.cliffs206.arrived }; });
  is('B ON INPUT: walking up to the cliffs: "Three old targets. Which one did Doran\'s grandad mean?"', w1, (v) => v.arrived && has(v.said, /Which one did Doran's grandad mean/));
  const gu = await watchGust();
  is('B ON: a gust: the whistle, the grind under the edge, the live board jerks (> 0.2 rad), the old ones stay still; "something under the edge grinds"', gu, (v) => v.sounds.includes('gust') && v.sounds.includes('grind') && v.maxLive > 0.2 && !v.oldMoved && has(v.said, /under the edge grinds/));
  // (the pictures: the three from the way up, then a gust caught as the live board jerks)
  if (SHOTS) {
    await ev(() => { const Tg = game.world.target; T.tp(Tg.x + 3.5, Tg.z + 7, Tg.x - 2, Tg.z + 1.5); game.story.cliffs206.gustT = 99; game.step(0.3); });
    await shot('b-on-1-three');
    await ev(() => { game.story.cliffs206.gustT = 0.02; for (let i = 0; i < 9; i++) game.step(0.1); });
    await shot('b-on-2-gust');
    await ev(() => { for (let i = 0; i < 40; i++) { game.step(0.1); if (game.state === 'dialog') P.settle(); } P.settle(); T.said(); });
  }
  const lk = await ev(() => { const G = game, P0 = G.world.posts206.posts, out = []; for (const i of [0, 2]) { T.said(); const p = P0[i]; const u = P.use(p.x, p.z, { near: 1.4, kind: 'oldpost206' }); P.settle(); out.push({ i, u: u.r, said: T.said() }); } return out; });
  is('B ON INPUT: E at an old post: its rope rotted through; at the live one: taut, into the rock', lk, (v) => has(v[0].said, /hangs loose, rotted through/) && has(v[1].said, /runs taut, down into the rock/));
  const t1 = await throwAt(0);
  is('B ON INPUT: the ball at an old target: a wooden knock, "just an old board", no stones', { t1, c: await cliffs() }, (v) => v.c.miss === 1 && !v.c.hit && !v.c.risen && has(v.t1.said, /just an old board/) && v.t1.sounds.includes('hitWood'));
  await ev(() => game.save(false));
  const S3 = await snap();
  await boot(true, 'continue', S3);
  is('B ON: save, Continue: one miss kept, three targets, no stones', await cliffs(), (v) => v.miss === 1 && v.posts === 3 && !v.hit && !v.risen);
  const t2 = await throwAt(1);
  is('B ON INPUT: the other old target: "rotted through. Which one tugs when the wind blows?"', { t2, c: await cliffs() }, (v) => v.c.miss === 2 && has(v.t2.said, /Which one tugs when the wind blows/));
  const t3 = await throwAt(0);
  const c3 = await cliffs();
  is('B ON INPUT: a third miss: "that one jumped with the wind", the live hoop lights (the floor)', { t3, c3 }, (v) => v.c3.miss === 3 && v.c3.glow !== 0 && !v.c3.hit && has(v.t3.said, /jumped with the wind/));
  const dr = await ev(() => { const G = game, W = G.world, Tg = W.target; T.tp(Tg.x + 2, Tg.z + 9, Tg.x, Tg.z); for (let i = 0; i < 5; i++) G.step(0.1);
    // (each state settled first: a few steps and renders, the draw batches rebuilt; the last frame's count)
    const R = G.renderer.renderer, calls = () => { let c = 0; for (let i = 0; i < 4; i++) { G.step(0.05); R.info.reset(); G.renderer.render(); c = R.info.render.calls; } return c; };   // (as tests/puzzles205.mjs: the count reset before each frame)
    const on1 = calls(); W.posts206.grp.visible = false; const off = calls(); W.posts206.grp.visible = true; const on = calls();
    return { on1, off, on, d: on - off, meshes: W.posts206.grp.children.length }; });
  is('B ON: the cost: the two old targets and the ropes draw at most 3 more at the spot (shown against hidden)', dr, (v) => v.d >= 0 && v.d <= 3 && v.meshes <= 3);
  const t4 = await throwAt(2);
  is('B ON INPUT: the ball at the live target: the stones rise (the old outcome, `target`)', { t4, c: await cliffs() }, (v) => v.c.hit && v.c.flag && v.c.risen && v.t4.sounds.includes('rumble'));
  if (SHOTS) { await ev(() => { const Tg = game.world.target; T.tp(Tg.x + 3.5, Tg.z + 7, Tg.x - 2, Tg.z + 1.5); for (let t = 0; t < 20; t++) game.step(0.1); }); await shot('b-on-3-stones'); }

  // ---------------------------------------------------------------- saves across the switch
  await boot(false, 'continue', S3);
  const y0 = await cliffs();
  const y1 = await throwAt(2);
  is('B saves: the ON mid-puzzle save loaded OFF: one target, glowing (the old look); one throw raises the stones', { y0, y1, c: await cliffs() }, (v) => v.y0.posts === 0 && v.y0.glow !== 0 && v.c.hit && v.c.risen);
  await ev(() => game.save(false));
  const S4 = await snap();
  await boot(true, 'continue', S4);
  is('B saves: an OFF save with the target hit loaded ON: the stones up, the live hoop green, no lines', await cliffs(), (v) => v.posts === 3 && v.hit && v.risen && v.glow !== 0);
  // ---------------------------------------------------------------- B OFF
  await boot(false, 'new');
  await toCh2();
  const m2 = await pipeMap();
  is('B OFF INPUT: Mira\'s old line ("hit the old target to raise the stones"), the old objective', { m2, o: await ev(() => T.obj()) }, (v) => has(v.m2.said, /hit the old target to raise the stones/) && /\(the old target\)/.test(v.o));
  if (SHOTS) { await ev(() => { const Tg = game.world.target; T.tp(Tg.x + 3.5, Tg.z + 7, Tg.x - 2, Tg.z + 1.5); }); await shot('b-off-1-target'); }
  const z1 = await ev(() => { const D = game.world.target.disc; let m = 0; for (let t = 0; t < 20; t++) { game.step(0.1); m = Math.max(m, Math.abs(D.rotation.z)); } return { rock: +m.toFixed(3), posts: !!game.world.posts206 }; });
  is('B OFF: one target, rocking on its pin as before', z1, (v) => !v.posts && v.rock > 0.03);
  await throwAt(2);
  is('B OFF INPUT: one throw at it raises the stones', await cliffs(), (v) => v.hit && v.risen);
}

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
