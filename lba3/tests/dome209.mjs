// DOME-209 (P209; docs/lba-maturity/DOME-209.md): the slate islet off Citadel, the Dino-Fly's secret (src/game/dome209.js
// the parts, src/game/story/dome209.js the story, dinofly206.js hopFlight the way there). By input where a player acts:
// the walks (P.go), E, the list's pick, the magic ball's throws (P.throwAt). Sections:
//   A  an old save (base-14, chapter 11, never flown): loads; the garden's list has no islet; no dome flag is written
//   B  once he has flown (df_first): E at the garden Dino-Fly has Twinsen's line once, the list gains the islet; the pick
//      lands him in the chalk ring on the top, on the ground, in no collider, in play, saved there
//   C  the top: the coffer is sealed (E gives nothing); his line at the door, once; a stone struck out of turn puts all
//      out; one, two, three: the door's slab rolls aside, dome_door; the coffer opens: 60 kashes once, dome_prize
//   D  save and load on the top: the door open, the coffer empty, nothing more to take, the way back offered
//   E  the way back: E in the ring → the garden, in play; a slide off the rim puts him back in the ring
//   F  ?dome209=old: no asset, no parts, no list entry, no prompt on the top; a save made on the top loads in the garden
//   G  cost: the top's draw calls (the play camera on the top, the puzzle solved)
// SHOTS=dir (default captures/dome209/raw; 0: none). SERVE=1 answers this checkout. Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS === '0' ? null : process.env.SHOTS || 'captures/dome209/raw';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await page.waitForTimeout(500); await ev(() => game.renderer.render()); await page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 240000 }); log('shot ' + name); };
const FIX = 'tests/fixtures/campaign/';
const oldSave = (f) => JSON.parse(fs.readFileSync(FIX + f + '.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const helpers = async () => {
  await ev(async () => {
    const G = game;
    window.DF = await import('/src/game/dinofly206.js');
    window.VT = {
      load(v) { localStorage.setItem('lba3_save_v1', v); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return G.flags.chapterKey; },
      put(x, z, a = 0, y = 3) { G.hero.pos.set(x, G.physics.groundAt(x, z, G.hero.pos.y + y), z); G.hero.angle = a; G.step(0.1); P.settle(5); },
      out(x, z, a = 0) { if (G.room) G.exitRoom({ x, z, a }, true); G.step(0.4); P.settle(); VT.put(x, z, a); },
      prompt() { const it = G.findInteractable(); return it ? { kind: it.kind, label: it.label || it.pet?.label?.() || null } : null; },
      items() { return (window._menuItems || []).map((it) => it.id); },
      pick(id) { const i = (window._menuItems || []).findIndex((it) => it.id === id); if (i < 0) return false; document.querySelector(`#shop .item[data-i="${i}"]`).click(); G.step(1 / 30); return true; },
      // through any line, the scene change and the arrival film, back into play (or into the list)
      run(max = 1500, menuOk = false) { window._said = []; for (let k = 0; k < max; k++) { if (G.state === 'dialog') { window._said.push((document.querySelector('#dialog .text')?.textContent || '').slice(0, 60)); P.tap('KeyE', 0.1); continue; } if (menuOk && G.state === 'shop') break; if (G.state === 'play' && !G.trans && !G.cine && k > 3) break; G.frame(1 / 30, false); } if (G.state === 'play') { G.frame(1 / 30, false); G.frame(1 / 30, false); } const said = window._said.filter((t, i, A) => !(A[i + 1] || '').startsWith(t)); return { state: G.state, said }; },   // (the frames after: a scene's held autosave is written on the next frame, scene323.js)
      at() {
        const h = G.hero, PH = G.physics, x = h.pos.x, z = h.pos.z, gy = PH.groundAt(x, z, h.pos.y + 0.5);
        const inside = PH.near(x, z).filter((c) => c.enabled !== false && c.top > h.pos.y + 0.3 && (c.bottom == null || c.bottom < h.pos.y + 1.6) && PH._inside(c, x, z, -0.1)).length;
        let sv = null; try { sv = JSON.parse(localStorage.getItem('lba3_save_v1')); } catch { /* */ }
        const D = G.world.dome209, L = D?.landing;
        return { x: +x.toFixed(1), y: +h.pos.y.toFixed(1), z: +z.toFixed(1), dy: +(h.pos.y - gy).toFixed(2), inside, state: G.state, cine: !!G.cine, trans: !!G.trans, room: G.room?.id ?? 'citadel',
          ring: L ? +Math.hypot(x - L.x, z - L.z).toFixed(2) : null, left: G.scene.children.filter((c) => /^df/.test(c.name)).length, heroShown: h.rig.root.visible,
          save: sv ? { x: +sv.hero.x.toFixed(1), z: +sv.hero.z.toFixed(1), flags: Object.keys(sv.flags || {}).filter((k) => /^dome_/.test(k)).sort() } : null, coins: h.coins };
      },
      dome() { const D = G.world.dome209; return D ? { door: +D.door.k.toFixed(2), slab: D.door.n, lit: D.chimes.map((c) => c.on), coffer: D.coffer.k, seq: G.story.dome.seq } : null; },
      flags() { return Object.keys(G.flags).filter((k) => /^dome_/.test(k)).sort(); },
      cost() { G.frame(1 / 30, true); G.perf.beginFrame(); G.frame(1 / 30, true); const i = G.renderer.renderer.info, c = i.render.calls, s = G.perf.shadow; return { calls: c, main: c - s, tris: i.render.triangles }; },
    };
    if (!G._menuSpy) { G._menuSpy = true; const om = G.openMenu; G.openMenu = function (k, items, cb, o) { window._menuItems = items; return om.call(this, k, items, cb, o); }; }
  });
};
const boot = async (qs, save) => {
  await open(page, '?nocine' + qs);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), save);
  await open(page, '?nocine' + qs);
  await page.click('[data-act="continue"]', { timeout: 60000 });
  await page.waitForFunction(() => game.state === 'play' && !game.trans, null, { timeout: 600000 });
  await ev(() => { game.testFreeze = true; game.settings.controls = 'classic'; game.step(0.5); P.settle(); });
  await helpers();
};
// to the garden Dino-Fly and E (by input)
const callGarden = () => ev(() => { const l = DF.perch('citadel').landing; VT.out(l.x + 1.5, l.z - 1.5); P.go(l.x, l.z); G_wake(); const p = VT.prompt(); P.tap('KeyE', 0.1); return { p, r: VT.run(300, true), items: VT.items() }; function G_wake() { const S = game.world.dinoflyState; S?.wake?.(); } });

