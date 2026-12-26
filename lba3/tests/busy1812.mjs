// BUSY-1812 (src/game/busy1812.js): the busy surfaces calmed. Short: the switch both ways; the steep rock's tile calmer
// and the terrain's sampling uniforms (uRockS, uPaveS) in its shader; Citadel's copings one straight, grounded line of
// stones; Otringal's caps calmer; and every collider the same both ways. `?busy1812=old` gives today's look exactly.
// ISO (logged): no input needed, the state is read after the game's own build (regions.ensureAll).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, page } = await launch();

const read = () => page.evaluate(async () => {
  const G = game; G.regions.ensureAll('test');
  const B = await import('/src/game/busy1812.js'), TX = (await import('/src/engine/textures.js')).textures();
  // a tile's contrast: the standard deviation of its luminance (0–255)
  const sd = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0, q = 0, n = 0; for (let i = 0; i < d.length; i += 16) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; q += l * l; n++; } return +Math.sqrt(q / n - (s / n) ** 2).toFixed(1); };
  // the terrain's shader as it would be compiled: its uniforms and text (the material's own onBeforeCompile on a stub)
  const shade = (T) => { let mat = null; T.mesh.traverse((o) => { if (!mat && o.material?.onBeforeCompile) mat = o.material; });
    const sh = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>\n#include <lights_fragment_begin>\nvec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;' };
    try { mat.onBeforeCompile(sh, G.renderer.renderer); } catch { /* a hook that needs the real chunk: the uniforms are set before it */ }
    return { rockS: sh.uniforms.uRockS?.value ?? null, paveS: sh.uniforms.uPaveS?.value ?? null, text: /\* uRockS/.test(sh.fragmentShader) && /\* uPaveS/.test(sh.fragmentShader), lit: /\* 0\.14, vec2\(dPx\.z/.test(sh.fragmentShader) }; };
  const cap = TX && (await import('/src/game/props-esmer.js')).capTex('#b0824a', '#e6c47e');
  // (the walk colliders: a camera-only box, camSkip, is left out: Citadel's at (−43.2, −10.4) changes its top by a few cm
  //  from one load to the next in either mode)
  const cols = G.physics.colliders.filter((c) => !c.camSkip);
  // (each collider as a line of its numbers in mm, sorted: the build's order may differ between two loads)
  const sig = (cs) => cs.map((c) => ['x', 'z', 'top', 'hw', 'hd', 'r', 'rot'].map((k) => (typeof c[k] === 'number' ? Math.round(c[k] * 1000) : '-')).join(',') + (c.type || '')).sort();
  return { on: B.BUSY1812, cliff: sd(TX.cliff.image), cap: sd(cap.image), cope: B.COPE18.map((s) => ({ ...s })),
    citadel: shade(G.terrain), otr: shade(G.rooms.isle_otringal.terrain), desert: shade(G.rooms.desert.terrain), ncol: cols.length, sig: sig(cols) };
});

await open(page, '?nocine'); await menu(page, 'new');
const N = await read();
// the copings: each stone's walkable top where he would stand on it
const ground = await page.evaluate((cs) => cs.map((s) => +(game.physics.groundAt(s.x, s.z, s.top + 0.5) ?? -99).toFixed(3)), N.cope);
await open(page, '?nocine&busy1812=old'); await menu(page, 'new');
const O = await read();

check('the switch: on by default, off with ?busy1812=old', N.on === true && O.on === false);
check('steep rock: the cliff tile calmer (its contrast under 70 % of the old one\'s)', N.cliff < O.cliff * 0.7, { new: N.cliff, old: O.cliff });
check('the terrain\'s sampling uniforms: uRockS (0.1 on Citadel and Otringal; TEX-2612: 0.125 on the Desert, whose own rock tile is 8 m wide) and uPaveS, read in the shader', [N.citadel, N.desert, N.otr].every((t, i) => t.rockS === (i === 1 ? 0.125 : 0.1) && t.paveS > 0 && t.text), [N.citadel, N.desert, N.otr].map((t) => [t.rockS, t.paveS, t.text]));
check('Otringal\'s setts larger (uPaveS under the others\' 0.25)', N.otr.paveS < 0.2 && N.citadel.paveS === 0.25, [N.otr.paveS, N.citadel.paveS]);
check('old: no sampling uniforms, the literal 0.14 in the text as before', [O.citadel, O.desert, O.otr].every((t) => t.rockS === null && t.paveS === null && !t.text && t.lit), [O.citadel, O.desert, O.otr].map((t) => [t.rockS, t.lit]));
check('caps: the Esmer cap tile calmer', N.cap < O.cap * 0.75, { new: N.cap, old: O.cap });

// the copings: per run, the stones on one straight line (one turn, centres off its line < 1 mm), one top, end to end
const runs = {}; for (const s of N.cope) (runs[s.run] ||= []).push(s);
const straight = Object.entries(runs).map(([id, st]) => {
  const ry = st[0].ry, ax = Math.sin(ry), az = Math.cos(ry), off = st.map((s) => (s.x - st[0].x) * az - (s.z - st[0].z) * ax);
  const along = st.map((s) => (s.x - st[0].x) * ax + (s.z - st[0].z) * az).sort((a, b) => a - b);
  let gap = 0; for (let i = 1; i < st.length; i++) gap = Math.max(gap, along[i] - along[i - 1] - st[0].len);
  return { id, n: st.length, oneRy: st.every((s) => s.ry === ry), off: Math.max(...off.map(Math.abs)), oneTop: st.every((s) => s.top === st[0].top), gap: +gap.toFixed(3) };
});
check('copings laid: the quay\'s face and the promenade\'s walls', !!runs.quay && Object.keys(runs).length >= 3, Object.keys(runs));
check('copings straight: every run one line of stones, one top, joints under 2 cm', straight.every((r) => r.oneRy && r.off < 0.001 && r.oneTop && r.gap < 0.02), straight);
check('copings grounded: each stone\'s top is the walkable top there (within 3 cm)', N.cope.every((s, i) => Math.abs(ground[i] - s.top) < 0.03), N.cope.map((s, i) => [s.run, +s.x.toFixed(1), +s.z.toFixed(1), s.top, ground[i]]).filter((_, i) => Math.abs(ground[i] - N.cope[i].top) >= 0.03));
check('old: the coping blocks as before (no stones laid by BUSY-1812)', O.cope.length === 0, O.cope.length);
const oset = new Set(O.sig), nset = new Set(N.sig), onlyN = N.sig.filter((c) => !oset.has(c)), onlyO = O.sig.filter((c) => !nset.has(c));
check('every walk collider the same both ways', N.ncol === O.ncol && N.ncol > 0 && !onlyN.length && !onlyO.length, { n: [N.ncol, O.ncol], onlyNew: onlyN.slice(0, 6), onlyOld: onlyO.slice(0, 6) });

await browser.close();
done();
