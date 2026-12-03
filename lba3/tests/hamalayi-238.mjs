// HAMALAYI-238 (P238, the main tester: "on the Hamalayi the glider left him at the bottom and he could not use the lift up
// to the monastery"; src/game/story/hamlift.js). After chapter 6 nothing offered the rope lift: a load puts the platform
// at the top, and the glider field and the Dino-Fly's stop are at the cliff's foot. Now the lift works by hand.
//   A  chapter 7 (base-10, in the monastery's yard): onto the platform at the top by keys, "Go Down", E rides it down;
//      off it at the foot it winds back up (the top is its rest); at the winch "Call" brings it down; on it "Go Up", E
//      rides it up; off it by keys onto the terrace, to the monastery's gate. A save on it loads at its landing, and
//      off it a save is where he stands
//   B  chapter 7, the glider's arrival at the foothills (the travel point the glider network lands at): walked by keys
//      from the landing to the winch (across the felled tree, through Lhar), call, ride up, to the gate
//   C  a late chapter (new-13-ham: Baldino's network, on Desert Island): the glider to the Hamalayi's field, then the same
//   D  chapter 6 after the climb (new-09-top, c6_up): flown out and back to the field, the lift brings him up
//   E  chapter 6 before the climb (new-09-lift): the winch's own prompt (chapter 6's, passline.js) by keys, nothing of
//      this module in the way
// ONLY=ABCDE. SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ONLY = (process.env.ONLY || 'ABCDE').toUpperCase();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

const boot = async (fixture) => {
  const fx = fs.readFileSync(path.join(HERE, `fixtures/campaign/${fixture}.save.json`), 'utf8').replace(/http:\/\/localhost:\d+/g, new URL(URL0).origin);   // (fixtures were kept at several ports)
  const F = path.join(os.tmpdir(), `ham238-${fixture}-${process.pid}.json`); fs.writeFileSync(F, fx);
  const b = await launch({ width: 960, height: 540, storageState: F });
  fs.unlinkSync(F);
  b.page.setDefaultTimeout(300000);
  await open(b.page, '?nocine'); await menu(b.page, 'continue');
  await b.page.evaluate(() => { for (let i = 0; i < 120 && (game.state !== 'play' || game.trans); i++) { game.step(0.1); if (game.state === 'dialog') game.input.taps.add('KeyE'); } });
  await b.page.evaluate(helpers);
  return b;
};

