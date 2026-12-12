// CITADEL-POLISH-1 (docs/world-polish.md "Citadel"): Citadel Island's world polish in chapters 1, 2, 8 and 10, each
// loaded from its campaign save (chapter 10 staged by flags on the council's, as tests/feedback-guard.mjs does), and the
// old build behind ?citadelpolish1=old in chapter 1 (the A/B: each defect is there on old, gone on the default).
//   SIGNS   the six public places' door signs hang over head height, clear of the door's way; read from the street
//           before each, E offers "Read" and says its line, in English and in Hebrew
//   HEAT    no house's heat post stands before a window that carries a flower box
//   KIDS    Tim and Lulu stand on the ground under them (Lulu's feet were 0.17 m in the square's ring step)
//   FEET    in every chapter: nobody out on Citadel stands more than 6 cm under the support below them (a stair, a
//           pier, a shelf, the paving: sampled from their own height, not the lowest terrain); those over it (seated) listed
//   SLOT    the way between the spaceport's tool cart and the luggage trolley is his width
//   BUSH    the square's south bush is off the corner that held him (stuck-sweep: 26 degrees, held)
//   OLD     ?citadelpolish1=old: no door signs, the heat posts, Lulu and the trolley where they were; the same save loads
// CH=1,2,8,10 (default all); NOOLD=1 skips the old build. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { check } = checker();
const FX = { 1: 'base-01', 2: 'base-03', 8: 'base-11', 9: 'base-12' };
const WANT = (process.env.CH || '1,2,8,10').split(',').map(Number);
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const BASE = (() => { const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8'); const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers'); return new Function(src.slice(a, b) + '\nreturn BASE;')(); })();
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
async function load(n, q = '') {
  const Q = '?nocine' + q;
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(FX[n === 10 ? 9 : n]));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  if (n === 10) await ev((flags) => { const G = game; P.settle(); G.scene323?.reset(); const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
    for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
    G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags(); G.step(0.5); P.settle(); }, BASE);
  return ev(() => { const G = game; G.testFreeze = true; if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true); G.step(0.5); P.settle(); G.step(0.5); P.settle(); return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel' }; });
}
// what the page knows of the polish, and everybody's feet
const probe = () => ev(() => { const G = game, W = G.world, PH = G.physics, f = (v) => +(+v).toFixed(2);
  const feet = (G.npcs || []).filter((p) => p.present && p.pos && Math.abs(p.pos.x) < 400 && Math.abs(p.pos.z) < 400 && (!p.region || p.region === 'citadel'))
    .map((p) => ({ id: p.def?.id ?? p.name, x: f(p.pos.x), z: f(p.pos.z), y: f(p.pos.y), off: f(p.pos.y - PH.groundAt(p.pos.x, p.pos.z, p.pos.y + 1.2)) }));
  const heat = W.houses.filter((h) => h.heat && h.front).map((h) => { const lx = (h.heat[0] - h.x) * Math.cos(h.ry) - (h.heat[1] - h.z) * Math.sin(h.ry), out = (h.heat[0] - h.x) * Math.sin(h.ry) + (h.heat[1] - h.z) * Math.cos(h.ry) - h.d / 2;
    return { id: h.id, lx: f(lx), out: f(out), inBox: out < 0.7 && h.front.some((e) => e.kind === 'window' && e.box && lx + 0.32 > e.x0 && lx - 0.32 < e.x1) }; });
  const mid = { x: 9.25, z: 46.85 }, y = PH.groundAt(mid.x, mid.z, 4);
  return { feet, heat, posts: (W.heatPosts?.posts || W.heatPosts || []).length ?? null, plates: W.cp1?.plates ?? null, signs: W.signs.filter((s) => s.plate).length,
    bushOld: PH.near(-48.6, 11.6).some((c) => c.enabled !== false && c.type === 'cyl' && Math.hypot(c.x + 48.6, c.z - 11.6) < 0.05),
    slot: { blocked: !!PH.blockedAt(mid.x, mid.z, y, 0.4), trolleyOld: PH.near(9.6, 47.6).some((c) => c.enabled && Math.hypot(c.x - 9.6, c.z - 47.6) < 0.05) },
    waterPost: PH.near(-65.85, 12.45).some((c) => c.enabled && c.type === 'cyl' && Math.hypot(c.x + 65.85, c.z - 12.45) < 0.1) }; });

