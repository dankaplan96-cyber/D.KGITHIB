// LIFE-165 phase B, the Temple of Bù (src/game/story/life165e.js): the quest "Box Thirty-One" and mini-boss B2, the pad
// crawler. Short, from saves (each part loads a fixture with the flags it needs, him at a cell), then by the game's own
// movement and keys (the player harness walks him, presses E, talks, throws the ball; a charged throw is F held):
//   1  chapter 4, the upper hall: Vera is a box short (l165_bu1); the hoist's brake pulled, he knows how it went (l165_bu2)
//   2  the pit below the hoist: the cart righted (TEMPLE-163b's), box 31 under it; E: taken, warm (l165_bu3, inventory)
//   3  back to Vera: logged, 10 kashes (l165_bu4 = 1), the box on her table; after the order, her note's P.S. and the box
//      on Odo's window, his line; another way: she has gone before it was found, the note tells of it, the tin pays
//   4  chapter 5, the ship hall: the crawler on its nest over the spanner (not offered); quiet at the steel doors; it wakes
//      on its floor; a plain ball glances; the slam ring; the walkway out of its reach; a charged ball from range counts;
//      walked out and back: on the nest
//      at full; a lost fight is the game's Game Over → Retry, the crawler on the nest; four heavy blows (charged throws):
//      the mites at two, beaten at four (l165_b_crawler), the spanner offered, nothing of the fight in the save
//   5  chapter 6: Odo with his lamp at the bridge's foot (his booth's self hidden), his lines; the hatch line
//   0  ?life165e=old: no box, no crawler, Vera's own lines; a save in the ship hall loads and walks out. ?life165=old too.
//      ?temple163b=old: no lever or cart, so no quest
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); await ev(HELP); };
// a save from a fixture (its own chapter, or `ch`), these flags, him at (room, cell)
const into = (fix, room, cell, flags, ch) => ev(async ({ base, room, cell, flags, ch }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false);
  const s = JSON.parse(base), f = s.flags;
  for (const k of Object.keys(f)) if (k.startsWith('l165_bu') || k === 'l165_b_crawler' || k.startsWith('t163_bc')) delete f[k];
  if (ch) { f.chapterKey = ch; f.chapter = G.story.chapters.findIndex((c) => c.key === ch); }
  if (ch === 'dig') { delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true; delete f.c5_planned; }
  for (const [k, v] of Object.entries(flags)) { if (v === null) delete f[k]; else f[k] = v; }
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); window.SAID.length = 0;
  return { room: G.room?.id ?? null, chapter: G.story.cur?.key };
}, { base: fixture(fix), room, cell, flags, ch });
const HELP = () => {
  const G = game, S = G.story, r2 = (v) => +v.toFixed(2);
  window.SAID = [];
  for (const o of [S.l165e, S.l165, S.bu, S.t163, S.t163?.side]) { if (!o || o.__spied) continue; o.__spied = true; const f0 = o.chain.bind(o); o.chain = (a, ...r) => { window.SAID.push(...a.map((q) => q[1])); return f0(a, ...r); }; }
  const L = S.l165e;
  window.LE = {
    flags: () => Object.fromEntries(['l165_bu1', 'l165_bu2', 'l165_bu3', 'l165_bu4', 'l165_b_crawler', 't163_bcUp', 't163_bcStop'].map((k) => [k, G.flags[k] ?? null])),
    talk: (id) => { window.SAID.length = 0; const c0 = G.hero.coins; const t = P.talk(id); P.settle(); return { r: t.r, keys: window.SAID.slice(), coins: G.hero.coins - c0 }; },
    use: (x, z, kind) => { window.SAID.length = 0; const c0 = G.hero.coins; const u = P.use(x, z, { kind }); for (let i = 0; i < 60 * 8; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); } P.settle(); return { u: u.r || u, keys: window.SAID.slice(), coins: G.hero.coins - c0 }; },
    props: () => { const B = L._props, up = (o) => { if (!o) return null; const w = o.getWorldPosition(G.hero.pos.clone()); return +(w.y - G.physics.groundAt(w.x, w.z, w.y + 0.5)).toFixed(2); }; return { box: B.butemple?.box?.g.visible ?? null, table: B.buhall?.table?.visible ?? null, window: B.buhall?.window?.visible ?? null, lamp: B.bu_ship?.lamp?.visible ?? null, tableUp: up(B.buhall?.table), windowUp: up(B.buhall?.window) }; },
    items: () => S.items().map((i) => i.id),
    cell: (p) => L.cellOf(p || G.hero.pos).map(r2),
    E: () => { const E = L.E; return { E: !!E, alive: !!E?.alive, state: E?.state ?? null, blows: E?.blows ?? null, cell: E ? L.cellOf(E.pos).map(r2) : null, mites: G.enemies.filter((e) => /^l165e_mite/.test(e.id || '') && e.alive).length, bar: L._bar ?? null, room: G.room?.id }; },
    // t s of play, his life topped up (unless hurt is asked), the crawler's states and its furthest out of its ground
    watch: (t, keepHp = true) => { const seen = new Set(); let out = 0, hurt = 0; for (let s = 0; s < t; s += 1 / 30) { const h0 = G.hero.hp; if (G.state === 'dialog') P.settle(); G.step(1 / 30); if (G.hero.hp < h0) hurt++; if (keepHp) G.hero.hp = G.hero.maxHp; const E = L.E; if (!E) continue; seen.add(E.state); const [i, j] = L.cellOf(E.pos); out = Math.max(out, 4.6 - i, i - 16.8, 28.3 - j, j - 39.4); } P.settle(); return { seen: [...seen], out: r2(out), hurt }; },
    go: (c) => { const w = L.at(c); const r = P.go(w.x, w.z, { tol: 0.5, fight: false, maxT: 25 }); P.settle(); return { r: r.r, at: LE.cell() }; },
    // a heavy blow as a player lands one: F held till the charge is full (0.2 s to start it, 0.75 to fill it), let go
    // when it is in reach and open (its recovery, or coming on or rearing within 3.5 m); pressed again only once the ball is back
    // in hand (a press while it is out recalls it); up to 15 s, his life topped up
    heavy: () => { const E = L.E, b0 = E.blows, h = G.hero, C = h.combat, K = G.input.keys; const tr = [];
      for (let i = 0; i < 30 * 15 && E.alive && E.blows === b0; i++) {
        h.hp = h.maxHp; h.mp = h.mpMax; if (G.state === 'dialog') P.settle();
        const d = Math.hypot(E.pos.x - h.pos.x, E.pos.z - h.pos.z), T = C.throwing;
        // (turned toward it by the arrow keys, F kept held: P.face lets go of every key)
        let a = Math.atan2(E.pos.x - h.pos.x, E.pos.z - h.pos.z) - h.angle; a = Math.atan2(Math.sin(a), Math.cos(a));
        K.delete('ArrowLeft'); K.delete('ArrowRight'); if (Math.abs(a) > 0.08) K.add(a > 0 ? 'ArrowLeft' : 'ArrowRight');
        if (!T) { if (G.ball.state === 'idle' && !C.busy) { K.add('KeyF'); G.input.taps.add('KeyF'); tr.push('p'); } }
        else if (!T.released) { if (T.full && (E.state === 'recover' || (/chase|windup/.test(E.state) && d < 3.5))) { K.delete('KeyF'); tr.push('r' + E.state[0] + d.toFixed(1)); } else K.add('KeyF'); }
        G.step(1 / 30);
      }
      K.delete('KeyF'); K.delete('ArrowLeft'); K.delete('ArrowRight'); for (let i = 0; i < 20; i++) { h.hp = h.maxHp; G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
      return { b0, b1: L.E?.blows ?? null, alive: !!L.E?.alive, st: L.E?.state, tr: tr.slice(-8).join(' ') }; },
    // a plain ball as he would throw it: once he sees it (the hall's stone blocks stand between at times), 2.5-6 m off
    plain: () => { const E = L.E, b0 = E.blows, h = G.hero; let gl = 0, d = null; const g0 = L.glance.bind(L); L.glance = () => { gl++; return g0(); };
      for (let i = 0; i < 30 * 8 && d === null; i++) { h.hp = h.maxHp; const dd = Math.hypot(E.pos.x - h.pos.x, E.pos.z - h.pos.z); if (G.targeting.visible(E, 9) && dd > 2.5 && dd < 6 && G.ball.state === 'idle') { d = +dd.toFixed(2); P.throwAt(E.pos.x, E.pos.z); } else G.step(1 / 30); }
      L.glance = g0; h.hp = h.maxHp; P.settle(); return { b0, b1: L.E?.blows, gl, d }; },
    // a heavy blow from range: from a cell 5.6-7.2 m off its nest with the way between clear, charged as it comes, let go
    // 4.5-6.5 m off while he sees it
    range: () => { const ph = G.physics, E = L.E, cells = [];
      for (let i = 4; i <= 17; i += 0.5) for (let j = 28.5; j <= 39; j += 0.5) { const w = L.at([i, j]), y = ph.groundAt(w.x, w.z, E.pos.y + 1); if (Math.abs(y - E.pos.y) > 0.2) continue; const d = Math.hypot(w.x - E.pos.x, w.z - E.pos.z); if (d < 5.6 || d > 7.2) continue;
        let ok = true; for (let k = 0; k <= 4 && ok; k++) { const t = (k / 4) * 0.7; ok = ph.lineOfSight(w.x, y + 1.2, w.z, E.pos.x + (w.x - E.pos.x) * t, E.pos.y + 0.8, E.pos.z + (w.z - E.pos.z) * t); }
        if (ok) cells.push([i, j, d]); }
      const c = cells.sort((p, q) => Math.abs(p[2] - 6.6) - Math.abs(q[2] - 6.6))[0]; if (!c) return { cell: null };
      const h = G.hero, C = h.combat, K = G.input.keys, b0 = E.blows, w = L.at([c[0], c[1]]); P.go(w.x, w.z, { tol: 0.3, fight: false, maxT: 25 }); P.settle();
      let rel = null; const lt = G.ball.launch.bind(G.ball); G.ball.launch = (hh, b, lv, op) => { rel = { d: +Math.hypot(E.pos.x - h.pos.x, E.pos.z - h.pos.z).toFixed(2), st: E.state, charged: !!op?.charged }; return lt(hh, b, lv, op); };
      for (let i = 0; i < 30 * 14 && !rel; i++) { h.hp = h.maxHp; h.mp = h.mpMax; if (G.state === 'dialog') P.settle();
        const T = C.throwing, d = Math.hypot(E.pos.x - h.pos.x, E.pos.z - h.pos.z);
        if (!T) { if (E.state === 'chase' && d <= 8.5 && G.ball.state === 'idle' && !C.busy) { P.face(E.pos.x, E.pos.z); K.add('KeyF'); G.input.taps.add('KeyF'); } }
        else if (!T.released) { if (T.full && d >= 4.5 && d <= 6.5 && G.targeting.visible(E, 9)) K.delete('KeyF'); else K.add('KeyF'); }
        G.step(1 / 30); }
      K.delete('KeyF'); G.ball.launch = lt; for (let i = 0; i < 45; i++) { h.hp = h.maxHp; G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
      return { cell: c.slice(0, 2), rel, b0, b1: E.blows }; },
  };
};

// ================================================================ 1 Vera, the brake
await boot('base-07.save.json');
let r = await into('base-07.save.json', 'buhall', [56.5, 10.4], {}, 'dig');
check('1 a chapter 4 save in the upper hall by Vera\'s table: loads there', r.room === 'buhall' && r.chapter === 'dig', r);
r = await ev(() => ({ t: LE.talk('bu_vera'), f: LE.flags() }));
check('1 Vera: box 31 rode off in the cart when the floor shook, down the staff hoist (l165_bu1)', r.t.keys.includes('l165e_ve_31') && r.t.keys.includes('l165e_ve_hoist') && r.f.l165_bu1 === true, r);
r = await ev(() => { const a = LE.talk('bu_vera'), b = LE.talk('bu_vera'); return [...a.keys, ...b.keys]; });
check('1 Vera again: every other talk, a reminder; her own lines between', r.includes('l165e_ve_remind') && r.some((k) => /^bu_vr_/.test(k)), r);
r = await into('base-07.save.json', 'buhall', [42.5, 14.5], { l165_bu1: true }, 'dig');
r = await ev(() => { const U = game.rooms.buhall.t163b; return { ...LE.use(U.lever.x, U.lever.z, 't163b'), f: LE.flags() }; });
check('1 the hoist\'s brake (TEMPLE-163b\'s lever): the chains run down slack; "It went down. So will I, when the stair lets me." (l165_bu2)', r.f.t163_bcStop === true && r.f.l165_bu2 === true && r.keys.includes('t163b_tw_bc_slack') && r.keys.includes('l165e_tw_brake_shut'), r);

// ================================================================ 2 the pit below the hoist
r = await into('base-07.save.json', 'butemple', [26.5, 12.8], { l165_bu1: true, l165_bu2: true, t163_bcStop: true }, 'dig');
r = { ...r, before: await ev(() => LE.props()) };
r = { ...r, ...(await ev(() => { const D = game.rooms.butemple.t163b; return LE.use(D.tipW.x, D.tipW.z, 't163b'); })) };
r.after = await ev(() => ({ p: LE.props(), f: LE.flags(), at: game.flags.t163_bcAt }));
check('2 the pit: the cart righted onto the hoist (it goes up: the brake is off above); box 31 where it lay under it', r.after.f.t163_bcUp === true && r.after.p.box === true, r);
r = await into('base-07.save.json', 'butemple', [26.5, 12.8], { l165_bu1: true, l165_bu2: true, t163_bcStop: true, t163_bcUp: true, t163_bcAt: 'up' }, 'dig');
r = await ev(() => { const b = game.story.l165e._props.butemple.box; return { ...LE.use(b.wx, b.wz, 'l165e'), f: LE.flags(), p: LE.props(), items: LE.items() }; });
check('2 E on the box: taken, warm to the touch (l165_bu3), in his pocket', r.f.l165_bu3 === true && r.keys.includes('l165e_tw_box') && r.p.box === false && r.items.includes('l165_box31'), r);

// ================================================================ 3 back to Vera; her note; Odo's window
r = await into('base-07.save.json', 'buhall', [56.5, 10.4], { l165_bu1: true, l165_bu2: true, l165_bu3: true, t163_bcStop: true, t163_bcUp: true, t163_bcAt: 'up' }, 'dig');
r = await ev(() => ({ t: LE.talk('bu_vera'), f: LE.flags(), p: LE.props(), items: LE.items() }));
check('3 Vera: "a hundred and fifteen metres down, and warm as a cup of tea"; 10 kashes (l165_bu4 = 1); the box on her table', r.t.keys.includes('l165e_ve_log') && r.t.coins === 10 && r.f.l165_bu4 === 1 && r.p.table === true && Math.abs(r.p.tableUp - 0.92) < 0.1 && r.p.window === false && !r.items.includes('l165_box31'), r);
r = await into('base-07.save.json', 'buhall', [57.0, 13.6], { t163_ex: true, l165_bu1: true, l165_bu2: true, l165_bu3: true, l165_bu4: 1, t163_bcStop: true, t163_bcUp: true, t163_odo: true, t163_odoT: true, t163_lt0: true, t163_lt: true, t163_ltCh: 4 });
r = { ...r, ...(await ev(() => { const s = game.room.reads.find((q) => q.id === 'bu_table'); return { ...LE.use(s.x, s.z, 'bu70_read'), p: LE.props(), crew: game.story.bu.crew() }; })) };
check('3 chapter 5 after the order (she has gone): her note, and under it "BOX 31 STAYS. ODO, IT\'S YOURS."; the box on Odo\'s window', !r.crew && r.keys.includes('bu_table') && r.keys.includes('l165e_note_stays') && r.p.window === true && Math.abs(r.p.windowUp - 1.1) < 0.1 && r.p.table === false && r.coins === 0, r);
r = await ev(() => { LE.go([55.0, 5.5]); const a = LE.talk('bu_odo'), b = LE.talk('bu_odo'); return { k: [...a.keys, ...b.keys], a: a.r, b: b.r }; });
check('3 Odo, every other talk: box 31 on his window, a tour stop', r.k.includes('l165e_od_stop') && r.k.some((k) => /^bu_od_/.test(k)), r);
r = await into('base-07.save.json', 'buhall', [57.0, 13.6], { t163_ex: true, l165_bu1: true, l165_bu3: true, t163_bcUp: true, t163_odo: true, t163_odoT: true, t163_lt0: true, t163_lt: true, t163_ltCh: 4 });
r = { ...r, ...(await ev(() => { const s = game.room.reads.find((q) => q.id === 'bu_table'); return { ...LE.use(s.x, s.z, 'bu70_read'), f: LE.flags(), p: LE.props() }; })) };
check('3 another way: she has gone before it was found; the box set on Odo\'s window as her P.S. says, her tin pays 10 (l165_bu4 = 2)', r.keys.includes('l165e_note_ps') && r.keys.includes('l165e_tw_window') && r.coins === 10 && r.f.l165_bu4 === 2 && r.p.window === true, r);
r = await into('base-07.save.json', 'buhall', [57.0, 13.6], { t163_ex: true, t163_odo: true, t163_odoT: true, t163_lt0: true, t163_lt: true, t163_ltCh: 4 });
r = { ...r, ...(await ev(() => { const s = game.room.reads.find((q) => q.id === 'bu_table'); return { ...LE.use(s.x, s.z, 'bu70_read'), f: LE.flags() }; })) };
check('3 never told by her: the note\'s P.S. tells of box 31 and the service cart (l165_bu1)', r.keys.includes('l165e_note_ps') && r.keys.includes('l165e_tw_note') && r.f.l165_bu1 === true && r.coins === 0, r);
r = await into('base-07.save.json', 'buhall', [57.0, 13.6], { c5_planned: true, t163_ex: false, t163_odo: true, t163_odoT: true, t163_lt0: true, t163_lt: true, t163_ltCh: 4 });
r = { ...r, ...(await ev(() => { const s = game.room.reads.find((q) => q.id === 'bu_table'); return { ...LE.use(s.x, s.z, 'bu70_read'), f: LE.flags(), miss: !!game.story.t163?.side?.missing?.() }; })) };
check('3 while TEMPLE-163b has Vera shut in the catacombs: her table reads as BU-70 has it, no P.S. yet, nothing paid', r.miss && !r.keys.includes('l165e_note_ps') && !r.f.l165_bu1 && r.coins === 0, r);

// ================================================================ 4 B2, the pad crawler
r = await into('base-07.save.json', 'bu_ship', [24.6, 35.5], {});
r = { ...r, e: await ev(() => LE.E()), spanner: await ev(() => game.story.l165.offered({ id: 'spanner' })) };
check('4 chapter 5, the ship hall: the crawler on its nest at the bridge\'s foot; the spanner under it not offered', r.room === 'bu_ship' && r.e.state === 'nest' && r.spanner === false, r);
r = await ev(() => LE.watch(4));
check('4 at the steel doors: it stays on its nest', r.seen.join() === 'nest' && r.hurt === 0, r);
r = await ev(() => { const g = LE.go([13.5, 33.5]); return { g, w: LE.watch(3), e: LE.E(), said: window.SAID.slice() }; });
check('4 on its floor: it wakes ("lit up like a lamp") and comes for him', ['chase', 'windup', 'slam', 'recover'].includes(r.e.state) && r.said.includes('l165e_tw_crawler'), r);
r = await ev(() => LE.plain());
check('4 a plain ball glances off its crest ("It shrugs that off"): no blow counted', r.d !== null && r.gl >= 1 && r.b0 === 0 && r.b1 === 0, r);
r = await ev(() => { const seen = []; let hurt = 0, ring = false; for (let s = 0; s < 12; s += 1 / 30) { const E = game.story.l165e.E, h = game.hero, h0 = h.hp; if (game.state === 'dialog') P.settle(); game.step(1 / 30); if (E.ring.visible) ring = true; if (h.hp < h0) hurt++; h.hp = h.maxHp; if (seen[seen.length - 1] !== E.state) seen.push(E.state); if (seen.includes('recover') && hurt) break; } P.settle(); return { seen, ring, hurt }; });
check('4 standing in its reach: it rears, the ring spreads on the floor, it slams (he is hurt), then it is open', r.ring && r.seen.includes('windup') && r.seen.includes('slam') && r.seen.includes('recover') && r.hurt > 0, r);
r = await ev(() => { const g = LE.go([23.2, 31.0]); return { g, w: LE.watch(8, false), e: LE.E() }; });
check('4 on the walkway (the way between the steel doors and the hatch): out of its reach; it goes back to its nest', r.w.hurt === 0 && r.w.out <= 0.05 && ['home', 'nest'].includes(r.e.state), r);
r = await ev(() => LE.range());
check('4 a charged ball from range (5-6 m, the way clear): it reaches its crest, a heavy blow counted', !!r.cell && r.rel?.charged && r.rel.d >= 4.5 && r.b0 === 0 && r.b1 === 1, r);
r = await ev(() => { LE.watch(1); const h = []; for (let k = 0; k < 8 && game.story.l165e.E.blows < 2; k++) h.push(LE.heavy()); LE.watch(2); return { h, e: LE.E() }; });
check('4 two heavy blows (charged throws): staggered and counted; it calls two mites from under the pad', r.e.blows === 2 && r.e.mites >= 1, r);
r = await ev(() => { const P0 = LE.go([23.2, 35.5]); const x = game.room.exits.find((q) => q.room === 'butemple'); const t = P.through(x.x, x.z); P.settle(); const out = { room: game.room?.id, e: LE.E(), killed: game.killed.filter((k) => /^l165e/.test(k)) };
  const y = game.room.exits.find((q) => q.room === 'bu_ship'); P.through(y.x, y.z); P.settle(); return { out, back: LE.E(), P0, t: t.r }; });
check('4 walked out mid-fight, and back: no crawler or mites left behind; on its nest again at full (nothing of the fight kept)', r.out.room === 'butemple' && !r.out.e.E && r.out.e.mites === 0 && r.out.killed.length === 0 && r.back.state === 'nest' && r.back.blows === 0 && r.back.mites === 0, r);
// a lost fight: the game's Game Over → Retry
r = await ev(() => { const h = game.hero; LE.go([12.0, 31.0]); h.clovers = 0; h.invuln = 0;
  for (let i = 0; i < 1800 && game.state !== 'gameover'; i++) { if (game.state === 'play' && !h.dead) h.hp = Math.min(h.hp, 1); if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(1 / 30); }
  return { state: game.state, e: LE.E() }; });
check('4 a lost fight: Game Over', r.state === 'gameover', r);
{ const reloaded = page.waitForEvent('load', { timeout: 300000 }); await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded; }
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
await ev(() => { game.testFreeze = true; }); await page.addScriptTag({ path: HARNESS }); await ev(() => { game.step(0.3); P.settle(); }); await ev(HELP);
r = await ev(() => ({ e: LE.E(), f: LE.flags(), hp: game.hero.hp, max: game.hero.maxHp, at: LE.cell() }));
check('4 Retry: in the ship hall, the crawler on its nest at full, his life full, nothing beaten', r.e.room === 'bu_ship' && r.e.state === 'nest' && r.e.blows === 0 && r.hp === r.max && !r.f.l165_b_crawler, r);
// the fight to its end
r = await into('base-07.save.json', 'bu_ship', [24.6, 35.5], {});
r = await ev(() => { LE.go([13.5, 33.5]); LE.watch(2); const h = []; for (let k = 0; k < 8 && game.story.l165e.E?.alive; k++) h.push(LE.heavy()); LE.watch(3); return { h, e: LE.E(), f: LE.flags(), said: window.SAID.slice(), killed: game.killed.filter((k) => /^l165e/.test(k)), spanner: game.story.l165.offered({ id: 'spanner' }) }; });
check('4 four heavy blows: its crystals shatter, beaten (l165_b_crawler); the mites go with it; no boss bar; the spanner offered', r.f.l165_b_crawler === true && !r.e.alive && r.e.mites === 0 && r.e.bar === null && r.said.includes('l165e_tw_won') && r.spanner === true && r.killed.length === 0, r);
r = await ev(() => { const s = game.story.l165.thingsHere().find((q) => q.id === 'spanner'); const u = LE.use(s.x, s.z, 'l165'); return { u, f: !!game.flags.l165_spanner, items: LE.items() }; });
check('4 the spanner at the bridge\'s foot, taken (phase A\'s, for Nell)', r.f && r.items.includes('l165_spanner'), r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { f: Object.keys(s.flags).filter((k) => /^l165_(bu|b_crawler)/.test(k)), killed: (s.killed || []).filter((k) => /l165e/.test(k)) }; });
check('4 the save holds l165_b_crawler of the fight, no crawler or mite in its beaten list', r.f.includes('l165_b_crawler') && r.killed.length === 0, r);

