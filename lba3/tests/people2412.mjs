// PEOPLE4-2412 (row 507, src/game/people2412.js): what looked worst on the people of chapters 1 to 4. In node, on the models as the game's other
// steps leave them, no browser, some seconds.
//   P1  the same triangles, bones, colours and weights; the arrays given untouched; only corners of the named pieces moved; the baked occlusion goes along
//   P2  nape: the hair reaches down to the nape, higher at the temples, no skin comes through it from behind
//   P3  fringe: no hollow behind the fringe (the cap's front edge on the forehead), the desert boys' four spikes are the grown-ups' short hair
//   P4  plaits: fullest high up, a tip at the end, both alike
//   P5  glasses: the arms on the head all along, their ends at the hair or the ear
//   P6  straps: no shirt over a strap from ahead, behind and above
//   P7  collar: all round the neck, close to it, no skin and no shirt over it
//   P8  Twinsen and Zoé are not taken, nor Arthur; ?people4=old and its parts
//   P9  what it takes at the start
//   P10 caps: the canal people's caps, hats and hair closed in front, no head through them there or behind; nobody else taken
//   P11 caps: no specks of the hair through a headband, nor of the ears through a straw brim
//   P13 sleeves' tops: no box behind the shoulder, and with the arm turned every way no more of anybody's inside to be seen; pads and armour not taken
//   P14 the women's hair (bun, long tail): no slit of skin above the ear, the hairline as it was; the canal people's waistcoats: no strap of the undershirt to be seen, no shirt through the waistcoat
//   P15 Lulu's hair (pigtails, a child's bun): no slit of skin behind the ear on the right
//   P16 an apron's braces: the shirt no more over them with the arms turned in than at rest
//   P17 the reed people's strap (the children's, two of the grown-ups'): all of it on the tunic; the others' as it was
//   P18 the hooded Wannies: nothing of the robe's collar and top through the hood's cape
//   P12 iris: the white of an eye no lighter than 0.9 in full sun, its colour kept; what stands darker as it was; Arthur's, Twinsen's and Zoé's as they were
// (the brows have the hair's colour: left out by their height; no ray goes exactly down a seam)
//   node tests/people2412.mjs   (this step alone: the ones after it, hair2512.js and soft2512.js, are off here; theirs: tests/people2512.mjs)
import { readFileSync, existsSync } from 'node:fs';
import * as mod from 'node:module';
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const R = new URL('../', import.meta.url), V3 = new URL('vendor/three/', R).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); }, mm = (x) => (x * 1000).toFixed(1) + ' mm';
globalThis.location = { search: '?people5=old', hostname: 'localhost', href: 'http://localhost/' }; const warn = console.warn; console.warn = () => {};
globalThis.fetch = async (u) => { const p = new URL(String(u).replace(/^.*?assets/, 'assets').split('?')[0], R); return existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false, status: 404 }; };
const { people2412, PEOPLE4 } = await import('../src/game/people2412.js'), CH = await import('../src/game/characters.js'), { LOOKS } = CH, G = '../src/game/';
const { shape2312 } = await import(G + 'shape2312.js'), { sleeve2312 } = await import(G + 'sleeve2312.js'), { caps2312 } = await import(G + 'caps2312.js'), { fit2312 } = await import(G + 'fit2312.js'), { wear2312, eyes2312 } = await import(G + 'twins2312.js'), { childEyes } = await import(G + 'childeyes2412.js'), { aoKey } = await import(G + 'sleeve2312.js');
console.warn = warn;
const sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), unit = (a) => a.map((x) => x / (len(a) || 1));
const at = (P, v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], num = (h) => parseInt(String(h).slice(1), 16), ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
// the model as it comes to this step
const POLY = {}; function made(n) {
  const f = new URL(`assets/poly/${n}.json`, R); if (!existsSync(f)) return null; const j = JSON.parse(readFileSync(f, 'utf8')); if (!j.si) return null;
  j.aoMap = new Map(); for (let i = 0; i < j.pos.length; i += 3) { for (let k = 0; k < 3; k++) j.pos[i + k] = Math.fround(j.pos[i + k]); j.aoMap.set(aoKey(j.pos.slice(i, i + 3)), ((i / 3) % 97) / 97); }
  const L = LOOKS[n]; return childEyes(wear2312(fit2312(caps2312(sleeve2312(shape2312(eyes2312(j, n), n, L), n), n), n, L), n, POLY), n);
}
for (const n of ['farmerA', 'archivist_b']) POLY[n] = made(n);
const PARTS = ['nape', 'fringe', 'spikes', 'plaits', 'glasses', 'straps', 'collar', 'caps', 'tops'], ON = Object.fromEntries(PARTS.map((p) => [p, true])), run = (P, n, p) => people2412(P, n, LOOKS[n], p ? { [p]: true } : ON);
const was = new Map(), now = new Map(), took = Object.fromEntries(PARTS.map((p) => [p, []]));
for (const n of Object.keys(LOOKS)) { const P = made(n); if (!P) continue; was.set(n, P); }
const tri = (P, ok) => { const T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (ok(v)) T.push({ v, c: ink(P, v), t: [at(P, v), at(P, v + 1), at(P, v + 2)] }); return T; };
// where the ray from o along d meets the triangles T first (from `least` on)
function hit(T, o, d, least = 0) { let best = null, m = Infinity; for (const q of T) { const [A, B, C] = q.t, a = sub(B, A), b = sub(C, A), p = cross(d, b), det = dt(a, p); if (Math.abs(det) < 1e-13) continue; const s = sub(o, A), u = dt(s, p) / det; if (u < 0 || u > 1) continue; const r = cross(s, a), w = dt(d, r) / det; if (w < 0 || u + w > 1) continue; const l = dt(b, r) / det; if (l > least && l < m) { m = l; best = q; } } return best && { ...best, l: m }; }

