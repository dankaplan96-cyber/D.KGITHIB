// WORLD-SENSE (P229, the user 30.11: "there are also signs Twinsen walks through"): a sign's own collider. Most signs had
// one for their post only (a 0.1–0.2 m cylinder), while their boards and arrows reach 0.5–1.1 m out from it at his head's
// height: he walked into the board. Each board below his head (physics: a body 1.7 m tall) gets a thin box of its own:
// see-through for the camera (it never pulls the camera in or hides him), never stood on (block: it stops him from the
// ankle up, as the town's benches do), its `sign` mark read by tests/world-sense.mjs. Built once, with the sign; nothing
// runs per frame.
export const SIGN_HEAD = 1.75;   // (m over the ground: a board whose underside is higher clears his head)
// ?worldsense=old: as before (no sign colliders, the jukebox where it stood: tavern.js), for before/after pictures and counts
export const WS_OLD = typeof location !== 'undefined' && /[?&]worldsense=old\b/.test(location.search);

// a thin box over a board: centre (x, z), half length hw along the board, half depth hd, turned by rot (physics' box: its
// local x runs along (cos rot, −sin rot) — a group turned by ry about y has rot = ry), up to top (absolute y); extra.bottom:
// a board on a post starts a little under its own underside (physics stops him at a box whose bottom is under his 1.7 m),
// so the air under it is no invisible wall and the magic ball flies under it
export function signCol(add, x, z, hw, hd, rot, top, extra = {}) {
  if (WS_OLD) return null;
  return add({ type: 'box', x, z, hw, hd: Math.max(0.06, hd), rot, top, noStand: true, block: true, seeThrough: true, sign: true, ...extra });
}
// a post's arrow boards: each arm { a (its heading: it points toward (sin a, cos a)), from, len (m out from the post's
// middle), y0, y1 (its underside and top over the ground) }; turn: the whole post's turn about y (added to each heading);
// the arms over his head get nothing
export function armCols(add, x, z, gy, arms, turn = 0) {
  const out = [];
  for (const m of arms || []) {
    if (m.y0 >= SIGN_HEAD) continue;
    const a = m.a + turn, mid = (m.from ?? 0) + m.len / 2;
    out.push(signCol(add, x + Math.sin(a) * mid, z + Math.cos(a) * mid, m.len / 2, 0.06, a - Math.PI / 2, gy + m.y1, { bottom: gy + m.y0 - 0.05 }));
  }
  return out;
}
