// DOORS-ISLES: how tall and wide the people are (m), by race: a tape measure for the doors. No verdict.
import { launch, open, menu } from './boot.mjs';
const { browser, page } = await launch({ width: 640, height: 400 });
await open(page, '?nocine'); await menu(page, 'new');
console.log(await page.evaluate(async () => {
  const C = await import('/src/game/characters.js'), T = game.hero.pos.constructor, out = {};
  const box = (o) => { o.updateMatrixWorld(true); const v = new T(), a = new T(1e9, 1e9, 1e9), b = new T(-1e9, -1e9, -1e9); o.traverse((m) => { const p = m.geometry?.attributes?.position; if (!m.isMesh || !p || !m.visible) return; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); a.min(v); b.max(v); } }); return b.y > a.y ? [+(b.y - a.y).toFixed(2), +(b.x - a.x).toFixed(2)] : null; };
  for (const [k, L] of Object.entries(C.LOOKS)) { if (k !== 'twinsen' && !L.race && !/lham|yorna|dorje|bero|sana/.test(k)) continue; try { const c = C.createCharacter(k), s = box(c.group || c.root || c); if (s) (out[L.race || k] ||= []).push([k, ...s]); } catch (e) { (out.err ||= []).push(k + ' ' + String(e.message).slice(0, 60)); } }
  return Object.entries(out).map(([r, l]) => r + ': ' + l.map((q) => [].concat(q).join(' ')).join(' | ')).join('\n');
}));
await browser.close(); process.exit(0);
