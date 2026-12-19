// LAMP-FADE (the user, 2.11.2026: "the lamps switch on and off, it looks odd"): the light pool (src/engine/lightpool.js)
// hands its few real lights between the street lamps. Running through Citadel's town to the harbour and back, no light
// may jump to another lamp while it is lit, and no light's strength may change by more than a fade step in one frame.
// The same inside Twinsen's house (the user saw it there too), walking between its rooms' lamps.
// LAMP-252 (the default since APPROVALS-1; QUERY=lamp252=old the painted pools): the town walked again at night (the sky
// pinned), where the lamp markers are lit and hand the pool's real lights between them; the lamps' light term is in the
// programs and lights lamps (the default), or is in none and the old pools show (=old).
// LAMPS-272 (the user: "street lights must ALL work as soon as it gets dark"; QUERY=lamps272=old as before): on that
// night walk every lamp's light on the ground is whole each frame — its far pool's share, its real light's and its share
// in the term add up to 1 — the far pools are drawn, and lamps beyond the term's set are lit by them; on Low none
// (the old pools), and back on Medium they are again.
const OLD252 = /lamp252=old/.test(process.env.QUERY || ''), OLD272 = OLD252 || /lamps272=old/.test(process.env.QUERY || '');
// (LOW-613: the menu's Low is the new Low, lamps by the term and the far pools like the other presets; QUERY=low613=old the
//  old Low, its flat pools)
const OLD613 = /low613=old/.test(process.env.QUERY || '');
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '')); await menu(page, 'new');