for (const n of WANT) {
  const L = await load(n);
  check(`ch${n}: the save loads, outdoors on Citadel`, L.room === 'citadel', L);
  const r = await probe();
  const sunk = r.feet.filter((p) => p.off < -0.06), up = r.feet.filter((p) => p.off > 0.06);
  check(`ch${n} FEET: nobody stands under the support below them (${r.feet.length} out)`, sunk.length === 0, sunk);
  console.log(`INFO ch${n} over their support (seated, or on a seat's step): ` + JSON.stringify(up.map((p) => [p.id, p.off])));
  check(`ch${n} SIGNS: six door signs, each read from the street`, r.plates?.length === 6 && r.signs === 6, r.plates?.map((p) => p.id));
  check(`ch${n} HEAT: no heat post before a boxed window`, r.heat.length >= 10 && r.heat.every((h) => !h.inBox) && !r.waterPost, r.heat.filter((h) => h.inBox));
  check(`ch${n} BUSH: the square's south bush no longer stands 26° off the low box beside it`, !r.bushOld, r.bushOld);
  check(`ch${n} SLOT: the way between the tool cart and the trolley is his width`, !r.slot.blocked && !r.slot.trolleyOld, r.slot);
  if (n === 1) {
    const kids = r.feet.filter((p) => p.id === 'tim' || p.id === 'lulu');
    check('ch1 KIDS: Tim and Lulu on the ground, 1.3 m apart', kids.length === 2 && kids.every((p) => Math.abs(p.off) <= 0.03) && Math.abs(Math.hypot(kids[0].x - kids[1].x, kids[0].z - kids[1].z) - 1.3) < 0.05, kids);
    // each sign: its foot over head height, its read spot free to stand on, E reads it (en and he)
    const reads = await ev(async () => { const G = game, W = G.world, PH = G.physics, { t, setLang } = await import('/src/game/i18n.js'); const out = [];
      for (const p of W.cp1.plates) { const y = PH.groundAt(p.read.x, p.read.z, p.y);
        // (0.6 m further out than the read's spot, facing the wall: where a player stops to look up at it)
        const sx = p.read.x + Math.sin(p.ry) * 0.6, sz = p.read.z + Math.cos(p.ry) * 0.6; G.hero.pos.set(sx, PH.groundAt(sx, sz, p.y), sz); G.hero.angle = p.ry + Math.PI; G.hero.vy = 0; G.step(0.3);
        const h = G.hero, it = G.findInteractable(), moved = Math.hypot(h.pos.x - sx, h.pos.z - sz);
        const en = G.strings?.en?.[p.key], he = G.strings?.he?.[p.key];
        out.push({ id: p.id, head: +(p.foot - y).toFixed(2), moved: +moved.toFixed(2), room: G.room?.id ?? 'citadel', kind: it?.kind ?? null, key: it?.sign?.key ?? null, text: t(p.key) }); }
      return out; });
    check('ch1 SIGNS: every sign hangs 2.1 m or more over the street', reads.every((q) => q.head >= 2.1), reads.map((q) => [q.id, q.head]));
    check('ch1 SIGNS: standing before each, E offers its own read', reads.every((q) => q.room === 'citadel' && q.moved < 0.5 && q.kind === 'sign' && q.key === 'w_plate_' + { south: 'tavern', museum: 'bazoo', bug2: 'pharmacy', stone: 'cschool', baggage: 'ticket', bug: 'baggage' }[q.id] && q.text && !/^w_plate/.test(q.text)), reads);
    const he = await ev(async () => { const { STR } = await import('/src/game/i18n.js'); return game.world.cp1.plates.map((p) => [p.key, !!STR.en[p.key], /[֐-׿]/.test(STR.he[p.key] || '')]); });
    check('ch1 SIGNS: each read has its English and its Hebrew', he.every((q) => q[1] && q[2]), he);
  }
}
if (!process.env.NOOLD) {
  const L = await load(1, '&citadelpolish1=old');
  const r = await probe(), lulu = r.feet.find((p) => p.id === 'lulu');
  check('OLD: the same save loads under ?citadelpolish1=old', L.room === 'citadel', L);
  check('OLD: no door signs; the water office\'s heat post, the trolley and Lulu where they were', r.plates === null && r.signs === 0 && r.waterPost && r.slot.trolleyOld && r.bushOld && lulu && Math.abs(lulu.x + 47.7) < 0.05 && lulu.off < -0.1, { plates: r.plates, signs: r.signs, waterPost: r.waterPost, slot: r.slot, lulu });
}
await browser.close();
done();
