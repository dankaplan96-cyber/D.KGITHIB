// QUALITY-294 (the user, 2.12: "make a mode between Medium and High; maybe it will be more balanced"): a fourth graphics
// preset, Balanced, between Medium and High. Its values live beside each preset table (renderer.js, environment.js,
// lightpool.js, lightlamps.js, shadowcull.js, kit.js, water260.js, weather.js, chars168.js, autofit.js); the reasons,
// knob by knob, in docs/lba-maturity/QUALITY-294.md. Auto (autoquality.js) is unchanged: it never picks Balanced.
// `?quality294=old`: the game before it — no Balanced chip, and a saved Balanced runs as High (kept in storage as
// Balanced unless another preset is picked meanwhile: main.js settingsToStore).
const SEARCH = typeof location !== 'undefined' ? location.search : '';
export const Q294 = !/[?&]quality294=old\b/.test(SEARCH);
// every preset the game can run, lowest first (each has its values in the tables above)
export const QUALITIES = Q294 ? ['low', 'medium', 'balanced', 'high'] : ['low', 'medium', 'high'];
// the chips Settings → Graphics shows after Auto, in this order: the ONE list to edit to show three presets or four (the
// page's buttons not named here are removed: main.js wireUI). MENU-295 (the user, 2.12): Low / Balanced / High — Balanced
// in Medium's place; Medium stays a preset (stored, picked by Auto, the benchmark). `?quality294=old`: Low / Medium / High.
export const MENU_QUALITIES = Q294 ? ['low', 'balanced', 'high'] : ['low', 'medium', 'high'];
// the chip lit for a stored preset: its own, or — left off the menu — the next listed one above it. A saved Medium lights
// Balanced, which costs as much as Medium or more in every knob (docs/lba-maturity/QUALITY-294.md §5); Medium still runs
// and stays stored until a chip is picked.
export const chipFor = (q) => (MENU_QUALITIES.includes(q) || !QUALITIES.includes(q) ? q : QUALITIES.slice(QUALITIES.indexOf(q)).find((x) => MENU_QUALITIES.includes(x)) ?? q);
// High's and Balanced's shared extras that cost little (the seabed detail, every fish, all the motes, the characters' grain)
export const fullExtras = (q) => q === 'high' || q === 'balanced';
