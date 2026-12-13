// CH1718-POLISH (docs/world-polish/CH1718-AUDIT.he.md): an inventory of the places chapters 17-18 play in (Principal
// Island and its rooms, the cell on Zeelich), each in its own story state (a STAGED fixture, tests/ch1718-fixtures.mjs,
// loaded by Continue): per scene its exits and where each lands, the doors the story opens there, the people there (each
// one's feet against the support under him, sampled from his own height; seated ones sit above the floor by design), the
// searches, and the game camera's view from where he comes in and before every way out. tests/ch1416-scan.mjs's method.
// STATES='fixture:scene,scene;...' (default below); OUT=<dir under captures/ch1718-polish> (default 'scan');
// QUERY=ch1718polish=old; SPOTS='scene:name:x,z,a;...' extra outdoor views; NOSHOTS=1. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/ch1718-polish/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DEF = 'staged-c17-open:p68,p68_embassy,p68_library,p68_lock,p68_tavern,p68_hq;staged-c17-mid:p68,p68_embassy,p68_library,p68_hq;staged-c17-done:p68,p68_embassy;staged-c18-morning:p68_embassy;staged-c18-morning-jory:p68_embassy;staged-c18-heard:p68_embassy;staged-c18-repair:p68,p68_embassy,p68_library;staged-c18-prison:p68,p68_embassy,zcell;staged-c18-partial:p68,p68_embassy';
const STATES = (process.env.STATES || DEF).split(';').filter(Boolean).map((s) => { const [fx, sc] = s.split(':'); return { fx, scenes: sc.split(',') }; });
const SPOTS = (process.env.SPOTS || '').split(';').filter(Boolean).map((s) => { const [scene, nm, v] = s.split(':'); const [x, z, a] = v.split(',').map(Number); return { scene, nm, x, z, a }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const all = {};
let loaded = false;
for (const st of STATES) {
  const [fxName, stage] = st.fx.split('@');   // ('fixture@home': the epilogue's free roam staged by its flags over the save; no fixture has it)
  // INPAGE=1: only the first state is loaded by Continue; each later one is its fixture's flags set over the running
  // game's (the chapter 17-18 flags cleared first), as tests/ch18trial.mjs stage(): a load takes minutes under SwiftShader
  if (loaded && process.env.INPAGE) {
    await ev((v) => { const G = game, S = G.story, fl = JSON.parse(v).flags; if (G.state === 'shop') document.querySelector('#shop .leave')?.click(); P.settle();
      for (const k of Object.keys(G.flags)) if (/^(c17_|c18_|p68_)/.test(k) || k === 'wk_awake' || k === 'ep_vcell' || k === 'c3_veskHelped') delete G.flags[k];
      Object.assign(G.flags, fl); G.enterRoom('p68', null, true, true); S.applyFlags(); S.refreshCast?.(); G.updateObjective?.(); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); }, fixtureSave(fxName));
  } else {
  await open(page, Q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(fxName));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  }
  loaded = true;
  if (stage === 'home') await ev(() => { const G = game, S = G.story; P.settle(); const i = S.chapters.findIndex((c) => c.key === 'home'); Object.assign(G.flags, { c3_done: true, ep_dinner: true, chapter: i, chapterKey: 'home' }); G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); S.applyFlags(); S.refreshCast?.(); G.updateObjective?.(); });
  // (the island's people come with its kits and their bodies, fetched: waited for, as tests/ch18trial.mjs ready())
  await page.waitForFunction(() => game.scene.getObjectByName('p68kits'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'c17_envoy'), null, { timeout: 120000 }).catch(() => {});
  const head = await ev(() => { const G = game; G.testFreeze = true; P.settle(); G.step(0.5); P.settle(); return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', obj: document.querySelector('#objective')?.textContent?.trim().slice(0, 160) ?? null }; });
  console.log('STATE', st.fx, JSON.stringify(head));
  all[st.fx] = { head, scenes: {} };
  for (const id of st.scenes) {
    const inv = await ev((id) => { const G = game, S = G.story, PH = G.physics, h = G.hero, f = (v) => +(+v).toFixed(2);
      const here = () => G.room?.id ?? 'citadel';
      if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); }
      else { if (!G.regions.has(id)) return { err: 'no such scene' }; G.regions.ensure(id, 'scan'); if (here() !== id) G.enterRoom(id, null, true, true); }
      S.refreshCast?.(); S.cur?.setupRoom?.(); G.step(0.3); P.settle(); G.step(0.3);
      const R = G.room, out = { id, here: here(), outdoor: !R || !!R.outdoor, hero: [f(h.pos.x), f(h.pos.z), f(h.pos.y)] };
      if (R) { out.spawn = R.spawn ? [f(R.spawn.x), f(R.spawn.z), f(R.spawn.a ?? 0)] : null; out.center = R.center ? [f(R.center.x), f(R.center.z)] : null;
        out.exits = (R.exits || []).map((e) => { let to = null, err = null;
          // (a door between two areas of one island: main.js checkDoors lands him at the other's entry for this one)
          if (e.room) { const R2 = G.regions.ensure(e.room, 'scan'), p = R2?.entries?.[R.id] || R2?.spawn; return { to: null, room: e.room, x: f(e.x), z: f(e.z), r: e.r, y: e.y ?? null, lands: p ? { room: e.room, x: f(p.x), z: f(p.z), a: f(p.a ?? 0), clear: f(Math.min(99, ...(R2.exits || []).map((q) => Math.hypot(p.x - q.x, p.z - q.z) - q.r))) } : null, err: p ? null : 'no landing' }; }
          try { const pr = G.regions.probe(() => S.exitTo(e.to)); to = pr.value ?? (pr.misses.size ? { needs: [...pr.misses] } : null); } catch (x) { err = String(x.message).slice(0, 80); }
          return { to: e.to ?? null, room: e.room ?? null, x: f(e.x), z: f(e.z), r: e.r, y: e.y ?? null, lands: to ? (to.needs ? { needs: to.needs } : { room: to.room ?? 'citadel', x: Number.isFinite(to.x) ? f(to.x) : null, z: Number.isFinite(to.z) ? f(to.z) : null }) : null, err }; });
        out.searches = (R.searches || []).map((s) => ({ id: s.id, x: f(s.x), z: f(s.z) })); }
      const reg = R ? R.id : undefined;
      out.doors = S.doors().filter((d) => (d.region || undefined) === (R?.outdoor ? reg : R ? '-' : undefined)).map((d) => ({ room: d.room, x: f(d.x), z: f(d.z), r: d.r, prompt: !!d.prompt, has: G.regions.has(d.room) }));
      const near = (p) => (R && !R.outdoor && R.center ? Math.hypot(p.x - R.center.x, p.z - R.center.z) < 45 : R ? Math.abs(p.x - (R.center?.x ?? h.pos.x)) < 400 && Math.abs(p.z - (R.center?.z ?? h.pos.z)) < 400 : Math.abs(p.x) < 400 && Math.abs(p.z) < 400);
      out.npcs = (G.npcs || []).filter((p) => p.present && p.pos && near(p.pos)).map((p) => ({ id: p.def?.id ?? p.name, x: f(p.pos.x), z: f(p.pos.z), y: f(p.pos.y), off: f(p.pos.y - PH.groundAt(p.pos.x, p.pos.z, p.pos.y + 1.2)), a: f(p.angle ?? 0), anim: p.forceAnim || null,
        inSolid: PH.blockedAt(p.pos.x, p.pos.z, p.pos.y + 0.3, 0.1) ? 1 : 0 }));
      out.enemies = (G.enemies || []).filter((e) => e.present !== false && e.alive && e.pos && near(e.pos)).map((e) => ({ id: e.def?.id, kind: e.def?.kind, x: f(e.pos.x), z: f(e.pos.z) }));
      return out; }, id);
    inv.menu = await ev(() => { const G = game; for (let i = 0; i < 20 && G.state !== 'shop'; i++) { if (G.state === 'dialog') P.settle(); else G.step(0.1); } if (G.state !== 'shop') return null; const el = document.querySelector('#shop'), t = el?.querySelector('h2')?.textContent || ''; el?.querySelector('.leave')?.click(); P.settle(); return t; });   // (a choice the state opens by itself, the last word: read, then Cancel)
    all[st.fx].scenes[id] = inv;
    console.log('SCENE', st.fx, id, JSON.stringify(inv));
    check(`${st.fx} ${id}: the scene is built and entered`, !inv.err && inv.here === id, inv.err || inv.here);
    if (inv.err || process.env.NOSHOTS) continue;
    const views = [];
    if (!inv.outdoor) { views.push({ nm: 'in', x: inv.hero[0], z: inv.hero[1], a: inv.spawn?.[2] ?? 0 });
      for (const e of inv.exits) { const c = inv.center || inv.hero, dx = c[0] - e.x, dz = c[1] - e.z, l = Math.hypot(dx, dz) || 1; views.push({ nm: 'x-' + (e.to || e.room), x: e.x + (dx / l) * 1.9, z: e.z + (dz / l) * 1.9, a: Math.atan2(-dx, -dz), y: e.y }); } }
    else for (const d of [...inv.doors, ...inv.exits.filter((e) => e.room)]) views.push({ nm: 'd-' + d.room, x: d.x, z: d.z + 2.6, a: Math.PI, door: 1 });
    for (const s of SPOTS.filter((s) => s.scene === id)) views.push(s);
    for (const v of views) {
      const r = await ev(({ v, id }) => { const G = game, h = G.hero, PH = G.physics; G.doorCool = 99;
        // (before a door outdoors: the clear side nearest 2.6 m out of it, facing it)
        if (v.door) { let best = null; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = v.x + Math.sin(a) * 2.6, z = v.z - 2.6 + Math.cos(a) * 2.6, y = PH.groundAt(x, z, PH.groundAt(v.x, v.z - 2.6, 60) + 1.5);
          if (!PH.blockedAt(x, z, y + 0.3, 0.4) && Math.abs(y - PH.groundAt(v.x, v.z - 2.6, 60)) < 0.6) { best = { x, z, a: a + Math.PI }; if (k === 0) break; } }
          if (best) Object.assign(v, best); }
        const y = PH.groundAt(v.x, v.z, Number.isFinite(v.y) ? v.y + 1.2 : (G.room && !G.room.outdoor ? h.pos.y + 1.2 : 60));
        h.pos.set(v.x, y, v.z); h.angle = v.a; h.vy = 0; h.onGround = true; h.resetMotion?.(); G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(0.2); G.doorCool = 99; for (let i = 0; i < 12; i++) G.frame(1 / 30, false); G.perf?.beginFrame?.(); G.frame(1 / 30, true);
        const it = G.findInteractable();
        return { at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], room: G.room?.id ?? 'citadel', state: G.state, prompt: it ? `${it.kind}:${it.id ?? it.npc?.def?.id ?? ''}:${it.label ?? ''}` : null }; }, { v, id });
      const file = `${st.fx}_${id}_${v.nm}.png`;
      await page.screenshot({ path: path.join(OUT, file), timeout: 120000 });
      console.log('VIEW', file, JSON.stringify(r));
      (inv.views ??= []).push({ nm: v.nm, file, ...r });
      if (r.room !== id) { await ev((id) => { const G = game; if (id === 'citadel') G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); else G.enterRoom(id, null, true, true); P.settle(); }, id); }
    }
  }
}
{ const f = path.join(OUT, 'inventory.json'); let old = {}; try { old = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} fs.writeFileSync(f, JSON.stringify({ ...old, ...all }, null, 1)); }   // (runs in pieces: merged)
await browser.close();
done();
