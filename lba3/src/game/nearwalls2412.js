// NEARWALLS-2412 (with FACES-2412, row 529): a room is drawn as an open set, its two near walls (+x, +z) only a rim and no
// ceiling. A lens inside it, at a face, saw black over the rim. While a beat holds such a lens, the room has the two walls and
// a ceiling, of its own walls' materials; built the first time they are needed, shown only while the lens is inside the
// room, so the play camera's view never has them. Nothing solid in them. ?faces2412=old: none.
//   the room's builder (interiors.js RoomBuilder walls(), shell()) leaves R.nearSet = { x0, x1, z0, z1, H, run(k) } (its own frame)
import * as THREE from 'three';
import { Kit } from './props.js';

export function nearWalls(room) {
  const S = room?.nearSet; if (!S || room.outdoor || !room.group) return null;
  const put = (on) => { if (S.group && S.group.visible !== on) S.group.visible = on; };
  return {
    at(p) {
      const x = p.x - room.group.position.x, z = p.z - room.group.position.z, y = p.y - room.group.position.y;
      const on = x > S.x0 && x < S.x1 && z > S.z0 && z < S.z1 && y < S.H;
      if (on && !S.group) {
        const g = S.group = new THREE.Group(); g.name = 'nearWalls'; room.group.add(g);
        const k = new Kit(g); S.run(k); k.flush();
        g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
        g.updateMatrixWorld(true);
      }
      put(on);
    },
    off() { put(false); },
  };
}
