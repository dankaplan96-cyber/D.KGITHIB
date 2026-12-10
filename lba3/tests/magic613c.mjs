// MAGIC-3 (story/prologue.js baseTalk, text/common.js idle_{zoe,arthur}_<chapter>; docs/lba-maturity/MAGIC-613-BUILD.md):
// a word from home in chapters 12, 13, 15 and 16 (the expanded campaign's numbers; 11 and 12 in the base campaign).
// One small probe, 1280x720, deviceScaleFactor 1. Chapters 12 and 13 (no fixture: the flags of tests/exp-survey.mjs,
// set on a new game): Zoe met at the town's gathering point (story/evacuation.js) and Arthur at home, each spoken to by
// the story's own talk (Story.talk, twice; the words read from the say calls):
//   - chapter 13 under ?magic613c=old: "Hello, Twinsen." (picture captures/magic613/c-before.jpg);
//   - chapters 12 and 13: their own lines (picture c-after.jpg, Zoe in chapter 13).
// Chapters 15 (base-14) and 16 (base-15): both stand in the lighthouse lamp room (story/network.js); entering it
// directly left them hidden in a test boot, so only the answer the story's talk picks is read there.
// The scenes are entered directly: walking there in each chapter is not played here. Automated runtime only
// (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const OUT = fileURLToPath(new URL('../captures/magic613/', import.meta.url));
const ORIGIN = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
fs.mkdirSync(OUT, { recursive: true });
let browser, page;
const ev = (f, a) => page.evaluate(f, a);
const shot = async (n) => { try { await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86, timeout: 240000 }); console.log('capture ' + n); } catch (e) { console.log('capture FAILED ' + n + ': ' + e.message.split('\n')[0]); } };

async function boot(save, query) {
  const j = save ? JSON.parse(fs.readFileSync(path.join(FIX, save + '.save.json'), 'utf8')) : null;
  for (const o of j?.origins || []) o.origin = ORIGIN;
  if (browser) await browser.close();
  ({ browser, page } = await launch({ width: 1280, height: 720, ...(j ? { storageState: j } : {}) }));
  await open(page, query); await menu(page, save ? 'continue' : 'new');
  await ev(() => {
    P.settle();
    window.H = {
      // into the scene where the story has each of them (a room's id, or null: Citadel outdoors), stand him in front,
      // and talk by the story's own talk (twice: a story's one-off may answer first); the words of each say call
      // (the scene changed as a door changes it: the game's own recast on entering; no extra refreshCast, which reads
      //  areas not built in this boot and hides whoever waits for one: LAZY-REGIONS)
      go(room, near) {
        const G = game;
        if (room) { if (G.room?.id !== room) G.enterRoom(room, null, true); }
        else if (G.room) G.exitRoom({ x: (near?.x ?? 0) + 1.6, z: near?.z ?? 0, a: -Math.PI / 2 }, true);
        G.step(0.5); P.settle(); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
      },
      meet(rooms) {
        const G = game, out = { key: G.flags.chapterKey, n: G.story.number(G.flags.chapterKey) };
        for (const id of ['zoe', 'arthur']) {
          const n = G.npcs.find((m) => m.def.id === id);
          H.go(rooms[id], n?.pos);
          let here = false, said = null;
          if (n?.present) {
            const h = G.hero, a = n.angle, x = n.pos.x + Math.sin(a) * 1.3, z = n.pos.z + Math.cos(a) * 1.3;
            h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.onGround = true; h.vy = 0; h.sync(); G.step(0.1);
            here = G.speakerHere(n);
            said = [];
            for (let k = 0; k < 2 && here; k++) {
              const own = G.say, rec = [];
              G.say = function (...q) { rec.push(q); return own.apply(this, q); };
              G.story.talk(n);
              G.say = own;
              said.push(rec.map((r) => [].concat(r[1]).join(' / ')).join(' | '));
              P.settle();
            }
          }
          out[id] = { room: G.room?.id ?? 'citadel', present: !!n?.present, here, said, at: n ? [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] : null };
        }
        return out;
      },
      zoeOnly(room) {   // (Zoe's answer left on screen for the picture)
        const G = game; H.go(room);
        const n = G.npcs.find((m) => m.def.id === 'zoe');
        if (!n?.present) return false;
        const h = G.hero, a = n.angle, x = n.pos.x + Math.sin(a) * 1.6, z = n.pos.z + Math.cos(a) * 1.6;
        h.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 1), z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.sync(); G.step(0.2);
        G.story.talk(n); for (let i = 0; i < 40; i++) G.step(0.05); return G.state === 'dialog';
      },
    };
  });
}
const en = await (async () => { const { STR } = await import('../src/game/i18n.js'); await import('../src/game/text/common.js'); return STR.en; })();
const want = (id, ch) => en[`idle_${id}_${ch}`];
const says = (r, id, ch) => r?.[id]?.here && r[id].said?.some((s) => s === want(id, ch));
const only = (r, id, line) => r?.[id]?.here && r[id].said?.length && r[id].said.every((s) => s === line);