// ================================================================= A: an old save
const SAVE14 = oldSave('base-14');
await boot('', SAVE14);
log('A chapter', await ev(() => game.flags.chapterKey));
await page.waitForFunction(() => !!game.world.dome118, null, { timeout: 60000 });
let r = await callGarden();
log('A garden', r);
check('A: an old save that never flew: the list has no islet', !r.items.includes('dome') && r.items.length >= 2, r);
await ev(() => { document.querySelector('#shop [data-act="cancel"], #shop .cancel')?.click(); game.setState('play'); game.step(0.2); });
check('A: no dome flag written', (await ev(() => VT.flags())).length === 0);

// ================================================================= B: the way there
await ev(() => { game.flags.df_first = true; });
r = await callGarden();
log('B garden', r);
check('B: his line once, then the list with the islet', r.r.said.length === 1 && /slate islet/.test(r.r.said[0]) && r.items.includes('dome'), r);
check('B: dome_seen', (await ev(() => VT.flags())).includes('dome_seen'));
await ev(() => VT.pick('dome'));
r = await ev(() => { VT.run(1800); return VT.at(); });
log('B landed', r);
check('B: he stands in the chalk ring on the top, in play', r.state === 'play' && !r.cine && !r.trans && r.ring < 0.6 && r.y > 12.5 && Math.abs(r.dy) < 0.1 && r.inside === 0 && r.heroShown && r.left === 0, r);
check('B: saved there', r.save && Math.hypot(r.save.x - r.x, r.save.z - r.z) < 1, r.save);
await shot('01-landed');

