// Guard for FEEDBACK-REGISTRY row 34 (part: "'twelve years' in the LBA1 cell"; DIALOGUE-181): Twinsen's lines in his old
// LBA1 cell (text/common.js as_cell*, and the Hebrew) do not count the years ("twelve years" was wrong for LBA1's time:
// the cell's line is "All these years"). Reads the text files; no browser. (The Project's introduction, the row's other
// part, is not checked here.)
//   node tests/cell-years.mjs
import fs from 'node:fs';
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const lines = (src) => [...src.matchAll(/^\s*(as_cell\d+)\s*:\s*(['"`])(.*?)\2/gm)].map((m) => [m[1], m[3]]);
const en = lines(read('../src/game/text/common.js'));
let he = []; try { he = lines(read('../src/game/text/he/common.js')); } catch { /* no Hebrew file of that name */ }
const bad = [...en, ...he].filter(([, t]) => /\b(twelve|12)\s+years\b|שתים[- ]?עשרה שנ|12 שנ/i.test(t));
const ok = en.length >= 3 && bad.length === 0 && /All these years/.test(en.find(([k]) => k === 'as_cell1')?.[1] || '');
console.log(`${ok ? 'PASS' : 'FAIL'} 1. the LBA1 cell's lines (${en.length} English, ${he.length} Hebrew) count no years; as_cell1 says "All these years" ${JSON.stringify({ bad })}`);
console.log(`VERDICT: ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