// ---- the page's helpers (window.HT)
const helpers = () => {
  const G = window.game, I = G.input;
  const M = () => G.regions.built('hamalayi'), L = () => M().lift, HL = () => G.story.hlife.lift;
  window.HT = {
    pick: () => { const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label, act: it.act ?? null } : null; },
    st: () => ({ state: G.state, room: G.room?.id ?? null, x: +G.hero.pos.x.toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +G.hero.pos.z.toFixed(2), onGround: G.hero.onGround, liftY: +L().y.toFixed(2), y0: +L().y0.toFixed(2), y1: +L().y1.toFixed(2), ch: G.story.cur?.key }),
    // a walk by keys (the harness's A* and Classic steering), the dialogs on the way read
    go: (x, z, tol = 0.5, maxT = 60) => {
      let r = null;
      for (let k = 0; k < 4; k++) { r = P.go(x, z, { tol, maxT, fight: true, run: false }); P.release(); if (G.state === 'dialog') P.settle(); if (Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z) < tol + 0.3) break; }
      G.step(0.3);
      return { r: r?.r, d: +Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z).toFixed(2), ...HT.st() };
    },
    // onto the platform's deck where it is (its middle), by keys
    //  (from the top over the ramp: from its far end at the terrace straight on along it)
    board: () => {
      const P0 = L().pad, T = L().top;
      if (G.hero.pos.y > L().y1 - 1.5) { HT.go(T.x, T.z, 0.5, 60); HT.go(P0.x, P0.z - 2.4, 0.4, 20); }
      return HT.go(P0.x, P0.z + (G.hero.pos.y > L().y1 - 1.5 ? -0.2 : 0.2), 0.4, 30);
    },
    // E; then frames stepped until the ride (or the call) is over: his feet against the deck on each ride frame
    tapE: (maxS = 20) => {
      const before = HT.pick();
      I.taps.add('KeyE'); G.step(1 / 60);
      const F = []; let rode = false;
      for (let i = 0; i < maxS * 30; i++) {
        G.frame(1 / 30, false);
        const on = G.state === 'cutscene';
        if (on) { rode = true; F.push(+(G.hero.pos.y - (L().y + 0.08)).toFixed(3)); }
        const still = Math.abs(L().y - L().y0) < 0.01 || Math.abs(L().y - L().y1) < 0.01;
        if (i > 20 && G.state === 'play' && still && !HL().ride) break;
      }
      G.step(0.3);
      return { before, rode, frames: F.length, maxOff: Math.max(0, ...F.map(Math.abs)), after: HT.pick(), ...HT.st() };
    },
    // where a save made now puts him
    saved: () => { const s = G.snapshot(); return { x: +s.hero.x.toFixed(2), z: +s.hero.z.toFixed(2) }; },
    land: (which) => { const p = L()[which]; return { x: +p.x.toFixed(2), z: +p.z.toFixed(2) }; },
    gate: () => ({ x: M().monastery.gate.x, z: M().monastery.gate.z }),
    winch: () => ({ x: L().winch.x, z: L().winch.z }),
    wait: (s) => { G.step(s); return HT.st(); },
    // the glider's arrival at the Hamalayi's field: the travel point the glider network flies to
    fly: () => { G.story.isles.go('hamalayi_glider'); for (let i = 0; i < 400 && (G.trans || G.state !== 'play'); i++) { G.step(0.1); if (G.state === 'dialog') I.taps.add('KeyE'); } G.step(0.5); const l = G.travel.points.hamalayi_glider.landing; return { d: +Math.hypot(G.hero.pos.x - l.x, G.hero.pos.z - l.z).toFixed(2), ...HT.st() }; },
    // E at the winch when its prompt is up: Call; then the platform's descent waited for
    call: () => { const w = HT.winch(); const g = HT.go(w.x, w.z, 0.9, 120); const p = HT.pick(); if (p?.kind !== 'ham238') return { g, p }; const e = HT.tapE(14); for (let i = 0; i < 100 && Math.abs(L().y - L().y0) > 0.01; i++) G.step(0.1); return { g, p, e, ...HT.st() }; },
  };
};
const ev = (page, f, a) => page.evaluate(f, a);
const near = (a, b, d = 0.6) => Math.hypot(a.x - b.x, a.z - b.z) < d;
const atTop = (s) => Math.abs(s.y - s.y1) < 0.4 && Math.abs(s.liftY - s.y1) < 0.05;
const atFoot = (s) => Math.abs(s.y - s.y0) < 0.6;

// the climb from the foot: Call at the winch, onto the deck, Go Up, off it to the monastery's gate (all by keys)
async function climb(page, tag) {
  const c = await ev(page, () => HT.call());
  log(`${tag} call`, c);
  check(`${tag} at the foot, the winch offers "Call" (the platform up), E brings it down`, c.p?.kind === 'ham238' && c.p.label === 'p_l69_call' && Math.abs(c.liftY - c.y0) < 0.05, c);
  const b = await ev(page, () => HT.board());
  const up = await ev(page, () => HT.tapE());
  log(`${tag} board, ride up`, { b, up });
  check(`${tag} on the deck "Go Up"; E rides him up; in play at the top, feet on the deck all the way`, up.before?.label === 'p_l69_up' && up.rode && up.state === 'play' && atTop(up) && up.maxOff < 0.05, up);
  const g = await ev(page, () => { const t = HT.gate(); return HT.go(t.x, t.z + 1.5, 1.0, 90); });
  check(`${tag} off the platform by keys, on to the monastery's gate`, g.d < 1.6 && Math.abs(g.y - g.y1) < 3 && g.state === 'play', g);
}

