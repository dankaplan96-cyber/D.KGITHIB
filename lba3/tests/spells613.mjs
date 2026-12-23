// SPELLS-613 (docs/lba-maturity/SPELLS-613.he.md, the user's decisions of 7.12): the lightning on chapter 4's main path,
// the protection ward on chapter 6's, the new wind gust in chapter 10 (its scene, its puzzle at the fortress shelter, its
// later uses), old saves given the spells they are past, and `?spells613=old` as the game was.
// Sources: src/game/spells613.js (the gust), src/game/story/spells613.js (the steps), weapons.js/combat.js/hud.js hooks.
// ISO (logged): chapters and their steps before ours are reached by setting their flags (as the chapter suites do);
// crossings between islands use the room switch the ferry/glider/ship use (their films: their own suites). Talks, uses,
// casts, walking, the wheel and the inventory are by input (P harness). Captures: captures/spells613/ (automated runtime
// only, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
let { browser, page } = await launch();
// (PART=new: all but the old switch; PART=old: only it. Unset: both, the old one on a fresh browser)
const PART = process.env.PART || '';
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const OUT = 'captures/spells613/';
mkdirSync(OUT, { recursive: true });
const shot = async (n) => { await ev(() => game.renderer.render()); await page.screenshot({ path: OUT + n, timeout: 180000 }); };
const helpers = () => ev(() => {
  window._toasts = [];
  if (!game.hud._sp613t) { const t0 = game.hud.toast.bind(game.hud); game.hud.toast = (k, v, ms) => { window._toasts.push(k); return t0(k, v, ms); }; game.hud._sp613t = true; }
  window._said = [];
  if (!game._sp613s) { const s0 = game.say.bind(game); game.say = (n, l, ...r) => { window._said.push(...[].concat(l)); return s0(n, l, ...r); }; game._sp613s = true; }
  window.T = {
    obj: () => document.querySelector('#objective')?.textContent || '',
    // the lines read with E up to the found box (it opens the frame after the talk ends); its dance under way
    untilFound() { const G = game; let calm = 0; for (let i = 0; i < 160 && G.state !== 'found' && calm < 12; i++) { if (G.state === 'dialog') { P.tap('KeyE', 0.12); calm = 0; } else { G.step(0.1); calm = G.state === 'play' ? calm + 1 : 0; } } const was = G.state === 'found'; if (was) G.step(1.0); return was; },
    // the found box: shown, then closed with E (as a player does)
    found() { const G = game, was = T.untilFound(); for (let i = 0; i < 40 && G.state !== 'play'; i++) { if (G.state === 'found') P.tap('KeyE', 0.2); P.settle(); } return was; },
    // walk up to a person and press E (their scene entered first if they are inside), without reading on (T.untilFound)
    talkHold(id) { const G = game, n = P.npc(id); if (!n?.present) return 'absent'; const w = P.sceneOf(n.pos.x, n.pos.z); if (w !== P.here()) P.enter(w);
      const forThis = () => { const tg = P.target(); return tg?.kind === 'npc' && tg.id === id; };
      P.go(n.pos.x, n.pos.z, { tol: 1.6, stopWhen: forThis }); P.face(n.pos.x, n.pos.z); for (let k = 0; k < 3 && !forThis(); k++) { P.go(n.pos.x, n.pos.z, { tol: 1.0, maxT: 20 }); P.face(n.pos.x, n.pos.z); }
      P.tap('KeyE', 0.1); return G.state; },
    // walk up to a thing and press E on its prompt, without reading on
    pressAt(x, z, kind) { const G = game, ok = () => P.target()?.kind === kind; P.go(x, z, { tol: 1.2, stopWhen: ok }); P.face(x, z); P.tap('KeyE', 0.1); return G.state; },
    // stand at a point (staged), turned toward another
    stand(x, z, tx, tz) { const G = game, h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, h.pos.y + 2), z); h.vel?.set?.(0, 0, 0); h.angle = Math.atan2(tx - x, tz - z); G.step(0.4); },
    face(tx, tz) { const h = game.hero; h.angle = Math.atan2(tx - h.pos.x, tz - h.pos.z); game.step(0.05); },
    // a cast by input: the attack key, with the stick held toward the target (the aim follows the facing)
    cast() { const G = game, c = G.hero.combat; c.shotCool = 0; P.tap('KeyK', 0.05); G.step(0.15); },
    stage(key, flags, more) {
      const G = game, f = G.flags, i = G.story.chapters.findIndex((c) => c.key === key);
      f.chapter = i; f.chapterKey = key; Object.assign(f, flags); more?.(G);
      G.hud.toastEl?.replaceChildren();   // (toasts fade in real time: a staged jump of chapters in seconds would stack them)
      G.story.applyFlags(); G.updateObjective(); G.step(0.2);
    },
  };
});
const base = { prologueDone: true, intro: true, opening: true, c1_started: true, c1_done: true, c2_done: true, exp: 1 };
const C4 = { c4_started: true, c4_pumpTask: true, c4_pump: true, c4_trust: true, c4_rope: true, c4_ilka: true, c4_notebook: true, dt_v: 1, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true, dt_strip: true };
const C6 = { c6_started: true, c6_bridge: true, c6_lhar: true, c6_yorna: true, c6_needFuse: true, c6_kiteAsk: true, c6_kite: true, c6_fuse: true, ps_v: 1 };
const C6T = { c6_heat: true, c6_thawed: true, c6_liftReady: true, c6_sword: true, c6_rope: true, ps_lamps: true };
const C10 = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true };

