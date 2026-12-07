// WARM-309 (ORDER-115 on the real GPUs: the FIRST switch to Medium or Balanced in a session froze the game for 2.0–2.7 s —
// GTX 1050 Medium 2033 ms, Balanced 2533 ms at 1920; UHD 630 Balanced 2686 ms — and each brought ~105 new programs; later
// switches ≤ 0.4 s). A preset's programs differ from every other preset's by what three.js keys every lit program on:
// the light pool's size (lightpool.js POOL_SIZE: 2 / 4 / 6 / 8) and the sun's shadows (off on Low; PCF on Medium, PCF soft
// on Balanced and High). Neither can be shared without changing a preset's cost or look, so the programs are new on a
// preset's first use. Before, the preset was applied at once and the frame held (main.js warmGraphics: nothing drawn for
// up to 4 s while three's compileAsync waited) after a synchronous shadow warm-up that drew — and so compiled and linked
// on the spot — every caster kind's depth program and its material's program (warmup.js warmShadowPrograms).
// Now, where the driver compiles in parallel (KHR_parallel_shader_compile: ANGLE on Direct3D 11 gives it), a preset
// picked by hand is applied only once its programs are ready. Meanwhile the game goes on drawing the preset it shows:
//   1. the scene's programs for the new preset's lamps and shadows, made a few a frame without applying it (the same
//      way Auto prepares its next rung: renderer.js precompileParts' opts, autoapply.js prepare), the driver compiling
//      them off the main thread;
//   1b. the behaviour menu's portrait programs (keyed on the shadow filter too);
//   1c. (with 1) the sea, its fish and the sky dome as the new preset has them: Low swaps them by material, not by key,
//      so they were made at the commit (hidden stand-ins in the scene while it waits: looks);
//   2. a wait until the driver reports them all finished (COMPLETION_STATUS: never a blocking query);
//   3. the sun's depth programs for stand-ins of the new lights (main.js warmShadowsFor), a few caster kinds a frame;
//   4. the preset applied (main.js commit309: applyGraphics + the old warm-up, which then finds its programs made).
// Settings shows and stores the new preset at once; what is drawn follows it when it is ready (Game.gfxQ: the preset on
// show, for the per-frame readers of the preset). Never longer than GIVE_UP ms: then it is applied as before.
// Not used (as before): Auto, the 1997 look's own changes, loading, the tests' fixed stepping, no parallel compiling.
// `?warm309=old`: the game before it.
import * as THREE from 'three';
import { poolSize } from './lightpool.js';
import { standInLights } from './warmup.js';
import { W260 } from './water260.js';
import { SKY261 } from './sky261.js';
import { presetKey } from './low613.js';   // (LOW-613: the menu's Low is the new Low's row: shadows, 4 lamps, the new sea and dome)

const SEARCH = typeof location !== 'undefined' ? location.search : '';
export const WARM309 = !/[?&]warm309=old\b/.test(SEARCH);
const GIVE_UP = 8000;   // ms of frames stepped: still not ready (a slow driver), applied as before (the hold)
const PER_FRAME = 6, FRAME_MS = 4, KINDS = 3;   // new programs and ms a frame (step 1); caster kinds a frame (step 3)

