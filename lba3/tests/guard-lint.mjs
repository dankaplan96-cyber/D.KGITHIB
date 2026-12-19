// FIX-195 (pattern H, P197): a cheap source check, no browser. A story module that sets a guard ("this.busy = true",
// "this.chairBusy = true", ...) and then hands Twinsen a few steps (handTo / walkTo) must pass a cancel: the player's own
// stick, a hit or the weapon wheel drop those steps with neither then() nor fail(), and a guard only those cleared stayed
// set until a reload (the Hamalayi lift's winch showed no prompt). Run: node tests/guard-lint.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'game', 'story');
const bad = [];
let calls = 0;
// the call's text from its name to its closing parenthesis (strings and // comments skipped)
function callText(src, i) {
  let j = src.indexOf('(', i) + 1, depth = 1, q = null;
  while (depth && j < src.length) {
    const ch = src[j];
    if (!q && src.startsWith('//', j)) { j = src.indexOf('\n', j); continue; }
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; }
    else if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    j++;
  }
  return src.slice(i, j);
}
// top-level argument count of a call text
function args(text) {
  let depth = 0, q = null, n = 1;
  for (let j = text.indexOf('(') + 1; j < text.length - 1; j++) {
    const ch = text[j];
    if (!q && text.startsWith('//', j)) { j = text.indexOf('\n', j); continue; }
    if (q) { if (ch === '\\') j++; else if (ch === q) q = null; }
    else if (ch === "'" || ch === '"' || ch === '`') q = ch;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
    else if (ch === ',' && depth === 0) n++;
  }
  return n;
}
for (const f of readdirSync(dir).filter((n) => n.endsWith('.js') && n !== 'reach.js')) {
  const src = readFileSync(join(dir, f), 'utf8');
  const re = /\b(handTo|h\.walkTo|hero\.walkTo|g\.hero\.walkTo)\(/g;
  let m;
  while ((m = re.exec(src))) {
    // a guard set in the ~12 lines before the call (the same function, as these modules are written)
    const before = src.slice(Math.max(0, src.lastIndexOf('\n', Math.max(0, m.index - 1200))), m.index);
    const guard = /this\.(\w*[Bb]usy|knocking)\s*=\s*(true|k)\b/.test(before);
    if (!guard) continue;
    calls++;
    const text = callText(src, m.index);
    const ok = m[1] === 'handTo' ? args(text) >= 5 : /\bcancel\s*:/.test(text);
    if (!ok) bad.push(`${f}:${src.slice(0, m.index).split('\n').length}  ${text.split('\n')[0].slice(0, 100)}`);
  }
}
console.log(`guard-lint: ${calls} guarded handTo/walkTo calls checked`);
if (bad.length) { console.log('FAIL: a guard set before these, with no cancel:'); for (const b of bad) console.log('  ' + b); process.exit(1); }
console.log('PASS');