// (a brace's colour: 0.9 of the apron's; the reed people's strap: of the belt's)
const shade9 = (P, v, h) => [16, 8, 0].every((b, i) => Math.abs(P.col[v * 3 + i] - ((num(h) >> b) & 255) * 0.9) < 1.7);
// P1
const odd = [], lost = []; let most = 0;
for (const [n, P0] of was) {
  const kept = [P0.pos.slice(), P0.nrm.slice()], keys = new Set(P0.aoMap.keys()), P = run(P0, n); now.set(n, P); if (P === P0) continue;
  if (kept[0].some((x, i) => x !== P0.pos[i]) || kept[1].some((x, i) => x !== P0.nrm[i])) odd.push(n + ': the arrays it was given');
  for (const k in P0) if (k !== 'pos' && k !== 'nrm' && P[k] !== P0[k]) odd.push(n + '.' + k); if (P.pos.length !== P0.pos.length || P.nrm.length !== P0.nrm.length) odd.push(n + ' length');
  const L = LOOKS[n], mine = new Set([L.hair, L.tunicTrim, L.vest, L.skin, L.fur, L.cap, L.sou, L.tunic, L.headband].filter(Boolean).map(num)); mine.add(0x2a2a30); if (L.race === 'mole') mine.add(num(L.tunic)); const ringM = (v) => L.race === 'mole' && P.pos[v * 3 + 1] > 1.5 && P.bones[P.si[v * 4]] === 'torso' && /^(cdcad1|9c462d|c8d2e0)$/.test(ink(P, v).toString(16)); const dark = (v) => [L.apron, L.race === 'reed' && L.belt].some((h) => h && shade9(P, v, h));
  for (let v = 0; v < P.pos.length / 3; v++) { const a = at(P0, v), b = at(P, v), d = len(sub(a, b)); if (!d) continue; most = Math.max(most, d); if (!Number.isFinite(d) || !mine.has(ink(P, v)) && !dark(v) && !ringM(v) && !(L.sou && /^ear/.test(P.bones[P.si[v * 4]]))) odd.push(`${n} ${ink(P, v).toString(16)}`); if (keys.has(aoKey(a)) && !P.aoMap.has(aoKey(b))) lost.push(n); }
  for (let v = 0; v < P.nrm.length; v += 3) if ((P.nrm[v] !== P0.nrm[v] || P.nrm[v + 1] !== P0.nrm[v + 1]) && Math.abs(Math.hypot(P.nrm[v], P.nrm[v + 1], P.nrm[v + 2]) - 1) > 0.02) { odd.push(n + ' a normal'); break; }
}
for (const p of PARTS) for (const [n, P0] of was) if (run(P0, n, p) !== P0) took[p].push(n);
const taken = [...now].filter(([n, P]) => P !== was.get(n)).map(([n]) => n);
check('P1  the same triangles, only the named pieces moved, the occlusion along', !odd.length && !lost.length && taken.length > 50, [...new Set(odd)].slice(0, 5).join('; ') || [...new Set(lost)].slice(0, 5).join(' ') || `${taken.length} of ${was.size} looks; ${PARTS.map((p) => `${p} ${took[p].length}`).join(', ')}`);

// P2: from behind, level to steep, on a grid: from the hair's middle column down, hair until its lower edge, no skin in between
const headOf = (P) => { const hb = P.bones.indexOf('head'); return tri(P, (v) => P.si[v * 4] === hb); };
function back(P, n) { const T = headOf(P), hair = num(LOOKS[n].hair), H = T.filter((q) => q.c === hair && q.t.every((p) => p[2] < 0.05) && q.t.some((p) => p[2] < -0.1)); let holes = 0, all = 0; const low = [0, 0.09, -0.09].map((x) => { let y = 9; for (let k = 1.65; k < 2.05; k += 0.004) { const h = hit(T, [x, k, -1], [0, 0, 1]); if (h?.c === hair) { y = k; break; } } return y; });
  for (const q of H) for (const s of [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [3, 3, 1], [1, 3, 3], [3, 1, 3]]) { const m = s[0] + s[1] + s[2], p = [0, 1, 2].map((i) => (q.t[0][i] * s[0] + q.t[1][i] * s[1] + q.t[2][i] * s[2]) / m); for (const [ya, pi] of [[0, 0], [0.5, 0.2], [-0.5, 0.2], [0, 0.4]]) { const d = [Math.sin(ya) * Math.cos(pi), Math.sin(pi), -Math.cos(ya) * Math.cos(pi)], up = unit(cross(sub(q.t[1], q.t[0]), sub(q.t[2], q.t[0]))); if (dt(up, d) < 0.25) continue; all++; const h = hit(T, p, d, 0.0004); if (h && h.c !== hair && h.l < 0.03 && h.c === num(LOOKS[n].skin)) holes++; } }
  return { low, holes, all }; }
const slits = took.nape.filter((n) => /^(bun|longtail|pigtails)$/.test(LOOKS[n].hairStyle)), slit = slits.filter((n) => !/^lulu/.test(n)), Na = took.nape.filter((n) => !slits.includes(n)).map((n) => [n, back(was.get(n), n), back(now.get(n), n)]);
check('P2  the hair down to the nape, no skin through it', Na.length === 4 && Na.every(([, a, b]) => b.low[0] < a.low[0] - 0.06 && b.low[1] > b.low[0] + 0.01 && b.low[2] > b.low[0] + 0.01 && b.holes === 0), Na.map(([n, a, b]) => `${n} ${mm(a.low[0] - b.low[0])} lower, ${b.holes}/${b.all} (${a.holes})`).join(', '));

// P3: how far the cap's front edge stands over the skin under it, seen along its own way down and back; and the boys' locks
function hollow(P, n) { const hair = num(LOOKS[n].hair), dy = P.eyes?.[0]?.pivot[1] < 1.75 ? 0.34783 : 0, T = headOf(P), skin = T.filter((q) => q.c === num(LOOKS[n].skin)); let worst = 0; for (const x of [0, 0.03, -0.03, 0.06, -0.06, 0.09, -0.09]) for (const y of [2.0, 2.01, 2.02]) { const o = [x, y - 0.13 - dy, 0.6], d = unit([0, 0.13, -0.47]), h = hit(T, o, d); if (!h || h.c !== hair) continue; const s = hit(skin, o, d); if (s) worst = Math.max(worst, s.l - h.l); } return worst; }
const Fr = took.fringe.map((n) => [n, hollow(was.get(n), n), hollow(now.get(n), n)]);
const locks = (P, n) => { const hair = num(LOOKS[n].hair); let z = -9; for (let v = 0; v < P.pos.length / 3; v++) if (ink(P, v) === hair) z = Math.max(z, P.pos[v * 3 + 2]); return z; };
check('P3  no hollow behind the fringe', Fr.length >= 7 && Fr.every((f) => f[2] < 0.02) && took.spikes.includes('desertkid'), Fr.map(([n, a, b]) => `${n} ${mm(a)} -> ${mm(b)}`).join(', ') + `; the boys' own: ${took.spikes.join(' ')}, the foremost lock ${mm(locks(was.get('desertkid'), 'desertkid'))} -> ${mm(locks(now.get('desertkid'), 'desertkid'))}`);

