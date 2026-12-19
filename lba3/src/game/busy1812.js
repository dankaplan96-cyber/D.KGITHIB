// BUSY-1812 (the owner, 18.12: "no cacophony textures anywhere in the game"; docs/lba-maturity/BUSY-1812.md). Busy, messy
// surfaces calmed at their shared causes, from the scout's ranked list (setup/busy1812/busy1812.md):
//   steep rock   the cliff tile (textures.js T.cliff, every terrain's steep faces but Otringal's and Knartas's granite,
//                and Citadel's cliff rocks) drawn calm: broad soft strata, a few large low-contrast plates, a few long
//                hairline cracks, its painted relief at half; the faces read it at 0.1 repeats a metre (was 0.14), the
//                cliff rocks too (rockdepth.js), so a rock and the face behind it stay one stone. Each place keeps its own
//                rock colour (the terrain's vertex colours and STONE-1512's hue are unchanged; QUIET-ROCK's flat tint is
//                worked out from the tile as before). Platform's terraced strata are these faces.
//   coping       Citadel's quay, pier and promenade copings: one straight run of pale dressed stone (the concrete tile,
//                already drawn by the bollards), UVs in metres, a joint every ~2.4 m; the quay's 0.9 m blocks, each its
//                own brick tile at its own brightness, gone (a straight slab along the face, three chords round each corner)
//   caps         the Esmer caps' painted blotches and tesserae grid at 35 % of their strength (Otringal's long cap
//                roof read as a leopard print)
//   Celebration  the old temple building (the lantern makers' store): its dressed stone in courses 1.7× larger
//   harbour shed Doran's shed in the quay's dressed stone under its plank roof: two materials, not pebbles beside brick
//   bricks       Otringal's paving (its ramp) and the Desert's grey tower and horned pillars: larger setts and bricks
// No new texture (the cliff tile, the cap tile are drawn differently, not twice), no draw, pass or per-frame work: the
// terrain's two sampling scales are uniforms. Every collider, door and route as it was.
// `?busy1812=old`: today's look exactly (the old tile drawing, the old shader text, the old pieces).

export const BUSY1812 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('busy1812') !== 'old'; } catch { return true; } })();

export const B18 = {
  rockS: 0.1,          // steep faces' repeats a metre (old 0.14: a 7 m tile, 3 repeats across a 20 m bluff)
  cliffPaint: 0.45,    // the cliff tile's painted relief (textures.js PAINT; old 0.9)
  paveS: 0.25,         // the terrain's paving repeats a metre (as before) unless an island gives its own
  paveOtringal: 0.16,  // Otringal's setts ~1.6× larger (its ramp and plaza)
  cope: { tex: 'concrete', color: '#ece6dc', tile: 2.6, seg: 2.4, gap: 0.014 },
  capK: 0.35,          // the caps' blotches and grid strength
  templeK: 1.7,        // Celebration's old temple: its dressed stone's courses 1.7× larger (the same tile, tint and relief)
  shedWall: 'fortStone',
  desertTile: 3.2,     // the Desert tower's and pillars' stone (old 1.8 and 1)
};

