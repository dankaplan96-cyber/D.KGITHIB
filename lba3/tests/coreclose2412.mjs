// CORECLOSE-2412 (row 529; GAMECRITIC-2312.md X1; the owner 24.12: the rooms' scenes closer to the faces, the last meeting
// with Vesk first): every line of it that carries the scene is seen from beside the one who speaks, the arena's view is back
// when he has to act, and nothing of the scene itself changed.
//   A  the meeting (4 lines), the overload (Vesk, Twinsen), the third hit, the choice, pulled clear   (HELP=0: left)
//   B  the last act: his answer, the walk, the key; the guard
// The fight between is staged. SHOTS=dir: a picture of each line. OLD=1: the same scene with ?coreclose=old (pictures only).
// Run: SERVE=1 node tests/coreclose2412.mjs   Automated runtime only (headless Chromium, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || '', OLD = !!process.env.OLD, HELP = process.env.HELP !== '0'; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
const save = JSON.parse(readFileSync(new URL('./fixtures/campaign/base-15.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const Q = OLD ? '?coreclose=old&choice2412=old' : '';
await open(page, Q); await ev((v) => { const s = JSON.parse(v); delete s.flags.c3_fight; s.flags.co_v = 1; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, save); await open(page, Q); await ev(() => { window.game && (game.revealForce = true); }); await menu(page, 'continue');
await ev(() => {
  const G = game; G.testFreeze = true; G.revealForce = true;
  window.W = {
    // where the face of `a` stands in the picture: x, y (0..1), how tall his head and body are in pixels of 720
    face(a) { const c = G.camRig.cam, h = a.rig.j.head.getWorldPosition(G.hero.pos.clone()), p = h.clone().project(c), q = h.clone(); q.y -= 1; q.project(c); return { x: +(p.x / 2 + 0.5).toFixed(2), y: +(0.5 - p.y / 2).toFixed(2), px: Math.round(Math.abs(p.y - q.y) * 360), front: p.z < 1 }; },
    beat() { return !!G.reveal?.active && !G.reveal.rel; },
    step(s) { for (let t = 0; t < s; t += 1 / 30) G.step(1 / 30); G.renderer.render(); },
    vesk() { return G.npcs.find((n) => n.def?.id === 'vesk'); },
    until(f, s = 12) { for (let t = 0; t < s && !f(); t += 1 / 30) G.step(1 / 30); return !!f(); },
    // one line of the talk done
    next() { const n0 = document.querySelector('#dialog, #dialogue')?.textContent; for (let i = 0; i < 40 && G.state === 'dialog'; i++) { P.tap('KeyE', 0.1); if (window._line !== window._seen) break; } window._seen = window._line; },
  };
  window._line = 0; window._keys = []; const ch = G.story.cur, sv = G.say; G.say = function (n, l, ...a) { window._line++; window._keys.push(n + ': ' + [].concat(l)[0].slice(0, 60)); return sv.call(this, n, l, ...a); };
});
const pic = async (n) => { if (!SHOTS) return; await ev(() => { game.hud.update?.(0); game.renderer.render(); }); await page.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88 }); };
// a line on screen for 1.4 s, then the next
const line = async (n, who, close = true) => {
  const r = await ev((w) => { window._seen = window._line; W.step(1.5); const v = W.vesk(), a = w === 'hero' ? game.hero : v; return { said: window._keys.at(-1), beat: W.beat(), f: a && W.face(a), state: game.state }; }, who);
  await pic(n);
  if (!OLD && close) check(`${n}: his face is in the picture and near ("${r.said}")`, r.beat && r.f.front && r.f.x > 0.2 && r.f.x < 0.8 && r.f.y > 0.08 && r.f.y < 0.6 && r.f.px > 130, JSON.stringify(r));
  if (!OLD && close === false) check(`${n}: the room's own view ("${r.said}")`, !r.beat, JSON.stringify(r));
  await ev(() => W.next());
};
const at = await ev(() => ({ room: game.room?.id, ch: game.story.cur.key, state: game.state, key: window._keys }));
await ev(() => { const G = game; if (G.state !== 'dialog') { G.flags.c3_fight = false; G.story.cur.resumeFight = false; G.story.cur.onEnterRoom('c3core'); } });
await line('a1-vesk', 'vesk'); await line('a2-twinsen', 'hero'); await line('a3-vesk', 'vesk'); await line('a4-guardian', 'vesk', false);
const fight = await ev(() => { W.step(1.5); return { fight: game.flags.c3_fight, state: game.state, beat: !!game.reveal?.active, hud: !game.hud.el.classList.contains('hidden') }; });
check('A the fight begins with the arena\'s view and the HUD', fight.fight && fight.state === 'play' && !fight.beat && fight.hud, JSON.stringify(fight));
await ev(() => { const G = game, f = G.flags; for (const i of [0, 1, 2]) { f['c3_pylon' + i] = true; G.rooms.c3core.pylons[i].setState(2); } for (const e of G.enemies || []) if (e.kind === 'guardian') e.stateT = 0; G.story.cur.overload(); });
await line('b1-vesk', 'vesk'); await line('b2-twinsen', 'hero'); await line('b3-vesk', 'vesk'); await line('b4-vesk', 'vesk'); await line('b5-overload', 'vesk', false);
await ev(() => { const G = game; P.settle(); G.hero.hp = G.hero.maxHp; G.flags.c3_bleed = true; G.story.cur.ensureCoil(); W.step(0.5); G.flags.c3_coil = 2; G.story.cur.hitCoil(G.story.cur.coil.tg); W.step(0.55); });
await pic('c0-burst');
await line('c1-fall', 'vesk', null); await line('c2-vesk', 'vesk'); await line('c3-twinsen', 'hero');
const menuUp = await ev(() => { W.step(0.3); const h = game.hero; return { state: game.state, cards: document.querySelectorAll('#shop.choice .item .shot canvas').length, leave: !!document.querySelector('#shop .leave'), at: [h.pos.x, h.pos.z].map((v) => +v.toFixed(2)) }; }); await pic('c4-choice');
check('A the choice: two pictures side by side, no Cancel (CHOICE-2412)', menuUp.state === 'shop' && (OLD || menuUp.cards === 2) && !menuUp.leave, JSON.stringify(menuUp));
const right = await ev(() => { P.tap('ArrowRight', 0.1); W.step(0.3); return [...document.querySelectorAll('#shop .item')].map((b) => b.classList.contains('sel')).join(); }); await pic('c5-choice2');
check('A right goes to the second picture, left back to the first', OLD || right === 'false,true', right);
await ev(() => { P.tap('ArrowLeft', 0.1); W.step(0.2); });
if (SHOTS) for (const i of [0, 1]) { const u = await ev((i) => document.querySelectorAll('#shop.choice canvas')[i]?.toDataURL('image/jpeg', 0.9), i); if (u) writeFileSync(`${SHOTS}/z-card${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await ev((h) => { const b = [...document.querySelectorAll('#shop button, #shop .item')]; const x = b.find((e) => (h ? /pull|help/i : /leave/i).test(e.textContent)); (x || b[h ? 0 : 1]).click(); W.until(() => game.state === 'dialog' && !game.trans, 6); }, HELP);
if (HELP) { await line('d1-pulled', 'vesk', null); }
await line('d2-vesk', 'vesk', HELP ? null : undefined);
const act = await ev(() => { W.step(1.6); P.settle(); W.step(1.6); return { go: game.flags.co_go, helped: game.flags.c3_veskHelped, state: game.state, beat: !!game.reveal?.active, y: +game.hero.pos.y.toFixed(2), room: game.room?.id }; });
check('A his answer is kept, the last act begins in the room\'s view', act.go && act.helped === HELP && act.state === 'play' && !act.beat && act.room === 'c3core', JSON.stringify(act));
// ---- B
await ev(() => { const G = game; G.flags.co_branch = true; const Bx = G.rooms.c3core.branch; G.hero.pos.x = Bx.x; G.hero.pos.z = Bx.z; W.step(0.2); G.rooms.c3core.branch.set(true); G.story.cur.sh.veskChooses(); });
if (HELP) { await line('e1-vesk', 'vesk'); await line('e2-vesk', 'vesk'); } else await line('e1-vesk', 'vesk');
await ev(() => W.step(1.1)); await pic('e3-walk');
await ev(() => W.until(() => game.flags.co_vesk && game.state === 'dialog', 16));
await line('e4-key', 'vesk'); if (HELP) await line('e5-twinsen', 'hero');
const lock = await ev(() => { W.step(1.5); return { v: game.flags.co_vesk, state: game.state, beat: !!game.reveal?.active, busy: game.story.cur.sh.busy, hud: !game.hud.el.classList.contains('hidden') }; });
check('B his key is out and Twinsen can go to the bar, in the room\'s view', lock.v && lock.state === 'play' && !lock.beat && !lock.busy && lock.hud, JSON.stringify(lock));
await ev(() => { game.flags.co_lock = true; game.flags.co_signal = true; game.story.cur.sh.busy = true; game.story.cur.sh.guards(); W.until(() => game.state === 'dialog', 20); });
await line('f1-guard', 'vesk', null); await line('f2-vesk', 'vesk', null); await line('f3-guard', 'vesk', null);
const end = await ev(() => { W.until(() => game.flags.c3_done && !game.trans, 12); return { done: game.flags.c3_done, room: game.room?.id ?? 'out', ch: game.story.cur.key, beat: !!game.reveal?.active }; });
check('B the chapter ends as before, no picture left over', end.done && !end.beat && end.ch !== at.ch, JSON.stringify(end));
check('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
await browser.close(); done();
