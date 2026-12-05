// SLIDE-RESCUE (the user: Twinsen "loses his balance" and is put back with a life lost): a slide down a face too steep to
// stand on that runs into a collider (a rock, a post, a wall) must resolve — round the blocker, or a hop off the face
// onto standable ground — never the fall's respawn (actors.js Hero.slideStep, respawnFromFall).
//
// The scan: in Citadel, Desert Island and the Hamalayi every collider that stands across a slide (taller than a step
// over the ground beside it) is ringed with spots 0.5–1.4 m out; the spots on bare terrain too steep to stand on, whose
// way down points at the collider, are where a slide runs into it. Twinsen is put on each (ISO: placed, standing, no
// input) with the last safe spot far away, and the game runs on its own for up to 5 s. Each spot must end:
//   no respawn (no jump of more than 2.5 m in a frame), no life lost, standing (on the ground, not sliding) on
//   standable ground (not steep, not in the sea, not inside a collider).
// Plus the known traps: the Hamalayi rock at the outer peak ring's foot (4226.7, 3.3, 85.2), approached from the face
// above it, and the top of Citadel's east flight (x −28.9, z −46.3…−45.2; closed by geometry in CLIMB-21: a check that
// nothing regresses there).
// env: MAXPER=<n> spots per region (default 70, spread over the region by a fixed stride); SHOW=1 lists every spot;
// ALWAYS='x0,z0,x1,z1;…' takes every scanned spot inside those boxes as well (WAVE3: the goats' ledges, the gorge's stack).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'new');
await ev(() => { P.settle(); game.setState('play'); game.step(0.3); });
const MAXPER = +(process.env.MAXPER || 70);
const ALWAYS = (process.env.ALWAYS || '').split(';').filter(Boolean).map((b) => b.split(',').map(Number));

const REGIONS = [
  { id: 'citadel', band: [-400, 400], known: [[-28.9, -46.3], [-28.9, -45.8], [-28.9, -45.2], [-29.4, -45.8], [-28.4, -45.8]] },
  { id: 'desert', band: [3200, 3700], known: [] },
  { id: 'hamalayi', band: [4100, 4600], known: [[4226.7, 86.2], [4226.2, 86.7], [4225.7, 87.2], [4227.2, 86.2], [4226.7, 86.6]] },
];
// (SMALLFIX-27B: the Zeelich isles too, each in its own 330 m slot (zislands.js ISLE_AT): the isles' low props and
//  rocks are obstacles since SMALLFIX-27-11, and a slide held by one must resolve there as anywhere)
const ISLES = ['otringal', 'knartas', 'mosquibee', 'celebration', 'undergas', 'platform', 'liftdock', 'orchard', 'oldwatch'];
const SLOT = { otringal: 0, knartas: 1, mosquibee: 2, celebration: 3, undergas: 4, platform: 6, liftdock: 7, orchard: 9, oldwatch: 10 };
// (known: SMALLFIX-27-11's four slides that came to a respawn when the isles' brink blocks became obstacles, SMALLFIX-27B)
const ISLE_KNOWN = { otringal: [[1881.67, 1876.19]], celebration: [[2905.52, 1820.11]], platform: [[3856.89, 1755.98]], oldwatch: [[5208.45, 1774.75]] };
for (const n of ISLES) { const x = 1900 + SLOT[n] * 330; REGIONS.push({ id: 'isle_' + n, band: [x - 165, x + 165], zband: [1800 - 165, 1800 + 165], known: ISLE_KNOWN[n] || [], ...(n === 'liftdock' ? { none: 'decks over the clouds, their open edges railed' } : {}) }); }
// (ONLY=<substring>: the regions whose id holds it; a diagnosis, not the covering run)
if (process.env.ONLY) REGIONS.splice(0, REGIONS.length, ...REGIONS.filter((R) => R.id.includes(process.env.ONLY)));

