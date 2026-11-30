// WORLD-SENSE (P229 + P233, the user 30.11: "there are also signs Twinsen walks through"; "many things stand one on
// another; Chez Luc's jukebox on Citadel: is it working? if so, let me pick songs there; and it stands in the middle of
// the room instead of against the wall; in general things should stand in logical places").
// One boot, every area and room built (as tests/place-scan.mjs: tests/lib/placerec.js records each placed piece and
// each drawn part, placecollect.js / placeout.js gather them per area with their maker's name):
//   1. signs     every piece named as a sign (sign, signpost, notice board, placard, plaque, poster, timetable, a
//                stop's post, the departures board ...), in every area: each of its drawn parts from the ankle to the
//                head (0.15 … 1.75 m over the ground under it) must be blocked: every corner of such a part within
//                0.2 m of a collider that stops Twinsen there (top over his step, its bottom under his head). Twinsen's
//                body is 0.45 m round for the physics and narrower to the eye, so a part that close to a collider
//                cannot show inside him. A sign's own collider (signs.js signCol: thin, see-through for the camera,
//                never stood on) must be see-through and not a step. The census is printed per area and per maker
//                (SIGN lines; CENSUS=1 prints every sign).
//   2. stacked   a standing piece whose lowest part rests on another piece that is not furniture made to carry things
//                (a table, counter, shelf, crate stack, pallet ...): printed (STACK lines), judged by the eye
//   3. jukebox   Chez Luc's jukebox (tavern.js): its back within 0.2 m of a full-height wall, facing into the room;
//                E at its front by the keyboard opens the pick of tunes (the shop panel's list), a pick plays it in
//                the room (audio.mood), leaving by the street door or the cellar door brings the house music back
//                (headless: the mood is read, nothing is listened to); Kip's stop is in front of it
//   4. walk-by   a sample of signs walked at by the keyboard (Classic: Up walks where he faces): he stops before the
//                sign, his middle at least 0.3 m short of every part he walks at
// QUERY='&worldsense=old': the build as before (signcol.js WS_OLD). SHOTS=<dir>: game-camera pictures of the tavern and of the sampled signs (before/after sheets). DUMP=<file>: the raw
// collection (tests/lib/placejudge.mjs reads it). ONLY=a,b limits the areas (the jukebox needs 'tavern').
// Run: SERVE=1 node tests/world-sense.mjs   (~5 min quiet). Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { pieces, nameOf } from './lib/placejudge.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// what a sign is called by its maker (placejudge nameOf / placeout makerOf)
// (a Kit piece drawn by an arrow function, 'custom': its source says it, a plaque on a stand, a sign plate on a post)
const SIGN = /sign|notice|placard|plaque|poster|timetable|departure|^board|Board$|board-|warn|stopPost|CartStops|milestone|waymark/i;
const NOT_SIGN = /cupboard|sideboard|keyboard|boardwalk|floorboard|clipboard|signal|^design|assign|^boards$|surfboard|skateboard|dashboard|ironingBoard|boarding|toolBoard|chalkboard|blackboard/i;
const isSign = (n) => SIGN.test(n) && !NOT_SIGN.test(n);
// measured and left (each with its reason): [area, name RegExp, near [x, z] world | null, radius, why]
const KNOWN = [];
const known = (s) => KNOWN.find(([a, n, near, r]) => (a === '*' || a === s.area) && n.test(s.name) && (!near || Math.hypot(s.mid[0] - near[0], s.mid[1] - near[1]) < r));

const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
// (three's module hands itself to the recorder as it loads; read from this checkout, so SERVE=1 needs no server)
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.QUERY || ''));   // (QUERY='&worldsense=old': as before the fixes, for the before counts and pictures)
await menu(page, 'new');
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });

const data = await page.evaluate(async (ONLY) => {
  const G = game; await PLACE.init();
  window.__IH = (await import('./src/game/ihomes.js')).IH;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
  const D = PLACE.collect(ids);
  const outIds = ids.filter((id) => D[id]?.outdoor);
  const O = await PLACE.collectOut(outIds);
  for (const id of outIds) D[id].out = O[id];
  return D;
}, ONLY);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));

