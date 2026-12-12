// REACH-274 (P162 again, PLAN-NEXT stage 6 item 3: "interacting with crates and doors needs a very exact stance and angle").
// src/main.js findInteractable / decidePick / giverInReach. One boot, chapter 1 (fixture base-03) on Citadel; the same spots
// read with the rule off (game.reach274 = false: exactly ?reach274=old) and on.
//   S  five real things — a container (crates / barrels), a door, a chest, a valve, a sign —: round each, 8 directions,
//      from where his body stops to 1.2 m past the thing's own reach, his facing turned 0 / 25 / 45 / 65 / 80° off it
//      (both ways): where he can stand, how often the thing is offered, before and after
//   S1 the share offered goes up for every thing (a wider band, a wider angle)
//   S2 no new mis-pick: at every stance where anything was offered before, exactly the same is offered now; where nothing
//      was, only the thing itself (or another thing nearer him) — never a person
//   K  by keys (classic: forward the way he faces): from 3 m off, walked up beside the thing (his line 0.7 m past it), Up
//      released 0.8 m past its own reach (or where his body stopped), E pressed: the thing is used (a talk, a scene, a search, a
//      step up to it). Before and after.
// Env: SERVE=1 as the other suites. Positions for S are set directly (a probe of the picker); K is by input.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const ORIGIN = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
const j = JSON.parse(fs.readFileSync(FIX + 'base-03.save.json', 'utf8')); for (const o of j.origins || []) o.origin = ORIGIN;
const { browser, page } = await launch({ storageState: j });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'continue');
await ev(() => { P.settle(); const G = game; if (G.room) { G.exitRoom({ x: -40, z: 60, a: 0 }, true, true); for (let i = 0; i < 200 && (G.trans || G.room); i++) G.step(1 / 30); } G.step(0.5); G.settings.controls = 'classic'; G.tutorial && (G.tutorial.tips = false); });

