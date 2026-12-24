// The new-game opening (src/game/story/opening.js on src/engine/cinematic.js):
//   1. it plays through and hands over in the house: control, the first objective, the save, the cast placed
//   2. skipping at the start, during the dialogue and during the title ends in the same state
//   3. pause / resume stops the clock (and the sound)
//   4. Continue from the save after the opening: no replay
//   5. a second new game: no duplicated props, characters or flags
//   6. the first objective is playable (the door wants the ball, nothing else; the cupboard gives it; the kitchen tap is
//      there to try)
//   7. every spoken line babbles in its speaker's voice (voice.js); every character on screen is from the poly cast
//      (assets/poly/*.json); nobody vanishes or jumps on screen (only under a dip to black, the door transition)
//   8. OPEN-3: every actor's per-frame path stays out of the colliders (walls, furniture, fences, railings, the pier's)
//      and out of the other actors while the screen isn't black
//   9. R5: Zoé's hand (the skinned hand's vertices, CHAR-2's longer hand) is on the tap's handle every frame it turns,
//      and in the stream under the spout; standing feet don't jump; the scene's pose layers are off every joint after
//      it (no hand bone left turned), played or skipped
//  10. OPEN-FILM: every line's speaker's mouth moves with it (the harbour's worker and resident, scene-only actors,
//      too); no line plays the rig's looping talk gesture; the aerial move doesn't stop between 3 and 12.5 s; every
//      footstep heard falls within 0.1 s of one of Zoé's feet coming down
//  11. NO-AIR (the user, 10.11.2026: "the actions they do in the air"): every hand that works in the film is on the thing
//      it works at, measured against the drawn triangles (tests/lib/contact.js), and the thing answers: the worker's hand
//      on the lift's lever while the lever is thrown; both his hands on the crate's top as it comes down to the deck (and
//      not through it); the screwdriver's tip in the lamp's screw and the screw turning in, Twinsen's other hand on the
//      shade; Arthur's left hand on his hull, the mast seated by his right hand (home in its step before he lets go, and
//      not moving as he does), then that hand on the deck; Zoé's palms on the tray's soil; the screwdriver not moving as
//      it is laid down; everybody's standing feet on the ground
//  12. LBA3-RUN, the notebook: the history's four lines in order, read by Arthur (P127: subtitles with his name, in his
//      voice; "FunFrock is dead…" a caption over the second), then where and when; (P122, the user 24.11: "make the
//      notebook film without the hands") nothing of Twinsen (hands, sleeves, forearms) seen in any shot over the book, no
//      hand in his close-up (the frame drawn without them is the same); each page turns by itself, its top outer corner
//      up first, flat on the right before and on the left after, its two paper sounds at the lift and the landing; the page's
//      picture laid over the screen gone after the island, the camera's up back to the world's (the straight-down view
//      turns it), every skip leaves neither behind
//  13. OPENING-188 (the rebuilt film, the default on its branch; OPENING=old the notebook cut, OPENING=classic the classic
//      film): the cold open is in the well's chamber, wordless, and goes to black before the dawn; the Project's ship comes in
//      and stops at her berth; where and when is one caption over the dawn; no new shader program or texture is made once the
//      film runs (everything was warmed under the black); the title comes up on the cue's hit (its bar in the music manifest);
//      every skip leaves the ship hidden at her berth, the cave's crystals and lights as they were, the frame's tint back to 1
//  14. OPENING-FRAME (OPENING=frame, ?opening=frame: the rebuilt film framed by Arthur's notebook): the film opens on the
//      notebook, shut, which opens by itself; three of its lines in Arthur's voice; the rebuilt film F0 s later (13's checks on
//      its clock); after the title the last page turns and the book shuts under his last line, the film's last; nothing of
//      Twinsen in the book's shots; the book is seen only in its two passages; the whole film at most 15 s longer than 13's
//  15. SETUP-248 (the Quick Setup, on by default, before the film): every case above runs with the harness's skip
//      (tests/lib/boot.mjs skipSetup248); a last page without it: New Game shows the Quick Setup and no film runs under
//      it; Start: the film plays from its start (tests/setup248.mjs C checks its subtitles in the language picked there)
//   (times below are the film's own "old" seconds where they name its beats, put on the scene's clock by N(): the notebook
//   came first and the outside shot was cut, src/game/story/opening.js newOf)
//   (R5: the scene's dips now come back up on its own clock, so 7 and 8 cover the whole scene: with wall-clock timers the
//   stepped frames read as black from 28.6 s on and these checks only ever saw the harbour; a cut to another shot is
//   not a vanishing)
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { watch as watchPage, checker, skipSetup248 } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import { serveLocal } from './lib/serve.mjs';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
await skipSetup248(page);   // (SETUP-248: no Quick Setup before a fresh profile's New Game: tests/lib/boot.mjs)
if (process.env.SERVE) await serveLocal(page);   // (SERVE=1: this checkout's files without an http.server)
const errs = watchPage(page);
const ev = (f, a) => page.evaluate(f, a);
const { check, done } = checker({ info: 'always' });
const CUT = process.env.OPENING === 'classic' ? 'classic' : /^(old|notebook)$/.test(process.env.OPENING || '') ? 'notebook' : /^(188|new)$/.test(process.env.OPENING || '') ? '188' : 'frame';   // (the framed film the default since 30.11; OPENING=188 the rebuilt film alone)
const R188 = CUT === '188' || CUT === 'frame';   // (OPENING-FRAME: the rebuilt film's body, F0 s later)   // (OPENING-188: the rebuilt film is the default on its branch; OPENING=old the notebook cut, OPENING=classic the classic film)