if (PART !== 'old') {
await open(page, '?closeup613w1=old&nocine'); await menu(page, 'new');
await helpers();
await ev(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, opening: true }); game.hero.hasBall = true; });

// (the keypad's menu, as tests/chapter4.mjs: it is a close-up since CLOSEUP-613 W1, tests/closeup613w1.mjs)
// ================================================================ chapter 4: the lightning
iso('chapter 4 staged at the dig gate: the notebook read, the bore test over (as tests/chapter4.mjs); the lightning not owned');
const g1r = await ev(([b, c4]) => {
  const G = game, f = G.flags; Object.assign(f, b);
  G.regions.ensure('desert', 'test'); T.stage('dig', c4, (G) => { G.hero.arms.lightning = false; });
  const gate = G.rooms.desert.dig.gate; G.enterRoom('desert', { x: gate.x - 2, z: gate.z + 1.5 }, true); P.settle(); _said.length = 0;
  const r = { r: T.pressAt(gate.x, gate.z, 'c4gate') }; for (let i = 0; i < 4 && G.state === 'dialog'; i++) P.tap('KeyE', 0.12); return r; }, [base, C4]);
await shot('01-ch4-gate-scene.png');
const g1 = await ev(() => { const G = game, f = G.flags; P.settle(); return { state: G.state, ask: !!f.sp_c4ask, keypad: !!document.querySelector('#shop .item'), said: _said.slice(), obj: T.obj(), toast: _toasts.includes('sp_c4_toast_where'), star: G.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x), Math.round(m.z)]), pressed: 0 };
});
g1.pressed = g1r.r;
check('ch4 gate (USE): the mites below, Ilka names Bersimon\'s lightning; no keypad yet', g1.ask && g1.state === 'play' && !g1.keypad && g1.said.some((l) => /lightning/i.test(l)) && g1.said.some((l) => /Crystal mites/.test(l)), g1);
check('ch4: the objective and the map point to the School of Magic (Hougo\'s pearl)', /pearl/i.test(g1.obj) && /School of Magic/.test(g1.obj) && g1.toast && g1.star.some(([x, z]) => Math.abs(x - 3404) < 3 && Math.abs(z) < 3), g1);
const g1b = await ev(() => { const G = game, gate = G.rooms.desert.dig.gate; _said.length = 0; P.use(gate.x, gate.z, { kind: 'c4gate' }); return { state: G.state, keypad: !!document.querySelector('#shop .item[data-i]') && G.state === 'shop', said: _said.slice() }; });
check('ch4 gate again before the spell: a line, still no keypad (no dead end: it says where to go)', g1b.state === 'play' && !g1b.keypad && g1b.said.some((l) => /School of Magic/.test(l)), g1b);
await ev(() => { const G = game; G.regions.ensure('school', 'test'); });
const g2 = await ev(() => { const G = game, f = G.flags; _said.length = 0; const n = P.npc('magus'); const pres = !!n?.present; const r = T.talkHold('magus'); const fd = T.untilFound();
  return { pres, r, fd, pearl: !!f.a_pearl, said: _said.slice(), st: G.state }; });
await shot('02-ch4-hougo-pearl.png');
await ev(() => T.found());
const g2b = await ev(() => ({ items: game.story.items().map((i) => i.id), obj: document.querySelector('#pause-objective')?.innerHTML || '', star: game.story.markers().filter((m) => m.kind === 'star').map((m) => [Math.round(m.x), Math.round(m.z), m.label || '']) }));
check('ch4 Hougo (TALK, School of Magic): the pearl, and where Bersimon is (Citadel, the ferry)', g2.pres && g2.fd && g2.pearl && g2.said.some((l) => /pearl of incandescence/.test(l)) && g2.said.some((l) => /ferry/.test(l)) && g2b.items.includes('pearl'), { g2, g2b });
check('ch4: the pearl step ticked (the pause menu\'s objective); the way-star leads to the ferry / tent', /ok[^>]*>◆ A pearl/.test(g2b.obj) && g2b.star.length > 0, g2b);
iso('the ferry crossing to Citadel: the room switch it uses (its film: tests/travel*)');
const g3 = await ev(() => { const G = game, f = G.flags, h = G.hero; G.regions.ensure('wtent', 'test'); G.regions.ensure('citadel', 'test'); G.exitRoom({ x: -96, z: -66, a: 0 }, true); P.settle();
  h.mp = 0; _said.length = 0; const r = T.talkHold('bersimon'); return { r, st: G.state }; });
const seen3 = await ev(() => { T.untilFound(); return game.state; });
g3.said = await ev(() => _said.slice());
await shot('03-ch4-lightning-received.png');
const g3b = await ev(() => { const G = game, f = G.flags, h = G.hero; T.found(); for (let i = 0; i < 30; i++) G.step(0.1);
  return { l: h.arms.lightning, mp: h.mp === h.mpMax, items: G.story.items().map((i) => i.id), obj: T.obj(), how: _toasts.includes('p190_how_lightning'), j: G.story.journal().flatMap((s) => s.lines.map((l) => l.key)) }; });
