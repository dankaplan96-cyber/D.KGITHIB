// REACH-APPROACH (P162, the user 28.11: "interacting with crates and doors needs a very exact stance; uncomfortable"). Every
// thing he can use with the key — a shut or locked door, a chest, a room's search spot (a cupboard, a locker, a desk), a
// container (crates, barrels: a rummage), a story's own thing in reach (a lever, a valve, a pipe, a well) — on Citadel and in
// every room that has searches or containers, walked up to as a player does: from 3 m off in eight directions round it, the
// walk straight at it until he stops (its body, or within 0.45 m), facing the way he walked. From where he stops, E must be
// for that thing (the prompt on screen names it: exactly one thing offered) — never for another thing, and never from
// another floor. Approaches that end more than 2.2 m from the thing (a wall, a house, the sea in the way) are
// not natural ones: left out and counted.
//   R1  every approach that reaches the thing gets its prompt (the share per kind, and the misses listed)
//   R2  no approach gets another thing's prompt where this thing was the nearer one he faced (the wrong one chosen)
//   R3  (INFO) what is offered from 2.5 m above or below it: listed, not judged (no thing's reach has a height of its own)
//   R5  the lighthouse's three signal dials (P181 f), each from six stances in front of it
//   R4  every thing has a band at least 0.6 m deep to stand in for its prompt (its reach past where his body stops), and
//       chapter 7's seal ring (the local agent's playthrough: a 35 cm band)
// Env: SERVE=1; ROOMS=a,b (rooms; default: six of the rooms with searches or containers); MAXT (s per walk).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'new');
// out of the house (its cupboard and door by input, as the opening wants), the tips off
await ev(() => { game.testFreeze = true; game.step(1.2); P.yardFirst = false; game.tutorial && (game.tutorial.tips = false);
  const sp = game.room.searches.find((x) => x.id === 'cupboard'); P.go(sp.x, sp.z, { tol: 1.2 }); P.use(sp.x, sp.z);
  for (let i = 0; i < 40 && game.state !== 'play'; i++) { if (game.state === 'found') P.tap('KeyE', 0.2); P.settle(); }
  const e = game.room.exits.find((x) => x.to === 'outdoor'); P.through(e.x, e.z); P.settle(); game.step(1.0); });
