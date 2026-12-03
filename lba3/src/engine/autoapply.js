// AUTO-QUALITY (I-13; settle-then-hold, PERF-CPU): Quality Auto in the game — the governor (engine/autoquality.js) fed
// with the displayed frames, its profile applied to the renderer, the sun's shadow map, the light pool, the vegetation,
// the shadow culling, the people's animation rate and far detail; the first-start calibration on the title screen; the
// cache per machine and power source; plug / unplug.
//
//   game.autoQ.state()   where it stands (profile in force and queued, phase, last window, evaluation, cache)
//   game.autoQ.log       its decisions: { t, kind: set | down | up | commit | settled | floor | calibrated | power, why, what, state }
//
// Every profile change is visible, so it takes effect only at a commit point: a scene change (inside its black and
// shader hold: Game.warmScene), an open pause / inventory / map, a power change, the start of play. The governor only
// queues it.
// Under the automated tests on a software renderer the governor is off and Auto is High (as the tests always ran);
// `?autoq` in the URL turns it on there too.
import { START_FLOOR, Governor, Calibration, describe, knobsAt, profileOf, spell, machineKey, CACHE_KEY, CACHE_KEY_V4, migrateCache, N_PROFILES, nextProfile, UP_TRY_BLOCK } from './autoquality.js';
import { gpuQuality } from './perf.js';
import { cellFor } from './shadowcull.js';
import { warmPassPrograms, standInLights } from './warmup.js';
import * as THREE from 'three';
import { W260 } from './water260.js';
import { WARM309 } from './warm309.js';   // (`?warm309=old`: the menus' programs left to the commit, as before)

// PERF-167 A (H1: no program compiled in view; the UHD 630's 1.34 s frame at an Auto step): the programs of the profile
// Auto will apply next are made in idle play, a few objects a frame (PREP_MS at most, at most one new program a frame),
// for that profile's lamps and shadows, without applying it (renderer.js precompileParts' opts), and a menu commits it
// only once they are ready. (WARM-309: the behaviour menu's two portrait programs are made together, in one frame.) A scene change commits it whenever it comes (its black hold makes what is left).
const PREP_MS = 2, PREP_KINDS = 3;
const MENUS = new Set(['pause', 'inventory', 'map']);

const SOFT = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i;
// (P95: v5 entries carry their profile's id; a v4 cache — High · Medium · Low by index — is moved over once, by id, so a
//  machine's settled profile survives the update; an unreadable entry is dropped, never trusted)
const load = () => {
  try {
    const v5 = localStorage.getItem(CACHE_KEY);
    if (v5 != null) return migrateCache(JSON.parse(v5));
    const c = migrateCache(JSON.parse(localStorage.getItem(CACHE_KEY_V4) || '{}'), true);
    if (Object.keys(c).length) localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    return c;
  } catch { return {}; }
};
const save = (c) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(c)); } catch { /* (private mode) */ } };
const STORE_EVERY = 60000;   // (the held session's margin, written to the cache this often)