check('ch4 Bersimon (TALK, his tent): the lightning, made from the pearl; the magic topped up; how to cast it', g3.said.some((l) => /think of thunder/.test(l)) && g3.said.some((l) => /bunch up/.test(l)) && seen3 === 'found' && g3b.l && g3b.mp && !g3b.items.includes('pearl') && g3b.how, { g3, seen3, g3b });
check('ch4: back to the chapter\'s own objective (the dig); a journal line remembers why', /dig/i.test(g3b.obj) && g3b.j.includes('sp_j_c4'), g3b);
iso('the ferry back: the room switch');
const g4 = await ev(() => { const G = game, f = G.flags, gate = G.rooms.desert.dig.gate; G.enterRoom('desert', { x: gate.x - 2, z: gate.z + 1.5 }, true); P.settle();
  P.use(gate.x, gate.z, { kind: 'c4gate' }); const kp = G.state === 'shop' && !!document.querySelector('#shop .item'); const r = P.menuPick(1); G.step(0.5); P.settle();
  return { kp, open: !!f.c4_digOpen, r: r.r }; });
check('ch4 gate with the lightning (USE): the keypad, and the code opens the dig', g4.kp && g4.open, g4);
const g5 = await ev(() => { const G = game, f = G.flags; f.c4_digSeen = true; G.step(0.5); return { hint: !!f.sp_c4hint, toast: _toasts.includes('sp_c4_toast_mites'), mites: G.enemies.filter((e) => /^dmite/.test(e.def?.id || '') && e.present && e.alive).length }; });
check('ch4: the dig\'s three mites are there, and the first look at them says how to cast the lightning (once)', g5.hint && g5.toast && g5.mites === 3, g5);

// an owner keeps it: a chapter-4 save that bought the lightning before (the old errand) goes straight to the keypad
const g6 = await ev(([c4]) => { const G = game, f = G.flags; delete f.sp_c4ask; delete f.c4_digOpen; G.hero.arms.lightning = true; T.stage('dig', c4); G.rooms.desert.dig.gate.close?.();
  const gate = G.rooms.desert.dig.gate; P.use(gate.x, gate.z, { kind: 'c4gate' }); const kp = G.state === 'shop'; if (kp) P.tap('Escape', 0.1); P.settle(); return { kp, ask: !!f.sp_c4ask }; }, [C4]);
check('ch4 owner (the lightning already his): no scene, the keypad at once', g6.kp && !g6.ask, g6);

// ================================================================ chapter 6: the ward
iso('chapter 6 staged in Lhar (as tests/chapter6.mjs): Yorna met, the fuse on its way');
const k1 = await ev(([c6]) => { const G = game, f = G.flags; G.regions.ensure('hamalayi', 'test'); G.hero.hasSword = true; T.stage('pass', c6, (G) => { G.hero.arms.protect = false; });
  const M = G.rooms.hamalayi, k = P.npc('keraooc'); G.enterRoom('hamalayi', { x: k.pos.x + 2, z: k.pos.z + 2 }, true); P.settle(); T.found();
  const S = M.npcSpots.v3; const out = { present: k.present, dLhar: +Math.hypot(k.pos.x - S.x, k.pos.z - S.z).toFixed(1) };
  G.hero.hp = 3; _said.length = 0; const r = P.talk('keraooc'); out.r = r.r; out.healed = G.hero.hp === G.hero.maxHp; out.said = _said.slice(); out.protect = G.hero.arms.protect; return out; }, [C6]);
check('ch6 Ker\'aooc in Lhar (TALK): sent north by the School; he heals; no ward yet', k1.present && k1.dLhar < 4 && k1.healed && k1.said.some((l) => /School sent me north/.test(l)) && !k1.protect, k1);
iso('chapter 6 staged on: the station on, the winch thawed, the sword given and the rope cut');
const k2 = await ev(([c6t]) => { const G = game, f = G.flags; T.stage('pass', c6t); G.story.refreshCast(); const L = G.rooms.hamalayi.lift, k = P.npc('keraooc');
  const p = G.rooms.hamalayi.line.crank.touch(); G.hero.mp = 0; _said.length = 0;
  const out = { kd: +Math.hypot(k.pos.x - L.winch.x, k.pos.z - L.winch.z).toFixed(1) };
  T.stand(p.front.x + 1.5, p.front.z + 1.0, p.front.x, p.front.z);
  out.r = T.pressAt(p.front.x, p.front.z, 'ps_winch'); out.st = G.state; return out; }, [C6T]);
