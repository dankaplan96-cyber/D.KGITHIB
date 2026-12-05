// P161 / P163 / P153 (the user, 27-28.11; docs/lba-maturity/VOICES-161.md): "the same sentence must not sound different
// each time"; "there are still robotic voices: the guard, when you enter, complains in a robotic voice and then there
// is a normal voice"; "delete the robotic speech files". In the running game, with the voice banks answered late (DELAY
// ms, default 600: as over the network, where a bank first asked for when its speaker began was not decoded within the
// 0.3 s a line used to wait, and the line was synthesised):
//   0. the static sweep: every speaker the game names (n_* keys in the English text and the voice table) maps to an
//      Expressive bank in the manifest, except the ones listed silent (machines; signs and places); the synthesis
//      engine is gone (no live synthesis in Babble, no voicewords.js / voicesynth.js in the game's files)
//   1. the depot guard's entry complaint, by the story's own code (his bank never asked for by name before): voiced once,
//      from his Expressive bank, one utterance, each line he is given heard once; 1b. a line whose bank is cold (every
//      bank forgotten, the bank answered late but inside the 2.5 s wait) waits for it and is then voiced once; 1c. a bank
//      answered after the wait: that line is silent (never begun late), the speaker's next line is voiced
//   2. a line from every kind of speaker (the main cast, Vesk and Gilbert, residents of each family, the peoples that
//      were synthesised before: elves, Zeelich's triangle-heads, Mosquibees, moles, Spheros, Oren, the big creature):
//      each voiced from an Expressive bank (never synthesised, never silent once its bank is in), started once per line,
//      never two voices at once, heard (the voice bus's level), and the same line said again gives the same phrase
//      sequence (its fingerprint: bank, clips, gaps, rate)
//   3. revealing the line at once (E while it types) does not voice it again; the next line releases the old one;
//      rapid skipping never stacks two voices; closing leaves nothing playing
//   4. a bank that is not there (answered 404): its speaker's lines are silent with the text box, not synthesised
//   5. Classic: voiced from the Classic banks, the same line the same each time (DUB-ALL, 30.11: Classic left Settings →
//      Voice Style; its engine path stays in voice.js, shared with Twinsunian's bank loading, and the voice lab auditions it)
//   6. the voice muted (its volume at 0): nothing plays, the mouth still moves
// Automated runtime only (SwiftShader, headless Chromium): nothing here says how a voice sounds.
import { launch, open, menu, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const DELAY = +(process.env.DELAY ?? 600), SLOW = 300, LATE_MS = 4000;
const LATE = 'quetch-f-3';   // (a bank answered after a line's wait (BANK_WAIT 2.5 s): section 1c)
const BLOCK = 'grobo-kid-1.ogg';   // (the Grobo children's only Expressive bank: Pim, Dot)
optional(new RegExp('assets/voice2/' + BLOCK.replace('.', '\\.')), 'answered 404 on purpose: a bank that is not there (section 4)');
const { browser, context, page } = await launch();
await context.route(/assets\/voice2?\/.*\.(ogg|json)$/, async (route) => {
  const u = route.request().url();
  if (u.endsWith('/voice2/' + BLOCK)) return route.fulfill({ status: 404, body: '' });
  // (the Esmer women's banks answered later still: section 1b's wait; LATE after the wait is over: section 1c)
  await new Promise((r) => setTimeout(r, DELAY + (/\/voice2\/esmer-f-/.test(u) ? SLOW : 0) + (u.endsWith('/voice2/' + LATE + '.ogg') ? LATE_MS : 0))); return route.fallback();
});
await open(page, '?nocine');
await menu(page, 'new');
// (P170: Voice Style Real is the default now; this suite is about the Expressive voice, so it plays Expressive)
await page.evaluate(() => { game.settings.voiceMode = 'expressive'; game.applySettings(); });

// ---- 0. the static sweep
const keys = new Set();
const TXT = new URL('../src/game/text/', import.meta.url);
for (const f of fs.readdirSync(TXT)) if (f.endsWith('.js')) for (const m of fs.readFileSync(new URL(f, TXT), 'utf8').matchAll(/\b(n_[a-z0-9_]+)\s*:/g)) keys.add(m[1]);
const engine = new URL('../src/engine/', import.meta.url);
const gone = ['voicewords.js', 'voicesynth.js'].filter((f) => fs.existsSync(new URL(f, engine)));
const S0 = await page.evaluate(async (keys) => {
  const V = await import('/src/engine/voice.js');
  const B = game.audio.babble;
  await B.prepare(['n_hero'], { wait: true });
  for (const id of Object.keys(V.VOICES)) keys.push('n_' + id);
  const none = [], silent = [];
  for (const k of [...new Set(keys)].sort()) { const v = V.voiceFor(k); if (!v) { silent.push(k); continue; } if (!V.exprBankOf(v)) none.push(`${k} (${v.race})`); }
  const P = Object.getPrototypeOf(B);
  const synth = ['_synth', '_build', '_words', '_wordsLine', '_job'].filter((m) => typeof P[m] === 'function');
  return { n: new Set(keys).size, keys: [...new Set(keys)], none, silent, synth, mode: game.settings.voiceMode };
}, [...keys]);
check('0. every speaker the game names speaks from an Expressive bank (machines and signs aside, listed); the synthesis is gone from the game', S0.mode === 'expressive' && S0.none.every((k) => /^n_drones /.test(k)) && !S0.synth.length && !gone.length, { speakers: S0.n, noBank: S0.none, noVoice: S0.silent, synthMethods: S0.synth, filesLeft: gone });

// the page's helpers: a line said and played as a player would, what it did
await page.evaluate(() => {
  const G = game, A = G.audio, B = A.babble, P = Object.getPrototypeOf(B);
  window.V161 = { plays: 0, maxActive: 0 };
  // (every utterance scheduled, and the clips it scheduled: V161.audible() counts the utterances still sounding and not
  //  released, from the utterances themselves, not from Babble.active)
  V161.utts = []; V161.sched = [];
  const p0 = P._play; P._play = function (...a) {
    V161.plays++;
    const r = p0.apply(this, a);
    V161.utts.push(this.utt); if (V161.utts.length > 32) V161.utts.shift();
    V161.sched.push(this.played.slice(-a[0].picks.length));
    return r;
  };
  V161.audible = () => V161.utts.filter((u) => u && !u.released && u.end > A.ctx.currentTime).length;
  const an = A.ctx.createAnalyser(); an.fftSize = 1024; A.voiceBus.connect(an);
  const buf = new Float32Array(an.fftSize);
  V161.level = () => { an.getFloatTimeDomainData(buf); let p = 0; for (const x of buf) p = Math.max(p, Math.abs(x)); return p; };
  V161.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // say one line, step until its voice has started (or ~3 s), let it play, close; what it did
  V161.say = async (key, text, { reveal = false, frames = 50 } = {}) => {
    const h0 = B.heardN, pl0 = V161.plays, s0 = V161.sched.length;
    let peak = 0, active = 0, mouth = 0, since = -1;
    G.say(key, [text], null, null);
    for (let i = 0; i < 110; i++) {
      G.step(1 / 30); await V161.wait(30);
      if (reveal && i === 2) { G.input.taps.add('KeyE'); G.step(0.02); }   // (revealed at once: the line's voice must not start again)
      peak = Math.max(peak, V161.level()); active = Math.max(active, V161.audible()); mouth = Math.max(mouth, B.mouth().o);
      if (B.heardN > h0 && since < 0) since = i;
      if (since >= 0 && i > frames && i - since > 25) break;   // (heard for a moment after its voice began)
    }
    const heard = B.heard.filter((x) => x.i >= h0);
    G.input.taps.add('KeyE'); G.step(0.02); if (G.state === 'dialog') { G.input.taps.add('KeyE'); G.step(0.02); }
    await V161.wait(260); G.step(0.05);
    // (played: the clips of the line, from its fingerprint 'set:bank@rate|clip+gap,...')
    const sig = heard[0]?.sig || null, played = sig ? sig.split('|')[1].split(',').filter(Boolean).map((c) => sig.split('@')[0] + ':' + c.split('+')[0]) : [];
    return { key, how: heard.map((x) => x.how + (x.why ? ':' + x.why : '')), sig, plays: V161.plays - pl0, played, scheduled: V161.sched.slice(s0).flat(), peak: +peak.toFixed(3), active, mouth: +mouth.toFixed(2), liveAfter: B.live, state: G.state };
  };
  V161.settle = async () => { for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); await V161.wait(10); } };
});
await page.evaluate(async () => { await game.audio.ctx?.resume?.(); await V161.settle(); });

