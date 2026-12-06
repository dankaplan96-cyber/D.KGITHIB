// PX-613C (docs/lba-maturity/PX-AUDIT-612.md #3, #9, #10, #13, #14): the guard for five audit findings, each fixed behind
// its own switch (src/game/px613c.js; #13's in src/engine/camera.js). Every case loads a campaign fixture
// (tests/fixtures/campaign) by Continue, as a player does, then steps the game.
//   #9   Continue at Zeelich Spaceport (base-05 chapter 3, base-12 chapter 9): the chase camera's first frame stands well
//        back of him (it was 1.3 m behind and 4.3 m over his head), and no one stands in the line from the lens to him.
//   #13  Doran at the harbour (base-04, chapter 2): in no talk shot does the lamp pole stand in the middle half of the gap
//        between the two heads on screen (it may stand behind one of them, or by one at the gap's edge).
//   #14  The lane's pump room (base-03, chapter 2): the lower half of the picture is lit (the dark share of its room
//        pixels); five lamps, none casting a shadow, within Balanced's pool of six.
//   #3   The crystal galleries (base-14-gal, chapter 15): his chest and head seen from the camera on every stepping stone
//        and on the chasm floor behind the pillars; from the top of the ledge stair a walk west or south-west keeps
//        him up on the shelf; the bot's climb from the chasm floor ends on the shelf.
//   #10  The wind-pump's Listen (base-06, chapter 4): three listens give three lines; while he listens the camera beat
//        frames the three gears, and the play camera is back once the line is done.
// OLD=1 opens with every switch at `=old` and checks that each finding reproduces (the before). Captures:
// captures/px613c/<case>-<old|new>.png. ONLY=3,9,... runs some. SERVE=1 / GAME_URL as the other tests.
// Automated runtime only (SwiftShader): framing and light are measured from the renderer, not judged by eye.
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign'), CAP = path.join(HERE, '../captures/px613c');
const OLD = !!process.env.OLD, TAG = OLD ? 'old' : 'new';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, run = (id) => !ONLY || ONLY.includes(String(id));
const SW = ['gallery613c', 'cont613c', 'listen613c', 'pumpfill613c', 'talksplit613c'].map((s) => `${s}=old`).join('&');
const { check, checkVisual, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
const ev = (f, a) => page.evaluate(f, a);
const cap = async (name) => { await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(CAP, `${name}-${TAG}.png`) }); };
let opened = null;
async function boot(query) {
  if (opened === query) return;
  await open(page, query + (OLD ? (query ? '&' : '?') + SW : ''));
  opened = query;
}
// Continue from a fixture; settle: answer any line that greets the load
async function load(name, { settle = true } = {}) {
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(name));
  return ev(async (settle) => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) {
      await new Promise((r) => setTimeout(r, 100));
      if (settle && G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE');
    }
    G.testFreeze = true;
    return { state: G.state, room: G.room?.id ?? 'outdoor', ch: G.flags.chapterKey };
  }, settle);
}

// ---------------------------------------------------------------- #9 Continue at Zeelich Spaceport
if (run(9)) {
  await boot('?nocine');
  for (const [name, ch] of [['base-05', 3], ['base-12', 9]]) {
    const L = await load(name, { settle: false });
    const r = await ev(() => {
      const G = game, c = G.camera.position, h = G.hero.pos;
      const inLine = () => (G.npcs || []).filter((n) => n.present && n.pos && n.rig?.root?.visible).map((n) => {
        const dx = h.x - c.x, dz = h.z - c.z, L2 = dx * dx + dz * dz || 1, t = ((n.pos.x - c.x) * dx + (n.pos.z - c.z) * dz) / L2;
        return t > 0.05 && t < 0.98 ? Math.hypot(n.pos.x - (c.x + dx * t), n.pos.z - (c.z + dz * t)) - (n.bodyR ?? n.radius ?? 0.4) : 9;
      }).reduce((a, b) => Math.min(a, b), 9);
      const at = () => ({ d: +Math.hypot(c.x - h.x, c.z - h.z).toFixed(2), up: +(c.y - h.y).toFixed(2), clear: +inLine().toFixed(2) });
      const r0 = at(); G.step(0.05); const r1 = at(); G.step(1.0); const r2 = at();
      return { mode: G.camRig.mode, a: +G.hero.angle.toFixed(2), r0, r1, r2 };
    });
    await cap(`9-continue-ch${ch}`);
    if (OLD) check(`old: ch${ch} Continue at the spaceport starts the camera pressed over his head (the finding)`, r.r0.d < 2.5, { L, r });
    else check(`#9 ch${ch} Continue at the spaceport: the camera's first frames stand back of him, no one in the line`, r.mode !== 'follow' || (r.r0.d > 5 && r.r1.d > 5 && r.r0.clear > 0.3 && r.r1.clear > 0.3), { L, r });
  }
}

