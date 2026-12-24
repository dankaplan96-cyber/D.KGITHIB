// CHOICE-2412 (row 530; the owner 24.12: the story's choices "in another form, more visual", then "yes" to a picture for
// each answer everywhere): each choice opened where it is asked, from the campaign's saves; its pictures come out (one for
// each answer that has one, none of them flat or black), "not now" stands under them, and everything they moved is back.
//   PART=awning | plea | gant | lumi | pier (the lift, the store's lever, Osk) | boats (the sail, the race) | post (Odile, the
//   form, the lamp)      SHOTS=dir: the cards and the screen
// The talk before each choice is not played (ch17restore, ch18trial, wave4, wave6-mine, wave7 do): its menu is opened by
// the code that opens it. Run: SERVE=1 PART=awning node tests/choice2412.mjs   (headless Chromium, SwiftShader)
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || '', PART = process.env.PART || 'awning'; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e))); page.on('console', (m) => { if (/choice pictures?/.test(m.text())) errs.push(m.text()); });
const ev = (f, a) => page.evaluate(f, a);
const load = async (name, add = {}) => {
  const raw = JSON.parse(readFileSync(new URL(`./fixtures/campaign/${name}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
  await page.addInitScript(({ raw, add }) => { const s = JSON.parse(raw); Object.assign(s.flags, add); localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, { raw, add });
  await open(page, '?nocine'); await menu(page, 'continue');
  await ev(async () => {
    for (let i = 0; i < 40; i++) game.step(0.05); P.settle();
    window.W4 = (await import('/src/game/wave4world.js')).W4; window.W7 = (await import('/src/game/wave7world.js')).W7;
    window.cit = (x, z) => { const G = game; if (G.room) G.exitRoom({ x, z, a: 0 }, true); else { G.hero.pos.set(x, G.physics.groundAt(x, z), z); } P.settle(); G.story.refreshCast(); G.step(0.3); P.settle(); };
    window.into = (id) => { const G = game; G.regions.ensure(id, 'test'); G.enterRoom(id, G.rooms[id].spawn, true); P.settle(); G.story.refreshCast(); G.step(0.3); P.settle(); };
    window.setF = (o) => { Object.assign(game.flags, o); game.story.applyFlags(); game.story.refreshCast(); game.step(0.3); P.settle(); };
    // what a picture may move: everybody's place and turn, the hero's, the lens
    window.sum = () => { const G = game, r = (v) => +v.toFixed(3), b = (R) => [r(R.position.x), r(R.position.y), r(R.position.z), r(R.rotation.y), R.visible]; return JSON.stringify([b(G.hero.rig.root), ...G.npcs.filter((n) => n.rig && n.present).map((n) => [n.def.id, ...b(n.rig.root)]), G.camRig.cam.position.toArray().map(r), r(G.camRig.cam.fov)]); };
  });
};
// open it, look at it, shut it
// (`again`: a choice at a talk's end is reached with a walk and a turn, so its pictures are taken once more, and that is what
//  is measured: the shots' own call)
const one = async (name, openIt, want, plain, again) => {
  const r = await ev(async ({ src, again }) => {
    const G = game; P.settle(); let a = sum(); let f0 = JSON.stringify(G.flags); const t0 = performance.now(); (0, eval)(src); const ms = Math.round(performance.now() - t0); let b = sum();
    if (again) { const C = await import('/src/game/choice2412.js'); window.CS = await import('/src/game/choiceshots2412.js'); a = sum(); f0 = JSON.stringify(G.flags); C.choicePics(G, Object.entries((0, eval)(again)).map(([id, shot]) => ({ id, shot }))); b = sum(); }
    const dev = [...document.querySelectorAll('#shop .shot canvas')].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, s = 0, q = 0; for (let i = 0; i < d.length; i += 404) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; n++; s += v; q += v * v; } const m = s / n; return [Math.round(m), Math.round(Math.sqrt(q / n - m * m))]; });
    return { state: G.state, same: a === b, a: a === b ? '' : a.slice(0, 700), b: a === b ? '' : b.slice(0, 700), flags: f0 === JSON.stringify(G.flags), ms, choice: document.querySelector('#shop').classList.contains('choice'), dev, plain: document.querySelectorAll('#shop .item.plain').length, texts: [...document.querySelectorAll('#shop .item')].map((x) => x.textContent) };
  }, { src: openIt, again });
  if (SHOTS) { await page.screenshot({ path: `${SHOTS}/${name}.jpg`, type: 'jpeg', quality: 88 }); for (let i = 0; i < r.dev.length; i++) { const u = await ev((i) => document.querySelectorAll('#shop .shot canvas')[i].toDataURL('image/jpeg', 0.9), i); writeFileSync(`${SHOTS}/${name}-${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); } }
  check(`${name}: ${want} pictures${plain ? ', "not now" under them' : ''}`, r.state === 'shop' && r.choice && r.dev.length === want && r.plain === (plain ? 1 : 0), JSON.stringify({ ...r, a: undefined, b: undefined }));
  check(`${name}: none of them flat or black`, r.dev.length > 0 && r.dev.every(([m, d]) => m > 18 && d > 12), JSON.stringify(r.dev));
  check(`${name}: everybody and the lens as they were, no flag changed`, r.same && r.flags, JSON.stringify({ a: r.a, b: r.b, flags: r.flags }));
  // shut by "not now" or Cancel: back to play
  const s = await ev(() => { const x = document.querySelector('#shop .item.plain') || document.querySelector('#shop .leave'); x?.click(); game.step(0.2); P.settle(); return { state: game.state, x: !!x, open: document.querySelector('#shop').classList.contains('choice') }; });
  // (the lamp's plain answer is "Watch it again": the lamp plays and the same menu comes back)
  check(name === 'lamp' ? 'lamp: "Watch it again" plays it and asks again' : `${name}: shut again, back to play`, s.x && (name === 'lamp' ? s.state === 'shop' && s.open : s.state === 'play' && !s.open), JSON.stringify(s));
};
if (PART === 'awning') {
  await load('staged-c17-mid', { c17_wl_done: true, c17_st_heard: true });
  await ev(() => { const rs = game.story.chapters.find((c) => c.key === 'home').c17.rs; window.RS = rs; const s = rs.stall().site; if (game.room?.id !== 'p68') into('p68'); game.hero.pos.set(s.x + 1, game.physics.groundAt(s.x + 1, s.z - 3.2, s.y + 1), s.z - 3.2); game.step(0.3); P.settle(); });
  await one('awning', 'RS.choose()', 2, false);
}
if (PART === 'plea') {
  await load('staged-c18-heard', { ep_vcell: true });
  await ev(() => { window.T18 = game.story.chapters.find((c) => c.key === 'home').c17.c18; if (game.state === 'shop') document.querySelector('#shop .leave')?.click(); P.settle(); if (game.room?.id !== 'p68_embassy') into('p68_embassy'); T18._asked = true; if (game.state === 'shop') document.querySelector('#shop .leave')?.click(); P.settle(); });
  await one('plea', 'T18.pleaMenu()', 3, false);
}
if (PART === 'gant') {
  await load('base-07-dig', { zo_heard: true, zo_reserved: true, zo_tab: true, zo_key: 'paid', zo_down: true, zo_gant: 1, zo_temple: true, zo_murals: true });
  await ev(() => into('wm_landing'));
  await one('gant', "P.talk('zo_gant')", 2, true, "CS.gantShots(game, P.npc('zo_gant'))");
}
if (PART === 'lumi') {
  await load('base-13-desert');
  await ev(() => { const n = P.npc('weaver'); game.hero.pos.set(n.pos.x + 1.2, game.physics.groundAt(n.pos.x + 1.2, n.pos.z + 1.2), n.pos.z + 1.2); game.step(0.3); });
  await one('lumi', "P.talk('weaver')", 2, true, "CS.lumiShots(game, P.npc('weaver'), P.npc('dallan'))");
}
if (PART === 'pier') {
  await load('base-11-town', { w7m_hook: 1, w7m_key: true, w7m_unclamp: true });
  await ev(() => { const c = W7.lift.ctrl; cit(c.x, c.z); });
  await one('lift', 'game.story.w7.liftMenu()', 2, true);
  await ev(() => { game.flags.w7m_hoist = true; game.story.w7.applyWorld(); }); await one('lift-up', 'game.story.w7.liftMenu()', 2, true); await ev(() => { delete game.flags.w7m_hoist; game.story.w7.applyWorld(); });
  await ev(() => { into('baggage'); setF({ w7m_claim: true, w7m_kick: true }); const L = W7.store.lever; game.hero.pos.set(L.x, 0, L.z); game.step(0.3); });
  await one('lever', 'game.story.w7.leverMenu()', 2, true);
  await ev(() => setF({ w7m_claim: false }));
  await one('osk', 'game.story.w7.claimMenu()', 3, true);
}
if (PART === 'boats') {
  await load('base-07-dig', { w4b_hook: 1, w4b_seen: true, w4b_keelSeen: true });
  await ev(() => { cit(W4.pond.x + 2.4, W4.pond.z + 0.4); });
  await one('boat', 'game.story.w4.fixMenu()', 4, true);
  await one('race', "game.story.w4.pondTalk(P.npc('lulu'), () => {})", 1, true, "CS.raceShots(game)");
}
if (PART === 'post') {
  await load('base-07-dig', { w4l_ask: true, w4l_heard: true });
  await ev(() => { const n = P.npc('odile'); const r = n && P.sceneOf(n.pos.x, n.pos.z); window._od = [r, !!n?.present]; if (n?.present) { cit(n.pos.x + 1.3, n.pos.z + 1.3); } });
  await one('odile', "{ const w = game.story.w4, L = game.story.life; const o = Object.getOwnPropertyDescriptor(L, 'open'); Object.defineProperty(L, 'open', { value: true, configurable: true }); const c = game.flags.l_cleared; game.flags.l_cleared = false; try { w.odile(P.npc('odile'), () => {}); } finally { game.flags.l_cleared = c; if (c === undefined) delete game.flags.l_cleared; if (o) Object.defineProperty(L, 'open', o); else delete L.open; } }", 2, false, "CS.odileShots(game, P.npc('odile'))");
  await one('form', 'game.story.w4.formMenu()', 3, true);
  await one('lamp', "{ const w = game.story.w4; w.lamp = { pat: 'LSS', t: 0, ph: 'watch', seq: w.lampSeq('LSS') }; w.lampMenu(); }", 3, true);
}
check('no error on the page', !errs.length, errs.slice(0, 3).join(' | '));
await browser.close();
done();