export class AutoApply {
  constructor(game) {
    const G = (this.G = game);
    this.log = [];
    // (P95: refresh — the display's measured refresh, for the 30 limit's "ready by the next refresh" rule; skip — on
    //  battery the battery profile already takes MSAA and lamps from every profile, so Medium-lean adds nothing there)
    // (PACE-ALL: budget — the pace a frame is drawn at on this screen, never under 60's 16.67 ms: main.js paceBudget,
    //  engine/pace.js paceBudgetMs; 30 on 60 Hz 33.3, 60 on 90 Hz 22.2, Unlimited paced every 2nd refresh on 100 Hz 20)
    this.gov = new Governor({ budget: () => G.paceBudget?.() ?? Math.max(1000 / 60, G.frameCapMs || 0), upBudget: () => 1000 / 60, refresh: () => G.refreshMs?.() || null,
      skip: (p) => profileOf(p).id === 'lean' && !!(G.renderer?.battery && G.renderer?.batteryCuts), onChange: (i) => this.changed(i), log: this.log });
    const gpu = G.perf?.gpu || '', q = typeof location !== 'undefined' ? location.search : '';
    this.test = SOFT.test(gpu) && typeof navigator !== 'undefined' && navigator.webdriver && !/[?&]autoq/.test(q);
    this.gov.enabled = !this.test;
    this.cache = load(); this.cal = null; this.pendingStart = null; this.storedAt = 0;
    this.sys = (() => { try { return window.desktop?.sysinfo?.() || null; } catch { return null; } })();
    this.key = this.machineKey();
    if (this.test) { this.gov.setProfile(0, 'automated test on a software renderer: High, governor off', { phase: 'hold', commitNow: true, t: 0 }); this.source = 'test'; }
    else if (this.fromCache(this.cache[this.key], 0)) { /* (this machine and power source: straight to its profile) */ }
    else {
      // first start here (or a GPU / power source / screen not seen before): the name's guess, measured on the title
      const pick = gpuQuality(gpu), bat = G.power?.onBattery === true, other = this.cache[this.machineKey(!bat)];
      // (AUTO-2: plugged in High, on battery Medium; the evaluation in play steps down only on measured pressure)
      // (AUTO-START-LOW: a GPU whose name says 'low' — Intel UHD/HD, Vega 8 — starts on Medium plugged in too. Its High
      // measured 34–46 fps on the i5's UHD (0.48.0, plugged in) and the evaluation took ~2 minutes to step down, so a new
      // player's first minutes ran slow; Medium held 59–60 everywhere. A settled session with room still tries High.)
      const low = pick === 'low';
      let p0 = bat || low ? 1 : 0, why = `first start ${bat ? 'on battery: Medium' : low ? 'plugged in: Medium (an integrated GPU)' : 'plugged in: High'} (the GPU's name suggests ${pick})`;
      if (other) { p0 = Math.min(START_FLOOR, nextProfile(other.p, bat ? -1 : +1)); why = `first start ${bat ? 'on battery' : 'plugged in'}: this machine's ${bat ? 'plugged-in' : 'battery'} profile, one ${bat ? 'lower' : 'higher'}`; }
      this.gov.setProfile(p0, why + '; measured on the title screen, then evaluated in play', { commitNow: true, t: 0 });
      // (P95: the title is judged on 60's budget under a 30 limit too: a frame must still be ready by the next refresh)
      this.cal = new Calibration({ p0, budget: () => 1000 / 60 });
      this.source = 'guess';
    }
    const T = G.perf?.gpuTimer;
    // (GPU-TIMER-KA: ka — the frame was measured after a keep-alive mark: autoquality.js treats such a reading with care)
    // (PACE-ALL: and to Unlimited's even pace, which reads the GPU's p90 against the refresh)
    if (T) T.onFrame = (ms, ka) => { const t = performance.now(); G.evenPace?.gpu(t, ms, ka); if (!this.governing()) return; if (this.cal && !this.cal.done) this.cal.gpu(ms, ka); else this.gov.gpu(t, ms, ka); };
  }
  // a cached entry for this machine and power source: its settled profile (held), or one higher to try when the last
  // session there had lots of room (evaluated), or a calibration's start (evaluated). false: nothing usable cached
  fromCache(E, t) {
    if (!E || !(E.p >= 0 && E.p < N_PROFILES)) return false;
    if (E.src === 'settled') {
      const up = this.gov.above(E.p);
      if (E.margin && up != null && !(E.noTry > 0)) { this.gov.setProfile(up, `this machine's settled ${profileOf(E.p).name} (${E.at}) had room to spare: trying ${profileOf(up).name}`, { commitNow: true, t, trial: true }); this.source = 'cache: trying one higher'; }
      else { this.gov.setProfile(E.p, `this machine's settled profile (${E.at})`, { phase: 'hold', commitNow: true, t }); this.source = 'cache: settled'; }
      if (E.noTry > 0) { E.noTry--; this.cache[this.key] = E; save(this.cache); }
    } else { this.gov.setProfile(E.p, `this machine's calibration (${E.at}), evaluated in play`, { commitNow: true, t }); this.source = 'cache: calibration'; }
    return true;
  }
  // the cache's key: the GPU, the power source, the screen (and the processor's name in the desktop app); FPS30: and
  // '|30fps' under a 30 fps limit (a profile settled on 33 ms frames is not one for 16.7; the keys without a limit or at
  // 60 are as they always were, so their cached profiles stay)
  machineKey(battery = this.G.power?.onBattery === true) {
    const s = typeof screen !== 'undefined' ? `${screen.width}x${screen.height}@${devicePixelRatio}` : '?';
    return machineKey({ gpu: this.G.perf?.gpu || '?', battery, screen: s, cpu: this.sys?.cpu || '' }) + (this.G.settings?.fps === '30' ? '|30fps' : '');
  }
  // FPS30: the frame-rate limit changed (Settings): Auto now works to the new budget — this machine's profile for it if one
  // is cached, otherwise the profile in force, evaluated again. Like any change, a new profile waits for a commit point.
  // (Auto never changes the frame rate itself.)
  onBudget() {
    const old = this.key; this.key = this.machineKey();
    if (!this.on() || this.test || old === this.key) return;
    const t = performance.now(), E = this.cache[this.key], fps = this.G.settings?.fps === '30' ? '30' : '60';
    if (E && E.p >= 0 && E.p < N_PROFILES) { this.gov.p = E.p; this.gov.startEval(t, `frame-rate limit ${fps}: this machine's profile for it (${E.at})`); this.source = 'frame-rate change: cached'; this.changed(); }
    else { this.gov.startEval(t, `frame-rate limit ${fps}: the profile in force, evaluated to the new budget`); this.source = 'frame-rate change'; }
    this.gov.resetWin(t + 3000);
    this.note({ kind: 'set', why: `frame-rate limit ${fps === '30' ? '30 (budget 33.3 ms)' : 'off or 60 (budget 16.7 ms)'}`, what: `${profileOf(this.gov.p).name} (evaluating)` });
  }
  // PACE-ALL: Unlimited's even pace changed (engaged, released, a probe): the budget changed with it, so the window in
  // progress — frames at the old pace — is not judged; the evaluation and the profile are untouched
  onPace() { if (this.on() && !this.test) this.gov.resetWin(performance.now() + 1500); }
  on() { const s = this.G.settings; return !!s.qualityAuto && s.visual !== '1997'; }
  // PERF-200: whether the governor runs — only under Auto (never under a quality picked by hand, nor the automated tests).
  // Read from the settings at each use, not kept in a flag: whatever turns Auto off (Settings, the benchmark's fixed runs,
  // a test writing qualityAuto) turns the governor off with it, and Auto turned back on resumes it
  governing() { return !this.test && this.on(); }
  // PERF-200: a quality picked by hand (Game.applyGraphics): a step Auto had queued is dropped with its preparation, so
  // nothing of Auto's is waiting for a commit point; Auto picked again starts from the profile last in force
  handPicked() {
    const g = this.gov;
    this.prep = null;
    if (g.p === g.applied) return;
    const from = profileOf(g.p).name;
    // (a step down never applied is never judged: Governor.judgeStep reads lastDown only once it is in force)
    if (g.lastDown && !g.lastDown.done && g.lastDown.to === g.p) g.lastDown = null;
    g.p = g.applied;
    this.note({ kind: 'set', why: `quality picked by hand: the queued step to ${from} dropped, the governor off`, what: profileOf(g.applied).name });
  }
  tier() { return describe(this.gov.knobs()).tier; }
  label() { return describe(this.gov.knobs()).text; }
  // (P137: Settings' line in the player's language — the profile's name by id, q_prof_<id>; the benchmark keeps label())
  labelText(t) { const D = describe(this.gov.knobs()), k = 'q_prof_' + D.id, s = t ? t(k) : k; return s && s !== k && !D.diffs.length ? s : D.text; }
  // the timer query in play, every other frame (the benchmark sets its own)
  timer() { const T = this.G.perf?.gpuTimer; if (!T || !this.on() || this.test) return null; T.stride = 2; return T; }