await ev(() => { for (let i = 0; i < 2 && game.state === 'dialog'; i++) P.tap('KeyE', 0.12); });
await shot('04-ch6-ward-scene.png');
const seenK = await ev(() => { T.untilFound(); return game.state; });
k2.said = await ev(() => _said.slice());
await shot('05-ch6-protection-received.png');
const k2b = await ev(() => { const G = game, f = G.flags; T.found(); for (let i = 0; i < 30; i++) G.step(0.1); return { protect: G.hero.arms.protect, mp: G.hero.mp === G.hero.mpMax, ward: !!f.sp_c6ward, boarded: G.story._ps?.boarded ?? null, trip1: !!f.c6_trip1, how: _toasts.includes('p190_how_protect') }; });
check('ch6 the winch, first press (USE): Ker\'aooc wards him against the ice mites, free, magic topped up; how to cast it', k2.kd < 6 && k2.said.some((l) => /ice mites sleep/.test(l)) && k2.said.some((l) => /half as hard/.test(l)) && seenK === 'found' && k2b.protect && k2b.ward && k2b.mp && k2b.how && !k2b.trip1, { k2, seenK, k2b });
const k3 = await ev(() => { const G = game, p = G.rooms.hamalayi.line.crank.touch(); P.use(p.front.x, p.front.z, { kind: 'ps_winch' }); return { boarded: G.story._ps?.boarded ?? null }; });
check('ch6 the winch again (USE): the riders board as before (the ward no longer stands in the way)', k3.boarded === 1, k3);
iso('the first trip made (staged: its timing is tests/chapter6.mjs): the ice mites come');
const k4 = await ev(() => { const G = game, f = G.flags; f.c6_trip1 = true; G.story.refreshCast(); for (let i = 0; i < 10; i++) G.step(0.1); return { mites: G.story.cur.mitesLeft(), hint: !!f.sp_c6hint, toast: _toasts.includes('sp_c6_toast_ward') }; });
check('ch6 the ice mites out of the gorge: a line says how to cast the ward (once)', k4.mites > 0 && k4.hint && k4.toast, k4);
const k5 = await ev(() => { const G = game, h = G.hero; h.mp = h.mpMax; const mp0 = h.mp; P.tap('KeyI', 0.1); const items = G.inventory.items(), i = items.findIndex((x) => x.id === 'protect'); const n = items.length, cur = G.inventory.sel ?? 0;
  for (let k = 0; k < (i - cur + n) % n; k++) P.tap('ArrowRight', 0.05); P.tap('KeyE', 0.1); P.settle(); return { on: G.gadgets.protectT > 0, mp: +(mp0 - h.mp).toFixed(1) }; });
check('ch6 the ward cast from the inventory (INVENTORY, E): on, 3 magic', k5.on && k5.mp === 3, k5);

// ---- the gust on an enemy (the ice mites; the gust staged in hand as on a later visit)
iso('the gust on an enemy: the gust given (as after chapter 10) and taken in hand with the swap key, at the ice mites');
const e1 = await ev(() => { const G = game, h = G.hero, c = h.combat; h.arms.wind = true; h.mp = h.mpMax; h.invuln = 99; if (G.gadgets) G.gadgets.protectT = 0;
  for (let i = 0; i < 16 && c.weapon !== 'wind'; i++) P.tap('KeyR', 0.12);
  const m = G.enemies.find((e) => /^imite/.test(e.def?.id || '') && e.present && e.alive); m.state = 'idle'; m.coolT = 2;
  const a = 1.2, x = m.pos.x - Math.sin(a) * 3.2, z = m.pos.z - Math.cos(a) * 3.2; T.stand(x, z, m.pos.x, m.pos.z);
  m.state = "idle"; m.coolT = 2; T.face(m.pos.x, m.pos.z);   // (turned to it again: it moved while he stepped in)
  const d0 = Math.hypot(m.pos.x - h.pos.x, m.pos.z - h.pos.z), hp0 = m.hp, mp0 = h.mp; T.cast();
  const kb = Math.hypot(m.kb.x, m.kb.y); window._m = m;
  return { w: c.weapon, d0: +d0.toFixed(2), kb: +kb.toFixed(1), hp: m.hp === hp0, mp: +(mp0 - h.mp).toFixed(1), stats: { ...G.wind.stats }, bands: G.wind.bands.length };
});
await shot('11-wind-on-enemy.png');
Object.assign(e1, await ev(() => { const G = game, h = G.hero, m = window._m; G.step(0.35); return { d1: +Math.hypot(m.pos.x - h.pos.x, m.pos.z - h.pos.z).toFixed(2) }; }));
check('the gust on an ice mite (SWAP, ATTACK): pushed well back, unhurt; 2 magic; the swirls in the air', e1.w === 'wind' && e1.d1 > e1.d0 + 1.2 && e1.hp && e1.mp === 2 && e1.stats.pushed >= 1, e1);
const e2 = await ev(() => { const G = game, h = G.hero, mp0 = h.mp; h.angle += Math.PI; G.step(0.05);
  const any = G.wind.reach({ x: Math.sin(h.angle), z: Math.cos(h.angle) }).any; T.cast(); return { any, mp: +(mp0 - h.mp).toFixed(1) }; });
check('the gust at nothing: a puff, no magic spent (as the lightning with no target)', !e2.any && e2.mp === 0, e2);
await ev(() => { const G = game, h = G.hero; h.arms.wind = false; h.invuln = 0; h.combat.equip('sword'); });

