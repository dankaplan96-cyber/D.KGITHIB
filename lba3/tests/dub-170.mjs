// P170 (the user, 28.11): the real English voices (ElevenLabs, tools/voices/dub.mjs, assets/voice-el; DUB-170.md).
//   0. the static sweep: every spoken line of every dubbed chapter (dub.mjs CHAPTERS: chapters 1-2, and from the third
//      pass, 29.11, chapter 3 on as far as it went; 0d names a few keys of each and the children kept Expressive)
//      has its file, made from its exact English words with its speaker's voice (the cast file's voice id, the hash);
//      the files' total size; 0e (fourth pass, 29.11): the idle lines and dub-lines.json's pass-4 lines, each with its file
//   1. old settings and an old save: settings saved with the old default (Expressive, voiceV 3) move to Real; a v5 save
//      from the well's chapter loads into its chapter without an error
//   2. in the running game: a line from every speaker of chapters 1-2 plays its own file, once, with its subtitle in the
//      box (heard 'real', the file named by its speaker and English words); the same line twice plays the same file;
//      never two voices at once; the mouth moves; the voice is heard on the voice bus
//   3. revealing the text at once (E while it types) does not start the voice again (the dubbed line goes on); the next
//      line releases it; rapid skipping never stacks voices; closing the box leaves nothing playing
//   4. a dubbed file that is not there (answered 404): that line falls back to the Expressive voice, never silent and
//      never the old synthesis; a line that has no file (a later chapter) is Expressive
//   5. Voice Style Expressive: no dubbed file plays; Real again: it does
//   6. Hebrew on screen: the subtitle is Hebrew, the voice is the English file
//   7. a film's subtitle: its file plays with the subtitle and finishes its words after the subtitle has gone; the
//      next subtitle releases it
//   8. the voice muted: nothing plays, the mouth follows the file's envelope
//   VOICE-PACKS (release 179): by default the suite runs as the published builds do: the lines come from the packs
//   (tools/voices/pack.mjs) and every line's own file answers 404. 0c: every pack is up to date, under 32 MiB, and each
//   line's slice is its file byte for byte; 1b: only the chapter being played has its packs fetched; 2c: the lines
//   came from the packs, each pack fetched once; 4b: a pack that fails falls back to the lines' own files; a pack a
//   little late still plays the file, one later than DUB_WAIT gives the Expressive voice (never silence).
//   DUB_FILES=1: the old way, every line from its own file (dev servers), the pack checks skipped.
// Automated runtime only (SwiftShader, headless Chromium): nothing here says how a voice sounds.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const D = await import('../tools/voices/dub.mjs');

// ---- 0. the static sweep
// (second pass, 28.11 night: every CHAPTERS key: chapters 1-2 whole, and the few lines of chapters 3, 5 and 9 named;
//  Kell's and Irsa's VESK-176 lines stay Expressive by decision: those two are not cast, so as not to change a voice
//  in the middle of their conversations)
const { lines: L, exempt } = await D.collect(Object.keys(D.CHAPTERS));
const C = D.cast(), M = D.readManifest();
// (the user, 29.11: Pico and Dot back on the Expressive voice, no shared voices; the third pass keeps the later
//  chapters' children, Sani (dkid) and Pim, on it the same way. Kell and Irsa are cast now (designed voices))
// (fifth pass, 29.11 (P206): every child stays on it until a child voice exists: the school's pupils, Safi and Tamu,
//  Oni and Tobi, Tali, Bibi, the Lhar children)
// (29.11 later: the user chose two shared-library voices for every child, Teddy for the boys and Paula for the girls:
//  no child stays on the Expressive voice now; the set stays for a child a later pass may add before it is cast)
const KEEP_EXPR = new Set([]);
// (DUB-ALL, 30.11: dub-lines.json lines marked `pending`: found and cast, not rendered for lack of credits this month;
//  listed, not failed, until the next `dub` renders them (DUB-ALL.md lists them))
const PENDING = new Set(JSON.parse(fs.readFileSync(fileURLToPath(new URL('../tools/voices/dub-lines.json', import.meta.url)), 'utf8')).lines.filter((x) => x.pending).map((x) => x.id + '|' + x.key));
const pending = [];
const bad = [], kept = [], caseOnly = [];
let bytes = 0;
for (const e of L) {
  const V = D.voiceOf(C, e.speaker), m = M.lines[e.name];
  const f = m && `${D.OUT}/${m.file}`;
  if (!V && KEEP_EXPR.has(e.speaker)) { kept.push(e.name); continue; }
  if (!V) { bad.push(`${e.name}: ${e.speaker} not cast`); continue; }
  if (!m && PENDING.has(e.nameKey.slice(2) + '|' + e.key)) { pending.push(e.name); continue; }
  if (!m) { bad.push(`${e.name}: no file`); continue; }
  if (!fs.existsSync(f)) { bad.push(`${e.name}: ${m.file} missing`); continue; }
  if (m.voice !== V.voice_id) bad.push(`${e.name}: voice ${m.voice}, cast ${V.voice_id}`);
  // (a case-only change, "project" → "Project" (28.11), sounds the same: the file is kept, as dub.mjs and voice.js dubKey do)
  if (m.words.toLowerCase() !== e.words.toLowerCase() || m.speaker !== e.speaker) bad.push(`${e.name}: words or speaker differ`);
  else if (m.words !== e.words) caseOnly.push(e.name);
  else if (m.hash !== D.lineHash(e, V, m.speed)) bad.push(`${e.name}: made from other words or settings`);
  bytes += fs.statSync(f).size;
}
const speakers = [...new Set(L.map((e) => e.speaker))];
check(`0. every spoken line of every dubbed chapter (${Object.keys(D.CHAPTERS).join(', ')}: ${L.length} lines, ${speakers.length} speakers) has its file, from its exact English words in its speaker's voice`, L.length > 250 && !bad.length,
  { lines: L.length, speakers: speakers.length, bad: bad.slice(0, 12), pendingCredits: pending, keptExpressive: kept, caseOnly: caseOnly.length, exemptPlaceholders: exempt.length, skipped: JSON.parse(fs.readFileSync(fileURLToPath(new URL('../tools/voices/dub-lines.json', import.meta.url)), 'utf8')).skip, MB: +(bytes / 1e6).toFixed(1) });
