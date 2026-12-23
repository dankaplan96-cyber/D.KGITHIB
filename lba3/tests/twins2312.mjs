// CHARROUND-2312, the look-alikes (src/game/twins2312.js): fifteen residents in a shape of their own. In node, no browser.
//   T1  each new body is no heavier than today's: triangles, meshes; its model is in the start's list; every pose finite
//   T2  the six of "only the shape": today's colours, no apron, waistcoat, satchel or gloves on them; Gleb's eyes as in his body today
//   T3  the people's list: only these fifteen (and Odo's second place) change; Anatole, Kroptman, Leone, Carlo, Twinsen and Zoé do not
//   T6  Odo's and Imre's hats are today's, corner for corner, and what is left out under them cannot be seen from anywhere
//   T7  the bodies left behind are still fetched at the start: others wear every one of them
//   T8  their clothes are cloth and their hair is hair to the light (chars168.js), whatever colour the shape was baked in
//   T9  what is taken off a shape leaves the dark inside of its sleeves where it was
//   T4  their names, ids and voices stay   T5  no new kind of shader program at the first meeting (a stutter)
//   node tests/twins2312.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V3 = new URL('../vendor/three/', import.meta.url).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
globalThis.fetch = async (u) => { const f = ROOT + String(u).replace(/^\.\//, '').split('?')[0]; if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' }; const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b }; };
console.warn = () => {};
const THREE = await import('three'), CH = await import('../src/game/characters.js'), KIT = await import('../src/game/npckit179.js'), { TWIN, TWIN_POLYS, HATS, twinCast, wear2312 } = await import('../src/game/twins2312.js'), VO = await import('../src/engine/voice.js');
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
// today's lines, as story.npcDefs gives them before the step (roomlife.js, walkrounds.js, storylife.js, zeelife.js, offwall.js, npcs179.js, bu70.js; the dresses numbered by DRESS-1)
const du = { tunic: '#c86a3a', tunicTrim: '#f2e2b0', belt: '#6a3a1a', pants: '#c86a3a' }, od = { tunic: '#b8603a', tunicTrim: '#f2d8a0', pants: '#6a5a4a', belt: '#4a3020', hat: '#e8cf7a' };
const WAS = () => [
  { id: 'gurt', char: 'hesk_g', dress: 1 }, { id: 'tilde', char: 'ilka', dress: 1 }, { id: 'zp_tosk', char: 'xil', dress: 0, colors: { tunic: '#c8783a', tunicTrim: '#5a3a2a', belt: '#5a3a2a' } },
  { id: 'zr_yarra', char: 'nara_b', dress: 0, colors: { tunic: '#3f8a66', tunicTrim: '#f2c45a', belt: '#7a4a2a' } }, { id: 'zr_tuppa', char: 'zmole2_h', dress: 1 },
  { id: 'wiseman', char: 'lharElder', dress: 0, colors: { tunic: '#e2d4b4', tunicTrim: '#a8763a', belt: '#7a4a2a', pants: '#8a7a5a' }, kit: ['stick'] }, { id: 'sc_pupb', char: 'tim', dress: 2 }, { id: 'ow_tali', char: 'lulu_b', dress: 1 }, { id: 'bibi', char: 'pim', dress: 3 },
  { id: 'gleb', char: 'sphero2', dress: 0, colors: { tunic: '#4a6a8a', tunicTrim: '#c8a868', shoes: '#3a2a1a' }, kit: ['roundSpecs', 'notebook', 'satchel'] }, { id: 'zr_brask', char: 'oku_b', dress: 0, colors: { tunic: '#e8dcc4', tunicTrim: '#3a6a80', pants: '#5a6a8a' } },
  { id: 'bu_dunya', char: 'lharWoman', dress: 0, colors: du, kit: ['strawHat'] }, { id: 'kesa', char: 'lharWoman', dress: 3 }, { id: 'dg_clerk', char: 'archivist_b', dress: 1 }, { id: 'bu_odo', char: 'farmerA', dress: 0, colors: od, kit: [] },
  { id: 'l165_odo2', dressOf: 'bu_odo', char: 'farmerA', dress: 0, colors: od, kit: [] },
];
const was = WAS(), now = twinCast(WAS(), CH.dressVariant), of = (l, id) => l.find((d) => d.id === id);
await CH.preloadCharacters(); await CH.loadPolys(was.map((d) => d.char));
const make = (d, p = 'idle') => { const r = CH.createCharacter(d.char, d.colors || CH.dressVariant(d.char, d.dress)); if (d.kit?.length) KIT.attachKit(r, d.kit, d.char + d.id); r.blinkT = 99; r.fidgetT = 99; r.play(p); for (let i = 0; i < 40; i++) r.update(1 / 60, p === 'walk' ? 1 : 0); r.root.updateMatrixWorld(true); return r; };
const weigh = (r) => { let t = 0, m = 0; r.root.traverse((o) => { if (o.isMesh) { m++; t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return [Math.round(t), m]; };
{ const R = was.map((d, i) => { const a = make(d), b = make(now[i]), w = weigh(a), v = weigh(b); let fin = !b.standIn;
    for (const p of ['walk', 'talk', 'put', 'reach', 'kneelWork', 'browse', 'sit']) { const r = make(now[i], p); r.root.traverse((o) => { if (![...o.position, ...o.quaternion].every(Number.isFinite)) fin = false; }); }
    return [d.id, w, v, v[0] <= w[0] && v[1] <= w[1] && fin]; });
  check('T1  nobody heavier, every pose finite', R.every((r) => r[3]), R.map(([id, w, v, ok]) => `${ok ? '' : '! '}${id} ${w.join('/')} -> ${v.join('/')}`).join(', '));
  check('T1  the shapes come with the start\'s list', TWIN_POLYS.length === 15 && TWIN_POLYS.every((n) => CH.WORN_EARLY.includes(n))); }
const cols = (r) => { const m = new Map(), c = new THREE.Color(); r.root.traverse((o) => { const a = o.isSkinnedMesh && o.geometry.attributes.color; if (!a) return; for (let v = 0; v < a.count; v += 3) { c.fromBufferAttribute(a, v); const h = c.getHexString(THREE.SRGBColorSpace); m.set(h, (m.get(h) || 0) + 1); } }); return m; };
{ const six = Object.keys(TWIN).filter((id) => TWIN[id].today), R = six.map((id) => { const a = of(was, id), n = of(now, id), C = cols(make(n)), T = a.colors || CH.dressVariant(a.char, a.dress); return [id, ['tunic', 'tunicTrim', ...(T.hat ? ['hat'] : [])].every((k) => C.has(T[k].slice(1))), ['ece4d0', 'e8dcc0', '6a5a3a', '372b1f', '4a3a2a', '6a5a4a'].filter((h) => C.has(h) && !Object.values(T).includes('#' + h))]; });
  check('T2  today\'s colours, nothing worn over them', R.length === 6 && R.every(([, t, o]) => t && !o.length), R.map(([id, t, o]) => `${id} ${t ? 'its colours' : 'OTHER COLOURS'}${o.length ? ' still ' + o.join(' ') : ''}`).join(', '));
  const g = [was, now].map((l) => make(of(l, 'gleb'))), e = g.map((r) => r.j.eyes?.[0] && r.j.eyes.length); check('T2  Gleb\'s eyes are parts of their own, as today', !!e[1] && e[0] === e[1], e.join(' / ')); }
{ const O = [['anatole', 'sphero1'], ['kroptman', 'sphero1'], ['leone', 'sphero2'], ['carlo', 'lharMan_b'], ['zoe', 'zoe'], ['twinsen', 'twinsen'], ['oda', 'lharWoman'], ['farmer1', 'farmerA'], ['zed', 'hesk_g']].map(([id, char], i) => ({ id, char, dress: i % 3, kit: ['stick'] })), s = JSON.stringify(O);
  check('T3  nobody else changes', JSON.stringify(twinCast(O, CH.dressVariant)) === s && was.every((d, i) => now[i].char !== d.char));
  const a = of(now, 'bu_odo'), b = of(now, 'l165_odo2'); check('T3  Odo the same in his second place', a.char === b.char && JSON.stringify(a.colors) === JSON.stringify(b.colors)); }
check('T4  ids stay, voices too', was.every((d, i) => { const v = VO.voiceFor?.('n_' + d.id), w = VO.voiceFor?.('n_' + now[i].id); return now[i].id === d.id && JSON.stringify(v) === JSON.stringify(w); }));
// T6: every corner of today's hat (its colours above the brow) is in the new body at the same place; the rest of today's head that the new
// body lacks: from each such triangle a hundred rays outward, all stopped by what is there
{ const bad6 = [], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], S = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const tris = (P) => { const h = P.bones.indexOf('head'), out = []; for (let t = 0; t < P.pos.length / 9; t++) if (P.si[t * 12] === h) out.push({ c: ((P.col[t * 9] << 16) | (P.col[t * 9 + 1] << 8) | P.col[t * 9 + 2]).toString(16).padStart(6, '0'), p: [0, 3, 6].map((k) => P.pos.slice(t * 9 + k, t * 9 + k + 3)) }); return out; };
  const raw = (n) => JSON.parse(readFileSync(`${ROOT}assets/poly/${n}.json`, 'utf8')), sig = (t) => t.p.map((q) => q.map((x) => x.toFixed(4)).join()).join('|'), out = [];
  for (const [shape, body] of [['farmerA_d', 'farmerA'], ['archivist_c', 'archivist_b']]) {
    const D = raw(body), N = wear2312(raw(shape), shape, { [body]: D }), now6 = tris(N), have = new Set(now6.map(sig)), hat = tris(D).filter((t) => HATS[body].includes(t.c)), gone = [...hat, ...tris(raw(shape))].filter((t) => !have.has(sig(t)) && Math.min(...t.p.map((q) => q[1])) > 1.85);
    const got = hat.filter((t) => have.has(sig(t))).length; if (hat.length !== 404 || got < 330) bad6.push(`${body} hat ${got} of ${hat.length}`);
    let seen = 0; for (const g of gone) { let n = X(S(g.p[1], g.p[0]), S(g.p[2], g.p[0])); const l = Math.hypot(...n); if (l < 1e-9) continue; n = n.map((x) => x / l); const o = [0, 1, 2].map((i) => (g.p[0][i] + g.p[1][i] + g.p[2][i]) / 3 + n[i] * 1e-4);
      for (let i = 0; i < 200; i++) { const y = 1 - (2 * (i + 0.5)) / 200, r = Math.sqrt(1 - y * y), d = [Math.cos(i * 2.399963) * r, y, Math.sin(i * 2.399963) * r]; if (dot(d, n) < 0.02) continue;
        if (!now6.some(({ p: [A, B, C] }) => { const e = S(B, A), f = S(C, A), q = X(d, f), det = dot(e, q); if (Math.abs(det) < 1e-12) return false; const s = S(o, A), u = dot(s, q) / det; if (u < 0 || u > 1) return false; const w = X(s, e), v = dot(d, w) / det; return v >= 0 && u + v <= 1 && dot(f, w) / det > 1e-5; })) { seen++; break; } } }
    if (seen) bad6.push(`${shape} ${seen} of ${gone.length} left out could be seen`); out.push(`${shape}: ${got} of the hat's ${hat.length} triangles, ${gone.length} hidden ones left out`);
  }
  check('T6  the two hats are today\'s, and nothing seen is missing under them', !bad6.length, bad6.concat(out).join('; ')); }
// T7: nobody of the whole cast (every id the recasts know) may be given a body the start does not fetch: the start's list keeps every body
// the fifteen leave (the hooded one is a digger's too, by peoples512.js outdoorWannie: without it he is built in the heavy stand-in)
{ const idx = new Set(JSON.parse(readFileSync(ROOT + 'assets/poly/index.json', 'utf8'))), src = readFileSync(ROOT + 'src/game/characters.js', 'utf8'), names = /names = \[\.\.\.new Set\(\[\.\.\.names, [^;]*;/.exec(src)?.[0] || '';
  const left = [...new Set(was.map((d) => d.char))].filter((n) => !idx.has(n)); check('T7  the bodies left behind stay in the start\'s list', !left.length && names && !/filter/.test(names), left.join(' ')); }
// T8: the kinds chars168.js classify gives each corner (0 the old shiny ramp, 1 skin, 2 cloth, 3 fur and hair), by area
{ const off = [], c = new THREE.Color(), p = [0, 1, 2].map(() => new THREE.Vector3());
  for (const d of now) { const L = d.colors || CH.dressVariant(d.char, d.dress) || {}, want = new Map([['tunic', 2], ['pants', 2], ['hair', 3]].flatMap(([k, v]) => (typeof L[k] === 'string' ? [[L[k].slice(1), v]] : []))); let all = 0, bad8 = 0, shiny = 0;
    make(d).root.traverse((o) => { const g = o.isSkinnedMesh && o.geometry, m = g && g.attributes.lbaMat; if (!m || !g.attributes.color) return;
      for (let v = 0; v < m.count; v += 3) { p.forEach((q, i) => q.fromBufferAttribute(g.attributes.position, v + i)); const s = p[1].sub(p[0]).cross(p[2].sub(p[0])).length() / 2, w = want.get(c.fromBufferAttribute(g.attributes.color, v).getHexString(THREE.SRGBColorSpace)); all += s; if (m.getX(v) === 0) shiny += s; if (w && m.getX(v) !== w) bad8 += s; } });
    if (bad8 / all > 0.002 || shiny / all > 0.05) off.push(`${d.id} ${(bad8 / all * 100).toFixed(1)}% in another kind, ${(shiny / all * 100).toFixed(1)}% shiny`); }
  check('T8  cloth is cloth and hair is hair to the light', !off.length, off.join('; ')); }
// T9: the corners sleeve2312.js marks, by their places, before and after wear2312's pieces come off and go on
{ const { sleeve2312 } = await import('../src/game/sleeve2312.js'), J = (n) => JSON.parse(readFileSync(ROOT + `assets/poly/${n}.json`, 'utf8')), off = []; let marked = 0;
  for (const n of TWIN_POLYS) { const S = sleeve2312(J(n), n), W = wear2312(S, n, Object.fromEntries(Object.keys(HATS).map((h) => [h, J(h)]))), at = (P) => (P.hollow || []).map((h) => [h.mid, h.rim].map((L) => L.map((v) => [0, 1, 2].map((i) => P.pos[v * 3 + i]).join()).join(' ')).join('|')).join('/'); if (S.hollow?.length) marked++; if (at(S) !== at(W)) off.push(n); }
  check('T9  the dark inside of a sleeve stays in the sleeve', marked > 5 && !off.length, off.length ? 'elsewhere: ' + off.join(' ') : `${marked} shapes with one`); }
// T5: what decides a shader program (three's WebGLPrograms: the material's kind and switches, skinning, colours, how many morphs, maps, its own shader code)
const prog = (r) => { const S = new Set(); r.root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, M = g.morphAttributes; for (const m of [o.material].flat()) S.add([m.type, !!o.isSkinnedMesh, !!o.isInstancedMesh, !!g.attributes.color && m.vertexColors, g.attributes.color?.itemSize, !!g.attributes.tangent, (M.position || M.normal || M.color || []).length, !!M.normal, !!M.color, ...['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'alphaMap', 'envMap', 'lightMap'].map((k) => !!m[k]), m.flatShading, m.side, m.transparent, m.alphaTest > 0, m.fog, m.toneMapped, m.opacity < 1, m.customProgramCacheKey?.() || '', JSON.stringify(m.defines || null), o.receiveShadow].join('|')); }); return S; };
{ const today = new Set(was.flatMap((d) => [...prog(make(d))])), R = now.map((d) => [d.id, [...prog(make(d))].filter((k) => !today.has(k))]);
  check('T5  no new kind of shader program at the first meeting', today.size > 0 && R.every((r) => !r[1].length), `${today.size} kinds among the fifteen today` + R.filter((r) => r[1].length).map((r) => `; ${r[0]} ${r[1].join(' && ').slice(0, 300)}`).join('')); }
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
