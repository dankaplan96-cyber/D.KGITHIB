// FINISHCIT-2212 (FEEDBACK-REGISTRY row 436; docs/lba-maturity/FINISHCIT-2212.md; the owner: stairs joined properly, paths
// and pavements built and marked properly): Citadel. The switches, plain data (no imports).
//   ?finishcit2212=old: the game before this work; =old-<part>: one of its parts (terrace, landing, road, doors, foot, gate,
//   vault, sewer, mole)
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('finishcit2212') || ''; } catch { return ''; } })();
const on = (k) => Q !== 'old' && Q !== 'old-' + k;
export const CIT2212 = { terrace: on('terrace'), landing: on('landing'), road: on('road'), doors: on('doors'), foot: on('foot'), gate: on('gate'), vault: on('vault'), sewer: on('sewer'), mole: on('mole') };
