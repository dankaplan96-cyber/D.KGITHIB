// SMALL-1412 probe (not committed): Corin's feet over his round, staged chapter 17-18 states.
import { launch, open } from './lib/boot.mjs';
import fs from 'node:fs';
const Q = process.env.Q || '';
const fx = (name) => JSON.parse(fs.readFileSync('tests/fixtures/campaign/' + name + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('staged-c17-mid'));
await open(page, '?nocine' + Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'c17_envoy'), null, { timeout: 180000 }).catch(() => {});
const STATES = (process.env.STATES || 'staged-c17-arrive,staged-c17-open,staged-c17-mid,staged-c17-done,staged-c18-repair,staged-c18-prison,staged-c18-partial').split(',');
if (process.env.TRACE) await ev(() => { window.__trace = true; });
for (const st of STATES) {
  const r = await ev(async ({ save, secs }) => { const G = game; G.testFreeze = true; const S = G.story, fl = JSON.parse(save).flags;
    if (G.state !== 'play') P.settle();
    for (const k of Object.keys(G.flags)) if (/^(c17_|c18_|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell' || k === 'c3_veskHelped') delete G.flags[k];
    Object.assign(G.flags, fl); if (G.flags.exp_base === false) delete G.flags.exp_base;
    G.regions.ensure('p68', 'cp18'); G.enterRoom('p68', null, true, true); S.applyFlags(); S.refreshCast?.();
    const PH = G.physics; let n = null;
    for (let i = 0; i < 600 && !(n = G.npcs.find((q) => q.def.id === 'p68_grocer' && q.present !== false && q.pos)); i++) { G.step(0.1); if (i % 50 === 49) await new Promise((r) => setTimeout(r, 200)); }
    if (!n) return { none: true, ids: G.npcs.filter((q) => /^p68_/.test(q.def.id)).map((q) => q.def.id).slice(0, 40), res: (G.walkers?.res || []).filter((q) => /^p68_/.test(q.def.id)).length };
    const out = { samples: 0, worst: null, hist: {} };
    const tr = []; let lastOff = 9;
    for (let i = 0; i < secs * 10; i++) { G.step(0.1);
      if (window.__trace) { const o = n.pos.y - PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2); if (Math.abs(o - lastOff) > 0.004 && tr.length < 60) { tr.push([i / 10, n.ri, n.st, n.wk ? (n.wk.slot ? 'slot' : n.wk.back ? 'back' : n.wk.go ? 'go' : 'at') : String(n.wk), +n.pos.x.toFixed(3), +n.pos.z.toFixed(3), +o.toFixed(3), n.tier, n.arrivedAt === -9 ? -9 : 0]); } lastOff = o; }
      if (i % 3) continue;
      const off = n.pos.y - PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2); out.samples++;
      const k = (n.ri ?? '?') + ':' + (n.st || ''); const h = (out.hist[k] ||= { n: 0, min: 9, max: -9 }); h.n++; h.min = Math.min(h.min, +off.toFixed(3)); h.max = Math.max(h.max, +off.toFixed(3));
      if (!out.worst || off < out.worst.off) out.worst = { off: +off.toFixed(3), t: i / 10, x: +n.pos.x.toFixed(2), z: +n.pos.z.toFixed(2), y: +n.pos.y.toFixed(3), ri: n.ri, st: n.st, stop: n.stops?.[n.ri] && { x: n.stops[n.ri].x, z: n.stops[n.ri].z, id: n.stops[n.ri].id, act: n.stops[n.ri].act },
        g03: +PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 0.3).toFixed(3), g12: +PH.groundAt(n.pos.x, n.pos.z, n.pos.y + 1.2).toFixed(3), terr: +PH.terrain.heightAt(n.pos.x, n.pos.z).toFixed(3), hint: +n.groundHint(n.pos.x, n.pos.z).toFixed(3), wk: n.wk ? { ...n.wk } : n.wk, inside: n.inside, away: n.away, tier: n.tier }; }
    if (window.__trace) out.trace = tr; return out; }, { save: fx(st), secs: +(process.env.SECS || 180) });
  console.log('CORIN', st, JSON.stringify(r));
}
await browser.close();