// ---- 1. the depot guard's entry complaint, cold
const S1 = await page.evaluate(async () => {
  const G = game, B = G.audio.babble, D = G.world.depot, gt = D.gates[0];
  G.exitRoom({ x: gt.out.x - 3, z: gt.out.z, a: Math.PI / 2 }, true); G.step(1); await V161.wait(200);
  for (let k = 0; k < 20; k++) { G.step(1 / 30); await V161.wait(33); }
  const W = G.story.depot, guard = W.guard();
  if (!guard) return { guard: false };
  const h0 = B.heardN, pl0 = V161.plays, issued = [], say0 = G.say;
  G.say = function (name, lines, ...a) { if (name === 'n_dw_guard') issued.push(...lines); return say0.call(this, name, lines, ...a); };
  let peak = 0, active = 0;
  G.hero.pos.set(D.valve.x, G.hero.pos.y, D.valve.z + 0.5);
  W.spotted(guard);
  for (let line = 0; line < 4 && G.state === 'dialog'; line++) {
    for (let k = 0; k < 75; k++) { G.step(1 / 30); await V161.wait(33); peak = Math.max(peak, V161.level()); active = Math.max(active, V161.audible()); }
    G.input.taps.add('KeyE'); G.step(0.02); G.input.taps.add('KeyE'); G.step(0.02);
  }
  for (let k = 0; k < 30; k++) { G.step(1 / 30); await V161.wait(20); }
  G.say = say0;
  const hs = B.heard.filter((x) => x.i >= h0);
  return { guard: true, heard: hs.map((x) => `${x.key}:${x.how}${x.why ? ':' + x.why : ''}`), texts: hs.filter((x) => x.key === 'n_dw_guard').map((x) => x.text), issued, plays: V161.plays - pl0, peak: +peak.toFixed(3), active };
});
const g1 = S1.heard?.filter((x) => x.startsWith('n_dw_guard')) || [];
// (each line the scene issued is heard once, in order: as many voiced lines as issued, each text once, as many
//  utterances played as lines heard)
check('1. the depot guard\'s entry complaint (cold bank, the story\'s own code): each of his lines voiced once, from his Expressive bank, one voice at a time, heard', S1.guard && g1.length >= 1 && g1.every((x) => x === 'n_dw_guard:expr') && S1.issued.length === g1.length && S1.texts.join('|') === S1.issued.join('|') && new Set(S1.texts).size === S1.texts.length && S1.heard.every((x) => /:expr$/.test(x)) && S1.plays === S1.heard.length && S1.active <= 1 && S1.peak > 0.01, S1);

