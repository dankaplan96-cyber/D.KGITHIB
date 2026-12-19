// DENSE-512: sign pairs in every area from the placement recorder's collection (tests/world-sense.mjs DUMP=<file>):
//   SERVE=1 DUMP=/tmp/ws.json node tests/world-sense.mjs; node tools/dense512-pairs.mjs /tmp/ws.json [under m, 6]
// A cart stop's parts within 6 m are one stop's (its post, shelter and bench).
// Evidence: automated runtime only (SwiftShader).
import fs from 'node:fs';
import { signsOf, pairsOf } from '../tests/lib/signpairs.mjs';
const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const S = signsOf(data); const P = pairsOf(S, +(process.argv[3] || 6));
const by = {}; for (const s of S) by[s.area] = (by[s.area] || 0) + 1;
console.log('signs', S.length, JSON.stringify(by));
for (const p of P) if (!(/^buildCartStops/.test(p.a) && /^buildCartStops/.test(p.b) && p.d < 6)) console.log('PAIR', p.area, p.d, '|', p.a, '|', p.b);
