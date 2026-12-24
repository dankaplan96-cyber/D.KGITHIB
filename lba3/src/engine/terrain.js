// Heightfield terrain. Gameplay height queries interpolate the exact same
// triangles that are rendered, so feet never float or sink.
import * as THREE from 'three';
import { dlHook } from './depthlook.js';
import { farTex } from './textures.js';
import { BUSY1812, B18 } from '../game/busy1812.js';
import { texround } from './texround2312.js';
import { GARBAGE2412, boxOnce } from './garbage2412.js';

// SHADE-COST: the terrain shader's switches. The game runs with the defaults; the others exist for the benchmark's GPU
// lines (benchgpu.js: each prices one of them on the laptop) and the probes' pixel A/B. A change compiles another program
// (customProgramCacheKey): the caller prepares it (warmGraphics) before the frame that draws it.
//   grassSkip  the grass tile is read only where its colour is used (true; false: on every terrain pixel, as before)
//   nrmVarying the world normal for the rock's triplanar weights as its own varying (false: from the view-space normal)
//   diag       'implicit' the reads as before PERF-GPU 3 (every tile read on every pixel, implicit-gradient texture2D);
//              'grass'    one grass read and no splat (what the splat costs); 'unlit' the splat without lighting or
//              shadow (what the lighting costs on the terrain) — diagnostics, never in play
//   sunLambert (trade-off, off) the sun lights the terrain without its specular term (GGX): diffuse only
export const TERRAIN_SHADE = { grassSkip: true, nrmVarying: false, diag: null, sunLambert: false };
const MATS = new Set();   // (the terrains' splat materials: a switch marks them for a new program)
// QUIET-ROCK (docs/lba-maturity/QUIET-ROCK.md; the user 26.11: the quiet granite game-wide): a terrain may read its
// flat rock (the triplanar's read from above) from another tile (textures.rockTop), times a tint (textures.rockTopK).
// tileTint(a, b): that tint for tile b to take tile a's mean colour, per channel in linear light (what the shader
// reads), so the vertex colours, the splat and the rock's edge wobble (dot(rock, 1/3)) stay as they were on average.
// Read once per pair from the tiles' canvases (512²: a few ms), at the first build that asks.
const TINTS = new Map();
const linMean = (t) => {
  const img = t.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, L = new Float32Array(256), s = [0, 0, 0];
  for (let i = 0; i < 256; i++) { const v = i / 255; L[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  for (let i = 0; i < d.length; i += 4) { s[0] += L[d[i]]; s[1] += L[d[i + 1]]; s[2] += L[d[i + 2]]; }
  return s.map((v) => v / (d.length / 4));
};
const MEANS = new Map(), linMeanOf = (t) => { if (!MEANS.has(t.uuid)) MEANS.set(t.uuid, linMean(t)); return MEANS.get(t.uuid); };   // (ROCK-EDGES)
export function tileTint(a, b) {
  const k = a.uuid + b.uuid;
  if (!TINTS.has(k)) { let r = [1, 1, 1]; try { const ma = linMean(a), mb = linMean(b); r = ma.map((v, i) => v / mb[i]); } catch { /* unreadable: no tint */ } TINTS.set(k, r); }
  return TINTS.get(k);
}
// STONE-1512: a per-channel multiplier that gives a tile whose mean colour (linear light) is m the hue h at m's brightness
// (the mean of its channels): the natural rock's violet taken to the stone family's warm grey, its light and dark kept
export const hueK = (m, h) => { if (!h) return [1, 1, 1]; const L = (m[0] + m[1] + m[2]) / 3, H = (h[0] + h[1] + h[2]) / 3; return h.map((v, i) => (v / H) * L / Math.max(1e-4, m[i])); };
export const texMean = (tex) => { try { return linMeanOf(tex); } catch { return null; } };   // (STONE-1512: ground1512.js, the relief's colours)
export const rockHue = (tex, h) => { try { return hueK(linMeanOf(tex), h); } catch { return [1, 1, 1]; } };
export function setTerrainShade(k, v) { if (TERRAIN_SHADE[k] === v) return false; TERRAIN_SHADE[k] = v; for (const m of MATS) m.needsUpdate = true; return true; }
const shadeKey = (S) => 'terrain-splat' + (S.grassSkip ? '' : '-g') + (S.nrmVarying ? '-n' : '') + (S.diag ? '-' + S.diag : '') + (S.sunLambert ? '-sl' : '') + (LAWN_EDGE ? '-le' : '') + (ROCK_EDGE ? '-re' : '');
// LAWN-EDGES-2 (P135, ?lawnedge=new; off by default): the grass/soil split cut per pixel by a per-vertex signed distance
// to the lawn's edge (the `lawn` attribute, Terrain._edgeChannels), as LAWN-EDGES cuts the paving. Off: no attribute, no
// work, the shader's text as before.
// (LAWN-EDGES-2, the user's pick 26.11: smooth grass/soil edges are the default; ?lawnedge=old brings back the stepped edge)
export const LAWN_EDGE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('lawnedge') !== 'old'; } catch { return true; } })();
const LAWN_WOB = 0.1;   // (m: the edge's wobble by the grass tile's brightness, so it reads painted, not ruled)
// ROCK-EDGES (docs/lba-maturity/ROCK-EDGES.md): LAWN-EDGES-2's traced edge for two more
// channels, the rock's edge (the rock's share, re-split per pixel: rk) and the paving's (its share of the ground that is
// not rock: pk) — the `rockedge` attribute, [rock distance, rock strength, paving distance, paving strength] per grid
// point (Terrain._edgeChannels). Off: no attribute, no work, the shader's text as before. Where LAWN-EDGES' own paving
// line runs (Citadel's streets, vEdge), its cut (EDGE_CUT) still decides, as before.
// (ROCK-EDGES, the user's pick 26.11: smooth rock and paving edges are the default; ?rockedge=old brings back the old split)
// DP1-BREAK (docs/world-polish.md "Desert Island", FEEDBACK-REGISTRY row 332): a splat weight that is NaN (a place's
// mask divided 0 by 0) is dropped at the point, and a point left with no weight is the base ground: a NaN
// drew the ground pure black over a metre round it (Desert Island's cemetery, a black bar along its east wall).
// `?dp1fix=old`: as before.
const SPLAT_NAN = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dp1fix') !== 'old'; } catch { return true; } })();
export const ROCK_EDGE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('rockedge') !== 'old'; } catch { return true; } })();
const ROCK_WOB = 0.1, PAVE_WOB = 0.1;   // (m: the rock's edge wobbled by the rock tile's brightness about its mean (uRockMid), the paving's by the grass tile's; 0.25 drew the granite's dark specks as a dotted fringe outside the line)
const RB = (0.25 + ROCK_WOB).toFixed(3), PB = (0.25 + PAVE_WOB).toFixed(3);   // (m: beyond these on the outer side the cut is 0 whatever the wobble)
// the rock's share: the old split (the share plus the tile's wobble, on a short ramp: across a ~1 m triangle the grid's
// saw-tooth) or ROCK-EDGES' cut at the rock distance 0, times the old split on the rock's own strength (a faint rock
// stays faint inside its edge). `rest` (the rest's share) must be set before; where it is ~0 (a triangle all rock:
// WA-12's patches, the desert's outcrops, Otringal's turf) the rock stays whole, or the shares would sum under 1.
const ROCK_SPLIT = (gate) => ROCK_EDGE
  ? `float rb = dot(rock, vec3(0.333)), ra = clamp(rw.x * 0.6, 0.004, 0.25);
          float rk = ${gate ? `vRockE.x < ${RB}` : 'true'} ? max((1.0 - smoothstep(-ra, ra, vRockE.x + (rb - uRockMid) * ${ROCK_WOB.toFixed(3)})) * smoothstep(0.38, 0.52, vRockE.y + (rb - 0.5) * 0.3), 1.0 - rest * 50.0) : 0.0;`
  : null;
// the paving's share of the rest (needs ns, gtex): the old split, or ROCK-EDGES' cut at the paving distance 0, times
// the old split on the paving's own strength
const PAVE_SPLIT = `          if (ns - sp2 > 0.001 && (sp2 > 0.001 || vRockE.z < ${PB})) {
            float pa = clamp(rw.y * 0.6, 0.004, 0.25), pg = dot(gtex, vec3(0.333)) - 0.42;
            float pk = (1.0 - smoothstep(-pa, pa, vRockE.z + pg * ${PAVE_WOB.toFixed(3)})) * smoothstep(0.4, 0.6, vRockE.w + pg * 0.25);
            float ok = ns * (1.0 - pk) / (ns - sp2);
            sp.x *= ok; sp.y *= ok; sp.w *= ok; sp2 = ns * pk;
          }`;
// the grass/soil split: the old one (the vertex shares' ratio re-split at 0.5 on a short ramp: across a ~1 m triangle,
// the grid's saw-tooth) or LAWN-EDGES-2's cut at the lawn distance 0 (lk: the soil's share, also for EDGE_CUT below)
const LAWN_SPLIT = LAWN_EDGE ? `          float gs = sp.x + sp.w;
          float la = clamp(lw * 0.6, 0.004, 0.25);   // (LAWN-EDGES-2: lk, the soil's share: the cut at the lawn's edge, times the old split's on the soil's own strength)
          float gw = dot(gtex, vec3(0.333)) - 0.42;
          float lk = (1.0 - smoothstep(-la, la, vLawn.x + gw * ${LAWN_WOB.toFixed(3)})) * smoothstep(0.42, 0.58, vLawn.y + gw * 0.35);
          sp.x = gs * (1.0 - lk); sp.w = gs * lk;` : `          float gs = sp.x + sp.w;
          if (gs > 0.001) {
            float d = sp.w / gs + (dot(gtex, vec3(0.333)) - 0.42) * 0.35;
            float dk = smoothstep(0.42, 0.58, d);
            sp.x = gs * (1.0 - dk); sp.w = gs * dk;
          }`;