const walk = (q, where, sky = null) => ev(([q, where, sky]) => {
  const G = game, h = G.hero;
  G.settings.quality = q; G.applySettings();
  const progNames = () => G.renderer.renderer.info.programs.map((p) => p.name + ':' + p.id);
  G.step(1 / 30); const prog0 = new Set(progNames());
  window.__ls?.sky?.pin(sky);
  let path;
  if (where === 'town') {
    if (G.room) G.exitRoom({ x: -42, z: -4, a: 0 }, true, true); else G.enterRoom(null, { x: -42, z: -4 }, true);   // (out of the house for certain: enterRoom(null) from the house left him in it, walking the town's path in the house's space)
    P.settle(); G.step(0.5);
    path = sky ? [[-42, -4], [-60, 8], [-74, 19], [-60, 8], [-42, -4]] : [[-42, -4], [-60, 8], [-80, 24], [-100, 38], [-113, 44], [-90, 30], [-60, 10], [-30, -10], [-42, -4]];   // (at night a shorter walk)
  } else {
    G.enterRoom('house', null, true); P.settle(); G.step(0.5);
    const R = G.room, pts = [...(R.searches || []), ...(R.exits || [])].map((s) => [s.x, s.z]);
    path = [[h.pos.x, h.pos.z], ...pts, ...pts.slice().reverse(), [h.pos.x, h.pos.z]];
  }
  // (at night: the pinned night reached first, 3 s on the spot, so the walk measures the hand-overs, not the dusk coming on;
  //  a step is then a share of the strongest light seen on the walk: the night's lamp gain lifts the lights over their lamps' own)
  if (sky) for (let i = 0; i < 90; i++) G.step(1 / 30);
  const L = G.lightPool.lights, srcMax = Math.max(1e-6, ...G.lightPool.sources.map((s) => s.intensity || 0));
  let peak = 0, rawStep = 0;
  const prev = L.map((l) => ({ p: l.position.clone(), i: l.intensity }));
  let pops = 0, maxStep = 0, lit = 0, frames = 0, term = 0, cool = 0, lilac = 0, farFrames = 0, farShown = 0, farOff = 0, farWhole = 0, farMax = 0, farJump = 0, termJump = 0, lightJump = 0;
  const fw0 = [], tw0 = [], lw0 = [];
  const y = h.pos.y, room = G.room?.id;
  for (let k = 1; k < path.length; k++) {
    const [x0, z0] = path[k - 1], [x1, z1] = path[k], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.12));
    for (let j = 1; j <= n; j++) {
      h.pos.x = x0 + (x1 - x0) * j / n; h.pos.z = z0 + (z1 - z0) * j / n;
      if (where === 'town') h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z); else h.pos.y = y;
      h.vel?.set?.(0, 0, 0);
      G.step(1 / 30); frames++;
      if ((G.room?.id || null) !== (room || null)) G.enterRoom(room || null, { x: h.pos.x, z: h.pos.z }, true);   // (a door on the path)
      L.forEach((l, i) => {
        const a = prev[i], moved = a.p.distanceToSquared(l.position) > 1e-4;
        if (moved && a.i > 0.05 && l.intensity > 0.05) pops++;
        if (!moved) { maxStep = Math.max(maxStep, Math.abs(l.intensity - a.i) / srcMax); rawStep = Math.max(rawStep, Math.abs(l.intensity - a.i)); }
        peak = Math.max(peak, l.intensity);
        if (l.intensity > 0.05) lit++;
        a.p.copy(l.position); a.i = l.intensity;
      });
      term = Math.max(term, window.__lamp252 ? window.__lamp252.n() : 0);
      const sh = sky && window.__lamps272?.shares(G);
      // (the steps per frame of each lamp's share in the term, and of its whole light — far + real + term: with the far
      //  pools a lamp the term lets go of in one frame is taken by its far pool in that frame)
      if (sh) sh.sites.forEach(([f, r, t], i) => { if (tw0[i] != null) { termJump = Math.max(termJump, Math.abs(t - tw0[i])); lightJump = Math.max(lightJump, Math.abs(f + r + t - lw0[i])); } tw0[i] = t; lw0[i] = f + r + t; });
      if (sh?.far) {
        farFrames++; if (sh.shown) farShown++;
        let whole = true, far = 0;
        sh.sites.forEach(([f, r, t], i) => { if (Math.abs(f + r + t - 1) > 1e-3) whole = false; if (f > 0.99) far++; if (fw0[i] != null) farJump = Math.max(farJump, Math.abs(f - fw0[i])); fw0[i] = f; });
        if (whole) farWhole++; farMax = Math.max(farMax, far); farOff = Math.max(farOff, sh.sites.length - far);
      }
      // (APPROVALS-1, "with a bit of blue": the term's lamps' colours — Citadel's globes are blue: a cool white, blue over
      //  green over red; never lilac, blue over red over green, as a blue drawn half-way to the warm white comes out)
      if (window.__lamp252) { const U = window.__lamp252.U.lsLamp.value; for (let i = 0; i < window.__lamp252.n(); i++) { const r = U[i * 8 + 4], g = U[i * 8 + 5], b = U[i * 8 + 6], m = Math.max(r, g, b) || 1; if (b >= g && g >= r) cool++; else if (b > r && r > g + 0.02 * m) lilac++; } }
    }
  }
  // (the term's text in the programs drawn, and the old pools shown: LAMP-252's switch)
  const R = G.renderer.renderer, gl = R.getContext(); let withTerm = 0;
  for (const p of R.info.programs) for (const s of gl.getAttachedShaders(p.program)) if (gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.FRAGMENT_SHADER && /lsLampN/.test(gl.getShaderSource(s))) withTerm++;
  let pools = 0; (G.room ? G.room.group : G.world.root).traverse((o) => { if (o.name === 'lampPools' && o.visible) pools++; });
  window.__ls?.sky?.pin(null);
  if (sky) maxStep = rawStep / Math.max(1e-6, peak);
  const progNew = progNames().filter((n) => !prog0.has(n));
  let farMesh = 0; (G.room ? G.room.group : G.world.root).traverse((o) => { if (o.name === 'lampFar272') farMesh++; });
  return { q, where, sky, size: L.length, sources: G.lightPool.sources.length, frames, lit, pops, maxStep: +maxStep.toFixed(3), term, withTerm, pools, cool, lilac, farMesh, farFrames, farShown, farWhole, farMax, farOff, farJump: +farJump.toFixed(3), termJump: +termJump.toFixed(3), lightJump: +lightJump.toFixed(3), progNew };
}, [q, where, sky]);

