// NARRATOR-1412 (the owner, 15.12): every sign, notice board, note and locked-door text is read aloud in the Dino-Fly's
// voice (docs/lba-maturity/NARRATOR-1412.md).
//   0. static: every key in tools/voices/dub-lines.json `narrator` has its file: speaker dinofly, the Dino-Fly's voice,
//      marked narr, the words of the English text, in a pack; the keys Twinsen read before keep his own files
//   1. a new game, line files answering 404 (only the packs ship): a signpost (read through the game's own interact),
//      the square's notice board and a locked door are each spoken from a Dino-Fly file; Twinsen's sign (a_jet_sign) is
//      the Dino-Fly's too and moves no mouth; his own look (a_jet_look) stays his; an event line in a narration box stays
//      silent; nothing is left sounding once the boxes are closed
//   2. ?narrator=old: as before: the sign, board and door are silent (no voice, the typing blip), a_jet_sign plays
//      Twinsen's own file
//   3. SIGNREAD-1412 (a tester: "I seem to catch every sign readable without intention"): Twinsen walked past the signpost
//      1.4 m beside it, Space (Normal's action key) pressed on the way: no box opens, nothing is voiced, and side-on the
//      sign is not offered; then faced 0.9 m off it (offered), Space again: a hop, no box, no voice; the interact key (E)
//      reads it (check 1's sign is read that way)
//   4. ?signread=old: the same walk with the same Space opens the sign (the old read), side-on it is offered, and faced,
//      Space reads it
// Automated runtime only (SwiftShader, headless Chromium): nothing here says how a voice sounds.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const D = await import('../tools/voices/dub.mjs');

// ---- 0. static
const LINES = JSON.parse(fs.readFileSync(new URL('../tools/voices/dub-lines.json', import.meta.url), 'utf8'));
const M = D.readManifest(), C = D.cast(), E = (await D.text()).en;
const dinoVoice = D.voiceOf(C, 'dinofly')?.voice_id;
const norm = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
const byWords = new Map(Object.entries(M.lines).filter(([, e]) => e.speaker === 'dinofly' && e.narr).map(([n, e]) => [norm(e.words), { n, e }]));
const narr = LINES.narrator || [];
const missing = narr.filter((x) => { const f = byWords.get(norm(E[x.key])); return !f || f.e.voice !== dinoVoice || !fs.existsSync(`${D.OUT}/${f.e.file}`) || !M.packs?.at?.[f.n]; }).map((x) => x.key);
const moved = ['a_jet_sign', 'a_conch_note', 'a_jet_note'];
const heroKept = moved.filter((k) => Object.values(M.lines).some((e) => e.key === k && e.speaker === 'hero' && fs.existsSync(`${D.OUT}/${e.file}`)));
check(`0. ${narr.length} keys read by the Dino-Fly (${byWords.size} files): each has its file in its voice, marked narr, in a pack (${missing.length} not); Twinsen's own files kept for ?narrator=old (${heroKept.length}/${moved.length})`,
  narr.length > 100 && !missing.length && heroKept.length === moved.length, { missing: missing.slice(0, 20), files: byWords.size });

// ---- the runtime
optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'as the published builds: a line\'s own file is not shipped, only the packs');
const { browser, context } = await launch();
await context.route(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3$/, (route) => route.fulfill({ status: 404, body: '' }));

