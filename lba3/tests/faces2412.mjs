// FACES-2412 (row 529; GAMECRITIC-2312.md P7, H1, A1): the talks in rooms that live on faces, line by line: the one who
// speaks is in the picture, near and in front of the lens; the room's own view and the HUD are back as the talk ends.
//   PART=vesk (chapter 1, on the pier) | office (chapter 1, the water office) | jory (chapter 13, the cradles; the talk is started by the code that starts
//   it) | hearing (chapter 18: the opening, the last word) | cell (Vesk's cell)
// SHOTS=dir: a picture of each line; OLD=1: the same with ?faces2412=old (pictures only).
// Run: SERVE=1 PART=vesk node tests/faces2412.mjs   Automated runtime only (headless Chromium, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || '', OLD = !!process.env.OLD, PART = process.env.PART || 'vesk'; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
const ORDER6 = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];   // (src/game/story/index.js ORDER)
// (STAGED: chapter 13 as the bell has been rung, by flags on a save of chapter 12: second-shift.mjs part J's way)
const WK = { exp: 1, chapterKey: 'survey', chapter: ORDER6.indexOf('survey'),
  c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, c9_plans: true, c9_vote: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true,
  og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true,
  th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true, bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_silt: 3, bl_endTalk: true, bl_done: true,
  bh_started: true, bh_go: true, bh_fen1: true, bh_book: true, bh_bench: true, bh_def: true, bh_fig: true, bh_rig1: true, bh_test: true, bh_crates: true, bh_oren: true, bh_done: true,
  wk_started: true, wk_in: true, wk_door: true, wk_card: true, wk_ledger: true, wk_bay2: true, wk_ask: true, wk_ring: true, wk_solo: true, wk_bell: true, wk_rung: true };
