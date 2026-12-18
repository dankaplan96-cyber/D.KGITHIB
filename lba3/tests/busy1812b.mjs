// BUSY-1812b (src/game/busy1812b.js): more busy surfaces calmed. Short: the switch both ways; the Esmer plaster, the flat
// rock's granite, the Otringal glass cap, the otrbar floor, a calmed room's stone and Ballastra's paving calmer (the
// luminance spread of their tiles); the rooms' pass found its tiles; and every collider the same both ways.
// `?busy1812b=old` gives today's look exactly.
// ISO (logged): no input needed, the state is read after the game's own build (regions.ensureAll).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, page } = await launch();

const read = () => page.evaluate(async () => {
  const G = game; G.regions.ensureAll('test');
  const B = await import('/src/game/busy1812b.js'), TX = (await import('/src/engine/textures.js')).textures();
  // a tile's contrast: the standard deviation of its luminance (0–255)
  const sd = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0, q = 0, n = 0; for (let i = 0; i < d.length; i += 16) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; q += l * l; n++; } return +Math.sqrt(q / n - (s / n) ** 2).toFixed(1); };
  const granite = (await import('/src/game/quietrock.js')).graniteTex();
  const cap = (await import('/src/game/props-esmer.js')).capTex('#82b0b4', '#c0e0de');
  // a room's floor-ish materials: the most used map among its meshes with this texture key (or the material's flag)
  const mapsOf = (id, test) => { const R = G.rooms[id], seen = new Map(); R?.group?.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m?.map?.image && test(m)) seen.set(m.map.source, (seen.get(m.map.source) || 0) + 1); });
    const best = [...seen.entries()].sort((a, b) => b[1] - a[1])[0]; return best ? sd(best[0].data) : null; };
  const key = (m) => B.TEXKEY.get(m.map.source) || '';
  // (the walk colliders: a camera-only box, camSkip, is left out, as busy1812.mjs)
  const cols = G.physics.colliders.filter((c) => !c.camSkip);
  const sig = (cs) => cs.map((c) => ['x', 'z', 'top', 'hw', 'hd', 'r', 'rot'].map((k) => (typeof c[k] === 'number' ? Math.round(c[k] * 1000) : '-')).join(',') + (c.type || '')).sort();
  return { on: B.BUSY1812B, plaster: sd(TX.plasterWall.image), granite: sd(granite.image), cap: sd(cap.image), bar: mapsOf('otrbar', (m) => key(m).startsWith('tiles#c4c6c8')),
    sewer: mapsOf('sewer', (m) => /^stone/.test(key(m))), bu: mapsOf('bu_old', (m) => /^stone/.test(key(m))),
    arches: mapsOf('bl_arches', (m) => m.map.source === TX.stone.source || /ashlar|pave/.test(m.userData?.b18b || '')),
    calmed: B.CALMED.map((c) => `${c.room}:${c.key}`), ncol: cols.length, sig: sig(cols) };
});

await open(page, '?nocine'); await menu(page, 'new');
const N = await read();
await open(page, '?nocine&busy1812b=old'); await menu(page, 'new');
const O = await read();

check('the switch: on by default, off with ?busy1812b=old', N.on === true && O.on === false);
check('Esmer plaster calmer (under 60 % of the old spread)', N.plaster < O.plaster * 0.6, { new: N.plaster, old: O.plaster });
check('flat rock\'s granite calmer (under 60 %)', N.granite < O.granite * 0.6, { new: N.granite, old: O.granite });
check('Otringal\'s glass cap calmer (under 75 %)', N.cap < O.cap * 0.75, { new: N.cap, old: O.cap });
check('the otrbar floor calmer (under 75 %)', N.bar && O.bar && N.bar < O.bar * 0.75, { new: N.bar, old: O.bar });
check('a sewer\'s and the old Bù rooms\' stone calmer (under 75 %)', N.sewer < O.sewer * 0.75 && N.bu < O.bu * 0.75, { new: [N.sewer, N.bu], old: [O.sewer, O.bu] });
check('Ballastra\'s arches calmer (under 75 %)', N.arches < O.arches * 0.75, { new: N.arches, old: O.arches });
const want = ['sewer:stone', 'tavcellar:', 'bl_arches:ashlar', 'bl_gardens:pave', 'bl_gardens:kiln', 'spidercave:ugfloortex', 'butemple:stone'];
check('the rooms\' pass: these rooms\' tiles calmed (new) and none (old)', want.every((w) => N.calmed.some((c) => c.startsWith(w))) && O.calmed.length === 0, { missing: want.filter((w) => !N.calmed.some((c) => c.startsWith(w))), n: N.calmed.length, old: O.calmed.length });
const oset = new Set(O.sig), nset = new Set(N.sig), onlyN = N.sig.filter((c) => !oset.has(c)), onlyO = O.sig.filter((c) => !nset.has(c));
check('every walk collider the same both ways', N.ncol === O.ncol && N.ncol > 0 && !onlyN.length && !onlyO.length, { n: [N.ncol, O.ncol], onlyNew: onlyN.slice(0, 6), onlyOld: onlyO.slice(0, 6) });

await browser.close();
done();
