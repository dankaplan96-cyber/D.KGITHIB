// STUTTER-2212: nobody waits hidden for an area they do not stand in.
// Story.refreshCast hides a person whose place() read an area not built yet ("his spot is there") until it is built. So a
// place() that reads an area for someone who stands elsewhere hides them for no reason: Nara, Oku and the guard on
// Zeelich's street waited for the council's hall, Zoé and Arthur in the lamp room for Zeelich.
// Here every area is built once, and every chapter is asked for every person's place under the flags of every campaign
// fixture, noting which rooms the answer read; then each area read is left out in turn, by refreshCast's own rule.
// Not counted: an area always built when it is asked for (the house, at startup; the chapter's own CHAPTER_AREAS).
// To mend a finding: read the area only for those who stand in it (council.js, network.js place()).
// Only the chapters' place() is asked, as refreshCast probes only those. SERVE=1 answers this checkout. No timing is judged.
import fs from 'node:fs';
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const KNOWN = new Set([]);   // ('person: stands in, waits for (chapter)', with a reason beside it)
const dir = new URL('./fixtures/campaign/', import.meta.url);
const saves = fs.readdirSync(dir).filter((f) => f.endsWith('.save.json')).map((f) => [f.replace('.save.json', ''), JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value]);
const { browser, page } = await launch({ width: 640, height: 360 });
const run = async (q) => {
  await open(page, '?nocine&allregions' + q);
  return page.evaluate(async (saves) => {
    const { CHAPTER_AREAS } = await import('./src/game/regions.js');
    const g = game, G = g.regions, S = g.story; G.ensureAll('test');
    localStorage.setItem('lba3_save_v1', saves.find((s) => s[0] === 'base-13')[1]); g.startContinue(); g.addActors();
    // (each read noted: `rooms.x` through the proxy's own object, and `built('x')`; `rooms_.x` is not one the wait counts)
    const T = G.rooms_, all = { ...T }, reads = new Set(); G.rooms_ = all; G.built = (id) => { reads.add(G.of.get(id)); return all[id]; }; for (const k of Object.keys(T)) { const v = T[k]; Object.defineProperty(T, k, { get() { reads.add(G.of.get(k)); return v; }, set() {}, configurable: true, enumerable: true }); }
    const cen = [...G.of.keys()].map((k) => [k, G.centreOf(k)]).filter((x) => x[1]);
    const groupAt = (p) => { let b = null, d0 = 700; if (Math.hypot(p.x, p.z) >= 700) d0 = Infinity; else { b = 'citadel'; d0 = Math.hypot(p.x, p.z); } for (const [k, c] of cen) { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < d0) { d0 = d; b = G.of.get(k); } } return b; };
    const out = {}, errs = {}; let asked = 0, always = 0;
    for (const [name, raw] of saves) {
      g.flags = structuredClone(JSON.parse(raw).flags); const ix = S.index, key = g.flags.chapterKey;
      const there = new Set(['house', ...(CHAPTER_AREAS[key] || []).map((r) => G.of.get(r))]);
      for (const n of g.npcs) {
        const id = n.def.id, ans = [];
        if ([S.sp613, S.w4, S.w7].some((m) => m.placeFirst(id, n) !== undefined)) continue;   // (placed before the chapters are asked)
        S.chapters.forEach((c, i) => { reads.clear(); let v; try { v = c.place(id); } catch (e) { errs[c.key + ':' + id] = String(e).slice(0, 90); return; } asked++; ans.push([i, v, new Set(reads)]); });
        const settle = (x) => { let p, by = null; for (const [i, v, rd] of ans) { if (x && rd.has(x)) { if (i <= ix) { p = undefined; by = S.chapters[i].key; } continue; } if (v !== undefined && (i <= ix || v === null)) { p = v; by = null; } } return { p, by }; };
        const full = settle(null).p; if (full === null) continue;
        const at = groupAt(full || n.def);
        for (const x of new Set(ans.flatMap((a) => [...a[2]]))) { const by = settle(x).by; if (!by || x === at) continue; if (there.has(x)) { always++; continue; } (out[`${id}: stands in ${at}, waits for ${x} (${by})`] ||= []).push(name); }
      }
    }
    return { asked, always, people: g.npcs.length, out, errs };
  }, saves);
};
const N = await run(''), bad = Object.entries(N.out).filter(([k]) => !KNOWN.has(k));
check('1 every chapter asked for every person, no error', N.asked > 100000 && !Object.keys(N.errs).length, { saves: saves.length, people: N.people, asked: N.asked, always: N.always, errs: N.errs });
check('2 nobody waits for an area they do not stand in', !bad.length, bad.slice(0, 12).map(([k, v]) => k + ' | ' + v.length + ' saves, ' + v[0]));
const O = await run('&stutter2212=old-hall'), k = Object.keys(O.out);
check('3 the search finds the old faults: Nara for the hall, Arthur for Zeelich', k.some((x) => /^nara: stands in zeelich, waits for upper/.test(x)) && k.some((x) => /^arthur: stands in lighttop, waits for zeelich/.test(x)), k.length + ' found');
await browser.close();
process.exit(done() ? 1 : 0);