export class PresetWarm {
  // (any: prepare without the extension too; minMs: a frame's least share — both for the tests on a software renderer)
  // (giveUp: ms; trace: each step's phase, ms and programs kept on the job — a probe's)
  constructor(G) { this.G = G; this.job = null; this.log = []; this.any = false; this.minMs = 0; this.giveUp = GIVE_UP; this.trace = false; }
  // where this can run: three's compile in parts, the light pool, and a driver that compiles in parallel (`any`: the
  // tests, everywhere)
  can() {
    const G = this.G, R = G.renderer, GL = R?.renderer;
    return WARM309 && !!GL?.compileAsync && !!R.precompileParts && !!G.lightPool && !!G.warmShadowsFor && (this.any === true || !!GL.extensions?.has?.('KHR_parallel_shader_compile'));
  }
  // what preset q's programs depend on (main.js lampCount, renderer.js applyDerived)
  stateOf(q) {
    q = presetKey(q);
    const R = this.G.renderer, bat = R.battery && R.batteryCuts && !R.retro;
    const S = R.shadowStateFor({ shadows: q !== 'low', filter: q === 'high' || q === 'balanced' ? 'soft' : 'pcf' });
    return { lamps: poolSize(q, bat), on: S.on, type: S.type };
  }
  key(S) { return `${S.lamps}|${S.on ? 1 : 0}|${S.type}`; }
  // a preset picked by hand: true when its application waits here (the caller applies nothing now)
  begin(from, to) {
    this.end('replaced');
    if (!this.can() || !from || from === to) return false;
    const A = this.stateOf(from), B = this.stateOf(to);
    if (this.key(A) === this.key(B)) return false;   // (the same programs: nothing to wait for)
    this.job = { from, to, B, phase: 'main', act: 0, last: null, gen: null, progs: [], made: 0, depth: 0, k: 0, n: 1, frames: 0, t0: performance.now() };
    return true;
  }
  cancel() { this.end('cancelled'); }
  // applied now (the old way: the caller's hold makes what is left)
  flush() { if (this.job) this.commit('flushed'); }
  end(why) {
    const J = this.job; if (!J) return;
    this.job = null;
    for (const c of J.lights || []) { c.shadow?.dispose?.(); c.dispose?.(); }
    J.looks?.removeFromParent();   // (its materials are kept: the sea's two, the dome's copies — a program's last user
                                   //  disposed would free it before the commit uses it)
    this.log.push({ to: J.to, from: J.from, why, ms: Math.round(performance.now() - J.t0), frames: J.frames, made: J.made, depth: J.depth, ...(J.trace ? { trace: J.trace } : {}) });
    if (this.log.length > 20) this.log.shift();
  }
  commit(why) { const J = this.job; this.end(why); if (J) this.G.commit309?.(); }
  // once a frame (main.js advance); ms: the time it may take of this frame
  step(ms = FRAME_MS) {
    const J = this.job, G = this.G;
    ms = Math.max(ms, this.minMs);
    if (!J) return;
    if (G.preparing || G.gfxHold || G.trans) return;   // (a load, a hold or a scene change: on after it)
    J.frames++;
    // (the time it has had: frames stepped here, each counted at most 100 ms — a hidden tab or a scene change is not waiting)
    const now = performance.now(); J.act += Math.min(100, now - (J.last ?? now)); J.last = now;
    if (J.act > this.giveUp) { this.commit('gave up waiting'); return; }
    // (the power source or the look changed meanwhile: the programs it needs now)
    if (this.key(this.stateOf(J.to)) !== this.key(J.B)) { const { from, to, t0 } = J; if (this.begin(from, to)) { this.job.t0 = t0; this.job.act = J.act; } else this.commit('state changed'); return; }
    const R = G.renderer, GL = R.renderer, list = GL.info.programs, B = J.B;
    if (this.trace) { const t0 = performance.now(), p0 = list.length, ph = J.phase; try { this.run(J, ms); } finally { (J.trace ??= []).push([ph, +(performance.now() - t0).toFixed(1), list.length - p0]); } return; }
    this.run(J, ms);
  }
  run(J, ms) {
    const G = this.G, R = G.renderer, GL = R.renderer, list = GL.info.programs, B = J.B;
    if (J.phase === 'main') {
      // (1) the scene's programs for B's lamps and shadows: its compile calls see them, nothing drawn ever does
      if (!J.gen) {
        J.looks ??= this.looks(J.to);
        const pool = new Set(G.lightPool.lights), lamps = [];
        for (let i = 0; i < B.lamps; i++) lamps.push(new THREE.PointLight('#ffffff', 0, 1, 2));
        J.gen = R.precompileParts([], R.scene, R.camera, { most: 8,
          lights: (L) => L.filter((l) => !pool.has(l)).concat(lamps),
          state: () => { const sm = GL.shadowMap, e = sm.enabled, t = sm.type; sm.enabled = B.on; sm.type = B.type; return () => { sm.enabled = e; sm.type = t; }; } });
      }
      const t0 = performance.now(); let r, n = 0;
      do { const n0 = list.length; r = J.gen.next(); for (let i = n0; i < list.length; i++) { J.progs.push(list[i]); J.made++; n++; } }
      while (!r.done && n < PER_FRAME && performance.now() - t0 < ms);
      if (r.done) { J.gen = null; J.phase = 'menus'; }
      return;
    }
    if (J.phase === 'menus') {
      // (1b) the behaviour menu's portraits (their own scene, drawn to the screen: main.js warmMenus): their programs are
      // keyed on the shadow filter too — the two a commit made on the first change to PCF, in tests/warm309.mjs
      const sm = GL.shadowMap, e = sm.enabled, t = sm.type, n0 = list.length;
      sm.enabled = B.on; sm.type = B.type;
      try { G.warmMenus?.(); } finally { sm.enabled = e; sm.type = t; }
      for (let i = n0; i < list.length; i++) { J.progs.push(list[i]); J.made++; }
      J.phase = 'ready';
      return;
    }
    if (J.phase === 'ready') {
      // (2) finished by the driver (three's isReady: COMPLETION_STATUS_KHR, a query that does not wait)
      for (let i = J.progs.length - 1; i >= 0; i--) if (!J.progs[i].isReady || J.progs[i].isReady()) J.progs.splice(i, 1);
      if (!J.progs.length) J.phase = B.on ? 'depth' : 'apply';
      return;
    }
    if (J.phase === 'depth') {
      // (3) the sun's depth programs, a few caster kinds a frame, for stand-ins of the scene's lights at B's lamps,
      // drawn apart from the scene (these draws make their programs on the spot: small ones, a few a frame)
      const sm = GL.shadowMap, e = sm.enabled, t = sm.type, n0 = list.length;
      sm.enabled = true; sm.type = B.type;
      J.lights ??= standInLights(G.scene, G.lightPool.lights, B.lamps);
      try { J.n = G.warmShadowsFor(J.lights, [J.k, J.k + KINDS]); } finally { sm.enabled = e; sm.type = t; }
      J.k += KINDS; J.depth += list.length - n0; J.made += list.length - n0;
      if (J.k >= J.n) J.phase = 'apply';
      return;
    }
    // (4) everything made: the preset applied (its own warm-up finds it all ready)
    this.commit('ready');
  }
  // (1c) what a preset changes by material, not by its programs' key: Low (and back from it) swaps the sea (water260.js
  // W260.setQuality: today's on Low, its fish taken out) and the sky dome's fragment shader (sky261.js SKY261.sync), and
  // only at the commit, so their programs were made under its hold (tests/warm309.mjs: the 2 at Low's first commit).
  // Hidden stand-ins with preset q's sea, fish and dome, in the scene while the job runs: step 1's compile walk (it walks
  // hidden objects) makes their programs with the rest, for the same lights, fog, shadows and target. null: nothing to add
  looks(q) {
    q = presetKey(q);
    const G = this.G, env = G.env, out = [];
    const put = (o, mat) => { const m = new THREE.Mesh(o.geometry, mat); m.receiveShadow = o.receiveShadow; m.castShadow = false; m.frustumCulled = false; m.name = 'warm309:' + (o.name || mat.type); out.push(m); };
    const sea = W260.matFor?.(q);
    if (sea && env?.water && env.water.material !== sea) {
      put(env.water, sea);
      if (sea === W260.mat) { const seen = new Set(); for (const f of W260.fish || []) if (f.mesh && !seen.has(f.mesh.material)) { seen.add(f.mesh.material); put(f.mesh, f.mesh.material); } }
    }
    const dm = env?.clouds?.material, fs = dm?.uniforms?.uLsSky ? SKY261.fsFor?.(q, G.settings.visual) : null;
    if (fs && dm.fragmentShader !== fs) {
      // (a copy of the dome's material with q's shader, its uniforms shared, kept: the live one is never swapped)
      let c = (this.domes ??= new Map()).get(fs);
      if (!c) { c = new THREE.ShaderMaterial(); c.copy(dm); c.uniforms = dm.uniforms; c.fragmentShader = fs; this.domes.set(fs, c); }
      put(env.clouds, c);
    }
    if (!out.length) return null;
    const g = new THREE.Group(); g.name = 'warm309:looks'; g.visible = false; g.userData.keep = true; g.add(...out);
    G.scene.add(g);
    return g;
  }
  state() { const J = this.job; return { on: WARM309, can: this.can(), job: J && { from: J.from, to: J.to, phase: J.phase, frames: J.frames, made: J.made, depth: J.depth, waiting: J.progs.length, ms: Math.round(performance.now() - J.t0) }, log: this.log.slice(-5) }; }
}
