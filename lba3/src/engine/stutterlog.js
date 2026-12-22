// STUTTER-2212: the stutter recorder (docs/lba-maturity/STUTTER-2212.md). The owner's laptop stutters now and then "in
// fights, when the camera turns, at random places", and no fixed route shows it: this one records his own play.
// Off by default. On: Settings → More settings → Picture → Stutter Recorder, or ?stutterlog=1 in the address. While on:
//   - a small sign says so; F8 marks "I felt a stutter now" (the last seconds' frames are kept with the mark);
//   - every frame late by half a refresh or more is kept with what is known of it: where he was, a fight, a turning camera,
//     our own work before it, what the game already noted (perf.js `why`), the browser's long-frame data, an autosave or
//     an area built just before it, and a garbage collection that ended near it;
//   - once a minute: frames, late frames, heap, GPU resources, and the browser's frame clock. (Chrome on Windows waits for
//     the screen's refresh; when that wait fails it sleeps 17 ms instead, and the "refresh" then reads ~56.5 Hz: a
//     picture is repeated ~3 times a second while every interval looks even. Hence the clock's own line.)
// Save (beside the switch) shows the text and saves it as a file. Nothing is sent anywhere, and nothing is written to the
// browser's storage in play: the page going away (Quit to title reloads it) keeps the record in the tab's session.
// Off: one test of a null field a frame (perf.js record), no listener, no element, no timer.
//
// Garbage collections: a FinalizationRegistry calls back once a registered object is gone. A new object goes at any
// collection; one held until it has outlived three of them is in the old generation, and goes only at a full one. Both
// were checked against a Chrome trace (the doc). The call comes a little after the collection itself.
import { loafIn } from './perf.js';