// STONE-1412 (FEEDBACK-REGISTRY row 364; the owner, 14.12: "the transition between the earth and the grass is too sharp;
// the grass has no texture, and neither does the earth"): a terrain built with `ground1412` (Citadel's; the game's
// ?stone1412=old: off) draws, in the same draw and the same program count (its own key instead of the old one):
//   the grass/soil edge as a band: LAWN-EDGES-2's cut moved by two octaves of value noise (features ~0.9 m and ~0.27 m,
//     up to ~±0.6 m), so the line wanders, and inside 1.3 m of grass beside it patches of earth show through, fewer
//     the further in (grass thinning into the path)
//     the cut itself a ~0.3 m blend, the grass darker over the last 0.4 m into the earth
//   the grass's colour varied: darker and lighter clumps (noise ~2 m), a faint yellow-blue hue drift, and the blades of
//     a second read of its own tile at 2.9× under the first (a finer, turned pattern; mipmapped, so far off it is ~1)
//   the earth's: its tone in patches (noise ~1.5 m), a grain from a second read of its own tile at 3.3×, turned, and
//     small light stones (one in about seventeen 14 cm cells, 3–5 cm, oval, turned, an uneven outline, warm, a dark rim) faded out beyond the distance a stone
//     still covers a pixel
// No light, no draw, no texture is added; two texture reads where grass or earth is drawn and some arithmetic. On Low
// (world.js setDetail, a uniform) the grass's and the earth's detail is skipped; the soft band stays.
const G1412_PRE = `
uniform float uG1412;
float h1412(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n1412(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1412(i), h1412(i + vec2(1.0, 0.0)), f.x), mix(h1412(i + vec2(0.0, 1.0)), h1412(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
// TEXROUND-2312 (row 454; ?texround2312=old-ground, =old-ground2: the text as before), on the terrains that ask for it (t2312: true,
// Citadel's and the Desert Island's; 'all' or 'edge', the later islands', texround2312.js ground2312; every other's text and
// program key as before):
//   grain   the rock and the sand had one tile each, 70 texels a metre where the screen shows a hundred, and nothing finer
//           (the grass and the earth have a second read since STONE-1412): two sizes of soft grain by arithmetic, no
//           texture read, each gone before a grain is under two pixels, so it cannot crawl
//   edge    where the rock meets the rest its traced line was a chain of straight half-metre pieces: it wanders by up to
//           ~0.4 m along the ground, in waves of 2 m, 0.7 m and 0.3 m, gently (steeper, it broke off islands of rock in
//           the sand); less the steeper the face, so nothing runs down a cliff; not beside paving, a laid
//           line is straight; on level ground it blends over ~5 cm
// uG1412 2 (High): both; 1 (Balanced): the edge alone (the grain is 0.015 to 0.075 ms of the RTX 4060 a frame, many times
// that on a small card); 0 (Low): none of it. 'edge': the edge alone, on High too; its text has no grain.
const GROUND_2312 = texround('ground') && ROCK_EDGE;
const T2312_PRE = `
float g2312(vec2 p, float px) {
  float g = 0.0;
  if (px < 0.03) g += (n1412(p * 17.0) - 0.5) * (1.0 - smoothstep(0.24, 0.5, px * 17.0));
  if (px < 0.0105) g += (n1412(p * 47.0 + 7.0) - 0.5) * 0.9 * (1.0 - smoothstep(0.24, 0.5, px * 47.0));
  return g;
}
`;
const EDGE_2312 = (wn) => `
          float re23 = 0.0, rs23 = 0.0;
          if (uG1412 > 0.5 && abs(vRockE.x) < 0.9) {
            float ny23 = normalize(abs(${wn})).y, up23 = min(1.0, ny23 * 1.25) * smoothstep(0.12, 0.3, ny23) * smoothstep(0.1, 0.45, vRockE.z);
            if (up23 > 0.0) { re23 = up23 * ((n1412(vWPos.xz * 0.5 + 61.0) - 0.5) * 0.5 + (n1412(vWPos.xz * 1.4 + 23.0) - 0.5) * 0.3 + (n1412(vWPos.xz * 3.5 + 5.0) - 0.5) * 0.08); rs23 = smoothstep(0.9, 0.975, ny23) * 0.03; }
          }`;
const LAWN_SPLIT_1412 = `          float gs = sp.x + sp.w;
          float la = clamp(lw * 0.6, 0.004, 0.25);
          float gw = dot(gtex, vec3(0.333)) - 0.42;
          float lstr = smoothstep(0.42, 0.58, vLawn.y + gw * 0.35), ld = vLawn.x + gw * ${LAWN_WOB.toFixed(3)}, lk;
          if (gs > 0.001 && vLawn.x > -1.2 && vLawn.x < 2.1) {   // (the noise only where the band can reach: far off, the same cut without it)
            float nA = n1412(vWPos.xz * 1.1), nB = n1412(vWPos.xz * 3.7 + 17.0), nC = n1412(vWPos.xz * 2.3 + 5.0);
            ld += (nA - 0.5) * 0.9 + (nB - 0.5) * 0.35;
            float lcut = 1.0 - smoothstep(-la - 0.13, la + 0.13, ld);   // (a ~0.3 m blend, not a step)
            float lpat = ld > -0.15 ? smoothstep(-0.05, 0.05, nC - 0.56 - max(ld, 0.0) * 0.34) : 0.0;   // (earth through the grass, near the edge)
            lk = max(lcut, lpat) * lstr;
          } else lk = (1.0 - smoothstep(-la - 0.13, la + 0.13, ld)) * lstr;
          sp.x = gs * (1.0 - lk); sp.w = gs * lk;`;
// STONE-1512 (src/game/stone1512.js; ?stone1512=old: STONE-1412's text above as it was): the same ground for every island
// built with `ground1512` (its tones), its own program key (one for all of them); the differences from STONE-1412's:
//   the numbers per island are uniforms (uG15Grass, uG15Earth, uG15Stone: Citadel's are STONE-1412's constants)
//   the soft band (uBand 1, Citadel, as approved: on Low too) or, on another island, only with the detail (uBand 0: on
//     Low the plain cut, LAWN_SPLIT's own arithmetic)
//   LAWN-EDGES' earth band along the paving (the town's plots): its grass side wanders and blends as the lawn's edge does (with the detail: Balanced and up),
//     with patches of earth through the grass beside it; the paving's own line (pe) stays straight (kerbs stand on it)
//   the natural rock's faces times uRockK (the flat rock's tint is uRockTop): a hue, the brightness kept (the rock's
//     traced line and wobble unchanged)
const G1512_PRE = `
uniform vec4 uG15Grass, uG15Earth, uG15Stone, uG15Patch; uniform float uBand; uniform vec3 uRockK, uDirtMean;
`;
const LAWN_SPLIT_1512 = `          float gs = sp.x + sp.w;
          float la = clamp(lw * 0.6, 0.004, 0.25);
          float gw = dot(gtex, vec3(0.333)) - 0.42;
          float bw = max(uG1412, uBand) > 0.5 ? 0.13 : 0.0;   // (STONE-1512: the band's blend; 0: the plain cut)
          float lstr = smoothstep(0.42, 0.58, vLawn.y + gw * 0.35), ld = vLawn.x + gw * ${LAWN_WOB.toFixed(3)}, lk;
          if (bw > 0.0 && gs > 0.001 && vLawn.x > -1.2 && vLawn.x < 2.1) {
            float nA = n1412(vWPos.xz * 1.1), nB = n1412(vWPos.xz * 3.7 + 17.0), nC = n1412(vWPos.xz * 2.3 + 5.0);
            ld += (nA - 0.5) * 0.9 + (nB - 0.5) * 0.35;
            float lcut = 1.0 - smoothstep(-la - bw, la + bw, ld);
            float lpat = ld > -0.15 ? smoothstep(-0.05, 0.05, nC - 0.56 - max(ld, 0.0) * 0.34) : 0.0;
            lk = max(lcut, lpat) * lstr;
          } else lk = (1.0 - smoothstep(-la - bw, la + bw, ld)) * lstr;
          sp.x = gs * (1.0 - lk); sp.w = gs * lk;`;
// The splat's shader text for the switches above: { vpre, vert, fpre, frag, light?, out? }.
// Per terrain pixel (SHADE-COST, measured on Citadel's street at Medium on battery, SwiftShader counts: 1.91 reads of
// the five tiles a pixel before, 1.28 after): the rock's 3 triplanar reads where its weight can be > 0, the grass where
// its colour is used (it is also the wobble of the soil's and the paving's edges), the sand's 2, the dirt and the
// cobbles where theirs is > 0, every read with explicit gradients so Direct3D keeps the branches (PERF-GPU 3).
// LAWN-EDGES (P112): a terrain may carry, per grid point, the signed distance to its paving's edge and the width of an
// earth band inside it (Terrain edgeFn; the `edge` attribute, int16 over ±EDGE_RANGE m; EDGE_OFF where there is none).
// The distance is linear across a triangle along a straight edge, so the cut at 0 is a straight line on the ground,
// not the grid's zig-zag: the paving's share is set by it per pixel (anti-aliased over about a pixel), and the band's
// earth takes the grass's share up to its width. Only where the distance is under EDGE_RANGE − 0.05 (near an edge).
export const EDGE_RANGE = 4, EDGE_OFF = EDGE_RANGE;
const LE_SUB = 4, LE_R = 2.6;
const TINT_RAMP = +(globalThis.location ? new URLSearchParams(globalThis.location.search).get('tintramp') ?? 1 : 1);   // (P141: the vertex tint's ramp from the rock's line, in cells; 0: off)
const smoothstep01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));   // (LAWN-EDGES-2: fine samples a cell a side; the distance's reach, m)
// (LAWN-EDGES-2: beside the paving's line, a point painted paving lends its share to the grass or the earth by the
//  lawn's cut, lk, instead of to the earth alone)
const EDGE_CUT = `
          if (vEdge.x < ${EDGE_RANGE - 0.05}) {
            float aa = clamp(ew * 0.6, 0.004, 0.25);
            float pe = 1.0 - smoothstep(-aa, aa, vEdge.x);
            float tot = sp.x + sp.y + sp.z + sp.w + sp2, oth = tot - sp2, rem = tot * (1.0 - pe);
            if (oth > 0.002) sp *= rem / oth; else sp = ${LAWN_EDGE ? 'vec4(rem * (1.0 - lk), 0.0, 0.0, rem * lk)' : 'vec4(0.0, 0.0, 0.0, rem)'};   // (beside the line, a point painted paving lends its share to the earth)
            sp2 = tot * pe;
            if (vEdge.y > 0.05) { float be = 1.0 - smoothstep(vEdge.y - aa, vEdge.y + aa, vEdge.x); float g = sp.x * be; sp.x -= g; sp.w += g; }
          }`;
// (STONE-1512: LAWN-EDGES' cut with the band's grass side soft: G1512 above)
const EDGE_CUT_1512 = `
          if (vEdge.x < ${EDGE_RANGE - 0.05}) {
            float aa = clamp(ew * 0.6, 0.004, 0.25);
            float pe = 1.0 - smoothstep(-aa, aa, vEdge.x);
            float tot = sp.x + sp.y + sp.z + sp.w + sp2, oth = tot - sp2, rem = tot * (1.0 - pe);
            if (oth > 0.002) sp *= rem / oth; else sp = vec4(rem * (1.0 - lk), 0.0, 0.0, rem * lk);
            sp2 = tot * pe;
            if (vEdge.y > 0.05) {
              float bx = vEdge.x, bb = 0.0, bp = 0.0;
              if (uG1412 > 0.5 && vEdge.x > vEdge.y - 0.9 && vEdge.x < vEdge.y + 1.6) {   // (STONE-1512: near the band's grass side only, with the detail: on Low the straight band, as before)
                float wn = min(1.0, vEdge.y * 0.9);   // (a narrow band wanders less: never onto the paving's line)
                bx -= ((n1412(vWPos.xz * 1.3 + 21.0) - 0.5) * 0.55 + (n1412(vWPos.xz * 4.1 + 2.0) - 0.5) * 0.22) * wn;
                bb = bw;
                float dg = bx - vEdge.y;
                bp = dg > -0.1 ? smoothstep(-0.05, 0.05, n1412(vWPos.xz * 2.3 + 41.0) - 0.58 - max(dg, 0.0) * 0.4) : 0.0;   // (earth through the grass)
              }
              float be = max(1.0 - smoothstep(vEdge.y - aa - bb, vEdge.y + aa + bb, bx), bp); float g = sp.x * be; sp.x -= g; sp.w += g;
            }
          }`;
function splatShader(S, level = 0, T23 = false) {
  const GR = T23 && T23 !== 'edge';   // (TEXROUND-2312: the fine grain)
  // (BUSY-1812: the steep faces' and the paving's repeats a metre as uniforms, uRockS and uPaveS (busy1812.js: calmer,
  //  larger rock; Otringal's larger setts); ?busy1812=old: the literals 0.14 and 0.25, the text as before)
  const RS = BUSY1812 ? 'uRockS' : '0.14', PS = BUSY1812 ? 'uPaveS' : '0.25';
  const nv = S.nrmVarying, G14 = level >= 1 && LAWN_EDGE && !S.diag, G15 = G14 && level >= 2;   // (STONE-1412, STONE-1512: the default path only)
  const vpre = 'attribute vec4 splat; attribute float splat2; attribute vec2 edge; varying vec4 vSplat; varying float vSplat2; varying vec3 vWPos; varying vec2 vEdge;\n'
    + (LAWN_EDGE ? 'attribute vec2 lawn; varying vec2 vLawn;\n' : '')
    + (ROCK_EDGE ? 'attribute vec4 rockedge; varying vec4 vRockE;\n' : '')
    + (nv ? 'varying vec3 vWNrm;\n' : '#ifdef FLAT_SHADED\nvarying vec3 vWNrm;\n#endif\n');
  const vert = `vSplat = splat; vSplat2 = splat2; vEdge = edge * ${EDGE_RANGE}.0; vWPos = (modelMatrix * vec4(position, 1.0)).xyz;\n`
    + (LAWN_EDGE ? `vLawn = vec2(lawn.x * ${EDGE_RANGE}.0, lawn.y);\n` : '')
    + (ROCK_EDGE ? `vRockE = vec4(rockedge.x * ${EDGE_RANGE}.0, rockedge.y, rockedge.z * ${EDGE_RANGE}.0, rockedge.w);\n` : '')
    + (nv ? 'vWNrm = normalize(mat3(modelMatrix) * normal);\n' : '#ifdef FLAT_SHADED\nvWNrm = normalize(mat3(modelMatrix) * normal);\n#endif\n');
  const fpre = 'uniform sampler2D tGrass, tSand, tRock, tRockTop, tDirt, tCobble; uniform vec3 uRockTop; varying vec4 vSplat; varying float vSplat2; varying vec3 vWPos; varying vec2 vEdge;\n'
    + (LAWN_EDGE ? 'varying vec2 vLawn;\n' : '')
    + (ROCK_EDGE ? 'uniform float uRockMid; varying vec4 vRockE;\n' : '')
    + (BUSY1812 ? 'uniform float uRockS, uPaveS;\n' : '')
    + (nv ? 'varying vec3 vWNrm;\n' : '#ifdef FLAT_SHADED\nvarying vec3 vWNrm;\n#endif\n')
    + (G14 || T23 && !S.diag ? G1412_PRE : '') + (G15 ? G1512_PRE : '') + (GR && !S.diag ? T2312_PRE : '');
  // SHADE-COST: the world normal from the view-space one three interpolates anyway (vNormal), turned back by the view's
  // rotation: the same direction (a rotation commutes with the interpolation), and the weights below do not depend on
  // its length. Three fewer interpolated values on every terrain pixel. (FLAT_SHADED, the 1997 look, has no vNormal.)
  const wn = nv ? 'normalize(vWNrm)' : '\n#ifdef FLAT_SHADED\nnormalize(vWNrm)\n#else\n(vec4(vNormal, 0.0) * viewMatrix).xyz\n#endif\n';
  let frag;
  if (S.diag === 'implicit') frag = `
          vec2 tuv = vWPos.xz * 0.22; float ew = fwidth(vEdge.x);${LAWN_EDGE ? ' float lw = fwidth(vLawn.x);' : ''}${ROCK_EDGE ? ' vec2 rw = fwidth(vRockE.xz);' : ''}
          vec3 bw = pow(abs(${wn}), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
          vec3 rock = texture2D(tRock, vec2(vWPos.z, vWPos.y * 1.25) * 0.14).rgb * bw.x
                    + texture2D(tRock, vec2(vWPos.x, vWPos.y * 1.25) * 0.14).rgb * bw.z
                    + texture2D(tRockTop, vWPos.xz * 0.14).rgb * uRockTop * bw.y;
          vec4 sp = vSplat; float sp2 = vSplat2;
${ROCK_EDGE ? `          float rest = 1.0 - sp.z;
          ${ROCK_SPLIT(false)}` : `          float rk = smoothstep(0.38, 0.52, sp.z + (dot(rock, vec3(0.333)) - 0.5) * 0.3);
          float rest = 1.0 - sp.z;`}
          float kk = rest > 0.001 ? (1.0 - rk) / rest : 0.0;
          sp = vec4(sp.x * kk, sp.y * kk, rk, sp.w * kk); sp2 *= kk;
          vec3 gtex = texture2D(tGrass, tuv).rgb;
          float ns = sp.x + sp.y + sp.w + sp2;
${ROCK_EDGE ? PAVE_SPLIT : `          if (sp2 > 0.001 && ns - sp2 > 0.001) {
            float pk = smoothstep(0.4, 0.6, sp2 / ns + (dot(gtex, vec3(0.333)) - 0.42) * 0.25);
            float ok = ns * (1.0 - pk) / (ns - sp2);
            sp.x *= ok; sp.y *= ok; sp.w *= ok; sp2 = ns * pk;
          }`}
${LAWN_SPLIT}${EDGE_CUT}
          vec3 sandT = vec3(0.0);
          if (sp.y > 0.003) {
            vec3 sand1 = texture2D(tSand, tuv * 1.2).rgb;
            vec3 sand2 = texture2D(tSand, mat2(0.8, 0.6, -0.6, 0.8) * tuv * 0.47 + vec2(0.37, 0.11)).rgb;
            sandT = sand1 * (0.62 + 0.46 * sand2);
          }
          vec3 tex = gtex * sp.x + sandT * sp.y + rock * sp.z + texture2D(tDirt, tuv * 1.3).rgb * sp.w + texture2D(tCobble, vWPos.xz * 0.25).rgb * sp2;
          diffuseColor.rgb *= tex;`;
  else if (S.diag === 'grass') frag = 'diffuseColor.rgb *= texture2D(tGrass, vWPos.xz * 0.22).rgb;';
  else frag = `
          vec2 tuv = vWPos.xz * 0.22;
          // PERF-GPU: each tile is read only where its share is not zero, with explicit gradients (textureGrad, from the
          // world position's screen derivatives taken before any branch: the same mip level and anisotropy as before).
          // Before, the three triplanar rock reads, the dirt and the cobbles were read on every terrain pixel (on
          // Citadel's street ~half the screen) with their weight 0 on most of them; and Direct3D cannot keep a branch
          // around implicit-gradient reads (texture2D), so the sand's branch ran everywhere too. Same pixels.
          vec3 dPx = dFdx(vWPos), dPy = dFdy(vWPos);
          float ew = fwidth(vEdge.x);   // (LAWN-EDGES: before any branch)${LAWN_EDGE ? '\n          float lw = fwidth(vLawn.x);   // (LAWN-EDGES-2)' : ''}${ROCK_EDGE ? '\n          vec2 rw = fwidth(vRockE.xz);   // (ROCK-EDGES)' : ''}
          vec2 gx = dPx.xz * 0.22, gy = dPy.xz * 0.22;
          vec4 sp = vSplat; float sp2 = vSplat2;${T23 ? EDGE_2312(wn) : ''}
          // cliffs: triplanar rock so steep faces show undistorted strata
          // (QUIET-ROCK: the read from above, the flat ground's, is tRockTop times uRockTop: by default the same tile, times 1)
          // (the rock's share below is 0 wherever the splat's rock weight is under 0.23: 0.38 minus the wobble's 0.15)
          vec3 rock = vec3(0.0);
          if (${ROCK_EDGE ? `vRockE.x${T23 ? ' + re23' : ''} < ${RB}) {   // (ROCK-EDGES: wherever the cut can give rock: the traced line is not the interpolated share's)` : 'sp.z > 0.229) {'}
            vec3 bw = pow(abs(${wn}), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
            rock = ${G15 ? '(' : ''}textureGrad(tRock, vec2(vWPos.z, vWPos.y * 1.25) * ${RS}, vec2(dPx.z, dPx.y * 1.25) * ${RS}, vec2(dPy.z, dPy.y * 1.25) * ${RS}).rgb * bw.x
                 + textureGrad(tRock, vec2(vWPos.x, vWPos.y * 1.25) * ${RS}, vec2(dPx.x, dPx.y * 1.25) * ${RS}, vec2(dPy.x, dPy.y * 1.25) * ${RS}).rgb * bw.z${G15 ? ') * uRockK' : ''}
                 + textureGrad(tRockTop, vWPos.xz * 0.14, dPx.xz * 0.14, dPy.xz * 0.14).rgb * uRockTop * bw.y;${GR ? `
            if (uG1412 > 1.5) rock *= 1.0 + 0.2 * g2312(bw.y > 0.5 ? vWPos.xz : bw.x > bw.z ? vWPos.zy : vWPos.xy, max(length(dPx), length(dPy)));` : ''}
          }
          // crisp rock edges (the cliff rim is a hard line in LBA2, not a fade)
          // (GFX-LOOK-2: a shorter ramp, wobbled by the rock's own strata: on a steep slope one ~1 m grid cell spans
          //  metres of screen, and 0.28–0.62 drew a soft green veil over the foot of every cliff)
${ROCK_EDGE ? `          float rest = 1.0 - sp.z;
          ${T23 ? ROCK_SPLIT(true).replaceAll('vRockE.x', '(vRockE.x + re23)').replace('0.25);', '0.25) + rs23;') : ROCK_SPLIT(true)}` : `          float rk = sp.z > 0.229 ? smoothstep(0.38, 0.52, sp.z + (dot(rock, vec3(0.333)) - 0.5) * 0.3) : 0.0;
          float rest = 1.0 - sp.z;`}
          float kk = rest > 0.001 ? (1.0 - rk) / rest : 0.0;
          sp = vec4(sp.x * kk, sp.y * kk, rk, sp.w * kk); sp2 *= kk;
          // crisp soil edges too (paths and town soil): the grass/soil share is re-split per pixel with a
          // short ramp, wobbled by the grass texture so the edge looks painted, not ruled
          float ns = sp.x + sp.y + sp.w + sp2;
          ${S.grassSkip ? `// SHADE-COST: the grass is read only where its colour is used: its own share (sp.x > 0), or the wobble of the
          // paving's edge or the soil's (both need a share other than the paving's: ns - sp2 > 0.001; without one, gs below
          // is under 0.001 too). On the paving alone (62 % of the street's terrain pixels) it was read for nothing.
          vec3 gtex = vec3(0.0);
          if (ns - sp2 > 0.001 || sp.x > 0.0) gtex = textureGrad(tGrass, tuv, gx, gy).rgb;` : 'vec3 gtex = textureGrad(tGrass, tuv, gx, gy).rgb;'}
          // GFX-LOOK-2: the paving's edge as crisp (it faded into the grass and soil over the ~1 m grid: a green smear
          // round every street and the quay): its share re-split per pixel on the same kind of ramp, no extra read
${ROCK_EDGE ? PAVE_SPLIT : `          if (sp2 > 0.001 && ns - sp2 > 0.001) {
            float pk = smoothstep(0.4, 0.6, sp2 / ns + (dot(gtex, vec3(0.333)) - 0.42) * 0.25);
            float ok = ns * (1.0 - pk) / (ns - sp2);
            sp.x *= ok; sp.y *= ok; sp.w *= ok; sp2 = ns * pk;
          }`}
${G15 ? LAWN_SPLIT_1512 + EDGE_CUT_1512 : (G14 ? LAWN_SPLIT_1412 : LAWN_SPLIT) + EDGE_CUT}
          // sand: a second, turned and coarser sample modulates the first so the tile's ripples never line up
          // into rows or repeat at one visible interval (POLISH-AUDIT #16)
          // (only where there is sand: elsewhere, Citadel's grass for one, it costs no texture reads at all; the weight
          //  is near 0 at the borders, so the branch's edge never shows)
          vec3 sandT = vec3(0.0);
          if (sp.y > 0.003) {
            vec3 sand1 = textureGrad(tSand, tuv * 1.2, gx * 1.2, gy * 1.2).rgb;
            mat2 sr = mat2(0.8, 0.6, -0.6, 0.8);
            vec3 sand2 = textureGrad(tSand, sr * tuv * 0.47 + vec2(0.37, 0.11), sr * gx * 0.47, sr * gy * 0.47).rgb;
            sandT = sand1 * (0.62 + 0.46 * sand2);${GR ? `
            if (uG1412 > 1.5) sandT *= 1.0 + 0.2 * g2312(vWPos.xz, max(length(dPx), length(dPy)));` : ''}
          }
${G14 ? `          vec3 gcol = gtex;
          if (sp.x > 0.0 && uG1412 > 0.5) {   // (STONE-1412: the grass's clumps, hue drift and finer blades; uG1412 0: Low, none)
            float cA = n1412(vWPos.xz * 0.5 + 3.0), cB = n1412(vWPos.xz * 1.7 + 9.0);
            mat2 gr = mat2(0.6, -0.8, 0.8, 0.6);
            vec3 g2 = textureGrad(tGrass, gr * tuv * 2.9 + vec2(0.31, 0.57), gr * gx * 2.9, gr * gy * 2.9).rgb;
${G15 ? `            gcol = gtex * (1.0 + uG15Grass.x * (-0.28 + 0.46 * cA + 0.22 * (cB - 0.5))) * vec3(1.0 + uG15Grass.y * 0.08 * (cA - 0.5), 1.0, 1.0 - uG15Grass.y * 0.12 * (cA - 0.5));
            gcol *= 1.0 - uG15Grass.w * (0.22 * (1.0 - smoothstep(0.0, 0.4, ld)) + 0.15 * lk);
            gcol *= mix(1.0, clamp(dot(g2, vec3(0.333)) / 0.42, 0.5, 1.6), 0.55 * uG15Grass.z);
            // (STONE-1512 draft 2, the owner: "the grass doesn't look different": patches that read at the play camera's
            //  distance, ~9 m and ~3 m, lighter and sun-dried (warmer) or darker and lusher, and ~0.5 m clumps, dark cores)
            float pt = n1412(vWPos.xz * 0.11 + 31.0) * 0.62 + n1412(vWPos.xz * 0.37 + 47.0) * 0.38 - 0.5, cl = n1412(vWPos.xz * 1.9 + 13.0);
            gcol *= mix(vec3(1.0), vec3(1.5, 1.32, 0.7), uG15Patch.x * smoothstep(0.03, 0.1, pt)) * mix(vec3(1.0), vec3(0.6, 0.74, 0.7), uG15Patch.y * smoothstep(-0.03, -0.1, pt));   // (a painted edge: dry, lush or neither)
            gcol *= 1.0 + uG15Patch.z * 0.75 * (cl - 0.5);` : `            gcol = gtex * (0.72 + 0.46 * cA + 0.22 * (cB - 0.5)) * vec3(1.0 + 0.08 * (cA - 0.5), 1.0, 1.0 - 0.12 * (cA - 0.5));
            gcol *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.4, ld)) - 0.15 * lk;   // (thinner, darker grass into the earth)
            gcol *= mix(1.0, clamp(dot(g2, vec3(0.333)) / 0.42, 0.5, 1.6), 0.55);   // (mipmapped: far off it is the tile's mean, ~1)`}
          }
          vec3 tex = gcol * sp.x + sandT * sp.y + rock * sp.z;
          if (sp.w > 0.0) {   // (STONE-1412: the earth's patches, grain and small stones)
            vec3 dt = textureGrad(tDirt, tuv * 1.3, gx * 1.3, gy * 1.3).rgb;
${G15 ? `            dt = uDirtMean + (dt - uDirtMean) * (1.0 - uG15Patch.w);   // (STONE-1512 draft 2: the tile's round light spots (the owner's "polka dots") calmed toward its mean; every quality, no read)
` : ''}            if (uG1412 > 0.5) {   // (uG1412 0: Low, the earth's tile alone)
              mat2 dr = mat2(0.8, 0.6, -0.6, 0.8);
              vec3 d2 = textureGrad(tDirt, dr * tuv * 4.3 + vec2(0.13, 0.71), dr * gx * 4.3, dr * gy * 4.3).rgb;
              float eA = n1412(vWPos.xz * 0.65 + 11.0), px = max(length(dPx.xz), length(dPy.xz));
              ${G15 ? 'd2 = uDirtMean + (d2 - uDirtMean) * (1.0 - uG15Patch.w); float eP = n1412(vWPos.xz * 0.17 + 71.0) * 0.6 + n1412(vWPos.xz * 0.63 + 5.0) * 0.4 - 0.5; float eC = n1412(vWPos.xz * 2.6 + 3.0) * 0.6 + n1412(vWPos.xz * 7.0 + 9.0) * 0.4; dt *= mix(vec3(1.0), vec3(1.2, 1.12, 0.94), uG15Patch.x * smoothstep(0.05, 0.13, eP)) * mix(vec3(1.0), vec3(0.8, 0.8, 0.86), uG15Patch.y * smoothstep(-0.05, -0.13, eP)) * (1.0 + uG15Patch.x * 0.7 * (eC - 0.5)); dt *= (1.0 + uG15Earth.x * (-0.16 + 0.3 * eA)) * mix(1.0, clamp(dot(d2, vec3(0.333)) / max(dot(dt, vec3(0.333)), 0.05), 0.6, 1.45), 0.5 * uG15Earth.y);' : 'dt *= (0.84 + 0.3 * eA) * mix(1.0, clamp(dot(d2, vec3(0.333)) / max(dot(dt, vec3(0.333)), 0.05), 0.6, 1.45), 0.5);'}
              vec2 pc = vWPos.xz * 7.0, ci = floor(pc);
              float hs = h1412(ci + 3.1), pfade = 1.0 - smoothstep(0.25, 0.55, px * 7.0);
              if (hs > ${G15 ? '1.0 - uG15Earth.z' : '0.94'} && pfade > 0.0) {   // (a stone's cell, near enough: the rest only here)
                float pr = 0.2 + 0.12 * h1412(ci + 8.7);
                vec2 pf = fract(pc) - 0.5 - (vec2(h1412(ci), h1412(ci + 7.3)) - 0.5) * 0.4;
                float pc0 = h1412(ci + 1.9) * 2.0 - 1.0, ps0 = sqrt(1.0 - pc0 * pc0);
                pf = vec2(pf.x * pc0 - pf.y * ps0, pf.x * ps0 + pf.y * pc0) * vec2(1.0, 1.35 + 0.5 * h1412(ci + 4.4));   // (turned, oval)
                pf += (vec2(n1412(pc * 3.0), n1412(pc * 3.0 + 5.0)) - 0.5) * 0.12;   // (irregular outline)
                float pl = length(pf), pw = px * 7.0 + 0.02;
                float peb = (1.0 - smoothstep(pr - pw, pr + pw, pl)) * pfade, rim = (1.0 - smoothstep(pr + 0.02, pr + 0.12 + pw, pl)) * pfade;
                ${G15 ? 'dt = mix(dt * (1.0 - 0.35 * rim * uG15Earth.w), vec3(dot(dt, vec3(0.333))) * uG15Stone.rgb + uG15Stone.a * vec3(1.0, 0.833, 0.5), peb * 0.85 * uG15Earth.w);' : 'dt = mix(dt * (1.0 - 0.35 * rim), vec3(dot(dt, vec3(0.333))) * vec3(1.42, 1.34, 1.2) + vec3(0.03, 0.025, 0.015), peb * 0.85);'}
              }
            }
            tex += dt * sp.w;
          }` : `          vec3 tex = gtex * sp.x + sandT * sp.y + rock * sp.z;
          if (sp.w > 0.0) tex += textureGrad(tDirt, tuv * 1.3, gx * 1.3, gy * 1.3).rgb * sp.w;`}
          if (sp2 > 0.0) tex += textureGrad(tCobble, vWPos.xz * ${PS}, dPx.xz * ${PS}, dPy.xz * ${PS}).rgb * sp2;
          diffuseColor.rgb *= tex;`;
  const R = { vpre, vert, fpre, frag };
  // (diagnostic: the splat's colour as it is, tinted by the vertex colour, without any light or shadow)
  if (S.diag === 'unlit') R.out = 'vec3 outgoingLight = diffuseColor.rgb;';
  // (trade-off: the sun's light on the terrain without its specular highlight — the ground's roughness is 0.95, so the
  //  highlight is a faint broad sheen; the sun's diffuse light and shadow as before)
  if (S.sunLambert) {
    const L = THREE.ShaderChunk.lights_fragment_begin, call = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
    const d = L.indexOf('getDirectionalLightInfo('), c = d > 0 ? L.indexOf(call, d) : -1;
    // (three's order: point, spot, directional, then area and hemisphere lights: the first call after the directional
    //  light's set-up is the sun's)
    if (c > 0 && L.indexOf('getSpotLightInfo(', c) < 0 && L.indexOf('getPointLightInfo(', c) < 0) {
      R.light =L.slice(0, c) + 'if ( directLight.visible ) reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );' + L.slice(c + call.length);
    }
  }
  return R;
}

