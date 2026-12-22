// DESERTLEFT-2112 (docs/lba-maturity/DESERTLEFT-2112.md): the three faults DESERTWALK-2112 left on Desert Island, fixed at
// their cause. Each one is a flag here; `?desertleft2112=old` brings back every one as before, and
// `?desertleft2112=old-<name>` (several joined by commas) only that one. Read once, at load. Plain data: no imports
// (desert1812/kesh.js reads it, and kesh.js stays plain data).
//   kerb   The KESH / PORT LUDO arch (desert1812/kesh.js KERB, desertpolish4.js): the red kerb lay under the arch at
//          x −60.5, but the quay street's paving stops at x −63 (desert.js keshPave cuts it at STREET.bx + 1, LBA2's own
//          line between the beach and the town's grey paving), so the kerb whose read says "the paving ends here" lay
//          2.5 m out in the sand, and the warm tint ran on past the paving to it. The kerb now lies on the paving's end,
//          across its width, each stone tilted to the ramp's slope (4 cm proud along its whole width).
//   mud    The oasis's dry bed (desert1812/oasisd1.js mudLook): one flat untextured brown. Now the island's own dirt
//          texture, softened to a calm grain, with a broad vertex-colour shading (darker where the water stood last,
//          a paler crust at the rim). The story's colour (desert.js R.oasis.setLevel: dry #9a7a52, wet #6a5a3a) still
//          sets its tone: the state logic is untouched.
//   well   The Hacienda's well (desertold.js): its base stood on the guest house's floor level (1.77 m), 7 cm over the
//          yard's ground (1.70 m). It stands on the yard's ground now.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertleft2112') || ''; } catch { return ''; } })();
const off = (name) => Q === 'old' || Q.split(',').includes('old-' + name);

export const DL2112 = { kerb: !off('kerb'), mud: !off('mud'), well: !off('well') };