// ---- 1b. the wait itself: every bank forgotten (forgetBanks: nothing decoded, nothing fetched ahead; the manifest kept),
// the bank answered late (DELAY + SLOW ms, inside BANK_WAIT): the line starts once its bank is in, voiced once, from it
const S1b = await page.evaluate(async () => {
  const G = game, B = G.audio.babble, V = await import('/src/engine/voice.js');
  V.forgetBanks();
  const r = await V161.say('n_nara', 'The wind is turning. Can you feel it?');
  return { bank: V.exprBankOf(V.voiceFor('n_nara'))?.[0], ...r };
});
check(`1b. a cold line waits for its bank (every bank forgotten, the bank answered ${DELAY + SLOW} ms late: inside the 2.5 s wait) and is then voiced once from it, never synthesised`, S1b.how.join() === 'expr' && S1b.plays === 1 && S1b.played.length >= 1 && S1b.played.every((p) => p.startsWith(`x:${S1b.bank}:`)) && S1b.peak > 0.005, S1b);
// (1c. a bank answered after the wait: the line is silent, nothing starts late; once the bank is in, the speaker's next
//  line is voiced from it)
const S1c = await page.evaluate(async (LATE) => {
  const G = game, B = G.audio.babble, V = await import('/src/engine/voice.js');
  const id = Object.keys(V.VOICES).find((k) => V.exprBankOf(V.voiceFor('n_' + k))?.[0] === LATE);
  if (!id) return { id: null };
  const a = await V161.say('n_' + id, 'Is that you? I was just going to bed.');
  const p0 = V161.plays;
  for (let k = 0; k < 60; k++) { G.step(1 / 30); await V161.wait(50); }   // (the late bank comes in meanwhile: nothing may start)
  const latePlays = V161.plays - p0;
  const b = await V161.say('n_' + id, 'Is that you? I was just going to bed.');
  return { id, a, b, latePlays };
}, LATE);
check(`1c. a bank answered after the line's wait (${LATE}, ${LATE_MS} ms late): that line is silent, nothing starts late; the speaker's next line is voiced from it`, S1c.id && S1c.a.how.join() === 'silent:late' && S1c.a.plays === 0 && S1c.latePlays === 0 && S1c.b.how.join() === 'expr' && S1c.b.plays === 1 && S1c.b.played.every((p) => p.startsWith(`x:${LATE}:`)), S1c);

