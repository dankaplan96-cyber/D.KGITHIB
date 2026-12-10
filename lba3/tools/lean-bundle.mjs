// LOAD-613: a leaner bundle for the itch.io build only (tools/itch-build.mjs passes --itch to tools/bundle-artifact.mjs;
// the desktop app, the dev server and the artifact build are unchanged). Build-time only, no switch:
//   1. Comments and indentation BETWEEN code are dropped, never inside a function, a method, a class, a template or a
//      string. The bake's fingerprints (engine/sculpt.js fingerprint) hash the source text of the model functions, and
//      water260.js reads an onBeforeCompile's text: every function's text stays byte for byte as written. Each module
//      is checked after the cut: its syntax tree must be the same as before (positions aside) and every function's and
//      class's text the same; a module that fails keeps its text as it was (counted in the build's report).
//   2. The Hebrew text is left out (the itch build is English only: window.LBA_EN_ONLY): src/game/he-text.js and the
//      src/game/text/he/ files become empty modules, he/i18n.js exports an empty HE_I18N. Every Hebrew lookup is behind
//      lang === 'he', which LBA_EN_ONLY never sets.
//   3. The developer-only voice audition view (engine/voicelab.js, opened only with ?voicelab) is left out.
import { readFileSync } from 'node:fs';

const OPAQUE = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression', 'MethodDefinition', 'PropertyDefinition',
  'ClassDeclaration', 'ClassExpression', 'StaticBlock', 'TemplateLiteral', 'TaggedTemplateExpression', 'Literal', 'TemplateElement']);
const FN = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression', 'ClassDeclaration', 'ClassExpression']);
const kids = (n) => {
  const out = [];
  for (const k in n) {
    if (k === 'start' || k === 'end') continue;
    const v = n[k];
    if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') out.push(x); }
    else if (v && typeof v === 'object' && typeof v.type === 'string') out.push(v);
  }
  return out.sort((a, b) => a.start - b.start);
};
const opaque = (n) => OPAQUE.has(n.type) || (n.type === 'Property' && (n.method || n.kind === 'get' || n.kind === 'set'));

// the text between a node's children (only punctuation, keywords, whitespace and comments there): comments out,
// whitespace runs down to one newline (where there was one: automatic semicolons stay as they were) or one space
function squeeze(s) {
  let out = '', i = 0;
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { const j = s.indexOf('\n', i); i = j < 0 ? s.length : j; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); if (j < 0) return null; out += s.slice(i, j).includes('\n') ? '\n' : ' '; i = j + 2; continue; }
    out += c; i++;
  }
  return out.replace(/[ \t\r\f\v ﻿]*\n\s*/g, '\n').replace(/[ \t\f\v ﻿]+/g, ' ');
}
export function stripGaps(code, ast) {
  const edits = [];
  const visit = (n, lo, hi) => {
    if (opaque(n)) return;
    const ks = kids(n);
    if (!ks.length) return;   // (a leaf: one token, an identifier or a keyword)
    let at = lo;
    for (const c of ks) {
      if (c.start < at) continue;   // (the same text twice: a shorthand property's key and value)
      if (c.start > at) edits.push([at, c.start]);
      visit(c, c.start, c.end); at = c.end;
    }
    if (hi > at) edits.push([at, hi]);
  };
  visit(ast, 0, code.length);
  let out = '', last = 0;
  for (const [a, b] of edits) { const s = squeeze(code.slice(a, b)); if (s === null) return null; out += code.slice(last, a) + s; last = b; }
  return (out + code.slice(last)).replace(/^\n+/, '');
}
// the proof a cut changed nothing: the same tree, positions aside, and every function's and class's text the same
function same(a, b) {
  const tree = (ast) => JSON.stringify(ast, (k, v) => (k === 'start' || k === 'end' ? undefined : v));
  if (tree(a.ast) !== tree(b.ast)) return 'syntax tree differs';
  const fns = ({ ast, code }) => { const o = []; const w = (n) => { if (FN.has(n.type)) o.push(code.slice(n.start, n.end)); for (const c of kids(n)) w(c); }; w(ast); return o; };
  const fa = fns(a), fb = fns(b);
  if (fa.length !== fb.length) return 'function count differs';
  for (let i = 0; i < fa.length; i++) if (fa[i] !== fb[i]) return 'a function text differs';
  return null;
}

export function leanPlugin({ root, report }) {
  const isSrc = (id) => id.replace(/\\/g, '/').startsWith(root.replace(/\\/g, '/') + '/src/');
  const rel = (id) => id.replace(/\\/g, '/').slice(root.replace(/\\/g, '/').length + 1);
  return {
    name: 'lba3-lean',
    load(id) {
      const r = rel(id);
      if (r === 'src/game/he-text.js') { report.stubbed.push(r); return 'export {};\n'; }
      if (r === 'src/game/text/he/i18n.js') { report.stubbed.push(r); return 'export const HE_I18N = {};\n'; }
      if (/^src\/game\/text\/he\/[^/]+\.js$/.test(r)) {
        if (/^\s*export\b/m.test(readFileSync(id, 'utf-8'))) return null;   // (a file with exports of its own: kept)
        report.stubbed.push(r); return 'export {};\n';
      }
      if (r === 'src/engine/voicelab.js') { report.stubbed.push(r); return "export function openVoiceLab() { console.warn('voicelab: not in this build'); }\n"; }
      return null;
    },
    transform(code, id) {
      if (!isSrc(id) || !id.endsWith('.js')) return null;
      const ast = this.parse(code);
      const out = stripGaps(code, ast);
      let why = out === null ? 'unterminated comment' : null;
      if (!why) { try { why = same({ ast, code }, { ast: this.parse(out), code: out }); } catch (e) { why = 'does not parse: ' + e.message.slice(0, 80); } }
      if (why) { report.kept.push(`${rel(id)} (${why})`); return null; }
      report.before += code.length; report.after += out.length; report.modules++;
      return { code: out, map: null };
    },
  };
}