// ---------------------------------------------------------------- #13 Doran's two-shot at the harbour
if (run(13)) {
  await boot('?nocine');
  const L = await load('base-04');
  const r0 = await ev(() => {
    const G = game, n = P.npc('doran');
    if (!n || !n.present) return { absent: true };
    G.flags.c1_radio = true; G.flags.c1_ship = false;
    const ready = () => { const tg = P.target(); return tg?.kind === 'npc' && tg.id === 'doran' && Math.hypot(G.hero.pos.x - n.pos.x, G.hero.pos.z - n.pos.z) < 2.2; };
    P.go(n.pos.x, n.pos.z, { tol: 1.6, stopWhen: ready }); P.face(n.pos.x, n.pos.z);
    P.tap('KeyE', 0.05); for (let i = 0; i < 50; i++) G.step(1 / 30);
    return { st: G.state };
  });
  const lines = [];
  for (let i = 0; i < 10 && r0.st === 'dialog'; i++) {
    const s = await ev(() => {
      const G = game, rig = G.camRig, S = rig.tk, n = P.npc('doran'), h = G.hero;
      if (G.state !== 'dialog' || !S?.shot) return null;
      const fi = rig.faceOf(n.pos), oi = [rig.faceOf(h.pos)];
      // where each thin pole stands on screen in the gap between the two heads, as the camera shows it: u 0 at one
      // head, 1 at the other; `mid` = 1 - 2|u - 0.5| (1: dead between them, 0: at a head; off the gap: 0)
      const cam = G.camera; cam.updateMatrixWorld();
      const V = cam.position.constructor, scr = (x, y, z) => new V(x, y, z).project(cam);
      const a = scr(fi.x, fi.y, fi.z), c = scr(oi[0].x, oi[0].y, oi[0].z), x0 = Math.min(a.x, c.x), x1 = Math.max(a.x, c.x);
      let mid = 0;
      for (const pl of rig._splitPoles(fi, oi)) {
        const q = scr(pl.x, (fi.y + oi[0].y) / 2, pl.z);
        if (q.z > 1 || x1 - x0 < 1e-3) continue;
        const u = (q.x - x0) / (x1 - x0);
        if (u > 0 && u < 1) mid = Math.max(mid, 1 - 2 * Math.abs(u - 0.5));
      }
      return { who: G.speaker === h ? 'hero' : G.speaker?.def?.id, mid: +mid.toFixed(2), split: rig._splitBy(S.shot.pos, S.shot.look, fi, oi, rig._splitPoles(fi, oi)), cam: [cam.position.x, cam.position.z].map((v) => +v.toFixed(1)) };
    });
    if (!s) break;
    lines.push(s);
    if (i === 0) await cap('13-doran-harbour');
    if (process.env.DEBUG) { await ev(() => game.renderer.render()); await page.screenshot({ path: `${process.env.DEBUG}/t13-${TAG}-${i}.png` }); }
    await ev(() => { const G = game; G.input.taps.add('KeyE'); G.step(1 / 30); for (let k = 0; k < 75; k++) G.step(1 / 30); });
  }
  const worst = Math.max(0, ...lines.map((l) => l.mid));
  if (OLD) check('old: a talk shot with Doran has the lamp pole in the middle between the two heads (the finding)', worst >= 0.5, { L, lines });
  else checkVisual('#13 Doran at the harbour: in no talk shot does the pole stand in the middle half of the gap between the two heads', lines.length >= 2 && worst < 0.5, { L, lines });
}