// (the second pass's keys by name: the well's bottom, VESK-176, P182, P190, P192, Zoé's yard calls, NPCS-179, Pico and Dot)
const SECOND = /^(w71_|vk_|p182_|p190_|p191_c5_|t2_(zoe_call|dino_woke|zoe_done|zoe_close|call_|hint_)|rs_(zed|felix|missbloop|oldtim|ferdi|zp_vrell|zp_tosk|pico|dot)_|am_|mb179_|tb179_|tim179_|gl_)/;
const L2 = L.filter((e) => SECOND.test(e.key) && !KEEP_EXPR.has(e.speaker) && !PENDING.has(e.nameKey.slice(2) + '|' + e.key));
const bad2 = L2.filter((e) => { const m = M.lines[e.name]; return !m || !fs.existsSync(`${D.OUT}/${m.file}`) || m.words !== e.words; }).map((e) => e.name);
const need2 = ['w71_bucket', 'w71_lifted', 'w71_wheel', 'w71_lean', 'vk_vesk_wire', 'vk_tw_kell9', 'vk_hs_pic_tw', 'p182_ar_trim', 'p190_dark_buy', 'p191_c5_hatch_done', 't2_zoe_call', 't2_hint_dino', 't2_call_kettle', 'gl_0', 'rs_missbloop_0', 'rs_zp_tosk_g0'].filter((k) => !L2.some((e) => e.key === k));
check(`0b. the second pass's ${L2.length} lines (new keys and new speakers) each have their file`, L2.length >= 70 && !bad2.length && !need2.length,
  { n: L2.length, bad: bad2, notCollected: need2, bySpeaker: Object.fromEntries([...new Set(L2.map((e) => e.speaker))].map((sp) => [sp, L2.filter((e) => e.speaker === sp).length])) });

// ---- 0d. the third pass (29.11): chapter 3 on, each chapter whole: its lines collected, each with its file at 64 kbps
// (a few keys by name from every chapter: the arrival, a designed new voice, a line found by a variable speaker or key,
//  a dub-lines.json line), and the children kept on the Expressive voice
const THIRD = ['zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'].filter((c) => D.CHAPTERS[c]);
const L3 = L.filter((e) => THIRD.includes(e.ch) && !KEEP_EXPR.has(e.speaker) && M.lines[e.name]?.fmt === 'mp3_44100_64');
const need3 = { zeelich: ['zt_kell_1', 'zt_irsa_3', 'c2_bal_sealed1', 'c2_dial_sun', 'zt_lunch_up'], dig: ['c4_ilka_1', 'dt_dallan_1', 'c4_hesk_2'], steam: ['c5_tarra_1', 'dt_w5_1'], pass: ['c6_yorna_1', 'ps_lamps'],
  observatory: ['c7_keeper_1', 'ob_keeper_4'], evacuation: ['c8_f3_1', 'ev_tobin_z0'], council: ['c9_councilC_1', 'cn_kell_1', 'cn_bal_iso1'], throttle: ['og_oren_2'], ballastra: ['bl_tw_q1'], balances: ['bh_rw_1_hi'], survey: ['wk_row_wait'],
  network: ['nw_bal_p2'], shell: ['rl_bal_deep'], core: ['c3_core_vesk1', 'fd_oku_ask'], home: ['en_zoe_3', 'idle_keeper_home'] };
const miss3 = Object.entries(need3).filter(([c]) => D.CHAPTERS[c]).flatMap(([, ks]) => ks).filter((k) => !L3.some((e) => e.key === k));
const kids3 = L.filter((e) => KEEP_EXPR.has(e.speaker) && THIRD.includes(e.ch)).map((e) => e.name);
check(`0d. the third pass: ${L3.length} lines of ${THIRD.length} chapters (${THIRD.join(', ')}), each with its 64 kbps file; ${kids3.length} lines of the children kept Expressive`, THIRD.length >= 1 && L3.length >= 150 && !miss3.length && kids3.every((n) => !M.lines[n]),
  { n: L3.length, byChapter: Object.fromEntries(THIRD.map((c) => [c, L3.filter((e) => e.ch === c).length])), missing: miss3, keptExpressive: kids3.length, MB: +(L3.reduce((s, e) => s + (M.lines[e.name]?.bytes || 0), 0) / 1e6).toFixed(1) });

// ---- 0e. the fourth pass (29.11): the idle lines the third pass's scan missed (every idle_<id>_<chapter>, and a
// resident's idle list where the chapter's file names them), and dub-lines.json's `pass: 4` lines (what dub-sweep heard
// in every chapter without a file, Zeelich street's phase lines, NPCS-179's LBA2 cast and Gleb's later notes): each
// collected under its chapter with its 64 kbps file; children never listed (they keep the Expressive voice)
const X4 = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../tools/voices/dub-lines.json', import.meta.url)), 'utf8')).lines.filter((x) => x.pass === 4);
const K4 = new Set(X4.map((x) => x.key));
const L4 = L.filter((e) => (K4.has(e.key) || (e.group || '').startsWith('idle:')) && M.lines[e.name]?.fmt === 'mp3_44100_64');
// (the pass stopped part way, the coordinator, 29.11: the credits went to Twinsen's new voice; zeelich and dig were reached)
const need4 = ['idle_zoe_dig', 'idle_arthur_council', 'idle_ilka_shell', 'idle_dallan_evacuation', 'idle_councilC-1', 'idle_zbee1-1', 'idle_zmole2-1', 'idle_ztri1-1', 'zl_grumm_pre-1', 'zr_fen_pre-1', 'zr_oma_pre-1', 'lf_ossel_1', 'rs_bashir_kdry', 'rs_dg_cook_crew']
  .filter((n) => !L4.some((e) => e.name === n) || !fs.existsSync(`${D.OUT}/${M.lines[n]?.file}`));
