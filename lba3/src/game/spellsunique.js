// SPELLS-UNIQUE-2112 (the owner, 21.12, playing chapter 4: "I didn't understand: the lightning magic is just the magic
// ball but green??" / "I want every magic to have something unique"). Registry row 406. Each spell gets its own look,
// sound and cast pose, and its own use the ball can't do:
//
//   Lightning (weapons.js lightning): a jagged white-blue bolt from his raised hand that forks and jumps from target to
//     target, a flash on the screen and a thunder crack; the pose 'castBolt' (rig.js: the hand straight up, then down at
//     the target); its own drawn icon. Its use: the crystal-shelled mites (enemies.js Mite, def.shell). The ball, the
//     sword, the fists and the darts bounce off their shell with a glassy ping and a spark; the lightning runs through the
//     crystal and kills them. In chapter 4 three of them nest across the dig's last ramp (desert.js R.dig.nest: a crust
//     of crystal, solid while one of them lives), so the way down needs it (story/spells613.js guard). Later shelled ones:
//     the Temple of Bù's catacombs (story/temple163.js) and the observatory ridge (story/network.js).
//   Protection (gadgets.js castProtect): a faceted shimmering shell round him for its 15 s (one draw), blooming out of
//     the pose 'castWard' (the forearms crossed, then flung open); a hit flashes it. Its use: chapter 6's ice mites. Their
//     frost slide knocks him flat without it; with it the slide breaks on the shell and the mite lies spinning, open
//     (enemies.js Mite slide). Damage taken is still halved.
//   Wind gust (spells613.js Wind): streaks of air and a flurry of leaves (sand on the desert, snow in the mountains) from
//     his palms, the pose 'castWind' (both hands drawn back, then shoved out with a lunge). Its use: chapter 10's
//     smouldering straw and seized fan (story/spells613.js). The ball now says why it won't do there.
//
// The switch: `?spellsunique=old` gives back the game exactly as before (none of the above). The mites' shells and the
// nest also need SPELLS-613 (the lightning on the main path): with `?spells613=old` there is none.
//
// Draw calls, measured (tests/spellsunique2112.mjs: renderer.info.render.calls, the same frame with the thing shown and
// hidden; SwiftShader, 960x540, 22.12): a lightning cast +5 while it shows (the bolt's core, its glow, the flashes; one
// each however many targets, plus their shadow passes), where the old arcs drew one per segment (6 a jump, up to 18);
// the ward +1; a gust +3; the nest +2 (shell and core, no shadows); a shelled mite +2 (its shell and its shadow).
import * as THREE from 'three';
import { crystalMats, bakeCrystals } from './crystallook.js';

const Q = (() => { try { return globalThis.location?.search || ''; } catch { return ''; } })();
export const SPELLSUNIQUE = !/[?&]spellsunique=old\b/.test(Q);

// ---------------------------------------------------------------- the HUD icons (the weapon pill, the wheel)
// (as equiplook.js's ball and sword: small inline SVGs in the spell's own colours)
export const LIGHTNING_ICON = '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" style="vertical-align:-0.28em" aria-hidden="true"><path d="M14.6 1.6 L5.4 13.2 L10.6 13.6 L7.6 22.4 L18.8 9.6 L13.2 9.4 L16.6 1.8 Z" fill="#8fd0ff" opacity="0.45" transform="translate(-0.6 0.4) scale(1.04)"/><path d="M14.6 1.6 L5.4 13.2 L10.6 13.6 L7.6 22.4 L18.8 9.6 L13.2 9.4 L16.6 1.8 Z" fill="#fbfdff" stroke="#2a74d8" stroke-width="1.1" stroke-linejoin="round"/><path d="M13.8 4.2 L8.2 11.8 L11.9 12.1" fill="none" stroke="#bfe6ff" stroke-width="0.9" stroke-linecap="round"/></svg>';
export const WIND_ICON = '<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" style="vertical-align:-0.28em" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M2.5 8.5 H14.5 C17.5 8.5 18.4 4.6 15.8 4 C14.2 3.6 13 4.6 13 5.9" stroke="#eaf6ff" stroke-width="2.2"/><path d="M2.5 13 H19 C22 13 22.4 17.4 19.6 17.8 C18 18 17 16.9 17.1 15.7" stroke="#bfe0f4" stroke-width="2.2"/><path d="M5 17.5 H11" stroke="#9fc8e2" stroke-width="1.8"/></g><path d="M7.6 20.6 C9 19 11.2 19.2 11.8 20.4 C10.6 21.8 8.8 21.8 7.6 20.6 Z" fill="#7cc35a"/></svg>';

