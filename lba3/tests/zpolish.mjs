// ZPOLISH (WORLD-POLISH 12.12, the owner's brief §5 "Zeelich"; docs/world-polish.md, Zeelich): the Cistern Rise's lift on
// Mill Lane between the story's beats (story/zliftcall.js), played by input where a player would (P.go, P.use):
//   L1 chapter 3's landing save, the lift thread and Kell's lunch finished by their flags: the deck rests at the top, level with the terrace
//   L2 up the stair to the terrace and back down to the lane: "Call" at the bay; the deck comes down level with the lane
//   L3 on the deck "Go Up": he rides to the top and stands on the terrace's level; a save there loads him on the terrace
//   L4 "Go Down" on it at the top: he rides down; walked away, the deck winds itself back up to its rest at the top
//   L5 the mills stopped (all three): the call works the same
//   L6 somebody under it: the deck waits, and comes down once the way is clear
//   L7 while the story holds the lift (chapter 3's thread open: the deck half way, the cart on it) no Call is offered
//   L8 ?zpolish=old: no Call (the build as before)
//   L9 SMALL-1412: on the deck at the top, faced to Brel on the terrace (0.9-2 m), E talks to him; turned away, the ride
//   L10 ?small1412=old: the ride kept E on some of those spots (as before)
// SERVE=1. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const fixture = (n) => { const st = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${n}.save.json`, 'utf8')); for (const o of st.origins || []) o.origin = new URL(URL0).origin; return st; };
const boot = async (qs = '') => {
  const b = await launch({ storageState: fixture('new-05') });
  await open(b.page, '?nocine' + qs); await menu(b.page, 'continue'); await b.page.evaluate(() => { P.settle(); });
  await b.page.addScriptTag({ path: fileURLToPath(new URL('./lib/zpolish.js', import.meta.url)) });
  return b;
};
const DONE = { zt_seen: true, zt_brel: true, zt_kell: true, zt_hook: true, zt_bell: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_kellThanks: true, zt_irsa: true, zt_irsa2: true, zt_bench: true, zt_lunchCall: true, zt_lunchGo: true, zt_lunch: true };   // (the arrival and Kell's lunch done)
const is = (label, v, ok) => { check(label, !!ok(v), v); return v; };

