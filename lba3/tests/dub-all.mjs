// DUB-ALL (the user, 30.11: "Twinsen talked to the Dino-Fly at the start of the game and it is still gibberish. Make
// sure the WHOLE game is really dubbed in English! And remove the Classic voices: keep only English and gibberish, and
// give the gibberish a name that fits the LBA world"; docs/lba-maturity/DUB-ALL.md).
//   0. the static collection reads the Dino-Fly's own text (dinofly.js, outside src/game/text): Twinsen's df_hi and
//      df_rest are collected under his voice, each has its file and its place in a pack (the published builds carry
//      only the packs); the Dino-Fly's stage directions (df_rumble, df_again, df_pet) are left to the Twinsunian voice
//   1. at the start of the game, Twinsen talks to the Dino-Fly in the yard through the pet's own talk (dinofly.js:
//      the story's chain): his two lines play their dubbed files from the packs, the Dino-Fly's rumble is Twinsunian;
//      the debug record (window.__undubbed) holds none of Twinsen's lines
//   2. Voice Style: two buttons, English (real) and Twinsunian (expressive); a saved 'classic' loads as English,
//      a saved 'expressive' (voiceV 5) stays Twinsunian
// Automated runtime only (SwiftShader, headless Chromium): nothing here says how a voice sounds.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const D = await import('../tools/voices/dub.mjs');

// ---- 0. static
const { lines: L, staged } = await D.collect(Object.keys(D.CHAPTERS));
const M = D.readManifest();
const df = ['df_hi', 'df_rest'].map((k) => L.find((e) => e.key === k && e.speaker === 'hero'));
const ok0 = df.every((e) => e && M.lines[e.name] && M.lines[e.name].words === e.words && M.packs?.at?.[e.name]);
// (DUBALL-271, the user: the Dino-Fly speaks: its old stage directions are its own short lines now, in its own cast
//  voice (a Voice Design voice), each with its file and its pack; nothing of it is left as a stage direction)
const C0 = D.cast();
const dino = L.filter((e) => e.speaker === 'dinofly');
const okDino = ['df_rumble', 'df_again', 'df_pet'].every((k) => dino.some((e) => e.key === k)) && dino.every((e) => M.lines[e.name] && M.lines[e.name].voice === D.voiceOf(C0, 'dinofly')?.voice_id && M.packs?.at?.[e.name]) && !staged.some((s) => s.key.startsWith('df_'));
check('0. the Dino-Fly\'s text is read: Twinsen\'s df_hi and df_rest in his voice, and the Dino-Fly\'s own lines (df_rumble, df_again, df_pet, the flight\'s two) in its cast voice, each with its file and its pack',
  ok0 && okDino,
  { lines: df.map((e) => e && { name: e.name, file: M.lines[e.name]?.file, pack: M.packs?.at?.[e.name]?.p }), dinofly: dino.map((e) => ({ name: e.name, file: M.lines[e.name]?.file, model: M.lines[e.name]?.model, pack: M.packs?.at?.[e.name]?.p })), staged: staged.map((s) => s.key) });