// ================================================================= C: the puzzle and the prize
const coins0 = r.coins;
r = await ev(() => { const D = game.world.dome209; P.go(D.coffer.x, D.coffer.z); const p = VT.prompt(); P.tap('KeyE', 0.1); game.step(0.3); return { p, at: VT.at(), d: VT.dome() }; });
log('C sealed coffer', r);
check('C: the coffer sealed: E gives nothing', r.p?.kind === 'domeCoffer' && r.at.coins === coins0 && r.d.coffer === 0, r);
await shot('02-nook-sealed');
r = await ev(() => { const D = game.world.dome209; P.go(D.doorAt.x + 0.6, D.doorAt.z); const p = VT.prompt(); P.tap('KeyE', 0.1); const s = VT.run(200); const p2 = VT.prompt(); return { p, s, p2, f: VT.flags() }; });
log('C door', r);
check('C: his line at the door, once', r.p?.kind === 'domeDoor' && r.s.said.length === 1 && /crystal/.test(r.s.said[0]) && r.p2?.kind !== 'domeDoor' && r.f.includes('dome_look'), r);
await shot('03-door-sealed');
// the throws: from 4 m east of each stone
const hit = (n) => ev((n) => { const D = game.world.dome209, c = D.chimes.find((c) => c.n === n), o = D.origin; const dx = o.x - 2 - c.x, dz = o.z - 3 - c.z, d = Math.hypot(dx, dz); P.go(c.x + (dx / d) * 4, c.z + (dz / d) * 4); for (let i = 0; i < 3 && VT.dome().seq !== -1; i++) { const b = JSON.stringify(VT.dome().lit) + VT.dome().door; P.throwAt(c.x, c.z); game.step(1.2); if (JSON.stringify(VT.dome().lit) + VT.dome().door !== b || game.flags.dome_door) break; } return VT.dome(); }, n);
r = await hit(2); log('C stone 2 first', r);
check('C: a stone out of turn lights nothing', r.lit.every((v) => !v) && r.seq === 0, r);
r = await hit(1); log('C stone 1', r);
check('C: the first stone lights', r.lit[0] && r.seq === 1, r);
r = await hit(3); log('C stone 3 out of turn', r);
check('C: out of turn puts all out', r.lit.every((v) => !v) && r.seq === 0, r);
await hit(1); await shot('04-one-lit'); await hit(2); r = await hit(3);
r = await ev(() => { game.step(3); return { d: VT.dome(), f: VT.flags(), at: VT.at() }; });
log('C solved', r);
check('C: one, two, three: the slab rolled aside, dome_door, saved', r.d.door === 1 && r.d.slab > 200 && r.f.includes('dome_door') && r.at.save.flags.includes('dome_door'), r);
await ev(() => { const D = game.world.dome209; P.go(D.doorAt.x + 1.2, D.doorAt.z); }); await shot('05-door-open');
r = await ev(() => { const D = game.world.dome209; P.go(D.coffer.x, D.coffer.z); const p = VT.prompt(); P.tap('KeyE', 0.1); game.step(0.5); const p2 = VT.prompt(); return { p, p2, at: VT.at(), d: VT.dome(), f: VT.flags() }; });
log('C prize', r);
check('C: the coffer opens: 60 kashes, once', r.p?.kind === 'domeCoffer' && r.at.coins === coins0 + 60 && r.d.coffer === 1 && r.f.includes('dome_prize') && r.p2?.kind !== 'domeCoffer', r);
await shot('06-nook-open');
const G1 = await ev(() => VT.cost());
// the shrine's inside: in by the open door, the heart mends him, out again before the door
r = await ev(() => { const D = game.world.dome209, h = game.hero; P.go(D.doorAt.x + 0.5, D.doorAt.z); const p = VT.prompt(); P.tap('KeyE', 0.1); VT.run(600); const room = game.room?.id; h.hp = 3; h.mp = 1; const R = game.room; P.go(R.heart.x, R.heart.z + 1.2); const ph = VT.prompt(); P.tap('KeyE', 0.1); game.step(0.3); return { p, room, ph, hp: h.hp, max: h.maxHp, mp: h.mp, mpMax: h.mpMax, at: VT.at() }; });
log('C inside', r);
check('C: the open door leads in; the heart makes his life and magic whole', r.p?.kind === 'domeIn' && r.room === 'dome209in' && r.ph?.kind === 'domeHeart' && r.hp === r.max && r.mp === r.mpMax && r.at.inside === 0, r);
await shot('06b-inside');
const INSIDE = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
r = await ev(() => { const R = game.room; P.go(R.door.x, R.door.z - 0.4); const p = VT.prompt(); P.tap('KeyE', 0.1); VT.run(600); const D = game.world.dome209, a = VT.at(); return { p, a, d: +Math.hypot(a.x - D.doorOut.x, a.z - D.doorOut.z).toFixed(2) }; });
log('C out', r);
check('C: out again: before the door on the top, on the ground, in no collider', r.p?.kind === 'domeOut' && r.a.room === 'citadel' && r.d < 0.8 && r.a.y > 12.5 && Math.abs(r.a.dy) < 0.1 && r.a.inside === 0 && r.a.state === 'play', r);

