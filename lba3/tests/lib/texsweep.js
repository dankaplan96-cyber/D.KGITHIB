// TEX-1712, page side (tests/tex1712.mjs loads it; the pictures' runner too). The textures' stretch, game-wide: every
// static, textured, tiled face (a material whose colour map repeats) of an area, measured in metres per repeat of its
// texture along U and along V (the triangle's world size against its UVs, the map's repeat/offset included).
// A face is STRETCHED when
//   aniso    its U and V metres per repeat differ by more than 1.5× (a squashed pattern: tall cobbles, long bricks), or
//            its UVs collapse to a line (streaks);
//   outlier  its repeat (the mean of U and V, geometric) differs by more than 2× from the same texture on the faces
//            round it (the area-weighted median of that texture in its 8 m cell, else in the whole area).
// Faces under 0.01 m² are left out (a bevel, a rivet), and so are characters (skinned meshes and what hangs on their
// bones), see-through decals, foliage cards (alpha-tested), draw-batch copies and faces whose UVs are one point (a
// flat colour sampled from one texel).
// TX.sweep(root) → { faces, area, aniso, outlier, stretched, stretchedArea, top: [{ where, tex, n, area, mu, mv }] }
(() => {
const G = window.game;
const TX = window.TX = {};
let THREE = null, NAMES = new Map();
TX.init = async () => {
  THREE = await import('three');
  try { const T = (await import('./src/engine/textures.js')).textures(); for (const [k, t] of Object.entries(T)) if (t?.isTexture && t.source) NAMES.set(t.source.uuid, k); } catch (e) { TX.err = String(e); }
};
const hasBone = (o) => { for (let p = o; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return true; return false; };
function where(o) { const n = []; for (let p = o, k = 0; p && p !== G.scene && k < 5; p = p.parent, k++) n.push(p.name || (p.isMesh ? (p.geometry?.type || 'Mesh').replace('Geometry', '') : p.type)); return n.join('<'); }
const texName = (t) => NAMES.get(t.source?.uuid) || t.name || (t.image?.src ? t.image.src.replace(/^.*\//, '') : 'tex:' + (t.source?.uuid || t.uuid).slice(0, 6));
const tiled = (m) => m && m.map && m.map.isTexture && m.map.wrapS === THREE.RepeatWrapping && m.map.wrapT === THREE.RepeatWrapping
  && !(m.transparent && m.depthWrite === false) && !(m.alphaTest > 0) && m.visible !== false;

TX.sweep = (root, opt = {}) => {
  const MIN_A = opt.minArea ?? 0.01, ANISO = opt.aniso ?? 1.5, OUT = opt.outlier ?? 2, CELL = opt.cell ?? 8;
  const roots = Array.isArray(root) ? root : [root];
  const faces = [];   // [tex, cell, g, area, aniso?, whereIdx]
  const wl = [], wk = new Map();
  const P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], U = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), du = new THREE.Vector3(), dv = new THREE.Vector3(), cr = new THREE.Vector3();
  const M = new THREE.Matrix4(), IM = new THREE.Matrix4();
  let skipped = 0, tris = 0;
  for (const R of roots) { R.updateMatrixWorld(true); R.traverse((o) => {
    if (!o.isMesh || o.isSprite || o.isBatchedMesh) return;
    if (o.name === 'drawBatch' || o.name === 'shadowBatch' || o.userData.drawBatch || o.userData.shadowProxy || o.name === 'terrain') return;
    if (o.isSkinnedMesh || hasBone(o)) { skipped++; return; }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some(tiled)) return;
    const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv; if (!pos || !uv) return;
    const idx = g.index, total = idx ? idx.count : pos.count;
    const ranges = Array.isArray(o.material) && g.groups.length ? g.groups.map((gr) => [gr.start, Math.min(total, gr.start + gr.count), mats[gr.materialIndex]]) : [[g.drawRange.start, Math.min(total, g.drawRange.start + g.drawRange.count), mats[0]]];
    const w = (o.isInstancedMesh ? '[inst] ' : '') + where(o); let wi = wk.get(w); if (wi === undefined) { wi = wl.length; wl.push(w); wk.set(w, wi); }
    const nInst = o.isInstancedMesh ? Math.min(o.count, opt.maxInst ?? 400) : 1;
    for (let inst = 0; inst < nInst; inst++) {
      if (o.isInstancedMesh) { o.getMatrixAt(inst, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
      for (const [s0, s1, m] of ranges) {
        if (!tiled(m)) continue;
        const t = m.map; if (t.matrixAutoUpdate) t.updateMatrix();
        const tm = t.matrix, tn = texName(t);
        for (let i = s0; i + 2 < s1; i += 3) {
          for (let k = 0; k < 3; k++) { const vi = idx ? idx.getX(i + k) : i + k; P[k].fromBufferAttribute(pos, vi).applyMatrix4(M); U[k].set(uv.getX(vi), uv.getY(vi), 1).applyMatrix3(tm); }
          e1.subVectors(P[1], P[0]); e2.subVectors(P[2], P[0]);
          const area = cr.crossVectors(e1, e2).length() / 2;
          if (area < MIN_A) continue;
          tris++;   // (every tiled triangle of a size, a flat-coloured one too)
          const du1 = U[1].x - U[0].x, dv1 = U[1].y - U[0].y, du2 = U[2].x - U[0].x, dv2 = U[2].y - U[0].y;
          const ext = Math.max(Math.abs(du1), Math.abs(dv1), Math.abs(du2), Math.abs(dv2));
          if (ext < 1e-5) continue;   // (one texel: a flat colour)
          const det = du1 * dv2 - du2 * dv1;
          let mu, mv, gm, bad;
          if (Math.abs(det) < 1e-9 * Math.max(1, ext * ext)) { mu = mv = Infinity; gm = Infinity; bad = 2; }   // (collapsed to a line: streaks)
          else {
            du.copy(e1).multiplyScalar(dv2).addScaledVector(e2, -dv1).multiplyScalar(1 / det);
            dv.copy(e2).multiplyScalar(du1).addScaledVector(e1, -du2).multiplyScalar(1 / det);
            mu = du.length(); mv = dv.length(); gm = Math.sqrt(mu * mv);
            bad = Math.max(mu, mv) / Math.max(1e-9, Math.min(mu, mv)) > ANISO ? 1 : 0;
          }
          const cx = (P[0].x + P[1].x + P[2].x) / 3, cz = (P[0].z + P[1].z + P[2].z) / 3;
          faces.push({ tn, cell: Math.floor(cx / CELL) + ',' + Math.floor(cz / CELL), gm, area, bad, wi, mu, mv, inst: o.isInstancedMesh, at: [cx, (P[0].y + P[1].y + P[2].y) / 3, cz] });
        }
      }
    }
  }); }
  // the same texture round each face: area-weighted median of its repeat, per cell (a cell with under 2 m² of it: the area's)
  const med = (list) => { const l = list.filter((f) => isFinite(f.gm)).sort((a, b) => a.gm - b.gm); const tot = l.reduce((s, f) => s + f.area, 0); let acc = 0; for (const f of l) { acc += f.area; if (acc >= tot / 2) return f.gm; } return NaN; };
  const byCell = new Map(), byTex = new Map();
  for (const f of faces) { const k = f.tn + '|' + f.cell; (byCell.get(k) || byCell.set(k, []).get(k)).push(f); (byTex.get(f.tn) || byTex.set(f.tn, []).get(f.tn)).push(f); }
  const medTex = new Map(); for (const [k, l] of byTex) medTex.set(k, med(l));
  const medCell = new Map(); for (const [k, l] of byCell) { const a = l.reduce((s, f) => s + f.area, 0); medCell.set(k, a >= 2 ? med(l) : medTex.get(l[0].tn)); }
  let aniso = 0, outlier = 0, stretched = 0, area = 0, sArea = 0, inst = 0;
  const top = new Map();
  for (const f of faces) {
    area += f.area;
    const m = medCell.get(f.tn + '|' + f.cell);
    const out = isFinite(f.gm) && isFinite(m) && m > 0 && Math.max(f.gm / m, m / f.gm) > OUT;
    if (f.bad) aniso++;
    if (out) outlier++;
    if (f.bad || out) {
      stretched++; sArea += f.area; if (f.inst) inst++;
      const k = f.wi + '|' + f.tn; let e = top.get(k); if (!e) top.set(k, (e = { where: wl[f.wi], tex: f.tn, n: 0, area: 0, aniso: 0, out: 0, mu: 0, mv: 0, med: m }));
      e.n++; e.area += f.area; if (f.bad) e.aniso++; if (out) e.out++; if (f.area > (e._a || 0)) { e._a = f.area; e.mu = f.mu; e.mv = f.mv; e.at = f.at; }
    }
  }
  const r2 = (v) => (isFinite(v) ? Math.round(v * 100) / 100 : 'inf');
  const list = [...top.values()].sort((a, b) => b.area - a.area).slice(0, opt.top ?? 25).map((e) => ({ where: e.where, tex: e.tex, n: e.n, aniso: e.aniso, out: e.out, area: r2(e.area), mu: r2(e.mu), mv: r2(e.mv), med: r2(e.med), at: e.at?.map((v) => Math.round(v * 10) / 10) }));
  const texs = {}; for (const [k, v] of medTex) texs[k] = r2(v);
  return { tris, faces: faces.length, area: Math.round(area), aniso, outlier, stretched, stretchedArea: Math.round(sArea), instanced: inst, skipped, top: list, medians: texs };
};

// every area of the game: each built room's group (the outdoor areas and the interiors), by id
// (Citadel: the world's root and what its build put on the scene beside it — the wizard's tent, LBA1's door, the hatches)
TX.citadel = () => G.scene.children.filter((c) => c === G.world.root || ['wizards', 'lba1', 'sewers'].includes(c.userData.src));
TX.areas = () => { const out = ['citadel']; for (const [id, R] of Object.entries(G.regions?.rooms_ || G.rooms)) if (R?.group) out.push(id); return out; };
TX.sweepArea = (id, opt) => { if (id === 'citadel') return TX.sweep(TX.citadel(), opt); const R = G.rooms[id]; return R?.group ? TX.sweep(R.group, opt) : null; };
})();
