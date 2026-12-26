// LOW-613 (the user, 7.12: "Make a mode between Balanced and Low, and that it will be the new Low"; he plays on an Intel
// UHD 620 on Balanced). The menu's Low (its id stays 'low': saves, the menu, AUTO-FIT's "try Low" and the benchmark keep
// working, and a saved Low loads as the new Low) now runs a preset half way between the old Low and Balanced, knob by
// knob. Its values sit beside each preset table under the key 'low613' (renderer.js, lightpool.js, lightlamps.js,
// shadowcull.js, kit.js, weather.js; the sea, the sky and the shadows follow from "not the old Low"); the reasons, knob
// by knob, beside each value and in docs/lba-maturity/FEEDBACK-REGISTRY.md #210. In short: numbers half way (pixel ratio
// and its floor, lights, lamp term, distance detail, trees, grass, motes, rain); of the on/off knobs the cheap ones that
// carry the look are on (the sun's shadows at Medium's cached 1024 map, the sky dome, the clear sea at Medium's fish
// and seabed) and the dear ones off (MSAA, bloom, soft-filter spacing, the characters' grain, High's extras).
// Auto (autoquality.js / autoapply.js) is unchanged: its rungs keep the old Low's rows ('low': Medium-lean's and CPU-eco's
// grass and small shadows, the Low / Low 75 % / Low 65 % rungs' sea, sky, lamps and weather), so its ladder, its cost
// model and its cache mean what they meant.
// `?low613=old`: the old Low exactly.
// (dependency-free: the node tests import the tables that import this)
export const LOW613 = typeof location === 'undefined' || !/[?&]low613=old\b/.test(location.search);
// the key a PRESET picked by hand is looked up under in the tables: the menu's Low → the new Low's row
export const presetKey = (q) => (LOW613 && q === 'low' ? 'low613' : q);
// the key for the settings as they run: under Auto its tier names the table rows it always read (the old Low's for 'low')
export const runKey = (s, q = s?.quality) => (s?.qualityAuto ? q : presetKey(q));
// the preset on show in game G (main.js gfxQ: WARM-309's preset still drawn while a new one waits), as a table key
export const shownKey = (G) => runKey(G?.settings, G?.gfxQ?.() ?? G?.settings?.quality);
