// Every switch and shared constant a source file uses is imported or defined there (23.12: `HEROACT` was used in the
// temple's story without its import; module-parse passes such a file, and the game stops at the moment the line runs, here
// at the turn of the old room's stand, on chapter 4's own way). Offline, a second or two: node tests/names-known.mjs [dir]
// It reads the names exported anywhere in src (constants and functions) and looks for a file that uses one bare without
// having it. Comments, strings and template text are left out; names of the browser and the language are not judged.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(process.argv[2] || new URL('../src', import.meta.url).pathname), files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.m?js$/.test(e.name)) files.push(p); } })(root);
// the code alone: strings, comments and regular expressions blanked, the ${…} of templates kept
export function bare(s) {
  let o = '', i = 0; const st = []; let last = '';
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; o += ' '; continue; }
    if (c === "'" || c === '"') { i++; while (i < s.length && s[i] !== c) i += s[i] === '\\' ? 2 : 1; i++; o += '""'; last = '"'; continue; }
    if (c === '`' || (c === '}' && st.length && st[st.length - 1] === 0)) {
      if (c === '}') { st.pop(); o += ')'; } i++;
      while (i < s.length && s[i] !== '`' && !(s[i] === '$' && s[i + 1] === '{')) i += s[i] === '\\' ? 2 : 1;
      if (s[i] === '`') { i++; o += '""'; last = '"'; } else { i += 2; st.push(0); o += '+('; last = '('; } continue;
    }
    if (c === '/' && /[(,=:[!&|?{};+\-*%~^<>]|^$/.test(last)) { let k = i + 1, cls = false; while (k < s.length && s[k] !== '\n' && (cls || s[k] !== '/')) { if (s[k] === '\\') k++; else if (s[k] === '[') cls = true; else if (s[k] === ']') cls = false; k++; } if (s[k] === '/') { i = k + 1; while (/[a-z]/.test(s[i])) i++; o += '""'; last = '"'; continue; } }
    if (st.length) { if (c === '{') st[st.length - 1]++; else if (c === '}') st[st.length - 1]--; }
    o += c; if (/\S/.test(c)) last = c; i++;
  }
  return o;
}
const code = new Map(files.map((f) => [f, bare(fs.readFileSync(f, 'utf8'))])), shared = new Set();
for (const s of code.values()) {
  for (const m of s.matchAll(/\bexport\s+(?:const|let|var|function\*?|async\s+function|class)\s+([\w$]+)/g)) shared.add(m[1]);
  for (const m of s.matchAll(/\bexport\s+(?:const|let)\s+([^;]+?);/g)) for (const n of m[1].matchAll(/(?:^|,)\s*([A-Z][A-Z0-9_]+)\s*=/g)) shared.add(n[1]);
  for (const m of s.matchAll(/\bexport\s*\{([^}]*)\}/g)) for (const n of m[1].split(',')) { const x = n.trim().split(/\s+as\s+/).pop(); if (x) shared.add(x); }
}
const caps = [...shared].filter((n) => /^[A-Z][A-Z0-9_]{2,}$/.test(n)), bad = [];
for (const [f, all] of code) {
  const s = all.replace(/\bexport\s*\{[^}]*\}/g, (m) => m.replace(/[^\n]/g, ' ')), words = new Set(s.match(/[\w$]+/g));
  for (const n of caps) {
    if (!words.has(n)) continue;
    const re = new RegExp(`(^|[^.\\w$])${n}\\b(?!\\s*:(?!:))`, 'g'), uses = [...s.matchAll(re)]; if (!uses.length) continue;
    const N = `(?<![\\w$.])${n}(?![\\w$])`;
    const has = new RegExp(`\\bimport\\b[^;]*?${N}[^;]*?\\bfrom\\b|\\b(?:const|let|var)\\s*[{[][^=;]*?${N}[^=;]*?[}\\]]\\s*=|\\b(?:function\\*?|class)\\s+${n}\\b|\\bfunction\\b[^(){}]*\\([^)]*?${N}|\\([^()]*?${N}[^()]*?\\)\\s*=>|${N}\\s*=>|\\{[^{}=;()]*${N}[^{}=;()]*\\}\\s*=(?!=)|(?<![\\w$])(?!(?:if|for|while|switch|return|typeof)\\b)[\\w$]+\\s*\\([^()]*${N}[^()]*\\)\\s*\\{`).test(s)
      // (const A = 1, N = 2, …: the name stands after a comma of a declaration, with one = behind it)
      || new RegExp(`(?:\\b(?:const|let|var)\\s+|,\\s*)${n}\\s*(?:=(?![=>])|,|;)`).test(s) && new RegExp(`\\b(?:const|let|var)\\b[^;]*?${N}\\s*(?:=(?![=>])|[,;])`).test(s);
    if (!has) bad.push(`${path.relative(root, f)}:${s.slice(0, uses[0].index).split('\n').length} ${n}`);
  }
}
bad.forEach((b) => console.log('FAIL not imported: ' + b));
console.log(`${files.length} files, ${caps.length} shared names: VERDICT: ${bad.length ? 'FAIL' : 'PASS'}`); process.exitCode = bad.length ? 1 : 0;