// the cliff tile, calm: same base and mean as the old drawing (#8e8796, grey-violet; tinted per place by vertex colours)
// x: the 2D context, N its size, r the tile's own random stream, h: { wrap, speckle, blotches } (textures.js helpers)
export function calmCliff(x, N, r, h) {
  x.fillStyle = '#8e8796'; x.fillRect(0, 0, N, N);
  // broad strata: few, tall, close in tone, gently wavy
  let y = 0;
  while (y < N) {
    const bh = 46 + r() * 84, tone = r();
    x.fillStyle = tone < 0.33 ? '#878090' : tone < 0.66 ? '#968f9e' : '#8e8796';
    const ph = r() * 6;
    h.wrap(N, (ox, oy) => { x.beginPath(); x.moveTo(ox, y + oy); for (let k = 0; k <= N; k += 32) x.lineTo(k + ox, y + oy + Math.sin(k * (Math.PI * 2 / N) * 2 + ph) * 5); x.lineTo(N + ox, y + bh + oy); x.lineTo(ox, y + bh + oy); x.fill(); });
    y += bh;
  }
  // soft weathering patches
  h.blotches(x, N, r, 16, ['#9a93a4', '#827b8c', '#948a96'], 50, 120, 0.35);
  // a few large plates: low contrast, a soft lit top edge
  for (let i = 0; i < 26; i++) {
    const px = r() * N, py = r() * N, w = 60 + r() * 90, ph = 26 + r() * 34;
    const pts = [[0, 0], [w * (0.4 + r() * 0.2), -ph * (0.15 + r() * 0.2)], [w, r() * ph * 0.15], [w * (0.6 + r() * 0.2), ph], [w * 0.1, ph * (0.75 + r() * 0.2)]];
    const tone = r();
    x.fillStyle = tone < 0.5 ? 'rgba(206,200,214,0.14)' : 'rgba(78,70,90,0.12)';
    h.wrap(N, (ox, oy) => { x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(px + a + ox, py + b + oy) : x.moveTo(px + a + ox, py + b + oy))); x.closePath(); x.fill(); });
    x.strokeStyle = 'rgba(236,232,242,0.16)'; x.lineWidth = 2;
    h.wrap(N, (ox, oy) => { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + pts[1][0] + ox, py + pts[1][1] + oy); x.lineTo(px + pts[2][0] + ox, py + pts[2][1] + oy); x.stroke(); });
  }
  // a few long hairline cracks, along the strata
  x.strokeStyle = 'rgba(56,48,64,0.3)'; x.lineWidth = 1.5;
  for (let i = 0; i < 20; i++) {
    let px = r() * N, py = r() * N;
    const pts = [[px, py]];
    for (let k = 0; k < 6; k++) { px += 18 + r() * 30; py += (r() - 0.5) * 7; pts.push([px, py]); }
    h.wrap(N, (ox, oy) => { x.beginPath(); pts.forEach(([a, b], k) => (k ? x.lineTo(a + ox, b + oy) : x.moveTo(a + ox, b + oy))); x.stroke(); });
  }
  h.speckle(x, N, r, 420, ['#d0cad6', '#625a6e', '#aaa3b2'], 0.22, 0.3);
}

// the Esmer cap, calm: the same base, its blotches and tesserae grid at B18.capK of their strength
export function calmCap(x, S, base, hi, r) {
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) {
    const px = r() * S, py = r() * S, rr = 4 + r() * 14, rot = r() * 3;
    x.globalAlpha = (0.25 + r() * 0.25) * B18.capK; x.fillStyle = r() < 0.6 ? hi : '#1e2828';
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); x.ellipse(px + ox, py + oy, rr, rr * 0.7, rot, 0, 7); x.fill(); }
  }
  x.globalAlpha = 0.16 * B18.capK; x.strokeStyle = '#1e2a2a'; x.lineWidth = 1;
  for (let v = 0; v <= S; v += 8) { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, S); x.moveTo(0, v); x.lineTo(S, v); x.stroke(); }
  x.globalAlpha = 1;
}

// a straight coping run of length L along its local z, cut into dressed stones about B18.cope.seg long with a thin joint:
// [{ len, off }] (off: the stone's centre along z from the run's centre). One stone when the run is short.
export function copeStones(L) {
  const { seg, gap } = B18.cope, n = Math.max(1, Math.round(L / seg)), s = L / n;
  return Array.from({ length: n }, (_, i) => ({ len: s - (n > 1 ? gap : 0), off: -L / 2 + s * (i + 0.5) }));
}

// (tests/busy1812.mjs: each coping stone laid on Citadel's quay face and promenade, in world metres: its run, centre,
//  top, turn and length)
export const COPE18 = [];