const boot = async (mode, clear = true) => {
  // (OPENING=classic: the old film, ?opening=classic; the notebook cut is the default)
  await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + (CUT === 'classic' ? '?opening=classic' : CUT === 'notebook' ? '?opening=old' : CUT === '188' ? '?opening=188' : ''), { waitUntil: 'load', timeout: +(process.env.GOTO_MS || 180000) });   // (GOTO_MS: a loaded machine's page load)
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: +(process.env.BOOT_MS || 240000) });
  if (clear) await ev(() => localStorage.clear());
  await ev(() => { game.testFreeze = true; });
  if (mode === 'new') {
    await page.click('[data-act="new"]', { timeout: 180000 });
    // with a save present New Game asks first (7fcaade): confirm
    if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 180000 });
    await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: +(process.env.BOOT_MS || 240000) });
    await ev(async () => { window.__cine = game.cine; await game.audio.ctx?.resume?.(); });
  } else if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
};
// advance the game clock by s seconds at 30 fps
const run = (s) => ev((s) => { for (let i = 0, n = Math.round(s * 30); i < n; i++) game.frame(1 / 30, false); }, s);
const runTo = (t) => ev((t) => { for (let i = 0; i < 6000 && game.cine && game.cine.t < t; i++) game.frame(1 / 30, false); return game.cine?.t; }, t);
const holdSkip = async () => {
  await page.keyboard.down('KeyE');
  await run(1.2);
  await page.keyboard.up('KeyE');
  await page.waitForTimeout(700); // (the skip's dip to black)
  await run(0.2);
};
// the state the opening must leave, however it ended
const endState = () => ev(() => {
  for (let i = 0; i < 200 && game.state === 'cutscene' && !game.cine; i++) game.frame(1 / 30, false);   // (BIGCH-2412: the first chapter's card)
  const G = game, f = G.flags, zoe = G.npcs.find((n) => n.def.id === 'zoe'), ar = G.npcs.find((n) => n.def.id === 'arthur');
  const home = G.world.houses[0]; // (OPENING-TUT: Zoé back from next door, in the yard a few steps from Twinsen's door)
  const save = JSON.parse(localStorage.getItem('lba3_save_v1') || 'null');
  return {
    state: G.state, room: G.room?.id, cine: !!G.cine, camCine: !!G.camRig.cine, hud: !document.querySelector('#hud').classList.contains('hidden'),
    cineUI: !document.querySelector('#cine').classList.contains('hidden'), fade: document.querySelector('#fade').classList.contains('on'),
    intro: !!f.intro, opening: !!f.opening, ball: !!G.hero.hasBall,
    objective: document.querySelector('#pause-objective').textContent.trim(), objectiveShown: G.hud.objT > 0 && !(G.hud.toastLog || []).some((m) => m.startsWith('Check the well')), // (CLAR-2: the panel comes up for a few seconds as control comes back, in either HUD; no toast repeats it)
    zoeOut: zoe.present && Math.hypot(zoe.pos.x - home.door.x, zoe.pos.z - home.door.z) < 7 && Math.abs(zoe.pos.x) < 500, zoeControlled: !!zoe.controlled,
    // (OPENING-TUT: the cup that kept Zoé at the sink is gone; the house's kitchen tap is there to try, the door does not
    //  wait for it)
    tapOpen: !!f.pr_v2 && !f.pr_tap,
    arthur: [ar.forceAnim, !!ar.controlled], hero: [+(G.hero.pos.x - G.rooms.house.center.x).toFixed(2), +G.hero.pos.z.toFixed(2)],
    lift: +G.world.cargoLift.u.toFixed(2), stream: G.rooms.house.kitchen.stream.visible, sd: G.rooms.house.table.screwdriver.parent === G.rooms.house.group,
    saved: !!save?.flags?.opening, savedRoom: save?.room,
    sceneKids: G.scene.children.length, overlay: !!document.querySelector('#opening-page'), upY: G.camera.up.y,
    // (OPENING-188: the ship out of sight at her berth, the cave's crystals and lights as the prologue expects them, the
    //  frame's film tint off)
    ferryOut: !G.world.ferry.group.visible, cave: !(G.rooms.well.nodes || []).some((n) => n.lit || n.quiet) && !G.rooms.well.updaters.some((u) => u.name === 'caveFx'),
    tint: (G.renderer._cineTint ? G.renderer._cineTint.toArray() : [1, 1, 1]).every((x) => x === 1), title188: !!document.querySelector('#cine-title.op188'),
    // (R5: the scene's grips turn hand bones, which the gameplay rig never touches: they must be back at rest)
    // (NO-AIR: but for someone whose hands the game itself now holds on what they work at — Arthur at his boat: workhands.js)
    handsTurned: [G.hero, zoe, ar].filter((a) => !a.rig._ov?.length).reduce((n, a) => n + ['armL', 'armR'].reduce((m, s) => m + Math.abs(a.rig.j[s].hand.rotation.x) + Math.abs(a.rig.j[s].hand.rotation.y) + Math.abs(a.rig.j[s].hand.rotation.z), 0), 0) < 1e-6,
  };
});
const good = (s) => s.ferryOut && s.cave && s.tint && !s.title188 && !s.overlay && s.upY === 1 && s.state === 'play' && s.room === 'house' && !s.cine && !s.camCine && s.hud && !s.cineUI && !s.fade && s.intro && s.opening && !s.ball
  && s.objective.startsWith('Check the well') && s.objective.includes('Take the magic ball from the cupboard') && s.objectiveShown && s.tapOpen && s.zoeOut && !s.zoeControlled && s.arthur[0] === 'kneelWork' && !s.arthur[1] && s.lift === 1 && !s.stream && s.sd && s.saved && s.savedRoom === 'house' && s.handsTurned;

