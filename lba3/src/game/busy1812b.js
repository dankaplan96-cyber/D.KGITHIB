// BUSY-1812b (the owner, 18.12: "no cacophony textures anywhere"; docs/lba-maturity/BUSY-1812b.md). What BUSY-1812
// (busy1812.js) left busy, from the eye check after it (setup/eye1812/eye1812.md), calmed at its cause:
//   plaster      the plaster wall tile (textures.js T.plasterWall: Esmer walls and domes on every isle, the Zeelich hub,
//                the desert's adobe, Citadel's plastered houses) had 26 trowel arcs, 4 scribbled cracks and 260 specks,
//                and the painted relief stretches a pale tile's faint variation to a rubble's: rings, scribbles and
//                pits 1–2 m across (moon craters, a leopard print on Knartas's domes). Now a few large soft patches in
//                the same tones, a hairline seam a tile, a few faint specks, its painted relief at 0.2 (was 0.5)
//   flat rock    the granite (quietrock.js graniteTex: Otringal's and Knartas's rock, and every terrain's flat rock
//                since QUIET-ROCK) had 2600 dots, 50 hairline dashes and 160 hard ellipses; Under Gas reads it
//                stretched ×1.7 (its dark purple: the worst). Now no dots, two soft cracks a tile (7 m), 40 large low
//                blotches, at the same mean colour; Under Gas's stretch 1.25
//   caps         the Esmer cap tile (props-esmer.js capTex: Otringal's glass roofs and every cap): no dark blotches,
//                a few very faint light ones, a faint grid (BUSY-1812 had them at 35 %)
//   canopies     Otringal's covered market (zislands.js 'canopy'): piers, canopy and counter in one calm material
//                (the concrete tile, the island's stone tone), UVs in metres (a 2.6 m tile; was the dressed brick at 1.8)
//   otrbar       the harbour bar's floor (rooms161i.js): 0.7 m checks in a soft teal (was 0.33 m, strong teal on cream)
//   rooms        sewer rooms, the tavern cellar, the Esmers' base (dorm, lobby, hall, hangar), the condenser rooms, the
//                asylum, the Temple of Bù's rooms, the spider cave and the monster room: their stone, rubble, flag and
//                cave-floor tiles calmed (calmCanvas: each block's own tone at a third of its difference from the
//                tile's mean, the joints and specks at about half) and laid larger (stone courses ×1.6). A copy for
//                those rooms only: every other room keeps its tile (regions.js finish → calmRooms)
//   Ballastra    the harbour's, the Arch District's and the gardens' decks (their pave, 'stone' at a 1.9 m tile, ~2
//                bricks a metre; the harbour's setts) as big pale flags: the concrete tile, 1.6 m a flag, the same
//                tone; the gardens' bottle kiln chimney in the calm plaster, not pebbles
//   p68          the coast where a terrace's bank met the sea dropped a cliff of whole grid cells (a saw-tooth
//                silhouette): the terrace's height now fades out over the last metres of land (principal68.js)
// No new texture where one would do (the plaster, the granite and the cap tile are drawn differently, not twice); the
// rooms' calm copies replace their tiles in those rooms (the old ones are drawn anyway, for the rooms that keep them).
// No new draw, pass or program; nothing per frame. Every collider, door and route as it was.
// `?busy1812b=old`: today's look exactly.

export const BUSY1812B = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('busy1812b') !== 'old'; } catch { return true; } })();

export const B18B = {
  plasterPaint: 0.2,        // the plaster wall's painted relief (textures.js PAINT; was 0.5)
  graniteMean: [184.9, 182, 173.7],   // the old granite tile's mean colour (sRGB, 0–255): the calm one is brought to it
  vivid: 1.25,              // Under Gas's granite stretch (quietrock.js PLACE; was 1.7)
  canopy: { tex: 'concrete', color: '#d6c8d0', tile: 2.6 },   // Otringal's market canopies (stone #ecdce4 at the dressed brick's mean)
  otrFloor: { a: '#c4c6c8', b: '#9cbcbe', grout: '#8c9094', n: 4, tile: 2.8 },   // the bar's floor (was b #3a8a9a, grout #5a5e64, 6 a 2 m tile)
  room: { stone: 0.62, rubble: 0.75, tiles: 0.8, cave: 1 },   // the rooms' tiles: repeat factor (1/size)
  pave: { tile: 1.6 },      // Ballastra's flags (m)
  coastFade: 0.065,           // p68: a terrace's height fades over this much of the island's ellipse (~8 m) before the coast
};

