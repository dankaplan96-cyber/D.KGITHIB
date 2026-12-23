// ITEMLOOKS-2212 (the owner, 22.12, with the inventory open: "we worked on this already and there are still many things with
// the same picture": the tour's switch lever was a cog, its ticket the ferry's): every carried thing its own model. About
// sixty things shared seventeen looks (fourteen keys one key, eleven parts one cog, six papers one leaflet). Built here in
// itemlook.js's own way: a few primitives, flat colours, painted paper; drawn only while the inventory, a stall or the
// found box shows them. A thing without a look here keeps itemlook.js's. `?itemlooks=old`: as before.
import * as THREE from 'three';
export const ITEMLOOKS = typeof location === 'undefined' || !/[?&]itemlooks=old\b/.test(location.search);
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const metal = (c, r = 0.35) => M(c, { metalness: 0.7, roughness: r });
function put(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 18, b = 12) => new THREE.SphereGeometry(r, a, b), ring = (r, t, a = 8, b = 22, arc) => new THREE.TorusGeometry(r, t, a, b, arc);
const lathe = (p, n = 18) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
const G = (f) => () => { const g = new THREE.Group(); f(g); return g; };
function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; paint(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const extrude = (pts, d, hole) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); if (hole) { const p = new THREE.Path(); p.absarc(hole[0], hole[1], hole[2], 0, Math.PI * 2, true); s.holes.push(p); } const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); e.translate(0, 0, -d / 2); return e; };

// ---------------------------------------------------------------- keys: the bow, the metal, the teeth, a tag
const TAU = Math.PI * 2, poly = (n, r, r2 = r, a0 = Math.PI / 2) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, q = i % 2 ? r2 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const key = (o) => G((g) => {
  const m = metal(o.c || '#e0b25a', o.r), y = 0.12, L = o.len || 0.22, t = o.t || 0.013;
  const B = { ring: () => put(g, ring(0.05, 0.014), m, 0, y), double: () => { for (const s of [-1, 1]) put(g, ring(0.034, 0.011), m, s * 0.036, y); }, trefoil: () => { for (const a of [90, 210, 330]) put(g, ring(0.026, 0.01), m, Math.cos(a / 57.3) * 0.032, y + 0.01 + Math.sin(a / 57.3) * 0.032); },
    square: () => put(g, ring(0.058, 0.013, 6, 4), m, 0, y, 0, 0, 0, Math.PI / 4), tri: () => put(g, ring(0.058, 0.013, 6, 3), m, 0, y, 0, 0, 0, -Math.PI / 6), star: () => put(g, extrude(poly(10, 0.07, 0.033), 0.02), m, 0, y + 0.01), disc: () => put(g, extrude(poly(24, 0.055), 0.02, [0, 0.015, 0.014]), m, 0, y), hex: () => put(g, extrude(poly(6, 0.062), 0.024, [0, 0, 0.026]), m, 0, y),
    bar: () => put(g, box(0.15, 0.03, 0.03), m, 0, y - 0.01), wheel: () => { put(g, ring(0.055, 0.011), m, 0, y); for (const a of [0, 1, 2]) put(g, box(0.1, 0.012, 0.012), m, 0, y, 0, 0, 0, a * 1.047); }, halfL: () => put(g, ring(0.055, 0.015, 8, 14, Math.PI), m, 0, y, 0, 0, 0, Math.PI / 2), halfR: () => put(g, ring(0.055, 0.015, 8, 14, Math.PI), m, 0, y, 0, 0, 0, -Math.PI / 2),
    heart: () => { for (const s of [-1, 1]) put(g, ring(0.03, 0.011), m, s * 0.026, y + 0.012); put(g, box(0.03, 0.03, 0.018), m, 0, y - 0.022, 0, 0, 0, Math.PI / 4); } };
  B[o.bow || 'ring']();
  if (o.half) put(g, box(0.014, L, 0.026), m, o.half * 0.008, 0.07 - L / 2, 0); else put(g, o.flat ? box(0.035, L, 0.012) : cyl(t, t, L, 10), m, 0, 0.07 - L / 2, 0);
  (o.teeth || [0.05, 0.036]).forEach((w, i) => put(g, box(w, 0.02, 0.014), m, (o.side || 1) * (w / 2 + 0.004), 0.07 - L + 0.012 + i * 0.036));
  if (o.gem) put(g, ball(0.016), M(o.gem, { emissive: o.gem, emissiveIntensity: 0.5 }), 0, y, 0.008);
  if (o.string) put(g, ring(0.045, 0.004, 5, 20), M('#e8dcc0', { roughness: 0.9 }), 0.03, y + 0.075, 0, 0.5, 0.5);
  if (o.tag) { put(g, ring(0.02, 0.003, 5, 12), metal('#c8c8c8'), 0.052, y - 0.01, 0.01, 0, 1.0);
    const T = tex(128, 80, (x, w, h) => { x.fillStyle = o.tag; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.arc(12, h / 2, 6, 0, 7); x.fill(); x.fillStyle = o.ink || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 34; do x.font = `bold ${f}px sans-serif`; while (x.measureText(o.text).width > 100 && (f -= 2) > 10); x.fillText(o.text, 70, h / 2 + 2); });
    put(g, box(0.13, 0.08, 0.008), [0, 1, 2, 3, 4, 5].map((i) => (i > 3 ? M('#fff', { map: T, roughness: 0.8 }) : M(o.tag))), 0.115, y - 0.055, 0.012, 0, 0, -0.25); }
});