for (const k of 'started arrived quHail quWeighed sign tessa1 crank hobb released n1 tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2 plan compare chain chainSeen pawlSeen pawl spill dunn n3'.split(' ')) WK['bl_' + k] = true;
const CASE = {
  vesk: { save: 'base-03', add: { c1_task: false, c1_officeSeen: false, c1_map: false }, out: true, talk: () => { const W = game.world.pierStart; game.exitRoom({ x: W.x, z: W.z, a: 0 }, true); P.settle(); game.story.refreshCast(); game.step(0.3); P.settle(); near('vesk'); P.tap('KeyE', 0.12); } },
  office: { save: 'base-04', add: { c1_tour: false }, talk: () => { into('control'); near('vesk'); P.tap('KeyE', 0.12); } },
  jory: { save: 'new-12-stop', add: WK, order: ORDER6, talk: () => { into('bl_cradles'); const c = game.story.chapters.find((q) => q.key === 'survey'), w = c.hall().wait, h = game.hero; for (let i = 0; i < 10; i++) game.step(0.1); P.settle(); h.pos.set(w.x, game.physics.groundAt(w.x, w.z), w.z); h.angle = w.a ?? 0; game.step(0.2); c.wake(); } },
  hearing: { save: 'staged-c18-morning', add: {}, talk: () => { into('p68_embassy'); const T = game.story.chapters.find((c) => c.key === 'home').c17.c18; T.opening(P.npc('vesk')); } },
  cell: { save: 'staged-c18-prison', add: { ep_vcell: false, c18_vcell: false }, talk: () => { into('zcell'); const v = P.npc('vesk'), h = game.hero, a = v.angle; h.pos.set(v.pos.x + Math.sin(a) * 2.2, game.physics.groundAt(v.pos.x + Math.sin(a) * 2.2, v.pos.z + Math.cos(a) * 2.2, 1), v.pos.z + Math.cos(a) * 2.2); h.angle = a + Math.PI; game.step(0.3); game.story.chapters.find((c) => c.key === 'home').talkFirst(v); } },
}[PART];
const raw = JSON.parse(readFileSync(new URL(`./fixtures/campaign/${CASE.save}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
await page.addInitScript(({ raw, add, order }) => { const s = JSON.parse(raw); Object.assign(s.flags, add); if (order) { s.v = 6; s.order = order; delete s.flags.exp_base; } localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, { raw, add: CASE.add, order: CASE.order });
await open(page, OLD ? '?faces2412=old' : ''); await menu(page, 'continue');
await ev(() => {
  const G = game; for (let i = 0; i < 40; i++) { if (G.cine?.state === 'run') G.cine.skip(); G.step(0.05); } P.settle(); G.revealForce = true;
  window.into = (id) => { G.regions.ensure(id, 'test'); if (G.room?.id !== id) G.enterRoom(id, G.rooms[id].spawn, true); P.settle(); G.story.refreshCast(); G.step(0.3); P.settle(); };
  window.near = (id) => { const n = P.npc(id), a = n.angle ?? 0, x = n.pos.x + Math.sin(a) * 1.3, z = n.pos.z + Math.cos(a) * 1.3; G.hero.pos.set(x, G.physics.groundAt(x, z, n.pos.y + 0.5), z); G.hero.angle = a + Math.PI; G.step(0.3); };
  window._n = 0; window._k = null; const sv = G.say; G.say = function (n, l, d, sp, ...a) { window._n++; window._k = { name: n, text: [].concat(l)[0].slice(0, 50), sp }; return sv.call(this, n, l, d, sp, ...a); };
  window.look = () => { const a = _k.sp, H = a?.rig?.j?.head; if (!H) return null; const c = G.camRig.cam, h = H.getWorldPosition(G.hero.pos.clone()), p = h.clone().project(c), q = h.clone(); q.y -= 1; q.project(c); const to = c.position.clone().sub(h), f = Math.sin(a.angle) * to.x + Math.cos(a.angle) * to.z; return { x: +(p.x / 2 + 0.5).toFixed(2), y: +(0.5 - p.y / 2).toFixed(2), px: Math.round((p.y - q.y) * 360), front: f / Math.hypot(to.x, to.z) > 0.1 }; };
  window.run = (s) => { for (let t = 0; t < s; t += 1 / 30) G.step(1 / 30); G.renderer.render(); };
});
const t0 = await ev((src) => { const n0 = window._n; (0, eval)('(' + src + ')()'); run(0.2); return { said: window._n - n0, state: game.state, room: game.room?.id }; }, CASE.talk.toString());
check(`${PART}: the talk begins in its room`, t0.said > 0 && t0.state === 'dialog' && !!t0.room === !CASE.out, JSON.stringify(t0));
let n = 0;
while (n < 16) {
  const r = await ev(() => { run(1.3); return { name: _k.name, text: _k.text, look: look(), beat: !!game.reveal?.active && !game.reveal.rel, state: game.state, n: _n }; });
  if (r.state !== 'dialog') break;
  n++;
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${PART}-${OLD ? 'old' : 'new'}-${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 84 });
  if (!OLD && r.look && r.name) check(`${PART} ${n} ${r.name}: near, in the picture ("${r.text}")`, r.beat && r.look.x > 0.15 && r.look.x < 0.85 && r.look.y > 0.05 && r.look.y < 0.62 && r.look.px > 120, JSON.stringify(r));
  if (!OLD && r.look && r.name && !r.look.front) console.log('NOTE from behind him:', PART, n, r.name);
  await ev((k) => { for (let i = 0; i < 30 && game.state === 'dialog' && window._n === k; i++) { P.tap('KeyE', 0.08); run(0.05); } }, r.n);
}
const end = await ev(() => { run(1.6); return { state: game.state, beat: !!game.reveal?.active, hud: !game.hud.el.classList.contains('hidden') }; });
check(`${PART}: ${n} lines; then the room's own view and the HUD`, n > 2 && !end.beat && (end.state !== 'play' || end.hud), JSON.stringify(end));
check('no error on the page', !errs.length, errs.slice(0, 3).join(' | '));
await browser.close();
done();
