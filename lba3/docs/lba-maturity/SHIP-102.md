# SHIP-102: the spaceship, outside and inside (ORDER-102, P253)

- **The ask:** the new player: "man, the UFO is ugly"; the user: "the inside looks very bad too".
- **Branch** `local/order-102`. It carries ORDER-108's load fix, so the branch runs. Nothing is merged before the user
  approves.

## Outside (`tools/blender/shuttle_poly.py` → `assets/poly/esmershuttle.json`, `esmershuttle_fly.json`; `src/game/shuttle.js`)
**Before:** octagonal lathes in three colours, a black slab of a fin, plain cylinders for legs.
**Now, built in Blender**, LBA2's shuttle in spirit (red base, pale band, gold upper hull, blue glass, a fin, four legs):
- **The hull:** round and smooth (32 sides), its profile drawn: a rounded belly, a proud pale band, the gold rising to the
  canopy's collar.
- **Panel seams:** rings and eight meridians in a darker hex.
- **The cockpit:** the canopy's collar and four frame ribs over the glass; a sensor bar on the nose.
- **Landing gear:** strut, knee, piston, lower leg and a wide pad on each leg. Flying, only the folded struts show.
- **The hatch:** on +x, with a yellow-and-black sill and a short ladder to the ground.
- **The fin:** a swept red fin with a pale stripe.

**How it is drawn:**
- ONE static mesh in one material (vertex colours), its geometry shared by every shuttle. That covers the spaceport,
  travel, the films, the sky's traffic and the hangar.
- The canopy's glass, the running lights (one instanced draw instead of 8 meshes) and the glow under a flying one stay in
  code.
- **Triangles:** 4,792 landed, 3,860 flying.
- **Loading:** the model is fetched at load. A shuttle built before it arrives turns into the new one when it does.
- **The hangar's grounded shuttle** (ESMERBASE-202) is the new one, leaning a little where a leg gave. Its scavenged
  panel and the dim light under it are kept.

## Inside (`tools/blender/cabin_poly.py` → `assets/poly/shipcabin.json`; `src/game/shipcabin.js`)
**Before:** a square box under a saucer.
**Now ROUND, to fit the saucer:**
- a curved wall with a red skirting and a brass rail, oval windows in brass rims, and a domed ceiling to a ring of light;
- the cockpit's curved console with screens and two pilots' seats at the nose;
- a curved bench of red seats round the back, and two more on the right;
- the engine's well with its teal railing in the middle;
- the hatch on the right, as outside.

**Its light is worked into the colours** (warm from the ceiling and the sconces, cool off the screens and the engine):
ONE unlit mesh, 3,647 triangles. The window views and the engine's glass column stay in code.

**The film's contract is kept:**
- the seats, the windows, Twinsen's spot by the left front window;
- the passengers: a traveller asleep in the back, a woman looking out on the right, the Mosquibee steward;
- the two camera angles.

## Switch
`?shuttle102=old`: the old shuttle (everywhere) and the square cabin.

## Pictures
`captures/ship-102/before-after.jpg`: BEFORE | AFTER for:
- the landed shuttle, from two sides;
- a flying one;
- the cabin from the film's two angles and from the back.

Taken on the GTX 1050 in the game.