// ------------------------------------------------------------------ 1. the sign census
const cands = [];
for (const [area, A] of Object.entries(data)) {
  const { list } = pieces(A);
  for (const P of list) if (isSign(P.name) || P.name === 'custom' && /noticeBoard|plaqueTex|signPlate|signMat|hangingSign/.test(P.f.src)) cands.push({ area, name: P.name, maker: (P.f.src || '').slice(0, 80), mid: P.mid, g: P.f.g, parts: P.parts.map((p) => [p[0], p[1], p[2]]) });
  for (const P of A.out?.pieces || []) {
    const name = P.name || P.maker || '';
    if (!isSign(name)) continue;
    const gs = (Array.isArray(P.g) ? P.g : [P.g]).filter(Number.isFinite);
    const site = (P.site || '').split(' < ').find((s) => !/placerec|three|placeout/.test(s)) || '';
    cands.push({ area, name, maker: site.slice(0, 80), mid: P.mid, g: gs.length ? Math.min(...gs) : null, parts: P.parts.map((p) => [p[0], p[1], p[2]]) });
  }
}
const census = await page.evaluate((cands) => {
  const PH = game.physics, STEP = 0.55, LOW = 0.12, HEAD = 1.75;   // (HEAD: signcol.js SIGN_HEAD; physics' body is 1.7 m)
  const blocks = (c, g) => c.enabled !== false && c.bottom < g + 1.7 && (c.block ? c.top > g + LOW + 0.1 : c.top > g + STEP + 0.05) && c.top < g + 40;
  return cands.map((s) => {
    const g = Number.isFinite(s.g) ? s.g : Math.min(...s.parts.map((p) => p[1]));
    const low = s.parts.filter((p) => p[1] < g + HEAD && p[2] > g + 0.15);
    let worst = 0, at = null; const own = new Set();
    for (const [h] of low) {
      const pts = [...h]; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
      for (const [x, z] of pts) {
        let best = 9;
        for (const c of PH.near(x, z)) {
          if (!blocks(c, g)) continue;
          if (PH._inside(c, x, z, 0)) { best = 0; own.add(c); break; }
          for (let d = 0.05; d < Math.min(best, 1.0); d += 0.05) if (PH._inside(c, x, z, d)) { best = +d.toFixed(2); if (d <= 0.2) own.add(c); break; }
        }
        if (best > worst) { worst = best; at = [x, z]; }
      }
    }
    const cols = [...own].map((c) => ({ t: c.type, st: !!c.seeThrough, ns: !!c.noStand, blk: !!c.block, top: +(c.top - g).toFixed(2), sign: !!c.sign }));
    return { ...s, parts: undefined, nlow: low.length, worst: +worst.toFixed(2), at, cols };
  });
}, cands);
const fam = {};
let standing = 0, covered = 0;
const open_ = [];
for (const s of census) {
  const key = s.area + ' ' + s.name;
  const F = (fam[key] ||= { n: 0, high: 0, ok: 0, open: 0 });
  F.n++;
  if (!s.nlow) { F.high++; continue; }
  standing++;
  if (s.worst <= 0.2) { F.ok++; covered++; } else { F.open++; if (!known(s)) open_.push(s); }
  if (process.env.CENSUS) console.log(`SIGN ${s.area} ${s.name} at ${s.mid.map((v) => v.toFixed(1))} ${s.worst <= 0.2 ? 'blocked' : 'OPEN ' + s.worst + ' m at ' + s.at?.map((v) => v.toFixed(2))} cols ${JSON.stringify(s.cols)} — ${s.maker}`);
}
for (const [k, F] of Object.entries(fam)) console.log(`SIGNS ${k}: ${F.n} (${F.high} over his head or off the ground, ${F.ok} blocked, ${F.open} open)`);
console.log(`SIGNS total ${census.length} sign pieces; ${standing} reach from his ankle to his head; ${covered} blocked, ${standing - covered} open (${open_.length} not on KNOWN)`);
for (const s of open_) console.log(`  OPEN ${s.area} ${s.name} at ${s.mid.map((v) => v.toFixed(2))}: a part ${s.worst} m from any collider at ${s.at?.map((v) => v.toFixed(2))} — ${s.maker}`);
check(`the sign census found signs in the areas (${census.length})`, census.length >= (ONLY ? 1 : 40), census.length);
check(`every sign from his ankle to his head is blocked by a collider (${standing - covered} open)`, open_.length === 0, open_.slice(0, 15).map((s) => `${s.area} ${s.name} ${s.mid.map((v) => v.toFixed(1))} ${s.worst} m`));
const ownCols = census.flatMap((s) => s.cols.filter((c) => c.sign));
check(`every sign's own collider is see-through for the camera and never a step (${ownCols.length})`, ownCols.every((c) => c.st && (c.ns || c.blk)), ownCols.filter((c) => !(c.st && (c.ns || c.blk))).slice(0, 5));