// ================================================================ 5 chapter 6: Odo at the bridge's foot
await browser.close();
({ browser, page } = await launch());
await boot('base-09.save.json');
r = await into('base-09.save.json', 'bu_ship', [24.6, 35.5], { l165_b_crawler: true });
r = { ...r, e: await ev(() => LE.E()), odo: await ev(() => { const o = game.npcs.find((n) => n.def.id === 'l165_odo2'), b = game.npcs.find((n) => n.def.id === 'bu_odo'); return { twin: !!o?.present, at: o ? LE.cell(o.pos) : null, booth: !!b?.present, lamp: LE.props().lamp }; }) };
check('5 chapter 6, the crawler beaten: none in the hall; Odo with his lamp at the bridge\'s foot (his booth\'s self away)', r.room === 'bu_ship' && !r.e.E && r.odo.twin && !r.odo.booth && r.odo.lamp === true, r);
r = await ev(() => { const k = []; for (let i = 0; i < 3; i++) k.push(...LE.talk('l165_odo2').keys); return k; });
check('5 Odo: a new hall for the tour; don\'t tell the Project; not going in the craft', r.includes('l165e_od_ship1') && r.includes('l165e_od_ship2') && r.includes('l165e_od_hatch'), r);
r = await ev(() => { const x = game.room.exits.find((q) => q.room === 'bu_craft'); P.through(x.x, x.z); P.settle(); const inside = game.room?.id; const y = game.room.exits.find((q) => q.room === 'bu_ship'); window.SAID.length = 0; P.through(y.x, y.z); for (let i = 0; i < 90; i++) { game.step(1 / 30); if (game.state === 'dialog') P.settle(); } P.settle(); return { inside, room: game.room?.id, said: window.SAID.slice() }; });
check('5 out of the craft\'s hatch: Odo, from the bridge\'s foot: "I\'m not going in."', r.inside === 'bu_craft' && r.room === 'bu_ship' && r.said.includes('l165e_od_hatch'), r);
r = await into('base-09.save.json', 'bu_ship', [24.6, 35.5], {});
r = { ...r, e: await ev(() => LE.E()), twin: await ev(() => !!game.npcs.find((n) => n.def.id === 'l165_odo2')?.present) };
check('5 chapter 6, not beaten: the crawler on its nest, no Odo', r.e.state === 'nest' && !r.twin, r);
await browser.close();

