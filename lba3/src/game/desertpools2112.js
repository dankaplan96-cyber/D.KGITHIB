// DESERTPOOLS-2112 (docs/lba-maturity/DESERTPOOLS-2112.md; ?desertpools2112=old: the sea water as before): the original's
// low sand paths are at height 0, the height its sea has in desert-layout.js, so desert.js's coast took them for sea:
// pools round the Hacienda and down the east coast, up to 1.5 m deep. A height of 0 is the sea only where it is joined
// to the open sea; ground at 0 shut in by the island is dry land. (Checked against the original's own marking of what it
// draws as ground, its sea being the part it does not draw: every shut-in basin is ground, none of the open water is.)
// Read once, at load; plain data, no imports.
export const POOLS2112 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpools2112') !== 'old'; } catch { return true; } })();
// land (n × n, 1 land): 1 at every point of the shut-in basins; joined to the open sea means through a cell's side, not its corner
// (the original's path runs along the shore a point away from it)
export function dryBasins(land, n) {
  const open = new Uint8Array(n * n), q = [0]; open[0] = 1;   // (the patch's corner: far out at sea)
  while (q.length) {
    const k = q.pop(), i = k % n;
    for (const a of [i > 0 ? k - 1 : -1, i < n - 1 ? k + 1 : -1, k - n, k + n]) if (a >= 0 && a < n * n && !open[a] && !land[a]) { open[a] = 1; q.push(a); }
  }
  const shut = (k) => !land[k] && !open[k];
  return land.map((v, k) => (shut(k) && (shut(k - 1) || shut(k + 1) || shut(k - n) || shut(k + n)) ? 1 : 0));   // (not one lone point at a cliff's foot)
}
// the ground's coast (land, changed in place) with those basins dry, and the notches of one or two points their outer bank
// leaves by the sea filled (a point within two of a basin with five or more of its eight neighbours land)
export function withBasins(land, dry, n) {
  for (let k = 0; k < n * n; k++) if (dry[k]) land[k] = 1;
  const N = [-n - 1, -n, -n + 1, -1, 1, n - 1, n, n + 1];
  const by = []; for (let k = 2 * n + 2; k < n * n - 2 * n - 2; k++) { if (land[k]) continue; let near = false; for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2; i++) if (dry[k + j * n + i]) { near = true; break; } if (near) by.push(k); }
  for (let pass = 0; pass < 3; pass++) for (const k of by.filter((q) => !land[q] && N.reduce((s, d) => s + land[q + d], 0) >= 5)) land[k] = 1;
  return land;
}