// the plaster wall, calm (textures.js T.plasterWall). x: 2D context, S its size, r the tile's random stream,
// h: { wrap, speckle, blotches } (textures.js helpers). The same base and tones as the old drawing
export function calmPlaster(x, S, r, h) {
  x.fillStyle = '#f2e8d2'; x.fillRect(0, 0, S, S);
  h.blotches(x, S, r, 12, ['#e8dcc2', '#fbf4e4', '#eadcbe', '#f6ead0'], 60, 130, 0.35);
  // a hairline seam, nearly level, the full width of the tile (wrapped): one every tile's height (2.2 m on a wall)
  x.strokeStyle = 'rgba(170,150,120,0.13)'; x.lineWidth = 1;
  for (let i = 0; i < 1; i++) {
    const y0 = r() * S, a = (r() - 0.5) * 6;
    h.wrap(S, (ox, oy) => { x.beginPath(); x.moveTo(ox, y0 + oy); for (let k = 1; k <= 8; k++) x.lineTo(ox + (k * S) / 8, y0 + oy + Math.sin(k * 1.3 + a) * 1.2 + (a * k) / 8); x.stroke(); });
  }
  h.speckle(x, S, r, 60, ['#ddd0b4', '#fffaf0'], 0.25, 0.3);
}

// the granite, calm (quietrock.js graniteTex): no dots, a few soft cracks, large low blotches; then its mean brought to
// the old tile's (B18B.graniteMean), so every place's tint (tileTint) and Otringal's and Knartas's rock read as before
export function calmGranite(x, S, r) {
  x.fillStyle = '#bcb8b0'; x.fillRect(0, 0, S, S);
  const w9 = (fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) fn(ox, oy); };
  for (let i = 0; i < 40; i++) {
    const px = r() * S, py = r() * S, w = 70 + r() * 150, hh = 40 + r() * 80, rot = r() * 3, t = r();
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    const c = t < 0.45 ? '226,224,218' : t < 0.8 ? '140,138,130' : '156,160,146';
    g.addColorStop(0, `rgba(${c},0.2)`); g.addColorStop(1, `rgba(${c},0)`);
    w9((ox, oy) => { x.save(); x.translate(px + ox, py + oy); x.rotate(rot); x.scale(w / 2, hh / 2); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); });
  }
  x.strokeStyle = 'rgba(90,88,80,0.3)'; x.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    let px = r() * S, py = r() * S; const pts = [[px, py]];
    for (let k = 0; k < 9; k++) { px += 14 + r() * 22; py += (r() - 0.5) * 16; pts.push([px, py]); }
    w9((ox, oy) => { x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(a + ox, b + oy) : x.moveTo(a + ox, b + oy))); x.stroke(); });
  }
  meanTo(x, S, S, B18B.graniteMean);
}

// the Esmer cap, calm (props-esmer.js capTex): the base, a few very faint large light patches, a faint grid
export function calmCapB(x, S, base, hi, r) {
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 8; i++) {
    const px = r() * S, py = r() * S, rr = 24 + r() * 30;
    x.globalAlpha = 0.07; x.fillStyle = hi;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); x.ellipse(px + ox, py + oy, rr, rr * 0.7, 0, 0, 7); x.fill(); }
  }
  x.globalAlpha = 0.07; x.strokeStyle = '#1e2a2a'; x.lineWidth = 1;
  for (let v = 0; v <= S; v += 16) { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); x.stroke(); }
  x.globalAlpha = 1;
}

// each channel scaled so the canvas's mean is m (sRGB 0–255)
function meanTo(x, W, H, m) {
  const im = x.getImageData(0, 0, W, H), d = im.data, s = [0, 0, 0], n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; }
  const k = s.map((v, i) => m[i] / (v / n));
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, Math.round(d[i + c] * k[c]));
  x.putImageData(im, 0, 0);
}