const { voiceFor: vf4 } = await import('../src/engine/voice.js');
const kids4 = X4.filter((x) => vf4('n_' + x.id)?.kid && !D.voiceOf(C, x.id)).map((x) => x.key);
check(`0e. the fourth pass: ${L4.length} idle and dub-lines.json pass-4 lines, each with its 64 kbps file; no child listed`, L4.length >= 150 && !need4.length && !kids4.length,
  { n: L4.length, byChapter: Object.fromEntries(Object.keys(D.CHAPTERS).map((c) => [c, L4.filter((e) => e.ch === c).length]).filter(([, n]) => n)), missing: need4, kidsListed: kids4, MB: +(L4.reduce((s, e) => s + (M.lines[e.name]?.bytes || 0), 0) / 1e6).toFixed(1) });

// ---- 0f. DUB-ALL (30.11): the rest of the game's source (dub.mjs sideLines: the side quests, residents, shops, the
// Dino-Fly ...): every side line collected, each with its file (check 0 holds them too); a few keys by name from each
// area; the stage directions under someone else's name stay Twinsunian (staged: never a file)
const LS = L.filter((e) => e.side);
const needS = ['df_hi', 'df_rest', 'rs_luc_0', 'sw_ar1', 'kc_unlock', 'hs_crate1', 'e2_bram_l1', 'a_jet_b1', 'dp_bal_core', 'zo_orla_tab', 'dx_brosk_1', 'ih_post_cabin0_dry', 'qc_p2_ok_1', 'ow_wow_4', 'lf_first_ossel1', 'il_ulla', 'ip_kn_kid_1', 'tyl_ysel_1', 'zo_gant_glove', 'fr_mott_pay', 'w8q_1', 'dx_jaspa_done2', 'k_brosk_pay', 'w4b_ar_lampdone']
  .filter((k) => !LS.some((e) => e.key === k && M.lines[e.name] && fs.existsSync(`${D.OUT}/${M.lines[e.name].file}`)));
const { staged: ST } = await D.collect(Object.keys(D.CHAPTERS));
const stagedFiled = ST.filter((x) => Object.values(M.lines).some((m) => m.speaker === x.speaker && m.words === x.words));
check(`0f. DUB-ALL: ${LS.length} side lines (${[...new Set(LS.map((e) => e.side))].length} source files outside the chapters), each with its file; ${ST.length} stage directions left Twinsunian`, LS.length >= 1000 && !needS.length && !stagedFiled.length,
  { n: LS.length, byTier: Object.fromEntries([0, 1, 2, 3].map((t) => [t, LS.filter((e) => e.tier === t).length])), missing: needS, staged: ST.map((x) => x.key), stagedWithFile: stagedFiled.map((x) => x.key), MB: +(LS.reduce((s0, e) => s0 + (M.lines[e.name]?.bytes || 0), 0) / 1e6).toFixed(1) });

// ---- 0c. the packs (VOICE-PACKS)
const P = await import('../tools/voices/pack.mjs');
const PACKED = !!M.packs && process.env.DUB_FILES !== '1';
if (M.packs) {
  const pl = await P.plan(M), badPk = [];
  for (const [id, f] of Object.entries(M.packs.files)) {
    const fp = `${D.OUT}/${f.file}`;
    if (!fs.existsSync(fp)) { badPk.push(`${id}: ${f.file} missing`); continue; }
    const buf = fs.readFileSync(fp);
    if (buf.length !== f.bytes) badPk.push(`${id}: ${buf.length} bytes, index ${f.bytes}`);
    if (buf.length >= 32 * 1048576) badPk.push(`${id}: ${buf.length} bytes, over the artifact's 32 MiB`);
    for (const [n, a] of Object.entries(M.packs.at).filter(([, a]) => a.p === id)) {
      const lf = `${D.OUT}/${M.lines[n]?.file}`;
      if (!M.lines[n] || !fs.existsSync(lf) || !buf.subarray(a.o, a.o + a.n).equals(fs.readFileSync(lf))) badPk.push(`${n}: its slice of ${id} is not its file`);
    }
  }
  const unpacked = Object.keys(M.lines).filter((n) => !M.packs.at[n]);
  check(`0c. the voice packs: ${Object.keys(M.packs.files).length} packs hold all ${Object.keys(M.packs.at).length} lines, up to date (pack.mjs --check), each under 32 MiB, each line's slice its file byte for byte`,
    !pl.changed && !badPk.length && !unpacked.length,
    { packs: Object.fromEntries(Object.entries(M.packs.files).map(([id, f]) => [id, `${f.n} lines, ${(f.bytes / 1e6).toFixed(1)} MB`])), stale: pl.changed, bad: badPk.slice(0, 12), unpacked: unpacked.slice(0, 12) });
}

// one line per speaker (the longest under 90 characters: a few seconds), and a few more
const pick = {};
for (const e of L) if (!e.shared && D.voiceOf(C, e.speaker) && M.lines[e.name] && e.words.length < 90 && (!pick[e.speaker] || e.words.length > pick[e.speaker].words.length)) pick[e.speaker] = e;   // (DUB-ALL: a line pending for credits has no file yet; DUBMAP-283: a shared line's '@<voice>' is no speaker of the game)
const sample = Object.values(pick).map((e) => ({ name: e.name, key: e.nameKey, words: e.words, speaker: e.speaker }));
const BLOCK = sample.find((x) => x.speaker === 'gilbert')?.name;   // (its file answered 404: section 4)
optional(new RegExp('assets/voice-el/' + BLOCK + '\\.mp3'), 'answered 404 on purpose: a dubbed file that is not there (section 4)');

