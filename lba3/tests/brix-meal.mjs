// A tester (itch, 5.12): "when sitting at the table with Brix, the visual/camera glitches out" (One More Place's meal,
// src/game/story/oneplace.js). Brix, a big Grobo, sat beside Twinsen's own place at the table's east end and their
// bodies went through each other, and the lamp over the table hung across Brix's face. BRIX512: for the scene his chair
// and he sit a little west, the lamp is out of the frame; after it, the chair and the lamp are back (the tuning at the
// radio needs the chair where it stands).
//   SERVE=1 node tests/brix-meal.mjs        (Q='&brix512=old': the old scene, which fails)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { browser, page } = await launch({ scale: 1 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.Q || '')); await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
await page.addScriptTag({ path: HARNESS });
const helpers = () => ev(() => {
  if (!window._said) { window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...[].concat(lines)); return sv.call(this, n, lines, ...a); }; }
  window.O = () => game.story.oneplace;
  window.OP = () => game.story.oneplace.OP;
  window.om = () => Object.fromEntries(Object.entries(game.flags).filter(([k]) => k.startsWith('dx_om_')));
  window.npcAt = (id) => { const n = P.npc(id); return n ? { present: n.present, x: +n.pos.x.toFixed(2), z: +n.pos.z.toFixed(2), y: +n.pos.y.toFixed(2), anim: n.rig.anim } : null; };
  window.table = () => { const S = OP()?.state; return S ? { chair: S.chair, bowls: S.bowls, radio: S.radio, eye: +S.eye.toFixed(2), needle: +S.needle.toFixed(3) } : null; };
  window.BASE ??= JSON.parse(JSON.stringify(game.flags));
  window.setChapter = (key, extra = {}) => {
    const G = game, f = G.flags; P.settle();
    const keep = Object.fromEntries(Object.entries(f).filter(([k]) => k.startsWith('dx_')));
    for (const k of Object.keys(f)) delete f[k];
    Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: true, intro: true, chapterKey: key, c1_started: true, c1_home: true, c1_water: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true }, keep, extra);
    f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
    G.story.applyFlags(); G.story.refreshCast(); G.step(0.5); P.settle();
  };
  // in front of the house's door outside, then in through it by input
  window.homeDoor = () => { const G = game, h = G.world.houses[0]; if (G.room) G.exitRoom({ x: h.door.x + Math.sin(h.ry) * 2.2, z: h.door.z + Math.cos(h.ry) * 2.2, a: h.ry + Math.PI }, true, true); G.step(0.4); P.settle(); return P.enter('house').r; };
  // the tuning by the visible cues alone: hold the key until the eye opens wide and the caption changes
  window.tuneTo = (key, want, maxT = 40) => { const G = game, o = O(), out = { t: 0 }; G.input.keys.add(key); while (out.t < maxT && o.tune) { G.step(0.05); out.t += 0.05; const cap = document.querySelector('#omtune .omcap')?.textContent || ''; if (OP().state.eye > 0.99 && want.test(cap)) break; } G.input.keys.delete(key); G.step(0.05); out.cap = document.querySelector('#omtune .omcap')?.textContent; out.eye = +OP().state.eye.toFixed(2); out.needle = +OP().state.needle.toFixed(3); return out; };
  // a meal's scene to its end, its subtitles as they show
  window.film = (maxT = 80) => { const out = { t: 0, subs: [] }; while (game.cine && out.t < maxT) { game.step(0.1); out.t += 0.1; const el = document.querySelector('#cine-sub'); if (el?.classList.contains('show')) { const s = el.textContent; if (out.subs[out.subs.length - 1] !== s) out.subs.push(s); } } P.settle(); return out; };
  window.sitDown = () => { const G = game, S = OP().seats.hero; P.go(S.x + 0.55, S.z + 0.7, { tol: 0.3, maxT: 30 }); P.face(S.x, S.z); const tg = P.target()?.kind; P.tap('KeyE', 0.1); for (let i = 0; i < 40 && !G.cine; i++) G.step(0.1); return { tg, cine: !!G.cine }; };
});

await helpers();
const r = await ev(() => {
  setChapter('dig', { dx_om_ask: true, dx_om_chair: true, dx_om_yes: true, dx_om_here: true, dx_om_tuned: true, dx_om_done: true });
  const G = game; G.hero.hp = 3; const e = homeDoor(); G.step(1);
  const S = OP().seats.hero; P.go(S.x + 0.9, S.z + 1.2, { tol: 0.3, maxT: 30 });
  const sat = sitDown(); let minD = 9, lampSeen = 0, n = 0;
  const hang = O().H?.table?.hang;
  while (G.cine && n < 600) { G.step(0.1); n++; const b = P.npc('om_brix'); if (b?.present) minD = Math.min(minD, Math.hypot(b.pos.x - G.hero.pos.x, b.pos.z - G.hero.pos.z)); if (G.cine && (hang ? hang.visible : true)) lampSeen++; }
  P.settle();
  return { e, sat, frames: n, minD: +minD.toFixed(2), lampSeen, hang: !!hang, after: { lamp: hang ? hang.visible : null, chairX: OP().chairMesh ? OP().chairMesh.position.x : null, state: G.state } };
});
check('the meal: Brix and Twinsen never closer than 0.8 m (their bodies apart) for the whole scene', r.sat.cine && r.frames > 20 && r.minD >= 0.8, r);
check('the meal: the lamp over the table out of the frame for the whole scene', r.hang && r.lampSeen === 0, r);
check('after the meal: the lamp back, the chair back where it stands (the radio\'s tuning needs it there), in play', r.after.lamp === true && r.after.chairX === 0 && r.after.state === 'play', r.after);
await browser.close();
done();