const T = await ev(() => {
  const G = game, W = G.world, f = G.flags, h = G.hero;
  f.c1_task = true;
  // (a valve still shut: chapter 1's water task)
  if (W.valves?.length && W.valves.every((v) => v.open)) W.valves[0].open = false;
  if (W.chest) W.chest.open = false;
  // the things on offer here, as findInteractable's consider sees them (its point and reach)
  const things = [];
  let px = NaN, pz = NaN;
  const dist = (x, z) => { px = x; pz = z; return 0; };
  const consider = (d, max, o) => { const x = px, z = pz; px = pz = NaN; if (x === x && o.kind !== 'npc' && o.kind !== 'pet') things.push({ kind: o.kind, x, z, max }); };
  for (const s of W.signs) consider(dist(s.x, s.z), 2.0, { kind: 'sign' });
  G.story.interactables(consider, dist); G.story.chapters[0].baseInteractables(consider, dist, G.story.cur);
  const near = (list, x, z) => list.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
  const P0 = { x: h.pos.x, z: h.pos.z };
  const gv = W.givers.find((g) => /crate/.test(g.id)) || W.givers.find((g) => g.id === 'quay-barrels') || W.givers[0];
  const out = {
    crate: gv ? { kind: 'giver', id: gv.id, x: gv.x, z: gv.z, max: gv.r } : null,
    door: near(things.filter((t) => t.kind === 'locked' || t.kind === 'shut'), P0.x, P0.z) || null,
    chest: things.find((t) => t.kind === 'chest') || null,
    valve: near(things.filter((t) => t.kind === 'valve'), P0.x, P0.z) || null,
    sign: near(things.filter((t) => t.kind === 'sign'), P0.x, P0.z) || null,
  };
  window.R274 = {
    // what E would use here: 'kind@x,z', 'giver@id', 'npc:id' or null
    offered() {
      const it = G.findInteractable();
      if (!it) { const g = h.onGround ? G.giverInReach() : null; return g ? 'giver@' + g.id : null; }
      if (it.kind === 'npc') return 'npc:' + it.npc.def.id;
      const C = G._pick, i = C.o.indexOf(it);
      return i >= 0 && i < C.n && C.x[i] === C.x[i] ? it.kind + '@' + C.x[i].toFixed(2) + ',' + C.z[i].toFixed(2) : it.kind + '@?';
    },
    key: (t) => (t.kind === 'giver' ? 'giver@' + t.id : t.kind + '@' + t.x.toFixed(2) + ',' + t.z.toFixed(2)),
    stand(x, z) {
      const y = G.physics.groundAt(x, z, h.pos.y + 2);
      if (!Number.isFinite(y) || (G.physics.overlapAt?.(x, z, y, h.radius ?? 0.4) ?? 0) > 0.01) return false;
      h.pos.set(x, y, z); h.onGround = true; return true;
    },
    // S: the stance sweep for one thing
    sweep(t) {
      const key = R274.key(t), offs = [0, 25, -25, 45, -45, 65, -65, 80, -80];
      const res = { key, n: 0, old: 0, now: 0, byOff: {}, changed: [], wrong: [], far: { old: 0, now: 0 } };
      for (let k = 0; k < 8; k++) {
        const b = (k * Math.PI) / 4;
        for (let r = 0.4; r <= t.max + 1.2; r += 0.15) {
          const x = t.x + Math.sin(b) * r, z = t.z + Math.cos(b) * r;
          if (!R274.stand(x, z)) continue;
          const toT = Math.atan2(t.x - x, t.z - z);
          for (const o of offs) {
            h.angle = toT + (o * Math.PI) / 180;
            G.reach274 = false; const a = R274.offered();
            G.reach274 = true; const c = R274.offered();
            res.n++;
            const B = (res.byOff[Math.abs(o)] ||= { n: 0, old: 0, now: 0 }); B.n++;
            if (a === key) { res.old++; B.old++; if (r > t.max) res.far.old++; }
            if (c === key) { res.now++; B.now++; if (r > t.max) res.far.now++; }
            if (a && c !== a) res.changed.push(`${k * 45}°/${r.toFixed(2)}/${o}: ${a} → ${c}`);
            if (!a && c && c !== key) {
              // (another thing nearer him than this one may rightly answer; a person never)
              // (another thing or container nearer him than this one may rightly answer — it is the nearer one he faces —, and
              //  past this one's own wide band anything in reach may; a person never)
              const m = /@(-?[\d.]+),(-?[\d.]+)$/.exec(c), g = /^giver@/.test(c) ? G.givers().find((q) => 'giver@' + q.id === c) : null;
              const cd = g ? Math.hypot(g.x - x, g.z - z) : m ? Math.hypot(+m[1] - x, +m[2] - z) : null;
              // (or one he faces more squarely than this one: turned 80° off it, the barrel ahead of him is his)
              const ox = g ? g.x : m ? +m[1] : x, oz = g ? g.z : m ? +m[2] : z, aimOf = (px, pz) => ((px - x) * Math.sin(h.angle) + (pz - z) * Math.cos(h.angle)) / (Math.hypot(px - x, pz - z) || 1);
              if (/^npc:/.test(c) || cd == null || (cd > r + 0.3 && r <= t.max + 0.9 && !(aimOf(ox, oz) > aimOf(t.x, t.z)))) res.wrong.push(`${k * 45}°/${r.toFixed(2)}/${o}: ${c} (${cd?.toFixed(2)} m)`);
            }
          }
        }
      }
      return res;
    },
  };
  return out;
});
console.log('things:', JSON.stringify(T));
const names = Object.keys(T).filter((n) => T[n]);
check('S0 five real things found on Citadel in chapter 1 (a container, a door, a chest, a valve, a sign)', names.length === 5, T);
const S = {};
for (const n of names) {
  S[n] = await ev((t) => R274.sweep(t), T[n]);
  const s = S[n];
  console.log(`S ${n} ${s.key}: ${s.n} stances, offered before ${s.old} (${Math.round((100 * s.old) / s.n)} %), now ${s.now} (${Math.round((100 * s.now) / s.n)} %); past its own reach ${s.far.old} → ${s.far.now}; by angle off ` +
    Object.entries(s.byOff).map(([o, B]) => `${o}°: ${B.old}→${B.now}/${B.n}`).join(', '));
}
check('S1 every thing is offered from more stances now (further, and turned further off it)', names.every((n) => S[n].now > S[n].old), Object.fromEntries(names.map((n) => [n, [S[n].old, S[n].now, S[n].n]])));
check('S2 no new mis-pick: wherever something was offered before the same is offered now, and where nothing was, never a person or a further thing',
  names.every((n) => !S[n].changed.length && !S[n].wrong.length), Object.fromEntries(names.map((n) => [n, { changed: S[n].changed.slice(0, 6), wrong: S[n].wrong.slice(0, 6) }])));

