// PARK-170 (src/game/park170.js; docs/lba-maturity/PARK-170.md): the corner of Temple-Park on Desert Island that Odo
// still tends. Short, by the game's own movement (the player harness steers with the keys), chapter 4 (base-07-dig):
//   1  the corner's pieces are there (the swept flags, the lamp on its shelf, the offering, the broom, the bed by the
//      well, the watering can, the drifts and the dry shrubs) and each stands on the ground; the threshold stones on it
//   2  the ways stay walkable: from the park's gate to the kiosk's read, to the well and down its rope, to the temple's
//      front and in at its door (and out again); none of the pieces in a door's ring or on the well's rope side
//   3  Odo's new line, third in his cycle, in English and in Hebrew
//   4  ?park170=old: no corner, his old cycle, the ground and the colliders outside the corner as with it; the front
//      where it stood (on the swept doorway its foot is a few centimetres lower)
// Pinned to ?desert1812=old (the old front in the park's corner, where this corner was built); with the new temple at
// the park's head, Odo's lamp, offering and broom are desert1812.js's and tests/desert1812t.mjs checks them.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  q = '&desert1812=old' + q;   // (DESERT-1812 b: the corner as PARK-170 built it, at the old front; at the new temple: tests/desert1812t.mjs)
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); game.story.bu?.apply?.();
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      // put him on the sand north of the park's gate, then walk the way by the keys (local waypoints)
      start: () => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(53.5, -45.5), a: Math.PI }, true); const h = G.hero, p = TT.L(53.5, -45.5); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = Math.PI; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      // the area's colliders (local, rounded), and the ground on a 1 m lattice (for 4)
      cols: () => G.physics.colliders.filter((c) => c.enabled !== false && Math.abs(c.x - o.x - 52) < 24 && Math.abs(c.z - o.z + 68) < 30).map((c) => [c.type, (c.x - o.x).toFixed(2), (c.z - o.z).toFixed(2), (c.r ?? c.hw ?? 0).toFixed(2), (c.hd ?? 0).toFixed(2), (c.top ?? 0).toFixed(2)].join(',')).sort(),
      ground: () => { const out = {}; for (let z = -96; z <= -42; z++) for (let x = 30; x <= 74; x++) out[x + ',' + z] = +G.physics.terrain.heightAt(o.x + x, o.z + z).toFixed(3); return out; },
    }; });
};
// the corner (park170.js): the ramp's zone and the bed, in local metres
// (a collider by the ramp, the board's posts among them, is placed on its sand: within 3.8 m of the path's line; the bed's
//  own and the physics' fills between it, the well and the fences)
//  own and the physics' fills between it, the well and the fences; the front's own (its foot on the swept doorway)
const inCorner = (x, z) => (Math.abs(x - 49.7) < 3.8 && z > -86.7 && z < -76.5) || (Math.abs(x - 49.7) < 5.0 && z > -94.5 && z <= -84.0) || (Math.abs(x - 52.7) < 1.9 && Math.abs(z + 69.45) < 1.4);