// ---------------------------------------------------------------- 12, 13: the expanded campaign's flags (tests/exp-survey.mjs)
const BASE = { prologueDone: true, intro: true, c1_started: true, c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_sword: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_home: true, c8_gilbert: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_pippa: true, c8_zoeDone: true, c8_done: true,
  c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, c9_plans: true, c9_vote: true, ml_2: true, ml_3: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true };
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true,
  th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = {}; for (const k of 'started arrived quHail quWeighed sign tessa1 crank hobb released n1 tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2 plan compare chain chainSeen pawlSeen pawl spill dunn n3'.split(' ')) BL['bl_' + k] = true;
Object.assign(BL, { bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_silt: 3, bl_done: true });
const BH = {}; for (const k of 'started go fen1 book bench oren crates def fig rig1 test done'.split(' ')) BH['bh_' + k] = true;
Object.assign(BH, { bh_band0: 2, bh_band1: 1, bh_band2: 0 });
const inCh = (key, F) => ev(([k, f, r]) => {
  const G = game; P.settle();
  const i = G.story.chapters.findIndex((c) => c.key === k);
  Object.assign(G.flags, f, { exp: 1, chapter: i, chapterKey: k }); delete G.flags.exp_base;
  G.hero.hasBall = true; G.hero.hasSword = true;
  G.story.applyFlags(); G.step(0.2); P.settle();
  return H.meet(r);
}, [key, F, SPLIT]);
const SPLIT = { zoe: null, arthur: 'house' };
const F12 = { ...BASE, ...TH, ...BL, bh_started: true }, F13 = { ...BASE, ...TH, ...BL, ...BH, wk_started: true };

// ---------------------------------------------------------------- before: chapter 13 under ?magic613c=old
await boot(null, '?nocine&magic613c=old');
const b = await inCh('survey', F13);
// (Arthur's first answer on a new game is the pocket set's one-off gift, story/kit2.js; his next is the idle line)
check('before (?magic613c=old), chapter 13, met where they are: Zoé and Arthur say "Hello, Twinsen.", never a new line',
  only(b, 'zoe', en.idle_generic) && b.arthur?.here && b.arthur.said?.at(-1) === en.idle_generic && !b.arthur.said.includes(want('arthur', 'survey')), b);
await ev(() => H.zoeOnly(null)); await shot('c-before');

// ---------------------------------------------------------------- after: 12, 13 met where the story has them
await boot(null, '?nocine');
const c12 = await inCh('balances', F12);
check('chapter 12 (balances), Zoé at the town gathering point, Arthur at home: each says their own line', c12.n === 12 && says(c12, 'zoe', 'balances') && says(c12, 'arthur', 'balances'), c12);
const c13 = await inCh('survey', F13);
check('chapter 13 (survey), Zoé at the town gathering point, Arthur at home: each says their own line', c13.n === 13 && says(c13, 'zoe', 'survey') && says(c13, 'arthur', 'survey'), c13);
await ev(() => H.zoeOnly(null)); await shot('c-after');

// ---------------------------------------------------------------- 15, 16: the story's own talk, where they stand
// (both are placed in the lighthouse lamp room, story/network.js; entering that room directly in a test boot left them
//  hidden, so here only the answer the story picks is read: the talk is made from where the load puts Twinsen)
const route = () => ev(() => {
  const G = game, out = { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel' };
  for (const id of ['zoe', 'arthur']) {
    const n = G.npcs.find((m) => m.def.id === id);
    const own = G.say, rec = [];
    G.say = function (...q) { rec.push(q); return own.apply(this, q); };
    if (n) G.story.talk(n);
    G.say = own;
    out[id] = { present: !!n?.present, at: n ? [+n.pos.x.toFixed(1), +n.pos.z.toFixed(1)] : null, said: rec.map((r) => [].concat(r[1]).join(' / ')) };
    P.settle();
  }
  return out;
});
const picks = (r, ch) => r[('zoe')].said.includes(want('zoe', ch)) && r.arthur.said.includes(want('arthur', ch));
await boot('base-14', '?nocine');
const c15 = await route();
check('chapter 15 (shell): the story\'s talk gives Zoé and Arthur their own line (in the lamp room; not met there by the probe)', c15.key === 'shell' && picks(c15, 'shell'), c15);
await boot('base-15', '?nocine');
const c16 = await route();
check('chapter 16 (core): the story\'s talk gives Zoé and Arthur their own line (in the lamp room; not met there by the probe)', c16.key === 'core' && picks(c16, 'core'), c16);
await browser.close();
done();
