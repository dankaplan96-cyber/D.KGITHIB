// BACKDOOR-2312 (registry row 466, ?backdoor=old): Classic, the Back key (or the pad's stick pulled back) still held after a scene
// change. He is set down facing away from the door, so it walked him straight back through it, up to four times in five seconds.
// What a player meets, at three doors of Port Ludo (S40, the School, the Hacienda) and the School's inner door, chapter 4:
//  1  Back held through the door and 5 s on, keys and pad, Follow and Fixed: one scene change, and he stands inside the door
//  2  Back works again: let go and pressed at once, between two frames too; pressed anew while the new scene fades in; and with
//     Back still held, once Left is pressed
//  3  a stair or ladder by a fade in the same scene: the same rule
//  4  Forward held, and Forward with a turn, go where they went with ?backdoor=old; and there Back still sends him to and fro
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q = '') {
  const { browser, page } = await launch({ width: 960, height: 540 }); const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, I = G.input, h = G.hero, KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft' };
    window.PAD = { connected: false, index: 0, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [PAD];
    const T = (window.T = { dev: 'keys',
      hold(...d) { I.keys.clear(); PAD.axes = [0, 0, 0, 0]; if (T.dev === 'keys') for (const k of d) I.keys.add(KEY[k]); else { if (d.includes('up')) PAD.axes[1] = -1; if (d.includes('down')) PAD.axes[1] = 1; if (d.includes('left')) PAD.axes[0] = -1; } },
      f(s) { for (let i = 0; i < Math.round(s * 60); i++) G.frame(1 / 60, false); },
      mode(camera, dev = 'keys') { T.dev = dev; PAD.connected = dev === 'pad'; Object.assign(G.settings, { moveAuto: 'off', camAuto: 'off', autoControls: 'off', controls: 'classic', camera }); G.applySettings(); },
      put(room, x, z, a) { T.hold(); G.enterRoom(room, x == null ? null : { x, z, a }, true); P.settle(); T.f(1.2); },
      where: () => G.room?.id || 'citadel',
      // before a door, outside (in) or inside (out), his back or his face to it; inner: the School's own door
      before(id, way, back) {
        if (way === 'inner') { T.put(id); const e = G.room.exits.find((q) => q.room === 'schoolfoyer'); h.angle = Math.atan2(e.x - h.pos.x, e.z - h.pos.z) + (back ? Math.PI : 0); return; }
        const d = G.story.doors().find((x) => x.room === id && x.region === 'desert'); if (!G.rooms[id]) G.regions.ensure(id, 'enter');
        const x = G.rooms[id].exits.find((e) => !e.room && G.story.exitTo(e.to)?.room === 'desert'), to = G.story.exitTo(x.to), turn = back ? Math.PI : 0;
        if (way === 'in') { T.put('desert', to.x, to.z, Math.atan2(d.x - to.x, d.z - to.z) + turn); return; }
        T.put(id); h.angle = Math.atan2(x.x - h.pos.x, x.z - h.pos.z) + turn; },
      // hold until the scene changes; then `then` (what is held on) for s seconds: the scenes he was in, and where he stands
      through(keys, then, s = 5) { T.hold(...keys); const seen = [T.where()]; for (let i = 0; i < 480 && !G.trans; i++) T.f(1 / 60); if (!G.trans) { T.hold(); return { seen, note: 'did not reach the door' }; }
        T.hold(...then); let p0 = null, own = 0; for (let i = 0; i < 90 + s * 60; i++) { T.f(1 / 60); if (G.state !== 'play') { P.settle(); T.hold(...then); } if (seen[seen.length - 1] !== T.where()) seen.push(T.where()); if (seen.length === 2 && !G.trans) { p0 ??= h.pos.clone(); own = Math.max(own, Math.abs(h.fwdSpeed)); } }
        return { seen, own: +own.toFixed(2), went: p0 && seen.length === 2 ? +p0.distanceTo(h.pos).toFixed(2) : null }; } });
  });
  return { browser, page, ev };
}
const DOORS = ['ih_house_s40', 'schoolfoyer', 'ih_hacienda'];
// the walks come first in a fresh page on both sides: what is still about from earlier walks shifts them, with the old switch too
const WALK = (DOORS) => { const o = {}, h = game.hero; for (const cam of ['follow', 'lba']) { T.mode(cam); for (const id of DOORS) for (const way of ['in', 'out']) for (const then of [['up'], ['up', 'left']]) { T.before(id, way, false); const r = T.through(['up'], then, 2); o[`${cam} ${id} ${way} ${then.join('+')}`] = [r.seen.join(' > '), +h.pos.x.toFixed(2), +h.pos.z.toFixed(2)].join(' '); T.hold(); T.f(0.3); P.settle(); } } return o; };
const N = await session(), now = await N.ev(WALK, DOORS);
const one = await N.ev((DOORS) => { const o = {}; for (const [cam, dev] of [['follow', 'keys'], ['lba', 'keys'], ['follow', 'pad']]) { T.mode(cam, dev); for (const id of DOORS) for (const way of ['in', 'out']) { T.before(id, way, true); o[`${cam} ${dev} ${id} ${way}`] = T.through(['down'], ['down']); T.hold(); T.f(0.3); P.settle(); } }
  T.mode('follow'); T.before('school', 'inner', true); o['the inner door'] = T.through(['down'], ['down']); T.hold(); T.f(0.3); P.settle(); return o; }, DOORS);