// (a triangle with a corner in another place than before)
const moved = (n, v) => { const A = was.get(n), B = now.get(n); return [0, 1, 2].some((i) => len(sub(at(A, v + i), at(B, v + i))) > 0); };
// P4 (the plaits' step alone: a corner of Lulu's cap moves too, by the slit)
function plait(P, n, s) { const hair = num(LOOKS[n].hair), W = {}; for (const q of tri(P, (v) => ink(P, v) === hair && P.pos[v * 3] * s > 0.12 && [0, 1, 2].some((i) => len(sub(at(was.get(n), v + i), at(P, v + i))) > 0))) for (const p of q.t) { const k = p[1] < 0.97 ? 'tip' : p[1] < 1.1 ? 'end' : p[1] > 1.34 && p[1] < 1.42 ? 'full' : p[1] > 1.56 && p[1] < 1.62 && p[2] < -0.1 ? 'ribbon' : null; if (k) (W[k] ??= []).push(p[0]); } return Object.fromEntries(Object.entries(W).map(([k, l]) => [k, (Math.max(...l) - Math.min(...l)) / 2])); }
const Pl = took.plaits.flatMap((n) => [1, -1].map((s) => [n, plait(run(was.get(n), n, 'plaits'), n, s)]));
check('P4  the plaits full above, a tip below, both alike', Pl.length === 4 && Pl.every(([, w]) => w.full > w.ribbon * 1.2 && w.full > w.end * 1.8 && w.tip < 0.008) && Math.abs(Pl[0][1].full - Pl[1][1].full) < 1e-4, Pl.slice(0, 2).map(([n, w]) => `${n} ribbon ${mm(w.ribbon)}, ${mm(w.full)}, ${mm(w.end)}, tip ${mm(w.tip)}`).join('; '));

// P5: along each arm, from its rim's end back: how far its middle line is from the head (outward, level)
function arms(P, n) { const L = LOOKS[n], out = [], hb = P.bones.indexOf('head'), W = tri(P, (v) => ink(P, v) === 0x2a2a30 && moved(n, v));
  let skull = tri(P, (v) => P.si[v * 4] === hb && ink(P, v) !== 0x2a2a30 && ink(P, v) !== num(L.hair) && [0, 1, 2].some((i) => Math.abs(P.pos[(v + i) * 3 + 1] - W[0].t[0][1]) < 0.25)); if (L.race === 'esmer') skull = skull.filter((q) => q.c !== num(L.skin) || q.t.every((p) => Math.abs(p[0]) < 0.168) || q.t.some((p) => p[2] < -0.05 || p[2] > 0.07));
  for (const s of [1, -1]) { const A = W.filter((q) => q.t[0][0] * s > 0).flatMap((q) => q.t); let far = 0, deep = 0, end = Math.min(...A.map((p) => p[2])); const c = (z) => { const l = A.filter((p) => Math.abs(p[2] - z) < 0.006); return l.length ? [0, 1, 2].map((i) => l.reduce((a, p) => a + p[i], 0) / l.length) : null; };
    const Z = [...A].sort((a, b) => a[2] - b[2]), z0 = Z.at(-1)[2], K = []; for (const p of Z) if (!K.length || p[2] - K.at(-1)[2] > 0.02) K.push(c(p[2])); const inner = K.filter(Boolean);
    for (let i = 1; i < inner.length; i++) for (let k = 0; k <= 10; k++) { const p = inner[i - 1].map((x, j) => x + (inner[i][j] - x) * (k / 10)); if (p[2] > (z0 + end) / 2 || p[2] < end + 0.02) continue; const d = unit([p[0], 0, p[2] - end]), o = [0, p[1], end]; let r = 0; for (const q of skull) { const h = hit([q], o, d); if (h) r = Math.max(r, h.l); } if (!r) continue; const g = Math.hypot(p[0], p[2] - end) - r; far = Math.max(far, g); deep = Math.min(deep, g); }
    // (from the side, from before and from above: the arm itself is what is met, not the skin over it; its last 2 cm go in behind the ear)
    let seen = 0, all = 0; const Q = W.filter((q) => q.t[0][0] * s > 0); for (const q of Q) { const p = [0, 1, 2].map((i) => (q.t[0][i] + q.t[1][i] + q.t[2][i]) / 3); if (p[2] < end + 0.02) continue; for (const e of [[s, 0.1, 0], [s, 0.1, 0.8], [s, 0.6, 0.3]].map(unit)) { const o = p.map((x, i) => x + e[i] * 0.1), b = e.map((x) => -x), a = hit(Q, o, b), k = hit(skull, o, b); all++; if (a && (!k || a.l < k.l)) seen++; } }
    out.push({ far, deep, seen: seen / all }); } return out; }
const Gl = took.glasses.map((n) => [n, arms(now.get(n), n), arms(was.get(n), n)]);
check('P5  the arms of the glasses on the head', Gl.length === 8 && Gl.every(([, a, o]) => a.length === 2 && a.every((q, i) => q.far < o[i].far || o[i].seen < 0.8) && a.every((q) => q.far < 0.011 && q.seen > 0.95)), Gl.map(([n, a, o]) => `${n} ${[o, a].map((l) => `${mm(Math.max(...l.map((q) => q.far)))} off, ${Math.round(100 * Math.min(...l.map((q) => q.seen)))} % seen`).join(' -> ')}`).join(', '));