const _hq = new Float64Array(3);   // (GARBAGE-2412: heightAt's x, z and answer)
const G1412U = { value: 1 };   // (STONE-1512: the detail's switch, shared: world.js setDetail reaches every island's terrain through it)
export class Terrain {
  // squares (HEADING-LOAD-2): > 0 draws the tiles' cells in squares of that many cells a side, all in one BatchedMesh
  // whose squares three culls one by one against the view (the caller passes it only with WEBGL_multi_draw)
  // visY (EDGES-168, game/edges168.js): (x, z, h) → the height the mesh draws a grid point at (h: the walked height,
  // which heightAt keeps); none: the walked height everywhere, as before
  constructor({ size, segs, heightFn, colorFn, splatFn, edgeFn = null, tintKeep = null, textures, cx = 0, cz = 0, tile = 70, squares = 0, ground1412 = false, ground1512 = null, visY = null, t2312 = false }) {
    this.visY = visY;
    this.ground1412 = ground1412 || !!ground1512;   // (STONE-1412: the soft grass/soil band and the ground's detail, G1412_PRE above)
    this.ground1512 = ground1512;   // (STONE-1512: its tones, stone1512.js TONES1512; null: STONE-1412's text or none)
    this.t2312 = t2312 === true ? GROUND_2312 : ROCK_EDGE && t2312;   // (TEXROUND-2312: the wandering edge of the rock and the fine grain, above)
    this.g1412U = G1412U;   // (STONE-1412: 1 the grass's and the earth's detail drawn, 0 not (Low); STONE-1512: one for every terrain: setGround1412)
    this.tile = tile; this.squares = squares; this.tintKeep = tintKeep;   // (P141: tintKeep(x, z, h, slope) true: that vertex's colour is left as it is (Knartas's approved earth patches))
    this.splatFn = splatFn; this.edgeFn = edgeFn;   // (LAWN-EDGES: edgeFn(x, z, h, e) sets e = [distance to the paving's edge, band width]; none: no edge)
    this.tex = textures;
    // ROCK-EDGES: the rock's traced line at the old split's midpoint on average: rk = 0.5 where the share plus the tile's
    // wobble ((brightness − 0.5) × 0.3) is 0.45, so at the share 0.45 − (the flat read's mean brightness − 0.5) × 0.3
    // (the cliff tile and the quiet granite ~0.27: 0.52; Otringal's and Knartas's granite ~0.47: 0.46). Read from the
    // tiles this terrain is given (QUIET-ROCK's tint may change), once per tile.
    if (ROCK_EDGE && splatFn && textures) {
      const top = textures.rockTop || textures.rock, K = textures.rockTopK || [1, 1, 1];
      let mid = 0.3; try { const m = linMeanOf(top); mid = (m[0] * K[0] + m[1] * K[1] + m[2] * K[2]) / 3; } catch { /* unreadable: the cliff tile's */ }
      this.rockMid = mid; this.rockThr = Math.max(0.3, Math.min(0.6, 0.45 - (mid - 0.5) * 0.3));
    }
    this.size = size;
    this.segs = segs;
    this.half = size / 2;
    // the grid is centred on cx, cz (its corner at x0, z0)
    this.cx = cx; this.cz = cz; this.x0 = cx - size / 2; this.z0 = cz - size / 2;
    this.step = size / segs;
    boxOnce(this, ['x0', 'z0', 'step', 'half']);
    const n = segs + 1;
    this.heights = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        this.heights[j * n + i] = heightFn(this.x0 + i * this.step, this.z0 + j * this.step);
      }
    }
    this.mesh = this._build(colorFn);
    this.heightTexture = this._heightTexture();
  }

  _h(i, j) {
    const n = this.segs + 1;
    i = Math.max(0, Math.min(this.segs, i));
    j = Math.max(0, Math.min(this.segs, j));
    return this.heights[j * n + i];
  }

  // Outdoor regions far from Citadel (Desert Island, …) bring their own heightfield as a patch: inside its
  // square the patch answers every height query (gameplay and physics), outside it this terrain does.
  addPatch(t, cx, cz) { (this.patches ||= []).push(boxOnce({ t, cx, cz }, ['cx', 'cz'])); }

  // (GARBAGE-2412: a thin cover over heightQ, small enough for the optimiser to write into its callers: neither the two
  //  arguments nor the answer then become objects. It was the largest single source of garbage in the walk and the fight)
  heightAt(x, z) {
    if (!GARBAGE2412.on) return this.heightOld(x, z);
    _hq[0] = x; _hq[1] = z; this.heightQ(_hq);
    return _hq[2];
  }
  // heightAt of q[0], q[1] into q[2] (on a patch, q[0] and q[1] become its own)
  heightQ(q) {
    const L = this.patches;
    if (L) for (let k = 0, x = q[0], z = q[1]; k < L.length; k++) { const p = L[k], t = p.t, lx = x - p.cx, lz = z - p.cz;
      if (!(lx > -t.half && lx < t.half && lz > -t.half && lz < t.half)) continue;
      if (t.heightAt !== HEIGHT_AT || t.patches) { q[2] = t.heightAt(lx, lz); return; }   // (a stand-in with a height of its own; none nested today)
      q[0] = lx; q[1] = lz; t._own(q); return;
    }
    this._own(q);
  }
  // this terrain's own height there, no patch asked
  _own(q) {
    const gx = (q[0] - this.x0) / this.step, gz = (q[1] - this.z0) / this.step, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, n = this.segs;
    if (i >= 0 && j >= 0 && i < n && j < n) {
      const H = this.heights, a = j * (n + 1) + i, b = a + n + 1;
      if (fx + fz < 1) { const h = H[a]; q[2] = h + (H[a + 1] - h) * fx + (H[b] - h) * fz; }
      else { const h = H[b + 1]; q[2] = h + (H[b] - h) * (1 - fx) + (H[a + 1] - h) * (1 - fz); }
      return;
    }
    const h00 = this._h(i, j), h10 = this._h(i + 1, j), h01 = this._h(i, j + 1), h11 = this._h(i + 1, j + 1);
    q[2] = fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
  }
  heightOld(x, z) {
    if (this.patches) for (let k = 0, L = this.patches; k < L.length; k++) { const p = L[k];   // (PERF-CPU: no iterator: called thousands of times a frame)
      const lx = x - p.cx, lz = z - p.cz;
      if (lx > -p.t.half && lx < p.t.half && lz > -p.t.half && lz < p.t.half) return p.t.heightAt(lx, lz);
    }
    const gx = (x - this.x0) / this.step;
    const gz = (z - this.z0) / this.step;
    const i = Math.floor(gx), j = Math.floor(gz);
    const fx = gx - i, fz = gz - j;
    const h00 = this._h(i, j), h10 = this._h(i + 1, j), h01 = this._h(i, j + 1), h11 = this._h(i + 1, j + 1);
    // Triangles split along the (1,0)-(0,1) diagonal, matching _build().
    if (fx + fz < 1) return h00 + (h10 - h00) * fx + (h01 - h00) * fz;
    return h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
  }

  slopeAt(x, z) {
    const e = this.step;
    const dx = this.heightAt(x + e, z) - this.heightAt(x - e, z);
    const dz = this.heightAt(x, z + e) - this.heightAt(x, z - e);
    return Math.hypot(dx, dz) / (2 * e);
  }

  _build(colorFn) {
    const n = this.segs + 1;
    const pos = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const spl = new Float32Array(n * n * 4);
    const spl2 = new Float32Array(n * n);
    const edg = new Int16Array(n * n * 2).fill(32767), e = [EDGE_OFF, 0], q16 = (v) => Math.round(Math.max(-1, Math.min(1, v / EDGE_RANGE)) * 32767);
    const w = [0, 0, 0, 0, 0];
    this.nanSplat = 0;   // (DP1-BREAK: the points whose splat had a NaN weight, dropped: tests/desert-polish1-break.mjs)
    const slopes = (LAWN_EDGE || ROCK_EDGE) && this.splatFn ? new Float32Array(n * n) : null;   // (LAWN-EDGES-2, ROCK-EDGES: for the fine samples)
    const c = new THREE.Color();
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const x = this.x0 + i * this.step, z = this.z0 + j * this.step;
        const h = this.heights[k];
        pos[k * 3] = x; pos[k * 3 + 1] = this.visY ? this.visY(x, z, h) : h; pos[k * 3 + 2] = z;
        const slope = Math.hypot(this._h(i + 1, j) - this._h(i - 1, j), this._h(i, j + 1) - this._h(i, j - 1)) / (2 * this.step);
        if (slopes) slopes[k] = slope;
        colorFn(x, z, h, slope, c);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
        if (this.splatFn) {
          this.splatFn(x, z, h, slope, w);
          if (SPLAT_NAN) { let bad = 0; for (let q = 0; q < 5; q++) if (w[q] !== w[q]) { w[q] = 0; bad = 1; } if (bad) { this.nanSplat++; if (!(w[0] + w[1] + w[2] + w[3] + w[4] > 0)) w[1] = 1; } }   // (DP1-BREAK)
          const sum = w[0] + w[1] + w[2] + w[3] + w[4] || 1;
          for (let q = 0; q < 4; q++) spl[k * 4 + q] = w[q] / sum;
          spl2[k] = w[4] / sum;
          if (this.edgeFn) { e[0] = EDGE_OFF; e[1] = 0; this.edgeFn(x, z, h, e); edg[k * 2] = q16(e[0]); edg[k * 2 + 1] = q16(e[1]); }
        }
      }
    }
    const idx = new Uint32Array(this.segs * this.segs * 6);
    let p = 0;
    for (let j = 0; j < this.segs; j++) {
      for (let i = 0; i < this.segs; i++) {
        const a = j * n + i, b = a + 1, d = a + n, e = d + 1;
        idx[p++] = a; idx[p++] = d; idx[p++] = b;
        idx[p++] = e; idx[p++] = b; idx[p++] = d;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    if (this.splatFn && this.tex) {
      geo.setAttribute('splat', new THREE.BufferAttribute(spl, 4));
      geo.setAttribute('splat2', new THREE.BufferAttribute(spl2, 1));
      geo.setAttribute('edge', new THREE.BufferAttribute(edg, 2, true));   // (LAWN-EDGES; every splat terrain has it: one shader program)
      if (slopes) {
        const E = this._edgeChannels(spl, spl2, slopes);
        if (E.lawn) geo.setAttribute('lawn', new THREE.BufferAttribute(E.lawn, 2, true));   // (LAWN-EDGES-2)
        if (E.rock) { geo.setAttribute('rockedge', new THREE.BufferAttribute(E.rock, 4, true)); this._rockTint(col, spl, E.rock, slopes); this._restFloor(spl, spl2); }   // (ROCK-EDGES; P141; PATHS-140B)
      }
      this._splatMaterial(mat);
    }
    // drawn in tiles of TILE × TILE cells sharing the vertex data, each with its own bounds, so the camera
    // culls what it doesn't see; tiles wholly deep under the sea (the water there is opaque) aren't drawn
    const group = new THREE.Group(); group.name = 'terrain';
    // (PERF-2: 70 cells ≈ 65 m on Citadel, 16 tiles instead of 49: a turning camera drew 15–20 of them, one call each;
    // the island's whole terrain is ~160k triangles, so the few more drawn off-screen cost the GPU little)
    // (PERF-CALLS: an outdoor region passes bigger tiles: the desert's 300 m drew 21 of its 25 tiles from the arrival
    //  point, the Hamalayi's 9 of 16 — one call each, for ground nearly all in view; in quarters, 4 calls at most)
    const TILE = this.tile, SQ = [];
    for (let tj = 0; tj < this.segs; tj += TILE) {
      for (let ti = 0; ti < this.segs; ti += TILE) {
        const j1 = Math.min(this.segs, tj + TILE), i1 = Math.min(this.segs, ti + TILE);
        let hi = -1e9, lo = 1e9;
        for (let j = tj; j <= j1; j++) for (let i = ti; i <= i1; i++) { const h = this.heights[j * n + i]; if (h > hi) hi = h; if (h < lo) lo = h; }
        if (this.visY) for (let j = tj; j <= j1; j++) for (let i = ti; i <= i1; i++) { const v = pos[(j * n + i) * 3 + 1]; if (v < lo) lo = v; }   // (EDGES-168: the drawn points' bounds)
        if (hi < -4) continue;
        if (this.squares > 0) { SQ.push([ti, tj, i1, j1, lo, hi]); continue; }
        group.add(this._tileMesh(geo, mat, ti, tj, i1, j1, lo, hi));
      }
    }
    if (SQ.length) { const bm = this._squares(geo, mat, SQ); bm.userData.tiles = SQ; group.add(bm); }   // (tiles: the probes rebuild them, _tileMesh)
    group.userData.full = geo; // (the whole grid, for anything that wants it in one piece)
    Object.defineProperty(group.userData, 'terrain', { value: this });   // (BANK-512: bank512.js reads the grid and hides triangles through it; not enumerable: a clone's JSON copy of userData skips it)
    if (this.lawnStats) group.userData.lawnStats = this.lawnStats;   // (LAWN-EDGES-2: its cost, for the probes)
    return group;
  }

  // LAWN-EDGES-2 (?lawnedge=new): per grid point, [the signed distance (m) to the grass/soil edge: + on the grass, − on
  // the soil, ±EDGE_RANGE far from one; the soil's strength 0..1]. The edge is the 0.5 line of the soil's share of grass + soil (splat w[3] / (w[0] + w[3]),
  // the ratio the shader splits on), found in the cells whose corners lie on both sides: the splat sampled on a fine
  // grid (LE_SUB × LE_SUB a cell; the corners are the grid points themselves, so the classes agree) and its 0.5 line
  // traced (marching squares). Each grid point within LE_R m takes its distance to the nearest piece, and the distances
  // are smoothed once (1-2-1): a distance is linear across a straight edge, so the smoothing keeps it; it rounds the
  // steps of a splat that is itself stepped by the grid (the isles' routes, read at the nearest data point). The
  // smoothing never moves a point to the other side (a route one point wide would vanish).
  // A point with no grass or soil (paving, sand, snow, rock: under 1 % of the two) takes the side of the piece it is
  // nearest to, or with none near, its neighbours' side.
  // Nothing else changes: the splat, the heights and the scatter (which reads the splat functions, not this) as before.
  // ROCK-EDGES (default; ?rockedge=old: off): the same, in one pass sharing the fine samples, for the rock's share and the paving's
  // share of what is not rock (the `rockedge` attribute); the lawn's result is the same with it or without.
  _edgeChannels(spl, spl2, slopes) {
    const t0 = performance.now(), n = this.segs + 1, S = LE_SUB, NF = this.segs * S + 1, st = this.step, fs = st / S;
    // the channels: [name, threshold, the value at a grid point k, the value from a fine sample's weights w (sum: their
    // sum), the weight of a grid point's side when it has no value (NaN), the trace's step in fine samples, smoothed]
    const C = [];
    if (LAWN_EDGE) C.push(['lawn', 0.5, (k) => { const g = spl[k * 4] + spl[k * 4 + 3]; return g > 0.01 ? spl[k * 4 + 3] / g : NaN; },
      (w, sum) => { const g = (w[0] + w[3]) / sum; return g > 0.01 ? w[3] / (w[0] + w[3]) : NaN; }, (k) => spl[k * 4] + spl[k * 4 + 3], 1, true]);
    // ROCK-EDGES: the rock's share of all (the shader splits on it: rk), at the old split's mean midpoint for this terrain's
    // tile (this.rockThr); the paving's share of the ground that is not rock (pk's ratio, sp2 / ns)
    // (the rock's and the paving's distances are not smoothed: measured against their splat functions over their edge
    //  cells, the smoothing doubled the area drawn on the wrong side (Citadel's rock 7.8 → 12.4 %, the isles' 8–10 →
    //  13–15 %; ROCK-EDGES.md). Their sources are smooth or traced finely; the lawn's smoothing is for the isles' routes,
    //  read at the nearest data point.)
    // (the rock's line on fine samples at most ~0.5 m apart: on the grids of 1 m or less (Citadel, the desert, the
    //  Hamalayi) every second one, 2 × 2 a cell — there the rock has 3–100× the lawn's cells, and at 4 × 4 it tripled
    //  Citadel's build time; on the isles' 1.7 m grid all 4 × 4, as the lawn's. The paving's at 4 × 4 everywhere: its
    //  edges are often a step (paved(), the posts), and its cells are few)
    if (ROCK_EDGE) {
      C.push(['rock', this.rockThr, (k) => spl[k * 4 + 2], (w, sum) => w[2] / sum, () => 1, st > 1.2 ? 1 : 2, false]);
      const nr = (k) => spl[k * 4] + spl[k * 4 + 1] + spl[k * 4 + 3] + spl2[k];
      C.push(['pave', 0.5, (k) => { const g = nr(k); return g > 0.01 ? spl2[k] / g : NaN; },
        (w, sum) => { const g = w[0] + w[1] + w[3] + w[4]; return g / sum > 0.01 ? w[4] / g : NaN; }, nr, 1, false]);
    }
    const NC = C.length, ratios = C.map(([, , gv]) => { const r = new Float32Array(n * n); for (let k = 0; k < n * n; k++) r[k] = gv(k); return r; });
    // the fine samples, shared by the channels and by neighbouring cells: the splat at each, one value per channel
    const fine = new Map(), w = [0, 0, 0, 0, 0];
    const sl = (i, j) => slopes[Math.max(0, Math.min(this.segs, j)) * n + Math.max(0, Math.min(this.segs, i))];
    const at = (c, I, J) => {
      const i = Math.min(this.segs - 1, Math.floor(I / S)), j = Math.min(this.segs - 1, Math.floor(J / S)), fx = I / S - i, fz = J / S - j;
      if (fx === 0 && fz === 0) return ratios[c][j * n + i];
      const key = J * NF + I; let v = fine.get(key);
      if (v === undefined) {
        const x = this.x0 + I * fs, z = this.z0 + J * fs;
        const h00 = this._h(i, j), h10 = this._h(i + 1, j), h01 = this._h(i, j + 1), h11 = this._h(i + 1, j + 1);
        const h = fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
        const slope = (sl(i, j) * (1 - fx) + sl(i + 1, j) * fx) * (1 - fz) + (sl(i, j + 1) * (1 - fx) + sl(i + 1, j + 1) * fx) * fz;
        this.splatFn(x, z, h, slope, w);
        const sum = w[0] + w[1] + w[2] + w[3] + w[4] || 1;
        v = C.map((ch) => ch[3](w, sum));
        fine.set(key, v);
      }
      return v[c];
    };
    const outs = [], stats = {};
    for (let c = 0; c < NC; c++) {
      const [name, thr, , , wtOf, u, smooth] = C[c], ratio = ratios[c], fq = fs * u;
      const side = (v) => (v >= thr ? 1 : 0);
      // the cells the edge crosses
      const cells = [];
      for (let j = 0; j < this.segs; j++) for (let i = 0; i < this.segs; i++) {
        const a = ratio[j * n + i], b = ratio[j * n + i + 1], cc = ratio[(j + 1) * n + i], d = ratio[(j + 1) * n + i + 1];
        let s0 = 0, s1 = 0;
        for (const v of [a, b, cc, d]) if (v === v) { if (side(v)) s1++; else s0++; }
        if (s0 && s1) cells.push(i, j);
      }
      // the line's pieces, per cell: [x0, z0, x1, z1, gx, gz] (g: toward the inner side: the soil, the rock, the paving)
      const segs = new Map(), P = [];
      let nSeg = 0;
      for (let q = 0; q < cells.length; q += 2) {
        const ci = cells[q], cj = cells[q + 1], list = [];
        for (let b = 0; b < S; b += u) for (let a = 0; a < S; a += u) {
          const I = ci * S + a, J = cj * S + b;
          const v00 = at(c, I, J) - thr, v10 = at(c, I + u, J) - thr, v01 = at(c, I, J + u) - thr, v11 = at(c, I + u, J + u) - thr;
          if (!(v00 === v00 && v10 === v10 && v01 === v01 && v11 === v11)) continue;
          const X = this.x0 + I * fs, Z = this.z0 + J * fs;
          P.length = 0;
          const cut = (va, vb, xa, za, xb, zb) => { if ((va < 0) !== (vb < 0)) { const f = va / (va - vb); P.push(xa + (xb - xa) * f, za + (zb - za) * f); } };
          cut(v00, v10, X, Z, X + fq, Z); cut(v10, v11, X + fq, Z, X + fq, Z + fq); cut(v11, v01, X + fq, Z + fq, X, Z + fq); cut(v01, v00, X, Z + fq, X, Z);
          if (P.length < 4) continue;
          const gx = (v10 - v00 + v11 - v01), gz = (v01 - v00 + v11 - v10);
          list.push(P[0], P[1], P[2], P[3], gx, gz); nSeg++;
          if (P.length === 8) { list.push(P[4], P[5], P[6], P[7], gx, gz); nSeg++; }
        }
        if (list.length) segs.set(cj * n + ci, list);
      }
      // each grid point near a piece: its distance to the nearest, and that piece's side
      const best = new Float32Array(n * n).fill(Infinity), sgn = new Int8Array(n * n);
      const R = Math.max(2, Math.ceil(LE_R / st));
      for (const [ck, L] of segs) {
        const ci = ck % n, cj = (ck - ci) / n;
        for (let j = Math.max(0, cj - R + 1); j <= Math.min(this.segs, cj + R); j++) for (let i = Math.max(0, ci - R + 1); i <= Math.min(this.segs, ci + R); i++) {
          const k = j * n + i, px = this.x0 + i * st, pz = this.z0 + j * st;
          for (let s = 0; s < L.length; s += 6) {
            const ax = L[s], az = L[s + 1], dx = L[s + 2] - ax, dz = L[s + 3] - az, ll = dx * dx + dz * dz;
            const f = ll > 1e-12 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / ll)) : 0;
            const ex = px - ax - dx * f, ez = pz - az - dz * f, d = Math.hypot(ex, ez);
            if (d < best[k]) { best[k] = d; sgn[k] = ex * L[s + 4] + ez * L[s + 5] > 0 ? -1 : 1; }
          }
        }
      }
      // (a point with no value and no piece near takes the side of its neighbours that have one, weighed by their
      //  share (the lawn's: grass + soil; the paving's: what is not rock): between a trodden way and the snow or sand
      //  beside it no edge is drawn, as before)
      const D = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = j * n + i, r = ratio[k];
        let cls;
        if (r === r) cls = side(r) ? -1 : 1;
        else if (best[k] < Infinity) cls = sgn[k];
        else {
          let a = 0, an = 0, ap = 0;
          for (let b = -1; b <= 1; b++) for (let cc = -1; cc <= 1; cc++) {
            const ii = i + cc, jj = j + b; if (ii < 0 || jj < 0 || ii > this.segs || jj > this.segs) continue;
            const kk = jj * n + ii, rr = ratio[kk]; if (rr === rr) { const w0 = wtOf(kk); a += (side(rr) ? -1 : 1) * w0; if (side(rr)) an += w0; else ap += w0; }
          }
          cls = a < 0 ? -1 : 1;
          // (PATHS-140B: the paving's, under the rock between paving and open ground — a rock strip along a terrace's
          //  face — on the line itself: it took the paving's side whole, and from it to the open ground beyond the rock
          //  the paving's distance crossed 0 mid-cell, a sliver of paving drawn past the rock on the open side)
          if (name === 'pave' && an > 0.05 && ap > 0.05) cls = 0;
        }
        D[k] = cls * Math.min(EDGE_RANGE, best[k]);
      }
      // smoothed once (1-2-1 each way) where a piece is near (the lawn only, above)
      const out = new Int16Array(n * n * 2), q16 = (v) => Math.round(Math.max(-1, Math.min(1, v / EDGE_RANGE)) * 32767);
      let near = 0, kept = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const k = j * n + i;
        let v = D[k];
        if (best[k] < EDGE_RANGE) near++;
        if (best[k] < EDGE_RANGE && smooth) {
          let a = 0, ws = 0;
          for (let b = -1; b <= 1; b++) for (let cc = -1; cc <= 1; cc++) {
            const ii = i + cc, jj = j + b; if (ii < 0 || jj < 0 || ii > this.segs || jj > this.segs) continue;
            const wt = (2 - Math.abs(cc)) * (2 - Math.abs(b)); a += D[jj * n + ii] * wt; ws += wt;
          }
          v = a / ws;
          if (v * D[k] < 0) { v = D[k]; kept++; }   // (never across the point's own side: a strip one point wide stays)
        }
        out[k * 2] = q16(v);
        // the inner side's strength: the strongest share among the point and its neighbours, so it does not fall across
        // the edge (the old split, now inside the cut: a faint trodden way stays faint, a strong soil is whole to the line)
        let st2 = ratio[k] === ratio[k] ? ratio[k] : 0;
        for (let b = -1; b <= 1; b++) for (let cc = -1; cc <= 1; cc++) {
          const ii = i + cc, jj = j + b; if (ii < 0 || jj < 0 || ii > this.segs || jj > this.segs) continue;
          const rr = ratio[jj * n + ii]; if (rr >= thr && rr > st2) st2 = rr;
        }
        out[k * 2 + 1] = Math.round(Math.min(1, st2) * 32767);
      }
      outs.push(out);
      stats[name] = { thr: +thr.toFixed(3), sub: S / u, cells: cells.length / 2, pieces: nSeg, near, kept, bytes: out.byteLength };
    }
    const res = {};
    if (LAWN_EDGE) res.lawn = outs[0];
    if (ROCK_EDGE) {   // (one attribute: [rock distance, rock strength, paving distance, paving strength])
      const r = outs[NC - 2], p = outs[NC - 1], o = new Int16Array(n * n * 4);
      for (let k = 0; k < n * n; k++) { o[k * 4] = r[k * 2]; o[k * 4 + 1] = r[k * 2 + 1]; o[k * 4 + 2] = p[k * 2]; o[k * 4 + 3] = p[k * 2 + 1]; }
      res.rock = o;
    }
    this.lawnStats = { ms: +(performance.now() - t0).toFixed(1), step: +st.toFixed(3), verts: n * n, samples: fine.size, ...stats, bytes: (res.lawn?.byteLength || 0) + (res.rock?.byteLength || 0) };
    return res;
  }

  // PATHS-140B: the ground as the splat shader draws it at x, z (this terrain's own coordinates): [paving, earth, rock]
  // shares after its splits (ROCK_SPLIT, PAVE_SPLIT, LAWN_SPLIT, EDGE_CUT), from the attributes, with no tile wobble and
  // each cut on a ramp of ±0.25 m (so a line traced on it falls where the shader's does). For what is built on the
  // drawn edge (the isles' kerbs) and the probes. With ROCK-EDGES off: null.
  drawn(x, z) {
    const geo = this.mesh?.userData?.full, A = geo?.attributes;
    if (!A?.rockedge) return null;
    const n = this.segs + 1, gx = (x - this.x0) / this.step, gz = (z - this.z0) / this.step;
    const i = Math.max(0, Math.min(this.segs - 1, Math.floor(gx))), j = Math.max(0, Math.min(this.segs - 1, Math.floor(gz))), fx = Math.max(0, Math.min(1, gx - i)), fz = Math.max(0, Math.min(1, gz - j));
    const a = j * n + i, b = a + 1, d = a + n, e = d + 1;
    let V0, V1, V2, w0, w1, w2;
    if (fx + fz < 1) { V0 = a; V1 = b; V2 = d; w0 = 1 - fx - fz; w1 = fx; w2 = fz; } else { V0 = e; V1 = d; V2 = b; w0 = fx + fz - 1; w1 = 1 - fx; w2 = 1 - fz; }
    const I = (arr, st, o) => arr[V0 * st + o] * w0 + arr[V1 * st + o] * w1 + arr[V2 * st + o] * w2;
    const sp = A.splat.array, s2 = A.splat2.array, re = A.rockedge.array, lw = A.lawn?.array, ed = A.edge?.array, Q = 32767;
    let g = I(sp, 4, 0), sa = I(sp, 4, 1), rz = I(sp, 4, 2), so = I(sp, 4, 3), pv = I(s2, 1, 0);
    const rD = (I(re, 4, 0) / Q) * EDGE_RANGE, rS = I(re, 4, 1) / Q, pD = (I(re, 4, 2) / Q) * EDGE_RANGE, pS = I(re, 4, 3) / Q;
    const cut = (v) => Math.max(0, Math.min(1, 0.5 - v / 0.5)), ss = (lo, hi, v) => { const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
    const rest = 1 - rz;
    const rk = rD < 0.35 ? Math.max(cut(rD) * ss(0.38, 0.52, rS), 1 - rest * 50) : 0, kk = rest > 0.001 ? (1 - rk) / rest : 0;
    g *= kk; sa *= kk; so *= kk; pv *= kk;
    const ns = g + sa + so + pv;
    if (ns - pv > 0.001 && (pv > 0.001 || pD < 0.35)) { const pk = cut(pD) * ss(0.4, 0.6, pS), ok = (ns * (1 - pk)) / (ns - pv); g *= ok; sa *= ok; so *= ok; pv = ns * pk; }
    const gs = g + so;
    if (lw) { const lk = cut((I(lw, 2, 0) / Q) * EDGE_RANGE) * ss(0.42, 0.58, I(lw, 2, 1) / Q); g = gs * (1 - lk); so = gs * lk; }
    else if (gs > 0.001) { const dk = ss(0.42, 0.58, so / gs); g = gs * (1 - dk); so = gs * dk; }
    if (ed) { const ev = (I(ed, 2, 0) / Q) * EDGE_RANGE; if (ev < EDGE_RANGE - 0.05) { const pe = cut(ev), tot = g + sa + rk + so + pv, oth = tot - pv, rem = tot * (1 - pe); if (oth > 0.002) { const m = rem / oth; g *= m; sa *= m; so *= m; } pv = tot * pe; } }
    return [pv, so, rk];
  }

  // PATHS-140B: the rock's traced line decides in a triangle whose three points are all rock too. The shader keeps the
  // rock whole where the rest's share is ~0 (ROCK_SPLIT's `1 − rest × 50`: the shares must never sum under 1), so where
  // the traced line ran into a triangle of three all-rock points — a paving piece's tip or a narrow tongue on Otringal's
  // granite turf, a thin strip of grass between two rock patches — that whole triangle stayed rock: the edge drew the
  // grid's triangles (a notch, a speck cut off). An all-rock point next to ground that is not all rock takes a trace
  // (3 %) of its neighbours' other ground (their mix, by share); the cut then follows the traced line there, and the rest
  // is drawn as that ground. The rock's line, its strength and every share it was traced from are as before (this runs
  // after the tracer); inside the rock (the cut 1) nothing shows.
  _restFloor(spl, spl2) {
    const n = this.segs + 1, rest = (k) => 1 - spl[k * 4 + 2], src = spl.slice(), src2 = spl2.slice(), E = 0.03;
    let moved = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i; if (1 - src[k * 4 + 2] >= 0.02) continue;
      // (the ground other than paving where a neighbour has some: the paving is then cut on its own traced line, as
      //  anywhere; a trace of paving alone would fill the strip between the rock's line and the paving's with paving)
      const m = [0, 0, 0, 0]; let c = 0, ground = 0;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const a = i + u, b = j + v; if ((!u && !v) || a < 0 || b < 0 || a >= n || b >= n) continue;
        const q = b * n + a, r = 1 - src[q * 4 + 2]; if (r < 0.02) continue;
        m[0] += src[q * 4] / r; m[1] += src[q * 4 + 1] / r; m[2] += src[q * 4 + 3] / r; m[3] += src2[q] / r; c++;
      }
      if (!c) continue;
      ground = m[0] + m[1] + m[2];
      if (ground > 0.05 * c) m[3] = 0;
      const own = rest(k), add = E - own, sum = m[0] + m[1] + m[2] + m[3] || 1;
      spl[k * 4] += (add * m[0]) / sum; spl[k * 4 + 1] += (add * m[1]) / sum; spl[k * 4 + 3] += (add * m[2]) / sum; spl2[k] += (add * m[3]) / sum; spl[k * 4 + 2] = 1 - E;
      moved++;
    }
    this.restStats = { moved };
  }

  // P141 (PATHS-140B): the vertex colour follows the traced rock edge. The shader cuts the rock per pixel on the traced
  // line (ROCK-EDGES), but the vertex colour is still interpolated over each triangle: where the line crosses one, the
  // rock beside the line took the colour of the vertex on the other side (the isles' sand-coloured shore tint and turf
  // at their rims, the desert's sand, Citadel's grass), the grid's triangles showing as warm or green patches on the
  // rock. As Knartas's earth patches do (ROCK-EDGES.md), the tint fades to 0 at the line: a vertex on the open side
  // within TINT_RAMP of a strong rock line takes the colour of its rock neighbours there, its own colour whole at
  // TINT_RAMP. So the rock reads in its own colour up to its edge; the open side's colour starts at the line, as on a
  // single cell's ramp. Before the tiles and the batch take the colour. No shader change, no draw, no memory.
  _rockTint(col, spl, R, slopes) {
    const n = this.segs + 1, Q = 32767, st = this.step, RAMP = st * TINT_RAMP, c0 = col.slice();
    const rockV = (k) => (R[k * 4] < 0 && R[k * 4 + 1] / Q > 0.45) || spl[k * 4 + 2] > 0.98;   // (the shader's rock: inside the line on its strength, or a point all rock)
    let moved = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i, d = (R[k * 4] / Q) * EDGE_RANGE;
      if (rockV(k) || d < 0 || d >= RAMP) continue;
      let r = 0, g = 0, b = 0, m = 0;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const a = i + u, c = j + v; if ((!u && !v) || a < 0 || c < 0 || a >= n || c >= n) continue;
        const q = c * n + a; if (!rockV(q)) continue;
        r += c0[q * 3]; g += c0[q * 3 + 1]; b += c0[q * 3 + 2]; m++;
      }
      if (!m) continue;
      if (this.tintKeep && this.tintKeep(this.x0 + i * st, this.z0 + j * st, this.heights[k], slopes[k])) continue;
      const t = smoothstep01(d / RAMP); r /= m; g /= m; b /= m;
      col[k * 3] = r + (c0[k * 3] - r) * t; col[k * 3 + 1] = g + (c0[k * 3 + 1] - g) * t; col[k * 3 + 2] = b + (c0[k * 3 + 2] - b) * t;
      moved++;
    }
    this.tintStats = { moved };
  }

  // one tile of the grid: its own index over the shared vertex data, its own bounds
  _tileMesh(geo, mat, ti, tj, i1, j1, lo, hi) {
    const n = this.segs + 1, ix = new Uint32Array((j1 - tj) * (i1 - ti) * 6);
    let q = 0;
    for (let j = tj; j < j1; j++) for (let i = ti; i < i1; i++) {
      const a = j * n + i, b = a + 1, d = a + n, e = d + 1;
      ix[q++] = a; ix[q++] = d; ix[q++] = b; ix[q++] = e; ix[q++] = b; ix[q++] = d;
    }
    const g = new THREE.BufferGeometry();
    for (const [k, at] of Object.entries(geo.attributes)) g.setAttribute(k, at);
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    const bx0 = this.x0 + ti * this.step, bx1 = this.x0 + i1 * this.step, bz0 = this.z0 + tj * this.step, bz1 = this.z0 + j1 * this.step;
    g.boundingBox = new THREE.Box3(new THREE.Vector3(bx0, lo, bz0), new THREE.Vector3(bx1, hi, bz1));
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true; m.name = 'terrain';
    // PERF-BATTERY: drawn after the other opaque things (three sorts opaque draws by renderOrder first), so the
    // ground under houses, walls, trees and people is rejected by the depth test before its splat shader runs:
    // on Citadel's street at Medium the terrain's shaded fragments 1.08M → 0.72M (all opaque ones 1.70M → 1.42M,
    // for 1.04M pixels); 22–72 of 1.05M pixels differ, where something lies exactly on the ground
    m.renderOrder = 1;
    m.userData.tile = [ti, tj, i1, j1];   // (BANK-512: hideTris finds a cell's triangles in this tile's index)
    return m;
  }

  // BANK-512 (bank512.js): grid triangles no longer drawn (a bank of ground standing in front of a wall face, drawn as
  // that wall's masonry in its place, the same triangle). ids: (j × segs + i) × 2 + half (half 0: the triangle at the
  // cell's (i, j) corner, as heightAt's fx + fz < 1; half 1: the other). Each becomes a degenerate triangle in the index
  // that draws it (a tile's own, or the squares' BatchedMesh): no vertex moves, the heights and every height query
  // (physics, the scatter, the sea's foam) are as they were. Returns how many were hidden.
  hideTris(ids) {
    if (!ids?.length || !this.mesh) return 0;
    let n = 0;
    for (const c of this.mesh.children) {
      if (c.userData.tile) {
        const [ti, tj, i1, j1] = c.userData.tile, ix = c.geometry.index;
        for (const id of ids) {
          const half = id & 1, cell = id >> 1, i = cell % this.segs, j = (cell - i) / this.segs;
          if (i < ti || i >= i1 || j < tj || j >= j1) continue;
          const q = ((j - tj) * (i1 - ti) + (i - ti)) * 6 + half * 3;
          ix.array[q + 1] = ix.array[q + 2] = ix.array[q]; n++;
        }
        ix.needsUpdate = true;
      } else if (c.isBatchedMesh && c.userData.sq) {
        const ix = c.geometry.index, info = c._geometryInfo;
        for (const id of ids) {
          const half = id & 1, cell = id >> 1, i = cell % this.segs, j = (cell - i) / this.segs;
          const g = c.userData.sq.findIndex(([si, sj, w, h]) => i >= si && i < si + w - 1 && j >= sj && j < sj + h - 1);
          if (g < 0 || !info?.[g]) continue;
          const [si, sj, w] = c.userData.sq[g], q = info[g].indexStart + ((j - sj) * (w - 1) + (i - si)) * 6 + half * 3;
          const v = ix.getX(q); ix.setX(q + 1, v); ix.setX(q + 2, v); n++;
        }
        ix.needsUpdate = true;
      }
    }
    return n;
  }

  // HEADING-LOAD-2: the tiles drawn (those not wholly deep under the sea, as above) in squares of `squares` cells a side,
  // each its own geometry in ONE BatchedMesh: three tests each square's bounds against the view and draws the ones in
  // it with one multi-draw. A region's tiles are quarters of its patch (PERF-CALLS: few calls), so the ground behind
  // the camera went to the GPU with the ground in view: the desert drew 124k triangles a frame on average over a
  // turn for 43k in view, the Hamalayi 53k for 13k. The same vertices (positions, normals, colours, splats copied
  // from the whole grid), the same triangles, material and draw order rule (renderOrder 1): the same pixels — two
  // squares meet on the very same edge, where the rasteriser gives each pixel to one triangle as within a tile.
  _squares(geo, mat, tiles) {
    const n = this.segs + 1, S = this.squares, parts = [], sq = [];   // (sq: each square's [si, sj, w, h], by geometry id: BANK-512 hideTris)
    let nv = 0, ni = 0;
    for (const [ti, tj, ti1, tj1] of tiles) {
      for (let sj = tj; sj < tj1; sj += S) for (let si = ti; si < ti1; si += S) {
        const i1 = Math.min(ti1, si + S), j1 = Math.min(tj1, sj + S), w = i1 - si + 1, h = j1 - sj + 1;
        const g = new THREE.BufferGeometry();
        for (const [k, at] of Object.entries(geo.attributes)) {
          const c = at.itemSize, src = at.array, a = new src.constructor(w * h * c);
          for (let j = 0; j < h; j++) a.set(src.subarray(((sj + j) * n + si) * c, ((sj + j) * n + si + w) * c), j * w * c);
          g.setAttribute(k, new THREE.BufferAttribute(a, c, at.normalized));
        }
        const ix = new Uint32Array((w - 1) * (h - 1) * 6);
        let q = 0;
        for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
          const a = j * w + i, b = a + 1, d = a + w, e = d + 1;
          ix[q++] = a; ix[q++] = d; ix[q++] = b; ix[q++] = e; ix[q++] = b; ix[q++] = d;
        }
        g.setIndex(new THREE.BufferAttribute(ix, 1));
        parts.push(g); sq.push([si, sj, w, h]); nv += w * h; ni += ix.length;
      }
    }
    const bm = new THREE.BatchedMesh(parts.length, nv, ni, mat);
    for (const g of parts) bm.addInstance(bm.addGeometry(g));
    bm.receiveShadow = true; bm.name = 'terrain'; bm.renderOrder = 1;   // (renderOrder: PERF-BATTERY, above)
    bm.userData.sq = sq;
    return bm;
  }

  // Texture splatting: five painted tiles blended per vertex
  // (grass, sand, rock, dirt, cobbles), tinted by the vertex colour. The shader's text: splatShader() below.
  setGround1412(on, fine = false) { this.g1412U.value = on ? (fine ? 2 : 1) : 0; }   // (a uniform: no other program; STONE-1512: every terrain's)
  _splatMaterial(mat) {
    const T = this.tex;
    // (QUIET-ROCK: T.rockTop, the rock's tile seen from above (the flat ground; the faces keep T.rock), times T.rockTopK)
    const uniforms = { uG1412: this.g1412U, tGrass: { value: T.grass }, tSand: { value: T.sand }, tRock: { value: T.rock }, tRockTop: { value: T.rockTop || T.rock }, uRockTop: { value: new THREE.Vector3(...(T.rockTopK || [1, 1, 1])) }, uRockMid: { value: this.rockMid ?? 0.3 }, tDirt: { value: T.dirt }, tCobble: { value: farTex(T.cobble) } };   // (CRAWL-322: the paving's far mip levels softer (bias; calm, off by default, their relief lighter): textures.js farTex; ?crawl322=old: T.cobble itself)
    if (BUSY1812) Object.assign(uniforms, { uRockS: { value: T.rockS ?? B18.rockS }, uPaveS: { value: T.paveS ?? B18.paveS } });   // (BUSY-1812: an island may give its own)
    const T15 = this.ground1512;
    if (T15) {   // (STONE-1512: this island's tones; the rock's hue at its brightness (the mean of its channels, linear light))
      let mf = [0.3, 0.3, 0.3], mt = [0.3, 0.3, 0.3]; try { mf = linMeanOf(T.rock); const t = linMeanOf(T.rockTop || T.rock), K = T.rockTopK || [1, 1, 1]; mt = t.map((v, i) => v * K[i]); } catch { /* unreadable: none */ }
      const kf = hueK(mf, T15.rock), kt = hueK(mt, T15.rock), K0 = T.rockTopK || [1, 1, 1];
      let md = [0.2, 0.12, 0.07]; try { md = linMeanOf(T.dirt); } catch { /* unreadable: a mid brown */ }
      Object.assign(uniforms, { uG15Grass: { value: new THREE.Vector4(...T15.grass) }, uG15Earth: { value: new THREE.Vector4(...T15.earth) }, uG15Stone: { value: new THREE.Vector4(...T15.stone) }, uBand: { value: T15.band }, uRockK: { value: new THREE.Vector3(...kf) }, uG15Patch: { value: new THREE.Vector4(...(T15.patch || [0, 0, 0, 0])) }, uDirtMean: { value: new THREE.Vector3(...md) } });
      uniforms.uRockTop.value.set(K0[0] * kt[0], K0[1] * kt[1], K0[2] * kt[2]);
    }
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      const S = splatShader(TERRAIN_SHADE, this.ground1512 ? 2 : this.ground1412 ? 1 : 0, this.t2312);
      sh.vertexShader = S.vpre + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + S.vert);
      sh.fragmentShader = S.fpre + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + S.frag);
      if (S.light) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', S.light);
      if (S.out) sh.fragmentShader = sh.fragmentShader.replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', S.out);
      dlHook(sh, mat);   // (DEPTH-LOOK: ?depth=, off by default: nothing)
    };
    mat.customProgramCacheKey = () => shadeKey(TERRAIN_SHADE) + (this.ground1412 && LAWN_EDGE && !TERRAIN_SHADE.diag ? (this.ground1512 ? '-g1512-g1412' : '-g1412') : '') + (this.t2312 && !TERRAIN_SHADE.diag ? (this.t2312 === 'edge' ? '-t2312e' : '-t2312') : '');
    MATS.add(mat); mat.addEventListener('dispose', () => MATS.delete(mat));
  }

  // Heights packed into an 8-bit texture (range -10..20m) for the water shader's shore foam.
  _heightTexture() {
    const n = this.segs + 1;
    const data = new Uint8Array(n * n);
    for (let k = 0; k < n * n; k++) data[k] = Math.max(0, Math.min(255, Math.round(((this.heights[k] + 10) / 30) * 255)));
    const tex = new THREE.DataTexture(data, n, n, THREE.RedFormat, THREE.UnsignedByteType);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
}
const HEIGHT_AT = Terrain.prototype.heightAt;   // (GARBAGE-2412: heightQ, whether a patch answers in the plain way)