export const STUTTER_URL = typeof location !== 'undefined' && /[?&]stutterlog=1\b/.test(location.search);
const KEEP = 'lba3_stutterlog';   // (sessionStorage, written as the page goes away)
const LAST = 300, WORST = 40, RING = 480, MARKS = 60, EVENTS = 200, MINUTES = 240;
const GREW = ['programs', 'textures', 'geometries', 'lamps lit', 'shadow draws'];
const CALM = new Set(['patrol', 'idle', 'guard', 'home', 'return', 'dead', 'search']);
const r1 = (v) => (v == null || !Number.isFinite(v) ? '?' : (Math.round(v * 10) / 10).toString());
const mb = () => { const m = performance.memory; return m ? Math.round(m.usedJSHeapSize / 1048576) : null; };
const clockT = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export class StutterLog {
  constructor(game, { t = (k) => k } = {}) { this.g = game; this.t = t; this.on = false; this.D = null; this._key = (e) => { if (e.code === 'F8') { e.preventDefault(); if (!e.repeat) this.mark(); } }; this._bye = () => this.keep(); this._vis = () => this.event(document.hidden ? 'the page hidden' : 'the page shown again'); this._foc = (e) => this.event(e.type === 'blur' ? 'the window lost the keyboard' : 'the window has the keyboard'); }
  fresh() { return { pages: [], late: [], worst: [], marks: [], events: [], minutes: [], n: 0, lateN: 0, playMs: 0, gcMajor: 0, gcMinor: 0 }; }

  set(on) {
    on = !!on; if (on === this.on) return;
    this.on = on;
    if (!on) {
      this.minute(performance.now()); this.g.perf.log = null; removeEventListener('keydown', this._key, true); removeEventListener('pagehide', this._bye); removeEventListener('blur', this._foc); removeEventListener('focus', this._foc); document.removeEventListener('visibilitychange', this._vis);
      this.el?.remove(); this.el = null; this.reg = this.hold = null; return;   // (the record stays until it is switched on again)
    }
    this.D = this.restore() || this.fresh();
    this.pend = []; this.ring = new Float32Array(RING); this.ringT = new Float64Array(RING); this.ri = 0; this.prev = 0; this.c0 = this.c1 = this.c2 = null; this.yaw = null; this.turn = 0; this.gcMajT = this.gcMinT = -1e9; this.saveT = -1e9;
    this.t0 = performance.now(); this.regs = this.g.regions?.log?.length ?? 0; this.newMinute(this.t0);
    this.D.pages.push(this.head());
    this.q = this.preset(); this.R0 = null; this.rt = this.said = this.off = 0;
    this.gcOn(); this.g.perf.log = this;
    addEventListener('keydown', this._key, true); addEventListener('pagehide', this._bye); addEventListener('blur', this._foc); addEventListener('focus', this._foc); document.addEventListener('visibilitychange', this._vis);
    const el = (this.el = document.createElement('div')); el.id = 'stutter-sign'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;right:8px;bottom:6px;z-index:60;pointer-events:none;font:12px/1.4 sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:1px 7px;border-radius:9px';
    el.textContent = this.t('st_sign'); document.body.appendChild(el);
  }
  restore() { try { const v = sessionStorage.getItem(KEEP); if (!v) return null; sessionStorage.removeItem(KEEP); const d = JSON.parse(v); return d && Array.isArray(d.late) ? { ...this.fresh(), ...d } : null; } catch { return null; } }
  keep() { if (!this.on) return; const now = performance.now(); this.settle(Infinity); this.minute(now); this.D.playMs += now - this.t0; this.t0 = now; try { sessionStorage.setItem(KEEP, JSON.stringify(this.D)); } catch { /* no room: the record ends with the page */ } }

  gcOn() {
    if (typeof FinalizationRegistry === 'undefined') { this.reg = null; return; }
    const reg = (this.reg = new FinalizationRegistry((k) => {
      if (this.reg !== reg) return;
      const now = performance.now();
      if (k === 1) { this.gcMajT = now; this.D.gcMajor++; this.min.major++; this.event(`full garbage collection (heap now ${mb() ?? '?'} MB)`); this.arm(); }
      else { this.gcMinT = now; this.D.gcMinor++; this.min.minor++; reg.register({}, 0); if (this.hold && ++this.age >= 3) this.hold = null; }
    }));
    reg.register({}, 0); this.arm();
  }
  arm() { this.hold = {}; this.age = 0; this.reg.register(this.hold, 1); }

  // ---- what is where
  place() { const g = this.g, h = g.hero, o = g.room?.group?.position; return `${g.room?.id ?? 'citadel'} (${h ? `${Math.round(h.pos.x - (o?.x || 0))}, ${Math.round(h.pos.z - (o?.z || 0))}` : '?'})`; }
  fight() { const g = this.g, h = g.hero; let n = 0; if (h) for (const e of g.enemies || []) if (e.alive && e.present && !CALM.has(e.state) && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 18) n++; return n; }
  preset() { const g = this.g, s = g.settings; return `${s.quality}${s.qualityAuto ? ' (Auto)' : ''}`; }
  head() {
    const g = this.g; let c = null; try { c = g.graphicsConfig(); } catch { /* */ }
    return `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · build ${g.version || '?'} · ${g.perf.gpu || '?'} · preset ${this.preset()}${c ? `: pixel ratio ${c.pr}, MSAA ${c.msaa}x, shadows ${c.shadows ? c.shadowMap : 'off'}, lamps ${c.lamps}` : ''} · window ${innerWidth}x${innerHeight} at ${r1(devicePixelRatio)} · frame rate setting ${g.settings.fps} · camera ${g.settings.camera} · ${navigator.userAgent.replace(/^.*?(Edg|OPR|Chrome|Firefox)/, '$1').slice(0, 40)} · power: ${g.power?.describe?.() ?? '?'}`;
  }

  // ---- the game's own frame record (perf.js record): f.ms the interval that has just ended, at f.end
  frame(f) {
    const g = this.g, D = this.D, now = f.end ?? performance.now(), work = (f.sim || 0) + (f.render || 0), was = this.prev;
    this.prev = work;
    // (what the frame before this one drew with, and the one before that: what grew in it is what the long interval held)
    const I = g.renderer?.renderer?.info, c = this.c0 || [0, 0, 0, 0, 0, 0]; this.c0 = this.c1; this.c1 = this.c2; this.c2 = c;
    c[0] = I?.programs?.length ?? 0; c[1] = I?.memory.textures ?? 0; c[2] = I?.memory.geometries ?? 0; c[3] = f.lamps ?? 0; c[4] = f.shadowCalls ?? 0; c[5] = f.upKB ?? 0;
    const e = g.camera?.matrixWorld?.elements; if (e) { const y = Math.atan2(e[8], e[10]); if (this.yaw != null && f.ms > 0) { let d = Math.abs(y - this.yaw); if (d > Math.PI) d = 2 * Math.PI - d; this.turn += (d / (f.ms / 1000) - this.turn) * 0.25; } this.yaw = y; }
    if (f.bg || (typeof document !== 'undefined' && document.hidden)) return;
    this.ring[this.ri] = f.ms; this.ringT[this.ri] = now; this.ri = (this.ri + 1) % RING;
    const M = this.min, R = Math.max(g.refreshMs?.() || 1000 / 60, g.frameCapMs || 0);
    D.n++; M.n++; M.ms += f.ms; M.work += work; if (f.ms > M.max) M.max = f.ms; if (f.ms >= 17.2 && f.ms < 20) M.slow++;
    if (f.ms > 1.5 * R) {
      D.lateN++; M.late++;
      const x = { t: now - this.t0 + D.playMs, ms: +f.ms.toFixed(1), r: +R.toFixed(1), at: this.place(), st: f.black ? 'black screen' : g.state !== 'play' ? g.state : '', fight: this.fight(), turn: Math.round(this.turn * 57.3), work: +was.toFixed(1), why: f.why || '', heap: mb(), calls: f.calls };
      if (this.c0) { const a = this.c0, b = this.c1; x.grew = GREW.map((n, i) => [b[i] - a[i], n]).filter(([d]) => d).map(([d, n]) => `${d > 0 ? '+' : ''}${d} ${n}`).join(', '); if (b[5] >= 64) x.up = Math.round(b[5]); }
      const gc = []; if (now - this.gcMajT < f.ms + 60) gc.push('FULL garbage collection'); else if (now - this.gcMinT < f.ms + 20) gc.push('small garbage collection'); if (gc.length) x.gc = gc[0];
      if (now - this.saveT < f.ms + 40) x.save = this.saveMs;
      const L = g.regions?.log; if (L && L.length > this.regs) { x.built = L.slice(this.regs).map((q) => `${q.group} ${q.ms} ms`).join(', '); this.regs = L.length; }
      this.pend.push([now, f.ms, x]);
      D.late.push(x); if (D.late.length > LAST) D.late.shift();
      if (!f.black) { D.worst.push(x); if (D.worst.length > WORST) { D.worst.sort((a, b) => b.ms - a.ms); D.worst.length = WORST; } }
    }
    if (this.pend.length && now - this.pend[0][0] > 700) this.settle(now);
    if (now >= this.rt) {   // (twice a second: the clock, the preset; each minute: its line)
      this.rt = now + 500;
      const hz = g._refresh ? 1000 / g._refresh : null; if (hz && this.R0 && Math.abs(hz - this.R0) > 1.5) { if (++this.off >= 3) { this.event(`the browser's frame clock: ${r1(this.R0)} → ${r1(hz)} Hz`); this.R0 = hz; this.off = 0; } } else { this.off = 0; this.R0 ??= hz; }
      const q = this.preset(); if (q !== this.q) { this.event(`preset: ${this.q} → ${q}`); this.q = q; }
      if (now > this.said && this.el) { const w = this.t('st_sign'); if (this.el.textContent !== w) this.el.textContent = w; }   // (the mark's word over, or the language changed)
      if (now - M.t0 > 60000) this.minute(now);
    }
  }
  // (the browser reports a long frame a moment after it: read once it is there)
  settle(now) { while (this.pend?.length && now - this.pend[0][0] > 700) { const [end, ms, x] = this.pend.shift(); if (ms > 50) x.loaf = loafIn(end, ms); } }
  newMinute(now) { this.min = { t0: now, n: 0, ms: 0, work: 0, max: 0, late: 0, slow: 0, major: 0, minor: 0 }; }
  minute(now) {
    const M = this.min, D = this.D; if (!M || !D || !M.n) { this.newMinute(now); return; }
    const I = this.g.renderer?.renderer?.info, m = I?.memory;
    D.minutes.push(`${clockT(M.t0 - this.t0 + D.playMs).padStart(7)}  ${this.place().padEnd(26)} ${r1(1000 * M.n / M.ms).padStart(5)} fps  late ${String(M.late).padStart(3)}  longest ${r1(M.max).padStart(6)} ms  our work ${r1(M.work / M.n).padStart(5)} ms  clock ${r1(this.g._refresh ? 1000 / this.g._refresh : null)} Hz (${Math.round(100 * M.slow / M.n)} % of frames 17.2-20 ms)  heap ${mb() ?? '?'} MB  collections ${M.minor} small ${M.major} full  geometries ${m?.geometries ?? '?'} textures ${m?.textures ?? '?'} programs ${I?.programs?.length ?? '?'}  ${this.preset()}`);
    if (D.minutes.length > MINUTES) D.minutes.shift();
    this.newMinute(now);
  }
  event(s) { if (!this.on) return; const D = this.D; D.events.push([performance.now() - this.t0 + D.playMs, s]); if (D.events.length > EVENTS) D.events.shift(); }
  saved(ms) { if (this.on) { this.saveT = performance.now(); this.saveMs = +ms.toFixed(1); } }   // (main.js save)
  // F8: he felt one. What the last 4 s held, late by our count or not
  mark() {
    const now = performance.now(), D = this.D, a = [], R = Math.max(this.g.refreshMs?.() || 1000 / 60, this.g.frameCapMs || 0); let n = 0, slow = 0;
    for (let k = 0; k < RING; k++) { const i = (this.ri + k) % RING, ms = this.ring[i]; if (!ms || now - this.ringT[i] > 4000) continue; n++; if (ms >= 17.2 && ms < 20) slow++; if (ms > 1.2 * R && !(ms < 20)) a.push(`${ms.toFixed(0)} ms, ${((now - this.ringT[i]) / 1000).toFixed(1)} s before`); }
    D.marks.push({ t: now - this.t0 + D.playMs, at: this.place(), st: this.g.state, fight: this.fight(), turn: Math.round(this.turn * 57.3), hz: this.g._refresh ? +(1000 / this.g._refresh).toFixed(1) : null, n, slow, long: a.slice(-12) }); if (D.marks.length > MARKS) D.marks.shift();
    if (this.el) { this.el.textContent = this.t('st_marked'); this.said = now + 1200; }
  }

  // ---- the file
  line(x) { return `${clockT(x.t).padStart(7)}  ${String(x.ms).padStart(6)} ms  ${x.at}${x.st ? ` · ${x.st}` : ''}${x.fight ? ` · fight (${x.fight})` : ''}${x.turn > 25 ? ` · camera turning ${x.turn}°/s` : ''} · our work before it ${x.work} ms${x.gc ? ` · ${x.gc}` : ''}${x.save != null ? ` · autosave ${x.save} ms` : ''}${x.built ? ` · built: ${x.built}` : ''}${x.grew ? ` · grew: ${x.grew}` : ''}${x.up ? ` · ${x.up} KB sent to the GPU` : ''}${x.why ? ` · [${x.why}]` : ''}${x.loaf ? ` · {${x.loaf}}` : ''} · heap ${x.heap ?? '?'} MB, ${x.calls} draws`; }
  text() {
    const D = this.D; if (!D) return '';
    if (this.on) this.settle(Infinity);
    const L = ['LBA3 stutter record', ...D.pages.map((p) => '  ' + p), '',
      `${D.n} frames in play and menus · ${D.lateN} late (over 1.5 refreshes) · garbage collections: ${D.gcMinor} small, ${D.gcMajor} full${typeof FinalizationRegistry === 'undefined' ? ' (this browser does not tell)' : ''} · frames behind a black screen are marked, the page in the background is left out`, '',
      `FELT (F8), ${D.marks.length}: the 4 s before each press`];
    for (const m of D.marks) L.push(`${clockT(m.t).padStart(7)}  ${m.at} · ${m.st}${m.fight ? ` · fight (${m.fight})` : ''}${m.turn > 25 ? ` · camera turning ${m.turn}°/s` : ''} · clock ${m.hz ?? '?'} Hz, ${m.slow} of ${m.n} frames 17.2-20 ms · ${m.long.length ? 'long: ' + m.long.join(' | ') : 'no long frame by our count'}`);
    L.push('', `THE LONGEST IN VIEW, ${D.worst.length}`, ...D.worst.slice().sort((a, b) => b.ms - a.ms).map((x) => this.line(x)));
    L.push('', 'BY THE MINUTE', ...D.minutes, '', 'EVENTS', ...D.events.map(([t, s]) => `${clockT(t).padStart(7)}  ${s}`));
    L.push('', `THE LAST ${D.late.length} LATE FRAMES`, ...D.late.map((x) => this.line(x)));
    return L.join('\n');
  }
}