// ================================================================ chapter 10: the wind gust
iso('chapter 10 staged (expanded campaign): the valve room steady (og_steady), Gilbert\'s thanks ahead; home on Citadel');
const w1 = await ev(([c10]) => { const G = game, f = G.flags; G.regions.ensure('citadel', 'test'); T.stage('throttle', c10, (G) => { G.hero.arms.wind = false; });
  G.exitRoom({ x: -46, z: -50, a: Math.PI }, true); P.settle(); T.found();
  const b = P.npc('bersimon'), F = G.story.sp613.fort; _said.length = 0;
  return { ber: !!b?.present, bd: +Math.hypot(b.pos.x - F.door.x, b.pos.z - F.door.z).toFixed(1), fire: !!F && F.flames[0].visible, obj: T.obj() }; }, [C10]);
check('ch10: Bersimon by the fortress shelter, the straw smouldering in its doorway', w1.ber && w1.bd < 8 && w1.fire, w1);
const w2 = await ev(() => { const G = game, F = G.story.sp613.fort; const r = P.go(F.door.x + 5, F.door.z + 9, { tol: 1, stopOnTrans: true }); return { r: r.r, st: G.state }; });
await shot('06-ch10-bersimon-scene.png');
const seenW = await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'found' && G.state !== 'play'; i++) { if (G.state === 'dialog') P.tap('KeyE', 0.12); else G.step(0.1); } return G.state; });
await shot('07-ch10-wind-received.png');
const w2b = await ev(() => { const G = game, f = G.flags, h = G.hero; T.found(); for (let i = 0; i < 25; i++) G.step(0.1);
  return { learn: !!f.sp_c10learn, wind: h.arms.wind, w: h.combat.weapon, mp: h.mp === h.mpMax, how: _toasts.includes('sp_how_wind'), said: _said.slice(), obj: T.obj(), pill: document.querySelector('#weapon .name')?.textContent, ammo: document.querySelector('#weapon .ammo')?.textContent }; });
check('ch10 walking up to the shelter (WALK): Bersimon teaches the gust; it is in his hand; how to use it', w2.st === 'dialog' && seenW === 'found' && w2b.learn && w2b.wind && w2b.w === 'wind' && w2b.mp && w2b.how && w2b.said.some((l) => /blows out small fires/.test(l)), { w2, seenW, w2b });
check('ch10: the objective is the shelter\'s smoke; the HUD pill reads Wind Gust, 2 magic', /smoke/i.test(w2b.obj) && w2b.pill === 'Wind Gust' && w2b.ammo === '✦2', w2b);
await shot('12-hud-wind-pill.png');
const w3 = await ev(() => { const G = game, f = G.flags; _said.length = 0; P.talk('gilbert'); return { thanks: !!f.og_thanks, said: _said.slice() }; });
check('ch10 Gilbert before the smoke is cleared (TALK): "smoke first"; his thanks wait', !w3.thanks && w3.said.some((l) => /Smoke first/.test(l)), w3);
await shot('08-ch10-fire-before.png');
const w4 = await ev(() => { const G = game, f = G.flags, h = G.hero, F = G.story.sp613.fort; const a = 0.3, x = F.fireAt.x + Math.sin(a) * 3.2, z = F.fireAt.z + Math.cos(a) * 3.2;
  P.go(x, z, { tol: 0.5 }); T.face(F.fireAt.x, F.fireAt.z); const mp0 = h.mp; T.cast();
  return { fire: !!f.sp_c10fire, fan: !!f.sp_c10fan, mp: +(mp0 - h.mp).toFixed(1), flames: F.flames[0].visible, hits: G.wind.stats.lastHits }; });
await shot('09-ch10-wind-on-fire.png');
check('ch10 the gust at the straw (ATTACK): out (the flames gone), 2 magic; the fan round the side untouched', w4.fire && !w4.fan && !w4.flames && w4.mp === 2, w4);
await ev(() => { game.step(1.2); P.settle(); });   // (his line after the fire, read)
// no dead end mid-puzzle: a save between the fire and the fan, the page reloaded, Continue (the gust kept, the fan still to do)
iso('a save between the fire and the fan, written by the game; the page reloaded; Continue');
const sv = await ev(() => game.save(false));
await open(page, '?closeup613w1=old&nocine'); await menu(page, 'continue'); await helpers();
const w4s = await ev((sv) => { const G = game, f = G.flags, h = G.hero; for (let i = 0; i < 20; i++) G.step(0.1); P.settle(); const F = G.story.sp613.fort, b = P.npc('bersimon'), S = G.wind.site('c10fan');
  for (let k = 0; k < 12 && h.combat.weapon !== 'wind'; k++) P.tap('KeyR', 0.15);
  return { sv, key: f.chapterKey, wind: !!h.arms.wind, w: h.combat.weapon, learn: !!f.sp_c10learn, fire: !!f.sp_c10fire, flames: !!F?.flames[0].visible, fanOpen: !!S && !S.done() && S.when(), ber: !!b?.present && Math.hypot(b.pos.x - F.door.x, b.pos.z - F.door.z) < 8, thanks: !!f.og_thanks, obj: T.obj() }; }, sv);