// ---------------------------------------------------------------- our own sounds (the engine's voices, as the others')
const live = (au) => au?.ctx && au.ctx.state === 'running' && au._burst && au._tone;
// the thunder crack after the bolt: a sharp broadband snap, then a short low roll (the long 'thunder' is the story's)
export function crack(au) {
  if (!live(au)) return;
  au._burst({ dur: 0.09, vol: 0.32, f: 5200, f1: 1800, type: 'highpass', q: 0.6, atk: 0.002 });
  au._burst({ dur: 0.7, vol: 0.3, f: 900, f1: 60, type: 'lowpass', q: 0.7, at: 0.05, atk: 0.01 });
  au._tone({ type: 'sawtooth', f0: 90, f1: 38, dur: 0.55, vol: 0.05, at: 0.04 });
}
// a ball (or a blade) glancing off the crystal shell: a high glassy ping
export function ping(au) {
  if (!live(au)) return;
  au._bell?.(2793, 0, 0.35, 0.07);
  au._tone({ type: 'triangle', f0: 4186, f1: 3950, dur: 0.16, vol: 0.035 });
  au._burst({ dur: 0.05, vol: 0.1, f: 6000, f1: 3000, type: 'bandpass', q: 2 });
}
// the shell shattering under the lightning
export function shatter(au) {
  if (!live(au)) return;
  au._burst({ dur: 0.25, vol: 0.22, f: 7000, f1: 2500, type: 'highpass', q: 0.8 });
  au._bell?.(1975, 0.02, 0.4, 0.05); au._bell?.(2637, 0.06, 0.3, 0.04);
}
// the ward blooming open: a rising shimmer
export function wardBloom(au) {
  if (!live(au)) return;
  au._burst({ dur: 0.5, vol: 0.08, f: 1400, f1: 5200, type: 'bandpass', q: 3, atk: 0.05 });
}
// a blow breaking on the ward
export function wardHit(au) {
  if (!live(au)) return;
  au._bell?.(1046, 0, 0.4, 0.06); au._burst({ dur: 0.12, vol: 0.1, f: 3200, f1: 1600, type: 'bandpass', q: 1.2 });
}

// ---------------------------------------------------------------- a flash on the screen (no draw call: a DOM layer)
let flashEl = null;
export function screenFlash(color = 'rgba(214,236,255,0.55)', ms = 160) {
  try {
    if (typeof document === 'undefined') return;
    if (!flashEl) {
      flashEl = document.createElement('div'); flashEl.id = 'su-flash';
      flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;transition:opacity 0.2s ease-out;mix-blend-mode:screen';
      document.body.appendChild(flashEl);
    }
    flashEl.style.background = `radial-gradient(ellipse at 50% 45%, ${color}, rgba(120,170,255,0.18) 70%)`;
    flashEl.style.transition = 'none'; flashEl.style.opacity = '1';
    void flashEl.offsetWidth;
    flashEl.style.transition = `opacity ${ms}ms ease-out`; flashEl.style.opacity = '0';
  } catch { /* no screen to flash */ }
}

// ---------------------------------------------------------------- a soft round sprite (flashes, the bolt's ends)
let DOT = null;
function dotTex() {
  if (DOT) return DOT;
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!c) return null;
  c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(220,240,255,0.9)'); gr.addColorStop(0.6, 'rgba(110,170,255,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  DOT = new THREE.CanvasTexture(c);
  return DOT;
}