// ---------------------------------------------------------------- 0. SKIPS=t1,t2,...: only skips, at these scene times
if (process.env.SKIPS) {
  let ref = null;
  for (const at of process.env.SKIPS.split(',').map(Number)) {
    await boot('new');
    await runTo(at);
    await holdSkip();
    const s = await endState();
    ref ??= s.sceneKids;
    check(`skip at ${at}s ends in the same state`, good(s) && s.sceneKids === ref, s);
  }
  const fails = done();
  await browser.close();
  process.exit(fails ? 1 : 0);
}
// ---------------------------------------------------------------- 1. full playback
await boot('new');
// (the film's old seconds on the scene's clock: opening.js newOf)
const { nb: NBK, d2: D2K, cut: CUT_RUN, seg: SEGK, f0: F0K = 0, close: CLK = 0, closeAt: CLAT = null, musicAt: MAK = 0.5 } = await ev(() => game.cine.clock);
check(`the cut asked for plays (${CUT})`, CUT_RUN === CUT, CUT_RUN);
// (OPENING-188: its segments, opening.js OP188_SEG; an old time between two segments is the next one's start)
const segN = (S, o) => { for (const s of S) { if (o < s.o0) return s.n0; if (o < s.o1) return s.n0 + o - s.o0; } return null; };
const N = (o) => +(SEGK ? segN(SEGK, o) : o < 75.2 ? o + NBK : o + D2K).toFixed(3);
const during = await ev(() => ({ state: game.state, hud: !document.querySelector('#hud').classList.contains('hidden'), prompt: document.querySelector('#prompt')?.classList.contains('show') ?? false, saved: !!localStorage.getItem('lba3_save_v1') }));
check('opening starts as a cinematic with the HUD hidden and nothing saved', during.state === 'cinematic' && !during.hud && !during.prompt && !during.saved, during);
// the whole scene, frame by frame (30 fps): who is on screen, from which model, and whether anyone vanishes or
// jumps while the picture is up
const polySizes = await ev(async () => {
  const names = await (await fetch('assets/poly/index.json')).json(), o = {};
  for (const n of names) { const j = await (await fetch(`assets/poly/${n}.json`)).json(); o[j.pos.length / 3] = (o[j.pos.length / 3] || []).concat(n); }
  // (P106: Twinsen is drawn from twinsen.json with the spline lock of hair and its tie added, 23.11 the default: his drawn
  //  mesh is not the file's size. LBA3-RUN found it failing here on the base revision; it is the poly cast's model)
  game.hero.rig.root.traverse((m) => { if (m.isSkinnedMesh && !o[m.geometry.attributes.position.count]) o[m.geometry.attributes.position.count] = ['twinsen']; });
  return o;
});
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/contact.js', import.meta.url)) });
const watch = await ev(async ([polySizes, NBK, D2K, SEGK, F0K, CLK]) => {
  const segN = (S, o) => { for (const s of S) { if (o < s.o0) return s.n0; if (o < s.o1) return s.n0 + o - s.o0; } return null; };
  const N = (o) => (SEGK ? segN(SEGK, o) : o < 75.2 ? o + NBK : o + D2K), NW = (W) => W.map(([a, b]) => [N(a), N(b)]);
  // (OPENING-188: the cold open's room and words; the ship; the programs and textures once the film runs; the title's start)
  const C8 = { coldRooms: new Set(), coldSubs: 0, blackAt: null, ship: [], prog0: null, tex0: null, made: [], titleAt: null,
    bars: SEGK ? (await (await fetch('assets/music/manifest.json')).json()).tracks[game.cine.def.music.name]?.bars : null, cover: {}, bookSeen: [] };
  const G = game, c = G.cine, cam = G.camera, v = new G.camera.position.constructor();
  // NO-AIR: the hands' gaps (m) in the beats' own windows; lim: 3 cm
  const NA = { lim: 0.03, lever: { n: 0, max: 0, off: [] }, crate: { n: 0, max: 0, off: [] }, tool: { n: 0, max: 0, off: [] }, shade: { n: 0, max: 0, off: [] }, hull: { n: 0, max: 0, off: [] }, deck: { n: 0, max: 0, off: [] }, pots: { n: 0, max: 0, off: [] },
    through: 0, leverAt: {}, crateY: {}, screw: {}, mastSeat: null, mastJump: null, toolJump: null, feet: [] };
  const within = (t, W) => NW(W).some(([a, b]) => t >= a && t <= b);
  const rec = (o, d, t) => { o.n++; if (d == null) d = 9; if (d > o.max) o.max = +d.toFixed(4); if (d > NA.lim && o.off.length < 5) o.off.push([+t.toFixed(2), +d.toFixed(3)]); };
  const LIFT = G.world.cargoLift, HOUSE = G.rooms.house, TBL = HOUSE.table, BOAT = HOUSE.boat, HR = [HOUSE.group];
  const P3 = () => new v.constructor();
  let heldPrev = null;
  const cast = { twinsen: G.hero, zoe: G.npcs.find((n) => n.def.id === 'zoe'), arthur: G.npcs.find((n) => n.def.id === 'arthur') };
  // (P120: Zoé is drawn from zoe.json with the spline lock of her tie and the twinsen head shape: her drawn mesh is not the
  //  file's size either; it is the poly cast's model)
  cast.zoe.rig.root.traverse((m) => { if (m.isSkinnedMesh && !polySizes[m.geometry.attributes.position.count]) polySizes[m.geometry.attributes.position.count] = ['zoe']; });
  // (OPENING-188's single run: a skinned mesh of 3 672 vertices on screen at 91 s, in the lane shot (the classic film's, which the
  //  notebook cut had cut): the Dino-Fly asleep in the yard, the game's own creature (dinofly.js), not a person: counted as his)
  G.scene.traverse((m) => { if (m.isSkinnedMesh && m.name === 'dinofly-mesh' && !polySizes[m.geometry.attributes.position.count]) polySizes[m.geometry.attributes.position.count] = ['dinofly']; });
  const seen = new Set(), notPoly = [], pops = [], subsAt = [], solids = [], bumps = [];
  let prev = {}, lastSub = '', mid = null;
  // R5: Zoé's right hand against the tap's handle (a disc of the cross's radius) and the stream's axis
  const K = G.rooms.house.kitchen, zj = cast.zoe.rig.j, hand = { on: 0, off: [], wet: 0, dry: [] };
  let zMesh = null; cast.zoe.rig.root.traverse((o) => { if (o.isSkinnedMesh && !zMesh) zMesh = o; });
  const hIdx = [];
  { const bi = zMesh.skeleton.bones.indexOf(zj.armR.hand), si = zMesh.geometry.attributes.skinIndex, sw = zMesh.geometry.attributes.skinWeight;
    for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi && sw.getComponent(i, k) > 0.5) { hIdx.push(i); break; } }
  const handPts = () => { cast.zoe.rig.root.updateMatrixWorld(true); return hIdx.map((i) => zMesh.getVertexPosition(i, new v.constructor()).applyMatrix4(zMesh.matrixWorld)); };
  const TURNS = NW([[41.5, 42.2], [44.05, 44.5], [58.6, 59.1], [69.45, 69.85]]), WET = [N(60.3), N(62.0)];
  // LBA3-RUN: the notebook's captions, the page's picture; P122: no hands in its shots, the pages turning by themselves
  const NBC = c.notebook, capsAt = [], nohands = { over: 0, close: 0, seen: [] }, turn = { flatR: 0, flatL: 0, cornerFirst: 0, bad: [] }, paper = [];
  // (P122) what of Twinsen the camera really shows, behind the table and his own body included: the frame drawn without
  // him (key 'all') or with a part folded away (an arm's joint: 'hand', the hands; 'sh', the whole arm, sleeve to hand —
  // the bone scaled to nothing) against the frame drawn as it is, the shadows and the motion smoothing held; the pixels
  // that differ
  const gl = G.renderer.renderer.getContext(), GW = gl.drawingBufferWidth, GH = gl.drawingBufferHeight, bufB = new Uint8Array(GW * GH * 4), bufC = new Uint8Array(GW * GH * 4);
  const armsSeen = (key) => {
    const R = G.renderer, smap = R.renderer.shadowMap, au = smap.autoUpdate, M = R.motion, hold = M?.hold, root = G.hero.rig.root;
    const bones = key === 'all' ? [] : ['L', 'R'].map((sd) => G.hero.rig.j['arm' + sd][key]), sc = bones.map((b) => b.scale.clone()), vis = root.visible;
    R.render();
    smap.autoUpdate = false; if (M) M.hold = true;
    try {
      bones.forEach((b) => b.scale.setScalar(1e-3)); if (key === 'all') root.visible = false; root.updateMatrixWorld(true);
      R.render(); gl.readPixels(0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, bufB);
    } finally { bones.forEach((b, k) => b.scale.copy(sc[k])); root.visible = vis; root.updateMatrixWorld(true); }
    R.render(); gl.readPixels(0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, bufC);
    smap.autoUpdate = au; if (M) M.hold = hold;
    let n = 0;
    for (let k = 0; k < bufB.length; k += 4) if (Math.abs(bufB[k] - bufC[k]) + Math.abs(bufB[k + 1] - bufC[k + 1]) + Math.abs(bufB[k + 2] - bufC[k + 2]) > 24) n++;
    return n;
  };
  let lastCap = '', overlaySeen = false;
  const title = { top: 0, withSub: 0, at: null };   // (TALK-ORDER task 2: the title and a subtitle never up together)
  const feetPrev = {}, footJumps = [];
  // OPEN-FILM: each line's speaker moves their mouth (the harbour's two included); no line plays the rig's looping talk
  // gesture; the aerial move (0-13 s) never stops; each footstep heard is a foot coming down (Zoé's walks)
  const speakerOf = { n_zoe: cast.zoe, n_hero: cast.twinsen, n_arthur: cast.arthur, n_worker: c.extras?.worker, n_resident: c.extras?.resident };
  const mouthBy = {}, talking = [], aerial = { min: 99, at: null }, footDown = [], stepsHeard = [];
  const play0 = G.audio.play.bind(G.audio);
  G.audio.play = (n, ...r) => { if (/^step-/.test(n) && G.cine) stepsHeard.push(+G.cine.t.toFixed(3)); if (n === 'paper' && G.cine) paper.push(+G.cine.t.toFixed(3)); return play0(n, ...r); };
  const zf = { L: { h: null, hi: -1, down: false, t: 0 }, R: { h: null, hi: -1, down: false, t: 0 } };
  let camPrev = null;
  // OPEN-3: every actor's path, frame by frame, stays out of the solids (walls, furniture, counters, fences,
  // railings: the physics colliders taller than the floor they stand on) and out of each other while the picture is
  // up. BODY is a body's half-width at the hips (the gameplay radius, 0.45, also keeps a reach's distance free);
  // two people never come closer than 2 × BODY.
  const BODY = 0.22, P = G.physics, everyone = { ...cast, ...(c.extras || {}) };
  const solidAt = (a) => {
    for (const k of P.near(a.pos.x, a.pos.z)) {
      if (!k.enabled || k.top < a.pos.y + 0.25 || k.bottom > a.pos.y + 1.6) continue;
      if (P._inside(k, a.pos.x, a.pos.z, BODY)) return k;
    }
    return null;
  };
  const onScreen = (o) => { o.getWorldPosition(v); const d = v.distanceTo(cam.position); v.project(cam); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && d < 40; };
  for (let i = 0; i < 4000 && G.cine; i++) {
    G.frame(1 / 30, false);
    if (!G.cine) break;
    cam.updateMatrixWorld();   // (an unrendered step leaves the camera's matrices a frame behind its placement: a cut read late)
    if (!mid && c.t > N(31)) mid = { room: G.room?.id, saved: !!localStorage.getItem('lba3_save_v1') };
    const dark = document.querySelector('#fade').classList.contains('on');
    const shotNow = c.def.shots.findIndex((sh) => c.t >= sh.t0 && c.t < sh.t1);
    // every visible skinned character in view: its mesh must be one of the poly cast's
    G.scene.traverseVisible((o) => {
      if (!o.isSkinnedMesh || o.material?.depthFunc === 5 /* (the hero's silhouette) */ || !onScreen(o)) return;
      const names = polySizes[o.geometry.attributes.position.count];
      if (names) names.forEach((n) => seen.add(n)); else if (notPoly.length < 5) notPoly.push({ t: +c.t.toFixed(2), n: o.geometry.attributes.position.count });
    });
    // the family: on screen one frame and gone (or a metre away) the next, without a dip to black
    for (const [id, a] of Object.entries(cast)) {
      const vis = a.rig.root.visible && (id !== 'zoe' || a.present) && (!G.room || Math.abs(a.pos.x - G.room.center.x) < 30) && onScreen(a.rig.root);
      const p = prev[id];
      // (vanishing: hidden or taken out of the scene while on screen; walking out of the frame or the camera moving on is not)
      const gone = !a.rig.root.visible || (id === 'zoe' && !a.present) || (G.room && Math.abs(a.pos.x - G.room.center.x) >= 30);
      if (p && p.vis && !dark && !p.dark && ((gone && p.shot === shotNow) || Math.hypot(a.pos.x - p.x, a.pos.z - p.z) > 0.8)) pops.push({ id, t: +c.t.toFixed(2), vis, from: [p.x, p.z].map((x) => +x.toFixed(1)), to: [a.pos.x, a.pos.z].map((x) => +x.toFixed(1)) });
      prev[id] = { vis, x: a.pos.x, z: a.pos.z, dark, shot: shotNow };
    }
    if (!dark) {
      const shown = Object.entries(everyone).filter(([id, a]) => a.rig.root.visible && a.rig.root.parent && (id !== 'zoe' || a.present) && (!G.room || Math.abs(a.pos.x - G.room.center.x) < 30));
      for (const [id, a] of shown) {
        const k = solidAt(a);
        if (k && solids.length < 12) solids.push({ id, t: +c.t.toFixed(2), at: [a.pos.x, a.pos.z].map((x) => +x.toFixed(2)), solid: [k.type, +k.x.toFixed(2), +k.z.toFixed(2), +k.top.toFixed(2)] });
      }
      for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
        const [ia, a] = shown[i], [ib, b] = shown[j], d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
        if (d < 2 * BODY && Math.abs(a.pos.y - b.pos.y) < 1.5 && bumps.length < 12) bumps.push({ t: +c.t.toFixed(2), who: [ia, ib], d: +d.toFixed(2) });
      }
    }
    // NO-AIR
    if (!dark) {
      const t = c.t, wk = c.extras.worker, tw = cast.twinsen, ar = cast.arthur, zo = cast.zoe;
      if (!G.room && t > N(13) && t < N(29)) {
        if (within(t, SEGK ? [[14.3, 16.5]] : [[14.3, 16.5], [20.5, 23.0]])) { G.scene.updateMatrixWorld(); rec(NA.lever, CT.handTo(wk, 'L', LIFT.lever, { tool: false }), t); }   // (OPENING-188: the second hold was in the drill's old cutaway)
        for (const k of [13.6, 15.2, 19.4, 22.0]) if (Math.abs(t - N(k)) < 0.02) NA.leverAt[k] = +LIFT.lever.rotation.z.toFixed(3);
        if (within(t, [[26.1, 27.15]])) {
          G.scene.updateMatrixWorld();
          for (const sd of ['R', 'L']) rec(NA.crate, CT.handTo(wk, sd, LIFT.crate, { tool: false }), t);
          NA.through = Math.max(NA.through, CT.inBox([...CT.hand(wk.rig, 'R'), ...CT.hand(wk.rig, 'L')], LIFT.crate, { min: [-0.4, -0.4, -0.4], max: [0.4, 0.4, 0.4] }));
          const y = LIFT.crate.getWorldPosition(P3()).y; NA.crateY.from ??= +y.toFixed(3); NA.crateY.to = +y.toFixed(3);
        }
      }
      if (G.room === HOUSE) {
        const heavy = i % 2 === 0;
        if (heavy) G.scene.updateMatrixWorld();
        if (within(t, [[29.2, 31.2], [35.8, 45.8]])) {
          rec(NA.tool, CT.near(CT.tool(tw.rig, 'R', 9999), [TBL.lamp.screw], { max: 0.5 }).d, t);
          if (heavy) rec(NA.shade, CT.handGap(tw, 'L', HR, 0.5).d, t);
        }
        for (const k of [29.1, 45.9]) if (Math.abs(t - N(k)) < 0.02) NA.screw[k] = [+TBL.lamp.screw.rotation.z.toFixed(2), +(TBL.lamp.screw.position.distanceTo(TBL.lamp.at) * 1000).toFixed(1)];
        if (heavy && within(t, [[29.2, 31.0], [35.6, 53.6]])) rec(NA.hull, CT.handGap(ar, 'L', HR, 0.5).d, t);
        if (heavy && within(t, [[37.6, 53.6]])) rec(NA.deck, CT.handGap(ar, 'R', HR, 0.5).d, t);
        // (her right hand comes a few cm off the soil while she turns to look over at Arthur, 36.4-37.6: not counted)
        if (heavy && within(t, [[29.2, 36.3], [37.7, 39.2]])) for (const sd of ['R', 'L']) rec(NA.pots, CT.handGap(zo, sd, HR, 0.5).d, t);
        // the mast: where its foot is against its fitted place while he still holds it; how far it moves as he lets go
        const mast = BOAT.mast, sdv = TBL.screwdriver, mp = mast.getWorldPosition(P3()), sp = sdv.getWorldPosition(P3());
        const held = { mast: mast.parent !== HOUSE.group, sd: sdv.parent !== HOUSE.group, mp, sp };
        if (held.mast && t >= N(36.2) && t <= N(36.5)) NA.mastSeat = Math.max(NA.mastSeat ?? 0, +(1000 * mp.distanceTo(P3().set(HOUSE.center.x + BOAT.mastRest.x, BOAT.mastRest.y + 0.005, HOUSE.center.z + BOAT.mastRest.z))).toFixed(1));
        if (heldPrev?.mast && !held.mast) NA.mastJump = +(1000 * mp.distanceTo(heldPrev.mp)).toFixed(1);
        if (heldPrev?.sd && !held.sd) NA.toolJump = +(1000 * sp.distanceTo(heldPrev.sp)).toFixed(1);
        heldPrev = held;
      } else heldPrev = null;
      // feet: everyone standing (not walking, kneeling or in a turn's step) has both soles on the ground
      for (const [id, a] of Object.entries(everyone)) {
        if (!a.rig.root.visible || !a.rig.root.parent || (id === 'zoe' && !a.present) || /^(walk|run|kneel)/.test(a.rig.anim) || (G.room ? Math.abs(a.pos.x - G.room.center.x) >= 30 : a.pos.x > 500)) continue;
        const f = CT.feet(a), m = Math.max(Math.abs(f[0]), Math.abs(f[1]));
        if (m > 0.09 && NA.feet.length < 8) NA.feet.push({ id, t: +t.toFixed(2), anim: a.rig.anim, cm: +(m * 100).toFixed(1) });
      }
    }
    if (!dark && G.room === G.rooms.house) {
      if (TURNS.some(([a, b]) => c.t >= a && c.t <= b)) {
        const h = K.handle.getWorldPosition(new v.constructor());
        let d = 9; for (const p of handPts()) d = Math.min(d, Math.hypot(Math.max(0, Math.hypot(p.x - h.x, p.z - h.z) - 0.075), Math.max(0, Math.abs(p.y - h.y) - 0.02)));
        if (d <= 0.02) hand.on++; else if (hand.off.length < 6) hand.off.push([+c.t.toFixed(2), +d.toFixed(3)]);
      }
      if (c.t >= WET[0] && c.t <= WET[1]) {
        const n = handPts().filter((p) => p.y < K.spout.y && p.y > K.basin.y && Math.hypot(p.x - K.spout.x, p.z - K.spout.z) < 0.03).length;
        if (n > 0 && K.stream.visible) hand.wet++; else if (hand.dry.length < 6) hand.dry.push(+c.t.toFixed(2));
      }
    }
    // standing feet (not walking or kneeling) don't jump while the picture is up
    for (const [id, a] of Object.entries(everyone)) {
      if (!a.rig.root.visible || (id === 'zoe' && !a.present)) { delete feetPrev[id]; continue; }
      const f = ['legL', 'legR'].map((s) => a.rig.j[s].foot.getWorldPosition(new v.constructor()));
      const p = feetPrev[id], still = !/^(walk|run|kneel)/.test(a.rig.anim);
      if (p && still && p.still && !dark && !p.dark) for (let i = 0; i < 2; i++) { const d = Math.hypot(f[i].x - p.f[i].x, f[i].z - p.f[i].z); if (d > 0.09 && d < 0.8 && footJumps.length < 8) footJumps.push({ id, t: +c.t.toFixed(2), d: +d.toFixed(3) }); }
      feetPrev[id] = { f, still, dark };
    }
    if (c.subI >= 0) { const sp = speakerOf[c.def.subs[c.subI].voice]; if (sp && (sp.rig.mOpen || 0) > 0.05) mouthBy[c.subI] = (mouthBy[c.subI] || 0) + 1; }
    for (const [id, a] of Object.entries(everyone)) if (a.rig.anim === 'talk' && talking.length < 6) talking.push({ id, t: +c.t.toFixed(2) });
    // (the aerial is the old 8-13 s now, after the notebook: its least speed from old 8.5 s; OPENING-188: its dawn, 15.0-25.9 s, once the black has lifted)
    if (camPrev && (SEGK ? c.t > F0K + 15.0 && c.t < F0K + 25.9 : c.t > N(NBK ? 8.5 : 3.0) && c.t < N(12.5))) { const sp = cam.position.distanceTo(camPrev) * 30; if (sp < aerial.min) aerial.min = +sp.toFixed(2), aerial.at = +c.t.toFixed(2); }
    camPrev = cam.position.clone();
    if (cast.zoe.present && cast.zoe.rig.root.visible) {
      const fl = G.physics.groundAt(cast.zoe.pos.x, cast.zoe.pos.z), walking = cast.zoe.rig.anim === 'walk';
      for (const sd of ['L', 'R']) {
        const h = cast.zoe.rig.j['leg' + sd].foot.getWorldPosition(new v.constructor()).y - fl, f = zf[sd];
        if (f.h != null && walking) { if (h < f.h) f.down = true; else if (f.down) { f.down = false; if (f.hi - f.h > 0.05) footDown.push(f.t); f.hi = f.h; } f.hi = Math.max(f.hi, h); } else { f.hi = h; f.down = false; }
        f.h = h; f.t = +c.t.toFixed(3);
      }
    }
    if (NBC && G.room === HOUSE && (c.t < NBC.end || (NBC.close && c.t >= NBC.close[0] && c.t < NBC.close[1])) && !dark) {
      // (P122) nothing of him in the shots over the book (no hand, sleeve or forearm, nor his medal on its cord); no hand in
      // his close-up (every 6th frame: three draws each)
      if (i % 6 === 0) {
        const close = c.t >= NBC.closeUp[0] && c.t < NBC.closeUp[1], px = armsSeen(close ? 'hand' : 'all');
        if (close) nohands.close++; else nohands.over++;
        if (px > 0 && nohands.seen.length < 6) nohands.seen.push({ t: +c.t.toFixed(2), close, px });
      }
      // each page turns by itself: flat on its right page before, over on the left after, its top outer corner up first
      const [SEG, ROWS] = NBC.leafGrid, NV = ROWS + 1;
      for (const [i, t0] of NBC.turns.entries()) {
        const P = NBC.leaves[i].geometry.attributes.position, near = SEG * NV + ROWS, far = SEG * NV;
        let minX = 9, maxX = -9; for (let k = 0; k < P.count; k++) { minX = Math.min(minX, P.getX(k)); maxX = Math.max(maxX, P.getX(k)); }
        if (c.t < t0 - 0.02) { if (minX > -0.001) turn.flatR++; else if (turn.bad.length < 6) turn.bad.push({ t: +c.t.toFixed(2), leaf: i, early: +minX.toFixed(3) }); }
        else if (c.t > t0 + NBC.turnLen + 0.02) { if (maxX < 0.001) turn.flatL++; else if (turn.bad.length < 6) turn.bad.push({ t: +c.t.toFixed(2), leaf: i, late: +maxX.toFixed(3) }); }
        else if (c.t > t0 + 0.08 && c.t < t0 + 0.3) { if (P.getY(far) > P.getY(near) + 0.004) turn.cornerFirst++; else if (turn.bad.length < 6) turn.bad.push({ t: +c.t.toFixed(2), leaf: i, corner: [+P.getY(far).toFixed(4), +P.getY(near).toFixed(4)] }); }
      }
    }
    if (SEGK) {
      // (the stepped frames draw nothing: one in 10 is drawn here, so a program or texture first needed on screen is made then;
      //  every one made must be made under a black dip — prepare's black, the cuts' dips — or after the handoff, 103 s, where the
      //  game's own camera compiles one, as it did after the old films)
      const inf = G.renderer.renderer.info;
      if (i % 10 === 0 || dark) {   // (and every frame under a dip, as a player's screen draws them)
        G.renderer.render();
        const pr = inf.programs?.length ?? 0, tx = inf.memory.textures;
        if (C8.prog0 != null && (pr > C8.prog0 || tx > C8.tex0)) C8.made.push({ t: +c.t.toFixed(2), dark, prog: pr - C8.prog0, tex: tx - C8.tex0 });
        C8.prog0 = pr; C8.tex0 = tx;
      }
      if (c.t >= F0K && c.t < F0K + 13.0) { C8.coldRooms.add(G.room?.id || 'out'); if (c.subI >= 0) C8.coldSubs++; }
      if (C8.blackAt == null && c.t > F0K + 12 && dark) C8.blackAt = +(c.t - F0K).toFixed(2);
      const fg = G.world.ferry.group;
      if (i % 15 === 0 && c.t > F0K + 14 && c.t < F0K + 40) C8.ship.push([+(c.t - F0K).toFixed(1), fg.visible, +fg.position.x.toFixed(2), +fg.position.z.toFixed(2)]);
      // (OPENING-FRAME: the cover shut, open, and shut again; the book only in its two passages)
      if (NBC?.hinge) {
        for (const k of [0.2, NBC.cover.open[1] + 0.1, NBC.cover.shut[0] - 0.1, NBC.cover.shut[1] + 0.1]) if (Math.abs(c.t - k) < 0.02) C8.cover[k.toFixed(2)] = +NBC.hinge.rotation.z.toFixed(3);
        let vis = NBC.book.visible; for (let o = NBC.book.parent; vis && o; o = o.parent) vis = o.visible;
        if (vis && !dark && ((c.t > NBC.end && c.t < NBC.close[0]) || c.t >= NBC.close[1]) && C8.bookSeen.length < 6) C8.bookSeen.push(+c.t.toFixed(2));
      }
      if (C8.titleAt == null && +getComputedStyle(document.querySelector('#cine-title')).opacity > 0.01) C8.titleAt = +c.t.toFixed(3);
    }
    const capEl = document.querySelector('#cine-cap'), cap = capEl && capEl.style.opacity === '1' ? capEl.textContent : '';
    if (cap && cap !== lastCap) capsAt.push(cap);
    lastCap = cap;
    if (document.querySelector('#opening-page')) overlaySeen = true;
    const sub = document.querySelector('#cine-sub').classList.contains('show') ? document.querySelector('#cine-sub').textContent : '';
    if (sub && sub !== lastSub) subsAt.push(sub);
    lastSub = sub;
    { const op = +getComputedStyle(document.querySelector('#cine-title')).opacity; title.top = Math.max(title.top, op); if (sub && op > title.withSub) { title.withSub = op; title.at = +c.t.toFixed(2); } }
  }
  const subs = window.__cine.def.subs;
  G.audio.play = play0;
  const offbeat = stepsHeard.filter((s) => !footDown.some((d) => Math.abs(s - d) <= 0.1));
  const paperOk = NBC ? NBC.turns.every((t0) => paper.some((p) => Math.abs(p - t0) < 0.05) && paper.some((p) => Math.abs(p - (t0 + NBC.turnLen - 0.08)) < 0.05)) : true;
  return { C8: { ...C8, coldRooms: [...C8.coldRooms] }, nohands, turn, paper: { at: paper, ok: paperOk }, capsAt, overlaySeen, title, NA, mouthBy: window.__cine.def.subs.map((s, i) => [s.voice, mouthBy[i] || 0]), talking, aerial, steps: { heard: stepsHeard.length, feet: footDown.length, offbeat: offbeat.slice(0, 8) }, mid, hand, footJumps, seen: [...seen].sort(), notPoly, pops, subsAt, solids, bumps, lines: subs.length, subTexts: subs.map((s) => s.text), voiced: subs.map((s, i) => [s.voice, window.__cine.voiced[i] || 0]), ctx: G.audio.ctx?.state };
}, [polySizes, NBK, D2K, SEGK, F0K, CLK]);
check('the scene moves to the house; still nothing saved mid-scene', watch.mid?.room === 'house' && !watch.mid.saved, watch.mid);
check('every character on screen is from the poly cast (assets/poly)', watch.notPoly.length === 0 && ['twinsen', 'zoe', 'arthur', 'worker'].every((n) => watch.seen.includes(n)), { notPoly: watch.notPoly, seen: watch.seen });
check('nobody vanishes or jumps on screen (only under a dip to black)', watch.pops.length === 0, watch.pops.slice(0, 6));
check('nobody walks through a solid (walls, furniture, fences, railings) while the picture is up', watch.solids.length === 0, watch.solids);
check('nobody walks through anybody else while the picture is up', watch.bumps.length === 0, watch.bumps);
check("R5: Zoé's hand is on the tap's handle every frame it turns (within 2 cm)", watch.hand.on >= 50 && watch.hand.off.length === 0, watch.hand);
check('R5: her fingers are in the stream under the spout', watch.hand.wet >= 45 && watch.hand.dry.length === 0, watch.hand);
check("R5: standing feet don't jump (more than 9 cm in a frame) while the picture is up", watch.footJumps.length === 0, watch.footJumps);
check('the title is shown, and never while a subtitle is up (on the scene clock; maturity saw both at 25 s)', watch.title.top > 0.99 && watch.title.withSub < 0.01, watch.title);
// (P127: the notebook cut opens on Arthur reading the notebook's four lines; the classic cut on the harbour's resident)
check('subtitles with the speaker, in order', watch.subsAt.length === watch.lines && watch.subsAt.some((x) => x.startsWith('Zoé') && x.includes("The tap's stopped again")) && (CUT === 'notebook' ? watch.subsAt[4] : CUT === 'frame' ? watch.subsAt[3] : watch.subsAt[0]).startsWith('Resident'), watch.subsAt);
check("every spoken line babbles in its speaker's voice", watch.ctx === 'running' && watch.voiced.every(([vk, n]) => vk && n >= 2), watch.voiced);
check("OPEN-FILM: every line's speaker moves their mouth with it (the worker and the resident too)", watch.mouthBy.every(([vk, n]) => n >= 4), watch.mouthBy);
check('OPEN-FILM: no line plays the looping talk gesture (one gesture per line, or none)', watch.talking.length === 0, watch.talking);
check('OPEN-FILM: the aerial move does not stop (old 8.5-12.5 s; it stopped dead at 9 s)', watch.aerial.min > 1.5, watch.aerial);
if (CUT === 'notebook') {
  // (P127, the user 24.11: "a narrator who tells what happened, in Arthur's voice": the four lines are his, a subtitle at a
  //  time with his name and voice; "FunFrock is dead…" stays a caption, over his second line)
  const ar4 = watch.subsAt.slice(0, 4), arV = watch.voiced.slice(0, 4);
  check("P127: Arthur reads the history over the notebook, a line at a time, in his voice; then where and when", ar4.length === 4 && ar4.every((x) => x.startsWith('Arthur')) && ar4[0].includes("Dad's notebook") && ar4[0].includes('FunFrock') && ar4[1].includes('Twinsen') && ar4[3].includes('Zeelich') && arV.every(([vk, n]) => vk === 'n_arthur' && n >= 2)
    && watch.capsAt.length === 2 && watch.capsAt[0].startsWith('FunFrock is dead') && watch.capsAt[1].startsWith('Citadel Island'), { ar4, arV, capsAt: watch.capsAt });
  check("P122: no hands in the notebook's film: nothing of Twinsen (hand, sleeve, forearm) in any shot over the book, no hand in his close-up", watch.nohands.over > 50 && watch.nohands.close > 10 && watch.nohands.seen.length === 0, watch.nohands);
  check('P122: each page turns by itself: flat on the right before, its top outer corner up first, over on the left after; a paper sound at the lift and at the landing', watch.turn.bad.length === 0 && watch.turn.cornerFirst >= 10 && watch.turn.flatR > 200 && watch.turn.flatL > 100 && watch.paper.ok, { ...watch.turn, paper: watch.paper });
  check("LBA3-RUN: the page's drawing is laid over the screen as it turns into the island", watch.overlaySeen);
} else if (R188) {
  const C8 = watch.C8, sh = C8.ship, berth = sh.filter(([t]) => t > 29), moving = sh.filter(([t]) => t > 15 && t < 28);
  const still = berth.length > 3 && berth.every(([, v, x, z]) => v && x === berth[0][2] && z === berth[0][3]);
  const moved = moving.length > 3 && moving.every(([, v]) => v) && Math.hypot(moving[0][2] - moving[moving.length - 1][2], moving[0][3] - moving[moving.length - 1][3]) > 40;
  check('OPENING-188: the cold open is in the well, wordless, and goes to black before the dawn; where and when is one caption', C8.coldRooms.join() === 'well' && C8.coldSubs === 0 && C8.blackAt != null && C8.blackAt < 14 && watch.capsAt.length === 1 && watch.capsAt[0].startsWith('Citadel Island') && !watch.overlaySeen, { rooms: C8.coldRooms, subs: C8.coldSubs, blackAt: C8.blackAt, capsAt: watch.capsAt });
  // (NOSHIP-1612: Vesk's ship is not seen in the opening (she brings him in chapter 2); ?opship=old: she comes in)
  void moved; void still;
  check('NOSHIP-1612: the ship is never seen in the opening (Vesk brings her in chapter 2)', sh.length > 3 && sh.every(([, v]) => !v), sh.slice(0, 4));
  check('OPENING-188: no shader program or texture is made once the film is on screen (warmed under the black), to the handoff', C8.made.every((m) => m.dark || m.t >= 103 + F0K + CLK), C8.made);
  // (OPENING-FRAME: its cue's bar for the rebuilt cue's 44 is 44 + its intro, the bar on F0)
  const off = C8.bars ? C8.bars.findIndex((b) => Math.abs(b + MAK - 0.5 - F0K) < 0.01) : -1, hit = C8.bars && off >= 0 ? MAK + C8.bars[43 + off] : null;   // (NBPACE-1612: the cue starts at MAK, 2.0 s; its bar 7 is the film's 0 s + 0.5)
  check("OPENING-188: the title comes up on the cue's hit (bar 44, within a frame)", hit != null && C8.titleAt != null && Math.abs(C8.titleAt - hit) <= 0.05, { titleAt: C8.titleAt, hit });
  if (CUT === 'frame') {
    // OPENING-FRAME (the user 29.11): the notebook opens the film and closes it
    // (voiced is in the film's list order, the notebook's lines first: the last line's voice is found by its words)
    const ar3 = watch.subsAt.slice(0, 3), arV = watch.voiced.slice(0, 3), last = watch.subsAt[watch.subsAt.length - 1], lastV = watch.voiced[watch.subTexts.findIndex((x) => x.includes('new notebook'))] || [];
    check("OPENING-FRAME: Arthur opens the notebook: three of its lines in his voice, in order (Dad's notebook, Twinsen, Zeelich), then the rebuilt film; his last line as he shuts it, the film's last",
      ar3.length === 3 && ar3.every((x) => x.startsWith('Arthur')) && ar3[0].includes("Dad's notebook") && ar3[1].includes('Twinsen') && ar3[2].includes('Zeelich') && arV.every(([vk, n]) => vk === 'n_arthur' && n >= 2)
      && last.startsWith('Arthur') && last.includes('new notebook') && lastV[0] === 'n_arthur' && lastV[1] >= 2, { ar3, arV, last, lastV });
    const cv = C8.cover, vals = Object.values(cv), shut = (x) => Math.abs(x + Math.PI) < 0.01, open = (x) => Math.abs(x) < 0.01;
    check('OPENING-FRAME: the cover is shut, opens by itself, and shuts again at the close; the book is seen only in its two passages', vals.length === 4 && shut(vals[0]) && open(vals[1]) && open(vals[2]) && shut(vals[3]) && C8.bookSeen.length === 0, { cover: cv, bookSeen: C8.bookSeen });
    check("OPENING-FRAME (P122): nothing of Twinsen in the book's shots; each page turns by itself, its top outer corner up first, with its two paper sounds", watch.nohands.over > 50 && watch.nohands.seen.length === 0 && watch.turn.bad.length === 0 && watch.turn.cornerFirst >= 10 && watch.turn.flatR > 200 && watch.turn.flatL > 100 && watch.paper.ok, { nohands: watch.nohands, ...watch.turn, paper: watch.paper });
    check('OPENING-FRAME: the whole film at most 15 s longer than the rebuilt one (106.4 s; NBPACE-1612: 16.5 s, the notebook read at its own speed)', F0K + CLK <= (/nbpace=old/.test(process.env.QUERY || '') ? 15.0 : 16.5) + 1e-6, { f0: F0K, close: CLK, length: 106.4 + F0K + CLK });
  }
} else check('the classic cut: where and when, then the originals in two lines; no notebook', watch.capsAt.length === 2 && watch.capsAt[0].startsWith('Citadel Island') && !watch.overlaySeen, watch.capsAt);
// (the notebook cut: her walk outside is cut: her steps to the sink and down the hall are left, 6 or 7)
check("OPEN-FILM: every footstep heard is one of Zoé's feet coming down (within 0.1 s)", watch.steps.heard >= (CUT === 'notebook' ? 5 : 10) && watch.steps.offbeat.length === 0, watch.steps);
{ const N = watch.NA, ok = (o, n) => o.n >= n && o.off.length === 0;
  // (OPENING-188: one hold, the first; the lever thrown on as the boom swings, by old 19.4)
  check("NO-AIR: the worker's hand is on the lift's lever (within 3 cm) through both holds, and the lever is thrown under it", ok(N.lever, R188 ? 50 : 120) && Math.abs(N.leverAt[15.2] - N.leverAt[13.6]) > 0.3 && Math.abs(N.leverAt[R188 ? 19.4 : 22] - N.leverAt[15.2]) > 0.3, { lever: N.lever, leverAt: N.leverAt });
  check('NO-AIR: both his hands are on the crate as it comes down to the deck (within 3 cm, never through it), and it comes down with them', ok(N.crate, 50) && N.through <= 0.02 && N.crateY.from - N.crateY.to > 0.2, { crate: N.crate, throughM: N.through, crateY: N.crateY });
  check("NO-AIR: the screwdriver's tip is in the lamp's screw (within 3 cm) while Twinsen mends it, and the screw turns in", ok(N.tool, 300) && Math.abs(N.screw[45.9][0] - N.screw[29.1][0]) > 3 && N.screw[29.1][1] - N.screw[45.9][1] > 3, { tool: N.tool, screw: N.screw });
  check("NO-AIR: Twinsen's other hand is on the lamp's shade", ok(N.shade, 150), N.shade);
  check("NO-AIR: Arthur's left hand is on his boat; his right, once the mast is in, on its deck", ok(N.hull, 250) && ok(N.deck, 200), { hull: N.hull, deck: N.deck });
  check('NO-AIR: the mast is home in its step in his hand before he lets go (within 5 mm), and does not move as he does (it jumped 64 cm)', N.mastSeat != null && N.mastSeat <= 5 && N.mastJump != null && N.mastJump <= 5, { seatMm: N.mastSeat, jumpMm: N.mastJump });
  check('NO-AIR: the screwdriver does not move as it is laid down (it jumped 11 cm)', N.toolJump != null && N.toolJump <= 10, { jumpMm: N.toolJump });
  check("NO-AIR: Zoé's palms are on the soil of the tray's pots (within 3 cm)", ok(N.pots, 200), N.pots);
  check('NO-AIR: standing feet are on the ground (no sole more than 9 cm off it)', N.feet.length === 0, N.feet);
}
await run(0.5);
const full = await endState();
check('played through: control in the house, objective, save, cast placed', good(full), full);
const kids0 = full.sceneKids;

