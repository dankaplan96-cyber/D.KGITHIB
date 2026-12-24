// TITLE-2412 (registry row 509; the owner, 24.12: "2, the star map", for the title and the loading screen): the loading
// screen's half. Twinsun as a map of light: the ball's lines and the islands' coasts are drawn as the load goes on, inside a
// ring of 72 marks that lights with it. src/game/title2412.js draws the same globe, solid, on the title.
// This file imports nothing and is loaded before the game's code (index.html), so the picture is there while that still
// downloads; the game finds it as window.__globe2412 (it is never imported: a bundle would run it twice).
//   - It reads the bar the game moves (#load-fill) and the step it names (#loading-step): every load that shows the loading
//     screen, the start, a save, a journey, is told by the game as before; nothing in the game changes for it.
//   - It draws in a worker (OffscreenCanvas), so it goes on moving while the game builds; where there is none, on the page.
//   - Which islands: those the save has reached. The rest are the same dotted ring, without a name. No save: Citadel.
// `?title2412=old`: nothing here runs; both screens as before.
const Q = location.search, OLD = /[?&]title2412=old\b/.test(Q);

// PLANETS-2412 (row 509; the owner 24.12: "check how they are really built, and place by that on this map"): where each
// place lies on its planet, in degrees: latitude, longitude; how wide its ground lies on the ball (radians); its light;
// how high it lies (1: on the ball). The order is the data file's. hud.js PLANET_AT, the Holomap's, is the same table.
//   Twinsun as in LBA: its equator is one mountain range all the way round, the Hamalayi (`belt` below); Desert Island is
//   the south pole; Citadel and Principal Island lie between them. Zeelich as in LBA2: Otringal, Knartas, Celebration and
//   the lift's dock stand on the cloud; under it, lower on the ball, lie Under Celebration beside
//   Celebration, the Platform (the Wannies' island) by the dock, and Mosquibee beside Knartas. Our own places stand in the
//   free sky between. Ballastra is ours: its water runs down one canal, from the gardens past the arches to the harbour.
const TWIN = 'twinsun', ZEE = 'zeelich', BAL = 'ballastra', LOW = 0.87;
const PLACES = {
  citadel: [TWIN, -52, 218, 0.46, '#7fe6ff'], desert: [TWIN, -90, 188, 0.76, '#ffd28a'], hamalayi: [TWIN, 4, 172, 0.5, '#eef4ff'], p68: [TWIN, -31, 122, 0.5, '#a6f0c6'],
  zeelich: [ZEE, -3, 196, 0.56, '#f3b7e4'], ballastra: [BAL, -35, 10, 0.6, '#ffe08f'], bl_arches: [BAL, 0, -8, 0.5, '#9fe6d6'], bl_gardens: [BAL, 34, 12, 0.56, '#b9e58f'],
  isle_otringal: [ZEE, 34, 256, 0.7, '#ffc7a8'], isle_knartas: [ZEE, -47, 155, 0.5, '#c9b6ff'], isle_mosquibee: [ZEE, -35, 74, 0.5, '#a8e4ff', LOW], isle_celebration: [ZEE, -54, 319, 0.5, '#ffb3c9'],
  isle_undergas: [ZEE, -20, 332, 0.56, '#b7f0d2', LOW], isle_platform: [ZEE, 62, 58, 0.6, '#d6d2ff', LOW], isle_liftdock: [ZEE, 29, 40, 0.3, '#ffe2a6'], isle_orchard: [ZEE, 36, 172, 0.32, '#c6f0a4'], isle_oldwatch: [ZEE, -16, 236, 0.28, '#e4c6ff'],
};
// what the ball shows in the middle while he is there (else the place itself, a little nearer the equator)
const VIEWS = { citadel: [-34, 190], desert: [-56, 188], hamalayi: [-14, 176], p68: [-26, 146], ballastra: [-14, 0], bl_arches: [0, 0], bl_gardens: [14, 0], isle_celebration: [-34, 316], isle_undergas: [-26, 322], isle_liftdock: [30, 48], isle_platform: [44, 56], isle_mosquibee: [-26, 88], zeelich: [2, 200] };
// the ball: three shades, its rim, its lines
const BALL = { twinsun: ['#0b2733', '#061622', '#0a2a38', '#4fc3de', '#3d9fbb'], zeelich: ['#2c1733', '#170c1e', '#2f1a38', '#c489dc', '#8f5fa8'], ballastra: ['#2b2614', '#16130a', '#2f2917', '#d9c27a', '#9c8a4e'] };
// the rooms that open from an island other than Citadel (travel.js INSIDE), by the start of their names
const ROOM = [[/^(condA|condB|butemple|bumaze|bu_|school|esmer)/, 'desert'], [/^(obsv|ham_hall|kc_goats)/, 'hamalayi'], [/^p68_/, 'p68'], [/^(workshop|upper|council|archive|zterminal|zcell|zh_|kc_mill)/, 'zeelich'], [/^wm_/, 'isle_platform'],
  [/^(otrbar|otrhotel|kc_pump)/, 'isle_otringal'], [/^celtemple/, 'isle_celebration'], [/^bl_shed/, 'ballastra'], [/^bl_(oren|mags|pump|cradles)/, 'bl_arches'], [/^bl_(tunnel|kiln|house)/, 'bl_gardens']];
const placeOf = (room) => (!room ? 'citadel' : PLACES[room] ? room : ROOM.find(([r]) => r.test(room))?.[1] || 'citadel');
const ORDER = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];
// { at: the place a save stands on, seen: the places it has reached }: the chapter it is past, the place it stands on, and
// what lies where he has been. What a save does not tell stays a dotted ring
function reached(s) {
  const seen = new Set(['citadel']), at = placeOf(s?.room), f = s?.flags || {}, o = Array.isArray(s?.order) && s.order.includes('home') ? s.order : ORDER, now = o.indexOf(f.chapterKey), past = (k) => now > o.indexOf(k) && o.indexOf(k) >= 0;
  if (!s) return { at, seen };
  seen.add(at); for (const L of Array.isArray(s.loot) ? s.loot : []) if (L?.w && L.w !== 'out') seen.add(placeOf(L.w));
  if (past('zeelich')) seen.add('zeelich'); if (past('dig')) seen.add('desert'); if (past('pass') || f.c6_trip1) seen.add('hamalayi'); if (f.c17_arrived) seen.add('p68'); if (f.bl_arrived) seen.add('ballastra'); if (past('balances')) { seen.add('bl_arches'); seen.add('bl_gardens'); }
  return { at, seen };
}
const SAVES = ['lba3_save_v1', ...Array.from({ length: 9 }, (_, i) => 'lba3_slot_' + (i + 1))];
// the save Continue would load: the newest
function newestSave() { let best = null; for (const k of SAVES) { try { const s = JSON.parse(localStorage.getItem(k)); if (s?.hero && (!best || (s.at || 0) > (best.at || 0))) best = s; } catch { /* (an unreadable one) */ } } return best; }

