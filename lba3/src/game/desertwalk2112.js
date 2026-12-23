// DESERTWALK-2112 (docs/lba-maturity/DESERTWALK-2112.md): faults found walking Desert Island after HARBOURFLAT and
// DESERTFIX, fixed at their cause. Each one is a flag here; `?desertwalk2112=old` brings back every one as before, and
// `?desertwalk2112=old-<name>` (several joined by commas) only that one. Read once, at load.
//   lid     Bald Mountain's top (esmer202.js): the island's 1 m ground grid ran its slopes up from the X lid's pit to the
//           concrete across the lid's outer metre, so rock rose through the steel plates along the rim, and over the
//           ramp's concrete, which lay under a grey strip. The ground now stays under the plates and the ramp up to the
//           next grid point beneath the concrete, where nothing sees it; two concrete cheeks close the ramp's cut.
//   kerbs   The crater's flight (desertpolish1.js): its four stone step lines lay on level ground in the middle but ran on
//           into the rising sand at both ends, their ends 0.2 m under it, and stood 9 cm proud: steps that half-sank and
//           led nowhere. Each now runs only where the ground is level and lies 2 cm proud, a line in the paving.

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertwalk2112') || ''; } catch { return ''; } })();
const off = (name) => Q === 'old' || Q.split(',').includes('old-' + name);

export const DW2112 = { lid: !off('lid'), kerbs: !off('kerbs') };