// a calm copy of a tile's canvas: its broad tones (a blur about half a block wide, wrapped) pulled toward the tile's mean
// by kLow, the fine detail (joints, edges, specks) by kHigh. Seamless; the same mean
export function calmCanvas(src, { kLow = 0.35, kHigh = 0.55, blur = 0.06 } = {}) {
  const W = src.width, H = src.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, W, H), d = im.data;
  const t = document.createElement('canvas'); t.width = W * 3; t.height = H * 3;
  const tx = t.getContext('2d'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tx.drawImage(src, i * W, j * H);
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const bx = b.getContext('2d'); bx.filter = `blur(${Math.max(1, Math.round(W * blur))}px)`; bx.drawImage(t, -W, -H); bx.filter = 'none';
  const bd = bx.getImageData(0, 0, W, H).data, m = [0, 0, 0], n = W * H;
  for (let i = 0; i < d.length; i += 4) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; }
  for (let k = 0; k < 3; k++) m[k] /= n;
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) {
    const lo = bd[i + k], v = m[k] + (lo - m[k]) * kLow + (d[i + k] - lo) * kHigh;
    d[i + k] = Math.max(0, Math.min(255, Math.round(v)));
  }
  x.putImageData(im, 0, 0);
  return c;
}

// ------------------------------------------------------------------ the rooms (regions.js finish → calmRooms)
// a texture's key, set where it is made (props.js tex, underground.js floorTex): the rooms' rules find their tiles by it
export const TEXKEY = new Map();   // image source → key
export function keyTex(t, key) { if (t?.source) TEXKEY.set(t.source, key); return t; }   // (both ways: a lookup only, no look)

const STONE_ROOMS = /^(sewer\w*|tavcellar|bu_old|bu_ship|bu_cata|buhall|butemple|esmerdorm|esmerlobby|esmerbase|esmerhangar|condA|condB|asylum)$/;
const CAVE_ROOMS = /^(spidercave|monsterroom)$/;
const BALLASTRA = /^(ballastra|bl_arches|bl_gardens)$/;
// the decks' pave on Ballastra (harbor.js, arches.js, gardens.js: 'stone' or the harbour's 'cobble' in these tones)
const PAVE = new Set(['f0e4c8', 'd8ccb0', 'eadfc6', 'efe2c4', 'e8dcc0', 'e8dcc2', 'f4e4c4']);
const KILN = 'd4906a';

// the rule for a material's map in a room: { canvas: () => calm canvas, k: repeat factor, map?: a whole texture to use,
// color?: factor on the colour } or null
function ruleFor(id, m, T) {
  const src = m.map?.source; if (!src) return null;
  if (STONE_ROOMS.test(id) || CAVE_ROOMS.test(id)) {
    const key = TEXKEY.get(src) || '';
    if (/^stone/.test(key)) return { key, k: B18B.room.stone, calm: { kLow: 0.3, kHigh: 0.55, blur: 0.06 } };
    if (/^rubble/.test(key)) return { key, k: B18B.room.rubble, calm: { kLow: 0.4, kHigh: 0.5, blur: 0.05 } };
    if (/^tiles/.test(key) && STONE_ROOMS.test(id)) return { key, k: B18B.room.tiles, calm: { kLow: 0.4, kHigh: 0.6, blur: 0.05 } };
    if (/^ugfloortex/.test(key)) return { key, k: B18B.room.cave, calm: { kLow: 0.45, kHigh: 0.35, blur: 0.04 } };
    return null;
  }
  if (BALLASTRA.test(id)) {
    const hex = m.color?.getHexString?.();
    if ((src === T.stone?.source || src === T.cobble?.source) && PAVE.has(hex)) return { key: 'pave', tex: T.concrete, k: 1, tile: B18B.pave.tile, lum: [T.concrete, src === T.stone?.source ? T.stone : T.cobble] };
    if (src === T.rubble?.source && hex === KILN) return { key: 'kiln', tex: T.plasterWall, k: 1, lum: [T.plasterWall, T.rubble] };
    // the rest of its limestone (the quay's ashlar, its copings and the terraces laid in them, look.js BM.stone/BM.cap):
    // the same stone, its blocks larger and quieter
    if (src === T.stone?.source) return { key: 'ashlar', k: B18B.room.stone, calm: { kLow: 0.3, kHigh: 0.5, blur: 0.06 } };
  }
  return null;
}