async function run(query) {
  const page = await context.newPage();
  const NET = [];
  page.on('request', (r) => { const m = r.url().match(/assets\/voice-el\/([^/?]+)/); if (m) NET.push(m[1]); });
  await open(page, query);
  await menu(page, 'new');
  // (the second and third runs share the first's storage: its save asks to confirm a new game)
  if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  const R = await page.evaluate(async () => {
    const G = game, B = G.audio.babble, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await G.audio.ctx?.resume?.();
    for (let i = 0; i < 400 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
    const started = G.state;
    const { t } = await import('./src/game/i18n.js');
    // one box: what it voiced (the line typed out and its voice started, at most ~8 s), whether the Dino-Fly read it, then closed
    const box = async (name, open) => {
      const h0 = B.heardN;
      open();
      let narrSeen = false;
      for (let i = 0; i < 320; i++) {
        G.step(1 / 30); await wait(25);
        if (B.narr) narrSeen = true;
        const D0 = G.hud.dialog;
        if (B.heardN > h0 && !B.waiting && D0.shown >= (D0.full?.length ?? 0)) break;
        if (i > 90 && B.heardN === h0 && !B.waiting && D0.shown >= (D0.full?.length ?? 0)) break;
      }
      const heard = B.heard.filter((x) => x.i >= h0).map((x) => ({ key: x.key, how: x.how, why: x.why, file: x.sig, text: x.text.slice(0, 50) }));
      const during = { dubbing: B.dubbing, narr: B.narr, v: B.v?.id || null };
      for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); }
      for (let i = 0; i < 10; i++) { G.step(1 / 30); await wait(20); }
      return { name, heard, narrSeen, during, after: { state: G.state, active: B.active, narr: B.narr, v: B.v?.id || null } };
    };
    const out = {};
    // out on Citadel, by the town's signpost (a new game starts in his house)
    const sign = (G.world?.signs || []).find((s) => s.key === 'w_sign_town'), H = G.hero;
    if (sign && G.room) { G.exitRoom({ x: sign.x + 1.4, z: sign.z - 2.4, a: 0 }, true, true); for (let i = 0; i < 200 && (G.trans || G.room); i++) G.step(1 / 30); }
    for (let i = 0; i < 20; i++) { G.step(1 / 30); await wait(5); }
    out.started = started; out.behaviour = H.behaviour; out.outdoors = !G.room;
    const offered = () => { const it = G.findInteractable?.(); return it?.kind === 'sign' && it.sign?.key === 'w_sign_town'; };
    // SIGNREAD-1412: walked past it, 1.4 m to its side, facing the way he walks; Space once on the way (by it, ahead
    // and to his left); no interact key
    if (sign) {
      const h0 = B.heardN, W = { opened: false, offeredAhead: false, offeredSide: false };
      for (let i = 0; i <= 24; i++) {
        const along = -2.4 + i * 0.2;
        H.pos.x = sign.x + 1.4; H.pos.z = sign.z + along; H.angle = 0; H.vel?.set?.(0, 0, 0);
        if (i === 9) { W.offeredAhead = offered(); G.input.taps.add('Space'); }
        if (i === 12) W.offeredSide = offered();
        G.step(1 / 30); await wait(15);
        if (G.state === 'dialog') W.opened = true;
      }
      for (let i = 0; i < 160 && G.state === 'dialog' && B.heardN === h0; i++) { G.step(1 / 30); await wait(25); }   // (a box opened: its voice, given the time)
      W.heard = B.heard.filter((x) => x.i >= h0).map((x) => ({ key: x.key, file: x.sig }));
      W.dialog = G.state === 'dialog';
      for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); }
      for (let i = 0; i < 30; i++) { G.step(1 / 30); await wait(10); }
      W.quiet = G.state === 'play' && B.active === 0;
      // then faced, 0.9 m off it (its prompt up): Space, Normal's action key: a hop, not a read (?signread=old: it reads)
      H.pos.x = sign.x + 0.9; H.pos.z = sign.z; H.angle = -Math.PI / 2; H.vel?.set?.(0, 0, 0); G.step(1 / 30);
      const h1 = B.heardN;
      W.facedOffered = offered(); W.facedSpace = false;
      G.input.taps.add('Space');
      for (let i = 0; i < 45; i++) { G.step(1 / 30); await wait(15); if (G.state === 'dialog') W.facedSpace = true; }
      for (let i = 0; i < 160 && G.state === 'dialog' && B.heardN === h1; i++) { G.step(1 / 30); await wait(25); }
      W.facedHeard = B.heard.filter((x) => x.i >= h1).map((x) => ({ key: x.key, file: x.sig }));
      for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); }
      for (let i = 0; i < 30; i++) { G.step(1 / 30); await wait(10); }
      W.facedQuiet = G.state === 'play' && B.active === 0;
      out.walk = W;
    }
    // the signpost read by the interact key, Twinsen 0.9 m off facing it (main.js tryInteract: kind 'sign')
    out.sign = await box('sign w_sign_town', () => {
      if (sign) { H.pos.x = sign.x + 0.9; H.pos.z = sign.z; H.angle = -Math.PI / 2; H.vel?.set?.(0, 0, 0); G.step(1 / 30); }
      out.signVia = offered() ? 'interact' : 'say';
      if (out.signVia === 'interact') G.input.taps.add('KeyE'); else G.say('', [t('w_sign_town')]);
    });
    // the square's notice board (stands.js) and a locked door (prologue.js baseInteract), through the story's interact
    out.board = await box('board cs_board_square', () => G.story.interact({ kind: 'cs_board', which: 'square' }));
    out.door = await box('door w_door_pink', () => G.story.interact({ kind: 'locked', id: 'pink' }));
    // Twinsen's box: the sign he read (moved to the Dino-Fly), then his own look (his)
    out.heroSign = await box('hero a_jet_sign', () => G.say('n_hero', [t('a_jet_sign')], null, G.hero));
    out.heroLook = await box('hero a_jet_look', () => G.say('n_hero', [t('a_jet_look')], null, G.hero));
    // an event line in a narration box (not a sign): no voice, as before
    out.event = await box('event bl_tap_shut', () => G.say('', [t('bl_tap_shut')]));
    out.chapter = G.story.cur?.key;
    out.manifestNarr = Object.values((await (await fetch('assets/voice-el/manifest.json')).json()).lines).filter((e) => e.narr).length;
    return out;
  });
  R.packs = [...new Set(NET.filter((f) => f.startsWith('pack-')))];
  R.lineFiles = [...new Set(NET.filter((f) => !f.startsWith('pack-') && f.endsWith('.mp3')))];
  await page.close();
  return R;
}
const entry = (name) => M.lines[name];
const dino = (b) => b?.heard?.length === 1 && b.heard[0].key === 'n_dinofly' && b.heard[0].how === 'real' && entry(b.heard[0].file)?.speaker === 'dinofly' && !!entry(b.heard[0].file)?.narr;
const quiet = (b) => b && b.after.state === 'play' && b.after.active === 0;

