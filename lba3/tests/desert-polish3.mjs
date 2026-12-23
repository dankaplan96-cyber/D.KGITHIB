// DESERT-POLISH-3 (docs/world-polish.md "Desert Island", docs/world-polish/DESERT-ANCHORS.he.md): Desert Island read as a
// few clear masses, then moved toward the original's relations. Checks, by the game's own movement where a route is
// meant (the player harness steers with the keys) and by sampling the built island where a look is meant:
//   step 2, the clean-up   no grey outcrop paint on flat open sand; the original's rock masses and knolls rock whole; the
//                          stray sea pools in the dunes lifted to sand, and walked across; loose rocks on open sand and
//                          evenly sprinkled shrubs thinned (their colliders with them); no stuck point on the walks
//   step 3, Temple Park    the park's identity in section 67 (the original's): its gate beam and name between the pillars,
//                          the DP2 kiosk and its queue moved there and read, the park's old well closed (read, solid, no
//                          descent), the old southern gate now the track's gate to the dig (its board, no kiosk); walked
//                          from the research post to the park's gate, through it and to the well; an old save inside the
//                          kiosk or the well lands on open ground with its flags
//   step 4, the coast     the lighthouse on the spit north of the quay (walked to from the quay, read: barred, keeper's
//                          card), out along the jetty to the bell at its sea end (read) and back; its rails hold him at
//                          the head; off its root onto the sand and back up; into
//                          the water beside them and back up the beach; the Pearl cave's mouth barred (waded to, read);
//                          an old save inside the lighthouse lands outside it
//   ?desertpolish3=old     the build before it: the pools, the paint, the rocks and shrubs as they were; the kiosk at the
//                          track's gate, no well nor boards
//   ?desertpolish2=old     no kiosk at all (DESERT-POLISH-2's switch still honoured); the park's gate and well still there
// A stuck point is input held with no progress for 0.5 s. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { D4 } from '../src/game/desert1812/crater.js';   // (DESERT-1812 D4: the harbour's channel filled with its bridge)
import { D5, GREEN_LH } from '../src/game/desert1812/harbour.js';   // (DESERT-1812 D5: the lighthouse is the kit's green one on the breakwater's end; its read at its door)
import { RIM as RIM2112 } from '../src/game/desertrim2112.js';
import { DECK as DECK2112 } from '../src/game/desertbits2112.js';
const DECK = DECK2112 && !/desertbits2112=old(-deck)?\b(?!-)/.test(process.env.QUERY || '');   // (DESERTBITS-2112: the original's deck: 1.31 m up, its sea end at x -128.65, no rail, the bell in the gate on the shore)
const RIM = RIM2112 && !/desertrim2112=old\b/.test(process.env.QUERY || '');
const { check } = checker();
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
// (DESERT-1812 D6: the kiosk 7.5 m south and the well 2.8 m west on the original's spots; ?desert1812=old where they were)
const D6 = !/desert1812=old\b/.test(process.env.QUERY || '');
const K3 = D6 ? [49.23, -42.76] : [50.3, -50.2], W3 = D6 ? [49.65, -65.98] : [52.4, -65.05], KS = D6 ? [47.98, -42.76] : [49.0, -50.2];
// (DESERT-1812 D5: the desert's Blender kits fetched first, as regions.js does before a build: G.rooms.desert built on the
//  spot draws without them, and the breakwater, its lighthouses and the green one's read are the kit's (desertd5.js put))
const CH4 = async () => { await (await import('/src/game/props613.js')).kits613For('desert'); const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', (R) => R.spawn, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); };
const HELP = () => {
  const G = game, S = (window.__dp3 = window.__dp3 || { stuck: [], win: [], said: [] });
  if (!G.__dp3say) { const say0 = G.say.bind(G); G.__dp3say = true; G.say = (who, lines, ...r) => { window.__dp3.said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...r); }; }
  if (!G.__dp3step) {
    const step0 = G.step.bind(G); G.__dp3step = true;
    G.step = (dt) => { step0(dt);
      const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans;
      if (!up) { S.win.length = 0; return; }
      S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
      while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
      const a = S.win[0], b = S.win[S.win.length - 1];
      if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { S.stuck.push({ room: G.room?.id, x: +(b.x - 3400).toFixed(1), z: +b.z.toFixed(1) }); S.win.length = 0; }
    };
  }
  window.dp = {
    R: () => G.rooms.desert,
    at: () => [+(G.hero.pos.x - 3400).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    place: (x, z, a = 0) => { const h = G.hero; h.pos.set(3400 + x, G.physics.groundAt(3400 + x, z, 40), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
    go: (x, z, o = {}) => { const r = P.go(3400 + x, z, { tol: 0.7, ...o }); P.settle(); return { r: r.r, at: dp.at(), room: G.room?.id }; },
    read: (id) => { const q = G.rooms.desert.reads.find((r) => r.id === id); if (!q) return { r: 'none', said: '', id }; const n = S.said.length; const r = P.use(q.x, q.z, { near: 0.9, match: 2.0 }); P.settle(); return { r: r.r, said: S.said.slice(n).join(' | ').slice(0, 200), id }; },
    onFloor: () => { const h = G.hero; return Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
    // what of DESERT-POLISH-2/3 stands where: the kiosk's read, the well's, the boards, the solids by the track's gate
    parts: () => { const R = G.rooms.desert, L = (q) => q && [+(q.x - 3400).toFixed(1), +q.z.toFixed(1)];
      return { kiosk: L(R.reads.find((q) => q.id.startsWith('kiosk'))), kioskId: R.reads.find((q) => q.id.startsWith('kiosk'))?.id, well: L(R.reads.find((q) => q.id === 'well')), dp2: !!R.dp2, dp3: !!R.dp3,
        boards3: !!R.group.getObjectByName('dp3 boards'), coast: ['lighthouse', 'bell', 'pearl'].filter((id) => R.reads.some((q) => q.id === id)), trackSolids: R.dp2 ? R.dp2.solids.filter((q) => q.x < 45 && q.z > 20).length : 0 }; },
    // the island's ground sampled every `step` m: flat open sand (the original under 3 m, slope under 0.2, not paved nor a
    // place another agent owns) and the original's rock masses (6.5 m and up), with the rock weight painted on each
    sample: (step = 3) => { const R = G.rooms.desert, T = R.terrain, out = { flat: 0, flatGrey: 0, mass: 0, massRock: 0, greyAt: [] };
      for (let z = -140; z <= 140; z += step) for (let x = -140; x <= 140; x += step) {
        const wx = 3400 + x, h = T.heightAt(x, z); if (h < 0.8) continue;
        if (R.offLimits(wx, z)) continue;
        const oh = R.origHeight(wx, z), sl = T.slopeAt(x, z), rk = R.rockWeight(wx, z);
        if (oh > 0.3 && oh < 3 && sl < 0.2) { out.flat++; if (rk > 0.5) { out.flatGrey++; if (out.greyAt.length < 8) out.greyAt.push([x, z]); } }
        if (oh >= 6.8 && R.clearOfPlaces(wx, z) > 0.95) { out.mass++; if (rk > 0.5) out.massRock++; }
      }
      return out; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };

// ============================================================ step 2: the clean-up
await boot('');
const s2 = await ev(() => { const R = dp.R(); return { pits: R.pits3, clean: R.dp3Clean, rocks: R.rockCount, sample: dp.sample(3) }; });
const filled = (s2.pits || []).filter((p) => !p[3]);
console.log('INFO step 2', JSON.stringify({ pits: s2.pits, clean: s2.clean, rocks: s2.rocks, sample: s2.sample }));
// (the channel's water was the one kept pit; under DESERT-1812 D4 the channel is filled, no pit there at all)
const rillPit = (s2.pits || []).some((p) => p[0] >= -66 && p[0] <= -62 && p[1] >= -81 && p[1] <= -68);
// (DESERTPOOLS-2112, 22.12: those pools were the original's sand paths at height 0; they are dry in the ground itself now,
//  so none is left to lift but a two-point pit on the islet. Checked here: the largest one's place, (19, -92), dry.
//  ?desertpools2112=old: found and lifted as before)
const POOLS_DRY = !/desertpools2112=old\b|desert1812=old\b/.test(process.env.QUERY || ''), dry19 = await ev(() => +game.physics.terrain.heightAt(3400 + 19, -92).toFixed(2));
if (POOLS_DRY) check('2a no stray sea pool left standing in the dunes: dry at their cause (DESERTPOOLS-2112), the largest one\'s place dry', filled.every((p) => p[2] <= 2) && !rillPit && dry19 > -0.1, { pits: s2.pits, dry19 });
else check('2a stray sea pools standing in the dunes (cut off from the sea by dry ground) are found and lifted to sand; the dorm pool and the dig\'s, oasis\'s and channel\'s water kept' + (D4 ? ' (D4: the channel filled, no pit there)' : ''), filled.length >= 4 && (D4 ? !rillPit : (s2.pits || []).some((p) => p[3])), { pits: s2.pits });
const pools = await ev((filled) => filled.map(([x, z]) => [x, z, +game.physics.groundAt(3400 + x, z, 30).toFixed(2)]), filled);
check('2b the ground where each pool stood is now above the water line', pools.every((p) => p[2] > -0.1), { pools });
// (DESERT-1812 D3: the research post's old pad is the original's rock and dunes again, so the island has fewer flat samples:
//  500 with D3, more with ?desert1812=old; the guard asks for a sample of 450 or more)
check('2c no grey outcrop paint on flat open sand (the original under 3 m, slope under 0.2, outside the places another agent owns)', s2.sample.flat >= 450 && s2.sample.flatGrey / s2.sample.flat < 0.01, s2.sample);
check('2d the original\'s rock masses (6.8 m and up, away from our places and tracks) read as rock, not a grey ring round a sandy dome', s2.sample.mass > 50 && s2.sample.massRock / s2.sample.mass > 0.85, { mass: s2.sample.mass, rock: s2.sample.massRock });
// (DESERT-1812 D2: Kesh's houses and paving on the original's block take the shrubs that stood there: 98 kept of 131;
//  KD2=0 for the island before D2, held to 100 as before)
//  CRATER-1912's crater and D5/HARBOURFLAT's harbour together clear a few more: 90 kept, held to 85)
const SHRUBS_MIN = process.env.KD2 === '0' ? 100 : /crater1912=old\b/.test(process.env.QUERY || '') ? 90 : 85;
check('2e loose rocks on open sand dropped and the shrubs gathered into patches (both thinned, neither gone)', s2.clean && s2.clean.looseKept < s2.clean.looseDrawn && s2.clean.looseKept > 0 && s2.clean.shrubsOut > 0 && s2.clean.shrubsKept > SHRUBS_MIN, s2.clean);
// walked: across the biggest filled pool's place, and over the north plain
const big = POOLS_DRY ? [19, -92] : filled.slice().sort((a, b) => b[2] - a[2])[0] || [3, -103];
// (EDGES-168b: each leg's end on the dunes round the pool, not up the original's rock: a point over 2 m is drawn back
//  toward the pool's first point a tenth at a time. With the Desert's smoothed coast the largest pool is (19, -92), and
//  its +12/-2 point (31, -94) stood 6.8 m up the rock mass east of it, steeper than he walks, smoothed or not)
const w2 = await ev((big) => { const out = [];
  const low = (x, z) => { for (let s = 0; s < 30 && game.physics.groundAt(3400 + x, z, 40) > 2; s++) { x += (big[0] - x) * 0.1; z += (big[1] - z) * 0.1; } return [+x.toFixed(2), +z.toFixed(2)]; };
  const go = ([x, z]) => dp.go(x, z);
  dp.place(big[0], big[1] + 10, Math.PI); out.push(go(low(big[0], big[1] - 9)));
  out.push(go(low(big[0] + 12, big[1] - 2))); out.push(go(low(big[0] - 10, big[1] + 6)));
  return { out, stuck: window.__dp3.stuck.slice() }; }, big);
check('2f walked across where the largest pool stood and round it: arrived each time, on the ground', w2.out.every((q) => q.r === 'arrived' && q.at[1] > -0.1), w2);

// ============================================================ step 3: Temple Park's identity in section 67
const p3 = await ev(() => dp.parts());
check('3a the kiosk and its read at Temple Park\'s gate in section 67 (by the original\'s pillars 80/81), none left at the track\'s gate; the well\'s read; the boards', p3.kiosk && Math.hypot(p3.kiosk[0] - K3[0], p3.kiosk[1] - K3[1]) < 1.5 && p3.trackSolids === 0 && p3.well && Math.hypot(p3.well[0] - W3[0], p3.well[1] - W3[1]) < 0.5 && p3.boards3, p3);
const w3 = await ev((D6) => { const G = game, out = {};
  dp.place(40, -40, Math.PI);   // (the research post's north side)
  out.toGate = dp.go(53.5, -46, { maxT: 300 });
  out.kiosk = dp.read('kiosk3');
  out.through = dp.go(53.5, -57.5);
  out.inGate = dp.at();
  out.pen = D6 ? [dp.go(46.0, -58.5), dp.go(45.45, -60.5), dp.go(45.45, -62.6), dp.go(47.2, -63.0), dp.go(50.3, -63.6), dp.go(50.0, -65.3)]   // (D6: by the square's open white rails, round the red-leaf tree)
    : [dp.go(46.6, -58.5), dp.go(45.3, -62.5), dp.go(47.0, -64.0), dp.go(51.0, -64.6)];
  out.well = dp.read('well');
  out.wellAt = dp.at();
  out.back = D6 ? [dp.go(50.3, -63.6), dp.go(47.2, -63.0), dp.go(45.45, -62.6), dp.go(45.45, -60.5), dp.go(46.0, -58.5), dp.go(53.5, -57.5), dp.go(53.5, -46)]
    : [dp.go(47.0, -64.0), dp.go(45.3, -62.5), dp.go(46.6, -58.5), dp.go(53.5, -57.5), dp.go(53.5, -46)];
  return out; }, D6);
console.log('INFO step 3 walk', JSON.stringify(w3));
check('3b walked from the research post to the park\'s gate (arrived) and the kiosk read: closed by order of the Project, tours', w3.toGate.r === 'arrived' && /TOURS|CLOSED/i.test(w3.kiosk.said), { toGate: w3.toGate, kiosk: w3.kiosk });
check('3c through the park\'s gate, into the well\'s pen and to the well: arrived each time; the well read: in chapter 4 open (ROOMS-161, the owner 17.12: the planks pried off, a rope ladder down; ?rooms161=old boarded, no descent); out again', w3.through.r === 'arrived' && w3.pen.every((q) => q.r === 'arrived') && (/rooms161=old\b/.test(process.env.QUERY || '') ? /NO DESCENT/ : /rope ladder/).test(w3.well.said) && w3.back.every((q) => q.r === 'arrived'), w3);
// (DESERTTESTS-2112: past the gate he walked on to (50, 27), inside the dig's rim rope, through the gap DIGGATE-2112
//  closed: the owner, 21.12, "I could get past before I put in the code". Chapter 4 here, the dig still shut: past the
//  gate the track now ends at the dig's barrier, before its keypad (R.digGateSpot, the gate's own stand); with
//  ?diggate2112=old the old walk into the rim)
const DG21 = !/diggate2112=old\b/.test(process.env.QUERY || '');
const tg = await ev((DG21) => { const out = {}; dp.place(36, 21.5, 1.21); out.gate = dp.go(46.5, 25.3); const s = dp.R().digGateSpot; out.past = DG21 ? dp.go(s.x - 3400, s.z) : dp.go(50, 27); out.shut = !game.rooms.desert.dig.gate.isOpen; return out; }, DG21);
check('3d the old southern gate is the track\'s gate to the dig: walked through it, no kiosk in the way, on to the dig\'s barrier (shut in chapter 4)', tg.gate.r === 'arrived' && tg.past.r === 'arrived' && tg.shut, tg);
// (each Kesh phase as story/desertlife.js keyFor picks the line: its phase() stubbed for the probe, then restored)
const ks = await ev(() => { const L = game.story.dlife, out = {};
  for (const p of ['dry', 'wet', 'steam', 'after', 'evac', 'net', 'home']) { L.phase = () => p; out[p] = L.keyFor('dl_kiosk3'); }
  delete L.phase; return { keys: out, now: L.phase() }; });
const kt = await ev(async (keys) => { const { t } = await import('/src/game/i18n.js'); const ih = await import('/src/game/ihomes.js');
  return { lines: Object.fromEntries(Object.entries(keys).map(([p, k]) => [p, t(k)])), guestKey: ih.IHOMES['hacienda guest']?.ex, guestLine: t(ih.IHOMES['hacienda guest']?.ex || '') }; }, ks.keys);
console.log('INFO kiosk states', JSON.stringify(kt));
check('3f the kiosk reads CLOSED BY ORDER OF THE PROJECT while the Project holds the island (dry, wet, steam) and its notice torn down once the post reads CLOSED (after, evac, net; chalked TOURS AGAIN SOON at home)', ['dry', 'wet', 'steam'].every((p) => /BY ORDER OF THE PROJECT/.test(kt.lines[p])) && ['after', 'evac', 'net', 'home'].every((p) => !/BY ORDER OF THE PROJECT/.test(kt.lines[p]) && /kiosk/i.test(kt.lines[p])), kt.lines);
check('3g the Hacienda\'s guest wing reads as it looks: rooms under repair, the bar next door open (d73_guest under ?desertpolish2=old)', kt.guestKey === 'dl_guestwing' && /under repair/.test(kt.guestLine), kt);
const sv = await ev((KS) => { const G = game, out = [];
  for (const [k, sol] of [['kiosk', game.rooms.desert.dp2.solids.find((q) => Math.hypot(q.x - KS[0], q.z - KS[1]) < 0.3)], ['well', game.rooms.desert.dp3.solids[0]]]) {
    const s = G.snapshot(); s.room = 'desert'; s.hero.x = 3400 + sol.x; s.hero.z = sol.z; s.flags.dp3_marker = 7;
    G.applySave(s); G.step(0.5); P.settle(); const h = G.hero, lx = h.pos.x - 3400, lz = h.pos.z;
    const inside = [...G.rooms.desert.dp2.solids, ...G.rooms.desert.dp3.solids].some((q) => Math.abs(lx - q.x) < q.hw && Math.abs(lz - q.z) < q.hd);
    out.push({ k, room: G.room?.id, at: [+lx.toFixed(1), +lz.toFixed(1)], inside, flag: G.flags.dp3_marker, onF: dp.onFloor(), walk: dp.go(53.5, -46).r }); }
  return out; }, KS);
check('3e an old save standing inside the kiosk or the well loads on open ground nearby, its flags kept, and walks on', sv.length === 2 && sv.every((q) => q.room === 'desert' && !q.inside && q.flag === 7 && q.onF && q.walk === 'arrived'), sv);

// ============================================================ step 4: the coast
// (DESERTRIM-2112: LBA2's rock ring stands on the beach either side of the jetty now, 0.6 to 0.8 m from the deck: the spots
//  beside its root are in that gap; the water's edge is by the ring's gap at x -101; what is asked is the same: off the deck, by his height on the sand under its 1.15 m)
const c4 = await ev(([D5, L, RIM, DECK]) => { const G = game, out = {};
  dp.place(-97, -17, -Math.PI / 2);   // (Port Ludo's north shore, where the spit joins it)
  out.spit = D5 ? [dp.go(-112, -17.5), dp.go(-116.0, -19.6), dp.go(-118.3, -22.5), dp.go(L.x + Math.sin(L.ry) * 2.6, L.z + Math.cos(L.ry) * 2.6)]   // (D5: along the breakwater, up its leg to the green lighthouse's door)
    : [dp.go(-112, -17.5), dp.go(-119.5, -20.5)];
  out.light = dp.read('lighthouse'); out.lightAt = dp.at();
  out.lightBack = D5 ? (dp.go(-118.3, -22.5), dp.go(-116.0, -19.6), dp.go(-112, -17.5)) : dp.go(-112, -17.5);   // (D5: back down the breakwater's leg the way he came)
  dp.place(-116, -63, -Math.PI / 2);
  // (the jetty: out along it to its head, the bell read there; at the head, pushed at the rail toward the deep, he stays
  //  on the deck (the stuck watch's entries for that push are expected and dropped); back to the beach; off the root
  //  sideways onto the sand and up again)
  out.board = [dp.go(-123.4, -67), dp.go(-126.5, -67), dp.go(DECK ? -128 : -129.6, -67, { tol: 0.5 })]; out.boardY = dp.at()[1];
  out.bell = dp.read('bell'); out.bellAt = dp.at();
  if (DECK) dp.go(-128, -67);
  const n0 = window.__dp3.stuck.length; const pr = P.go(3400 - 130, -70.5, { tol: 0.3, maxT: 4 }); P.settle(); window.__dp3.stuck.length = n0;
  out.rail = { r: pr.r, at: dp.at() };
  out.back = [dp.go(-126.5, -67), dp.go(-121.5, -67)];
  out.rootOff = DECK ? dp.go(-120.8, -68.2) : dp.go(-123.0, RIM ? -68.4 : -69.5); out.rootOffY = dp.at()[1];
  out.rootOn = [dp.go(-123.4, -67.3), dp.go(-125.5, -67)]; out.rootOnY = dp.at()[1];
  out.boardOff = dp.go(RIM ? -120.5 : -121.5, RIM ? -68.4 : -69.5);
  out.water = [RIM ? (dp.go(-108, -58), dp.go(-100.6, -40), dp.go(-101, -35.2, { tol: 0.4 })) : dp.go(-125.3, -72.5, { tol: 0.4 })]; out.wetY = dp.at()[1]; out.water.push(RIM ? dp.go(-100.6, -40) : dp.go(-120.5, -72.5)); out.waterY = dp.at()[1];
  dp.place(-117.5, -106, Math.PI);   // (the beach south of the mouth)
  out.pearlWay = dp.go(-116.8, -100.5);
  out.pearl = dp.read('pearl'); out.pearlAt = dp.at();
  out.pearlBack = dp.go(-117.5, -106);
  return out; }, [D5, GREEN_LH, RIM, DECK]);
console.log('INFO step 4', JSON.stringify(c4));
check('4a the lighthouse on the spit north of the quay: walked to from the quay, read (barred, the keeper\'s card: no entry), back', c4.spit.every((q) => q.r === 'arrived') && /NO ENTRY/.test(c4.light.said) && c4.lightBack.r === 'arrived', { spit: c4.spit, light: c4.light, back: c4.lightBack });
check('4b out along the jetty from the beach to its head over the water (on the deck) and the bell read (in the gate on the shore; the old jetty: at its sea end); back to the beach', c4.board.every((q) => q.r === 'arrived') && c4.boardY > 1.0 && /over the way onto the jetty/.test(c4.bell.said) && c4.back.every((q) => q.r === 'arrived'), { board: c4.board, y: c4.boardY, bell: c4.bell, at: c4.bellAt, back: c4.back });
check('4b2 no trap at the jetty: pushed at the head\'s rail toward the deep he stays on the deck; stepped off its root onto the sand he walks back up onto it', c4.rail.at[1] > 1.0 && c4.rail.at[0] < (DECK ? -127.3 : -128.5) && c4.rail.at[2] > (DECK ? -68.75 : -68.65) && c4.rootOff.r === 'arrived' && (DECK ? c4.rootOffY > 1.2 : RIM ? c4.rootOffY < 1.1 : c4.rootOff.at[2] < -68.5) && c4.rootOn.every((q) => q.r === 'arrived') && c4.rootOnY > 1.0 && c4.boardOff.r === 'arrived', { rail: c4.rail, rootOff: c4.rootOff, y: c4.rootOffY, rootOn: c4.rootOn, onY: c4.rootOnY, off: c4.boardOff });
check('4c down the beach beside the jetty to the water\'s edge (the sea at −0.2; he wades no deeper than ~−0.35) and back up (a way back from every place one gets down to)', c4.water.every((q) => q.r === 'arrived') && c4.wetY < 0.3 && c4.waterY > (RIM ? 0.4 : 0.9), { water: c4.water, wet: c4.wetY, y: c4.waterY });
check('4d the Pearl cave\'s mouth walked to along the beach and read: barred, PEARL BEDS, no diving; back', c4.pearlWay.r === 'arrived' && /PEARL BEDS/.test(c4.pearl.said) && c4.pearlBack.r === 'arrived', { way: c4.pearlWay, pearl: c4.pearl, at: c4.pearlAt, back: c4.pearlBack });
const sl = await ev(() => { const G = game, s = G.snapshot(); s.room = 'desert'; s.hero.x = 3400 - 119.5; s.hero.z = -25.5; s.flags.dp3_marker = 8;
  G.applySave(s); G.step(0.5); P.settle(); const h = G.hero, lx = h.pos.x - 3400, lz = h.pos.z;
  return { room: G.room?.id, at: [+lx.toFixed(1), +lz.toFixed(1)], out: Math.hypot(lx + 119.5, lz + 25.5) > 2.2, flag: G.flags.dp3_marker, onF: dp.onFloor() }; });
check('4e an old save standing where the lighthouse stands now loads outside it, on the ground, its flags kept (D5: no tower there now, the green lighthouse\'s own save is desert1812d5\'s)', sl.room === 'desert' && (D5 || sl.out) && sl.flag === 8 && sl.onF, sl);

const stuck = await ev(() => window.__dp3.stuck);
check('no stuck point on any walk (Up held, under 5 cm of progress in 0.5 s)', stuck.length === 0, { stuck });

// ============================================================ ?desertpolish3=old: the build before it
await boot('&desertpolish3=old');
const o = await ev(() => { const R = dp.R(); return { pits: R.pits3, clean: R.dp3Clean, sample: dp.sample(3) }; });
console.log('INFO old', JSON.stringify({ clean: o.clean, sample: o.sample }));
const op = await ev(() => dp.parts());
const og = await ev(async () => (await import('/src/game/ihomes.js')).IHOMES['hacienda guest']?.ex);
check('?desertpolish3=old: the guest wing\'s old line (d73_guest)', og === 'd73_guest', { og });
check('?desertpolish3=old: the kiosk at the track\'s gate as DESERT-POLISH-2 left it; no well, no boards, no lighthouse, bell or Pearl mouth', op.kiosk && op.kiosk[1] > 20 && op.trackSolids > 0 && !op.well && !op.dp3 && !op.boards3 && op.coast.filter((id) => !(D5 && id === 'lighthouse')).length === 0, op);   // (D5: the green lighthouse's read is the harbour's, not this pass's)
check('?desertpolish3=old: no pool lifted, the grey paint on flat sand and every loose rock and shrub as before', (o.pits || []).length === 0 && o.sample.flatGrey > s2.sample.flatGrey && o.clean.looseKept === o.clean.looseDrawn && !o.clean.shrubsOut, { pits: o.pits, sample: o.sample, clean: o.clean });


// ============================================================ ?desertpolish2=old (DESERT-POLISH-3 on): no kiosk at all
await boot('&desertpolish2=old');
const o2 = await ev(() => dp.parts());
const og2 = await ev(async () => (await import('/src/game/ihomes.js')).IHOMES['hacienda guest']?.ex);
check('?desertpolish2=old: the guest wing\'s old line (d73_guest)', og2 === 'd73_guest', { og2 });
check('?desertpolish2=old: no kiosk nor its read anywhere (DESERT-POLISH-2\'s switch honoured); the park\'s gate and well still there', !o2.kiosk && !o2.dp2 && o2.dp3 && o2.well && o2.boards3, o2);

await browser.close();
done();
