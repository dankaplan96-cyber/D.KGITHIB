// WALLLINE-2312 (the owner, 23.12, two photos on Desert Island: "it's crooked and odd, it should sit against the wall and in
// line with it"; "here too"). The town's lattice stood on the original's own spots, whose town is turned 5 degrees from ours:
// each panel 0.2 m off the one before, like steps, 2 m behind the wall, with an older low wall drawn through it; the harbour
// basin's blue-topped parapet was pieces 0.1 m apart that never met at the corner. Now each is one straight run on its
// wall's line, joined, with a pillar at its corners and ends. ?wallline=old: as before
export const WALLLINE = typeof location === 'undefined' || !/[?&](wallline|deserttown2)=old\b/.test(location.search);
const PANEL = 2.12, PIL = 0.17;
// a run from pillar a to pillar b (along x or z): its panels share the length between them, [x, z, ry, scale]
function run([ax, az], [bx, bz], n) {
  const alongX = Math.abs(bx - ax) > Math.abs(bz - az), a = alongX ? ax : az, b = alongX ? bx : bz, s = Math.sign(b - a), L = Math.abs(b - a) - 2 * PIL, w = L / n, out = [];
  for (let i = 0; i < n; i++) { const m = a + s * (PIL + w * (i + 0.5)); out.push([alongX ? m : ax, alongX ? az : m, alongX ? 0 : Math.PI / 2, w / PANEL]); }
  return out;
}
// (the walls' lines: deserttown2.js WALLS town-n, town-ne and terrace-w; west of the gate the south quay's face, desertquay2112.js)
const NE = [-31.5, -47.5], GE = [-41.82, -47.5], GW = [-47.2, -47.4], W1 = [-51.78, -47.4], SE = [-31.5, -44.17], TN = [-51.5, -1.83], TS = [-51.5, 4.83];
export const LATTICE = { panels: [...run(NE, GE, 5), ...run(NE, SE, 2), ...run(GW, W1, 2), ...run(TN, TS, 3)], pillars: [NE, GE, SE, GW, W1, TN, TS] };