// ---------------------------------------------------------------- 2. skipping
// (the notebook's first page, its middle, the page's picture over the island; the lift, the tap, the well; inside the
//  door's dip, the last shot, the handoff)
// (OPENING-188: the cold open's flicker and its crack, the dawn, the ship coming in, the crate, the drill's match cut to the vein,
//  the tap, the dip after "That's warm.", the title over the island, the handoff)
// (OPENING-FRAME: the cover opening, the page turning, the notebook's dip, just after the cold open comes up; the dawn, the
//  crate, the tap, the title; the last page turning, the cover shutting, the ball after the close)
for (const at of CUT === 'frame' ? [0.9, 8.6, 11.6, 12.05, 32, 50.5, 72, 109, CLAT + 0.7, CLAT + 2.2, CLAT + CLK + 1.5] : CUT === '188' ? [3, 11.8, 20, 27.5, 38.5, 44.7, 60, 82.0, 97, 104.5] : CUT === 'notebook' ? [3, 12, 17.4, N(21), N(50), N(64), N(74.95), N(82.6), N(84.6)] : [3, 21, 50, 64, 77, 85]) {
  await boot('new');
  await runTo(at);
  await holdSkip();
  const s = await endState();
  check(`skip at ${at}s ends in the same state`, good(s) && s.sceneKids === kids0, s);
}
// a short press does not skip
await boot('new');
await runTo(5);
await page.keyboard.down('KeyE'); await run(0.3); await page.keyboard.up('KeyE'); await run(0.5);
check('a short press does not skip', await ev(() => game.state === 'cinematic' && game.cine?.state === 'run'));