// ---------------------------------------------------------------- the bolt
// One cast's bolt: every jump of the chain and its forks in ONE core mesh (white) and ONE glow mesh (blue), each segment
// two crossed ribbons so it reads from any side, plus ONE point cloud of flashes (his hand and each target). It flickers
// by re-jagging its points a few times while it lasts (0.32 s).
const MAX_SEG = 72;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3();
export class BoltFx {
  constructor(game) {
    this.game = game;
    this.core = this.ribbons('#ffffff', 1);
    this.glow = this.ribbons('#5ea8ff', 0.85);
    this.pts = new THREE.BufferGeometry();
    this.ptsPos = new Float32Array(8 * 3); this.pts.setAttribute('position', new THREE.BufferAttribute(this.ptsPos, 3));
    this.flash = new THREE.Points(this.pts, new THREE.PointsMaterial({ map: dotTex(), color: '#d8ecff', size: 1.6, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.flash.frustumCulled = false; this.flash.renderOrder = 7; this.flash.visible = false;
    for (const o of [this.core.mesh, this.glow.mesh]) { o.visible = false; o.frustumCulled = false; }
    this.core.mesh.renderOrder = 7; this.glow.mesh.renderOrder = 6;
    this.legs = []; this.t = 0; this.jag = 0; this.added = false;
    this.stats = { casts: 0, segs: 0, legs: 0 };
  }
  ribbons(color, op) {
    const geo = new THREE.BufferGeometry(), n = MAX_SEG * 2 * 6;   // (a segment: two crossed strips of three across: 6 points each)
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
    for (let s = 0; s < MAX_SEG * 2; s++) {
      const o = s * 6;   // (0 1 2 across one end, 3 4 5 across the other: the middle bright, the edges black)
      idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4);
      for (const k of [0, 2, 3, 5]) col.set([0, 0, 0], (o + k) * 3);
      for (const k of [1, 4]) col.set([1, 1, 1], (o + k) * 3);
    }
    geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    return { geo, pos, mesh };
  }
  ensure() {
    if (this.added) return;
    const sc = this.game.scene; sc.add(this.core.mesh); sc.add(this.glow.mesh); sc.add(this.flash); this.added = true;
  }
  // the chain's points: [hand, target 1, target 2, ...]
  strike(points) {
    this.ensure();
    this.legs = [];
    for (let i = 0; i < points.length - 1; i++) this.legs.push({ a: points[i].clone(), b: points[i + 1].clone(), forks: i === 0 ? 2 : 1 });
    this.t = 0.32; this.jag = 0; this.stats.casts++; this.stats.legs = this.legs.length;
    this.build();
    const P = this.ptsPos; P.fill(0);
    points.slice(0, 8).forEach((p, i) => P.set([p.x, p.y, p.z], i * 3));
    this.pts.setDrawRange(0, Math.min(8, points.length)); this.pts.attributes.position.needsUpdate = true;
    this.flash.material.size = 1.9; this.flash.material.opacity = 1;
    for (const o of [this.core.mesh, this.glow.mesh, this.flash]) o.visible = true;
  }
  // a jagged line from a to b (n points between), its kinks smaller toward both ends
  jagged(a, b, n, amp) {
    const out = [a.clone()];
    _d.subVectors(b, a); const len = _d.length() || 1; _d.divideScalar(len);
    // two directions across the line
    _p.set(-_d.z, 0, _d.x); if (_p.lengthSq() < 1e-4) _p.set(1, 0, 0); _p.normalize();
    _q.crossVectors(_d, _p).normalize();
    for (let i = 1; i < n; i++) {
      const u = i / n, k = Math.sin(Math.PI * u) * amp * len;
      out.push(a.clone().lerp(b, u).addScaledVector(_p, (Math.random() - 0.5) * k).addScaledVector(_q, (Math.random() - 0.5) * k));
    }
    out.push(b.clone());
    return out;
  }
  build() {
    const lines = [];
    for (const L of this.legs) {
      const main = this.jagged(L.a, L.b, 9, 0.16);
      lines.push({ pts: main, w: 1 });
      for (let f = 0; f < L.forks; f++) {
        const i = 2 + Math.floor(Math.random() * (main.length - 4)), from = main[i];
        _d.subVectors(main[i + 1], from).normalize();
        const end = from.clone().addScaledVector(_d, 0.7 + Math.random() * 0.6).add(_a.set((Math.random() - 0.5) * 0.9, (Math.random() - 0.3) * 0.6, (Math.random() - 0.5) * 0.9));
        lines.push({ pts: this.jagged(from, end, 3, 0.25), w: 0.55 });
      }
    }
    let s = 0;
    for (const l of lines) for (let i = 0; i < l.pts.length - 1 && s < MAX_SEG; i++, s++) {
      this.seg(this.core, s, l.pts[i], l.pts[i + 1], 0.035 * l.w);
      this.seg(this.glow, s, l.pts[i], l.pts[i + 1], 0.26 * l.w);
    }
    this.stats.segs = s;
    for (const R of [this.core, this.glow]) { R.geo.setDrawRange(0, s * 2 * 12); R.geo.attributes.position.needsUpdate = true; R.geo.computeBoundingSphere(); }
  }
  seg(R, s, p0, p1, w) {
    _d.subVectors(p1, p0).normalize();
    _p.set(-_d.z, 0, _d.x); if (_p.lengthSq() < 1e-4) _p.set(1, 0, 0); _p.normalize();
    _q.crossVectors(_d, _p).normalize();
    for (const [k, ax] of [[0, _p], [1, _q]]) {
      const o = (s * 2 + k) * 6 * 3, P = R.pos;
      for (const [j, e, sg] of [[0, p0, -1], [1, p0, 0], [2, p0, 1], [3, p1, -1], [4, p1, 0], [5, p1, 1]]) {
        P[o + j * 3] = e.x + ax.x * w * sg; P[o + j * 3 + 1] = e.y + ax.y * w * sg; P[o + j * 3 + 2] = e.z + ax.z * w * sg;
      }
    }
  }
  get showing() { return this.t > 0; }
  update(dt) {
    if (this.t <= 0) return;
    this.t -= dt; this.jag += dt;
    if (this.t <= 0) { for (const o of [this.core.mesh, this.glow.mesh, this.flash]) o.visible = false; return; }
    if (this.jag > 0.06) { this.jag = 0; this.build(); }
    const k = this.t / 0.32;
    this.core.mesh.material.opacity = 0.6 + 0.4 * (Math.random() < 0.8 ? 1 : 0.2);
    this.glow.mesh.material.opacity = 0.85 * k;
    this.flash.material.opacity = k; this.flash.material.size = 0.9 + 1.0 * k;
  }
  reset() { this.t = 0; for (const o of [this.core.mesh, this.glow.mesh, this.flash]) o.visible = false; }
}

// ---------------------------------------------------------------- the ward's shell
// A faceted bubble (an icosahedron's flat faces, one draw): bright at its rim, faint in its face, bands of light
// running up it; uHit flashes it when a blow breaks on it, uK fades it in and out
export function wardShell() {
  let g = new THREE.IcosahedronGeometry(1, 2);
  g = g.toNonIndexed(); g.computeVertexNormals();   // (flat facets)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uHit: { value: 0 }, uCol: { value: new THREE.Color('#9fdcff') } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime; uniform float uK; uniform float uHit; uniform vec3 uCol; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
        float band = smoothstep(0.82, 1.0, sin(vP.y * 9.0 - uTime * 4.0) * 0.5 + 0.5);
        float spark = smoothstep(0.96, 1.0, sin(vP.x * 23.0 + uTime * 2.0) * sin(vP.z * 19.0 - uTime * 2.6));
        float a = (0.06 + f * 0.7 + band * 0.16 + spark * 0.25) * uK + uHit * (0.35 + f * 0.5);
        gl_FragColor = vec4(mix(uCol, vec3(1.0), f * 0.6 + uHit * 0.4) * a, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false,
  });
  const m = new THREE.Mesh(g, mat);
  m.name = 'su_ward'; m.renderOrder = 6; m.frustumCulled = false; m.visible = false;
  return m;
}

// ---------------------------------------------------------------- the gust: streaks of air and leaves from his palms
const STREAKS = 12, LEAVES = 12;
const LEAF_COLS = { def: ['#6fb34a', '#9ccc4a', '#c8a040', '#4f8f3a'], desert: ['#e8cf9a', '#d6b47a', '#c09060', '#f0dcb0'], hamalayi: ['#ffffff', '#e8f4ff', '#d4e8f8', '#ffffff'] };
export class WindFx {
  constructor(game) {
    this.game = game;
    // the streaks: one geometry of thin ribbons (two crossed, a bright head fading to a black tail)
    const n = STREAKS * 2 * 4, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
    for (let s = 0; s < STREAKS * 2; s++) { const o = s * 4; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); col.set([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], o * 3); }
    geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.sGeo = geo; this.sPos = pos;
    this.streaks = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#eef8ff', vertexColors: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.streaks.name = 'su_windStreaks'; this.streaks.frustumCulled = false; this.streaks.renderOrder = 6; this.streaks.visible = false;
    // the leaves: one instanced mesh of small two-sided diamonds
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.07, 0.035, 0, 0, 0, 0, 0.07, -0.035, 0, 0]), 3));
    lg.setIndex([0, 1, 2, 0, 2, 3]); lg.computeVertexNormals();
    this.leaves = new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: true }), LEAVES);
    this.leaves.name = 'su_windLeaves'; this.leaves.frustumCulled = false; this.leaves.visible = false;
    this.leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < LEAVES; i++) this.leaves.setColorAt(i, new THREE.Color('#ffffff'));
    this.S = []; this.L = []; this.t = 0; this.added = false;
    this.stats = { gusts: 0 };
    this._m = new THREE.Matrix4(); this._qt = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new THREE.Vector3(); this._v = new THREE.Vector3();
  }
  ensure() { if (this.added) return; this.game.scene.add(this.streaks); this.game.scene.add(this.leaves); this.added = true; }
  // o: {x, y, z, fx, fz} (his palms, the way he faces); k 1 a gust, < 1 a puff
  emit(o, range, k = 1) {
    this.ensure(); this.stats.gusts++;
    const full = k >= 1, len = full ? range : 2.2;
    this.S = [];
    for (let i = 0; i < STREAKS; i++) {
      const side = (Math.random() - 0.5) * (full ? 1.5 : 0.6), up = (Math.random() - 0.4) * 0.7;
      this.S.push({ side, up, sp: (len / 0.42) * (0.85 + Math.random() * 0.3), d: -Math.random() * 0.9, tail: 0.9 + Math.random() * 1.1, wob: Math.random() * 6, spread: (Math.random() - 0.5) * 0.5 });
    }
    const room = this.game.room?.id || this.game.regions?.current?.id || '';
    const pal = LEAF_COLS[/hamalayi|pass/.test(room) ? 'hamalayi' : /desert/.test(room) ? 'desert' : 'def'];
    this.L = [];
    for (let i = 0; i < LEAVES; i++) {
      if (!full && i > 3) { this.L.push(null); continue; }
      this.leaves.setColorAt(i, new THREE.Color(pal[i % pal.length]));
      this.L.push({ p: new THREE.Vector3(o.x + o.fx * 0.4 + (Math.random() - 0.5) * 0.5, o.y - 0.3 + Math.random() * 0.6, o.z + o.fz * 0.4 + (Math.random() - 0.5) * 0.5),
        v: new THREE.Vector3((o.fx + o.fz * (Math.random() - 0.5) * 0.9) * (len / 0.5) * (0.6 + Math.random() * 0.5), 1 + Math.random() * 1.8, (o.fz - o.fx * (Math.random() - 0.5) * 0.9) * (len / 0.5) * (0.6 + Math.random() * 0.5)),
        r: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new THREE.Vector3(8 + Math.random() * 8, 6 + Math.random() * 8, 5 + Math.random() * 6), s: 0.8 + Math.random() * 0.8 });
    }
    if (this.leaves.instanceColor) this.leaves.instanceColor.needsUpdate = true;
    this.o = { ...o }; this.t = 0; this.life = full ? 0.62 : 0.35; this.len = len;
    this.streaks.visible = true; this.leaves.visible = true;
    this.update(0);
  }
  get showing() { return this.t < (this.life || 0); }
  update(dt) {
    if (!this.o || this.t >= this.life) return;
    this.t += dt;
    if (this.t >= this.life) { this.streaks.visible = false; this.leaves.visible = false; return; }
    const o = this.o, P = this.sPos, u = this.t / this.life, fade = Math.sin(Math.PI * Math.min(1, u * 1.1));
    const rx = o.fz, rz = -o.fx;   // (his right, across the gust)
    this.S.forEach((S, i) => {
      const head = Math.max(0, Math.min(this.len, S.d + S.sp * this.t)), tail = Math.max(0, head - S.tail);
      const at = (dist, out) => { const sd = S.side + S.spread * dist / this.len + Math.sin(S.wob + dist * 1.3) * 0.12; return out.set(o.x + o.fx * (0.35 + dist) + rx * sd, o.y + S.up + Math.sin(S.wob + dist) * 0.06, o.z + o.fz * (0.35 + dist) + rz * sd); };
      at(head, _a); at(tail, _b);
      const w = 0.035 + 0.05 * Math.min(1, head / 2);
      for (let k = 0; k < 2; k++) {
        const ax = k ? _p.set(0, 1, 0) : _p.set(rx, 0, rz), base = (i * 2 + k) * 4 * 3;
        P[base] = _a.x + ax.x * w; P[base + 1] = _a.y + ax.y * w; P[base + 2] = _a.z + ax.z * w;
        P[base + 3] = _a.x - ax.x * w; P[base + 4] = _a.y - ax.y * w; P[base + 5] = _a.z - ax.z * w;
        P[base + 6] = _b.x + ax.x * w * 0.4; P[base + 7] = _b.y + ax.y * w * 0.4; P[base + 8] = _b.z + ax.z * w * 0.4;
        P[base + 9] = _b.x - ax.x * w * 0.4; P[base + 10] = _b.y - ax.y * w * 0.4; P[base + 11] = _b.z - ax.z * w * 0.4;
      }
    });
    this.sGeo.attributes.position.needsUpdate = true;
    this.streaks.material.opacity = 0.75 * fade;
    const M = this._m;
    this.L.forEach((L, i) => {
      if (!L) { M.makeScale(0, 0, 0); this.leaves.setMatrixAt(i, M); return; }
      if (dt > 0) { L.v.multiplyScalar(Math.exp(-2.2 * dt)); L.v.y -= 3.2 * dt; L.p.addScaledVector(L.v, dt); L.r.addScaledVector(L.w, dt); }
      const s = L.s * (u > 0.8 ? (1 - u) / 0.2 : 1);
      M.compose(L.p, this._qt.setFromEuler(this._e.set(L.r.x, L.r.y, L.r.z)), this._s.set(s, s, s));
      this.leaves.setMatrixAt(i, M);
    });
    this.leaves.instanceMatrix.needsUpdate = true;
  }
  reset() { this.t = this.life || 0; this.streaks.visible = false; this.leaves.visible = false; }
}

