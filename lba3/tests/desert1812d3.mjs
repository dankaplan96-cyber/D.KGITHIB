// DESERT-1812 D3 (docs/lba-maturity/DESERT-1812-D3.md): our extra places on ground the original leaves free. Short:
//   1  the switch both ways: chapter 4 (base-07-dig) as the island is and with ?desert1812=old: the post's fence, the
//      camp, Hesk's poles, the corral's troughs, the Hacienda's lamps, the test stand, the yacht's stand stop
//   2  what D3 built (the colliders only in the new island, not in the old one) off every original object, door and zone
//      (the LBA2 study's objects.csv, doors.csv, zones.csv: LBA2STUDY=<folder>, default the setup folder's; without it
//      these checks are skipped) and off the original's sand paths (the study's pale bands, below)
//   3  the Hacienda's two street lamps within 1.5 m of the original's spots (body 32)
//   4  the ground: under the post and the camp within 0.5 m of the original's on average; the old post's ground back
//   5  the post on foot: from the old post's ground round the rock to the new gate, with the game's keys (tests/lib/player.js)
//   6  an old save standing on the old post's pad lands before the new gate, on the sand, clear; with ?desert1812=old
//      the same save stays where it was
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', name), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const BASE = save('base-07-dig.save.json');

// the original's sand paths near our places (the study's map, 00-map-ours-frame-10px.png: pale bands 4–6 m wide), as
// centre lines [x, z] and a half width (m)
const PATHS = [
  { name: 'park path south of the camp', pts: [[-30, -56], [-10, -55.8], [0, -55], [10, -54.5]], hw: 1.8 },
  { name: 'cemetery north stair path', pts: [[0, -38], [0, -54]], hw: 2.5 },
  { name: 'park-gate path north (where the post stood)', pts: [[44, -50], [44, -6]], hw: 6 },
  { name: 'park-gate path east', pts: [[38, -48], [98, -48]], hw: 4 },
  { name: 'band to the east coast', pts: [[76, 6], [98, 6]], hw: 3 },
  { name: 'east coast path', pts: [[100, -60], [101, 20]], hw: 3 },
];
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)) : 0; return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };

// ---------------------------------------------------------------- the study's data (reference only, outside the repo)
const STUDY = process.env.LBA2STUDY || 'C:/Users/danka/dev/setup/lba2study/desert';
const csv = (f) => { const p = path.join(STUDY, f); if (!fs.existsSync(p)) return null; const [h, ...rows] = fs.readFileSync(p, 'utf8').trim().split(/\r?\n/);
  const H = h.split(','); return rows.map((r) => { const v = r.match(/("[^"]*"|[^,]*)(,|$)/g).map((s) => s.replace(/,$/, '').replace(/^"|"$/g, '')); return Object.fromEntries(H.map((k, i) => [k, v[i]])); }); };
const OBJ = csv('objects.csv'), DOORS = csv('doors.csv'), ZONES = csv('zones.csv');

async function one(q, { walk = false, oldSave = false } = {}) {
  const { browser, page } = await launch();
  let v = BASE;
  if (oldSave) {
    // the save as a player left it standing on the old post's pad, in the yard west of the old bore (an older build: the
    // floor saved with him at the pad's level, 1.6 m)
    const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + 36.5; s.hero.z = -18.5; s.hero.floor = { x: s.hero.x, z: s.hero.z, y: 1.6 }; v = JSON.stringify(s);
  }
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); });
  const out = await page.evaluate(async ({ walk, oldSave }) => {
    const G = game, R = G.rooms.desert, o = R.group.position, L = (p) => p && { x: +(p.x - o.x).toFixed(2), z: +(p.z - o.z).toFixed(2) };
    const PH = G.physics, T = PH.terrain;
    const r = { here: G.room?.id, hero: L(G.hero.pos) };
    r.post = R.post && { x0: R.post.x0 - o.x, x1: R.post.x1 - o.x, z0: R.post.z0 - o.z, z1: R.post.z1 - o.z, gate: L(R.post.gate), net: !!R.post.net };
    r.bore = L(R.bore); r.stand = L(R.stand?.spots?.hero || R.stand?.board); r.camp = L(R.camp);
    r.poles = R.kesh?.poles?.length ?? null; r.troughs = (R.troughs || []).length; r.lamps = (R.haciendaLamps || []).map(L);
    r.doors = (R.postDoors || []).map((d) => ({ id: d.id, ...L(d) }));
    const Y = await import('/src/game/vehicles2.js'); const st = Y.YACHT_STOPS.find((s) => s.id === 'stand'); r.yachtStand = st && { stand: st.stand, landing: st.landing };
    // the colliders round our places (desert-local footprints)
    r.cols = PH.colliders.filter((c) => c.enabled !== false && c.type && c.type !== 'terrain').map((c) => ({ x: +(c.x - o.x).toFixed(2), z: +(c.z - o.z).toFixed(2), hw: c.hw ?? c.r ?? 0, hd: c.hd ?? c.r ?? 0, rot: c.rot || 0, top: c.top }))
      .filter((c) => Math.abs(c.x) < 160 && Math.abs(c.z) < 160);
    // the ground: under the post and the camp, the old post's pad, against the original's (desert.js's own origH)
    const ground = (x0, x1, z0, z1) => { const a = []; for (let x = x0; x <= x1; x += 1) for (let z = z0; z <= z1; z += 1) a.push([x, z, T.heightAt(o.x + x, o.z + z)]); return a; };
    r.gPost = ground(76, 90, -27, -8); r.gCamp = ground(-18, -5, -52, -41); r.gOld = ground(28, 56, -32, -10);
    if (oldSave) r.loaded = { room: G.room?.id, ...L(G.hero.pos), y: +G.hero.pos.y.toFixed(2), blocked: PH.blockedAt(G.hero.pos.x, G.hero.pos.z, G.hero.pos.y + 0.05, 0.3), ground: +PH.groundAt(G.hero.pos.x, G.hero.pos.z).toFixed(2) };
    if (walk && R.post) {
      // from the old post's ground (where the post stood) round the rock's north end to the front of the new gate
      const from = { x: o.x + 36, z: o.z - 18 };
      G.hero.pos.set(from.x, PH.groundAt(from.x, from.z) + 0.05, from.z); G.hero.vy = 0; G.step(0.5);
      const g = R.post.gate, t0 = G.time, res = P.go(g.x - 1.4, g.z, { tol: 0.9, maxT: 150, fight: false });
      r.walk = { res: res?.r ?? res, at: L(G.hero.pos), dist: +Math.hypot(G.hero.pos.x - (g.x - 1.4), G.hero.pos.z - g.z).toFixed(2), t: +(G.time - t0).toFixed(1) };
    }
    return r;
  }, { walk, oldSave });
  await browser.close();
  return out;
}

const NOW = await one('', { walk: true }), OLD = await one('&desert1812=old');
// ---------------------------------------------------------------- 1 the switch
check('1 the post: east of the rock now (x 76-90, z -27..-8), at x 26-58 with ?desert1812=old', NOW.post?.x0 === 76 && NOW.post?.x1 === 90 && NOW.post?.z0 === -27 && OLD.post?.x0 === 26 && OLD.post?.x1 === 58, { now: NOW.post, old: OLD.post });
check('1 the bore, the stand and the cabin doors follow the post', NOW.bore.x > 76 && NOW.bore.x < 90 && NOW.stand && NOW.stand.x < 76 && NOW.stand.x > 70 && NOW.doors.length === 3 && NOW.doors.every((d) => d.x > 76 && d.x < 90) && OLD.bore.x === 42,
  { now: { bore: NOW.bore, stand: NOW.stand, doors: NOW.doors }, old: { bore: OLD.bore, stand: OLD.stand } });
check('1 Ilka\'s camp at (-11.5, -46.5) now, (-10, -46) with the switch', NOW.camp.x === -11.5 && NOW.camp.z === -46.5 && OLD.camp.x === -10 && OLD.camp.z === -46, { now: NOW.camp, old: OLD.camp });
// (DESERTTESTS-2112: D3 cut the corral's second trough (3 → 2); D6 then took the corral down for the original's Temple
//  Park and kept one trough, moved out of the gate's fence line (park.js PARK_TROUGHS, DESERT-1812-D6.md: the lance's only
//  water). So now 1; ?desert1812=old, which turns D3 and D6 off together, 3)
check('1 Hesk\'s nine poles cut (9 with the switch); the corral\'s troughs: D3 cut one, D6 kept one for the park (3 with the switch)', NOW.poles === 0 && OLD.poles === 9 && NOW.troughs === 1 && OLD.troughs === 3, { poles: [NOW.poles, OLD.poles], troughs: [NOW.troughs, OLD.troughs] });
check('1 the Hacienda: two street lamps (none with the switch: the horned pillars)', NOW.lamps.length === 2 && OLD.lamps.length === 0, { now: NOW.lamps, old: OLD.lamps });
check('1 the yacht\'s stand stop before the new gate (outside the fence); the old one with the switch', NOW.yachtStand.landing.x < 76 && NOW.yachtStand.landing.z > -9 && OLD.yachtStand.landing.x === 22.2, { now: NOW.yachtStand, old: OLD.yachtStand });

// ---------------------------------------------------------------- 2 off the original's objects, doors, zones, paths
const key = (c) => `${c.x.toFixed(1)},${c.z.toFixed(1)},${(+c.hw).toFixed(2)},${(+c.hd).toFixed(2)}`;
const oldKeys = new Set(OLD.cols.map(key));
const inArea = (c) => (c.x > 70 && c.x < 92 && c.z > -30 && c.z < -2) || (c.x > -20 && c.x < -3 && c.z > -54 && c.z < -39);
const mine = NOW.cols.filter((c) => inArea(c) && !oldKeys.has(key(c)));
const ext = (c) => { const ca = Math.abs(Math.cos(c.rot)), sa = Math.abs(Math.sin(c.rot)); return [c.hw * ca + c.hd * sa, c.hw * sa + c.hd * ca]; };
const overlaps = (c, x0, x1, z0, z1, m) => { const [ex, ez] = ext(c); return !(c.x + ex + m < x0 || c.x - ex - m > x1 || c.z + ez + m < z0 || c.z - ez - m > z1); };
if (OBJ && DOORS && ZONES) {
  const hitsO = [], hitsD = [];
  for (const c of mine) {
    for (const r of OBJ) { const x = +r.x, z = +r.z, sx = +r.size_x / 2, sz = +r.size_z / 2; if (overlaps(c, x - sx, x + sx, z - sz, z + sz, 0.3)) hitsO.push({ c, id: r.id, what: r.what }); }
    for (const r of [...DOORS, ...ZONES]) if (overlaps(c, +r.x_min, +r.x_max, +r.z_min, +r.z_max, 1.0)) hitsD.push({ c, to: r.to, type: r.type_name, x: r.x, z: r.z });
  }
  check(`2 the ${mine.length} solids D3 built (post, camp) clear of every original object by 0.3 m (${OBJ.length} objects)`, mine.length > 20 && hitsO.length === 0, hitsO.slice(0, 10));
  check(`2 ... and of every original door and zone by 1 m (${DOORS.length + ZONES.length})`, hitsD.length === 0, hitsD.slice(0, 10));
} else check('2 the study\'s objects, doors and zones (LBA2STUDY): not found here, skipped', true, { STUDY });
const onPath = mine.filter((c) => PATHS.some((p) => { const [ex, ez] = ext(c), rr = Math.hypot(ex, ez) * 0.75; for (let i = 0; i < p.pts.length - 1; i++) if (segDist(c.x, c.z, p.pts[i], p.pts[i + 1]) < p.hw + rr) return true; return false; }));
check('2 ... and off the original\'s sand paths (the study\'s pale bands)', onPath.length === 0, onPath.slice(0, 10));

// ---------------------------------------------------------------- 3 the Hacienda's lamps
const ORIG_LAMPS = [[36.52, -124.97], [55.2, -112.59]];
const lampD = ORIG_LAMPS.map(([x, z]) => Math.min(...NOW.lamps.map((l) => Math.hypot(l.x - x, l.z - z))));
check('3 the Hacienda\'s two street lamps within 1.5 m of the original\'s (body 32)', lampD.length === 2 && lampD.every((d) => d <= 1.5), lampD.map((d) => +d.toFixed(2)));

// ---------------------------------------------------------------- 4 the ground
const { origH } = await import('../src/game/desert-layout.js').then(async (m) => {
  const OG = Uint8Array.from(Buffer.from(m.HEIGHTS, 'base64')), C = Math.cos(275 * Math.PI / 180), S = Math.sin(275 * Math.PI / 180);
  return { origH: (x, z) => { const qx = x + 4, qz = z + 40, gx = (C * qx + S * qz + m.W / 2) / m.CELL, gz = (-S * qx + C * qz + m.D / 2) / m.CELL;
    if (gx < 0 || gz < 0 || gx >= m.NX - 1 || gz >= m.NZ - 1) return 0; const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, k = j * m.NX + i;
    return ((OG[k] * (1 - fx) + OG[k + 1] * fx) * (1 - fz) + (OG[k + m.NX] * (1 - fx) + OG[k + m.NX + 1] * fx) * fz) * m.UNIT; } };
});
const off = (list) => { let s = 0, a = 0; for (const [x, z, h] of list) { const d = h - origH(x, z); s += d; a += Math.abs(d); } return { mean: +(s / list.length).toFixed(2), meanAbs: +(a / list.length).toFixed(2) }; };
const gP = off(NOW.gPost), gC = off(NOW.gCamp), gO = off(NOW.gOld), gOo = off(OLD.gOld), gCo = off(OLD.gCamp);
check('4 the ground under the new post and the trimmed camp within 0.5 m of the original\'s on average', Math.abs(gP.mean) <= 0.5 && Math.abs(gC.mean) <= 0.5, { post: gP, camp: gC, campBefore: gCo });
check('4 the old post\'s ground back to the original\'s (within 0.5 m on average; it stood off by more)', Math.abs(gO.mean) <= 0.5 && gO.meanAbs < gOo.meanAbs, { now: gO, before: gOo });

// ---------------------------------------------------------------- 5 on foot
check('5 the new post reached on foot from the old post\'s ground (round the rock, the game\'s keys)', NOW.walk && NOW.walk.dist < 1.5, NOW.walk);

// ---------------------------------------------------------------- 6 an old save
const SN = await one('', { oldSave: true }), SO = await one('&desert1812=old', { oldSave: true });
const gate = NOW.post.gate;
check('6 an old save standing on the old post\'s pad lands before the new gate, on the sand, clear', SN.loaded.room === 'desert' && Math.hypot(SN.loaded.x - gate.x, SN.loaded.z - gate.z) < 3 && !SN.loaded.blocked && Math.abs(SN.loaded.y - SN.loaded.ground) < 0.3, { loaded: SN.loaded, gate });
check('6 ... and with ?desert1812=old it stays on the old pad', Math.hypot(SO.loaded.x - 36.5, SO.loaded.z + 18.5) < 0.5, SO.loaded);

process.exit(done() ? 1 : 0);