// ---------------------------------------------------------------- paper: a sheet with its own face
const card = (w, h, paint, { bend = 0.03, thick = 0 } = {}) => G((g) => {
  const W = 256, H = Math.round(256 * h / w), t = tex(W, H, paint);
  if (thick) { const f = M('#fff', { map: t, roughness: 0.85 }), e = M('#e8dcc0', { roughness: 0.9 }); put(g, box(w, h, thick), [e, e, e, e, f, f]); return; }
  const geo = new THREE.PlaneGeometry(w, h, 8, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setZ(i, -bend * u * u); } geo.computeVertexNormals();
  put(g, geo, M('#fff', { map: t, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.5 }));
});
const bg = (x, W, H, c) => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
const T = (x, s, X, Y, f, c = '#2a2420', al = 'center', font = 'sans-serif', w = 'bold') => { x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; x.font = `${w} ${f}px ${font}`; x.fillText(s, X, Y); };
const L = (x, pts, c, w = 4, dash) => { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.setLineDash([]); };
const lines = (x, X, Y, W, n, gap, c = '#8a8070', w = 4) => { for (let i = 0; i < n; i++) L(x, [[X, Y + i * gap], [X + W * (i === n - 1 ? 0.6 : 0.88 + 0.12 * ((i * 7) % 3) / 2), Y + i * gap]], c, w); };
const O = (x, X, Y, r, c, w = 5, fill) => { x.beginPath(); x.arc(X, Y, r, 0, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { x.strokeStyle = c; x.lineWidth = w; x.stroke(); } };
const R = (x, X, Y, W, H, c, w = 5, fill) => { if (fill) { x.fillStyle = fill; x.fillRect(X, Y, W, H); } if (w) { x.strokeStyle = c; x.lineWidth = w; x.strokeRect(X, Y, W, H); } };
const seal = (x, X, Y, r, c) => { O(x, X, Y, r, c, 0, c); O(x, X, Y, r * 0.62, 'rgba(255,255,255,0.5)', 3); };
const ticket = (c, ink, paint) => card(0.36, 0.19, (x, W, H) => { bg(x, W, H, c); R(x, 8, 8, W - 16, H - 16, ink, 4); L(x, [[62, 12], [62, H - 12]], ink, 3, [6, 6]); paint(x, W, H, ink); }, { bend: 0.02 });

export const LOOKS2212 = {
  // ---- the keys
  sw_key: key({ bow: 'star', c: '#e8b84a', len: 0.17 }),
  s231_bkey: key({ bow: 'heart', c: '#d88a5a', len: 0.13, teeth: [0.03], string: true }),
  s231_skey: key({ bow: 'wheel', c: '#7e8a96', len: 0.25, t: 0.018, teeth: [0.07, 0.07], tag: '#2a6a9a', text: 'SLUICE' }),
  p68_hq_key: key({ bow: 'square', c: '#8a8c96', len: 0.24, t: 0.018, teeth: [0.07, 0.045, 0.07] }),
  valvekey: key({ bow: 'hex', c: '#c85a3a', len: 0.2, teeth: [0.05, 0.05] }),
  okey: G((g) => { const m = metal('#c8a050'), c = M('#56d8ff', { emissive: '#38b8f0', emissiveIntensity: 0.9 }); put(g, cyl(0.055, 0.055, 0.05, 20), m, 0, 0.12, 0, Math.PI / 2); put(g, ball(0.034), c, 0, 0.12, 0.026); put(g, cyl(0.018, 0.018, 0.2, 12), m, 0, -0.03); for (let i = 0; i < 3; i++) put(g, ring(0.026, 0.006, 6, 16), metal('#d86a4a'), 0, 0.03 - i * 0.03, 0, Math.PI / 2); for (const s of [-1, 1]) put(g, box(0.05, 0.03, 0.014), m, s * 0.032, -0.105); }),
  hs_key: key({ bow: 'ring', c: '#e0b25a', tag: '#7a4ab0', text: 'V.' }),
  c17halfA: key({ bow: 'halfL', half: -1, c: '#d8d8e0', len: 0.24, side: -1, teeth: [0.05, 0.035] }),
  c17halfB: key({ bow: 'halfR', half: 1, c: '#b08a5a', len: 0.24, teeth: [0.04, 0.05], tag: '#e8dcc0', text: 'GUARD', ink: '#2a2420' }),
  w7m_key: key({ bow: 'bar', c: '#d8a23a', flat: true, len: 0.17, teeth: [0.03, 0.03], tag: '#e8762a', text: 'CARGO', ink: '#2a1a10' }),
  l165_ckey: key({ bow: 'double', c: '#d8b45a', len: 0.2, tag: '#2f7a84', text: 'CISTERN' }),
  lidkey: G((g) => { const m = metal('#7a8088'); put(g, cyl(0.02, 0.02, 0.34, 10), m); put(g, cyl(0.022, 0.018, 0.2, 10), M('#c83a2a'), 0, 0.17, 0, 0, 0, Math.PI / 2); put(g, box(0.1, 0.024, 0.03), m, 0, -0.17); }),   // (a T-key for a cover in the street)
  zo_key: key({ bow: 'tri', c: '#c8ccd4', flat: true, len: 0.18, teeth: [0.02, 0.03], tag: '#1a2a4a', text: 'DEEP SEAM' }),
  // ---- the parts and tools that were a cog
  t163lever: G((g) => { put(g, cyl(0.014, 0.014, 0.36, 10), metal('#8a9098')); for (let i = 0; i < 4; i++) put(g, cyl(0.019, 0.019, 0.03, 12), M(i % 2 ? '#f4ead6' : '#c83a2a'), 0, 0.13 - i * 0.03); put(g, ball(0.03), M('#c83a2a', { roughness: 0.35 }), 0, 0.19); put(g, cyl(0.026, 0.026, 0.04, 6), metal('#5a5c64'), 0, -0.17); }),
  l165_box31: G((g) => { const w = M('#c8a26a', { roughness: 0.8 }); put(g, box(0.36, 0.03, 0.2), w, 0, -0.05); for (const s of [-1, 1]) { put(g, box(0.36, 0.07, 0.014), w, 0, -0.02, s * 0.1); put(g, box(0.014, 0.07, 0.2), w, s * 0.18, -0.02); } for (let i = 0; i < 3; i++) put(g, cyl(0.026, 0.026, 0.32, 12), M(i === 1 ? '#c86a3a' : '#8a8a90', i === 1 ? { emissive: '#a83a10', emissiveIntensity: 0.5 } : {}), 0, -0.005, -0.06 + i * 0.06, 0, 0, Math.PI / 2);
    put(g, new THREE.PlaneGeometry(0.1, 0.06), M('#fff', { map: tex(100, 60, (x, W, H) => { bg(x, W, H, '#e8762a'); T(x, '31', 50, 32, 46, '#1a1a1a'); }) }), 0, -0.02, 0.109); }),
  c19ring: G((g) => { put(g, ring(0.11, 0.026, 10, 30), metal('#6a6e76', 0.45)); for (const s of [-1, 1]) put(g, box(0.06, 0.075, 0.075), metal('#c89a50'), s * 0.11, 0); put(g, cyl(0.018, 0.018, 0.1, 8), metal('#3a3c42'), 0, 0.11, 0, Math.PI / 2); }),
  c19ledger: G((g) => { put(g, box(0.27, 0.35, 0.05), M('#2a5a4a', { roughness: 0.7 })); put(g, box(0.255, 0.335, 0.036), M('#f2ead2', { roughness: 0.9 }), 0.012, 0, 0); for (const y of [-0.13, 0.13]) put(g, box(0.275, 0.022, 0.054), metal('#d8b45a'), 0, y); put(g, ring(0.05, 0.01), metal('#d8b45a'), 0.02, 0, 0.026); }),
  kite: kite('#e8483a', '#ffd24a', false), kite_torn: kite('#a86a5a', '#a8986a', true),
  l165b_drum: G((g) => { const b = metal('#5a5c64'); for (const s of [-1, 1]) put(g, cyl(0.1, 0.1, 0.014, 24), b, s * 0.09, 0, 0, 0, 0, Math.PI / 2); put(g, cyl(0.075, 0.075, 0.17, 24), M('#f2ead2', { map: tex(256, 64, (x, W, H) => { bg(x, W, H, '#f2ead2'); L(x, Array.from({ length: 26 }, (_, i) => [i * 10, 32 + Math.sin(i * 1.7) * 18]), '#2a5a9a', 4); }), roughness: 0.9 }), 0, 0, 0, 0, 0, Math.PI / 2); put(g, new THREE.PlaneGeometry(0.16, 0.13), M('#f2ead2', { side: THREE.DoubleSide, roughness: 0.9 }), 0, -0.075, 0.072, 0.2); }),
  l165_token: G((g) => { const m = metal('#c8803a'); put(g, cyl(0.12, 0.12, 0.02, 30), m, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { put(g, ring(0.105, 0.008, 6, 30), m, 0, 0, s * 0.011); put(g, extrude([[-0.012, 0.055], [0.012, 0.055], [0.034, 0.02], [0.04, -0.025], [0.058, -0.045], [-0.058, -0.045], [-0.04, -0.025], [-0.034, 0.02]], 0.008), M('#ffe0a0', { roughness: 0.5 }), 0, 0.004, s * 0.013); put(g, ball(0.012), M('#ffe0a0'), 0, -0.055, s * 0.013); } }),
  l165_spanner: G((g) => { const m = metal('#7ab0b8'); put(g, box(0.034, 0.24, 0.018), m); put(g, ring(0.045, 0.016, 8, 6), m, 0, -0.15); put(g, ring(0.05, 0.018, 8, 16, 4.4), m, 0, 0.16, 0, 0, 0, 2.5); put(g, cyl(0.032, 0.032, 0.024, 20), M('#f4f0e0'), 0, 0.02, 0.012, Math.PI / 2); put(g, box(0.004, 0.028, 0.004), M('#c83a2a'), 0.004, 0.028, 0.027, 0, 0, -0.5); }),
  pcell: G((g) => { put(g, cyl(0.06, 0.06, 0.2, 20), M('#2a4a8a', { roughness: 0.4 })); for (const s of [-1, 1]) put(g, cyl(0.062, 0.062, 0.03, 20), metal('#d8b45a'), 0, s * 0.095); put(g, cyl(0.022, 0.022, 0.03, 12), metal('#d8d8d8'), 0, 0.12); put(g, extrude([[0.012, 0.05], [-0.022, -0.005], [-0.002, -0.005], [-0.012, -0.05], [0.022, 0.008], [0.002, 0.008]], 0.006), M('#ffd24a', { emissive: '#ffb020', emissiveIntensity: 0.7 }), 0, 0, 0.061); }),
  radkit: G((g) => { const m = metal('#d8804a'); put(g, box(0.32, 0.03, 0.2), M('#5a4a3a'), 0, -0.07); for (let i = 0; i < 4; i++) put(g, cyl(0.024, 0.024, 0.18, 12), M('#e8e4d8', { roughness: 0.4 }), -0.1 + i * 0.045, 0.035, -0.03); put(g, cyl(0.014, 0.014, 0.24, 10), m, 0.02, -0.035, 0.05, 0, 0, Math.PI / 2); put(g, ring(0.03, 0.009), M('#c83a2a'), 0.12, 0.03, 0.02); put(g, cyl(0.02, 0.02, 0.08, 6), m, 0.12, -0.02, 0.02); }),
  // ---- the honeys, a gem, keepsakes
  royal: G((g) => { put(g, lathe([[0, -0.1], [0.075, -0.1], [0.105, -0.03], [0.085, 0.05], [0.045, 0.075], [0.055, 0.09], [0, 0.09]]), M('#8a3ab0', { roughness: 0.25 })); put(g, lathe([[0.078, -0.06], [0.107, -0.03], [0.1, 0.01]]), M('#ffc23a', { emissive: '#e88a10', emissiveIntensity: 0.4 })); const m = metal('#ffd86a'); put(g, ring(0.05, 0.01), m, 0, 0.1, 0, Math.PI / 2); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; put(g, new THREE.ConeGeometry(0.014, 0.05, 8), m, Math.cos(a) * 0.05, 0.13, Math.sin(a) * 0.05); } }),
  comb: G((g) => { const wx = M('#e8a020', { roughness: 0.4 }), h = M('#ffcf4a', { emissive: '#e88a10', emissiveIntensity: 0.35, roughness: 0.25 }); for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) { if (Math.abs(q + r) > 2) continue; const x = (q + r / 2) * 0.072, y = r * 0.0624; put(g, cyl(0.041, 0.041, 0.05, 6), wx, x, y, 0, Math.PI / 2, 0, 0); put(g, cyl(0.031, 0.031, 0.056, 6), h, x, y, 0, Math.PI / 2, 0, 0); } }),
  w5s_gem: G((g) => { put(g, new THREE.DodecahedronGeometry(0.1), M('#7a7068', { roughness: 0.95, flatShading: true }), 0, -0.03).scale.set(1.2, 0.7, 1); const c = M('#e04a8a', { emissive: '#a01a5a', emissiveIntensity: 0.45, roughness: 0.2, flatShading: true }); put(g, new THREE.OctahedronGeometry(0.07), c, 0, 0.045, 0.02).scale.y = 1.3; put(g, new THREE.OctahedronGeometry(0.04), c, 0.07, 0.02, 0.03, 0, 0, -0.5); }),
  l165_glass: G((g) => { put(g, box(0.2, 0.2, 0.2), M('#9fe0e8', { transparent: true, opacity: 0.38, roughness: 0.08 })); put(g, ball(0.045), M('#ffffff', { roughness: 0.05, emissive: '#bff4ff', emissiveIntensity: 0.6 }), 0.01, 0.01, 0); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { put(g, box(0.006, 0.2, 0.006), M('#e8ffff'), x * 0.1, 0, y * 0.1); put(g, box(0.2, 0.006, 0.006), M('#e8ffff'), 0, x * 0.1, y * 0.1); } }),
  l165_boot: G((g) => { const l = M('#6a3e22', { roughness: 0.6 }), s = M('#2a1a10', { roughness: 0.9 }); put(g, cyl(0.07, 0.06, 0.2, 18), l, -0.05, 0.06); put(g, ball(0.075), l, 0.05, -0.06).scale.set(1.35, 0.75, 0.9); put(g, box(0.1, 0.09, 0.115), l, -0.04, -0.06); put(g, box(0.25, 0.022, 0.13), s, 0.03, -0.118); put(g, box(0.07, 0.04, 0.12), s, -0.065, -0.14); put(g, ring(0.07, 0.013), M('#c8a26a'), -0.05, 0.16, 0, Math.PI / 2); for (let i = 0; i < 3; i++) put(g, box(0.012, 0.01, 0.07), M('#e8dcc0'), 0.018, 0.1 - i * 0.04, 0); }),
  w5c_bucket: bucket(false), w5c_bucket_full: bucket(true),
  fr_spade: G((g) => { const w = M('#d8a86a', { roughness: 0.7 }), m = metal('#c8ccd4', 0.4); put(g, cyl(0.013, 0.013, 0.3, 10), w, 0, 0.06); put(g, box(0.1, 0.022, 0.022), M('#2a6a9a'), 0, 0.21); put(g, extrude([[-0.065, 0.06], [0.065, 0.06], [0.065, -0.07], [-0.065, -0.07]], 0.012), m, 0, -0.14); put(g, box(0.13, 0.014, 0.03), m, 0, -0.08); }),
  // ---- books
  notebook: G((g) => { put(g, box(0.22, 0.29, 0.035), M('#b8622a', { roughness: 0.8 })); put(g, box(0.205, 0.275, 0.026), M('#f2ead2', { roughness: 0.9 }), 0.012, 0); put(g, box(0.02, 0.3, 0.042), M('#5a2a14'), 0.075, 0); put(g, new THREE.PlaneGeometry(0.13, 0.11), M('#fff', { map: tex(130, 110, (x, W, H) => { bg(x, W, H, '#f4ead0'); L(x, [[12, 80], [45, 30], [70, 62], [92, 40], [118, 80]], '#6a4a2a', 5); T(x, '4·1·7', 65, 96, 20, '#b8402a'); }) }), -0.025, 0.05, 0.0205); put(g, cyl(0.008, 0.008, 0.2, 6), M('#ffd24a'), -0.12, 0, 0.012); }),
  tyl_album: G((g) => { put(g, box(0.36, 0.26, 0.05), M('#3a4a7a', { roughness: 0.7 })); put(g, box(0.345, 0.245, 0.038), M('#efe6d0', { roughness: 0.9 }), 0.012, 0); for (const [x, y, r, c] of [[-0.06, 0.02, 0.1, '#7ab0d8'], [0.07, -0.015, -0.12, '#d8a86a']]) { put(g, box(0.14, 0.12, 0.004), M('#f8f4e8'), x, y, 0.029, 0, 0, r); put(g, box(0.115, 0.08, 0.004), M(c), x, y + 0.01, 0.0315, 0, 0, r); } put(g, ring(0.03, 0.006, 6, 14), M('#d8b45a'), 0.18, 0, 0.0, 0, Math.PI / 2); }),
  // ---- letters, notes, bills
  bl_label: card(0.3, 0.2, (x, W, H) => { bg(x, W, H, '#d8b888'); R(x, 10, 10, W - 20, H - 20, '#7a3a2a', 5); T(x, "TESSA'S", W / 2, 46, 34, '#7a3a2a'); T(x, 'FLOAT REPAIRS', W / 2, 82, 24, '#7a3a2a'); lines(x, 40, 116, 176, 2, 22); x.clearRect(0, 0, 26, 20); x.clearRect(W - 34, H - 24, 34, 24); }),
  w4l_reply: card(0.3, 0.2, (x, W, H) => { bg(x, W, H, '#f0e0e8'); L(x, [[4, 4], [W / 2, H * 0.56], [W - 4, 4]], '#b88aa0', 5); R(x, 3, 3, W - 6, H - 6, '#b88aa0', 5); seal(x, W / 2, H * 0.56, 24, '#c83a5a'); }, { thick: 0.012 }),
  tyl_card: card(0.34, 0.23, (x, W, H) => { bg(x, W, H, '#f8f0dc'); R(x, 10, 10, W - 20, H - 20, '#fff', 0, '#e8a07a'); R(x, 10, 95, W - 20, H - 105, '#fff', 0, '#a86a8a'); for (const [a, b, h, c] of [[30, 40, 70, '#c85a6a'], [78, 46, 90, '#7a5aa0'], [132, 40, 60, '#d88a4a'], [180, 44, 82, '#5a7ab0']]) { R(x, a, 128 - h, b, h, c, 0, c); O(x, a + b / 2, 128 - h, b / 2, c, 0, c); } O(x, 205, 38, 15, '#fff', 0, '#fff2b0'); }),
  n179_note: card(0.2, 0.26, (x, W, H) => { bg(x, W, H, '#f4f4ec'); L(x, [[W / 2, 0], [W / 2, H]], '#d0d0c4', 6); L(x, [[0, H / 2], [W, H / 2]], '#d0d0c4', 6); for (let i = 0; i < 5; i++) { lines(x, 30, 50 + i * 40, 190, 1, 1, '#5a6a9a', 6); L(x, [[24, 54 + i * 40], [150, 46 + i * 40]], '#5a6a9a', 4); } T(x, 'Amos', 190, H - 46, 40, '#2a3a7a', 'center', 'cursive'); }),
  zo_bill: card(0.15, 0.36, (x, W, H) => { bg(x, W, H, '#fffaf0'); T(x, 'BAR', W / 2, 44, 52); for (let i = 0; i < 7; i++) { L(x, [[24, 100 + i * 46], [150, 100 + i * 46]], '#8a8070', 8); T(x, '5', 216, 100 + i * 46, 34); } L(x, [[20, 420], [236, 420]], '#2a2420', 6); T(x, '40', 200, 466, 56, '#c83a2a'); T(x, 'SORREL', 110, 540, 44, '#2a3a7a', 'center', 'cursive'); }),
  e613word: card(0.28, 0.28, (x, W, H) => { bg(x, W, H, '#d8d0e8'); for (let i = 0; i < 9; i++) { const a = 58 + (i % 3) * 70, b = 58 + ((i / 3) | 0) * 70; O(x, a, b, 20, '#5a3a8a', 6); L(x, [[a - 12, b], [a + 12, b + (i % 2 ? 12 : -12)]], '#5a3a8a', 6); } }),
  e613wordr: card(0.28, 0.28, (x, W, H) => { bg(x, W, H, '#d8d0e8'); for (let i = 0; i < 3; i++) { O(x, 58 + i * 70, 62, 20, '#5a3a8a', 6); L(x, [[58 + i * 70, 92], [58 + i * 70, 130]], '#c83a5a', 5); } lines(x, 40, 164, 176, 3, 28, '#2a2420', 7); }),
  // ---- plans, orders, forms
  bl_plan: card(0.36, 0.28, (x, W, H) => { bg(x, W, H, '#e0ecf0'); for (let i = 0; i < 4; i++) L(x, [[16, 40 + i * 40], [240, 40 + i * 40]], '#3a8ab0', 7); L(x, [[70, 20], [70, 180]], '#3a8ab0', 7); R(x, 150, 142, 40, 36, '#c83a2a', 7, '#f4d0c0'); T(x, 'GATE', 170, 126, 20, '#c83a2a'); }),
  c17wl: card(0.26, 0.34, (x, W, H) => { bg(x, W, H, '#f4ecd8'); for (let i = 0; i < 6; i++) { O(x, 40, 48 + i * 46, 13, '#2a7a5a', 0, ['#c85a6a', '#5a7ab0', '#d8a23a', '#5a9a6a', '#8a5aa0', '#c87a4a'][i]); lines(x, 70, 42 + i * 46, 160, 2, 14, '#8a8070', 5); } }),
  bh_figures: card(0.3, 0.34, (x, W, H) => { bg(x, W, H, '#f4f4f0'); for (let i = 0; i < 6; i++) L(x, [[20, 130 + i * 28], [236, 130 + i * 28]], '#b0b0b8', 3); for (let i = 0; i < 4; i++) L(x, [[20 + i * 72, 130], [20 + i * 72, 270]], '#b0b0b8', 3); R(x, 90, 34, 76, 60, '#2a5a9a', 6); L(x, [[128, 34], [128, 14]], '#2a5a9a', 6); T(x, 'B-7', 128, 66, 34, '#2a5a9a'); for (let i = 0; i < 9; i++) T(x, String((i * 37 + 12) % 97), 56 + (i % 3) * 72, 144 + ((i / 3) | 0) * 28, 20); }),
  evacplan: card(0.34, 0.28, (x, W, H) => { bg(x, W, H, '#f8e4c0'); R(x, 14, 14, W - 28, H - 28, '#c83a2a', 6); for (const [a, b, c, f] of [[30, 44, 'A', '#7ac07a'], [104, 44, 'B', '#d8d0c0'], [178, 44, 'C', '#d8d0c0']]) { R(x, a, b, 50, 60, '#5a4a3a', 4, f); T(x, c, a + 25, b + 32, 34); } L(x, [[54, 120], [54, 165], [200, 165]], '#c83a2a', 8); L(x, [[180, 148], [204, 165], [180, 182]], '#c83a2a', 8); T(x, '30%', 216, 130, 24, '#c83a2a'); }),
  plans: card(0.38, 0.3, (x, W, H) => { bg(x, W, H, '#1a3a7a'); for (let i = 1; i < 8; i++) { L(x, [[i * 32, 0], [i * 32, H]], 'rgba(255,255,255,0.12)', 2); L(x, [[0, i * 28], [W, i * 28]], 'rgba(255,255,255,0.12)', 2); } L(x, [[108, 20], [108, 130], [128, 176], [148, 130], [148, 20]], '#e8f4ff', 6); for (let i = 0; i < 4; i++) L(x, [[108, 40 + i * 24], [148, 52 + i * 24]], '#e8f4ff', 4); O(x, 128, 200, 60, '#7ac8ff', 4); T(x, 'BORE', 52, 32, 28, '#e8f4ff'); }),
  c17file: G((g) => { put(g, box(0.26, 0.34, 0.03), M('#c8a868', { roughness: 0.9 })); put(g, box(0.1, 0.03, 0.03), M('#c8a868', { roughness: 0.9 }), -0.07, 0.18); put(g, new THREE.PlaneGeometry(0.2, 0.2), M('#fff', { map: tex(200, 200, (x, W, H) => { bg(x, W, H, '#f4ead0'); T(x, 'No. 1', 100, 36, 40); for (const [r, c] of [[62, '#ffd24a'], [42, '#f08a2a'], [22, '#c82a1a']]) O(x, 100, 124, r, c, 0, c); }) }), 0, 0, 0.0155); put(g, box(0.27, 0.014, 0.034), M('#c83a2a'), 0, -0.13); }),
  flightform: card(0.28, 0.36, (x, W, H) => { bg(x, W, H, '#e8f0f8'); R(x, 12, 12, W - 24, 60, '#2a5a9a', 0, '#2a5a9a'); L(x, [[60, 54], [120, 34], [190, 30]], '#fff', 8); L(x, [[112, 38], [92, 22]], '#fff', 8); lines(x, 30, 108, 196, 5, 32, '#8a94a0', 5); seal(x, 190, 280, 30, '#2a8a6a'); }),
  petition: card(0.28, 0.36, (x, W, H) => { bg(x, W, H, '#f8f4e4'); T(x, 'FORM 12-B', W / 2, 36, 34, '#7a4ab0'); L(x, [[24, 62], [232, 62]], '#7a4ab0', 5); for (let i = 0; i < 6; i++) { R(x, 28, 88 + i * 36, 20, 20, '#5a5048', 4); if (i % 2 === 0) L(x, [[31, 98 + i * 36], [38, 105 + i * 36], [52, 82 + i * 36]], '#c83a2a', 5); lines(x, 66, 98 + i * 36, 160, 1, 1); } }),
  c17order: card(0.28, 0.36, (x, W, H) => { bg(x, W, H, '#f4ead0'); R(x, 12, 12, W - 24, H - 24, '#c89a3a', 6); T(x, 'ORDER', W / 2, 52, 44, '#5a3a1a', 'center', 'serif'); lines(x, 40, 100, 176, 4, 28); seal(x, 78, 262, 34, '#c83a2a'); seal(x, 178, 262, 34, '#2a5ab0'); }),
  stamp: card(0.3, 0.3, (x, W, H) => { bg(x, W, H, '#f2e8cc'); T(x, 'UNLOAD', W / 2, 40, 40, '#5a3a1a'); lines(x, 36, 78, 184, 2, 24); x.save(); x.translate(136, 176); x.rotate(-0.2); R(x, -88, -42, 176, 84, '#2a7a5a', 8); T(x, 'PERMIT', 0, 2, 44, '#2a7a5a'); x.restore(); }),
  // ---- maps and sketches
  sw_map: card(0.34, 0.34, (x, W, H) => { bg(x, W, H, '#fffbe8'); L(x, [[20, 70], [236, 60]], '#5a9a3a', 12); R(x, 60, 84, 44, 26, '#3a5ad8', 9); for (const y of [126, 146, 166]) L(x, [[72, y], [96, y]], '#e8762a', 9); L(x, [[72, 112], [72, 186]], '#e8762a', 9); L(x, [[96, 112], [96, 186]], '#e8762a', 9); L(x, [[150, 150], [214, 214]], '#d82a2a', 15); L(x, [[214, 150], [150, 214]], '#d82a2a', 15); T(x, 'A + L', 80, 34, 38, '#8a3ab0', 'center', 'cursive'); }),
  s231_draw: card(0.36, 0.28, (x, W, H) => { bg(x, W, H, '#ece6d8'); const c = '#5a5a5a'; O(x, 70, 74, 36, c, 6); for (let a = 0; a < 6; a++) L(x, [[70, 74], [70 + Math.cos(a) * 34, 74 + Math.sin(a) * 34]], c, 4); L(x, [[106, 74], [190, 120]], c, 5, [9, 7]); R(x, 178, 112, 44, 44, c, 5); O(x, 200, 134, 38, '#8a4a3a', 4); O(x, 200, 134, 45, '#8a4a3a', 3); T(x, 'R', 44, 168, 26, c); L(x, [[70, 154], [70, 184]], c, 5); L(x, [[60, 174], [70, 186], [80, 174]], c, 5); }),
  survey: card(0.36, 0.3, (x, W, H) => { bg(x, W, H, '#f0d8a8'); for (let i = 0; i < 3; i++) L(x, [[18, 46 + i * 50], [120, 46 + i * 50], [150, 66 + i * 46], [238, 66 + i * 46]], i === 1 ? '#2a7ab0' : '#7a5a3a', i === 1 ? 9 : 6); x.save(); x.translate(196, 112); x.scale(1.5, 1); O(x, 0, 0, 24, '#c83a2a', 6); x.restore(); T(x, '2', 40, 78, 28, '#2a7ab0'); T(x, '?', 226, 164, 34, '#c83a2a'); }),
  // ---- tickets: each its own colours and picture (the ferry's cabin ticket keeps its look)
  t163ticket: ticket('#f0c860', '#7a3a1a', (x, W, H, k) => { O(x, 34, 44, 12, k, 0, k); O(x, 34, 90, 12, k, 0, k); x.beginPath(); x.moveTo(98, 88); x.quadraticCurveTo(100, 36, 122, 32); x.quadraticCurveTo(144, 36, 146, 88); x.closePath(); x.fillStyle = k; x.fill(); O(x, 122, 96, 8, k, 0, k); L(x, [[196, 112], [196, 74], [172, 30]], k, 9); L(x, [[196, 74], [222, 30]], k, 9); x.clearRect(W - 30, 0, 30, 26); }),
  l165_oldticket: ticket('#b8a078', '#4a2a1a', (x, W, H, k) => { T(x, 'ADMIT ONE', 154, 48, 30, k, 'center', 'serif'); T(x, 'NO REFUNDS', 154, 92, 20, k, 'center', 'serif'); T(x, 'ODO', 34, H / 2, 20, k); }),
  l165_ticket: ticket('#f4b8c8', '#a83a6a', (x, W, H, k) => { O(x, 154, H / 2, 42, k, 6); O(x, 139, 56, 5, k, 0, k); O(x, 169, 56, 5, k, 0, k); x.beginPath(); x.arc(154, 70, 22, 0.3, 2.84); x.strokeStyle = k; x.lineWidth = 6; x.stroke(); O(x, 34, H / 2, 12, k, 0, k); }),
  ft_desert: ticket('#f8dca0', '#b8622a', (x, W, H, k) => { ship(x, k); O(x, 214, 40, 15, k, 0, '#f0a030'); T(x, 'DESERT', 154, 110, 22, k); }),
  ft_p68: ticket('#cfe4f0', '#2a5a8a', (x, W, H, k) => { ship(x, k); R(x, 200, 26, 28, 34, k, 0, k); T(x, 'PRINCIPAL', 154, 110, 22, k); }),
  // ---- the pen's strips: three kicks and a rest (the pump room's); two traces, three and three (the test stand's)
  tstrip: card(0.14, 0.42, (x, W, H) => { bg(x, W, H, '#c8d4e8'); for (let i = 0; i < 26; i++) L(x, [[0, i * 30], [W, i * 30]], 'rgba(60,80,130,0.25)', 3); L(x, [[70, 0], [70, 230], [40, 250], [40, H]], '#1a2a5a', 8); const p = [[176, 0], [176, 270]]; for (const y0 of [290, 520]) { for (let i = 0; i < 3; i++) p.push([228, y0 + i * 46], [130, y0 + 22 + i * 46]); p.push([176, y0 + 150]); } p.push([176, H]); L(x, p, '#3a4a9a', 8); }, { bend: 0.01 }),
  // ---- the equipment (22.12, "what about the equipment in the inventory?"): the three spells as they look when cast
  // (spellsunique.js: the white bolt edged blue, the faceted bubble, the streaks of air with leaves) and the pistol from its side
  lightning: G((g) => {
    const z = [[0.05, 0.19], [-0.095, -0.02], [-0.012, -0.012], [-0.06, -0.19], [0.11, 0.05], [0.022, 0.045], [0.085, 0.19]];
    put(g, extrude(z, 0.03), M('#f6fbff', { emissive: '#cfe8ff', emissiveIntensity: 0.45, roughness: 0.25 }), 0, 0, 0.005);
    put(g, extrude(z.map(([x, y]) => [x * 1.2, y * 1.09]), 0.02), M('#2a74d8', { emissive: '#1a5ad0', emissiveIntensity: 0.55 }));
    const b = M('#8fd0ff', { emissive: '#3a9aff', emissiveIntensity: 0.9 });
    for (const [x, y, a, l] of [[-0.14, 0.1, 0.9, 0.09], [-0.15, 0.03, 1.4, 0.055], [0.15, -0.09, 0.9, 0.09], [0.165, -0.02, 1.4, 0.055]]) put(g, cyl(0.004, 0.008, l, 5), b, x, y, 0.01, 0, 0, a);
  }),
  protect: G((g) => {
    const geo = new THREE.IcosahedronGeometry(0.17, 1);
    put(g, geo, M('#9fdcff', { emissive: '#2a88d8', emissiveIntensity: 0.35, transparent: true, opacity: 0.34, roughness: 0.1, flatShading: true, depthWrite: false }));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), new THREE.LineBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.75 })));
    // the one it keeps: a small figure in a blue tunic, no face at this size
    const t = M('#2f78c8', { roughness: 0.7 }), k = M('#f0c49a', { roughness: 0.7 });
    put(g, cyl(0.026, 0.05, 0.13, 12), t, 0, -0.045); put(g, ball(0.034, 14, 10), k, 0, 0.055);
    for (const s of [-1, 1]) put(g, cyl(0.011, 0.014, 0.075, 8), t, s * 0.045, -0.01, 0, 0, 0, s * 0.55);
  }),
  wind: G((g) => {
    const m = M('#f2faff', { emissive: '#8ac4ea', emissiveIntensity: 0.35, roughness: 0.4 }), m2 = M('#b4dcf2', { emissive: '#5aa0d0', emissiveIntensity: 0.3, roughness: 0.4 });
    const gust = (x0, y, x1, r, up, w, mt, z) => {   // (a streak that runs right and curls over at its head)
      const p = []; for (let i = 0; i <= 5; i++) p.push(new THREE.Vector3(x0 + (x1 - x0) * i / 5, y + Math.sin(i * 1.1) * 0.006, z));
      for (let i = 1; i <= 9; i++) { const a = i / 9 * 4.5; p.push(new THREE.Vector3(x1 + Math.sin(a) * r * (1 - i * 0.045), y + up * (r - Math.cos(a) * r * (1 - i * 0.045)), z)); }
      put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 44, w, 8), mt); put(g, ball(w, 8, 6), mt, x0, y, z); const e = p[p.length - 1]; put(g, ball(w, 8, 6), mt, e.x, e.y, z);
    };
    gust(-0.17, 0.035, 0.07, 0.05, 1, 0.014, m, 0); gust(-0.2, -0.015, 0.12, 0.052, -1, 0.014, m, 0.02); gust(-0.13, -0.065, 0.02, 0.036, -1, 0.011, m2, -0.02);
    for (const [x, y, a, c] of [[-0.09, 0.1, 0.5, '#6fb34a'], [0.19, 0.06, -0.6, '#9ccc4a'], [-0.14, -0.12, 0.9, '#c8a040']]) { const l = put(g, ball(0.03, 10, 6), M(c, { roughness: 0.8 }), x, y, 0.03, 0, 0, a); l.scale.set(1, 0.45, 0.18); }
  }),
  laser: G((g) => {
    const gold = metal('#e8b84a', 0.3), dark = metal('#6a4a22', 0.5), grip = M('#e0704a', { roughness: 0.6 }), blue = M('#8fe8ff', { emissive: '#2a9aff', emissiveIntensity: 1.2, roughness: 0.15 });
    put(g, new THREE.CapsuleGeometry(0.045, 0.16, 6, 16), gold, -0.02, 0.04, 0, 0, 0, Math.PI / 2);
    put(g, cyl(0.022, 0.03, 0.09, 14), gold, 0.125, 0.04, 0, 0, 0, -Math.PI / 2);
    for (const x of [0.05, 0.085, 0.12]) put(g, ring(0.034 - (x - 0.05) * 0.08, 0.007), dark, x, 0.04, 0, 0, Math.PI / 2);
    put(g, ring(0.03, 0.008), gold, 0.165, 0.04, 0, 0, Math.PI / 2); put(g, ball(0.03), blue, 0.185, 0.04);
    put(g, extrude([[-0.115, 0.02], [-0.05, 0.02], [-0.075, -0.12], [-0.145, -0.12]], 0.045), grip, 0, 0, -0.022);
    for (const y of [-0.03, -0.06, -0.09]) put(g, box(0.052, 0.007, 0.05), dark, -0.0825 + (y - 0.02) * 0.196, y, 0.0005);
    put(g, ring(0.03, 0.006, 8, 18, Math.PI), gold, -0.02, 0, 0, Math.PI); put(g, box(0.008, 0.03, 0.01), dark, -0.022, -0.008, 0, 0, 0, 0.25);
    put(g, box(0.07, 0.012, 0.012), dark, -0.03, 0.09); put(g, ball(0.012, 10, 8), blue, -0.07, 0.092);
  }),
};
function ship(x, k) { L(x, [[104, 66], [204, 66], [186, 88], [120, 88], [104, 66]], k, 6); L(x, [[132, 64], [132, 44], [168, 44], [168, 64]], k, 6); L(x, [[156, 42], [156, 26]], k, 8); }
function kite(a, b, torn) { return G((g) => { const q = [[0, 0.17], [0.12, 0.03], [0, -0.17], [-0.12, 0.03]], tri = (p, m) => put(g, extrude(p, 0.006), m); const A = M(a, { roughness: 0.8 }), B = M(b, { roughness: 0.8 }), w = M('#c8a26a');
  tri([q[0], [0, 0.03], q[1]], A); tri([q[0], q[3], [0, 0.03]], B); tri([[0, 0.03], q[2], q[1]], B); tri(torn ? [[0, 0.03], [-0.07, 0.03], [-0.03, -0.04], [-0.05, -0.08], [0, -0.1]] : [[0, 0.03], q[3], q[2]], A);
  put(g, cyl(0.005, 0.005, 0.36, 6), w, 0, 0, 0.006); if (torn) { put(g, cyl(0.005, 0.005, 0.13, 6), w, 0.06, 0.03, 0.006, 0, 0, Math.PI / 2); put(g, cyl(0.005, 0.005, 0.12, 6), w, -0.06, 0.005, 0.02, 0, 0, 1.1); } else put(g, cyl(0.005, 0.005, 0.25, 6), w, 0, 0.03, 0.006, 0, 0, Math.PI / 2);
  for (let i = 0; i < (torn ? 1 : 3); i++) { put(g, cyl(0.002, 0.002, 0.05, 4), w, Math.sin(i * 2) * 0.012, -0.19 - i * 0.045); for (const s of [-1, 1]) put(g, new THREE.ConeGeometry(0.014, 0.034, 4), i % 2 ? A : B, s * 0.017 + Math.sin(i * 2) * 0.012, -0.2 - i * 0.045, 0, 0, 0, s * Math.PI / 2); } }); }
function bucket(full) { return G((g) => { const m = metal('#8a9aa0', 0.45); put(g, lathe([[0, -0.11], [0.075, -0.11], [0.11, 0.09], [0.102, 0.09], [0.07, -0.1]], 22), Object.assign(m, { side: THREE.DoubleSide })); put(g, ring(0.108, 0.008, 6, 26), m, 0, 0.09, 0, Math.PI / 2); put(g, ring(0.105, 0.006, 6, 20, Math.PI), M('#c8a26a'), 0, 0.09, 0, 0.35); if (full) put(g, cyl(0.1, 0.1, 0.01, 22), M('#4ab8e0', { roughness: 0.1, emissive: '#1a6a9a', emissiveIntensity: 0.4 }), 0, 0.065); }); }
// a found thing whose call names another's id ('key', 'leaflet', 'parcel'): its own by its name's key ('it_w7m_key')
export const ownLook = (nameKey) => { const k = String(nameKey || '').replace(/^it_/, ''); return ITEMLOOKS && LOOKS2212[k] ? k : null; };