// ---- the picture, in a function of its own: its text is the worker's too (no name from outside it, the arguments apart)
function core() {
  const D = 7.4, TAN = 0.13639, R3 = [0, 0, 0], N_TICK = 72, NUM = [130, 52, 40], GROW_MS = 80;   // (the camera's distance from the ball; the tangent of the ball's rim from there: title2412.js's camera)
  const llOf = (la, lo) => [(la * Math.PI) / 180, (lo * Math.PI) / 180];
  // where everything stands, for a window of W × H: the ball's middle and radius, the column on the right, the unit u (1 at 1280 × 720)
  const layout = (W, H) => {
    const phone = H < 500 && W > H, tall = W < H, u = tall ? Math.max(0.62, Math.min(W / 640, H / 1100)) : phone ? Math.max(0.6, H / 390) : Math.max(0.62, Math.min(H / 720, W / 1180, 2.4));
    const r = tall ? Math.min(W * 0.37, H * 0.2) : Math.min(H * 0.4164, W * 0.2345), a = W / H, cx = tall ? W / 2 : Math.max(r * 1.05, W * (0.5 - Math.max(0.19, Math.min(0.22, 0.19 + (a - 1.78) * 0.08)))), cy = tall ? H * 0.25 : H / 2;
    const right = tall ? W * 0.08 : (phone ? 46 : 64) * u, wide = tall ? W * 0.84 : Math.min((phone ? 330 : 470) * u, W - cx - r * 0.55 - right), top = tall ? H * 0.5 : (phone ? 14 : 78) * u;
    return { W, H, u, r, cx, cy, right, wide, top, phone, tall };
  };
  // the ball's turn: t about its own axis, then the lean of a desk globe; `x` brings a place's latitude to the front
  const LEAN = -0.25, viewOf = (id, P, V = {}) => { const p = P[id] ? id : 'citadel', [la, lo] = V[p] ? llOf(V[p][0], V[p][1]) : llOf(P[p][1] * 0.8, P[p][2]); return { t: -lo, x: la }; };
  const spin = (v) => { const ct = Math.cos(v.t), st = Math.sin(v.t), cz = Math.cos(LEAN), sz = Math.sin(LEAN), cx = Math.cos(v.x), sx = Math.sin(v.x);
    return (x, y, z) => { const x1 = x * ct + z * st, z1 = -x * st + z * ct, x2 = x1 * cz - y * sz, y2 = x1 * sz + y * cz; R3[0] = x2; R3[1] = y2 * cx - z1 * sx; R3[2] = y2 * sx + z1 * cx; return R3; }; };
  // how far an island is raised off the ball for each of its metres (in the ball's radii), never higher than Citadel's hills; metres between two height lines
  const relief = (d, span) => d.rise || Math.min((span * 1.4) / d.s, 0.09 / d.top), stepOf = (d) => Math.max(2.5, d.top / 11);
  // the lines of equal height of an island (its ground as numbers: size n × n), as paths on the ball
  // where a point of a place's ground lies: i, j on its grid (n + 1 wide, m + 1 high), h metres up. A piece of the belt lies along the equator
  const lay = (d, place) => {
    const [, a, b, span, , low = 1] = place, [la, lo] = llOf(a, b), N = d.n, M = d.m || N, rise = relief(d, span);
    if (d.belt) return (i, j, h, out) => { const x = d.belt[0] + ((d.belt[1] - d.belt[0]) * i) / N, y = d.belt[3] - ((d.belt[3] - d.belt[2]) * j) / M, f = 1.002 + Math.max(0, h) * rise, c = Math.cos(y) * f; out.push(c * Math.sin(x), Math.sin(y) * f, c * Math.cos(x)); };
    const up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], ea = [Math.cos(lo), 0, -Math.sin(lo)], no = [up[1] * ea[2] - up[2] * ea[1], up[2] * ea[0] - up[0] * ea[2], up[0] * ea[1] - up[1] * ea[0]];
    return (i, j, h, out) => { const e = i / N - 0.5, n = 0.5 - j / M, m = Math.hypot(e, n), q = m * span, k = m > 1e-6 ? Math.sin(q) / m : span, c = Math.cos(q), f = (1.002 + Math.max(0, h) * rise) * low; for (let a = 0; a < 3; a++) out.push((up[a] * c + ea[a] * e * k + no[a] * n * k) * f); };
  };
  // the Hamalayi: a range round the whole equator, its ground made here (no two stretches alike); lo0..lo1 a stretch of it, its ends let down
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), r = (i, j, k) => { let n = Math.imul(X + i, 374761393) ^ Math.imul(Y + j, 668265263) ^ Math.imul(Z + k, 1440662683); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, m = (a, b, t) => a + (b - a) * t;
    return m(m(m(r(0, 0, 0), r(1, 0, 0), u), m(r(0, 1, 0), r(1, 1, 0), u), v), m(m(r(0, 0, 1), r(1, 0, 1), u), m(r(0, 1, 1), r(1, 1, 1), u), v), w); };
  const HAM = [2.88, 0.5], belt = (lo0 = -180, lo1 = 180) => {
    const la0 = -17, la1 = 23, n = Math.round((lo1 - lo0) / 0.8), m = 50, H = new Float32Array((n + 1) * (m + 1)).fill(-1), whole = lo1 - lo0 >= 360, top = 34;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const [la, lo] = llOf(la1 - ((la1 - la0) * j) / m, lo0 + ((lo1 - lo0) * i) / n), x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo), at = (k, o) => noise(x * k + o, y * k + o * 2, z * k - o), D = 180 / Math.PI;
      const mid = 3 + 9 * (noise(Math.sin(lo) * 1.7 + 5, 3, Math.cos(lo) * 1.7) - 0.5), wide = 9 + 8 * at(3, 9) + 7 * (at(11, 4) - 0.5) + 4 * (at(26, 6) - 0.5); let p = 1 - Math.abs(la * D - mid) / wide;
      if (!whole) p = Math.min(p, Math.min(i, n - i) / 9 - 0.25 + at(13, 7) * 0.5);
      if (p <= 0) { H[j * (n + 1) + i] = Math.max(-1, p * 10); continue; } const r = 1 - Math.abs(2 * at(5.5, 1) - 1), q = 1 - Math.abs(2 * at(12, 2) - 1), w = 1 - Math.abs(2 * at(25, 3) - 1);
      H[j * (n + 1) + i] = 0.02 + (top - 0.02) * Math.min(1, Math.pow(p, 1.25) * (0.1 + 0.7 * r * r + 0.42 * q * q + 0.22 * w));
    }
    return { n, m, s: 1, top, H, rise: 0.105 / top, belt: [...llOf(lo0, lo1), ...llOf(la0, la1)] };
  };
  const contours = (d, place) => {
    const N = d.n, M = d.m || N, n1 = N + 1, H = d.H, st = stepOf(d) / 2.5, on = lay(d, place);
    const paths = [];
    for (const [li, lv] of [0.3, 5 * st, 10 * st, 15 * st, 20 * st, 26 * st].entries()) {
      const next = new Map(), key = (a, b) => Math.round(a * 512) * 262144 + Math.round(b * 512), seg = [];
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * n1 + i, h0 = H[k], h1 = H[k + 1], h2 = H[k + n1 + 1], h3 = H[k + n1]; if ((h0 > lv) === (h1 > lv) && (h1 > lv) === (h2 > lv) && (h2 > lv) === (h3 > lv)) continue;
        const x = [], cut = (a, b, ax, ay, bx, by) => { if ((a > lv) !== (b > lv)) { const t = (lv - a) / (b - a); x.push(i + ax + (bx - ax) * t, j + ay + (by - ay) * t); } }; cut(h0, h1, 0, 0, 1, 0); cut(h1, h2, 1, 0, 1, 1); cut(h2, h3, 1, 1, 0, 1); cut(h3, h0, 0, 1, 0, 0);
        for (let q = 0; q + 3 < x.length; q += 4) seg.push([x[q], x[q + 1], x[q + 2], x[q + 3]]); }
      seg.forEach((s, i) => { for (const e of [0, 2]) { const k = key(s[e], s[e + 1]); const l = next.get(k); l ? l.push(i) : next.set(k, [i]); } });
      const used = new Uint8Array(seg.length), lines = [];
      for (let i = 0; i < seg.length; i++) { if (used[i]) continue; used[i] = 1; const s = seg[i], fw = [[s[2], s[3]]], bw = [[s[0], s[1]]]; for (const L of [fw, bw]) for (;;) { const p = L[L.length - 1], q = (next.get(key(p[0], p[1])) || []).find((m) => !used[m]); if (q == null) break; used[q] = 1; const g = seg[q]; L.push(key(g[0], g[1]) === key(p[0], p[1]) ? [g[2], g[3]] : [g[0], g[1]]); }
        const L = [...bw.reverse(), ...fw]; if (L.length > 7) lines.push(L.filter((_, k) => k % 2 === 0 || k === L.length - 1)); }
      for (const L of lines.sort((a, b) => b.length - a.length)) { const out = []; for (const p of L) on(p[0], p[1], lv, out); paths.push({ li, p: Float32Array.from(out) }); }
    }
    return paths;
  };
  const grat = []; { const line = (f, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const [la, lo] = f(a + ((b - a) * i) / n); o.push(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)); } grat.push(Float32Array.from(o)); }; const T = Math.PI / 12; for (let k = -5; k <= 5; k++) line((t) => [k * T, t], -Math.PI, Math.PI, 72); for (let k = 0; k < 24; k++) line((t) => [t, k * T], -5 * T, 5 * T, 40); }
  // a place not reached: the same dotted ring everywhere, whatever it is
  const hint = (la, lo, r, high = 1) => { const up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], ea = [Math.cos(lo), 0, -Math.sin(lo)], no = [up[1] * ea[2] - up[2] * ea[1], up[2] * ea[0] - up[0] * ea[2], up[0] * ea[1] - up[1] * ea[0]], o = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832, q = r * (1 + 0.14 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)); for (let k = 0; k < 3; k++) o.push((up[k] * Math.cos(q) + ea[k] * Math.sin(q) * Math.cos(a) + no[k] * Math.sin(q) * Math.sin(a)) * 1.004 * high); } return Float32Array.from(o); };

  // the ring: its radius and unit; the part of the window the ball with its ring takes, in dots (x, y, w, h)
  const ring = (L) => ({ k: L.r / 300, R: L.r + 24 * (L.r / 300) }), part = (L, pr) => { const m = L.r + 40 * (L.r / 300), x = Math.max(0, Math.floor((L.cx - m) * pr)), y = Math.max(0, Math.floor((L.cy - m) * pr)); return [x, y, Math.min(Math.round(L.W * pr), Math.ceil((L.cx + m) * pr)) - x, Math.min(Math.round(L.H * pr), Math.ceil((L.cy + m) * pr)) - y]; };
  // how far a bar that eases to its goal has come
  const eased = (p, now) => { const k = Math.min(1, (now - p.at) / p.ms); return p.from + (p.to - p.from) * (1 - Math.pow(1 - k, 2.4)); };

  // The picture: the sky, painted once; the ball and its ring, painted when something on them changes; the number. What moves
  // all the time, the lights on the ring, is the browser's to move (start(), lights). One picture of it all, painted 30 times a
  // second, made the start itself longer
  class Picture {
    constructor(cvs, places, ball, views) { this.cvs = cvs; this.V = views; const o = { alpha: false, willReadFrequently: true }; this.sky = cvs.sky.getContext('2d', o); this.g = cvs.map.getContext('2d', o); this.num = cvs.num.getContext('2d', { willReadFrequently: true }); this.lit = -1; this.q0 = -1; this.at0 = 0; this.P = places; this.B = ball; this.p = { from: 0, to: 0, at: 0, ms: 1 }; this.v = { a: null, b: { t: 0, x: -0.2 }, at: 0, ms: 1 }; this.seen = ['citadel']; this.at = 'citadel'; this.data = {}; this.paths = {}; this.hints = {}; this.on = true; this.dirty = 1; }
    size(W, H, pr) { const L = (this.L = layout(W, H)), C = this.cvs; this.pr = pr; C.sky.width = Math.round(W * pr); C.sky.height = Math.round(H * pr); const p = (this.part = part(L, pr)); C.map.width = p[2]; C.map.height = p[3]; C.num.width = Math.ceil(NUM[0] * L.u * pr); C.num.height = Math.ceil(NUM[1] * L.u * pr); this.back = null; this.skyDone = false; this.dirty = 1; }
    bar(to, ms, now) { this.p = { from: Math.min(to, this.value(now)), to, at: now, ms: Math.max(1, ms) }; this.dirty = 1; }
    value(now) { return eased(this.p, now); }
    where(at, seen, turn, from, now) {
      const pl = this.P[at]?.[0], other = pl !== this.P[this.at]?.[0]; if (other) this.back = null; this.at = at; this.seen = seen.filter((id) => this.P[id]?.[0] === pl);
      const to = viewOf(at, this.P, this.V), cur = from || this.view(now); if (cur) to.t += 2 * Math.PI * Math.round((cur.t - to.t) / (2 * Math.PI)); this.v = turn && !other && !this.still ? { a: cur, b: to, at: now, ms: 1500 } : { a: null, b: to, at: now, ms: 1 }; this.dirty = 1;
    }
    view(now) { const v = this.v; if (!v.a) return v.b; const k = Math.min(1, (now - v.at) / v.ms), e = k * k * (3 - 2 * k); if (k >= 1) v.a = null; return v.a ? { t: v.a.t + (v.b.t - v.a.t) * e, x: v.a.x + (v.b.x - v.a.x) * e } : v.b; }
    backdrop() {
      const { W, H, cx, cy, r } = this.L, c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(this.cvs.sky.width, this.cvs.sky.height) : Object.assign(document.createElement('canvas'), { width: this.cvs.sky.width, height: this.cvs.sky.height }), g = c.getContext('2d'); g.scale(this.pr, this.pr); g.fillStyle = '#03060d'; g.fillRect(0, 0, W, H);
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * H, q = 0.4 + rnd() * 0.7; g.globalAlpha = 0.15 + 0.55 * rnd(); g.fillStyle = '#cfe6f2'; g.beginPath(); g.arc(x, y, q * Math.max(1, this.L.u * 0.9), 0, 7); g.fill(); }
      const b = this.B[this.P[this.at]?.[0]] || this.B.twinsun, gr = g.createRadialGradient(cx - r * 0.36, cy - r * 0.32, 0, cx - r * 0.36, cy - r * 0.32, r * 1.6); gr.addColorStop(0, b[0]); gr.addColorStop(0.7, b[1]); gr.addColorStop(1, b[2]); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); if (this.P[this.at]?.[0] === 'zeelich') { const e = g.createRadialGradient(cx, cy, 0, cx, cy, r * 0.8); e.addColorStop(0, 'rgba(214,78,40,.42)'); e.addColorStop(0.6, 'rgba(150,40,40,.2)'); e.addColorStop(1, 'rgba(120,30,50,0)'); g.fillStyle = e; g.fill(); } g.strokeStyle = b[3]; g.lineWidth = 1.6; g.stroke(); this.back = c;
    }
    draw(now) {
      const g = this.g, L = this.L, [x0, y0] = this.part; if (!this.back) this.backdrop(); if (!this.skyDone) { this.skyDone = true; this.sky.drawImage(this.back, 0, 0); }
      const { cx, cy, r, u } = L, q = this.value(now), view = this.view(now), rot = spin(view), F = r / TAN, vis = (a, b) => (this.full ? 1 : Math.max(0, Math.min(1, (q - a) / (b - a))));   // (full: a load from the title or from play: the map is known, only the ring counts)
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(this.back, -x0, -y0); g.setTransform(this.pr, 0, 0, this.pr, -x0, -y0);
      const trace = (p, k) => { const n = Math.ceil((p.length / 3) * k); let on = false; for (let i = 0; i < n; i++) { const v = rot(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); if (v[2] < 0.155) { on = false; continue; } const f = F / (D - v[2]), x = cx + v[0] * f, y = cy - v[1] * f; on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } };
      const b = this.B[this.P[this.at]?.[0]] || this.B.twinsun; g.lineJoin = 'round'; g.strokeStyle = b[4]; g.lineWidth = Math.max(1, 0.8 * u); g.globalAlpha = 0.75; g.beginPath(); grat.forEach((p, i) => { const k = vis((i / 35) * 0.42, (i / 35) * 0.42 + 0.06); if (k) trace(p, k); }); g.stroke();
      // the islands of this ball: the reached drawn, one after another; the others dotted
      const all = Object.keys(this.P).filter((id) => this.P[id][0] === this.P[this.at]?.[0]), mine = all.filter((id) => this.seen.includes(id)).sort((x, y) => (y === this.at) - (x === this.at));
      mine.forEach((id, i) => { if (id === 'hamalayi') return; const d = this.data[id], dim = this.P[id][5] ? 0.6 : 1; if (!d) return; const P = (this.paths[id] ||= contours(d, this.P[id])), f0 = 0.28 + 0.3 * (i / Math.max(1, mine.length)); g.strokeStyle = this.P[id][4]; for (let li = 0; li < 6; li++) { const k = vis(f0 + li * 0.035, f0 + li * 0.035 + 0.16); if (!k) break; g.globalAlpha = (li ? 0.62 : 1) * dim; g.lineWidth = (li ? 0.9 : 1.9) * Math.max(0.8, Math.min(1.6, u)); g.beginPath(); for (const p of P) if (p.li === li) trace(p.p, k); g.stroke(); } });
      // Twinsun's range, always there: it is the planet's own shape
      if (this.P[this.at]?.[0] === 'twinsun') { this.paths.belt ||= contours(this.belt ||= belt(), this.P.hamalayi).flatMap((p) => { const o = []; for (let i = 0; i + 6 <= p.p.length; i += 72) o.push({ li: p.li, p: p.p.slice(i, i + 75) }); return o; }).map((p) => { const m = 3 * ((p.p.length / 6) | 0); return { ...p, by: Math.exp(-Math.pow(Math.atan2(Math.sin(Math.atan2(p.p[m], p.p[m + 2]) - HAM[0]), Math.cos(Math.atan2(p.p[m], p.p[m + 2]) - HAM[0])) / HAM[1], 2)) }; }); const lit = this.seen.includes('hamalayi');
        for (const near of [0, 1]) { g.strokeStyle = near ? this.P.hamalayi[4] : '#8fb6cc'; for (let li = 0; li < 6; li++) { const k = vis(0.1 + li * 0.05, 0.4 + li * 0.05); if (!k) break; g.lineWidth = (li ? 0.8 : 1.4) * Math.max(0.8, Math.min(1.6, u)); g.globalAlpha = near ? (li ? 0.7 : 1) : li ? 0.36 : 0.8; g.beginPath(); for (const p of this.paths.belt) if (p.li === li && (lit && p.by > 0.45) === !!near) trace(p.p, k); g.stroke(); } } }
      g.fillStyle = b[3]; for (const id of all) { if (mine.includes(id)) continue; const k = vis(0.3, 0.7); if (!k) break; const [la, lo] = llOf(this.P[id][1], this.P[id][2]), p = (this.hints[id] ||= hint(la, lo, 0.13, id === 'hamalayi' ? 1.09 : this.P[id][5])); g.globalAlpha = 0.7 * k; for (let i = 0; i < p.length; i += 3) { const v = rot(p[i], p[i + 1], p[i + 2]); if (v[2] < 0.155) continue; const f = F / (D - v[2]); g.fillRect(cx + v[0] * f - 0.8 * u, cy - v[1] * f - 0.8 * u, 1.6 * u, 1.6 * u); } }
      // the ring: 72 marks, lit up to where the load is
      const lit = this.litOf(q), { k, R } = ring(L), mark = (on) => { g.beginPath(); for (let i = 0; i < N_TICK; i++) { if (i < lit !== on) continue; const a = (i / N_TICK) * 6.28318, s = Math.sin(a), c = -Math.cos(a), l = (i % 6 ? 7 : 13) * k; g.moveTo(cx + s * R, cy + c * R); g.lineTo(cx + s * (R + l), cy + c * (R + l)); } g.strokeStyle = on ? '#7fe6ff' : '#31505e'; g.lineWidth = (on ? 2.6 : 1.6) * Math.max(0.8, k); g.globalAlpha = 1; g.stroke(); }; mark(false); if (lit) mark(true);
      this.lit = lit; this.q0 = q; this.at0 = now;
    }
    // a load that has no steps to count (a save whose places stand already): no number and no marks, a light that goes round
    waits(q) { return !!this.full && q <= 0.031; }
    litOf(q) { return this.waits(q) ? 0 : Math.min(N_TICK, Math.ceil(q * N_TICK - 1e-9)); }
    count(q) {
      const g = this.num, u = this.L.u, s = this.bare || this.waits(q) ? '' : Math.round(q * 100) + '%'; if (s === this.said && !this.dirty) return; this.said = s;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cvs.num.width, this.cvs.num.height); if (!s) return; g.setTransform(this.pr, 0, 0, this.pr, 0, 0); g.fillStyle = '#eaf8ff'; g.font = `500 ${(this.L.phone ? 30 : 40) * u}px Rubik, system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(s, (NUM[0] - 2) * u, NUM[2] * u);
    }
    due(now) { if (!this.on || !this.L) return false; const q = this.value(now); return !!(this.dirty || this.v.a || this.litOf(q) !== this.lit || (!this.full && Math.min(q, 0.92) - this.q0 > 0.0012 && now - this.at0 >= GROW_MS)) || (this.bare || this.waits(q) ? '' : Math.round(q * 100) + '%') !== this.said; }
    go(now) { if (!this.on || !this.L) return; const q = this.value(now); this.count(q); if (this.dirty || this.v.a || this.litOf(q) !== this.lit || (!this.full && Math.min(q, 0.92) - this.q0 > 0.0012 && now - this.at0 >= GROW_MS)) this.draw(now); this.dirty = 0; }
    tell(m, now) { if (m.size) this.size(...m.size); if ('still' in m) this.still = m.still; if (m.data) { Object.assign(this.data, m.data); this.dirty = 1; } if (m.where) this.where(m.where.at, m.where.seen, m.where.turn, m.where.from, now); if (m.bar) this.bar(m.bar[0], m.bar[1], now); if (m.reset != null) { this.p = { from: m.reset, to: m.reset, at: now, ms: 1 }; this.dirty = 1; } if ('on' in m) { this.on = m.on; this.dirty = 1; } if ('bare' in m) { this.bare = m.bare; this.dirty = 1; } if ('full' in m) { this.full = m.full; this.dirty = 1; } }
  }
  // an error in the drawing: once more, without the islands' ground; a second one: no picture at all (`gone`). The loading goes on
  const guard = (P, f, gone) => { try { return f(); } catch (e) { if (P.bad) gone(e); else { P.bad = true; P.data = {}; P.paths = {}; P.back = null; P.skyDone = false; P.dirty = 1; for (const g of [P.sky, P.g, P.num]) g.reset?.(); } return false; } };
  return { layout, viewOf, llOf, lay, belt, HAM, hint, contours, relief, stepOf, ring, part, eased, guard, Picture, LEAN, D, TAN, NUM };
}
const CORE = core();

// ---- the page's part
const HE = { // the steps the game names in English only (main.js), in Hebrew
  'Loading…': 'טוען…', 'Building Citadel…': 'בונה את סיטדל…', 'Preparing the story…': 'מכין את הסיפור…', 'Preparing graphics…': 'מכין את הגרפיקה…', 'Preparing Citadel…': 'מכין את סיטדל…', 'Almost there…': 'עוד רגע…', 'Downloading the game…': 'מוריד את המשחק…',
};
const HE_IN = [[/^Building (.+)…$/, 'בונה את $1…'], [/^Arriving at (.+)…$/, 'בדרך אל $1…'], [/^Entering (.+)…$/, 'כניסה אל $1…'], [/^Downloading the game… (\d+) s — on a slow connection this can take a few minutes$/, 'מוריד את המשחק… $1 שנ׳ — בחיבור איטי זה יכול לקחת כמה דקות']];   // (the last: index.html's own line, said by the game's code before its Hebrew has come)
const isHe = () => { try { return !window.LBA_EN_ONLY && JSON.parse(localStorage.getItem('sunshard_settings_v1') || '{}').lang === 'he'; } catch { return false; } };
const inHe = (s) => { if (HE[s]) return HE[s]; for (const [r, h] of HE_IN) if (r.test(s)) return s.replace(r, h); return s; };

// ---- the name in lettering of its own (our drawing, no font): flared strokes, 100 units high; Twinsun's two suns rise in the
// fork of the W and of the ayin. A stroke: its centre line, its width at the start, the middle and the end
const lettering = () => {
  const M = 10.2, F = 15, L = (x0, y0, x1, y1, a = F, m = M, b = F) => ({ c: [[x0, y0], [x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3], [x0 + ((x1 - x0) * 2) / 3, y0 + ((y1 - y0) * 2) / 3], [x1, y1]], w: [a, m, b] }), C = (pts, a = F, m = M, b = F) => ({ c: pts, w: [a, m, b] });
  const G = {
    T: { w: 74, s: [L(0, 6, 74, 6, 13, 9, 13), L(37, 6, 37, 100, 9, M, F)] }, H: { w: 72, s: [L(8, 0, 8, 100), L(64, 0, 64, 100), L(8, 58, 64, 58, 8, 8, 8)] },
    E: { w: 56, s: [L(8, 0, 8, 100, 12, M, 12), L(6, 5.5, 54, 5.5, 9, 9, 13), L(8, 58, 46, 58, 8, 8, 12), L(6, 94.5, 56, 94.5, 9, 9, 13)] }, A: { w: 86, s: [L(43, -2, 4, 100, 9, M, F), L(43, -2, 82, 100, 9, M + 1.4, F), L(18, 70, 68, 70, 8, 8, 8)] },
    W: { w: 132, s: [L(5, 0, 37, 101, F, M + 1.4, 8), L(37, 101, 66, 34, 8, M, 8), L(66, 34, 95, 101, 8, M + 1.4, 8), L(95, 101, 127, 0, 8, M, F)], suns: [[66, 8, 12.5], [88.5, 21, 6.6]] },
    K: { w: 72, s: [L(8, 0, 8, 100), C([[66, 0], [50, 26], [34, 46], [10, 58]], F, M, 8), C([[27, 48], [42, 58], [54, 80], [68, 100]], 8, M + 1.4, F)] }, N: { w: 78, s: [L(8, 0, 8, 100), L(8, 0, 70, 100, 10, M + 1.4, 10), L(70, 0, 70, 100)] }, I: { w: 16, s: [L(8, 0, 8, 100)] },
    G: { w: 90, s: [C([[82, 16], [70, 0], [54, -1], [48, -1], [20, -1], [6, 22], [6, 50], [6, 80], [24, 101], [50, 101], [64, 101], [76, 95], [82, 88]], F, M + 1, 9), L(82, 58, 82, 92, 9, M, 9), L(54, 58, 86, 58, 12, 8, 9)] },
    'ה': { w: 72, s: [C([[1, 7], [20, 7], [40, 6], [48, 7.5], [61, 9.5], [65, 20], [65, 38], [65, 60], [65, 80], [64, 100]], F, M + 1, F), L(13.5, 40, 12.5, 100, 11, M, F)] },
    'ת': { w: 82, s: [C([[9, 7], [30, 7], [48, 6], [57, 7.5], [71, 9.5], [75, 20], [75, 38], [75, 60], [75, 80], [74, 100]], F, M + 1, F), C([[25, 8], [25, 34], [25, 52], [24, 70], [23, 88], [16, 95], [0, 95]], 9, M, F)] },
    'ע': { w: 84, s: [C([[76, 0], [79, 40], [72, 72], [48, 88], [36, 96], [20, 104], [2, 110]], F, M + 1, F), C([[9, 0], [12, 34], [24, 62], [45, 88]], F, M, 8)], suns: [[43, 20, 13], [57, 45, 6.8]] },
    'ו': { w: 30, s: [C([[2, 7], [10, 7], [20, 4], [22, 16], [23, 36], [23, 70], [22, 100]], 14, M + 0.6, F)] }, 'ר': { w: 66, s: [C([[2, 7], [20, 7], [34, 6], [42, 8], [56, 11], [59, 24], [59, 42], [59, 62], [59, 82], [58, 100]], 14, M + 1.2, F)] },
  }, KERN = { AW: -26, WA: -26, AK: -5, KE: -4, 'רר': 4, 'וע': -5, 'עת': -4 };
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
  const outline = ({ c, w }, ox, oy, k) => { const P = [], n = (c.length - 1) / 3; for (let i = 0; i < n; i++) for (let j = i ? 1 : 0; j <= 14; j++) P.push(bez(c.slice(i * 3, i * 3 + 4), j / 14)); const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = S[S.length - 1], A = [], B = [];
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, s = S[i], e0 = Math.max(0, 1 - s / 30), e1 = Math.max(0, 1 - (T - s) / 30), h = (w[1] + (w[0] - w[1]) * e0 * e0 + (w[2] - w[1]) * e1 * e1) / 2; A.push([p[0] + nx * h, p[1] + ny * h]); B.push([p[0] - nx * h, p[1] - ny * h]); });
    const f = (q) => `${(q[0] * k + ox).toFixed(1)} ${(q[1] * k + oy).toFixed(1)}`; return 'M' + A.map(f).join('L') + 'L' + B.reverse().map(f).join('L') + 'Z'; };
  const row = (txt, x, y, k, rtl, gap = 17) => { const d = [], suns = [], list = rtl ? [...txt].reverse() : [...txt]; let W = 0; list.forEach((c, i) => { const g = G[c], o = x + W * k; for (const s of g.s) d.push(outline(s, o, y, k)); for (const [a, b, r] of g.suns || []) suns.push([o + a * k, y + b * k, r * k]); W += g.w + gap + (KERN[c + list[i + 1]] || 0); }); return { d, suns, w: (W - gap) * k }; };
  return (he) => { if (he) { const r = row('ההתעוררות', 0, 0, 1, true, 15); return { ...r, h: 112 }; } const big = row('AWAKENING', 0, 62, 1, false), the = row('THE', 6, 0, 0.36, false, 26); return { d: [...the.d, ...big.d], suns: big.suns, w: big.w, h: 164 }; };
};
let letters = null;
function nameSvg(he) { const w = (letters ||= lettering())(he), p = 16; return `<svg class="g24-name" viewBox="${-p} ${-p} ${(w.w + 2 * p).toFixed(0)} ${w.h + 2 * p}" role="img" aria-label="${he ? 'ההתעוררות' : 'The Awakening'}"><g>${w.d.map((d) => `<path d="${d}"/>`).join('')}</g>${w.suns.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`).join('')}</svg>`; }