// ---------------------------------------------------------------- the crystal shell on a mite's back
// Big flat crystal plates over its back (a carapace), glassy, faintly violet in the cyan: it reads as armour, not as
// the spikes every mite has. Shared geometry and material; one mesh a mite (on its body: it follows every pose).
let SHELL = null;
export function miteShell() {
  if (!SHELL) {
    const parts = [];
    const plate = (x, y, z, sx, sy, sz, rx, ry, rz) => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(sx, sy, sz); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); parts.push(g.toNonIndexed()); };
    plate(0, 0.6, -0.22, 0.32, 0.12, 0.36, 0.1, 0, 0);
    plate(0.2, 0.55, -0.05, 0.16, 0.08, 0.22, 0.2, 0.3, -0.5);
    plate(-0.2, 0.55, -0.05, 0.16, 0.08, 0.22, 0.2, -0.3, 0.5);
    plate(0.17, 0.53, -0.4, 0.15, 0.08, 0.2, -0.2, -0.2, -0.55);
    plate(-0.17, 0.53, -0.4, 0.15, 0.08, 0.2, -0.2, 0.2, 0.55);
    plate(0, 0.54, 0.14, 0.18, 0.08, 0.16, 0.35, 0, 0);
    plate(0, 0.5, -0.58, 0.14, 0.08, 0.14, -0.5, 0, 0);
    let n = 0; for (const g of parts) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, o); o += g.attributes.position.array.length; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: '#dccfff', emissive: '#6a2ad8', emissiveIntensity: 0.5,   // (the violet of their nest: crystallook.js CRYSTAL_TINTS.violet)
      roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88, flatShading: true });
    SHELL = { geo, mat };
  }
  const m = new THREE.Mesh(SHELL.geo, SHELL.mat);
  m.name = 'su_miteShell'; m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------- the shelled mites' nest (chapter 4, the dig's last ramp)
// The same glassy plates as their shells, heaped across the head of the ramp (one merged mesh, the shells' material);
// its spots {x, y, z, s, rx, ry, rz} in its parent's frame. The collider and the clearing: desert.js R.dig.nest.
export function nestCrust(parts, tint = 'violet') {
  // (the game's own crystals, baked: one shell mesh and one core mesh for the whole nest, crystallook.js)
  const M = crystalMats(tint), G = bakeCrystals(parts, tint), grp = new THREE.Group();
  const sh = new THREE.Mesh(G.shell, M.shell), co = new THREE.Mesh(G.core, M.core);
  for (const m of [sh, co]) { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = true; grp.add(m); }
  sh.geometry.computeBoundingSphere(); co.geometry.computeBoundingSphere();
  grp.name = 'su_nest';
  return grp;
}
