// DUB-ALL (the user, 30.11: "Twinsen talked to the Dino-Fly at the start of the game and it is still gibberish. Make
// sure the WHOLE game is really dubbed in English"): the static side of the audit. dub.mjs's CHAPTERS name the story
// files; every other module that speaks (side quests, residents, shops, the Dino-Fly, keys and clover, the waves, the
// hostel, the sewers ...) was never scanned. sideScan() reads every source file of the game and sorts every English
// line it uses into
//   - resolved: a speaker the game gives a voice (dub.mjs scan()'s pairs and say('n_id', t('key')) calls, and the
//     calls through a file's own helpers: look(key), say1(npc, key), one('zoe', key), this.say(key, vars, done, who));
//   - unvoiced: said with no speaker (say('', ...), the narrator, a note), or shown as interface text (a toast, a hint,
//     a prompt, a label);
//   - unresolved: used, but the speaker is decided at run time (an npc's own name, a key built from data): the runtime
//     hook (voice.js window.__undubbed; tools/voices/dub-heard.mjs) finds what of these the game actually speaks.
// docs/lba-maturity/DUB-ALL.md holds the counts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const UI = /^(toast|hint|prompt|setPrompt|objective|setObjective|updateObjective|label|title|banner|notify|log|journal|tip|showCard|card|caption|sign|menu|button|opt|option|choice|choices|ask|confirm|question|warn|status|msg|message|flash|note|addNote|quest|setQuest|addQuest|tab|header|heading|text|setText|lbl|tag|pop|popup|help|helpLine|line2|place|placeName|area|region|banner2|announce|show|center|centre|big|bigText|subtitle|mapLabel|marker|star|board|read|paper|letter|page|pages)$/;
const KEY = /^[a-z][a-zA-Z0-9]*_[a-zA-Z0-9_]+$/;