// ---- 2. every kind of speaker, each line twice
const LINES = [
  ['n_hero', "I'll check the well."], ['n_zoe', 'Dry again. But listen. Something is still knocking in there.'],
  ['n_arthur', 'I put my cup under the pipe, Dad. For when it comes back.'], ['n_baldino', "Twinsen? Twinsen! It's Baldino, on Zeelich! I advise the project. That is, I advise, and they don't listen!"],
  ['n_vesk', "Crystals? Fascinating. We're drilling for the planet's heat, and to do it we diverted the groundwater. Your well paid for it. I apologise."],
  ['n_vesk', "Three valves, Twinsen: orchard, depot, cliffs. I'm counting on you."],
  ['n_gilbert', 'Water! Steaming hot. You could boil an egg in it. Better than nothing.'], ['n_gilbert', 'A ferry that runs on light! In my day we rowed, and even that was showing off.'],
  ['n_sendell', 'Twinsen. Listen. The planet is speaking.'], ['n_mira', "Welcome to the water office, Twinsen. Yes, we know there's no water. Yes, we complain about it too."],
  ['n_doran', "The project ferry's due in today, round from Desert Island. On light, they say. I'll believe it when it ties up."],
  ['n_guard', 'Please step aside, citizen. Unloading in progress.'], ['n_farmer1', 'My pipes are fine! I kick them every morning.'],
  ['n_councilB', 'The council meets at noon. Bring your questions.'], ['n_tim', 'Can I come? Please?'], ['n_dtrader', 'Best prices on the island. Ask anyone.'],
  ['n_yorna', 'Careful, it is hot.'], ['n_tilde', 'Hop on, hop off!'], ['n_aven', 'The wind is turning.'],
  ['n_oren', 'No. The gate stays closed. I am sorry.'], ['n_joe', 'A spell? Of course. Watch closely.'], ['n_keraooc', 'Magic is patience, young man.'],
  ['n_ztri1', 'Papers, please.'], ['n_zbee1', 'Bzz! Flowers first, questions later!'], ['n_zmole1', 'Dark down here. We like it.'], ['n_sphero1', 'Round and round we go!'], ['n_dinofly', 'Hrrm.'],
];
const S2 = await page.evaluate(async (LINES) => {
  const G = game, B = G.audio.babble, V = await import('/src/engine/voice.js');
  G.exitRoom({ x: -12, z: 8, a: 0 }, true, true); G.step(0.1); await V161.wait(300);
  const out = [];
  for (const [k, s] of LINES) {
    const a = await V161.say(k, s), b = await V161.say(k, s);
    out.push({ k, bank: V.exprBankOf(V.voiceFor(k))?.[0] || null, a, b, same: !!a.sig && a.sig === b.sig });
  }
  return out;
}, LINES);
const bad2 = S2.filter((r) => !(r.a.how.join() === 'expr' && r.b.how.join() === 'expr' && r.a.plays === 1 && r.b.plays === 1 && r.a.active <= 1 && r.b.active <= 1 && r.a.peak > 0.005 && r.a.played.length >= 1 && r.a.played.every((p) => p.startsWith(`x:${r.bank}:`)) && r.a.scheduled.join() === r.a.played.join() && r.b.scheduled.join() === r.b.played.join() && r.a.liveAfter === 0 && r.b.liveAfter === 0));
check(`2a. ${S2.length} lines from every kind of speaker: each voiced from its own Expressive bank (never synthesised, never silent), started once, one voice at a time, heard, nothing left after`, !bad2.length, bad2.length ? bad2 : S2.map((r) => `${r.k}: ${r.bank} ${r.a.played.length} clip(s), peak ${r.a.peak}`));
const diff2 = S2.filter((r) => !r.same || r.a.scheduled.join() !== r.b.scheduled.join());
check('2b. the same line said twice gives the same phrase sequence (bank, clips, gaps, rate; and the clips actually scheduled), for every speaker (P161)', !diff2.length, diff2.length ? diff2.map((r) => ({ k: r.k, a: r.a.sig, b: r.b.sig })) : S2.map((r) => `${r.k}: ${r.a.sig.slice(0, 70)}`));
const vg = S2.filter((r) => /n_(vesk|gilbert)/.test(r.k));
check('2c. Vesk and Gilbert (P153): every line from their own Expressive banks', vg.length === 4 && vg.every((r) => r.a.played.length && r.a.played.every((p) => /^x:(vesk|gilbert):/.test(p))), vg.map((r) => ({ k: r.k, played: r.a.played })));