check('Continue between the fire and the fan: the gust kept (in hand by the swap key), the straw out, the fan still to blow, Bersimon at the shelter, the smoke objective', w4s.key === 'throttle' && w4s.wind && w4s.w === 'wind' && w4s.learn && w4s.fire && !w4s.flames && w4s.fanOpen && w4s.ber && !w4s.thanks && /smoke/i.test(w4s.obj), w4s);
const w5 = await ev(() => { const G = game, f = G.flags, h = G.hero, F = G.story.sp613.fort; _said.length = 0;
  // (a spot beside the stack, 70-90 degrees off its face: the first one he can walk to)
  const S = G.wind.site('c10fan'), fx = S.face.x, fz = S.face.z, c = [[1, 0], [1, 0.35], [-1, 0], [-1, 0.35]].map(([a, b]) => ({ x: S.x + (fz * a + fx * b) * 3.2, z: S.z + (-fx * a + fz * b) * 3.2 }))
    .find((q) => { P.go(q.x, q.z, { tol: 0.5, maxT: 25 }); return Math.hypot(h.pos.x - q.x, h.pos.z - q.z) < 0.9; }) || {};
  T.face(S.x, S.z); const R = G.wind.reach({ x: Math.sin(h.angle), z: Math.cos(h.angle) }); const mp0 = h.mp; T.cast(); G.step(1.0); P.settle();
  return { at: [+h.pos.x.toFixed(1), +h.pos.y.toFixed(1), +h.pos.z.toFixed(1)], want: c.x != null ? [+c.x.toFixed(1), +c.z.toFixed(1)] : null, S: [+S.x.toFixed(1), +S.y.toFixed(1), +S.z.toFixed(1)], R: { glance: R.glance.map((x) => x.id), sites: R.sites.map((x) => x.id) }, fan: !!f.sp_c10fan, rattle: !!f.sp_c10rattle, mp: +(mp0 - h.mp).toFixed(1), said: _said.slice() }; });
check('ch10 the gust across the fan (from the door side): it only rattles, costs nothing, and a line says to blow into its blades from the side', !w5.fan && w5.rattle && w5.mp === 0 && w5.said.some((l) => /straight into the blades/.test(l)), w5);
const w6 = await ev(() => { const G = game, f = G.flags, h = G.hero, S = G.wind.site('c10fan'); _said.length = 0;
  P.go(S.x + S.face.x * 3.4, S.z + S.face.z * 3.4, { tol: 0.5 }); T.face(S.x, S.z); const mp0 = h.mp; T.cast();
  return { fan: !!f.sp_c10fan, done: !!f.sp_c10done, mp: +(mp0 - h.mp).toFixed(1), spin: +G.story.sp613.fort.spin.toFixed(1) }; });
await ev(() => { for (let i = 0; i < 6; i++) game.step(0.1); });
await shot('10-ch10-wind-on-fan.png');
const w6b = await ev(() => { const G = game; P.settle(); return { said: _said.slice(), obj: T.obj(), j: G.story.journal().flatMap((s) => s.lines.map((l) => l.key)) }; });
check('ch10 the gust into the fan (from the side): it turns, the smoke goes up the stack; Bersimon\'s word', w6.fan && w6.done && w6.mp === 2 && w6.spin > 2 && w6b.said.some((l) => /Gilbert/.test(l)), { w6, w6b });
const w7 = await ev(() => { const G = game, f = G.flags; P.talk('gilbert'); for (let i = 0; i < 40 && G.state !== 'play'; i++) P.settle(); return { thanks: !!f.og_thanks, zoe: !!f.th_zoeGo }; });
check('ch10 Gilbert after (TALK): his thanks, and the chapter goes on (Zoé\'s part)', w7.thanks && w7.zoe, w7);
const w8 = await ev(() => { const G = game; return { zoe: G.hero.body, owns: G.weapons.owns('wind'), inCycle: G.hero.combat.cycleList().includes('wind') }; });
check('ch10 while Zoé plays: the gust is not hers', w8.zoe === 'zoe' && !w8.owns && !w8.inCycle, w8);

// ---- the wheel with the gust in it
const h1 = await ev(() => { const G = game, h = G.hero; h.swapBody?.('twinsen'); h.hasBall = true; G.step(0.2); h.combat.equip('ball'); G.step(0.1);
  const I = G.input; I.keys.add('KeyG'); G.step(0.15); const el = document.querySelector('#wsel .slot[data-dir="lu"]'); const out = { slot: !!el, has: el?.textContent || '' };
  I.keys.add('ArrowLeft'); I.keys.add('ArrowUp'); G.step(0.05); return out; });
await shot('13-hud-wheel-wind.png');
const h1b = await ev(() => { const G = game, I = G.input; I.keys.delete('ArrowLeft'); I.keys.delete('ArrowUp'); I.keys.delete('KeyG'); G.step(0.15); return { w: G.hero.combat.weapon }; });
check('the weapon wheel (HOLD G): the gust has its own slot beside the lightning', h1.slot && /Wind Gust/.test(h1.has), { h1, h1b });

// ================================================================ the later uses (optional)
iso('the later uses: the desert and the Hamalayi reached by the room switch (their crossings: their own suites)');
const l1 = await ev(() => { const G = game, f = G.flags, h = G.hero; G.regions.ensure('desert', 'test'); G.enterRoom('desert', { x: 3413, z: 41 }, true); P.settle(); G.story.sp613.ensureLaterBuilt();
  const L = G.story.sp613.later.find((o) => o.id === 'drift'); _said.length = 0; P.use(L.x, L.z, { kind: 'sp_later', near: 1.6 }); const look = _said.slice();
  h.combat.equip('wind'); h.mp = h.mpMax; const c0 = h.coins; T.stand(L.x, L.z - 3.4, L.x, L.z); T.cast(); G.step(0.8); P.settle(); const half = !!f.sp_l_drift1 && !f.sp_l_drift;
  T.cast(); G.step(0.8); return { look, half, c0, L: { x: L.x, z: L.z } }; });