// ---- 1. old settings and an old save
const fixture = JSON.parse(fs.readFileSync(fileURLToPath(new URL('./fixtures/campaign/base-01.save.json', import.meta.url)), 'utf8'));
const oldSave = fixture.origins[0].localStorage.find((e) => e.name === 'lba3_save_v1').value;
const oldSet = JSON.parse(fixture.origins[0].localStorage.find((e) => e.name === 'sunshard_settings_v1').value);
const { browser, context, page } = await launch();
await context.route(new RegExp('assets/voice-el/' + BLOCK + '\\.mp3$'), (route) => route.fulfill({ status: 404, body: '' }));
// VOICE-PACKS: as published, the line files are not there (only the packs); the blocked line is taken out of the packs'
// index, so section 4 still has a line whose sound is missing. Every voice-el request is counted.
const NET = [];
let filesOff = PACKED, packRule = null;
page.on('request', (r) => { const m = r.url().match(/assets\/voice-el\/([^/?]+)/); if (m) NET.push(m[1]); });
if (PACKED) {
  optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'pack mode: a line file answered 404, as on the published builds (only the packs ship)');
  await context.route(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3$/, (route) => (filesOff ? route.fulfill({ status: 404, body: '' }) : route.fallback()));
  const M2 = JSON.parse(JSON.stringify(M)); delete M2.packs.at[BLOCK];
  await context.route(/assets\/voice-el\/manifest\.json$/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(M2) }));
  await context.route(/assets\/voice-el\/pack-[^/?]+\.mp3$/, async (route) => {
    const R = packRule;
    if (R && route.request().url().includes(R.file)) { if (R.ms === 404) return route.fulfill({ status: 404, body: '' }); await new Promise((r) => setTimeout(r, R.ms)); }
    return route.fallback();
  });
}
const packOfFile = (f) => Object.entries(M.packs?.files || {}).find(([, x]) => x.file === f)?.[1];
await page.addInitScript(([s, set]) => { if (!sessionStorage.getItem('dub170')) { sessionStorage.setItem('dub170', '1'); localStorage.setItem('lba3_save_v1', s); localStorage.setItem('sunshard_settings_v1', set); } }, [oldSave, JSON.stringify({ ...oldSet, voiceMode: 'expressive', voiceV: 3 })]);
await open(page, '?nocine');
const S1a = await page.evaluate(() => ({ mode: game.settings.voiceMode, v: game.settings.voiceV }));
// (VOICE-PACKS: on the title screen, before Continue: the chapter's film and first packs are fetched ahead)
for (let i = 0; i < 3; i++) { await page.evaluate(() => game.step(1 / 30)); await page.waitForTimeout(1100); }
const titleNet = { state: await page.evaluate(() => game.state), packs: [...new Set(NET.filter((f) => f.startsWith('pack-')))] };
await menu(page, 'continue');
const S1 = await page.evaluate(async () => { for (let i = 0; i < 30; i++) { game.step(1 / 30); await new Promise((r) => setTimeout(r, 20)); } return { chapter: game.story.cur.key, state: game.state, room: game.room?.id || null }; });
check('1. old settings (Expressive, the old default, voiceV 3) move to Real; a v5 save from the well\'s chapter loads into its chapter', S1a.mode === 'real' && S1a.v === 5 && S1.chapter === 'well', { settings: S1a, save: S1 });   // (DUB-ALL: voiceV 5, Classic gone)

// ---- 1b. lazy by chapter (VOICE-PACKS): in the well's chapter, no other chapter's pack has been asked for
await page.evaluate(async () => { for (let i = 0; i < 70; i++) { game.step(1 / 30); await new Promise((r) => setTimeout(r, 15)); } });
await page.waitForTimeout(1500);
if (PACKED) {
  const asked = [...new Set(NET.filter((f) => f.startsWith('pack-')))];
  const groups = asked.map((f) => packOfFile(f)?.g);
  const first = ['well-film-1', 'well-1'].map((id) => M.packs.files[id]?.file);
  check(`1b. on the title screen only the well's film and first packs are fetched ahead (${titleNet.packs.join(', ') || 'none'}); in the well's chapter only its packs are fetched (${asked.length}), no other chapter's`,
    first.every((f) => titleNet.packs.includes(f)) && titleNet.packs.length === first.length && asked.length > 0 && groups.every((g) => g === 'well' || g === 'well-film'),
    { title: titleNet, asked, groups, all: Object.keys(M.packs.files) });
}

// the page's helpers
await page.evaluate(() => {
  const G = game, A = G.audio, B = A.babble;
  window.T = { plays: 0 };
  const P = Object.getPrototypeOf(B);
  const sd = P._speakDub; P._speakDub = function (...a) { T.plays++; T.utts.push(null); const r = sd.apply(this, a); T.utts[T.utts.length - 1] = this.utt; return r; };
  T.utts = [];
  T.audible = () => T.utts.filter((u) => u && !u.released && u.end > A.ctx.currentTime).length + (B.utt && !B.utt.dub && !B.utt.released && B.utt.end > A.ctx.currentTime ? 1 : 0);
  const an = A.ctx.createAnalyser(); an.fftSize = 1024; A.voiceBus.connect(an);
  const buf = new Float32Array(an.fftSize);
  T.level = () => { an.getFloatTimeDomainData(buf); let p = 0; for (const x of buf) p = Math.max(p, Math.abs(x)); return p; };
  T.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // a line said in the box as a player would see it: what was heard, the box's text, the voice
  T.say = async (key, text, { reveal = false, frames = 70 } = {}) => {
    const h0 = B.heardN, p0 = T.plays;
    let peak = 0, active = 0, mouth = 0, since = -1, dubbingAfterReveal = null, boxText = '';
    G.say(key, [text], null, null);
    for (let i = 0; i < 120; i++) {
      G.step(1 / 30); await T.wait(30);
      if (reveal && i === 3) { G.input.taps.add('KeyE'); G.step(0.02); }
      if (reveal && i === 8) dubbingAfterReveal = B.dubbing;
      peak = Math.max(peak, T.level()); active = Math.max(active, T.audible()); mouth = Math.max(mouth, B.mouth().o);
      const bt = document.querySelector('#dialog .text')?.textContent || '';
      if (bt.length >= boxText.length) boxText = bt;
      if (B.heardN > h0 && since < 0) since = i;
      if (since >= 0 && i > frames && i - since > 20) break;
    }
    const heard = B.heard.filter((x) => x.i >= h0);
    G.input.taps.add('KeyE'); G.step(0.02); if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(0.02); }
    await T.wait(260); G.step(0.05);
    return { how: heard.map((x) => x.how + (x.why ? ':' + x.why : '')), file: heard[0]?.sig || null, plays: T.plays - p0, peak: +peak.toFixed(3), active, mouth: +mouth.toFixed(2), boxText, dubbingAfterReveal, liveAfter: B.live, audibleAfter: T.audible(), state: G.state };
  };
  T.settle = async () => { for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await T.wait(10); } };
});
await page.evaluate(async () => { await game.audio.ctx?.resume?.(); await T.settle(); });