const N = await run('?nocine');
check('1. a signpost, the square\'s notice board and a locked door are each read from a Dino-Fly file (from the packs; line files 404)',
  dino(N.sign) && dino(N.board) && dino(N.door) && N.packs.length > 0, { sign: N.sign, signVia: N.signVia, board: N.board, door: N.door, packs: N.packs, chapter: N.chapter });
check('1b. Twinsen\'s sign (a_jet_sign) is the Dino-Fly\'s (no mouth moves: narr), his own look (a_jet_look) stays his; an event line in a narration box is read by the Dino-Fly too (NARR-1612; silent with ?narr1612=old); every box closed leaves no voice sounding',
  dino(N.heroSign) && N.heroSign.narrSeen && N.heroLook.heard.length === 1 && N.heroLook.heard[0].key === 'n_hero' && entry(N.heroLook.heard[0].file)?.speaker === 'hero'
  && N.event.narrSeen && [N.sign, N.board, N.door, N.heroSign, N.heroLook, N.event].every(quiet),
  { heroSign: N.heroSign, heroLook: N.heroLook, event: N.event });

const O = await run('?nocine&narrator=old');
check('2. ?narrator=old: the sign, the board and the door are silent as before (no voice), a_jet_sign plays Twinsen\'s own file, a_jet_look his',
  O.started === 'play' && [O.sign, O.board, O.door].every((b) => b.heard.length === 0 && !b.narrSeen) && O.heroSign.heard.length === 1 && O.heroSign.heard[0].key === 'n_hero' && O.heroSign.heard[0].file === 'a_jet_sign'
  && O.heroLook.heard[0]?.file === 'a_jet_look' && [O.sign, O.board, O.door, O.heroSign].every(quiet),
  { started: O.started, sign: O.sign, board: O.board, door: O.door, heroSign: O.heroSign, heroLook: O.heroLook });

check('3. SIGNREAD-1412: walked past the signpost with Space pressed by it: no box, no voice, not offered side-on; faced (offered), Space hops and reads nothing; the interact key (E) reads it',
  N.started === 'play' && N.outdoors && !!N.walk && !N.walk.opened && !N.walk.heard.length && !N.walk.offeredSide && N.walk.quiet
  && N.walk.facedOffered && !N.walk.facedSpace && !N.walk.facedHeard.length && N.walk.facedQuiet && N.signVia === 'interact' && dino(N.sign),
  { walk: N.walk, signVia: N.signVia, behaviour: N.behaviour, outdoors: N.outdoors });
const S = await run('?nocine&signread=old');
check('4. ?signread=old: the same walk with the same Space opens the sign as before (and the Dino-Fly reads it: the flags are apart), side-on it is offered, faced Space reads it',
  S.started === 'play' && S.outdoors && !!S.walk && S.walk.opened && S.walk.offeredSide && S.walk.heard.some((x) => x.key === 'n_dinofly') && S.walk.facedSpace,
  { walk: S.walk, behaviour: S.behaviour });

await browser.close();
done();