await ev(() => {
  game.settings.controls = 'classic';   // (the classic keys: forward is the way he faces)
  P.keys = game.input.keys;
  window.RA = {
    // the things he could use here now: every candidate the game's own lists offer (findInteractable's consider), with the
    // point it is measured at, and the containers
    things() {
      const G = game, out = [];
      let px = NaN, pz = NaN;
      const dist = (x, z) => { px = x; pz = z; return 0; };
      const consider = (d, max, o) => { const x = px, z = pz; px = pz = NaN; if (!(x === x) || o.kind === 'npc' || o.kind === 'pet') return; out.push({ kind: o.kind, label: o.label, x, z, max, key: o.kind + '@' + x.toFixed(2) + ',' + z.toFixed(2) }); };
      if (!G.room) for (const s of G.world.signs) consider(dist(s.x, s.z), 2, { kind: 'sign', label: 'p_read' });
      G.story.interactables(consider, dist);
      G.story.chapters[0].baseInteractables(consider, dist, G.story.cur);
      for (const gv of G.givers()) if (!G.giverTaken(gv)) out.push({ kind: 'giver', label: 'p_rummage', x: gv.x, z: gv.z, y: gv.y, max: gv.r, key: 'giver@' + gv.id });
      const seen = new Set(); return out.filter((t) => !seen.has(t.key) && seen.add(t.key));
    },
    // what E would use from here: the key of the thing (or 'npc:…', or null)
    offered() {
      const G = game, it = G.findInteractable();
      if (!it) { const gv = G.hero.onGround ? G.giverInReach() : null; return gv ? 'giver@' + gv.id : null; }
      if (it.kind === 'npc') return 'npc:' + it.npc.def.id;
      const C = G._pick; const i = C ? C.o.indexOf(it) : -1;
      return i >= 0 && i < C.n && C.x[i] === C.x[i] ? it.kind + '@' + C.x[i].toFixed(2) + ',' + C.z[i].toFixed(2) : it.kind + '@?';
    },
    place(x, z, a, y = null) {
      const G = game, h = G.hero;
      if (G.room && !G.room.outdoor && !G.onRoomFloor(G.room, { x, z })) return false;   // (outside the room's walls: no floor)
      const gy = y ?? G.physics.groundAt?.(x, z, h.pos.y + 2) ?? h.pos.y;
      if (!Number.isFinite(gy)) return false;
      h.pos.set(x, gy, z); h.vel?.set?.(0, 0, 0); h.angle = a; G.step(0.15);
      return Math.hypot(h.pos.x - x, h.pos.z - z) < 0.3 && Math.abs(h.pos.y - gy) < 0.6;
    },
    // eight approaches to one thing: from 3 m, walked straight at it (input), stopped by it or 0.45 m off
    approach(t, maxT) {
      const G = game, h = G.hero, res = [], t0x = t.x, t0z = t.z;
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4, sx = t.x + Math.sin(a) * 3, sz = t.z + Math.cos(a) * 3;
        const y0 = t.y != null ? t.y : null;
        if (G.state === 'gameover') { G.hero.hp = G.hero.maxHp ?? 10; G.hero.dead = false; G.setState?.('play'); }
        if (G.state !== 'play') { P.settle(); }
        if ((G.room?.id ?? 'citadel') !== t.area) RA.back(t.area);
        if (!RA.place(sx, sz, a + Math.PI, y0)) { res.push({ k, r: 'no start' }); continue; }
        if (t.y != null && Math.abs(h.pos.y - t.y) > 1.2) { res.push({ k, r: 'other floor' }); continue; }
        const room0 = G.room?.id ?? 'citadel';
        // (straight at it, as a player walks up to a thing: the classic keys, facing it, forward held; until his body stops
        //  him or he is 0.45 m off)
        let still = 0, tt = 0, lx = h.pos.x, lz = h.pos.z;
        P.keys.add('ArrowUp');
        while (tt < maxT && G.state === 'play' && (G.room?.id ?? 'citadel') === room0) {
          h.angle = Math.atan2(t0x - h.pos.x, t0z - h.pos.z);
          G.step(1 / 30); tt += 1 / 30;
          if (Math.hypot(h.pos.x - t0x, h.pos.z - t0z) < 0.45) break;
          const mv = Math.hypot(h.pos.x - lx, h.pos.z - lz); lx = h.pos.x; lz = h.pos.z;
          still = mv < 0.004 ? still + 1 : 0; if (still > 8) break;
        }
        P.keys.delete('ArrowUp');
        if ((G.room?.id ?? 'citadel') !== room0 || G.state !== 'play') { const st = G.state; P.settle(); res.push({ k, r: 'left: ' + st + ' ' + (G.room?.id ?? 'citadel') }); if ((G.room?.id ?? 'citadel') !== room0) RA.back(room0); continue; }
        for (let i = 0; i < 12 && h.speed > 0.2; i++) G.step(1 / 30);
        const d = Math.hypot(h.pos.x - t.x, h.pos.z - t.z);
        // (reached: he stopped against the thing's own body (within 0.3 m of where his body can come to its point at the
        //  closest, band()), or within 0.45 m of it; stopped further off, something else was in the way)
        if (d > 0.5 && d > (t.band?.dmin ?? 0.4) + 0.3) { res.push({ k, r: 'blocked', d: +d.toFixed(2) }); continue; }
        const o = RA.offered();
        const gp = o && o !== t.key ? RA.pointOf(o) : null;
        res.push({ k, r: o === t.key ? 'ok' : o ? 'other' : 'none', got: o, gotD: gp ? +Math.hypot(h.pos.x - gp.x, h.pos.z - gp.z).toFixed(2) : null, d: +d.toFixed(2), dbg: o ? undefined : [G._pick?.n, G.room?.id, G.state, h.onGround, +h.pos.y.toFixed(2)], at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)], face: +((h.angle * 180) / Math.PI).toFixed(0) });
      }
      return res;
    },
    // R4: how wide the band he can stand in and get the prompt is, straight on: the thing's reach from its point, less how
    //  close his body can come to that point (the collider round it, his own radius); a thing in no collider: his radius
    // where a thing offered stands (its key: kind@x,z, giver@id, npc:id)
    pointOf(key) {
      const G = game; if (key.startsWith('giver@')) { const gv = G.givers().find((q) => q.id === key.slice(6)); return gv || null; }
      if (key.startsWith('npc:')) { const n = G.npcs.find((q) => q.def.id === key.slice(4)); return n ? n.pos : null; }
      const m = key.match(/@(-?[\d.]+),(-?[\d.]+)$/); return m ? { x: +m[1], z: +m[2] } : null;
    },
    band(t) {
      const G = game, P = G.physics, hr = G.hero.radius ?? 0.35;
      let dmin = hr;
      for (const c of P.near(t.x, t.z)) {
        if (c.enabled === false || !P._inside(c, t.x, t.z, 0)) continue;
        const gy = P.terrain.heightAt(t.x, t.z); if (c.top < gy + 0.3 || (c.bottom ?? -1e9) > gy + 1.8) continue;
        let e;
        if (c.type === 'box') { const lx = t.x - c.x, lz = t.z - c.z, u = lx * c.cos - lz * c.sin, v = lx * c.sin + lz * c.cos; e = Math.min(c.hw - Math.abs(u), c.hd - Math.abs(v)); }
        else e = (c.r ?? 0) - Math.hypot(t.x - c.x, t.z - c.z);
        dmin = Math.max(dmin, e + hr);
      }
      return { max: t.max, dmin: +dmin.toFixed(2), band: +(t.max - dmin).toFixed(2) };
    },
    back(id) {
      const G = game, here = () => (G.room?.id ?? 'citadel');
      for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') P.tap('KeyE', 0.1); G.step(1 / 30); }
      if (here() !== id) { if (id === 'citadel') G.exitRoom({ x: -40, z: 60, a: 0 }, true, true); else G.enterRoom(id, null, true, true); }
      for (let i = 0; i < 300 && (G.trans || here() !== id); i++) G.step(1 / 30);
      G.step(0.3);
    },
  };
});
const MAXT = +(process.env.MAXT || 4);
const areas = [{ id: 'citadel' }];
// (the rooms with searches or containers — house, office, projoffice, control, workshop, lighttop, cellar, butemple, wtent,
//  school, asylum, bumaze, sewer —: building them all at once ran out of memory; the first ones by default, ROOMS= others)
const roomIds = (process.env.ROOMS || 'house,office,projoffice,control,workshop,cellar').split(',');
for (const id of roomIds) areas.push({ id });
const all = [];
for (const A of areas) {
  const list = await ev(async (id) => {
    const G = game;
    if (id === 'citadel') { if (G.room) G.exitRoom({ x: -40, z: 60, a: 0 }, true, true); } else G.enterRoom(id, null, true, true);
    G.step(0.6);
    return RA.things();
  }, A.id);
  for (const t of list) t.band = t.max != null ? await ev((t) => RA.band(t), t) : null;
  for (const t of list) {
    const r = await ev(({ t, maxT }) => RA.approach(t, maxT), { t: { ...t, area: A.id }, maxT: MAXT });
    all.push({ area: A.id, ...t, res: r });
  }
  console.log(`walked ${A.id}: ${list.length} things`);
}
const kinds = {};
let reached = 0, ok = 0, other = 0, none = 0;
const misses = [], wrong = [];
for (const t of all) {
  const K = (kinds[t.kind] ||= { things: 0, reached: 0, ok: 0 });
  K.things++;
  for (const r of t.res) {
    if (!['ok', 'other', 'none'].includes(r.r)) continue;
    reached++; K.reached++;
    if (r.r === 'ok') { ok++; K.ok++; continue; }
    // (another's prompt is wrong when that one stands further from him than this one: the nearer thing he walked up to
    //  lost the key; a thing nearer him than this, or two at the same spot, may rightly take it)
    if (r.r === 'other') { if (!(r.gotD != null && r.gotD <= r.d + 0.3)) { other++; wrong.push(`${t.area} ${t.key} from ${r.k * 45}°: ${r.got} (${r.gotD} m off) at ${r.d} m`); } else { ok++; K.ok++; } }
    else { none++; misses.push(`${t.area} ${t.key} from ${r.k * 45}°: nothing at ${r.d} m (${r.at})`); }
  }
}
console.log(`${all.length} things in ${areas.length} areas (${areas.map((a) => a.id).join(', ')}); ${reached} approaches reached them, ${ok} got their prompt, ${other} another's, ${none} none`);
for (const [k, K] of Object.entries(kinds)) console.log(`  ${k.padEnd(14)} ${K.things} things, ${K.reached} approaches, ${K.ok} prompted (${K.reached ? Math.round((K.ok / K.reached) * 100) : 0} %)`);
if (process.env.LIST) for (const t of all) console.log(t.area, t.key, t.res.map((r) => r.r === 'ok' ? 'ok' : r.r + (r.d != null ? '@' + r.d : '') + (r.dbg ? JSON.stringify(r.dbg) : '')).join(' '));
check('R1 every natural approach that reaches a thing (a door, a crate, a search, a lever …) gets its prompt', none === 0, misses.slice(0, 60));
// (another's prompt: a different thing or person nearer his line — the picker's own choice — is listed; a fault when it is not
//  in reach of where he stands either way)
check('R2 no approach gets the prompt of a thing further from him than the one he walked up to', other === 0, wrong.slice(0, 60));
// R3: through a wall, from another floor
const r3 = await ev(async (things) => {
  const G = game, out = [];
  for (const t of things) {
    if (t.area !== (G.room?.id ?? 'citadel')) { if (t.area === 'citadel') G.exitRoom({ x: t.x, z: t.z + 3, a: 0 }, true, true); else G.enterRoom(t.area, null, true, true); G.step(0.3); }
    // from above and below (2.5 m), standing on the spot's line
    for (const dy of [2.5, -2.5]) {
      const h = G.hero, y = (t.y ?? h.pos.y) + dy;
      h.pos.set(t.x + 0.6, y, t.z); h.angle = Math.atan2(-0.6, 0); h.onGround = true;
      const o = RA.offered(); if (o === t.key) out.push(`${t.area} ${t.key}: offered from ${dy > 0 ? 'above' : 'below'}`);
    }
  }
  return out;
}, all.filter((t) => t.kind !== 'sign').map(({ res, ...t }) => t));
// R5 (P181 f, a pilot tester: the lighthouse signal puzzle's three dials — "screens" — on the transmitter cabinet took him a
// long time to trigger): in the lamp room, each dial from where a player stops in front of it — its spot or a step back,
// up to 25 cm to either side, looking at the screen —: E must be for that dial, the one he looks at, not a neighbour. (The dials' line is network.js's own, chapter 10 with Zoé's ask: run
// here through the same call, story.interactables, with the chapter's line added as it is written there.)
const dials = await ev(async () => {
  const G = game; G.enterRoom('lighttop', null, true, true); G.step(0.8);
  const R = G.room, out = [];
  const own = G.story.interactables.bind(G.story);
  G.story.interactables = (consider, dist) => { own(consider, dist); if (G.room?.id === 'lighttop') for (const s of R.searches || []) { const m = /^dial(\d)$/.exec(s.id); if (m) consider(dist(s.x, s.z), s.r + 0.2, { kind: 'c10dial', i: +m[1] - 1, label: 'p_dial' }); } };
  const h = G.hero, V = new (G.camera.position.constructor)();
  for (const d of R.dials) {
    const sp = R.searches.find((q) => q.id === d.id); d.mesh.getWorldPosition(V);
    const sx = V.x, sz = V.z, fa = Math.atan2(sp.x - sx, sp.z - sz);   // (the cabinet's front: from the screen out to its spot)
    const key = 'c10dial@' + sp.x.toFixed(2) + ',' + sp.z.toFixed(2), res = [];
    // (where a player stops in front of a screen: at its spot or a step back, up to 25 cm to either side, looking at the
    //  screen; not only squarely on the spot)
    const nx = Math.sin(fa), nz = Math.cos(fa), ux = nz, uz = -nx;
    for (const back of [0, 0.3]) for (const side of [-0.25, 0, 0.25]) {
      const x = sp.x + nx * back + ux * side, z = sp.z + nz * back + uz * side;
      h.pos.x = x; h.pos.z = z; h.angle = Math.atan2(sx - x, sz - z); G.step(1 / 30);
      const o = RA.offered();
      res.push({ off: `${side * 100}cm aside, ${back * 100}cm back`, r: o === key ? 'ok' : o || 'none' });
    }
    out.push({ dial: d.id, res });
  }
  G.story.interactables = own;
  return out;
});
const dialBad = dials.flatMap((d) => d.res.filter((r) => r.r !== 'ok').map((r) => `${d.dial} ${r.off}: ${r.r}`));
const dialOk = dials.map((d) => d.res.filter((r) => r.r === 'ok').length);   // (of six stances each)
check('R5 the lighthouse\'s three signal dials: each answers from where a player stops in front of it (its spot or a step back, 25 cm to either side, looking at the screen)', dialOk.every((n) => n === 6) && !dialBad.length, { ok: dialOk, wrong: dialBad, dials });
// R4: the band to stand in, straight on (the seal's ring in chapter 7: 35 cm round a 3.4 m collider — the local agent's run)
const REACH_MORE = 0.5;   // (src/main.js: a faced thing's reach goes this much further)
const narrow = all.filter((t) => t.band && t.kind !== 'giver' && t.band.band + REACH_MORE < 0.6).map((t) => `${t.area} ${t.key}: reach ${t.band.max} m from its point, his body ${t.band.dmin} m from it at the closest: a band of ${(t.band.band + REACH_MORE).toFixed(2)} m with the faced reach`);
check('R4 every thing has a band of at least 0.6 m to stand in for its prompt (its reach past where his body stops)', !narrow.length, narrow.slice(0, 40));
// (and chapter 7's seal in its turning ring, on the Hamalayi: its band from the story's own reach)
const seal = await ev(async () => { const VENT_REACH = (await import('./src/game/story/ventring.js')).VENT_REACH ?? 4.2; const M = game.regions.ensure('hamalayi', 'reach'); const V = M?.vent; return V ? RA.band({ x: V.x, z: V.z, max: VENT_REACH }) : null; });
check('R4 chapter 7\'s seal ring: a band of at least 0.6 m to stand in (it was 0.35 m)', seal && seal.band >= 0.6, seal);
// (INFO, not judged: most things' reach has no height of its own — the same before P162, whose wider gate changes no
//  height; listed for the coordinator)
console.log(`INFO R3 offered from 2.5 m above or below (no height in the thing's reach; as before P162): ${r3.length}`, JSON.stringify(r3.slice(0, 12)));
done();
await browser.close();