// ---------------------------------------------------------------- #14 the pump room's lower half
if (run(14)) {
  await boot('?nocine');
  const L = await load('base-03');
  const r = await ev(() => {
    const G = game; G.enterRoom('pumproom', null, true); G.step(0.5); P.settle(); G.step(0.5);
    const R = G.room, gl = G.renderer.renderer.getContext();
    G.renderer.render();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    // the lower half of the picture (readPixels rows run bottom-up): of its room pixels (not the black outside, < 4),
    // the share darker than 20, and their mean
    let room = 0, dark = 0, sum = 0;
    for (let y = 0; y < h / 2; y += 2) for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4, l = 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2];
      if (l < 4) continue; room++; sum += l; if (l < 20) dark++;
    }
    const lights = R.lights || [];
    return { room: R.id, dark: +(dark / Math.max(1, room)).toFixed(3), mean: +(sum / Math.max(1, room)).toFixed(1), lamps: lights.length, shadows: lights.filter((l) => l.castShadow).length, q: G.settings?.quality };
  });
  await cap('14-pumproom');
  if (OLD) check('old: the pump room\'s lower half is mostly near-black (the finding)', r.room === 'pumproom' && r.dark > 0.6, { L, r });
  else {
    checkVisual('#14 the pump room\'s lower half is lit: under 58 % of its room pixels near-black (it was over 60 %)', r.room === 'pumproom' && r.dark < 0.58, { L, r });
    check('#14 the pump room: at most six lamps (Balanced\'s pool), none casting a shadow', r.lamps <= 6 && r.shadows === 0, r);
  }
}