// ---- 2. a line from every speaker
const S2 = [];
for (const x of sample) {
  if (x.name === BLOCK) continue;
  const a = await page.evaluate(([k, w]) => T.say(k, w), [x.key, x.words]);
  S2.push({ ...x, ...a });
}
// (a line that was not 'real': why, from the page: was its file found, and its load's state)
for (const r of S2) if (r.how.join() !== 'real') r.diag = await page.evaluate(async ([k, w, n]) => { const V = await import('/src/engine/voice.js'); return { found: V.dubOf(V.voiceFor(k), w)?.name ?? null, wanted: n }; }, [r.key, r.words, r.name]);
const badS2 = S2.filter((r) => r.how.join() !== 'real' || r.file !== r.name || r.plays !== 1 || r.active > 1 || !(r.peak > 0.005) || !(r.mouth > 0.1) || r.boxText !== r.words || r.liveAfter);
check(`2a. a line from each of ${S2.length} cast speakers of the dubbed chapters: its own file, once, with its subtitle, heard, the mouth moving, one voice at a time, nothing left after`, S2.length >= 20 && !badS2.length,
  { n: S2.length, bad: badS2.map((r) => ({ name: r.name, diag: r.diag, how: r.how, file: r.file, plays: r.plays, peak: r.peak, mouth: r.mouth, active: r.active, box: r.boxText === r.words })), peaks: Object.fromEntries(S2.map((r) => [r.speaker, r.peak])) });
const twice = await page.evaluate(async ([k, w]) => [await T.say(k, w), await T.say(k, w)], [sample[0].key, sample[0].words]);
check('2b. the same line said twice plays the same file both times', twice.every((r) => r.how.join() === 'real' && r.file === sample[0].name && r.plays === 1), twice.map((r) => ({ how: r.how, file: r.file, plays: r.plays })));

// ---- 3. reveal, next line, rapid skipping, closing
const zoe = L.find((e) => e.speaker === 'zoe' && e.words.length > 50 && e.words.length < 90);
const zoe2 = L.find((e) => e.speaker === 'zoe' && e.name !== zoe.name && e.words.length > 30);
const S3 = await page.evaluate(async ([k, w, w2]) => {
  const G = game, B = G.audio.babble;
  const rv = await T.say(k, w, { reveal: true });
  // a box of two lines: the second releases the first
  const two = { p0: T.plays, active: 0 };
  const h0 = B.heardN;
  G.say(k, [w, w2]);   // (two of Zoé's dubbed lines: the second must release the first)
  for (let i = 0; i < 25; i++) { G.step(1 / 30); await T.wait(30); two.active = Math.max(two.active, T.audible()); }
  G.input.taps.add('KeyE'); G.step(0.02); G.input.taps.add('KeyE'); G.step(0.02);
  for (let i = 0; i < 25; i++) { G.step(1 / 30); await T.wait(30); two.active = Math.max(two.active, T.audible()); }
  two.released = T.utts[T.utts.length - 2]?.released;
  G.input.taps.add('KeyE'); G.step(0.02); G.input.taps.add('KeyE'); G.step(0.02);
  await T.wait(300); G.step(0.05);
  two.heard = B.heard.filter((x) => x.i >= h0).map((x) => x.how); two.plays = T.plays - two.p0; two.live = B.live;
  // rapid skipping through ten lines
  const rapid = { p0: T.plays, active: 0, t0: performance.now() };
  G.say(k, Array(10).fill(w));
  for (let i = 0; i < 40 && G.state === 'dialog'; i++) { G.step(1 / 30); await T.wait(15); rapid.active = Math.max(rapid.active, T.audible()); if (i % 2) { G.input.taps.add('KeyE'); G.step(0.02); } }
  for (let i = 0; i < 20 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.02); }
  await T.wait(300); G.step(0.05);
  rapid.plays = T.plays - rapid.p0; rapid.live = B.live; rapid.state = G.state; rapid.audible = T.audible();
  return { rv, two, rapid };
}, [zoe.nameKey, zoe.words, zoe2.words]);
check('3a. the text revealed at once (E while it types): the dubbed line is not started again, it goes on to its end', S3.rv.plays === 1 && S3.rv.how.join() === 'real' && S3.rv.dubbingAfterReveal === true, S3.rv);
check('3b. the next line releases the dubbed one (never two voices); closing leaves nothing playing', S3.two.plays === 2 && S3.two.heard.join() === 'real,real' && S3.two.released === true && S3.two.active <= 1 && S3.two.live === 0, S3.two);
check('3c. rapid skipping through ten dubbed lines never stacks two voices, at most one start per line; the box closes into silence', S3.rapid.active <= 1 && S3.rapid.plays <= 10 && S3.rapid.live === 0 && S3.rapid.state === 'play', S3.rapid);

// ---- 2c. the lines came from the packs (VOICE-PACKS)
if (PACKED) {
  const pk = NET.filter((f) => f.startsWith('pack-')), per = {};
  for (const f of pk) per[f] = (per[f] || 0) + 1;
  const lineFiles = NET.filter((f) => f.endsWith('.mp3') && !f.startsWith('pack-'));
  check(`2c. pack mode: every speaker's line above came from the packs (${Object.keys(per).length} packs fetched, each once; line files asked for: ${lineFiles.length}, all 404)`,
    Object.keys(per).length >= 2 && Object.values(per).every((n) => n === 1) && Object.keys(per).some((f) => packOfFile(f)?.g === 'project'), { per, lineFiles: lineFiles.slice(0, 8) });
}

