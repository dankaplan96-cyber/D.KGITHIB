// TITLE-2412 (registry row 509; the owner, 24.12: "2, the star map"): the title screen as Twinsun's star map. The ball of
// the loading screen (src/boot/globe2412.js: the same place, size and turn), here solid: the islands the newest save has
// reached stand on it as light, their ground and houses the game's own; the others are dotted rings without a name.
//   - The town behind the title is not drawn once nothing needs it: the first start measures this computer on it
//     (engine/autoapply.js), and a change in Settings makes its programs on it; otherwise the title is these few draws.
//   - Everything of it is made under the loading screen (prepare), and given back when play starts.
//   - The menu is the game's own (main.js showScreen, menuNav); Credits is a page of its own with the small print, whole.
// `?title2412=old`: both screens as before (nothing here runs).
import * as THREE from 'three';
import { t, getLang } from './i18n.js';
import './text/title2412.js';

const COL = { // dark side, lit side, rim, lines, glow round the ball (as shown, not linear)
  twinsun: [[0.012, 0.05, 0.085], [0.03, 0.16, 0.23], [0.16, 0.62, 0.78], [0.25, 0.78, 0.95], [0.2, 0.75, 0.95]],
  zeelich: [[0.045, 0.022, 0.065], [0.19, 0.09, 0.24], [0.7, 0.42, 0.8], [0.78, 0.5, 0.9], [0.66, 0.36, 0.82]],
  ballastra: [[0.045, 0.04, 0.018], [0.2, 0.17, 0.075], [0.78, 0.66, 0.34], [0.86, 0.76, 0.42], [0.75, 0.6, 0.28]],
};
const VERT = 'varying vec3 n; varying vec3 v; varying vec3 o; void main(){ o = position; n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }';
const STILL = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const WARM_MS = 3000, MOST_PX = 2048 * 1152;   // (the picture's own buffer, four samples a pixel: no larger than this)

export class Title2412 {
  constructor(game) { this.G = game; this.B = window.__globe2412; this.time = 0; this.towns = 0; this.open = false; this.keepTill = 0; this.sig = ''; this.sigT = 0; if (this.B) this.page(); }

  // ---- the page: the name, the menu's look (css/title2412.css), the Credits page
  page() {
    this.B.titled = true;
    const T = document.querySelector('#title'), menu = T.querySelector('.menu'), quit = menu.querySelector('[data-act="exitapp"]'), key = (tag, k, cls = '') => { const e = document.createElement(tag); e.dataset.i18n = k; e.textContent = t(k); if (cls) e.className = cls; return e; };
    const name = document.createElement('div'); name.className = 'g24-n'; T.insertBefore(name, T.firstChild); this.name = name;
    const c = key('button', 't24_credits', 'g24-small'); c.dataset.act = 'credits'; menu.insertBefore(c, quit);
    T.appendChild(key('div', 't24_fan', 'g24-fan'));
    const P = document.createElement('div'); P.id = 'credits'; P.className = 'screen hidden'; P.append(key('h1', 't24_credits'), key('p', 'title_sub', 'g24-sub'));
    for (const d of T.querySelectorAll('.disclaimer')) P.append(d);
    const mea = document.createElement('div'); mea.className = 'g24-studio'; const logo = document.querySelector('#mea .logo')?.cloneNode(true); if (logo) { logo.removeAttribute('class'); logo.setAttribute('class', 'g24-logo'); const g = logo.querySelector('linearGradient'); if (g) g.id = 'g24g'; mea.append(logo); } mea.append(Object.assign(document.createElement('div'), { textContent: 'MEA Studio' })); P.append(mea);
    const m = document.createElement('div'); m.className = 'menu'; const b = key('button', 'back'); b.dataset.act = 'back'; m.append(b); P.append(m); T.after(P);
    this.words();
  }
  words() { const l = getLang(); if (l === this._lang) return; this._lang = l; this.name.innerHTML = this.B.nameSvg(l === 'he'); document.querySelector('#title').classList.toggle('he', l === 'he'); document.querySelector('#credits').classList.toggle('he', l === 'he'); }

