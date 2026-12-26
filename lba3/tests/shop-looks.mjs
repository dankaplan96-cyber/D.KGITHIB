// A tester (itch, 5.12): the gadget shop's ten darts showed a cog. Every good a shop sells (shops.js stock: own()/arm())
// must have its own look in the interface (itemlook.js LOOKS, or BY_ID), not the cog that lookOf falls back to.
// Node only: reads the two files (itemlook.js imports three).   node tests/shop-looks.mjs
import { readFileSync } from 'node:fs';
const R = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const shops = R('src/game/story/shops.js'), look = R('src/game/itemlook.js');
const body = look.match(/^const LOOKS = \{([\s\S]*?)\n\};/m)[1];
const LOOKS = new Set([...body.matchAll(/^  (\w+): \(/gm)].map((m) => m[1]));
const BY_ID = Object.fromEntries([...look.match(/const BY_ID = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): '(\w+)'/g)].map((m) => [m[1], m[2]]));
const stockSrc = shops.match(/\n  stock\(w\) \{([\s\S]*?)\n  \}\n/)[1];
const ids = [...new Set([...stockSrc.matchAll(/\b(?:own|arm)\('(\w+)'/g)].map((m) => m[1]))];
const bad = ids.filter((id) => { const l = LOOKS.has(id) ? id : BY_ID[id]; return !l || l === 'cog' || !LOOKS.has(l); });
const ok = ids.length >= 8 && !bad.length;
console.log(`${ok ? 'PASS' : 'FAIL'} every shop good has its own look, none the cog (${ids.length} goods: ${ids.join(' ')})${bad.length ? ' — no look: ' + bad.join(' ') : ''}`);
console.log(`VERDICT: ${ok ? 'PASS' : 'FAIL (1 functional)'}`);