for (const where of ['town', 'house']) for (const q of ['high', 'medium']) {
  const r = await walk(q, where);
  check(`${where}, ${q}: walking about, no lamp light jumps between lamps while lit, and none flips on or off in one frame`, (where === 'town' || r.lit > 0) && r.pops === 0 && r.maxStep <= 0.3, r);   // (the town's lamps are mostly dark by day: there the check is that none pops)
}
for (const q of ['high', 'medium']) {
  const r = await walk(q, 'town', 'night');
  check(`town at night, ${q} (${OLD252 ? 'lamp252=old: the painted pools' : 'LAMP-252, the default: the lamps\' light'}): the lamps lit, no light jumps between lamps while lit, none flips in one frame; `
    + (OLD252 ? 'no program carries the lamps\' term, the old pools show' : 'the term lights lamps (a cool white from the blue globes, none lilac), no old pool shows'),
    r.lit > 0 && r.pops === 0 && r.maxStep <= 0.3 && (OLD252 ? r.withTerm === 0 && r.term === 0 && r.pools > 0 : r.withTerm > 0 && r.term > 0 && r.pools === 0 && r.cool > 0 && r.lilac === 0), r);
  console.log(`  (town at night, ${q}: a lamp's share in the term steps by up to ${r.termJump} in one frame, its far share by ${r.farJump}, its whole light (far + real + term) by ${r.lightJump}; programs made during the night walk: ${r.progNew.length ? r.progNew.join(', ') : 'none'})`);
  check(`town at night, ${q}: no program made in view when the lamps come on (${OLD272 ? 'lamps272=old' : 'the far pools\' made in the warm-up'})`, r.progNew.length === 0, r.progNew);
  check(`town at night, ${q}: ` + (OLD272 ? 'lamps272=old: no far pools' : 'LAMPS-272: every lamp\'s ground light whole each frame (far + real + term = 1), the far pools drawn, lamps beyond the term\'s set lit by them'),
    OLD272 ? r.farMesh === 0 && r.farFrames === 0 : r.farMesh === 1 && r.lightJump <= 1e-3 && r.farFrames === r.frames && r.farShown === r.frames && r.farWhole === r.frames && r.farMax > 0, r);
}
// (LAMPS-272: Low keeps the old pools and draws no far pool; back on Medium the far pools again — the quality switch both ways)
if (!OLD272) {
  const r = await ev(() => {
    const G = game, sh = () => window.__lamps272.shares(G), pools = () => { let n = 0; G.world.root.traverse((o) => { if (o.name === 'lampPools' && o.visible) n++; }); return n; };
    window.__ls?.sky?.pin('night');
    const out = {};
    for (const q of ['low', 'medium']) { G.settings.quality = q; G.applySettings(); for (let i = 0; i < 30; i++) G.step(1 / 30); out[q] = { far: !!sh()?.shown, pools: pools() }; }
    window.__ls?.sky?.pin('noon'); for (let i = 0; i < 90; i++) G.step(1 / 30); out.noon = { far: !!sh()?.shown };
    window.__ls?.sky?.pin(null);
    return out;
  });
  if (OLD613) check('town at night: (low613=old) Low draws the old pools and no far pool; Medium again the far pools and no old pool; by day no far pool', !r.low.far && r.low.pools > 0 && r.medium.far && r.medium.pools === 0 && !r.noon.far, r);
  else check('town at night: the new Low draws the far pools and no old pool, as Medium does; by day no far pool', r.low.far && r.low.pools === 0 && r.medium.far && r.medium.pools === 0 && !r.noon.far, r);
}
// VISUAL-266 (the user 1.12: the lamp light in rooms too; QUERY=lamp266=old the rooms' painted pools): in the tavern, its
// cellar and the pharmacy, High and Medium light the room's lamps by the term with no flat pool shown; Low keeps the pools
const OLD266 = OLD252 || /lamp266=old/.test(process.env.QUERY || '');
for (const id of ['tavern', 'tavcellar', 'pharmacy']) for (const q of ['high', 'medium', 'low']) {
  const r = await ev(([id, q]) => {
    const G = game; G.settings.quality = q; G.applySettings();
    G.enterRoom(id, null, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30);
    let pools = 0; G.room.group.traverse((o) => { if (o.name === 'lampPools' && o.visible) pools++; });
    return { id, q, term: window.__lamp252 ? window.__lamp252.n() : 0, pools };
  }, [id, q]);
  const old = OLD266 || (q === 'low' && OLD613);   // (LOW-613: the new Low lights a room's lamps by the term too)
  const want = old ? r.term === 0 && r.pools > 0 : r.term > 0 && r.pools === 0;
  check(`${id}, ${q}: ${old ? 'the room\'s painted pools, no lamp term' : 'the room\'s lamps lit by the term, no painted pool'}`, want, r);
}
await browser.close();
done();
