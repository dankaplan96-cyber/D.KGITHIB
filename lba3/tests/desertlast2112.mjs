// DESERTLAST-2112 (src/game/desertlast2112.js; docs/lba-maturity/DESERTLAST-2112.md; registry row 421). Short, chapter 4
// (base-07-dig), the island built as in play:
//   1  the climb's last span (posts 13-14, and its return to post 15): the posts on solid ground at the way's height; pushed at it from the way up at
//      seven headings from five spots, and by held keys at three: never through, never down, never held
//   2  by the planner's keys from the landing onto the top's slab round its corner, and back down, twice
//   3  saves on the rope's line, inside and outside it, and at the old stuck spot (−20.6, −84.7): loaded up there, free
//   4  Port Ludo's double street lamp (−43, −41.3): its own colliders only, no pillar's; he walks up to it on four sides
//   5  ?desertlast2112=old: the span open (he goes down), the pillar in the lamp
// Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async () => {
    P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero, H = (x, z) => G.physics.terrain.heightAt(o.x + x, o.z + z);
    const { LAST_POSTS: L, DLT2112 } = await import('./src/game/desertlast2112.js');
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; G.step(0.1); };
    const at = () => [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)];
    const ways = () => { const p = h.pos.clone(); let n = 0; for (let k = 0; k < 8; k++) { const act = { pos: p.clone(), radius: h.radius, onGround: true, vy: 0 }; for (let i = 0; i < 8; i++) G.physics.move(act, Math.sin(k * Math.PI / 4) * 0.1, Math.cos(k * Math.PI / 4) * 0.1); if (Math.hypot(act.pos.x - p.x, act.pos.z - p.z) > 0.4) n++; } return n; };
    const out = { on: DLT2112, posts: [13, 14, 15].map((i) => +H(...L[i]).toFixed(2)) };
    // 1
    const line = (z) => L[13][0] + (L[14][0] - L[13][0]) * (z - L[13][1]) / (L[14][1] - L[13][1]);
    const F = out.push = { n: 0, bad: [], low: 99 };
    for (const z of [-85.3, -85.9, -86.5, -87.1, -87.6]) for (const da of [-1.3, -0.9, -0.4, 0, 0.4, 0.9, 1.3]) {
      const a = -Math.PI / 2 + da; put(-20.8, z, a); for (let k = 0; k < 40; k++) G.physics.move(h, Math.sin(a) * 0.05, Math.cos(a) * 0.05);
      const p = at(); F.n++; const inSpan = p[2] < L[13][1] && p[2] > L[14][1]; if ((inSpan && p[0] < line(p[2]) + 0.3) || ways() < 2) F.bad.push(['push', z, da, ...p, ways()]); }
    for (const z of [-85.6, -86.4, -87.2]) for (const da of [-0.5, 0, 0.5]) { put(-20.8, z, -Math.PI / 2 + da); P.holdFor(['ArrowUp'], 1.5); P.release(); G.step(0.4); const p = at(); F.n++; F.low = Math.min(F.low, p[1]); if (p[1] < 8 || ways() < 2) F.bad.push(['keys', z, da, ...p, ways()]); }
    // 2
    const walk = (pts) => { for (const [x, z] of pts) { const w = P.go(o.x + x, o.z + z, { tol: 0.45, maxT: 25 }); if (w.r !== 'arrived') return [w.r, x, z, ...at()].join(' '); } P.release(); return 'arrived'; };
    const up = [[-22.3, -80.5], [-21.2, -83.4], [-20.8, -85.2], [-20.7, -86.8], [-17.5, -85.6]];
    put(-22.4, -78.9); G.step(0.2); if (G.room !== D) put(-22.6, -79.6);
    out.walk = []; for (let k = 0; k < 2; k++) { out.walk.push(walk(up), at()[1]); out.walk.push(walk([...up].reverse()), at()[1]); }
    // 3
    const load = (x, z) => { put(-20.8, -86.0); P.settle(); h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); const y = h.pos.y; const s = JSON.parse(JSON.stringify(G.snapshot())); G.applySave(s); P.settle(); G.step(0.6); P.settle(); const w = P.go(o.x - 17.5, o.z - 85.6, { tol: 0.6, maxT: 30 }); return { y: +y.toFixed(2), at: at(), w: w.r }; };
    out.saves = [[-20.8, -86.5], [-21.45, -85.6], [-21.57, -86.5], [-21.9, -87.0], [-20.6, -84.7], [-20.01, -86.14]].map(([x, z]) => ({ x, z, ...load(x, z) }));
    // 4
    out.lamp = G.physics.near(o.x - 43, o.z - 41.3).filter((c) => Math.hypot(c.x - o.x + 43, c.z - o.z + 41.3) < 0.6).map((c) => [c.type, +(c.r || c.hw).toFixed(2), +c.top.toFixed(2)]);
    out.round = [[0, 2], [2, 0], [0, -2], [-2, 0]].map(([dx, dz]) => { put(-43 + dx, -41.3 + dz, Math.atan2(-dx, -dz)); const w = ways(); P.holdFor(['ArrowUp'], 0.6); P.release(); return Math.min(w, ways()); });
    return out;
  });
  await browser.close();
  return r;
}
const now = await session('');
console.log('INFO now', JSON.stringify(now));
check('1 posts 13 to 15 on ground at the way\'s height (9 m and more)', now.posts.every((y) => y > 9), now.posts);
check('1 pushed at the last span, and by the keys: never through, never down, never held', now.push.bad.length === 0 && now.push.n === 44, now.push);
check('2 from the landing onto the top and back down, twice, by input', now.walk.filter((v) => typeof v === 'string').every((v) => v === 'arrived') && now.walk[1] > 10.4 && now.walk[5] > 10.4, now.walk);
check('3 saves on, inside and outside the line and at the old stuck spot: up there, and on to the top by input', now.saves.every((s) => s.w === 'arrived' && s.at[1] > 10.4), now.saves);
check('4 the lamp alone at (−43, −41.3): its two colliders; free on its four sides', now.lamp.length === 2 && now.lamp.every((c) => c[0] === 'box') && now.round.every((n) => n >= 3), { lamp: now.lamp, round: now.round });
const old = await session('&desertlast2112=old');
console.log('INFO old', JSON.stringify(old));
check('5 ?desertlast2112=old: he goes down past the last span; the pillar in the lamp', !old.on.rope && !old.on.pillar && old.push.low < 5 && old.lamp.length === 4, { low: old.push.low, lamp: old.lamp });
done();