await shot('14-later-drift.png');
const l1b = await ev(() => { const G = game, f = G.flags; P.settle(); return { done: !!f.sp_l_drift, coins: G.hero.coins, toast: _toasts.includes('a_toast_kashes') }; });
check('later use 1 (desert, behind the condenser hall): two gusts clear the drift, the old locker pays 30 kashes, once', l1.look.some((l) => /gust would shift/.test(l)) && l1.half && l1b.done && l1b.coins === l1.c0 + 30, { l1, l1b });
const l2 = await ev(() => { const G = game, f = G.flags, h = G.hero; G.regions.ensure('hamalayi', 'test'); G.enterRoom('hamalayi', { x: 4300, z: 75 }, true); P.settle(); G.story.sp613.ensureLaterBuilt();
  const S = G.wind.site('l_wheel'); h.mp = h.mpMax; _said.length = 0;
  // across its vanes first, then into them
  T.stand(S.x - S.face.z * 3.5, S.z + S.face.x * 3.5, S.x, S.z); T.cast(); G.step(0.8); P.settle(); const side = { wheel: !!f.sp_l_wheel, said: _said.slice() };
  const cl0 = h.clovers; T.stand(S.x + S.face.x * 3.6, S.z + S.face.z * 3.6, S.x, S.z); T.cast(); G.step(0.6); return { side, cl0 }; });
await shot('15-later-wheel.png');
const l2b = await ev(() => { const G = game, f = G.flags; P.settle(); return { wheel: !!f.sp_l_wheel, clovers: G.hero.clovers, kashes: _toasts.includes('toast_clover_kashes') }; });
check('later use 2 (the Hamalayi\'s glider field): across the vanes it creaks; into them the wind wheel turns, and its box gives a clover leaf', !l2.side.wheel && l2.side.said.some((l) => /Into the vanes/.test(l)) && l2b.wheel && (l2b.clovers === l2.cl0 + 1 || l2b.kashes), { l2, l2b });
iso('later use 3: chapter 14 (the network) staged with its ridge mites out (c10_pim)');
const l3 = await ev(() => { const G = game, f = G.flags, h = G.hero; T.stage('network', { c10_started: true, c10_pim: true }); G.story.refreshCast();
  P.settle(); const m = G.enemies.find((e) => /^nmite/.test(e.def?.id || '') && e.present && e.alive); if (!m) return { m: false };
  const sc = P.sceneOf(m.pos.x, m.pos.z); if (sc && sc !== P.here()) G.enterRoom(sc, { x: m.pos.x + 6, z: m.pos.z }, true);
  T.stand(m.pos.x + 6, m.pos.z, m.pos.x, m.pos.z); P.settle(); for (let i = 0; i < 6; i++) G.step(0.1);
  return { m: true, ridge: !!f.sp_l_ridge, toast: _toasts.includes('sp_l_toast_ridge'), st: G.state, key: G.story.sp613.key, wind: !!h.arms.wind, body: h.body, d: +h.distTo(m).toFixed(1), room: G.room?.id ?? null }; });
check('later use 3 (chapter 14\'s ridge): with the gust in hand, a word that it pushes the mites back (once)', l3.m && l3.ridge && l3.toast, l3);

// ================================================================ old saves
iso('old saves: flags staged as a save from before SPELLS-613 would hold them, then the load\'s applyFlags');
const o1 = await ev(() => { const G = game, h = G.hero, out = {}; const run = (key, flags, arms) => { _toasts.length = 0; Object.assign(h.arms, arms); for (const k of Object.keys(G.flags)) if (/^(c4_|c6_|og_|th_|sp_)/.test(k)) delete G.flags[k]; T.stage(key, flags); P.settle(); for (let i = 0; i < 3; i++) G.step(0.1); return { l: h.arms.lightning, p: h.arms.protect, w: !!h.arms.wind, toast: _toasts.includes('sp_toast_catch') }; };
  out.steam = run('steam', {}, { lightning: false, protect: false, wind: false });
  out.dig = run('dig', { c4_started: true, c4_notebook: true, c4_digOpen: true }, { lightning: false, protect: false, wind: false });
  out.obs = run('observatory', {}, { lightning: false, protect: false, wind: false });
  out.pass = run('pass', { c6_started: true, c6_trip1: true }, { lightning: false, protect: false, wind: false });
  out.thr0 = run('throttle', { og_started: true }, { lightning: false, protect: false, wind: false });
  out.thr = run('throttle', { og_started: true, og_steady: true, og_thanks: true }, { lightning: false, protect: false, wind: false });
  out.bal = run('ballastra', {}, { lightning: false, protect: false, wind: false });
  G.flags.exp_base = 1; delete G.flags.exp; out.base = run('network', {}, { lightning: false, protect: false, wind: false }); delete G.flags.exp_base; G.flags.exp = 1;
  out.keep = run('dig', { c4_started: true }, { lightning: true, protect: true, wind: false });
  return out; });