// ---- 4. a missing file; a line with no file
const gil = sample.find((x) => x.name === BLOCK);
const later = await page.evaluate(async () => { const { t } = await import('/src/game/i18n.js'); return t('rs_pico_0'); });   // (a child's line: no file in any voice (P206: every later chapter is dubbed now))
const S4 = await page.evaluate(async ([k, w, l]) => ({ missing: await T.say(k, w), later: await T.say(k, l) }), [gil.key, gil.words, later]);
check(`4. a dubbed line whose sound is not there (${BLOCK}: ${PACKED ? 'not in the packs\' index and ' : ''}its file answered 404): that line is silent, its words on screen (VOICE-302: never the Twinsunian babble among English voices); a line with no file is silent too`, /^silent:[a-z]+$/.test(S4.missing.how.join()) && S4.missing.plays === 0 && /^silent:[a-z]+$/.test(S4.later.how.join()), S4);

// ---- 4b. a pack that fails; a pack that comes late (VOICE-PACKS)
if (PACKED) {
  const x = sample.find((s) => s.name !== BLOCK && M.packs.at[s.name] && M.packs.files[M.packs.at[s.name].p].g === 'project');
  const file = M.packs.files[M.packs.at[x.name].p].file;
  optional(new RegExp('assets/voice-el/' + file.replace('.', '\\.')), 'answered 404 on purpose: a pack that fails (section 4b)');
  const forget = () => page.evaluate(async () => (await import('/src/engine/voice.js')).forgetDubs());
  const say = () => page.evaluate(([k, w]) => T.say(k, w), [x.key, x.words]);
  filesOff = false; packRule = { file, ms: 404 }; await forget();
  const n0 = NET.length, failed = await say(), viaFile = NET.slice(n0).includes(x.name + '.mp3');
  filesOff = true; packRule = { file, ms: 1200 }; await forget();
  const late = await say();
  packRule = { file, ms: 5000 }; await forget();
  const tooLate = await say();
  packRule = null; await page.waitForTimeout(3000); await forget();
  check(`4b. a pack that fails (${file}, 404): its line plays from its own file; the pack 1.2 s late: still the dubbed file; 5 s late (past DUB_WAIT): silent (VOICE-302), never the babble`,
    failed.how.join() === 'real' && failed.file === x.name && viaFile && late.how.join() === 'real' && late.file === x.name && /^silent:[a-z]+$/.test(tooLate.how.join()),
    { line: x.name, failed: { how: failed.how, file: failed.file, viaFile }, late: { how: late.how, file: late.file }, tooLate: { how: tooLate.how, peak: tooLate.peak } });
}

// ---- 5. Voice Style Expressive, then Real
const S5 = await page.evaluate(async ([k, w]) => {
  const V = await import('/src/engine/voice.js');
  game.settings.voiceMode = 'expressive'; game.applySettings();
  const e = await T.say(k, w);
  game.settings.voiceMode = 'real'; game.applySettings();
  const r = await T.say(k, w);
  return { expressive: e, real: r, realNow: V.realVoice() };
}, [zoe.nameKey, zoe.words]);
check('5. Voice Style Expressive: no dubbed file (the Expressive banks); Real again: the file', S5.expressive.how.join() === 'expr' && S5.expressive.plays === 0 && S5.real.how.join() === 'real' && S5.real.file === zoe.name && S5.realNow, { expressive: S5.expressive.how, real: S5.real.how, file: S5.real.file });

// ---- 6. Hebrew on screen, the English voice
const S6 = await page.evaluate(async (key) => {
  const { t } = await import('/src/game/i18n.js');
  game.settings.lang = 'he'; game.applySettings();
  const he = t(key);
  const r = await T.say('n_zoe', he);
  game.settings.lang = 'en'; game.applySettings();
  return { ...r, he, hebrew: /[֐-׿]/.test(r.boxText) };
}, 'op_zoe_5');
check('6. Hebrew on screen: the subtitle in Hebrew, the voice the English line\'s file', S6.hebrew && S6.how.join() === 'real' && S6.file === 'op_zoe_5', { how: S6.how, file: S6.file, box: S6.boxText });

// ---- 7. a film's subtitles
const S7 = await page.evaluate(async () => {
  const G = game, B = G.audio.babble;
  const { Cinematic } = await import('/src/engine/cinematic.js');
  const { t } = await import('/src/game/i18n.js');
  const p0 = T.plays, h0 = B.heardN;
  // two lines: Zoé's 1.0 s subtitle (its words last longer), a gap, then Twinsen's
  const def = { length: 7.5, shots: [],
    subs: [{ t: 0.3, d: 1.0, who: 'Zoé', text: t('op_zoe_5'), voice: 'n_zoe' }, { t: 4.5, d: 2.0, who: 'Twinsen', text: t('op_tw_2'), voice: 'n_hero' }], finish() {} };
  let after = null, atNext = null, active = 0, gap = null;
  const c = new Cinematic(G, def);
  await c.start();
  for (let i = 0; i < 320 && G.cine; i++) {
    G.step(1 / 30); await T.wait(25);
    const tt = G.cine?.t ?? 0;
    active = Math.max(active, T.audible());
    // (the moment Zoé's subtitle has gone: her dubbed line is not released; the audio clock runs on its own, so whether
    //  her words are still sounding at that game time depends on the machine's speed: not checked)
    if (after == null && tt > 1.35) after = { t: +tt.toFixed(2), released: T.utts[T.utts.length - 1]?.released ?? null, dubbing: B.dubbing, sub: document.querySelector('#cine-sub')?.classList.contains('show') };
    // (her file over, the next subtitle not yet up: the music and effects come back, not held down through the silence)
    if (gap == null && tt > 4.2) gap = { t: +tt.toFixed(2), ducked: !!G.audio.ducked, speaking: B.speaking, dubbing: B.dubbing };
    if (atNext == null && tt > 4.75) { const u = T.utts[T.utts.length - 2]; atNext = { t: +tt.toFixed(2), firstAudible: !!(u && !u.released && u.end > G.audio.ctx.currentTime), plays: T.plays - p0 }; }
  }
  await T.wait(300); G.step(0.05);
  return { heard: B.heard.filter((x) => x.i >= h0).map((x) => `${x.key}:${x.how}:${x.sig}`), plays: T.plays - p0, after, gap, atNext, active, live: B.live, state: G.state };
});
check('7. a film\'s subtitle plays its file; after its 1 s subtitle has gone the words go on; once they end the music is back (not ducked through the silence); by the next subtitle it is over or released; one voice at a time', S7.plays === 2 && S7.heard.join() === 'n_zoe:real:op_zoe_5,n_hero:real:op_tw_2' && S7.after?.released === false && S7.after?.sub === false && S7.gap?.ducked === false && S7.atNext?.firstAudible === false && S7.active <= 1 && S7.live === 0, S7);

