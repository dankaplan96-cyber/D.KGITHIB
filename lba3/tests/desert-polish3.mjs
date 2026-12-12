// DESERT-POLISH-3 (docs/world-polish.md "Desert Island", docs/world-polish/DESERT-ANCHORS.he.md): Desert Island read as a
// few clear masses, then moved toward the original's relations. Checks, by the game's own movement where a route is
// meant (the player harness steers with the keys) and by sampling the built island where a look is meant:
//   step 2, the clean-up   no grey outcrop paint on flat open sand; the original's rock masses and knolls rock whole; the
//                          stray sea pools in the dunes lifted to sand, and walked across; loose rocks on open sand and
//                          evenly sprinkled shrubs thinned (their colliders with them); no stuck point on the walks
//   ?desertpolish3=old     the build before it: the pools, the paint, the rocks and shrubs as they were
// A stuck point is input held with no progress for 0.5 s. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker();
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); };
const HELP = () => {
  const G = game, S = (window.__dp3 = window.__dp3 || { stuck: [], win: [] });
  if (!G.__dp3step) {
    const step0 = G.step.bind(G); G.__dp3step = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - 3400).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  window.dp = {
    R: () => G.rooms.desert,
    at: () => [+(G.hero.pos.x - 3400).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    place: (x, z, a = 0) => { const h = G.hero; h.pos.set(3400 + x, G.physics.groundAt(3400 + x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
    go: (x, z, o = {}) => { const r = P.go(3400 + x, z, { tol: 0.7, ...o }); P.settle(); return { r: r.r, at: dp.at(), room: G.room?.id }; },
    // the island's ground sampled every `step` m: flat open sand (the original under 3 m, slope under 0.2, not paved nor a
    // place another agent owns) and the original's rock masses (6.5 m and up), with the rock weight painted on each
    sample: (step = 3) => { const R = G.rooms.desert, T = R.terrain, out = { flat: 0, flatGrey: 0, mass: 0, massRock: 0, greyAt: [] };
      for (let z = -140; z <= 140; z += step) for (let x = -140; x <= 140; x += step) {
        const wx = 3400 + x, h = T.heightAt(x, z); if (h < 0.8) continue;
        if (R.offLimits(wx, z)) continue;
        const oh = R.origHeight(wx, z), sl = T.slopeAt(x, z), rk = R.rockWeight(wx, z);
        if (oh > 0.3 && oh < 3 && sl < 0.2) { out.flat++; if (rk > 0.5) { out.flatGrey++; if (out.greyAt.length < 8) out.greyAt.push([x, z]); } }
        if (oh >= 6.8 && R.clearOfPlaces(wx, z) > 0.95) { out.mass++; if (rk > 0.5) out.massRock++; }
      }
      return out; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };

// ============================================================ step 2: the clean-up
await boot('');
const s2 = await ev(() => { const R = dp.R(); return { pits: R.pits3, clean: R.dp3Clean, rocks: R.rockCount, sample: dp.sample(3) }; });
const filled = (s2.pits || []).filter((p) => !p[3]);
console.log('INFO step 2', JSON.stringify({ pits: s2.pits, clean: s2.clean, rocks: s2.rocks, sample: s2.sample }));
check('2a stray sea pools standing in the dunes (cut off from the sea by dry ground) are found and lifted to sand; the dorm pool and the dig\'s, oasis\'s and channel\'s water kept', filled.length >= 4 && (s2.pits || []).some((p) => p[3]), { pits: s2.pits });
const pools = await ev((filled) => filled.map(([x, z]) => [x, z, +game.physics.groundAt(3400 + x, z, 30).toFixed(2)]), filled);
check('2b the ground where each pool stood is now above the water line', pools.every((p) => p[2] > -0.1), { pools });
check('2c no grey outcrop paint on flat open sand (the original under 3 m, slope under 0.2, outside the places another agent owns)', s2.sample.flat > 500 && s2.sample.flatGrey / s2.sample.flat < 0.01, s2.sample);
check('2d the original\'s rock masses (6.8 m and up, away from our places and tracks) read as rock, not a grey ring round a sandy dome', s2.sample.mass > 50 && s2.sample.massRock / s2.sample.mass > 0.85, { mass: s2.sample.mass, rock: s2.sample.massRock });
check('2e loose rocks on open sand dropped and the shrubs gathered into patches (both thinned, neither gone)', s2.clean && s2.clean.looseKept < s2.clean.looseDrawn && s2.clean.looseKept > 0 && s2.clean.shrubsOut > 0 && s2.clean.shrubsKept > 100, s2.clean);
// walked: across the biggest filled pool's place, and over the north plain
const big = filled.slice().sort((a, b) => b[2] - a[2])[0] || [3, -103];
const w2 = await ev((big) => { const out = [];
  dp.place(big[0], big[1] + 10, Math.PI); out.push(dp.go(big[0], big[1] - 9));
  out.push(dp.go(big[0] + 12, big[1] - 2)); out.push(dp.go(big[0] - 10, big[1] + 6));
  return { out, stuck: window.__dp3.stuck.slice() }; }, big);
check('2f walked across where the largest pool stood and round it: arrived each time, on the ground', w2.out.every((q) => q.r === 'arrived' && q.at[1] > -0.1), w2);

const stuck = await ev(() => window.__dp3.stuck);
check('no stuck point on any walk (Up held, under 5 cm of progress in 0.5 s)', stuck.length === 0, { stuck });

// ============================================================ ?desertpolish3=old: the build before it
await boot('&desertpolish3=old');
const o = await ev(() => { const R = dp.R(); return { pits: R.pits3, clean: R.dp3Clean, sample: dp.sample(3) }; });
console.log('INFO old', JSON.stringify({ clean: o.clean, sample: o.sample }));
check('?desertpolish3=old: no pool lifted, the grey paint on flat sand and every loose rock and shrub as before', (o.pits || []).length === 0 && o.sample.flatGrey > s2.sample.flatGrey && o.clean.looseKept === o.clean.looseDrawn && !o.clean.shrubsOut, { pits: o.pits, sample: o.sample, clean: o.clean });

await browser.close();
done();