// ---------------------------------------------------------------- 1 the pieces, on the ground
await fromSave('base-07-dig.save.json', '');
let r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o, C = D.park170, T = G.physics.terrain;
  if (!C) return { none: true };
  const n = {}; for (const p of C.pieces) n[p.name] = (n[p.name] || 0) + 1;
  // (a piece's base against the sand under it: flags, heaps and the bed are laid into it, the others stand on it)
  const off = C.pieces.filter((p) => p.name !== 'lamp').map((p) => { const g = T.heightAt(o.x + p.x, o.z + p.z); return { ...p, d: +(p.y - g).toFixed(3) }; })
    .filter((p) => !(p.d <= 0.03 && p.d >= (p.name === 'broom' ? -0.05 : -0.25)) && !(p.name === 'broom' && Math.abs(p.y - (D.bu70.parkY + 0.1)) < 0.02));
  const lamp = C.pieces.find((p) => p.name === 'lamp');
  const glow = D.group.children.filter((m) => /^park170 (flame|glow)$/.test(m.name)).length;
  // the threshold stones (bu70.js: from its base + 0.02, 16 cm thick) on the ramp's top, not over a drop
  const th = [-0.8, 0, 0.8].map((dx) => +(D.bu70.parkY + 0.02 - T.heightAt(o.x + 49.7 + dx, o.z - 83.3)).toFixed(2));
  return { n, off, lamp: lamp && +(lamp.y - D.bu70.parkY).toFixed(2), glow, th, parkY: D.bu70.parkY };
});
const PARKY = r.parkY;
check('1 the corner is there: the swept flags, the lamp, the offering, the broom, the bed, the can, drifts and dry shrubs', !r.none && r.n.flag >= 20 && r.n.lamp === 1 && r.n.offering === 1 && r.n.broom === 1 && r.n.bed === 1 && r.n.can === 1 && r.n.heap >= 6 && r.n.shrub === 4 && r.glow === 2, r.n && { n: r.n, glow: r.glow });
check('1 every piece on the ground (its base within 3 cm over and 25 cm under the sand; the broom on the threshold), the lamp on its shelf 1.05 m up the front', r.off?.length === 0 && Math.abs(r.lamp - 1.05) < 0.01, { off: r.off, lamp: r.lamp });
check('1 the threshold stones sit on the sand (their middle within 12 cm of it), no longer over a 1.4 m drop', r.th.every((d) => Math.abs(d) < 0.12), { th: r.th });

// ---------------------------------------------------------------- 2 the ways
r = await ev(() => { const o = {};
  TT.start(); o.kiosk = TT.walk([[53.5, -49.5], [50.9, -50.2]]);
  TT.start(); o.well = TT.walk([[53.5, -55.0], [53.0, -58.5], [46.2, -60.0], [45.9, -62.0], [49.5, -62.6], [52.4, -64.3]]);
  const wd = game.rooms.desert.dp3.wellDoor; o.wellOpen = !!wd;
  if (wd) { const t = P.through(wd.x, wd.z); P.settle(); o.down = { r: t.r, room: game.room?.id }; }
  return o; });
check('2 from the park\'s gate to the kiosk\'s read, by the keys', r.kiosk.r === 'arrived', r.kiosk);
check('2 from the gate round to the well (by the corral\'s gap), and down its rope into the shaft', r.well.r === 'arrived' && r.wellOpen && r.down.room === 'bu_well', { well: r.well, down: r.down });
r = await ev(() => { const o = {};
  TT.start(); o.front = TT.walk([[53.6, -55.5], [58.0, -60.0], [58.4, -72.6], [53.0, -77.6], [50.2, -79.0], [49.7, -82.2]]);
  o.y = +(game.hero.pos.y - game.rooms.desert.bu70.parkY).toFixed(2);
  const e = P.enter('buhall'); o.in = { r: e.r, room: game.room?.id };
  const x = game.room.exits.find((q) => q.to === 'bu161-park'); if (x) { P.through(x.x, x.z); P.settle(); }
  o.out = TT.here();
  return o; });
check('2 from the gate down the park\'s east side, up the swept ramp to the front, in at its door and out again by it', r.front.r === 'arrived' && Math.abs(r.y) < 0.6 && r.in.room === 'buhall' && r.out.room === 'desert' && Math.hypot(r.out.x - 49.7, r.out.z + 82.0) < 1.5, r);
r = await ev(() => { const D = game.rooms.desert, C = D.park170, o = TT.o;
  const doors = game.story.doors().filter((d) => d.region === 'desert').map((d) => ({ room: d.room, x: d.x - o.x, z: d.z - o.z, r: d.r }));
  const near = []; for (const p of C.pieces) if (['lamp', 'offering', 'broom', 'bed', 'can', 'shrub'].includes(p.name)) for (const d of doors) { const dd = Math.hypot(p.x - d.x, p.z - d.z); if (dd < d.r + 0.1) near.push({ p: p.name, door: d.room, dd: +dd.toFixed(2) }); }
  // the well's rope and its read are on its north side; the bed south of it
  const W = D.dp3.well, bed = C.bed;
  return { near, bedSouth: bed.z < W.z - o.z - 2.0, cols: C.cols.length }; });
check('2 nothing of the corner in a door\'s ring; the bed south of the well (its rope and read on the north); one collider (the bed)', r.near.length === 0 && r.bedSouth && r.cols === 1, r);