let { browser, page } = await boot();
const ev = (f, a) => page.evaluate(f, a);
// (helpers in the page: the lift's offer here, its use by the prompt)
await ev(() => {
  window.zpOffer = () => { const o = []; game.story.interactables((d, m, it) => { if (it.kind === 'zp_lift' && d < m) o.push(it.act); }, (x, z) => Math.hypot(x - game.hero.pos.x, z - game.hero.pos.z)); return o; };
  window.zpWait = (n = 120) => { const L = ZP.L(); for (let i = 0; i < n && (L.moving || game.state !== 'play' || game.hero.actT > 0); i++) game.step(0.1); P.settle(); };
});
is('L7 chapter 3 open (the deck half way, the cart on it): the story holds the lift, no Call on the lane', await ev(() => {
  const L = ZP.L(); P.go(L.landLow.x + 0.3, L.landLow.z, { tol: 0.4, fight: false }); P.settle();
  return { deck: L.state.deck, offer: zpOffer() };
}), (v) => v.deck === 'half' && v.offer.length === 0);
is('L1 the thread finished: the deck rests at the top, its boards level with the terrace; no story beat holds it', await ev((F) => {
  Object.assign(game.flags, F); game.story.applyFlags(); game.story.refreshCast?.(); for (let i = 0; i < 20; i++) game.step(0.1); P.settle();
  const zl = game.story.zlife.zlift, { lt, kt } = zl.threads();
  return { ...ZP.deck(), free: zl.free(), lt: lt && { open: lt.open, busy: lt.busy, hold: !!lt.hold, lunchPh: lt.lunchPh, walks: lt.walks?.length, tweens: lt.tweens?.length, look: lt.lookFor?.().deck }, kt: kt && { busy: kt.busy, walk: !!kt.walk, walks: kt.walks?.length, look: kt.look?.() }, barrow: ZP.L().barrowAt() };
}, DONE), (d) => Math.abs(d.deckY - d.top) < 0.01 && Math.abs(d.groundOnDeck - d.top) < 0.01 && Math.abs(d.joint - d.top) < 0.01 && d.free);
// (SMALL-1412: the deck at the top, Brel on the terrace beside it. Old: "Go Down" took E on the deck's west boards with him
//  faced 1.2-1.5 m away, 7 of 39 spots round him)
const L9 = (old) => ev((old) => {
  const G = game, h = G.hero, L = ZP.L(), n = G.npcs.find((q) => q.def.id === 'zl_brel' && q.present !== false && q.pos);
  if (!n) return { none: true };
  const back = h.pos.clone(), a0 = h.angle, su = G.story.update; G.story.update = () => {}; n.walkFrozen = true;
  const out = { brel: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)], spots: 0, talk: 0, ride: 0, other: [], away: 0, awayRide: 0, nearest: 9, farthest: 0 };
  try {
    for (let dx = -L.deckHalf.hw + 0.2; dx <= L.deckHalf.hw - 0.2; dx += 0.2) for (let dz = -L.deckHalf.hd + 0.2; dz <= L.deckHalf.hd - 0.2; dz += 0.2) {
      const x = L.deck.x + dx, z = L.deck.z + dz, d = Math.hypot(n.pos.x - x, n.pos.z - z);
      h.pos.set(x, L.deckY, z); h.onGround = true;
      h.angle = Math.atan2(n.pos.x - x, n.pos.z - z) + Math.PI; const ia = G.findInteractable(); out.away++; if (ia?.kind === 'zp_lift') out.awayRide++;
      if (d < 0.9 || d >= 2.0) continue;
      h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); const it = G.findInteractable(); out.spots++; out.nearest = Math.min(out.nearest, +d.toFixed(2)); out.farthest = Math.max(out.farthest, +d.toFixed(2));
      if (it?.kind === 'npc' && it.npc === n) out.talk++; else if (it?.kind === 'zp_lift') out.ride++; else out.other.push([+d.toFixed(2), it?.kind || null]);
    }
  } finally { n.walkFrozen = false; G.story.update = su; h.pos.copy(back); h.angle = a0; h.onGround = true; P.settle(); }
  return out;
}, old);
is('L9 the deck at the top: faced 0.9-2 m from Brel on the terrace, E talks to him from every spot on the boards; turned away, the ride is offered everywhere (SMALL-1412)', await L9(),
  (v) => !v.none && v.spots >= 10 && v.talk === v.spots && v.farthest > 1.8 && v.awayRide === v.away);