  // everything from the profile in force; the caller makes the programs
  applyAll() {
    const G = this.G, K = this.gov.knobs();
    G.renderer.setQuality('high');   // (the base the knobs override: High's pixel ratio)
    G.renderer.setKnobs(K);
    G.env?.setShadowMap(K.map);
    G.syncLamps();
    if (G.world?.detail?.q !== K.veg) { G.world?.setDetail?.(K.veg); if (G.world?.detail) G.world.detail.q = K.veg; }
    if (G.shadowCull) { G.shadowCull.quality = K.casters; G.shadowCull.setCell(cellFor('high')); }
    if (G.farCull) { G.farCull.anim.eco = K.anim === 'eco' || K.anim === 'deep'; G.farCull.anim.deep = K.anim === 'deep'; G.farCull.partPx = K.detail === 'near' ? 2.5 : 0.75; G.farCull.partNear = K.detail === 'near' ? 12 : 30; }
    G.settings.quality = describe(K).tier;
    W260.setQuality(G.settings.quality);   // (WATER-260, ?water260=1: the sea for Auto's tier; off, nothing)
    if (G._applied) G._applied.quality = G.settings.quality;   // (the tier moved with the knobs: nothing for applySettings to redo)
  }
  // a governor decision: queued (nothing visible changes now); Settings' line names what waits
  changed() { if (this.G.screen === 'settings') this.G.syncSettingsUI?.(); }
  // the queued profile takes effect: true when the programs must be made (the caller holds the frame)
  // (PERF-167 A: a menu commits only a profile whose programs are ready — prepared in idle play, or the same as now;
  //  otherwise the profile waits for the next commit point, play going on as it was)
  // (PERF-200: without parallel compiling — nothing prepared — only the pause screen commits of the menus, its compiles
  //  under it; the inventory and the map, opened mid-fight or mid-walk, never do: the step waits for the pause or the next
  //  scene change)
  commit(why) {
    if (!this.on() || !this.gov.pending().length) return false;
    if (MENUS.has(why) && (this.canPrepare() ? !this.ready(this.gov.p) : why !== 'pause')) return false;
    this.prep = null;
    const R = this.G.renderer, fx = !!R.fxaa?.enabled, bl = !!R.bloom?.enabled;
    this.gov.commit(why);
    this.applyAll();
    if ((R.fxaa?.enabled && !fx) || (R.bloom?.enabled && !bl)) warmPassPrograms(R.renderer, R.composer);
    this.G.saveSettings?.();
    return true;
  }
  // PERF-167 A: what a profile's programs depend on — the light pool's size and the sun's shadows (on, filter)
  progKey(K) { const G = this.G, S = G.renderer.shadowStateFor(K); return `${G.lampCountFor(K)}|${S.on ? 1 : 0}|${S.type}`; }
  // whether profile p can be applied without making programs in view: the same programs as now, or prepared here
  ready(p) {
    const K = knobsAt(p), key = this.progKey(K);
    return key === this.progKey(this.gov.knobs()) || !!this.prepDone?.has(key + '|' + (this.G.room?.id || 'citadel'));
  }
  // the profile to prepare: the queued one (nothing ahead of the governor: a step is prepared once it is decided)
  prepTarget() { const g = this.gov; return g.p !== g.applied ? g.p : null; }
  // (where the driver compiles in parallel — KHR_parallel_shader_compile, which ANGLE gives on Direct3D 11 — the programs
  //  are made off the frame; without it each would be compiled on the spot by the next frame's driver work, a stall in
  //  view: then nothing is prepared in play and a menu commits as before, its compiles under the pause screen)
  canPrepare() { const GL = this.G.renderer?.renderer; return !!GL?.compileAsync && (this.prepAny === true || !!GL.extensions?.has?.('KHR_parallel_shader_compile')); }
  // one idle play frame's share of the preparation (main.js advance: play on show, no scene change, hold or menu).
  // Its compile calls see the profile's lamps and shadows; nothing drawn ever does (each call puts them back). The
  // programs are made for the scene on show; a scene change before they are ready starts over there.
  prepare(ms = PREP_MS) {
    const G = this.G, R = G.renderer, GL = R?.renderer;
    if (!this.on() || !R?.precompileParts || !G.lightPool || !this.canPrepare()) { this.prep = null; return; }
    this.prepDone ??= new Set();
    const p = this.prepTarget();
    if (p == null) return;
    const K = knobsAt(p), key = this.progKey(K), scene = G.room?.id || 'citadel', id = key + '|' + scene;
    if (key === this.progKey(this.gov.knobs())) return;
    let P = this.prep;
    if (!P || P.id !== id) {
      P = this.prep = { p, key, scene, id, ready: this.prepDone.has(id), gen: null, progs: [], made: 0, frames: 0, t0: performance.now() };
      if (P.ready) return;
    }
    if (P.ready) return;
    P.frames++;
    if (!P.gen && !P.done) {
      const n = G.lampCountFor(K), S = R.shadowStateFor(K), pool = new Set(G.lightPool.lights), lamps = [];
      for (let i = 0; i < n; i++) lamps.push(new THREE.PointLight('#ffffff', 0, 1, 2));
      P.gen = R.precompileParts([], R.scene, R.camera, { most: 8,
        lights: (L) => L.filter((l) => !pool.has(l)).concat(lamps),
        state: () => { const sm = GL.shadowMap, e = sm.enabled, t = sm.type; sm.enabled = S.on; sm.type = S.type; return () => { sm.enabled = e; sm.type = t; }; } });
    }
    const list = GL.info.programs, took = (n0) => { for (let i = n0; i < list.length; i++) { P.progs.push(list[i]); P.made++; } };
    if (P.gen) {
      const t0 = performance.now();
      let r;
      do { const n0 = list.length; r = P.gen.next(); took(n0); }
      while (!r.done && r.value !== 'program' && performance.now() - t0 < ms);
      if (r.done) { P.gen = null; P.done = true; P.menus = true; P.k = 0; P.n = 1; }
      return;
    }
    // (WARM-309) then the behaviour menu's portraits (their own scene, drawn to the screen: main.js warmMenus), in one
    // frame (2 new programs on a first change of filter): three keys every program on the shadow filter, so theirs are new
    // on its first change too. A scene change's commit never made them (its warm-up has no warmMenus): the next pause
    // commit made them under the pause screen (tests/programs-in-view.mjs, Medium → Medium-lean), or else the menu's
    // first draw would
    if (P.menus && WARM309) {
      P.menus = false;
      const S = R.shadowStateFor(K), sm = GL.shadowMap, e = sm.enabled, t = sm.type, n0 = list.length;
      sm.enabled = S.on; sm.type = S.type;
      try { G.warmMenus?.(); } finally { sm.enabled = e; sm.type = t; }
      took(n0);
      return;
    }
    // then the sun's depth programs (one per kind of caster: warmup.js), a few kinds a frame, for stand-ins of the scene's
    // lights at the profile's lamp count and its shadow state — drawn apart from the scene (Game.warmShadowsFor)
    if (P.k < P.n) {
      const S = R.shadowStateFor(K);
      if (!S.on || !G.warmShadowsFor) { P.k = P.n = 0; return; }
      const sm = GL.shadowMap, e = sm.enabled, t = sm.type, n0 = list.length;
      sm.enabled = true; sm.type = S.type;
      P.lights ??= this.standIns(G.lampCountFor(K));
      try { P.n = G.warmShadowsFor(P.lights, [P.k, P.k + PREP_KINDS]); } finally { sm.enabled = e; sm.type = t; }
      P.k += PREP_KINDS; took(n0);
      return;
    }
    // (made: ready once the driver has finished them — KHR_parallel_shader_compile; without it three finds them ready)
    if (P.progs.every((x) => !x.isReady || x.isReady())) { P.ready = true; P.ms = Math.round(performance.now() - P.t0); this.prepDone.add(id); P.progs = []; for (const c of P.lights || []) { c.shadow?.dispose?.(); c.dispose?.(); } P.lights = null; }
  }
  // stand-ins of the scene's shown lights (the light pool's replaced by n lamps), for the depth programs' warm-up: what a
  // program reads from the lights is their kinds and counts, and which cast shadows (a small map of their own)
  standIns(n) { return standInLights(this.G.scene, this.G.lightPool.lights, n); }   // (warmup.js; their small shadow maps are freed when the preparation is done: prepare)
  // the post-processing passes' programs for bloom and FXAA on and off, made once (startup, under the loading screen)
  prewarm() {
    const R = this.G.renderer, b = R.bloom, f = R.fxaa;
    if (!R.composer || !b || !f) return;
    const b0 = b.enabled, f0 = f.enabled;
    try { for (const [bb, ff] of [[true, false], [false, true], [true, true], [false, false]]) { b.enabled = bb; f.enabled = ff; warmPassPrograms(R.renderer, R.composer); } }
    finally { b.enabled = b0; f.enabled = f0; }
  }

