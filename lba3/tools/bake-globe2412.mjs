// TITLE-2412: the islands' ground for the globe of the title and the loading screen (src/boot/globe2412.js,
// src/game/title2412.js), taken from the game itself: terrain heights, and on the towns the houses standing on them.
//   SERVE=1 node tools/bake-globe2412.mjs            writes assets/globe2412.json (run again when an island's shape changes)
// A place: n (its grid is n + 1 square, west to east, north to south), s its side in metres, top its highest point, h the
// heights: a run of sea (16 bits), a run of land (16 bits), then a byte for each height, less the one before it.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, open } from '../tests/lib/boot.mjs';
const OUT = fileURLToPath(new URL('../assets/globe2412.json', import.meta.url)), FINE = { citadel: 220, desert: 220, hamalayi: 160, p68: 110 };
const { browser, page } = await launch({ width: 640, height: 360 }); page.setDefaultTimeout(900000); await open(page, '?nocine');
const places = await page.evaluate(async (FINE) => {
  const G = game, { PLANETS } = await import('./src/game/travel.js'), out = {};
  for (const id of Object.values(PLANETS).flat()) {
    const cit = id === 'citadel'; if (!cit) await G.regions.buildAsync([id], 'globe'); const R = G.rooms[id], o = cit ? { x: 0, z: 0 } : R.group.position, N = FINE[id] || 96, n1 = N + 1; let T = cit ? G.terrain : R.terrain;
    // (a place without ground of its own — decks, quays, stilts — by what one stands on there)
    const land = (T) => { for (let j = 0; j <= 60; j++) for (let i = 0; i <= 60; i++) if (T.heightAt(T.x0 + (T.size * i) / 60, T.z0 + (T.size * j) / 60) > 0.1) return true; return false; };
    if (!T || !land(T)) { const on = (x, z) => { try { const y = G.physics.groundAt(x + o.x, z + o.z, 60); return Number.isFinite(y) && y > 0.3 && y < 60 ? y : -1; } catch { return -1; } }; T = { x0: -160, z0: -160, size: 320, heightAt: on }; if (!land(T)) { out[id] = null; continue; } }
    // the square that holds its land, a little sea round it
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const K = 160; for (let j = 0; j <= K; j++) for (let i = 0; i <= K; i++) { const x = T.x0 + (T.size * i) / K, z = T.z0 + (T.size * j) / K; if (T.heightAt(x, z) > 0.1) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } }
    const whole = cit || id === 'desert', s = whole ? T.size : Math.max(b - a, d - c) * 1.06, x0 = whole ? T.x0 : (a + b - s) / 2, z0 = whole ? T.z0 : (c + d - s) / 2, H = new Float32Array(n1 * n1); let top = 0;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = x0 + (s * i) / N, z = z0 + (s * j) / N, g = T.heightAt(x, z); let y = g; if (id !== 'desert' && g > 0.05) { try { y = Math.max(g, Math.min(g + 14, G.physics.groundAt(x + o.x, z + o.z, 60))); } catch { /* */ } } if (cit) { try { y = Math.max(g, Math.min(g + 14, G.physics.groundAt(x, z, 60))); } catch { /* */ } } if (g < 0.05 && y < 0.6) y = -1; H[j * n1 + i] = y; if (y > top) top = y; }
    const F = Float32Array.from(H); for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) { const k = j * n1 + i; if (H[k] > 0 && H[k] < 1 && [1, -1, n1, -n1, n1 + 1, n1 - 1, -n1 - 1, 1 - n1].every((q) => H[k + q] > 0)) F[k] = 1; }
    const B = []; let k = 0; while (k < F.length) { let sea = 0, land = 0; while (k + sea < F.length && !(F[k + sea] > 0) && sea < 65535) sea++; k += sea; while (k + land < F.length && F[k + land] > 0 && land < 65535) land++; if (!land && k >= F.length) break; B.push(sea & 255, sea >> 8, land & 255, land >> 8); let v = 0; for (let q = 0; q < land; q++, k++) { const w = Math.max(0, Math.min(255, Math.round(((F[k] - 0.4) / top) * 255))); B.push((w - v) & 255); v = w; } }
    let t = ''; for (let q = 0; q < B.length; q += 8192) t += String.fromCharCode(...B.slice(q, q + 8192)); out[id] = { n: N, s: +s.toFixed(2), top: +top.toFixed(2), h: btoa(t) };
  }
  return out;
}, FINE);
await browser.close();
for (const [id, d] of Object.entries(places)) { if (!d) delete places[id]; console.log(id, d ? `${d.n} over ${d.s} m, top ${d.top} m, ${(d.h.length / 1024).toFixed(1)} KB` : 'no ground of its own'); }
fs.writeFileSync(OUT, JSON.stringify({ v: 1, places })); console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
