// CH1416-POLISH (docs/world-polish/CH1416-AUDIT.he.md): an inventory of the places chapters 14-16 and the epilogue play
// in, each in its own story state (a campaign fixture, loaded by Continue): per scene its exits and where each lands,
// the doors the story opens there, the people there (each one's feet against the support under him, sampled from his
// own height), the searches, and the game camera's view from where he comes in and before every way out (Twinsen put
// 1.9 m inside the exit, facing it: the look back).
// STATES='fixture[@home]:scene,scene;...' (default below; @home: the epilogue staged by its flags over the save); OUT=<dir under captures/ch1416-polish> (default 'scan');
// QUERY=ch1416polish=old; SPOTS='scene:name:x,z,a;...' extra outdoor views; NOSHOTS=1. Automated runtime only (SwiftShader).
import { launch, open, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = fileURLToPath(new URL('../captures/ch1416-polish/' + (process.env.OUT || 'scan') + '/', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });
const { check } = checker();
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const DEF = 'base-13:workshop,zeelich;base-13-cit:citadel,lighttop,office,valves;base-13-desert:desert;new-13-ham:hamalayi,obsv;new-13-five:citadel;base-14:c3shaft,c3deep;base-14-gal:c3gallery,c3sendell;base-15:c3core;new-15-last:c3core';
const STATES = (process.env.STATES || DEF).split(';').filter(Boolean).map((s) => { const [fx, sc] = s.split(':'); return { fx, scenes: sc.split(',') }; });
const SPOTS = (process.env.SPOTS || '').split(';').filter(Boolean).map((s) => { const [scene, nm, v] = s.split(':'); const [x, z, a] = v.split(',').map(Number); return { scene, nm, x, z, a }; });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const all = {};
for (const st of STATES) {
  await open(page, Q);
  const [fxName, stage] = st.fx.split('@');   // ('fixture@home': the epilogue's free roam staged by its flags over the save; no fixture has it)
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(fxName));
  await open(page, Q);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
  if (stage === 'home') await ev(() => { const G = game, S = G.story; P.settle(); const i = S.chapters.findIndex((c) => c.key === 'home'); Object.assign(G.flags, { c3_done: true, ep_dinner: true, chapter: i, chapterKey: 'home' }); G.exitRoom({ x: G.world.well.x + 5, z: G.world.well.z + 5 }, true, true); S.applyFlags(); S.refreshCast?.(); G.updateObjective?.(); });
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
        out.exits = (R.exits || []).map((e) => { let to = null, err = null; try { const pr = G.regions.probe(() => S.exitTo(e.to)); to = pr.value ?? (pr.misses.size ? { needs: [...pr.misses] } : null); } catch (x) { err = String(x.message).slice(0, 80); }
          return { to: e.to ?? null, room: e.room ?? null, x: f(e.x), z: f(e.z), r: e.r, y: e.y ?? null, lands: to ? (to.needs ? { needs: to.needs } : { room: to.room ?? 'citadel', x: Number.isFinite(to.x) ? f(to.x) : null, z: Number.isFinite(to.z) ? f(to.z) : null }) : null, err }; });
        out.searches = (R.searches || []).map((s) => ({ id: s.id, x: f(s.x), z: f(s.z) })); }
      const reg = R ? R.id : undefined;
      out.doors = S.doors().filter((d) => (d.region || undefined) === (R?.outdoor ? reg : R ? '-' : undefined)).map((d) => ({ room: d.room, x: f(d.x), z: f(d.z), r: d.r, prompt: !!d.prompt, has: G.regions.has(d.room) }));
      const near = (p) => (R && !R.outdoor && R.center ? Math.hypot(p.x - R.center.x, p.z - R.center.z) < 45 : R ? Math.abs(p.x - (R.center?.x ?? h.pos.x)) < 400 && Math.abs(p.z - (R.center?.z ?? h.pos.z)) < 400 : Math.abs(p.x) < 400 && Math.abs(p.z) < 400);
      out.npcs = (G.npcs || []).filter((p) => p.present && p.pos && near(p.pos)).map((p) => ({ id: p.def?.id ?? p.name, x: f(p.pos.x), z: f(p.pos.z), y: f(p.pos.y), off: f(p.pos.y - PH.groundAt(p.pos.x, p.pos.z, p.pos.y + 1.2)), a: f(p.angle ?? 0), anim: p.forceAnim || null,
        inSolid: PH.blockedAt(p.pos.x, p.pos.z, p.pos.y + 0.3, 0.1) ? 1 : 0 }));
      out.enemies = (G.enemies || []).filter((e) => e.present !== false && e.alive && e.pos && near(e.pos)).map((e) => ({ id: e.def?.id, kind: e.def?.kind, x: f(e.pos.x), z: f(e.pos.z) }));
      return out; }, id);
    all[st.fx].scenes[id] = inv;
    console.log('SCENE', st.fx, id, JSON.stringify(inv));
    check(`${st.fx} ${id}: the scene is built and entered`, !inv.err && inv.here === id, inv.err || inv.here);
    if (inv.err || process.env.NOSHOTS) continue;
    const views = [];
    if (!inv.outdoor) { views.push({ nm: 'in', x: inv.hero[0], z: inv.hero[1], a: inv.spawn?.[2] ?? 0 });
      for (const e of inv.exits) { const c = inv.center || inv.hero, dx = c[0] - e.x, dz = c[1] - e.z, l = Math.hypot(dx, dz) || 1; views.push({ nm: 'x-' + (e.to || e.room), x: e.x + (dx / l) * 1.9, z: e.z + (dz / l) * 1.9, a: Math.atan2(-dx, -dz), y: e.y }); } }
    else for (const d of inv.doors) views.push({ nm: 'd-' + d.room, x: d.x, z: d.z + 2.6, a: Math.PI, door: 1 });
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
fs.writeFileSync(path.join(OUT, 'inventory.json'), JSON.stringify(all, null, 1));
await browser.close();
done();
