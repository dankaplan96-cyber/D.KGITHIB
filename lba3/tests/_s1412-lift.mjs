// SMALL-1412 probe (not committed): by the Cistern Rise lift on Mill Lane, who can be talked to and from where (Call vs Talk)
import { launch, open, menu, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
const fixture = (n) => { const st = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${n}.save.json`, 'utf8')); for (const o of st.origins || []) o.origin = new URL(URL0).origin; return st; };
const DONE = { zt_seen: true, zt_brel: true, zt_kell: true, zt_hook: true, zt_bell: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_kellThanks: true, zt_irsa: true, zt_irsa2: true, zt_bench: true, zt_lunchCall: true, zt_lunchGo: true, zt_lunch: true };
const b = await launch({ storageState: fixture(process.env.FX || 'new-05') });
const page = b.page; page.setDefaultTimeout(900000);
await open(page, '?nocine' + (process.env.Q || '')); await menu(page, 'continue'); await page.evaluate(() => { P.settle(); });
await page.addScriptTag({ path: new URL('./lib/zpolish.js', import.meta.url).pathname });
const r = await page.evaluate(({ F, staged }) => {
  const G = game; if (staged) { Object.assign(G.flags, F); G.story.applyFlags(); G.story.refreshCast?.(); }
  for (let i = 0; i < 40; i++) G.step(0.1); P.settle();
  const L = ZP.L(), h = G.hero, out = { deckAt: [L.deck.x, L.deck.z, L.deckHalf.hw, L.deckHalf.hd, L.deckY, L.y0, L.top].map((v) => +(+v).toFixed(2)), landLow: [L.landLow.x, L.landLow.z].map((v) => +v.toFixed(2)), handle: [L.handle.x, L.handle.z].map((v) => +v.toFixed(2)), deck: L.state?.deck, free: G.story.zlife.zlift.free(), people: [] };
  const near = G.npcs.filter((n) => n.present !== false && n.pos && !n.def.noTalk && (Math.hypot(n.pos.x - L.landLow.x, n.pos.z - L.landLow.z) < 4.5 || Math.hypot(n.pos.x - L.handle.x, n.pos.z - L.handle.z) < 4.5));
  G.__su = G.story.update; G.story.update = () => {};
  for (const n of near) {
    n.walkFrozen = true;
    const rec = { id: n.def.id, at: [+n.pos.x.toFixed(2), +n.pos.z.toFixed(2)], ambient: !!n.ambient, dLand: +Math.hypot(n.pos.x - L.landLow.x, n.pos.z - L.landLow.z).toFixed(2), dHandle: +Math.hypot(n.pos.x - L.handle.x, n.pos.z - L.handle.z).toFixed(2), talk: 0, call: 0, other: 0, none: 0, blocked: 0, callSpots: [] };
    for (const r of [0.9, 1.2, 1.5]) for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x = n.pos.x + Math.sin(a) * r, z = n.pos.z + Math.cos(a) * r, y = G.physics.groundAt(x, z, n.pos.y + 1);
      if (Math.abs(y - n.pos.y) > 0.4 || G.physics.blockedAt(x, z, y + 0.3, 0.3)) { rec.blocked++; continue; }
      h.pos.set(x, y, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.onGround = true;
      const it = G.findInteractable();
      if (!it) rec.none++; else if (it.kind === 'npc' && it.npc === n) rec.talk++; else if (it.kind === 'zp_lift') { rec.call++; if (rec.callSpots.length < 6) { const C = G._pick, cs = []; for (let i = 0; i < C.n; i++) cs.push([C.o[i].kind, C.o[i].act || C.o[i].npc?.def?.id, +C.s[i].toFixed(2), +C.x[i]?.toFixed?.(2), +C.z[i]?.toFixed?.(2)]); rec.callSpots.push([+x.toFixed(2), +z.toFixed(2), +y.toFixed(2), r, k, it.act, cs, C.wide, C.base?.kind, C.goal?.kind]); } } else rec.other++;
    }
    n.walkFrozen = false; out.people.push(rec);
  }
  G.story.update = G.__su;
  return out;
}, { F: DONE, staged: !process.env.NOSTAGE });
console.log('LIFT', JSON.stringify(r));
await b.browser.close();
