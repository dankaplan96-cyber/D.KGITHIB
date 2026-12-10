// DOORS-613 (src/game/doors613.js; docs/lba-maturity/DEADENDS-613.md "Doors that say nothing"): every drawn door or
// sealed opening the builders marked (quiet613) is tried the game's own way: Twinsen is put on a free spot of floor
// before it, facing it, in its room; findInteractable() must offer it (kind 'shut', its id), tryInteract() must show
// its one line (text/world.js w_door_<id>), and the game must be back in play after the line. Then the same spots with
// `?doors613=old`: none of them is offered, and nothing is marked.
//   - the rooms are built behind their loading card from a chapter-12 save (base-12) and entered; Ballastra's canal is
//     set to level 1 for the lower row (its walkway is a floor only while dry);
//   - Citadel's station doors (st_control, st_office): expected only where the chapter offers no live door there;
//   - D4 (Sendell's door to the core): chapter 3's own canExit is asked from a chapter-3 save with c3_sendell unset
//     (a direct call: the room's arrival scene sets the flag before a player can reach the door in most runs);
//   - Tessa's shed (story/ballastra.js bl_sign613): the Ballastra chapter is made current by hand with the chalk read.
// QS=<query> appended. ONLY=new|old. Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign');
const QS = process.env.QS || '', ONLY = process.env.ONLY || '';
const { check, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const LINES = {
  bl_row: "Somebody's house. The door is shut.", bl_terrace: 'An old house, narrow and tall. Shut.', bl_plaza: 'The house facing the bell. Shut.',
  bl_splitter: 'The splitter house. Shut.', bl_hut: 'A small hut on the quay. Its door is shut.', st_control: "The station's control room. Locked.", st_office: "The Sunbridge Project's office. Locked.",
  e202_bulkhead: 'A bulkhead in the wall, welded shut all round.', tralu_gate: 'A barred gate in the rock. Rusted shut.',
  asylum_breach: "Where the Project's diggers broke in. Rubble, a cable, and their sign: 'Survey cut 3. Keep out.'",
  otrbar_back: 'The back door. Staff only.', p68_envoy_door: "The embassy's office. Shut.", c3_core: 'The door to the core stays shut.',
};
// room → the group to build, the ids marked there and how many
const ROOMS = [
  { room: 'bl_arches', build: ['ballastra', 'bl_arches'], want: { bl_row: 6, bl_terrace: 1, bl_plaza: 1 }, canal: 1 },
  { room: 'ballastra', build: ['ballastra'], want: { bl_hut: 1 } },
  { room: 'bl_gardens', build: ['bl_gardens'], want: { bl_splitter: 1 } },
  // (esmerbase's welded bulkhead, e202_bulkhead, is left out: ESMER-613 (b5526b561, registry row 249) made it a bolted
  //  way out by default, and DOORS-613's line stays only on the welded one, under ?esmer613=old)
  { room: 'tralucave', build: ['tralucave'], want: { tralu_gate: 1 } },
  { room: 'asylum', build: ['asylum'], want: { asylum_breach: 1 } },
  { room: 'otrbar', build: ['otrbar'], want: { otrbar_back: 1 } },
  { room: 'p68_embassy', build: ['p68'], want: { p68_envoy_door: 1 } },
];

async function boot(old, save) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&doors613=old' : '') + QS);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(save));
  await ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
    G.save = () => {};   // (nothing this test does is kept)
    window.__said = []; const say0 = G.say.bind(G);
    G.say = (name, text, ...r) => { window.__said.push({ name, text: Array.isArray(text) ? text.join(' ') : text }); return say0(name, text, ...r); };
    // a free spot of floor before the mark, at its level; he faces the mark; what is offered, what it says
    window.tryDoor = (q, use = true) => {
      const h = G.hero, P0 = G.physics; let spot = null;
      for (const r of [1.0, 1.25, 0.75, 1.5, 1.9]) { for (let k = 0; k < 16 && !spot; k++) { const a = (k / 16) * Math.PI * 2, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, y = P0.groundAt(x, z, (q.y ?? 0) + 1); if (!Number.isFinite(y) || Math.abs(y - (q.y ?? 0)) > 0.45 || P0.blockedAt(x, z, y + 0.3, 0.3)) continue; spot = { x, y, z }; } if (spot) break; }
      if (!spot) return { id: q.id, err: 'no floor before it' };
      h.pos.set(spot.x, spot.y, spot.z); h.vy = 0; h.onGround = true; h.angle = Math.atan2(q.x - spot.x, q.z - spot.z);
      G.step(0.05); h.pos.set(spot.x, spot.y, spot.z); h.angle = Math.atan2(q.x - spot.x, q.z - spot.z);
      const it = G.findInteractable(), o = { id: q.id, at: [+spot.x.toFixed(2), +spot.y.toFixed(2), +spot.z.toFixed(2)], kind: it?.kind ?? null, got: it?.id ?? null, label: it?.label ?? null, npc: it?.npc?.def?.id };
      if (!use || it?.kind !== 'shut') return o;
      const n0 = window.__said.length; G.tryInteract(); o.state = G.state; o.said = window.__said.slice(n0);
      P.settle(); o.after = G.state;
      return o;
    };
  });
  return { browser, page, ev };
}
const enter = (ev, R) => ev(async ({ R }) => {
  const G = game; G.testFreeze = false; await G.buildAreas(R.build); G.testFreeze = true;
  if (R.canal != null) { const M = await import('/src/game/ballastra/common.js'); M.BALLASTRA.arches.canal.setLevel(R.canal, true); }
  const room = G.rooms[R.room]; if (!room) return { err: 'no room ' + R.room };
  G.enterRoom(R.room, room.spawn, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.story.update = () => {}; G.doorCool = 1e9;   // (the story and the room's exits kept still while the doors are tried)
  return { room: G.room?.id, marks: (G.room?.quiet613 || []).map((q) => ({ ...q })) };
}, { R });

const SPOTFILE = path.join(os.tmpdir(), 'lba3-doors613-spots.json');   // (ONLY=old reads the last new run's places)
const SPOTS = {};   // room → the marks as the shipped build has them (the old build is tried at the same places)
if (ONLY !== 'old') {
  const { browser, ev } = await boot(false, 'base-12');
  for (const R of ROOMS) {
    const e = await enter(ev, R);
    const n = {}; for (const q of e.marks || []) n[q.id] = (n[q.id] || 0) + 1;
    check(`${R.room}: the marks are there`, !e.err && JSON.stringify(n) === JSON.stringify(R.want), { err: e.err, got: n, want: R.want });
    SPOTS[R.room] = e.marks || [];
    const res = await ev((marks) => marks.map((q) => tryDoor(q)), e.marks || []);
    for (const r of res) {
      const line = r.said?.map((s) => s.text).join(' | ');
      check(`${R.room} ${r.id} @${r.at ?? '-'}: offered, says its line, back in play`, !r.err && r.kind === 'shut' && r.got === r.id && r.said?.length === 1 && r.said[0].name === '' && line === LINES[r.id] && r.after === 'play', r);
    }
  }
  // Tessa's shed: locked (the lift not yet free), the chalk already read: the door answers with the chalk again
  const shed = await ev(async () => {
    const G = game, ch = G.story.chapters.find((c) => c.key === 'ballastra'), f = G.flags, keep = { a: f.bl_arrived, s: f.bl_sign, n: f.bl_n1, k: f.chapterKey };
    const H = (await import('/src/game/ballastra/common.js')).BALLASTRA.harbor; if (!ch || !H) return { err: 'no chapter or harbour' };
    try {
      f.chapterKey = 'ballastra'; f.bl_arrived = true; f.bl_sign = true; delete f.bl_n1; H.doors.shed.setLocked(true);
      G.enterRoom('ballastra', H.spawns.shedDoorOut, true, true); G.step(0.1);
      const p = H.spawns.shedDoorOut, h = G.hero; h.pos.x = p.x; h.pos.z = p.z; h.angle = Math.PI; G.step(0.05);
      const it = G.findInteractable(), n0 = window.__said.length; const o = { cur: G.story.cur === ch, kind: it?.kind ?? null, label: it?.label ?? null };
      if (it?.kind === 'bl_sign613') { G.tryInteract(); G.step(0.3); o.said = window.__said.slice(n0); P.settle(); o.after = G.state; }
      const T = await import('/src/game/i18n.js'); o.want = T.t('bl_sign');
      return o;
    } catch (e) { return { err: String(e?.stack || e) }; }
    finally { f.chapterKey = keep.k; f.bl_arrived = keep.a; f.bl_sign = keep.s; if (keep.n !== undefined) f.bl_n1 = keep.n; }
  });
  check("Float Harbor, Tessa's shed locked and the chalk read: the door is offered and shows the chalk", !shed.err && shed.kind === 'bl_sign613' && shed.label === 'p_door' && shed.said?.some((s) => s.text === shed.want) && shed.after === 'play', shed);
  // Citadel: the station's two doors, where the chapter has no live door
  const cit = await ev(() => {
    const G = game, st = G.world.station, out = [];
    G.exitRoom({ x: st.control.door.x, z: st.control.door.z - 3, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
    const live = [...G.story.cur.doors(), ...G.story.doors()];
    for (const [id, d] of [['st_control', st.control.door], ['st_office', st.office.door]]) { const o = tryDoor({ id, x: d.x, z: d.z, y: G.physics.groundAt(d.x, d.z - 1.2, 50) }); o.live = live.some((e) => e.x != null && Math.hypot(e.x - d.x, e.z - d.z) < 2.2); o.door = { x: d.x, z: d.z }; out.push(o); }
    return { room: G.room?.id ?? 'citadel', out };
  });
  SPOTS.citadel = cit.out.map((o) => ({ id: o.id, ...o.door }));
  for (const r of cit.out) {
    if (r.live) check(`Citadel ${r.id}: a live door stands there in this chapter, so the shut one is not offered`, r.kind !== 'shut', r);
    else check(`Citadel ${r.id} @${r.at ?? '-'}: offered, says its line, back in play`, !r.err && r.kind === 'shut' && r.got === r.id && r.said?.length === 1 && r.said[0].text === LINES[r.id] && r.after === 'play', r);
  }
  check('Citadel: at least one of the station doors is shut in this save (else the save does not test them)', cit.out.some((r) => !r.live), cit.out.map((r) => [r.id, r.live]));
  await browser.close();

  // D4: chapter 3, Sendell's chamber, her words not yet done: the door to the core refuses with its line
  const c3 = await boot(false, 'base-14-gal');
  const d4 = await c3.ev(() => {
    const G = game, ch = G.story.cur, f = G.flags, n0 = window.__said.length;
    const o = { key: ch.key, part: ch.part, sendell: !!f.c3_sendell, state: G.state };
    o.can = ch.canExit({ id: 'c3sendell' }, 'c3-core'); o.said = window.__said.slice(n0);
    P.settle(); o.after = G.state;
    return o;
  });
  check("chapter 3, Sendell's door to the core before her words: refused, with its one line", d4.can === false && !d4.sendell && d4.said?.length === 1 && d4.said[0].name === '' && d4.said[0].text === LINES.c3_core && d4.after === 'play', d4);
  await c3.browser.close();
  fs.writeFileSync(SPOTFILE, JSON.stringify(SPOTS));
}

if (ONLY !== 'new') {
  // ?doors613=old: nothing marked; the same spots offer no shut door; Sendell's door says nothing
  const S = Object.keys(SPOTS).length ? SPOTS : JSON.parse(fs.readFileSync(SPOTFILE, 'utf8'));
  const { browser, ev } = await boot(true, 'base-12');
  for (const R of ROOMS) {
    const e = await enter(ev, R);
    const res = await ev((marks) => marks.map((q) => tryDoor(q, false)), S[R.room] || []);
    check(`old, ${R.room}: nothing marked, no shut door offered at the ${res.length} spots`, !e.err && !e.marks.length && res.length > 0 && res.every((r) => r.kind !== 'shut'), { marks: e.marks?.length, res: res.filter((r) => r.kind === 'shut' || r.err) });
  }
  const cit = await ev((marks) => {
    const G = game, st = G.world.station;
    G.exitRoom({ x: st.control.door.x, z: st.control.door.z - 3, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
    return marks.map((q) => tryDoor({ ...q, y: G.physics.groundAt(q.x, q.z - 1.2, 50) }, false));
  }, S.citadel || []);
  check('old, Citadel: the station doors are not offered as shut', cit.length === 2 && cit.every((r) => r.kind !== 'shut'), cit);
  await browser.close();
  const c3 = await boot(true, 'base-14-gal');
  const d4 = await c3.ev(() => { const G = game, ch = G.story.cur, n0 = window.__said.length; return { can: ch.canExit({ id: 'c3sendell' }, 'c3-core'), said: window.__said.slice(n0), state: G.state }; });
  check("old, chapter 3: Sendell's door refuses and says nothing", d4.can === false && d4.said.length === 0 && d4.state === 'play', d4);
  await c3.browser.close();
}
done();