  // every displayed frame (Game.advance): real (s), work (ms: simulation + render submission, no background jobs)
  frame(real, work) {
    const G = this.G;
    if (!this.on() || this.test) return;
    const now = performance.now(), ms = real * 1000;
    // calibration on the title screen (a first start)
    if (this.cal && !this.cal.done) {
      if (G.state !== 'title' && G.state !== 'loading') { this.cal.done = true; this.note({ kind: 'calibrated', why: 'play started before the title had been measured: the evaluation in play starts from the guess' }); }
      else if (G.state === 'title' && !G.preparing && !G.background && !(typeof document !== 'undefined' && document.hidden)) { const r = this.cal.frame(now, ms, work); if (r) this.calibrated(r); }
      return;
    }
    // a menu over play: a commit point (the pause screen shows the last frame meanwhile)
    if ((G.state === 'pause' || G.state === 'inventory' || G.state === 'map') && !G.benching && this.commit(G.state)) { G.warmGraphics(); return; }
    const play = (G.state === 'play' || G.state === 'dialog') && !G.trans && !G.gfxHold && !G.preparing && !G.background && !G._shownBlack
      && !(typeof document !== 'undefined' && document.hidden) && !G.testFreeze && (!G.benching || G.benchAutoQ);
    const r = this.gov.frame({ t: now, ms, cpu: work, play, scene: G.room?.id || 'citadel' });
    if ((r?.kind === 'settled' || (r?.revert && this.gov.phase === 'hold')) && !G.benching) this.settled();   // (P95: a step back in hold is the session's profile now)
    // the held session's margin, for the next start (written now and then)
    if (this.gov.phase === 'hold' && !G.benching && now - this.storedAt > STORE_EVERY && this.gov.margin() !== !!this.cache[this.key]?.margin) this.store('settled');
  }
  settled() {
    const T = this.gov.trial, E = this.cache[this.key] || {};
    // (a try one profile up that could not hold: not tried again for the next UP_TRY_BLOCK starts)
    const noTry = T?.failed ? UP_TRY_BLOCK : (E.noTry || 0);
    this.store('settled', { p: this.gov.p, noTry });
  }
  calibrated(r) {
    this.calResult = r;
    this.pendingStart = { p: r.p };
    this.note({ kind: 'calibrated', why: `title screen at ${profileOf(r.p0).name}: GPU p90 ${r.gpuMs ?? 'n/a (no timer query)'} ms, CPU p90 ${r.cpuMs} ms, frame p50 ${r.frameMs} ms over ${r.frames} frames`, what: `start at ${profileOf(r.p).name}, evaluated in play` });
    this.store('calib', { p: r.p });
  }
  // play starts (New Game, Continue, Load): the calibration's start, and anything queued (Game.beginPlay holds the
  // first frames for the programs)
  start() {
    if (!this.on() || this.test) return false;
    let any = false;
    if (this.pendingStart) { const P = this.pendingStart; this.pendingStart = null; this.gov.setProfile(P.p, 'calibration: play starts, evaluated in play', { commitNow: true, t: performance.now() }); this.applyAll(); any = true; }
    return this.commit('play starts') || any;
  }
  // plug / unplug (Game.setBattery, before its own warm-up — a commit point): this machine's profile for the new source,
  // or one profile lower (battery) / higher (mains), evaluated
  onPower(bat) {
    const old = this.key; this.key = this.machineKey(bat);
    if (!this.on() || this.test || old === this.key) return;
    const t = performance.now();
    if (!this.fromCache(this.cache[this.key], t)) {
      // (AUTO-FLOOR: a guess never below Medium; already lower stays. P137b: one higher on mains is the rung above on the
      //  same side, Governor.above — from Low, Medium-lean, not the CPU rung between them, as before P137b)
      let p = bat ? Math.max(START_FLOOR, this.gov.applied) : this.gov.above(this.gov.applied) ?? this.gov.applied;
      if (this.gov.skip(p)) p = this.gov.above(p) ?? p;   // (P95: Medium-lean adds nothing on battery: the sharper neighbour)
      this.gov.setProfile(p, `${bat ? 'on battery: one profile lower' : 'plugged in: one profile higher'} (nothing settled for this power source yet), evaluated`, { commitNow: true, t });
      this.source = 'power change';
    }
    this.gov.resetWin(t + 3000);
    this.note({ kind: 'power', why: bat ? 'on battery' : 'plugged in' });
    this.applyAll();
  }
  store(src, E = {}) {
    this.cache = load();
    const prev = this.cache[this.key] || {};
    const p = E.p ?? this.gov.applied;
    this.cache[this.key] = { p, id: profileOf(p).id, src, margin: src === 'settled' ? this.gov.margin() : false, noTry: E.noTry ?? prev.noTry ?? 0, at: new Date().toISOString().slice(0, 16).replace('T', ' ') };
    this.storedAt = typeof performance !== 'undefined' ? performance.now() : 0;
    save(this.cache);
  }
  note(e) { this.gov.note(e); }

