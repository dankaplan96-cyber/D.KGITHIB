// SMALL-1412 probe (not committed): Corin's feet at his greens stall after he walks there, old and new, a close picture each
import { launch, open } from './lib/boot.mjs';
import fs from 'node:fs';
const OUT = '/tmp/claude-0/s/888425856832/scratchpad/s1412/corin/'; fs.mkdirSync(OUT, { recursive: true });
const fx = (name) => JSON.parse(fs.readFileSync('tests/fixtures/campaign/' + name + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
for (const [tag, q] of [['old', '&small1412=old'], ['new', '']]) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(1800000);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('staged-c17-mid'));
  await open(page, '?nocine' + q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'c17_envoy'), null, { timeout: 180000 }).catch(() => {});
  const r = await ev(async () => {
    const G = game; G.testFreeze = true; P.settle(); const PH = G.physics, h = G.hero;
    let n = null; for (let i = 0; i < 600 && !(n = G.npcs.find((q) => q.def.id === 'p68_grocer' && q.present !== false && q.pos)); i++) { G.step(0.1); if (i % 50 === 49) await new Promise((r) => setTimeout(r, 200)); }
    if (!n) return { none: true };
    // Twinsen near the stall (so Corin is stepped in full), then Corin's round run until he has walked back to gr_stall
    const s0 = n.stops.find((s) => s.id === 'gr_stall'); h.pos.set(s0.x + 4, PH.groundAt(s0.x + 4, s0.z + 3, 40), s0.z + 3); h.onGround = true;
    let away = false, t = 0; const log = [];
    for (; t < 400; t += 0.1) { G.step(0.1); if (n.ri !== 0) away = true; if (away && n.ri === 0 && n.st === 'dwell' && !n.wk) break; }
    for (let i = 0; i < 20; i++) G.step(0.1);
    const off = n.pos.y - PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2);
    // a low view of his feet across the slope (the camera's height from the ground, not from him: the same in both builds)
    const C = h.pos.constructor, gx = PH.groundAt(n.pos.x + 0.3, n.pos.z, 40) - PH.groundAt(n.pos.x - 0.3, n.pos.z, 40), gz = PH.groundAt(n.pos.x, n.pos.z + 0.3, 40) - PH.groundAt(n.pos.x, n.pos.z - 0.3, 40);
    const g0 = PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2), L = Math.hypot(gx, gz) || 1, sx = -gz / L, sz = gx / L;   // (across the slope)
    let side = 1; for (const sd of [1, -1]) { const cx = n.pos.x + sx * sd * 1.4, cz = n.pos.z + sz * sd * 1.4; if (!PH.blockedAt(cx, cz, PH.groundAt(cx, cz, g0 + 1) + 0.3, 0.2)) { side = sd; break; } }
    h.pos.set(n.pos.x + sx * side * 5, PH.groundAt(n.pos.x + sx * side * 5, n.pos.z + sz * side * 5, 40), n.pos.z + sz * side * 5);
    G.camRig.override = { pos: new C(n.pos.x + sx * side * 1.5, g0 + 0.3, n.pos.z + sz * side * 1.5), look: new C(n.pos.x, g0 + 0.15, n.pos.z) }; G.camRig.snap();
    for (let i = 0; i < 6; i++) G.frame(1 / 30, false); G.frame(1 / 30, true);
    return { t: +t.toFixed(1), off: +off.toFixed(3), at: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2), +n.pos.y.toFixed(3)], slope: [+gx.toFixed(3), +gz.toFixed(3)], side };
  });
  await page.screenshot({ path: `${OUT}${tag}.png` });
  console.log('CORINPIC', tag, JSON.stringify(r));
  await browser.close();
}