// ---------------------------------------------------------------- 3. pause / resume
await runTo(R188 ? 15 + F0K : N(20));
await page.keyboard.press('Escape');
await run(0.1);
const p0 = await ev(() => ({ state: game.state, paused: game.cine?.paused, t: game.cine?.t, screen: !document.querySelector('#pause').classList.contains('hidden') }));
await run(2);
const p1 = await ev(() => game.cine?.t);
check('pause stops the scene clock and shows the pause menu', p0.state === 'pause' && p0.paused && p0.screen && Math.abs(p1 - p0.t) < 1e-6, { p0, p1 });
await page.click('#pause [data-act="resume"]');
await run(1);
const p2 = await ev(() => ({ state: game.state, paused: game.cine?.paused, t: game.cine?.t }));
check('resume continues the scene', p2.state === 'cinematic' && !p2.paused && p2.t > p1 + 0.5, p2);
// lost focus pauses too
await ev(() => window.dispatchEvent(new Event('blur')));
check('losing window focus pauses the scene', await ev(() => game.state === 'pause' && game.cine?.paused));
await page.click('#pause [data-act="resume"]');
await runTo(200); await run(0.5);   // (to the end, however long the cut)
check('...and it still ends cleanly', good(await endState()));

// ---------------------------------------------------------------- 4. continue after the opening
await boot('continue', false);
await run(1.5);
const cont = await endState();
check('continue: no replay, in the house with the objective', cont.state === 'play' && !cont.cine && cont.room === 'house' && cont.objective.startsWith('Check the well') && cont.zoeOut && cont.arthur[0] === 'kneelWork', cont);