// the islands' ground (tools/bake-globe2412.mjs): a sea run or a land run after another, one byte a height
function unpack(j) {
  const out = {}; for (const [id, d] of Object.entries(j.places)) { const b = atob(d.h), n1 = d.n + 1, H = new Float32Array(n1 * n1); let k = 0, i = 0; while (i < b.length) { const sea = b.charCodeAt(i) | (b.charCodeAt(i + 1) << 8), land = b.charCodeAt(i + 2) | (b.charCodeAt(i + 3) << 8); i += 4; H.fill(-1, k, k + sea); k += sea; let v = 0; for (let q = 0; q < land; q++) { v = (v + b.charCodeAt(i++)) & 255; H[k++] = 0.4 + (v / 255) * d.top; } } H.fill(-1, k); out[id] = { n: d.n, s: d.s, top: d.top, H }; } return out;
}

// nothing of the star map: the loading screen and the title as before (?title2412=old)
const asBefore = () => { document.querySelector('#g24')?.remove(); document.documentElement.classList.remove('t2412', 'g24-phone', 'g24-tall'); window.__globe2412 = null; };
const start = () => {
  const root = document.documentElement, $ = (s) => document.querySelector(s), box = $('#loading'); if (!box) return null;
  root.classList.add('t2412');
  const still = matchMedia('(prefers-reduced-motion: reduce)'), lay = document.createElement('div'); lay.id = 'g24'; lay.innerHTML = '<canvas class="g24-sky" aria-hidden="true"></canvas><canvas class="g24-map" aria-hidden="true"></canvas><i class="g24-tail"></i><i class="g24-run"><b></b></i><i class="g24-head"><b></b></i><canvas class="g24-num" aria-hidden="true"></canvas><div class="g24-col"><div class="g24-n"></div><p class="g24-step"></p><div class="g24-mea">MEA Studio</div></div>'; box.insertBefore(lay, box.firstChild);
  const cvs = () => ({ sky: lay.querySelector('.g24-sky'), map: lay.querySelector('.g24-map'), num: lay.querySelector('.g24-num') }), [tail, run, head] = ['tail', 'run', 'head'].map((c) => lay.querySelector('.g24-' + c)); let he = null; const nameEl = lay.querySelector('.g24-n'), stepEl = lay.querySelector('.g24-step');
  const lang = () => { const h = isHe(); if (h === he) return; he = h; lay.classList.toggle('he', he); nameEl.innerHTML = nameSvg(he); };
  lang();
  // the painter: a worker, or this page's own frames
  let post = null, worker = null; const last = {};
  const tell = (m) => { for (const k in m) if (k !== 'bar' && k !== 'reset') last[k] = k === 'data' ? { ...last.data, ...m.data } : m[k]; post?.(m); };
  // it can't be drawn: the loading goes on without it. Before the title is made both screens are as before, later the name and the step stay
  let gone = false; const give = (e) => { if (gone) return; gone = true; console.warn('the loading globe is left out', e?.message || e); worker?.terminate(); worker = post = null; if (!window.__globe2412?.titled) return asBefore(); for (const x of [...Object.values(cvs()), tail, run, head]) x?.remove(); };
  const here = () => { const P = new CORE.Picture(cvs(), PLACES, BALL, VIEWS); post = (m) => CORE.guard(P, () => P.tell(m, performance.now()), give); let at = 0; const loop = () => { if (gone) return; const t = performance.now(); if (t - at > 28 && CORE.guard(P, () => P.due(t), give)) { at = t; CORE.guard(P, () => P.go(t), give); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); post({ ...last, ...(barNow ? { bar: barNow } : {}) }); };
  let barNow = null;
  try {
    if (/[?&]g24page\b/.test(Q) || typeof Worker !== 'function' || !cvs().sky.transferControlToOffscreen) throw 0;
    const src = `const C = (${core})(); let P = null; const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(f, 16);
      const gone = (e) => { P = null; postMessage('bad ' + (e && e.message || e)); }, safe = (f) => P && C.guard(P, f, gone);
      const loop = () => { setTimeout(loop, 28); if (safe(() => P.due(performance.now()))) raf(() => safe(() => P.go(performance.now()))); };
      onmessage = (e) => { const m = e.data; if (m.canvas) { P = new C.Picture(m.canvas, m.places, m.ball, m.views); if (m.font) try { const f = new FontFace('Rubik', 'url(' + m.font + ')', { weight: '300 900' }); f.load().then(() => { self.fonts.add(f); P.dirty = 1; }, () => {}); } catch {} loop(); postMessage('up'); } safe(() => P.tell(m, performance.now())); };`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    const off = {}; for (const [k, c] of Object.entries(cvs())) off[k] = c.transferControlToOffscreen(); worker.postMessage({ canvas: off, places: PLACES, ball: BALL, views: VIEWS, font: new URL('assets/fonts/rubik-latin.woff2', location.href).href }, Object.values(off)); post = (m) => worker.postMessage(m);
    let up = false; worker.onmessage = (e) => { up = true; if (/^bad/.test(e.data)) give(e.data); }; worker.onerror = (e) => { console.warn('the loading globe on the page itself', e.message || e); if (up) return; worker.terminate(); worker = null; for (const c of Object.values(cvs())) { const n = document.createElement('canvas'); n.className = c.className; n.style.cssText = c.style.cssText; c.replaceWith(n); } try { here(); } catch (x) { give(x); } };
  } catch { here(); }
  const size = () => { if (gone) return; const W = innerWidth, H = innerHeight, now = [W, H, devicePixelRatio].join(); if (now === sized) return base(); sized = now; const L = CORE.layout(W, H), s = root.style;   // (the same window: nothing set anew, a load begins with this)
    for (const [k, v] of [['u', L.u], ['right', L.right + 'px'], ['wide', L.wide + 'px'], ['top', L.top + 'px']]) s.setProperty('--g24-' + k, v); root.classList.toggle('g24-phone', L.phone); root.classList.toggle('g24-tall', L.tall); const pr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.1e6 / (W * H))), C = cvs(), p = CORE.part(L, pr), px = (e, o) => { for (const k in o) e.style[k] = o[k] + 'px'; }; tell({ size: [W, H, pr] });   // (never more dots than a 1080p screen's: the lines are drawn by the processor)
    px(C.map, { left: p[0] / pr, top: p[1] / pr, width: p[2] / pr, height: p[3] / pr }); px(C.num, { left: W - L.right - (CORE.NUM[0] - 2) * L.u, width: CORE.NUM[0] * L.u, height: CORE.NUM[1] * L.u }); unit = L.u;
    const { k, R } = CORE.ring(L), z = Math.max(0.8, k), S = 16 * z, d = 2.4 * z; for (const e of [tail, run, head]) px(e, { left: L.cx, top: L.cy }); px(head.firstChild, { left: -S, top: -R - 5 * k - S, width: 2 * S, height: 2 * S }); px(run.firstChild, { left: -d, top: -R - 5 * k - d, width: 2 * d, height: 2 * d });
    { let m = ''; for (let j = 0; j < 16; j++) { const a = (-j / 72) * 6.28318, s = Math.sin(a), c = -Math.cos(a), l = 7 * k, o = R + 8 * k; m += `<path d="M${(o + s * R).toFixed(1)} ${(o + c * R).toFixed(1)}L${(o + s * (R + l)).toFixed(1)} ${(o + c * (R + l)).toFixed(1)}" opacity="${(1 - j / 16).toFixed(2)}"/>`; } const o = (R + 8 * k).toFixed(1); tail.innerHTML = `<svg style="position:absolute;left:-${o}px;top:-${o}px" width="${(R + 8 * k + 4).toFixed(1)}" height="${o}" fill="none" stroke="#7fe6ff" stroke-width="${(2.6 * z).toFixed(2)}">${m}</svg>`; }
    base(); }; let unit = 1, sized = '';
  // (the percentage is drawn with the picture, so it counts on while the page is busy; it stands on the step's first line)
  const base = () => { if (gone) return; const r = stepEl.getBoundingClientRect(); if (r.height) lay.querySelector('.g24-num').style.top = r.top + parseFloat(getComputedStyle(stepEl).lineHeight || 24) * 0.78 - CORE.NUM[2] * unit + 'px'; };
  let asked = 0; const sizeSoon = () => { cancelAnimationFrame(asked); asked = requestAnimationFrame(size); };
  addEventListener('resize', sizeSoon); document.fonts?.ready?.then(base, () => {});
  still.addEventListener?.('change', () => tell({ still: still.matches })); tell({ still: still.matches }); size();
  // where: the save Continue would load, until somebody says otherwise (src/game/title2412.js: the one that is loaded, a journey's end)
  const api = { CORE, PLACES, VIEWS, BALL, reached, placeOf, newestSave, nameSvg, data: null, el: lay, now: null, where(at, seen, turn = true, from = null) { api.now = { at, seen: [...seen] }; tell({ where: { at, seen: [...seen], turn, from } }); }, save(s, turn) { const w = reached(s); api.where(w.at, w.seen, turn); return w; }, he: () => he };
  api.data = fetch('assets/globe2412.json').then((r) => { if (!r.ok) throw new Error('globe2412.json ' + r.status); return r.json(); }).then(unpack).then((d) => { api.heights = d; tell({ data: d }); return d; }).catch((e) => { console.warn('the islands of the loading globe did not come', e); return null; });
  api.where('citadel', ['citadel'], false);
  // (a start: Citadel, then the ball turns to where the save stands, once the logo has gone. After a reload it is the save
  //  the game says it goes to (main.js BOOT_KEY, BOOT_SLOT_KEY); a new game's is Citadel's)
  const ses = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, read = (k) => { try { const s = JSON.parse(localStorage.getItem(k)); return s?.hero ? s : null; } catch { return null; } }; api.boot = ses('lba3_boot');
  const goal = api.boot === 'new' ? null : api.boot === 'slot' ? read(ses('lba3_boot_slot')) : api.boot === 'continue' ? read('lba3_save_v1') : newestSave();
  if (goal && PLACES[placeOf(goal.room)][0] !== TWIN) api.save(goal, false);   // (another world: its ball from the start)
  const turn = () => { if (goal && !turned) { turned = true; setTimeout(() => { if (!api.later) api.save(goal, true); }, still.matches ? 0 : 500); } }; let turned = false;
  // the lights on the ring: the one at the head of the load, one that goes round along the lit marks every five seconds (something
  // moves even while a step takes long), and with no steps to count one that goes round with a tail. Moved by the browser itself
  let P0 = { from: 0, to: 0, at: 0, ms: 1 }, moving = []; const turned360 = (q) => `rotate(${(q * 360).toFixed(2)}deg)`;
  const lights = (off) => {
    for (const a of moving) a.cancel(); moving = []; if (off || gone || !head.animate) return; const go = (e, k, o) => moving.push(e.animate(k, o)), round = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], now = performance.now();
    if (lay.classList.contains('wait')) { if (!still.matches) { go(head, round, { duration: 2400, iterations: Infinity }); go(tail, round, { duration: 2400, iterations: Infinity, easing: 'steps(72)' }); } return; }
    const at = CORE.eased(P0, now), left = Math.max(1, P0.at + P0.ms - now), K = []; for (let i = 0; i <= 12; i++) K.push({ transform: turned360(CORE.eased(P0, now + (left * i) / 12)) }); go(head, K, { duration: left, fill: 'forwards' });
    const far = P0.ms < 2000 ? P0.to : at; if (!still.matches && far > 0.02) { go(run, [{ transform: 'rotate(0deg)' }, { transform: turned360(far) }], { duration: 5000, iterations: Infinity }); moving.at(-1).currentTime = now % 5000; } lay.classList.toggle('few', far <= 0.02);
  };
  still.addEventListener?.('change', () => lights());
  // what the game says: its bar and its step
  const fill = $('#load-fill'), step = $('#loading-step'), bar = () => { const t = /scaleX\(([\d.]+)/.exec(fill.style.transform); if (!t) return; const v = +t[1], ms = fill.style.transition === 'none' ? 0 : parseFloat(/([\d.]+)m?s/.exec(fill.style.transition)?.[1] || 0) * (/\dms/.test(fill.style.transition) ? 1 : 1000); barNow = [v, ms]; lay.classList.toggle('wait', !!api.later && v <= 0.031); lay.classList.toggle('one', v < 0.095); const now = performance.now(); P0 = ms ? { from: Math.min(v, CORE.eased(P0, now)), to: v, at: now, ms } : { from: v, to: v, at: now, ms: 1 }; lights(); if (!ms) { post?.({ reset: v }); return; } post?.({ bar: [v, ms] }); };
  const say = () => { lang(); const s = step.textContent; stepEl.textContent = he ? inHe(s) : s; base(); if ((step.style.display === 'none') !== halt) { halt = !halt; lay.classList.toggle('halt', halt); tell({ bare: halt }); } }; let halt = false;   // (halt: the start has failed: its message and Retry stand alone, no step and no count)
  if (fill) { new MutationObserver(bar).observe(fill, { attributes: true, attributeFilter: ['style'] }); bar(); }
  if (step) { new MutationObserver(say).observe(step, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true }); say(); }
  // on screen, or not: not drawn while nobody sees it. From the loading screen to the title the lines clear off the solid globe
  if (box.classList.contains('art')) turn(); let shown = !box.classList.contains('hidden'); const seen = () => { if (gone) return; if (box.classList.contains('art')) turn(); const now = !box.classList.contains('hidden'); if (now === shown) return; shown = now; if (now) { lay.classList.remove('out'); if (lay.parentNode !== box) box.insertBefore(lay, box.firstChild); api.later = true; bar(); tell({ on: true, bare: false, full: true }); sizeSoon(); }
    else if ($('#title:not(.hidden)')) { document.body.appendChild(lay); lay.classList.add('out'); tell({ bare: true }); setTimeout(() => { if (shown || lay.parentNode !== document.body) return; box.insertBefore(lay, box.firstChild); lay.classList.remove('out'); tell({ on: false }); lights(true); }, still.matches ? 60 : 900); } else { tell({ on: false }); lights(true); } };
  new MutationObserver(seen).observe(box, { attributes: true, attributeFilter: ['class'] });
  return gone ? null : api;
};
let globe = null; if (!OLD && typeof document !== 'undefined') try { globe = start(); } catch (e) { console.warn('the loading globe is left out', e); asBefore(); }
if (typeof window !== 'undefined') window.__globe2412 = globe;