// ================================================================ 0 the switches
({ browser, page } = await launch());
await boot('base-07.save.json', '&life165e=old');
r = await into('base-07.save.json', 'bu_ship', [24.6, 35.5], {});
r = { ...r, e: await ev(() => ({ on: game.story.l165e.on, E: !!game.story.l165e.E, enemies: game.enemies.filter((e) => /^l165e/.test(e.id || '')).length })) };
r.out = await ev(() => { const x = game.room.exits.find((q) => q.room === 'butemple'); P.through(x.x, x.z); P.settle(); return game.room?.id; });
check('0 ?life165e=old: a save in the ship hall loads, no crawler, and the steel doors take him out', r.room === 'bu_ship' && !r.e.on && !r.e.E && r.e.enemies === 0 && r.out === 'butemple', r);
r = await into('base-07.save.json', 'buhall', [56.5, 10.4], {}, 'dig');
r = await ev(() => ({ t: LE.talk('bu_vera'), f: LE.flags() }));
check('0 ?life165e=old: Vera has her own lines, no box 31', r.t.r === 'talked' && !r.t.keys.some((k) => /^l165e_/.test(k)) && !r.f.l165_bu1, r);
await browser.close();
({ browser, page } = await launch());
await boot('base-07.save.json', '&life165=old');
r = await into('base-07.save.json', 'buhall', [56.5, 10.4], {}, 'dig');
r = await ev(() => ({ on: game.story.l165e.on, t: LE.talk('bu_vera') }));
check('0 ?life165=old: this off too; Vera\'s own lines', !r.on && !r.t.keys.some((k) => /^l165e_/.test(k)), r);
await browser.close();
({ browser, page } = await launch());
await boot('base-07.save.json', '&temple163b=old');
r = await into('base-07.save.json', 'buhall', [56.5, 10.4], {}, 'dig');
r = await ev(() => ({ on: game.story.l165e.on, quest: game.story.l165e.quest(), t: LE.talk('bu_vera'), f: LE.flags() }));
check('0 ?temple163b=old: no hoist or cart, so Vera tells nothing of box 31', r.on && !r.quest && !r.t.keys.some((k) => /^l165e_/.test(k)) && !r.f.l165_bu1, r);
await browser.close();
done();
