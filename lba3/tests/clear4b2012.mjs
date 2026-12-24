// CLEAR-4b (docs/lba-maturity/CLEAR-4.md "Steps 27-28"; src/game/clear4.js CLEAR4B, ?clear4b=old; story/temple163.js
// objective4b, mark, hint): chapter 4's two steps CLEAR-4 left weak, in the Temple of Bù, walked by the keys (the player
// harness walks him and presses E / F; the ticket's close-up is turned by E), each point checked for the HUD's headline
// and its "Next:" line, the gold star and the Hint's row:
//   1  the east floor, the board not read: the hidden door; Next: turn the ticket; the star on the ticket's frame
//   2  the ticket turned to the wheel, the jar, the arch: Next: push the arch past the wheel and the jar; the star on that arch
//   3  the north arch: solid rock (unchanged)
//   4  the arch behind the jar pushed: the catacombs to their far door; Next: go through the iron door
//   5  in the catacombs: Next: ring the bell (the ball's key), the mites go to it; the star on the far door; the Hint's keys
//   6  as the line says: along the quiet sand, the ball on the bell, the mites go to it; then Discreet by its key, over the
//      planks (none knocks) to the far door (the mites' states and his health logged), into the old room: the lens on its
//      mount; Next: turn it to the cracked wall first;
//      the star on the mount; "I remember this room." still comes after a few quiet seconds
//   7  the lens turned: its sub-line ticked (the headline alone); then taken: the guardian's step as before
//   8  loads in the middle (a save with the board read; one in the catacombs) and the door found without the board
//   9  Hebrew: the new lines in Hebrew, nothing overflows the panel (P.fits)
// Each point twice: the switch on, then ?clear4b=old (TEMPLE-163's own lines, the star on the board, its own Hint rows).
// Staged: the save (base-07, chapter 4 in the temple, the cart ridden, as tests/temple163-ways.mjs). Automated runtime
// only (SwiftShader, headless Chromium). Run: SERVE=1 node tests/clear4b2012.mjs   [SHOTS=dir: pictures of each point]
import fs from 'node:fs';
import path from 'node:path';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = async (n) => {
  if (!SHOTS) return;
  await ev(() => { game.hud.objT = 6; game.step(0.05); game.renderer.render(); });
  await page.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 70, timeout: 240000 }).catch((e) => console.log('  shot failed ' + e.message));
};
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const RODE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_ride: true, t163_ladder: true, t163_cart: 'FP' };

const boot = async (q) => {
  await open(page, '?nocine&rlens=old&bumaze=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine&rlens=old&bumaze=old' + q); await menu(page, 'continue');
  await ev(async () => {
    P.settle();
    window.I = await import(new URL('src/game/i18n.js', document.baseURI).href);
    const G = game; window.SAID = []; window.TOASTS = [];
    const say0 = G.say.bind(G), toast0 = G.hud.toast.bind(G.hud);
    G.say = (name, lines, ...rest) => { window.SAID.push(...[].concat(lines)); return say0(name, lines, ...rest); };
    G.hud.toast = (k, ...rest) => { window.TOASTS.push(k); return toast0(k, ...rest); };
    // what the player reads now: the HUD panel's headline and its "Next:" line, the full objective (pause menu), the
    // stars, the Hint's row (its id and its solution in words)
    window.Q = (target, fresh = true) => {
      if (fresh) G.updateObjective(); P.fits();
      const o = document.querySelector('#objective');
      const head = o?.querySelector('b')?.textContent.trim() || '', next = o?.querySelector('.s.next')?.textContent.trim() || '';
      const stars = (G.story.markers() || []).filter((m) => m.kind === 'star');
      const d = target ? Math.min(...stars.map((s) => Math.hypot(s.x - target.x, s.z - target.z))) : null;
      const h = G.story.h613?.current?.();
      const sol = h?.sol ? (Array.isArray(h.sol) ? window.I.t(h.sol[0], h.sol[1]) : window.I.t(h.sol)) : null;
      return { room: G.room?.id, head, next, full: document.querySelector('#pause-objective')?.textContent || '', stars: stars.length, starD: d == null ? null : +d.toFixed(2), hint: h ? { id: h.id, sol: Array.isArray(h.sol) ? h.sol[0] : h.sol, text: sol } : null, k: G.hud.key('interact'), ball: G.hud.key('ball'), d4: G.hud.key('b4') };
    };
    window.said = () => window.SAID.splice(0);
  });
};
// a save in chapter 4 in the temple, the carving not read: him at (room, cell) with these flags; loaded as Continue does
const into = (room, cell, flags) => ev(async ({ room, cell, flags }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags;
  f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig');
  delete f.c4_carving; delete f.c4_done; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); window.said();
  return { room: G.room?.id, chapter: G.story.cur?.key };
}, { room, cell, flags });

