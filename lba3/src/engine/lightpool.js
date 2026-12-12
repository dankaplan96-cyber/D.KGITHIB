// A fixed set of point lights standing in for the lamps of whatever area is on screen.
//
// three.js builds a shader variant per number of visible lights. The rooms' and regions' lamps live inside
// their groups, so every room change altered the count and every lit material on screen compiled again
// (a stall on each door, and dozens of programs when a new game starts). Here the lamps the builders place
// are kept as invisible markers; each frame the SIZE most relevant ones near the focus (lit, in a visible
// part of the scene) are copied into SIZE real lights that never leave the scene. Unused ones go dark.
// Builders keep animating their own lamps' intensity as before.
//
// PERF-BATTERY-2: on battery (Medium/High: the battery profile) the pool has BATTERY_LAMPS lights, and they follow the
// lamps nearest the hero with a fade (`fade` on): each light keeps its lamp until another is clearly nearer (15 %),
// fades it out over FADE s, then fades the new one in. On the user's Vega 8 on battery the lamps were the largest
// single GPU cost (laptop-build220.txt: street 20.8 → 17.5 ms without them, the house 13.9 → 8.8 ms): every lit pixel
// pays for each lamp that reaches it. Plugged in (and on Low, which has 2 already) nothing changes. The light count
// is part of every lit shader's program: the battery profile's programs (made anyway on a switch, for its shadow filter)
// are made with 2 lights instead of 4/8, so no program is added.
// LAMP-252 (the default; `?lamp252=old` off: lightlamps.js): lamp markers may carry their place (userData.wp: fixed, not looked up each
// frame), their light's colour (userData.lc: the lamps' one colour rule), a gain (userData.lk) and a fall (userData.ld).
// Without the switch no marker has any of them.
import * as THREE from 'three';

// lights in the pool by graphics quality: every lit pixel pays for each one, so integrated GPUs get fewer
// (QUALITY-294: Balanced 6, half way: each one is paid by every lit pixel)
// (LOW-613: the new Low — the menu's Low, 'low613' — 4, half way between the old Low's 2 and Balanced's 6: Medium's
//  programs (numPointLights 4); on battery 2, as every preset but the old Low)
export const POOL_SIZE = { high: 8, balanced: 6, medium: 4, low613: 4, low: 2 };
export const BATTERY_LAMPS = 2, FADE = 0.45;
// the pool's size for a preset, with the battery profile on or off (Low: unchanged)
export const poolSize = (q, battery = false) => {
  const n = POOL_SIZE[q] ?? 8;
  return battery && q !== 'low' ? Math.min(n, BATTERY_LAMPS) : n;
};
const _p = new THREE.Vector3();
const smooth = (w) => w * w * (3 - 2 * w);
const shownSrc = (s) => { for (let p = s.parent; p; p = p.parent) if (!p.visible) return false; return true; };

