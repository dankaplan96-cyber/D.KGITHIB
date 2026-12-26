// FIX-195 (pattern H, P197): a cheap source scan, no browser, for state that only a load puts right. A session field a
// story module sets true during play (this.x = true) but sets false again ONLY in its load / reset path (applyFlags,
// reset, constructor) is a guard a reload clears and play may never clear: the Hamalayi winch hid behind one. Each hit
// is a lead for a person to read, not a proven bug (a field may be cleared some other way: = null, delete, a ternary).
// Run: node tests/load-only-scan.mjs  (exit 0 always: a report)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'game', 'story');
const LOAD = /^\s{2}(applyFlags|reset|constructor|applyWorld|apply\w*)\s*\(/;
const out = [];
for (const f of readdirSync(dir).filter((n) => n.endsWith('.js'))) {
  const lines = readFileSync(join(dir, f), 'utf8').split('\n');
  // which method each line is in (class methods at two spaces' indent, as these modules are written)
  let cur = '';
  const where = lines.map((l) => { const m = /^\s{2}(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/.exec(l); if (m && /^\s{2}\S/.test(l)) cur = m[1]; return cur; });
  const sets = new Map(), clears = new Map();
  lines.forEach((l, i) => {
    if (/^\s*\/\//.test(l)) return;
    for (const m of l.matchAll(/this\.(\w+)\s*=\s*true\b/g)) (sets.get(m[1]) || sets.set(m[1], []).get(m[1])).push(i);
    for (const m of l.matchAll(/this\.(\w+)\s*=\s*(false|null|0)\b|this\.(\w+)\s*=\s*this\.\w+\s*=\s*false\b/g)) { const k = m[1] || m[3]; (clears.get(k) || clears.set(k, []).get(k)).push(i); }
    // chained resets: this.a = this.b = false
    for (const m of l.matchAll(/this\.(\w+)\s*=\s*(?=this\.\w+\s*=)/g)) { if (/=\s*(false|null|0)\b/.test(l.slice(m.index))) (clears.get(m[1]) || clears.set(m[1], []).get(m[1])).push(i); }
  });
  for (const [k, si] of sets) {
    const ci = clears.get(k) || [];
    const playSet = si.some((i) => !LOAD.test('  ' + where[i] + '('));
    const playClear = ci.some((i) => !LOAD.test('  ' + where[i] + '('));
    if (playSet && ci.length && !playClear) out.push(`${f}: this.${k} — set in play (line ${si.map((i) => i + 1).join(', ')}), cleared only in ${[...new Set(ci.map((i) => where[i]))].join('/')}`);
  }
}
console.log(`load-only-scan: ${out.length} lead(s)`);
for (const o of out) console.log('  ' + o);