check('old save past chapter 4 (chapter 5, or the dig already open): the lightning given, with one toast', o1.steam.l && o1.steam.toast && o1.dig.l && !o1.dig.p, o1);
check('old save past chapter 6 (chapter 7, or the first trip made): the ward given', o1.obs.p && o1.pass.p && !o1.pass.w, o1);
check('old save past chapter 10 (Ballastra; Gilbert thanked; a base-game save at its chapter 10, the network): the gust given; not before', o1.bal.w && o1.thr.w && o1.base.w && !o1.thr0.w && o1.bal.toast, o1);
check('an owner keeps what he has (no toast, nothing taken)', o1.keep.l && o1.keep.p && !o1.keep.w && !o1.keep.toast, o1);
// a real Save & Continue: a chapter-11 save without the gust, written by the game and loaded from the title
iso('a real save and Continue: chapter 11 (Ballastra) staged without the gust, saved by the game, the page reloaded');
await ev(() => { const G = game, h = G.hero; h.arms.wind = false; h.arms.lightning = false; T.stage('ballastra', {}); P.settle(); h.arms.wind = false; h.arms.lightning = false; return G.save(false); }).then((r) => console.log('save: ' + JSON.stringify(r)));
await open(page, '?closeup613w1=old&nocine'); await menu(page, 'continue'); await helpers();
const o2 = await ev(() => { const G = game; for (let i = 0; i < 30; i++) G.step(0.1); P.settle(); return { key: G.flags.chapterKey, w: !!G.hero.arms.wind, l: G.hero.arms.lightning, toast: [...document.querySelectorAll('#toasts *, .toast')].map((e) => e.textContent).join(' | ') }; });
check('Continue of that save: the gust and the lightning given on load', o2.key === 'ballastra' && o2.w && o2.l, o2);

}

// ================================================================ ?spells613=old
if (PART !== 'new') {
iso('?spells613=old: a fresh browser and page, the same staging');
if (PART !== 'old') { await browser.close(); ({ browser, page } = await launch()); }
await open(page, '?closeup613w1=old&nocine&spells613=old'); await menu(page, 'new'); await helpers();
const q1 = await ev(([b, c4, c6, c6t, c10]) => {
  const G = game, f = G.flags, h = G.hero, out = {}; P.settle(); Object.assign(f, b); h.hasBall = true; h.hasSword = true;
  G.regions.ensure('desert', 'test'); T.stage('dig', c4, (G) => { G.hero.arms.lightning = false; });
  const gate = G.rooms.desert.dig.gate; G.enterRoom('desert', { x: gate.x - 2, z: gate.z + 1.5 }, true); P.settle();
  P.use(gate.x, gate.z, { kind: 'c4gate' }); out.keypad = G.state === 'shop'; if (out.keypad) P.tap('Escape', 0.1); P.settle(); out.ask = !!f.sp_c4ask;
  G.regions.ensure('hamalayi', 'test'); T.stage('pass', { ...c6, ...c6t }, (G) => { G.hero.arms.protect = false; }); G.story.refreshCast();
  const p = G.rooms.hamalayi.line.crank.touch(); G.enterRoom('hamalayi', { x: p.front.x + 1.5, z: p.front.z + 1 }, true); P.settle();
  P.use(p.front.x, p.front.z, { kind: 'ps_winch' }); out.boarded = G.story._ps?.boarded ?? null; out.ward = h.arms.protect;
  const k = P.npc('keraooc'); out.kerHere = !!k?.present && Math.hypot(k.pos.x - p.front.x, k.pos.z - p.front.z) < 60;
  G.regions.ensure('citadel', 'test'); T.stage('throttle', c10); G.exitRoom({ x: -46, z: -50, a: Math.PI }, true); P.settle();
  out.fort = !!G.story.sp613.fort; const b2 = P.npc('bersimon'); out.berAtFort = !!b2?.present && Math.hypot(b2.pos.x + 50, b2.pos.z + 71) < 15;
  P.talk('gilbert'); for (let i = 0; i < 40 && G.state !== 'play'; i++) P.settle(); out.thanks = !!f.og_thanks;
  h.swapBody?.('twinsen'); T.stage('ballastra', {}); out.wind = !!h.arms.wind; out.keys = Object.keys(h.arms).includes('wind');
  out.cycle = h.combat.cycleList().includes('wind'); h.combat.equip('ball'); const I = G.input; I.keys.add('KeyG'); G.step(0.15); out.lu = !!document.querySelector('#wsel .slot[data-dir="lu"]'); I.keys.delete('KeyG'); G.step(0.15);
  return out; }, [base, C4, C6, C6T, C10]);
check('?spells613=old: the dig\'s keypad at once (no lightning step); the winch boards (no ward scene, Ker\'aooc at the School)', q1.keypad && !q1.ask && q1.boarded === 1 && !q1.ward && !q1.kerHere, q1);
check('?spells613=old: no shelter fire, no Bersimon there, Gilbert thanks at once; no gust on any save, none in the cycle or the wheel', !q1.fort && !q1.berAtFort && q1.thanks && !q1.wind && !q1.keys && !q1.cycle && !q1.lu, q1);

}

done(); await browser.close();