// ------------------------------------------------------------------ 2. stacked pieces (printed, judged by the eye)
const CARRY = /table|desk|counter|bench|shelf|shelves|rack|crate|crates|pallet|cart|barrow|stall|chest|trunk|dresser|cabinet|cupboard|sideboard|bar|stand|plinth|pedestal|slab|board|tray|altar|workbench|lectern|box|boxes|barrel|barrels|cask|bed|cot|sofa|stool|chair|windowsill|sill|ledge|mantel|stove|pots?$|planter/i;
let stacks = 0;
for (const [area, A] of Object.entries(data)) {
  if (A.outdoor) continue;
  const { list } = pieces(A);
  for (const P of list) {
    if (P.y0 < 0.05 || P.y1 - P.y0 < 0.2) continue;
    const under = list.filter((Q) => Q !== P && Q.y1 <= P.y0 + 0.03 && Q.y1 >= P.y0 - 0.06 && Q.hull.length >= 3 && P.hull.some(([x, z]) => Q.hull.length && Math.min(...Q.hull.map((q) => Math.hypot(q[0] - x, q[1] - z))) < 2));
    const on = under.find((Q) => { const cx = P.mid[0], cz = P.mid[1]; let s = 0; const h = Q.hull; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; const c = (b[0] - a[0]) * (cz - a[1]) - (b[1] - a[1]) * (cx - a[0]); if (Math.abs(c) < 1e-12) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; });
    if (on && !CARRY.test(on.name)) { stacks++; console.log(`STACK ${area} ${P.name}#${P.f.i} on ${on.name}#${on.f.i} at ${P.mid.map((v) => (v - (v === P.mid[0] ? A.c[0] : A.c[1])).toFixed(2))}`); }
  }
}
console.log(`STACKS ${stacks} pieces standing on a piece not made to carry things`);