is('L2 up the stair and back down to the lane: Call at the bay; the deck comes down level with the lane (≤ 0.15 m step)', await ev(() => {
  const L = ZP.L(), up = P.go(L.spots.stairTop.x, L.spots.stairTop.z, { tol: 0.5, fight: false }); P.settle(); const yTop = game.hero.pos.y;
  P.go(L.spots.stairFoot.x, L.spots.stairFoot.z, { tol: 0.5, fight: false }); P.go(L.landLow.x + 0.3, L.landLow.z, { tol: 0.4, fight: false }); P.settle();
  const offer = zpOffer(); const r = P.use(L.landLow.x, L.landLow.z, { near: 0.6, kind: 'zp_lift' }); zpWait();
  const d = ZP.deck(); return { up: up.r, yTop: +yTop.toFixed(2), offer, used: r.r, deckY: d.deckY, step: +(d.groundOnDeck - d.lane).toFixed(2) };
}), (v) => v.up === 'arrived' && v.yTop > 9.5 && v.offer.includes('call') && v.used === 'used' && v.step >= 0 && v.step <= 0.15);
is('L3 on the deck: Go Up rides him to the top, he stands at the terrace\'s level; a save there loads him on the terrace', await ev(() => {
  const L = ZP.L(); P.go(L.deck.x, L.deck.z, { tol: 0.3, fight: false }); P.settle(); const offer = zpOffer();
  P.use(L.deck.x, L.deck.z, { near: 0.6, kind: 'zp_lift' }); zpWait(); for (let i = 0; i < 5; i++) game.step(0.1);
  const s = game.snapshot().hero, h = ZP.hero();
  return { offer, y: h.y, ground: h.ground, top: L.top, state: game.state, saveAt: [+s.x.toFixed(2), +s.z.toFixed(2)], landTop: [+L.landTop.x.toFixed(2), +L.landTop.z.toFixed(2)], saveGround: +game.physics.groundAt(s.x, s.z, 50).toFixed(2) };
}), (v) => v.offer.includes('up') && Math.abs(v.y - v.top) < 0.05 && v.state === 'play' && Math.abs(v.saveGround - v.top) < 0.05);
is('L4 Go Down at the top rides him to the lane; walked away, the deck winds back up to the top', await ev(() => {
  const L = ZP.L(); const offer = zpOffer(); P.use(L.deck.x, L.deck.z, { near: 0.6, kind: 'zp_lift' }); zpWait(); const yDown = game.hero.pos.y;
  P.go(L.lane.x + 2.5, L.lane.z - 2.5, { tol: 0.6, fight: false }); for (let i = 0; i < 150 && !(Math.abs(L.deckY - L.top) < 0.01 && !L.moving); i++) game.step(0.1); P.settle();
  return { offer, yDown: +yDown.toFixed(2), low: +L.low.toFixed(2), back: +L.deckY.toFixed(2), top: L.top };
}), (v) => v.offer.includes('down') && Math.abs(v.yDown - v.low) < 0.05 && Math.abs(v.back - v.top) < 0.01);
is('L5 the three mills stopped: Call brings the deck down all the same', await ev(() => {
  const Z = ZP.Z(), L = ZP.L(); Z.mills.forEach((m) => m.setSpinning(false)); for (let i = 0; i < 10; i++) game.step(0.1);
  P.go(L.landLow.x + 0.3, L.landLow.z, { tol: 0.4, fight: false }); P.settle(); const offer = zpOffer();
  P.use(L.landLow.x, L.landLow.z, { near: 0.6, kind: 'zp_lift' }); zpWait();
  return { mills: Z.mills.map((m) => m.spinning), offer, deckY: +L.deckY.toFixed(2), low: +L.low.toFixed(2) };
}), (v) => v.mills.every((m) => !m) && v.offer.includes('call') && Math.abs(v.deckY - v.low) < 0.01);
is('L6 somebody under it: the deck waits at the top; it comes down once he steps out', await ev(() => {
  const L = ZP.L(), zl = game.story.zlife.zlift;
  for (let i = 0; i < 200 && !(Math.abs(L.deckY - L.top) < 0.01 && !L.moving); i++) game.step(0.1);   // (back up first)
  P.go(L.deck.x + 0.3, L.deck.z, { tol: 0.3, fight: false }); P.settle();
  zl.interact({ kind: 'zp_lift', act: 'call' }); for (let i = 0; i < 40; i++) game.step(0.1); const held = +L.deckY.toFixed(2);
  P.go(L.landLow.x + 0.8, L.landLow.z, { tol: 0.4, fight: false }); for (let i = 0; i < 150 && (L.moving || Math.abs(L.deckY - L.low) > 0.01); i++) game.step(0.1);
  return { held, top: L.top, after: +L.deckY.toFixed(2), low: +L.low.toFixed(2), heroY: +game.hero.pos.y.toFixed(2) };
}), (v) => Math.abs(v.held - v.top) < 0.01 && Math.abs(v.after - v.low) < 0.01 && v.heroY < 6.2);
await browser.close();
({ browser, page } = await boot('&zpolish=old'));
is('L8 ?zpolish=old: the thread finished, on the lane at the bay: no Call (as before)', await page.evaluate((F) => {
  Object.assign(game.flags, F); game.story.applyFlags(); game.story.refreshCast?.(); for (let i = 0; i < 20; i++) game.step(0.1); P.settle();
  const L = ZP.L(); P.go(L.landLow.x + 0.3, L.landLow.z, { tol: 0.4, fight: false }); P.settle();
  const o = []; game.story.interactables((d, m, it) => { if (it.kind === 'zp_lift') o.push(it.act); }, () => 0); return o;
}, DONE), (v) => v.length === 0);
await browser.close();
({ browser, page } = await boot('&small1412=old'));
await page.evaluate((F) => { Object.assign(game.flags, F); game.story.applyFlags(); game.story.refreshCast?.(); for (let i = 0; i < 20; i++) game.step(0.1); P.settle(); }, DONE);
is('L10 ?small1412=old: the deck at the top, faced to Brel: the ride keeps E on some of the boards (as before)', await L9(), (v) => !v.none && v.ride > 0);
await browser.close();
done();
