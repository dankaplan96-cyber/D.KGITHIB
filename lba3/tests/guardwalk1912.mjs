// GUARD-WALK-1912 (src/game/story/guardwalk1912.js, story/dig.js; docs/lba-maturity/GUARD-WALK-1912.md): in chapter 4's
// sandstorms the research post's gate guard walks to the bunk cabin and back instead of vanishing. Short, in game time
// (the chapter's own storm clock, nudged to a storm's start or end):
//   1  a storm starts: he is seen walking (at least 2 s), opens the gate as he reaches it, crosses the yard and goes in
//      at the bunk cabin's door (then `stormy`, the cabin shut); the gate stands open
//   2  the storm blows its whole length with the gate open (at least STORM_LEN, 28 s, as before)
//   3  it ends: he comes out of the cabin's door, walks back to his post and shuts the gate behind him
//   4  a storm that ends while he is still on his way in: he turns back to his post, never in; the gate shut again
//   5  Twinsen standing in the gate's way as he comes back: it stays open until Twinsen has stepped out of it
//   6  ?guardwalk=old: gone at once, the gate open at once, as before
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// chapter 4 with Ilka's errand given and the notebook not yet taken (the storms blow), Twinsen outside the post's gate
const fromSave = async (q) => {
  const s = JSON.parse(save('new-07-notebook.save.json'));
  delete s.flags.c4_notebook; s.room = 'desert'; s.hero.x = 3400 + 69.0; s.hero.z = -24.5; s.hero.angle = Math.PI * 0.25; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor;
  const v = JSON.stringify(s);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, cur = G.story.cur, n = G.npcs.find((q) => q.def.id === 'guard');
    window.TT = {
      o, D, cur, n,
      L: (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)],
      // the chapter's storm clock (dig.js: STORM_PERIOD 50, STORM_LEN 28): just before a storm, or at its end
      stormOn: () => { cur.stormT = 50 - 28 + 0.01; },
      stormOff: () => { cur.stormT = 50.01; },
      // step the game t s (30 a second), sampling the guard every 0.1 s
      run: (t, until) => {
        const out = []; let last = null;
        for (let k = 0; k < Math.round(t * 10); k++) {
          for (let j = 0; j < 3; j++) G.step(1 / 30);
          const p = { x: n.pos.x, z: n.pos.z }, moved = last ? Math.hypot(p.x - last.x, p.z - last.z) : 0; last = p;
          out.push({ t: +(k * 0.1 + 0.1).toFixed(1), present: !!n.present, walking: !!n.present && moved > 0.05, seen: !!n.present && G.story.seen(n.pos), at: TT.L(p), st: cur._gw?.st ?? null,
            stormy: !!cur.stormy, storm: !!cur.stormOn, gate: !!D.post.gate.isOpen });
          if (until && until(out[out.length - 1])) break;
        }
        return out;
      },
      sum: (s) => ({ n: s.length, walk: +(s.filter((q) => q.walking).length / 10).toFixed(1), seenWalk: +(s.filter((q) => q.walking && q.seen).length / 10).toFixed(1),
        sts: [...new Set(s.map((q) => q.st))], first: s[0], last: s[s.length - 1] }),
    }; });
};

// ---------------------------------------------------------------- 1–3 a storm: in, its length, out
await fromSave('');
let r = await ev(() => { const { D, cur, n } = TT, o = {};
  o.at0 = { st: cur._gw?.st ?? 'post', present: n.present, at: TT.L(n.pos), post: TT.L(D.npcSpots.guard), gate: D.post.gate.isOpen, gw: !!cur._gw };
  TT.stormOn();
  const s = TT.run(30, (q) => q.st === 'inside');
  o.in = TT.sum(s); o.gateAt = s.find((q) => q.gate)?.t ?? null; o.inAt = s.find((q) => q.st === 'inside')?.t ?? null;
  o.passed = s.some((q) => q.at[0] > D.post.gate.x - TT.o.x + 2);   // (through the gate into the yard)
  o.inside = { present: n.present, stormy: !!cur.stormy, gate: D.post.gate.isOpen, shut: game.story.ihomes?.shutNow?.('post-cabin1') ?? null };
  const w = TT.run(40, (q) => !q.storm); o.window = +(o.inAt != null ? (w.filter((q) => q.storm && q.gate).length / 10 + s.filter((q) => q.storm && q.gate).length / 10) : 0).toFixed(1);
  o.ended = w[w.length - 1];
  const b = TT.run(30, (q) => q.st === 'post'); o.out = TT.sum(b); o.outFirst = b[0];
  b.push(...TT.run(1));
  o.back = { st: cur._gw?.st, present: n.present, at: TT.L(n.pos), d: +Math.hypot(n.pos.x - D.npcSpots.guard.x, n.pos.z - D.npcSpots.guard.z).toFixed(2), gate: D.post.gate.isOpen, stormy: !!cur.stormy };
  o.log = cur._gw?.log?.slice(-12);
  return o;
}).catch((e) => ({ error: String(e) }));
check('1 a storm starts: he walks (seen at least 2 s), opens the gate as he reaches it, crosses the yard and goes in at the bunk cabin\'s door; the gate open, the cabin shut', !r.error && r.at0.st === 'post' && r.at0.present && !r.at0.gate && r.in.walk >= 2 && r.in.seenWalk >= 2 && r.gateAt != null && r.inAt != null && r.gateAt < r.inAt && r.passed && !r.inside.present && r.inside.stormy && r.inside.gate, r);
check('2 the gate stands open while the storm blows, its whole length (at least 28 s, as before)', r.window >= 27.9, { window: r.window, gateAt: r.gateAt, ended: r.ended });
check('3 it ends: he comes out of the cabin\'s door, walks back to his post (seen walking at least 2 s) and shuts the gate behind him', r.outFirst?.present && !r.outFirst.stormy && r.out.walk >= 2 && r.back.st === 'post' && r.back.present && r.back.d < 0.7 && !r.back.gate, { outFirst: r.outFirst, out: r.out, back: r.back, log: r.log });

