// BALDINO-HOUSE (S38): before/after pictures of Kesh's plaza on Desert Island, for tools/baldino-sheet.py.
// Automated runtime only (SwiftShader, headless Chromium, 1280×720 at deviceScaleFactor 2, Medium): chapter 4 by flags
// (as tools/desert73-shots.mjs), the people left on their rounds a while, the hero stood at each spot, the play camera
// re-framed, one frame, the HUD hidden; then a high view from above over the plaza's north-west corner.
//   SERVE=1 node tools/baldino-shots.mjs <out dir>
// Writes <dir>/<spot>.png and <dir>/info.json (colliders, people and stops round the plaza, desert-local).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [dir] = process.argv.slice(2);
if (!dir) { console.log('usage: node tools/baldino-shots.mjs <out dir>'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720, scale: 2 });
page.setDefaultTimeout(0);
await open(page, '?nocine'); await menu(page, 'new');
await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: path.join(dir, name + '.png'), timeout: 900000 }); });
// [name, desert-local x, z, heading (0 = +z, π = north)]
const PLAY = [
  ['play-plaza', -50, 3, Math.PI],              // the plaza's middle, looking north: the stall, the house's corner
  ['play-south', -44, 4.5, 3.74],                 // from the plaza's south-east, looking north-west at the house
  ['play-track', -48.2, -16.5, 0.15],             // the track north past the oasis's west rim, looking back south into the plaza
];
const info = await page.evaluate(() => {
  const G = game;
  G.settings.quality = 'medium'; G.applySettings();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.story.refreshCast(); for (let i = 0; i < 40; i++) G.step(0.5);
  const D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z;
  const inb = (x, z) => x > -66 && x < -34 && z > -20 && z < 10;
  const r2 = (v) => +(+v).toFixed(2);
  return {
    chapter: G.story.cur.key,
    cols: G.physics.colliders.filter((c) => inb(c.x - ox, c.z - oz)).map((c) => ({ type: c.type, x: r2(c.x - ox), z: r2(c.z - oz), hw: c.hw && r2(c.hw), hd: c.hd && r2(c.hd), r: c.r && r2(c.r), rot: c.rot && r2(c.rot), top: r2(c.top) })),
    spots: Object.fromEntries(Object.entries(D.npcSpots).map(([k, v]) => [k, v && { x: r2(v.x - ox), z: r2(v.z - oz) }])),
    stops: G.walkers.res.filter((r) => r.stops.some((s) => inb(s.x - ox, s.z - oz))).map((r) => ({ id: r.def?.id || r.id, stops: r.stops.map((s) => ({ id: s.id, x: r2(s.x - ox), z: r2(s.z - oz) })) })),
    people: G.npcs.filter((n) => n.pos && n.group?.visible && inb(n.pos.x - ox, n.pos.z - oz)).map((n) => ({ id: n.def.id, x: r2(n.pos.x - ox), z: r2(n.pos.z - oz) })),
  };
});
// ---- the checks (after only: the house is there). Each printed with its numbers.
const CK = await page.evaluate(async () => {
  const G = game, D = G.rooms.desert;
  if (!D.baldino) return null;
  const ox = D.group.position.x, oz = D.group.position.z, out = {}, r2 = (v) => +(+v).toFixed(2);
  const { BALDINO: B } = await import(location.origin + '/src/game/desert73.js');
  const { CAST_ROUNDS } = await import(location.origin + '/src/game/castrounds.js');
  // how far a desert-local point is outside the house's walls (negative inside)
  const outOf = (x, z) => { const c = Math.cos(B.ry), s = Math.sin(B.ry), dx = x - B.x, dz = z - B.z, lx = Math.abs(c * dx - s * dz) - B.w / 2, lz = Math.abs(s * dx + c * dz) - B.w / 2; return lx > 0 || lz > 0 ? Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) : Math.max(lx, lz); };
  // is a world point inside a solid (not a floor) collider?
  const solidAt = (wx, wz) => G.physics.colliders.filter((c) => c.enabled !== false && !c.deck && (c.type === 'cyl' ? Math.hypot(wx - c.x, wz - c.z) < c.r : (() => { const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), dx = wx - c.x, dz = wz - c.z; return Math.abs(cs * dx - sn * dz) < c.hw && Math.abs(sn * dx + cs * dz) < c.hd; })()) && c.top > G.physics.groundAt(wx, wz, 40) - 0.05 + 0.3).length;
  // every mark and stop of Kesh's people round the plaza: the cast rounds (chapters 4, 5) resolved from their marks, the
  // residents' stops
  const pts = [];
  for (const r of CAST_ROUNDS.filter((q) => q.room === 'desert' && ['dtrader', 'dkid'].includes(q.id))) {
    const m = r.mark(G); if (!m) continue;
    for (const s of r.stops) pts.push({ id: r.id + ':' + s.id, x: m.x + (s.dx || 0), z: m.z + (s.dz || 0) });
  }
  for (const r of G.walkers.res.filter((q) => ['safi', 'tamu', 'bashir'].includes(q.def?.id || q.id))) for (const s of r.stops) pts.push({ id: (r.def?.id || r.id) + ':' + s.id, x: s.x, z: s.z });
  for (const [k, v] of Object.entries(D.npcSpots)) if (v) pts.push({ id: 'spot:' + k, x: v.x, z: v.z });
  out.points = pts.map((p) => ({ id: p.id, x: r2(p.x - ox), z: r2(p.z - oz), house: r2(outOf(p.x - ox, p.z - oz)), solid: solidAt(p.x, p.z) }));
  // the door: walk to it, face it: what E offers; its board
  const d = D.shutDoors.find((q) => q.id === 'kesh-baldino');
  const go = P.go(d.x, d.z, { tol: 0.35, maxT: 120 }); P.face(d.sill.x, d.sill.z);
  const it = G.findInteractable();
  out.door = { go: go?.r ?? go, it: it ? it.kind + ':' + (it.key || it.id || '') : null, signed: !!d._signed, at: [r2(d.x - ox), r2(d.z - oz)] };
  // the track north open: walk from the plaza past the house's east side to the oasis's north-west rim and back
  const walk = (x, z) => { const r = P.go(ox + x, oz + z, { tol: 0.8, maxT: 200 }); return { r: r?.r ?? r, d: r2(Math.hypot(G.hero.pos.x - ox - x, G.hero.pos.z - oz - z)), at: [r2(G.hero.pos.x - ox), r2(G.hero.pos.z - oz)] }; };
  out.walks = { north: walk(-47.2, -18), back: walk(-46, 0), westAlley: walk(-54.7, -7.5), round: walk(-50.5, -10.2), plaza: walk(-50, 1) };
  // an old save made where the house stands now (Brosk's old spot behind the stall, Bashir's old stop, the house's
  // middle): the hero put there, the game's own save taken and loaded (snapshot → applySave: its unwedge and the
  // hop-pack's afterLoad rescue), stepped: out of the house, and he walks off
  out.ejects = [[-48, -3.4], [-48.6, -8.2], [-50.8, -5.55]].map(([x, z]) => {
    const h = G.hero; h.pos.set(ox + x, G.physics.groundAt(ox + x, oz + z, 40), oz + z); h.vy = 0; h.onGround = true;
    const snap = JSON.parse(JSON.stringify(G.snapshot())); G.applySave(snap); G.step(0.5);
    const o = outOf(h.pos.x - ox, h.pos.z - oz), at = [r2(h.pos.x - ox), r2(h.pos.z - oz)], w = walk(-50, 1.5);
    return { from: [x, z], saved: [r2(snap.hero.x - ox), r2(snap.hero.z - oz)], room: G.room?.id, out: r2(o), at, y: r2(h.pos.y), walkOff: w };
  });
  return out;
});
if (CK) {
  info.checks = CK;
  const row = (ok, name, v) => { console.log((ok ? 'PASS ' : 'FAIL ') + name, JSON.stringify(v)); if (!ok) process.exitCode = 1; };
  const bad = CK.points.filter((p) => p.solid || p.house < 1.5);
  row(!bad.length, 'every Kesh mark and stop round the plaza clear of the house by 1.5 m and outside any solid', { bad, min: Math.min(...CK.points.map((p) => p.house)) });
  row(CK.door.it === 'ihshut:d73_baldino' && CK.door.signed, 'the door offers its own line and carries its board (INPUT: walked to it, faced it)', CK.door);
  for (const [k, w] of Object.entries(CK.walks)) row(w.d < 1.2, 'walk ' + k, w);
  for (const e of CK.ejects) row(e.out > 0.2 && e.room === 'desert' && e.y < 6 && e.walkOff.d < 1.2, 'saved on the house\'s ground at ' + e.from + ', loaded: beside it on the ground (or at the island\'s spawn), walks off', e);
}
for (const [name, x, z, a] of PLAY) {
  // (the shot is taken inside the same evaluate, right after a drawn frame)
  await page.evaluate(async ({ name, x, z, a }) => {
    const G = game, D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z, h = G.hero;
    h.pos.set(ox + x, G.physics.groundAt(ox + x, oz + z, 40), oz + z); h.angle = a; h.onGround = true; h.vy = 0;
    G.camRig.lba.init = false; G.step(1.2); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false);
    G.frame(1 / 30, true);   // (a frame drawn: frame(dt, false) steps without drawing)
    await window.__shot(name);
  }, { name, x, z, a });
}
// from above: high over the plaza's north-west corner, a little south of it, looking down
await page.evaluate(async () => {
  const G = game, D = G.rooms.desert, ox = D.group.position.x, oz = D.group.position.z, C = G.camera;
  G.hud.show(false);
  C.position.set(ox - 50, 36, oz + 4); C.lookAt(ox - 50.5, 5, oz - 5); C.updateMatrixWorld(true);
  G.renderer.render();
  await window.__shot('above');
});
fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify(info, null, 1));
console.log('wrote', dir, info.chapter);
await browser.close();
