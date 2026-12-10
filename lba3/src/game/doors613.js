// DOORS-613 (docs/lba-maturity/DEADENDS-613.md, "Doors that say nothing"): a drawn door or sealed opening that had no
// prompt gets one and a single line. The builders mark the spot beside the code that draws the thing; the prompt and
// the line are story/prologue.js baseInteractables / 'shut' (text/world.js w_door_<id>). Data only: no collider, no
// geometry, no flag. Not R.shutDoors: dress139world.js, nature142world.js and islandlife.js seed their placements
// from that list. ?doors613=old: as before (nothing marked, nothing offered).
export const DOORS613 = typeof location === 'undefined' || !/[?&]doors613=old\b/.test(location.search);

// R: the room (or region) object; x, z: world coordinates of the door; y: the floor he stands on before it (omit in a
// one-level room); o.look: a sealed opening, not a door with a handle (prompt "Inspect", no rattle of a lock);
// o.r: its reach (1.6 m as R.shutDoors); o.key: the line's own key (else w_door_<id>), o.hero: Twinsen says it (else
// narration; DEADENDS67: Zeelich's five #29 doors, zeelich29.js)
export function quiet613(R, id, x, z, y, o = {}) {
  if (!DOORS613 || !R) return;
  (R.quiet613 ||= []).push({ id, x, z, ...(y != null ? { y } : {}), ...o });
}

// offered unless a live door or exit stands within 2.2 m (the story opened it: that one is the door now)
export function offer613(list, live, hero, consider, dist) {
  if (!DOORS613 || !list?.length) return;
  for (const q of list) {
    if (q.y != null && Math.abs(hero.pos.y - q.y) > 1.6) continue;
    if (live.some((e) => e.x != null && Math.hypot(e.x - q.x, e.z - q.z) < 2.2)) continue;
    consider(dist(q.x, q.z), q.r ?? 1.6, { kind: 'shut', id: q.id, label: q.look ? 'p_look' : 'p_door', look: !!q.look, ...(q.key ? { key: q.key } : {}), ...(q.hero ? { hero: true } : {}) });
  }
}
