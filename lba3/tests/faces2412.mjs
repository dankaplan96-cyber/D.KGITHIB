// FACES-2412 (row 529; GAMECRITIC-2312.md P7, H1, A1): the talks in rooms that live on faces, line by line: the one who
// speaks is in the picture, near and in front of the lens; the room's own view and the HUD are back as the talk ends.
//   PART=vesk (chapter 1, the water office) | jory (chapter 13, the cradles; the talk is started by the code that starts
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
const CASE = {
  vesk: { save: 'base-01', add: {}, room: null, talk: () => { P.talk1 = P.npc('vesk'); const n = P.talk1, R = P.sceneOf?.(n.pos.x, n.pos.z); if (R && game.room?.id !== R && game.rooms[R]) into(R); delete game.flags.c1_task; near('vesk'); P.tap('KeyE', 0.12); } },
  jory: { save: 'new-13-five', add: {}, talk: () => { into('bl_cradles'); const b = game.story.chapters.map((c) => c).find((c) => typeof c.wake === 'function') || game.story.cur; b.wake(); } },
  hearing: { save: 'staged-c18-morning', add: {}, talk: () => { into('p68_embassy'); const T = game.story.chapters.find((c) => c.key === 'home').c17.c18; T.opening(P.npc('vesk')); } },
  cell: { save: 'staged-c18-prison', add: { ep_vcell: false }, talk: () => { const e = game.story.chapters.find((c) => c.key === 'home'); e.chain([['vesk', 'ep_vc_l1'], ['hero', 'ep_vc_tw_l'], ['vesk', 'ep_vc_l2'], ['vesk', 'ep_vc_l3'], ['vesk', 'ep_vc_l4']], () => {}); } },
}[PART];
const raw = JSON.parse(readFileSync(new URL(`./fixtures/campaign/${CASE.save}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
await page.addInitScript(({ raw, add }) => { const s = JSON.parse(raw); Object.assign(s.flags, add); localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, { raw, add: CASE.add });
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
check(`${PART}: the talk begins in its room`, t0.said > 0 && t0.state === 'dialog' && !!t0.room, JSON.stringify(t0));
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