// ---- 7b. Dialogue Advances: Automatically (the players' default; off under automation): a long dubbed line (Vesk's,
//      13 s, longer than the box's 7 s reading cap) is not cut; the box moves on only after its words end
const vesk = L.find((e) => e.key === 'c1_vesk_3');
const S7b = await page.evaluate(async ([k, w]) => {
  const G = game, B = G.audio.babble;
  await T.settle();
  G.hud.autoTalk = true;
  G.say(k, [w], null, null);
  let lastDub = null, heldAt9 = null, movedAt = null, t = 0;
  for (let i = 0; i < 30 * 30 && G.state === 'dialog'; i++) {
    lastDub = B.dubbing;
    G.step(1 / 30); t += 1 / 30; await T.wait(30);
    if (heldAt9 == null && t > 9) heldAt9 = { state: G.state, dubbing: B.dubbing };
  }
  movedAt = { t: +t.toFixed(1), state: G.state, dubbingJustBefore: lastDub };
  G.hud.autoTalk = false;
  await T.settle();
  return { heldAt9, movedAt };
}, [vesk.nameKey, vesk.words]);
check('7b. Dialogue Advances Automatically: Vesk\'s 13 s dubbed line is not cut by the 7 s reading cap; the box moves on after its words end', S7b.heldAt9?.state === 'dialog' && S7b.heldAt9?.dubbing === true && S7b.movedAt.state === 'play' && S7b.movedAt.dubbingJustBefore === false, S7b);

// ---- 7c. an overhead remark (P116) in a dubbed voice: heard to its end, though its reading time is over
const byWho = {}; for (const e of L) if (e.words.length > 50 && e.words.length < 110) (byWho[e.speaker] ||= e);
const S7c = await page.evaluate(async (byWho) => {
  const G = game, B = G.audio.babble, R = G.remarks;
  const n = G.npcs.find((x) => x.present && x.def?.minor && byWho[x.def.id] && x.def.id !== 'zoe' && x.def.id !== 'arthur');   // (a minor resident, as the game gives remarks: a story person's own scene can open a box over it)
  if (!R || !n) return { none: true };
  const e = byWho[n.def.id];
  G.hero.pos.set(n.pos.x + 1.2, n.pos.y, n.pos.z); G.step(0.05);
  // (the move itself can start a door's or an area's change (P206 run: 'state'): let it finish before the remark)
  for (let i = 0; i < 40 && (G.trans || G.state !== 'play'); i++) { G.step(1 / 30); await T.wait(30); }
  await T.settle();
  const before = { state: G.state, trans: !!G.trans };
  R.show(n, ['n_' + n.def.id, [e.words], null, null, '#fff']);
  for (let i = 0; i < 4; i++) { G.step(1 / 30); await T.wait(30); }
  if (R.cur) R.cur.t = 0.3;   // (its reading time over at once)
  for (let i = 0; i < 20; i++) { G.step(1 / 30); await T.wait(30); }
  const mid = { up: !!R.cur, dubbing: B.dubbing, how: B.heard.at(-1)?.how };
  let closedDub = null;
  for (let i = 0; i < 30 * 15 && R.cur; i++) { closedDub = B.dubbing; G.step(1 / 30); await T.wait(30); }
  return { id: n.def.id, file: e.name, mid, closed: !R.cur, dubbingJustBefore: closedDub, log: R.log.slice(-3), before, after: { state: G.state, trans: !!G.trans } };
}, byWho);
check('7c. an overhead remark in a dubbed voice stays up while its words are said (reading time over), and closes after them', S7c.none || (S7c.mid.up && S7c.mid.dubbing && S7c.mid.how === 'real' && S7c.closed && S7c.dubbingJustBefore === false), S7c);

// ---- 8. muted
const S8 = await page.evaluate(async ([k, w]) => {
  game.settings.voice = 0; game.applySettings();
  const r = await T.say(k, w);
  game.settings.voice = 0.8; game.applySettings();
  return r;
}, [zoe.nameKey, zoe.words]);
check('8. the voice muted: nothing plays, the mouth follows the file', S8.how.join() === 'muted' && S8.plays === 0 && S8.mouth > 0.1, S8);