// ---------------------------------------------------------------- #3 the crystal galleries
if (run(3)) {
  await boot('?nocine');
  const L = await load('base-14-gal');
  await ev(async () => {
    const THREE = await import('three');
    const G = game, R = G.room;
    window.__o = R.stones.sets.flat()[2].c;   // (the middle stone: the gallery's local 0, 0)
    // seen: rays from the lens to his head, chest and hips; the first opaque thing hit, not of his rig, or 'clear'
    window.__seen = () => {
      const h = G.hero, cam = G.camera; cam.updateMatrixWorld();
      const mine = new Set(); h.rig.root.traverse((o) => mine.add(o));
      const ray = new THREE.Raycaster(); ray.camera = cam;
      return [1.5, 1.1, 0.6].map((dy) => {
        const p = new THREE.Vector3(h.pos.x, h.pos.y + dy, h.pos.z), d = p.clone().sub(cam.position), L = d.length();
        ray.set(cam.position, d.normalize()); ray.far = L - 0.25;
        const m = (o) => (Array.isArray(o.material) ? o.material[0] : o.material);
        const hit = ray.intersectObjects([G.room.group], true).find((x) => x.object.visible && !mine.has(x.object) && !x.object.isSprite && !x.object.isPoints && m(x.object)?.opacity > 0.5 && x.object.layers.test(cam.layers));
        return hit ? `${hit.object.name || 'mesh'}@${hit.distance.toFixed(1)}` : 'clear';
      });
    };
    window.__put = (x, y, z) => { const h = G.hero; h.pos.set(__o.x + x, y, __o.z + z); h.vy = 0; h.onGround = true; h.vel.set(0, 0); G.step(1.0); };
  });
  // the top of the ledge stair: a walk west, west-south-west, south-west, toward the shelf's corner (held 2 s; north-west
  // is back down the stair)
  // (the gallery's mites sent over to the far shelf first, where the chasm keeps them: a bite's knock-back is not the stair)
  await ev(() => { for (const e of game.enemies || []) if (/^c3mite/.test(e.id ?? '') && e.pos) { e.pos.set(__o.x + 11, 3, __o.z + (e.pos.z - __o.z)); e.home?.set?.(e.pos.x, e.pos.y, e.pos.z); } game.step(0.2); });
  const walks = [];
  for (const [a, x, z] of [[-Math.PI / 2, -4.35, 4.98], [-Math.PI * 0.7, -4.35, 4.98], [-Math.PI * 0.75, -4.0, 4.75], [-Math.PI * 0.8, -3.9, 4.75]]) {
    walks.push(await ev(([a, x, z]) => {
      const G = game, h = G.hero; __put(x, 2.98, z); h.angle = a; G.step(0.1);
      // (held to the heading each step: nothing but the walk turns him)
      let low = 9; G.input.keys.add('ArrowUp'); for (let i = 0; i < 30; i++) { h.angle = a; G.step(1 / 15); low = Math.min(low, h.pos.y); } G.input.keys.delete('ArrowUp'); G.step(0.3);
      return { a: +a.toFixed(2), from: [x, z], foes: (G.enemies || []).filter((e) => e.alive !== false && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 4).length, low: +low.toFixed(2), end: [+(h.pos.x - __o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - __o.z).toFixed(2)] };
    }, [a, x, z]));
  }
  // the bot's climb: from the chasm floor up the treads, then toward the shelf's corner
  const climb = await ev(() => {
    const G = game, h = G.hero; __put(0, -0.3, 6);
    const ys = [];
    for (let i = 1; i <= 7; i++) { P.go(__o.x - 4.35, __o.z + 9.3 - (i - 1) * 0.72, { tol: 0.35, maxT: 20 }); ys.push(+h.pos.y.toFixed(2)); }
    P.go(__o.x - 6.2, __o.z + 4.6, { tol: 0.5 });
    return { ys, end: [+(h.pos.x - __o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - __o.z).toFixed(2)], trace: P.trace.slice(-6) };
  });
  // (the stepping stones up, all three sets)
  await ev(() => { const R = game.room; R.stones.raise(0, true); R.stones.raise(1, true); R.stones.raise(2, true); game.step(0.5); });
  // the chasm floor between the first stone (up) and the landing: walked out of, east, as a player would (no pocket)
  const pocket = await ev(() => {
    const G = game, h = G.hero; __put(-4.6, -0.3, 3.85); h.angle = Math.PI / 2; G.step(0.1);
    G.input.keys.add('ArrowUp'); for (let i = 0; i < 45; i++) G.step(1 / 15); G.input.keys.delete('ArrowUp'); G.step(0.3);
    return { end: [+(h.pos.x - __o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - __o.z).toFixed(2)] };
  });
  // every stepping stone, up
  const stones = await ev(() => game.room.colliders.filter((c) => c.type === 'cyl' && c.enabled && Math.abs(c.top - 2.98) < 0.1 && c.r > 0.8 && c.r < 0.9).map((c) => [+(c.x - __o.x).toFixed(2), +(c.z - __o.z).toFixed(2), c.top]));
  const onStones = [];
  for (const [x, z, top] of stones) onStones.push(await ev(([x, z, top]) => { __put(x, top, z);
    // (the third pillar's own STUCK-251c rule: glass while he is up on the stones behind it from the camera)
    const G = game, h = G.hero.pos, P2 = G.room.pillars[2];
    return { at: [x, z], seen: __seen(), diag: (P2.x + P2.z) - (h.x + h.z) > Math.SQRT2 && h.y > 1.5, fade2: +P2.fade.toFixed(2) }; }, [x, z, top]));
  // the chasm floor behind the pillars (the audit's spot behind the middle pillar first)
  const floor = [];
  for (const [x, z] of [[0.3, -8.8], [-1.5, -5.5], [1.5, -8.0]]) {
    floor.push(await ev(([x, z]) => { __put(x, -0.3, z); return { at: [x, z], seen: __seen(), fade: game.room.pillars.map((p) => +(p.fade ?? 1).toFixed(2)) }; }, [x, z]));
    if (x === 0.3) {
      await cap('3-gallery-chasm-floor');
      floor[0].calls = await ev(() => { const G = game; G.renderer.render(); return G.renderer.renderer.info.render.calls; });   // (draw calls of that frame, reported)
    }
  }
  const clear = (s) => s.seen.filter((v) => v === 'clear').length >= 2;
  await ev(() => { __put(-4.5, 2.98, 4.8); game.hero.angle = 0.6; game.step(0.5); });
  await cap('3-gallery-stair-top');
  if (OLD) {
    check('old: on the chasm floor behind the middle pillar he is hidden from the camera (the finding)', !clear(floor[0]), floor[0]);
    check('old: a step off the top tread toward the shelf\'s corner drops him back into the chasm (the finding)', walks.some((w) => w.low < 2), walks);
  } else {
    checkVisual('#3 he is seen from the camera on every stepping stone', stones.length >= 9 && onStones.every(clear), { n: stones.length, onStones });
    checkVisual('#3 he is seen from the camera on the chasm floor behind the pillars', floor.every(clear), floor);
    checkVisual('#3 the third pillar is glass while he stands on a stone behind it (STUCK-251c kept)', onStones.filter((o) => o.diag).length > 0 && onStones.every((o) => !o.diag || o.fade2 < 0.5), onStones.map((o) => [o.at, o.diag, o.fade2]));
    check('#3 off the top of the ledge stair west or south-west, toward the shelf\'s corner, he stays up on the shelf', walks.every((w) => w.low > 2.8), walks);
    check('#3 the climb from the chasm floor ends up on the start shelf', Math.abs(climb.end[1] - 2.98) < 0.3, climb);
    check('#3 the chasm floor between the first stone, up, and the landing is open: he walks out east', pocket.end[0] > -2, pocket);
  }
}