// K: by keys
const K = {};
for (const n of names) {
  K[n] = {};
  for (const on of [false, true]) {
    K[n][on ? 'now' : 'old'] = await ev(({ t, on }) => {
      const G = game, h = G.hero, I = G.input, key = R274.key(t);
      G.reach274 = on;
      P.settle();
      // (the same thing for both runs: the container not yet searched, the chest shut)
      if (t.kind === 'giver') G.searched = G.searched.filter((q) => !(typeof q === 'string' && q.endsWith(':' + t.id)));
      if (t.kind === 'chest') G.world.chest.open = false;
      // a start 3 m off with room to walk, his line passing 0.7 m beside the thing
      for (let k = 0; k < 16; k++) {
        // (SUITE-SWEEP-612: a dialogue that opened during the sweep (put down north of the valve, a talk began: the hero in
        //  'talk') was left open, and every later start stood still with Up held; read to its end first, as a player would)
        if (G.state !== 'play') P.settle();
        const b = (k * Math.PI) / 8, sx = t.x + Math.sin(b) * 3, sz = t.z + Math.cos(b) * 3;
        if (!R274.stand(sx, sz)) continue;
        const ux = (t.x - sx) / 3, uz = (t.z - sz) / 3, ax = t.x - uz * 0.7, az = t.z + ux * 0.7;
        h.angle = Math.atan2(ax - sx, az - sz); h.vel?.set?.(0, 0, 0); G.step(0.2);
        if (Math.hypot(h.pos.x - sx, h.pos.z - sz) > 0.3) continue;
        // walk: Up held until he is 0.8 m past the thing's own reach (between the old band, +0.5 m, and the new, +0.9 m),
        // passes his nearest, or stops
        I.keys.add('ArrowUp');
        let tt = 0, still = 0, lx = h.pos.x, lz = h.pos.z, dPrev = 9;
        while (tt < 3 && G.state === 'play') {
          G.step(1 / 30); tt += 1 / 30;
          const d = Math.hypot(h.pos.x - t.x, h.pos.z - t.z);
          if (d < t.max + 0.8 || d > dPrev + 0.01) break;
          dPrev = d;
          const mv = Math.hypot(h.pos.x - lx, h.pos.z - lz); lx = h.pos.x; lz = h.pos.z; still = mv < 0.004 ? still + 1 : 0; if (still > 8) break;
        }
        I.keys.delete('ArrowUp');
        for (let i = 0; i < 10 && h.speed > 0.2; i++) G.step(1 / 30);
        G.step(0.3);
        const d = +Math.hypot(h.pos.x - t.x, h.pos.z - t.z).toFixed(2);
        if (d > t.max + 1.0) continue;   // (blocked on the way — a wall, a stall —: not an approach; the next direction)
        const ta = Math.atan2(t.x - h.pos.x, t.z - h.pos.z); let off = ((h.angle - ta) * 180) / Math.PI; off = Math.round(((off + 540) % 360) - 180);
        const prompt = document.querySelector('#prompt.show')?.textContent.trim() || '', offered = R274.offered();
        const searched0 = G.searched.length;
        P.tap('KeyE', 0.1);
        let used = false;
        // (used: the container searched; another thing's talk, scene or found item, his steps to it or his hands on it — a hop is not)
        for (let i = 0; i < 40 && !used; i++) { used = t.kind === 'giver' ? G.searched.length > searched0 : G.state !== 'play' || !!h.steer || (offered === key && h.actT > 0); if (!used) G.step(0.05); }
        const st = G.state;
        P.settle();
        return { from: k * 22.5, d, off, prompt, offered, mine: offered === key, used, state: st };
      }
      return { none: 'no approach with room' };
    }, { t: T[n], on });
  }
  console.log(`K ${n}: before ${JSON.stringify(K[n].old)} | now ${JSON.stringify(K[n].now)}`);
}
check('K by keys, walked up beside each thing (not straight at it) and E pressed where he stopped: each is used now', names.every((n) => K[n].now.mine && K[n].now.used), K);
await browser.close();
done();