// he takes no step of his own (own: his walk's speed, m/s); in the street something shifts him, up to half a metre before the School, passers-by most likely (went)
const ok1 = (r) => r.seen.length === 2 && r.went != null && r.own === 0 && r.went < 1;
check('1 Back held through a door and 5 s on: one scene change, and no step of his own after it (keys, pad, Follow, Fixed)', Object.keys(one).length === 19 && Object.values(one).every(ok1), Object.fromEntries(Object.entries(one).map(([k, r]) => [k, ok1(r) ? r.went : r])));
const again = await N.ev(() => { const G = game, h = G.hero, o = {}; T.mode('follow');
  // how far back he goes in 0.6 s (metres along his back), and the scene
  const back = () => { const p = h.pos.clone(), a = h.angle, from = T.where(); T.f(0.6); const d = -((h.pos.x - p.x) * Math.sin(a) + (h.pos.z - p.z) * Math.cos(a)); return { back: +d.toFixed(2), changed: G.trans || T.where() !== from ? true : undefined }; };
  const held = () => { T.mode('follow', T.dev); T.before('ih_house_s40', 'in', true); T.through(['down'], ['down'], 1); T.f(1); };
  for (const dev of ['keys', 'pad']) { T.dev = dev; held(); const still = back().back; T.hold(); T.f(1 / 60); T.hold('down'); o[dev + ', let go a frame'] = { still, ...back() }; T.hold(); T.f(0.3); }
  T.dev = 'keys'; held(); { const k = (t) => dispatchEvent(new KeyboardEvent(t, { code: 'ArrowDown' })); k('keyup'); k('keydown'); o['between two frames'] = back(); k('keyup'); T.hold(); T.f(0.3); }
  held(); T.hold('down', 'left'); T.f(1 / 60); T.hold('down'); T.f(1 / 60); o['Left pressed, Back still held'] = back(); T.hold(); T.f(0.3);
  // anew while the new scene fades in
  T.before('ih_house_s40', 'in', true); T.hold('down'); for (let i = 0; i < 480 && !G.trans; i++) T.f(1 / 60); for (let i = 0; i < 60 && !G.trans?.called; i++) T.f(1 / 60); T.hold(); T.f(1 / 30); T.hold('down'); for (let i = 0; i < 90 && G.trans; i++) T.f(1 / 60); o['pressed anew in the fade'] = back(); T.hold(); T.f(0.3); P.settle();
  // a ladder's or stair's fade in the same scene (game.startTransition: temple163.js, wave8.js, dome209.js): set down 1 m off, facing on
  T.put('desert'); { const a = h.angle, x = h.pos.x + Math.sin(a), z = h.pos.z + Math.cos(a); T.hold('down'); T.f(0.3); G.startTransition(() => { h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.resetMotion(); }); for (let i = 0; i < 90 && G.trans; i++) T.f(1 / 60); const s = back().back; T.hold(); T.f(1 / 60); T.hold('down'); o['a fade in the same scene'] = { still: s, ...back() }; T.hold(); T.f(0.3); }
  return o; });
check('2 and 3 Back works again after a new press: let go for a frame, between two frames, in the fade, or once Left is pressed; the same after a stair', Object.values(again).every((r) => (r.back > 0.3 || r.changed) && !(Math.abs(r.still ?? 0) > 0.05)), again);
await N.browser.close();
const O = await session('&backdoor=old'), was = await O.ev(WALK, DOORS);
const old = await O.ev((DOORS) => { const o = {}; T.mode('follow'); for (const id of DOORS) { T.before(id, 'out', true); o[id] = T.through(['down'], ['down']).seen.length - 1; T.hold(); T.f(0.3); P.settle(); } return o; }, DOORS);
await O.browser.close();
check('4 Forward, and Forward with a turn, through the doors: the same places as with the old switch', JSON.stringify(now) === JSON.stringify(was), Object.fromEntries(Object.entries(now).filter(([k, v]) => v !== was[k]).map(([k, v]) => [k, { now: v, old: was[k] }])));
check('4 ?backdoor=old: out of each door Back held sends him in again', Object.values(old).every((n) => n > 1), old);
done();