// ---------------------------------------------------------------- 5. new game again (from the title, with a save present)
await boot('new', false);
await holdSkip();
const again = await endState();
const dup = await ev(() => ({ zoes: game.npcs.filter((n) => n.def.id === 'zoe').length, lifts: (() => { let n = 0; game.world.root.traverse((o) => { if (o.name === 'cargoLift') n++; }); return n; })() }));
check('a second new game: same end state, nothing duplicated', good(again) && again.sceneKids === kids0 && dup.zoes === 1 && dup.lifts === 1, { again, dup });

// ---------------------------------------------------------------- 6. the first objective is playable
// (OPENING-TUT: the door waits for the ball only; the kitchen tap is there to try, by hand, and is not required)
const tapTry = await ev(() => {
  const G = game, H = G.story.chapters[0].home.parts.house;
  G.step(1.2);
  G.hero.pos.set(H.front.x, 0, H.front.z + 0.25); G.hero.angle = Math.PI; G.step(0.3);
  const prompt = document.querySelector('#prompt')?.textContent;
  G.input.taps.add('KeyE'); for (let i = 0; i < 300 && !G.flags.pr_tap; i++) { G.step(0.05); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  return { prompt, tried: !!G.flags.pr_tap, state: G.state };
});
check('the kitchen tap is there to try by hand (optional): dry, it knocks', tapTry.tried && tapTry.state === 'play', tapTry);
const blocked = await ev(() => {
  const G = game, e = G.room.exits.find((x) => x.to === 'outdoor');
  G.step(1.2); // (doors wait a moment after a room change)
  G.hero.pos.set(e.x, 0, e.z); G.step(0.5);
  const st = G.state;
  for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  return { st, room: G.room?.id, hint: !!G.flags.ballHint, obj: document.querySelector('#pause-objective').textContent };
});
check('without the ball the door holds him, with a hint', blocked.st === 'dialog' && blocked.room === 'house' && blocked.hint && blocked.obj.includes('cupboard'), blocked);
const took = await ev(() => {
  const G = game, s = G.room.searches.find((x) => x.id === 'cupboard');
  G.hero.pos.set(s.x + 0.3, 0, s.z); G.hero.angle = -Math.PI / 2; G.step(0.3);
  G.input.taps.add('KeyE'); G.step(0.1);
  for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  const e = G.room.exits.find((x) => x.to === 'outdoor');
  G.hero.pos.set(e.x, 0, e.z); G.step(2.0);
  return { ball: G.hero.hasBall, room: G.room?.id ?? 'outdoors', obj: document.querySelector('#pause-objective').textContent };
});
check('the cupboard gives the ball and the door lets him out', took.ball && took.room === 'outdoors' && !took.obj.includes('cupboard'), took);

// ---------------------------------------------------------------- 15. SETUP-248: the Quick Setup before the film (no skip)
{
  await page.close();   // (one game page at a time: the memory of the machine)
  const p2 = await browser.newPage({ viewport: { width: 960, height: 540 } });
  if (process.env.SERVE) await serveLocal(p2);
  watchPage(p2);
  const e2 = (f, a) => p2.evaluate(f, a);
  await p2.goto((process.env.GAME_URL || 'http://localhost:8123/') + (CUT === 'classic' ? '?opening=classic' : CUT === 'notebook' ? '?opening=old' : CUT === '188' ? '?opening=188' : ''), { waitUntil: 'load', timeout: +(process.env.GOTO_MS || 180000) });
  await p2.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: +(process.env.BOOT_MS || 240000) });
  await e2(() => { game.testFreeze = true; });
  const due = await e2(() => game.settings.setupDue);
  await p2.click('#title [data-act="new"]', { timeout: 180000 });
  const pre = await e2(() => { for (let i = 0; i < 30; i++) game.step(0.1); return { screen: game.screen, state: game.state, cine: !!game.cine }; });
  check('SETUP-248: a fresh profile without the harness\'s skip: New Game shows the Quick Setup first, no film under it (3 s)', due === 1 && pre.screen === 'setup' && (pre.state === 'title' || pre.state === 'loading') && !pre.cine, { due, pre });
  await p2.click('#setup [data-su="controls"] [data-v="classic"]', { timeout: 60000 });   // (CTRLPICK-2412: no movement is lit beforehand)
  await p2.click('#setup [data-act="su_start"]', { timeout: 60000 });
  await p2.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: +(process.env.BOOT_MS || 240000) }).catch(() => {});
  const post = await e2(() => ({ cine: !!game.cine, run: game.cine?.state, t: +(game.cine?.t ?? -1).toFixed(2), screen: game.screen, state: game.state }));
  check('SETUP-248: Start: the film plays from its start, nothing over it', post.cine && post.run === 'run' && post.t < 2 && post.screen === null && post.state === 'cinematic', post);
  await p2.close();
}

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