// P6, P7: a piece's points seen from outside: is anything of the clothes or the skin in front of them, near by
function covered(P, V, by, dirs, near = 0.03) { let n = 0, all = 0; const T = tri(P, (v) => by(v)); for (const q of V) { const c = [0, 1, 2].map((i) => (q.t[0][i] + q.t[1][i] + q.t[2][i]) / 3), f = unit(cross(sub(q.t[1], q.t[0]), sub(q.t[2], q.t[0]))), m = dt(f, [c[0], 0.15, c[2]]) < 0 ? f.map((x) => -x) : f; for (const w of [null, 0, 1, 2]) { const p = w === null ? c : c.map((x, i) => x * 0.4 + q.t[w][i] * 0.6); for (const d of dirs) { if (dt(m, d) < 0.3) continue; all++; const h = hit(T, p, d, 0.0003); if (h && h.l < near) n++; } } } return { n, all }; }
const DIRS = [[0, 0.1, 1], [0, 0.5, 0.9], [0, 0.1, -1], [0, 0.5, -0.9], [0, 1, 0.05], [0.7, 0.3, 0.7], [-0.7, 0.3, 0.7], [0.7, 0.3, -0.7], [-0.7, 0.3, -0.7]].map(unit);
const strap = (P, n) => { const c = num(LOOKS[n].vest), S = new Set(); const Q = now.get(n), O = was.get(n); const V = tri(P, (v) => ink(P, v) === c && [0, 1, 2].some((i) => len(sub(at(Q, v + i), at(O, v + i))) > 0)); return covered(P, V, (v) => ink(P, v) !== c && ink(P, v) !== num(LOOKS[n].tunicTrim) && P.pos[v * 3 + 1] > 1.1 && P.bones[P.si[v * 4]] === 'torso', DIRS, 0.02); };
const vests = took.straps.filter((n) => LOOKS[n].race === 'canal'), St = took.straps.filter((n) => !vests.includes(n) && LOOKS[n].vest).map((n) => [n, strap(was.get(n), n), strap(now.get(n), n)]);
check('P6  no shirt through the straps', St.length === 4 && St.every(([, a, b]) => a.n && !b.n), St.map(([n, a, b]) => `${n} ${b.n}/${b.all} (${a.n})`).join(', '));
function ring(P, n) { const L = LOOKS[n], c = num(L.tunicTrim), bone = (v) => P.bones[P.si[v * 4]], V = tri(P, (v) => ink(P, v) === c && bone(v) === 'torso' && moved(n, v)), body = tri(P, (v) => ['torso', 'neck'].includes(bone(v)) && ink(P, v) !== c), neck = body.filter((q) => bone(q.v) === 'neck');
  // (its upper ring, by where its corners were)
  const O = was.get(n), old = V.flatMap((q) => [0, 1, 2].map((i) => at(O, q.v + i)[1])), half = (Math.min(...old) + Math.max(...old)) / 2, up = V.flatMap((q) => q.t).filter((_, i) => old[i] > half), y = Math.min(...up.map((p) => p[1])) - 0.0015, z = (Math.min(...up.map((p) => p[2])) + Math.max(...up.map((p) => p[2]))) / 2; let skin = 0, gap = 0, turns = 0, all = 0;
  // (from outside, a little from above, at the collar just under its edge, all round: the collar is met there, never the neck before it; and its upper corners close to the neck)
  const edge = [...new Map(up.map((p) => [p.map((x) => x.toFixed(4)).join(), p])).values()].sort((a, b) => Math.atan2(a[0], a[2] - z) - Math.atan2(b[0], b[2] - z));
  for (let i = 0; i < edge.length; i++) for (const k of [0.1, 0.5, 0.9]) { const A = edge[i], B = edge[(i + 1) % edge.length], aim = A.map((x, j) => x + (B[j] - x) * k), w = Math.hypot(aim[0], aim[2] - z), d = [aim[0] / w, 0, (aim[2] - z) / w]; aim[1] -= 0.003; const o = [aim[0] + d[0] * 0.3, aim[1] + 0.1, aim[2] + d[2] * 0.3], to = unit(sub(aim, o)), r = hit(neck, o, to), e = hit(V, o, to); all++; if (e) turns++; if (r && (!e || r.l < e.l)) skin++; }
  for (const p of up) { const w = Math.hypot(p[0], p[2] - z), d = [p[0] / w, 0, (p[2] - z) / w], r = hit(neck, [d[0] * 0.5, p[1], z + d[2] * 0.5], d.map((x) => -x)); if (r) gap = Math.max(gap, w - 0.5 + r.l); }
  return { skin, gap, turns, all, cov: covered(P, V, (v) => ink(P, v) !== c && (bone(v) === 'neck' || (bone(v) === 'torso' && ink(P, v) === num(L.tunic || '#000000'))), DIRS, 0.02) }; }
const Co = took.collar.map((n) => [n, ring(was.get(n), n), ring(now.get(n), n)]), poor = Co.filter(([, , b]) => !b || b.skin || b.turns < b.all || b.gap > 0.02 || b.cov.n > b.cov.all * 0.025), sum = (i, k) => Co.reduce((a, c) => a + (c[i]?.cov[k] || 0), 0);
check('P7  a collar all round the neck, nothing over it', Co.length > 45 && !poor.length, poor.slice(0, 8).map(([n, , b]) => `${n} ${b ? `skin ${b.skin}, ${b.turns} turns, gap ${mm(b.gap)}, covered ${b.cov.n}/${b.cov.all}` : 'none'}`).join('; ') || `${Co.length} looks; ${((100 * sum(1, 'n')) / sum(1, 'all')).toFixed(0)} % of them was under the shirt or the neck, ${((100 * sum(2, 'n')) / sum(2, 'all')).toFixed(1)} % now; the widest gap ${mm(Math.max(...Co.map((c) => c[2].gap)))}`);

// P14: a slit: the head looked at level from all round, column by column upward: beside the temples and behind them no skin again once there is hair, on
// the left and on the right; the hairline: how much skin there is ahead. The straps: from any side, nothing of him over them
function skinSeen(P, n, s, from, to, over) { const L = LOOKS[n], hb = P.bones.indexOf('head'), T = tri(P, (v) => P.si[v * 4] === hb), H = T.filter((q) => q.c === num(L.hair)).flatMap((q) => q.t), z = (Math.min(...H.map((p) => p[2])) + Math.max(...H.map((p) => p[2]))) / 2, top = Math.max(...H.map((p) => p[1])), Y = Array.from({ length: 51 }, (_, j) => top - 0.16 + j * 0.003), at1 = Y.map((y) => T.filter((q) => Math.min(...q.t.map((p) => p[1])) <= y && Math.max(...q.t.map((p) => p[1])) >= y)); let k = 0;
  for (let a = from; a <= to; a += 2) { const az = (s * a * Math.PI) / 180, d = [-Math.sin(az), 0, -Math.cos(az)]; let hair = false; for (let j = 0; j <= 50; j++) { const h = hit(at1[j], [-d[0], Y[j], z - d[2]], d); if (h?.c === num(L.hair)) hair = true; else if (h?.c === num(L.skin) && (hair || !over)) k++; } } return k; }