// ---------------------------------------------------------------- #10 the wind-pump's Listen
if (run(10)) {
  await boot('');
  const L = await load('base-06');
  const pre = await ev(() => {
    const G = game, f = G.flags, D = G.regions.built('desert'), pu = D?.pump;
    if (!pu) return { noPump: true };
    f.c4_started = true; if (pu.state !== 'jammed') pu.setState('jammed');
    G.revealForce = true;   // (camera beats are off under the tests' fixed stepping unless asked for)
    P.go(pu.x - 3.0, pu.z + 0.5, { tol: 0.6 });
    return { target: P.target()?.kind };
  });
  const heard = [];
  for (let n = 0; n < 3 && pre.target === 'c4listen'; n++) {
    const r = await ev(() => {
      const G = game, cam = G.camera; P.tap('KeyE', 0.05); for (let i = 0; i < 30; i++) G.step(1 / 30);
      cam.updateMatrixWorld();
      const gears = G.regions.built('desert').pump.gears.map((g) => { const v = new cam.position.constructor(g.x, g.y, g.z).project(cam); return [+v.x.toFixed(2), +v.y.toFixed(2), v.z < 1]; });
      return { st: G.state, line: (document.querySelector('#dialog, .dialog')?.textContent || '').slice(0, 80), beat: !!G.reveal?.on, gears, cam: cam.position.toArray().map((v) => +v.toFixed(1)) };
    });
    heard.push(r);
    if (n === 0) await cap('10-wind-pump-listen');
    await ev(() => { const G = game; for (let k = 0; k < 6 && G.state === 'dialog'; k++) { G.input.taps.add('KeyE'); G.step(1 / 30); for (let i = 0; i < 20; i++) G.step(1 / 30); } for (let i = 0; i < 75; i++) G.step(1 / 30); });
  }
  const after = await ev(() => ({ st: game.state, beat: !!game.reveal?.on, mode: game.camRig.mode }));
  const kinds = new Set(heard.map((h) => h.line));
  if (OLD) check('old: every listen says the same line, with no shot of the gears (the finding)', heard.length === 3 && kinds.size === 1 && heard.every((h) => !h.beat), { L, heard });
  else {
    check('#10 three listens at the wind-pump give three different lines', heard.length === 3 && kinds.size === 3, { L, heard: heard.map((h) => h.line) });
    checkVisual('#10 while he listens the camera frames all three gears', heard.length === 3 && heard.every((h) => h.beat && h.gears.every(([x, y, f]) => f && Math.abs(x) < 0.85 && y > -0.3 && y < 0.9)), heard.map((h) => ({ gears: h.gears, cam: h.cam })));
    check('#10 after the line the play camera is back and he is in play', after.st === 'play' && !after.beat, after);
  }
}

await browser.close();
process.exit(done() ? 1 : 0);
