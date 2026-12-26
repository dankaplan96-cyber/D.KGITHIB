// KIDVOICE-270: re-render one dubbed line at a given speed (ElevenLabs allows up to 1.2; dub.mjs's film pass stops at
// 1.15), for a film line whose new voice overruns the next subtitle. The manifest entry's hash carries the speed, so
// `dub.mjs dub` keeps the file afterwards; the packs are rebuilt.
//   node tools/voices/redub-speed.mjs --name op_nb_1 --speed 1.2 --key <file>
// The key is read from the file (or ELEVENLABS_API_KEY) and only ever sent as the xi-api-key header.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { OUT, cast, voiceOf, lineHash, measure, readManifest, writeManifest, collect, CHAPTERS } from './dub.mjs';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const speed = Math.min(1.2, Math.max(0.7, +args.speed || 1));
const key = (process.env.ELEVENLABS_API_KEY || (args.key && existsSync(args.key) ? readFileSync(args.key, 'utf8') : '')).trim();
if (!key) { console.error('No ElevenLabs key: nothing sent.'); process.exit(2); }
const M = readManifest(), C = cast();
const m = M.lines[args.name];
if (!m) { console.error('no such line in the manifest: ' + args.name); process.exit(1); }
const { lines } = await collect([m.ch].filter((c) => c in CHAPTERS));
const e = lines.find((x) => x.name === args.name);
if (!e) { console.error('the line is not collected any more: ' + args.name); process.exit(1); }
const V = voiceOf(C, e.speaker);
const tts = (w) => w.replace(/^\((.*)\)$/s, '$1').replace(/[()]/g, '');
const body = { text: tts(e.words), model_id: V.model || 'eleven_multilingual_v2', voice_settings: { ...V.settings, speed }, seed: parseInt(createHash('sha256').update(e.name).digest('hex').slice(0, 7), 16) };
if (e.prev) body.previous_text = tts(e.prev);
if (e.next) body.next_text = tts(e.next);
const fmt = m.fmt || 'mp3_44100_64';
const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${V.voice_id}?output_format=${fmt}`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(body) });
if (!r.ok) { console.error('ElevenLabs: ' + r.status + ' ' + (await r.text()).slice(0, 200).replace(/[A-Za-z0-9_]{32,}/g, '…')); process.exit(3); }
const buf = Buffer.from(await r.arrayBuffer());
const f = join(OUT, m.file);
writeFileSync(f, buf);
const meas = measure(f);
M.lines[args.name] = { ...m, voice: V.voice_id, as: V.as, hash: lineHash(e, V, speed), speed, fmt, bytes: buf.length, ...meas };
writeManifest(M);
console.log(`${args.name}: speed ${speed}, words ${meas.a}-${meas.e} s (was ${m.a}-${m.e}), ${e.words.length} characters sent`);
await (await import('./pack.mjs')).repack();