const Sl = slit.map((n) => { const f = (P) => [skinSeen(P, n, 1, 66, 170, true), skinSeen(P, n, -1, 66, 170, true), skinSeen(P, n, 1, 0, 60) + skinSeen(P, n, -1, 0, 60)]; return [n, f(was.get(n)), f(now.get(n))]; });
check('P14 no slit of skin through the women\'s hair, left or right, the hairline as it was', Sl.map((x) => x[0]).sort().join(' ') === 'councilB lharWoman lharWoman_b p68Hessa tarra' && Sl.every(([, a, b]) => a[0] > 0 && a[1] > 0 && !b[0] && !b[1] && Math.abs(a[2] - b[2]) <= a[2] * 0.05), Sl.map(([n, a, b]) => `${n} left ${a[0]} -> ${b[0]}, right ${a[1]} -> ${b[1]}, ahead ${a[2]} -> ${b[2]}`).join('; '));
const Lu = slits.filter((n) => /^lulu/.test(n)).map((n) => { const f = (P) => [skinSeen(P, n, 1, 66, 170, true), skinSeen(P, n, -1, 66, 170, true), skinSeen(P, n, 1, 0, 60) + skinSeen(P, n, -1, 0, 60)]; return [n, f(was.get(n)), f(now.get(n))]; });
check('P15 no slit of skin through Lulu\'s hair', Lu.map((x) => x[0]).sort().join(' ') === 'lulu lulu_b lulu_d' && Lu.every(([, a, b]) => a[1] > 0 && !b[0] && !b[1] && Math.abs(a[2] - b[2]) <= a[2] * 0.01), Lu.map(([n, a, b]) => `${n} left ${a[0]} -> ${b[0]}, right ${a[1]} -> ${b[1]}, ahead ${a[2]} -> ${b[2]}`).join('; '));
// P17: the lower of the strap's two sticks, along its middle: how much of it the tunic stands before
const under = (P, n) => { const L = LOOKS[n], S = tri(P, (v) => P.bones[P.si[v * 4]] === 'torso' && shade9(P, v, L.belt)).slice(10), y = (S.flatMap((q) => q.t.map((p) => p[1])).reduce((a, b) => a + b, 0)) / 30, E = [[], []]; for (const q of S) for (const p of q.t) E[+(p[1] < y)].push(p); const [a, b] = E.map((l) => [0, 1, 2].map((i) => l.reduce((s, p) => s + p[i], 0) / l.length)), T = tri(P, (v) => ink(P, v) === num(L.tunic) && P.bones[P.si[v * 4]] === 'torso'); let c = 0; for (let k = 1; k <= 20; k++) { const o = a.map((x, i) => x + (b[i] - x) * (k / 20)); if (hit(T, [o[0], o[1], o[2] + 0.004], [0, 0, 1])) c++; } return [S.length, c]; };
const Re = Object.keys(LOOKS).filter((n) => LOOKS[n].race === 'reed' && was.has(n)), Rk = ['reedKid1', 'reedKid2', 'reedW1', 'reedW3'].map((n) => [n, under(was.get(n), n), under(now.get(n), n)]);
check('P17 the reed people\'s strap on the tunic to its end, where it lay on it already as it was', Rk.every(([, a, b]) => a[0] === 10 && a[1] > 3 && !b[1]) && ['reed1', 'reed2', 'reed3'].every((n) => now.get(n) === was.get(n)), Rk.map(([n, a, b]) => `${n} ${a[1]} -> ${b[1]} of 20 under it`).join('; ') + `; taken: ${Re.filter((n) => took.straps.includes(n)).join(' ')}`);
// P18 (zmole2_c is narrower, its ring lay inside at rest): points of the ring and of the robe's top: does the hood's cape lie over them, straight out from the body's middle (as high as the cape goes)
const Mo = Object.keys(LOOKS).filter((n) => LOOKS[n].race === 'mole' && was.has(n)), Ho = Mo.filter((n) => LOOKS[n].hood);
// (their hood as the game wears it: heads276.js, before the round's steps)
const { hood276 } = await import('../src/game/heads276.js'), hooded = (n) => { const h = num(LOOKS[n].hood); return hood276(was.get(n), n, [h >> 16, (h >> 8) & 255, h & 255]); }, isHood = (P, v) => { const [r, g, b] = [0, 1, 2].map((i) => P.col[v * 3 + i]), f = g / 54; return f > 0.4 && f < 1.2 && Math.abs(r - 64 * f) < 4 && Math.abs(b - 78 * f) < 4; };   // (the cloth in its folds' shades)
const capeOff = (P, n) => { const tb = P.bones.indexOf('torso'), cape = tri(P, (v) => isHood(P, v) && [...Array(12).keys()].some((k) => P.si[v * 4 + k] === tb && P.sw[v * 4 + k] > 0.1)), top = Math.max(...cape.flatMap((q) => q.t.map((p) => p[1]))),   // (the cape alone: the hood's ball goes with the head)
  T = tri(P, (v) => P.pos[v * 3 + 1] > 1.51 && P.pos[v * 3 + 4] > 1.51 && P.pos[v * 3 + 7] > 1.51 && P.bones[P.si[v * 4]] === 'torso' && !isHood(P, v)); let c = 0, all = 0; for (const q of T) for (let i = 0; i <= 6; i++) for (let k = 0; i + k <= 6; k++) { const o = [0, 1, 2].map((e) => (q.t[0][e] * i + q.t[1][e] * k + q.t[2][e] * (6 - i - k)) / 6), r = Math.hypot(o[0], o[2]); if (r < 0.05 || o[1] > top - 0.005) continue; all++; if (!hit(cape, o, [o[0] / r, 0, o[2] / r])) c++; } return [c, all]; };
const Hd = Ho.map((n) => { const a = hooded(n), b = run(a, n); return [n, capeOff(a, n), capeOff(b, n), a.pos.length === b.pos.length]; });
check('P18 nothing of the robe through the hood\'s cape, the Wannies without a hood as they were', Ho.length === 3 && Hd.every(([n, a, b, same]) => (a[0] > 20 || n === 'zmole2_c') && !b[0] && same) && Mo.length === 13 && Mo.every((n) => Ho.includes(n) || now.get(n) === was.get(n)), Hd.map(([n, a, b]) => `${n} ${a[0]} -> ${b[0]} of ${b[1]}`).join('; ') + `; ${Mo.length - Ho.length} without`);
function waistcoat(P, n) { const L = LOOKS[n], c = num(L.tunic), w = num(L.vest), T = tri(P, () => true), body = (v) => P.bones[P.si[v * 4]] === 'torso', shirt = T.filter((q) => q.c === c && body(q.v)), v0 = shirt[0].v, strap = shirt.filter((q) => q.v >= v0 + 182 * 3), rest = T.filter((q) => !strap.includes(q)), high = Math.max(...shirt.flatMap((q) => q.t.map((p) => p[1]))); let seen = 0;
  for (const q of strap) for (const [a, b] of [[0.34, 0.33], [0.8, 0.1], [0.1, 0.8], [0.1, 0.1]]) { const p = [0, 1, 2].map((i) => q.t[0][i] * a + q.t[1][i] * b + q.t[2][i] * (1 - a - b)); if (DIRS.some((d) => !hit(rest, p, d))) seen++; }
  return { strap: strap.length, seen, through: covered(P, T.filter((q) => q.c === w && body(q.v) && Math.min(...q.t.map((p) => p[1])) > high - 0.12), (v) => ink(P, v) === c, DIRS, 0.02) }; }