// the same line after other lines (who spoke before used to decide Twinsen's "hm" and which clips were used lately)
const S2d = await page.evaluate(async () => {
  const L = 'Maybe. I think it was the pipe...', G = "Water! Steaming hot. You could boil an egg in it. Better than nothing.";
  const a = await V161.say('n_hero', L);
  await V161.say('n_zoe', 'Where were you? Is it the pump?');
  const b = await V161.say('n_hero', L);
  const g1 = await V161.say('n_gilbert', G);
  for (const x of ['Water!', 'Steaming hot.', 'Better than nothing.']) await V161.say('n_gilbert', x);
  const g2 = await V161.say('n_gilbert', G);
  return { hero: [a.sig, b.sig], gilbert: [g1.sig, g2.sig] };
});
check('2d. the same line after other lines (a question from Zoé before Twinsen; Gilbert\'s own other lines between) is the same performance', S2d.hero[0] && S2d.hero[0] === S2d.hero[1] && S2d.gilbert[0] && S2d.gilbert[0] === S2d.gilbert[1], S2d);

// ---- 2e. every speaker the game names (the sweep's keys), without playing: the line planned twice, other lines planned
// between, gives the same fingerprint, from an Expressive bank (voiceLine: the choice _speak makes)
const S2e = await page.evaluate(async (keys) => {
  const V = await import('/src/engine/voice.js');
  const L = 'Where did all the water go? I looked everywhere, but the well is dry.', others = ['No.', 'Hey! Hands off the project\'s valve!', 'Well... maybe tomorrow.'];
  const bad = [], none = []; let n = 0;
  for (const k of keys) {
    const v = V.voiceFor(k); if (!v) continue;
    const a = V.voiceLine(v, L).clips?.sig;
    for (const o of others) V.voiceLine(v, o);
    const b = V.voiceLine(v, L).clips?.sig;
    if (!a) { none.push(k); continue; }
    n++; if (a !== b) bad.push({ k, a, b });
  }
  return { n, bad, none };
}, [...new Set([...S0.keys])]);
check(`2e. every speaker the game names (${S2e.n}): the same line planned twice, others between, the same performance; only machines without a bank`, S2e.n > 250 && !S2e.bad.length && S2e.none.every((k) => k === 'n_drones'), S2e.bad.length ? S2e : { n: S2e.n, none: S2e.none });