// the spots of one region: [x, z, why]
const spots = (R) => ev(({ id, band, zband, known, MAXPER, ALWAYS }) => {
  const G = game, PH = G.physics, T = PH.terrain;
  if (id === 'citadel') { if (G.room) G.exitRoom({ x: -42, z: -2, a: 0 }, true, true); }
  else G.enterRoom(id, null, true, true);
  G.step(0.3); P.settle();
  const out = [];
  for (const c of PH.colliders) {
    if (!c.enabled || c.x < band[0] || c.x > band[1] || c.stair || (zband && (c.z < zband[0] || c.z > zband[1]))) continue;
    const n = 12;
    for (const off of [0.5, 0.9, 1.4]) for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, ux = Math.sin(a), uz = Math.cos(a);
      // a point `off` out from the collider's edge (a box: along its local axes' support in that direction)
      let ex;
      if (c.type === 'cyl') ex = c.r;
      else { const lx = ux * c.cos - uz * c.sin, lz = ux * c.sin + uz * c.cos; ex = Math.min(c.hw / Math.max(1e-3, Math.abs(lx)), c.hd / Math.max(1e-3, Math.abs(lz))); }
      const x = c.x + ux * (ex + off), z = c.z + uz * (ex + off);
      const gi = PH.groundInfo(x, z, 1e9), g = gi.h;
      if (gi.brick || g < -0.35) continue;
      if (!(c.top > g + 0.55 && c.bottom < g + 1.6)) continue;
      const st = PH.steepAt(x, z, g);
      if (!st || st.dx * -ux + st.dz * -uz < 0.5) continue;   // (its way down runs into the collider)
      if (PH.blockedAt(x, z, g, G.hero.radius)) continue;    // (inside something already: not a place he can be)
      if (!out.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.3)) out.push([+x.toFixed(2), +z.toFixed(2), 'scan']);
      break;
    }
  }
  // a fixed stride over the list (the same spots every run), the known traps always in
  const k = Math.max(1, Math.ceil(out.length / MAXPER)), pick = out.filter((_, i) => i % k === 0).slice(0, MAXPER);
  // (ALWAYS='x0,z0,x1,z1;…': every scanned spot inside these boxes is taken as well, past the stride: a new build checked whole)
  const extra = ALWAYS.length ? out.filter((q) => !pick.includes(q) && ALWAYS.some(([x0, z0, x1, z1]) => q[0] >= x0 && q[0] <= x1 && q[1] >= z0 && q[1] <= z1)).map((q) => [q[0], q[1], 'always']) : [];
  return { total: out.length, list: [...known.map(([x, z]) => [x, z, 'known']), ...pick, ...extra] };
}, { ...R, MAXPER, ALWAYS });

const run = (id, list) => ev(({ id, list }) => {
  const G = game, h = G.hero, PH = G.physics, keys = G.input.keys;
  const res = [];
  G.settings.controls = 'classic';   // (the lip's walks below: ArrowUp walks him along his facing)
  // (an isle: 40 m east is often the cloud sea, where the respawn fell again and cost a life: the isle's own spawn. A
  //  respawn is counted where it happens, Hero.respawnFromFall, with whether it hurt and whether he stood held at a
  //  brink (zislands.js: the invisible block at an isle's edge over the clouds), not only by the jump)
  const home = id.startsWith('isle_') ? G.rooms[id]?.spawn : null;
  const rf = h.respawnFromFall, ownRf = Object.prototype.hasOwnProperty.call(h, 'respawnFromFall'); let resp = [];
  const atBrink = (x, z) => PH.near(x, z).some((c) => c.brink && c.enabled && PH._inside(c, x, z, h.radius + 0.35));
  h.respawnFromFall = function (hurt = true) { resp.push({ hurt, brink: atBrink(this.pos.x, this.pos.z) }); return rf.call(this, hurt); };
  const put = (x, z) => { h.hp = h.maxHp ?? 10; h.invuln = 0; h.rescue = null; h.slideAnchor = null; h.pos.set(x, PH.groundAt(x, z, 1e9), z); h.onGround = true; h.vy = 0; h.vel.set(0, 0); h.gravity = null; };
  // SMALLFIX-27B, the lip (actors.js Hero.footOfSlope): a face whose slide ends held at a brink is not stepped onto from
  // the ground above it. From the spot up its fall line to the first ground he can stand on (12 m at most): the top;
  // he starts 0.7 m (or 1.2 m) behind it and walks at the face by input for 2 s, straight (he must come to the top and
  // stop there: no slide, no respawn) and 0.6 rad either side (no respawn); lipOff: the same walk without the lip
  const topOf = (x, z) => {
    let qx = x, qz = z, last = PH.steepAt(x, z, PH.groundAt(x, z, 1e9));
    if (!last) return null;
    for (let k = 0; k < 48; k++) {
      qx -= last.dx * 0.25; qz -= last.dz * 0.25;
      const g = PH.groundAt(qx, qz, 1e9), st = PH.steepAt(qx, qz, g);
      if (!st) {
        for (const back of [0.7, 1.2]) {
          const sx = qx - last.dx * back, sz = qz - last.dz * back, sg = PH.groundInfo(sx, sz, 1e9);
          if (!PH.steepAt(sx, sz, sg.h) && !PH.blockedAt(sx, sz, sg.h, h.radius) && (sg.h > -0.35 || sg.brick)) return { top: [qx, qz], start: [sx, sz], dir: [last.dx, last.dz] };
        }
        return null;
      }
      last = st;
    }
    return null;
  };
  const walk = (T, rot, lipOff) => {
    if (lipOff) h.brinkFace = () => null;
    put(T.start[0], T.start[1]); resp = [];
    const dx = T.dir[0] * Math.cos(rot) - T.dir[1] * Math.sin(rot), dz = T.dir[0] * Math.sin(rot) + T.dir[1] * Math.cos(rot);
    h.angle = Math.atan2(dx, dz);
    let slid = false, near = 1e9;
    keys.add('ArrowUp');
    for (let i = 0; i < 60; i++) { G.step(1 / 30); if (G.state !== 'play') break; if (h.sliding) slid = true; near = Math.min(near, Math.hypot(h.pos.x - T.top[0], h.pos.z - T.top[1])); }
    keys.delete('ArrowUp');
    for (let i = 0; i < 45 && G.state === 'play'; i++) { G.step(1 / 30); if (h.sliding) slid = true; }
    if (lipOff) delete h.brinkFace;   // (back to Hero's own)
    const out = { slid, respawn: resp.length > 0, near: +near.toFixed(2) };
    if (G.state !== 'play') P.settle();
    return out;
  };
  let controls = 0;
  for (const [x, z, why] of list) {
    if (G.state !== 'play') P.settle();
    // the last safe spot far off: a respawn shows as a jump there
    G.lastSafe = home ? { x: home.x, z: home.z } : { x: x + 40, z };
    put(x, z); resp = []; const hp0 = h.hp;
    let jump = 0, slid = false, hopped = false, settled = 0, t = 0;
    for (; t < 5; t += 1 / 30) {
      const px = h.pos.x, pz = h.pos.z;
      G.step(1 / 30);
      if (G.state !== 'play') break;
      jump = Math.max(jump, Math.hypot(h.pos.x - px, h.pos.z - pz));
      if (h.sliding) slid = true;
      if (h.rescue) hopped = true;
      settled = h.onGround && !h.sliding && !h.rescue ? settled + 1 / 30 : 0;
      if (settled > 0.4) break;
    }
    const g = PH.groundInfo(h.pos.x, h.pos.z, h.pos.y + 0.1);
    const standable = h.onGround && !h.sliding && !PH.steepAt(h.pos.x, h.pos.z, h.pos.y) && !(g.h < -0.35 && !g.brick) && !PH.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0.05);
    const moved = Math.hypot(h.pos.x - x, h.pos.z - z);
    const r0 = resp, respawn = jump >= 2.5 || r0.length > 0, hpLost = hp0 - h.hp;
    const row = { at: [x, z], why, ok: !respawn && hpLost <= 0 && standable, respawn, hpLost, standable, slid, hopped, moved: +moved.toFixed(2), t: +t.toFixed(2), state: G.state, end: [h.pos.x, h.pos.y, h.pos.z].map((v) => +v.toFixed(2)) };
    // a slide held at a brink, put back unhurt (SLIDE-RESCUE's last resort, no life lost), is no trap when the lip keeps
    // a walk off that face; a face with no ground above it within 12 m is entered only by a jump or a knock: listed
    if (respawn && why !== 'known' && r0.length && r0.every((q) => q.brink && !q.hurt) && hpLost <= 0) {
      const T = topOf(x, z);
      row.brink = T ? 'lip' : 'jumpOnly';
      if (T) {
        row.lip = [walk(T, 0), walk(T, 0.6), walk(T, -0.6)];
        if (controls < 3) { row.lipOff = walk(T, 0, true); controls++; }
        row.ok = !row.lip[0].slid && row.lip[0].near < 0.9 && row.lip.every((w) => !w.respawn);
      } else row.ok = true;
    }
    res.push(row);
  }
  if (ownRf) h.respawnFromFall = rf; else delete h.respawnFromFall;
  return res;
}, { id, list });