// ---------------------------------------------------------------- 3 Odo's line, English and Hebrew
r = await ev(async () => { const G = game, said = []; const say0 = G.say.bind(G); G.say = (n, l, ...a) => { said.push([n, [].concat(l).join(' ')]); return say0(n, l, ...a); };
  const I = await import('/src/game/i18n.js');
  G.flags.t163_odo = true;   // (TEMPLE-163's first meeting at his window, once, before his cycle: its own suite's)
  const talk = () => { const k = said.length; const t = P.talk('bu_odo'); return { r: t.r, line: said.slice(k).find((s) => s[0] === 'n_bu_odo')?.[1] }; };
  const en = [talk(), talk(), talk()];
  I.setLang('he'); const he = []; for (let i = 0; i < 6; i++) { he.push(talk()); if (he[i].line === I.STR.he.bu_od_sweep) break; } I.setLang('en');
  return { en, he, room: G.room?.id, EN: I.STR.en.bu_od_sweep, HE: I.STR.he.bu_od_sweep }; });
check('3 Odo at his window: his third line is the new one, in English', r.en[2].line === r.EN && /sweep the corner/.test(r.EN), { room: r.room, lines: r.en.map((q) => q.line) });
check('3 and in Hebrew (the Hebrew text, not the English), as his cycle comes round to it', r.he.some((q) => q.line === r.HE) && /[֐-׿]/.test(r.HE) && r.HE !== r.EN, { lines: r.he.map((q) => q.line) });
const COLS = await ev(() => { game.enterRoom('desert', { ...TT.L(53.5, -45.5), a: 0 }, true); P.settle(); return TT.cols(); });
const GROUND = await ev(() => TT.ground());
await browser.close();

// ---------------------------------------------------------------- 4 ?park170=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&park170=old');
r = await ev(() => { const D = game.rooms.desert; return { corner: !!D.park170, glow: D.group.children.filter((m) => /^park170/.test(m.name)).length, parkY: D.bu70.parkY }; });
check('4 ?park170=old: no corner; the front where it stood (with the corner its foot on the swept doorway, under 6 cm lower)', !r.corner && r.glow === 0 && PARKY <= r.parkY && r.parkY - PARKY < 0.06, { ...r, parkY170: PARKY });
const old = await ev(() => ({ cols: TT.cols(), ground: TT.ground() }));
const onlyNew = COLS.filter((c) => !old.cols.includes(c)), onlyOld = old.cols.filter((c) => !COLS.includes(c));
const at = (c) => c.split(',').slice(1, 3).map(Number);
check('4 the colliders the same outside the corner (the bed\'s added; within the ramp\'s zone their tops follow its sand)', onlyNew.every((c) => inCorner(...at(c))) && onlyOld.every((c) => inCorner(...at(c))), { onlyNew, onlyOld });
const gd = Object.keys(GROUND).filter((k) => Math.abs(GROUND[k] - old.ground[k]) > 0.0005).map((k) => k.split(',').map(Number));
check('4 the ground the same outside the ramp (the doorway and the ramp before the front only)', gd.length > 0 && gd.every(([x, z]) => Math.abs(x - 49.7) < 3.3 && z > -86.0 && z < -76.5), { changed: gd.length, outside: gd.filter(([x, z]) => !(Math.abs(x - 49.7) < 3.3 && z > -86.0 && z < -76.5)) });
r = await ev(() => { const said = []; const say0 = game.say.bind(game); game.say = (n, l, ...a) => { said.push([n, [].concat(l).join(' ')]); return say0(n, l, ...a); };
  game.flags.t163_odo = true;   // (as in 3: TEMPLE-163's first meeting is its own suite's)
  const lines = []; for (let i = 0; i < 3; i++) { const k = said.length; P.talk('bu_odo'); lines.push(said.slice(k).find((s) => s[0] === 'n_bu_odo')?.[1]); }
  return { lines }; });
check('4 ?park170=old: Odo\'s cycle as before (his third line the old one)', r.lines.length === 3 && r.lines.every(Boolean) && !r.lines.some((l) => /sweep the corner/.test(l)) && /young man in a blue tunic/.test(r.lines[2]), r);
await browser.close();
done();
