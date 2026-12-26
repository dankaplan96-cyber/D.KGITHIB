// HAMA-POLISH-1 (docs/world-polish.md "Hamalayi"; docs/world-polish/HAMALAYI-AUDIT.he.md): the Hamalayi's world polish,
// chapters 6 and 7. Everything behind `HP1` elsewhere is on by default; `?hamapolish1=old` gives the build as it was.
// No flag, no save field: an old save loads either way.
// (This module imports nothing of the game's: the region builders and the story import it for its switch.)
export const HP1 = typeof location === 'undefined' || !/[?&]hamapolish1=old\b/.test(location.search);

// Kroptman's place at the monastery camp (region metres; npcs179world.js KROPT.camp was 47.8, -38.0: the hub between the
// crates, the fire and the sledge, a metre off the way from the crates to the sledge, so 15% of the camp's walking came
// within 2.2 m of him. Tam, round him by a corner of his way there, turned 9-10 degrees and back in 0.3 s:
// `CHAPTERS=6,7 feedback-guard` ch07 WALK, both builds). Now the camp's south side between the bench and the woodpile,
// 3 m from where anyone walked in 7 minutes of play, facing the fire and the gate.
export const HP1_KROPT_CAMP = { x: 53.3, z: -45.8, a: -0.52 };

// A save keeps x and z only: loaded, he is put on the highest floor there. A save made where a house or a block stands
// now (anything built since) put him on its roof, 7 m over Lhar's square (main.js applySave asks R.saneSpot; hamalayi.js).
// Then: the nearest open ground within 12 m on the same land (its height within 1.5 m of the land under the save), clear
// and not steep. Only a floor 3.5 m or more over the land moves him; a low deck (the bridge, a step, a shelf) is kept, a
// spot inside something is left to Game.unwedge (the same floor, 3 m), and `keep(x, z)` names the places a high floor is
// meant (the lift's platform: a save made on it at the top loads him on it, pass.js lift.snap).
// PH: the game's physics; H(x, z): the land's height in the region's own metres; ox, oz: the region's offset.
export function hp1SaneSpot(PH, H, at, ox, oz, keep = null) {
  if (!HP1 || !at || !Number.isFinite(at.x + at.z) || keep?.(at.x, at.z)) return null;
  const R0 = 0.45, land = (x, z) => H(x - ox, z - oz), t0 = land(at.x, at.z);
  if (!(PH.groundAt(at.x, at.z, t0 + 60) - t0 > 3.5)) return null;
  const open = (x, z) => { const t = land(x, z), g = PH.groundAt(x, z, t + 60); return Math.abs(t - t0) < 1.5 && Math.abs(g - t) < 0.3 && !PH.blockedAt(x, z, g, R0) && !PH.steepAt(x, z, g + 0.5); };
  for (let r = 0.75; r <= 12; r += 0.75) {
    const n = Math.max(8, Math.round(r * 8));
    for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2, x = at.x + Math.sin(q) * r, z = at.z + Math.cos(q) * r; if (open(x, z)) return { x, z, a: at.a }; }
  }
  return null;
}
