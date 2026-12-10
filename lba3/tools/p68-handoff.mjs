// Staged check (debug jumps, not normal input): Zoé's hand-off with and without ?principal68=1.
// Run: SERVE=1 node tools/p68-handoff.mjs principal68=1   (no argument: the switch off). Evidence: automated runtime only (SwiftShader).
import { launch, open } from '../tests/lib/boot.mjs';
const Q = process.argv[2] || '';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (Q ? '&' + Q : ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
const r = await ev(() => {
  const G = window.game; G.testFreeze = true; const said = [];
  const say0 = G.say.bind(G); G.say = (n, t, ...rest) => { said.push(n + ': ' + [].concat(t).join(' ')); return say0(n, t, ...rest); };
  const talkAll = (max = 80) => { for (let i = 0; i < max && G.state !== 'play' && G.state !== 'ending'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); };
  const npc = (id) => G.npcs.find((n) => n.def.id === id);
  const tp = (x, z) => { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.onGround = true; h.vy = 0; G.step(0.1); };
  talkAll(); Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 6, chapterKey: 'observatory', c1_water: true, c1_done: true, c7_started: true, c7_vent: true, c7_done: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); talkAll(); talkAll();
  const d = G.world.houses[0].door; tp(d.x, d.z + 1.5); G.step(1.2); tp(d.x, d.z); G.step(1.2); talkAll();
  const room = G.room?.id;
  const n = npc('zoe'), h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.8);
  G.input.taps.add('KeyE'); G.step(0.05); talkAll();
  const afterFirst = { home: !!G.flags.c8_home, sent: !!G.flags.p68_sent, n: said.length };
  for (let i = 0; i < 30; i++) G.step(0.05);
  const st = G.state; window.__mid = { said, talkAll, st, room, afterFirst }; return null;
});
await ev(() => game.renderer.render()); await page.screenshot({ path: process.env.MID || 'p68-mid.jpg', quality: 80, type: 'jpeg' });
const r2 = await ev(() => {
  const G = window.game, { said, talkAll, st, room, afterFirst } = window.__mid; const z = G.npcs.find((n) => n.def.id === 'zoe');
  const zoeHeld = { engaged: z?.engaged ?? null, talking: z?.talking ?? null, line: document.querySelector('#dialog, .dialog')?.textContent?.slice(0, 80) || '' };
  talkAll();
  const j = (G.story.journal?.() || []).filter((s) => /Principal/.test(s.title)).map((s) => s.lines.map((l) => (l.done ? '[x] ' : '[ ] ') + l.key));
  const evid = { zoeHeld, room, afterFirst, stateAfterWait: st, sent: !!G.flags.p68_sent, last: said.slice(-2), journal: j, obj: document.querySelector('#pause-objective')?.textContent || '' };
  // talking to her again: her chapter's own repeat line, no second hand-off
  const n0 = said.length; G.input.taps.add('KeyE'); G.step(0.05); talkAll(); evid.again = said.slice(n0);
  return evid;
});
console.log(JSON.stringify(r2, null, 1));
if (Q) {
  // the late-save journal: no word from Zoé, not met, past Vesk's broadcast
  console.log('late journal', JSON.stringify(await ev(() => { const G = game, f = G.flags, keep = { s: f.p68_sent, v: f.c8_vesk }; f.p68_sent = false; f.c8_vesk = true;
    const j = (G.story.journal() || []).filter((s) => /Principal/.test(s.title)).map((s) => s.lines.map((l) => (l.done ? '[x] ' : '[ ] ') + l.key));
    f.c8_vesk = false; const early = (G.story.journal() || []).filter((s) => /Principal/.test(s.title)).length; f.p68_sent = keep.s; f.c8_vesk = keep.v; return { late: j, earlyNoWordSections: early }; })));
  await ev(() => { game.regions.ensure('p68', 'test'); game.enterRoom('p68', null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); });
  await page.waitForFunction(() => game.npcs.some((n) => n.def.id === 'p68_guard'), null, { timeout: 120000 }).catch(() => {});
  const talk = (id) => ev((id) => { const G = game, said = (window.__said ||= []); if (!G.__wrapped) { const s0 = G.say.bind(G); G.say = (n, t, ...r) => { said.push(n + ': ' + [].concat(t).join(' ')); return s0(n, t, ...r); }; G.__wrapped = true; }
    const n = G.npcs.find((x) => x.def.id === id); if (!n?.present) return { id, absent: true, room: G.room?.id };
    const h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.5);
    const k = said.length; G.input.taps.add('KeyE'); G.step(0.05); for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3);
    return { id, said: said.slice(k) }; }, id);
  const go = (room) => ev((room) => { game.regions.ensure(room, 'test'); game.enterRoom(room, null, true, true); game.doorCool = 999; for (let i = 0; i < 40; i++) game.step(0.05); return game.room?.id; }, room);
  console.log(JSON.stringify(await talk('p68_hessa')));
  for (let i = 0; i < 5; i++) console.log(JSON.stringify(await talk('p68_guard')));
  console.log('library', await go('p68_library'));
  console.log(JSON.stringify(await talk('p68_merrow')));
  console.log(JSON.stringify(await talk('p68_hessa')));
  console.log('lock', await go('p68_lock'));
  for (let i = 0; i < 3; i++) console.log(JSON.stringify(await talk('p68_lock')));
  console.log('journal', JSON.stringify(await ev(() => (game.story.journal() || []).filter((s) => /Principal/.test(s.title)).map((s) => s.lines.map((l) => (l.done ? '[x] ' : '[ ] ') + l.key)))));
  console.log('flags', JSON.stringify(await ev(() => { const f = game.flags; return { sent: f.p68_sent, met: f.p68_met, shelter: f.p68_shelter, told: f.p68_told }; })));
  await ev(() => game.renderer.render()); await page.screenshot({ path: process.env.SHOT || 'p68-lock.jpg', quality: 80, type: 'jpeg' });
}
await browser.close();
