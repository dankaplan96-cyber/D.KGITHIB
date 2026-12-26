// SOLID-2612 (registry row 560; Dan, 26.12: "collision for every object", and Twinsen sunk to the waist in the sand heap at
// the buried door on Desert Island). ?solid2612=old: the game before it.
export const SOLID2612 = typeof location === 'undefined' || !/[?&]solid2612=old\b/.test(location.search);

import { SOLIDS } from './solid2612data.js';
// The bodies of the standing things that had none (solid2612data.js), put in once their area is built: each stops him like
// a wall from his shin up (block), is never stood on and never hides him from the camera. Lifted off the ground they stand on.
export function addSolids2612(physics, ids) {
  const out = [];
  if (!SOLID2612) return out;
  for (const id of ids) for (const q of SOLIDS[id] || []) {
    const [t, x, z] = q, y0 = physics.terrain.heightAt(x, z), y = Number.isFinite(y0) && y0 > -40 ? y0 : physics.groundAt(x, z, 1.0);
    const g = physics.groundAt(x, z, y + 1.4), h = q[q.length - 1], body = { top: g + h, bottom: g - 1, block: true, seeThrough: true, solid2612: id };
    out.push(physics.add(t === 'c' ? { type: 'cyl', x, z, r: q[3], ...body } : { type: 'box', x, z, hw: q[3], hd: q[4], rot: -q[5], ...body }));
  }
  return out;
}