const Ve = vests.map((n) => [n, waistcoat(was.get(n), n), waistcoat(now.get(n), n)]);
check('P14b no strap and no shirt through the canal people\'s waistcoats', Ve.map((x) => x[0]).sort().join(' ') === 'canalKid2 canalW1 docker1_b docker2' && Ve.every(([, a, b]) => b.strap === 64 && a.seen > 0 && !b.seen && !b.through.n) && Ve.some(([, a]) => a.through.n > 0), Ve.map(([n, a, b]) => `${n} straps ${a.seen} -> ${b.seen}, shirt over it ${a.through.n} -> ${b.through.n} of ${b.through.all}`).join('; '));

// P8
const lead = [...was.keys()].filter((n) => /^(twinsen|zoe|arthur)/i.test(n)), T0 = was.get('lharMan'), W0 = was.get('worker'), U0 = was.get('lulu'), M0 = was.get('mira'), K0 = was.get('desertkid');
check('P8  Twinsen, Zoé and Arthur as they were', lead.length > 2 && lead.every((n) => now.get(n) === was.get(n)), lead.join(' '));
const sw = async (q) => { globalThis.location = { search: '?people4=' + q }; const m = await import('../src/game/people2412.js?' + q); return PARTS.map((p) => +m.PEOPLE4[p]).join('') + (m.people2412(T0, 'lharMan', LOOKS.lharMan) === T0 ? '=' : '') + (m.people2412(W0, 'worker', LOOKS.worker) === W0 ? '=' : ''); }, got = [await sw('old'), await sw('old-nape'), await sw('old-fringe,old-spikes'), await sw('old-collar'), await sw('old-caps'), await sw('old-sleevetop'), await sw('')].join(' ');
check('P8b ?people4=old, and a part', got === '000000000== 011111111 100111111 111111011 111111101 111111110 111111111' && [U0, M0, K0].every(Boolean), got);

// (docker3 is bald on top and has a band only: P11)
// P10: the head looked at all round, from a little below, level and from above, at every height from the edge of its hair (in front: of its cap) to near the top: skin met first
function bare(P, n) {
  const L = LOOKS[n], hb = P.bones.indexOf('head'), T = tri(P, (v) => P.si[v * 4] === hb), skin = num(L.skin), of = (h) => T.filter((q) => h && q.c === num(h)).flatMap((q) => q.t), hair = of(L.hair), cap = of(L.cap || L.sou), top = cap.length ? cap : hair, zs = hair.map((p) => p[2]), z = (Math.min(...zs) + Math.max(...zs)) / 2, high = Math.max(...top.map((p) => p[1]));
  const front = Math.min(...top.filter((p) => p[2] > z + 0.07 && Math.abs(p[0]) < 0.07 && p[1] > P.eyes[0].pivot[1] + 0.075).map((p) => p[1])), back = Math.min(...hair.filter((p) => p[2] < z - 0.1 && Math.abs(p[0]) < 0.06).map((p) => p[1])); let a = 0, b = 0, all = 0;
  for (let i = 0; i < 180; i++) { const az = ((i + 0.37) * 2 * Math.PI) / 180, w = Math.abs(i > 90 ? 180 - i : i) * 2, y0 = w < 20 ? front : w > 144 ? back : NaN; if (!(y0 > 0)) continue; for (let k = 0; k < 24; k++) for (const up of [-0.12, 0.05, 0.5]) { const y = y0 + 0.012 + (k / 23) * (high - y0 - 0.03) - Math.min(0, up) * 0.18, d = unit([-Math.sin(az), -up, -Math.cos(az)]), h = hit(T, [0 - d[0], y - d[1], z - d[2]], d); if (!h) continue; all++; if (h.c === skin) w < 20 ? a++ : b++; } }
  return { a, b, all };
}
const Cp = took.caps.filter((n) => n !== 'docker3').map((n) => [n, bare(was.get(n), n), bare(now.get(n), n)]);
check('P10 no head through the canal people\'s caps and hair', Cp.length === 9 && Cp.every(([n, o, q]) => LOOKS[n].race === 'canal' && o.a + o.b > 0 && q.all > 1000 && !q.a && !q.b), Cp.map(([n, o, q]) => `${n} front ${o.a} -> ${q.a}, behind ${o.b} -> ${q.b}`).join('; '));

// P11: every headband looked at all round, straight and from a little above: hair met first; and a straw brim from above: an ear met before it
function specks(P, n) {
  const L = LOOKS[n], b = (v) => P.bones[P.si[v * 4]], T = tri(P, (v) => /^(head|earL|earR)$/.test(b(v))), H = num(L.hair); let hair = 0, ear = 0, all = 0;
  const by = new Map(); for (const q of T) if (b(q.v) === 'head') { if (!by.has(q.c)) by.set(q.c, []); by.get(q.c).push(q); } for (const [c, l] of by) if (l.length !== 40 || c === H || Math.max(...l.flatMap((q) => q.t.map((p) => p[0]))) < 0.1) by.delete(c);
  for (const l of by.values()) for (const q of l) for (const s of [[1, 1, 1], [3, 1, 1], [1, 3, 1], [1, 1, 3], [5, 1, 1], [1, 5, 1], [1, 1, 5], [2, 2, 1], [1, 2, 2], [2, 1, 2]]) for (const up of [0, 0.3]) { const w = s[0] + s[1] + s[2], p = [0, 1, 2].map((i) => (q.t[0][i] * s[0] + q.t[1][i] * s[1] + q.t[2][i] * s[2]) / w), f = Math.hypot(p[0], p[2] + (n === 'tessa' ? -0.078 : 0.02)), d = unit([-p[0] / f, -up, -(p[2] + (n === 'tessa' ? -0.078 : 0.02)) / f]), h = hit(T, [0, 1, 2].map((i) => p[i] - d[i] * 0.03), d); if (h && h.l < 0.0301) { all++; if (h.c === H && h.l < 0.0299) hair++; } }
  const brim = T.filter((q) => q.c === num(L.sou || '#000000')); if (L.sou) for (let i = -40; i <= 40; i++) for (let k = -20; k <= 6; k++) { const h = hit(T, [i * 0.0071, 1.6, k * 0.0071], [0, -1, 0]); if (h && Math.abs(i) * 0.0071 > 0.1) { all++; if (/ear/.test(b(h.v)) && hit(brim, [i * 0.0071, 1.6, k * 0.0071], [0, -1, 0])) ear++; } }
  return { hair, ear, all };
}
const Sp = ['canalW1', 'canalW2', 'tessa', 'docker3', 'docker1_c'].map((n) => [n, specks(was.get(n), n), specks(now.get(n), n)]);
check('P11 no hair through the headbands, no ear through the brim', Sp.every(([, o, q]) => o.hair + o.ear > 0 && q.all > 300 && !q.hair && !q.ear), Sp.map(([n, o, q]) => `${n} ${o.hair + o.ear} -> ${q.hair + q.ear} of ${q.all}`).join('; '));

