// FIX-195 (P195): the Water Gardens' 27 gate settings (with the tap shut and the bypass free) and the states before it,
// table-tested in node: exactly one setting shares the water, and every other one names what is still wrong (never a
// readout that reads as solved). No browser. Run: node tests/gardens-flow.mjs
import { gardensFlow, sharedFlow, flowMiss } from '../src/game/story/gardensflow.js';

let fail = 0;
const ok = (c, msg, data) => { if (!c) { fail++; console.log('FAIL', msg, data ?? ''); } };
const solved = [];
const seen = {};
for (const g1 of [0, 1, 2]) for (const g2 of [0, 1, 2]) for (const g3 of [0, 1, 2]) {
  const f = { bl_tapShut: true, bl_bypass: true, bl_g1: g1, bl_g2: g2, bl_g3: g3 };
  const fl = gardensFlow(f), miss = flowMiss(f, fl), s = sharedFlow(f, fl);
  if (s) solved.push([g1, g2, g3].join());
  ok(s === (miss === null), 'shared ⇔ nothing missing', { g1, g2, g3, miss });
  ok(miss !== 'gardens', 'every unsolved whole-gate setting has a specific word', { g1, g2, g3 });
  // the word points at a control that changes it: the gardens' wheel below, or a latch outside
  if (miss === 'gate') ok(g1 < 2, "'gate' only while the gardens' gate is not open all the way", { g1, g2, g3 });
  if (miss === 'sea') ok(g3 > 0, "'sea' only while the sea's gate is not shut", { g1, g2, g3 });
  if (miss === 'kiln') ok(g2 === 2, "'kiln' only while the kiln's gate is open", { g1, g2, g3 });
  if (miss === 'kilnDry') ok(g2 === 0, "'kilnDry' only while the kiln's gate is shut", { g1, g2, g3 });
  seen[miss] = (seen[miss] || 0) + 1;
}
ok(solved.length === 1 && solved[0] === '2,1,0', 'exactly one setting shares: gardens open, kiln half, sea shut', solved);
ok(flowMiss({ bl_tapShut: false }) === 'tap', 'the tap open: it takes it all');
ok(flowMiss({ bl_tapShut: true, bl_bypass: false }) === 'stuck', 'the bypass seized: over into the sea');
// the save's defaults (no gate flags yet): the gardens' gate shut, the other two open
ok(flowMiss({ bl_tapShut: true, bl_bypass: true }) === 'gate', "the start, once the bypass is free: the gardens' gate");
// the tester's case: the gardens' wheel open, the other two as found ("steady, steady, steady")
ok(flowMiss({ bl_tapShut: true, bl_bypass: true, bl_g1: 2, bl_g2: 2, bl_g3: 2 }) === 'sea', "the tester's setting names the sea's share");
console.log('gardens-flow:', JSON.stringify(seen));
console.log(fail ? `FAIL (${fail})` : 'PASS');
process.exit(fail ? 1 : 0);