// the index of the ')' that closes the '(' at i (strings skipped), or -1
function closeOf(src, i) {
  let d = 0;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (c === '"' || c === "'" || c === '`') { for (j++; j < src.length && src[j] !== c; j++) if (src[j] === '\\') j++; continue; }
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') { if (--d === 0) return j; }
  }
  return -1;
}
// the top-level arguments of the call whose '(' is at i: [text, ...]
function argsOf(src, i) {
  const e = closeOf(src, i);
  if (e < 0) return [];
  const out = []; let d = 0, a = i + 1;
  for (let j = i + 1; j < e; j++) {
    const c = src[j];
    if (c === '"' || c === "'" || c === '`') { for (j++; j < e && src[j] !== c; j++) if (src[j] === '\\') j++; continue; }
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') d--;
    else if (c === ',' && d === 0) { out.push(src.slice(a, j).trim()); a = j + 1; }
  }
  out.push(src.slice(a, e).trim());
  return out;
}
// DUBALL-271: the right-hand side of variable v's last assignment (`const v = …`, `let v = …`, `v = …`) within `back`
// characters before position at, up to its ';' or line end at the outer level (brackets and strings skipped), or null
export function assignment(src, v, at, back) {
  const lo = Math.max(0, at - back);
  const m = [...src.slice(lo, at).matchAll(new RegExp('(?<![\\w$.])' + v.replace(/\$/g, '\\$') + '\\s*=(?![=>])', 'g'))].pop();
  if (!m) return null;
  let i = lo + m.index + m[0].length, d = 0;
  const s = i;
  for (; i < at; i++) {
    const c = src[i];
    if (c === '"' || c === "'" || c === '`') { for (i++; i < at && src[i] !== c; i++) if (src[i] === '\\') i++; continue; }
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') { if (--d < 0) break; }
    else if (d === 0 && (c === ';' || c === ',')) break;
    // (a statement goes on over a line that ends or starts with an operator: a ternary written over several lines)
    else if (d === 0 && c === '\n' && !/[?:+|&(,=]\s*$/.test(src.slice(s, i)) && !/^\s*(\?|:|\+|\|\||&&|\.)/.test(src.slice(i + 1, i + 40))) break;
  }
  return src.slice(s, i);
}
// which top-level argument of the call whose '(' is at i holds position p (strings skipped)
function argAt(src, i, p) {
  let d = 0, n = 0;
  for (let j = i + 1; j < p; j++) {
    const c = src[j];
    if (c === '"' || c === "'" || c === '`') { for (j++; j < p && src[j] !== c; j++) if (src[j] === '\\') j++; continue; }
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') d--;
    else if (c === ',' && d === 0) n++;
  }
  return n;
}
// the calls that enclose position p, innermost first: [{ name, open (index of '('), arg (which argument p is in) }]
function enclosing(src, p, back = 1500) {
  const out = [];
  const lo = Math.max(0, p - back);
  let d = 0;
  for (let j = p - 1; j >= lo; j--) {
    const c = src[j];
    // (DUBALL-271: a key inside an arrow function's body, say([...], () => g.found('hs_key', 'it_hs_key')): the calls
    //  outside that function do not say it; before this, the toast's item name was taken for Twinsen's line)
    if (d === 0 && c === '>' && src[j - 1] === '=') { out.push({ name: '{fn', open: j }); break; }
    if (c === ')' || c === ']' || c === '}') d++;
    else if (c === '(' || c === '[' || c === '{') {
      if (d > 0) { d--; continue; }
      if (c === '{') { // (a block: a function body ends the search when it is a function's)
        const head = src.slice(Math.max(0, j - 120), j);
        if (/=>\s*$|\)\s*$/.test(head)) { out.push({ name: '{fn', open: j }); break; }
        continue;
      }
      if (c === '[') continue;
      const m = /([A-Za-z_$][\w$]*)\s*$/.exec(src.slice(Math.max(0, j - 60), j));
      const pre = m ? src.slice(Math.max(0, j - 60 - 1), j).replace(/\s+$/, '') : '';
      out.push({ name: m ? m[1] : '', open: j, member: /\.\s*[A-Za-z_$][\w$]*$/.test(pre) });
    }
  }
  return out;
}
// a file's helpers that speak a key they are given: name -> { key: index of the key argument, who: a speaker id |
// { arg: i, def } (the speaker is that argument; def when it is missing) | 'npc' | '' (narration) }
function helpers(src) {
  const H = {};
  const defs = [...src.matchAll(/(?:(?:\bconst|\blet|,)\s*([A-Za-z_$][\w$]*)\s*=\s*\(([^()]*)\)\s*=>\s*)|(?:^[ \t]+(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(([^()]*)\)\s*\{)/gm)];
  for (const m of defs) {
    const name = m[1] || m[3], params = (m[2] ?? m[4]).split(',').map((s) => s.trim()).filter(Boolean);
    if (!name || /^(if|for|while|switch|catch|function|return)$/.test(name)) continue;
    const pn = params.map((s) => s.replace(/\s*=.*$/, '').replace(/[{}[\]]/g, ''));
    const body = src.slice(m.index + m[0].length, m.index + m[0].length + 700);
    const end = body.search(/\n\s{0,4}\}\s*\n|\n\s{2}[a-zA-Z_$][\w$]*\s*\([^()]*\)\s*\{/);
    const b = end > 0 ? body.slice(0, end) : body.slice(0, 400);
    const ki = pn.findIndex((p) => p && (new RegExp(`\\b${p}\\.map\\(\\((\\w+)\\)\\s*=>[^\\n]*\\[\\s*(?:id|who|spk|sp)\\s*,\\s*\\1\\s*\\]`).test(b) || new RegExp(`(?:\\bt|\\bpick|\\bpickLine)\\(\\s*${p}\\b`).test(b) || new RegExp(`\\[\\s*'[a-z][\\w]*'\\s*,\\s*${p}\\s*\\]`).test(b) || new RegExp(`\\.map\\(\\(\\w+\\)\\s*=>[^\\n]*\\['([a-z]\\w*)',\\s*\\w+\\]`).test(b) && p === pn[0]));
    if (ki < 0) continue;
    const kp = pn[ki];
    let who = null, x;
    // (the speaker a free variable of the enclosing talk, `c = (lines) => this.chain(lines.map((l) => (Array.isArray(l)
    //  ? l : [id, l])))` inside `switch (id) { case 'arthur': ...`: the case the call stands in names them)
    if ((x = /\.map\(\((\w+)\)\s*=>[^\n]*\[\s*(id|who|spk|sp)\s*,\s*\1\s*\]/.exec(b)) && !pn.includes(x[2])) who = { free: x[2] };
    else if ((x = new RegExp(`\\[\\s*'([a-z][\\w]*)'\\s*,\\s*${kp}\\s*\\]`).exec(b))) who = x[1];
    else if ((x = /\.map\(\(\w+\)\s*=>[^\n]*\['([a-z]\w*)',\s*\w+\]/.exec(b))) who = x[1];
    else if ((x = /\bsay\(\s*'n_([a-z][\w]*)'\s*,/.exec(b))) who = x[1];
    else if (/\bsay\(\s*(?:''|"")\s*,/.test(b)) who = '';
    else if (/\bsay\(\s*(?:npc|n|it|p)\.def\.name|\bsay\(\s*NAME\[|\bsay\(\s*(?:npc|n)\.name/.test(b)) who = 'npc';
    else {
      // (the speaker is one of the helper's own arguments: say('n_' + spk, ...), say(who, ...), say(who ? 'n_' + who : '', ...))
      const s = /\bsay\(\s*([^,]*),/.exec(b);
      const wi = s ? pn.findIndex((p) => p && p !== kp && new RegExp(`\\b${p}\\b`).test(s[1])) : -1;
      if (wi >= 0) { const dm = /=\s*'([^']*)'/.exec(params[wi]); who = { arg: wi, def: dm ? dm[1] : '' , pre: /'n_'\s*\+/.test(s[1]) }; }
    }
    if (who === null) continue;
    (H[name] ||= []).push({ key: ki, who, at: m.index });
  }
  return H;
}
// (a key that begins with a speaker's own id: il_ulla_2, rs_... no: the id must start the key)
const ownStart = (k, E) => { const p = k.split('_'); for (let j = p.length; j >= 2; j--) if (('n_' + p.slice(0, j).join('_')) in E) return true; return false; };
const lit = (a) => { const m = /^'([^']*)'$/.exec(a || ''); return m ? m[1] : null; };
const idOf = (s) => (s == null ? null : s.replace(/^n_/, ''));

// every file's lines: { resolved: [{ file, id, key, at, how }], unvoiced: [{ file, key, why }], unresolved: [{ file, key, ctx }] }
// (scan: dub.mjs scan(), the pairs and say('n_id', t('key')))
export function sideScan(E, files, scan, LBA3) {
  const keys = Object.keys(E).filter((k) => KEY.test(k) && !k.startsWith('n_') && [].concat(E[k]).some((s) => typeof s === 'string' && /[A-Za-z]/.test(s)));
  const keySet = new Set(keys);
  const resolved = [], unvoiced = [], unresolved = [];
  for (const f of files) {
    if (f.startsWith('src/game/text/') || /he-text|i18n\.js$/.test(f)) continue;
    const src = readFileSync(join(LBA3, f), 'utf8');
    if (!/'[a-z][a-zA-Z0-9]*_|`[a-z][a-zA-Z0-9]*_/.test(src)) continue;
    const got = new Set();
    for (const x of scan(f, E)) { resolved.push({ file: f, id: x.id, key: x.key, at: x.at, group: x.group, slot: x.slot, how: 'pair' }); got.add(x.key); }
    const H = helpers(src);
    // DUBALL-271: a helper given its keys through a variable or a method, say([...first, inside, this.hint()]) with
    // `const inside = f.k_sand ? 'k_door_sand' : 'k_door_dry'` and hint() { return 'k_door_hint' } (kesh.js), or
    // c([cyc(['bu_od_steam', ...out])]) with `const out = ['bu_od_0']; out.push('bu_od_open')` (bu70.js): the keys
    // quoted in that variable's assignment and pushes before the call, and in that method's return statements
    for (const [name, defs] of Object.entries(H)) {
      for (const m of src.matchAll(new RegExp('(?<![\\w$.])' + name.replace(/\$/g, '\\$') + '\\(', 'g'))) {
        const open = m.index + m[0].length - 1;
        const h = defs.filter((d) => d.at < open).pop();
        if (!h || h.at === m.index || h.who == null) continue;
        if (/^\s*\{/.test(src.slice(closeOf(src, open) + 1, closeOf(src, open) + 4)) || /=>\s*$/.test(src.slice(closeOf(src, open) + 1, closeOf(src, open) + 5))) continue;   // (its own definition)
        const A = argsOf(src, open);
        let who = typeof h.who === 'string' ? (h.who === 'npc' ? null : h.who) : null;
        if (h.who && typeof h.who === 'object' && 'arg' in h.who) { const a = A[h.who.arg]; const l = a == null ? h.who.def : lit(a); who = l ? idOf(l) : null; }
        if (h.who?.free) {
          const back = src.slice(Math.max(h.at, open - 3000), open);
          const cs = [...back.matchAll(/case '([a-z][\w]*)'\s*:/g)].pop();
          const after = cs ? back.slice(cs.index) : '';
          who = cs && ('n_' + cs[1]) in E && !/\n\s{2}(?:async\s+)?[a-zA-Z_$][\w$]*\s*\([^()]*\)\s*\{/.test(after) ? cs[1] : null;
        }
        if (!who || !('n_' + who in E)) continue;
        const arg = (A[h.key] || '').replace(/'[^']*'/g, "''");
        const keys = new Set(), keys0 = keySet;
        for (const v of arg.matchAll(/(?<![\w$.'])([a-z_$][\w$]*)\b(?!\s*[(:])/g)) {
          if (/^(t|f|g|h|this|true|false|null|undefined|first|done|after|id|npc|new|typeof)$/.test(v[1])) continue;
          const st = assignment(src, v[1], open, 3000);
          if (st) for (const k of st.matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) keys.add(k[1]);
          // (a key built in it from a prefix, `: 'kc_mill_' + it.key` (keysclover.js): the keys of that prefix, one word more)
          if (st) for (const k of st.matchAll(/'([a-z][a-z0-9]*_[a-zA-Z0-9_]*_)'\s*\+/g)) for (const key of keys0) if (key.startsWith(k[1]) && /^[a-zA-Z0-9]+$/.test(key.slice(k[1].length))) keys.add(key);
          const lo = Math.max(0, open - 3000);
          for (const p of src.slice(lo, open).matchAll(new RegExp('(?<![\\w$.])' + v[1] + "\\.(?:push|unshift)\\(([^)]*)\\)", 'g'))) for (const k of p[1].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) keys.add(k[1]);
        }
        // (a property of a table entry, say([C.def.after]), say(C.def.read) with `{ ..., read: ['dx_far_crate1', ...],
        //  after: 'dx_far_crate_after' }` (depth.js); an interactable's key, `case 'cs_info': return say(it.key)` with
        //  `{ kind: 'cs_info', key: 'cs_info_port' }` (stands.js): that kind's entries only)
        for (const v of arg.matchAll(/(?<![\w$])(?!this\.)[a-zA-Z_$][\w$]*(?:\??\.[a-zA-Z_$][\w$]*)*\??\.([a-zA-Z_$][\w$]*)\b(?!\s*\()/g)) {
          const p = v[1];
          if (/^(length|x|y|z)$/.test(p)) continue;
          const cs = [...src.slice(Math.max(0, open - 600), open).matchAll(/case '([a-z][\w]*)'\s*:/g)].pop();
          const kindOk = (o) => !cs || !/^(key|id)$/.test(p) || new RegExp("\\bkind:\\s*'" + cs[1] + "'").test(o);
          for (const o of src.matchAll(new RegExp('\\{(?:[^{}]|\\{[^{}]*\\})*?\\b' + p + ":\\s*(?:'([a-z][a-zA-Z0-9_]*)'|\\[([^\\]]*)\\])(?:[^{}]|\\{[^{}]*\\})*\\}", 'g'))) {
            if (!kindOk(o[0])) continue;
            if (o[1]) keys.add(o[1]);
            if (o[2]) for (const k of o[2].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) keys.add(k[1]);
          }
        }
        for (const v of arg.matchAll(/this\.([a-zA-Z_$][\w$]*)\(/g)) {
          const d = new RegExp('^ {2}' + v[1] + '\\([^)]*\\)\\s*\\{', 'm').exec(src);
          if (!d) continue;
          const body = src.slice(d.index, src.indexOf('\n  }', d.index) + 1 || d.index + 1500);
          for (const r of body.matchAll(/return\s+([^;\n]*)/g)) for (const k of r[1].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) keys.add(k[1]);
        }
        const lineAt = src.slice(0, open).split('\n').length;
        for (const k of keys) if (keySet.has(k) && !got.has(k)) { resolved.push({ file: f, id: who, key: k, at: open, group: f + ':' + lineAt, how: 'indirect' }); got.add(k); }
      }
    }
    const pre = {};   // key -> the results of the prefix uses that cover it
    // the uses: a literal key, or a prefix a key is built from ('rs_' + id, `ro_${ph}_`)
    const uses = [];
    for (const m of src.matchAll(/'([a-z][a-zA-Z0-9]*_[a-zA-Z0-9_]*)'/g)) {
      if (keySet.has(m[1])) uses.push({ at: m.index, keys: [m[1]] });
      else if (m[1].endsWith('_') && /^\s*\+/.test(src.slice(m.index + m[0].length, m.index + m[0].length + 3))) uses.push({ at: m.index, keys: keys.filter((k) => k.startsWith(m[1])), prefix: m[1] });
    }
    for (const m of src.matchAll(/`([a-z][a-zA-Z0-9]*_[a-zA-Z0-9_]*)\$\{/g)) uses.push({ at: m.index, keys: keys.filter((k) => k.startsWith(m[1])), prefix: m[1] });
    for (const u of uses) {
      if (!u.keys.length) continue;
      const lineAt = src.slice(0, u.at).split('\n').length;
      const C = enclosing(src, u.at);
      let res = null;
      // (DUBALL-271: a key in a pair whose speaker is the narrator, say([['narrator', 'pp_lh_dark']]) (purposes.js), is
      //  narration, whatever helper it is given to: before, the helper's default speaker (Twinsen) was taken)
      if (/\[\s*'(?:narrator|note)'\s*,\s*(?:[^,[\]]*\?\s*)?(?:'[^']*'\s*:\s*)?$/.test(src.slice(Math.max(0, u.at - 160), u.at))) res = { who: '', why: 'narrator pair' };
      for (const c of res ? [] : C) {
        if (c.name === '{fn') break;
        if (c.name === 't' || c.name === 'pick' || c.name === 'pickLine' || c.name === 'concat' || c.name === 'push' || c.name === '') continue;
        const A = argsOf(src, c.open);
        if (c.name === 'say' && !H.say) {
          const a0 = A[0] || '';
          if (/^(''|""|null)$/.test(a0)) { res = { who: '', why: 'narration' }; break; }
          const l = lit(a0); if (l && l.startsWith('n_')) { res = { who: idOf(l) }; break; }
          const v = /^'n_'\s*\+\s*'?([a-z]\w*)'?$/.exec(a0);
          res = { who: null, why: 'say(' + a0.slice(0, 40) + ')' }; break;
        }
        if (H[c.name]) {
          // (the nearest definition of that name before the call: a file may define c() in several talks)
          const h = H[c.name].filter((d) => d.at < c.open).pop() || H[c.name][0];
          // (DUBALL-271: only the helper's key argument is said: once('sh_k3', 'sh_k3', 'sh_toast_k3') says its second
          //  argument; the third, a toast, is not the speaker's line)
          if (argAt(src, c.open, u.at) !== h.key) { res = { who: null, why: c.name + ': not its key argument' }; break; }
          if (h.who === '') { res = { who: '', why: c.name + ': narration' }; break; }
          if (h.who.free) {
            // (only a case between the helper's own definition and the call: the same talk)
            const back = src.slice(Math.max(h.at, c.open - 3000), c.open);
            const cs = [...back.matchAll(/case '([a-z][\w]*)'\s*:/g)].pop();
            // (and no method begins between that case and the call: orla(npc, c) is given c, its case is not Orla's)
            const after = cs ? back.slice(cs.index) : '';
            const id = cs && ('n_' + cs[1]) in E && !/\n\s{2}(?:async\s+)?[a-zA-Z_$][\w$]*\s*\([^()]*\)\s*\{/.test(after) ? cs[1] : null;
            res = { who: id, why: id ? null : c.name + ': the npc' }; break;
          }
          if (typeof h.who === 'string') { res = { who: h.who === 'npc' ? null : h.who, why: h.who === 'npc' ? c.name + ': the npc' : null }; break; }
          const a = A[h.who.arg];
          const l = a == null ? h.who.def : lit(a);
          if (l === '' || l === 'narrator') { res = { who: '', why: c.name + ': narration' }; break; }
          res = { who: l ? idOf(l) : null, why: l ? null : c.name + '(' + (a || '').slice(0, 30) + ')' }; break;
        }
        if (UI.test(c.name)) { res = { who: '', why: 'ui:' + c.name }; break; }
        if (c.name === 'chain') { res = { who: null, why: 'chain(expr)' }; break; }
      }
      // (a key built from a prefix: every use of that prefix must agree (isleslife.js: 'il_' + I.kind is said by
      //  Twinsen in look() and read as a sign in read(): those keys stay unresolved); a one-word prefix ('il_') never
      //  speaks for a key that begins with a speaker's own id (il_ulla: the resident's line, not Twinsen's))
      if (u.prefix) { for (const k of u.keys) { if (got.has(k) || (u.prefix.split('_').length < 3 && ownStart(k, E))) continue; (pre[k] ||= []).push({ res, lineAt, at: u.at }); } continue; }
      for (const k of u.keys) {
        if (got.has(k)) continue;
        if (res && res.who) { resolved.push({ file: f, id: res.who, key: k, at: u.at, group: f + ':' + lineAt, how: u.prefix ? 'prefix' : 'helper' }); continue; }
        if (res && res.who === '') { unvoiced.push({ file: f, key: k, why: res.why }); continue; }
        unresolved.push({ file: f, key: k, line: lineAt, ctx: res?.why || C.filter((c) => c.name && c.name !== '{fn').map((c) => c.name).slice(0, 3).join('<') || '-', prefix: u.prefix || null });
      }
    }
    for (const [k, R] of Object.entries(pre)) {
      if (got.has(k) || uses.some((u) => !u.prefix && u.keys[0] === k)) continue;
      const w = new Set(R.map((r) => (r.res ? r.res.who : undefined)));
      const one = w.size === 1 ? [...w][0] : undefined;
      if (one) resolved.push({ file: f, id: one, key: k, at: R[0].at, group: f + ':' + R[0].lineAt + ':' + k, how: 'prefix' });
      else if (one === '') unvoiced.push({ file: f, key: k, why: 'prefix: ' + R[0].res.why });
      else unresolved.push({ file: f, key: k, line: R[0].lineAt, ctx: w.size > 1 ? 'prefix: uses disagree' : 'prefix: ' + (R[0].res?.why || '-'), prefix: true });
    }
  }
  return { resolved, unvoiced, unresolved };
}
