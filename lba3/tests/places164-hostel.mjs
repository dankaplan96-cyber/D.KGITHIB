// PLACES-164 §1 (the small version, the owner 16.12): the asylum kitchen's back door (story/hostel.js kitchenDoor).
//  - chapters 1–7: two spring leaves in the doorway behind Mama Pufa's counter; they open as Twinsen goes through and
//    slam shut behind him; "Hold door" holds them, and the first time she says "Soup?" (hs_held); her heal untouched
//  - the evacuation: they stand open on a crate; her first line knows whether you held them ("Your turn. Go on.")
//  - after it: a potted plant holds them open
//  - ?places164=old: no door
// SHOTS=<dir>: pictures (chapter 1 only: the cloud's SwiftShader). Short, by the game's own input where it counts.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const SHOTS = process.env.SHOTS || '';
const { check, done } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (fn, arg) => page.evaluate(fn, arg);
const snap = async (n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
const helpers = () => ev(() => {
  const G = game;
  window.T = {
    talkAll(max = 60) { const said = []; for (let i = 0; i < max && G.state !== 'play'; i++) { G.step(0.6); const tx = document.querySelector('#dialog .text')?.textContent; if (tx && said[said.length - 1] !== tx) said.push(tx); G.input.taps.add('KeyE'); G.step(0.05); } return said; },
    enter() { G.enterRoom('asylum', null, true, true); G.frame(1 / 60, false); G.step(1); for (const e of G.enemies) if (e.group === 'asylum') e.setPresent(false); },
    put(x, z, a = null) { const h = G.hero, y = G.physics.groundAt(x, z, G.story.hostel.KD.y + 1.2); h.pos.set(x, y, z); h.onGround = true; h.vy = 0; if (a != null) h.angle = a; G.camRig.snap?.(); },
    cell(x, z) { return G.rooms.asylum.cell(x, 5, z); },
  };
  G.__said = []; const say = G.say.bind(G); G.say = (name, lines, ...r) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(name, lines, ...r); };
  T.cookTalk = () => { G.__said.length = 0; const n = G.npcs.find((x) => x.def.id === 'hs_cook'); G.story.hostel.talkFirst(n); for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); } return G.__said.slice(); };
  G.__snd = []; const play = G.audio.play.bind(G.audio); G.audio.play = (n, ...r) => { G.__snd.push(n); return play(n, ...r); };
});
await open(page, '?nocine');
await menu(page, 'new');
await helpers();

// ---- chapters 1–7 (a new game: phase v)
const a = await ev(() => {
  const G = game, H = G.story.hostel; G.flags.prologueDone = true; G.flags.intro = true; T.talkAll();
  T.enter();
  const KD = H.KD; if (!KD) return { none: true, phase: H.phase() };
  const c = T.cell(25, 25); T.put(c.x, c.z); G.step(1.5);
  const shut0 = +KD.t.toFixed(2);
  // he stands in the doorway, then walks off
  const r = { phase: H.phase(), mode: KD.mode, shut0 };
  G.__snd.length = 0;
  T.put(KD.x, KD.z - KD.dir * 0.6); let open = 0; for (let i = 0; i < 30; i++) { G.step(1 / 30); open = Math.max(open, KD.t); }
  const c2 = T.cell(20, 27); T.put(c2.x, c2.z); for (let i = 0; i < 90; i++) G.step(1 / 30);
  Object.assign(r, { open: +open.toFixed(2), after: +KD.t.toFixed(2), slam: G.__snd.includes('slam') });
  return r;
});
check('chapter 1: the kitchen back door is there, shut, on its spring', !a.none && a.phase === 'v' && a.mode === 'spring' && a.shut0 < 0.1, a);
check('it opens as he goes through and slams shut behind him (a slam heard; no collider in the doorway)', a.open > 0.8 && a.after < 0.1 && a.slam, a);
await snap('v-door-shut');

const b = await ev(() => {
  const G = game, H = G.story.hostel, KD = H.KD, h = G.hero, f = G.flags;
  const hp0 = h.hp; const fed0 = !!H.fed;
  // Mama Pufa asks once (her first talk this visit)
  const ask = T.cookTalk();
  // hold the door, by the prompt
  T.put(KD.x, KD.z, KD.dir > 0 ? Math.PI : 0); G.step(0.3);
  const prompt = document.querySelector('#prompt, .prompt')?.textContent || '';
  G.__said.length = 0;
  G.input.taps.add('KeyE'); G.step(0.1); for (let i = 0; i < 40 && G.state === 'play'; i++) G.step(0.05);
  T.talkAll(); const said = G.__said.slice();
  const c2 = T.cell(20, 27); T.put(c2.x, c2.z); G.step(1.0);
  return { ask, prompt, said, held: !!f.hs_held, t: +KD.t.toFixed(2), hold: +KD.hold.toFixed(1), hp: h.hp === hp0, fed: !!H.fed === fed0 };
});
check('she asks for the door; "Hold door" holds it open; the first time: "Soup?" (hs_held), her heal untouched', b.ask.some((s) => /slams on my pots/.test(s)) && b.held && b.said.some((s) => /^Soup\?$/.test(s.trim())) && b.t > 0.8 && b.hp && b.fed, b);
await snap('v-door-held');

// ---- the evacuation (phase s) and after (l)
const c = await ev(() => {
  const G = game, S = G.story, H = S.hostel;
  const ev8 = S.chapters.findIndex((x) => x.key === 'evacuation'); if (ev8 < 0) return { noEvac: true };
  const f = G.flags, k0 = f.chapterKey, c0 = f.chapter, at = (i) => { f.chapterKey = S.keyOf(i); f.chapter = i; };
  at(ev8); G.exitRoom({ x: -6, z: -65, a: 0 }, true, true); G.step(0.5); T.enter(); G.step(1.5);
  const KD = H.KD;
  const s = { phase: H.phase(), mode: KD.mode, t: +KD.t.toFixed(2), crate: KD.crateG.visible, plant: KD.plantG.visible };
  s.said = T.cookTalk();
  at(ev8 + 1); G.exitRoom({ x: -6, z: -65, a: 0 }, true, true); G.step(0.5); T.enter(); G.step(1.5);
  const l = { phase: H.phase(), t: +KD.t.toFixed(2), crate: KD.crateG.visible, plant: KD.plantG.visible };
  f.chapterKey = k0; f.chapter = c0;
  return { s, l };
});
check('the evacuation: the door stands open on a crate; she knows you held it ("Your turn. Go on.")', !c.noEvac && c.s.phase === 's' && c.s.t > 0.9 && c.s.crate && !c.s.plant && c.s.said.some((x) => /Your turn\. Go on\./.test(x)), c);
check('after it: a potted plant holds it open', c.l?.phase === 'l' && c.l.t > 0.9 && c.l.plant && !c.l.crate, c);
await browser.close();

// ---- ?places164=old: no door
({ browser, page } = await launch());
await open(page, '?nocine&places164=old');
await menu(page, 'new');
const o = await page.evaluate(() => { const G = game; G.flags.prologueDone = true; G.enterRoom('asylum', null, true, true); G.frame(1 / 60, false); G.step(1); let n = 0; G.rooms.asylum.group.traverse((x) => { if (x.name === 'asylum:kitchendoor') n++; }); return { kd: !!G.story.hostel.KD, n }; });
check('?places164=old: no kitchen door', !o.kd && o.n === 0, o);
await browser.close();
done();