const CALM_TEX = new Map(), CALM_MAT = new Map();
const lumOf = (t) => {
  const im = t.image; if (!im?.width) return 1;
  const c = document.createElement('canvas'), N = 64; c.width = c.height = N;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
  let s = 0; for (let i = 0; i < d.length; i += 4) { const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; s += l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4; }
  return s / (N * N);
};
// a texture like `t` (its wrap, filters, colour space, offset) on the calm canvas, its repeat times k
function calmTexLike(t, R, THREE) {
  let base = CALM_TEX.get(R.key + '|' + t.source.uuid);
  if (!base) {
    if (R.tex) base = R.tex;
    else {
      base = new THREE.CanvasTexture(calmCanvas(t.source.data, R.calm));
      base.colorSpace = t.colorSpace; base.wrapS = t.wrapS; base.wrapT = t.wrapT; base.anisotropy = t.anisotropy; base.name = (t.name || R.key) + '-b18b';
      keyTex(base, R.key + '-b18b');
    }
    CALM_TEX.set(R.key + '|' + t.source.uuid, base);
  }
  // (a texture object on the same source, its version kept: no new upload, as textures.js cloneTex)
  const v = base.source.version, c = base.clone(); c.needsUpdate = true; c.source.version = v;
  c.wrapS = t.wrapS; c.wrapT = t.wrapT;
  c.repeat.copy(t.repeat).multiplyScalar(R.k); c.offset.copy(t.offset); c.rotation = t.rotation; c.center.copy(t.center);
  return c;
}

// the calm material for m in room id (cached), or null when no rule takes it
function calmMat(id, m, T, THREE) {
  const R = ruleFor(id, m, T); if (!R) return null;
  const key = m.uuid + '|' + (BALLASTRA.test(id) ? 'bl' : 'room');
  if (CALM_MAT.has(key)) return CALM_MAT.get(key);
  const c = m.clone();
  for (const k of ['onBeforeCompile', 'customProgramCacheKey']) if (Object.prototype.hasOwnProperty.call(m, k)) c[k] = m[k];
  const old = m.map;
  c.map = calmTexLike(old, R, THREE);
  if (R.tile) c.map.repeat.multiplyScalar(1 / R.tile);   // (UVs in metres: one flag a tile)
  if (m.emissiveMap && m.emissiveMap.source === old.source) c.emissiveMap = c.map;
  if (R.tex) { c.normalMap = null; c.aoMap = null; c.normalScale?.set?.(1, 1); }
  else if (m.normalMap && m.normalMap !== old) {   // (its relief on the same blocks, as large, and softer)
    const n = m.normalMap, v = n.source.version, nc = n.clone(); nc.needsUpdate = true; nc.source.version = v;
    nc.repeat.copy(n.repeat).multiplyScalar(R.k); c.normalMap = nc; c.normalScale.copy(m.normalScale).multiplyScalar(0.6);
  }
  if (R.lum) { const k = lumOf(R.lum[1]) / Math.max(1e-3, lumOf(R.lum[0])); c.color.multiplyScalar(k); }
  c.name = (m.name || '') + ' (BUSY-1812b)';
  c.userData = { ...m.userData, b18b: R.key };
  c.needsUpdate = true;
  CALM_MAT.set(key, c);
  return c;
}

// after an area's build: its rooms' busy tiles calmed (BUSY1812B only). rooms: { id: room }, T: textures(), THREE
export const CALMED = [];   // (tests: { room, key, n } per room and rule)
export function calmRooms(rooms, T, THREE) {
  if (!BUSY1812B) return;
  for (const [id, R] of Object.entries(rooms || {})) {
    if (!R?.group || !(STONE_ROOMS.test(id) || CAVE_ROOMS.test(id) || BALLASTRA.test(id))) continue;
    const seen = {};
    R.group.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || !o.material) return;
      const one = (m) => { const c = m && calmMat(id, m, T, THREE); if (c) seen[c.userData.b18b] = (seen[c.userData.b18b] || 0) + 1; return c || m; };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
    for (const [key, n] of Object.entries(seen)) CALMED.push({ room: id, key, n });
  }
}
