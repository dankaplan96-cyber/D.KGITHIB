// OBJ-613: the objective panel names the open step ("Next: …"), comes back after 20 s of play without progress, and an
// arrow points at the goal's star; `?obj613=old` shows the goal only and no arrow. Pictures: captures/obj613/.
// QS= appended. Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = /obj613=old/.test(process.env.QS || '');
// (FLOW-613 wave 1b, the owner 10.12: no arrow and no panel on a timer; help on request. QS='&flow613a=old': as OBJ-613 had them)
const NT = !OLD && !/flow613a?=old/.test(process.env.QS || '');
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
const ev = (f, a) => page.evaluate(f, a);
// the well seen: the goal has open steps (the key, the rope)
await ev(() => { const G = game; G.testFreeze = true; Object.assign(G.flags, { hasBall: true, wellSeen: true, pr_yardOk: true });   /* (UI-613: the yard's steps done — while their own panel names a step the goal panel leaves it out) */ G.hero.hasBall = true; G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05); G.updateObjective(); G.step(0.1); });
const A = await ev(() => ({ html: document.querySelector('#objective').innerHTML, show: document.querySelector('#objective').classList.contains('show'), full: document.querySelector('#pause-objective').innerHTML, room: game.room?.id || 'outdoors' }));
console.log(JSON.stringify(A).slice(0, 700));
const hasSteps = /class="s/.test(A.full);
check('the goal here has open steps (the test stands where it means to)', hasSteps, A.full.slice(0, 200));
check(OLD ? 'old: the panel shows the goal only' : 'the panel shows the goal and one open step, labelled', OLD ? !/class="s/.test(A.html) : /<b>/.test(A.html) && (A.html.match(/class="s next"/g) || []).length === 1 && /Next:/.test(A.html), A.html.slice(0, 300));
await page.screenshot({ path: `captures/obj613/${OLD ? 'old' : 'new'}-panel.jpg`, quality: 85 });
// 5 s: the panel steps aside; then the arrow
await ev(() => { const G = game, h = G.hero, m = G.story.markers().find((m) => m.kind === 'star'); if (m) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, nx = m.x + Math.sin(a) * 25, nz = m.z + Math.cos(a) * 25, gy = G.physics.groundAt(nx, nz, h.pos.y + 4); if (Number.isFinite(gy) && Math.abs(gy - h.pos.y) < 3 && !G.physics.blockedAt(nx, nz, gy + 0.3, 0.4)) { h.pos.set(nx, gy, nz); break; } } for (let i = 0; i < 6 * 20; i++) game.step(0.05); });
const B = await ev(() => { const c = document.querySelector('#obj-compass'); const G = game, h = G.hero; const stars = G.story.markers().filter((m) => m.kind === 'star').map((m) => Math.round(Math.hypot(m.x - h.pos.x, m.z - h.pos.z))); return { panel: document.querySelector('#objective').classList.contains('show'), arrow: c?.classList.contains('show'), tf: c?.style.transform, stars }; });
console.log(JSON.stringify(B));
check('after its 5 s the panel steps aside', !B.panel, B);
const near = B.stars.some((d) => d > 6 && d < 600);
check(OLD ? 'old: no arrow' : NT ? '(FLOW-613 1b) no arrow, a star in this place or not' : 'an arrow shows while a star is in this place (and only then)', OLD || NT ? !B.arrow : B.arrow === near, B);
await page.waitForTimeout(600);
await page.screenshot({ path: `captures/obj613/${OLD ? 'old' : 'new'}-arrow.jpg`, quality: 85 });
// the arrow's angle is the star's bearing on the screen (checked against the camera's own direction)
if (!OLD && !NT && near) {
  const read = () => ev(() => { const G = game, h = G.hero, m = G.story.markers().filter((m) => m.kind === 'star').sort((a, b) => Math.hypot(a.x - h.pos.x, a.z - h.pos.z) - Math.hypot(b.x - h.pos.x, b.z - h.pos.z))[0];
    const f = G.camera.getWorldDirection(G.camera.position.clone()), fl = Math.hypot(f.x, f.z), fx = f.x / fl, fz = f.z / fl, dx = m.x - h.pos.x, dz = m.z - h.pos.z;
    return { want: Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz), got: +(/rotate\(([-\d.]+)rad/.exec(document.querySelector('#obj-compass').style.transform) || [])[1], at: [h.pos.x, h.pos.z], star: [m.x, m.z] }; });
  const d = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const r1 = await read();
  check('the arrow points at the star as the camera sees it', d(r1.want, r1.got) < 0.05, r1);
}
// 20 s more without progress: the panel is back
const C = await ev(() => { let back = -1; for (let i = 0; i < 30 * 20; i++) { game.step(0.05); if (back < 0 && document.querySelector('#objective').classList.contains('show')) back = (i + 1) * 0.05; } return back; });
check(OLD ? 'old: the panel does not come back by itself' : NT ? '(FLOW-613 1b) the panel does not come back by itself (nothing on a timer)' : 'the panel comes back after about 20 s without progress', OLD || NT ? C < 0 : C > 10 && C < 22, { backAfterS: C });
check('no page error', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
