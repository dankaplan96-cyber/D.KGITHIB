// CHILDEYES-2412 (registry row 499; `?childeyes=old`: as loaded; `old-eyes`, `old-collar`, `old-baldino`: that part only). Skin that came out where it is
// meant to be covered, on the models as loaded (characters.js round2312, the last step): no triangle, bone, material, draw or byte added, no file
// in assets/poly changed, every normal, colour and weight as it was. Twinsen and Zoé are not in the list.
//
// EYES. The children's heads have one corner of the skin right behind the outer half of each eye, and it stood 1.2-1.5 mm in FRONT of
// the white (2 mm with the lids lowered): a speck of skin beside the iris, in a talk and in the street. The Francos' and Esmers' heads the
// same by under a millimetre, the reed people's by 1-2 (theirs has a second corner, at the inner end), the arch people's by 2-5. That corner
// goes 1.5-5 mm back into the head, where the eye covers it, and the eye 0-3 mm forward, whole and by its corners only (its middle, the
// height it blinks about, stays): from wide open to shut no skin comes through it. Its outline, its iris, the blink, the glance: as they were.
// COLLAR. The collar is a ring whose foot lies inside the shirt; at the very back of the neck its foot came out through it, a dark tooth
// under the nape. That one corner goes 4 mm in.
// BALDINO. The same fault, large: two corners of his head stood up to 16 mm in front of his eyes, whose white was seen only as a rim round
// the dark. They go 10 and 20 mm back, the eye 2 mm forward; the white is seen whole. A part of its own: his look changes (the owner's to say).
// TEMPLE. The same on Kesa's head and the desert child's: a corner of the temple stood up over the edge of the headcloth.
const Q = typeof location === 'undefined' ? '' : (/[?&]childeyes=([^&#]*)/.exec(location.search || '') || [])[1] || '', off = (p) => new RegExp(`(^|,)old(-${p})?(,|$)`).test(Q);
export const CHILDEYES = { eyes: !off('eyes'), collar: !off('collar'), baldino: !off('baldino'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__childeyes = CHILDEYES;

// [the corner in the file, on the +x side (its mirror goes with it)], [the way out of the head there: x, z], m back, m the eye comes forward, the models
const MAN = [0.52, 0.854], FRANCO = [0.379, 0.925], REED = [0.46, 0.888], REEDIN = [0.16, 0.987], ARCH = [0.66, 0.751], NAPE = [0, -1], TEMPLE = [0.97, 0.243], BALDINO = [0.765, 0.644];
export const SPOTS = {
  eyes: [
    [[0.1057, 1.5692, 0.1373], MAN, 0.002, 0.002, 'tim tim_c lulu lulu_b lulu_c lulu_d desertkid desertkid_b desertkid_c p68Lio'],
    [[0.0706, 1.6442, 0.1704], FRANCO, 0.0015, 0, 'xil keeper nara nara_b oku_d councilChair esmerW1 esmerW2'],
    [[0.0706, 1.6442, 0.1954], FRANCO, 0.0015, 0.001, 'clerk'],
    [[0.0767, 1.6442, 0.1852], FRANCO, 0.002, 0, 'xil_b xil_c keeper_b keeper_c nara_c oku_b oku_c p68Esmer'],
    [[0.0767, 1.6442, 0.2003], FRANCO, 0.002, 0, 'clerk_b'],
    [[0.0767, 1.6442, 0.2552], FRANCO, 0.002, 0.001, 'oku nara_d'],
    [[0.1482, 1.5424, 0.1116], REED, 0.004, 0.001, 'reed1 reed1_c reedW1'],
    [[0.0918, 1.5424, 0.1303], REEDIN, 0.004, 0, 'reed1 reed1_c reedW1'],
    [[0.1482, 1.5614, 0.1116], REED, 0.004, 0.001, 'reed2 reedW2'],
    [[0.0918, 1.5614, 0.1303], REEDIN, 0.004, 0, 'reed2 reedW2'],
    [[0.1482, 1.2964, 0.1116], REED, 0.004, 0.001, 'reedKid1 reedKid2'],
    [[0.0918, 1.2964, 0.1303], REEDIN, 0.004, 0, 'reedKid1 reedKid2'],
    [[0.1458, 1.5109, 0.1638], REED, 0.004, 0.001, 'reed3 reedW3'],
    [[0.0903, 1.5109, 0.1822], REEDIN, 0.004, 0, 'reed3 reedW3'],
    [[0.0857, 1.9567, 0.1078], ARCH, 0.004, 0.002, 'arch1'],
    [[0.0857, 1.9791, 0.1078], ARCH, 0.004, 0.001, 'arch1_c'],
    [[0.0842, 1.9528, 0.1059], ARCH, 0.004, 0.003, 'arch2 archW1'],
    [[0.0842, 1.9618, 0.1059], ARCH, 0.004, 0.003, 'arch3 archW2'],
    [[0.0842, 1.5214, 0.1059], ARCH, 0.005, 0.003, 'archKid1 archKid2'],
  ],
  collar: [
    [[0, 1.515, -0.087], NAPE, 0.004, 0, 'farmerA farmerA_b archivist_b archivist_c dallan lharMan lharMan_b lharWoman_b worker worker_b'],
    [[0, 1.515, -0.08], NAPE, 0.004, 0, 'kira lharWoman lharWoman_d nell councilB'],
    [[0, 1.515, -0.0748], NAPE, 0.004, 0, 'farmerA_c lharMan_c worker_c'],
    [[0, 1.515, -0.075], NAPE, 0.004, 0, 'p68Brannoc'],
    [[0, 1.515, -0.0645], NAPE, 0.004, 0, 'p68Edrin'],
    [[0, 1.515, -0.0975], NAPE, 0.004, 0, 'farmerA_d'],
    [[0, 1.515, -0.1005], NAPE, 0.004, 0, 'lharWoman_c'],
    [[0, 1.42, -0.1065], NAPE, 0.004, 0, 'farmerB farmerB_b weaver pippa magus bersimon bunnyKid1 bunnyKid2'],
    [[0, 1.42, -0.0916], NAPE, 0.004, 0, 'farmerB_c'],
    [[0, 1.42, -0.1125], NAPE, 0.004, 0, 'ilka_c'],
    [[0.1728, 1.945, 0.0425], TEMPLE, 0.005, 0, 'lharWoman_c'],
    [[0.1728, 1.5972, 0.0425], TEMPLE, 0.005, 0, 'desertkid_c'],
  ],
  baldino: [
    [[0.23203, 1.48444, 0.34446], BALDINO, 0.01, 0.002, 'baldino'],
    [[0.27185, 1.48444, 0.294], BALDINO, 0.02, 0, 'baldino'],
  ],
};
const BY = new Map();
for (const part of ['eyes', 'collar', 'baldino']) if (CHILDEYES[part]) for (const s of SPOTS[part]) for (const n of s[4].split(' ')) { if (!BY.has(n)) BY.set(n, []); BY.get(n).push(s); }

// One model, its other steps done. Returns a new one (the arrays it was given untouched), or the same if it is not in the list.
export function childEyes(P0, name, spots = BY.get(name)) {
  if (!spots || !P0?.pos) return P0;
  const t0 = performance.now(), P = { ...P0, pos: P0.pos.slice() }, p = P.pos, near = (a, b) => Math.abs(a - b) < 6e-5; let moved = 0;
  for (const [[x, y, z], [ox, oz], back, eye] of spots) {
    for (let i = 0; i < p.length; i += 3) {
      if (!near(p[i + 1], y) || !near(p[i + 2], z) || !near(Math.abs(p[i]), x)) continue;
      const f = P.aoMap?.get(p[i] + ',' + p[i + 1] + ',' + p[i + 2]);
      p[i] = Math.fround(p[i] - Math.sign(p[i]) * ox * back); p[i + 2] = Math.fround(p[i + 2] - oz * back); moved++;
      if (f !== undefined) P.aoMap.set(p[i] + ',' + p[i + 1] + ',' + p[i + 2], f);   // (its baked occlusion goes with it: one entry more, for a place no other corner has)
    }
    if (eye) P.eyes = P.eyes.map((e) => { const dx = Math.sign(e.pivot[0]) * ox * eye, dz = oz * eye; return { ...e, pos: e.pos.map((q, i) => (i % 3 === 0 ? q + dx : i % 3 === 2 ? q + dz : q)) }; });
  }
  CHILDEYES.stats[name] = moved; CHILDEYES.ms += performance.now() - t0;
  return moved ? P : P0;
}
