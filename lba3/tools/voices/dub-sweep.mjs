// P170: what the static collection (dub.mjs) cannot see: in the running game, every person present in chapters 1-2
// (the well at its start, the project at its start) is talked to through the story's own talk (story.talk, as Twinsen's
// E does), the conversation followed to its end; every line heard is looked up in the dubbed files (voice.js dubOf).
//   SERVE=1 node tools/voices/dub-sweep.mjs [out.json]
// Prints the heard lines that have no file (speaker, text key when the English text names one, words); writes them as
// dub-lines.json `lines` entries to out.json for review. Automated runtime only (SwiftShader); one flag state per chapter.
import { launch, open, menu } from '../../tests/lib/boot.mjs';
import { writeFileSync } from 'node:fs';
const OUTF = process.argv[2] || null;
const { browser, page } = await launch();
await open(page, '?nocine');
await menu(page, 'new');
const sweep = (ch) => page.evaluate(async (ch) => {
  const G = game, V = await import('/src/engine/voice.js'), I = await import('/src/game/i18n.js');
  await G.audio.babble.prepareLines('n_hero', []);   // (the manifest in)
  const rev = new Map(); for (const [k, v] of Object.entries(I.STR.en)) for (const s of [].concat(v)) if (typeof s === 'string' && !rev.has(s)) rev.set(s, k);
  const heard = [], seen = new Set();
  const say0 = G.say;
  for (const n of G.npcs.filter((x) => x.present && x.def?.id)) {
    let depth = 0;
    G.say = function (name, lines, done) {
      for (const s of [].concat(lines)) { const w = I.spoken(String(s)); const k = name + '|' + w; if (!seen.has(k)) { seen.add(k); heard.push({ name, id: n.def.id, words: w, key: rev.get(w) || null, dub: !!V.dubOf(V.voiceFor(name), w), voice: !!V.voiceFor(name) }); } }
      if (done && depth++ < 12) done();
    };
    try { G.story.talk(n); } catch (e) { heard.push({ id: n.def.id, error: String(e.message || e) }); }
    G.say = say0;
    G.hud.dialog?.el?.classList.add('hidden'); G.setState?.('play');
  }
  return { ch, chapter: G.story.cur.key, heard };
}, ch);
const out = [];
const A = await sweep('well');
await page.evaluate(() => { const G = game; G.flags.prologueDone = true; G.flags.intro = true; G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } });
const B = await sweep('project');
for (const R of [A, B]) {
  const voiced = R.heard.filter((h) => h.voice && !h.error);
  const miss = voiced.filter((h) => !h.dub);
  console.log(`${R.ch} (${R.chapter}): ${voiced.length} voiced lines heard, ${voiced.length - miss.length} dubbed, ${miss.length} without a file`);
  for (const h of miss) { console.log(`  ${h.name}\t${h.key || '(no key: built at run time)'}\t${h.words.slice(0, 100)}`); if (h.key) out.push({ ch: R.ch, id: h.name.slice(2), key: h.key }); }
  for (const h of R.heard.filter((x) => x.error)) console.log(`  talk error ${h.id}: ${h.error}`);
}
if (OUTF) writeFileSync(OUTF, JSON.stringify(out, null, 1) + '\n');
await browser.close();