  // ---- the picture
  // (in two parts, both under the loading screen: `early`, the scene and its programs, asked for with nobody waiting, so that the
  //  driver makes them beside the rest of the loading; `prepare`, the first draw. A part a frame: `rest` lets it paint between.
  //  A start that goes straight into play has no title: skipped)
  early(rest) { if (this.B && !(this.B.boot && this.B.boot !== 'title')) this.make(rest).catch(() => { /* prepare says it */ }); }
  make(rest) { return (this.made ||= this.build(rest)); }
  async prepare(rest) {
    if (rest && this.B?.boot && this.B.boot !== 'title') return;
    if (!this.B || this.making) return; this.making = true; await this.make(rest);
    await rest?.(); this.draw(0); this.refused(); this.ready = true;   // (its first draws)
  }
  async build(rest) {
    await Promise.race([this.B.data, new Promise((r) => setTimeout(r, 4000))]);   // (the islands did not come: each a dotted ring)
    const M = this.B, H = M.heights || {}, w = M.reached(M.newestSave()), C = this.B.CORE, ball = M.PLACES[w.at][0]; this.at = w.at; this.ballId = ball; this.lit = w.seen.has('hamalayi');
    const S = (this.S = new THREE.Scene()), pal = COL[ball], raw = (o) => new THREE.ShaderMaterial({ toneMapped: false, ...o }), uSun = { value: new THREE.Vector3(-0.75, 0.42, 0.5).normalize() }, col = (c) => ({ value: new THREE.Vector3(...c) });
    const lean = new THREE.Group(), globe = (this.globe = new THREE.Group()); S.add(lean); lean.add(globe); this.lean = lean;
    // the ball, its lines drawn in its own shader (every 15°, as thick as half a pixel or so at any size)
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.996, 96, 64), raw({ transparent: true, uniforms: { uSun, a: col(pal[0]), b: col(pal[1]), c: col(pal[2]), l: col(pal[3]), k0: { value: ball === 'zeelich' ? 0.5 : 0.93 } }, vertexShader: VERT, fragmentShader: `varying vec3 n; varying vec3 v; varying vec3 o; uniform vec3 uSun, a, b, c, l; uniform float k0;
      void main(){ vec3 N = normalize(n), q = normalize(o); float k = dot(N, v), f = 1. - max(k, 0.), s = max(dot(N, uSun), 0.); vec3 z = mix(a, b, s) + c*pow(f, 3.2)*(.35 + .9*s);
        float st = .2617994, la = asin(clamp(q.y, -1., 1.)), lo = atan(q.x, q.z), wa = fwidth(la), dl = fwidth(lo), wo = dl > 1. ? 1. : dl, d1 = abs(fract(la/st + .5) - .5)*st/max(wa, 1e-5), d2 = abs(fract(lo/st + .5) - .5)*st/max(wo, 1e-5);
        float g = max((1. - smoothstep(.2, 1., d1))*step(abs(la), 1.4), (1. - smoothstep(.2, 1., d2))*step(abs(la), 1.309 + wa));
        z += l*mix(0., .34, smoothstep(-.02, .45, k))*(.55 + .75*s)*g; gl_FragColor = vec4(z, k0); }` })); globe.add(body);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 48), raw({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { uSun, c: col(pal[4]) }, vertexShader: VERT, fragmentShader: 'varying vec3 n; varying vec3 v; uniform vec3 uSun, c; void main(){ float f = max(dot(-n,v),0.); float s = .4+.6*max(dot(n,uSun),0.); gl_FragColor = vec4(c*pow(f,2.6)*1.5*s, 1.); }' })); S.add(halo);
    // the islands reached; the others a dotted ring, the same for each
    const pts = (list, r, sz, a) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); return new THREE.Points(g, raw({ transparent: true, depthWrite: false, uniforms: { c: col(r), px: { value: sz }, a: { value: a }, u: (this.uPx ||= { value: 1 }) }, vertexShader: 'uniform float px, u; void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = px*u; }', fragmentShader: 'uniform vec3 c; uniform float a; void main(){ gl_FragColor = vec4(c, a*(1. - smoothstep(.32, .5, length(gl_PointCoord - .5)))); }' })); };
    const dir = (la, lo) => new THREE.Vector3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo));
    this.tris = 0;
    // Zeelich is a ball of cloud with its lower islands under it: the cloud lets them through, and has its own ground below
    if (ball === 'zeelich') {
      const under = new THREE.Mesh(new THREE.SphereGeometry(0.8, 64, 48), raw({ uniforms: { uSun }, vertexShader: VERT, fragmentShader: 'varying vec3 n; varying vec3 v; varying vec3 o; uniform vec3 uSun; void main(){ float k = max(dot(n,v),0.), s = max(dot(n,uSun),0.); vec3 q = o*11.; float w = sin(q.x + 1.7*sin(q.y*.8 + q.z*.5))*sin(q.y*.9 + 1.4*sin(q.z*.7))*sin(q.z*1.1 + 1.6*sin(q.x*.6)); vec3 c = mix(vec3(.24,.05,.06), vec3(.86,.30,.12), smoothstep(-.05, .75, w)); gl_FragColor = vec4(mix(vec3(.09,.04,.12), c*(.55 + .5*s), smoothstep(.0, .85, k)), 1.); }' })); globe.add(under);
      const p = [], ix = [], ca = [0.3, 0.2, 0.33], R = [[0.79, 1.5], [0.85, 1.05], [0.92, 0.8], [0.998, 0.72]]; let q = 0;   // (spires of rock, from the ground to the islands over the cloud)
      for (const [id, [pl, la0, lo0, span, , low]] of Object.entries(M.PLACES)) { if (pl !== ball || low || !w.seen.has(id)) continue; const [la, lo] = C.llOf(la0, lo0), up = dir(la, lo), ea = new THREE.Vector3(Math.cos(lo), 0, -Math.sin(lo)), no = up.clone().cross(ea), n = 14, b0 = p.length / 3; q++;
        R.forEach(([r, w0], j) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, m = span * 0.24 * w0 * (1 + 0.22 * Math.sin(i * 2.7 + q * 1.3) + 0.12 * Math.sin(i * 5.1 + j * 2 + q)), v = up.clone().multiplyScalar(r).addScaledVector(ea, Math.cos(a) * m).addScaledVector(no, Math.sin(a) * m); p.push(v.x, v.y, v.z); if (j) { const A = b0 + (j - 1) * n + i, B = b0 + (j - 1) * n + ((i + 1) % n); ix.push(A, B, A + n, B, B + n, A + n); } } }); }
      if (ix.length) { let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); globe.add(new THREE.Mesh(g, raw({ side: THREE.DoubleSide, uniforms: { uSun, a: col(ca) }, vertexShader: VERT, fragmentShader: 'varying vec3 n; varying vec3 v; varying vec3 o; uniform vec3 uSun, a; void main(){ vec3 N = normalize(n); if (dot(N,v)<0.) N = -N; gl_FragColor = vec4(a*(.35 + .9*max(dot(N,uSun),0.) + .25*max(dot(N,v),0.)) + vec3(.3,.08,.04)*smoothstep(.93,.79,length(o)), 1.); }' }))); }
    }
    if (ball === 'twinsun') { await rest?.(); globe.add(this.island(C.belt(), M.PLACES.hamalayi, w.seen.has('hamalayi') ? '#eef4ff' : '#9dbccd', uSun, raw)); }   // (the Hamalayi, round the whole equator)
    if (ball === 'ballastra') { const L = ['bl_gardens', 'bl_arches', 'ballastra'].map((id) => dir(...C.llOf(M.PLACES[id][1], M.PLACES[id][2]))), p = []; for (let q = 0; q < 2; q++) if (w.seen.has('bl_arches')) for (let i = 0; i <= 26; i++) { const v = L[q].clone().lerp(L[q + 1], i / 26).normalize().multiplyScalar(1.004); p.push(v.x, v.y, v.z); } if (p.length) globe.add(pts(p, [0.45, 0.85, 0.9], 3, 0.9)); }   // (its canal)
    for (const [id, P] of Object.entries(M.PLACES)) {
      const [pl, x, y, , tint, low = 1] = P; if (pl !== ball || (id === 'hamalayi' && w.seen.has(id))) continue; const [la, lo] = C.llOf(x, y), d = id === 'hamalayi' ? null : H[id];
      if (!w.seen.has(id) || !d) { globe.add(pts([...C.hint(la, lo, 0.13, id === 'hamalayi' ? 1.09 : low)], [0.373, 0.714, 0.8], 2.4, 0.85)); continue; }
      await rest?.(); globe.add(this.island(d, P, tint, uSun, raw));
    }
    // the other world, once it has been reached: a small ball far off, and a dotted way to it
    const far = ball === 'twinsun' ? (w.seen.has('zeelich') || [...w.seen].some((id) => M.PLACES[id][0] === 'zeelich') ? 'zeelich' : null) : 'twinsun';
    if (far) {
      const c = far === 'zeelich' ? [[0.05, 0.03, 0.08], [0.5, 0.3, 0.55], [0.75, 0.45, 0.85]] : [[0.02, 0.06, 0.09], [0.2, 0.5, 0.62], [0.3, 0.75, 0.9]], z = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32), raw({ uniforms: { uSun, a: col(c[0]), b: col(c[1]), c: col(c[2]) }, vertexShader: VERT, fragmentShader: 'varying vec3 n; varying vec3 v; varying vec3 o; uniform vec3 uSun, a, b, c; void main(){ float f = 1.-max(dot(n,v),0.), s = max(dot(n,uSun),0.), y = o.y/.17, w = fwidth(y), l = 1.-smoothstep(.3*w, 1.1*w, abs(fract(y*3.2+.5)-.5)/3.2); gl_FragColor = vec4(mix(a, b, s) + c*pow(f,3.)*(.3+s) + c*l*.16*(.4+s), 1.); }' }));
      z.position.set(1.62, -1.02, -1.4); z.rotation.z = -0.3; S.add(z); const A = new THREE.Vector3(0.98, -0.42, 0.1), B = new THREE.Vector3(1.47, -0.93, -1.35), Q = new THREE.Vector3(1.5, -0.5, -0.4), way = []; for (let i = 0; i <= 22; i++) { const k = i / 22, u = 1 - k; way.push(A.x * u * u + Q.x * 2 * u * k + B.x * k * k, A.y * u * u + Q.y * 2 * u * k + B.y * k * k, A.z * u * u + Q.z * 2 * u * k + B.z * k * k); } S.add(pts(way, far === 'zeelich' ? [0.79, 0.65, 0.91] : [0.6, 0.86, 0.95], 1.9, 0.55));
    }
    // the stars, and Twinsun's two suns
    { const p = [], c = []; let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, g = (x) => Math.pow(x, 0.4545); for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, z = rnd() * 2 - 1, r = Math.sqrt(1 - z * z); p.push(r * Math.cos(a) * 60, z * 60, r * Math.sin(a) * 60); const k = 0.18 + 0.82 * Math.pow(rnd(), 5), w = rnd(); c.push(g(k * (0.8 + 0.2 * w)), g(k * 0.92), g(Math.min(1, k * (1 - 0.15 * w)))); }
      const s = pts(p, [1, 1, 1], 1.5, 1); s.geometry.setAttribute('c0', new THREE.Float32BufferAttribute(c, 3)); s.material.vertexShader = 'attribute vec3 c0; varying vec3 k; uniform float px, u; void main(){ k = c0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = px*u; }'; s.material.fragmentShader = 'varying vec3 k; void main(){ gl_FragColor = vec4(k*(1. - smoothstep(.25, .5, length(gl_PointCoord - .5))), 1.); }'; s.material.blending = THREE.AdditiveBlending; s.frustumCulled = false; S.add(s);
      for (const [x, y, z, r, a, b, m] of [[-1.72, 1.02, -3, 2.3, [1, 0.965, 0.87], [1, 0.77, 0.43], 0.4], [-1.66, -0.62, -3, 1.05, [1, 0.886, 0.808], [1, 0.55, 0.39], 0.42]]) { const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), raw({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: col(a), b: col(b), m: { value: m } }, vertexShader: 'varying vec2 q; void main(){ q = uv - .5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform vec3 a, b; uniform float m; void main(){ float r = length(q)*2., k = smoothstep(.12, .17, r); float h = r < .45 ? mix(m, .10, clamp((r - .17)/.28, 0., 1.)) : mix(.10, 0., clamp((r - .45)/.55, 0., 1.)); gl_FragColor = vec4(mix(a, b*h, k), 1.); }' })); sun.position.set(x, y, z); sun.scale.setScalar(r); S.add(sun); } }
    this.C = new THREE.PerspectiveCamera(18.6, 16 / 9, 0.1, 200); this.C.position.set(0, 0, C.D);
    this.view = C.viewOf(w.at, M.PLACES, M.VIEWS);
    this.Q = new THREE.Scene(); this.Qm = raw({ depthTest: false, depthWrite: false, uniforms: { m: { value: null } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 q; uniform sampler2D m; void main(){ gl_FragColor = vec4(texture2D(m, q).rgb, 1.); }' }); const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.Qm); quad.frustumCulled = false; this.Q.add(quad);
    const R = this.G.renderer.renderer, was = R.getRenderTarget(); try { R.setRenderTarget(this.buffer()); R.compile(this.S, this.C); R.setRenderTarget(null); R.compile(this.Q, this.C); } finally { R.setRenderTarget(was); }   // (asked for, not waited for)
  }
  // a shader the driver refuses is no error in three.js, only a black picture: made one here
  refused() { const R = this.G.renderer.renderer, gl = R.getContext(), L = new Set(); if (gl.isContextLost()) return; for (const S of [this.S, this.Q]) S.traverse((o) => { const p = o.material && R.properties.get(o.material).currentProgram?.program; if (p) L.add(p); }); for (const p of L) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('a shader refused: ' + (gl.getProgramInfoLog(p) || '').slice(0, 200)); }
  // an error in the globe never stops the start or the title: it is given back, and the menu stands over the town as it did before
  fail(e) { console.warn('the title without its globe', e?.message || e); this.failed = this.making = true; this.end(); if (this.B) document.documentElement.classList.add('g24-town'); }
  paint(dt) { try { this.draw(dt); } catch (e) { this.fail(e); } }
  // an island: its ground raised out of the ball, its height lines and its coast drawn in the shader
  island(d, place, tint, uSun, raw) {
    const C = this.B.CORE, N = d.n, M = d.m || N, n1 = N + 1, H = d.H, on = C.lay(d, place), id = new Int32Array(n1 * (M + 1)).fill(-1), pos = [], hh = [], ix = [], land = (i, j) => i >= 0 && j >= 0 && i <= N && j <= M && H[j * n1 + i] > 0;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
      let near = false; for (let b = -1; b <= 1 && !near; b++) for (let a = -1; a <= 1; a++) if (land(i + a, j + b)) { near = true; break; } if (!near) continue;
      const h = Math.max(0, H[j * n1 + i]); id[j * n1 + i] = hh.length; hh.push(d.belt ? H[j * n1 + i] : h); on(i, j, h, pos);
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * n1 + i, a = id[k], b = id[k + 1], c = id[k + n1], e = id[k + n1 + 1]; if (a < 0 || b < 0 || c < 0 || e < 0) continue; ix.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('h', new THREE.Float32BufferAttribute(hh, 1)); g.setIndex(ix); g.computeVertexNormals(); this.tris += ix.length / 3;
    return new THREE.Mesh(g, raw({ side: THREE.DoubleSide, uniforms: { uSun, uC: { value: new THREE.Color(tint) }, uTop: { value: d.top }, uS: { value: C.stepOf(d) }, uH: { value: new THREE.Vector2(...(d.belt && this.lit ? C.HAM : [0, d.belt ? -1 : 0])) } }, vertexShader: 'attribute float h; uniform vec2 uH; varying float z; varying float y; varying vec3 n; varying vec3 v; void main(){ y = h; float a = atan(position.x, position.z) - uH.x; a = atan(sin(a), cos(a)); z = uH.y > 0. ? .42 + .58*exp(-a*a/(uH.y*uH.y)) : uH.y < 0. ? .5 : 1.; n = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
      fragmentShader: 'uniform vec3 uSun, uC; uniform float uTop, uS; varying float z; varying float y; varying vec3 n; varying vec3 v; uniform vec2 uH; void main(){ if (uH.y != 0. && y < 0.) discard; vec3 N = normalize(n); if (dot(N,v)<0.) N = -N; float s = max(dot(N,uSun),0.), w = fwidth(y), k = uS/2.5; float f = abs(fract(y/uS-.5)-.5)*uS; float line = (1.-smoothstep(0., 1.3*w+.02*k, f))*(1.-smoothstep(1.2*k,4.*k,w)); float coast = uH.y != 0. ? .6*(1.-smoothstep(0., 2.*w + .02, y)) : 1.-smoothstep(.15,.9,y); vec3 c = uC*(.13+.62*pow(s,1.2)+.26*y/uTop); c += uC*line*.6 + mix(uC,vec3(1.),.5)*coast*.7; gl_FragColor = vec4(c*z,1.); }' }));
  }
  // the picture's own buffer, at the window's size
  buffer() {
    const R = this.G.renderer.renderer, pr = R.getPixelRatio(), w0 = innerWidth * pr, h0 = innerHeight * pr, k = Math.min(1, Math.sqrt(MOST_PX / (w0 * h0))), w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, generateMipmaps: false }); this.rt.texture.colorSpace = THREE.NoColorSpace; this.Qm.uniforms.m.value = this.rt.texture; }
    return this.rt;
  }
  draw(dt) {
    const G = this.G, R = G.renderer.renderer, W = innerWidth, H = innerHeight, L = this.B.CORE.layout(W, H), C = this.C, D = this.B.CORE; G.renderer.applyResize();
    if (!STILL.matches) this.time += dt;
    // it swings slowly to and fro, so that the side with the islands stays in sight
    this.globe.rotation.y = this.view.t + 0.2 * Math.sin(this.time * 0.13); this.lean.rotation.set(this.view.x, 0, D.LEAN);
    C.fov = (Math.atan(((H / 2) * D.TAN) / L.r) * 360) / Math.PI; C.aspect = W / H; C.setViewOffset(W, H, W / 2 - L.cx, H / 2 - L.cy, W, H); C.updateProjectionMatrix(); C.updateMatrixWorld();
    this.uPx.value = Math.max(1, this.buffer().height / 720);
    const t0 = R.getRenderTarget(), a0 = R.autoClear, c0 = R.getClearColor(this._c ||= new THREE.Color()).clone(), al = R.getClearAlpha(); R.autoClear = true; R.setClearColor(this._bg ||= new THREE.Color().setRGB(3 / 255, 6 / 255, 13 / 255), 1);
    try { R.setRenderTarget(this.rt); R.render(this.S, C); R.setRenderTarget(null); R.render(this.Q, C); } finally { R.setRenderTarget(t0); R.autoClear = a0; R.setClearColor(c0, al); }
  }

  // ---- the title's frame (main.js frame, on the title and until play). true: the town behind is not needed, and the frame is done
  frame(dt, render) {
    const G = this.G; if (this.failed) { if (this.B) this.words(); return false; } if (!this.ready) { if (this.B && G.screen === 'title' && !this.making && !G.preparing) this.prepare().catch((e) => this.fail(e)); return false; } if (G.preparing) return false;
    if (G.screen === 'title') this.open = true; if (!this.open) return false;
    this.words();
    if (this.town(dt)) { this.towns++; return false; }
    G.menuNav(); G.late?.step(); G.audio?.setStorm?.(0, 0, 0);
    if (render && (G.state === 'title' || G.state === 'loading')) { const t0 = performance.now(); this.paint(dt); G._draws++; G._renderMs = performance.now() - t0; }
    return true;
  }
  // is the town behind still wanted? For the title's first three seconds, while this computer is measured on it (a first start), and for a moment after a change
  // in Settings: what the change needs is made on the title, as before, not in the first seconds of play
  town(dt) {
    const G = this.G, now = performance.now(), A = G.autoQ, c = A?.cal; this.since ??= now;
    if (now - this.since < WARM_MS) return true;   // (its first seconds, as before: what play uses is run and warm when Continue is pressed)
    if (c && !c.done && A.on() && !A.test && (G.screen === 'title' || G.state === 'title') && now - this.since < 12000) return true;
    if ((this.sigT -= dt) <= 0) { this.sigT = 0.25; let s = ''; try { s = JSON.stringify(G.settings) + (G.renderer._size || ''); } catch { /* */ } if (this.sig && s !== this.sig) this.keepTill = now + 2500; this.sig = s; }
    return now < this.keepTill;
  }
  // over the town, while it is still drawn (main.js, after its own drawing)
  over(dt) { const G = this.G; if (this.ready && this.open && (G.state === 'title' || G.state === 'loading')) this.paint(dt); }

  // ---- a load: its picture turns to where it goes
  loads(s) { if (this.B) try { const w = this.B.reached(s); this.B.where(w.at, w.seen, true, this.from()); } catch (e) { console.warn('the load\'s globe', e); } }
  goes(id, s) { if (this.B) try { const w = this.B.reached(s), at = this.B.placeOf(id); w.seen.add(at); this.B.where(at, w.seen, true); } catch (e) { console.warn('the journey\'s globe', e); } }
  from() { return this.S && this.open ? { t: this.globe.rotation.y, x: this.view.x } : null; }   // (as the title's ball stands now: the lines come in where it is)
  // play: everything of the title goes
  end() { this.ready = false; for (const S of [this.S, this.Q]) S?.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.rt?.dispose(); this.S = this.Q = this.rt = null; }
}
