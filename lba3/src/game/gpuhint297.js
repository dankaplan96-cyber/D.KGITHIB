// GPUHINT-297 (a tester, 2.12: "my work laptop has two GPUs; the browser picked the built-in one and chose Medium; I had
// to make the browser use the NVIDIA card. Can the game pick the GPU?"). It can't: the game already asks for the fast
// one (renderer.js, powerPreference 'high-performance'), but on Windows the browser's GPU is Windows' choice per program.
// So, once per GPU name, on a Windows or Linux computer whose browser draws on built-in graphics (Intel, an AMD APU),
// a long toast in play says where to change it. Never on a Mac (it switches by itself), a phone, a software renderer
// (the tests) or a dedicated card. `?gpuhint297=old`: no note.
import { integratedGpu } from '../engine/perf.js';
import './text/gpuhint297.js';

const Q = typeof location !== 'undefined' ? location.search : '';
export const GPUHINT297 = !/[?&]gpuhint297=old\b/.test(Q);
const KEY = 'lba3_gpuhint297';

// the note's GPU name, short ("Intel(R) UHD Graphics 620"), or null when no note is due
export function gpuHintDue(gpu = '', nav = typeof navigator !== 'undefined' ? navigator : {}) {
  if (!GPUHINT297 || !gpu || nav.webdriver) return null;
  if (!integratedGpu(gpu) || /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mali|Adreno|PowerVR|Apple/i.test(gpu)) return null;
  const ua = nav.userAgent || '';
  if (/Mac|iPhone|iPad|Android|Mobile|CrOS/i.test(ua)) return null;
  // ANGLE's long string: "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)" → "Intel UHD Graphics 620"
  const parts = gpu.replace(/^ANGLE \(/, '').split(', ');
  return (parts.length > 1 ? parts[1] : parts[0]).replace(/\s*\(0x[0-9a-f]+\).*$/i, '').replace(/\s*(Direct3D|OpenGL|Vulkan).*$/i, '').replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').trim().slice(0, 48);
}

export function gpuHint297(G) {
  if (G._gh297) return; G._gh297 = true;
  const gpu = G.perf?.gpu || '', name = gpuHintDue(gpu);
  if (!name) return;
  let seen = null; try { seen = localStorage.getItem(KEY); } catch { return; }
  if (seen === gpu) return;
  try { localStorage.setItem(KEY, gpu); } catch { /* (storage full: shown again next time) */ }
  setTimeout(() => G.hud?.toast('gh297_igpu', { gpu: name }, 14000), 4000);
}