// ---- 10. Zoé's yard calls (the user, 28.11): her bubble as before, with her dubbed line from where she stands; never
//      over other speech; muted with the voice volume; Voice Style Expressive: the bubble alone, as before
const S10 = await page.evaluate(async ([zk, zw]) => {
  const G = game, A = G.audio, B = A.babble, S = G.story.cur.steps;
  const z = S?.ch?.npc('zoe');
  if (!S || !z) return { none: true, steps: !!S };
  await T.settle();
  // (outdoors by the house, Zoé beside him: the yard's own setting; this save is past the yard, so she is put there and
  //  kept there for the test: the voice path is under test, not where the story puts her)
  const door = G.world?.houses?.[0]?.door;
  if (G.room) G.exitRoom({ x: (door?.x ?? -40) + 2.5, z: (door?.z ?? 70) + 2.5, a: 0 }, true);
  for (let i = 0; i < 20; i++) { G.step(1 / 30); await T.wait(20); }
  await T.settle();
  const was = { room: G.room?.id ?? null, zoe: !!z.present, d: +Math.hypot(G.hero.pos.x - z.pos.x, G.hero.pos.z - z.pos.z).toFixed(1) };
  const keep = () => { if (!z.present) z.setPresent?.(true); if (Math.hypot(z.pos.x - G.hero.pos.x, z.pos.z - G.hero.pos.z) > 8) z.pos.set(G.hero.pos.x + 3, G.hero.pos.y, G.hero.pos.z + 2); };
  keep();
  const where = { was, room: G.room?.id ?? null, zoe: !!z.present };
  const run = async (key, { box = null, frames = 120 } = {}) => {
    if (box) { G.say(box[0], [box[1]], null, null); for (let i = 0; i < 12; i++) { G.step(1 / 30); await T.wait(30); } }
    const h0 = B.heardN, p0 = T.plays, sp = A._space?.({ x: z.pos.x, z: z.pos.z });
    let active = 0, pan = null;
    keep(); S.speak(key, 3);
    const bubble = !!S.bub && S.bub.key === key, mine = !!S.callOpts;
    for (let i = 0; i < frames; i++) {
      keep(); G.step(1 / 30); await T.wait(30); active = Math.max(active, T.audible());
      const u = B.utt; if (pan == null && u?.dub === key) pan = u.nodes.some((n) => n instanceof StereoPannerNode);
    }
    const heard = B.heard.filter((x) => x.i >= h0).map((x) => `${x.key}:${x.how}:${x.sig}`);
    if (box) await T.settle();
    return { heard, plays: T.plays - p0, active, bubble, mine, pan, spPan: sp ? +sp.pan.toFixed(2) : null, after: { opts: !!S.callOpts, v: !!B.v, ducked: !!A.ducked, live: B.live } };
  };
  const real = await run('t2_zoe_call');
  const again = await run('t2_call_kettle', { frames: 260 });
  const busy = await run('t2_hint_tap', { box: [zk, zw], frames: 20 });
  G.settings.voice = 0; G.applySettings();
  const muted = await run('t2_call_go', { frames: 60 });
  G.settings.voice = 0.8; G.applySettings();
  G.settings.voiceMode = 'expressive'; G.applySettings();
  const expr = await run('t2_zoe_done', { frames: 40 });
  G.settings.voiceMode = 'real'; G.applySettings();
  return { where, real, again, busy, muted, expr };
}, [zoe.nameKey, zoe.words]);
const okCall = (r, key) => r.bubble && r.heard.join() === `n_zoe:real:${key}` && r.plays === 1 && r.active <= 1 && r.pan === (Math.abs(r.spPan) > 0.04) && !r.after.opts && !r.after.v && !r.after.ducked && r.after.live === 0;
check('10. Zoé\'s yard call: the bubble and her dubbed line (once, her file, to the side she stands on), then let go (the music back); a box line being said keeps the floor (the call is only read); muted: nothing heard; Expressive: the bubble alone',
  !S10.none && okCall(S10.real, 't2_zoe_call') && okCall(S10.again, 't2_call_kettle') &&
  S10.busy.bubble && !S10.busy.mine && !S10.busy.heard.some((h) => h.includes('t2_hint_tap')) && S10.busy.active <= 1 &&
  S10.muted.bubble && S10.muted.plays === 0 && S10.muted.heard.join() === 'n_zoe:muted:t2_call_go' &&
  S10.expr.bubble && S10.expr.heard.length === 0 && S10.expr.plays === 0, S10);

// ---- 9. the people of chapters 1-2, talked to in the running game (the story's own talk, followed to its end)
const sweep = () => page.evaluate(async () => {
  const G = game, V = await import('/src/engine/voice.js'), I = await import('/src/game/i18n.js');
  const heard = [], seen = new Set(), say0 = G.say;
  for (const n of G.npcs.filter((x) => x.present && x.def?.id)) {
    let depth = 0;
    G.say = function (name, lines, done) {
      for (const s of [].concat(lines)) { const w = I.spoken(String(s)); if (seen.has(name + w)) continue; seen.add(name + w); if (V.voiceFor(name)) heard.push({ name, words: w, dub: !!V.dubOf(V.voiceFor(name), w) }); }
      if (done && depth++ < 12) done();
    };
    try { G.story.talk(n); } catch { /* a talk that needs a scene */ }
    G.say = say0;
    G.hud.dialog?.el?.classList.add('hidden'); G.setState?.('play');
  }
  return { chapter: G.story.cur.key, heard };
});
const W9 = await sweep();
await page.evaluate(() => { const G = game; G.flags.prologueDone = true; G.flags.intro = true; G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } });
const P9 = await sweep();
const NOT_CAST = new Set(Object.keys(C.flags || {}).filter((k) => !D.voiceOf(C, k)).map((k) => 'n_' + k));
const skipped = new Set(JSON.parse(fs.readFileSync(fileURLToPath(new URL('../tools/voices/dub-lines.json', import.meta.url)), 'utf8')).skip.map((k) => M.lines[k]?.words).filter(Boolean));
// (a line with a placeholder filled in at run time, Gleb's "My notes say you're after this: {obj}", is exempt by design)
const E = (await D.text()).en;
const PLACE = Object.values(E).filter((v) => typeof v === 'string' && /\{\w+\}/.test(v)).map((v) => new RegExp('^' + v.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\w+\\?\}/g, '.+') + '$'));
const miss9 = [W9, P9].flatMap((R) => R.heard.filter((h) => !h.dub && !NOT_CAST.has(h.name) && !/^Zzz/.test(h.words) && !skipped.has(h.words) && !PLACE.some((re) => re.test(h.words))).map((h) => `${R.chapter}: ${h.name} ${h.words.slice(0, 60)}`));
check(`9. every person present in chapters 1-2, talked to (${W9.heard.length + P9.heard.length} lines heard): each line has its file${NOT_CAST.size ? `, but those not cast (${[...NOT_CAST].join(', ')})` : ''}`, W9.chapter === 'well' && P9.chapter === 'project' && !miss9.length,
  { well: W9.heard.length, project: P9.heard.length, dubbed: [W9, P9].reduce((a, R) => a + R.heard.filter((h) => h.dub).length, 0), missing: miss9, notCast: [W9, P9].flatMap((R) => R.heard.filter((h) => NOT_CAST.has(h.name)).map((h) => h.name)) });

await browser.close();
process.exit(done());
