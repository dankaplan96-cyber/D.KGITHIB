// ISLES-204 (docs/lba-maturity/ISLES-204.md): the time shares of each Zeelich place's weather mix, before (every place
// the street's tables) and after (?isles204=1: weather.js ISLE_MIX). No browser: the game's own Weather class, its clock
// run in steps of 1 s for N hours of play (the weather's clocks run while he is there; arrival draws not counted).
//   node tools/isles204-mix.mjs [hours=200]
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(s, c, next) {
  if (s === 'three') return { url: new URL('../vendor/three/build/three.module.min.js', ${JSON.stringify(import.meta.url)}).href, shortCircuit: true };
  return next(s, c);
}`));
globalThis.location = { search: '?isles204=1&weatherseed=7' };
const { Weather, ISLE_MIX } = await import('../src/game/weather.js');
const H = +(process.argv[2] || 200), STATES = ['clear', 'mist', 'gusts', 'overcast'];
const pct = (o) => STATES.map((k) => `${k} ${Math.round((100 * (o[k] || 0)) / H / 3600)}%`).join(', ');
function run(place) {
  const W = new Weather({ settings: {}, env: null }), p = W.P.zeelich, t = {};
  p.region = 'zeelich'; p.place = place;
  for (let s = 0; s < H * 3600; s++) {
    p.left -= 1;
    if (p.left <= 0) W.go(p, W.pick(p), 0);
    t[p.state] = (t[p.state] || 0) + 1;
  }
  return t;
}
console.log(`before (every place the street's tables): ${pct(run('__street_tables__'))}`);
for (const id of Object.keys(ISLE_MIX)) {
  const A = ISLE_MIX[id].arrive, s = Object.values(A).reduce((a, b) => a + b, 0);
  console.log(`${id.padEnd(17)} ${pct(run(id))}   | on arrival: ${STATES.filter((k) => A[k]).map((k) => `${k} ${Math.round((100 * A[k]) / s)}%`).join(', ')}`);
}