const all = {}, lipOff = [];
for (const R of REGIONS) {
  const s = await spots(R);
  const r = await run(R.id, s.list);
  all[R.id] = r;
  const bad = r.filter((x) => !x.ok), known = r.filter((x) => x.why === 'known');
  const sum = { spots: r.length, found: s.total, respawns: r.filter((x) => x.respawn).length, hpLost: r.reduce((a, x) => a + Math.max(0, x.hpLost), 0), notStandable: r.filter((x) => !x.standable).length, slid: r.filter((x) => x.slid).length, hopped: r.filter((x) => x.hopped).length, brinkLip: r.filter((x) => x.brink === 'lip').length, brinkJumpOnly: r.filter((x) => x.brink === 'jumpOnly').length };
  for (const x of r) if (x.lipOff) lipOff.push({ at: x.at, ...x.lipOff });
  console.log('MEASURE', R.id, JSON.stringify(sum));
  if (process.env.SHOW) for (const x of r) console.log('  ', JSON.stringify(x));
  for (const x of r.filter((q) => q.brink === 'jumpOnly')) console.log('LISTED', R.id, 'a face held at the brink with no ground above it within 12 m (entered by a jump or a knock; put back, no life lost):', JSON.stringify(x.at));
  if (known.length) check(`${R.id}: the known traps resolve (no respawn, no life lost, standing on standable ground)`, known.every((x) => x.ok), known);
  // (the Lift Dock stands on decks over the clouds: no terrain face to slide on, its open edges railed)
  if (R.none && !r.length) { check(`${R.id}: no slide spot (${R.none})`, true, sum); continue; }
  check(`${R.id}: ${r.length} slide spots against colliders: none respawns, loses a life or ends off standable ground (one held at an isle's brink: the lip keeps a walk off its face)`, r.length > 0 && bad.length === 0, { ...sum, bad: bad.slice(0, 8) });
}
if (REGIONS.some((R) => R.id.startsWith('isle_'))) check('the lip is what holds the walks: the same walk at a brink face with the lip off slides', lipOff.length > 0 && lipOff.every((w) => w.slid), lipOff);

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