// ---------------------------------------------------------------- A: chapter 7, down and up, the rest stop, saves
if (ONLY.includes('A') || ONLY.includes('B')) {
  const { browser, page } = await boot('base-10');
  const s0 = await ev(page, () => HT.st());
  log('A loaded', s0);
  if (ONLY.includes('A')) {
    check('A0 chapter 7 loads in the Hamalayi, the platform at the top', s0.ch === 'observatory' && s0.room === 'hamalayi' && Math.abs(s0.liftY - s0.y1) < 0.05, s0);
    const b = await ev(page, () => HT.board());
    const sv = await ev(page, () => ({ saved: HT.saved(), top: HT.land('top') }));
    check('A1 a save on the platform at the top loads at its top landing', near(sv.saved, sv.top), { b, sv });
    const dn = await ev(page, () => HT.tapE());
    log('A ride down', dn);
    check('A2 on the deck at the top "Go Down"; E rides him down; in play at the foot, feet on the deck all the way', dn.before?.label === 'p_l69_down' && dn.rode && dn.state === 'play' && atFoot(dn) && dn.maxOff < 0.05, dn);
    const off = await ev(page, () => { const p = HT.land('bottom'); const g = HT.go(p.x, p.z + 1.2, 0.5, 30); const s = HT.saved(); const a = HT.wait(8); const g2 = HT.go(p.x - 4, p.z + 6, 0.8, 30); return { g, saved: s, a, g2, w: HT.wait(12) }; });
    check('A3 off it at the foot: a save is where he stands; it waits while he stands by it; once he walks off it winds back up to its rest at the top', near(off.saved, off.g, 0.3) && Math.abs(off.a.liftY - off.a.y0) < 0.05 && Math.abs(off.w.liftY - off.w.y1) < 0.05, off);
    await climb(page, 'A4');
  }
  if (ONLY.includes('B')) {
    const f = await ev(page, () => HT.fly());
    log('B arrival', f);
    check('B0 the glider lands him at the Hamalayi\'s field, in play, at the foot (the platform at the top)', f.d < 3 && f.state === 'play' && f.room === 'hamalayi' && Math.abs(f.liftY - f.y1) < 0.05, f);
    await climb(page, 'B1');
  }
  await browser.close();
}

// ---------------------------------------------------------------- C: a late chapter, from Desert Island by glider
if (ONLY.includes('C')) {
  const { browser, page } = await boot('new-13-ham');
  const f = await ev(page, () => HT.fly());
  log('C arrival', f);
  check('C0 a late chapter: the glider lands him at the Hamalayi\'s field, in play', f.d < 3 && f.state === 'play' && f.room === 'hamalayi', f);
  await climb(page, 'C1');
  await browser.close();
}

// ---------------------------------------------------------------- D: chapter 6 after the climb, out and back by glider
if (ONLY.includes('D')) {
  const { browser, page } = await boot('new-09-top');
  const f = await ev(page, () => HT.fly());
  log('D arrival', f);
  check('D0 chapter 6 after the climb (c6_up): back at the field by glider, in play, the platform at the top', f.ch === 'pass' && f.d < 3 && f.state === 'play' && Math.abs(f.liftY - f.y1) < 0.05, f);
  await climb(page, 'D1');
  await browser.close();
}

// ---------------------------------------------------------------- E: chapter 6 before the climb: its own winch prompt
if (ONLY.includes('E')) {
  const { browser, page } = await boot('new-09-lift');
  const r = await ev(page, () => { const w = HT.winch(); const g = HT.go(w.x, w.z, 0.9, 60); return { g, p: HT.pick() }; });
  check('E0 chapter 6 before the climb: at the winch chapter 6\'s own prompt (Winch), not this module\'s', r.p?.kind === 'ps_winch' && r.p.label === 'p_winch', r);
  await browser.close();
}
done();