export class LightPool {
  constructor(scene, size = 8) {
    this.scene = scene;
    this.lights = [];
    this.fade = false;   // (PERF-BATTERY-2: the battery profile's nearest lamps, faded)
    this.gain = 1;   // (P201: the lighting controller's lamp gain — brighter at dusk and night; 1: as before)
    this.slots = [];
    this.setSize(size);
    this.sources = [];
    this.collect();
  }
  // (changing the count recompiles the lit materials once: only on a quality or power change)
  setSize(n) {
    while (this.lights.length > n) this.scene.remove(this.lights.pop());
    while (this.lights.length < n) {
      const l = new THREE.PointLight('#ffffff', 0, 1, 2);
      l.userData.pool = true;
      this.scene.add(l);
      this.lights.push(l);
    }
    this.slots = this.lights.map(() => ({ s: null, w: 0 })); this._t = null;
  }
  // (the battery profile's flag; LAMP-FADE: the fades are on for every profile now, so this only clears the slots)
  setFade(on) { on = !!on; if (on !== this.fade) { this.fade = on; for (const S of this.slots) { S.s = null; S.w = 0; } this._t = null; } }
  // take in every point light the builders placed (call again if lamps are added later)
  collect() {
    this.scene.traverse((o) => {
      if (!o.isPointLight || o.userData.pool || o.userData.poolSource) return;
      o.userData.poolSource = true;
      o.visible = false; // (a marker: the pool lights it)
      this.sources.push(o);
    });
  }
  // focus: where the hero (or the shot's subject) is; time: the game's clock (s), for the battery profile's fades. A call
  // without it (a scene change, a warm-up: behind the black) takes the final state at once.
  update(focus, time = null) {
    const cand = [];
    for (const s of this.sources) {
      if (!(s.intensity > 0) || s.userData.off315) continue;   // (LAMPS-315: a builder's lamp light by day: lightlamps.js)
      let shown = true;
      for (let p = s.parent; p; p = p.parent) if (!p.visible) { shown = false; break; }
      if (!shown) continue;
      if (s.userData.wp) _p.copy(s.userData.wp); else s.getWorldPosition(_p);   // (LAMP-252's lamp markers: a fixed place)
      const d = _p.distanceTo(focus), reach = s.distance > 0 ? s.distance : 40;
      const edge = d - reach; // how far the edge of its light is from the focus
      if (edge > 25) continue;
      cand.push({ s, edge, near: d / reach, x: _p.x, y: _p.y, z: _p.z });
    }
    // LAMP-FADE (the user, 2.11.2026: "the lamps switch on and off, it looks odd"): every profile now hands its lights
    // between lamps with the battery profile's hysteresis and fades. Before, plugged in, the SIZE nearest lamps were
    // re-sorted each frame and a light jumped to its new lamp at full strength, so walking or the title's camera
    // made lamp pools pop on and off. A call without a time (a scene change, a warm-up) still takes the final state.
    return this.nearest(cand, time);
  }
  // (PERF-BATTERY-2) the lamps nearest the focus (by distance as a share of the lamp's reach: the lamp whose light is
  // strongest where he stands), each light fading between them
  nearest(cand, time) {
    const dt = time == null || this._t == null ? Infinity : Math.max(0, Math.min(0.25, time - this._t));
    this._t = time;
    const S = this.slots, n = S.length, by = new Map(cand.map((c) => [c.s, c]));
    for (const c of cand) if (S.some((x) => x.s === c.s)) c.near *= 0.85;
    for (const c of cand) if (c.s.userData.lsPri) c.near *= 0.05;   // (LIGHTING-SPEC: a lamp the play depends on — the guard's torch — before the others)   // (a lamp being shown keeps its light unless another is clearly nearer)
    cand.sort((a, b) => a.near - b.near);
    const want = new Set(cand.slice(0, n).map((c) => c.s));
    // (a lamp waiting for a light — the lantern switched on — has the leaving one fade twice as fast)
    const out = [...want].some((s) => !S.some((x) => x.s === s)) ? FADE / 2 : FADE;
    for (const x of S) {
      if (!x.s) continue;
      if (!by.has(x.s)) {
        // (switched off or no longer shown: its own doing, at once; left behind by the hero: faded out where it is)
        if (!(x.s.intensity > 0) || !shownSrc(x.s) || dt === Infinity) { x.s = null; x.w = 0; continue; }
        if (x.s.userData.wp) _p.copy(x.s.userData.wp); else x.s.getWorldPosition(_p); by.set(x.s, { s: x.s, x: _p.x, y: _p.y, z: _p.z });
      }
      x.w = want.has(x.s) ? Math.min(1, x.w + dt / FADE) : Math.max(0, x.w - dt / out);
      if (x.w <= 0) { x.s = null; x.rest = dt !== Infinity; }   // (a light that has just gone dark takes its next lamp a frame later: never a jump while lit)
    }
    for (const c of cand.slice(0, n)) {
      if (S.some((x) => x.s === c.s)) continue;
      const free = S.find((x) => !x.s && !x.rest); if (!free) break;
      free.s = c.s; free.w = dt === Infinity ? 1 : Math.min(1, dt / FADE);
    }
    for (const x of S) x.rest = false;
    for (let i = 0; i < n; i++) {
      const L = this.lights[i], x = S[i], c = x.s && by.get(x.s);
      if (!c || !(x.w > 0)) { L.intensity = 0; continue; }
      L.position.set(c.x, c.y, c.z);
      L.color.copy(c.s.userData.lc ?? c.s.color); L.intensity = c.s.intensity * (c.s.userData.lk ?? 1) * smooth(x.w) * this.gain; L.distance = c.s.distance; L.decay = c.s.userData.ld ?? c.s.decay;
    }
  }
}
