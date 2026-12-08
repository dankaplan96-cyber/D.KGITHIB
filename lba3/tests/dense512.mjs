// DENSE-512 (the user, 4.12: "no area should be too crowded or too empty: several signs right next to each other makes
// no sense; the very empty place in Ballastra"; docs/lba-maturity/DENSE-512.md). One boot, every area built:
//   1. signs    every sign the areas list (Citadel: the street dressing's posts, boards and town map, the island's
//               pictogram posts and the readable boards (W.signs), the cart stops' posts, the lane landing's sign, the
//               spaceport's kiosk; each Zeelich island's posts, departures board, warning signs and boards): no two
//               signs of one area within GAP m of each other (KNOWN: measured and left, each with why). Every pair
//               under 6 m is printed (PAIR lines).
//   1b. game-wide every built area, by the signs' own colliders (signcol.js `sign`: a post's arms and a board from his
//               ankle to his head carry one, tests/world-sense.mjs holds that): the colliders of one sign (within 1.3 m)
//               are one sign, its area regions.js sceneOf (near isles can share a label); no two within GAP m (KNOWN2:
//               measured and left). It does not see a board whose collider is a plain box (the notice and departures
//               boards): 1 lists those
//   2. lane     the lane's HARBOUR board (story/stands.js cs_board 'lane') is still there, read as 'lane' (the square's
//               as 'square'), and E in front of it reads it
//   3. gardens  the Water Gardens' west plaza (the dressing's ground): no stand, spot, safe point or spawn there is inside
//               or within 0.5 m of a collider that stops him; the dressing is there (or, with the switch, is not)
//   4. old saves a save's hero can stand where a new piece stands now: put inside each new piece (the lane's board,
//               Celebration's post, the plaza's bed, benches, pots and troughs), he is pushed out or walks out (ArrowUp
//               in one of 8 headings, 1.5 s: 1 m off, clear of every collider)
// QUERY='&dense512=old': the layout before (1 then FAILs: the cases the user saw). Evidence: automated runtime only
// (SwiftShader). Run: SERVE=1 node tests/dense512.mjs   (~4 min quiet)
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const GAP = 4.0;
const OLD = /dense512=old/.test(process.env.QUERY || '');
// [area, name A RegExp, name B RegExp, why]
// game-wide pairs measured and left: [area, [x, z] near one of the two (world), why]
const KNOWN2 = [];
const KNOWN = [
  ['citadel', /^portkiosk$/, /^(cartstop:bridge|portpost)$/, "the port's ticket booth (TICKETS · INFO: a counter he walks to, the words its fascia), not a sign"],
];
const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(1800000);
await open(page, '?nocine' + (process.env.QUERY || ''));
await menu(page, 'new');
const D = await page.evaluate(async () => {
  const G = game;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const W = G.world, out = [];
  const SP = await import('./src/game/spaceport.js');
  const S613 = (await import('./src/game/signs613.js')).SIGNS613;   // (SIGNS-613: the harbour stop's plate post and the bridge-foot post are not built)
  for (const i of W.cityDress?.items || []) if (/^(signpost|board-|infostand)/.test(i.name)) out.push({ area: 'citadel', name: i.name, x: i.x, z: i.z });
  for (const s of W.signs || []) out.push({ area: 'citadel', name: 'read:' + s.key, x: s.x, z: s.z });
  for (const s of W.cartStops?.stops || []) if (s.post && s.sign && !(S613 && s.id === 'harbour')) out.push({ area: 'citadel', name: 'cartstop:' + s.id, x: s.post.x, z: s.post.z });
  const ls = W.laneGate?.landing?.sign; if (ls) out.push({ area: 'citadel', name: 'lanesign', x: ls.x, z: ls.z });
  if (W.spaceport) { const k = SP.PORT_KIOSK, B = SP.BRIDGE; out.push({ area: 'citadel', name: 'portkiosk', x: k.x, z: k.z }); if (!S613) out.push({ area: 'citadel', name: 'portpost', x: B.x0 - 1.4, z: B.z - B.hw - 0.7 }); }
  for (const [id, R] of Object.entries(G.rooms)) if (/^isle_/.test(id)) for (const i of R.items || []) if (/^(signpost|shuttleBoard|warn|boardSign|poster)$/.test(i.kind)) out.push({ area: id, name: i.kind, x: i.x, z: i.z });
  // 1b. every sign collider of every built area, grouped into signs
  const sc = [];
  for (const c of G.physics.colliders) {
    if (!c.sign || c.enabled === false) continue;
    // (SIGNS-613: 1.5 m, was 1.3: two arms of one Hamalayi cairn post have their colliders 1.34 m apart)
    let q = sc.find((s) => Math.hypot(s.x - c.x, s.z - c.z) < 1.5 && Math.abs(s.top - c.top) < 3);
    if (!q) sc.push(q = { x: c.x, z: c.z, top: c.top, n: 0, area: G.regions.sceneOf(c.x, c.z) });
    q.n++;
  }
  // the lane's board: read as 'lane', and E before it
  const st = G.story?.stands || Object.values(G.story || {}).find((v) => v && typeof v.things === 'function' && typeof v.townState === 'function');
  const boards = (st?.things?.() || []).filter((t) => t.kind === 'cs_board').map((t) => ({ which: t.which, x: +t.x.toFixed(2), z: +t.z.toFixed(2) }));
  // the gardens' marks against the colliders
  const R = G.regions.ensure('bl_gardens', 'test'), H = (await import('./src/game/ballastra/common.js')).BALLASTRA.gardens;
  const PH = G.physics, marks = [];
  for (const [k, v] of Object.entries(H.stands || {})) marks.push(['stand ' + k, v]);
  for (const [k, v] of Object.entries(H.spots || {})) if (v && Number.isFinite(v.x) && Math.abs(v.x - 3000) < 200 && Math.abs(v.z + 4600) < 200) marks.push(['spot ' + k, v]);
  for (const [k, v] of Object.entries(H.spawns || {})) if (Math.abs(v.x - 3000) < 200 && Math.abs(v.z + 4600) < 200) marks.push(['spawn ' + k, v]);
  (G.rooms.bl_gardens?.safe || []).forEach((v, i) => marks.push(['safe ' + i, v]));
  const hits = [], inPlaza = (v) => v.x - 3000 > -60 && v.x - 3000 < -30 && v.z + 4600 > -30 && v.z + 4600 < 25;
  const pm = marks.filter(([, v]) => inPlaza(v));
  for (const [name, v] of pm) {
    const g = PH.groundAt(v.x, v.z, 30);
    for (const c of PH.near(v.x, v.z)) {
      if (c.enabled === false || c.top < g + 0.3 || c.bottom > g + 1.7 || c.top > g + 40) continue;
      if (PH._inside(c, v.x, v.z, 0.5)) { hits.push(`${name} (${(v.x - 3000).toFixed(1)}, ${(v.z + 4600).toFixed(1)}) by a ${c.type} top ${(c.top - g).toFixed(2)} at (${(c.x - 3000).toFixed(1)}, ${(c.z + 4600).toFixed(1)})`); break; }
    }
  }
  // the plaza's bed: a collider standing at (-41.5, 6.0) local
  const bed = PH.near(3000 - 41.5, -4600 + 6.0).some((c) => c.type === 'box' && Math.abs(c.x - (3000 - 41.5)) < 0.05 && Math.abs(c.z - (-4600 + 6.0)) < 0.05 && Math.abs(c.hw - 1.6) < 0.01);
  return { signs: out, sc, boards, nboards: boards.length, marks: pm.length, hits, bed, hasStands: !!st };
});
// 1. the signs
const by = {};
for (const s of D.signs) (by[s.area] ||= []).push(s);
const close = [];
for (const [area, L] of Object.entries(by)) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
  const a = L[i], b = L[j], d = Math.hypot(a.x - b.x, a.z - b.z);
  if (d < 6) console.log(`PAIR ${area} ${a.name} (${a.x.toFixed(1)}, ${a.z.toFixed(1)}) · ${b.name} (${b.x.toFixed(1)}, ${b.z.toFixed(1)}): ${d.toFixed(2)} m`);
  if (d < GAP && !KNOWN.find(([ar, na, nb]) => ar === area && ((na.test(a.name) && nb.test(b.name)) || (na.test(b.name) && nb.test(a.name))))) close.push(`${area} ${a.name} · ${b.name} ${d.toFixed(2)} m`);
}
console.log(`SIGNS ${D.signs.length} in ${Object.keys(by).length} areas`);
check(`the census found the signs (${D.signs.length})`, D.signs.length >= 45, D.signs.length);
check(`no two signs of one area within ${GAP} m (${close.length})`, close.length === 0, close);
// 1b. game-wide, by the signs' colliders
const close2 = [];
for (let i = 0; i < D.sc.length; i++) for (let j = i + 1; j < D.sc.length; j++) {
  const a = D.sc[i], b = D.sc[j]; if (a.area !== b.area || Math.abs(a.top - b.top) > 4) continue;
  const d = Math.hypot(a.x - b.x, a.z - b.z); if (d >= 6) continue;
  const line = `${a.area} (${a.x.toFixed(1)}, ${a.z.toFixed(1)}) · (${b.x.toFixed(1)}, ${b.z.toFixed(1)}): ${d.toFixed(2)} m`;
  console.log('PAIR2 ' + line);
  if (d < GAP && !KNOWN2.find(([ar, [kx, kz]]) => ar === a.area && (Math.hypot(a.x - kx, a.z - kz) < 1.5 || Math.hypot(b.x - kx, b.z - kz) < 1.5))) close2.push(line);
}
const areas2 = [...new Set(D.sc.map((s) => s.area))];
console.log(`SIGNS2 ${D.sc.length} signs by their colliders in ${areas2.length} areas: ${areas2.join(' ')}`);
check(`game-wide: no two signs of one area within ${GAP} m, by the signs' colliders (${close2.length})`, close2.length === 0 && D.sc.length >= 40, close2);
// 2. the lane's board
const lane = D.boards.find((b) => b.which === 'lane'), sq = D.boards.find((b) => b.which === 'square');
console.log('BOARDS', JSON.stringify(D.boards));
check('the square\'s and the lane\'s boards are both read (story/stands.js)', !!lane && !!sq && D.nboards === 2, D.boards);
check(`the lane's board stands ${OLD ? 'by the junction post (old)' : 'at the harbour path\'s mouth'}`, !!lane && (OLD ? Math.hypot(lane.x + 42.8, lane.z - 34.6) < 1.2 : Math.hypot(lane.x + 53.0, lane.z - 29.6) < 1.2), lane);
if (lane) {
  const r = await page.evaluate(async (b) => {
    const G = game, h = G.hero;
    // in front of its face (its ry: from the dressing's items)
    const it = (G.world.cityDress.items || []).find((i) => i.name === 'board-notices' && Math.hypot(i.x - b.x, i.z - b.z) < 0.05);
    const ry = it?.ry ?? 0, x = b.x + Math.sin(ry) * 1.4, z = b.z + Math.cos(ry) * 1.4;
    if (G.room) G.exitRoom({ x, z, a: ry + Math.PI }, true);
    for (let i = 0; i < 10; i++) G.step(1 / 30);
    h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = ry + Math.PI; h.vel?.set(0, 0, 0);
    h.onGround = true; G.step(0.3);
    const pick = G.findInteractable?.(), picked = pick ? pick.kind + (pick.which ? ':' + pick.which : '') + (pick.npc ? ':' + pick.npc.def.id : '') : '-';
    const said = []; const was = G.say; G.say = function (who, lines, ...rest) { said.push(...(lines || [])); return was.call(this, who, lines, ...rest); };
    G.input.taps.add('KeyE'); for (let i = 0; i < 5; i++) G.step(1 / 30);
    G.say = was;
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    return { picked, said: said.slice(0, 2), at: [+x.toFixed(2), +z.toFixed(2)], state: G.state, room: G.room?.id || null };
  }, lane);
  console.log('READ', JSON.stringify(r));
  check('E before the lane\'s board reads its HARBOUR notices', r.said.some((s) => /^HARBOUR/.test(String(s))), r);
}
// 3. the gardens
for (const h of D.hits) console.log('  MARK ' + h);
check(`no stand, spot, spawn or safe point of the west plaza by a collider (${D.marks} marks)`, D.hits.length === 0 && D.marks >= 3, D.hits);
check(`the west plaza's planted bed ${OLD ? 'is not built (old)' : 'is built'}`, D.bed === !OLD, D.bed);
// 4. a save standing him inside a new piece
if (!OLD) {
  const P = await page.evaluate(async () => {
    const G = game, h = G.hero, PH = G.physics, out = [];
    const cel = (G.rooms.isle_celebration?.items || []).find((i) => i.kind === 'signpost');
    const spots = [['lane board', -53.0, 29.6], ['Celebration post', cel?.x, cel?.z], ['bed', 2958.5, -4594], ['bench N', 2962.8, -4597], ['bench S', 2962.8, -4591],
      ['ballast pot', 2962.8, -4598.12], ['terracotta pot', 2962.8, -4598.84], ['herb pot N', 2956.62, -4595.3], ['herb pot S', 2956.62, -4592.7], ['trough N', 2944.42, -4606], ['trough S', 2944.42, -4594]];
    if (G.room) G.exitRoom({ x: -53, z: 33, a: 0 }, true);
    for (const [name, x, z] of spots) {
      if (!Number.isFinite(x)) { out.push({ name, ok: false, why: 'not found' }); continue; }
      let best = null;
      for (let k = 0; k < 8 && !(best && best.ok); k++) {
        const y0 = PH.groundAt(x, z, 40);
        h.pos.set(x, y0, z); h.vel?.set?.(0, 0, 0); h.onGround = true; h.angle = k * Math.PI / 4;
        G.step(0.5);
        G.input.keys.add('ArrowUp'); for (let i = 0; i < 45; i++) G.step(1 / 30); G.input.keys.delete('ArrowUp'); G.step(0.2);
        const off = Math.hypot(h.pos.x - x, h.pos.z - z), ov = PH.overlapAt(h.pos.x, h.pos.z, h.pos.y, 0.3);
        best = { name, k, off: +off.toFixed(2), ov: +(+ov || 0).toFixed(3), ok: off >= 1.0 && !(ov > 0.01) };
      }
      out.push(best);
    }
    return out;
  });
  for (const q of P) console.log('OUT ' + JSON.stringify(q));
  check(`put inside each new piece (an old save's spot), he gets out (${P.filter((q) => q.ok).length}/${P.length})`, P.every((q) => q.ok), P.filter((q) => !q.ok));
}
await browser.close();
done();
