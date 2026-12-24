// PATHBITS-2412 (registry row 504): code swallowed by a comment. An edit that puts a `// (note)` in the middle of a long line
// comments out the rest of the line, and the file still parses: EDGELIP-1612 lost Citadel's tufts and pebbles that way, and
// two lines of principal68s3.js four props. This finds every `//` comment that stands behind code on its line and ends in
// something that parses as code: one or more whole statements, or the rows of a list; in the shaders' texts (template
// strings) too, where a `//` does the same. Run by tests/module-parse.mjs.
import vm from 'node:vm';
// Comments that are meant to hold code: 'file (from src/)' → [[a piece of the comment, why it may stay], …]
export const ACCEPTED = {};

// the `//` comments of a source: strings, templates, regular expressions and /* */ are stepped over
export function comments(src) {
  const out = [], tpl = []; let i = 0, line = 1, start = 0, last = '', word = '';   // last: the last character that is code, word: the last word
  const n = src.length;
  const str = (q) => { i++; while (i < n && src[i] !== q) { if (src[i] === '\\') i++; if (src[i] === '\n') line++; i++; } i++; last = q; word = ''; };
  const templ = () => { while (i < n) { if (src[i] === '\\') { i += 2; continue; } if (src[i] === '`') { i++; last = '`'; word = ''; return; } if (src[i] === '$' && src[i + 1] === '{') { i += 2; tpl.push(0); last = '{'; word = ''; return; } if (src[i] === '\n') { line++; start = i + 1; }
      // (a shader's comment; not an address, http://)
      else if (src[i] === '/' && src[i + 1] === '/' && src[i - 1] !== ':') { let e = i; while (e < n && src[e] !== '\n' && src[e] !== '`' && !(src[e] === '$' && src[e + 1] === '{') && !(src[e] === '\\' && src[e + 1] === 'n')) e++; const before = src.slice(start, i).replace(/^.*`/, '').trim(); out.push({ line, before, text: src.slice(i + 2, e).trim(), shader: true }); i = e; continue; }
      i++; } };
  while (i < n) { const c = src[i], d = src[i + 1];
    if (c === '\n') { line++; i++; start = i; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && d === '/') { let e = src.indexOf('\n', i); if (e < 0) e = n; const before = src.slice(start, i).trim(); out.push({ line, before, text: src.slice(i + 2, e).trim() }); i = e; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2), t = src.slice(i, e + 2); line += t.split('\n').length - 1; if (t.includes('\n')) start = i + t.lastIndexOf('\n') + 1; i = e + 2; continue; }
    if (c === '"' || c === "'") { str(c); continue; }
    if (c === '`') { i++; templ(); continue; }
    if (c === '/') { // a division after a value, else a regular expression
      const value = /[\w$)\]}'"`]/.test(last) && !/^(return|typeof|case|in|of|delete|void|throw|new|else|do|await|yield)$/.test(word);
      if (!value) { let cls = false; i++; while (i < n && src[i] !== '\n' && (cls || src[i] !== '/')) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; i++; } i++; while (/[a-z]/.test(src[i] || '')) i++; last = ')'; word = ''; continue; } }
    if (tpl.length) { if (c === '{') tpl[tpl.length - 1]++; else if (c === '}') { if (!tpl[tpl.length - 1]) { tpl.pop(); i++; templ(); continue; } tpl[tpl.length - 1]--; } }
    if (/[\w$]/.test(c)) { let e = i; while (e < n && /[\w$]/.test(src[e])) e++; word = src.slice(i, e); last = src[e - 1]; i = e; continue; }
    last = c; word = ''; i++; }
  return out; }

const parses = (s) => { try { new vm.Script(s); return true; } catch { return false; } };
// the code at the end of a comment's text, or null: whole statements up to a `;` or a `}`, that do something (a call, a
// value set, a name declared); or rows of a list, `[…],` or `{…},`
export function codeAt(text, shader = false) {
  if (shader) text = text.replace(/(^|[\s;])(?:(?:const|highp|mediump|lowp)\s+)*(?:float|int|bool|[biu]?vec[234]|mat[234])\s+(?=[A-Za-z_]\w*\s*[=;,])/g, '$1let ');
  const t = text.replace(/\/\/.*$/, (m) => (/:$/.test(text.slice(0, text.length - m.length)) ? m : '')).replace(/\/\*.*?\*\//g, '').trim(); if (!/[;},\]]$/.test(t)) return null;
  const at = [0]; for (let i = 1; i < t.length; i++) if (/\s/.test(t[i - 1]) && !/\s/.test(t[i])) at.push(i);
  for (const i of at) { const s = t.slice(i);
    if (/[;}]$/.test(s) && /^(?:(?:const|let|var|if|for|while|return|throw|await|switch|try)\b|[A-Za-z_$][\w$]*(?:\.[\w$]+|\[[^\]]*\])*\s*(?:\(|=[^=>]|[-+*/|&]=|\+\+|--)|\{|\[|\+\+|--)/.test(s) && /[(=]|\+\+|--/.test(s) && (s[0] !== '{' || s.includes(';')) && parses('async function* f(){' + s + '\n}')) return s;
    if (/^(?:\[.*\]|\{.*\})\s*,$/.test(s) && parses('([' + s + '])')) return s; }
  return null; }
export function swallowed(files) {   // files: [[name from src/, source], …]
  const bad = [], used = new Set(); let looked = 0;
  for (const [f, src] of files) for (const c of comments(src)) { if (!c.before) continue; looked++; const s = codeAt(c.text, c.shader); if (!s) continue; const ok = (ACCEPTED[f] || []).find(([p]) => c.text.includes(p)); if (ok) used.add(f + ok[0]); else bad.push(`${f}:${c.line}: ${s.length > 160 ? s.slice(0, 160) + '…' : s}`); }
  return { looked, bad, stale: Object.entries(ACCEPTED).flatMap(([f, L]) => L.filter(([p]) => !used.has(f + p)).map(([p]) => `${f}: "${p}" is accepted, but no comment there needs it any more`)) }; }