// ================================================================= D: save and load on the top
const SAVED = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
await boot('', SAVED);
await page.waitForFunction(() => !!game.world.dome118, null, { timeout: 60000 });
r = await ev(() => { game.step(1); const D = game.world.dome209; const a = VT.at(), d = VT.dome(); P.go(D.coffer.x, D.coffer.z); const pc = VT.prompt(); P.go(D.landing.x, D.landing.z); const pr = VT.prompt(); return { a, d, pc, pr, f: VT.flags() }; });
log('D loaded', r);
check('D: loaded on the top: the door open, the coffer empty, the stones lit', r.a.y > 12.5 && r.a.state === 'play' && r.d.door === 1 && r.d.coffer === 1 && r.d.lit.every(Boolean) && r.pc?.kind !== 'domeCoffer', r);
check('D: the way back offered in the ring', r.pr?.kind === 'domePerch', r.pr);

// ================================================================= E: the rim, the way back
r = await ev(() => { const h = game.hero, D = game.world.dome209; h.pos.set(D.origin.x + 14, 6, D.origin.z + 2); h.resetMotion?.(); for (let i = 0; i < 200 && !(VT.at().ring < 0.6 && !game.trans); i++) game.frame(1 / 30, false); return VT.at(); });
log('E rim', r);
check('E: below the rim he is put back in the ring', r.ring < 0.6 && r.y > 12.5 && r.state === 'play', r);
r = await ev(() => { const D = game.world.dome209; P.go(D.landing.x, D.landing.z); P.tap('KeyE', 0.1); VT.run(1800); const l = DF.perch('citadel').landing, a = VT.at(); return { ...a, d: +Math.hypot(a.x - l.x, a.z - l.z).toFixed(2), garden: !!game.world.dinofly?.visible }; });
log('E home', r);
check('E: E in the ring: back in the garden, in play, saved there', r.state === 'play' && !r.cine && r.d < 0.6 && Math.abs(r.dy) < 0.1 && r.inside === 0 && r.left === 0 && r.garden && Math.hypot(r.save.x - r.x, r.save.z - r.z) < 1, r);
await shot('07-garden');

// ================================================================= F: ?dome209=old
await boot('&dome209=old', SAVED);
r = await ev(() => { game.step(1.5); const a = VT.at(), l = DF.perch('citadel').landing; return { a, d: +Math.hypot(a.x - l.x, a.z - l.z).toFixed(2), art: !!game.world.dome118, parts: !!game.world.dome209 }; });
log('F old, a save from the top', r);
check('F: old: no art, no parts; the save made on the top stands in the garden', !r.art && !r.parts && r.d < 0.6 && r.a.state === 'play', r);
r = await callGarden();
check('F: old: the list has no islet', !r.items.includes('dome') && r.items.length >= 2, r);
await ev(() => { game.setState('play'); });
await boot('&dome209=old', INSIDE);
r = await ev(() => { game.step(0.5); const room = game.room?.id, R = game.room; P.go(R.door.x, R.door.z - 0.4); const p = VT.prompt(); P.tap('KeyE', 0.1); VT.run(600); const a = VT.at(), l = DF.perch('citadel').landing; return { room, p, a, d: +Math.hypot(a.x - l.x, a.z - l.z).toFixed(2) }; });
log('F old, a save from inside', r);
check('F: old: a save made inside the shrine loads there and its way out leads to the garden', r.room === 'dome209in' && r.p?.kind === 'domeOut' && r.a.room === 'citadel' && r.d < 0.8 && r.a.state === 'play', r);
await boot('&dome209=old', SAVE14);
r = await ev(() => { game.flags.df_first = true; VT.put(-152, -5, 0, 40); game.step(0.5); return { p: VT.prompt(), f: VT.flags(), y: +game.hero.pos.y.toFixed(1), targets: game.story.ballTargets().length }; });
log('F old top', r);
check('F: old: nothing on the top answers', !/^dome/.test(r.p?.kind || '') && r.f.length === 0, r);

// ================================================================= G: cost
await boot('', SAVE14);
await page.waitForFunction(() => !!game.world.dome118, null, { timeout: 60000 });
const G0 = await ev(() => { VT.put(-152, -5, 0, 40); game.step(0.5); const a = VT.cost(); game.story.dome.ready(); game.step(0.2); return { bare: a, built: VT.cost() }; });
log('G cost on the top (before the parts / with them / solved)', { ...G0, solved: G1 });
check('G: the top with everything on it: under 60 main draws', G1.main <= 60 && G0.built.main <= 60, { ...G0, solved: G1 });
await browser.close();
done();