// P13: behind the shoulder, how far a sleeve stands over the back within a hand's breadth of its top, the mean of the places where it stood out by more than a centimetre
const box = (P) => { const B = tri(P, () => true), tb = P.bones.indexOf('torso'), l = []; for (const s of [1, -1]) { const sh = P.bones.indexOf(s > 0 ? 'shL' : 'shR'), own = (v) => P.si[v * 4] === sh && P.sw[v * 4] > 0.99, S = B.filter((q) => own(q.v) && own(q.v + 1) && own(q.v + 2)), T = B.filter((q) => { let w = 0; for (let k = q.v * 4; k < q.v * 4 + 12; k++) if (P.si[k] === tb) w += P.sw[k]; return w >= 0.9; }), side = Math.sign(S[0].t[0][0]); let top = -9; for (const q of S) for (const p of q.t) top = Math.max(top, p[1]);
  for (let x = 0.08; x < 0.32; x += 0.01) for (const y of [0.015, 0.03, 0.045]) { const o = [x * side, top - y, -1], a = hit(S, o, [0, 0, 1]), b = hit(T, o, [0, 0, 1]); l.push(a && b ? b.l - a.l : null); } } return l; };
const bare1 = (n) => run(was.get(n), n, 'tops'), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length, Tb = took.tops.map((n) => { const a = box(was.get(n)), b = box(bare1(n)), I = a.map((_, i) => i).filter((i) => a[i] > 0.01 && b[i] !== null); return [n, I.length ? mean(I.map((i) => a[i])) : 0, I.length ? mean(I.map((i) => b[i])) : 0]; }), Tm = Tb.filter((t) => t[1]);
check('P13 no box behind the shoulder, armour as it was', took.tops.length === 55 && !['vesk', 'vguard'].some((n) => took.tops.includes(n)) && Tm.length > 40 && Tm.every(([, a, b]) => b < a * 0.75), `${took.tops.length} looks; ${mm(mean(Tm.map((t) => t[1])))} -> ${mm(mean(Tm.map((t) => t[2])))}; ` + ['gilbert', 'tarra', 'lharElder', 'worker', 'pippa'].map((n) => { const t = Tb.find((q) => q[0] === n); return `${n} ${mm(t[1])} -> ${mm(t[2])}`; }).join(', ') + '; the least: ' + Tm.sort((x, y) => y[2] / y[1] - x[2] / x[1]).slice(0, 3).map(([n, a, b]) => `${n} ${mm(a)} -> ${mm(b)}`).join(', '));
// (the arms turned about the shoulder, the bones' weights as the game mixes them; every place round the shoulder where the inside of a surface lies foremost)
const ARMS = { fore: [-0.5, 0, 0.1], back: [0.45, 0, 0.1], behind: [0.75, 0.9, 0.15], behind2: [0.95, -0.9, 0.3], hip: [0.35, 0.8, 0.75], thing: [-1.2, 0, 0.15], high: [-2.9, 0, 0.2], side: [0, 0, 1.4] };
const Ps = ['gilbert', 'tarra', 'pippa', 'lharElder', 'worker', 'lulu'], Jt = {}; console.warn = () => {}; await CH.loadPolys(Ps); for (const n of Ps) { const r = CH.createCharacter(n); r.root.traverse((m) => { if (m.isSkinnedMesh && !Jt[n]) Jt[n] = [r.j.armL.sh, r.j.armR.sh].map((b) => { const e = m.skeleton.boneInverses[m.skeleton.bones.indexOf(b)].clone().invert().elements; return [e[12], e[13], e[14]]; }); }); } console.warn = warn;
// P16: the arms turned, the braces' own points: is the shirt over them (within 15 mm, out from the middle of the loop they make round the body)
const Bn = ['pippa', 'farmerB', 'weaver', 'lulu_c', 'worker_c'], Jb = {}; console.warn = () => {}; await CH.loadPolys(Bn); for (const n of Bn) { const r = CH.createCharacter(n); r.root.traverse((m) => { if (m.isSkinnedMesh && !Jb[n]) Jb[n] = [r.j.armL.sh, r.j.armR.sh].map((b) => { const e = m.skeleton.boneInverses[m.skeleton.bones.indexOf(b)].clone().invert().elements; return [e[12], e[13], e[14]]; }); }); } console.warn = warn;
function cutBrace(P, n, [ax, ay, az]) {
  const L = LOOKS[n], X = P.pos.slice(); [1, -1].forEach((s, k) => { const J = Jb[n][k], b = P.bones.indexOf(s > 0 ? 'shL' : 'shR'), [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay * s), Math.sin(ay * s), Math.cos(az * s), Math.sin(az * s)];
    for (let v = 0; v < X.length / 3; v++) { let w = 0; for (let i = v * 4; i < v * 4 + 4; i++) if (P.si[i] === b) w += P.sw[i]; if (!w) continue; const p = at(P, v); let [x, y, z] = p.map((c, i) => c - J[i]); [x, y] = [x * cz - y * sz, x * sz + y * cz]; [x, z] = [x * cy + z * sy, z * cy - x * sy]; [y, z] = [y * cx - z * sx, y * sx + z * cx]; [x + J[0], y + J[1], z + J[2]].forEach((c, i) => { X[v * 3 + i] += (c - p[i]) * w; }); } });
  const Q = { ...P, pos: X }, S = tri(Q, (v) => shade9(P, v, L.apron)), Y = S.flatMap((q) => q.t.map((p) => p[1])), mid = (Math.min(...Y) + Math.max(...Y)) / 2, sh = (q) => [0, 1, 2].some((i) => [0, 1, 2, 3].some((k) => /^sh/.test(P.bones[P.si[(q.v + i) * 4 + k]]) && P.sw[(q.v + i) * 4 + k] > 0.002)), on = S.filter(sh), T = tri(Q, (v) => P.bones[P.si[v * 4]] === 'torso' && !shade9(P, v, L.apron) && ink(P, v) === ink(P, 0)); let c = 0, all = 0;
  for (const q of on) for (let i = 1; i < 8; i++) for (let k = 1; i + k < 8; k++) { const o = [0, 1, 2].map((e) => q.t[0][e] * (i / 8) + q.t[1][e] * (k / 8) + q.t[2][e] * (1 - (i + k) / 8)), d = unit([0, o[1] - mid, o[2]]), h = hit(T, o, d); all++; if (h && h.l < 0.015) c++; } return [c, all]; }