// ------------------------------------------------------------------ 3. the jukebox
if (!ONLY || ONLY.includes('tavern')) {
  if (SHOTS) {   // (the game camera from the door's side of the room: the corner by the gallery's face and the stair's foot)
    await page.evaluate(() => { const G = game; G.regions.ensure('tavern', 'test'); const c = G.rooms.tavern.center; PLACE.stage('tavern', [c.x + 3.5, c.z - 2.5], [c.x + 1.0, c.z + 2.0]); });
    await page.screenshot({ path: path.join(SHOTS, 'tavern-game.jpg'), type: 'jpeg', quality: 80 });
  }
  const J = await page.evaluate(async () => {
    const G = game, h = G.hero, PH = G.physics;
    G.regions.ensure('tavern', 'test');
    const R = G.rooms.tavern, J = R?.jukebox, out = { has: !!J, steps: [] };
    if (!J) return out;
    // its back to a full-height wall collider (≥ 2.5 m tall, not see-through) within 0.2 m behind it
    const bx = J.x - Math.sin(J.a) * (J.hd + 0.2), bz = J.z - Math.cos(J.a) * (J.hd + 0.2);
    out.back = PH.near(bx, bz).some((c) => c.enabled !== false && !c.seeThrough && c.top >= 2.5 && PH._inside(c, bx, bz, 0.02));
    out.at = [+(J.x - R.center.x).toFixed(2), +(J.z - R.center.z).toFixed(2), +J.a.toFixed(2)];
    const kip = G.npcs.find((n) => n.def.id === 'kip');
    // in by the room's own door (instant), then up to its front by the keyboard: Up walks where he faces (Classic)
    G.enterRoom('tavern', null, true); P.settle();   // (not quiet: the room's own music, as a player comes in)
    const mood0 = G.audio.mood;
    const sx = J.front.x + Math.sin(J.a) * 1.4, sz = J.front.z + Math.cos(J.a) * 1.4;
    h.pos.set(sx, PH.groundAt(sx, sz, 1), sz); h.vy = 0; h.onGround = true; h.vel?.set(0, 0); h.angle = J.a + Math.PI;
    G.step(0.1);
    let tg = null;
    for (let i = 0; i < 40; i++) { tg = G.findInteractable(); if (tg?.kind === 'jukebox') break; P.holdFor(['ArrowUp'], 1 / 15); }
    out.prompt = tg?.label || null; out.promptText = document.querySelector('#prompt')?.textContent || '';
    out.reach = +Math.hypot(h.pos.x - J.x, h.pos.z - J.z).toFixed(2);
    P.tap('KeyE', 0.1);
    out.state1 = G.state;
    out.items = [...document.querySelectorAll('#shop .item span')].map((e) => e.textContent);
    // the second tune (Market Day): down once, E
    P.tap('ArrowDown', 0.05); P.tap('KeyE', 0.2);
    out.state2 = G.state; out.mood1 = G.audio.mood; out.musicBase = G.audio.music?.state?.().base ?? null;
    // out by the cellar's arched door and back up: the house music; a tune again, then out by the street door and in
    const cellar = R.exits.find((e) => e.room === 'tavcellar'), street = R.exits.find((e) => !e.room);
    const kp = kip?.present ? [+(kip.pos.x - J.x).toFixed(2), +(kip.pos.z - J.z).toFixed(2)] : null; out.kip = kp;
    out.thr = [JSON.stringify(P.through(cellar.x, cellar.z)).slice(0, 200)]; P.settle(); out.steps.push(['cellar', G.room?.id, G.audio.mood]);
    P.enter('tavern'); P.settle(); out.steps.push(['back up', G.room?.id, G.audio.mood]);
    const sx2 = J.front.x + Math.sin(J.a) * 0.4, sz2 = J.front.z + Math.cos(J.a) * 0.4;
    h.pos.set(sx2, PH.groundAt(sx2, sz2, 1), sz2); h.angle = J.a + Math.PI; G.step(0.1);
    P.tap('KeyE', 0.1); out.state3 = G.state;
    P.tap('ArrowDown', 0.05); P.tap('ArrowDown', 0.05); P.tap('KeyE', 0.2); out.mood2 = G.audio.mood;
    out.thr.push(JSON.stringify(P.through(street.x, street.z)).slice(0, 200)); P.settle(); out.steps.push(['street', G.room?.id ?? 'citadel', G.audio.mood]);
    P.enter('tavern'); P.settle(); out.steps.push(['in again', G.room?.id, G.audio.mood]);
    // "Let it rest": the house music
    h.pos.set(sx2, PH.groundAt(sx2, sz2, 1), sz2); h.angle = J.a + Math.PI; G.step(0.1);
    P.tap('KeyE', 0.1); P.tap('KeyE', 0.2); out.mood3 = G.audio.mood;   // (the first tune)
    P.tap('KeyE', 0.1); for (let i = 0; i < 3; i++) P.tap('ArrowDown', 0.05); P.tap('KeyE', 0.2); out.mood4 = G.audio.mood;   // (Let it rest)
    out.mood0 = mood0; out.state = G.state;
    return out;
  });
  console.log('JUKEBOX ' + JSON.stringify(J));
  check('the jukebox is known to the room (tavern.js R.jukebox)', J.has, J);
  check('the jukebox stands with its back against a full-height wall', !!J.back, J.at);
  check('at its front the prompt is the jukebox\'s ("Pick a Tune")', J.prompt === 'p_juke', [J.prompt, J.promptText, J.reach]);
  check('E opens the pick: its three tunes and "Let it rest"', J.state1 === 'shop' && J.items?.join('|') === 'Citadel Village|Market Day|Sea Wind|Let it rest', [J.state1, J.items]);
  check('a pick plays it in the tavern (Market Day; automated: the mood is read, nothing listened to)', J.state2 === 'play' && J.mood1 === 'jukebox_market', [J.state2, J.mood1, J.musicBase]);
  const st = Object.fromEntries((J.steps || []).map((x) => [x[0], x]));
  check('down to the cellar the cellar\'s music plays, back up the house music', st.cellar?.[1] === 'tavcellar' && !/^jukebox/.test(st.cellar?.[2]) && st['back up']?.[1] === 'tavern' && st['back up']?.[2] === J.mood0, J.steps);
  check('another pick (Sea Wind), out by the street door: the street\'s music; in again the house music', J.mood2 === 'jukebox_seawind' && st.street?.[1] === 'citadel' && !/^jukebox/.test(st.street?.[2]) && st['in again']?.[2] === J.mood0, [J.mood2, J.steps]);
  check('"Let it rest" brings the house music back', J.mood3 === 'jukebox_village' && J.mood4 === J.mood0 && J.state === 'play', [J.mood3, J.mood4, J.state]);
  // the picked piece plays, and plays again when it ends (Market Day has an ending, not a loop: music.js's one-piece list
  // indoors goes round once more). Real time: the track is fetched and decoded; headless, nothing is listened to
  const hasCtx = await page.evaluate(() => { const G = game; G.audio.setMood('jukebox_market'); return !!G.audio.ctx; });
  const voice = (fresh) => page.waitForFunction((fresh) => { const st = game.audio.music?.state?.(); return st?.voices?.some((v) => v.track === 'village_b' && !v.stopping && (!fresh || v.pos < 8)); }, fresh, { timeout: 90000, polling: 500 }).then(() => true, () => false);
  const v1 = hasCtx && await voice(false);
  const v2 = v1 && await page.evaluate(() => game.audio.music.finishPiece()) && await page.waitForTimeout(7000).then(() => voice(true));
  const vs = await page.evaluate(() => game.audio.music?.state?.().voices || null);
  check('the picked piece plays, and from its first bar again when it ends (music.state voices; not listened to)', hasCtx ? v1 && v2 : true, { hasCtx, v1, v2, vs });
  if (!hasCtx) console.log('NOTE no AudioContext in this run: the voices were not checked');
}