  state() {
    return { on: this.on(), governor: this.governing(), test: this.test, source: this.source, key: this.key, cached: this.cache[this.key] || null, calibration: this.cal ? { done: this.cal.done, result: this.calResult || null } : null,
      ...this.gov.state(), log: this.log.slice(-20) };
  }
  // P148: what is drawn now, read from where each part lives (not from a profile): a preset picked by hand, the battery
  // profile's cuts, the automatic resolution's factor of the moment
  live() {
    const G = this.G, R = G.renderer, sm = R.renderer?.shadowMap, map = G.env?.sun?.shadow?.mapSize?.x;
    const ms = R.composer?.renderTarget1?.samples ?? 0, FC = G.farCull, L = G.lightPool?.lights?.length;
    const filter = !sm?.enabled ? 'no shadows' : sm.type === THREE.PCFSoftShadowMap ? 'soft shadows' : sm.type === THREE.BasicShadowMap ? 'basic shadow filter (battery)' : 'plain shadow edges';
    const anim = !FC ? '?' : FC.anim.deep ? 'far people animated at half rate from 15 m, a third beyond 25 m' : FC.anim.eco ? 'far people animated at half rate' : 'full-rate animation';
    return `${G.settings.quality} preset (by hand): pixel ratio ${+R.renderer.getPixelRatio().toFixed(2)} × ${Math.round(R.effScale() * 100)} % now, ${ms ? `MSAA ${ms}×` : 'no MSAA'}, ${R.bloom?.enabled ? 'bloom' : 'no bloom'}, ${filter}${sm?.enabled && map ? `, shadow map ${map}` : ''}${sm?.enabled && G.shadowCull ? `, ${G.shadowCull.quality} small shadows` : ''}, ${L ?? '?'} lamps, ${anim}, ${FC && FC.partPx > 1 ? 'far small parts dropped' : 'full far detail'}${R.battery && R.batteryCuts ? ' · battery profile' : ''}`;
  }
  // for the benchmark's report
  report() {
    const S = this.state(), out = [];
    out.push(`quality: ${this.on() ? `Auto — ${S.label}${S.pending.length ? ` (→ ${profileOf(S.p).name} at the next scene change or menu)` : ''} · ${S.phase === 'hold' ? 'held' : `evaluating (${S.eval?.s ?? 0} s, ${S.eval?.scenes ?? 0} scene${S.eval?.scenes === 1 ? '' : 's'})`}` : `${this.G.settings.quality} (chosen by hand${this.G.settings.qualityChosenByHand ? '' : '?'})`} · governor ${this.test ? 'off (automated test)' : this.governing() ? 'on' : 'off (quality picked by hand)'} · GPU timer in play: ${S.gpuTimer ? 'yes' : 'no'}`);
    // (P148: with a quality picked by hand the governor's profile is not in force: the line reads what the renderer, the
    //  sun's shadow map, the lamps, the vegetation and the far culling run now)
    out.push(`  runs: ${this.on() ? spell(S.applied) : this.live()}`);
    out.push(`  start: ${this.source}${S.cached ? ` · cached for this machine (${S.cached.src}${S.cached.margin ? ', room to spare' : ''}, ${S.cached.at}): ${profileOf(S.cached.p).name}` : ' · nothing cached for this machine'}${this.calResult ? ` · title calibration: GPU p90 ${this.calResult.gpuMs ?? (this.calResult.gpuAside ? `set aside (${this.calResult.gpuAside} frames after keep-alive marks)` : 'n/a')} ms, CPU p90 ${this.calResult.cpuMs} ms, frame p50 ${this.calResult.frameMs} ms (at ${profileOf(this.calResult.p0).name}) → ${profileOf(this.calResult.p).name}` : ''} · key ${this.key}`);
    // (PERF-200: whether the next step's programs can be made ahead in idle play here, and how far that got)
    if (this.on() && !this.test) { const GL = this.G.renderer?.renderer, P = this.prep; out.push(`  prepare: KHR_parallel_shader_compile ${GL?.extensions?.has?.('KHR_parallel_shader_compile') ? 'yes' : 'NO'} · ${this.canPrepare() ? 'the next step is prepared in idle play, a menu commits it once ready' : 'nothing prepared: a step waits for the pause screen or a scene change'}${P ? ` · ${profileOf(P.p).name} for ${P.scene}: ${P.ready ? `ready (${P.made} programs, ${P.frames} frames, ${P.ms} ms)` : `${P.made} programs made over ${P.frames} frames`}` : ''}`); }
    if (S.last) out.push(`  last window: ${S.last.kind}${S.last.late ? ' (on time, but past the next refresh: shown late under the limit)' : ''} · ${S.last.fps} fps · frame p90 ${S.last.p90} ms · CPU p90 ${S.last.cpu ?? '?'} ms · GPU p90 ${S.last.gpu ?? 'n/a'} ms${S.last.gka ? ` (${Math.round(100 * S.last.gka)} % measured after a keep-alive mark${S.last.suspect ? ': late by that reading alone — a step down for it waits for the ladder\'s verdict, never in hold' : ''})` : ''} · missed ${Math.round(100 * S.last.miss)} %`);
    if (S.noHelp && Object.keys(S.noHelp).length) out.push(`  no further step down this session for ${Object.entries(S.noHelp).map(([k, p]) => `${k.toUpperCase()} pressure below ${profileOf(p).name}`).join(', ')} (a step down there bought nothing: P95)`);
    return out;
  }
}
// (the profile's knobs, for tests and the benchmark)
export { knobsAt };