const Br = Bn.map((n) => [n, ...[was.get(n), now.get(n)].map((P) => [[0, 0, 0], ARMS.behind, ARMS.hip].map((a) => cutBrace(P, n, a)))]);
check('P16 no shirt over the braces with the arms turned in', Br.every(([, a, b]) => a[1][0] + a[2][0] > a[0][0] * 2 && b[1][0] <= b[0][0] && b[2][0] <= b[0][0]), Br.map(([n, a, b]) => `${n} ${a.map((x) => x[0]).join('/')} -> ${b.map((x) => x[0]).join('/')} of ${b[0][1]}`).join('; '));
function inside(P, [ax, ay, az], joints) {
  const n = 60, R = 0.2, W = P.pos.length / 3; let seen = 0; for (const s of [1, -1]) {
    const sh = P.bones.indexOf(s > 0 ? 'shL' : 'shR'), arm = new Set([sh, P.bones.indexOf(s > 0 ? 'elL' : 'elR'), P.bones.indexOf(s > 0 ? 'handL' : 'handR')]);
    const J = joints[s > 0 ? 0 : 1], side = Math.sign(J[0]), [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay * side), Math.sin(ay * side), Math.cos(az * side), Math.sin(az * side)], A = [], near = [];
    const turn = (p) => { let [x, y, z] = p.map((c, i) => c - J[i]); [x, z] = [x * cy + z * sy, z * cy - x * sy]; [x, y] = [x * cz - y * sz, x * sz + y * cz]; [y, z] = [y * cx - z * sx, y * sx + z * cx]; return [x + J[0], y + J[1], z + J[2]]; };
    for (let v = 0; v < W; v++) { let w = 0; for (let k = v * 4; k < v * 4 + 4; k++) if (arm.has(P.si[k])) w += P.sw[k]; const p = at(P, v); A.push(w ? turn(p).map((c, i) => c * w + p[i] * (1 - w)) : p); }
    const c = [J[0], J[1] - 0.03, J[2]]; for (let v = 0; v < W; v += 3) if ([0, 1, 2].some((i) => len(sub(A[v + i], c)) < 0.42)) near.push([A[v], A[v + 1], A[v + 2]].map((p) => sub(p, c)));
    for (let k = 0; k < 8; k++) for (const up of [0.05, 0.6]) { const a = (k * Math.PI) / 4, d = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)], X = [Math.cos(a), 0, -Math.sin(a)], Y = cross(d, X), Z = new Float32Array(n * n).fill(-9), F = new Uint8Array(n * n);
      for (const t of near) { const q = t.map((p) => [((dt(p, X) / R + 1) * n) / 2, ((dt(p, Y) / R + 1) * n) / 2, dt(p, d)]), D = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(D) < 1e-6) continue; const lo = (i) => Math.max(0, Math.ceil(Math.min(q[0][i], q[1][i], q[2][i]) - 0.5)), hi = (i) => Math.min(n - 1, Math.floor(Math.max(q[0][i], q[1][i], q[2][i]) - 0.5));
        for (let y = lo(1), y1 = hi(1); y <= y1; y++) for (let x = lo(0), x9 = hi(0); x <= x9; x++) { const px = x + 0.5, py = y + 0.5, u = ((q[1][0] - px) * (q[2][1] - py) - (q[2][0] - px) * (q[1][1] - py)) / D, w = ((q[2][0] - px) * (q[0][1] - py) - (q[0][0] - px) * (q[2][1] - py)) / D; if (u < 0 || w < 0 || u + w > 1) continue; const z = u * q[0][2] + w * q[1][2] + (1 - u - w) * q[2][2]; if (z > Z[y * n + x]) { Z[y * n + x] = z; F[y * n + x] = D > 0 ? 1 : 2; } } }
      for (const f of F) if (f === 2) seen++; } } return seen; }
const Ar = Ps.flatMap((n) => Object.entries(ARMS).map(([k, a]) => [n + ' ' + k, inside(was.get(n), a, Jt[n]), inside(bare1(n), a, Jt[n])])), wo = Ar.reduce((s, r) => (r[2] - r[1] > s[2] - s[1] ? r : s));
check('P13b no gap as the arm turns', Ar.every(([, a, b]) => b - a < 0.0005 * 32 * 3600 + 0.02 * a) && Ar.reduce((s, r) => s + r[2] - r[1], 0) <= 0, `${Ar.length} times an arm turned: ${Ar.reduce((s, r) => s + r[1], 0)} -> ${Ar.reduce((s, r) => s + r[2], 0)} places in all, the worst ${wo[0]} ${wo[1]} -> ${wo[2]} of ${32 * 3600}`);

// P12: the line itself, read out of the shader and worked out here
const FIT = await import(G + 'fit2312.js'), RAMP = 'vec3 lbaRamp(vec3 base, vec3 n) {', lit = (on) => { const kept = PEOPLE4.iris; PEOPLE4.iris = on; const sh = { vertexShader: '', fragmentShader: RAMP }; FIT.shaderEyes(sh); PEOPLE4.iris = kept; return sh.fragmentShader; };
const cap = +(/vLbaEye > 0\.9 \? e \* min\(1\.0, ([\d.]+) \/ max\(max\(e\.r, max\(e\.g, e\.b\)\), 1e-4\)\) : e;/.exec(lit(true)) || [])[1], mark = (n) => { const g = { attributes: { position: { count: 3 } }, setAttribute(k, a) { this.a = a.array[0]; } }; FIT.eyeMark(g, n); return g.a; }, marks = ['gilbert', 'arthur', 'twinsen', 'zoe'].map(mark);
check('P12 the eyes in the sun under the glow, and only theirs', cap === 0.9 && !/vLbaEye > 0\.9/.test(lit(false)) && /return mix\(c, base \* 1\.36, smoothstep\(0\.6, 1\.0, w\)\) \* uLbaLevel;/.test(lit(false)) && marks.join() === '255,200,,', `no lighter than ${cap}; the marks of Gilbert, Arthur, Twinsen, Zoé: ${marks.map((x) => x ?? 'none').join(', ')}`);

// P9
let ms = 1e9; const list = taken.filter((n) => !/^p68/.test(n)).slice(0, 43); for (let k = 0; k < 4; k++) { const t = performance.now(); for (const n of list) run(was.get(n), n); ms = Math.min(ms, performance.now() - t); }
check('P9  what the step takes', ms < 200, `${list.length} looks ${ms.toFixed(0)} ms`);
console.log(`people2412: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