// ------------------------------------------------------------------ 4. walk-by: a sample of signs walked at by the keyboard
// (each across its board's far end, from 2 m to one side; he must stop or slide round it, his middle never within 0.3 m
//  of the board's end; and before an island signpost "Read" still shows)
const SAMPLE = (process.env.SAMPLE || 'citadel signpost,citadel sign,citadel buildCartStops,hamalayi signLift,isle_undergas warnSign,isle_undergas signpost,desert signPost,c3gallery signPlate').split(',');
const gOf = (c) => (Number.isFinite(c.g) ? c.g : Math.min(...c.parts.map((p) => p[1])));
// (the first of each kind with a board between his knees and his head: a cart stop's post, not its bench)
const picks = SAMPLE.map((k) => cands.find((c) => c.area + ' ' + c.name === k && Math.max(...c.parts.map((p) => p[2])) - gOf(c) >= 1.5 && c.parts.some((p) => p[1] < gOf(c) + 1.75 && p[2] > gOf(c) + 0.15))).filter(Boolean);
const walks = [];
for (const c of picks) {
  const s = c, g = gOf(c);
  const pts = c.parts.filter((p) => p[1] < g + 1.75 && p[2] > g + 0.15).flatMap((p) => p[0]);
  const r = await page.evaluate(([area, mid, pts, g]) => {
    const G = game, h = G.hero, PH = G.physics;
    let end = pts[0], dm = 0; for (const p of pts) { const d = Math.hypot(p[0] - mid[0], p[1] - mid[1]); if (d > dm) { dm = d; end = p; } }
    const ux = (end[0] - mid[0]) / (dm || 1), uz = (end[1] - mid[1]) / (dm || 1), e = [end[0] - ux * 0.12, end[1] - uz * 0.12];
    const tries = [];
    for (const sg of [1, -1]) {
      const sx = e[0] - uz * sg * 2.0, sz = e[1] + ux * sg * 2.0, y = PH.groundAt(sx, sz, g + 1);
      if (Math.abs(y - g) > 0.6 || PH.overlapAt(sx, sz, y, 0.45) > 0.01) { tries.push('blocked start'); continue; }
      PLACE.stage(area, e, [sx, sz]);
      h.pos.set(sx, PH.groundAt(sx, sz, g + 1), sz); h.vy = 0; h.onGround = true; h.vel?.set(0, 0); h.angle = Math.atan2(e[0] - sx, e[1] - sz);
      G.step(0.05); if (G.state !== 'play') G.setState('play');
      let dmin = 9;
      G.input.keys.add('ArrowUp');
      for (let i = 0; i < 50; i++) { G.step(1 / 30); dmin = Math.min(dmin, Math.hypot(h.pos.x - e[0], h.pos.z - e[1])); }
      G.input.keys.delete('ArrowUp'); G.step(0.05);
      return { from: [+sx.toFixed(2), +sz.toFixed(2)], end: e.map((v) => +v.toFixed(2)), dmin: +dmin.toFixed(2), reach: +dm.toFixed(2), at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)], room: G.room?.id ?? 'citadel' };
    }
    return { skipped: tries.join(', ') };
  }, [s.area, c.mid, pts, g]);
  walks.push({ sign: `${s.area} ${s.name} ${s.mid.map((v) => v.toFixed(1))}`, ...r });
  if (SHOTS && r.dmin != null) await page.screenshot({ path: path.join(SHOTS, `walk-${s.area}-${s.name}.jpg`), type: 'jpeg', quality: 70 });
}
for (const w of walks) console.log('WALK ' + JSON.stringify(w));
const walked = walks.filter((w) => w.dmin != null);
check(`walked at ${walked.length} sampled signs by the keyboard (of ${SAMPLE.length})`, walked.length >= Math.min(5, SAMPLE.length), walks.map((w) => w.sign + ' ' + (w.skipped || '')));
check('he never walks into a sampled sign\'s board (his middle ≥ 0.3 m from its far end)', walked.every((w) => w.dmin >= 0.3), walked.filter((w) => w.dmin < 0.3).map((w) => `${w.sign}: ${w.dmin} m`));
// "Read" before an island signpost (W.signs), from 1.1 m in front of its board
const rd = await page.evaluate(() => {
  const G = game, h = G.hero, PH = G.physics, S = G.world.signs?.[0]; if (!S) return null;
  if (G.room) { G.exitRoom({ x: S.x, z: S.z + 3, a: 0 }, true, true); G.step(0.1); }
  const out = [];
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, x = S.x + Math.sin(a) * 1.1, z = S.z + Math.cos(a) * 1.1;
    if (PH.overlapAt(x, z, PH.groundAt(x, z), 0.45) > 0.01) continue;
    h.pos.set(x, PH.groundAt(x, z), z); h.angle = a + Math.PI; G.step(0.05);
    out.push(G.findInteractable()?.label || null);
  }
  return out;
});
check('before an island signpost "Read" still shows (from the sides he can stand on)', rd && rd.length >= 2 && rd.every((l) => l === 'p_read'), rd);

await browser.close();
process.exit(done() ? 1 : 0);
