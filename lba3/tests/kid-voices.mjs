// Guard for FEEDBACK-REGISTRY row 73 (the user, 1.12: "the children sound adult"). KIDVOICE-270 re-cast Arthur, Tim and
// Lulu with young voices (tools/voices/elevenlabs-cast.json: Tilly, Teddy Twinkle, Emmaline) and dubbed them again
// (3.12); the x1.14 stopgap (KID_RATE) went. Here, node only: the cast still gives each child a young voice (not the
// adult ones they had: Valf, Jessica, Sarah), every one of their dubbed lines in the shipped manifest
// (assets/voice-el/manifest.json) was rendered with that voice, and voice.js no longer speeds them up.
//   node tests/kid-voices.mjs
// Evidence: the cast and the manifest read, not a listening.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const J = (p) => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const cast = J('tools/voices/elevenlabs-cast.json'), man = J('assets/voice-el/manifest.json').lines;
const KIDS = { arthur: 'tilly', tim: 'teddy', lulu: 'emmaline' }, ADULT = ['valf', 'jessica', 'sarah'];
for (const [kid, young] of Object.entries(KIDS)) {
  const v = cast.cast[kid], id = cast.voices[v]?.voice_id;
  check(`1. ${kid}: cast on the young voice (${young}), not an adult one`, v === young && !!id && !ADULT.includes(v), { cast: v, id });
  const lines = Object.values(man).filter((l) => l.speaker === kid), wrong = lines.filter((l) => l.voice !== id);
  check(`2. ${kid}: every dubbed line rendered with it`, lines.length > 0 && wrong.length === 0, { lines: lines.length, wrong: wrong.slice(0, 3).map((l) => [l.key, l.as]) });
}
const vsrc = fs.readFileSync(new URL('../src/engine/voice.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
check('3. voice.js no longer speeds the children up (no KID_RATE outside comments)', !/KID_RATE/.test(vsrc));
process.exit(done());
