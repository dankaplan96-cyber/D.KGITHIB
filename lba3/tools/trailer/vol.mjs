// the trailer's sound level per 5 s (decoded in Chrome): is it there, the voices in the talk?
import { chromium } from '../testlab/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const [F] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
await p.goto('about:blank');
const b64 = fs.readFileSync(F).toString('base64');
const r = await p.evaluate(async (b64) => { const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const ctx = new OfflineAudioContext(1, 48000, 48000); const buf = await ctx.decodeAudioData(bin.buffer); const d = buf.getChannelData(0), out = [];
  for (let s = 0; s < buf.duration; s += 5) { let sum = 0, n = 0; for (let i = Math.floor(s * buf.sampleRate); i < Math.min(d.length, (s + 5) * buf.sampleRate); i++) { sum += d[i] * d[i]; n++; } out.push([s, +(20 * Math.log10(Math.sqrt(sum / Math.max(1, n)) + 1e-9)).toFixed(1)]); }
  return { dur: buf.duration, rms: out }; }, b64);
console.log(JSON.stringify(r)); await b.close();