// ---------------------------------------------------------------- 4 the storm ends on his way in
r = await ev(() => { const { D, cur, n } = TT, o = {};
  TT.stormOn();
  const s = TT.run(15, (q) => q.st === 'in' && q.gate && q.at[0] > D.post.gate.x - TT.o.x + 1.5);
  o.mid = s[s.length - 1];
  TT.stormOff();
  const b = TT.run(30, (q) => q.st === 'post'); b.push(...TT.run(1));
  o.back = TT.sum(b); o.everIn = b.some((q) => q.st === 'inside' || q.stormy);
  o.end = { st: cur._gw?.st, d: +Math.hypot(n.pos.x - D.npcSpots.guard.x, n.pos.z - D.npcSpots.guard.z).toFixed(2), gate: D.post.gate.isOpen };
  o.log = cur._gw?.log?.slice(-6);
  return o; }).catch((e) => ({ error: String(e) }));
check('4 a storm that ends while he is on his way in (past the gate): he turns back to his post, never in; the gate shut again', !r.error && r.mid?.st === 'in' && r.mid.gate && !r.everIn && r.end.st === 'post' && r.end.d < 0.7 && !r.end.gate, r);

// ---------------------------------------------------------------- 5 Twinsen in the gate's way
r = await ev(() => { const { D, cur, n } = TT, G = game, h = G.hero, g = D.post.gate, o = {};
  TT.stormOn(); TT.run(30, (q) => q.st === 'inside');
  // (he waits in the gate's south half, off the guard's line, in Discreet: nobody stops to look at him)
  P.tap('Digit4'); const p = { x: g.x + 0.8, z: g.z - 1.5 }; h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 10), p.z); h.vy = 0; h.onGround = true;
  TT.stormOff();
  const b = TT.run(30, (q) => q.st === 'post'); b.push(...TT.run(2));
  o.back = { st: cur._gw?.st, gate: g.isOpen, hero: TT.L(h.pos) };
  const p2 = { x: g.x - 3.0, z: g.z - 4.0 }; h.pos.set(p2.x, G.physics.groundAt(p2.x, p2.z, 10), p2.z);
  const a = TT.run(1); o.after = { gate: g.isOpen, at: a.findIndex((q) => !q.gate) };
  P.tap('Digit1');
  return o; }).catch((e) => ({ error: String(e) }));
check('5 Twinsen in the gate\'s way as he comes back: the gate stays open over him; shut once he has stepped out of it', !r.error && r.back.st === 'post' && r.back.gate === true && r.after.gate === false, r);
await browser.close();

// ---------------------------------------------------------------- 6 ?guardwalk=old
({ browser, page } = await launch());
await fromSave('&guardwalk=old');
r = await ev(() => { const { D, cur, n } = TT, o = {};
  o.before = { present: n.present, gate: D.post.gate.isOpen };
  TT.stormOn(); const s = TT.run(3, (q) => q.stormy);
  o.t = s[s.length - 1].t; o.now = { present: n.present, gate: D.post.gate.isOpen, stormy: !!cur.stormy, gw: cur._gw ? cur._gw.st : null };
  return o; }).catch((e) => ({ error: String(e) }));
check('6 ?guardwalk=old: as before: gone at once when the storm blows, the gate open at once', !r.error && r.before.present && !r.before.gate && r.t <= 0.5 && !r.now.present && r.now.gate && r.now.stormy && !r.now.gw, r);
await browser.close();
done();