async function walk(ON) {
  const tag = ON ? 'ON ' : 'OLD', T = (k) => ev((k) => window.I.t(k), k);
  const L = Object.fromEntries(await Promise.all(['cl4b_obj_door', 'cl4b_sub_ticket', 'cl4b_sub_arch', 'cl4b_obj_cata', 'cl4b_sub_in', 'cl4b_obj_lens', 'cl4b_sub_turn',
    't163_obj_door', 't163_sub_board', 't163_obj_cata', 't163_obj_lens', 't163_obj_guard', 'obj_next'].map(async (k) => [k, await T(k)])));
  L.cl4b_sub_bell = await ev(() => window.I.t('cl4b_sub_bell', { ball: game.hud.key('ball') }));
  const nx = (k) => (k ? L.obj_next + ' ' + L[k] : '');
  // ---------------------------------------------------------------- 1 the east floor, the board not read
  let s = await into('butemple', [50.5, 18.6], RODE);
  await ev((on) => { window.ON = on; }, ON);
  let r = await ev(() => Q(game.story.t163.T[window.ON ? 'frame' : 'board']));
  check(`${tag} 1 east floor, the board not read: ` + (ON ? 'the hidden door; Next: turn the ticket on the route board; the star on the ticket\'s frame; the Hint names the keys'
    : 'the old headline and sub-line; the star on the board; the old Hint row'),
    s.room === 'butemple' && s.chapter === 'dig' && (ON ? r.head === L.cl4b_obj_door && r.next === nx('cl4b_sub_ticket') && r.hint?.sol === 'cl4b_h_door_sol' && r.hint.text.includes(r.k)
      : r.head === L.t163_obj_door && r.next === nx('t163_sub_board') && r.hint?.sol === 't163_h_door_sol') && r.starD < 0.3 && r.hint?.id === 't163:door', { s, r });
  await shot(`${ON ? 'after' : 'before'}-1-eastfloor`);
  // ---------------------------------------------------------------- 2 the ticket turned by E in its close-up
  r = await ev(() => { const G = game, fr = G.story.t163.T.frame; const u = P.use(fr.x, fr.z, { kind: 't163', closeup: 'keep' }); const open = !!G.closeup613;
    P.cu(0, 3); P.settle(); return { u: u.r, open, read: !!G.flags.t163_read, said: window.said(), q: Q(G.story.t163.T.service) }; });
  const board = await T('t163_tw_board');
  check(`${tag} 2 E at the frame opens the close-up, three turns read it ("A wheel, a jar, an arch..."): ` + (ON ? 'Next: push the arch past the wheel and the jar' : 'its sub-line ticked, no Next') + '; the star on that arch',
    r.open && r.read && r.said.includes(board) && r.q.next === (ON ? nx('cl4b_sub_arch') : '') && r.q.head === (ON ? L.cl4b_obj_door : L.t163_obj_door) && r.q.starD < 0.3, r);
  await shot(`${ON ? 'after' : 'before'}-2-read`);
  // ---------------------------------------------------------------- 3 the north arch (a decoy)
  r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const { P163 } = await import('/src/game/temple163.js');
    const G = game, w = cellWorld('butemple', P163.door[0] + 1.2, P163.arches[0]); const u = P.use(w.x, w.z, { kind: 't163' }); return { u: u.r, door: !!G.flags.t163_door, said: window.said(), q: Q(G.story.t163.T.service) }; });
  check(`${tag} 3 the north arch: solid rock, no door; the objective unchanged`, r.u === 'used' && !r.door && r.said.includes(await T('t163_tw_arch')) && r.q.head === (ON ? L.cl4b_obj_door : L.t163_obj_door), r);
  // ---------------------------------------------------------------- 4 the arch behind the jar
  r = await ev(() => { const G = game, S = G.story.t163.T.service; const u = P.use(S.x, S.z, { kind: 't163' }); return { u: u.r, door: !!G.flags.t163_door, said: window.said(), q: Q(S) }; });
  check(`${tag} 4 the arch in line pushed: the iron door opens; ` + (ON ? 'the catacombs to their far door, Next: go through the iron door' : 'the old headline (no sub-line)') + '; the star on the door',
    r.door && r.said.includes(await T('t163_tw_door')) && r.q.head === (ON ? L.cl4b_obj_cata : L.t163_obj_cata) && r.q.next === (ON ? nx('cl4b_sub_in') : '') && r.q.starD < 0.3, r);
  // ---------------------------------------------------------------- 5 into the catacombs
  r = await ev(() => { const G = game, e = G.room.exits.find((x) => x.room === 'bu_cata'); const th = P.through(e.x, e.z); P.settle(); window.said();
    const far = G.room.exits.find((x) => x.room === 'bu_old'); const hud = Q(far, false); return { th: th.r, hud: hud.next, q: Q(far) }; });
  check(`${tag} 5 in the catacombs (the HUD as it stands on arrival): ` + (ON ? 'Next: ring the bell (the ball\'s key), the mites go to it; the Hint names the ball\'s key and Discreet\'s' : 'the old headline, no sub-line; the old Hint row') + '; the star on the far door',
    r.q.room === 'bu_cata' && r.q.head === (ON ? L.cl4b_obj_cata : L.t163_obj_cata) && r.q.next === (ON ? nx('cl4b_sub_bell') : '') && r.q.next.includes(r.q.ball) === ON && r.hud === r.q.next && r.q.starD < 0.3 && r.q.hint?.id === 't163:cata'
      && (ON ? r.q.hint.sol === 'cl4b_h_cata_sol' && r.q.hint.text.includes(r.q.d4) && r.q.hint.text.includes(r.q.ball) : r.q.hint.sol === 't163_h_cata_sol'), r);
  await shot(`${ON ? 'after' : 'before'}-5-catacombs`);
  // ---------------------------------------------------------------- 6 the sub-line's way: the ball on the bell from the sand walk
  r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, C = G.rooms.bu_cata.t163, tg = C.bellTarget; P.release();
    for (const [i, j] of [[7.5, 8.2], [9.8, 8.0], [9.8, 4.5], [19.5, 4.5]]) { const w = cellWorld('bu_cata', i, j); P.go(w.x, w.z, { tol: 0.6, maxT: 30, fight: false }); }
    P.throwAt(tg.x, tg.z); for (let i = 0; i < 30; i++) G.step(1 / 30);
    const heed = G.enemies.filter((e) => /^t163m/.test(e.def?.id || '')).map((e) => ({ id: e.def.id, st: e.state, to: e.heedAt ? +Math.hypot(e.heedAt.x - tg.x, e.heedAt.z - tg.z).toFixed(1) : null }));
    return { rung: !!G.flags.t163_bellRung, heed }; });
  check(`${tag} 6 along the quiet sand, the ball (its key) on the bell: it rings, and the mites go to it (the sub-line's promise)`, r.rung && r.heed.filter((e) => e.st === 'heed' && e.to != null && e.to < 0.5).length >= 1, r);
  // ---------------------------------------------------------------- 6 in Discreet over the planks to the far door, into the old room
  r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, C = G.rooms.bu_cata.t163, h = G.hero, B = C.plankBox; let knocks = 0; const onPlanks = [], legs = [];
    const kick0 = () => C.planks.filter((p) => p.kick > 0).length;
    const cell = () => { try { const R = G.rooms.bu_cata, c0 = R.t161.cell(0, 0), c1 = R.t161.cell(1, 1), k = c1.x - c0.x; return [+((h.pos.x - c0.x) / k).toFixed(1), +((h.pos.z - c0.z) / k).toFixed(1)]; } catch { return [+h.pos.x.toFixed(1), +h.pos.z.toFixed(1)]; } };
    // (the sand walk does not reach the burial room (CLEAR-4.md, steps 27-28): back west along it to where the two walks
    //  meet, then Discreet by its key, south onto the planks, along them into the burial room and the passage; plan C163:
    //  the meeting i 9-10 j 7-9, the sand j 2-6, the planks j 10-14, the burial room i 23-28, the passage i 29-31 j 7-9)
    P.tap('Digit4', 0.1); const mode = h.behaviour, hp0 = h.hp, mites = {};
    const mite = () => { for (const e of G.enemies) if (/^t163m/.test(e.def?.id || '')) (mites[e.def.id] ||= new Set()).add(e.state); };
    for (const [i, j] of [[9.8, 4.5], [9.8, 9.0], [10.5, 11.0], [21.5, 11.0], [25.5, 9.5], [30.5, 8.0]]) { const w = cellWorld('bu_cata', i, j);
      const g = P.go(w.x, w.z, { tol: 0.7, maxT: 40, fight: false, stopWhen: () => { mite(); knocks = Math.max(knocks, kick0()); if (h.pos.x > B.x0 && h.pos.x < B.x1 && h.pos.z > B.z0 && h.pos.z < B.z1 && onPlanks.length < 6) onPlanks.push([legs.length, +(h.pos.x - B.x0).toFixed(2), +(h.pos.z - B.z0).toFixed(2), +(h.speed || 0).toFixed(1), h.behaviour]); return false; } });
      legs.push([g.r, cell()]); }
    P.release();
    const e = G.room.exits.find((x) => x.room === 'bu_old'); const t = P.through(e.x, e.z); P.settle(); window.said();
    P.tap('Digit1', 0.1);
    return { t: t.r, mode, knocks, onPlanks, legs, mites: Object.fromEntries(Object.entries(mites).map(([k, v]) => [k, [...v]])), hp0, hp: G.hero.hp, dead: !!G.hero.dead, roomFlag: !!G.flags.t163_room, q: Q(G.rooms.bu_old?.t163?.mount) }; });
  console.log(`INFO ${tag} 6 the crossing: the mites' states ${JSON.stringify(r.mites)}, his health ${r.hp0} → ${r.hp}`);
  check(`${tag} 6 Discreet (its key), over the planks (no plank knocked) to the far door, into the old room: ` + (ON ? 'take the lens from its mount, Next: turn it to the cracked wall first' : 'the old headline') + '; the star on the mount; the Hint\'s lens row',
    r.q.room === 'bu_old' && r.roomFlag && !r.dead && r.mode === 'discreet' && r.knocks === 0 && r.onPlanks.length > 0 && r.q.head === (ON ? L.cl4b_obj_lens : L.t163_obj_lens) && r.q.next === (ON ? nx('cl4b_sub_turn') : '') && r.q.starD < 0.3 && r.q.hint?.id === 't163:lens' && r.q.hint.text.includes(r.q.k), r);
  await shot(`${ON ? 'after' : 'before'}-6-oldroom`);
  r = await ev(() => { const G = game; for (let i = 0; i < 30 * 6 && !G.flags.t163_rem; i++) G.step(1 / 30); const st = G.state; P.settle(); return { rem: !!G.flags.t163_rem, st, said: window.said() }; });
  check(`${tag} 6 a few quiet seconds, then "I remember this room." (the beat kept)`, r.rem && r.st === 'dialog' && r.said.includes(await T('t163_tw_remember')), r);
  // ---------------------------------------------------------------- 7 the lens turned, then taken
  r = await ev(() => { const G = game, m = G.rooms.bu_old.t163.mount; P.use(m.x, m.z, { kind: 't163' }); return { demo: !!G.flags.t163_demo, has: !!G.hero.arms.rlens, q: Q(m) }; });
  check(`${tag} 7 E at the mount turns the lens to the cracked wall: ` + (ON ? 'its sub-line ticked, the headline alone' : 'the old headline') + '; the star still on the mount',
    r.demo && !r.has && r.q.head === (ON ? L.cl4b_obj_lens : L.t163_obj_lens) && r.q.next === '' && (!ON || /◆/.test(r.q.full)) && r.q.starD < 0.3, r);
  r = await ev(() => { const G = game, m = G.rooms.bu_old.t163.mount; window.TOASTS.length = 0; P.use(m.x, m.z, { kind: 't163' }); for (let i = 0; i < 120 && G.foundObj?.active; i++) G.step(1 / 30); P.settle();
    return { has: !!G.hero.arms.rlens, toasts: window.TOASTS.slice(), q: Q() }; });
  check(`${tag} 7 E again takes it: the lens's toast with its keys; the guardian's step as before`, r.has && r.toasts.includes('t163_toast_lenshow') && r.q.head === L.t163_obj_guard, r);
  // ---------------------------------------------------------------- 8 loads in the middle; the door without the board
  s = await into('butemple', [50.5, 18.6], { ...RODE, t163_read: true, t163_q: 0 });
  r = await ev(() => Q(game.story.t163.T.service));
  check(`${tag} 8 a save with the board read loads: ` + (ON ? 'Next: push the arch past the wheel and the jar' : 'the old sub-line ticked') + '; the star on that arch', s.room === 'butemple' && r.next === (ON ? nx('cl4b_sub_arch') : '') && r.starD < 0.3, { s, r });
  s = await into('bu_cata', [7.5, 9.0], { ...RODE, t163_read: true, t163_door: true });
  r = await ev(() => Q(game.room.exits.find((x) => x.room === 'bu_old')));
  check(`${tag} 8 a save in the catacombs loads: ` + (ON ? 'Next: ring the bell' : 'the old headline') + '; the star on the far door', s.room === 'bu_cata' && r.head === (ON ? L.cl4b_obj_cata : L.t163_obj_cata) && r.next === (ON ? nx('cl4b_sub_bell') : '') && r.starD < 0.3, { s, r });
  s = await into('butemple', [50.5, 18.6], RODE);
  r = await ev(() => { const G = game, S = G.story.t163.T.service; const u = P.use(S.x, S.z, { kind: 't163' }); return { door: !!G.flags.t163_door, read: !!G.flags.t163_read, said: window.said(), q: Q(S) }; });
  check(`${tag} 8 the door found without the board ("Iron under the paint. A door!"): the catacombs' step`, r.door && !r.read && r.said.includes(await T('t163_tw_door_early')) && r.q.head === (ON ? L.cl4b_obj_cata : L.t163_obj_cata), r);
  // ---------------------------------------------------------------- 9 Hebrew
  if (ON) {
    s = await into('butemple', [50.5, 18.6], RODE);
    r = await ev(() => { window.I.setLang('he'); game.step(0.05); const q = Q(game.story.t163.T.frame); const he = { obj: window.I.t('cl4b_obj_door'), sub: window.I.t('cl4b_sub_ticket') }; window.I.setLang('en'); game.step(0.05); game.updateObjective(); return { q, he }; });
    check(`${tag} 9 Hebrew: the headline and its Next: line in Hebrew`, /[\u0590-\u05ff]/.test(r.q.head) && r.q.head.includes(r.he.obj.replace(/[\u200e\u200f\u2066-\u2069]/g, '').slice(0, 8)) && /[\u0590-\u05ff]/.test(r.q.next), r);
    s = await into('bu_cata', [7.5, 9.0], { ...RODE, t163_read: true, t163_door: true });
    r = await ev(() => { window.I.setLang('he'); game.step(0.05); const q = Q(game.room.exits.find((x) => x.room === 'bu_old')); window.I.setLang('en'); game.step(0.05); game.updateObjective(); return { q }; });
    check(`${tag} 9 Hebrew in the catacombs: the headline and its Next: line (with the ball's key) in Hebrew`, s.room === 'bu_cata' && /[\u0590-\u05ff]/.test(r.q.head) && /[\u0590-\u05ff]/.test(r.q.next) && r.q.next.includes(r.q.ball), r);
  }
  const ov = await ev(() => window.__overflow || []);
  check(`${tag} the objective panel, the prompt and the dialogue box fit at every point (P.fits${ON ? ', English and Hebrew' : ''})`, ov.length === 0, ov);
}

await boot(''); await walk(true);
await boot('&clear4b=old'); await walk(false);
await browser.close();
done();