// ---- 3. DUBALL-271 (the user: no character without an English dub on eleven_v4): the guard, static
//   a. every speaker of a collected line has a cast voice;
//   b. every collected line has its file (made from its words, in its speaker's voice);
//   c. every collected line's file was made on eleven_v4;
//   d. nothing the collector cannot place: in a source file that gives lines to speakers, every key with words that no
//      dubbed file speaks is a collected line, interface (dub.mjs UI_KEY), or named silent in dub-lines.json `silent`
//      (narration, signs, menus, unused text): a new spoken key the scan misses fails here until a rule or a match takes it
const LINES = JSON.parse(fs.readFileSync(new URL('../tools/voices/dub-lines.json', import.meta.url), 'utf8'));
const uncast = [...new Set(L.filter((e) => !D.voiceOf(C0, e.speaker)).map((e) => e.speaker))];
const noFile = L.filter((e) => { const m = M.lines[e.name]; return !m || !fs.existsSync(`${D.OUT}/${m.file}`) || m.words.toLowerCase() !== e.words.toLowerCase() || m.speaker !== e.speaker; });
const notV4 = L.filter((e) => { const m = M.lines[e.name]; return m && m.model !== D.V4_MODEL; });
const R = await D.unplaced();
const silent = (LINES.silent || []).map((s) => ({ re: new RegExp(s.keys), file: s.file }));
const unplaced = R.filter((x) => !silent.some((s) => (!s.file || s.file === x.file) && s.re.test(x.key)));
const sum = (A) => A.reduce((s, e) => s + e.words.length, 0);
check(`3. DUBALL-271: ${L.length} spoken lines of ${new Set(L.map((e) => e.speaker)).size} speakers; every speaker cast (${uncast.length} not), every line with its file (${noFile.length} without, ${sum(noFile)} characters), every file on eleven_v4 (${notV4.length} not, ${sum(notV4)} characters), every key in a speaking file placed (${unplaced.length} not)`,
  !uncast.length && !noFile.length && !notV4.length && !unplaced.length,
  { uncast, noFile: { n: noFile.length, chars: sum(noFile), bySpeaker: Object.fromEntries(Object.entries(noFile.reduce((o, e) => ((o[e.speaker] = (o[e.speaker] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]).slice(0, 20)), first: noFile.slice(0, 20).map((e) => e.name) },
    notV4: { n: notV4.length, chars: sum(notV4), speakers: new Set(notV4.map((e) => e.speaker)).size }, unplaced: unplaced.slice(0, 40).map((x) => `${x.file}: ${x.key}`), silentRules: silent.length });

// ---- 1. the yard, the start of a new game
// (as published: only the packs ship, every line's own file answers 404, so the yard's lines must come from a pack)
optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'as the published builds: a line\'s own file is not shipped, only the packs');
const { browser, context, page } = await launch();
await context.route(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3$/, (route) => route.fulfill({ status: 404, body: '' }));
const NET = [];
page.on('request', (r) => { const m = r.url().match(/assets\/voice-el\/([^/?]+)/); if (m) NET.push(m[1]); });
await context.addInitScript(() => { window.__undubbed = []; });
await open(page, '?nocine');
await menu(page, 'new');
const S1 = await page.evaluate(async () => {
  const G = game, B = G.audio.babble, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await G.audio.ctx?.resume?.();
  for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(10); }
  const pet = G.world?.pets?.find((p) => p.id === 'dinofly');
  if (!pet) return { error: 'no Dino-Fly', chapter: G.story.cur?.key };
  pet.state.awakeT = 30;   // (awake: spoken to, not stroked)
  const h0 = B.heardN;
  pet.talk(G);
  // (the conversation as a player reads it: each line said to its end, then E (a tap every half second until the next
  //  line starts: the first may only show the rest of the text))
  let target = 1;
  for (let i = 0; i < 900 && target <= 3; i++) {
    G.step(1 / 30); await wait(25);
    if (B.heardN >= h0 + target + 1) { target++; continue; }
    if (B.heardN >= h0 + target && !B.dubbing && !B.waiting && !B.speaking) {
      if (target === 3) break;
      if (i % 15 === 0) { G.input.taps.add('KeyE'); G.step(0.02); }
    }
  }
  for (let i = 0; i < 20 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await wait(20); }
  return { chapter: G.story.cur?.key, heard: B.heard.filter((x) => x.i >= h0).map((x) => ({ key: x.key, how: x.how, why: x.why, file: x.sig, text: x.text.slice(0, 40) })), undubbed: window.__undubbed.filter((u) => u.speaker === 'hero' || u.speaker === 'dinofly') };
});
const tw = S1.heard?.filter((h) => h.key === 'n_hero') || [];
S1.packsFetched = [...new Set(NET.filter((f) => f.startsWith('pack-')))];
S1.dfPack = df.map((e) => e && M.packs?.at?.[e.name]?.p);
check('1. at the start of the game Twinsen talks to the Dino-Fly: his two lines play their dubbed files (df_hi, df_rest) from the well\'s first pack (line files 404, as published), and the Dino-Fly answers in its own English voice (df_rumble, DUBALL-271); no line of Twinsen\'s or the Dino-Fly\'s is in the undubbed record',
  S1.chapter === 'well' && S1.dfPack.every((p) => p === 'well-1') && tw.length === 2 && tw.every((h) => h.how === 'real') && tw[0].file === 'df_hi' && tw[1].file === 'df_rest'
  && S1.heard.some((h) => h.key === 'n_dinofly' && h.how === 'real' && h.file === 'df_rumble') && !S1.undubbed.some((u) => u.speaker === 'hero' || u.speaker === 'dinofly'), S1);

// ---- 2. Voice Style: English and Twinsunian; Classic gone, a saved 'classic' is English
const S2 = await page.evaluate(() => {
  const seg = document.querySelector('[data-setting="voiceMode"]');
  const buttons = [...(seg?.querySelectorAll('button') || [])].map((b) => ({ v: b.dataset.v, label: b.textContent.trim() }));
  return { buttons, mode: game.settings.voiceMode, v: game.settings.voiceV };
});
const loads = [];
for (const saved of [{ voiceMode: 'classic', voiceV: 4 }, { voiceMode: 'expressive', voiceV: 5 }, { voiceMode: 'expressive', voiceV: 3 }]) {
  const p = await context.newPage();
  await p.addInitScript((s) => { localStorage.setItem('sunshard_settings_v1', JSON.stringify(s)); }, saved);
  await open(p, '?nocine');
  loads.push({ saved, loaded: await p.evaluate(() => ({ mode: game.settings.voiceMode, v: game.settings.voiceV, hint: document.querySelector('[data-hint="voiceMode"]') ? true : false })) });
  await p.close();
}
check('2. Voice Style has two choices, English (real) and Twinsunian (expressive); a saved Classic loads as English, a saved Twinsunian stays, the old default (voiceV 3) moves to English',
  S2.buttons.length === 2 && S2.buttons[0].v === 'real' && S2.buttons[0].label === 'English' && S2.buttons[1].v === 'expressive' && S2.buttons[1].label === 'Twinsunian'
  && loads[0].loaded.mode === 'real' && loads[0].loaded.v === 5 && loads[1].loaded.mode === 'expressive' && loads[2].loaded.mode === 'real', { menu: S2, loads });

await browser.close();
done();