// ---- 3. reveal at once, the next line, rapid skipping, close
const S3 = await page.evaluate(async () => {
  const G = game, B = G.audio.babble;
  const rv = await V161.say('n_zoe', 'Doran is getting the ship ready at the spaceport. Be careful up there, Twinsen. And come back.', { reveal: true });
  // a box of two lines: the second releases the first (one voice), each line started once
  const pl0 = V161.plays, h0 = B.heardN; let active = 0;
  G.say('n_hero', ['The shell? What shell?', 'I fixed that yesterday.'], null, null);
  for (let i = 0; i < 25; i++) { G.step(1 / 30); await V161.wait(30); active = Math.max(active, V161.audible()); }
  G.input.taps.add('KeyE'); G.step(0.02); G.input.taps.add('KeyE'); G.step(0.02);   // (reveal, then the next line)
  for (let i = 0; i < 40; i++) { G.step(1 / 30); await V161.wait(30); active = Math.max(active, V161.audible()); }
  G.input.taps.add('KeyE'); G.step(0.02); G.input.taps.add('KeyE'); G.step(0.02);
  await V161.wait(300); G.step(0.05);
  const two = { plays: V161.plays - pl0, heard: B.heard.filter((x) => x.i >= h0).map((x) => x.how), active, live: B.live };
  // rapid skipping: ten lines, E every other frame
  const lines = Array.from({ length: 10 }, (_, i) => ['Delivery forms.', 'And a very old sandwich.', "Bore blueprints. I can't read them, but Twinsen will.", 'Here: "Evacuation plan."', "That's all?"][i % 5]);
  let ra = 0, rpeak = 0, maxLive = 0; const pr0 = V161.plays;
  G.say('n_zoe', lines, null, null);
  for (let i = 0; i < 70 && G.state === 'dialog'; i++) { G.step(1 / 30); if (i % 2) { G.input.taps.add('KeyE'); G.step(0.01); } await V161.wait(20); ra = Math.max(ra, V161.audible()); rpeak = Math.max(rpeak, V161.level()); maxLive = Math.max(maxLive, B.live); }
  await V161.wait(350);
  return { rv, two, rapid: { active: ra, peak: +rpeak.toFixed(3), maxLive, plays: V161.plays - pr0, state: G.state, liveAfter: B.live, after: V161.level() } };
});
check('3a. a line revealed at once (E while it types) is voiced once, not again', S3.rv.plays === 1 && S3.rv.how.join() === 'expr', S3.rv);
check('3b. a box of two lines: each line started once, the second releases the first (never two voices), nothing left after', S3.two.plays === 2 && S3.two.heard.join() === 'expr,expr' && S3.two.active <= 1 && S3.two.live === 0, S3.two);
check('3c. rapid skipping through ten lines never stacks two voices, at most one start per line; the box closes into silence', S3.rapid.active <= 1 && S3.rapid.plays <= 10 && S3.rapid.peak < 0.9 && S3.rapid.liveAfter === 0 && S3.rapid.after < 0.001 && S3.rapid.state === 'play', S3.rapid);

// ---- 4. a bank that is not there
const S4 = await page.evaluate(async () => {
  const V = await import('/src/engine/voice.js');
  const bank = V.exprBankOf(V.voiceFor('n_pim'))?.[0];
  const r = await V161.say('n_pim', 'Look, a frog!');
  return { bank, ...r };
});
check(`4. a bank answered 404 (${BLOCK}): its speaker's line is silent with the text box, nothing synthesised, nothing played`, S4.bank === 'grobo-kid-1' && S4.how.join() === 'silent:failed' && S4.plays === 0 && S4.played.length === 0 && S4.peak < 0.001, S4);

// ---- 5. Classic
const S5 = await page.evaluate(async () => {
  const V = await import('/src/engine/voice.js');
  V.setVoiceMode('classic'); game.settings.voiceMode = 'classic';
  const a = await V161.say('n_vesk', "Three valves, Twinsen: orchard, depot, cliffs. I'm counting on you."), b = await V161.say('n_vesk', "Three valves, Twinsen: orchard, depot, cliffs. I'm counting on you.");
  V.setVoiceMode('expressive'); game.settings.voiceMode = 'expressive';
  return { a, b };
});
check('5. Classic: voiced from the Classic bank, started once, the same line the same each time', S5.a.how.join() === 'classic' && S5.a.plays === 1 && S5.a.played.length >= 1 && S5.a.played.every((p) => p.startsWith('c:vesk:')) && S5.a.sig === S5.b.sig, S5);

// ---- 6. muted
const S6 = await page.evaluate(async () => {
  const A = game.audio, v0 = A.vol.voice; A.vol.voice = 0;
  const r = await V161.say('n_zoe', 'Twinsen. The tap has stopped again.');
  A.vol.voice = v0; return r;
});
check('6. the voice muted: nothing plays, the mouth still moves with the line', S6.how.join() === 'muted' && S6.plays === 0 && S6.mouth > 0.3, S6);

await browser.close();
done();
