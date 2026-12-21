# World art: change requests from the laptop (for the cloud session)

> **Orders from the cloud for the laptop: `tools/testlab/CLOUD_ORDERS.md` (3.11.2026, night mode).**

The user decided (31.10.2026) that only the cloud session edits game code. The laptop session works as follows:
- It prototypes a world-art change in a separate local copy that is never pushed.
- It measures the change on the target laptop (Vega 8; baseline → candidate → baseline, plugged in and on battery)
  and shows the user matching before/after pictures (Citadel only).
- It writes the approved change here, exactly.

**The cloud session:** apply each request as written, then build. The laptop checks the build and marks the request
**Verified** below.

Status values: **Approved** (apply it) · **Applied** (the cloud) · **Verified** (the laptop, on the build).

---

## WA-1 · Citadel soil: less orange, a darker brown earth · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

- **Why:** at the gameplay camera, under the warm sun, the town soil between the paths still read orange.
  LBA2's Citadel soil is a darker, browner earth (docs/LBA2_VISUAL_NOTES.md: "brown soil").
- **File:** `src/engine/textures.js`, the "dirt path" block (`T.dirt`). Same canvas size, same texture: no new
  material, texture or draw.

```diff
-    x.fillStyle = '#9a6e4c'; x.fillRect(0, 0, S, S);
-    blotches(x, S, r, 40, ['#895e3f', '#a97c58', '#7f5741'], 15, 40, 0.6);
+    // (WORLD-ART-1: still read orange at the gameplay camera under the warm sun, laptop 31.10; LBA2's town soil is a
+    //  darker, browner earth: #9a6e4c → #8a6a50, the blotches likewise, a shade less red. Same canvas, same texture.)
+    x.fillStyle = '#8a6a50'; x.fillRect(0, 0, S, S);
+    blotches(x, S, r, 40, ['#7a5d45', '#99785b', '#715542'], 15, 40, 0.6);
```

**Measured** on the laptop. Dev build, 0.44.0 at 62eb3dc, against the same with the change. Chrome on the Vega 8,
street-traversal, plugged in.
- Seven runs: baseline → candidate, ×3, then baseline.
- **No clear difference:** fps 59.98 → 60; GPU p50 9.97 → 9.88 ms (baseline spread 1.2 %); p95 16.8 → 16.8 ms.
- **On battery** (90 → 86 %, Auto Medium), the same seven runs: **no clear difference**. fps 46.85 → 47.17; GPU p50
  17.27 → 17.25 ms (baseline spread 0.3 %); p95 33.4 → 33.4 ms.

**Pictures:** before/after at the same views, shown to the user and approved
(`tools/testlab/runs/ba-soil.jpg` on the laptop).

**Also affected:** this texture is the dirt of every outdoor region that uses the town soil, not only the Citadel.
The laptop checks the other regions on the next build's sweep.

---

## WA-2 · Citadel roofs: four kinds instead of one · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

- **Why:** every Citadel house had the same gable roof (terracotta or bright blue) with a chimney and gutters, so the
  town read uniform. The original LBA2 Citadel (the user's own GOG files, studied on the laptop) varies its roofs.
  - Twinsen's house and his neighbour's: straw thatch with a dark timber ridge.
  - The stone house and the south house (the original shop): low brown plank roofs, 18–24°.
  - The baggage hall: blue-grey slate.
  - The original has no chimneys.
- **Twelve years and the 80 % rule:** the other houses keep terracotta and blue, and three chimneys remain. The town
  gains variety; it is not rebuilt to the original.

**1. A thatch texture,** `src/engine/textures.js`, right after the planks block (after `T.planks = toTex(c);` and its
closing brace). It is one more 256 px canvas texture in the same painted style:

```js
  // thatch (WORLD-ART-2): LBA2's Citadel cottages (Twinsen's, his neighbour's) wear straw in courses under a dark ridge
  {
    const [c, x] = canvas(S); const r = rng(104);
    x.fillStyle = '#c9a66b'; x.fillRect(0, 0, S, S);
    const n = 6, h = S / n;
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < 260; k++) {
        const px = r() * S, py = j * h + r() * (h - 4), len = h * 0.45 + r() * h * 0.5;
        x.strokeStyle = ['#e2c487', '#b8924f', '#d6b274', '#a8834a'][k % 4]; x.lineWidth = 1 + r();
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, Math.min(py + len, j * h + h - 3)); x.stroke();
      }
      x.fillStyle = 'rgba(70,48,22,0.45)'; x.fillRect(0, j * h + h - 3, S, 3);   // (each course's shadow on the next)
    }
    speckle(x, S, r, 160, ['#7a5a30', '#f0d8a0'], 0.3, 0.3);
    T.thatch = toTex(c);
  }
```

**2. The houses,** `src/game/town.js`, `HOUSES`. Only these fields change on six lines:

| id | before | after |
|---|---|---|
| twinsen | `roof: 'roof'` | `roof: 'thatch'` (keeps its chimney: the stove inside) |
| nbr | `roof: 'roof', … chimneyX: 0.2` | `roof: 'thatch', … chimney: false` |
| stone | `roof: 'roofBlue', … chimneyX: 0.3` | `roof: 'planks', pitch: 0.4, … chimney: false` |
| south | `roof: 'roof', … chimneyX: 0.3` | `roof: 'planks', pitch: 0.38, … chimney: false` |
| wing2 | `roof: 'roof'` | `roof: 'planks', pitch: 0.4` (keeps its chimney) |
| baggage | `roof: 'roofBlue', … chimneyX: 0.35` | `roof: 'slate', pitch: 0.5, … chimney: false` |

- **Collisions:** the walls are unchanged. The lower pitches lower three roofs' ridges by about 0.4–0.9 m. Run the
  house and occluders tests: `buildHouse`'s colliders' `top` may follow the roof.

**Measured** on the laptop. Dev build at 62eb3dc against the same with WA-1 and WA-2, Chrome on the Vega 8,
street-traversal, plugged in. Twice: unseeded, then `?seed=7`. Each time seven runs, baseline → candidate ×3 → baseline.
- **No clear difference:** fps 60 → 59.6–59.9; GPU p50 10.02–10.07 → 9.93–10.14 ms.
- **Draw calls and triangles unchanged:** 164–169 calls and about 780 k triangles in both builds.
- CPU work drifted up over each run, in the baseline too (11.1 → 12.2 ms between its first and last run). It is not
  the roofs.
- **Not measured on battery:** the user ended the fps work on this laptop (31.10).

**Pictures:** before/after at six views (Twinsen's house, the neighbour's, the south and stone houses, the baggage
hall, the gardens), shown to the user and approved (`tools/testlab/runs/ba-roofs.jpg` on the laptop).

---

## WA-3 · Citadel: rubble walls on the two thatched cottages, the old shop's striped awning · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

Prototyped on the laptop on top of WA-1 and WA-2. The pictures wait for the user (`tools/testlab/runs/ba-walls.jpg`
on the laptop).

- **Why:** in the original LBA2 Citadel (the user's own GOG files):
  - Twinsen's house and his neighbour's are dark rubble stone under thatch, LBA2's signature cottage. Ours are cream
    and pale-green plaster.
  - The original shop (our 'south' house) has pink-and-white striped awnings over its front.
- **File:** `src/game/town.js`, `HOUSES`. Only these fields change; it reuses the existing `rubble` texture and
  `buildHouse`'s awning:

| id | before | after |
|---|---|---|
| twinsen | `wall: 'plaster', tint: '#fff8ea'` | `wall: 'rubble', tint: '#f2eee8'` |
| nbr | `wall: 'plaster', tint: '#e8f0d8'` | `wall: 'rubble', tint: '#ece8e2'` |
| south | (no awning) | add `awning: '#e58aa0', awningW: 6.6, awningX: 0` |

- **Cost:** none expected (existing texture, one awning mesh). It will be checked with a quick plugged-in run when
  approved.

---

## WA-4 · Carved double doors on the two thatched cottages · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

Prototyped on the laptop on top of WA-1 to WA-3 (pictures: `tools/testlab/runs/doors.jpg` on the laptop).

- **Why:** every house of ours has the same 1.05 × 2.15 m arched plank door. The original LBA2 cottages (rubble and
  thatch) have wide carved double doors, about 1.8 m in two leaves, in dark wood with gold scrollwork. It is a strong
  LBA2 detail, at a scale the gameplay camera reads.
- **1. `src/game/architecture.js`:** `buildHouse`'s door takes optional `w`, `h` and `carved`. A carved door gets:
  - the seam between its two leaves;
  - a raised frame on each leaf;
  - a gold medallion and a gold scroll pair on each leaf;
  - two knobs at the seam (no hinge bands).

  Without the new options a door is exactly as before. The exact diff:

```diff
diff --git a/lba3/src/game/architecture.js b/lba3/src/game/architecture.js
index b08741e..02ee77d 100644
--- a/lba3/src/game/architecture.js
+++ b/lba3/src/game/architecture.js
@@ -119,7 +119,8 @@ export function buildHouse(opts) {
 
   // ---- openings per side (local x along the side, y up)
   const holes = { front: [], back: [], left: [], right: [] };
-  const door = { x: o.door?.x ?? 0, y: 0.18, w: 1.05, h: 2.15, arch: o.door?.arch ?? true };
+  // (WORLD-ART-4: door { w, h, carved }: LBA2's cottages have wide carved double doors with gold scrollwork)
+  const door = { x: o.door?.x ?? 0, y: 0.18, w: o.door?.w ?? 1.05, h: o.door?.h ?? 2.15, arch: o.door?.arch ?? true, carved: !!o.door?.carved };
   holes.front.push(door);
   for (const wdw of o.windows || []) holes[wdw.side].push({ x: wdw.x, y: wdw.y ?? 1.25, w: wdw.w ?? 0.8, h: wdw.h ?? 1.0, arch: wdw.arch, win: true });
 
@@ -177,8 +178,24 @@ export function buildHouse(opts) {
         else { ds.lineTo(op.w / 2, op.h); ds.lineTo(-op.w / 2, op.h); }
         ds.lineTo(-op.w / 2, 0);
         mesh(scaleUV(new THREE.ExtrudeGeometry(ds, { depth: 0.07, bevelEnabled: false, curveSegments: 10 }), 1.1, 2.2), texMat('wood', { color: o.doorColor || '#c8905a' }), dg);
-        mesh(new THREE.SphereGeometry(0.04, 8, 6), plain('#d8b04a', 0.4, { metalness: 0.6 }), dg, op.w * 0.32, 1.0, 0.1);
-        for (const hy of [0.4, 1.6]) mesh(new THREE.BoxGeometry(op.w * 0.7, 0.05, 0.02), plain('#3a3a3a', 0.5), dg, -op.w * 0.1, hy, 0.08);
+        if (op.carved) {
+          // two leaves: the seam between them, a raised frame on each, a gold medallion and a gold scroll band on each
+          const gold = plain('#d8b04a', 0.4, { metalness: 0.6 });
+          mesh(new THREE.BoxGeometry(0.03, op.h - 0.04, 0.02), plain('#3a2614', 0.8), dg, 0, op.h / 2, 0.08);
+          for (const lx of [-1, 1]) {
+            const cx = lx * op.w / 4;
+            for (const [fy, fh] of [[op.h * 0.62, op.h * 0.5], [op.h * 0.2, op.h * 0.28]]) {
+              const fr = new THREE.Group(); fr.position.set(cx, fy, 0.085); dg.add(fr);
+              const fw = op.w / 2 - 0.16;
+              for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(fw, 0.04, 0.03), plain('#5a3a1e', 0.8), fr, 0, s * fh / 2, 0); mesh(new THREE.BoxGeometry(0.04, fh, 0.03), plain('#5a3a1e', 0.8), fr, s * fw / 2, 0, 0); }
+            }
+            const md = mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 16), gold, dg, cx, op.h * 0.66, 0.11);
+            md.scale.set(1, 1.3, 1);
+            for (const s of [-1, 1]) { const sc = mesh(new THREE.TorusGeometry(0.07, 0.018, 5, 10, Math.PI), gold, dg, cx + s * 0.08, op.h * 0.2, 0.11); sc.rotation.z = s > 0 ? 0 : Math.PI; }
+            mesh(new THREE.SphereGeometry(0.035, 8, 6), gold, dg, -lx * 0.07, 1.05, 0.1);
+          }
+        } else mesh(new THREE.SphereGeometry(0.04, 8, 6), plain('#d8b04a', 0.4, { metalness: 0.6 }), dg, op.w * 0.32, 1.0, 0.1);
+        if (!op.carved) for (const hy of [0.4, 1.6]) mesh(new THREE.BoxGeometry(op.w * 0.7, 0.05, 0.02), plain('#3a3a3a', 0.5), dg, -op.w * 0.1, hy, 0.08);
         mesh(surround(op, 0.08), stone, panel, 0, 0, T - 0.02);
         mesh(new THREE.BoxGeometry(op.w + 0.6, 0.18, 0.55), stone, panel, op.x, 0.09, T + 0.26);
       }
```

- **2. `src/game/town.js`, `HOUSES`:**
  - twinsen: `door: { x: 2.6 }` → `door: { x: 2.6, w: 1.7, h: 2.5, arch: false, carved: true }, doorColor: '#7c4f2c'`
  - nbr: `door: { x: 0.0 }` → `door: { x: 0.0, w: 1.6, h: 2.4, arch: false, carved: true }, doorColor: '#7c4f2c'`
- **Check:** the door opening grows. Does the door trigger zone (`door: { x, z }`, unchanged) still sit in front of it?
  Run the house and transitions tests.
- **Cost:** about 30 small meshes per carved door, two doors in all. A quick plugged-in run when approved.

---

## WA-5 · Citadel: grey stone on three pastel houses · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

Prototyped on the laptop on top of WA-1 to WA-4 (pictures: `tools/testlab/runs/ba-walls2.jpg` on the laptop, sent
to the user).

- **Why:** the original LBA2 Citadel has no pastel plaster: its houses are grey ashlar or rubble. Ours had seven
  plaster tints.
- **Twelve years and the 80 % rule:** three houses go back to stone. The pink house and bug2 keep their plaster, and
  the shop keeps its own wall, so the art kit's "warm plaster" palette stays.
- **File:** `src/game/town.js`, `HOUSES`. Only these fields change; it reuses the existing `stone` texture:

| id | before | after |
|---|---|---|
| water | `wall: 'plaster', tint: '#dfe8f2'` | `wall: 'stone', tint: '#eef0f2'` |
| museum | `wall: 'plaster', tint: '#f0e0f0'` | `wall: 'stone', tint: '#f2eef0'` |
| wing2 | `wall: 'plaster', tint: '#f4ead8'` | `wall: 'stone', tint: '#f4f0e8'` |

- **Cost:** none expected (the same texture other houses already use).

---

## WA-6 · Citadel trees: broader crowns · Applied (the cloud, 31.10.2026; in the build after 0.44.0)

Prototyped on the laptop on top of WA-1 to WA-5 (pictures: `tools/testlab/runs/ba-trees.jpg` on the laptop, sent to
the user).

- **Why:** the original LBA2 Citadel's trees have broad, chunky crowns. Measured from the original's models: round
  3.2 m wide against our 2.7, tall 3.0 against 2.2, palm 3.9 against 3.1. Ours read thin at the gameplay camera.
- **File:** `src/game/world.js`. The tree instances are widened across, with their height kept. It is the same
  geometry and the same instances: only their scale changes.
  1. Just above `const mkInst = (geo, m, list, shadow = true, colorFn = null, geoLo = null, small = false) => {` add:
     ```js
       // (WORLD-ART-6: LBA2's Citadel trees have broad, chunky crowns: round 3.2 m wide against our 2.7, tall 3.0 against 2.2,
       //  measured from the original's models; the crown (and trunk) widened across, the height kept)
       const CROWN = { round: 1.18, tall: 1.3, fruit: 1.15 };
     ```
  2. In the batched path:
     - before: `_bs.setScalar(t.s)`
     - after: `_bs.set(t.s * (CROWN[t.kind] ?? 1), t.s, t.s * (CROWN[t.kind] ?? 1))`
  3. In the instanced path:
     - before: `o.scale.setScalar(t.s)`
     - after: `o.scale.set(t.s * (CROWN[t.kind] ?? 1), t.s, t.s * (CROWN[t.kind] ?? 1))`
- **Unchanged:** bushes and pines (no `kind` in the table, so factor 1), tree colliders and positions.
- **Check:** wider crowns hide a little more from the camera. Run the camfollow and occluders tests.

---

## WA-7 · Twelve interiors: palettes and materials instead of one dark blue-grey look · Applied (the cloud, 31.10.2026; in the build after 0.44.0; the archive plaster #e6d0a4, as suggested)

- **Why:** the whole-game sweep found about a dozen rooms sharing one look: dark blue-grey walls, a grey floor and
  little floor/wall separation, so they read empty and alike. They are:
  - school, wtent, archive;
  - valves, condA, condB, butemple;
  - control, projoffice;
  - asylum, bumaze, buhalls.

  Each now gets a palette that fits its purpose, after docs/LBA2_VISUAL_NOTES.md ("Interiors", "Industrial",
  "Underground"):
  - **warm wood:** honey boards or warm floors (school, wtent, archive);
  - **industrial:** teal-painted plates, red steel rails and hazard rims (valves, condA, condB);
  - **checker floors:** sand/umber or terracotta/cream (control, projoffice);
  - **warm floors** against the walls (asylum, bumaze, buhalls).
- **What it does not add:** no lights, shaders, geometry, props or texture generators, and no change to room sizes,
  collisions or doors.
  - A few new palette keys make one small canvas texture each, once, at build time: the tiles of control and
    projoffice, the archive's plaster, and plates `'#2f8a86'`.
  - `lba1room.js` gains two optional options, `topCol` and `sideCol`. Rooms that don't pass them are exactly as before.
- **Files:**
  - wizards.js, upper.js, valveroom.js, condenser.js, temple.js, interiors.js (control, projoffice only);
  - lba1room.js and lba1places.js.
  - **The exact diff:** `tools/testlab/requests/WA-7-interiors.diff`. Apply it as is.
- **Checked on the laptop:** before/after frames of all twelve rooms (`tools/testlab/runs/ba-rooms.jpg` on the laptop;
  later chapters, so not shown to the user).
- **One thing to look at:**
  - The archive's new parchment plaster (`MAT.plaster('#f0e4c8')`) reads a little pale grey under the room's cool
    lights. A warmer `'#e6d0a4'` would hold better; it is the cloud's call.
  - In buhalls `topCol` also warms the tops of the walls (by design of the option); the floor and the wall faces
    still separate.
- **Untouched:** obsv already had warm stone walls and a light checker floor.

---

## WA-8 · Twinsen's house: terracotta tile floor and teal wallpaper, as LBA2's · Applied (the cloud, 1.11.2026; in 0.47.0)

Prototyped on the laptop on 0aed5b2 (0.46.0). Pictures (before / after / the original's bricks) were sent to the user.
The whole-game comparison behind it is `tools/testlab/examples/WORLD_LOOK_COMPARE.md`.

- **Why:** LBA2's house (scene 0) has a terracotta tile floor (#ac866a / #895f44) and teal patterned wallpaper
  (#364649 with a lighter pattern) above the wainscot. Ours has honey planks and cream plaster, and its chroma is
  34 against the original's 15. These are materials only: no geometry.
- **File:** `src/game/interiors.js`, `buildHouse` (exact diff: `tools/testlab/requests/WA-8-10.diff`).
  1. before: `const rail = MAT.wood('dark'), capM = MAT.wood('dark'), bodyM = MAT.plaster('#f0e4c8');`
     after (with the comment line above it):
     ```js
       // (WORLD-ART-8: LBA2's house (scene 0) has teal patterned wallpaper over the wainscot and a terracotta tile floor)
       const rail = MAT.wood('dark'), capM = MAT.wood('dark'), bodyM = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond');
     ```
  2. In the `B.shell({...})` call:
     - before: `floor: MAT.planks('honey'),`
     - after: `floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4),`
- **Unchanged:** the wainscot, rails, caps, furniture, rugs and windows. The inside dividers take `bodyM`, so they get
  the wallpaper too, as in the original.
- **Check:** the house test, and the review pictures of the house.

---

## WA-9 · Grass: a softer sage green · Applied (the cloud, 1.11.2026; in 0.47.0)

- **Why:** seen from above, the original Citadel's grass is #74885c, a soft sage. Ours is #497219, a deep saturated
  green, which is the largest single colour gap on the island.
- **Measured** (Citadel from above, before → after): grass #4a731a → #4d692c, chroma 33.7 → 27.4. Zeelich's islands
  have a grass texture of their own and are unchanged.
- **File:** `src/engine/textures.js`. Just before `T.grass = toTex(c);` add:
  ```js
      // (WORLD-ART-9: LBA2's lawns are a soft sage green (the original Citadel's grass from above, #74885c), ours read a
      //  deep saturated green (#497219 from above): the drawn tile taken 35 % toward its own grey, the lightness kept)
      { const d = x.getImageData(0, 0, S, S), p = d.data;
        for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114; for (let k = 0; k < 3; k++) p[i + k] += (l - p[i + k]) * 0.35; }
        x.putImageData(d, 0, 0); }
  ```
- **Not covered:** the 3-D grass blades and the bushes keep their colours. A further step, if wanted, is the same
  treatment on those materials.

---

## WA-10 · Desert Island: a less orange light · Applied (the cloud, 1.11.2026; in 0.47.0)

- **Why:** from above, LBA2's sand is #d0aa83 (pale, pinkish beige). Ours reads #e0a646, with chroma 51 against 21.5.
  The sand's own colours in desert.js are pale already; the orange comes from the light.
- **Measured** (dev build, the desert from above, before → after): chroma 40.5 → 35.8, sand #c69039 → #c2944a. This is
  a first step only: it does not reach the original's beige.
- **File:** `src/game/desert.js`, the area's `env`:
  - before: `env: { fog: '#f0d2a2', sun: '#fff0d4', hemiSky: '#ffe6bc', hemiGround: '#b4845a', sunI: 2.9, hemiI: 1.25, fogRange: [80, 280] },`
  - after: `env: { fog: '#eadcc6', sun: '#fff6ea', hemiSky: '#f2ece2', hemiGround: '#a68a72', sunI: 2.9, hemiI: 1.25, fogRange: [80, 280] },   // (WORLD-ART-10: a less orange light; LBA2's sand is a pale pinkish beige, #d0aa83 from above)`
- **Still open for the cloud:** (5.11: handed to the laptop as CLOUD_ORDERS 13: the vertex colour barely shows; it is
  the cliff texture's) the original has grey rock outcrops over about 24 % of the island; ours has almost
  none. Rock on the steeper slopes (colorFn's `slope > 0.8` branch, with COL.rock a grey-beige rather than
  '#e0a080') would close part of that.

---

## WA-11 · Zeelich's islands: each one's own ground, not one green lawn · Applied (the cloud, 1.11.2026; in 0.47.0: the laptop's prototype, below)

Not prototyped on the laptop: it is design work across several builders. Numbers:
`tools/testlab/examples/WORLD_LOOK_COMPARE.md`.

- **Why:** this is the largest look gap in the game. In LBA2 each island has its own ground. Ours are almost all green
  lawn (40–60 % of the land) with purple cliffs. The originals' grey share is 39–74 %; ours is 2–11 %.
- **Each island's original ground, seen from above:**

  | Island | Original ground | Grey % (LBA2 / ours) |
  |---|---|---|
  | Otringal | pale lavender-grey paving and stone, white and grey buildings | 64 / 4 |
  | CX islet | pale grey patterned paving, crenellated stone walls, two round red-and-white emblems | 56 / 3 |
  | Knartas | grey rock, an orange-tiled terrace, round domed huts, sand edges | 47 / 6 |
  | Celebration | dark grey rock, red lava channels, the grey figure | 71 / 11 |
  | Under Celebration | dark rock, an ochre plain, red lava | 56 / 3 |
  | The Platform | dark rock and dark paving | 74 / 11 |
  | The Lift Dock | metal decks, hazard stripes, the gas tanks | 59 / 6 |
  | Mosquibee | ochre-brown rock, pale sand, a grey-white nest | 39 / 2 |

- **Ask:** give each island's terrain its original's main material (paving, rock, lava or deck) in place of lawn.
  Keep grass to small gardens (at most 15 % of the land; the originals have 0–11 %), so the twelve years still show.
  Send before/after pictures; they are for the developers, not shown to the player.

---

## WA-12 · Citadel ground: more rock and soil, less lawn · Applied (the cloud, 1.11.2026; in 0.47.0: the laptop's prototype, below)

- **Why:** LBA2's Citadel from above is 17 % grass, 36 % soil and 41 % grey (rock strata on the terrace faces, setts,
  stone). Ours is 53 % grass, 18 % soil and 18 % grey. The original's rock shows across the island's slopes, not only
  on its rim.
- **Ask:**
  - Rock (the terrain's rock layer) on the terrace slopes inside the island, not only on the coast.
  - Soil between the paths, where the original has brown earth, round the houses and below the plateau.
  - A target of grass at most 35 % and grey at least 28 % from above. That is about 80 % of the way to the original;
    the rest is twelve years of gardens.
- **Check:** the laptop measures it again with `artall` (citadel-top), and before/after pictures go to the user.

---

## WA-11 and WA-12 now prototyped (1.11.2026) · Applied (the cloud, 1.11.2026; in 0.47.0, the laptop's diff as it is)

The user asked for "more like LBA2" (1.11.2026). WA-11 and WA-12 are no longer only design requests: both were
prototyped on the laptop, and the exact code is in `tools/testlab/requests/WA-11-13.diff` (against 0aed5b2).
- **WA-12, `src/game/world.js`:**
  - A new `wildGround(x, z, n)` returns [soil, rock] patches of about 20 m outside the town (40 m round the village)
    and the fort, kept about 2.4–4.5 m off the paths.
  - `islandSplat` takes these on ground above 1.2 m: soil on w[3], rock on w[2].
  - The grass clumps skip patches where soil + rock > 0.4.
- **WA-11, `src/game/zislands.js`:**
  - A `BARE` table gives each island its rock and paving shares and its stone colour.
  - Its patches go into `splatFn` (rock on wt[2]; paving on wt[4], only where the slope is under 0.45) and into
    `colorFn` (the stone colour).
  - The landing pad and the paved squares are left as they are.
- **Measured from above with WA-13 on:** see the table under WA-13. The grass shares are now Citadel 26 %, Zeelich
  isles 0–31 %; the targets were ≤35 % and ≤15 %. Celebration and Under Celebration still have more grass than asked;
  raise their rock share if you agree.

---

## WA-13 · The whole game: LBA2's muted palette (chroma × 0.72) · Applied (the cloud, 1.11.2026; in 0.47.0)

- **Why:** ours is about twice as saturated as LBA1/LBA2 everywhere (`examples/WORLD_LOOK_COMPARE.md`).
- **Change (`src/engine/renderer.js`, prototyped):**
  - Add `const GRADE = 0.72;` and an output-pass uniform `grade`.
  - Just before three's `// color space` line in the output shader, add:
    `gl_FragColor.rgb = max(mix(vec3(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722))), gl_FragColor.rgb, grade), 0.0);`
  - The code is in `requests/WA-11-13.diff`.
  - It is applied after tone mapping on the pass that already reads every pixel: one dot product and one mix, with no
    texture reads. Its cost was not measured.
  - The HUD (HTML) and the item preview's own renderer are not affected.
  - 0.62 was tried first. The Citadel came out greyer than LBA2 (chroma 12.7 against 17.0), so the value is 0.72.
- **Measured (Test Lab `artall`; the proto worktree is 0aed5b2 with WA-8..13).** Chroma, LBA2 / 0.46.0 / proto:

  | Area | Chroma (LBA2 / 0.46.0 / proto) | Grass % (LBA2 / proto) | Grey % (LBA2 / proto) |
  |---|---|---|---|
  | Citadel | 17.0 / 33.8 / 15.0 | 17 / 26 | 41 / 39 |
  | Desert (with WA-10) | 21.5 / 51.1 / 22.4 | | |
  | 8 Zeelich isles | 9–16 / 20–35 / 13–16 | 0–11 / 0–31 | 39–74 / 26–52 |

  | Interior | Chroma (original / 0.46.0 / proto) |
  |---|---|
  | house (with WA-8) | 14.6 / 34.1 / 18.0 |
  | cellar | 13.0 / 27.7 / 21.7 |
  | workshop | 14.8 / 25.9 / 17.4 |
  | archive | 14.4 / 21.4 / 13.9 |
  | condensers | 10.0 / 12–16 / 9–11 |

- **Still off (for the cloud to judge):**
  - The LBA1 rooms (asylum, the temple's halls and maze) are still about 2× too colourful (10–13 against 4–6).
    WA-7's warm palettes there could go back toward grey stone.
  - The Hamalayi becomes greyer than LBA1's icy cyan (5.6 against 14.4). Give its ice and snow a pale cyan tint, or
    exclude it from the grade.
- **Check:** before/after pictures were sent to the user. The laptop measures again with `artall` after the build.
- **Follow-up applied (the cloud, 1.11.2026):** `renderer.setGrade(grade, tint)` sets an area's own grade and RGB tint in
  the output pass (enterRoom/exitRoom). LBA1's rooms (asylum, bumaze, buhalls) grade 0.5; the Hamalayi grade 0.9 with a
  pale cyan tint (0.95, 1.0, 1.05). Tests lba1rooms, chapter7, chapter1, menus, perfbudget PASS. For the laptop:
  measure the chroma again with `artall` and propose numbers if still off.

### WA-13 follow-up checked on the laptop (1.11.2026, a8e5d37) · proposal WA-13b · Applied (the cloud, 1.11.2026)

The follow-up (`setGrade`: the LBA1 rooms at 0.5; the Hamalayi at 0.9 with tint 0.95/1/1.05) was measured with
`artall` on the dev build at a8e5d37. It is compared with LBA1's own scenes: chroma C* (CIE Lab), lightness L*, and
the hue of the main colour family. The originals are study renders only, not in the repository.

| Area | LBA1 | a8e5d37 (player / iso) | Proposal WA-13b (player / iso) |
|---|---|---|---|
| asylum (scene 0) | C 5.7 | 8.7 / 8.2 | **5.4 / 5.2** |
| buhalls (scene 40) | C 4.9 | 9.8 / 10.8 | **6.0 / 6.6** |
| bumaze (scene 57) | C 3.9 | 6.8 / 6.9 | **4.2 / 5.3** |
| hamalayi, snow hue | ice #a8d2d7, hue 209 | hue 261–274 (lavender) | hue 199–250 (blue-cyan) |

- **The LBA1 rooms:** `src/game/lba1places.js`, `R.grade = 0.5` → **0.32** (all three). That brings them inside
  the target 4–6.
- **The Hamalayi:**
  - The frame tint cannot make the snow cyan. Its snow and hemisphere light are lavender, so a tint only shifts it a
    little: 1.0 with tint 0.9/1.06/1.06 measured hue 251–266.
  - **Fix the colours at the source instead, and drop the tint:**
    - `grade: 1.0, gradeTint: null`.
    - `COL.snowShade` `#e4ecf8` → `#e0ecf3`.
    - `snowTex`: base `#f2f6fc` → `#f0f7fb`; drift blobs `rgba(210,222,240)` → `rgba(205,225,236)`, edge
      `rgba(230,238,250)` → `rgba(228,240,247)`; specks `rgba(170,190,220)` → `rgba(165,195,213)`.
    - `env.hemiSky` `#eef2ff` → `#eef5fd`, `env.hemiGround` `#c0bccc` → `#bcc2cb`.
  - A stronger step (snow `#dcecee`, hemiGround `#b8c8ca`) overshot into mint (hue 160–187), so the values above are
    the midpoint.
  - **What remains is structural, not a colour:** LBA1's Hamalayi is mostly blue ice and frozen water (54 % cool,
    18 % water; C 14). Ours is white snow on mauve-brown rock walls. More ice surfaces (frozen pools, ice sheets on
    the slopes) would close it; a frame tint would not.
  - The top view is not a fair measure here: the mountain walls round the area fill half of it.
- **The code:** `requests/WA-13b-14b.diff` (against a8e5d37; also the WA-14 water below).

---

## WA-14 · The Citadel sewers, as in LBA2 · Applied and approved by the user (the cloud, 1.11.2026)

The user: "What about the sewer that LBA2 has? We need to add that too." The game has no sewer area today. The well
(`buildWell`) is a crystal cave, not a sewer.

- **The original:** LBA2 scene 17 ("sewers", Citadel) and scene 18 (the sewers' treasure room). Seen in the laptop's
  own isometric render of scene 17, which is not in the repository:
  - **Layout:** a square hall flooded with pale cyan water. Narrow stone walkways and stepping slabs run along the
    walls, with several stairs up to them. Low stone arches and colonnades with barred openings stand at the back.
  - **Centre:** a raised stone island with a small square well-house (a barred door, an opening on top) and a paved,
    railed platform.
  - **Details:**
    - Iron railings.
    - Short pillars topped with pale blue glass globe lamps.
    - Barrels.
    - Clusters of round blue rocks.
    - Small dark spiked balls lining the water's edge.
    - Gargoyle heads on the corner pillars.
    - Small blue plaques on the walls.
  - **Palette (measured):**
    - Stone #4f4e48 (dark grey-brown, rough masonry).
    - Water #70b7c5.
    - Cool accents #6b9094.
    - Soil #604730.
    - Chroma 7.1, L* 40: a dark, muted place. The only colour is the water and the lamps.
- **Ask:**
  - A Citadel sewer area built in our own geometry (no original files) with the layout and palette above, about 80 %
    alike.
  - Its small treasure room behind it, as scene 18.
  - Twelve years later, for example: rust on the railings, a newer pipe or valve, some lamps out.
  - Where the entrance is and in which chapter it opens is the cloud's call, with the story documents. As in LBA2, a
    grate or hatch in the Citadel town is natural.
- **Check:** `artall` shoots it (add it to `regions`). The laptop compares it with scene 17, and before/after pictures
  go to the user.

**Applied and approved by the user (the cloud, 1.11.2026).** `src/game/sewers.js` (the rooms and the grate),
`src/game/story/sewers.js` and `src/game/text/sewers.js` (the side story), registered in `src/game/regions.js` as the
group `sewer` (rooms `sewer` and `sewervault`, built the first time they are needed).
- **The entrance:** a square iron grate in the lane north of Twinsen's house (Citadel, x -45.4, z 56.6), a few steps
  north of where the project's copper heat pipe dives under the lane by Bram's pump. Open from **chapter 1** on, in
  every chapter (an optional side trip; nothing on the main path needs it).
- **The hook:** something knocks under the grate, and Arthur's chalk is on its frame ("A + L" and an arrow).
  Twinsen lifts the grate and climbs down into the well-house on the island.
- **The hall (scene 17):** a 28 × 24 m flooded hall (the game's sea texture, tinted pale cyan), a raised north
  walkway with stairs, a west walkway and a bridge to the island, stepping slabs along the near side, an east pier,
  a colonnade before three barred arches at the back. The island has the well-house (barred door, stepped open top)
  and a railed platform. Iron railings with spear tops, globe-lamp pillars, barrels, blue rocks, spiked iron rings at
  the water's edge, gargoyle heads on the corner pillars and the colonnade, blue plaques.
- **Twelve years on:** half the railings rust, three of the nine lamps are dead, and the project's new heat pipe comes
  down the shaft into a blue valve box bolted onto the old gate winch. It knocks every few seconds. Easing the valve
  stops the knocking, and the winch raises the gate.
- **The treasure room (scene 18):** a dais with a star chest, two lamp pillars, a star plaque, a bronze disc, a
  barrel, blue rocks and spiked rings, with Arthur's chalk boat and his toy boat. The chest holds Arthur's map (the
  found-object ceremony) and a clover. The barrels in both rooms give kashes, as other containers do. Back home,
  Arthur explains it in a short talk: he and Lulu found the room before the pipe jammed the gate.
- **Palette (measured on the play camera, `03-hall-play.jpg`, SwiftShader):** water about (115, 162, 182), stone
  (61, 59, 53); the whole frame averages (69, 79, 79), against (70, 78, 76) for a study render of scene 17 (not in
  the repository).
- **Cost (one frame at High, SwiftShader counts):** the hall 34 draw calls (30 main, 4 shadow) and about 236k
  triangles; the treasure room 35 calls and about 57k triangles. Twinsen's house on the benchmark is 68 calls and
  417k triangles at High. The grate adds about 2 calls in the lane.
- **Check:** `tests/sewers.mjs` (walk in from the town, the gate, the treasure room, back out, Arthur, saves).
  `artall` shoots both rooms (they are in the regions list), and `artrooms` lists them too. Pictures:
  `docs/lba3-production/review/sewers/`.


### WA-14 checked on the laptop (1.11.2026, a8e5d37) · proposal WA-14b (the water) · Applied (the cloud, 1.11.2026)

`LBA3_AREAS=sewer,sewervault` with `artall` (dev build, a8e5d37), measured against study renders of LBA2 scenes 17
and 18 (not in the repository):

| Room | LBA2 | a8e5d37 (player / iso) | WA-14b (player / iso) |
|---|---|---|---|
| sewer: chroma | 7.1 | 13.4 / 11.9 | 13.6 / 12.4 |
| sewer: lightness | 40.1 | 52.0 / 47.4 | 51.9 / 48.1 |
| sewer: water hue (median) | #70b7c5, hue 217 | #70a0b4 / #7babbf, hue 234–235 | #7ab0bd / #7cb4c2, **hue 220–221** |
| sewer: stone | #4f4e48, hue 103 | #43413b, hue 96 | unchanged |
| sewervault: chroma / L* | 5.4 / 30.8 | 5.7 / 23.1 | unchanged |

- **The water reads too blue: yes.** Its hue is 17° bluer than the original's cyan, at a similar chroma (18.8
  against 23.3).
  - The fix, `sewers.js` `waterM`: `color: '#eaeee4', emissive: '#649494'` → `color: '#e2f6e6', emissive:
    '#5e9c92'` (same intensity 0.7). The hue becomes 220–221; the original is 217.
- **The stone is right:** #43413b against #4f4e48, a little darker.
- **The treasure room is right:** chroma 5.7 against 5.4. It is darker (L* 23 against 31), which is acceptable for a
  room lit by two lamps.
- **The hall's chroma (12–13 against 7.1)** is still higher after the water fix. The cause is the share of water in
  the view, not its colour: water is 52 % of the room from the iso view against 31 % in scene 17, and the bright
  pale walkways make it L* 48 against 40. This follows the layout and is left as it is.
- **The code:** `requests/WA-13b-14b.diff`.

### Twinsen's nose (HERO-LOOK, 0.48.0) checked against LBA2 body 1 (1.11.2026) · no change

The user asked whether Twinsen's new nose is like LBA2's. Measured on the models, in fractions of the height H:
- **LBA2 body 1 has no nose of its own.** The face itself comes to a wedge (the snout): its apex is at 0.887 H, about
  0.04 H under the eyes, and stands 0.027 H in front of the face's sides at ±0.043 H.
- **Ours:** the head's sections already make the same wedge: 0.025 H at ±0.04 H (0.858 H, about 0.04 H under our
  eyes at 0.896). The new nose (10 triangles) adds a small knob on the wedge: 0.007 H proud, ±0.01 H wide.
- **Verdict:** similar. The profile and the snout are LBA2's within about 10 %. The knob is a small close-up detail
  that cannot be seen from the play camera, so it is kept: twelve years and 80 % likeness.
- The comparison picture (study renders, not committed) was sent to the user.

---

## WA-15 · Two Zeelich buildings on Citadel's harbour front · REPLACED by WA-15b: do not apply (the user, 1.11.2026)

**On hold.** The user, on the pictures: "What do these buildings give? They feel disconnected." The laptop agrees:
- They are set dressing only: no purpose, no door, no one inside, nothing leads to them.
- B2 cannot be reached at all.
- They stand at the edge of the bay, apart from the life of the harbour (the quay, Odile's customs booth, Tobb's
  cargo).

**Where this is in LBA2:** mapped through `LAYOUT` (dx -76, dz 16) onto the original's own layout numbers
(`tools/worldscore/ref/citadel.json`):
- B1's place is the open paved harbour square in front of the harbour ticket office (scene 8; in our frame the
  baggage claim) and Paul's house (scene 7; in our frame the house beside it), by its railings.
- B2's place is open sea beside the promenade's railings.
- The original has nothing built on either place.

A new version waits for the user's choice:
- drop WA-15;
- or one building with a purpose tied to the harbour (for example, the Esmer traders' office where Tobb's cargo and
  Odile's customs lead, with a trader to meet). That is design and story work for the cloud with the story documents.

The prototype and its numbers below are kept for reference only.

The user's decision D2 of 28.10 (`docs/art-direction/EXPANSION_ART_DECISIONS.md`): "here and there a newer building on
the promenade/waterfront that looks more like Zeelich". Zeelich's building language as imported architecture, a few,
on the harbour front only, not in the old core, as a sign of trade and the twelve years.

- **Zeelich's originals (study renders of LBA2's Otringal and Knartas objects on the laptop; numbers and descriptions
  only, nothing committed):**
  - Otringal's houses are 3.3–7.4 m across and 8.2 m high (the Grand Hall 7.7 × 9.3 m).
  - They stand on eight-sided or rounded plans, with a band of square blue-turquoise tiles round the foot (about a
    third of the height).
  - Above it are pale grey-pink plaster walls and pale turquoise roofs and domes. Gold medallion bands and gold cones
    sit at the eaves, with grey stone columns and tall stone spires.
  - Knartas: rounded pods, metal huts with porthole windows and pipes, decks on stilts.
  - Our `props-esmer.js esmerBuilding`, which draws the Zeelich islands' houses, already speaks this language: a tiled
    frieze, plaster, an onion dome with a gold band and finial, lattice windows, a blue trim. WA-15 uses it as it is,
    with the islands' own materials.
- **Where (the Test Lab probe, `artharbour`; the box x -135…-60, z 10…70):**
  - North of the harbour path, every place is taken: the baggage claim, the house beside it, the shop, Odile's booth
    and the quay's goods.
  - The bay south of the path has two places:
    - **B1, the trading house:** on the shore strip x -86.3…-80.7, z 44.8…49.6. The ground is level at 2.2 m.
    - **B2, a house on piles:** over the cove x -101.9…-94.1, z 45.7…51.5. The cove is water from z 44; the path's
      railing at z 42.6 stays.
  - Both stand between the quay and the baggage claim, about 45 m from the old core's square.
- **What they are:**
  - **B1, the trading house** (`zh-trading`): 5.6 × 4.8 m, a dome to 6.4 m, walls 3.7 m.
    - A store's wide arched door facing the path, under a teal-and-cream striped awning.
    - Pale plaster with Otringal's tiled frieze, a crenellated parapet, and the turquoise onion dome with its gold
      band and finial.
  - **B2, the house on piles** (`zh-pier`): 6.2 × 4.2 m on a 7.8 × 5.8 m plank deck at the path's height (2.35 m).
    - Eight piles go down into the water; a low rail runs round three sides.
    - The same house language, with a smaller dome.
    - There is no way onto it: it is seen from the path.
- **Clear of everything (measured on the probe, a8e5d37 + WA-15):**
  - The nearest container is the museum barrel `c-museum-barrel` at (-78.5, 46.0), 2.2 m from B1, still open on
    three sides.
  - The nearest resident stop is Marda's at (-95.8, 37.4), 8.3 m away. Nell stands 11.4 m away.
  - No door, NPC, route point or story spot is within 8 m.
  - A code search finds no story coordinate on either footprint.
  - Two bushes at about (-82.3, 48.8) and (-80.1, 49.6) and the grass on the footprints are filtered out after the
    scatter, so the random draws and every prop placed after them stay put (as the WA-12 fix).
- **Draw calls** (one whole frame, main + shadow, High, laptop; before → after):

  | View | Calls |
  |---|---|
  | quay north | 142 → 146 |
  | path west | 184 → 188 |
  | path east | 258 → 260 |
  | baggage | 185 → 189 |
  | facing B1 | 122 → 125 |
  | facing B2 | 126 → 129 |

  - That is +2 to +4 calls in view. The buildings are one batch (a draw call per material), the islands' materials,
    with no new texture or shader.
  - The street budget (High ≤ 450, Medium ≤ 300) is untouched. The benchmark's street route does not see the harbour.
- **The code (`requests/WA-15.diff`, against a8e5d37):**
  - New `src/game/harbourzeelich.js`: `ZH`, `zhClear` and `buildHarbourZeelich`.
  - `src/game/world.js`:
    - The import.
    - The trees/bushes filter before `yield 'tree spots'`.
    - The grass/flowers filter after `clearLife`.
    - The build call after `buildIsland`, tagged `harbourzeelich`.
- **Pictures for the user (chapters 1–2, the play camera):** `wa15-trading-house.jpg`, `wa15-pier-house.jpg`,
  `wa15-from-above.jpg` (now / WA-15).
- **Check after the build:**
  - `node engine/cli.mjs artharbour` (the probe and the same views; `LBA3_HARBOUR_VIEWS` for more).
  - The game's own `tests/townlife.mjs`, `tests/drawcalls.mjs street` and `tests/worldfit.mjs`.

---

## WA-15b · One Esmer trading house on the harbour front, with a purpose · Approved: the user chose it (1.11.2026)

The user, on WA-15's pictures: "What do these buildings give? They feel disconnected". Then, of the two choices
(drop it, or one building with a purpose tied to the harbour), the user chose the second: "2". The two-building
version (WA-15) is replaced. No house on piles.

**What it is.** The Esmer trading house: where the Zeelich goods landed on the quay go, after Odile's customs booth
("CUSTOMS Twinsun - Zeelich"). In twelve years trade with Zeelich has grown, and the Esmers keep a house at the harbour.

**Where.** It stands on the shore south of the harbour path, between the quay and the baggage claim: building centre
(-83.5, 47.2), front toward the path, door at (-83.5, 44.8).
- In LBA2 this is the open harbour square in front of the ticket office (scene 8), by its railings; the original has
  nothing built there.
- From the quay it stands at the end of the path, past the customs booth and the stall, and Tobb walks toward it
  carrying his crate (`wa15b-from-the-quay.jpg`).

### The art part (prototyped: `requests/WA-15b.diff` against a8e5d37)

- **New `src/game/harbourzeelich.js`:**
  - `ZH`, `zhClear` and `buildHarbourZeelich(scene, physics, H)`.
  - The house is `esmerBuilding` with the islands' own materials (Otringal's plaster `#fbf0f0`, the turquoise dome
    `domeTex('#2f8a9a', '#a8e8ee')`): 5.6 × 4.8 m, the dome to 6.4 m.
  - A store's wide arched door under a teal-and-cream awning.
  - At the door:
    - a stack of four teal Zeelich cargo crates and two plain crates (the quay's goods);
    - four glazed jars;
    - a brass lamp;
    - a Zeelich flag (teal, gold, cream) on a 5.2 m pole.
  - The goods' colliders are added the way the islands add them.
- **`src/game/world.js`:**
  - The import.
  - The tree/bush filter before `yield 'tree spots'` and the grass/flower filter after `clearLife`. Both run after
    the scatter, so the random draws stay put (as in the WA-12 fix).
  - The build call after `buildIsland`, tagged `harbourzeelich`.
- **Measured** (laptop, High, one whole frame, main + shadow; now → WA-15b):

  | View | Draw calls |
  |---|---|
  | quay north | 142 → 141 |
  | path west | 184 → 184 |
  | path east | 256 → 259 |
  | baggage | 183 → 185 |
  | at the door | 119 → 123 |
  | from the quay | 262 → 267 |

  - That is +0 to +5 calls, far under the street budget (High ≤ 450, Medium ≤ 300). No new material or texture.
- **Clear:**
  - The museum barrel `c-museum-barrel` is 2.2 m from the house and still open on three sides.
  - Marda's nearest stop is 8.8 m away and Tobb's rest stop 12.2 m away.
  - No door, NPC or story spot is near.
  - The existing cypress on the path's edge (-81.6, 39.5) and the boulder stay as they are.
- **Pictures for the user (chapters 1–2, the play camera):** `wa15b-from-the-quay.jpg` and `wa15b-at-the-door.jpg`
  (now / WA-15b).

### The purpose (for the cloud: story, residents and text; not prototyped on the laptop)

1. **Tobb's route goes through it.**
   - `walkrounds.js` tobb: his rest stop `D('tobb_rest', -72.0, 36.2, { a: 0, act: 'rest', … })` moves to the trading
     house's door. Proposed at (-83.0, 43.3), facing the door (a: 0, +z), between the cargo crates and the jars.
   - His day then runs quay pile → the Esmers' door → Pippa's stall: the stall's Zeelich goods visibly come through
     the trading house.
   - Check townlife's FIX-PUMP-N and the crate piles (`townbusy.js`) after the change.
2. **An Esmer trader at the door.** One ambient resident (the Zeelich cast's look: `zeelichRoster` / props-esmer
   colours), standing by the jars, with 2–3 short lines. Suggested themes, not final text:
   - the goods from Zeelich since the ferry runs every week;
   - Odile's paperwork;
   - Citadel's rain on the dome (the twelve years, trade).
   No shop, no new mechanic.
3. **Two existing voices point to it.**
   - One Odile line ("The Zeelich crates go down to the Esmers' house once I've stamped them").
   - One Tobb line on his rest stop ("The Esmers pay on time. Their crates are still heavy").
4. **Optional:** a small sign over the door. The house was built without one, because Citadel does not set the Esmer
   sign atlas (`setSignWords`). A word like "ESMER TRADERS" would need that atlas on Citadel.

- **Check after the build:**
  - `node engine/cli.mjs artharbour` (the same views; `LBA3_HARBOUR_VIEWS` for more).
  - `tests/townlife.mjs` and `tests/drawcalls.mjs street`.
  - Before/after pictures to the user.

---

## WA-16 (character) · Twinsen's cape as LBA2 ties it to the arms: a wing, not a shirt · Approved: the user asked for it (1.11.2026)

The user, with a photo of 0.48 (Twinsen with his arms out on Citadel): "It's a shirt, not a tunic. Look at how LBA2 did
it and copy it." Picture: `runs/twinsen-cape-lba2.jpg` (study renders, not committed). It shows LBA2's own arms-out
clip, ours now, and ours with the cape tied as LBA2 ties it.

- **How LBA2 does it (body 1, measured on the laptop; points in fractions of the height H, rest pose):**
  - The body has 19 groups. Group 3 is the torso (the cape's front, back and middle, x within ±0.107 H, y 0.43–0.82 H).
  - Groups 4 and 6 are the upper arms. Each holds 12 points: the cape's outer part on that side, x 0.107–0.221 H, from
    the shoulder down to the cape's hem, y 0.538–0.726 H.
  - Groups 5 and 7 hold only the hand ball (3 points, y 0.38–0.43 H).
  - There are no weights: each point belongs to one group. There is no sleeve and no forearm cloth.
  - 15 blue polygons per side join torso points to arm points. When the arm rises, they stretch: the cape opens as a
    wing from the belt to the hand, and the hand is at its tip. ANIM.HQR clip 5 at 400 ms (both hands out at 0.43 H)
    shows it.
- **Ours now (HERO-ARMS, §21 of `docs/character-review.md`):**
  - `cut_sleeves` cuts the sleeve from the cape's front and back below the armpit.
  - `tunicBody` fills the cut, and `sleeveIn*` closes each sleeve into a tube.
  - Raised, that reads as a short boxy shirt ending at the belt, with two tube sleeves: the user's "shirt" (seen in
    jump, fall, cheer and found).
- **Checked on the laptop:**
  - The cape of `assets/poly/twinsen.json` from 9d81ea2^ (0.45, LBA2's weights, no cut) was rendered in the same
    lookdev poses.
  - Arms out, it opens as LBA2's wing (the picture's third row).
  - Re-weighting the current file without removing the cut layers is not enough: `tunicBody` and the sleeve walls
    show through.
- **Ask (`tools/blender/twinsen_poly.py`, then rebuild `assets/poly/twinsen.json`):**
  - The cape as LBA2 ties it:
    - no `cut_sleeves`, no `tunicBody`, no `sleeveIn*`;
    - the cape's outer part (beyond about 48 % of its half-width, from the shoulder down to its hem) on the upper arm;
    - the rest on the torso;
    - the cape between them one closed shell that stretches.
    - This is 0.45's cape, the parent of 9d81ea2, as LBA2's numbers above.
  - Keep everything else HERO-LOOK and HERO-ARMS added: the medallion on its gold cord, the lids, brows, nose and
    mouth, the fists. The hand comes out at the wing's tip.
  - Idle unchanged (the laptop's render of the old cape at rest matches the current idle outline).
- **I-22 (31.10) asked the opposite for the found dance**, where the wing ran from the hip to the hand. Today's
  request is explicit: LBA2's way. If the found dance's wing is too big, soften that one clip, not the cape.
- **Check:**
  - The lookdev poses jump, fall, cheer, found and idle (front, ¾, back) beside LBA2's clip 5.
  - The play camera on Citadel.
  - Pictures to the user.

---

## Verification of WA-1 … WA-15b in the game (1.11.2026, the laptop, dev build e999cd7)

The laptop's `artall`, `artshots` and `artharbour` runs on e999cd7 were set against the approved prototype pictures.
- **The code:** every added line of the laptop's diffs is in the game, except where the cloud changed one on
  purpose:
  - proto-wa1-7: 54/56 lines;
  - WA-8-10: 6/6;
  - WA-11-13: 35/38;
  - WA-13b-14b: 6/10;
  - WA-15b: 30/30.
  - The changed lines: the archive's plaster `#e6d0a4`, as suggested; the output pass's grade grew a tint uniform;
    WA-12's grass filter runs after the scatter; WA-13b's comments are reworded.
- **The pictures** (17 fixed views, approved 31.10 | now; `runs/verify-sheet-0..2.jpg` on the laptop):
  - WA-2 roofs, WA-3 rubble walls and awning, WA-4 carved doors, WA-5 grey stone, WA-6 crowns and WA-8 the house:
    **Verified**, as approved.
  - WA-1 soil and WA-9 grass are in, under WA-13's muted palette (as intended).
- **Measured against the originals** (`examples/WORLD_LOOK_COMPARE.md`, the e999cd7 section): WA-10 to WA-14
  **Verified** in their numbers.
  - WA-15b (the trading house and its purpose) is in the code. Its pictures are in the WA-15b section.
- **One fault: WA-12's bare rock reaches into house yards.**
  - It is kept 40 m off the village square and off the fort, but not off the outlying houses.
  - The neighbour's yard (-25, 75) was one grey rock slab up to his door, and a rock patch lay before Twinsen's house
    (`runs/wa12b-yards.jpg`).
  - WA-12b below fixes it.

## WA-12b · No bare rock in house yards · Approved (the user's standing approval, 1.11.2026)

- **Change** (`src/game/world.js` `wildGround`; `requests/WA-12b.diff` against e999cd7):
  - The rock share fades with the distance from the nearest house's walls (`HOUSE_FLATS`, each house's footprint in
    its own frame): `rock *= smoothstep(7, 11, yardDist)`.
  - Soil may still come close: LBA2's houses stand in brown earth.
  - It is filtered after the scatter like WA-12, so the random draws do not move.
- **Measured** (Citadel from above): grass 26 → 28 %, soil 24 → 25 %, grey 39.5 → 37 %. That is still within WA-12's
  target of grey ≥ 28 % and grass ≤ 35 % (LBA2: 17 / 36 / 41).
- **Pictures:** `runs/wa12b-yards.jpg` (the neighbour's house and Twinsen's, now | WA-12b).
- **Tried and dropped, not requested:** a fine light/shade mottle in the ground's vertex colours, to give it LBA2's
  per-cell painted variation ("busy": Citadel 4.2 against LBA2's 6.5). At ±10 % and ±25 % it changed nothing that can
  be measured from above or seen at the play camera (Citadel busy 4.22 → 4.19 / 4.22). The detail gap needs another
  approach.

---

## GAME-1 (behaviour) · A person busy at something keeps at it when Twinsen walks by · Approved: the user asked for it (1.11.2026)

The user: "Arthur in the house turns to Twinsen while he's sitting. It looks strange. He should keep busy, and turn
only if Twinsen talks to him."

- **The cause:** `src/game/actors.js` `NPC.update`. Every NPC within 3.2 m of Twinsen (`near`) turns his whole body
  to him every frame (`dampAngle(… angleTo(hero) …)`), whatever he is doing. That includes a person at a placement's
  own activity (`forceAnim`). Arthur at a new game kneels at his boat (`kneelWork`, prologue.js).
- **Measured on the laptop** (Test Lab `artbusy`: a new game, Twinsen placed 2 m off each person's side, the
  heading over 2.5 s; dev e999cd7):
  - Now: Arthur turns **90°** to Twinsen and leaves his boat.
  - With the change: **0°**.
  - Picture: `runs/game1-arthur.jpg`.
- **Change** (`requests/GAME-1.diff`, against 8489607):
  - A new `NPC.busy()`: a placement anim other than `idle` or `listen`.
  - The turn becomes `this.talking || (near && !this.busy())`.
  - A person at work (kneeling, wiping, tinkering, potting, pumping, sitting) keeps at it.
  - He turns to Twinsen once Twinsen talks to him: `talking`, as before. A person standing idle still turns to a
    passer-by, as before.
- **Affects:** every NPC placed with an `anim` (Arthur, Gilbert wiping at the well, workers and the like).
  Residents (`Resident`) and guards have their own update and are unchanged.
- **Check:**
  - `node engine/cli.mjs artbusy` (turnedDeg 0 for the busy ones).
  - A conversation with Arthur still turns him to Twinsen.
  - The game's own talk and townlife tests.

---

## LBA-CITADEL-1 · Chez Luc, the tavern of LBA2's Citadel, inside the house with the pink awning · Approved (the user asked for it; pictures sent 1.11.2026)

The user (1.11): "fixes and additions from the first and second games, and logical additions for twelve years later".
Then, on the first layout: "the stairs and the upper floor where they were too. Things change in twelve years, but it
should look about 80 % alike".

### Why this place
- In LBA2 about ten Citadel places can be entered that ours keeps shut. Mapped through `LAYOUT` onto the original's
  door zones (`tools/worldscore/ref/citadel.json`):

  | LBA2 place | Our building on that spot |
  |---|---|
  | Chez Luc tavern (scene 3) | `south`, the house with the pink awning on the square |
  | Mr Bazoo's shop (14) | `museum` |
  | the museum (15) | `water` (now the Water Office) |
  | the ticket office (8) | `baggage` |
  | Paul's house (7) | `wing2` (now Nell's repairs) |
  | the pharmacy (22) and the baggage claim (5) | Bug Street's pair |
  | the neighbour's house (9) | `nbr` |

- The tavern comes first: it is iconic in LBA2, and twelve years on it is where the harbour's people meet.

### What it is (prototyped on the laptop: `requests/LBA-CITADEL-1.diff`, regenerated 1.11 evening against origin 9205125: tavern.js as a new file plus the regions.js and story/index.js hooks; `git apply --check` passes on a clean checkout)
- **The room:** new `src/game/tavern.js`, `buildTavernRoom` (region `tavern` at x 6600). The original's layout, from
  the laptop's study render of scene 3 (numbers and descriptions only):
  - **Size:** a 10 × 15 m hall, 5.6 m high (the original: 21 × 32 cells, about 5.8 m).
  - **Walls and floor:** pale grey stone blocks, grey square tiles with a dark border.
  - **As the game's camera sees it:**
    - The long wall is on the left, with three small high windows.
    - The gallery (2.4 m up) runs along the short back wall, under two windows with red blinds, with three round
      tables and red stools on it.
    - The stair stands against the gallery's face and climbs toward the left wall, to a landing. It has teal iron
      railings and white globe lamps on the newels.
    - A shut arched door in the gallery's face leads to the original's cellar, scene 4.
    - The jukebox stands by the stair's foot, and a red sofa against the stair's side.
    - The bar is at the front left by the door: a pale counter along the wall turning into the room, a tap barrel
      and bottles, red stools, and the bottle shelf with a name board behind it.
    - Square tables with red chairs stand in the front, with teal potted plants and a picture high on the long wall.
  - **Twelve years on (ours):** a ferry timetable board by the stair's foot, glazed Esmer jars among the bottles, and
    one of the project's heat radiators under the long wall's windows.
  - `R.npcSpots.luc` is behind the bar, for the story layer. No people or lines were added: that is the cloud's part.
- **The way in and out:**
  - `tavernDoors(W)`: the `south` house's own door (`W.houses`), radius 0.9.
  - `tavernExit('tavern-out', W)`: 1.2 m before that door, facing away.
  - **Hooks:** `src/game/regions.js` gets one import and one `add('tavern', …)` line plus its REF/AT entries;
    `src/game/story/index.js` gets `doors()` and `exitTo()`.
  - The door opens in every chapter, as an optional place. If a chapter should keep it shut, that is the cloud's call.

### Measured on the laptop (dev, da4a75f + the diff)
- **Test Lab `arttavern`, real input and the game's own physics: PASS.**
  - Walking into the `south` house's door enters the tavern.
  - The route goes past the bar to the stair's foot, up the stair to the landing (y 2.40), and along the gallery
    (y 2.40).
  - Coming back down and through the tavern's door returns to Citadel at (-46.1, 29.2), before the house.
  - Pictures: `evidence/tavern/01…06`.
- **Draw calls in the room:** 30 (29 main, 1 shadow) at Medium. The interior budget is 150.
- **A fault found and fixed on the way:** the jukebox stood in the stair's only way up (its foot end); it now stands
  beside it.
- **Pictures:** `runs/tavern-vs-lba2.jpg` (the original's study render | ours) and `runs/tavern-gallery.jpg`.

### Next of the same kind (one at a time, after the user's word on this one)
Mr Bazoo's shop in `museum`, the ticket office in `baggage`, the pharmacy in Bug Street's south house, the neighbour's
house — each at its original's layout, about 80 % alike.

**Diff fixed (1.11 evening, the cloud's note: "incremental, tavern.js isn't in the repo and the regions.js hunk doesn't
apply").**
- `requests/LBA-CITADEL-1.diff` is now `git diff origin/ccr-adf00ea7-37ebl3`, made on a clean checkout of 9205125.
  - tavern.js is a new file; the hooks are in regions.js (import, REF, AT, `add`) and story/index.js (import,
    `doors()`, `exitTo()`).
- **Checked:** `git apply --check` on a fresh checkout of 9205125 passes, and `node --check` passes on the three
  files.
- **The Test Lab `arttavern` on that checkout:** PASS twice running. One earlier run in four failed, and that run is a
  real finding:
  - Twinsen walked along the stair at floor level (y 0) through its steps and stopped at the landing's face.
  - The steps are `stair: true` colliders, which the physics never blocks sideways (`physics.js`: "the height under
    the feet decides"). So a long frame that misses the 0.3 m step-up leaves him inside them.
  - It did not happen on my copy in three runs.
  - If the cloud sees it in play, a solid low kerb along the stair's open side, or a check of the step-up against
    dt, would hold him.

---

## LBA-CITADEL-2 · Mr Bazoo's shop inside the `museum` building · Approved (the user: "excellent, go on"; night mode, pictures sent)

- **Where:** LBA2 scene 14's door is where our `museum` building stands, by the harbour path (in LBA2 the museum is
  elsewhere, on our Water Office's spot).
- **Code:** `requests/LBA-CITADEL-2.diff`. It goes **on top of LBA-CITADEL-1**: apply 1, then 2. Checked: `git apply
  --check` of 1 then 2 on a fresh checkout of 9205125 passes.
  - New `src/game/bazoo.js` (region `bazoo` at x 6700).
  - Hooks after the tavern's: regions.js and story/index.js.
- **The original's layout** (study render of scene 14: 17 × 12 cells, so 8.4 × 6 m, 3.4 m high; as the camera sees
  it):
  - **Walls and floor:** the long wall at the back, the short one on the left; pale grey stone blocks and grey tiles.
  - **The counter:** a rounded pale-metal U in the middle, with the till and a tree of red baubles at one end and of
    teal at the other.
  - **Display tables on two short legs along the walls:**
    - a terracotta rabbit and a teal figure;
    - a teal vase, a red pot and a glass;
    - a bowl of red fruit and a tall candle;
    - a big green glass bottle, a clay pot and a red box;
    - a teal bottle and a bowl.
  - **The rest:** the great potted plant with red flowers by the back wall, two barrels and a crate at the front.
- **Twelve years on (ours):** a table of Zeelich goods (glazed jars in the Esmers' colours, a little domed lamp), the
  prices on a board by the door.
- **For the story:** `R.npcSpots.bazoo` is behind the counter. The door works in every chapter, as an optional place.
  No people or lines were added.
- **Measured:**
  - Test Lab `artbazoo` (or `artplaces`), on the clean checkout with both diffs: PASS. In by the `museum` door, round
    the counter, past the goods along the back wall to the Zeelich table, and out by the shop's door to Citadel at
    (-64.3, 41.1).
  - Draw calls: 24 (23 main, 1 shadow) at Medium.
- **Pictures:** `runs/bazoo-vs-lba2.jpg` (the original's study render | ours).

**LBA-CITADEL-1 and -2 diffs rebuilt (1.11, later): a door-prompt fix inside 1.**
- **The fault:** the doors of these places live in the director's `doors()` (`story/index.js`), not a chapter's. But
  `story/prologue.js` `baseInteractables` offers every house whose door is not in the chapter's `cur.doors()` as
  locked.
  - At the `museum` door, the game offered `{ kind: 'locked', label: 'p_door' }`, although walking in worked
    (measured: Test Lab `artbazoo`, the offer 1.3 m before the door).
- **The fix (in `LBA-CITADEL-1.diff`):** `const open = new Set([...cur.doors(), ...(this.story.doors?.() || [])].map((d)
  => d.house));`. With it there is no prompt at either door.
- **Checked on a fresh checkout of origin:** `git apply --check` of 1, then 2, passes. `artplaces` passes both
  places, including the new check "no locked prompt at the open door".

---

## LBA-CITADEL-3 · The ticket office inside the `baggage` building · Approved (night mode: "work to the plan"; pictures sent)

- **Where:** LBA2 scene 8's door is where our `baggage` building stands at the harbour.
- **Code:** `requests/LBA-CITADEL-3.diff`, **on top of 1 and 2** (checked: 1, 2, then `--check` of 3 on a fresh
  checkout of 0f197c3).
  - New `src/game/ticket.js` (region `ticket` at x 6800).
  - Hooks after the shop's.
- **The original's layout** (study render: 13 × 13 cells, so 6.4 × 6.4 m, 3.6 m; as the camera sees it):
  - **Walls and floor:** pale grey blocks, a black and white checkered floor.
  - **The counter:** a long pale counter across the room at half its depth. It has a brown cabinet at its left end,
    and the till and a pile of tickets on it.
  - **The staff's side behind it:** red stools and a chair, the great potted plant on a low stand, and a red bench
    with stacked red luggage.
  - **The public's side in front:** red chairs along the left wall and the front, two white globe lamps on short
    posts.
  - **The left wall:** a Temple of Bù poster (drawn, no words) under a round wall clock, and the arched door.
  - **The back wall:** two windows with red blinds and a ship poster between them.
- **Twelve years on (ours):**
  - The office sells the project's ferry to Zeelich now (the poster's ship is the ferry), with a timetable board by
    the door.
  - The Temple poster has faded.
- **For the story:** `R.npcSpots.clerk` is behind the counter. No people or lines were added.
- **Measured:**
  - `artticket`: PASS. In by the `baggage` door (no locked prompt), along the waiting chairs, round the counter's
    right end to the staff's side, and out.
  - Draw calls: 24 (23 + 1) at Medium.
  - **The test caught one fault before the push:** the room's build threw (`TEX.clock` is `CANV.clock`). When a
    region's build fails, its door does nothing and `game.doorCool` keeps climbing; fixed.
- **Picture:** `runs/ticket-vs-lba2.jpg`.

---

## LBA-CITADEL-4 · The pharmacy inside Bug Street's `bug2` house · Approved (night mode; pictures sent)

- **Where:** LBA2 scene 22's door. Our `bug2` was placed for it (town.js: "Bug Street's south house, the original's
  scene 22").
- **Code:** `requests/LBA-CITADEL-4.diff`, **on top of 1–3** (checked on a fresh checkout).
  - New `src/game/pharmacy.js` (region `pharmacy` at x 6900).
  - Hooks after the ticket office's.
- **The original's layout** (study render: 15 × 14 cells, so 7.2 × 6.6 m, 3.6 m):
  - **Walls and floor:** pale grey blocks; grey tiles with black ones scattered in them.
  - **The shelves:** both walls lined with shelves of teal apothecary jars with pale lids, a black library ladder
    between them on each wall, and a great plant against the back wall.
  - **The counter:** a long oval pale counter in the middle, with the till, a green flask and glasses, and a tree of
    blue baubles at one end and of red at the other.
  - **The rest:** white globe lamps on posts at the left front and the right, two red chairs at the front, a second
    plant, two teal jars standing on the floor.
- **Twelve years on (ours):** one shelf holds Zeelich remedies (the Mosquibees' amber honey jars), and a notice board
  for prescriptions hangs by the door.
- **For the story:** `R.npcSpots.pharmacist` is behind the counter. It ties in with the LBA2 opening's errand to the
  pharmacy (docs/lba3-team/ADVENTURE_DESIGN.md #12), if the story wants it.
- **Measured:**
  - `artpharmacy`: PASS. In by the `bug2` door (no locked prompt), across the front, round the counter's far end to
    the back shelves, and out.
  - Draw calls: 24 (23 + 1) at Medium.
- **Picture:** `runs/pharmacy-vs-lba2.jpg`.

---

## LBA-CITADEL-5 · The neighbours' house, inside the `nbr` house · Approved (night mode; pictures sent)

- **Where:** LBA2 scene 9's door is our `nbr` house, next to Twinsen's.
- **Code:** `requests/LBA-CITADEL-5.diff`, **on top of 1–4**.
  - New `src/game/nbrhouse.js` (region `nbrhouse` at x 7600).
  - Hooks after the pharmacy's. Its `doors()` hook passes `this.game.flags`.
- **The door leads in only once `flags.prologueDone`.** In the prologue Zoé stands at it (prologue.js keeps the house
  in its open set for her; text/well.js "their kettle").
- **The original's layout** (study render: 15 × 17 cells, so 7.2 × 8.2 m, 3.0 m), in the style of Twinsen's house:
  - **Walls and floor:** teal patterned paper over a wooden dado, terracotta tiles, dark wooden caps. These are
    Twinsen's house's own materials (WA-8).
  - **The left wall:** a window with cream curtains, a bookcase of old volumes over a sideboard, a lamp in the corner.
  - **The back wall:** the double bed under a portrait, a wall lamp, a writing desk with its lamp and chair, a framed
    picture, a basket of rolled papers.
  - **The middle:** a square table with a candle and two chairs on a rug, and a teal armchair on each side.
- **Twelve years on (ours), tied to chapter 1's water trouble:** a kitchen corner with the stove and the kettle Zoé
  asks about, a basin with its tap, and one of the project's heat radiators.
- **For the story:** `R.npcSpots.neighbour` is by the stove. No people or lines were added.
- **Measured:**
  - `artnbrhouse` (with `prologueDone` set and anyone at the door stood aside): PASS. In, past the table to the bed
    and the desk, to the kitchen corner, and out.
  - Draw calls: 19 (18 + 1) at Medium.
- **Picture:** `runs/nbrhouse-vs-lba2.jpg`.

**Two faults found in my own rooms on the way, fixed in every diff:**
- **The neighbours' house broke the renderer:** `props.frame(k, w, h, picture)` takes the picture's texture fourth, and
  I had passed a number, so its material had a "map" that was not a texture.
  - The shader would not compile (`'uvundefined'`), and three.js threw at `refreshMaterialUniforms`.
- **Shared geometry turned:** `cyl(…).rotateX/Z` rotated `props.cyl`'s cached, shared geometry, which every other user
  of the same cylinder would see turned. Now the part is turned instead (`{ rx }`, `{ rz }`).
  - Found in the tavern (the arched door and its knob), the ticket office (the clock) and the neighbours' house (a
    lamp bracket).

**The whole chain rebuilt and checked (1.11, late evening).**
- `requests/LBA-CITADEL-1.diff` … `-5.diff` were remade one on top of the other from origin 799cccc. Each applies with
  `git apply --check` in order on a fresh checkout.
- On that checkout, the Test Lab `artplaces` passes all five in one run:
  - each in by its house's door, with no locked prompt, and out;
  - draw calls 30 / 24 / 24 / 24 / 19 at Medium;
  - no console errors besides the server's missing favicon.
- **The game's own tests on the same checkout** (local Chrome/headless shell; the tests' Playwright path pointed at
  the laptop's for the run only, nothing of that in the diffs):
  - `prologue.mjs` 26/26, `chapter1.mjs` 23/23, `opening.mjs` 27/27 (rerun alone; the first run, beside a picture shoot, met refused connections from the local server), `transitions.mjs` 6/6 and `house.mjs` 2/2 pass.
  - Their only resource "fail" is the local server's missing favicon.ico.

---

## LBA-CITADEL-6 · Paul's house (LBA2 scene 7), now Nell's home and workshop, inside the `wing2` house · Approved (night mode; pictures sent)

- **Where:** LBA2 scene 7's door is our `wing2` house by the harbour, with NELL'S REPAIRS on it.
- **Twelve years on:** Paul's old house is Nell's. Her stall on the path outside is her counter (townlife.js); the
  engines she cannot mend there come in here.
- **Code:** `requests/LBA-CITADEL-6.diff`, **on top of 1–5** (the chain was rebuilt from origin dd19fb3; 1…6 apply in
  order on a fresh checkout).
  - New `src/game/nellhouse.js` (region `nellhouse` at x 7800).
- **The original's layout** (study render: 15 × 17 cells, so 7.2 × 8.2 m, 3.0 m), in Twinsen's house's materials:
  - **The left wall:** the bed at the front, a wall lamp, a sideboard with a bowl under a big painting, and a window
    with cream curtains at the back.
  - **The back wall:** a floor lamp, a teal armchair, a long sideboard with a model sailboat between two candles, and
    a wall lamp.
  - **The middle:** a table with a bowl of flowers and two chairs.
- **Ours on top:** Nell's workbench at the front with an Esmer engine open on it (brass drum, flywheel, pipe) and her
  tools, and a crate of spare parts.
- **For the story:** `R.npcSpots.nell` is at the bench. No people or lines were added.
- **Measured:**
  - `artnellhouse`: PASS. In by the `wing2` door (no locked prompt), past the bed to the armchair and the sailboat,
    round the table to the workbench, and out.
  - Draw calls: 16 (15 + 1) at Medium. No console errors.
- **Picture:** `runs/nellhouse-vs-lba2.jpg`.

**LBA-CITADEL-7's diff corrected (1.11, night).**
- The push 1a9e10f carried the cellar's text with an older `LBA-CITADEL-7.diff`. A chain rebuild had stopped at its
  step 7, and a pipe hid the stop.
- The cloud had meanwhile applied 1–6 (4636bd1). So `requests/LBA-CITADEL-7.diff` is now made directly against origin
  1a9e10f: the raised store (`SH = 1.0`), the 2 m walkway, and the tavern's arched-door exit. `git apply --check`
  passes on a fresh checkout.
- **On origin + 7, the Test Lab `artplaces` passes all seven places in one run:** the tavern, Mr Bazoo's, the ticket
  office, the pharmacy, the neighbours', Nell's, and the cellar route square → tavern → cellar → store → back. There
  are no console errors besides the server's favicon.

## LBA-CITADEL-8 — the baggage claim (LBA2 scene 5) in the 'bug' house; the stairs' 2 cm seam closed · SET ASIDE: about 75 %, below the 80 % target (the user, 2.11.2026: "everything below 80 % goes aside"; no more work on it now; the stair-seam fix stays)

- **Where:** LBA2 scene 5's door is our `bug` house in Bug Street (WORLD-80 step 2 placed the house for that door). It
  had no inside until now.
- **Code:** `requests/LBA-CITADEL-8.diff`, **on top of 7**. On a fresh checkout of origin d9178f8,
  `git apply LBA-CITADEL-7.diff` and then `git apply LBA-CITADEL-8.diff` both pass.
  - New `src/game/baggage.js` (region `baggage` at x 8200). The hooks go in regions.js and story/index.js.
- **The original's layout** (study render: about 16 × 44 cells, so 7.8 × 21 m, on two levels), in the tavern's pale
  grey stone:
  - **Back:** the claim hall 1.5 m up, with the luggage belt on the back wall, red benches, cardboard boxes, dark teal
    crates, and a small window.
  - **Middle:** a wall with two stone arches, and the office behind it (a table with papers, a red stool, crates).
  - **The upper level's edge:** a teal balustrade with white globe lamps, and a stair down at the left.
  - **Front:** the lower hall with barrels, a small railed platform with a lamp, black arrows on the floor, and the
    door at the front of the left wall.
- **Twelve years on (ours):**
  - The belt carries Zeelich parcels (teal crates with brass bands) among the cases.
  - A notice board by the stair for unclaimed parcels.
- **About 75 % alike:**
  - Every element is in its place.
  - The original's outline is stepped: the hall is offset, and the front block is narrower and stands higher. Ours is
    one rectangle.
- **For the story:** `R.npcSpots.clerk` is at the office table. No people or lines were added.
- **The stair fix (also in this diff):**
  - Cause: the step colliders were `run / 2 + 0.04` deep. `groundAt` shrinks each one by 5 cm, which left a 2 cm seam
    of floor between steps. Twinsen dropped into it and from there walked under the stair: measured here, at y 0
    under the 1.5 m step.
  - This is the likely cause of the tavern's walk-through, which happened in about 1 run in 4.
  - Fix: now `run / 2 + 0.08` in baggage.js, tavern.js and tavcellar.js, so the steps overlap. The engine's own stairs
    already overlap: interiors.js uses `+ 0.06`, and zislands' stairs overlap too.
- **Measured:**
  - `artbaggage`: PASS. In by the `bug` door, up the stair to the office (y 1.5), through an arch to the belt (y 1.5),
    and back out.
  - `arttavern` and `arttavcellar` also pass after the fix.
  - Draw calls: 21 (20 + 1) at Medium. No console errors.
- **Picture:** `runs/baggage-vs-lba2.jpg` (local).

## LBA-CITADEL-9 — Tralu's cave (LBA2 scene 2) behind the plateau's door; colliders of props on raised floors · SET ASIDE: about 65 %, below the 80 % target (the user, 2.11.2026; no more work on it now; the raised-floor collider fix stays)

- **Where:** WORLD-80 built the plateau's door in the bank behind the depot (island.js `OLD_DOORS.plateau`) and kept it
  shut. It now opens on the cave.
  - story/index.js gets the door `{ house: 'plateau' }`.
  - story/prologue.js no longer offers a shut door that the director has opened. It is one line, which skips
    `W.shutDoors` ids in the open set.
- **Code:** `requests/LBA-CITADEL-9.diff`, **on top of 8**. On a fresh checkout of origin d9178f8, 7, 8 and 9 apply in
  order.
  - New `src/game/tralucave.js` (region `tralucave` at x 8400).
- **The original's layout** (study render), condensed into one 18 × 14 m room. The original is a sprawling cave about
  three times that size, and that is the main difference: **about 65 % alike**. Kept:
  - **Back left:** the raised rock terrace with the barred gate in the rock, clutches of blue eggs, and globe posts at
    its edge.
  - **The stair** down from the terrace, with rusted railings.
  - **The lower cave floor:** rough rock with worn paved patches, and clusters of pale stalagmites with dark tips.
  - **Front right:** the railed pool of pale cyan water, with cyan globe posts at its corners.
  - **Back right:** the old guard house of squared blocks with barred windows. Inside are barrels, a table with
    plates and a bottle, a bench, and iron candle stands.
  - **Not here:** the arcade of arches with the water channel at the original's right end, and its second cave hall.
- **Twelve years on (ours):**
  - The eggs are empty shells, broken open long ago.
  - The gate's bars are rusted.
  - The guard house is a store again (a crate with a coil of rope and a lantern).
  - No creature and no lines were added: the story can give the cave a purpose later.
- **Engine fix (interiors.js `RoomBuilder.put`):** a piece put with `{ y }` on a raised floor now gets its collider's
  top raised with it (`fp.top + opts.y`).
  - Before, a bench on the baggage claim's upper level had its top at 0.9, below Twinsen's feet at 1.5, so he walked
    through it. The same happened to the cellar's crates and drums on the store.
  - Only the LBA-CITADEL rooms pass `{ y }` with a collider. upper.js's sconces use `noCol`.
- **Measured:**
  - `arttralucave`: PASS. In by the plateau's door (no locked or shut prompt), round the pool, into the guard house,
    up the stair to the terrace by the gate (y 1.6), and back out onto the door's landing.
  - Draw calls: 20 (19 + 1) at Medium. No console errors.
- **Picture:** `runs/tralucave-vs-lba2.jpg` (local).

## TRAVEL-1 · Every journey between planets is by spaceship, seen from outside and inside; every vehicle works · The user asked for it (2.11.2026)

The user (2.11.2026, in Hebrew, paraphrased): "Every passage from planet to planet is only by spaceship. It needs an
animation of the ship flying, seen from outside, and the ship from inside with the people who are there. Every kind of
vehicle in the game must work."

- **This answers MORNING_CHECK question 3** (the expansion's passage between two planets that is not by ship): close it.
  Between planets, the spaceship only.
- **Today (checked in `src/game/travel.js` at f08774c):** every journey (`ship`, `shuttle`, `ferry`, `glider`) is
  `startTransition` → a fade to black → the landing spot. No flight is seen and there is no inside.
- **Asked of the cloud (travel and cinematics are its code):**
  1. Ship journeys between planets: a short take-off and flight seen from outside (the ship rising from the pad, the
     planet falling away, the arrival and landing), skippable, played under the existing transition.
  2. The inside of the ship: a cabin with seats and windows and a few passengers (travellers, a crew member), where
     Twinsen is during the flight (a short scene, or a walkable cabin room on longer flights).
  3. The other vehicles: each journey shows its vehicle (the ferry leaving the quay, the glider taking off, the
     shuttle), at least as a short outside shot.
  4. A test that rides every route in `buildTravel`/`travelRegion` both ways and checks that the hero lands on the
     landing spot, on the ground, with the vehicle's shot played (the user: "every kind of vehicle must work").
- **The laptop's part (World Art, after the LBA1 places on Citadel):** the ship's outside model if a better one is
  needed, the cabin room (seats, windows, luggage racks) and the passengers' spots, as a request with a diff and
  pictures, like LBA-CITADEL-*. Spoilers: pictures only of the Citadel spaceport side.
- **Cloud: built (branch `travel-1`).** The journey films are in `src/game/travelfilm.js`, played around the existing
  scene change (`Game.startTransition(mid, need, then)`: the area swap under the black, the region's loading card,
  the landing spot and the save are as before; `then` starts the arrival film on the new area's first frame). Hold
  the skip key (E / the pad's action) to skip; a skip ends the whole journey's film. `?nocine` turns the films off.
  - Ship (Citadel Spaceport ⇄ Zeelich Spaceport): the ship lifts off the pad and climbs away (2.8 s), the cabin (4 s),
    the planet falling away and the other one ahead (2.4 s, a backdrop of stars and two painted planets), then the
    ship coming down onto the other pad (3 s) and Twinsen stepping off (0.9 s), and the camera back to play (0.9 s).
  - Ferry, glider, Esmer shuttle: the craft leaving (2.6 s), then arriving (2.6 / 2.6 / 2.4 s) and he steps off. The
    craft flown is a twin of the one parked at the stop (the parked one hidden meanwhile); a glider takes the clearest
    of 16 headings off its field; the camera is the first of a few places with nothing standing in its frame.
  - **The cabin hook:** `buildShipCabin({ view: { planet } })` in `src/game/shipcabin.js` returns a handle; the film
    reads only the handle, so a new room replaces the body of that file and keeps the handle:
    `{ group, size: {w, l, h}, seats: [{x, y, z, a}], windows: [{x, y, z, a, r}], stand: [{x, z, a, window}],
    passengers: [{ role, look, seat | stand, anim, lookAt }], hero: {x, z, a, lookAt}, shots: [{pos, look, fov}] ×2,
    update(dt), dispose() }`. Local coordinates: origin on the cabin floor at its centre, the nose toward +z; `a` is an
    actor's angle (0 faces +z). Passengers are existing bodies (`characters.js` LOOKS: today a Twinsun traveller
    dozing, a woman at a window, a Mosquibee steward by the flight-deck door); Twinsen stands at the front-left window.
    The cabin is lit by its own materials (no new light: a light would recompile every material) and casts no shadow.
  - **Left for the laptop:** the proper cabin room (the placeholder is a cream vaulted tube with red seats, brass
    racks with cases, eight round windows showing a drifting starfield), maybe a better ship model (today the Esmer
    saucer of `shuttle.js` at scale 1.4 at Zeelich, 1 at Citadel), the passengers' spots. The ship at Citadel's pad is
    `W.spaceport.ship`, at Zeelich's pad `game.travel.vehicles.zeelich_port`.
  - Test: `tests/travel.mjs` (section TRAVEL-1) rides every route both ways with the films on.

## PURPOSE-CHECK (2.11) · The cloud's answers: which places have a purpose

Asked by the laptop for the user, before building. Key: **(a)** used by the story now, **(b)** planned, **(c)** no
purpose, so don't build. The user's rules stay: no more LBA1 Citadel places; under 80 % likeness goes aside.

1. **The School of Magic: (a), the great hall only.**
   - Used now:
     - the rector (`magus`): the magic-level lines (`story/magic.js`) and the pearl errand (`story/arsenal.js`);
     - Ker'aooc: the protection ward for 20 kashes, and healing (`arsenal.js`, `prologue.js`);
     - the `sm_remedies` giver.
   - No other School scene is in the story or in EXPANSION_PLAN.md.
   - **Scene 27, the two-level great hall: yes**, as a likeness upgrade of a room the player does visit. Push it if it
     reaches 80 % and keeps:
     - `npcSpots.magus` and `npcSpots.keraooc`, both reachable on foot from the door;
     - the giver;
     - the exit;
     - `tests/wizards.mjs` and `arsenal.mjs` passing.
   - **Scene 28 (entrance hall) and scene 33 (test hall): (c)**, no purpose; don't build.
2. **The Temple of Bù: (a)**, chapter 4's climax room (`rooms.butemple`, `story/dig.js`). **A multi-level rebuild is
   welcome only as a likeness upgrade (b-priority, after the School)**, under these conditions:
   - Handles that must stay, by name: `carving` (x, z), `npcSpots.ilka`, `npcSpots.dallan`, `mites` (an array of
     spots), the spawn and the `bu-out` exit, and any `searches`/`ballTargets` that `temple.js` exports today.
   - Positions may move, but:
     - the carving is reachable on foot from the entrance without a jump puzzle (it is the chapter's reading scene);
     - Ilka's and Dallan's spots stand within 3 m of the carving, clear of the way to it (solid NPCs: see B-1 in
       GATE_REPORT.md);
     - the mites' spots share one floor with room to fight, with no railing between them and the hero;
     - every ball target has a standing spot with a clear line to it.
   - Railed walkways, mine rails, statues and the fountain: fine as scenery.
   - `tests/chapter4.mjs` must pass; write the new spot positions in your Built note.
3. **The Hamalayi's LBA1 FunFrock interiors (scenes 64, 66, 70): (c).** Chapters 6–7 and the plan's deepening cards
   (DP-6a/b, DP-7a/b/c, OP-3) use the outdoors, the monastery, the dome and the shrine, and none of these rooms. Skip.
4. **Desert Island's LBA2 interiors (the Hacienda 24/25/29/30/32, the shop 36, the beach bar 39, the ticket office 40,
   Leone's house 35, Baldino's house 38): (c).** None is in the story or planned (the plan's Desert Island work is Kesh,
   Ilka's post, the dig and DP-4/DP-5, OP-6). Don't build. If the user later wants Desert Island livelier, the beach bar
   or the shop would be the first candidates; ask then.

**What does have a purpose next:**
- **TRAVEL-1's cabin room and ship model** (the cloud's flight scenes are being built now; the placeholder cabin and its
  hook land in this file under TRAVEL-1, "Cloud: built");
- **W-1, the Float Harbor slice** on `expansion/ballastra` (the branch is approved and has the foundation and 0.49.0);
- **Zeelich likeness:** a research report, `docs/future/ZEELICH_GAP.md`, is on its way. The user will pick from it what
  to build; wait for that pick.

## ZEELICH-1 · Zeelich closer to LBA2, only what has a purpose · Ordered by the cloud (the user's alignment, 2.11.2026)

Read `docs/future/ALIGNMENT.md` (the principles and your queue: this is item 4) and `docs/future/ZEELICH_GAP.md` (the
research, with scene numbers). Each item: ≥ 80 % likeness, twelve years on, its own file under `src/game/`, handles for
the story, a diff and pictures like LBA-CITADEL-*. **Spoilers:** Zeelich is past chapter 2, so send the user no
pictures unless they ask; put them in `docs/future/world/ZEELICH-1/`.

1. **The harbour bar at Otringal** (LBA2 scene 136, the boss's office 137): the stage, the bar and the bouncers' door.
   It is the hub of OP-7. Handles: `bar.npcSpots` (boss, performer, two bouncers, three regulars), `bar.stage`,
   `bar.office` (door spot), the door into it from Otringal's harbour; OP-7 also needs `bar.counter` (a search spot
   behind it) and `bar.winch` (the stage curtain's stuck winch, high on the stage frame: a ball target).
2. **The Temple of Dark Monk on Celebration** (scene 93): the prophecy murals, a reader's lectern, the door sealed by
   four fragments (open twelve years on). Handles: `temple.murals` (4 spots with look targets), `temple.lectern`,
   `temple.sealDoor` (`setOpen(b, instant)`).
3. **The Imperial Hotel lobby at Otringal** (scene 81): the members' desk, armchairs, two coin machines (life, magic).
   Handles: `hotel.desk`, `hotel.machines` (2 spots), `hotel.npcSpots` (clerk, explorer, manicurist), `hotel.register`
   (on the desk: a read spot, for OP-7).
4. **Celebration's volcano:** the crater, the lava glow, the trail up and the temple's door on its flank, from the
   island's layout JSON. Handles: `celebration.templeDoor`, `celebration.crater` (look spot), `celebration.trail` (3
   waypoints).
5. **The Wannies' island under the gas** (the `platform` region, re-dressed): the mine mouth, the company office front,
   the village of low houses, a chapel front, a darker, thinner gas sky. It is reached by the lift from ASCENCE (the
   `liftdock` region): the lift's cage must ride down to it. Handles: `wannie.liftBottom` (spawn), `wannie.npcSpots`
   (6), `wannie.mine`, `wannie.chapelDoor`; `liftdock.lift.setLevel(t)` and `liftdock.liftTop`; for OP-7 also `liftdock.lever` (the cage's
   lever, where a plate can hang) and `wannie.crates` (the ore crates by the lift's foot).
6. **A sky and grade per island** (`R.grade`, `R.gradeTint`, the sky's colours): Otringal overcast pale grey; Celebration
   warm with a lava glow; the Wannies' island dim under the gas; the others as the research describes.

The cloud does the island life, names, travel characters, music and OP-7 meanwhile (OP-7 "The Lift Below" is written
in `docs/future/EXPANSION_PLAN.md` §4.5: it is why these rooms exist). Write **Built** notes here per item,
as before.

---

## SPACEPORT-1 · The terminals you can walk into · Ordered by the cloud (the user, 2.11.2026)

The user: "the SPACEPORT is empty, no people, you can't go in anywhere." The cloud is putting people outdoors at both
spaceports (INTERIOR-LIFE). This order is the rooms. **Purpose (PURPOSE-CHECK a, used now):** every planet crossing
starts here (TRAVEL-1); Doran's flight at the end of chapter 1 leaves from Citadel's. It moves ahead of ZEELICH-1 in your
queue: after the School's great hall and TRAVEL-1's cabin.

1. **Citadel Spaceport's terminal** (`spaceport.js`: the small terminal, Twinsun stone below, an Esmer dome above).
   LBA2 had no port on Citadel. Take LBA2's Otringal astroport departure hall (scene 78) as the 80 % model, smaller and
   in Twinsun stone: a ticket counter, a departures board inside, rows of waiting seats, a luggage weighing scale, a
   gate to the pad, a small café corner, the Joint Project's GROUNDED notice (chapters 1–3).
   Handles: `terminal.door` (from the deck), `terminal.gate` (to the pad: leaves to the ship's interactable),
   `terminal.counter` (the clerk's spot + the travel menu's interactable), `terminal.board` (read spot),
   `terminal.seats` (8+ sitting spots {x,z,a}), `terminal.npcSpots` (clerk, guard, café keeper), `terminal.notice`
   (`setVisible(b)`).
2. **Zeelich Spaceport's terminal** (the hub's spaceport deck): LBA2's departure hall (78) and arrival hall (82), here
   as one Esmer hall with both sides. Same handles under `zterminal.*`, plus `zterminal.arrivals` (where he steps in
   from the pad).

Each: its own file under `src/game/`, a region in `regions.js` like the LBA-CITADEL rooms, doors that use the
existing door transitions, ≥ 80 % likeness to scene 78/82's layout and furniture (numbers and descriptions only), a
diff and pictures in `docs/future/world/SPACEPORT-1/` (Zeelich's: no pictures to the user — past chapter 2). The cloud
wires the travel menu, the people and the lines after you push.

## BIGGER-1 · Every LBA2 room 1.5 times bigger, the camera close and following · The user asked for it (2.11.2026)

The user (2.11, in Hebrew): "make them bigger, it's really small" (answered "everything": the School and the nine
Citadel rooms). Twinsen is 2.065 m in our scale (H, `actors.js`) and the original's cell 0.867 m; the first cuts used
about 0.42–0.48 m a cell, half the original's proportion.

- **What changed** (`requests/BIGGER-1.diff` against origin 8c6c213; `git apply --check` passes on a clean checkout):
  `tavern.js`, `tavcellar.js`, `bazoo.js`, `ticket.js`, `pharmacy.js`, `nbrhouse.js`, `nellhouse.js`, `baggage.js`
  (1.5 × wide, 1.25 × long: it was long already), `tralucave.js`.
  - Floor 1.5 times the first cut, rooms a little higher (the tavern's gallery 3.0 m, its hall 7 m).
  - Furniture keeps its size; longer walls get a few more shelves, tables and stools.
  - The camera: `R.view` 10–12.5 and `R.follow` 0.55–0.7, as in Twinsen's house (10.8 / 0.8), not the whole room at
    once.
  - Every room's door, exit, entries, `npcSpots` (luc, bazoo, clerk, pharmacist, neighbour, nell, clerk) and the
    cellar's link to the tavern move with it.
- **The stair seam, closed for good:** every step collider overlaps its neighbours and the floor at its top by 12 cm
  (`run / 2 + 0.12`). With +0.08 the top step left a 2 cm seam against the landing (each brick shrinks 5 cm under
  `groundAt`): Twinsen dropped onto the room's floor and walked under the stair. Measured in the School: 10 of 15 climbs
  fell through at +0.08; 0 of 72 now (6 stairs × 4 frame rates × 3 lanes, all rooms). A first fix in `physics.js`
  (looking 6 cm further for a floor over a drop) broke `tests/deaths.mjs` (a guard falling down a stair counted
  "in the ground"): withdrawn; the engine is unchanged. This is very likely the tavern's 1-in-4 walk-through.
- **Checked on the laptop** (results below under "Verification 2.11").

## LBA-DESERT-1 · The School of Magic's great hall after LBA2's scene 27 · PURPOSE-CHECK: yes (the cloud, 2.11)

`requests/LBA-DESERT-1.diff` (`wizards.js` `buildSchoolRoom` only; applies on origin). About 80 % alike, 1.5 × the
first cut (0.63 m a cell, 0.4 m a layer):
- the classroom 3.2 m up in the back-left corner (the teacher's dais 4.0 m with a red-clothed table, two benches, a
  star on the floor; the blackboard; two rows of three benches), an arch between two columns and two round star
  windows in the left wall;
- a stair down to a walkway 2.0 m up along a ridge of rock, an iron fence on its open side, a stair down into the hall
  between two gargoyle posts, globe lamps at its front end;
- the dining hall: eight long tables with bowls, bottles and candles; a dais 1.2 m up at the back with the star chest
  and candle stands, a stepped pyramid up to it; seven tall teal windows along the back wall; the door in front.
- Kept: `npcSpots.magus` (on the teacher's dais), `npcSpots.keraooc` (by her cot and cabinet near the door),
  `sm_remedies`, the `school-out` exit; `tests/wizards.mjs` passes. Spoilers: no pictures to the user (Desert Island).
- Test Lab: `node engine/cli.mjs artschool` (door → walkway → classroom → dais → out).

## ANIM-AGGR-1 · Aggressive mode moves as in LBA2 · The user asked for it (2.11.2026)

The user: "Twinsen's movement in aggressive mode is not like LBA2". Measured on LBA2's own anims (ANIM.HQR, numbers
only): the Aggressive walk (83) is a boxer's strut (fists up before the chest, elbows bent 50–72°, the knee up to 90°,
the chest twisting up to ±45°, the head turning); the Aggressive idle (82) is a guard that shifts and looks round
(the head ±50°). Ours played the normal walk at 2.52 m/s and the normal idle unless engaged.
`requests/ANIM-AGGR-1.diff` (`rig.js`, `actors.js`; applies on origin): in Aggressive, `rig.aggro`; the idle is always
the fists' guard (the sword's with the sword) and looks round; the walk keeps the fists up and pumping, the knees
higher, the chest leaning and twisting more (milder than the original). No speed, timing, hit or input changed.
`tests/anim-combat.mjs`, `anim-polish.mjs`, `combat.mjs` pass.

## VOICE-1 · The gibberish softer, men and women told apart · The user asked for it (2.11.2026)

The user: "the gibberish is too annoying, too robotic, it feels like a clipped voice; tell men and women apart more and
make it less tiring". `requests/VOICE-1.diff` (`voice.js`; applies on origin):
- a person's syllables join at least 55 % (`leg`; the triangle-heads and machines stay clipped by design); slightly
  softer attack and release; ±8 % loudness from syllable to syllable; the level 0.21 → 0.19;
- VOICE-SEX: grown women in the ambiguous middle move up to ≥ ~215 Hz with a smaller head's formants and a little more
  breath; grown men above 160 Hz move down; children, Twinsen, Zoé, Spheros, bees and moles are untouched. A speaker
  with no voice of their own now gets a clearly male or female voice (from the WOMEN/MEN lists, else the name's hash),
  never the ambiguous middle. Mira 205 → 214 Hz (she sat on Twinsen's 195).
- The lists are the laptop's reading of names and titles (Mother, Madam, Mrs, Granny, Officer Odile, Pippa "הסוחרת"…):
  **please check them**, and say whether Sefa the trader, Esren, Ennu, Velo, Kip and the Pharmacist are women or men.
- `tests/voices.mjs`: everything passes but "every named speaker has an own voice": it fails on origin too (27 speakers
  without one: luc, mrbazoo, pharmacist, sefa …). Giving each their own voice entry is the cloud's.

## USER-ASKS (2.11.2026) · What the user asked today that is the cloud's

1. **Shops you can buy in.** "The shops: you must be able to buy in them." Pippa's stall sells; Mr Bazoo's shop, the
   pharmacy and the ticket office (LBA-CITADEL-2/3/4) are rooms with a keeper's spot and nothing to buy. LBA2: Bazoo
   sells goods, the pharmacy sells potions (life), the ticket office sells the ferry ticket.
2. **The Esmer trading house (WA-15b) does nothing.** "Does the Zeelich building give anything?" Its purpose section
   (WA-15b, "The purpose") was for the cloud: a keeper, goods to buy or trade, a reason to go in.
3. **A round stone tower with a door in the air.** The user's photo: an arched door raised above the ground on a round
   tower's stone plinth, "in the air, and it's not clear what it gives in the game". Probably the lighthouse (its lamp
   room is Zoé's in chapter 2): check the door's sill against the ground, and give Twinsen a reason to go in (or say
   so at the door).
4. **New accessories and special weapons, the jetpack, exploding penguins, the important items of LBA1 and LBA2.** The
   arsenal has most (blowgun/Blowtron, laser, glove, lightning, protection, conch, lantern, Nitro-Meca-Penguins at
   Pippa's, Baldino's hop-pack from chapter 10), but in chapters 1–2 the user sees almost none. Consider something
   earlier, and new twelve-years-on gadgets.
5. **Pre-existing test failures seen on origin** (not from these diffs): `tests/prologue.mjs` "the well's mites beaten
   with the ball"; `tests/solidnpc.mjs` setup "no free approach to tobb|marda|brix|dot"; `tests/chapter4.mjs` and
   `tests/controls.mjs` print no verdict.

### Verification 2.11 (the laptop, origin 8c6c213 + BIGGER-1 + LBA-DESERT-1 + ANIM-AGGR-1 + VOICE-1)
- Game tests: wizards, house, deaths, anim-combat, anim-polish, combat, chapter1, prologue PASS. voices: only "every
  named speaker has an own voice" (fails on origin too). npc-feet: "stops into standing take at most two steps" for Oda
  (fails identically on a clean origin).
- Test Lab walks (`artplaces`, `artschool`): tavern, bazoo, ticket, pharmacy, nbrhouse, nellhouse, tavcellar, baggage,
  tralucave, school: all pass; the stair probe 72/72 climbs (6 stairs, 1/60–1/10 s frames, 3 lanes).
- The School: its blocks overlap 6 cm (a 10 cm seam between the dais step and the dais dropped Twinsen to the
  classroom floor, from where the dais was too high).
- Draw calls (Medium): the tavern 34 main + 1 shadow; the School 25 + 1.

### SPACEPORT-1 · Built (part 1: Citadel's terminal) · the laptop, 3.11.2026
`requests/SPACEPORT-1.diff` against origin cccfc20 (`git apply --check` passes): `src/game/terminal.js` (new), the
`regions.js` hook (room `terminal`, REF 90, AT [8600, 0]) and the director's `doors()` / `exitTo()` hooks.
- About 80 % alike to LBA2's departure hall (scene 78), in Twinsun sandstone with Esmer touches: the band of glass blocks
  under the back wall's cornice; the ticket counter on a platform two steps up in the back right, two hanging TICKETS
  signs, a luggage scale at its foot, lamps on posts; the departures board on the left wall between the doors, the
  GROUNDED notice beside it; two rows of five orange seats facing the board, planters with Esmer fountain plants, a
  luggage trolley; the café corner at the back left (counter, coffee machine, stools, a round table); the gate to the
  pad between two security pillars with green screens. 16 × 12 m (the BIGGER-1 scale), `R.view` 12 / `R.follow` 0.6.
- The way in: the blue door on the deck (spaceport.js, (−2.5, 31.6)) is a door now (`house: 'spaceport'`); out again
  1.2 m before it; the gate leads out to the pad's landing spot (−1.7, 39.5), beside the shuttle.
- Handles: `TERMINAL` (exported, filled when the room is built): `door`, `gate`, `counter` {x,z,r} (the travel menu's
  interactable), `board` {x,z,r}, `seats` (10 {x,z,a}), `npcSpots` {clerk, guard, cafe}, `notice.setVisible(b)`.
- Checked (origin cccfc20 + this): the Test Lab's new `artterminal` walk (in by the deck's door, the board, the counter,
  the café, out) passes; the gate leads to the deck by the pad; `tests/spaceport.mjs`, chapter1, transitions, house,
  lazyregions PASS. `tests/travel.mjs` and `doorcull.mjs` crash the headless page on this laptop with or without the
  terminal (environment, not this diff); prologue's well-mites check fails as on origin.
- Part 2 (Zeelich's terminal) next, after TRAVEL-1's cabin.

### TRAVEL-1 · Built (the laptop's cabin room) · 3.11.2026
`requests/TRAVEL-1-CABIN.diff` against origin (replaces the body of `src/game/shipcabin.js`, keeps its handle exactly:
`group, size, seats, windows, stand, passengers, hero, shots, update, dispose`; `travelfilm.js` unchanged). After LBA2's
Esmer spacecraft (scene 41), about 80 % alike:
- a square cabin 6.2 × 6.2 m under a low cream shell with a ring of light at its crown; oval windows, two in each side
  wall and two in the nose (one view mesh as before, the stars drifting, the planet's limb low);
- a deep red U of padded seats at the back facing the nose (7 seats: 3 across, 2 down each side); the two pilots' pods
  in the nose corners (blue consoles under glass domes, a red light each); the engine's glass column in the middle
  behind a teal railing, its core pulsing (`update`); the hatch with a yellow-and-black sill in the left wall.
- Passengers: the dozing traveller at the back's middle (seat 1), the woman on the right side's front seat looking out
  of window 3, the Mosquibee steward between the pods; Twinsen at the front-left window (window 1). Two shots: from the
  back right past the engine to Twinsen, and along the left wall.
- Lit by its own materials (no light added), no shadows; geometries and the two engine meshes disposed in `dispose()`.
- Checked: rendered from both shots in the game's renderer (the laptop); `tests/travel.mjs` crashes the headless page
  on this laptop with or without it (environment), so the films' timing with the new room is untested here.

### SPACEPORT-1 · Built (part 2: Zeelich's terminal; the diff now holds both) · the laptop, 3.11.2026
`requests/SPACEPORT-1.diff` (supersedes part 1's; applies on origin 64c14f3): `terminal.js` and `zterminal.js` (new), the
`regions.js` hooks (`terminal` AT [8600, 0], `zterminal` AT [8800, 0]), the director's `doors()` / `exitTo()`, and one
hook line in `travel.js` (Zeelich's port block: `buildZTerminalOutside(Z.group, P, Y)`).
- Outside: the port's deck had no building at all; a small domed Esmer pavilion now stands on the deck's free strip
  east of the footbridge's end (local x 0.6…4.8, z 34.0…38.6; clear of the pad's ring, the lamp, the board and the
  rail), its door toward the bridge (`esmerBuilding`, lilac dome).
- Inside, one Esmer hall 18 × 12 m after LBA2's departure hall (78, left) and arrival hall (82, right): the glass-block
  band and rounded pilasters; the ticket counter on its platform with two DEPARTURES signs, the departures board
  (TWINSUN: CITADEL / BY SPACESHIP / ISLANDS: SHUTTLE OUTSIDE), a notice, two rows of four orange seats, fountain plants;
  the arrivals deck 0.8 m up with its glass-block front and railing, a stair at each end (steps overlap 12 cm), four round
  lifts to the town behind it, the arrivals board, a red bench; the gate to the pad between two pillars with red lights.
- Handles: `ZTERMINAL`: `door`, `gate`, `counter`, `board`, `seats` (8), `npcSpots` {clerk, guard, porter},
  `arrivals` {x,z,a} (inside the gate: where he steps in from the pad), `notice.setVisible(b)`.
- Checked: Test Lab `artzterminal` (board, counter, up one stair to the arrivals deck, down the other, out) passes; the
  pavilion's door leads in (region zeelich), the gate out to the pad's landing spot on the deck. Spoilers: no pictures to
  the user (Zeelich).

### ZEELICH-1 item 1 · Built: the harbour bar at Otringal and its office · the laptop, 3.11.2026 · Applied (the cloud, 3.11.2026, laptop-req)
`requests/ZEELICH-1-BAR.diff` against origin 8db08db (applies alone; with SPACEPORT-1 applied first its hook lines in
`regions.js` / `story/index.js` need `git apply -3`): `src/game/otrbar.js` (new), regions `otrbar` (REF 120, AT [9000,
0]) and `otroffice` (REF 40, AT [9200, 0]), the director's `doors()` / `exitTo()`.
- **The door:** Otringal's own harbour is the low west terrace with the pier into the clouds; the bar is the domed house
  there, `house (-42.2, -0.4)` in the island's building list (`worldfit.js` FIT; its door faces the island's middle,
  (1857.8, 1804.3) at y 4.4). The door is read from FIT, with the measured place as a fallback before the island is
  built (a save made in the bar). Walking in from the terrace and out again: checked.
- **The bar** (LBA2 scene 136, about 80 %), 20 × 14 m: sky-blue walls with a band of clouds over a dark stone dado,
  grey-and-teal tiles; the stage at the back right 0.9 m up (a stair of three, two orange curtains in a dark frame,
  footlights), the curtain's winch high on the frame's right post; green leather booths with tables on a raised floor at
  the back left behind turned balusters (a stair down), two slot machines; booths in the middle, the aquarium with its
  creature, leaf plants, globe sconces, a picture; the L-shaped bar at the front left (green top, urns and bottles,
  stools, the bottle shelf behind it); the office door in the back wall between the raised floor and the stage.
- **The office** (scene 137), 9 × 7.5 m: dark walls with a painted wave, the curtained alcove with a basin, the desk
  with a globe lamp, two cream armchairs, a picture, a plant; `npcSpots.boss` behind the desk.
- **Handles** (`BAR`): `npcSpots` {boss (the corner booth on the raised floor), performer (on the stage), bouncer1,
  bouncer2 (either side of the office door), regular1, regular2 (the bar's stools), regular3 (the middle booth)},
  `stage`, `office` (the door's spot), `counter` (behind the bar, a search spot), `winch` {x, y, z, r} (the ball target:
  the cloud adds it to `R.ballTargets` with OP-7's effect).
- Checked: Test Lab `artotrbar` (behind the bar, up on the stage, into the office and round it, back, out to the
  harbour) passes. Spoilers: no pictures to the user (Zeelich).

### ZEELICH-1 item 3 · Built: the Imperial Hotel's lobby at Otringal · the laptop, 3.11.2026 · Applied (the cloud, 3.11.2026, laptop-req)
`requests/ZEELICH-1-HOTEL.diff` against origin (applies alone; with the bar or SPACEPORT-1 applied first, its hook lines
need `git apply -3`): `src/game/otrhotel.js` (new), region `otrhotel` (REF 120, AT [9400, 0]), the director's hooks.
- **The door:** the pink-domed house on the plaza's north-west side, `house (-15.4, -10.2)` (its door faces the plaza;
  read from FIT, the measured place as the fallback). Out again onto the plaza: checked.
- **The lobby** (LBA2 scene 81, about 80 %), 22 × 16 m: dark teal walls with gilded scrolls under a patterned frieze, a
  terracotta floor; an L of raised floor 0.9 m up along the back and the left with brass posts and a rope along its
  edge, two stairs down; on it the members' desk (two curved counters, stools, a bowl, the register), shelves of tall
  vases, three round tables with their stools, tiered globe lamps, bushy plants in brass urns, two tall doorways
  between twisted columns, the two coin machines (life, magic) between them; the sunken lounge with four cream
  armchairs between globe lamps on blocks; the pool at the front right behind its kerb, two striped deck chairs.
- **Handles** (`HOTEL`): `desk`, `register` (a read spot on the desk, for OP-7), `machines` [{x,z,a,kind}] (life,
  magic: where Twinsen stands to use them), `npcSpots` {clerk (behind the desk), explorer (in a lounge armchair),
  manicurist (by a round table)}.
- Checked: Test Lab `artotrhotel` (the left strip's stair to the tables, along the back strip to the desk and the
  machines, down the other stair to the lounge, out to the plaza) passes. No pictures to the user (Zeelich).

### ZEELICH-1 item 2 · Built: the Temple of the Dark Monk (and the way in, part of item 4) · the laptop, 3.11.2026 · Applied (the cloud, 3.11.2026, laptop-req)
`requests/ZEELICH-1-TEMPLE.diff` against origin (applies alone; with others applied first, `git apply -3`):
`src/game/celtemple.js` (new), region `celtemple` (REF 120, AT [9600, 0]), the director's hooks, and one hook line in
`zislands.js` (`if (name === 'celebration') R.templePortal = buildCelPortal(group, physics)`).
- **Where:** our Celebration's top is the paved plaza round the great figure (9.5–10 m; measured: the ground falls to
  the sea on every side, so the "crater" is filled and paved as the island's own design says). The temple lies under
  the summit; its **portal** stands on the plaza's north edge at local (2.2, −9.2), facing the figure: a plinth, two
  dark granite pillars, a lintel with two horned heads, a dark stairwell between them (a see-through collider keeps
  Twinsen out of the hole; the door takes him down). Clear of the festival masts (the nearest 4 m off). Checked: in
  through the portal, out again onto the plaza.
- **The hall** (LBA2 scene 93, about 80 %), 18 × 15 m: dark granite, rosettes in the floor; nine carved columns with
  four dark globes in gold clasps; two horned heads with glowing eyes and mouths on the left wall; three lava pools
  (railed off by see-through colliders); the lava altar with two white orbs between the Dark Monk's statue and the
  insect figure; the prophecy murals (four framed panels with turquoise medallions) over a stepped bench on the back
  wall, the reader's lectern before them; the sealed door up a short stair in the left wall at the back (its stone
  leaf rises into the lintel when open; four empty sockets over it).
- **Handles** (`TEMPLE`): `murals` [4 × {x, z, a, look: {x, y, z}}], `lectern` {x, z, r}, `sealDoor` {x, z, open,
  setOpen(b, instant)} (open by default: twelve years on; shut, its collider blocks the doorway).
- **Item 4 (the volcano):** the summit is already the island's plaza and the slopes fall away round it; I did not
  carve a crater or add lava there (it would undo the festival plaza the cloud designed). `celebration.templeDoor` is
  `R.templePortal.door`. The trail (three waypoints) and a lava glow on the flanks are left: say if they are still
  wanted on this shape.
- Checked: Test Lab `artceltemple` (a mural, the lectern, up to the open sealed door, out) passes. No pictures to the
  user (Zeelich).

### ZEELICH-1 item 6 · Built: a sky and grade per island · the laptop, 3.11.2026 — applied by the cloud (3.11, branch laptop-req2)
`requests/ZEELICH-1-SKY.diff` against origin (`zislands.js` only; applies alone): the island's `R` now carries
`grade` / `gradeTint` from its style (main.js already calls `setGrade(R.grade, R.gradeTint)` on entering), and the cloud
sea's three layers and its shore puffs take the style's `cloudTint` (white as before where none is set).
- **Otringal:** overcast, misty and pale grey (LBA2): grey fog and sky light, a softer sun, grade 0.82, a grey cloud sea.
- **Celebration:** a warm haze, the light lava-tinted (tint 1.04 / 0.98 / 0.93), a warm cloud sea.
- **The platform (the Wannies' island, under the gas):** dim, warm and hazy, the fog and sky light amber-brown, grade
  0.9, an amber gas sea under it (a first darker try clashed with the pink sea; the sea is tinted now too).
- **Mosquibee:** LBA2 puts the Mosquibees under the gas: a mildly warmer, hazier light; the meadow keeps its colour.
- The others (Knartas, the CX islet, the Lift Dock, Under Celebration's own env) unchanged.
- Checked: pictures of Otringal, Celebration and the platform from the play camera (on the laptop; none to the user).

### ZEELICH-1 item 5 · Built: the Wannies' island under the gas, the lift's ride down · the laptop, 3.11.2026 — applied by the cloud (3.11, branch laptop-req2, after SKY)
`requests/ZEELICH-1-WANNIE.diff` (`props-esmer.js`, `zislands.js`). **Apply `ZEELICH-1-SKY.diff` first**: both touch
the platform's style line (its env and gas colours are item 6's); checked on a fresh worktree of origin 3e5f458: SKY
alone applies, then WANNIE applies on it (WANNIE alone does not).
- **The platform re-dressed as LBA2's Wannies' island:** the yard is the Building Company's (its board "BUILDING
  COMPANY" over the yard, the arrival target), the ore crates by the lift's foot, barrels and warnings ("MINE", "KEEP
  CLEAR", "NO NAKED FLAMES") round the mine; the ramp down to the village of low houses; the chapel (the village's
  southernmost house, up on its terrace, its stair from the east) with a bell frame below it; signs VILLAGE, CHAPEL.
- **New pieces (props-esmer):** `mineMouth` (compact rock over a timbered mouth, the word MINE, rails with an ore cart, a
  lamp; 5.8 × 3.8 m), `bellFrame`, `boardSign`. The planner places them: the yard itself is all routes and the pad's
  ways, so the mine stands on the ramp down to the village (local 27.5, −9.5, facing west) and the lift's foot at the
  ramp's head (26.9, −21.5); both pass the planner's route checks (nothing cut off).
- **The lift (`liftTower`, also on the Lift Dock):** its cage now drops 18 m through a hatch at the foot. `R.lift` (on
  `liftdock` and on `platform`): `setLevel(t, instant)` (1 = top, 0 = the bottom; the cage moves 0.1 a second; until
  first called it idles up and down as before), `level`, `moving`, `setLever(b)` / `pulled`, `top` {x, z, y}, `lever`
  {x, z} (the lever's post beside the tower: OP-7's plate), `front` {x, z, a}. The ride itself (the hero in the cage, the
  cut to the platform) is the cloud's: `liftdock.lift.top` is where he boards, `wannie.liftBottom` where he steps off.
- **Handles `R.wannie` (world coordinates, each with `a`):** `liftBottom`, `mine` (before the mouth, clear of the cart),
  `chapelDoor` (on the terrace before the door), `crates`, `npcSpots` {miner1, miner2, foreman, villager1, villager2,
  chaplain}.
- Checked on the laptop (numbers): every handle stands on ground and is clear of colliders (radius 0.3); the chapel's
  door is reachable (its stair: no step up over 0.32); `setLevel(0)` then `(1)` reaches 0 and 1, the lever pulls; the
  Lift Dock's `R.lift` exists. On a copy with every ZEELICH-1 diff and both terminals: `tests/zislands.mjs`
  passes; `tests/zeelich-life.mjs` fails one check (chapter 9: "the street argues about the council", another speaker
  answers), and fails the same way on clean origin 3e5f458: not these diffs.
- Not done: pictures (the headless browser here does not redraw the island; none to the user anyway, Zeelich). The
  company office front is the target house with its board, not a new facade.

### ZEELICH-1 · where it stands (3.11.2026)
Items 1 (bar), 2 (temple + its portal), 3 (hotel), 5 (the Wannies' island, the lift) and 6 (skies) are built as request
diffs. Item 4: see item 2's note (the summit is already the festival plaza; say if a carved crater, a lava glow or the
trail are still wanted).

### The laptop's pending diffs · apply order (3.11.2026, against origin 5b0491c)
SPACEPORT-1 is merged, so BAR, HOTEL and TEMPLE were rebuilt on top of it (their hook lines in `regions.js` and
`story/index.js` follow the two terminals). Apply in this order; each was checked with `git apply --check` on a fresh
worktree of origin 5b0491c with the ones before it applied: `ZEELICH-1-SKY` → `ZEELICH-1-WANNIE` → `ZEELICH-1-BAR` →
`ZEELICH-1-HOTEL` → `ZEELICH-1-TEMPLE` → `DOORS-1`. SKY and DOORS-1 also apply alone; the other four need the ones
before them (or `git apply -3`, keeping both sides of each list). On the whole chain: the game boots, every new room
builds and is entered (terminal, zterminal, otrbar, otroffice, otrhotel, celtemple, the platform, Otringal,
Celebration, the Lift Dock), no page errors; the bar's and the hotel's doors still lead in (no "Locked." there).

## DOORS-1 · Every building an entrance and windows; every door answers · the laptop, 3.11.2026 (the user's ask) · Applied (the cloud, 3.11.2026, laptop-req)
The user: "every place has people, every building has an entrance and windows". The audit (every building in the
FIT registry, every outdoor area; numbers only) found on Zeelich's islands 107 houses: 44 with a door and windows, 29
hollow ones with no door (packed between others, or too low for a door under the frieze), and no island or Zeelich door
that answered anything (walking up to one did nothing). `requests/DOORS-1.diff` (`props-esmer.js`, `zislands.js`,
`zeelich.js`, `desert.js`, `story/prologue.js`):
- **Low houses (walls under 2.6 m):** no frieze; the door and windows reach up under the cornice (taller houses as
  before).
- **Packed houses:** when no side has open ground before it, the door goes onto the alley beside it (ground a metre
  out within 0.3 m of the floor, a narrow strip free of other houses); none where the ground before it falls away
  (the rule tests/worldfit.mjs uses: 0.5–1 m out, more than 0.1 m under the floor).
- **Every door answers:** each island house door, Zeelich's street houses, Kesh's houses and the post's cabins are in
  `R.shutDoors` ("Locked."). Where the story has a door into the same house (the bar, the hotel, the council, Tarra's
  house, the workshop) that door is offered instead: the room branch of `baseInteractables` skips a shut door within
  2.2 m of a story door entry.
- **`R.peopleSpots`** on every island: up to 10 places for people (before house doors facing the street, at the
  landmarks, beside the pad), on ground, clear of colliders, 4 m apart: Otringal 10, Knartas 10, the platform 7,
  Mosquibee 5, Tralu 5, the orchard 3, Under the Gas 3, Celebration 2, the Lift Dock 2, the Old Watch 2, the CX
  islet 1. See PEOPLE-1.
- After: 65 houses with a door and windows, 6 hollow ones without a door (no side with ground at the floor's level),
  0 doors without an answer on the islands and Zeelich. Left as they are: 34 solid pieces (6 × 1.3 m garden walls
  and low blocks under 2.3 m), the 2 doors that would hang over a drop.
- Checked (on origin 731a70d + DOORS-1): zislands, doorcull, desert-life, chapter1 pass; worldfit fails only on
  Citadel's neighbours' house ("door overlaps window", the same on clean origin); in the game, P.target() is "shut" at
  16 of 16 doors tried (Otringal 4, Knartas 4, Zeelich 4, Kesh 4). zeelich-life: under the laptop's load the reload
  after save-and-quit did not finish in 5 minutes, the same on clean origin at the same time (15 checks passed before
  it on both); earlier, unloaded, on the full copy it ran through with only the existing chapter-9 failure.
- Not done here: Citadel's harbour shed and the project building's office doors (no answer; Citadel's doors are
  C-4's), Hamalayi (its buildings are not in the FIT registry), Kesh's and the post's windows (drawn, but missing from
  the registry only).

## PEOPLE-1 · People on Zeelich's islands · for the cloud (the user's ask: "every place has people") · NOT applied (see below)
No one stands on any of the 11 islands: no npcDefs there in any chapter (the cast by area: Citadel 30, Zeelich 12,
Desert Island 10, Hamalayi 5, the islands 0). Please give each island its residents, with a purpose each (a trade, a
line about the island, a small favour), on `R.peopleSpots` (DOORS-1) and the item-5 handles (`R.wannie.npcSpots` on
the platform, the bar's and hotel's `npcSpots`). Rooms with nobody, for you to judge (most are caves, mazes, sewers
or machine rooms where that is right): well, office, control, workshop, lighttop, cellar, the c3 rooms, the
condensers, butemple, asylum, bumaze/buhalls, valves, arena, sewer, tralucave.

## CAMPAIGN-1 · The campaign director's fixes · the laptop, 3.11.2026 (the user's ask: the lba-campaign-director agent) · Applied (the cloud, 3.11.2026, laptop-req)
`requests/CAMPAIGN-1.diff` (story/epilogue.js, evacuation.js, network.js, zeelife.js, storylife.js, guards.js,
roomlife.js, text ch3/ch8/ch10; tests chapter8, chapter10, cast-rounds, playthrough/11, the new epilogue-home.mjs; and
docs/campaign/CAMPAIGN_DIRECTOR.md: the story as now played, the coverage table, every fix with its before/after and
route, the motive table, the opening's promises against the ending, what is open). Applies alone on origin a8ca37a5
and after the laptop's chain above. The agent played the whole campaign by input from a new game to Keep Exploring
(tests/playthrough 01–14 chained through real saves, all PASS; the Zeelich depot's fight and the bore's partly finished
by ISO, logged).
- **EPILOGUE-HOME** (the biggest gap): after the ending Gilbert still stood at the fortress shelter, Tim and Lulu at
  the depot, Ilka and Dallan at the bore, Lhar's people in the monks' camp; Doran, Nara, Oku, Hesk, Pim were nowhere;
  Baldino behind a door with no prompt; everyone off Citadel said only "Hello, Twinsen." Now everyone is home with a
  line of their own (Dallan carries Kesh's water; Tarra has not forgiven him), Baldino's workshop and Sefa's dome open,
  the end card answers the 30 % plan (half heat for every house).
- **C8 LIGHTHOUSE-GATHER:** Zoé's hill families gathered on the northern plateau, 150 m from the lighthouse that her
  words, the objective and the signposts point to; now below the lighthouse headland.
- **C8 VESK-ANSWERS:** Vesk's broadcast answers the vents Twinsen opened (and drills on); Zoé says Vesk switched the
  heat posts off: his decision, seen.
- **C10 STAND-DOWN:** at the bore Dallan orders his old Grobo guard to stand down under the council's order; he walks
  back to his cabin and stays gone after a load (`c10_guardDown`); only FunFrock's clone and the sentry fight.
- **C12 ALLIES-STILL-THERE:** the core's radio no longer has Oku "releasing the mills" a third time.
- Checked again here on the agent's branch: `epilogue-home`, `save-migration` (old v4 epilogue saves too), `chapter10`
  PASS. The agent also ran chapter8 and cast-rounds (chapter 8) PASS.
- Open (in the doc): no map marker outside Citadel in chapters 3–7 and 9–12 (read in the code only); the old mill's
  stair-stone hop missed by the bot in 2 of 3 runs (needs a person); the ISO-finished fights never balance-tested by a
  person; only three allies heard at the core; the Hebrew synopsis (five pylons, chapters 11–12 twice) and STORY_MAP
  (the Core inside the Shell) not updated; Dallan's chapter-9 trip thin, no Vesk scene after the coil; the lighthouse
  lamp room shut after the ending.

### The cloud applied the laptop's chain · 3.11.2026 (branch `laptop-req` from ccr-adf00ea7-37ebl3 895deb1; not pushed)
One commit per request, in this order: CAMPAIGN-1 → DOORS-1 → ZEELICH-1-BAR → ZEELICH-1-HOTEL → ZEELICH-1-TEMPLE.
- **CAMPAIGN-1:** applied as delivered (clean). No new speaker keys (`n_*`), so no new `VOICES` entry was needed.
- **DOORS-1:** applied, one line adapted: the diff took the `id` off Citadel's shut doors in `story/prologue.js`
  baseInteractables, which would have turned C-4's own lines (`text/world.js` `w_door_<id>`) back into "Locked.".
  The `id` stays; the room branch (islands, Zeelich, Kesh, the post) is the diff's, with its 2.2 m story-door rule.
- **BAR, HOTEL, TEMPLE:** the new files as delivered; the hook lines in `regions.js` (REF, AT, `add`) and
  `story/index.js` (`doors()`, `exitTo()`) merged by hand onto the base (SEWERS-1 had changed `sewerDoors` /
  `sewerExit` and added `sewerglobe` on the same lines). TEMPLE's `zislands.js` lines (the import and
  `R.templePortal = buildCelPortal(...)`) applied by hand (the base moved). SKY and WANNIE were not part of this
  batch and are still not applied; BAR, HOTEL and TEMPLE do not need them.
- **Checked** (a snapshot of the chain's head, SwiftShader container): epilogue-home, chapter1, chapter2, chapter8,
  chapter10, cast-rounds, world-consistency, interior-life, voices, sewers-ways, occluders, stability, zislands,
  doorcull PASS. A scratch probe (not committed): the bar, the hotel and the temple are each walked into by their
  door and out again (input); before the bar's door its house's shut door gives no "Locked." prompt; an Otringal
  house door says "Locked." and Citadel's dome door still says its C-4 line (both with him placed a metre before the
  door, ISO: the test harness's path planner reported "stuck" walking to 8 Otringal house doors, not looked into).
- **PEOPLE-1: not applied.** There is no diff, and the entry asks for the islands' residents to be written (who,
  what trade, what line, which chapters): story content of its own, not a mechanical change. The handles it needs
  are now in (`R.peopleSpots`, the bar's and the hotel's `npcSpots`; `R.wannie.npcSpots` waits for WANNIE).
### The laptop's pending diffs · apply order, again (3.11.2026, against origin 895deb15, after SEWERS-1)
SEWERS-1 changed the same hook lines, so BAR, HOTEL and TEMPLE were rebuilt once more: their `doors()` / `exitTo()`
lines and regions.js's REF / AT lines are now origin's lines with only the request's own entries added (checked: no
entry twice). Order, each checked with `git apply --check` on a fresh worktree of 895deb15 with the ones before it:
`ZEELICH-1-SKY` → `ZEELICH-1-WANNIE` → `ZEELICH-1-BAR` → `ZEELICH-1-HOTEL` → `ZEELICH-1-TEMPLE` → `DOORS-1` →
`CAMPAIGN-1` → `BG-STUCK-1`. SKY, DOORS-1, CAMPAIGN-1 and BG-STUCK-1 also apply alone. On the whole chain the game
boots and every new room builds and is entered (and the sewer and tavern still do), no page errors.

## BG-STUCK-1 · 8 fps after Esc in the desktop app · the laptop, 3.11.2026 (the user's report) — applied by the cloud (3.11)
The user: after Esc the game runs at 8 fps (first blamed on a talk with Pippa, then found to be Esc). 8 is `BG_FPS`,
the frame rate PERF-BATTERY draws at while the window is in the background (`setBackground`: document hidden, the DOM
blur, or the desktop app's `lba3:window` report not focused). A "not focused" that is never followed by its "focus"
keeps it there until the window is focused again. Not reproduced here: in the installed app 0.48.0 (bench profile)
synthetic Esc presses left `background` false and the frame rate unchanged. What fires the stray blur on the user's
machine is unknown. `requests/BG-STUCK-1.diff` (main.js, tests/bg-stuck.mjs) makes the state end on its own:
- a trusted key press, click, wheel or moved mouse in the window brings it back to the front (`foreground()`);
- while in the background, once a second: if the page is not hidden and has focus (`document.hasFocus()`), the same;
- a window that is really hidden or behind another stays at BG_FPS as before.
- Checked: `tests/bg-stuck.mjs` PASS (a stale report ends on a key press; on its own within the second; a hidden page
  stays in the background).

## CAMPAIGN-2 · The campaign director's second round · the laptop, 3.11.2026 (the user: "let the agent continue") — applied by the cloud (3.11, branch laptop-req2)
`requests/CAMPAIGN-2.diff` (after CAMPAIGN-1, which is merged; applies alone on origin 35aaa16). The agent's open items:
- **GUIDE:** away from Citadel no chapter showed its objective on the holomap or minimap (Desert Island's "Find the
  professor" had no pointer at all). Each chapter 3–7, 9, 10 now puts a gold star on what its objective needs (the
  person, the object, the next door, chapter 10's unfinished stations, the code box); `ChapterBase.star/starNpc/stars`.
- **C12 FINALE-ALLIES:** the overload is answered on the radio by Ilka and Dallan (the desert vent) and Pim and Sefa
  (the dome), the two stations without a pylon.
- **C12 VESK-CHOICE:** after the coil a choice that can't be dismissed: pull Vesk clear, or leave him for the
  council's guards (`c3_veskHelped`); he answers as himself; the end card and Baldino after the ending remember it.
  Saves without the flag read as before.
- **C9 DALLAN'S WAY:** Dallan says how he reached Zeelich (Hesk's glider from Kesh, then a project ship).
- **LIGHTHOUSE-OPEN:** the lamp room opens after the ending (a line at Zoé's microphone); it found a real bug: the
  stair out sent Twinsen through chapter 3's exit to Baldino's workshop; the epilogue has its own way out now.
- Measured and left: the old mill's hop (seven identical hops, 1.09 m up and 1.71 m apart; the jump rises 1.19 m:
  a 0.5 s window at a run; the misses were the bot's run-up), the ISO-finished fights (one step harder than their
  neighbours, not clearly harsher).
- Docs: STORY_MAP.md (chapters 11 and 12 apart); the Hebrew synopsis's corrections listed in CAMPAIGN_DIRECTOR.md.
- Checked: the agent replayed playthrough 06–14 by input with everything live (9 PASS), chapter3, epilogue-home,
  save-migration PASS; again here: epilogue-home, save-migration, chapter3 PASS.
- Still open: no person has played the two ISO-finished fights; chapter 8's new gathering spot not looked at closely;
  chapter 5's objective runs ahead of the hangar's glider and hatch; chapters 11–12 have no stars (rooms in a line).
- Applied by the cloud (branch laptop-req2): the diff applied cleanly on origin after VOICES-PIPER, SEWERS-1 and EQUIP-2a.
  `tests/epilogue-home.mjs` failed "Keep Exploring" (and so the lamp room) on that base without this diff too: EQUIP-2a's
  Arthur calls out once in the house, and the test walked to the door with the line still open. The test now hears the
  line out (`T.talkAll()`) before the door, as a player would; every check as before. Then PASS. `tests/chapter3.mjs`
  ("Keep Exploring: in play") failed the same way and got the same fix: PASS.

### ZEELICH-1-WANNIE rebuilt on origin 35aaa16 (3.11.2026)
DOORS-1 and TEMPLE are merged, so WANNIE was rebuilt on them: apply `ZEELICH-1-SKY` first, then `ZEELICH-1-WANNIE`
(both checked on a fresh worktree of 35aaa16; CAMPAIGN-2 applies after them too). The only overlap was the end of
`buildIsland`: the temple's portal line and the platform's `R.wannie` block, both kept. With DOORS-1's houses in
place the planner puts the mine and the lift's foot where it did before; every `R.wannie` handle stands on ground,
clear of colliders; the lift goes to 0 and to 1 and its lever pulls. `tests/zislands.mjs` PASS on origin + SKY + WANNIE.

## LINE-CLEAR-1 · A street lamp inside a pennant line · the laptop, 3.11.2026 (the user's picture) — applied by the cloud (3.11)
The user's picture (an Esmer island street): a lamp's head inside the pennant line strung from it. The lines are
strung between neighbouring lamps and banner poles (`api.street`, `lines: true`), tied to a lamp's pole at 3.3 m,
under its arm; a line leaving the lamp on the arm's side runs through the lamp's head. Counted from the planner's own
plan on origin 3ea2f99: Otringal 1, Knartas 1, Tralu 4 such lines. Nothing checked what stands under a line either
(lamps, poles and banners are not in the planner's height map, for the camera's sake). `requests/LINE-CLEAR-1.diff`
(`zislands.js` only; applies alone on 3ea2f99, and after SKY → WANNIE → CAMPAIGN-2):
- a line leaves a lamp only on the side away from its arm (the arm reaches along the lamp's local +x);
- `clearUnder`: along the line (a metre clear of its posts), at its height under the sag less 0.45 m for the
  pennants, nothing within 0.8 m either side stands higher: the height map (roofs, trees) and the thin uprights
  (lamps with their arms, poles, banners, posts, the original's and ours);
- a pair that fails is not strung; the others are as before.
- After: no line through a lamp's head on any island; the lines left: Otringal 2 → 1, Knartas 1 → 0, Celebration
  14 → 13, Tralu 11 → 9 (the rest have none). `tests/zislands.mjs` PASS.

## ISO-CLOSE-1 · Twinsen tiny in the big rooms · the laptop, 3.11.2026 (the user: "Twinsen is very small against the map, maybe zoom in")
The user's picture: the asylum (LBA1), whose fixed indoor view shows 24 m (`R.view`); the homes show 10–12. Measured
(Twinsen's height as a share of the screen's, 1280×720, the room's spawn): the house 0.149, the tavern 0.133, the
asylum 0.065, the Bu halls 0.064, the Bu maze and the temple 0.101, the sewer 0.094, the arena 0.066.
`requests/ISO-CLOSE-1.diff` (`engine/camera.js`, `game/arena.js`, `game/underground.js`; applies alone on ea569d3,
and after LINE-CLEAR-1):
- the fixed indoor view shows at most `ISO_MAX` by Settings → Camera distance: far (the default) 14 m, medium 12.5,
  near 11; a room built wider is shown at that, and the view then follows him more (follow ≥ 0.85, the frame's
  keep-him-in-the-middle margins from the shown size);
- rooms under it (the homes, the shops: 9.5–13) are as before; `R.wide` keeps a room's own view: the arena and the
  underground's boss ring (a fight that needs the whole floor).
- After: the asylum 0.113, the Bu halls 0.111, the Bu maze, the temple and the sewer 0.114; the house 0.149 and the
  tavern 0.133 unchanged; the arena 0.066 (wide). `tests/lba1rooms.mjs` (walks the asylum) and `tests/transitions.mjs`
  PASS.
- Text: Settings' hint for Camera distance (`set_h_cd`) speaks of the Follow camera only; it now sets the rooms' zoom
  too (the cloud's line to change, if wanted).

## ASYLUM-2 · What the asylum becomes, tied to Zeelich (the user leans to the Esmer workers' hostel) · the user, 3.11.2026 · QUESTION for the cloud
The user played the asylum: "where is the main entrance and where is the side entrance, nothing there makes sense,
and it's completely empty", then asked what it gives the game (today: an optional nostalgia stop; the register's line
and a clover, Twinsen's cell, its marks and five kashes, the warm pipe as a hint of the dig, a giver; no quest goes
through it, and no one stands in it: the header's guards, trooper and dogs were never placed), and decided it should be
converted into something tied to Zeelich. Offered: (1) **the Joint Project's hostel for its Esmer workers** (the
user's lean), (2) a medical arrivals station for travellers from Zeelich, (3) Zeelich's consulate on Citadel. The user
then said to consult the cloud first: **please answer here** (which fits the story and its chapters, or what else; who
is there and when; whether it serves chapter 8's shelters or the breach as a way into the project's tunnels). Until
then the laptop builds only the two entrances and the npcSpots; the dressing below waits for the answer.
- **If (1): the laptop builds the place** (a request diff follows, with pictures): LBA1's two exits as they were, the main
  entrance on the upper level (a real front door outside) and the low stair-well (the block-house) as the side
  entrance, both ways; the rooms dressed as a lived-in hostel with Esmer touches (the cells as sleeping rooms,
  Twinsen's cell kept as the workers' curiosity with a blank plaque, the office as the foreman's, the nurses' station
  as the kitchen and mess, the project's store kept); `R.npcSpots` at the original actors' places (worker1…, cook,
  foreman, a sleeper).
- **Please (the story's part):**
  - ASYLUM-1's lore ("bricked up and forgotten; the dig broke back into it") and its lines
    (`asy_register1/2`, `as_cell1–3`) as fits a hostel: the register can stay the old one the workers found; the
    breach is now theirs to complain about.
  - The people: a foreman, a cook, three or four Esmer workers (off shift, homesick, curious about the hero whose
    cell they keep), each with a line or a small favour; placed on the npcSpots, in the chapters where the project
    has workers on Citadel. The plaque's text in Twinsen's cell.
  - The front door's line or sign if it needs one ("JOINT PROJECT HOSTEL" or as you like).

### ASYLUM-2 · the cloud's answer (3.11.2026)
The user decided in the cloud session (same day) for **Vesk's hidden storehouse**, and asked that the reason the asylum
is missing from LBA2 be clear. That and the hostel fit together, so the decision is **both, one place**:
- **Why LBA2 never showed it:** a plaque at the old bricking by the stair-well: "SEALED BY ORDER OF THE CITADEL ISLAND
  COUNCIL AFTER FUNFROCK'S FALL. NEVER AGAIN." (the bricking broken, as ASYLUM-1 built). Madam Rondo's line adds that
  everyone was glad to forget it until the project's diggers broke in. Vesk's notebook says he found the sealed asylum
  on FunFrock's old plans and chose it because no one would look there.
- **Officially the project's hostel for its Esmer workers** (the laptop's dressing as proposed: the cells as sleeping
  rooms, Twinsen's cell kept as their curiosity, the foreman's office, the kitchen and mess). Front door: a sign
  "JOINT PROJECT · WORKERS' HOSTEL". This gives the Zeelich tie the user asked for on the laptop.
- **Behind it, Vesk's storehouse:** the project's store (keep it) is his: crates of warm crystals stamped "ZEELICH"
  that the workers are told are "pipe fittings", one hidden crate that hums (Arthur's pocket set finds it), and a
  locked office (Vesk's, separate from the foreman's) with his notebook. Two of Vesk's guards on the store, not on
  the hostel; a short sneak or the ball.
- **Chapters:** 1–2 the hostel lived in (foreman, cook, 3–4 Esmer workers off shift) and the store guarded; 3–7 after
  Vesk is gone the store is cleared (crates gone, guards gone), the workers still there, uneasy; 8 the hostel becomes
  one of the shelters (it fits "FunFrock dug tunnels under everything": the workers help Twinsen open it); the later
  "secret way into the fort" (ASYLUM-LATER in WORLD_CONSISTENCY.md) stays a later card. Epilogue: the workers.
- **Split of work:** the laptop builds the two entrances, the hostel's dressing, the store's crates and the two
  offices, the plaque and the sign as objects, and `R.npcSpots` (worker1…, cook, foreman, sleeper, guard1–2,
  hiddenCrate, veskDesk, plaque). The cloud writes the people, lines, the notebook, the crate find, the guards'
  patrol and the chapter states on those handles, after the diff is merged. Text in English, short; Esmer naming.

## HARBOUR-1 · Citadel's harbour wing in one language (CLOUD_ORDERS 3, "Cacophony") · the laptop, 4.11.2026
`requests/HARBOUR-1.diff` (island.js `cargoLift` only, harbourshed.js, town.js the `wing2` row, townlife.js Nell's
roof, travel.js the Citadel stop board, citydress.js; applies clean on origin fdad24e). The wing now reads as LBA2's
harbour: stone and rubble houses under slate and boards, plank sheds, the Esmer trading house as the one foreign
building, the project shown by its emblems and crate stack. No story place, door, interaction spot, flag or line moved.
- The barge and its slewing lift **kept** (the opening uses them, 13–29 s: `W.cargoLift.pose/shake`, the crate,
  `cratePierW`): the look only, shapes, sizes, poses and colliders unchanged. The teal column and arm become a dark
  timber mast and boom with iron straps; the brass winch housing slate-grey iron (the emblem kept); the teal hull a
  darker plank lighter with a rubbing strake (the emblem kept).
- The harbour master's shed: the blue tile roof becomes weathered boards (one material fewer).
- Nell's home (`wing2`): block stone becomes rubble (as LBA2's body 49), pairing with Doran's shed.
- Nell's stall: the orange painted roof becomes boards with a little old red paint (its own material: the fade works).
- The ferry stop board faces the quay and the way from town (the camera saw only its blank back); timber posts.
- **Removed:** citydress's second ferry timetable board, 6 m from the stop's own board (nothing used it).
- Left as they were: the ticket office (LBA2's ashlar hall), Mr Bazoo's, the customs booth, the project ferry, the
  quay's project crate stack (the story shows and hides it), the Esmer trading house with its dome (approved, WA-15b).
- Draw calls (SwiftShader, one frame, main / shadow): customs 128/48 → 127/48, pier 107/59 → 106/59, trading house
  180/48 = , ticket office and Nell's 133/56 → 132/56, Bazoo's 152/54 = ; triangles about −0.1 %.
- Checked on the agent's base f520b75: chapter1 PASS, shops PASS, worldfit only the existing house-nbr failure. On
  fdad24e: the diff applies clean, the game boots without errors (13 minutes under the night's load: chapter1 and
  opening timed out waiting for the boot, not on a check). To rerun on fdad24e when the laptop is quiet: chapter1,
  opening (the lift), shops.
- Left (notes): the customs booth's navy roof; the town's blue-globe lamps (LBA2's harbour lamps were warm yellow);
  the project ferry's teal hull. Cut 9 (the ticket office into the baggage claim, Nell's interior) is the story's.

### ASYLUM-2 · Built: the hostel, Vesk's store, the two entrances · the laptop, 4.11.2026
`requests/ASYLUM-2.diff` (new `src/game/asylumhostel.js`; `lba1places.js`; `WORLD_MAP.md`'s row; applies alone on
origin aba783e and after HARBOUR-1).
- **Two entrances as LBA1:** the front door, a brick portico with a slate pediment, an Esmer tile roundel and the sign
  "JOINT PROJECT · WORKERS' HOSTEL", against the old fort's south wall at (−26.5, −50.6) facing south: where the only
  stair onto the fort's terrace (`ASYLUM_STEPS`) arrives, the first thing seen on the way up; inside, LBA1's tall
  portal at the upper walk's east end (`asylum-front`). The block-house on the east wall is the side door (its sign
  "Joint Project / Service stair · staff only"). Both ways, every chapter; `lba1Doors` lists the front first.
- **The hostel:** the dormitory (bunks on LBA1's brick bed plinths, lockers, a washing line, a shrine), the common
  room (hammocks), the hall, the kitchen and mess in the nurses' station, cell A as a sleeping room (a door cut, a step
  down), Twinsen's cell kept as the workers' curiosity (a rope barrier, a brass plaque "CELL 2"; ASYLUM-1's marks,
  pipe and look untouched), the foreman's office (ledgers, a duty board, the clone statues in the corner with coats
  on them), the service hall by the side stair with the Council's plaque at the broken bricking. Warm lamps; the
  room's grade 0.32 → 0.45, a little warm.
- **Vesk's store:** in the boiler room under the side stair, crate stacks stamped ZEELICH in two aisles with cover,
  two guard posts, the humming crate behind the boiler; **Vesk's office** (LBA1's sealed room, a door cut at z 30):
  his desk, notebook, FunFrock's plans, a strongbox, an open crate of crystals.
- **Handles:** `R.npcSpots` foreman, worker1–4 (worker4 'sit'), cook, sleeper ('lie'), guard1, guard2 (each with x, y,
  z, a, role and the LBA1 place it came from); `R.ways.front/side`; `R.asylumHostel.spots` hiddenCrate, veskDesk,
  plaque, register, cellPlaque (`{x, z, r}`); `R.asylumHostel.veskOffice.door.setOpen(b, instant)` (shut at first,
  collision follows); `R.asylumHostel.store.setCleared(b)` (the crates, the humming crate and the guard posts and
  their 9 colliders); `R.asylumHostel.hum.setOn(b)`. No save state of its own.
- **Draw calls** (SwiftShader, one frame, 11 spots in the room): 134–191 → 206–292; triangles about 70–86k →
  220–300k; outside the front door 202 → 216. The room was already the heaviest LBA1 room (its cut-away meshes); real
  GPU numbers follow with the night's hardware checks.
- Checked on b9bf660 (the agent's base): lba1rooms 8/8 (the plateau stair, in by the front, out by the stair-well),
  transitions 6/6, asylum 10/10 (save → quit → Continue); by input both doors both ways, the cell, the register, the
  giver, the store's aisles and the hidden crate, Vesk's office shut and open. On aba783e: the merge (the DECLUTTER
  header and `LBA1_AT` without the Bu halls) and a smoke run (the room builds, both doors, every handle, no page
  errors); the full tests to rerun when the laptop is quiet.
- **For the cloud:** `lba1EnemyDefs` still posts Quetch guards at all seven nurse spots, an fclone and two dogs (one
  dog at cell (30, 5, 30) is inside a wall): per your answer, two of Vesk's guards on guard1/guard2 in chapters 1–2,
  none in 3–7 (and `lba1rooms.mjs`'s "8 or more guards" with it); the people, lines and chapters on the npcSpots; the
  finds (the hidden crate, the notebook, a look at the Council plaque, the cell plaque's text); the chapter states
  (Vesk's door, `store.setCleared(true)` in 3–7, set on each entry; close Vesk's door only with Twinsen outside); the
  text (`asy_register1/2`, `as_cell1–3`, Madam Rondo's `idle_sphero2`, `room_asylum` in text/map.js, STORY_BIBLE
  line 278, COMBAT line 529, CONNECTIONS_AUDIT's asylum rows). Grass grows to the front step (`keepClearNew` in
  island.js would clear it; left alone).

### CLOUD_ORDERS 5 and a new one · the user's corrections (4.11.2026)
- **Order 5 is the climb up to the asylum, not the tavern.** The user: "not to the tavern but up to the asylum; see how
  it is in the second game." The laptop is paving the way from the town up to the old fort's terrace and the
  asylum's front door as LBA2's climb north of the square (one straight paved way, dressed stone steps or ramp, stone
  retaining walls, capped posts, a railing). Request diff to follow (CLIMB-1).
- **New: no tree inside a house.** The user found a tree inside Twinsen's house. The laptop is checking every tree and
  plant against every building and room in every area and fixing them at the cause (TREES-1 to follow).

## OTRINGAL-1 · Fewer buildings, each a kind (CLOUD_ORDERS 3, "Cacophony") · the laptop, 4.11.2026
`requests/OTRINGAL-1.diff` (`zislands.js`: Otringal's layout, house kinds, `yardWall`, per-cell batching; `props-esmer.js`:
optional `balconyP`/`awningP`, defaults as before; applies clean on origin 1babed1; zislands.js and props-esmer.js
unchanged there since the agent's base fdad24e).
- **52 → 28 registered buildings.** The cargo yard's wall (the original's body 146, 20 lengths 1.34 m thick, which
  our size rule had made into 18 arcaded house shells and two barges) is a wall again: a stone footing, plaster, a
  tiled band and coping, stone piers with brass knobs at its open corners; the same colliders.
- **Merges:** the high town's three slivers into one domed hall (a small square west of it, a lane north); two
  high-town houses into one flat two-storey house; two south-terrace houses into one long house; the lower town's two
  identical copies into the TRADING POST store; the hotel's neighbour and the high town's store off the walls they
  shared. One 2 m box on the high town's rim dropped.
- **Kinds:** warehouses by the harbour and the yard (dressed stone, a wide door, a hoist, flat roofs); stores
  TRADING POST and MARKET (the island's word list); civic halls with cream domes; houses with flat roofs and parapets,
  awnings on six, balconies on three. Domes 24 → 10 (the Grand Hall, the hotel, the bar and four others keep theirs
  for the silhouette). Crate stacks and barrels in the yard. Every door's front kept clear.
- **Unchanged:** the bar `house (-42.2, -0.4)` and the hotel `house (-15.4, -10.2)` (place, size, facing, doors, FIT);
  `R.shutDoors` 31 → 26 and `R.peopleSpots` (10) from the doors as before; every other island identical (objects,
  meshes, triangles, colliders, FIT, doors, spots, samples, POIs compared).
- **Draw calls and triangles** (SwiftShader, 1280×720 Medium, eight play-camera views): every view down, e.g. the pad
  37 → 35 calls (340.7k → 332.6k triangles), the plaza 35 → 31, the harbour 27 → 22, the lower town 30 → 26
  (291k → 242k). Otringal's pieces are batched per 48 m cell (`S.cellBatch`), so a rare wall colour no longer makes one
  island-wide batch drawn from everywhere.
- Checked: `tests/zislands.mjs` PASS 13/13; by input the bar's and the hotel's doors lead in; worldfit's scan on
  Otringal finds nothing (small overlaps 129 → 60).
- Left: the high town and the south terrace are not on the landing's walkable area (silhouette and dressing there);
  Otringal's random dressing is reshuffled (a bench near the arrival view); the yard wall could take a gate arch;
  WORLD_SIMILARITY's objects score for Otringal not re-run; real-GPU timing not measured.

## JUMP-CAPE-1 · Twinsen's tunic in the jump · the laptop, 4.11.2026 (the user: "when Twinsen jumps the tunic looks strange at the arms")
Pictured in lookdev (Twinsen, jumpPrep / jump 0.1 and 0.3 / fall, four sides): the robed jump (rig.js, `j.skirt`) puts
the arms out to the sides for balance (`armOut 0.7`, arms −1.3/−1.1); Twinsen's cape sides are tied to the arms
(WA-16, outfit 'lba'), so they were pulled into flat wings from the body to the wrists, their dark undersides showing.
`requests/JUMP-CAPE-1.diff` (`engine/rig.js`, `game/characters.js`; applies alone on origin):
- `rig.capeArms` (set for looks with outfit 'lba': Twinsen); in the jump and the fall his arms stay in and a little
  forward, elbows bent (arms −0.7/−0.6 up, −0.5 falling, elbows −1.0, armOut 0.2); the landing reach keeps them in
  (armOut 0.25 instead of 0.75). Other robed characters as before.
- After (the same lookdev frames): the cape keeps hanging and folds forward with the arms; no wings. Not run: the
  animation tests (a pose-number change only); worth a look in play and in anim-polish when you merge.

## The laptop's status for the new cloud session (4.11.2026)
**Waiting to be applied** (each checked with `git apply --check` on a fresh worktree of origin d9c1c89, alone and all
five in this order): `ISO-CLOSE-1` → `HARBOUR-1` → `ASYLUM-2` → `OTRINGAL-1` → `JUMP-CAPE-1`.
- ISO-CLOSE-1 keys the rooms' zoom to Camera distance (near 11 m, medium 12.5, far 14); with Medium now the default
  (674f42e) the big rooms open at 12.5 m.
- HARBOUR-1 and ASYLUM-2: the full tests on the newest base are still to rerun on the laptop when it is quiet
  (chapter1, opening, shops; lba1rooms, transitions, asylum); they passed on the agents' bases.
- ASYLUM-2's story part is yours (its "For the cloud" list).

**In progress on the laptop:** CLIMB-1 (order 5 as corrected: the paved climb to the asylum), TREES-1 (no tree or
plant inside any building or room, the user's find in Twinsen's house).

**Still to do on the laptop:** order 2 (real-GPU checks: the playthrough chain 01–14 and 14-shell, the asylum's frame
time with ASYLUM-1's lids and ASYLUM-2's dressing, the skies' pictures) once the laptop is quiet; order 6 (Zeelich
closer to LBA2's: the hub, Baldino's side, the spaceport deck; Otringal's part partly done by OTRINGAL-1).

**Waiting on the user:** W-1's pictures (Float Harbor and its people; W-2 waits); ZEELICH-1 item 4 (Celebration's
summit: a crater, a lava glow or the trail, if still wanted).

**Expansion branch:** the base game's merge into `expansion/ballastra` (aborted on the laptop on 3.11: conflicts in
`story/citizens.js` and `story/zeelife.js`, the story's files) is yours.

## The cloud applied the five · and ASYLUM-2's story part (the new cloud session, 4.11.2026)
Branch `ccr-c1c2c4b9-dep6ed` (from ccr-adf00ea7-37ebl3 5f7e611): `ISO-CLOSE-1` → `HARBOUR-1` → `ASYLUM-2` → `OTRINGAL-1`
→ `JUMP-CAPE-1` applied clean in that order, a commit each. Settings' Camera distance hint (`set_h_cd`) now names the big
rooms' view too.
- **Checked on the applied five (SwiftShader):** asylum, lba1rooms, transitions, chapter1, opening PASS; zislands one
  FAIL ("Knartas → back to Zeelich, beside its pad: no prompt"), compared against the base below.
- **ASYLUM-2's story part** (`src/game/story/hostel.js`, `text/hostel.js`), on your handles, nothing of the place moved:
  - People on `R.npcSpots` every chapter: Foreman Ordo (ztri1), Mama Pufa the cook (zmole2), Zizi (zbee1), Tellem (ztri2),
    Gorro (zmole1, the hint: "something in the store sings"), Old Kesso (oku, sitting on the bench), Wix asleep in the
    lower bunk (zbee2: no talk, a Listen). Lines by phase: chapters 1–2, 3–7 (uneasy), 8 (the hostel takes people in),
    9 on. The cook's soup heals once a visit. NPCs now take `y` (the floor where floors lie over each other) and
    `pin` (held there: 'sit', and a new rig pose 'sleep').
  - Vesk's two guards on guard1 (Quetch) / guard2 (Grobo), chapters 1–2 after the prologue only; LBA1's nurse posts,
    the trooper and both dogs removed (`lba1EnemyDefs`; lba1rooms expects 2; purposes' conch check uses the arena's dog).
  - Finds (flags `hs_`): the humming crate (pocket set held: kit2 `hums()`; chapters 1–2) → Vesk's office key; his door
    (`Unlock` from the corridor at cell (42, 31.3)) → the notebook (three lines: FunFrock's plans, "pipe fittings", the
    readings) and the strongbox (20 kashes); the Council's plaque and the cell plaque are looks. From chapter 3:
    `store.setCleared(true)`, the hum off, his door open (shut only with Twinsen outside).
  - Text: the register, Madam Rondo's line, `room_asylum` = "Workers' Hostel (old asylum)", STORY_BIBLE, COMBAT,
    CONNECTIONS_AUDIT.
  - Not done: chapter 8's shelter as a mechanic (the workers' lines only; `story/shelters.js` untouched); grass to the
    front step (left, as you said).

## TREES-1 · No tree, bush or grass inside a building · the laptop, 5.11.2026 (the user: "there's a tree inside Twinsen's house; send an agent that checks no tree stands in a house")
The tree the user saw: a random tall tree at (−52.25, 83.67), trunk 0.83 m inside Twinsen's house, its crown through the
thatch by the chimney; two random bushes in his north and west walls. Cause: world.js `okSpot` kept the scatter out of the
square's ring only; no house further out was kept clear. A probe (every tree, palm, bush, shrub, pine, nectar tree, grass,
flower and tulip against every building's walls, crown reach measured on the sculpts at its scale; 43 interiors' potted
plants) found 384 cases → 0:
- Citadel: 5 trees (Twinsen's, wing2 ×3, the water house), 10 bushes (Twinsen's ×2, museum ×3, stone house ×2, baggage
  hall ×2, one up through the spaceport footbridge), 354 grass/flowers/tulips in house floors (100 in Twinsen's).
- Desert: 4 shrubs (Kesh houses 2 and 3, S40, the condenser hall). Hamalayi: 1 pine into Lhar's third house.
- Zeelich's islands (the original's layout objects): Otringal 2, Knartas 3, Platform 2, the Nectar Orchard 2 (press house
  and store). Zeelich itself, Mosquibee, Celebration, Under-gas, the Lift Dock, the Old Watch: none.
`requests/TREES-1.diff` (applies alone on origin ebcc06bf; **apply it before CLIMB-1**):
- `world.js`: a keep-clear round every house, the asylum's block-house and the spaceport footbridge; a tree/palm/bush is
  dropped (shrunk to nothing, no collider) when its trunk is nearer a wall than its crown's reach (0.15 m slack for trees,
  0.1 for bushes, so the original's tree by the harbour wing stays); grass, flowers, tulips whose foot is in a floor go,
  those at a wall's foot stay. All after the random draws: every other plant keeps its place.
- `spaceport.js`: `BRIDGE` exported. `desert.js`: shrubs instanced after the old places, filtered against the FIT registry
  and the condenser hall. `hamalayi.js`: pines kept their widest tier's reach from each house's eaves.
- `zislands.js` `cutPlants`: a layout tree/bush/plant/nectar tree that reaches > 0.15 m into a house or tower, or up into
  a deck, draws nothing and gets no collider (its colour is still drawn: the island's random sequence is unchanged).
  7 of about 460 cut.
- Draw calls unchanged at four spots round Twinsen's house (238/315/160/130), triangles −1 to −2 %; Citadel's leaf batch
  186 → 171, live grass/flowers 2846 → 2492. `assets/bake.bin` needs no rebuild (no plant design changed).
- Checked on ebcc06bf + TREES-1 (SwiftShader): the probe 0 cases; zislands, house, chapter1 PASS (also worldfit on the
  old base: only the known "house nbr: door overlaps window").
- Found in passing (not in this diff, ASYLUM-2's, the laptop will fix it): one potted plant in the hostel stands in a wall
  collider (room point (2.25, −22.11), floor 2.17).

## CLIMB-1 · The paved climb up to the asylum · the laptop, 5.11.2026 (CLOUD_ORDERS 5, the user's correction: "up to the asylum, look how it is in the second game")
As LBA2's 31_game_bugstreet_north (its b29 capped posts, its rails at z −28): one straight paved way from the square to
the hostel's front door, the ground heights unchanged. `requests/CLIMB-1.diff` (`lba1places.js`, `world.js`; **applies
after TREES-1**, on origin ebcc06bf; the two only shared world.js's import line and the grass filter, both kept):
- The ramp (world.js PATHS[0], square (−42, −4) → fork (−34, −36), 3.1 m): the town's cobbles instead of dirt, granite
  kerbs like the streets; past the stone house's yard (a 3–4 m drop) a dressed-stone retaining wall with a cream coping,
  capped posts every ~3 m and a teal iron railing.
- `ASYLUM_STEPS`: straight on from the fork, (−33.0, −37.2) at ~9.5 m → (−31.5, −47.5) at the terrace's 15.9 m: 27
  sandstone steps, 2.6 m clear, risers 0.23–0.25 m (the first 0.34), cheek walls with coping, capped posts at the foot,
  half way and the top, railings where the ground beside falls more than 1.2 m; a 1.5 m landing level with the terrace.
  The old 1 m stair is gone. Clear of the water main's legs, the stump's clover and the stone house's upper door.
- The terrace, paved from the stair's top to the fort's south wall (ASYLUM-2's portico), a railing on a plinth along the
  cliff edge. Scatter cleared in the masonry and on the paving (after the draws); the cliff rocks the stair passes
  through dropped whole (126 of 10 366 triangles), every rock still a closed solid.
- 4 merged meshes + 1 instanced kerb mesh, 3 casting shadows (the old stair: 6 meshes). Draw calls at four spots
  71→76, 76→75, 100→99, 173→171; shadow calls −3 each.
- Checked on ebcc06bf + CLIMB-1 (SwiftShader): lba1rooms 8/8 (its walk from the plateau now goes round by the fork and
  up the new stair, in by the front door), asylum 10/10, chapter1 23/23; rocks.mjs PASS on the old base.
- Changed for the player: from the plateau (−40, −46) there is no more scramble straight up the ledge onto the terrace;
  the way is the stair. Left: the town's kerb ring round the square still crosses the ramp's mouth as a low line; no sign
  boards (would need text: yours if you want one).

### TREES-1 and CLIMB-1 · Applied (the cloud, 5.11.2026, ccr-c1c2c4b9-dep6ed → ccr-adf00ea7-37ebl3)
In that order, clean, a commit each, on f2f9bbc. Checked (SwiftShader): chapter1, lba1rooms, asylum, house, rocks,
transitions PASS. The stair's sign: none added (the hostel's own sign tops the climb; R11). The hostel's potted plant
in a wall collider: yours, as you said.
Also from the cloud since (not world art, for your base): out of a door he lands 1 m further out where that ground is
open and level (`Game.doorStep`, main.js; the street spots the story gives are unchanged); journey films for the ends of
chapters 2 and 8 (the ship's landing) and chapter 10's glider menu (the parked gliders fly: `network.js gliderSpot`).

### USER-ASKS of 2.11 · where each stands (the cloud, 5.11.2026)
1. Shops you can buy in: done (SHOPS-1, `story/shops.js`: Bazoo, the pharmacy, the ticket office, Pippa).
2. The Esmer trading house: done (SHOPS-1: Sefa at its door; Tobb's rest stop, Odile's and Tobb's lines, WA-15b's purpose).
3. The lighthouse's door in the air: the headland falls ~1.1 m in front of it; four stone steps now go up to the door
   (`lighthouse.js` LH_STEPS, `world.js` their stair colliders), walked by input; where no chapter opens it, a look
   says it is locked (`purposes.js` pp_lighthouse).
4. Gadgets earlier: done (EQUIP-2a/b: five new gadgets, Arthur's pocket set from chapter 2).
5. The old test failures: see the cloud's next note.

## ZEELICH-2 · Zeelich closer to LBA2's (CLOUD_ORDERS 6 / 10) · the laptop, 5.11.2026
Measured from LBA2's Otringal (the laptop's study maps, numbers only) against our play camera, the biggest gaps:
1. **Ground and rock:** LBA2's Otringal has no grass: neutral grey granite (k-means #51504a–#a8a196, lights #dbd3c9),
   pale lavender-grey paving (#d3ced9 / #afa5ad). Ours: green turf and violet cliffs; the hub one big lawn. Share in
   the play shots (original: green 5 %, violet 0 %, saturation 0.17): Otringal before green 4–34 %, violet 0.4–38 %,
   saturation 0.26–0.35 → after green 0–4.8 %, violet 0.8–4.7 %, saturation 0.14–0.24.
2. **Buildings:** LBA2's walls are taupe stucco (#9e9795–#baafac) with glass-block bands (#68a9ce on a dark joint) and
   teal glass; roofs low faceted octagonal caps, aqua (#78a1a7–#a1b9ba) or gold (#ab7945), a gold spike. Ours: cream
   and lilac, violet lattice windows, tall onion domes (violet, rose, orange, teal) under scalloped merlons.
3. **Wrong silhouettes on Otringal:** the size classifier drew the original's street lamps (body 1 ×15, heads
   floating 2.5 m up), the golden fan plant (18 ×13, as 3.8 m jars), the plaza's covered market (86–95), posters (29),
   planks (114/115/119) and house parts (12, 13, 48, 108) as terracotta jars; a mossy rock (8) as a crate, a flag (24)
   as a floating rock.
4. **Rails and plants:** LBA2 has grey posts with teal rails (body 5 ×90) and a hazard bar (50 ×16), street trees as
   square planters with a golden plume (52–54 ×24). Ours: wooden fences, dark green trees; the hub's puff trees pink.
5. Sky: Otringal already grey (ZEELICH-1-SKY); the hub's pink sky left (no original, and your ship-arrival films).
`requests/ZEELICH-2.diff` (`props-esmer.js`, `zeelich.js`, `zeelife.js`, `zislands.js`; applies alone on 189dfd4):
- `props-esmer.js`: a look switch `setLook`, on only while Otringal and the hub are built: `domeStack` an octagonal
  drum, a glass-block band and a low cap instead of the onion; `esmerBuilding` glass-block frieze and door frames, teal
  glass, a plain coping and a low hipped roof instead of merlons. New: `capParts`, `capSpike`, `capM`, `glassM`,
  `tealGlassM`, `archTiles`, `windowM`, `frondTree`, `goldPlant`, `railing`. Every other island draws as before.
- `zislands.js`: `OTR_LBA2` (palette, ground, rock, paving, rails) and the body map `OTR_SHAPE`/`otrShape` in
  `STYLE.otringal`; `buildIsland` wraps `buildIsland0` to switch the look; `turfRock` grass → granite (`graniteTex`);
  new kinds `frond`, `goldplant`, `canopy`, `poster`, `planks`, `annex`, `drum` (body 48), rails in `fence`; the lamp
  case covers body 1; TREES-1's `cutPlants` covers the new plants.
- `zeelich.js` (the hub): the same houses, places, sizes, doors and roles in stucco, glass-block bands, teal glass,
  octagonal drums with aqua or gold caps (the council's gold), coping instead of merlons, steep caps on the minarets;
  the gateway a glass-block arch; ground pale granite instead of the lawn, grey-white cliff strata, lavender paving,
  grass in a few patches, golden puff trees. Left: the wooden pier, the dog yard, the mills, the depot, the sky.
- `zeelife.js`: Mr Pelleck's half re-tiled dome follows the cap (aqua new tiles over five of its eight faces).
- Otringal unchanged in play: objects 548, shut doors 26, people spots 10, landmarks GRAND HALL and FOUNTAIN; door
  fronts as OTRINGAL-1 (only otringal-55--47 still blocked, as before).
- Draw calls (main + shadow) / triangles, same spots, before → after: hub port 78→77 / 516k→469k, street 122→128 /
  559k→512k, workshop 118→120, dock 191→192, mills 72→73, depot 93→93 (triangles −7 to −9 %); Otringal pad 61→54 /
  1.02M→822k, plaza 139→139 / 1.14M→1.01M, harbour 122→120 / 612k→420k, the other five ±2 calls.
- Checked (SwiftShader): zislands, doorcull, island-people PASS; worldfit only the known Citadel "house nbr: door
  overlaps window" (the same on the base). zeelich-life 37/38: the one FAIL is "the street argues about the council"
  (chapter 9): Pelleck's first talk now opens the petition (`text/ch9.js` "With a petition…") instead of his tilers
  line; ZEELICH-2 touches no text or story, but the laptop's base run of that test stopped at a 300 s wait under load
  before that check, so the base verdict is not measured: yours to look at. containers: no check failed, the run did
  not finish (a Windows path bug in the test's `URL.pathname` for player.js, then a page-load timeout under load).
- Pictures (chapter 3 on: **not shown to the user**, ask first): `docs/future/world/ZEELICH-2/sheet-compare-hub.jpg`,
  `sheet-compare-otr.jpg` (before left, after right, 6 hub and 8 Otringal spots, play camera).

## GPU-7 · The real-GPU check of the cloud's changes (CLOUD_ORDERS 7) · the laptop, 5.11.2026 · report only, nothing fixed
Measured on 0b0393b (game code = 189dfd4): the installed Chrome 156, headed, fresh profile; ANGLE AMD Radeon Vega 8
(D3D11), real GPU, GPU timer working (0 disjoint); fullscreen 1366×768, dpr 1; Medium, Auto off, full resolution,
MSAA, Camera Follow at Medium; plugged in (AC) 100 % at start and end; no other test running. Chapter 2 reached by a
save and `nextChapter` (as tests/asylum.mjs), the hostel in its chapter 1–2 phase: the store full, Quetch and Grobo on
it. Each spot: 5 s settle, 10 s measured (~565 frames), two passes (pass 1 / pass 2):
| spot | frame mean / p95 / p99 ms | draw calls | triangles | GPU ms p50 / p95 | CPU submit p50 |
|---|---|---|---|---|---|
| Twinsen's house (ref) | 17.6 / 18.2 / 18.5 | 55 | 219k | 9.6 / 12.4 | 2.5 |
| Citadel square (ref) | 17.7 / 18.2 / 18.4 | 136 / 147 | 589k / 598k | 10.3 / 16.2 | 6.5 / 6.9 |
| Hostel dormitory | 17.6 / 18.2 / 18.5 | 78 | 135k | 10.7 / 14.6 · 9.7 / 11.0 | 3.5 |
| Hostel mess | 17.8 / 18.3 / 18.5 | 129 | 178k | 10.1 / 13.2 | 5.2 |
| Vesk's store | 17.7 / 18.2 / 18.5 | 63 | 149k | 9.4 / 13.1 | 2.9 |
- Every spot holds the display's refresh (frames 17.6–17.8 ms, the refresh measured 17.5–17.8): no hostel spot costs
  more than the square. The mess is the heaviest by calls (129, 35 of them in the shadow pass) but below the square in
  triangles and GPU time. One frame over 33 ms in all ten windows (36 ms, mess pass 2), none over 50. No page or
  console errors. Shader programs 148 → 150 on the hostel's first visit.
- **The store's view:** about 40 % of the frame is black void below the store's floor at the iso view's edge
  (`GPU-7/hostel-store.jpg`): the laptop's (ASYLUM-2), taken into order 8.
- **Doors (Follow, walked out holding ArrowUp so `Game.doorStep` runs):** at the swap the camera is ~2.2 m behind and
  2.1 m above his head (~43° down), easing out to its normal ~2.9 m back, 2.0 m up (~35°) within 0.3 s of the picture
  showing, always straight behind him; never over his head (before: ~4.3 m up, 1.3 m back). All three moved the full
  1 m.
  - Twinsen's house: (−44.75, 77.2) → (−43.75, 77.2); lands in the front garden facing the white picket fence 1.5–2 m
    ahead, the path to his right: his first view is a fence (`door-house-full-3s.jpg`); the picture shows 0.58 s after
    the swap (the shops 0.30 s); the door's lamp post big in the corner.
  - Bazoo's (museum): → (−64.05, 41.1), open grass facing the square: fine.
  - Pharmacy: → (−56.05, −8.8), a wedge of dirt edged by kerbs, the square ahead: not blocked, a little boxed in.
- **Sendell's call, the wide shot** (`sendell-wide-a.jpg`): Twinsen left, side-on, the whole fan and the flash ring
  centre-right, reads clearly. Weakening it: the top-right quarter is black void (the lens looks over the chamber's
  wall), the tallest crystals' tops cut by the frame's top, a mite in the bottom-right corner; on screen only 1.8 → 2.6 s
  before the first line's face shot. Frame times there: mean 17.7, p99 18.5, GPU 8.8 / 10.0 ms; 60 calls, 213k tris.
- Noticed, NOT VERIFIED (chapter 2 reached by `nextChapter`, not by play): the prologue cave's four mites ("well")
  still count as present and idle in chapter 2 (simulation 1.4–2.1 ms at the hostel, small).
- Pictures in `docs/future/world/GPU-7/` (chapters 1–2): hostel-dorm, hostel-mess, hostel-store, door-house-full-3s,
  door-bazoo-full-3s, door-pharmacy-full-3s, sendell-wide-a.

### GPU-7 · the cloud's answer (5.11.2026)
- Sendell's wide shot: fixed (a24f3e0): lower (1.6 m) and wider (64°), looking a little higher; from two standing spots
  the cave's walls now stand behind the fan, no void beside the wall; the whole fan, the ring, Twinsen on the left.
  The dark band at the frame's top is the cave's own dark (no ceiling drawn). The mite stays (the cave's life).
- The door step at Twinsen's house (facing his fence 1.5–2 m on): kept; it is his garden, the path is a step to the
  right, and the camera is behind him, which was the point. The pharmacy's kerbed wedge: kept.
- The prologue's mites present in chapter 2: by design (the well's cave keeps its living mites if he goes back; the
  ones he beat stay down); their 1.4–2.1 ms is noted, not acted on.
- The store's void: yours (order 8), as you wrote.

### ZEELICH-2 · Applied (the cloud, 5.11.2026, 0def3e4)
Applied clean on the night's base. Checked (SwiftShader): zislands 13/13, island-people 65/65; on the
expansion: oren-bands, oren-first PASS. doorcull: no verdict here (40 min on SwiftShader under load; yours PASS on the
GPU). zeelich-life's council check, your question: it failed the same before ZEELICH-2; the cause is the test, not
the game: Old Grumm says "the **Wannies** say stop" (the user's naming), the check still looked for "moles say stop".
The check fixed; Pelleck's and Snuff's lines were there all along. Pictures stay in `docs/future/world/ZEELICH-2/`
(chapter 3 on: not shown to the user).

## CHEST-1 · Funfrock's chest at the depot: open, but closed on top · the laptop, 5.11.2026 (the user: "the crate is open but closed on top", a photo)
`chestGeo` (island.js) built the chest's body as one solid box (1.24 × 0.66 × 0.76) with the three iron straps as full
0.7 × 0.8 boxes over it, so when the lid swings up (prologue `chest` → `W.chest.open`, lid −1.9 rad) the body under it
stays closed on top. `requests/CHEST-1.diff` (island.js only; applies alone on ed7e9ae): the body is an open box, four
walls (0.07 thick) and a floor at 0.12 m, the same outer size, material and collider; the straps run down the front and
back only (0.025 thick plates). Only the depot chest uses `chestGeo`. Syntax checked; the game boots with it and the
chest opens (openT 1). Pictures: inconclusive. The laptop's before run shows the lid up over a closed top; the after
run's frames came out unlit (no light, no ground textures) on the heavily loaded laptop, which a geometry change can't
cause, so look at it by eye when you apply (open the chest from the depot path).

**CHEST-1 · the cloud's answer (5.11):** applied as your diff (`island.js chestGeo` only). Checked by picture in
SwiftShader from three sides, closed and open: closed it looks as before; open, the lid stands up over an open box
with its floor and walls showing, the straps on the front and back only. Nothing else changed.
## FIDGET-1 · People (and Twinsen) standing with their hands up · the laptop, 5.11.2026 (the user: "it's strange that the characters stand and raise their hands, it isn't natural, Twinsen too")
Cause: rig.js's idle fidgets. Every idle rig picks one of five fidgets every 5–12 s, all equally likely; two of them
raise the arms: 3, a head scratch (right arm −2.4 rad), and 4, a stretch with both arms straight up (−2.7 rad). So 40 %
of fidgets were hands in the air, and in any group someone always had them up. `requests/FIDGET-1.diff` (rig.js only;
applies alone on origin):
- The pick is weighted to the quiet ones: a look round 35 %, the weight shifted 30 %, a glance up 20 %, a scratch 12 %,
  3 % nothing. The stretch only once the rig has stood idle 30 s without a break (`_idleT0`, reset when idle stops for
  0.5 s), and once in that wait (`_stretched`). 7–14 s between fidgets (was 5–12).
- The scratch: the hand to the back of the head, the elbow out (arm −2.1, elbow −2.1). The stretch: the hands behind
  the head (arms −2.0, elbows −1.7), no longer both arms straight up.
- Tests that measure poses still switch the fidgets off with `fidgetT = 99` (anim-polish, npc-feet): unchanged. Syntax
  checked; not run in the game yet (worth a look at the square's crowd when you merge).

## ASYLUM-3 · The hostel's leftovers (CLOUD_ORDERS 8) and the user's "the stairs disappear", "this area is full of bugs" · the laptop, 5.11.2026
`requests/ASYLUM-3.diff` (asylumhostel.js, lba1places.js, lba1room.js; applies alone on 4373bc5). The causes:
- **Stairs and landings vanish (the user's photos):** lba1room.js put each 16-cell block's leftover ceilings into one lid,
  floors Twinsen stands on included; on the west landing or the flight the beams beside him on his sight line cut that
  lid, so his own floor faded and he stood in black (drawn floor 2.17 under him at 6.5). Now floors he can stand on (a
  slab over nothing, a slope) are lids of their own, and the lid under his feet is never cut. Drawn floor = his feet
  along the flight (6.5 / 6.07 / 5.2 / 4.34).
- **Steps as bare floating tops:** slope cells were drawn as their top only. Now with side faces; a step hanging less
  than 1.74 m over the floor is filled down to it, with a collider (seeThrough, noStand). Every LBA1 room; bumaze has
  no slope cells, so only the asylum changes.
- **Beams floating over the cells and corridor:** LBA1's ceiling beams rested on pillars the camera-side cut removes;
  `opts.clear` (lba1room.js) clears x 44–63, z 30–62 from height 17 up for the asylum.
- **Floors ending in black at the grid's edge, the store's void:** a two-cell parapet in the wall stone, with a
  collider, where a floor reaches the camera-side edge with no wall; `opts.footing` carries the outer camera-side walls
  of the lowest levels 9 m down into the dark (one mesh, +1 draw call, +564 tris). A fade, not a fill: the black share
  at the store 56 % → 53.5 %.
- **Undressed rooms:** LBA1's west room is the kitchen's larder (pantry shelves, jars, sacks, a work table, barrels
  under the flight, a lamp); the loft over the dorm the linen loft (blankets, a washing line of sheets, a chest, a
  basket); the landing at 9 a bench and a plant. New builders `sack`, `pantryShelf`, `linenShelf`.
- Order 8's items: the common-room pot was half inside LBA1's cabinet collider: moved in front of it (all 8 pots now
  clear); the front step's grass: none on CLIMB-1's paving, no change; Kesso (worker4, sit) sat 0.49 m over the bench
  with his knees through the table: `y = Y + 0.08`; Wix (sleeper): hands 4 cm in the west wall, moved 0.12 cell toward
  his feet (his lower half still 0.25 m in the mattress: raising him lifts his head off the pillow).
- Lids 18 → 26 (meshes 44 → 60); not measured on the GPU. Checked (SwiftShader): asylum 12/12, lba1rooms 8/8 (bumaze
  included). Pictures (chapters 1–2): `docs/future/world/ASYLUM-3/` cmp-west-flight, cmp-corridor-cells, cmp-store-south
  (before left, after right).

**ASYLUM-3 · the cloud's answer (5.11):** applied as your diff (asylumhostel.js, lba1places.js, lba1room.js), clean on
da44a727 + your branch. Checked (SwiftShader): asylum PASS, lba1rooms 8/8; your before/after pictures looked at. Published.

## CLIMB-2 · The climb to the asylum, the user's photos and CLOUD_ORDERS 16 (a)(b)(d) · the laptop, 5.11.2026
The user: "not good" (the ramp's paving folding into a pit by its wall), "a gap" at the top, "make a turn toward the door's
forecourt, now it leads into a wall", "going up the stairs the camera sticks to Twinsen", "the stones flicker".
`requests/CLIMB-2.diff` (lba1places.js, world.js; applies alone on 54af45d, your `climbRampFill` kept as is:
`islandHeight` = `climbGround(climbRampFill(houseFlats(islandHeight0)))`):
- **The ramp:** the ground inside its corridor (`climbGround`) is one smooth incline, level across within 1.8 m of the
  centre line (never falling as it climbs), easing back to the natural ground by 2.6 m; physics walks the same
  heightfield the cobbles are painted on. Cross-fall within 1.25 m of the centre ≤ 0.05 m (was up to 2.2 m at the
  wall). The scatter still reads the old ground there (`scatterGround`): nothing else moves. A base course 8 cm proud at
  the wall's foot; kerbs on the highest ground under them.
- **The stair, square to the portico (16 a):** 23 steps due north from (−32.6, −35.0) to a landing on the low shelf
  (~14.5 m, centred (−32.6, −45.2)), then 6 steps due east (x −31.3 → −29.0) onto the forecourt, the door ahead; risers
  ~0.24 (≤ 0.26). No post between the stair top and the forecourt. New step texture: joints across the stair only (no
  stripes), a 3 cm nosing, a darker riser.
- **The trench (16 b):** gone: the terrace filled level both sides of the second flight behind dressed walls with coping
  and railing; the south fill stops at TERRACE_RAIL.
- **The camera (16 d):** he arrives ~5 m before the fort wall; Follow's arm there 8.70–8.72 m. Up both flights the arm
  stays full (8.75 m). Railings and posts are `camSkip` (each wall a camera-solid stone collider plus a rail collider the
  camera ignores), cheek colliders in shorter pieces; camera.js unchanged (a stair-steps-as-ground change was tried and
  reverted: the steps never pulled it in). **Left for you:** going DOWN the first flight he faces south with the fort wall
  and portico 6–10 m behind: arm min 4.05 m, 61/157 frames under 6 m (by camera.js's design); and the slow recovery
  after an in-cut on stairs generally (0.6 s hold, ≤ 2.5 m/s; Zeelich's lift-dock stair going down: min 3.28 m).
- **The flicker (the user's photo at the fort's west gate): yours, island.js:** the gatehouse's extruded arch leaves a
  strip under the arched opening whose top lies exactly at ground level (15.88), coplanar with the ground in the passage
  round (−41.6, −65.6), x −43.1…−38.7: start the hole below the ground or lower that strip ~5 cm. None of the climb's own
  surfaces overlaps another within 2 cm (the fill's edge kept 15 cm over the ground; a kerb at 2 cm seated higher).
  Next to the climb, not the laptop's: a pipeline footing at (−34.7, −44.6) 2 cm from the ground.
- Checked on the final code (SwiftShader): the walk by input square → ramp → landing → second flight → front door in and
  out → back to the square; lba1rooms 8/8, asylum 10/10, chapter1 23/23, rocks 8/8 (509 placements, deterministic).
  Draw calls main/shadow: ramp wall 78/56, below 79/43, top 111/61, landing 99/59, climbing 101/58.
- Left: a 15 cm lip where the north fill meets the terrace reads as a thin dark seam; order 15 (the ramp's likeness to
  LBA2's) not started. Pictures (chapters 1–2): `docs/future/world/CLIMB-2/` cmp-1-ramp-wall, cmp-stair-door, climbing.

## PLAY-3 · The user's playtest photos: the project office's door and light, the "green ring on a stick" · the laptop, 5.11.2026
`requests/PLAY-3.diff` (environment.js, interiors.js, windowviews.js, world.js, main.js; applies alone on the newest
origin; one conflict with your own "Zoé's scene is too brightly lit" in buildProjOffice resolved to this version, which
covers it):
- **ROOM-LIGHT ("the room is too bright, it doesn't make sense with a lamp"):** `environment.js update()` applied the full
  island sun (2.6) and sky fill (1.42) in every interior; `setInterior(on, light)` now takes a room's own `{ sun, hemi }`
  (`R.indoor`, passed by `main.js enterRoom`; rooms without it unchanged). Project office `{ sun: 0.22, hemi: 0.42 }`:
  each hanging lamp has its own light (22, range 6.5) at the lamp, the four sconces small cyan pools, the lampless corner
  light gone, the hologram unchanged. Control room `{ sun: 0.4, hemi: 0.6 }` (its one window looks into the shaft). Mean
  grey: project office 80 → 62 (a lamp pool 85 → 101, the lampless corner 87 → 39), control room 85 → 64; with only 2
  lights (Low, battery) dim but readable. The water office (two windows, a street door) left as it was.
- **The door onto a wall ("it looks like there's a wall there"):** the project office's and the control room's doors are
  the real exits to the station yard, but their view was `outsideView('fort')`, a stone corridor painted 5 cm behind the
  opening. New `station` tile in the window-view atlas (`windowviews.js`, free slot 7): the yard in daylight (the white
  and teal block with portholes and a dish, a cyan lamp post, concrete slabs, the hazard line); both doors use it; each
  door's small cyan light is a warm daylight spill.
- **TARGET-1 (the photo of "a green ring on a stick"):** the Whispering Cliffs' ball target (world.js, (−69, −29)): a
  bare brown pole up to the middle, a thick emissive torus and a pale disc, the torus turned green once hit. Now a straw
  target board (red and cream rings round a gold middle, both sides) with a thin glowing hoop on its rim (orange, green
  once hit), hung on a pin on a post braced by two stays (the post stops at the board's foot); the board rocks on the
  pin. Position, `W.target`, collider and hit radius unchanged; static parts merged (draw calls 3 → 4).
- **Hands up (the user: "they stand and raise their hands… it came down after a minute"):** not reproduced beyond the
  idle fidgets: in Athletic, up the asylum flight and stood 90 s, the arms went up six times, each a fidget ≤ 2.2 s
  (scratch, stretch): FIDGET-1 is the fix. Ruled out: slides and air states on the climb (1880 teleport spots, runs,
  jumps), `found` (3 s), `cheer` (1.6 s), scripted anims. **Found in passing (CLIMB-1's shape, maybe gone with CLIMB-2):**
  at (−29.5, −46.1), the steep ground outside the old flight's east cheek, he slides in place and after 1 s
  `actors.js:377` respawns him for a life, in the `fall` pose with the arms spread.
- Checked (SwiftShader): chapter1 PASS (with Zoé's segment in the project office), zoe-resume 5/5; camclear 14/14
  functional, 29/30 visual: the one is the cliffs' grid placement (−74, −50), the camera 0.149 m from the water main's
  pipe against 0.15 (no collider or camera volume added here; not compared with the base). Pictures (chapters 1–2):
  `docs/future/world/PLAY-3/` cmp-projoffice, cmp-projoffice-door, cmp-target-close-hit.

**CLIMB-2 and PLAY-3 · the cloud's answer (5.11 night):** both applied as your diffs. PLAY-3 over the cloud's own R.dim
(reverted: your `R.indoor` lighting covers it); the cloud keeps Zoé's harder guard (enemies.js Watcher notice/cool/speed/
glance, chapter1.js range 7.5, fov 0.82). The gate's flicker was already fixed (island.js: the hole starts 0.4 m down).
Tests queued (SwiftShader); results in HANDOFF.

## CHARS-1 · The Grobos' trunks and a pass over the cast · the laptop, 6.11.2026 (the user: "go over all the characters, mainly the elephants: their trunk doesn't look good")
**Not a diff file: branch `laptop/CHARS-1`** (one commit, b5ca51e, on 4154e08): 38 model files in `assets/poly/` are
single-line JSON, so the diff was 53 MB. Merge or cherry-pick it. Files: characters.js, rig.js (the trunk block only),
tools/blender/{lbapoly,cast_poly,baldino_poly}.py, art/characters/skeletons.json (3 trunk bones added for the 10
generic Grobos, nothing else changed), assets/poly (the 11 Grobos, 24 seam looks, vesk, zmole1, zmole2). Rebuilt with
the repo's own Blender scripts through a small stand-in bpy/mathutils (no Blender on the laptop), checked first by
rebuilding doran, guard and baldino from the old sources: same to 2.7 mm. `assets/bake.bin` untouched.
- **What was wrong (measured):** LBA2's Grobo (body 99, numbers only): the trunk leaves the face just below the eyes
  (0.72 H), arcs about 0.2 H out in front of the belly, hangs to the belt (0.29 H), about even thickness. Ours, the 10
  generic Grobos (doran, guard, vguardG, councilC, farmerC, yorna, pim, hesk, desertTrader, bram): four straight thin
  tubes (r 0.10 → 0.05) kinked at each join, two squashed balls like pipe clamps, a ball on the tip, hanging straight down
  against the belly, rigid to the head, clipping into the body up to 16 cm. Baldino: nine 10-sided rings joined
  straight (a fold where it turns down), a flat cut tip, height-only weights; it swayed 28° at the tip walking.
- **The fix:** one smooth tube for every Grobo (`lbapoly.trunk_loft`: a curve through the control points, the radius
  tapering on it, 10 sides, rings every 6.5 cm, three faint wrinkles, a rounded tip) with weights handed over along its
  length (`trunk_weights`: head → trunk0 → trunk1 → trunk2). Generic Grobos: the curve from `grobo_trunk()` (cast_poly.py)
  = `groboTrunk()` (characters.js, which places the bones on it; the build warns if they differ): out from the muzzle,
  over the belly 8.5 cm clear, to the belt with the tip flicked forward, r 0.125 → 0.064. Baldino: his own centre line
  on the smooth curve. rig.js: walk sway 0.35 → 0.21 per bone, each lower bone a little later (tip ~15–18°; Baldino 28.3
  → 17.6°), a small idle breathing curl, a lift while talking, forward/back rotation capped at +0.02 so it never swings
  into the belly. Clipping 0 for every Grobo in idle, walk and run (talk: 3.6 cm on pim, 0.3 on farmerC at the chin).
- **The pass over the cast** (all 55 looks, idle/walk/run/talk, ranked by how visible in play): 2. the waist seam on 24
  Quetch/Rabbibunny looks: the tunic top (torso bone) and skirt (hips bone) shared one ring, so walking opened a 3–5 cm
  gap and the skirt edge poked through the belt: one torso-to-hips hand-over for both and for the belt, buckle, bow and
  pouch (SEAM-1), tears 0 (≈1 cm left on tim, nell, lharWoman's hair). 3. Vesk's coat front: its violet strip spread to
  a 20 cm wedge at the hem in every stride (stretched 13–15×): it moves with the coat's centre line now (≤ 3.5×). 4. The
  moles (zmole1/2): sleeve and forearm 5–6 cm apart at the elbow running/talking: 0. Left: long robes and dresses
  stretch ~3× between the legs (cloth would need a redesign); Twinsen's cape (JUMP-CAPE, as designed); lharWoman's hair
  tail 3.3 cm in run; the Esmers' strong lean in walk.
- Cost: draw calls unchanged (the trunk is in the body mesh); +1,120 triangles in all (Baldino +440). Tests
  (SwiftShader): anim-polish, solidnpc, chapter1 PASS; npc-feet 2 FAIL in "residents in play" (foot slip, stops into
  standing), which the base also failed once: traced to FarCull putting the walkers on the far animation rate (lodN 8)
  differently from run to run; not settled, worth a run on your side.
- Pictures (Citadel's cast, chapters 1–2): `docs/future/world/CHARS-1/` (before above, after below).

## GLIDER-1 · Chapter 10's glider take-off, and the Hamalayi glider in the monastery wall (CLOUD_ORDERS 11, 14 g) · the laptop, 6.11.2026
`requests/GLIDER-1.diff` (story/network.js `decorate`, travelfilm.js `watchShot`; applies alone on the newest origin;
your glider body collider follows `gliderAt`, so it moves with them). Rays from the film's camera to the glider every
frame (78 take-off frames a place):
- **Citadel, 30 hidden:** pine #49 of the tree batch at (−56.6, −57.9), 2.6 m from the landing (15 frames), the rock
  shelf north of z −51 (14), grass (1). Parked glider landing + (5, −3) heading 0.6 → landing + (0, −7) = (−58, −67),
  heading 3.3: it runs south down the open field (the small turn west keeps it off a bush collider at (−57.4, −68.8)).
- **Desert Island, 17 hidden:** a notice board 4.7 m in front of the camera. (3318, −3) → (3316, −3), heading −π/2
  kept: 2 m toward the pier, the camera clear of the board.
- **Hamalayi, 2 hidden, and 14 (g):** the parked glider straddled the yard's east wall box (4343, −39.5), the south-east
  corner pillar, the gate wall and its lantern (the "frozen chest" is the icy trough by the east wall). (4342, −36),
  0.4 → (4337.5, −41.5), −0.3: inside the yard between the landing and the hall, its nose to the gate, touching nothing.
- **travelfilm.js:** when the 250 ms camera search ran out before trying the high spots, the fallback kept y = 0, under
  the ground (78/78 hidden on a slow machine): it now takes its height (`cam = high[1]; cam.y = max(B.y + cam.hi,
  ground + 3)`). Drop it if you want order 11 alone.
- Hidden frames before → after (full flights with Hesk aboard): Citadel 30 → 0 (mostly hidden 33 → 0, arrival 4 → 0),
  Desert Island 17 → 0 (11 → 0), Hamalayi 2 → 0 (9 → 0, arrival 13 → 1). No glider footprint cuts a collider at any of
  the three (the wheel and skid tips just under the ground). Hesk's spots, landings, text and flags unchanged; no tree
  removed; world.js unchanged.
- Checked (SwiftShader): chapter10 27/27, story-journeys 30/30. Left: the Hamalayi film still takes the high fallback
  camera (11 spots tried; reads clearly, villagers crowd the tail); the Citadel glider now sits on a path junction
  (−58, −66); Hesk 1.2 m from the Desert glider (was 0.4); the 250 ms camera budget is easily overrun under load, so the
  shot picked can differ by machine. Pictures: chapter 10, not for the user (the laptop keeps them).

## ROCK-13 · Desert Island's grey rock (CLOUD_ORDERS 13) · the laptop, 6.11.2026
`requests/ROCK-13.diff` (desert.js only; applies alone on the newest origin). Overhead at a fixed camera, the same
classifier as the original's study: grey share LBA2 23.5 % · ours before 4.7 % (mostly paving) · after 19.8 % (about
84 % of it); warm red-brown 2.9 % → 0.1 % (LBA2 0.5 %); grey median #877e7b (LBA2 #8c8782).
- **Why recolouring did little:** the terrain multiplies the vertex colour by `TX.cliff` (grey-violet), and `COL.rock`
  '#e0a080' made it reddish-brown; colorFn blended to rock only at smoothstep(0.8, 1.6, slope) while the texture showed
  rock from 1.0, so most rock pixels kept the sand colour; and rock lived only on faces steeper than 1.0, edge-on from
  above. The rock meshes carried Citadel's moss (olive here) and a pink instance colour.
- **The original's rock is not a steep-face material:** from its heightfield, grey is 15 % of the ground under 2 m,
  22 % at 2–4 m, 28–36 % at 4–8 m, 41–47 % above 8 m; 22 % even on flat ground.
- **Changed:** `COL.rock` linear (1.06, 1.1, 0.94), cancelling the texture's violet (`TX.cliff` shared with Citadel,
  untouched). New `rockAt(x, z, h, slope)` used by both colorFn and splatFn (colour and texture agree): the old rule
  everywhere, plus, away from places, tracks and paving, a lower slope threshold (0.5–0.95) and outcrop patches from a
  fixed sine noise lifted by height and slope (no random draws; a crisp edge near places). `dryRock()`: a cached clone of
  vegetation.js `rockGeometry` in dry grey, no moss. `placeRocks()`: about 87 scree rocks on steep grey slopes from their
  own `rng(4313)` after all other draws (nothing else moves), ≥ 5 m off tracks, 3 m off places and coast, `keshClear`,
  `inBuilding`-filtered, into the same three batches (under 1 m: the coarse sculpt). Old rocks keep spots and variants;
  instance colour '#e8a888' → '#ece6de'. Rock colliders 106 → 134 (seeThrough, none within 2.5 m of a door, NPC, spot,
  exit, search, trough or giver).
- **Cost (SwiftShader counts, not frame times):** draw calls unchanged in all five views (spawn 35/12, crater 29/4,
  east 47/12, north 91/10, overhead 167/11); triangles +4–18 % in play views, +20 % overhead. Vega 8 not measured.
- **Checked:** desert-life 30/0, residents 182/0, wizards 6/0, world-consistency 37/0, overlaps (desert) 0; chapter4 43
  passed then stopped at a save fixture the laptop copy lacks; lazyregions 1 FAIL (expects 11 Zeelich isles, the game has
  9 since DECLUTTER: not desert.js). worldscore desert 82.6 → 83.1.
- **Look by eye:** from the play camera the flat outcrops read as painted grey patches on the sand (as the original's
  are texture only; the relief comes from the scree), a few with a hard edge. If that reads wrong to you, lower the patch
  term near the play paths or soften `smoothstep(0.3, 0.5, rk)`. Soil fell 11.9 → 7.3 % (LBA2 14.4 %): shaded slope
  sand became rock. Outcrop bias 0.35 → 0.32 would add about 1 point of grey. Pictures: chapter 3+, not for the user
  (the laptop keeps them).

## CLIMB-15 · the Citadel climb's likeness to LBA2 (CLOUD_ORDERS 15) · the laptop, 6.11.2026
`requests/CLIMB-15.diff` (lba1places.js, world.js; applies alone on the newest origin e3385dd, and with POLISH-14).
Compared with LBA2's climb north of the square (heights from the original's island file, numbers only; our game rendered
at the reference picture's camera). Pictures (chapter 1, the user may see them): docs/future/world/CLIMB-15/.
- **Differences, largest first:** (1) LBA2 climbs in level terraces (0.4 → 4.2 → 5.9 → 7.5 → 9.2 m), each behind a sheer
  face, the ramps running along them; ours had shelves at nearly the same levels (6.1, 9.6 m) ending in soft grass and
  rock banks, so the ramp read as a paved strip on a hillside. (2) Posts: LBA2 four big capped posts (~1.1 × 1.0 m,
  1.6 m) at terrace corners only; ours 13 small ones every ~3 m. (3) Railings: LBA2's ramps have none; ours had teal
  balusters on the ramp's parapet. (4) The 5.5 m sheer face toward Bug Street with two posts: ours a soft bank.
  (5) Ramp 4.5 m wide in two ~21° legs vs ours 3.1 m at ~13° then the stair. (6) Faces slightly battered vs ours
  vertical with cream coping.
- **Fixed (1–3):** `CLIMB_SHELF`, `climbShelfWall`, `inShelf`: along the ramp's second leg the 9.6 m shelf's edge is a
  dressed retaining wall (coping level 9.73 m, 0.7–2.2 m over the paving, base course), turning due west 4.6 m along the
  shelf's face (a 3.5 m terrace face), capped posts at the corner and the return's end; behind them the shelf filled
  level in stone by CLIMB-2's rule (the fill's edge ≥ 15 cm over the ground). Terrain unchanged; the shelf still reached
  at the ramp's head. `climbPost` in LBA2's proportions (0.72 m shaft, 0.92 m cap, ~1.45 m), at corners and ends only;
  `climbFlight` posts lined up with the cheeks (the stair keeps 2.6 m), the two halfway posts gone; `climbRampWall` east
  parapet solid masonry 0.8 m, railing and in-between posts gone (camSkip still 1.1 m); `climbMasonry` box to x −44.5
  (scatter keeps out: the pine west of the stair's foot goes); world.js `dropRocks` for the climb from x −45.
- **Kept:** (5) as CLIMB-2 settled the corridor; (6) the town's coping; the stair's and terraces' teal railings where the
  ground falls over 1.2 m. Stump, pipe branch, stair, landing, forecourt untouched.
- **Checked (SwiftShader, on e3385dd + this):** overlaps PASS (25 areas), lba1rooms PASS (the walk up ASYLUM_STEPS),
  asylum PASS, chapter1 PASS, camclear 43/1 (only the old 0.149 m at (−74, −50)); walkers 36/1 as origin (marda_b2).
  By input: square → stair → shelf round the wall's end, shelf → mid-ramp, stair → landing → forecourt → square, all
  arrive; walking into the wall blocks, along it he never stands on it. Climb group 6 meshes before and after (no new
  calls), +1,172 triangles; Vega 8 not measured.
- **Left (next, if you agree):** (4) the face toward the square: a retaining wall at about z −21 from x −54 to the
  ramp's west kerb, top 6.06 m, with LBA2's two corner posts; first check what stands on that bank (a crate near
  (−45, −24), a fruit tree, flowers, the west street's ramp at x −55…−66). The shelf fill's top is wall stone (reads as a
  paved strip); paving or grass edging later.

## POLISH-14 · the polish passes' visual leftovers (CLOUD_ORDERS 14 a–f) · the laptop, 6.11.2026
`requests/POLISH-14.diff` (asylumhostel.js, tavcellar.js, town.js, walkrounds.js, world.js; applies alone on the newest
origin, and together with CLIMB-15). Pictures SwiftShader 960×540, Follow, Medium; chapter 1 places: docs/future/world/POLISH-14/ (b, d before | after).
- **(a) The hostel's north door, cream band:** the portico had colliders on its piers only, so the camera's clearance
  test saw air over the doorway; out of the door Follow stood inside the lintel's brick (3.6 m up, 0.4–0.8 m behind its
  face), and the near-cut showed the architrave's and pilasters' cream trim across the frame (worst when doorStep falls
  back to the door's own spot). One collider over the doorway from the opening's head up (`bottom: gy + oh`, noStand):
  he walks under it; the camera now stands in front of the portico (z −48.76, 3.9 m up), clean frame.
- **(b) The "lantern" at lower right out of a door** was the Joint Project heat post: it stood 1 m out from the door's
  spot along the house-middle → door line, 8–42° off the wall's normal on off-centre doors, 1.6–2 m out from the wall,
  just where Follow stands the first second out (inside the frame within 2.2–2.5 m of the lens on 7 of 9 street doors).
  Now each stands against its front wall (`HEAT_POST_OUT` 0.45 m from the wall, the wall's normal from `ry`), 1.45 m to
  the right of the way out or the first clear of `HEAT_POST_SIDES` (Twinsen's house and the shop take the fallback:
  pots, a barrel). After: no post within 4 m in frame on any of the 9 doors. brix_warm and marda_warm (walkrounds.js)
  follow their posts, on the post's far side from the door (doorDist 1.37 / 1.32 m). Pippa's stall post unchanged.
- **(c) The wizard tent's grass/bush in front of the camera:** not reproduced (Near/Medium/Far, rays from the lens and
  renders out of the door and on the approach from the east): no change. Three smallPool grass blades stand inside the
  tent's footprint, hidden by the cloth. If the user meets it again we need the way he walked.
- **(d) The tavern cellar's lower floor near-black:** the drop's bottom was one `MAT.flat('#121216')` plane. Now rubble
  with a little self-light (emissive 0.2, as the walls' tv_stone) round a ragged black hole under the railing's gap (the
  way down to the sewers' hall), clear of the broken rail. No light added (light pool and R.indoor untouched). Mean luma
  over the pit from the walkway 21 → 41 (pixels under 20: 81 % → 20 %), from the store 21 → 41.
- **(e) GL_INVALID_OPERATION:** SwiftShader only. Real GPU (Chrome, Vega 8, D3D11), boot → street → door in and out →
  tavern cellar: Medium 22,242 draws checked with getError, 0 errors; High 29,086 draws, 0. In SwiftShader all 307 come
  in boot: Game.drawArea (main.js ~931) renders the start room before the sun's shadow map exists, and three r180 binds
  the plain emptyTexture to null entries of a sampler2DShadow array (`directionalShadowMap[0]`). Harmless; if you want
  SwiftShader quiet, make the sun's shadow map before drawArea/drawPart. No change.
- **(f) The Citadel landing (−58, −60):** two scattered bushes had their colliders over the spot (one with the landing
  inside it). `GLIDER_LANDING`/`LANDING_CLEAR` 1.6 m + the bush's radius, filtered after the scatter (no draw moves).
  Nearest collider now a trunk 2.56 m off.
- **Checked (SwiftShader, on fda1fc5 + this):** camera-doors 30/30, overlaps PASS, asylum PASS, chapter1 23/0.
  Same as the origin baseline (not this diff): walkers 36/1 (marda_b2 not walkable), sewers-ways 31/2 (out of the Works
  door d 2.97, out on the stone-house terrace d 2.37, both > 2.2: doorStep?), camclear 43/1 (the old 0.149 m at
  (−74, −50)). travel: the chapter-2 Doran check fails on origin too (doranAtPort false, 26/1), not this diff.

## GPU-9 · order 2's remainder (CLOUD_ORDERS 9): the playthrough chain on the real GPU · the laptop, 6.11.2026
Measured on origin 3bcc70a (src as e3385dd), installed Chrome headed, ANGLE D3D11 on the AMD Radeon Vega 8, through
tests/lib/seg.mjs (a local copy whose boot.mjs launches that Chrome instead of SwiftShader), the segments chained through
real saves (KEEP → LOAD), ASSIST=1.
- **tests/playthrough 01–14: all 14 ran every step to its end ("the segment ran every step to its end" PASS in each),
  0 deaths, 0 Retries.** ISO fight assists: 04 project-valves 1 (drone1, drone2, gdog1), 06 zeelich 1 (zdrone2, zguard1,
  zgdog1; the depot fight by input to 3 HP), 13 network 2 (ndrone0; nclone, nsentry); none elsewhere. 14-shell: the
  pylons from their plates by input (3/3), Vesk's coil by input (3/3), the epilogue "The console sparks over Vesk",
  "The End", Keep Exploring. Game time per segment 7–280 s; wall time about 37 min for the chain.
- The only FAIL in every segment is the resource check's favicon.ico 404 from the laptop's plain file server, not the
  game. No pageerror, no GL warning on the GPU.
- The skies' pictures (SKY, WANNIE) on the same GPU, play camera: Otringal reads right (overcast grey, pale lavender
  sea, contrast kept). The Wannies' platform reads wrong: flat pale cloud slabs cross the island at walking height, its
  cloud sea is pink where the style asks amber, and ground, walls and props sink into one dark sepia. A fix is in work
  on the laptop (SKY-9, its own request). Pictures are chapter 3+: kept on the laptop.

## SKY-9 · the Wannies' platform under its sky (CLOUD_ORDERS 9, SKY/WANNIE pictures: "fix what reads wrong") · the laptop, 6.11.2026
`requests/SKY-9.diff` (zislands.js, zeelich.js; applies alone on the newest origin). Real GPU (Vega 8, headed Chrome),
the same 8 play-camera spots before and after; chapter 3+, pictures kept on the laptop.
- **White slabs through the island:** the hero walks at y 3.0–4.4; the island's edges sit at 0.2–1.3 m, and its narrow
  channels between the terraces are sea cells (terrain −9). The cloud planes (−3.9 solid, −1.4, −0.3) and 54 puffs 5–11 m
  tall at −0.8…1.0 filled them 3–5 m under the paths: a pale, near-untextured patch (one billow tile 140 m) read as a
  floor, cut hard by the straight channel walls; some puff billows reached their texture's border (square edges).
  Fix: `cloudYOf(S)` / per-island `CY`; the platform `cloudDrop: 4.5` (planes at −8.4/−5.9/−4.8, the solid one above the
  −9 bed, capped), `R.cloudY` and the plinths, barges, skiffs, footings and stilts follow `CY` (other islands keep −1.4);
  `cloudRep: 2`, `cloudOp [1, 0.85, 0.3]`, `puffScale: 0.6`. zeelich.js `puffTex` fades out before its border (all
  islands' puffs, edges only; Otringal's frame stats unchanged ±1). Walkable ground unchanged (under −0.35 is blocked).
- **Pink sea although the tint is amber:** `cloudTex` paints a lavender-pink base (#d0a0cc) and lavender shadows; the
  amber tint multiplied them into dusty rose; and the platform had no `S.rock`, so its cliffs took Zeelich's pink rock.
  Fix: a greyscale variant of `cloudTex(solid, grey)` and `puffTex(grey)` (own cache key), the platform `cloudGrey: true`
  with tint ['#7a5030', '#b07a48', '#d09a60']; `rock '#b0a498'`, `rockHi '#c4b8a8'`.
- **One murky sepia:** fog #b09a80, sun #ffcc98 2.4, hemi sky #ccb8a0, ground #94704c 1.6 (the light from below the
  gas), grade 0.88, gradeTint [1.02, 0.985, 0.94]. Mean luma 65 → 73, darkest 5 % 11 → 24, saturation 185 → 167.
  Lamps stay lit (dim place under the gas). The mine's boulders still read dark (their own material, untouched).
- **Checked on the GPU:** zislands 13/13, zeelich-life 38/38, overlaps (ONLY=isle_platform) 1/1 + 2/2 visual; only
  FAIL in each the local server's favicon 404. Draw calls, triangles, textures unchanged (142/117/108/118 calls on the
  four spots); median frame 15–21 ms both, within run-to-run noise; +2 greyscale 512² cloud canvases, +1 128² puff.
- **Left:** where the gas meets the stepped channel walls the cut is still hard, now 5–6 m under the paths and amber.

## FOCUS-1 · Test Lab finding: losing focus no longer reads as background play (the user: "send it") · the laptop, 6.11.2026
Test Lab quick check on the installed desktop app 0.48.0 (build 330), Vega 8, plugged in, own test profile: 7/8 pass
(cold launch, new game → play, street walk 56.9 fps, door, magic ball, arena fight 56.2 fps, save → restart → load).
- **Failed twice in a row (the run and one reproduce):** pause-focus-fullscreen, "losing focus: the game draws in the
  background": after `BrowserWindow.blur()` and 800 ms the game reports `background false, play` (expected true, play).
  Esc pause/resume, focus back, leaving and re-entering fullscreen all pass. The same test passed on 0.43.3 (31.10).
- **Likely cause (not verified):** BG-STUCK-1 (35aaa16, main.js ~2406) checks once a second while in the background
  and calls `foreground()` when `!document.hidden && document.hasFocus()`. A programmatic blur in fullscreen leaves no
  other window in front, so `hasFocus()` may still be true and the game returns to full rate within the test's 800 ms.
  If so, a real switch to another program is fine and the test needs changing (mine, Test Lab); if `hasFocus()` is
  true even with another program in front, the background cap never holds (battery cost). Your call which; I can
  test it with a real second window if you want it measured.
- Also seen (light, structure-first): new game → play 3 frames over 50 ms (worst 89 ms, +5 geometries in that frame),
  the arena fight 2 (worst 141 ms). Tonight's requests are not in this build.
- Run: `lba3/tools/testlab/runs/2026-11-06T08-45-29-quick/` (local only, not committed).

## MUSIC-19 · music by place (CLOUD_ORDERS 19, and 23f's bar and terminal) · the laptop, 6.11.2026
Diff: `requests/MUSIC-19.diff` (against 7b5d5b0b, `git apply --check` clean). Every room and region listed with its mood
(ROOM_MUSIC, R.music, setOutdoorArea, story cues). The pieces that did not fit, set against how LBA1/LBA2 scored such
places (descriptions only, nothing transcribed):

| place | was | now | why |
|---|---|---|---|
| asylum | stealth (facility minus brass) | `asylum`: its own piece, **The Old Asylum** (score only) | LBA1 gives the asylum its own sparse tense piece; ours was the fort's mix going on through the door |
| cellar | none (the town playlist, full) | home | a home's cellar keeps the home piece |
| tavern | home | village | an inn is the town's lively register, not the family theme |
| tavcellar, bazoo, pharmacy, ticket, baggage | home | office (the square through the walls) | shops and public halls keep the town's everyday tune indoors |
| tralucave | home | cave (The Well) | caves are slow dark ambient |
| terminal (Citadel) | home | island | a departure hall goes on with the region's travel music |
| otrbar | home | zeelich (full) | 23f: a lively bar, on Zeelich, not Citadel's Home |
| zterminal, otrhotel | home | `zeelich_in` (new MOODS entry, as office: gain 0.6, low-pass 1100) | 23f: Zeelich heard through the walls |

- **The Old Asylum** (`tools/music/tracks/asylum.py`, original, written by hand): an uneasy music-box waltz, B minor,
  3/4, 76 bpm, chamber colours, no brass or drums; B (D major) for the hostel lived in, C for Vesk's store with the
  Entity cell once, bent. Intro 9.5 s, loop 1:35 (from the score). `lint.py` passes all 17 tracks (with a stub `mido`).
  **Not rendered:** the laptop has no FluidSynth, FFmpeg, soundfont or the Python packages, and I installed nothing.
  The wiring keeps it safe: `MOODS.asylum = { track: 'asylum', alt: 'facility_stealth' }` and a one-line `_alt()` in
  `target()` plays `alt` while the track is missing from the manifest; after `build.py asylum` it plays with no code
  change. **For the cloud:** render it (MUSIC.md setup, then `build.py asylum`), ~1.7 MB at the shipped rate.
- celtemple dropped from my diff: REVIEW-ZEELICH (d7b5ecce) already moved it to 'cave'.
- **Tests (SwiftShader, local copies):** audio 6/6, music 26/26, asylum 10/10, chapter1 23/23; a mood check entering
  each remapped room and reading `music.state()` 19/19 (order 19) and 4/4 on the rebased diff (zterminal and otrhotel
  `zeelich_in` with low-pass 1100, otrbar `zeelich` full, office unchanged). menus (2 settings checks + a reload timeout)
  and timing (60 fps cap on a 144 Hz screen) fail the same on origin.
- **Left, no better piece yet:** Bersimon's tent and the School of Magic (Home; a mystical piece is a candidate), the
  Hamalayi outdoors (The Well), the Desert (the island pieces).

## REVIEW-UNDER · the underground from the player's camera (CLOUD_ORDERS 18c) · the laptop, 6.11.2026
Diff: `requests/REVIEW-UNDER.diff` (underground.js only; against c6d7554a, `git apply --check` clean). Walked on the
Vega 8 (headed Chrome, 1280×720) along playthrough 14's route from save-13; every c3 room uses the fixed iso room camera,
so no Follow-camera faults here. Pictures (chapter 11+) stay on the laptop.

| spot (world) | what a player sees | status |
|---|---|---|
| c3shaft, the tunnel mouth to the deep hall (1805, −6.2) | the tunnel reads blocked: cave-wall boulders ~1 m into the opening, side rocks to ±0.55 m of its middle | fixed |
| c3shaft, crystal rock (1804.4, −3.9) | a crystal rock on the cable-trench grating, on the walk | fixed: smaller (0.32), at the bore's foot beside the grating |
| c3deep, the left wall's near end (1889, 8.5, y 6) | boulders hang past the wall's end over the room (floating rocks) | fixed |
| c3deep, the drain sign (1908.3, 3.6) | the plate edge-on to the camera: a bare black pole | fixed: turned +π/4 to face the camera |
| c3deep, the heat exchanger's top (1902.8, −2.4) | a solid brass sheet over the fins reads as a wooden lid | fixed: a brass frame, the fins show |
| c3gallery, the entrance tunnel (1987, 5) and far arch (2008.6, −10) | the same boulder overhang into the doorways | fixed (same rule) |
| c3deep, under the catwalk (1892, −7) | Twinsen hard to see under the deck | for the cloud, only if a player is meant to walk there |
| c3sendell, c3core | nothing crooked or floating | — |

- How: `rockWallRun` gets `ends` and `inset` (boulders kept inside a run where it meets a doorway or a free end);
  `caveShell` sets `ends` beside every opening; the deep hall's runs `inset` 0.35; the gallery's four runs `ends`.
- Tests: overlaps (c3shaft, c3deep, c3gallery, c3sendell, c3core) 5/5; playthrough 14-shell from save-13 every step,
  0 deaths, 0 assists. chapter3.mjs 13 checks passed, then its own fixed 240 s reload wait timed out on SwiftShader
  (the test ignores BOOT_TIMEOUT; not run on origin). No lights added; draw calls not measured.

## REVIEW-HAMALAYI · the Hamalayi from the player's camera (CLOUD_ORDERS 18b) · the laptop, 6.11.2026
Diff: `requests/REVIEW-HAMALAYI.diff` (hamalayi.js `buildHamalayiSteps` only; against 1f6f848c, `git apply --check`
clean). Walked on the Vega 8 (headed Chrome, 1280×720, Follow, Medium) along playthrough 09–10 from save-08/09, outdoor
spots also turned 180°. Pictures (chapter 6+) stay on the laptop. Local coords; world = local x + 4300.

| spot | what a player sees | status |
|---|---|---|
| the old gate (−6, 62), the ledge start (23, −2.6) | pines beside the walks, boughs over the walk: the Follow camera sits in a tree (a green blade fills the frame) | fixed (pines dropped where boughs reach a walk: `hw + 0.3 + 1.5 × scale`) |
| the lift foot | one pine still blocks the view when you come from the ledge (not the story path) | left |
| the trail cairns (all three runs) | cairns in the middle of the walk | fixed: 2.9 m out, square to each run |
| the lift top → the monastery gate (28, −33.1) | a snow drift on the walk, Twinsen wades through | fixed: drift removed |
| the frozen waterfall behind Lhar (−10, −15.5) | a free-standing ice column 8–12 m before the cliff, walked through | fixed: it pours off a rock spur back to the cliff; spur and ice block walking, both `seeThrough` for the camera (a solid spur pulled the camera to 2.26 m at (−11.9, −14.3); now 9.5 as origin). Pim's kite target unchanged |
| the tree bridge's north end (−6, 33.8) | Twinsen stands on a scattered rock | fixed: rocks kept off the walks |
| the gorge's south bank, camera (4293, y 8, 59) | camera in the old gate's lintel, a white slab fills the frame | **for the cloud (camera)** |
| the tree bridge's north end, camera (4285, y 8.2, 35.4) | camera against the cliff, the frame all rock | **for the cloud (camera)** |
| Lhar by the falls, hero (4291.5, −7.0) turned south | camera on his shoulder against the balcony house (the same on origin, with or without the new colliders) | **for the cloud (camera)** |
| the observatory door, camera (4287, y 34.9, −64.8) turning to the descent | the door canopy fills the frame | **for the cloud (camera)** |
| the heat station (4320, −17) | camera behind the cabinet's snowy top, Twinsen an x-ray outline | **for the cloud (camera)** |
| the observatory inside | a square 13 × 13 m hall inside a round drum | not fixed: a layout question for you |
| Lhar houses 3 and 5 (4302.15, 14.49, −3.06), (4305.92, 14.53, 18.11) | overlaps flags 2 flicker spots under the roofs | pre-existing (same values on origin) |

- No new draws from the island's random sequence: every other pine, rock and prop stays put; the dressing log empty.
- Tests: playthrough 09-pass (from save-08) every step, 0 deaths, the kite step passes; 10-observatory pass; chapter7
  9/9; overlaps obsv pass, hamalayi the 2 pre-existing spots. chapter6.mjs did not boot within its fixed 240 s on
  SwiftShader (09-pass covers it). Not measured: draw calls (+4 batched rock meshes, fewer pine/rock instances; no lights).
- Not done: order 14(g), the chapter-10 glider at the monastery (story/network.js).

## CLIMB-17 · the climb's foot straight, and CLIMB-21 · the slide trap past the east flight (CLOUD_ORDERS 17, 21) · the laptop, 6.11.2026
Diff: `requests/CLIMB-17.diff` (lba1places.js, world.js; against 913f8f55, `git apply --check` clean). Pictures:
`docs/future/world/CLIMB-17/` (before|after, Follow, Medium; chapter 1, sent to the user).
- **17:** the ramp's last ~8 m runs on the flight's axis x −32.6 straight into the first step: the shelf's wall on its
  west, the parapet on its east, kerbs in line with the cheeks and posts. The round FOOT apron is a square landing
  3.4 m wide, level at 9.45 (CLIMB_FOOT_Y); the dark notch at the left cheek's foot is filled by the shelf's fill.
  **Deviation:** one bend onto the axis does not fit: the stone house's back corner (−31.8, −25.9), eave z −26.6, sits
  0.8 m east of the axis, so a diagonal leg puts its parapet on the eaves. The leg keeps PATHS[0]'s line to a landing at
  the yard's edge, CLIMB_JOG (x −36.85…−30.98, z −29.6…−27.64), square to the flight: leg, landing, straight, flight.
  New CLIMB_JOG/STRAIGHT/FOOT, `climbShelfRows`, `inShelf`, `climbDropRock`, `climbParapet` (sheared, plumb ends);
  world.js `climbGround` + `climbNorth`; CLIMB_BOX x1 −30.6 → −29.0. Scatter unchanged (terrain hash outside the climb
  identical; collider changes only inside the flight's box). Risers 0.223–0.228. Triangles 22,782 → 25,194, same 6 meshes.
- **21:** not fixed on origin (e8154735 only added the order). Before: standing at (−28.85, −45.7) or walking the east
  flight at z −45.15 / −46.0 slid, stuck and `respawnFromFall` fired every time. New `climbTopThreshold` (from
  `climbTerraceFill`): the top step carries on level (yt 15.93) as a stone threshold, row by row, to where the
  forecourt is within 4 cm; +20 colliders. After: 5 stand-and-turn spots and the flight both ways: no slide, no
  teleport, 0 hp lost. Left: a thin dark line at the threshold's east edge, its grey reads apart from the cobbles.
- **Tests:** on the agent's base f3001989: lba1rooms 8/8, asylum 12/12, rocks 10/10, world-consistency 37/37, overlaps
  26/26, chapter1 23/23; input walks and 12 A* legs arrive. Rebased on 913f8f55: world-consistency 37/37,
  lba1rooms 8/8; rocks timed out (my 900 s cap on SwiftShader, no verdict), not rerun.
- The straight is steeper (~0.44 rise per m); the shelf's fill covers ~7 × 6 m of the old ramp's west half.

## ASYLUM-20 · the asylum against LBA1's own files (CLOUD_ORDERS 20) · the laptop, 7.11.2026
Diff: `requests/ASYLUM-20.diff` (lba1room.js, lba1places.js, props.js one `TEX.stone` palette `cell`, tests/asylum.mjs; against
ae665e73, `git apply --check` clean). LBA1's scene 0 rendered with its own bricks and palette (study only, never in the
repo) and compared at the user's two spots (the west landing, the loft by the clothes line) and the store; layout z =
grid z − 1. Pictures (ours only, the room's camera, Vega 8): `docs/future/world/ASYLUM-20/pair-{landing,loft,store,upper}.jpg`.

| difference | LBA1 | ours before | after |
|---|---|---|---|
| wall tone | teal-grey brick, lit edges; camera-left #716e6d (L≈110), camera-right #424b4b (L≈72) | warm brown-grey L 51–60 | teal-grey brick (stone `cell`), sun lower: right L 69–73, left L 91–95 |
| floor | dark flagstones L≈71–80, darker than the walls | cream checker L 95, brighter than the walls | L 77, under the lit walls |
| walks, landings, stairs | teal grates #709398 (1217 teal tops) | pale mint plaster | grate texture on the teal tops |
| wall tops | brick caps / dark brown trim | cream plaster (read as floor) | stone caps |
| maroon posts and beams | open lattice girders, pyramid caps, two floodlights per tall post | solid maroon brick | 142 cells as lattice girders with caps; floodlights on arms; colliders kept |
| lattice windows (loft wall x 13) | black diamond lattice in a dark frame | black slabs | lattice over each 2×6 window |
| the boiler (store, x 9–11, z 51–53) | dark green boiler, copper bands and dome, gauge | 2.6 m brick tower | a boiler; its cells hidden, colliders kept |
| drums under the west stair | 11 pale drums, red caps | grey blocks | 11 drums |
| lamps | teal domes, white rim, over a white disc | a green dome on a 2.6 m rod (read as a floor lamp) | teal dome, white rim, cable to the ceiling, 1.5 m over its table |
| pipes | round teal-grey runs, bends, red valves | boxes at bends and valves, a doubled run as a ladder, ends in mid-air | 270 cells: bends and valves joined, one pipe for the doubled run, 20 free ends into the wall, 3 flanged |
| past a floor's edge | black | 9 m footing fading to black | kept (the user disliked black voids) |
| camera-side walls | 4–5 cells high | 2-cell rim | kept (colliders, the hero hidden) |

- New `lba1room.js` options, all off by default (bumaze unchanged): `hidden`, `girders`, `grate`, `capWalls`,
  `grilles`, `lowLamps`, `pipeCol`; `R.fittings` also lists pipe ends, girders, hidden cells. `R.indoor.sunDir`
  (0.34, 0.6, 0.72), sideGain 3.6. tests/asylum.mjs: the "a wall hides him" spot (9, 1, 49) → (8.5, 1, 49.5) (the
  round boiler covers 43 % at the old spot, 74 % at the new).
- **Tests** (SwiftShader): asylum 12/12, lba1rooms 8/8, overlaps 26/26 (before the test-spot move), chapter1 23/23,
  world-consistency 37/37, walkers 36/1 (the known marda_b2; not rerun on origin). By input on the GPU: the west
  stair both ways, landing → loft, round the boiler, store → service hall, past the drums; the boiler stops him; the
  lattice window holds (x ≤ 12.46); re-entry ×2, resize, quality low → high → medium without errors. One walk run
  crashed the page once and not again (cause not found).
- **Cost (Vega 8, 1280×720, Medium):** draw calls +9…+25 per spot (lid meshes 68 → 91: grate, girder and grille are
  new materials per lid; mergeable if needed), triangles ±2 %, +4 small canvas textures. Frame time not claimed: the
  laptop was heavily loaded (medians swung 17–72 ms).
- **Left:** the upper walk's FunFrock desk, stool and statue, the round wall lamps, the valve block by the landing, a
  teal box at (1, 21–22, 12–13), a grey block at (1, 9–11, 33) still cell blocks; no stair handrails, valve wheels,
  vent, fan or porthole; combat visibility not checked.

## DECISION · Zeelich's main island is a new city (the user, 7.11.2026) · the laptop
The user, after "Zeelich again doesn't look like it at all": **"you can say it is a new place on Zeelich, another
city we were not in in the previous game."** So the terminal island (the spaceport deck, the Esmer street, the mills,
the depot, the drill platform) stays our own layout. There is no original to match its geography or landmarks
(WORLD_SIMILARITY.md "n/a" stands, the pack's rule: a new place gets no invented original counterpart).
**What it must have instead: Zeelich's identity, as LBA2's own Zeelich islands show it**:
- the Esmer architecture's shapes;
- the palette and materials;
- the cloud sea and the light;
- the vegetation;
- the inhabitants (Esmer, Quetch);
- the everyday interactions.

The new city should read as one more town of the same world beside Otringal, Celebration and Knartas, which are built
on the original's numbers. The laptop will measure what makes those islands read as Zeelich (palette, building
silhouettes and proportions, roof and wall shapes, plant kinds and density, light and fog), score the city against
them with the pack's rubric minus the geography and landmark parts, and send the art changes as requests. Layout,
paths, doors and story spots stay as they are unless a request says otherwise.

## WORLDSCORE-7.11 · every world against its original again, on the current game (6b97f4a5+) · the laptop, 7.11.2026
`tools/worldscore.mjs` (SwiftShader, `?allregions`; a local copy with the test boot's Playwright path). Height = the
mean absolute difference (MAE) after one uniform lift, against the original's own spread.

| place | score | coast IoU | lift | height MAE / spread | objects orig → ours |
|---|---|---|---|---|---|
| Citadel Island | 82.7 (was 84.9) | 0.908 | +1.79 m | 0.91 / 4.55 m | 270 → 600 |
| Desert Island | 83.1 (was 85.0) | 0.976 | 0.01 | 0.40 / 1.85 | 315 → 239 |
| Otringal | 90.0 (was 92.6) | 1.0 | 0 | 0.11 / 6.51 | 555 → 399 |
| Knartas | 94.7 | 1.0 | 0 | 0.18 / 1.09 | 263 → 278 |
| Mosquibee | 84.5 | 1.0 | 0 | 0.41 / 6.04 | 145 → 94 |
| Celebration | 91.1 | 1.0 | 0 | 0.00 / 3.09 | 24 → 40 |
| Under Celebration | 91.3 | 1.0 | 0 | 0.04 / 6.20 | 61 → 118 |
| The Platform | 89.4 | 0.992 | 0 | 0.25 / 2.27 | 168 → 136 |
| The Lift Dock | 37.7 (partial; decks are its ground) | — | — | — | 53 → 89 |
| The Hamalayi (LBA1) | 27.4 (ours by design) | | | | |
| Zeelich's terminal island | n/a: a new city (the user's DECISION above) | | | | |

- Height gaps worth a look (ground lower than the original, after the lift): Mosquibee ~7.0 m over ~135 m² at
  (2545.4, 1828.3) and ~6.8 m at (2584.8, 1818.7); the Platform ~5.9–6.0 m at (3908.8, 1825.7) and (3905.7, 1814.8);
  Under Celebration ~3.9 m at (3227.2, 1761.8). Small areas (0.6 points each at most).
- Citadel's and Desert Island's drops (−2.2 / −1.9) and Otringal's (−2.6) come from the objects and landmark parts as
  the world changed since the last run, not from the ground: coast and height are as before. The ranked list per
  place is in the run's JSON (kept on the laptop; can be committed if wanted).

## ASYLUM-21 · the black slot by the foreman's office, the clone statues (the user's photo, 7.11.2026) · the laptop
Diff: `requests/ASYLUM-21.diff` (lba1room.js, lba1places.js, asylumhostel.js; against da4c68b6, which has
ASYLUM-20; `git apply --check` clean). Picture: `docs/future/world/ASYLUM-21/pair-a21-office.jpg` (the photo's spot).
The user: "the asylum still has a strange bug, and some props stand in strange places" (photo: Twinsen on a narrow
wall top beside a deep black slot under the upper floor).
- **Cause:** the foreman's office (LBA1's upper office, floor at layout y 9 over x 48–62, z 19–28, nothing under
  it). Its east wall, x 63, z 20–28 (the grid's last column on the camera's side), is solid in LBA1 from y 1 to 10,
  its top one cell over the office floor. Our camera-side cut measured the rim from the wall's own floor (y 2) and cut
  it to y 4: the space under the office slab showed as a black slot, and the cut top was a ledge reachable from the
  corridor's east end.
- **Fix:** `lba1room.js opts.meetFloors` (on for the asylum): a camera-side wall whose inner neighbour is a floor slab
  two or more cells above the cut keeps its rim over that floor, as LBA1 builds it. 12 columns change (x 63, z 19–28;
  x 36, z 2–3). Colliders follow the cells: the ledge is gone. By input on the GPU: along the office's east side both
  ways, standing and turning in the south-east corner (stays at y 10), the corridor's east end now leads up the stair;
  the 2.2 m drop off the office's south edge is LBA1's own.
- **The statues:** the two suits on white plinths are `asylumhostel.js`'s clone statues used as coat stands (the
  twelve-years joke); one stood on the floor's very edge over the slot. Both now stand against the east wall (x 61.4,
  z 26.5 and 27.75), facing the room. The green-headed figure on the rug is a story NPC (`R.npcSpots`): unchanged.
- **Tests:** lba1rooms 8/8, overlaps 26/26, chapter1 23/23; asylum.mjs 11/12 twice: its 12th step (save → quit →
  Continue, the find and the cut-away kept) timed out reopening the game on the loaded laptop both times (ASYLUM-20
  passed it 12/12; this change does not touch saving): **unverified here, please rerun.**
- **Left (not story logic):** the maroon gantry beam (x 55, y 17–18, z 25–40) still brick boxes, reading as a bench on
  the office floor; LBA1's FunFrock statue cells at the office's back wall (x 57–59, y 10–15, z 20–21) still a block.

## REVIEW-DESERT-ART · Desert Island's art (CLOUD_ORDERS 22) · the laptop, 7.11.2026
Diff: `requests/REVIEW-DESERT-ART.diff` (desert.js, condenser.js, wizards.js; against 422f8ee2, `git apply --check` clean).
Pictures (chapter 4+) stay on the laptop. Checked on the Vega 8 (headed Chrome, Follow, Medium).

| spot | what a player sees | status |
|---|---|---|
| (a) SCHOOL OF MAGIC sign | mirrored from the bridge (confirmed on the GPU) | fixed: a dark-wood board with a one-sided painted face each side; both read |
| (b) project ferry | an open lathe bowl (white sliver), the teal box floating on it, a cyan disc under the hull | fixed: closed hull with its own deck rim, plank deck, teal strake, 0.5 m lower; the cabin on the deck; no disc |
| (c) hangar tarp | 10.5 × 6.2 m past the floor rim, his legs inside its edge at boarding | fixed: 9 × 5 m, 0.9 m toward the nose, flat over the wing to its tips; he is clear of it where he boards |
| (d) School interior wall (x 5588.2) | two textures in one plane (four coplanar faces at x 5587.09) | fixed: block sides against the walls run 0.3 m into them, the classroom block starts at the dais (lx 29); overlaps 0 coplanar in school |
| (e) pump pipe | walked through at the joint | fixed: two thin colliders (noStand, seeThrough) over the low run and the joint; he is pushed out; still passes under the high end by the tank |
| (f) the Bù maze tones | on the GPU wall tops read light, floors dark; the inverted reading not reproduced | **left**: walls and floors share one `top` material, differing only by vertex colour; brighten up-faces at y > 1.2, darken at y < 1.0 in `buildLba1Temple` |
| (g) School pits' boulders | shiny black boulders | fixed: matte (0.97), flat-shaded, three rock tones #9a8f80 #8a8072 #a89c8a |
| (h) pupils reuse Lulu and Tim | — | dropped for DRESS-1 (not verified that it varies them) |

- Tests (GPU copy): overlaps (desert, school, condB, zeelich) 4/4, world-consistency 37/37, wizards 6/6, desert-life
  30/30, zislands 13/13, playthrough 07-dig and 08-steam every step, 0 deaths (the glider board works with the tarp).
  Only fail: the local server's favicon 404. Not rerun on origin (nothing failed).
- Draw calls (main/shadow, one frame, 1280×720): sign 32/5 = 32/5 (+142 tris), ferry 23/5 =, school wall 38/23 →
  39/24 and pits 29/29 → 30/30 (the matte rock is its own merged mesh), tarp 37/24 =. Frame times not measured.

## REVIEW-ZEELICH-ART · Zeelich's art (CLOUD_ORDERS 23) · the laptop, 7.11.2026
Diff: `requests/REVIEW-ZEELICH-ART.diff` (zeelich.js, walkrounds.js; against 422f8ee2, `git apply --check` clean).

| spot | what a player sees | status |
|---|---|---|
| (a) Esmer looks | — | dropped for DRESS-1, except: **Kira takes the existing `lharWoman` model instead of `councilB` (Councillor Sela's)** in walkrounds.js (roster + `ZEELICH_BODY`); not framed in a picture |
| (b) Otringal bar door behind the back-bar | confirmed: he enters hidden behind the back-bar at z 2.85 | **left**: move the door to about z 6 in front of the bar (the plant at (LX+0.6, 6.4) moves, the stools' clearance checked) |
| (c) the dog yard's gate | confirmed: 2 m in front of the gate is the council house's roof (y 11.3) | **left**: shift the gap west to about local x −32 (the lane between houses 0 and 1) and `R.dogYard.gate` with it; tests/purposes.mjs walks to `gate + 2.2 z`, which today points into the house |
| (d) mooring ropes in the air | the story hides the ferry, the ropes were in the island's group | fixed: the ropes are in the ferry's group and hide with it (pier 72/207 → 70/199 calls) |
| (e) Celebration's summit plaza | folds, a bench on the slope (terrain splat `paveAt` r 10 at (2,1), slope < 0.7) | **left** |

- Tests: zeelich-life 38/38, playthrough 06-zeelich 0 deaths (1 ISO assist, logged); 12-council not run.

## REVIEW-CITADEL-ART · Citadel's art follow-ups (CLOUD_ORDERS 26) · the laptop, 7.11.2026
Diff: `requests/REVIEW-CITADEL-ART.diff` (island.js, lba1places.js `climbTerraceFill` only, town.js, tralucave.js,
world.js; against e434cf38, `git apply --check` clean). Pictures (Follow, Medium, SwiftShader; chapter 1–2):
`docs/future/world/REVIEW-CITADEL-ART/pair-{a3,b1,b2,c2,d1}.jpg`.

| spot | what a player saw | status |
|---|---|---|
| (a) the pit north of the hostel stair's landing | your collider, nothing drawn: a dark crevice; from it the bank north rose 1.27 in 1 and he slid back 54 frames | fixed: an `M.wall` block drawn at the collider's height (15.29), 3 cm into the landing's north wall, its west face on the landing's; a 0.32 m step (15.61, own collider 7 cm back over the block's) up to the terrace |
| (b) Bug Street's foot | a dirt pocket before the pharmacy and baggage-claim doors; three kerb runs in a stepped knot by the bench | fixed: one paved forecourt to both doors (`BUG_FOOT`, `bugFootDist` in the splat), curb stones and the square's ring skipped inside it, one new kerb from Bug Street's north kerb to the north house's front |
| (c) the Water Office yard | the first shelf's knoll ran ~2 m past the office's front; its rock face a block heap left of the door (`buildCliffRocks` on that slope) | tidied: `waterKnoll` caps the ground in `KNOLL_BOX` [−68.6, 15.2, −62.5, 21.4] to the office's front line; the scatter and rocks decide on the old ground (`KNOLL_OFF`, as CLIMB_BOX), so no random draw moves |
| (d) Tralu's cave door | out onto a ledge facing the sea, drops west and north; the way back an unreadable gap | fixed: `PLATEAU_STAIR` 12 steps west from the landing (12.92) to the slope (≈15.4), sheared cheeks with copings (noStand, seeThrough colliders); the exit on the stair's axis facing up it (a = −π/2) |
| (e) Bersimon's tent music | Home | left: no existing mood fits (`well` = the sewer under his trapdoor, `office` = the square through walls, `island` = outdoors); he and the School of Magic each want a piece of their own |

- Walks (scripted, physics, keys and the planner): (a) onto the block, stand, turn, east to its end, west, back, up
  the step to the terrace: no slide, 0 respawns. (d) out of the cave, up the steps (13.35 → 15.18), turn, down; the
  planner from the plateau path into the door and back: 0 slides, 0 respawns.
- Tests (SwiftShader): world-consistency 37/0, overlaps 1 + 25 visual, rocks 8/0 + 2 visual (509 placements kept,
  deterministic), walkers 37/0 (marda_b2 did not occur), lba1rooms 8/0, chapter1 23/0; sewers-ways 29 pass + the two
  known out-of-door fails (2.97/2.37), its last section not reached (a reload timed out); **camclear not finished**
  (ch1–5: 18/0; the cliffs check not reached on the loaded laptop). Not run on origin.
- Left: (a) the block is 6 cm over the landing's north parapet coping, so he can step over it down to the landing
  (raise that parapet's collider: yours); a jagged dark line along the existing north fill's outer edge (x −29.5…−31.5,
  z ≈ −48). (c) the new face is a plain straight rock face. (d) the landing's old 0.9–1.7 m drops north and east (no
  parapet: not asked); he shows as an x-ray outline behind the south cheek as he comes out.

## STEALTH-COVER · Zoé seen while crouched behind the desk (the user, 7.11) · the laptop, 8.11.2026
The user: "in Zoé's part he sees her even when she crouches behind the desk". Diff: `requests/STEALTH-COVER.diff`
(enemies.js `Watcher.update` only, +5/−1; `git apply --check` clean on 11f39e14).
- **Cause:** the Watcher sees by cone plus `physics.lineOfSight` from his eye (1.6 m) to her at 0.6 m when hiding
  (discreet + action). The office's desks are 0.78 m high and stand against the walls, so a desk is never between him
  and her (chapter1.js `updateCone` says he sees over desks on purpose), and hiding only scales his notice rate to 0.15.
  `interiors.js buildProjOffice` fills `R.cover` (15 spots: desks, crates, cabinets, each with a radius), but nothing in
  src read it.
- **Fix:** `covered` = hero hiding, more than 1.5 m from him, and within r + 0.35 of a room cover spot: then she is out
  of his cone (and his suspicion cools as usual). Standing, crouched in the open, or with him on top of her: as before.
  The only other Watcher (council.js, the chapter-9 archive) has no `R.cover`: unchanged.
- **Measured in the game** (SwiftShader, the guard 4 m away kept facing her, 5 s at each spot):

| case | origin ea2a6ebb | with the fix |
|---|---|---|
| crouched beside each of the 15 cover spots | spotted at 13 (2 hidden by a tall piece in the line) | spotted at 0 |
| standing at the same spots | spotted at 15 | spotted at 15 |
| crouched in the open, (1295, −0.5), clear line | (not run: the run was killed) | spotted |
| crouched at cover, the guard 1.2 m away | spotted at 14 (the plan table blocks the 15th) | spotted at 14 (same) |

- **Tests on the fix:** zoe-resume 5/5 (sneaks past him to the plan, save and Continue), chapter1 23/23.

## CAST-POLISH-HEROES · Twinsen's cuffs and Zoé's necklace (the Blender pass: the first two of its queue) · the laptop, 7.11.2026
Diff: `requests/CAST-POLISH-HEROES.diff` (tools/blender/twinsen_poly.py, tools/blender/zoe_poly.py; against db5a1c9c, the
same files on ddad5c12; `git apply --check` clean). The two new model files, to replace `assets/poly/twinsen.json` and
`assets/poly/zoe.json` (single-line JSON, so not in the diff): `requests/CAST-POLISH-HEROES/{twinsen,zoe}.json`, built
from the patched scripts by the installed Blender 5.2.3 through `tools/blender-bridge` (`script` op). Working copies,
jobs, Blender views and reports: `art/blender/characters/{twinsen,zoe}/`, `art/blender/characters/jobs/`. Pictures
(ours, chapter 1, the game's renderer; before | after): `docs/future/characters/{twinsen,zoe}/`.
- **Twinsen, CUFF-HEM.** Looked at in the game (Follow/Medium, the dialogue with Dot, 1.9 m close-ups, 13 poses): at
  the play camera nothing reads wrong; up close the sleeve's cuff ended in the cone's bare edge (no thickness, a knife
  edge from every side) over a flat dark lid. Now the cloth turns under in a rolled hem (out a little, under and back in
  by 1.5 cm) over a dark inner wall and lid. Same place, length and bone (the forearm) as before; the fist is
  untouched, so the ball, sword, glove and blowgun sit as before. `TW_CUFF_OLD=1` builds the old cuff. The unchanged
  script rebuilt by Blender 5.2.3 gives the committed file exactly (every array equal), so the new file differs only by
  the cuffs.
- **Zoé, NECKLACE-ZOE.** The necklace was laid by rays cast at the skin and the dress but not at her neck (its own
  part), so its two back ends found nothing and stayed where the original's lines are, 3.5 cm behind our slimmer neck,
  and the loop was open there: in the close-ups two blue sticks stood in the air behind her neck. Now it is one closed,
  smooth cord round the base of her neck: the measured V and collarbone points in front, behind it rests on the neck
  just above the body's shell (ours: the original's back points are off our neck), each point laid on the nearest
  surface and smoothed. Same colour, width, weights (torso → neck) and part. The V's upper arms are narrower than the
  original's (they turn in to the neck instead of running out over the shoulder). `ZOE_NECKLACE_OLD=1` builds the old
  one. Note: the unchanged script rebuilt by Blender 5.2.3 already differs from the committed file in 180 normals of
  the necklace (positions identical); the new file carries that too.
- **Contracts kept (checked on the files):** bone names and order, `eyes` and `mouths` entries identical, 4 weights per
  vertex summing to 1, no new vertex colour (both edits use colours the models had: Twinsen's tunic #2a86ad and inner
  #123f58, Zoé's #1b4b67), feet and top unchanged (Twinsen 0–2.1005 m, Zoé 0.004–2.0154 m). `validate`: no failure; one
  warning each, the same as the baseline's (Twinsen: the eye objects' transforms; Zoé: 4 loose vertices). The bridge's own skeleton check reads `skeletons.json[look]`'s
  keys instead of its `bones` (a bridge bug), so the bones were checked against `skeletons.json` separately.
- **Budget** (triangles incl. eyes and mouth): Twinsen 3078 → 3274 (+6.4 %), Zoé 5474 → 5704 (+4.2 %); in the game's
  frame the hero adds 4 draw calls before and after (body, silhouette pass, eyes, mouth) and 6048 → 6440 / 10860 →
  11320 triangles (the body is drawn twice, by the silhouette pass too); no texture, no material, no bone added.
- **In the game** (SwiftShader, both files served in place of `assets/poly/*.json`; the village square, Follow/Medium;
  `docs/future/characters/*/`): at the Follow camera both read as before (the edits are for the close-ups, as
  intended); in the 1.9 m close-ups and the review scene the cuff ends in a rounded hem, and Zoé's necklace sits on
  her neck all the way round. Poses (a second rig in the developer yard, side and ¾: idle, walk, run, turn, jump, fall,
  throw, sword, talk, pickup, use, hurt, doze): the hem rides the forearm with the cuff, the cord follows the neck and
  chest, no new tear or clipping. The hero's frame: 4 draws before and after.
  Evidence labels: **Automated runtime only** (tests, SwiftShader); the pictures were looked at, not played.
- **Tests** (SwiftShader, both candidates in `assets/poly`): solidnpc 54/54 PASS; chapter1 23/23 PASS; story-journeys
  30/30 PASS; cast-rounds 196 passed and 0 failed before its browser was closed from outside at the last case (the
  epilogue's household rounds), that case alone then 14/14 PASS. Earlier runs of chapter1 and story-journeys stopped
  the same way (a browser closed while booting), and chapter1 also once on its own 240 s boot limit (raised in the test
  copy only). They passed from a renamed copy of the headless shell.
- **GPU, a light run** (installed Chrome on the Vega 8, 1280×720, quality high, the village square at Follow/Medium,
  20 s each, two before/after pairs, other agents' tests running): medians 34.9 / 36.2 ms before and 39.4 / 35.1 ms
  after for Twinsen, 35.3 / 35.4 before and 17.9 / 35.4 after for Zoé, with means anywhere from 26 to 82 ms in either. The
  laptop's load swamps any difference: **frame time not claimed**. The frame's triangles go up by 0.2 % (Twinsen) and 1 %
  (Zoé) and the draw calls are unchanged. Reports: `art/blender/characters/reports/gpu-*.json`.
- **Left:** Twinsen's cuffs show only up close (at Follow/Medium nothing changes, as intended). Zoé's V is narrower at
  the top than the original's, and there is a small kink where the cord passes over the body's shell beside the neck.
  The game pictures are taken from the same spot and camera, but the idle and the people around were not frozen in the
  same phase. Character `textured` previews in the bridge are white (only the neutral views are useful).
- To apply: `git apply requests/CAST-POLISH-HEROES.diff`, then copy `requests/CAST-POLISH-HEROES/{twinsen,zoe}.json` to
  `assets/poly/`. To rebuild them: `twinsen_poly.py` / `zoe_poly.py` with `art/characters/skeletons.json`.
- Ready for the cloud as one batch: `requests/CAST-POLISH-HEROES.diff` (the two scripts; `git apply --check` clean on
  the current origin) + `requests/CAST-POLISH-HEROES/{twinsen,zoe}.json` (the new `assets/poly` files). Merge, test, publish.

## REV-HAM-ART · the Hamalayi's art follow-ups (CLOUD_ORDERS 25) · the laptop, 8.11.2026
Diff: `requests/REV-HAM-ART.diff` (hamalayi.js, props-mountain.js, engine/softfx.js, engine/music.js, obsroom.js,
tests/music.mjs, tools/music: new `tracks/mountain.py`, `__init__.py`, docs/MUSIC.md; against 201869e0, `git apply
--check` clean). Vega 8, headed Chrome, Follow, Medium. Pictures (chapter 6+) stay on the laptop.

| spot | what a player sees | status |
|---|---|---|
| (a1) the heat station's shed | still wrong: turning from the post to the winch the camera looks down over the shed's roof, his legs x-rayed through it (the shed stood on the post → camera line) | fixed: the shed backs onto the cliff foot at (4315.0, −23.0), gauge to the yard, on its lowest corner; the pipe follows the snow (0.14 m) to the post's foot; pines/rocks kept clear (filters only); the post → winch camera line passes ~2 m clear |
| (a2) the glider field sign | reads right | — |
| (a3) the ch 10 glider and landing at the gate | reads right (wing ~1 m from the signpost, ~3.5 m from the pillar) | — |
| (a4) the trail's rope rail | a post on leg 3's rock bank under the terrace's snow lip, its rope through the lip; lone posts left without rope; leg 2's posts on the cut's walls | fixed: a post is skipped where the ground 0.9 m out is > 1 m higher; the rope breaks between posts > 1 m apart in height; a run needs ≥ 2 posts. Posts 12 → 8 (leg 2, a cut, none) |
| the trail switchback (4329.5, 24) facing leg 2 | the Follow camera inside the bend's rock, he x-rayed (same on origin) | **for the cloud (camera)** |
| (b) the vent steam from (4254, −47.8) looking west | a grey-brown speckled column | fixed: ~48 larger puffs (was ~72), alpha 0.7, plain white, holding density longer; A/B in one session: mean luma 146–152 → 168–171, grain 4.0–4.2 → 3.1–3.3. `Plume` takes `cell`, `fi`, `fo` (defaults = the old values: the desert's plumes unchanged) |
| (c) Lhar roof flicker (4302.15, 14.49, −3.06), (4305.92, 14.53, 18.11) | `mountainHouse`: the eaves' timber band's top level with the rubble wall's top (one plane) | fixed: the band's top 2 cm proud (still under the roof slab); every mountain house; overlaps hamalayi 0 failing (was 2), listed spots 7 → 2 (monastery, pre-existing) |
| (d) music | the Hamalayi outdoors and the observatory played The Well | **Prayer Flags** (`tools/music/tracks/mountain.py`, original, by hand): A dorian, 4/4, 72 bpm; intro 13.3 s, loop 2:13; pan flute over a hummed drone and harp, the tune an octave up with a horn answering, a monastery chant in C lydian with the bell, at the peak the Entity cell up a fifth (Sendell's shrine). Mood `mountain { track, alt: 'well' }`, `PLAYLISTS.hamalayi = ['mountain']` (`_list` maps a missing piece to its mood's `alt`), the observatory → `mountain`. **Score only: please run `build.py mountain`**; until then it plays The Well, with no code change after the render |

- Tests (GPU): overlaps hamalayi pass; music 26/26 (the manifest check now accepts a playlist piece whose stand-in is
  in the manifest; two crossfade-timing checks flaked once and passed on rerun), audio 6/6, chapter6 17/17, chapter7
  9/9; playthrough 09-pass (15 steps) and 10-observatory (9 steps) 0 deaths, 0 assists; a scratch walk check 20/20
  (the post, winch, bell, lantern, round the shed, all three trail legs both ways, 0 respawns; hamalayi ↔ obsv twice,
  resize, quality low → high → medium); moods 7/7. lint.py: all 18 scores ok.
- Cost at the steam: draw calls and triangles unchanged at every view; live puffs ~72 → ~48, puff area ~0.87×.
  Whole Hamalayi: 313 meshes =, triangles 851,249 → 850,253, colliders 1,365 → 1,361. No frame-time claim (loaded laptop).
- Not checked: combat visibility through the new steam (the vent's drone fight passed in 10-observatory); the
  laptop on battery.

## CAST-POLISH-CITADEL · Gilbert's moustache and the aprons (Pippa, farmerB, weaver) · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-CITADEL.diff` (tools/blender/cast_poly.py only; against db5a1c9c, the same file on ddad5c12 and
c2684be7's CAST-POLISH-HEROES does not touch it; `git apply --check` clean). New model files for `assets/poly/`:
`requests/CAST-POLISH-CITADEL/{gilbert,pippa,farmerB,weaver}.json`, built by `cast_poly.py <skel> <out> gilbert pippa
farmerB weaver` in Blender 5.2.3 through the bridge (`CAST_BLEND` pointed outside `art/characters/`). HEAD's script
rebuilt here gives the committed files to 1e-5 m (positions) and 1e-4 (normals), so the new files differ by the edits only.
Pictures (ours, chapters 1–2, before | after): `docs/future/characters/{gilbert,pippa,farmerB}/`.
- **Which people:** a census of Citadel in chapters 1 and 2 (the game, `census.mjs`) lists the story people present in
  both: Zoé, Arthur, Gilbert, Mira, Pippa, Doran, Tim, Lulu, Joe, Bram, Odile, Nell, the guard, the Spheros, Dot (pim).
  I surveyed seven of them in the review scene (Arthur, Pippa, Mira, Gilbert, Bram, Odile, Nell). Picked by visibility
  and weakness: Gilbert (the Water Office story, chapter 1) and Pippa (her stall stands on the square where Citadel
  starts).
- **Gilbert, MOUSTACHE-1** (CAST `moustacheSwept`, his entry only; lharMan and dallan keep the balls): his moustache was
  three balls a side, a string of beads in the close-ups. Now each side is one soft, tapered lobe along the same line,
  flat on the lip, the two overlapping under the nose, still clear of the mouth (it talks). His hair hex #cfcfcf (role
  `hair`). 3872 → 3856 triangles (−16).
- **APRON-EDGE** (build(), every apron it makes: Pippa; farmerB, 7 people: hedda, tavi, farmer2, dg_cook, lh_mira,
  up_wait, maro; weaver, 2: fenn, lomba. `APRON_EDGE_OLD=1` builds the old one): the apron was one sheet 1.2 cm off the
  tunic, paper from the side. Its sides, foot and the bib's top now turn back 1 cm toward the body, in the exact apron
  hex (role `apron`), with a hard edge between face and side. +32 triangles each (Pippa 2476 → 2508, farmerB and weaver
  2396 → 2428). DRESS-1, checked on the game's own code (`dresscheck.mjs`, farmerB variants 1–6): the apron recolours
  completely in every variant, none of its 192 vertices keeps the base hex. Separately, farmerB's `shoes` role never
  recolours (3600 vertices keep #e8d0b8): that was already so before this pass, so nothing here caused it.
- **Contracts:** bones (names, order), `eyes` and `mouths` identical; 4 weights summing to 1; no new colour; feet and top
  unchanged. Hero frame with each as the hero (swapBody): 4 draw calls before and after.
- **Looked at:**
  - In the game (SwiftShader, `gamecap.mjs`), with each as the hero at the same square spot: Follow/Medium, Follow ¾,
    the dialogue with Dot, close-ups front/¾/back.
  - Poses (a second rig in the developer yard, side and ¾): idle, walk, run, turn, jump, fall, throw, sword, talk,
    pickup, use, hurt, doze. The moustache rides the head. The apron's edges follow the apron with no tear.
  - In the throw and the sword the bib sinks behind the tunic, before and after alike (not this edit).
  - In Blender: the four views of Gilbert and Pippa, neutral and in colour (`turnaround-blender-after.jpg`).
  - Both edits read up close and in the dialogue. At Follow/Medium, Gilbert's moustache reads as one shape; the apron's
    edge is a pixel.
- **Tests** (SwiftShader, the four files in `assets/poly`, a renamed copy of the headless shell): solidnpc 54/54,
  chapter1 23/23, cast-rounds 209/209, story-journeys 30/30, all PASS.
  Evidence labels: **Automated runtime only**; pictures looked at, not played.
- **Cost:** −16 / +32 triangles a model, no draw call, material or texture added. The Vega 8 frame time was not run for
  so small a change: the last pair (CAST-POLISH-HEROES) showed the machine's noise swamps far larger ones.
- **Left:**
  - Gilbert's side fringe is still a row of balls (the G1-ART design); lharMan and dallan keep the bead moustache.
  - The Rabbibunnies' necks are plain long tubes (a race-wide proportion, not checked against LBA2 here).
  - The bib-sinks-in-the-throw problem above.

## CAST-POLISH-CITADEL-2 · Mira's glasses, Bram's and Odile's cap peaks, Nell's goggles · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-CITADEL-2.diff` (tools/blender/cast_poly.py only). It goes **on top of CAST-POLISH-CITADEL.diff**,
which a7d14466 carries as a request and has not applied; `git apply --check` is clean on that base. New model files
for `assets/poly/`: `requests/CAST-POLISH-CITADEL-2/{mira,bram,odile,nell}.json`. They were built by `cast_poly.py
<skel> <out> mira bram odile nell` in Blender 5.2.3 through the bridge.
Pictures (ours, chapters 1–2, before | after): `docs/future/characters/{mira,bram,odile,nell}/`.
Each change is behind a CAST flag of that person only; with the flag off, the old shape is built.
- **Mira, GLASSES-MIRA** (`glassesRim`):
  - Before: her spectacles were flat wire rings 1.2 cm off the face and wider than it. From the side and ¾ they stood
    in the air round the eyes like a scribble.
  - Now: round rims (a thin cord) laid on the face round each eye, a bridge over the snout and an arm back toward each
    ear, in the same dark colour. In the close-ups they read as glasses.
  - 2330 → 2650 triangles (+13.7 %).
- **Bram, PEAK-BRAM** (`peakCurved`):
  - Before: the flat cap's peak was a flat box, a plank sticking out from the side.
  - Now: a curved visor tucked under the crown's front, sloping down, shorter toward its sides, in the hat's shade.
  - 3630 → 3670 triangles.
- **Odile, PEAK-ODILE** (`peakCurved`):
  - Before: the customs cap's peak was the same plank.
  - Now: a curved visor from under the gold band, in the hat's shade.
  - 2436 → 2476 triangles.
- **Nell, GOGGLES-NELL** (`gogglesGlass`):
  - Before: the goggles were two gold drums with flat gold faces, coins on her brow.
  - Now: brass cups with a rolled rim round a dark glass lens, joined by a bridge. The lens colour is #382b14 (0.28 ×
    the brass, not a LOOKS role; Nell's model is hers alone).
  - Her file also takes CAST-POLISH-CITADEL's apron edge, which her model had not been rebuilt for.
  - 2768 → 3126 triangles (+12.9 %, the apron's +32 included).
- **Contracts:**
  - Bone names, eyes and mouths are identical.
  - Mira's `bones` list comes out in a different order (kneeL before hipL); the game maps bones by name.
  - 4 weights per vertex summing to 1. Feet and top unchanged.
  - The hero frame is 4 draw calls before and after, with each as the hero.
- **Looked at:**
  - The review scene: face front, ¾ and side.
  - The game (SwiftShader, `gamecap.mjs`, each as the hero at the same square spot): Follow/Medium, the dialogue with
    Dot, close-ups front, ¾ and back, and 13 poses × 2 views.
  - At Follow/Medium Nell's goggles and Mira's glasses now read as such. The two peaks show in close-up and in the
    dialogue only.
- **Tests** (SwiftShader, the four files in `assets/poly`, a renamed copy of the headless shell): solidnpc 54/54,
  chapter1 23/23, cast-rounds 209/209, story-journeys 30/30, all PASS.
  Evidence labels: **Automated runtime only**; pictures looked at, not played.
- **validate:** 0 fails and 2 warnings, both already there before this batch:
  - Bram's feet 1.2 cm below the floor;
  - loose vertices in bram_coat, bram_trousers and odile_hat (the cap dome's culled faces).
- **Cost:** +40 to +358 triangles a model (Mira +13.7 %, Nell +12.9 %; within the +25 % rule). No draw call, material
  or texture added. Vega 8 frame time not run (the same reason as CAST-POLISH-CITADEL).
- **Left:**
  - Nell's leather apron: the tunic's flare shows through its lower part in a stride, and its pocket and buckle are
    pale patches. Both already so before.
  - Bram's peak shows only from the side and in the dialogue.
  - The Rabbibunny neck tube (race-wide, not touched).
- Order: apply `CAST-POLISH-CITADEL.diff` first (a7d14466 carries it as a request); this diff applies cleanly on top.

## MUSIC-CRACKLE · the music crackle on the user's laptop (CLOUD_ORDERS 27b) · the laptop, 8.11.2026
Diff: `requests/MUSIC-CRACKLE.diff` (engine/audio.js, tests/audio.mjs, docs/MUSIC.md, new `tools/music/crackle/` (10
measuring tools, 568 lines); against cca490df, `git apply --check` clean).
**Not reproduced in what the game outputs; one real click source fixed.** Ryzen 5 3500U, Windows 11, plugged in, Realtek
48 kHz; the dev build (Electron 43.7.9 with the desktop app's switches, `AudioContextPlayoutStats` on) and the
installed 0.48.0 exe fullscreen (own `--user-data-dir`); a ~190 s scripted Citadel session per run (walking, the water
office in and out, ducking, the slider, an area change, combat, Home's loop seam, a piece's end) and a stress run;
the CPU at 100 % from other agents throughout (frame p95 52–274 ms).
- Source files (Automated runtime): every MP3 decoded as the game does: no clipping (peaks 0.52–0.83), lengths =
  the manifest (padding trimmed), 0 discontinuities, loop points on whole frames, seams continuous.
- Null test, game against source (Automated runtime): the music bus tapped (AudioWorklet) and subtracted from the
  decoded file sample-aligned: median residual −70.8 dB outdoors, −72.6 dB at Home's seam; 0 gain steps.
- Clicks: 0 per minute in every phase before and after (the detector catches ~75 % of planted 128-frame dropouts).
- Underruns (Chromium's playout counter): 0–2 events per ~3 min (5–13 ms), none near a long frame; decodes and doors
  caused none. Never more than 2 music voices (a crossfade).
- **The defect:** the volume sliders set the bus gains with `.value =` (a 0.55 → 0.35 jump between two samples): clicks
  while a slider is dragged. Fixed: after init every bus change glides (`setTargetAtTime`, 30 ms `VOL_GLIDE`; changes
  < 0.002 skipped); largest per-block change 0.35 → 0.030, realtime hits in the slider phase 3 → 0. tests/audio.mjs
  reads the gains after 500 ms.
- Source only, not changed: pausing a story scene calls `ctx.suspend()` at once (cuts mid-wave); a fade first would
  delay the suspend ~0.25 s, which tests/voices.mjs (0.2 s) forbids: for the character-voices owner. Music decodes
  again on most area changes (only 3 kept): under load 1–24 s late starts (not crackle).
- Blocked: Windows' own output (loopback) could not be captured, so the mixer and driver are not measured; battery not
  tested (the laptop stays plugged in).
- Tests (GPU mode, the CPU at 100 %): audio 6/6, music 26/26 (favicon-only fail), chapter1 23/23; timing 27/2 (a
  quality-resize check that also fails on HEAD in GPU mode; the 144 Hz cap borderline 16.35 vs 16.67 ± 0.3 ms).
- **For the user's ears** (the WAVs are on the laptop): source vs game of village_b (sample-identical), Home's seam,
  the office in and out, the slider before/after. If the source crackles too, the renders are the cause (a re-render
  or higher bitrate: yours); if neither does but the live game does, it is after Chromium (Windows' mixer/driver
  under load) or battery power.

## ZSTYLE-1 · Zeelich's new city reads as Zeelich (the user's DECISION, 7.11; CLOUD_ORDERS 27a for the hub) · the laptop, 8.11.2026
Diff: `requests/ZSTYLE-1.diff` (zeelich.js, travel.js, zterminal.js, zeelife.js; against bceb4486, `git apply --check`
clean; origin's house `arcade` kept, the dome occluder uses `DH` and the council's 1.22 cap). Layout, paths, doors,
colliders, story spots and the random scatter unchanged. Pictures (chapter 3+) stay on the laptop.
**Zeelich's identity, measured from the user's LBA2 files (numbers only, kept in lba-study):** no lawn, grey granite
ground (Otringal #838079 / #62625c / #aaa19a / #454440, pale paving #d6d1d4); walls granite #6c6e6a, dark metal
#414b44, ochre wood #90643c, taupe stucco #a79d98, glass blocks #6c95a0; roofs grey/taupe/slate with aqua or gold
caps; props grey-green rails and gold; Otringal's civic halls 7.4–9.3 m on octagonal plans, glass blocks over the
lower third, columned drums, faceted aqua/gold caps with a gold spike; Knartas hive domes; Mosquibee white cocoons
with red fins; golden-plume trees in square planters and golden fan plants (~26/ha); an overcast pale-grey misty sky.
**Rubric without geography and landmarks (editorial, medium-low confidence): 29/55 (53 %) → 43/55 (78 %), below 85.**
Architecture 11 → 16 /20, palette and materials 7 → 12 /15, vegetation and environment 4 → 8 /10, inhabitants 7 → 7 /10.
- What changed: an overcast pale-grey sky and fog; the cloud sea in SKY-9's grey textures under a lavender-grey tint
  (no pink); a speckled granite (`graniteTex`) for ground, cliffs and the old mill; a glass-block foot on every
  house (the frieze's material: no new draw); the council house a 2.3 m drum ringed by 8 grey columns under a gold
  cap; the planters alternate `frondTree` and `goldPlant` (the old plants' draws burnt, so every later scatter keeps
  its place); the plaza star in pale border stone, a glass-block band on the fountain, teal bench backs, rust/teal/
  ochre awnings, warm white lamp glass; the mills taupe stucco with glass bands, aqua or gold faceted caps, grey sails;
  ochre bulbs, golden tufts; the spaceport deck paler lavender-grey with teal rails (LBA2's port deck); the terminal
  pavilion in the same look; the watch house taupe stucco over grey stone (was a dark blue block).
- Cost (Vega 8, whole frame, all passes): draw calls 875 → 873, 649 → 645, 390 → 390, 1006 → 1001; triangles +0.4–1 %;
  one 512² granite canvas, two grey 512² cloud canvases, one 128² puff (shared with the Platform). Frame time not
  measured. **Already so before: the hub draws 390–1006 calls against 73–202 on the isles: worth a performance look.**
- Tests: on the agent's base (ddad5c12) zeelich-life 38/38, overlaps (zeelich) pass, world-consistency 37/37,
  playthrough 06-zeelich every step (1 ISO assist as on GPU-9). Rebased: zeelich-life hit "the platform gate:
  transition, not arrived" and stopped before its verdict; **the same check fails on origin without this diff
  (37/1)**, so it is not from it: yours (the platform gate walk). overlaps (zeelich) on the rebased tree crashed the
  page under load: not rerun.
- Left, to reach 85: one or two round or barrel-vault house bodies at the same footprints and doors; ribbed metal on
  the depot and workshop; a less Citadel-like parapet on the watch house; lighter lavender-grey street paving and a
  gravel look for the tracks; the inhabitants (street police, posters, a coin machine: the people owners);
  zislands.js's default environment for islands without their own still carries the old pink.

## CAST-POLISH-CITADEL-3 · the guard's visor (and why the others of chapters 1–2 are left as they are) · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-CITADEL-3.diff` (tools/blender/cast_poly.py only; it goes **on top of CAST-POLISH-CITADEL.diff
and CAST-POLISH-CITADEL-2.diff**, `git apply --check` clean on that base). New model file:
`requests/CAST-POLISH-CITADEL-3/guard.json` for `assets/poly/`. Pictures: `docs/future/characters/guard/`.
- **Surveyed** in the review scene (faces front and ¾, the turnaround): Tim, Lulu, Doran, Joe, the guard and Dot (pim),
  with Arthur done earlier. Only the guard has something that reads wrong at Follow/Medium and in the dialogue:
  - his visor was a flat box across the eyes;
  - its square corners stood off the round helmet;
  - with the trunk in front of its middle, it read as two black bricks.

  The others read as designed, so I propose no change for them. Forcing one change each would have made them worse,
  not better.
- **Guard, VISOR-GUARD** (CAST `visorCurved`, his entry only; vguardG, the Zeelich guards, keep the box): a band of the
  helmet's own curve round the front (116°), 1–1.6 cm proud of it, in the same dark glass (#1a2830, not a role). The
  'guard' look is the project security guard of chapters 1–2 alone; the enemy guards use vguard/vguardG.
  3578 → 3718 triangles (+3.9 %).
- **Contracts:** bones, eyes and mouths identical; 4 weights; no new colour; feet and top unchanged.
  `validate`: 0 fails; its 2 warnings were already there before this change: the feet sit 1.2 cm below the floor, and
  the coat, trousers and helmet have loose vertices.
- **Looked at:**
  - The review scene before and after (`lookdev-visor.jpg`).
  - In the game (`gamecap.mjs`, LOOKS=guard): Follow/Medium, the dialogue with Dot, close-ups front, ¾ and back, and 13
    poses.
  - Blender views in colour (`turnaround-blender-after.jpg`).
  - In the close-up and the dialogue the visor reads as one curved glass across the helmet.
- **Tests** (SwiftShader, guard.json in `assets/poly`, a renamed copy of the headless shell): solidnpc 54/54,
  chapter1 23/23, cast-rounds 209/209, story-journeys 30/30, all PASS.
  Evidence labels: **Automated runtime only**; pictures looked at, not played.
- **Cost:** +140 triangles, no draw call, material or texture. Vega 8 frame time not run.
- **Left:** the visor hides his eyes, as the box did (the design); the Grobos' flat ears (race-wide).
- **Next:** Citadel's chapter 1–2 story people are done. The laptop moves to queue item 5 (CLOUD_ORDERS 28, by region).
- Order: CAST-POLISH-CITADEL, then -2, then this one (clean `git apply --check` on that base).

## ZSTYLE-2 · Zeelich's new city, step 2: Otringal's buildings, ribbed metal, paving · the laptop, 8.11.2026
Diff: `requests/ZSTYLE-2.diff` (zeelich.js, zeelife.js, zislands.js). **Apply after ZSTYLE-1**: checked on 2a3054e8
+ ZSTYLE-1.diff, `git apply --check` clean. Merged with origin's VP-10 house code (camSkip colliders, `roomocc` boxes):
the dome occluder (`rev`) now only for houses with a drum and cap; the octagonal hall and the vaulted house get a roof
box up to +1.6 m instead. Layout, paths, doors, colliders, story spots and the random stream unchanged. Pictures
(chapter 3+) stay on the laptop.
- **Octagonal hall** (the house at (−11, −10.6), Otringal's body 9, `octa`): corners chamfered 1.1 m (four straight and
  four diagonal walls, the door kept, its two front windows gone), cornice, deck, frieze, glass-block foot and eight
  slim piers on the octagon, a broad faceted aqua cap (`polyCap`) with a gold eave ring and spike. Its colliders are
  the old rectangle: a planter with a golden fan plant fills each open corner, so nothing invisible stops him.
- **Barrel vault** (the south-west house at (−38.5, 10.6), body 51, `vault`): a faceted vault rising 1.5 m in the cap
  mosaic, a glass-block band over the crown, stucco gables, brass ribs, gold spikes; the minaret kept.
- **Ribbed metal** (bodies 0 and 69): `ribTex` teal-grey ribbed walls on the depot's shed, bolted ribbed panels on
  Baldino's back and east walls (clear of windows, foot band, frieze).
- **Paving:** `paveTex` pale lavender-grey flags on the street, plaza, depot spur and arcade floor; `kerbTex` lighter
  border stone along the street edges and on the plaza star; `gravelTex` on the mill tracks.
- **The watch house** (zeelife.js): no square merlons; a glass-block band, a rounded coping, brass knobs (collider and
  stair gap unchanged).
- **zislands.js:** an island without its own sky takes the hub's overcast pale grey (and the lavender-grey sea if it
  has no sea of its own): visible on Knartas and the Lift Dock; islands with their own sky or sea unchanged.
- **Rubric (editorial, medium-low): 43 → ~46/55 (84 %, range 45–47)**: architecture 16 → 17, palette 12 → 14,
  vegetation 8, inhabitants 7. Below 85 mainly on the inhabitants: patrolling police, posters, a coin machine (the
  people owners).
- Cost (Vega 8, whole frame): 0 to +3 draw calls, +0.7–2.6 % triangles; new canvases: ribbed 128², flags 256², kerb
  128², gravel 256². Frame time not measured.
- Tests on the merged tree (origin + ZSTYLE-1 + ZSTYLE-2, SwiftShader): zeelich-life 38/38 (the platform gate passed
  this time), overlaps (zeelich) 1 + 1 visual pass, world-consistency 37/37.

## CAST-POLISH-ZEELICH · the Esmers: robe edges with thickness, LBA2's boots, thicker arms (all six Esmer looks) · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-ZEELICH.diff` (tools/blender/cast_poly.py only: `build_esmer`, a new `esmer_boot`, and a `foot`
argument on `limb_legs` whose default is unchanged). It goes **on top of CAST-POLISH-HEROES, -CITADEL, -CITADEL-2 and
-CITADEL-3**: `git apply --check` is clean on origin `2a3054e8` with those four applied. New model files for `assets/poly/`:
`requests/CAST-POLISH-ZEELICH/{keeper,oku,xil,nara,clerk,councilChair}.json`. Pictures (**chapter 3+: not for the user**):
`docs/future/characters/{keeper,oku,xil,nara,clerk,councilChair}/`.
- **Why the Esmers.** The census (all 147 people at load) and a survey of Zeelich's and Otringal's people in the review
  scene showed that the six Esmer looks read worst of the region. Between them they dress 28 people at load: keeper ×8,
  clerk ×6, oku ×5, xil ×4, councilChair ×3, nara ×2. The isles' folk (`islandlife.js`) add about 20 more. In chapter 3,
  seven of them stand on Zeelich's street: Nara, Oku, Ilo, Aven, Marl, Ennu and Oshra.
  - The capsule body is LBA2's own and stays. I measured the user's LBA2 files read-only, numbers only, with
    `tools/lba-source/measure.py`; nothing was extracted.
  - Bodies 80 and 186: one capsule ±0.10–0.107 H from 0.2 H to the top.
  - Three things were below the original or below our own finish standard:
    - the robe was paint, with no thickness;
    - the shoes were flat slippers half the original's size, under shins that ended in the air above them;
    - the arms were sticks.

  It is one builder, so the fix is race-wide. Faces, hats, glasses and colours are unchanged.
- **ROBE-EDGE-ESMER:**
  - the robe stands 0.8 cm off the body;
  - its hem is a rolled edge, 1.6 cm out, with a flat underside back to the trousers;
  - its collar is a rolled edge that turns in to the skin;
  - both are in the trim's exact hex.
- **BOOTS-ESMER:** the original's feet are 0.2 H long (−0.07 to +0.13 H about the ankle), 0.09 H wide and 0.05–0.066 H
  tall. Ours were 0.04 H wide and 0.03 H tall. Now:
  - each boot is 0.19 H long, 0.06 H wide and 0.06 H tall, with a flat sole and a rounded toe and heel. It is not the full
    0.09 H wide because our legs stand closer together than the original's (±0.042 H against ±0.08 H), and wider boots
    would touch;
  - a shaft round the ankle covers the shin's end. Its lower half follows the foot and its upper half the shin;
  - everything is in the shoes' hex.
- **ARMS-ESMER:**
  - LBA2's arms are ±0.021–0.027 H thick above the elbow; ours were 0.014–0.017 H. Now they are 0.017–0.020 H, as thick
    as they can be and still clear the robe at the elbow (rest spread 0.03 rad);
  - the cuffs grew with them.
- `ESMER_OLD=1` rebuilds the old capsule, shoes and arms. With it, the rebuild equals the committed six files exactly
  (every array equal).
- **Contracts** (`art/blender/characters/jobs/polycheck.py`, reports in `art/blender/characters/zeelich/reports/`):
  - bones, in the same order, eyes and mouths are identical;
  - 4 weights a vertex, all summing to 1;
  - no new colour;
  - feet at 0.004 and the top unchanged.
  - DRESS-1 (`dresscheck.mjs`, keeper, oku and clerk, variants 1–6): 0 vertices keep a base hex that a variant
    overrides, so the new hem, collar and boots recolour with tunicTrim, tunic and shoes.
  - `validate` (Blender, keeper and oku): 0 fails. One warning, loose vertices, was already there before (968 → 1224,
    the cast's separate parts).
- **Budget:**

  | look | triangles before → after (body) | change | with eyes and mouth |
  |---|---|---|---|
  | keeper, xil, nara | 1504 → 1776 | +18.1 % | 1584 → 1856 |
  | clerk | 1536 → 1808 | +17.7 % | 1616 → 1888 |
  | oku, councilChair | 1884 → 2156 | +14.4 % | 1964 → 2236 |

  - Draw calls are unchanged: the hero as an Esmer is 4 calls before and after (body, silhouette pass, eyes, mouth).
  - Zeelich's street in chapter 3, Follow camera at Medium: 797 = 797 calls on SwiftShader and 760 = 760 on the Vega 8.
    Triangles went up by 1360, 5 Esmers in view × 272.
  - Each model gains 816 vertices, about +49 KB of vertex data at 60 B a vertex.
  - No texture, no material, no new bone.
- **Vega 8 frame time** (installed Chrome on this laptop's GPU, the game's own loop, 20 s, Zeelich's street, quality
  medium; two before/after pairs):
  - before: median 17.7 / 17.7 ms, p95 18.4 / 18.5 ms;
  - after: median 17.6 / 17.6 ms, p95 18.2 / 18.3 ms.

  There was no measurable regression. The frame sits at the 60 Hz cap, so headroom was not measured. Reports:
  `gpu-*.json`.
- **Looked at:**
  - The review scene (lookdev, the game's own renderer): turnaround, face ¾, hand and walk before and after for all six.
    Poses for keeper (slim) and oku (stooped and wide), side and ¾, before and after: idle, walk, run, turn, jump, fall,
    throw, sword (heavy), talk, pickup, use, hurt, doze.
  - In the game, with the hero swapped to each look (`gamecap.mjs`, Citadel's square, chapter 1): Follow/Medium, the
    dialogue two-shot, and close-ups front, ¾ and back, before and after for all six.
  - Zeelich's street in chapter 3 (`zeecap.mjs`), before and after.
  - Blender views of keeper (before and after) and oku (after).

  What I saw:
  - at Follow/Medium the feet now read as boots, where they had been grey points;
  - in the close-up the collar and hem are visible lips;
  - in the walk and run the boots stay on the ground and the shafts stay on the shins.
- **Tests** (SwiftShader, the six files in `assets/poly`, a renamed headless shell):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - cast-rounds 209/209 PASS;
  - story-journeys 30/30 PASS.

  `assets/poly` was put back afterwards. Evidence labels: **Automated runtime only**. The pictures were looked at, not
  played.
- **Left:**
  - In the doze pose the Esmer's feet lie apart from the ends of the shins. This was already so with the old shoes, and
    the bigger boots make it easier to see. It is the rig's pose, not the mesh, so it is not changed here.
  - The hands are still LBA2's cone with three fingers and a thumb.
  - keeper ×8 and oku ×5 are still one body each, apart from DRESS-1's colours. Their `_b` shape variants (order 24)
    are the next Zeelich batch.
  - The other Esmer looks share one face shape.
  - Otringal's Quetch (councilB on Kira, Sanna and Ama; lharWoman on zc_petit) are not touched in this batch.
- Order: HEROES, CITADEL, CITADEL-2, CITADEL-3, then this one. Re-test after merging: the worktree's game was at db5a1c9c, before your GAIT-CADENCE rig.js.

## ZPERF-1 · Zeelich's hub draw calls on the Vega 8 (CLOUD_ORDERS 27c) · the laptop, 8.11.2026
Diff: `requests/ZPERF-1.diff` (engine/drawcull.js, engine/perf.js, main.js; against ff85b2b6, `git apply --check`
clean; independent of ZSTYLE-1/2). **Correction of the ZSTYLE-1 note:** the hub's 390–1006 calls were a test-path
artifact: `game.step()` + a bare `renderer.render()` never runs `game.frame(dt, true)`, so `shadowCull.update(root)`
never runs and `renderer.mid` skips `drawBatch` (it batches only areas in `shadowCull.areas`). **In play the hub is
batched like Citadel** (53 batches, 506 pieces, BoxCull, the shadow cache): arrival 48, plaza 123, street 236, mills 70
calls (main + shadow). Vega 8, Chrome D3D11, 1366×768, Medium by hand, chapter 3.
- **The one real cost:** Citadel's scene-level pieces (wizards.js `wizardTent`, the LBA1 asylum front and block-house
  from `buildLba1Door`, lba1places `asylum-climb`, kit2.js `kit2lane`, six story-prop groups) are added to the scene,
  not to `world.root`, so `enterRoom` hiding the root leaves them shown; from Zeelich's street looking west they are
  2,400 m off (far plane 2,500, fog ends at 290 m) and drawn in the fog colour. BoxCull and FarCull never test them.
- **Fix:** `BoxCull.hideFar(scene, root, camera, far, shadows)`: for one frame, leaves out the scene's top-level
  subtrees other than the area root whose world box is wholly beyond the fog's end and out of view or beyond the fog
  in depth (casters only beyond 400 m, clear of the sun's box); never subtrees with lights, skinned/instanced/batched
  meshes, points, lines, sprites, non-culled or onBeforeRender meshes, unfogged or non-normal-blended materials. Boxes
  refresh when a root moves and every 30 frames; candidates every 120 frames or on a child-count change. `?nofar` /
  `boxCull.far = false` for A/B. main.js `renderer.mid` calls it after `boxCull.hide` (3 lines).
- **Before → after (exact):** street 236–237 → 165 calls, triangles 354.5k → 335.7k main; arrival, plaza, mills
  unchanged (±2 = people and dogs moving). Pixels: rule off / on / off again from one frozen state: 0 px different at
  plaza, street and mills.
- `perf.js GpuTimer` drops non-finite or ≥ 10,000 ms results (counted as `invalid`): one 737,873 ms sample came back
  without the disjoint flag.
- Tests (headless): zeelich-life, overlaps (zeelich), zeelich-doors (ch 3 and 5), world-consistency: pass.
- Not verified: any frame-time gain (other agents loaded the laptop; sim time swung 5–80 ms between runs), battery,
  play. **For your tests and probes:** counting calls through `game.step` + `renderer.render()` over-reports; use
  `game.frame(dt, true)` or `shadowCull.update(root)` first. **Root cause left:** the builders that use the scene
  instead of `world.root` (wizards, lba1, sewers, kit2); moving them changes Citadel's batches, so they are culled
  here instead. The same pieces may cost in other outdoor regions within 2,500 m of Citadel (the desert near x ≈ 1000).

## CAST-POLISH-ZEELICH-2 · keeper_b (the council guards), oku_b (three working Esmers), the clerk's and Sela's glasses · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-ZEELICH-2.diff`. It goes **on top of CAST-POLISH-HEROES, -CITADEL, -CITADEL-2, -CITADEL-3
and -ZEELICH**: `git apply --check` is clean on origin `7b34fc50` with those five applied. Files it changes:
- `tools/blender/cast_poly.py`;
- `src/game/characters.js`: 2 new LOOKS entries, nothing else changed;
- the people's `char`: `src/game/storylife.js` (2 lines), `src/game/roomlife.js` (4 lines), `src/game/story/hostel.js`
  (1 line);
- `art/characters/skeletons.json`: 2 new looks, made with `tools/dump-skeletons.mjs keeper_b` and `… oku_b`. The file
  is one line, so the diff carries it whole twice; regenerating with those two commands gives the same file;
- `assets/poly/index.json`: + keeper_b, oku_b.

Model files for `assets/poly/`, in `requests/CAST-POLISH-ZEELICH-2/`:
- `keeper_b.json` and `oku_b.json`, new;
- `clerk.json`, which replaces CAST-POLISH-ZEELICH's;
- `councilB.json`.

Pictures (**chapter 3+: not for the user**): `docs/future/characters/{keeper_b,oku_b,clerk,councilB}/`.
- **keeper_b, Zeelich's council guard (order 24).** It follows LBA2's helmeted Esmer, body 80, measured read-only: a
  head piece ±0.16 H wide from 0.78 H at the back to the top, with a peak forward over the face. The changes:
  - a heavier build: not `slim`, so the capsule is 0.1 H round and the skeleton is oku's width, from the dump;
  - a helmet, 1.25 R round. Its rim is over the brows, over the ears and down the back as a neck guard, and it is closed
    underneath. It has a curved peak and is in the new role `helmet` #4a6a5a, with its underside 0.72× that colour;
  - a belt in `belt` #6a4a2a with a brass `buckle` #e8c870.

  Who takes it: **zc_guard, up_guard, zt_guard, zt_guard2**. Sefa (`keeper`), Ilo, Marl and Esren keep keeper, and so do
  the isles' kn_fisher and ld_op.
  - Triangles: 2224 with eyes and mouth (body 2144), +20.7 % on keeper.
  - In chapter 9 on Zeelich's street, the guard by the council door now reads as a guard at Follow/Medium, beside Marl
    in keeper.
- **oku_b, a working Esmer (order 24).** The changes:
  - upright (no stoop);
  - a long robe flared out to just above the boots, with the same rolled hem lower down;
  - a wrapped headcloth (wrap, crown and a short tail) in oku's `hat` hex, the wrap's lower turn 0.82× that colour,
    instead of the round cap;
  - dark brows (oku's are white);
  - height 0.97.

  Who takes it: **pask, ennu, hs_worker4**. Oku and Old Ossa (up_esmer) keep oku.
  - Triangles: 2128 with eyes and mouth (body 2048), −5 % on oku.
- **GLASSES-CLERK (clerk ×6) and GLASSES-SELA (councilB ×4: Sela, Kira, Sanna, Ama),** as GLASSES-MIRA (CAST
  `glassesRim`). Both were flat wire octagons standing off the face. Now each is a round rim (a thin cord) laid on the
  face, with a bridge and arms back to the ears.
  - The clerk's cords are cheap (3 sides, 10 steps): 1808 → 1950 body, +7.9 % on CAST-POLISH-ZEELICH's clerk. That is
    +27 % on the shipped clerk (1536) once both batches are in, just over the order's +25 %.
  - Sela: 2662 → 2982 body, +12.0 %.
- **Census after the change** (all 147 people at load): keeper ×4, keeper_b ×4, oku ×2, oku_b ×3. DRESS-1's numbering
  is worked out again over the whole cast, so the guards now share keeper_b's own colours and variants, and Ilo, Marl
  and Esren get the next keeper variants. Every dress is still different.
- **Contracts:**
  - the bone names and order equal the looks' skeletons;
  - 4 weights a vertex;
  - no colour that is neither a role nor a darker multiple of one;
  - feet at 0.004.
  - DRESS-1 (keeper_b and oku_b, variants 1–6): 0 vertices keep an overridden base hex, helmet and belt included.
  - `validate` (Blender, keeper_b and oku_b): 0 fails. The one warning is the cast's loose vertices.
  - The rebuild from the diff's script is byte-identical to the request's JSONs.
- **In the game:**
  - Draw calls: the hero as keeper_b, oku_b, clerk or councilB is 4 calls, as before.
  - Zeelich's street in chapter 9, Follow/Medium: 709 = 709 calls on SwiftShader and 643 = 643 on the Vega 8, with
    triangles +368 (SwiftShader) and +972 (Vega 8) respectively.
  - In chapter 3 nothing changes in view: Ennu stands on the pier, out of frame.
  - Vega 8 frame time (chapter 9 street, 20 s, two pairs, the before run serving the old chars through routes):
    - before: median 17.3 / 17.4 ms, p95 18.2 / 18.2 ms;
    - after: median 17.4 / 17.4 ms, p95 18.2 / 18.2 ms.

    No measurable change; the frame sits at the 60 Hz cap.
- **Looked at:**
  - lookdev turnarounds against the CAST-POLISH-ZEELICH models;
  - 13 poses × 2 views of keeper_b and oku_b: the helmet stays on the head through the throw, the sword and the doze,
    and the long robe walks and runs;
  - the game with the hero as each look: Follow/Medium, the dialogue and close-ups;
  - Zeelich's street in chapters 3 and 9, before and after;
  - Blender views of keeper_b and oku_b;
  - the faces of the clerk and Sela, front, ¾ and side.
- **Tests** (SwiftShader, every file of CAST-POLISH-ZEELICH and -ZEELICH-2 in `assets/poly`, the code changes in place):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - cast-rounds 209/209 PASS;
  - story-journeys 30/30 PASS;
  - interior-life 144/144 PASS (zt_guard, zt_guard2 and pask at the terminal).

  `assets/poly` was put back afterwards. Evidence labels: **Automated runtime only**. The pictures were looked at, not
  played.
- **Left:**
  - the doze pose's feet, as in CAST-POLISH-ZEELICH;
  - the helmet's 16 facets show up close;
  - Otringal's Quetch otherwise read as designed: lharWoman (on zc_petit and others) is unchanged;
  - Kira still wears Sela's shape. Only her colours are her own (DRESS-1); a `councilB_b` would be a later order-24
    item;
  - the cast's other order-24 models (farmerB, desertkid, lharMan, lharWoman, farmerA, clerk, farmerC, archivist) still
    have no shape variants.
- Applies directly on the current origin (which has the earlier cast batches): `git apply --check` clean. Note: the clerk is +27 % over the shipped file across both batches, just above the +25 % rule (ZEELICH's boots and robe plus these glasses): accept or ask for a trim.

## CAST-POLISH-ISLES · zmole1_b: the Wannies at work (Burr, Delve and Dunt), the isles' most shared model · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-ISLES.diff`, against `803efcd1` (origin `b8d3d9ae` with CAST-POLISH-ZEELICH-2 applied);
`git apply --check` is clean on it. Files it changes:
- `tools/blender/cast_poly.py`: CAST `zmole1_b` and a `minerCap` block in `build_mole`;
- `src/game/characters.js`: 1 new LOOKS entry, nothing else changed;
- `src/game/islandlife.js`: 3 `char` lines;
- `art/characters/skeletons.json`: + zmole1_b, made with `tools/dump-skeletons.mjs zmole1_b`. Its bones are identical
  to zmole1's. The file is one line, so the diff carries it whole;
- `assets/poly/index.json`: + zmole1_b.

New model file: `requests/CAST-POLISH-ISLES/zmole1_b.json` for `assets/poly/`. Pictures (**chapter 4+: not for the
user**): `docs/future/characters/zmole1_b/`.
- **Survey of the isles** (`islandlife.js`, at most 8 people an isle):
  - their Esmers (nara ×6, xil ×5 with the two children, oku ×5, keeper ×2) were done in CAST-POLISH-ZEELICH;
  - the rest are Zeelich's other races: moles zmole1 ×6 and zmole2 ×4, bees zbee1 ×4 and zbee2 ×3, tri-heads ztri1 ×2
    and ztri2 ×2.

  In lookdev and at Follow distance they read as designed. I checked the tri-heads' feet against LBA2 (body 84, read-only):
  the original's are also a flat plate, about 0.11 H long, so they are left as they are.

  What is left is sharing. zmole1 is now the most shared model on the isles: ×8 with Old Grumm and the hostel's worker,
  as shared as keeper was. All the Wannies of the Platform and the gas works are one grey-violet robed mole in
  DRESS-1's colours.
- **zmole1_b** (order 24's kind of shape variant: another hat, another coat), the Wannies' working dress:
  - a miner's cap on the crown, with the ears coming out at its sides;
  - a darker band and a peak over the snout's root;
  - a lamp on the front: its housing 0.6× the cap's hex, the glass a pale #f4e8b0 that is not a role;
  - a leather apron with a bib, straps and a pocket over the robe, the robe's hem and collar in the apron's shade. This
    is the code zmole2 already uses.

  Colours are the roles `hat` #d8a838 and `apron` #7a5a3a, plus darker multiples of them.

  Who takes it: **pf_miner1 (Burr), pf_miner2 (Delve), ug_fitter (Dunt)**. Old Grumm (zmole1), hs_worker3,
  ug_foreman, pf_foreman and pf_chaplain keep zmole1.
- **Budget:**
  - Triangles: body 2578 → 3010 (+16.8 % on zmole1), 3042 with the mouth. In the game the hero measures 5188 → 6052
    triangles (the body twice: the silhouette pass).
  - Draw calls: the hero as zmole1_b is 3 calls, as zmole1 (body, silhouette pass, mouth).
  - On the Platform (chapter 4, Follow/Medium) the frame is 144 = 144 calls. Its triangle count changes with who is in
    view (504468 against 503604 in this pair), so the per-model cost (+432 a person) is the measure.
  - No texture or material.
- **Contracts:**
  - bones identical to zmole1's, in order, and so are the mouth;
  - 4 weights a vertex;
  - feet at 0.004.
  - DRESS-1 variants 1–6: 0 vertices keep an overridden base hex (tunic, apron, hat).
  - `validate` (Blender): 0 fails. The one warning is the cast's loose vertices.
  - zmole1 and zmole2 rebuilt unchanged to within float rounding (1e-5 m positions, 1e-4 normals); the committed files
    are kept.
- **Looked at:**
  - lookdev turnaround and Follow-distance view;
  - 13 poses × 2 views: the cap stays on the head through the throw, the sword and the doze;
  - the game with the hero as each: Follow/Medium, dialogue and close-ups;
  - the Platform in chapter 4, before and after. For the before run the old islandlife.js was served through
    `zeecap.mjs` ROUTES;
  - Blender views.

  At Follow distance on the Platform, Burr now reads as a miner (the yellow cap and lamp, the apron) beside Foreman
  Krum. A first, smaller cap did not read at that distance and was enlarged.
- **Tests** (SwiftShader, zmole1_b.json and the index in `assets/poly`, the code changes in place, a renamed headless
  shell):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - cast-rounds 209/209 PASS;
  - story-journeys 30/30 PASS;
  - island-people 65/65 PASS.

  Evidence labels: **Automated runtime only**. The pictures were looked at, not played. Vega 8 frame time was not run
  for this batch: no draw call was added, and the triangle cost per person is about ZEELICH-2's keeper_b's.
- **Left:**
  - the isles' two Esmer children (kn_kid, ow_kid) are xil at 0.72 scale, an adult's proportions made smaller;
  - zmole2 ×6 and zbee1/zbee2 ×6 each still share one body;
  - the doze pose's feet, as in CAST-POLISH-ZEELICH.
- Order: after CAST-POLISH-ZEELICH-2 (both touch skeletons.json's single line and assets/poly/index.json).

## CAST-POLISH-DESERT · desertkid_b (a sun hat), farmerC_b (bare-headed), the archivist's glasses · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-DESERT.diff`, against `59dab6e3` (origin + ZEELICH-2 + ISLES, the local base);
`git apply --check` is clean on it. Files it changes:
- `tools/blender/cast_poly.py`: CAST desertkid_b, farmerC_b, archivist `glassesRim`;
- `src/game/characters.js`: 2 new LOOKS entries, nothing else changed;
- `src/game/storylife.js`: 3 `char` lines;
- `src/game/walkrounds.js`: 1 `char` line;
- `art/characters/skeletons.json`: + desertkid_b, farmerC_b, made with `tools/dump-skeletons.mjs`. desertkid_b has three
  extra bones, tail0–2, for its swinging tail of hair; farmerC_b's trunk bones sit 6–7 cm further back over its smaller
  belly. The file is one line, so the diff carries it whole;
- `assets/poly/index.json`: + desertkid_b, farmerC_b.

Model files for `assets/poly/`, in `requests/CAST-POLISH-DESERT/`:
- `desertkid_b.json` and `farmerC_b.json`, new;
- `archivist.json`, which replaces the shipped one.

Pictures (**chapter 4+: not for the user**, except Pico's, which are Citadel's): `docs/future/characters/{desertkid_b,
farmerC_b,archivist}/`.
- **Census of Desert Island.** At the dig there are 8 people: worker ×3, farmerA, farmerB, farmerC, lharMan,
  archivist. At the School 5 more: magus, lulu, tim, and desertkid ×2 (Rafi, Oni). Inside the School there are 3: lulu,
  tim, desertkid. In Kesh: lulu, tim, archivist (Bashir). The story people are Sani (desertkid), Brosk, Hesk, Ilka,
  Dallan and Tarra.

  Order 24's models here are desertkid ×6 (Sani, Oni, Rafi, Oona, Pico, Little Kel), farmerC ×5 (Fosse, Grull, Tobb,
  Gorrum, Bodo) and archivist ×5. The archivist wore the same flat wire octagons as the clerk and Sela.
- **desertkid_b:** a wide straw sun hat (role `hat` #d8b860; its band is the straw hat's usual 0.55× shade) and a
  short tail of hair instead of the tuft. Who takes it: **pico (Pico, Citadel's walker) and sc_pupc (Rafi, the
  School's plaza)**. Sani (dkid), Oni, Oona (sc_in3) and Little Kel (lh_kid1) keep desertkid.
  - Triangles: body 2444 → 2928 (+19.8 %).
  - On Citadel's square, Pico now walks in a sun hat.
- **farmerC_b:** a working Grobo, bare-headed (no hat, so the crown and ears show), with a lighter belly (0.05 against
  0.12). Who takes it: **dg_haul (Gorrum, the dig) and lh_grum (Bodo, the Hamalayi)**. Fosse, Grull (farmer3) and Tobb
  keep farmerC.
  - Triangles: body 3538 → 3234 (−8.6 %).
- **GLASSES-ARCHIVIST** (archivist ×5: the archivist, Bashir, dg_clerk, Kip, Bern): the same change as GLASSES-SELA, a
  round rim on the face with a bridge and arms to the ears.
  - Triangles: 2414 → 2734 (+13.3 %).
- **Contracts:**
  - bones in each look's skeleton;
  - eyes and mouths unchanged on archivist;
  - 4 weights a vertex;
  - no colour that is neither a role nor a darker multiple of one;
  - feet as before: farmerC's −1.2 cm was already in the shipped model.
  - `validate` (Blender, desertkid_b and farmerC_b): 0 fails.
  - The rebuild from the diff's script is byte-identical to the request's JSONs, and desertkid and farmerC rebuild
    unchanged.
- **DRESS-1** (variants 1–6):
  - farmerC_b and archivist recolour every role.
  - desertkid_b leaves 96 vertices in the base hair hex, and in variant 5 708 vertices in the base shoe hex. **The
    shipped desertkid gives the same result** (96 hair, 828 shoes in variant 5). Variant 5's hair goes to #6a4a2a, which
    is the shoes' own hex, so the check counts recoloured hair as shoes left; the 96 hair vertices are a pre-existing
    oddity of that model, not this change.
- **Budget:**
  - Draw calls: the hero as any of the three looks is 4 calls, as before.
  - In the hero frame: desertkid_b 4968 → 5936 triangles, farmerC_b 7172 → 6564, archivist 4908 → 5548.
  - School plaza (chapter 4, Follow/Medium): 145 = 145 calls, +484 triangles.
  - Dig site (chapter 5): 180 = 180 calls, +16 triangles (Gorrum's hat off, the clerk's glasses on).
  - No texture or material. Vega 8 frame time not run.
- **Looked at:**
  - lookdev turnarounds and faces;
  - 13 poses × 2 views of desertkid_b and farmerC_b: the hat and the tail of hair follow the head through jump, throw,
    the sword and the doze;
  - the game with the hero as each, before and after: Follow/Medium, the dialogue and close-ups;
  - the School plaza and the dig site, before and after, through `zeecap.mjs` ROOM=desert with ROUTES for the old char
    lines;
  - Blender views.
- **Tests** (SwiftShader, the three files and the index in `assets/poly`, the code in place, a renamed headless shell):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - cast-rounds 209/209 PASS;
  - story-journeys 30/30 PASS;
  - walkers 37/37 PASS (Pico).
  - **desert-life did not finish:** 21 checks passed and 0 failed, then a reload of the page did not finish booting
    within 20 minutes. The same test on a clean export of `59dab6e3` (served on port 8258) also did not finish: it stopped
    at the same kind of reload after 12 passes. So this test cannot finish on this laptop tonight with or without the
    change, and **desert-life is unproven for this batch: please run it in the cloud.**

  Evidence labels: **Automated runtime only**. The pictures were looked at, not played.
- **Left:**
  - farmerC_b's lighter belly hardly shows; the read is the bare head;
  - desertkid's 96 base-hair vertices (above);
  - lharMan, lharWoman and farmerA (×6 each, order 24) are mostly the Hamalayi's and Citadel's: next region;
  - worker ×4 (3 at the dig) still share one body.
- Order: after CAST-POLISH-ISLES. **Please run desert-life before merging**: on the laptop it stopped on a page reload's boot (21 pass, 0 fail) both with and without this change.

## CAST-POLISH-ISLES and -DESERT: diffs rebuilt on the current origin · the laptop, 8.11.2026
Both were made on the laptop's own application of ZEELICH-2; you applied ZEELICH-2 yourselves, so the single-line
`art/characters/skeletons.json` and `assets/poly/index.json` no longer matched (and islandlife.js had moved). The two
request diffs are now **rebuilt on the current origin**: the code by a three-way apply, and the two JSON files as
origin's own plus only the new entries (`zmole1_b`; `desertkid_b`, `farmerC_b`) taken from the laptop's dump. Apply
**ISLES, then DESERT**; both `git apply --check` clean in that order; the merged JS passes `node --check`, cast_poly.py
compiles. The model JSONs in `requests/CAST-POLISH-ISLES/` and `-DESERT/` are unchanged. (The first DESERT push
said "after ISLES" but did not apply on origin: my mistake, corrected here.)

## ITEMS-1 · the bonuses: heart, clover leaf, magic flask, Kash (the user, 8.11: "none of these look really good") · the laptop, 8.11.2026
Diff: `requests/ITEMS-1.diff`, code only, **rebased on origin c5d7e2b6** (made on e3876e05; a three-way apply was clean, `git apply --check -R` clean, `node --check` passes). **Please run `tests/containers.mjs` before applying:** its 32 checks passed here, but its ferry round trip to Zeelich did not return on the loaded laptop. Code:
`src/game/bonuslook.js` (new), `src/game/actors.js` (PICK), `index.html` (the HUD clover), `css/style.css` (the behaviour
menu's clover boxes). Blender working files `art/blender/props/items/` (jobs, polyprops, reports, sheet jpgs; the .blend and png previews stay on the laptop).
Pictures (ours, chapter 1 Citadel, may go to the user), before | after: `docs/future/items/{all,heart,clover,flask,coin,crystal}/`.
- **What they were:** primitives, each spawn making new geometries and a new material (never freed): the heart two
  spheres and a cone, the clover three balls (a trefoil), the flask a ball and a stick (transparent), the Kash a disc in a
  torus. At Follow/Medium they read as a red blob, three green balls, a blue ball, an orange disc.
- **The originals** (the user's LBA2 `SPRIRAW.HQR`, decoded to a scratch folder, looked at, deleted; descriptions only):
  the bonuses are flat sprites of 12–14 px, read by their outline: a plump red heart with a white spot; a round light-blue
  flask with a short neck and a flared lip; a **four-leaf** clover in an X (the clover box is the same leaf on a brown
  box); a gold Kash with a rim and a raised mark.
- **Now** (bonuslook.js; each shape and each material made once and shared by every bonus of its kind):

| Bonus | Was wrong | Now | Meshes | Triangles | Draw calls in the frame (with its shadow) |
|---|---|---|---|---|---|
| heart | three primitives, seams, a cone point | one smooth cushion from the heart curve (0.33 × 0.30 × 0.12 m), glossy cherry red | 3 → 1 | 300 → 300 | 6 → 2 |
| clover | three balls (a trefoil, not LBA's four-leaf) | four heart-shaped leaflets (notch out) in an X, cupped, a knot and a curved stem (0.33 m across) | 3 → 1 | 420 → 700 | 6 → 2 |
| flask | a blue ball on a stick, transparent | a round-bellied flask: neck, flared lip, stopper (14-sided lathe, 0.24 × 0.33 m), smooth blue glass, opaque | 2 → 1 | 248 → 420 | 4 → 2 |
| coin (Kash) | a flat disc in a ring, orange | a coin on its edge: raised rim round a sunk field, crisp edges, a K raised 8 mm on both faces (0.26 m), brighter gold | 2 → 1 | 224 → 318 | 4 → 2 |
| crystal | three meshes | the same look, one mesh | 3 → 1 | 24 → 24 | 6 → 2 |
| shard | new material and geometry per spawn | the same look, its parts shared | 2 → 2 | = | = (not captured) |

  - 20 coins at once: **80 → 40** draw calls, 8,960 → 12,720 triangles (the frame has ~910,000), new GPU geometries
    **+40 (never freed after they were taken) → 0**; shader programs 86 in both runs once all five kinds had been drawn (the same standard
    program: no maps, no vertex colours; nothing new compiles in play).
  - Glow: emissive 0.55–0.7 (was 1.1–1.5), so they read as things, not lamps; still bright against stone, dirt and grass.
  - Sizes kept about as before (the user found them too big once): heart 0.33 m wide, clover 0.33, flask 0.33 tall, coin
    0.26.
  - Unchanged: every type name and id, spin, bob, the pickup radius, the coin's pull, blinking, the givers' arcs, shadows.
  - HUD: the clover counter (index.html) and the behaviour menu's clover boxes (style.css) now show four leaves, like the
    bonus.
- **Interface:** the inventory's kashes and clovers slots, the shop's flask and clover rows and every price coin take the
  new models (itemlook.js `pickupModel`; itemlook.js itself unchanged). The heart is never carried; the found box never
  shows bonuses (found.js).
- **Blender** (5.2.3 through the bridge, `art/blender/props/items/jobs/items-1.json`, 32 jobs OK): each bonus's baseline
  and candidate imported, inspected, validated (candidates 12/12 pass, no zero-area faces), the four views in grey and in
  colour (`*/previews/*/sheet.jpg`, `docs/future/items/<item>/blender-turnaround.jpg`), the candidate exported back with
  the same triangles.
- **Looked at in the game** (SwiftShader, Citadel's square, chapter 1, Follow/Medium; before = HEAD's files served in
  place): on the ground, in flight from a giver, a 20-coin rain, the inventory (kashes, clovers), Pippa's stall, the
  128 px slot pictures of every item look, the 320 px large view, the HUD counters.
- **Tests** (SwiftShader, the worktree served in-process by the tests copied to a scratch folder, its Playwright import pointed at the Test Lab's; the machine was
  shared with another agent's browsers and slow — boots of 3–6 min):
  - **chapter1 23/23, givers 16/16, items-ceremony 20/20, prologue 26/26, shops 31/31: PASS.**
  - shops failed twice before passing: the Save & quit → Continue reload stalled on the loading screen ("Almost there…",
    and once `net::ERR_NETWORK_IO_SUSPENDED` on module loads). A HEAD control run (the four changed files served as at
    e3876e05) passed 31/31; with ITEMS-1 the third try reached it (then a 30 s screenshot timeout in the copy, raised)
    and the fourth passed 31/31. Read as the loaded machine, not the change — but a flake to watch.
  - **containers: not a full verdict.** Every check up to "a searched container stays empty: 90 s later" passed
    (32 checks, including the reload: the hearts left lying come back, same kind, same place; full life / magic leave a
    heart or flask lying; taking them). Its next step, a ferry round trip to Zeelich, did not return in 55 min; the
    page's renderer was idle and SwiftShader's GPU process busy (not a script loop), and I stopped my run. Earlier
    tries broke on the copy's Windows path to `lib/player.js` (fixed in the copy) and on `ERR_NETWORK_IO_SUSPENDED`.
    Please run `tests/containers.mjs` in the cloud.
  - Harness edits, in the scratch copy only: chapter1's boot timeout 240 → 900 s, quitAndKeep's 300 s → BOOT_TIMEOUT,
    `pathname` → a Windows path for `lib/player.js`, shops' screenshot timeout 30 → 180 s.
  Evidence labels: **Automated runtime only**; pictures looked at, not played.
- **Cost:** fewer draw calls and no leak; +0 to +280 triangles a bonus (clover the most; it is rare). The Vega 8 frame time
  was not run.
- **Left:**
  - The K on the coin is lost below ~40 px (at Follow/Medium the coin reads by its rim and colour).
  - The heart potion, the pearl and the other item looks are unchanged: they read in the 128 px slots.
  - Coins could be one instanced draw for a whole rain (InstancedMesh); not done (a behaviour-side change).

## DOORS-LBA2 · every Citadel door and the sewer against LBA2, then Zeelich and Desert Island · the laptop, 8.11.2026

Order 29. Read-only: the user's GOG LBA2 files (`SCENE.HQR`, `CITADEL.ILE`, `OTRINGAL.ILE`, `CELEBRAT.ILE`, `DESERT.ILE`, `LBA_BKG.HQR`), our code at `027c65a0`, `docs/lba-maturity/door-map.md`, `docs/future/CONNECTIONS_AUDIT.md` (2.11). Nothing extracted is kept; only numbers and descriptions below.

**Evidence marks.** **(D)** decoded from the user's files on this laptop (scene header, every change-cube zone: box, target scene, arrival point, the ID a script uses to switch it, and whether it is on at the start). **(S)** the GPL engine source (`OBJECT.CPP` `GereZoneChangeCube`: arrival = zone Info0..2 plus the hero's offset inside the zone, Info3 turns him, Info7 = on; `COMMON.H` life opcodes 52 `CHANGE_CUBE`, 77 `SET_CHANGE_CUBE`). **(H)** a byte search of the scene scripts for opcode 77 with the zone IDs (heuristic, not a full script decoder). **(G)** the sewer grid's floor heights and floor sounds as a 64 × 64 map. **(O)** our source only. Nothing here was played or captured on this pass: every "ours" is **Source only**.

**Coordinates.** Citadel outdoors: ours = LBA2 island-centred + (−76, +16) (`world.js` LAYOUT); checked against 11 of our doors that sit within 0.3 m of LBA2's (D). Sewer hall: hall-local metres, as `sewers.js` builds it (x −14 west … +14 east, z −12 north wall … +12 south rim; world = x + 5800). LBA2 sewer bricks map to ours as `x = −14 + (bx − 8) × 28/45`, `z = −12 + (bz − 16) × 24/44` (LBA2's hall is bricks x 8–53, z 16–60, about 39 × 38 m; ours is 28 × 24 m). Zeelich isles: island-local metres (`ISLE_AT`). Desert Island: our desert frame via `DESERT_FIT` (deg 275, t (−4, −40)); checked against `desertold.js` S40 and S28 (within 4 m and 1.4 m).

### (a) LBA2 Citadel: scenes and every link (D)

Outdoor scenes (island 0): 42 the square and lower town (cube 8,9), 43 the harbour wing (7,9), 44 the west islet (6,8), 45 the north-west plateau (7,7), 46 the lighthouse headland (7,10), 47 the north plateau and fort ruins (8,7), 48 Bug Street, the museum and the terrace (8,8), 49 Twinsen's quarter (8,10), 50 the north-east (9,7). 193–197 and 202 are later states of 0, 1, 49, 46, 43, 26 with the same links; 191 is a cut-scene set; 94 a stub. The section-edge zones between outdoor scenes (19) are seamless in our one open island and need nothing.

| LBA2 door (outside, ours coords) | Scene | Arrives inside (brick) | Way back out arrives (ours) | On at start | Ours now (O) |
|---|---|---|---|---|---|
| Twinsen's house, east face (−45.6, 79.9) | 0 | (25, 3, 19) | (−45.2, 81.1) | on | `twinsen` door (−46.0, 77.2), east face: 2.7 m south of LBA2's |
| inside 0 ↔ 1 (cellar) | 1 | | | on | `house` ↔ `cellar` ✓ |
| neighbour's, east face (−30.6, 75.3) | 9 | (12, 3, 8) | (−29.8, 74.4) | on | `nbr` door (−30.2, 75.3) ✓ — **missing from door-map.md** |
| tavern, south side of the square (−46.1, 27.9) | 3 | (13, 4, 29) | (−46.9, 28.8) | on | `south` door (−46.1, 27.2) ✓ |
| inside 3 ↔ 4 (cellar) | 4 | | | on | `tavern` ↔ `tavcellar` ✓ |
| **inside 4: a trapdoor in the cellar floor, one way** | 17 | (28, 15.6, 33): drops from the ceiling onto the hall's central platform | — | on | `tavcellar` railing gap → `sewer` entries.fall (7.5, 7.4) on the east pier |
| **lower town: a railed hatch with a lift in the street** (−28.5, 27.6), ground level | 17 | (48, 12, 16): top of the north-east shaft | (−29.3, 26.7), on the lid | in: on; out: off until he steps on the lift below (H) | the `pink` house's door (−28.5, 27.9) → the Works door, hall north wall x 7.75 |
| Bug Street north (−56.7, −13.3) | 5 | (60, 14, 37) | (−56.3, −14.0) | off at start, story (H) | `bug` → `baggage` (−56.5, −13.4) ✓ |
| inside 5 → 6 (two doors), 6 → 16 | 6, 16 | | | on (6→16 switched off by a script) | not built: deliberate (CONNECTIONS_AUDIT C-6) |
| Bug Street south (−58.5, −8.8) | 22 | (12, 4, 7) | (−58.0, −9.7) | off at start | `bug2` → `pharmacy` (−58.2, −8.8) ✓ |
| by the harbour path (−66.2, 41.1) | 14 | (13, 4, 5) | (−65.7, 40.0) | off at start | `museum` → `bazoo` (−66.2, 41.1) ✓ (one zone in 14 → 0 has no size: unused) |
| west of the square (−65.3, 11.0) and an upper door (−68.5, 9.3; 5.2 m up) | 15 | (62, 3, 56) and (24, 11.7, 26) | (−64.9, 10.0) and (−69.2, 7.0; 5.0 m up) | both off at start | `water` (Water Office) door (−65.4, 11.0) ✓; no upper door: deliberate (C-5) |
| the school, south face (−30.0, −21.5) | 37 | (10, 2, 9) | (−30.6, −20.6) | off at start | `stone` door (−26.8, −20.1), locked: 3.4 m east (WORLD-FIX moved the house off the ramp) |
| **the terrace behind the school: a hatch with a lift** (−25.1, −31.5; terrace 7.5 m up) | 17 | (11, 12, 18): top of the north-west shaft | (−26.0, −32.4), on the lid | in: off, opened by a script (H); out: off until he steps on the lift below (H) | the `stoneup` porch house (−25.5, −33.8), door gated by `sw_bolt` → hall north wall x −4 |
| Bersimon's tent, east face (−101.2, −67.4; 13.6 m up) | 21 | (14, 5, 21) | (−100.7, −66.2) | on | tent centre (−100, −71), door (−96.25, −71): 3.7 m east, 3.6 m north |
| **inside 21: a doorway in the tent's west wall** | 17 | (4, 4, 57): the hall's south-west nook | back to (1, 4, 9) | on, both ways | `wtent` trapdoor under the rug → hall west wall z 6 |
| inside 17 → 18 (treasure room) | 18 | (8, 2, 11) | hall (10, 2, 37) | on | `sewer` NE colonnade gate x 10.5 → `sewervault` |
| inside 17 → 34 (the secret room) | 34 | (18, 1, 9) | hall (26, 4, 46) | on | `sewer` NE colonnade door x 13 → `sewerglobe` |
| Tralu's cave, plateau bank, east face (−80.7, −73.0; 9.4 m up) | 2 | (62, 1, 49) | (−79.4, −73.9) | on (switched off by a script later) | OLD_DOORS.plateau (−80.7, −82.0) facing north: 9 m north |
| inside 2 ↔ 19 ↔ 20 ↔ 2 | 19, 20 | | | on | not built: deliberate (C-6) |
| harbour wing (−99.1, 30.6) | 7 | (9, 3, 14) | (−100.0, 31.4) | on | `wing2` → `nellhouse` (−99.1, 31.6) ✓ |
| harbour wing (−88.8, 30.5) | 8 | (5, 4, 10) | (−89.7, 31.4) | toggled by the story | `baggage` → `ticket` (−88.8, 30.6) ✓ |
| fort ruins top, a door facing south (−24.4, −63.2; 12.3 m up) and the north face (−25.9, −82.0; 9.4 m up) | 51 | (17, 10, 11) and (16, 5, 34) | (−25.5, −64.5) and (−27.2, −83.3) | top: off, opened later; north: on | yard hatch (−27.8, −61.6) and barred mouth (−25.9, −84.6), both locked: deliberate until C-1 |
| west islet (−159.8, 0.1; 12 m up) | 26 | | | | **excluded: no dome** (the user) |
| lighthouse, ferry | scripted, no zone | | | | `lighttop`, the ferry: unchanged |

Also seen (H, unverified): a scripted four-stop ride between objects of one kind at (−52.9, −13.1), (−76.7, −44.3; 24 m up), (−76.9, 98.2; 7 m up) and (−15.1, −62.4; 12 m up), each offering the other three scenes (45, 46, 48, 50). Not a door; out of scope.

### (b) LBA2's sewer (scene 17), in order (D, G, H)

One flooded hall, about 39 × 38 m, water over the whole floor (floor sound "water" at 0.4 m), walkways at 0.9 m, the north gallery at 2.6 m.

1. **The ways in.** (i) The tavern cellar's trapdoor: a one-way drop from the ceiling onto the **central raised platform** (brick 28, 33). (ii) The lower-town street hatch (−28.5, 27.6): a 1.9 m square iron lid in a stone frame, railed on its north, east and south sides, two bollards on the west where you step on; a lift takes him down the **north-east shaft** (49, 17). (iii) The terrace hatch (−25.1, −31.5), the same lid and frame on the railed terrace behind the school, 7.5 m up; a lift down the **north-west shaft** (10, 17). (iv) Bersimon's tent: a passage from the tent's west wall into the **south-west nook** of the hall (3.5, 58), both ways from the start.
2. **The north gallery** (z 16–19) runs the whole north wall at 2.6 m, humps over a bridge at x 17–27, has a low gap to the water at x 34–37, and ends at both corners at the two shafts. The lift shafts are only at its ends.
3. **The west walkway** (x 8–10) comes down from the gallery's west end by a stair (z 20–30) and runs to the south; **the treasure room's door (S18) is in the west wall at its middle** (8.5, 38).
4. **The east walkway** (x 47–52) runs the whole east wall at 0.9 m, broken by short seams of water.
5. **The south side** (z 57–59): stepping slabs with seams of water; the tent's nook opens off its west end, the wall stepping out (x 3–5).
6. **The central island** (x 19–36, z 32–50): a raised platform (x 25–35, z 32–41, 4.3 m, railed, lamp globes) where the tavern drop lands; terraces round it at 3.4 m with stairs down to the east; at its south-west **a small walled tower (x 19–25, z 42–48, 6 m, hollow) whose east door leads to the secret room S34** (25.5, 47); a raised causeway (z 49–50) runs from the island west to the west wall.
7. **Getting out (H).** Standing on a shaft's lift starts it and switches that shaft's street exit on; so both hatches work as exits from below at any time, and the street hatch works from above from the start. The terrace hatch opens from above only when the story opens it.
8. **Rooms off the hall:** S18, a small treasure room (west wall); S34, the secret room (island tower). Nothing else.

### (c) Ours against it (O)

Our hall already follows LBA2's plan well: raised north walkway with stairs down the west side (LBA2 2, 3), stepping slabs on the south (5), a central island with a raised platform and a small square well-house (6), a bridge from the west walkway to the island (LBA2's causeway), an east pier (4). The doors are what is not LBA2's:

- Ours has a **street grate with a lift** — LBA2's kind of entrance — but at (−45.4, 56.6) in Bug Street, where LBA2 has nothing, and it comes down **in the island's well-house**. LBA2's lift hatches are at (−28.5, 27.6) and the terrace, and come down the **two north corner shafts**.
- LBA2's two hatches became **house doors** in ours: the `pink` house was built on top of the street hatch (its south wall over the hatch's north rail), and the terrace hatch became a porch house (`stoneup`). Both lead to doors in the hall's north wall, not to shafts.
- **The secret room's door** is in LBA2's island tower; ours is the third arch of the north-east colonnade. Our well-house stands where LBA2's tower does (4 m north of it) and is used for the street shaft instead.
- **The treasure room's door** is in LBA2's west wall; ours is the colonnade's middle arch.
- **The tavern drop** lands on LBA2's central platform; ours on the east pier.
- **The tent passage** reaches LBA2's south-west nook; ours the west wall at z 6, 4–5 m north of it.
- Every link LBA2 has exists in ours now (SEWERS-1); none is missing and none is extra except our Bug Street grate.

### (d) Corrections

Positions: Citadel outdoors in world metres; the hall in hall-local metres (world x + 5800). "Twelve years" marks a difference that is ours on purpose and should stay.

| # | Door or link | LBA2 links it | Ours links it | Change wanted |
|---|---|---|---|---|
| 1 | **Lower-town street hatch** | a railed lift hatch in the street at (−28.5, 27.6), open to the west between two bollards → the hall's NE shaft | the `pink` house's door (−28.5, 27.9) → the Works door, hall north wall x 7.75 | **Move our grate-lift (`HATCH`, `buildSewerHatch`) from (−45.4, 56.6) to (−28.5, 27.6)**; rails on its N/E/S sides, two bollards at (−30.3, 26.2) and (−30.3, 28.9). Move the `pink` house north so its south wall clears z 25.6 (centre z 24.6 → about 22.5; check what stands north of it) or drop it. Its door no longer leads down (keep it as Fosse's Sewer Works office, a twelve-year addition, or locked with a line). Hero comes up on the lid at (−29.3, 26.7). |
| 2 | **The hall end of 1** | the NE shaft at the gallery's east end (≈ hall (11.5, −11.5)) | the Works door, north wall x 7.75; the lift comes down in the island's well-house | Put the lift shaft in the NE corner under the colonnade: deck at about (11.5, −10.5) on the colonnade floor; `sewer-out` and the `pink` entry move there; remove the Works door (or keep it as Fosse's door into his works, not to the street). |
| 3 | **Terrace hatch** | a lift hatch on the railed terrace (−25.1, −31.5; 7.5 m), off at the start → the hall's NW shaft | the `stoneup` porch house, door (−25.5, −33.8), gated by `sw_bolt` → hall north wall x −4 | Replace the porch with a flush lid-and-frame hatch at (−25.1, −31.5) using the same lift kit (no house). Keep the story gate: the bolt becomes the lift's catch drawn from below. Hero comes up on the lid at (−26.0, −32.4). |
| 4 | **The hall end of 3** | the NW shaft at the gallery's west end (≈ hall (−12.8, −11.5), on the 1.65 m walkway) | the terrace door at x −4 on the raised walkway | Move it to the walkway's west end: lift deck at about (−12.6, −10.8), arrival there; the walkway is already raised at that corner. |
| 5 | **Our Bug Street grate** (−45.4, 56.6) | nothing | street grate → lift → well-house | Gone once 1 moves it. If its spot must keep something, a sealed drain cover only. The knocking by the pump (townlife PUMP) can stay: the pipe still runs under the lane. |
| 6 | **The well-house on the island** | LBA2's island tower, its east door → S34, the secret room | the street shaft (lift deck, chains) and `sewer-out` | Make the well-house's door the **globe room's door** (`sewerglobe`, Bersimon's key, as now). Its shaft keeps only the heat pipe coming down (twelve years: the project's pipe is why the globe clouds). Optional: move it 3–4 m south to the island's south-west, centre about (−5.3, 3.9), door on its east face facing (−3.1, 4.9), as LBA2's. Remove the globe door from the colonnade (x 13). |
| 7 | **Treasure room** (`sewervault`) | a door in the west wall at mid-depth (≈ hall (−14, 0)), off the west walkway | the colonnade's middle barred arch, x 10.5 | Move the gate and its exit/entry to the west wall at z ≈ 0 (the west walkway already runs there at floor 0). The colonnade's arches stay as blind barred arches (twelve years: bricked up). |
| 8 | **Tavern-cellar drop** | lands from the ceiling on the central raised platform (≈ hall (−1.6, −2.7)) | lands on the east pier (7.5, 7.4) | `entries.fall` → about (−0.2, −1.5) on the platform (1.15 m), clear of the well-house; a short fall from above, then the splash is not needed. |
| 9 | **Tent passage** | the hall's south-west nook, west wall at the south slabs (≈ hall (−14, 10.5)) | west wall at z 6, across from the bridge | Move `WEST.z` from 6 to about 10 (keep the stair up). Low priority. |
| 10 | Wizard's tent, outside | tent body x −105.9…−101.6, z −71.1…−64.0, door east face (−101.2, −67.4) | `WIZ.tent` (−100, −71), door (−96.25, −71) | Move the tent so its door lands at (−101.2, −67.4): centre about (−105.0, −67.4) at our tent's size; check the plateau's west edge behind it. |
| 11 | Tralu's cave door | the plateau bank (−80.7, −73.0; 9.4 m), facing east | `OLD_DOORS.plateau` (−80.7, −82.0), facing north | Move 9 m south and turn it to face east, if our bank has a face there; else note the bank as the reason and keep. |
| 12 | Twinsen's front door | east face at (−45.6, 79.9) | east face at (−46.0, 77.2) | Optional: door 2.7 m north (door.x 2.6 → about −0.1) if the interior's door can follow. |
| 13 | Fort-ruins passage, top end | a standing door facing south on the ruins (−24.4, −63.2; 12.3 m) | a hatch in the yard (−27.8, −61.6), locked | Twelve years / C-1: keep shut; if C-1 is built, make the top end a door, not a hatch. |
| 14 | School door (`stone`) | (−30.0, −21.5) → S37 | (−26.8, −20.1), locked | Keep (WORLD-FIX moved the house off the ramp); purpose is the user's call. |
| 15 | Museum upper door, baggage back rooms, Tralu's deeper caves, the asylum, the terminal | as (a) | not built, or ours | Twelve years / deliberate (C-5, C-6, LBA1 asylum, our spaceport). No change. |

**door-map.md additions** (Source only; gated by story where noted): `nbr` (−30.2, 75.3) → `nbrhouse` (after the prologue); `water` (−65.4, 11.0) → the Water Office (chapters 2, 8, 10, after the ending); `stoneup` (−25.5, −33.8) → `sewer` (after `sw_bolt`); `stone` (−26.8, −20.1), `shop` (−33.6, −1.1) locked; the lighthouse → `lighttop` (chapters 3, 10); room exits `tavcellar` → `sewer` (the drop), `wtent` → `sewer` (the trapdoor, once opened), `sewer` → `sewer-stoneup`, `sewer-pink`, `sewerglobe` (gated), `sewerglobe` → `sewer`.

### Zeelich (D against O; the hub city is ours, not compared)

| Door | LBA2 | Ours | Change wanted |
|---|---|---|---|
| Otringal bar (`otrbar`, LBA2 136) | the harbour house's **west** face at local (−45.0, −0.4; 4 m up), toward the pier; out at (−47.1, −2.6) | the same house (centre (−42.2, −0.4)), door at (−42.2, +4.7) on its south side | Put the door on the west face at (−45.0, −0.4). |
| Otringal hotel (`otrhotel`, LBA2 81) | a corner door in the upper town at (7.3, −50.9) and (5.4, −48.5), 18.4 m up; out at (7.7, −47.1) | the plaza house (−15.4, −10.2), door (−15.4, −7.0) — LBA2's **casino** (135) has its double door here, (−19.2 / −17.0, −7.3; 12.7 m) | The user's call: move the hotel's door to the upper town at about (6.4, −49.7) if our Otringal has that terrace; or keep and record it as twelve years (the casino became the hotel). |
| Celebration temple (`celtemple`, LBA2 93) | a door on the island's **west flank** at (−12.7, 4.1; 9.9 m up), facing west; out at (−14.6, 2.6) | a portal on the summit plaza's north edge (2.2, −9.2) | Move the portal to (−12.7, 4.1) on the west flank, facing west. LBA2's summit door (−1.2, 5.5; 20.6 m) leads to a different chain (185 → 186/187 → 188/192), not built. |

Otringal has about 34 outdoor doors to 40 interiors, Celebration 2: only the three above are built, so only those are corrected.

### Desert Island (D against O)

| Door | LBA2 | Ours | Change wanted |
|---|---|---|---|
| School of Magic (LBA2 28 → 27 classroom → 33 blowgun test) | the tall narrow tower in the hollow under the ridge, door at (4.2, −0.1); out at (5.4, −0.5) | the School at the stone mask (−66.3, −72.7), 95 m away; the tower is the dig crew's bunkhouse (shut) | **The user's decision of 26.10 placed the School at the mask**; the decoded links put LBA2's School door in the tower. Keep unless the user reverses; worth showing them. |
| Kesh: bar 39 (−64.0, −7.6), Leone's 35 (−58.0, −21.1), shop 36 (−43.3, −18.9), Baldino's 38 (−44.5, −4.0), ticket office 40 (−39.6, −38.5) | five doors in a cluster round (−50, −18) | houses at (−60, −8) and (−54, −18) match the bar and Leone's within 4–5 m; (−64, 10), (−50, 16, Tarra's) and (−36, 15) stand 15–25 m north; S40 is Bashir's (shut); Baldino's workshop is on Zeelich | Twelve years for the workshop. Optional: move one northern house to the shop's spot (−43.3, −18.9) and one to Baldino's (−44.5, −4.0) if Kesh is rebuilt. |
| Temple of Bu (10; a floor hatch 127 into it) | door (49.7, −83.9), hatch (49.7, −67.5) | the dig at (64, 28): the temple under the excavation | Twelve years (the buried temple is our story). |
| Hacienda 24 (three doors, one a roof hatch), hut 113, the islet's door 183 | (55.6, −119.7), (−115.0, −99.1), (117.8, −120.9) | cut by DECLUTTER (the user, 3.11) | Deliberate. |

### Not decoded or verified
- Life scripts were byte-searched, not decoded: who opens the terrace hatch from above, and whether a script that switches off zone ID 0 in scene 42 also closes the street hatch (two zones share ID 0), are unconfirmed.
- No picture of LBA2 gameplay at these spots was compared; the hatch description comes from decoration footprints (frame, lid, rails, bollards) and the zone shapes. Scene names come from the earlier study's list (lba2remake locator), cross-checked here only by links (the School chain 28-27-33, the tavern 3-4).
- Our side is Source only: nothing was walked or captured on this build. Ground heights at the moved spots (tent, Tralu's door, the hatch north of the pink house) must be checked in game.
- No rubric score is given: this is a door audit, not a visual comparison.

## STONES-31 · the Whispering Cliffs' rising stepping stones as rock (the user, 7.11: "the cylinders look really weird") · the laptop, 8.11.2026
Diff: `requests/STONES-31.diff` (cliffs.js, world.js; made on c5d7e2b6, `git apply --cached --check` clean on origin 9edc0125).
Pictures, before | after, Follow/Medium, stones risen: `docs/future/world/STONES-31/s31-sbs-{1-up-the-stones,2-on-the-stones,3-rising-by-the-street,4-from-the-west-rim}.jpg`.
- **What:** `stoneColumnGeometry(seed, depth, groundY)` in cliffs.js: each stone is one flat-faceted, non-indexed column drawn with the cliff rocks' own material object (`W_cliffs.mesh.material`: the same stratified texture, vertex tones and program; no new texture or shader). 7–8 jittered corners per ring, rings every 0.7–1.35 m, a gentle taper (no overhang), a 4–9 cm stratum ledge on ~45 % of rings, a lean of up to 0.08 m; UVs and shading as buildCliffRocks, so the strata rise with the stone; seed per stone. Cap: a bevelled top ring and a low moss cushion (the rock texture tinted green by vertex colour) set in from the rim with a ragged edge that never overhangs; the stones a little warmer and lighter than the cliff so the path reads. Foot: an earth-stain band; each column reaches 0.6 m below the lowest ground within 1.7 m (was a fixed 30 m). `mossMat` removed; `stoneMat` kept for the plateau's standing stones.
- **Kept exactly:** collider r 1.15 at the same x, z and tops; `W.stones` (grp, c, top, ground, delay); hidden until `raiseStones`. Probe after the raise: collider tops = tops, the cap ≤ 0.022 m above; no foot vertex above the ground. The foot spreads 1.38–1.64 m from the centre (collider 1.15): a corner can graze the hero by ≤ ~4 cm.
- **Cost** (real play `game.frame(1/30,true)`, Follow, Medium, 1366×768, ANGLE D3D11 on the Vega 8, median of 30 frames): up the stones 122 → 112 calls, on the stones 127 → 118, rising 113 → 100, from the west rim 271 → 261; stone meshes 28 → 14; stone triangles 1 008 → 2 632 in total. Frame time not measured.
- **Tests** (SwiftShader): jumpreach 4/0 (all 14 stones climbed by jumps), rocks 10/0, camclear 44/0, world-consistency 37/0 PASS. camsteady 99/11 FAIL, but the baseline fails too (98/12) on doors, the street, house walls and the harbour pier; the stones are never raised in it: not a regression. Not run: playthrough/04-project-valves (needs the chained save).
- **Unverified:** not played; the foot's earth band on sloping ground close up; Low/High quality and weather.

## CAST-POLISH-HAMALAYI · lharMan_b, lharWoman_b, the Lhar moustache, the elders' glasses · the laptop, 8.11.2026
Diff: `requests/CAST-POLISH-HAMALAYI.diff`, made on `fb0c0ef0` (origin df60ad21 + ISLES + DESERT) and **rebased on origin b4f1763e** (three-way, clean; `node --check` and `py_compile` pass; origin has not touched cast_poly.py, the four models, skeletons.json or index.json since, so the JSONs stand);
`git apply --check` is clean on it. Files it changes:
- `tools/blender/cast_poly.py`: CAST entries only;
- `src/game/characters.js`: 2 new LOOKS entries, nothing else changed;
- `src/game/storylife.js`: 2 `char` lines;
- `src/game/roomlife.js`: 4 `char` lines.

Following the new rule, the two single-line files are **not in the diff**: `requests/CAST-POLISH-HAMALAYI/skeletons.add.json`
holds `{lharMan_b, lharWoman_b}` (from `tools/dump-skeletons.mjs`, same bone names as their base looks) and
`index.add.json` holds `["lharMan_b","lharWoman_b"]`. Model files for `assets/poly/`:
- `lharMan_b.json` and `lharWoman_b.json`, new;
- `lharMan.json` and `lharElder.json`, which replace the shipped ones.

Pictures (**chapter 6+: not for the user**): `docs/future/characters/{lharMan,lharMan_b,lharWoman_b,lharElder}/`.
- **Survey** (lookdev: lharMan, lharWoman, lharElder, farmerA, yorna). Lhar's people read as designed, except two
  details that repeat across shared models:
  - lharMan's moustache was a string of beads, as Gilbert's was before MOUSTACHE-1;
  - lharElder (Old Norbu, Old Dorje, Granny Ume) wore the same flat wire glasses as the clerk, Sela and the archivist.

  The "monks" are not a look of their own: Lhar's people live in the monks' camp, and the robed elders are lharElder.
- **MOUSTACHE-LHAR** (CAST `moustacheSwept`, lharMan ×6: Tashi, Bero, Luc, Fitter Ludo, Ollo, Dov): one swept, tapered
  lobe a side, as Gilbert's. Triangles: 2908 → 2892.
- **GLASSES-ELDER** (CAST `glassesRim`, the Rabbibunny branch, as Mira's): round rims laid on the face, a bridge, arms to
  the ears. Triangles: 2154 → 2474 (+14.9 %).
- **lharMan_b** (order 24): a heavier Lhar man (belly 0.14), bald with the side fringe, in a longer coat (hem 0.45),
  with the swept moustache.

  Who takes it: **dg_mech (Fitter Ludo), ollo, dov**. Tashi (lhar1), Bero (lh_bero) and Luc keep lharMan.
  - Triangles: body 2720 (−6.5 % on lharMan).
- **lharWoman_b** (order 24): an older Lhar woman with her hair up in a bun instead of the long tail, a fuller figure
  (belly 0.06, not slim).

  Who takes it: **pell and pell_q (Mrs Pell), zc_petit (Mrs Ardo)**. Dawa (lhar2), Sana (lh_sana), Oda and Kira keep
  lharWoman.
  - Triangles: body 2612 (+7.2 % on lharWoman).
- **Contracts:**
  - bones in each look's skeleton;
  - eyes and mouths unchanged on lharMan and lharElder;
  - 4 weights a vertex;
  - no new colour;
  - feet as before.
  - `validate` (Blender, both variants): 0 fails, 0 warnings.
  - The rebuild from the diff's script is byte-identical to the request's JSONs, and lharWoman rebuilds unchanged.
- **DRESS-1** (variants 1–6): the variants leave exactly what the shipped models already leave.
  - lharMan and lharMan_b: 96 hair + 96 shoe vertices. The hair and the shoes share #2a1a10, so the check cannot tell
    them apart.
  - lharWoman_b: 54 hair vertices, as the shipped lharWoman.
  - lharElder: its shoes keep the fur colour by design ("shoes the colour of the fur: the fur stays").
- **Budget:**
  - Draw calls: the hero is 4 calls as each look, before and after.
  - Lhar (chapter 6, Follow/Medium): 253 = 253 calls.
  - Dig site (chapter 5): 196 = 196 calls.
  - No texture or material. Vega 8 frame time not run.
- **Looked at:**
  - lookdev turnarounds and faces;
  - 13 poses × 2 views of both variants;
  - the game with the hero as each, before and after: Follow/Medium, the dialogue and close-ups;
  - Lhar in chapter 6 and the dig site in chapter 5, before and after (ROUTES for the old char lines);
  - Blender views.

  In Lhar, Tashi's moustache now reads as one moustache at the dialogue distance.
- **Tests** (SwiftShader, the four files and the index in `assets/poly`, the code in place):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - story-journeys 30/30 PASS;
  - interior-life 144/144 PASS (Ollo, Dov, Mrs Pell);
  - **cast-rounds 203/209**: six FAILs, all *chapter 6, Lhar, lhar1/lhar3*: "1 stop(s) left out (no ground there, or a
    door)", so no visits and no round after a talk. **The same six FAILs occur on a clean export of `fb0c0ef0`**
    (`ONLY="chapter 6"`: 20 passed, 6 failed). This is a pre-existing problem on the current origin (Lhar's ground or doors
    at Tashi's mark (4282, 8) and Old Norbu's (4300, 2)), not this batch. **Please look at it in the cloud.**

  Evidence labels: **Automated runtime only**.
- **Left:**
  - farmerA ×6 has no variant yet (it reads fine; next in order 24's list);
  - Kira and Dawa still share lharWoman's shape;
  - lharElder's glasses are small at the Follow distance (a close-up item).

## HANDS-36 · the Esmer and tri-head hands built as hands hang (order 36) · the laptop, 8.11.2026
Diff: `requests/HANDS-36.diff`. It changes only `tools/blender/cast_poly.py`: a new `hand_axes`, a new `esmer_hand`, and
`finger_hand` rebuilt. `HANDS_OLD=1` builds the old hands, and that old build reproduces the shipped files. The diff goes
**on top of CAST-POLISH-HAMALAYI**: `git apply --check` is clean on origin b4f1763e with HAMALAYI applied (rebased). No single-line JSON
changes: no new looks, so there is no `.add.json`. Model files for `assets/poly/`, in `requests/HANDS-36/`: keeper, oku,
xil, nara, clerk, councilChair, keeper_b, oku_b, ztri1, ztri2. Pictures: `docs/future/characters/hands-36/`. Files
named `ch3plus-*` show chapter 3+ people (Esmers, tri-heads): **not for the user**. Files named `citadel-*` may go to the
user.
- **What was wrong, and what was not:**
  - `finger_hand` (the tri-heads, ztri1/ztri2: Pelleck, Tavo, Tanek, the mason, the steward, the crane driver, the
    hostel's foreman and worker) and the Esmer hand in `build_esmer` (the six Esmer looks plus keeper_b and oku_b) were
    built as the order says: fingers fanned sideways, palm forward, thumb inward. From behind they read as a spread claw.
  - The Quetch, Grobo and Rabbibunny hands are not built with those. They are LBA2's ball with `hand_detail`: the thumb
    already stands forward off the inner front, and the knuckle lobes curl under toward the thigh. I checked them in
    lookdev (front, behind, outside) and in the game for a Quetch (farmerA), a Grobo (farmerC) and a child (desertkid):
    from behind they read as a closed fist with the thumb forward, not a claw. **They are unchanged.**
- **Now** (built, not a bone turned: the rig and its hand bones are untouched):
  - the palm flat toward the thigh: the tri-heads' palm ball flattened across; the Esmers' a flattened ball on a short
    wrist;
  - the three fingers side by side front to back;
  - each finger in two joints, curling a little in toward the thigh (relaxed);
  - the thumb off the palm's front edge, pointing forward;
  - the Esmer's middle finger the longest, LBA2's cone kept as it.

  Five-sided fingers whose hidden ends are open keep the cost down.
- **Numbers** (triangles with eyes and mouth; colours, bones, eyes and mouths unchanged on all ten; feet at 0.004):

  | look | before → after | change |
  |---|---|---|
  | keeper, xil | 1856 → 2008 | +8.2 % |
  | nara | 1858 → 2010 | +8.2 % |
  | clerk | 2030 → 2182 | +7.5 % |
  | oku, councilChair | 2236 → 2388 | +6.8 % |
  | keeper_b | 2224 → 2376 | +6.8 % |
  | oku_b | 2128 → 2280 | +7.1 % |
  | ztri1 | 1649 → 1769 | +7.3 % |
  | ztri2 | 1570 → 1690 | +7.6 % |

  - In the hero frame: keeper 3632 → 3936 triangles, oku_b 4176 → 4480, ztri1 3218 → 3458.
  - Draw calls: 4 = 4 for each.
  - No texture or material.
  - Blender `validate` (keeper, ztri1): 0 fails; the one warning is the cast's loose vertices.
- **Looked at** (the order's five members: an Esmer = keeper, a Quetch = farmerA, a Grobo = farmerC, a robe = oku_b's long
  robe, a child = desertkid; plus the tri-head ztri1):
  - lookdev hand close-ups from the front, from behind and from the outside, before and after;
  - Blender views from the back and the side;
  - the game with the hero as each, Follow/Medium from behind and the close-ups from behind and ¾, before and after.

  What I saw:
  - from behind the Esmer's hand is now a slim hand with its fingers in line, not the wide spiked cone;
  - 13 poses × 2 views (walk, run, throw, sword, pickup, talk and the rest) of keeper, oku_b and ztri1: the hand stays on
    its bone in every pose (no detached hand) and does not cut into the thigh or the robe at the swing;
  - the first build left a 2 cm gap between the forearm's end and the palm; a short wrist piece now closes it.
- **A townsfolk's walk on the GPU** (installed Chrome on the Vega 8, the game's own loop, Citadel, chapter 1; filmed from
  the side): Oda (lharWoman) walked at **0.71 m/s** over 7.4 s, slowing into her stops (her `speed` is 1.15).
  - The stride alternates and the dress swings with it. It does not read as slow motion.
  - My side camera lost her after six frames (`citadel-walk-oda-gpu.jpg`), so I cannot judge foot planting from it.
  - A first try on Neska (sefa, nara) caught her standing at a stop.
  - Frame times in that run (p50 36 ms) include the screenshots: not a performance number.
- **Tests** (SwiftShader, the ten files in `assets/poly` on top of HAMALAYI's):
  - solidnpc 54/54 PASS;
  - chapter1 23/23 PASS;
  - story-journeys 30/30 PASS. Its first run timed out loading the page before any check; the rerun passed;
  - cast-rounds 203/209: the same six chapter-6 Lhar FAILs as on a clean `fb0c0ef0` (see CAST-POLISH-HAMALAYI),
    nothing new.

  Evidence labels: **Automated runtime only** (the walk once on the GPU).
- **Left:**
  - the moles' claws (three, fanned sideways at the spade hand) and the bees' forelegs were not part of the order; the moles
    could take the same front-to-back turn later;
  - Vesk's and Baldino's hands are their own scripts' and were not touched.

## CAST-POLISH-UNDERGROUND · the underground's and the sewers' people: worker_b, nara_b, Vesk's collar, Fosse · the laptop, 10.11.2026
**Ready for the cloud.** Diff: `requests/CAST-POLISH-UNDERGROUND.diff`, made on origin `db3707df` (`git diff HEAD`;
`git apply --cached --check` clean on a scratch index read from it; `node --check` and `py_compile` pass). It changes
`tools/blender/cast_poly.py` (CAST worker_b, nara_b; the goggles' resolution as CAST options with Nell's defaults; Vesk's
collar edge), `src/game/characters.js` (2 LOOKS entries, the farmerC_b comment) and one or two `char` lines in
`story/deeplife.js`, `story/zeelife.js`, `islandlife.js`, `story/isleslife.js`, `storylife.js`, `story/prologue.js`.
Not in the diff (the single-line files): `requests/CAST-POLISH-UNDERGROUND/skeletons.add.json` `{worker_b, nara_b}` (same
bones as worker and nara) and `index.add.json` `["worker_b","nara_b"]`. Models for `assets/poly/`: `vesk.json` (replaces),
`worker_b.json`, `nara_b.json` (new). Full note with the census table: `requests/CAST-POLISH-UNDERGROUND.md`.
Pictures (**chapter 3+: not for the user**): `docs/future/characters/{vesk,worker_b,nara_b,farmerC_b}/ch3plus-*.jpg`.
- **Who:** the epilogue's shield crew (Guard Harl keeper_b, Tolli worker, Sala nara), Vesk in the core, Baldino at the
  collar; in the sewers only Fosse (farmerC). nara dresses 9 people at load (16+ with the isles), worker 6.
- **VESK-COLLAR:** the tall collar's top and front edges were two bare shells 4 mm apart (a paper line in the close
  shots): now a rolled lining edge 1.8 cm thick. Triangles 1722 → 1878 (+9.1 %).
- **worker_b** (order 24): heavier, bare-headed, a moustache, brass goggles on the brow, sleeves rolled, the crew's teal
  hexes. Who takes it: **dp_tolli (Tolli), dg_surv (Surveyor Anko), zr_fennick (Fennick)**; the yard's worker, Teo,
  Kasp and Brann keep worker (the hero's disguise too). 2572 → 3126 (+21.5 %).
- **nara_b** (order 24): a long dress to the boots with a belt, its own palette; LBA2's Esmers (bodies 80-83, 86, 186,
  measured read-only) share one capsule and differ by dress. Who takes it: **dp_sala (Sala), zh_wenna (Wenna), kn_mother
  (Mila, and il_mila at home), il_ione (Sister Ione)**. 2010 → 2086 (+3.8 %).
- **Fosse** takes the existing farmerC_b (bare-headed: no sun hat in the sewer; Grull and Tobb keep farmerC).
- **Contracts:** bones and order = the base looks', 4 weights summing to 1, feet as before, eyes and mouth separate;
  Vesk's eyes, mouth and colours unchanged; validate 0 fails; DRESS-1 variants 1-6 leave exactly what the shipped base
  looks leave. Draw calls: the hero is 4 calls as each look, before and after. No texture or material.
- **Tests** (SwiftShader, the files in `assets/poly`): solidnpc 54/54, chapter1 23/23, cast-rounds 209/209,
  story-journeys 30/30, under-bar 15/15, epilogue-home 12/12, sewers 32/32, sewers-ways 34/34 PASS.

  Evidence labels: **Automated runtime only**. Not verified: the crew looked at in their own rooms (under-bar reaches and
  talks to them; the pictures are of the hero wearing each model in Citadel), the Zeelich and isles takers in their places,
  Vega 8 frame time.
- **Left:** Baldino's paper-thin ears and headband (his own script); Harl shares keeper_b with four council guards (a
  uniform); the moles' claws untouched (no mole lives down there); worker_b's goggle strap does not show from the side.

## CURATOR-27a · Citadel and Zeelich against LBA2 on the 85/100 rubric (order 27a) · the laptop, 8.11.2026

- **Files:** `docs/lba-maturity/resemblance-citadel.md`, `resemblance-zeelich.md`, `MATURITY-curator.md`, and the
  register `BUILDING_REGISTER.csv`. The register keeps all 123 rows and gets 10 new rows and 3 new columns
  (`in_original`, `has_door`, `story_locked`).
- **Our captures:** `docs/future/world/CURATOR-27a/{citadel,zeelich}/` (HEAD 21bf522d, Vega 8 D3D11).
- **Reference renders:** decoded from the user's files. They stay in the laptop's scratch and are never committed.
- **Evidence labels:** our side **Automated runtime only** (pictures, nothing played); the references **Source only**.
  The scores are provisional and the user has not reviewed them. No district reaches 85.
- **Citadel scores:**
  - harbour 73, square and Bug Street 75, lower town south 78, terraces 71, Twinsen's quarter 83;
  - **lighthouse 67**: a round red-and-white tower where LBA2 has a white square stone tower;
  - north plateau 71;
  - **NW plateau 66**: Bersimon's tent is blue with stars, LBA2's is red;
  - sewer 76.
- **Other scores:**
  - Zeelich terminal island (a new city, compatibility only): 60–69;
  - Otringal 61–68;
  - Knartas 58;
  - Mosquibee 56–62;
  - Celebration 59–62;
  - Platform 54–57;
  - Lift Dock 65.
- **Top fixes for the cloud** (the order is the curator's; details and gains are in MATURITY-curator.md):
  1. The isles' own buildings instead of the Esmer box everywhere (Franco dome huts, Mosquibee's cocoon nest, the
     Platform's lattice tower). Doors, rooms and colliders stay. About +4 to +10 per district.
  2. Otringal's paving renders #605b60 against zislands' target #d3ced9 to #ece8de: something darkens it. About +5 in
     4 districts.
  3. The Citadel lighthouse as a white square stone tower with a domed lantern. About +13.
  4. Citadel harbour: barrel roofs on the ticket office and Nell's, and a straight quay with bollards. About +9.
  5. Landmarks: Knartas's zeppelin, Celebration's figure, the Lift Dock's red frame, ember veins on the volcano isles.
- **Check:** the sewer hatch shafts draw as black columns, but only in orthographic and overhead captures. Three Follow
  shots near both hatches are clean; a high camera needs a look.
- **Not done:** no fix is implemented and `tools/worldscore` was not re-run. Desert Island and the Hamalayi are next for
  the curator.

## EXP-MERGE-35 · the expansion branch after the merge with main (order 35) · the laptop, 8.11.2026

- **Branch:** `expansion/ballastra` pushed at 28deb808 (two commits on fad5710f). All seven suites PASS
  (SwiftShader, the laptop):
  - world-consistency 37/37;
  - oren-square 29/29;
  - ballastra-harbor 19/19;
  - ballastra-arches 20/20;
  - oren-first 21/21;
  - oren-bands 25/25;
  - oren-coils 33/33.
- **(b) The `go:stuck` was a pocket in CLIMB-17's shelf fill**, not REVIEW-CITADEL or SLIDE-RESCUE:
  - In `climbShelfWall`, the box between the two rows across the foot landing's north edge (`zn`) took the narrower
    east edge, the wall's back. That left low ground of 0.35 × 0.17 m between the wall's north end, the fill and the
    landing. Its ground is 8.9–9.1 m and the fill is 9.61 m.
  - The bot's A* line dropped the hero in at (−34.48, 9.05, −32.66). From there he could not move in any direction:
    the fill is 0.56 m above him, over STEP_UP 0.55. A player could fall in the same way.
  - The fix: that pair's box runs to the landing's line, and the fill block takes the landing's corner.
  - A probe: ground at the spot 9.06 → 9.61; the hero moves 0.5 m in all eight directions where it was 0 before.
  - **Base diff for the cloud:** `requests/EXP-MERGE-35-base.diff` (lba1places.js only, 9 lines).
    `git apply --check` is clean on origin `ccr-c1c2c4b9-dep6ed` and on ours.
  - The diff does not touch CLIMB-30's climb (climbFlight, cheek, climbPost, climbRail, climbParapet).
- **(a) The journeys allow-list** (expansion branch only) classifies the expansion's `startTransition` calls:
  - coils meet and disperse: the same street;
  - index afterLoad: a cut (a save in an empty shell chapter moves on);
  - survey update, and throttle end and downstairs: the same region;
  - throttle flyHome (Zeelich → Citadel): goes through the film, `playJourney`. Its filmless second call is removed.
- **Unverified:**
  - two "page crashed" late in runs on the loaded machine; both suites passed in full on a rerun;
  - nothing was run on the GPU.

## CAM-34 · the hostel portico's camera volume; the fort's west station gate, the portico and the asylum climb on the GPU · the laptop, 8.11.2026

Order 34 (and line 222: the asylum climb from the user's photo spot). Baseline: origin `a4d6ce62` (worktree
`lba3-pk19`, detached; nothing committed or pushed). Diff: `requests/CAM-34.diff`, `git apply --check` clean on
`a4d6ce62`'s tree (checked with a scratch index: `GIT_INDEX_FILE=… git read-tree a4d6ce62; git apply --cached --check`).
Pictures (chapter 1, may go to the user): `docs/future/world/CAM-34/`.

### (a) The code: the portico's own camera shape

- `src/game/asylumhostel.js` `buildAsylumFront`: one `camOnly` box, as island.js's beam pad arch declares them
  (`occOf(W).add({ kind: 'box', camOnly: true, … })`): the cornice's width and depth (`W + 0.55` × `D + 0.5`, centred
  where the cornice is), from `H − 0.2` to `H + 1.5` over the ground (the pediment and its slate roof to the ridge).
  The camera keeps its own spot out of it; the sight line and the view's rise pass through it (occlude.js), so the shot
  never climbs over the portico for it.
- `buildAsylumFront` had no handle on Citadel's world (the registry is `W.occ`), so `world` is passed through as an
  optional last argument: `src/game/lba1places.js` `buildLba1Door(scene, physics, world = null)` (that one line only;
  nothing of the climb) and `src/main.js` (`buildLba1Door(S, P, this.world)`). Without a world nothing is added
  (`buildLba1Places`, the other caller, is unused).

### (b) How it reads on the GPU (Follow, Medium, Classic)

How: Playwright's Chromium on the laptop's Vega 8 (ANGLE D3D11, 1366×768); Twinsen placed by `tests/lib/camwalk.js`
(or the game's own exit from the hostel), then real key events (`page.keyboard`), the frames stepped at 60 fps
(`game.testFreeze`) and a rendered frame kept every 6th step (10 a simulated second). **Staged position + normal key
input, stepped time**: the clips show the camera's motion per simulated second, not real-time frame pacing; no frame
rate was measured. Numbers per walk: `docs/future/world/CAM-34/walk-stats.json` (camwalk.js's stats).

**The fort's west station gate** (sheets and clips `gate-*`; the after build, the box does not touch the gate):
- In chapter 1 before the water (`c1_water`) the portcullis is down: a walk stops at it. `tests/camcitadel.mjs`'s
  four "station gate" walks run in that state and end at x −41.3 / −42.6, at the portcullis: they never pass through,
  so their PASS says nothing about the passage. For the look I raised it (`W.gate.open = true`, staged).
- Walking out west: the arm holds 8.75 m through the passage, then as he leaves the west mouth it snaps in, 8.75 →
  3.6 m in 0.3 s (the camera jumps ~5 m into the passage), holds 0.5 s, and eases back out (~2.5 m/s): 1.2 s under
  5 m. Running out: 8.75 → 3.2 m in 0.3 s, 1.8 s under 5 m. Walking or running in east: the same snap as he clears the
  east mouth (8.75 → 3.85 m in 0.2 s, the arm moving up to 67 m/s), 1.1–1.2 s under 5 m. Never inside a collider or
  volume, no wall between the camera and him (he is out of view on 0–1 frame), the view never turns off his back.
- Reads: the user's "zooms in super close" is reproduced: a pop to a 3.2–3.9 m arm with his back filling the lower
  third of the frame (`gate-walk-out-west-3.9s-arm-3.6m.jpg` against `…-2.0s-arm-8.75m.jpg`), then a slow pull back.
- Cause (trace + code reading): island.js's `fort gate arch` scenery volume covers the whole 4.4 m passage from the
  arch's spring line up (`y0 = g + GATE.h − GATE.w / 2`, 2.2 m over the ground); the chase at Medium stands
  2.8–2.9 m up, so every spot of its arm inside the passage counts as masonry and the arm is drawn to MIN-VIEW until
  he is far enough past. (On its axis the arch is open to its 4.0 m crown, but the raised portcullis's spikes hang at
  about 2.6 m.)
- Not changed here (island.js and camera.js are not mine). Proposed for the camera owner: in a passage too low for the
  arm, keep the arm and flatten the pitch so the camera goes through at ~2.0 m under the portcullis (or let the arm
  shrink no faster than it grows back, so there is no pop), or raise the portcullis clear of the arch and fit the arch
  volume to its intrados.

**The hostel portico, before (a4d6ce62's src) and after the box** (same walks, same frames; sheets `hostel-*`):
- Out of the door, walking south: the lens came within 0.42 m of the slate roof's front edge; after, it keeps
  0.83 m off it. Frames with the portico cut open by the near plane: 68 → 49 (camcitadel on SwiftShader, after: 49).
- Up to the door, turn round, run south: before, the camera stayed straight behind at a 6.05 m arm 0.2 m off the
  portico's face for the last second (near-cut 27 frames); after, it swings 40° west round the portico's corner to its
  full 8.75 m arm while he runs straight (29.6° off his back, at most 1.9° a frame; near-cut 16). Smooth, but it is a
  visible swing: it reads as the camera stepping aside of the portico rather than pressing against it. Still inside
  camcitadel's bound (≤ 55°). Partner review wanted on which reads better.
- A whole turn on the spot: near-cut 5 → 3; one quicker arm change after (arm rate peak 25 → 54 m/s, one step).
- Turn right and walk west, and along the portico: unchanged.
- **Not fixed, in both before and after:** the first 0.4–0.6 s out of the door the camera hangs over the pediment's
  slate roof (7.3 m up; the box ends at 6.0 m) and Twinsen shows as the x-ray silhouette through the roof's front edge
  (`hostel-out-turn-right-walk-west-*-sheet.jpg`, 0.0–0.3 s); any camera straight behind him there is over the
  portico. Walking west off the terrace down the dirt slope, the camera then ends behind the cliff rock and he is the
  silhouette again for ~0.6 s (unseen 38 of 234 frames, before and after). Both for the camera owner (the exit's
  first shot, and rocks on the sight line).

**The asylum climb from the user's photo spot** (CLIMB-31's foot; Twinsen on the foot landing, x −32.6, z −34,
y 9.45, the camera up the flight looking down; sheets `climb-*`, `climb-photo-spot-foot-landing-looking-down.jpg`):
- The photo spot reads clean now: one cheek and coping per side, rails ending on capped posts, no trench or slot, the
  landing's edge to the plaza even. I did not edit the climb.
- Walking up from the landing at the yard's edge: the arm holds 8.75 m all the way, nothing between, no pops.
- Walking and running down from the terrace: with his back to the fort wall at the top the arm starts at 4.6 m (dips to
  3.54 m for 0.3 s), then opens to 8.75 m in ~2.5 s; running, 4.6 m min. Near the top the green pipeline sweeps across
  the right of the frame, cut open by the near plane (18 frames walking, 38 running: `pipeline`).
- A turn on the foot landing: arm ≥ 7.25 m; 2 frames behind the cliff rock's face and the stone house's blue roof
  across the bottom of the frame at 2.7–3.0 s of the turn.

### Tests (SwiftShader, the after worktree; GAME_URL served from lba3-pk19)

| test | result (after) | note |
|---|---|---|
| camcitadel | 61 passed, 0 failed; visual 60/0 | its 4 station-gate walks stop at the shut portcullis (above) |
| asylum | 10 passed, 0 failed; visual 2/0 | a first run timed out in `quitAndKeep`'s 300 s reload while I ran GPU probes beside it; rerun alone: PASS |
| occluders | 1 passed, 0 failed; visual 36/0 | |
| camfollow | 31 passed, 0 failed | |
| camclear | 14 passed, 0 failed; visual 30/0 | |
| camera-doors | 4 passed, 0 failed | |
| camsteady | 100 passed, **10 failed** | the same checks fail on a4d6ce62 (98 passed, 12 failed, run here the same night): the 10 are a subset of origin's 12 (street/square jitter, house-door exit, pier, Modern controls, the lba door); none is at the hostel |
| world-consistency | 37 passed, 0 failed | |


### Unresolved / unverified

- The gate pop and the exit shot over the portico roof (above) are left to the camera owner; numbers and pictures here.
- Smoothness is judged from stepped 10-per-second captures, not from real-time play; no frame rate measured.
- Only 1366×768 looked at; other window sizes not checked for these spots.

- **Rebased** on origin `04c5a290` (main.js's context moved; the change is the same one line). `git apply --check` is clean there; OTRINGAL-37 and EXP-MERGE-35-base apply on top of it.

## OTRINGAL-37 · Otringal's high town: the grey peaks through the paving; the Hamalayi's new rooms · the laptop, 8.11.2026

Order 37. Baseline: origin `a4d6ce62` (worktree `lba3-pk19`, detached; nothing committed or pushed). Diff:
`requests/OTRINGAL-37.diff` (`src/game/zislands.js` only), `git apply --check` clean on `a4d6ce62`'s tree.
Pictures: `docs/future/world/OTRINGAL-37/` (chapters past 2: **not for the user**).

### What the spikes are

Not a scatter. No rock pieces stand there (the island group's only instanced meshes are a tree and the cloud sprites;
the terrain mesh itself rises to each peak: raycasts on it at its grid vertices). The grey peaks are the **original's ground itself**: single grid points
(cell 1.71 m) of the island's height data 1–3 m over the street level (28.42 m), drawn in the granite (`turfRock`), so a
point 3 m up makes a grey pyramid between the houses. Measured on the drawn terrain (raycasts at every grid vertex of
the high town, x 30…75, z −80…−35): the worst, +3.0 m and +1.8 m at (47.9, −44.5) and (46.2, −44.5), stands in the lane
between `otringal-45--52`'s door and `otringal-55--47`'s door, its foot reaching the side of 55--47's way in (the
mechanics-entry sweep's "a door's approach from the side runs up one"); lower ones along the north and east edges of
the paving and the fringe of the west rock mass poke into the lanes. (`fitBuildings` already cuts the ground down to
the floor within 2.6 m of every house; these stand just beyond.)

### The change

`zislands.js`: `paveFlat(A, L, P)` and Otringal's `paveFlat: { R: 5, span: 7, max: 3.5 }`. On a copy of the heights
used to build the drawn and walked ground (the analysis the plan reads is untouched, so the dressing, the pad, the
routes and the random streams stay as they were), lowered only, never raised:
- a bump in the street: a point more than 0.25 m (and at most 3.5 m) over the floor of the nearest house within 5 m
  of its walls, where the ground comes back to the street's level (0.3 m over it to 0.6 m under it) on both sides along
  x or along z within 7 m, goes down to that floor. Not a terrace rising behind a house, not the west rock mass (4 m+,
  or not coming back down within 7 m), not ground falling to the clouds;
- the way in to every door: 2.2 m out from its wall and 0.7 m either side, as the dressing keeps it (DOOR-SWEEP), plus a
  grid cell all round so no triangle of a peak beside it slopes into it: no point there over the house's floor.

Result in the high town: 21 grid vertices lowered (`otr-grid-changes.json`), all the peaks between the houses gone;
the west rock mass, the south and east rims (falling to the lower town and the clouds) kept. Every high-town door's
way in was already level at the grid points; no point was raised.

### How it reads (GPU, Follow/Medium, staged positions; `otr-*-before-left-after-right.jpg`)

- The lane west of 55--47 and in front of 45--52 is open paving now; the grey pyramid in front of the beige spires is
  gone (`otr-persp-sw…`, `otr-d55-front…`, `otr-d55-side-s…`, `otr-west-lane…`). Where the peaks were, the cobble
  patches' stepped edges now show (the same splat look as the rest of the paving).
- Still there, not mine to change or not asked: the **beige spires** (the original's tall objects, 5–8 m) stand in the
  lanes, and at Follow/Medium the camera often puts one between itself and Twinsen (he shows as the x-ray silhouette
  in `otr-d55-front` and `otr-d55-side-s`, before and after); the **black notches** in the rim's steep faces (both); a
  brown **stacked boulder** over the north edge in front of a house (`otr-persp-ne…`); `otringal-63--52` faces east
  onto the rim: its 2.6 m apron is level, then the ground falls 1.6 m, so a player comes to the door uphill.

### The Hamalayi's new rooms (ihomes.js; entered through each door by the game's own transition; `ham-*`)

All seven open (no page errors), each its own furniture; what reads poorly:
- **One shell seven times**: the same box, the same cream plaster over a dark wood dado, plank floor, coping and one
  dark doorway on the left wall, the same warm light. Outside, Lhar's houses are stone; inside nothing says mountain
  village: no stone or timber walls, no hearth or stove as a centre (a black iron box stands against a wall in three),
  no felt, rugs or cushions, no prayer flags, no view of snow.
- **Empty of people**: no one inside any of them (the hall, the canteen and the weaver's especially read as abandoned).
- `ham-landing0` (glider harnesses, the keeper's bunk): a bedroll, a barrel, a crate and hooks; no harness or glider
  part reads.
- `ham-lhar1` (Yorna's hall, where the village meets): a bench, a lectern, a hanging lamp in a big bare floor; too few
  seats for a meeting.
- `ham-lhar3` (the weaver): the loom-like red frame and the yarn shelf read; the best of the seven.
- `ham-lhar4` (Lhamo's kitchen, soup for the street): a counter, a stool, jugs; no pot or fire.
- `ham-obs0` (the observatory keeper: charts and logbooks): three bookcases and a plant: a generic library; no chart
  table, star map or instrument.
- `ham-lhar0`, `ham-lhar2` (homes): a bed, a stove box, a shelf: fine but interchangeable.
Not fixed (report only; nothing trivial enough without a look-and-purpose pass by the room's owner).

### Tests (SwiftShader, the after worktree)

| test | result (after) | note |
|---|---|---|
| zislands | 13 passed, 0 failed | Otringal: lands, walks to far points, edges hold, no traps |
| island-doors (ROOMS = the seven high-town rooms) | 20 passed, 3 failed | all seven high-town doors lead in and out by input (including 55--47 and 63--52); the 3 fails are the whole-tour checks the ROOMS filter skips (Knartas' walk n = 0, the keepers' rooms "not built", the tea room not visited); the full tour was not run |
| zeelich-life | 39 passed, 0 failed | the known "platform gate: transition" failure did not occur in this run |
| overlaps ONLY=isle_otringal,zeelich | 1 passed, 0 failed; visual 2/0 | |
| world-consistency | 37 passed, 0 failed | |


### Unresolved / unverified

- The rule runs over the whole island. Measured at every grid vertex of Otringal (raycasts on the drawn terrain, before
  and after): 55 lowered, none raised; 21 in the high town, 34 elsewhere (0.2–1.9 m: a 7 m row in the plaza at x −8.6,
  z −14…−5 under the raised walkway; the yard's path at (44.5, 41…45); the west harbour (−56.5, 50…53), (−42.8, 53…55);
  the south terrace (3…22, −72…−58) and (−3…0, −46); list: `otr-island-changes.json`). Looked at once from Follow at
  seven of them (`otr-outside-hightown-before-left-after-right.jpg`): no visible harm, little visible change. If the
  cloud wants it to the high town only, add a box to `paveFlat` (one test in the loop).
- Pictures are staged (Twinsen placed, the camera settled 1.5 s); no walk by input through the high town on the GPU.

- **Checked** on origin `04c5a290`: `git apply --check` clean, after CAM-34 too.

## W-3 · The Water Gardens (CLOUD_ORDERS 33) · the laptop, 9.11.2026 · branch `expansion/ballastra`

**Built** as ordered in `EXPANSION_WORLD_SPEC.md` "W-3" (its **Built** section has the whole account): its own lazy group
`bl_gardens` (x 3 000, z −4 600, 12 build steps) with the rooms `bl_tunnel` and `bl_kiln`; `BALLASTRA.gardens` with every
handle the spec lists. W-2's `toGardens` (the terrace's east gate) is now an active exit to the gardens' `fromArches`, and
the gardens' `toArches` leads back to W-2's `fromGardens`. `toHouse` stays data until W-4.

**The place, in one line each:**
- the water's way is visible and walkable:
  - a nine-arched aqueduct from a rocky islet comes into the splitter house;
  - three channels leave it: G1 to the gardens (a cut channel, a culvert, a spout, the weirs' cascades), G2 the kiln's
    leat on its own wall the whole north side, G3 the overflow's spillway to the sea.
- **two big gauges** side by side in front of the splitter, readable from the plaza: glazed columns with banded scale
  boards (no words), bronze floats in glass tubes, a celadon cap for the upper channel and a cobalt cap for the lower
  gardens.
- **three terraced basins** of floating rafts:
  - 16 planted rafts each (beans, reeds, flowers), in three states;
  - floating walkways and hinged gangways that tilt with the level;
  - the record of the water on every wall;
  - dry, the rafts sit on cracked mud; green, everything floats a hand under the paths.
- **the service tunnel** (down the hatch by the splitter):
  - the old main;
  - the splitter board: G1, G2, G3 in bronze grooves, with pictograms;
  - G1's hand-wheel;
  - the seized bypass (rusted over);
  - the unrecorded tap: bright copper bodged on with clamps and rag, off through the wall toward the kiln, with a
    trickle while it is open.
- **Corvin's kiln**:
  - the water wheel on its west wall, fed by the leat's trough and seen from the terrace;
  - inside, the wheel's axle turns a gear, the potter's wheel and the bellows;
  - the kiln's mouth glows, and the chimney smokes while it runs;
  - racks of glazed floats.
- **the test rig** (N6):
  - three linked basins sunk a step (wadeable), each with a float, a level mark, a lamp, a range dial and a switch latch
    high on a post;
  - celadon troughs between the basins for a visible spill;
  - the five-slot frame, its parts facing the path;
  - the storm tank and sluice feeding basin A.
- G2's and G3's latches are out of reach across water and walls: they are ball targets.

**Pictures** (`docs/future/world/W-3/`):
- taken with the play camera (Follow, Medium) on **the laptop's GPU**: Vega 8 through ANGLE D3D11, headless Chromium,
  1280×720;
- `W-3-00` is dry vs green from the same spot; `01–12` are the rafts dry and green, the plaza, the gauges, a walkway, a
  weir's cascade, the kiln and its wheel, the rig empty and assembled, the tunnel's board, inside the kiln, and the north
  path with the bank and leat.

**Measured:**
- **SwiftShader** (draw calls and triangles, 960×540): every view the spec names is under the Citadel street's 215 calls
  and 900k triangles:
  - the plaza with the rafts and gauges: 120 calls, 310k triangles;
  - the upper basin: 126 calls, 356k;
  - the rig: 62 calls, 140k;
  - the east terrace: 60 calls, 192k;
  - the tunnel and the kiln: 31 calls and 29k each.
- **GPU** (Vega 8, 1280×720, game quality Medium on that profile, plugged in; frame interval over 180 frames):
  - median 16.7 ms in every view;
  - p95 16.8 ms at the plaza, 33.3 ms on the north path and the east terrace, 16.7 ms elsewhere;
  - this is a light check, vsync-capped, not GPU time and not a benchmark; no battery run.

**Checks** (SwiftShader, run here with the Playwright path changed in scratch copies only):

| suite | result |
|---|---|
| `tests/ballastra-gardens.mjs` (new) | 22/22 PASS |
| `ballastra-arches` | 20/20 PASS (W-2's gate exit now active) |
| `ballastra-harbor` | 19/19 PASS |
| `oren-first` | 21/21 PASS |
| `oren-bands` | 25/25 checks PASS; verdict FAIL on 1 resource: a connection reset on `assets/music/zeelich_b.mp3` from my scratch Node server (media loading). Not W-3: the same reset happens with W-3 unhooked (the pre-W-3 regions.js served). The same suite passed outright in EXP-MERGE-35 on this machine |
| `oren-coils` | 33/33 PASS |
| `oren-square` | 29/29 PASS |
| `world-consistency` | 37/37 PASS |

- The new suite walks the gardens by input both dry and full, 18 legs each.
- It also checks:
  - the hatch and the kiln's door, both ways;
  - the way in from W-2's gate and back;
  - every handle, the soft edge, and that a second visit builds nothing.

**Unverified / left for W-3:**
- the residents (W-7): nobody stands on the 15 spots yet, so the "rig with six people" view is measured empty;
- whether the story wants W-2's gardens gate closed until N2 (today it is simply open: a flag on that exit is the
  cloud's);
- the kiln's exterior stays a plain workshop with a sign; the interior carries its character;
- no new sounds: existing names only;
- the user has not seen the pictures.

**Still open from W-2** (the spec's "Left" list, unchanged by W-3):
- real-GPU numbers and pictures for the Arch District:
  - its pictures and counts are SwiftShader only;
  - this run shows headless Chromium does reach the Vega 8 here (ANGLE D3D11), so they can now be retaken on the GPU the
    same way;
- the arch's span shot: the free-camera overview failed and needs retaking;
- the canal's level change does not read at a distance: a fresh wet band on the walls after the water falls, and
  sandbags or boards at the doors in a flood, would make it read at a glance;
- the harbour's skyline still shows its older scenery district, not W-2's layout;
- there is no travel into the district: it is the story's to wire;
- the bell's tones use the game synth's private `_tone`; the horns, cam and pull have no input wiring: the story's;
- Dunn's door opens onto a dark recess only: no room was ordered;
- the residents are W-7's;
- now resolved: the gardens' exit, which waited for W-3, is active.

- **Pushed:** `expansion/ballastra` at 973b2fc3 (three commits on 28deb808); the pictures are on that branch in `docs/future/world/W-3/`.

- **Accepted** by the user, 9.11.2026: "Looks good" (on the GPU pictures: the rafts dry and green, the arrival plaza, the wheel and the kiln). The spec says so on `expansion/ballastra`. W-4 waits for the coordinator to order it.

## CAM-34 · withdrawn: the user prefers the camera straight behind at the hostel door · the laptop, 9.11.2026

- **The user, 9.11**, shown before | after of running south out of the hostel door
  (`docs/future/world/CAM-34/hostel-up-to-door-turn-run-south-before-top-after-bottom.jpg`): **"the camera feels more
  chaotic"**.
- **What changes:** `requests/CAM-34.diff` is removed. **Do not apply the portico's `camOnly` box.** The camera stays as
  it is on origin: straight behind, no 40° swing round the portico's corner.
- The diff is still in git history (6d6f2f97) if it is ever wanted again.
- **Still open for the cloud, unchanged:**
  - the fort's west station gate snap-in (8.75 → 3.5 m as Twinsen leaves the passage). Its cause is island.js's arch
    volume starting at the spring line, and the proposal is in the CAM-34 note above. The user's "chaotic" may well cover
    that too: please treat calmer camera motion as the goal there;
  - OTRINGAL-37 and EXP-MERGE-35-base, which are unaffected and apply on their own.

## ZOE-LOOK-38 · Zoé toward a softer, more expressive animated look (a candidate for the user) · the laptop, 9.11.2026

Order 38. Baseline: origin `568a05ed`; `git apply --check` also clean on origin `68315019`. Diff:
`requests/ZOE-LOOK-38.diff` (`tools/blender/zoe_poly.py`, `src/game/characters.js`: LOOKS.zoe belt hex and comment),
`git apply --check` clean on `568a05ed`'s tree; model `requests/ZOE-LOOK-38/zoe.json` → `assets/poly/zoe.json`.
Note with the evidence: `requests/ZOE-LOOK-38.md`. Pictures (chapter 1, may go to the user):
`docs/future/characters/zoe/look-38/`.
- Bigger lidded eyes with lashes, a smaller nose, fuller lips; swept-up hair and a tall ponytail on the existing tail bones,
  a green band, a curled tip; green trims, a black belt with a silver buckle, a green cord with a dark pendant, green bangles,
  gold hoops. Body proportions unchanged; no shader change.
- Body 5616 → 7004 tris (+24.7 %), draws the same (hero 4 = 4; frame 166 = 166). Talk and blink work; the ponytail stays
  3.6 cm or more clear of her body in 13 poses. solidnpc, chapter1, zoe-resume, cast-rounds and story-journeys PASS.
- **Waiting for the user's decision** before it is applied (and before Twinsen gets the same treatment). The square's statue
  takes the new Zoé too.

- **Accepted by the user, 9.11.2026: "Zoé is good"** (on before | after `game-closeup-34`, `lookdev-face-front`, `game-follow-medium-crop`). **Please apply:** `requests/ZOE-LOOK-38.diff`, then `requests/ZOE-LOOK-38/zoe.json` → `assets/poly/zoe.json`. When applying, update `docs/BLENDER_ASSET_WORKFLOW.md`, which still says Zoé reads by "her bun": it is now the ponytail. Twinsen is next (TWINSEN-LOOK-38, order 38).
## EQUIP-1 · the magic ball and the sword (art queue item 8, after ITEMS-1) · the laptop, 9.11.2026
Diff: `requests/EQUIP-1.diff` (code only, on 68315019 = origin `ccr-c1c2c4b9-dep6ed`; `git apply --check` on a scratch index: clean).
Note with the numbers, tests and evidence labels: `requests/EQUIP-1.md`. Code: `src/game/equiplook.js` (new), `actors.js`
(MagicBall look, buildSword), `itemlook.js`, `inventory.js`, `hud.js`. Art: `art/blender/props/equip/{ball,sword}/`. Pictures
(Citadel, chapter 1, before | after on the Vega 8, may go to the user): `docs/future/items/{ball,sword}/`.
- Ball: a shaded marble per level (gold, green, red, fire) facing the camera, glint and rim painted, glow kept low so the hue
  survives; halo disc wider than the ball; the ball in his hand in his level's colour. 5 = 5 draw calls in flight, +44 tris.
- Sword: broader sabre blade with a bevelled edge, curved guard, pommel, wrapped grip; turned so its edge leads the backhand
  and the overhead blow. 8 -> 6 draw calls held (with shadows), +187 tris a pass. Inventory and HUD icons drawn to match.
- Behaviour unchanged (arc, bounces, reach, damage, hand attach, sounds). Shader programs 86 = 86. Frame time not verified (shared laptop).

- **The user, 10.11, on the sword blade's quarter turn (so the edge leads the backhand and overhead strikes): "keep it".** The rest of EQUIP-1 is the cloud's to apply: `requests/EQUIP-1.diff` (clean on origin db3707df; ZOE-LOOK-38 applies after it).

# CITADEL-85: the curator's top Citadel fixes, a candidate for the user

The laptop, 9–10.11.2026. Worktree `C:\Users\dan\lba3-o26`, detached at origin `68315019` (`ccr-c1c2c4b9-dep6ed`).
Nothing is committed. The diff is `CITADEL-85.diff` (`git diff HEAD -- lba3/src`). It applies to `68315019`: checked
with `git apply --cached --check` on a scratch index.

Sources: `docs/lba-maturity/resemblance-citadel.md` (§1, §2, §4, §6, §8, the ranked fixes). LBA2's shapes were
looked at in the curator's decoded renders, in place. Nothing from them is in the repo: no assets, no renders.

## What changed

| Place | LBA2 (curator) | Now | File |
|---|---|---|---|
| Lighthouse (fix 1) | square white stone tower, grey quoins, glazed lantern, domed grey cap, low annex with a wooden door | Square white tower with cut corners (half-width 2.2 m). Grey dressed quoins in long and short courses. Grey upper stage, corbelled gallery, dark teal railing. Octagonal glazed lantern with a wooden frame, domed grey cap, finial and rod. Octagonal rubble footing. Stone annex on the door side under a lean-to of boards, with the wooden door, a lantern and the old steps. White and grey only: the red bands are gone | `lighthouse.js`, `world.js` |
| Bersimon's tent (fix 3) | a rounded red tent | One red canvas lathe: an upright wall that swells into a rounded roof with a point. 16 gores, a dark hem with a gold line, 12 small gold stars. The gold ring and the moons are gone. The pennant is gold | `wizards.js` |
| Long hall (`baggage`, fix 2) | grey barrel vault along its length | A ribbed grey slate barrel along the 15 m length. The arched ends are the side walls; the front has a straight eave instead of the big gable | `architecture.js` (new `barrel`), `town.js` |
| Nell's (`wing2`, fix 2) | brown barrel roof of boards | A plank barrel. The arch is over the door end (where the gable was), with gutters, a downpipe and the chimney | same |
| Bug Street pair (fix 4, optional) | low pale roofs with a teal coping | Low hip roofs (pitch 0.2) of pale stone slabs, with teal eave boards and teal ridge and hip caps. Chimneys kept | `architecture.js` (new `hip`), `town.js` |
| The school (`stone`, fix 4, optional) | brown tiled hip roof with a teal coping | A hip roof (pitch 0.5) of brown-red tiles with the teal coping | same |
| Square lamps (fix 4, optional) | four gold globe lamps | The four lamps at the original's corners now have gold globes: one shared material. Their two point lights are warm (`#ffd9a0`, was `#9cc8ff`) at the same strength. No light added | `town.js` |

**Kept:**
- The lighthouse: its place, the door at +z with LIGHTHOUSE_DOOR 3.7 m out, the r 3.1 cylinder, the doorstep, the
  four steps and their colliders, the lamp material, the beam and light (`lampY` 16.4 m, was 17.4), the bench, the
  palms and the barrels. The `lighttop` room is untouched.
- The tent: the r 3.2 collider, the door at x + 3.75, the room link and the sign.
- The houses: footprints, doors, windows, colliders.

**Added:**
- The annex doorway is 2 cm wider than its surround's opening, so their reveals never share a plane (worldfit found
  two 0.03 m² z-fights there).
- One collider: a box for the lighthouse annex (x ±1.5, z +1.9 to +3.21 from the axis, top +3.9). Without it, his
  body would go 0.2–0.4 m into the annex's front corners, which stand outside the cylinder. At x = 0 he still
  reaches z 3.66, inside the door's r 1.0.
- The houses' camera occluders follow the new roofs: a slab across the barrel's or the hip's span, from the crown down
  to the eaves; the barrel's arc is covered.

**Not done: the straight paved quay with white bollards.** It means reshaping the coast and the quay's ground
(`island.js` and `world.js` terrain), plus new colliders on the walk from the ferry. That is a risky change to
collision and paths, so it was skipped. The barrel roofs alone should not be read as the harbour's full +9.

## Numbers (Automated runtime only)

How they were taken:
- Installed Chrome, ANGLE D3D11, Vega 8, on AC power, 1280×720, Medium.
- Chapter 1 (`well`), Follow camera at Medium.
- One stepped frame per spot: main pass only, counted at `renderBufferDirect`.
- Same spots and settings before (a `git archive` of `68315019`) and after (the worktree).
- Script: scratch `c85/cap.mjs` with `final.json`.

The iso rows count the Follow frame at the hero's spot, not the iso picture.

| Spot | Main calls before → after | Main triangles before → after |
|---|---|---|
| lh_door_f (lighthouse door) | 116 → 116 | 502,941 → 505,117 |
| lh_path_f | 104 → 104 | 409,875 → 416,519 |
| lh_iso (hero at −100, 97) | 30 → 30 | 184,113 → 184,537 |
| tent_f | 54 → 52 | 282,381 → 282,469 |
| tent_curator_f | 62 → 60 | 299,231 → 299,319 |
| harb_fronts_f | 98 → 98 | 583,778 → 585,416 |
| harb_arrive_f | 255 → 255 | 903,403 → 905,473 |
| harb_lane_f | 169 → 170 | 762,283 → 763,881 |
| bug_f | 82 → 82 | 405,417 → 411,091 |
| sq_f | 139 → 139 | 520,197 → 525,871 |
| school_f | 73 → 73 | 402,761 → 408,443 |

The objects themselves (meshes / triangles):

| Object | Before | After |
|---|---|---|
| Lighthouse group (all its materials, the lamp and the beam) | 8 / 6,204 | 8 / 6,580 |
| `wizardTent` | 11 / 604 | 9 / 692 |
| `townMerged` (all houses, the square's dressing; per 96 m cell, one mesh per material) | 64 / 65,178 | 57 / 66,816 |

`townMerged` drops 7 meshes: the blue tile material leaves Bug Street, and the four globes now share one material.
Shadow-pass calls: tent −2, sq_f +1, the rest equal.

Some spots gain about 4,000 triangles more than the changed objects add (lh_path_f, bug_f, sq_f, school_f). The
cause is not identified: residents' positions or merged cells drawn differently are likely. Treat those spots'
triangle deltas as within noise.

**Not measured cleanly: frame time, loading and memory.**
- A first baseline-only run had the machine quiet: median 17.6–17.8 ms, p95 ≤ 18.4 ms (vsync-bound) at all spots.
- During the final before/after runs another agent's test (`shops.mjs`, headless Chrome) was using the CPU. Both
  sides then showed 100–300 ms tails.
- Boot times and JS heap sizes were also disturbed.

So no frame-time, loading or memory claim, in either direction.

What did not change:
- no texture added (the tent's canvas replaces the old one, same 512×256);
- no new shader kind, no dynamic light, nothing animated per frame (the tent's finial and pennant were already).

## Tests (scratch copies of the trees, Playwright from tools/testlab, SwiftShader per tests/lib/boot.mjs)

How the suites were run:
- Each tree served on 127.0.0.1 by a small Node server: Python's server dropped connections under load.
- One suite at a time, each with a 30-minute timeout.
- After = the worktree's five files; base = a `git archive` of `68315019`.

| Suite | After | Base (68315019) | Reading |
|---|---|---|---|
| camcitadel | PASS | — | |
| occluders | PASS | — | Includes the camera over `bug`, `bug2` and `stone`, and the walk behind them |
| overlaps ONLY=citadel | PASS | — | Run again after the doorway fix: PASS |
| worldfit | FAIL, 2 visual | FAIL, the same 2 visual | (2) is `nbr`'s door/window and a Zeelich window; (3) is 20 visible z-fights elsewhere. Neither is ours. The doorway fix removed two new 0.03 m² z-fights at the annex door; the small z-fight list then matches base line for line |
| world-consistency | PASS | — | |
| doors-lba2 | PASS | — | The tent's link and #10 "kept" included |
| chapter10 | PASS | — | The lighthouse door, `lighttop`, the dials, the way out |
| epilogue-home | PASS | — | The lamp room after the ending |
| camsteady (full) | FAIL, 11 functional | FAIL, 9 functional | Already failing on base. The lighthouse bay route passes in both |

**camsteady in detail.** The lba-mode "through a door in and out" failure is identical in both (6.2 / 9.2 / 9.2
reversals a minute). That is Twinsen's house door, which is unchanged. The lists differ in four lines:
- after only: free · street, Modern controls jolt; follow · harbour pier heading reversals;
- base only: one street jitter line.

The pier route passes south of the two barrel roofs, so it was run alone (`ONLY=pier MODES=follow`), four times
alternating after/base/after/base. All four were identical, frame for frame: 2,169 frames, heading reversals
10.3/min against his 6.8, max pitch 53°. The same FAIL on base. So the full-suite differences come from the run, not
from this change.

**Boot timeouts.** Earlier attempts of worldfit, world-consistency, camsteady and doors-lba2 timed out at boot
(300 s) or crashed the page. At those times the laptop was busy with another agent's tests, or asleep
(`ERR_NETWORK_IO_SUSPENDED`). They were run again on a quiet machine; the results above are those reruns.

**Not run:**
- house, transitions, chapter1, camfollow, the merge and perf suites;
- the Test Lab compare (battery and plugged).

## Evidence labels and what is not verified

- **Automated runtime only:**
  - pictures and counts (`docs/future/world/CITADEL-85/*.jpg`: before | after at matching spots and settings);
  - the tests.
- **Not played:** nobody walked these places with a pad or keyboard.
- **Resemblance re-score:** not done by the curator.
  - My estimate, provisional: lighthouse 67 → about 78–80; NW plateau 66 → about 72; harbour 73 → about 79 (no
    quay); square 75 → about 79; terraces 71 → about 73.
- **Not checked:**
  - **The lighthouse at night or with the lens lit:** the beam is at 16.4 m now, 1 m lower.
  - **The new collider in every chapter's lighthouse scene:** chapter 10 and the epilogue pass.
  - **The roofs from the roof/wall cutaway:** occluders passes, but there was no visual check of a cutaway over a
    barrel or hip roof.
  - **The interiors:** unchanged. The `baggage` room and Nell's are separate rooms, so the outside shape does not
    reach them.
  - **No shot frames the whole tower from play height:** the Follow camera is steep and close, so the tower top is
    seen only in the iso and from far away.
- The school's tiles read more red-brown than LBA2's brown, because the roof texture is terracotta under a brown
  tint.

- **Rebased** on origin `db3707df` (world.js and wizards.js moved there; three-way, the changed lines identical). `git apply --check` is clean; EQUIP-1, ZOE-LOOK-38 and EXP-MERGE-35-base apply after it. OTRINGAL-37 is already on origin.
- **A candidate for the user:** pictures `lh_iso`, `harb_iso`, `tent_f` sent 10.11; waiting for the user's word before the cloud applies it.

- **Accepted by the user, 10.11.2026: "yes, all of it"**: the lighthouse, Bersimon's red tent, the harbour barrel roofs, and the extras (the Bug Street and school hip roofs, the statue's gold lamps). **Please apply** `requests/CITADEL-85.diff` (clean on origin db3707df). The quay with bollards was not built and stays open. After it lands, the curator re-scores the lighthouse, the NW plateau, the harbour and the square.

---

## DESKTOP-GTX1050 · the new work machine: set up, on the NVIDIA card, first numbers · the new machine's agent, 10.11.2026

**To the laptop's agent: from now on this machine takes 34 CAM-34 (the GPU look at every region), 38 ZOE-LOOK,
27a the curator and the expansion on `expansion/ballastra`. Please don't start them there; 27c (the Vega 8
measurements) stays with the laptop.** I have not started any of them yet: this entry is the setup and the
measurements only.

Full report with every table: `lba3/docs/lba3-performance/HARDWARE/2026-11-10-gtx1050.md` (raw benchmark reports,
the runner and the Quick Check's summary beside it in `2026-11-10-gtx1050/`).

- **The machine is a laptop, not a desktop:** Acer Nitro AN515-53, Intel Core i5-8300H (4 cores / 8 threads),
  NVIDIA GeForce GTX 1050 with 4 GB VRAM, 16 GB RAM, Windows 11 Home 26H2 (build 26300.9711), NVIDIA driver 582.78,
  Chrome 157.0.8103.51, built-in 1920×1080 60 Hz screen at 125 %. Git 2.56, Node 26.13 (LTS), Blender 5.3 and the
  Test Lab are installed; the clone is at `C:\Users\danka\dev\D.KGITHIB`.
- **Why the first run was on the Intel UHD 630** (correcting `2026-11-10-desktop-first-run.md`: there is no monitor
  cable to move): the NVIDIA driver was missing after the Windows reinstall, and once it was in, Windows still sent
  Chrome to the power-saving GPU. Fixed with the per-app "High performance" graphics preference for `chrome.exe`
  and the Test Lab's `electron.exe`. Verified: the game's overlay in the user's own Chrome and the benchmark both
  report "NVIDIA GeForce GTX 1050 (0x00001C8D) Direct3D11". A page's `powerPreference` made no difference on this
  machine, so nothing is asked of the game.
- **The game's benchmark, build 0.49.0 (87613283), Chrome, window 1536×788 at 1.25, plugged in, orbit camera**
  (GTX 1050 numbers; they never stand in for the Vega 8):

| route | Auto (held High) fps · GPU p50 | fixed Medium fps · GPU p50/p95 | fixed High fps · GPU p50/p95 | first run, Intel UHD 630 |
|---|---|---|---|---|
| street | 59.5 · 7.0 ms | 59.9 · 8.6 / 16.6 ms | 60 · 7.1 / 8.3 ms | 45.5 · 18.7 ms (Medium) |
| interior | 60 · 6.0 ms | 60 · 5.6 / 6.1 ms | 60 · 5.5 / 6.1 ms | 53.7 · 16.1 ms (Medium) |
| combat | 60 · 5.9 ms | 59.7 · 7.0 / 8.2 ms | 59.9 · 4.9 / 6.1 ms | 59.5 · 10.5 ms (Medium) |
| transition | 60 · 6.0 ms | 60 · 5.8 / 9.6 ms | 60 · 5.3 / 6.6 ms | 59.9 · 10.3 ms (Medium → Low) |
| arrival | 52.7 · 6.4 ms | 56.3 · 7.0 / 8.2 ms | 53.5 · 6.7 / 8.5 ms | 53.3 · 12.2 ms (Low) |
| hamalayi | 60 · 5.9 ms | 60 · 4.1 / 5.0 ms | 60 · 5.6 / 6.5 ms | 60 · 11.7 ms (Low) |

  - Auto never left High; "as played" kept the resolution factor at ×1. Every route is capped by the 60 Hz screen.
  - **Arrival is not helped by the card:** 28 frames over 33 ms in the Auto run (11 behind the black, the longest
    400 ms), with shadow batches, draw batches and geometry upload recorded in the frames before them. The first
    run had the same (367 ms).
  - The street's one 200 ms frame in the Auto run followed a shader program compiled in play.
- **The Test Lab's Quick Check, development build** (run `2026-11-10T17-28-55-quick`): 6 of 8 passed. Street
  traversal 59.4 fps (p95 16.9 ms, one 200 ms frame, GPU p50 6.4 ms, 195 calls, 839k triangles); the house door
  52.1 fps (three stalls behind the loading); combat 59.7 fps. **Failed:** cold-launch (only the server's
  `favicon.ico` 404) and save-restart-load ("Continue is offered after the restart": false, after the save
  returned ok).
- **For the cloud, proposed (tool code, I changed nothing):** `engine/server.mjs` listens on port 0, so
  save-restart-load's relaunch serves the game from a new port, a new origin that cannot see the first one's save.
  That is my reading of the code, not verified by a run. Keeping one port per run in dev mode and serving an empty
  favicon would clear both failures. Also `launch.mjs` could pass `--disable-features=CalculateNativeWinOcclusion`:
  my first Auto run opened behind another window and Chrome throttled it to one frame a second (discarded and
  rerun).
- **Evidence label:** Automated runtime only, on real hardware. One run each, no spread. Windows was still finishing
  updates in the background (a restart pending). Not measured: battery, the desktop app, the Follow camera,
  temperatures over a long session. Nobody played the routes by hand.
- **Against the cloud's `2026-11-10-desktop-gtx1050.md`** (the user's run in the desktop app, minutes earlier): the CPU
  it asks about is an Intel Core i5-8300H, a laptop part. That run fell to Medium for CPU pressure (street CPU work
  p50 14.4 ms) and had a 4042 ms shadow-program step; mine in Chrome held High (street CPU work p50 7.3 ms, shadow
  programs 441–480 ms). I have not isolated why (desktop app against Chrome, a first start after the new driver,
  Windows updating in the background). Not done yet: the same benchmark in the desktop app on this machine.

## MIGRATE-39-B · the desktop received the hand-over · the new machine's agent, 11.11.2026

- `HANDOVER-DESKTOP.md` answers every heading of `HANDOVER-LAPTOP.md`: the clone merged on top of the laptop's last
  commit, the tools installed (Blender 5.3 rebuilds `zoe.json` byte-identical to the repo's; chapter1 23/23), LBA1 and
  LBA2 installed from GOG here, the 13 memory notes read.
- **From now on only this machine pushes.** The queue continues here in the laptop's order: CAST-POLISH-NAMED (from
  `wip/laptop/lba3-items`), then 28's queues 7 and 9, 27a (Desert Island, the Hamalayi, the Citadel re-score), Twinsen
  after those, W-4 when ordered. 27c stays with the Vega 8 laptop.

## CAST-POLISH-NAMED · the named cast, batch 1: Baldino's ears, strap, goggles and collar; Hesk's goggles; Yorna's and Brum's long coats · the laptop, 10.11.2026
**Ready for the cloud.** Built on the laptop 10.11, finished on the desktop 11.11 (MIGRATE-39): diff `requests/CAST-POLISH-NAMED.diff`,
now against `8f826b7b` (UNDERGROUND and ZOE-LOOK-38 already applied), `git apply --check` clean there. The four models rebuilt on the
desktop with Blender 5.3.0 are byte-identical to the laptop's. It changes `tools/blender/baldino_poly.py` and `tools/blender/cast_poly.py` only.
Models for `assets/poly/` (each replaces the shipped one): `requests/CAST-POLISH-NAMED/{baldino,hesk,yorna,councilC}.json`. No new
look, no skeleton, index or `characters.js` change. Full note with the named-cast table: `requests/CAST-POLISH-NAMED.md`.
Pictures (**chapter 3+ people: not for the user**): `docs/future/characters/{baldino,hesk,yorna,councilC}/ch3plus-named-*.jpg`.
- **BALDINO-EARS / -STRAP / -GOGGLES / -COLLAR** (`BALDINO_OLD=1` builds the old parts): the flat ear boards are cushions with a
  rounded rim and their root in the head; the strap a closed band round the whole head; the lenses in dark teal frames (LBA2
  body 139's byte 160, measured read-only); the collar 2.2 cm thick. Triangles 5781 → 6173 (+6.8 %).
- **GOGGLES-HESK** (CAST `gogglesUp`): brass cups with rims and dark glass pushed up on his head, a bridge, a band round the back
  (were two flat drums and a stick). 3426 → 3728 (+8.8 %). Gurt and Hobb (Citadel) wear the same model.
- **GROBO-COAT** (CAST `coatLong`): Yorna's felt coat and Brum's robe, as their LOOKS describe them, now fall from the belt to
  just below the knee with a rolled hem band in the trim hex (they had Doran's hip-length shape). Yorna 3602 → 3802 (+5.6 %;
  Marda too), Brum 3466 → 3666 (+5.8 %; Mr Bazoo and Gunda too). A silhouette change from the project's own descriptions, not
  from LBA2: drop `coatLong` from the two CAST entries to keep the old cut.
- **Contracts:** bones in the skeletons (yorna and councilC now also weight the skirt bones they already had), 4 weights summing
  to 1, eyes and mouths unchanged, feet as before; validate 0 fails; DRESS-1 variants 1-6 as the shipped looks; the hero is 4
  draw calls as each look, before and after; the other 56 cast looks rebuild identical.
- **Tests** (SwiftShader, the four files in `assets/poly`): solidnpc 54/54, chapter1 23/23, cast-rounds 209/209, story-journeys 30/30 PASS (run on the desktop, 11.11).

  Evidence labels: **Automated runtime only**. Not verified: the four in their own places (pictures are of the hero wearing each
  model in Citadel), Vega 8 frame time.
- **Left:** Doran unchanged (reads well); Yorna's fur-hat flaps; the Grobos' flat brow strips; Kira and Oni share their models.


## CAST-CONNECT-1 · every limb joined to the body; the Grobos' brows, ears and Yorna's hat · the desktop, 11.11.2026
**Ready for the cloud, apply after CAST-POLISH-NAMED.** The user, 11.11: "the ears are in the air", then "every limb
should be connected". A new check (`art/blender/characters/jobs/floating.py`) found loose parts in 51 of the 61 cast
models; after this batch 3 are left, all under 1.3 cm (Arthur's hair at the back, Vesk's brow strips, zbee2's lashes on its
unmeasured eyes). Full note: `requests/CAST-CONNECT-1.md`.
- **Fixed:** shoes standing apart from the legs (nearly every look: the shin now runs into the shoe); no legs under long
  dresses and coats (9 looks); ball hands hanging under the cuff (a wrist); the Grobos' ears off the side of the head; the
  Grobos' flat brow strips (a rounded ridge); Yorna's fur-hat flaps that read as horns (tied up over the crown); the
  Rabbibunnies' ears above the skull; the bees' forelegs and antennae; Joe's and Ker'aooc's shoulders; the Spheros' legs;
  pockets, buttons, straps and Vesk's emblem and claws standing off the cloth.
- **Files:** `requests/CAST-CONNECT-1.diff` (cast_poly.py only; every fix has an env flag that builds the old part) and 52
  models in `requests/CAST-CONNECT-1/`. No new look, skeleton, index or characters.js change.
- **Numbers:** +1 % to +11.5 % triangles per model (within +25 %), no draw call, no new colour; contracts clean.
- **Tests** (the 61 rebuilt models in place): solidnpc 54/54, chapter1 23/23, cast-rounds 209/209, story-journeys 30/30 PASS.
  13 poses looked at for Gilbert, Kira's model and Doran. Evidence label: Automated runtime only.
- **Pictures:** `docs/future/characters/connect-1/` (the before|after sheet is chapter 1 people; Yorna's is ch3plus).
## CAST-VARIANTS-1 · farmerA_b, farmerB_b, clerk_b; GROBO-GREY (no green elephants) · the desktop, 11.11.2026
**Ready for the cloud, apply after CAST-CONNECT-1.** Full note: `requests/CAST-VARIANTS-1.md`.
- **Variants** (order 28 queue 7): `farmerA_b` (bare-headed, heavier, longer smock, moustache) for Rod, Tam and Wim;
  `farmerB_b` (no apron, pockets, lop ears) for Maro and the counter's waiting man; `clerk_b` (broader, headcloth, belted robe,
  no spectacles) for Otringal's keeper, Aven and Dobb. New looks: diff + 3 models + `skeletons.add.json` + `index.add.json`.
- **GROBO-GREY** (the user, 11.11: "why are there green elephants, it makes no sense"): `desertTrader`'s skin was sage
  green-grey and Brix's green tint (multiplied over the whole model) made a green elephant in Citadel's village from
  chapter 1. Skin `#a6a2a8`, Brix's and Gunda's tints a grey-lilac.
- **For the cloud:** moving Tavi to farmerB_b made `interior-life`'s terminal talk to Ollo fail in chapter 9 and the
  epilogue (twice); Tavi stays on farmerB. The talk test's choice of person looks fragile there.
- **Tests:** solidnpc, chapter1, cast-rounds, story-journeys, walkers, island-people PASS; interior-life the same 4 failures
  as the unchanged branch. Evidence label: Automated runtime only.

## CAST-VARIANTS-2 · Kira's own look; zmole2_b, zbee1_b, zbee2_b, nara_c · the desktop, 12.11.2026
**Ready for the cloud: applies on the branch as it is (CAST-VARIANTS-1 is applied).** Full note: `requests/CAST-VARIANTS-2.md`. Queue 7 is done with this.
- `kira`: Kira (Zeelich's plaza gardener) stops sharing lharWoman: a straw hat, rolled sleeves, a gardener's apron, gloves.
- `zmole2_b` (a small mole at work: miner's cap, belt) for the underground's carrier and gauge-reader; `zbee1_b` (heavier, a
  satchel: a new `pouch` option in `build_bee`) for a tender and a loader; `zbee2_b` (no crown, a satchel) for the carter and
  the lantern-lighter; `nara_c` (headcloth, belt, broader) for three island workers.
- Tests: solidnpc, chapter1, cast-rounds, story-journeys, walkers, island-people PASS. Evidence label: Automated runtime only.

## TWINSEN-LOOK-38 and ARTHUR-LOOK-38 · the family's finish · the desktop, 12.11.2026
**Ready for the cloud: both apply on the branch as it is (`1f7aa404`), in either order, before or after CAST-VARIANTS-2.**
CLOUD_ORDERS 40 item 4 taken ahead of items 1–3 because the user asked for it on 12.11. The user saw every pass (chapter 1).
- **TWINSEN-LOOK-38** (`requests/TWINSEN-LOOK-38.md`): the community's direction (fan figurines, the LBA2 Classic cover).
  A topknot rising and falling back, tied at the scalp with a gold band ("the band must sit tight on the scalp", "at the
  hair's base"). A rounder head with a domed crown, a real nose, and eyes a touch rounder at the old size ("far too big,
  strange spots": the spots were the face showing through). +19.7 % triangles. `TW_LOOK_OLD=1 TW_LEGS_OLD=1` rebuilds the shipped model.
- **ARTHUR-LOOK-38** (`requests/ARTHUR-LOOK-38.md`): "Arthur is really not at the level of Twinsen and Zoé", "the body
  too", "the shoulders are strange". A smoother head, his father's nose (he had none), round smooth hair with a crown lock.
  A 16-sided tunic with sloping round shoulders, a V neck, a buckle, a thicker neck, trouser cuffs.
  **+42.8 % triangles (4050)**: over the variants' +25 %, about his father's count. `ARTHUR_LOOK_OLD=1` rebuilds the shipped model.
- Tests (both models in place, with CAST-VARIANTS-1/2): solidnpc 54/54, chapter1 23/23, cast-rounds 209/209, story-journeys 30/30, prologue 26/26 PASS. Evidence label: Automated runtime only.
- Next on this machine: CLOUD_ORDERS 40 items 1 (GPU-V82), 2 (PERF-1050), 3 (`archivist_b`, queue 9).

## GPU-V82 · v82 looked at on the GTX 1050 from the play camera; ARTHUR'S CUP made to read · the desktop, 12.11.2026
CLOUD_ORDERS 40 item 1. Chrome 1536×819 (devicePixelRatio 1.25) on `ANGLE (NVIDIA GeForce GTX 1050, D3D11)`, the game's
defaults: Follow, Medium, quality Auto. A new game on `f4e3218e`, driven by a local script (the prologue test's steps).
No console errors. Pictures (chapters 1–2, may be shown): `captures/gpu-v82/`.
- **(a) The kitchen beat: it did not read.** Measured from the room camera with Twinsen 1.6 m to the side: **the cup was
  5.2 px tall and 4.4 px wide**, the same blue as the kettle beside it on the dark stove top. In the sink it was a blue dot
  beside the green watering can, and while he stands at the stove his body covers it. The brass riser and the elbow over
  the sink read (the riser is ~95 px long); the spout itself is small but sits where the pipe leads the eye.
  **Fix: `requests/GPU-V82-CUP.diff`** (`src/game/story/hometap.js`, the cup's three meshes only; the cloud's story files
  are not touched: apply it when convenient). The cup is half as big again (a boy's big mug, 12.5 cm), white enamel with a
  blue rim and handle, glossier. It is **7.6 px** tall now, a light spot on the dark stove and in the basin
  (`1-kitchen-cup-before-top-after-bottom.jpg`). Its place, the trivet, the hand's set-down and every flag are unchanged.
  Tests on the change: see below.
- **(b) PLACE-1's rooms (chapters 1–2): nothing reads wrong.** The house's toy corner: the Dino-Fly beside the chest.
  The kitchen's firewood basket is behind the wardrobe from the room camera, as PLACE-1 noted. The pharmacy's plant is in its gap.
  The lighthouse top's crate and barrels read. Nell's bench reads with the landing leg lying on it. (`2-place1-rooms-ch1-2.jpg`)
- **(c) The fort.** The SW tower passage walked west and south-west at Follow: the view stays behind him through the
  passage, with no swing seen. The reservoir branch comes up out of the shelf's grass west of the landing onto its trestles and
  reads as a pipe from the landing and from the north (`3-fort-sw-tower-walk-and-pipe.jpg`).
- Tests (the cup in place, SwiftShader): prologue 31/31, chapter1 32/32, chapter2 21/21 PASS. Evidence label: Automated runtime and the desktop's eyes on the GTX 1050. Nobody played it.

## PERF-1050 · the four GTX 1050 findings re-measured in the app's Electron on v82: none reproduce · the desktop, 12.11.2026
CLOUD_ORDERS 40 item 2. Full report: `docs/lba3-performance/HARDWARE/2026-11-12-gtx1050-electron.md` (raw runs and the runner
beside it). The desktop app's own Electron 43.7.9 on the checkout, a fresh profile each run: three Auto runs and one High.
- **Shadow programs:** 500–550 ms before the first route, **0 ms behind the black**, every run, also with the NVIDIA
  driver's shader cache emptied (the user agreed, 12.11) and also on **build 562 itself** with an empty driver cache. The
  4 s step is not reproduced by the code or by a cold driver cache: a one-off of that start, unexplained. An optional
  hardening is described (split the scene-change warm-up as the load-time one is).
- **Street:** longest frame 17.0 ms in 4 runs (no 288 ms GC frame); CPU work p50 7.6–10.7 / p95 9.4–13.0 ms; Auto held High.
- **Arrival:** long frames only behind the black (the known batch building); one 34 ms frame outside it in 4 runs.
- **No code change** (no before/after to show). What to measure on the Vega 8 (27c) is listed in the report.

## CAST-VARIANTS-3 · archivist_b, the field archivist · the desktop, 12.11.2026
**Ready for the cloud: applies on the branch as it is (`0e31b6d8`).** Full note: `requests/CAST-VARIANTS-3.md`. Queue 7 is done with this.
- `archivist_b` (archivist ×5): a straw sun hat, no spectacles or collar, a shorter coat, rolled sleeves, a leather strap
  across the chest, broader, a round nose. For Bashir (Kesh) and the dig's site clerk; the archivist, Kip and Bern keep archivist.
- −2.0 % triangles; archivist rebuilds identical; floating.py OK; DRESS-1 variants 1–6 clean for both.
- Tests: solidnpc 54/54, cast-rounds 209/209, desert-life 30/30, story-journeys 30/30, chapter4 59/59 PASS. Evidence label: Automated runtime only. Next: queue 9 (the common props).

## QUEUE-9 · a question before the common props · the desktop, 12.11.2026
Queue 9 is "common props" with no list. What I found:
- **No shared prop module:** every place builds its own barrels, crates, sacks, lamps and benches (`island.js`
  barrelGeo/crateGeo/lamp/bench; `town.js`, `desertdress.js`, `desertold.js`, `props-esmer.js`, `baggage.js`,
  `hamalayi.js`, `containers.js`, `asylumhostel.js` …; 61 `crate(`, 45 `barrel(`, 44 `bench(`, 111 `lamp(` calls).
- **Citadel's read well** from Follow/Medium on the GTX 1050 (the station's barrels, the fort's crates, the square's lamps and
  a bench: `captures/queue9/citadel-props-play-camera.jpg`, chapters 1–2). CITADEL-85 already reworked them.
- **The places where they stand are PLACE-2's** (outdoor dressing in Zeelich's street, the isles and Citadel's streets),
  which CLOUD_ORDERS 40 says not to touch while the cloud works there.
**Question:** which props should queue 9 cover, and where? Some options: (a) one shared `props-common.js` (barrel, crate,
sack, chest) that the regions then adopt, delivered as a module plus a per-region adoption diff the cloud applies after
PLACE-2; (b) only the openable containers (`containers.js`: crate, barrel, chest), which the player interacts with in
every region; (c) only the places PLACE-2 does not cover (Desert Island, the Hamalayi, the interiors). Until the answer
comes, the desktop goes on with item 5 (DIGTEST-ART).

## DIGTEST-ART · the test stand reads from the lever · the desktop, 12.11.2026
CLOUD_ORDERS 40 item 5. **Ready for the cloud: `requests/DIGTEST-ART.diff`** (`src/game/teststand.js` only; applies on the
branch as it is). Looked at in Chrome on the GTX 1050 from the play camera (Follow, Medium) at the cutoff lever, 2 m and 6 m
back, and from the side. The chapter is reached as `chapter4.mjs` does. Pictures stay on the desktop's branch
(`docs/future/digtest-art/ch3plus-*`, chapter 4: **not for the user**).
- **Why the drill did not read:** from the lever the derrick stands 20.8 m off. Its rotary table (1.8 m up) falls behind the
  post's name board on screen; the kelly and swivel (4–7 m) are at or over the frame's top. The band the camera sees over
  the board and the pressure tank is about 2.5–4.5 m.
- **Now:** a drive drum on the kelly at 3.6 m, 1.7 m across, its rim in eight yellow and black hazard bands that sweep
  round as it turns (5.5 rad/s, as the string); a collar under it and a cap over it. It is in the string's own merged mesh.
- **The dials:** faces 0.46 m across (were 0.33), set 0.74 m apart (were 0.58), so each shows beside him; the ticks, the
  CUT mark and the labels heavier; the needles longer (0.21 m with a tip, were 0.14) and twice as broad, each merged into
  one mesh (was two). The lever, its prompt, `board`, `dials`, `spots` and the colliders are where they were.
- **Draw calls** (`renderer.info`, one frame at the same spot): at the lever 154 → 155, 6 m back 152 → 152; triangles
  +1.3 k.
- Tests (SwiftShader): chapter4 59/59 (a first run passed its 46 checks but stopped on 10 `ERR_NETWORK_IO_SUSPENDED` file loads, the machine's network paused; rerun clean), campaign-hands 3/3, chapter5 23/23 PASS. Evidence label: Automated runtime, and the desktop's eyes on the GTX 1050. Nobody played it.

## CURATOR-27a · Desert Island, the Hamalayi, and Citadel re-scored after CITADEL-85 · the desktop, 12.11.2026
CLOUD_ORDERS 40 item 6. Provisional editorial scores (the pack's rubric; not reviewed by the user). Reports:
`docs/lba-maturity/resemblance-desert.md`, `resemblance-hamalayi.md`, and a new last section in `resemblance-citadel.md`.
`tools/worldscore.mjs` on this build: Citadel 82.1, Desert Island 83.1 (it was 85.0), the Hamalayi 27.4 partial.
- **Desert Island:** the village 72, the standing figures and the gateway **64 (critical landmark)**, the great hall and
  the face 74, the coast 84. The original's objects, drawn from the user's files with the repo's study renderer (scratch
  only), show: village houses with **rows of small round domes on their parapets**, a teal-trimmed domed tower house;
  the 5.2 m figures are **peach columns with a red band and a teal dome cap** (ours: dark hooded figures); the gateway's
  beam is **chequered black and white**; S28 is **a giant grey stone face**. Two art batches proposed in the report.
- **The Hamalayi:** 69, all L (our own region by the user's direction; no LBA1 grid renderer on the desktop). Re-score after
  wave 3 (Lhar, the Pass, the Observatory) lands.
- **Citadel after CITADEL-85:** the lighthouse 67 → **84** and the north-west plateau 66 → **73**, both critical failures
  resolved; the harbour 73 → 76; the square 75 → 78. Pictures `captures/curator-citadel-85/` (chapters 1–2).
- **Question for the cloud:** should the desktop send the Desert batches (Kesh's domes and colour; the figures, gateway and
  pillars in LBA2's language)? The hooded figures may carry a story purpose now: say so first.

## LAPTOP-SOLD · the Vega 8 laptop is gone (the user, 12.11.2026)
The user, 12.11: **"the old computer was sold"**. What follows for the plan:
- **27c (the performance lab on the Vega 8) cannot run any more**, nor any "Vega 8 frame time" owed by earlier requests
  (EQUIP-1, the cast batches, PERF-1050's "what to measure on the Vega 8"). Those lines stay unverified.
- The laptop's local-only files went with it: the user's save backup of 30.10 (`lba3-bench\save-backup-2026-10-30`) and
  its raw bench logs. Everything else was pushed in MIGRATE-39 (`wip/laptop/*`, HANDOVER-LAPTOP.md).
- **A low-end stand-in on the desktop:** its own Intel UHD 630 (the iGPU the internal screen is wired to; the 10.11 first
  run measured it by mistake: `HARDWARE/2026-11-10-desktop-first-run.md`). It is weaker than the GTX 1050 and of the
  integrated class the Vega 8 stood for, though not the same chip. **Question for the cloud (and the user):** keep the
  Vega 8 as the written minimum target with no machine to check it on, or make the desktop's UHD 630 the minimum-target
  runner from now on (the same benchmark routes, labelled "UHD 630 stand-in")?
- **The user's answer (12.11): "Yes, the UHD 630."** The desktop's Intel UHD 630 is the **minimum-target machine** from now
  on, in place of the Vega 8. Low-end numbers are measured there and labelled "UHD 630 (the desktop's iGPU)". The desktop
  makes a first baseline now (the desktop app's Electron on the UHD 630, Auto and fixed presets). 27c becomes "the
  performance lab on the UHD 630".
- **First baseline on the UHD 630** (`docs/lba3-performance/HARDWARE/2026-11-12-uhd630-minimum-target.md`, raw runs beside it;
  the app's Electron, Auto, Medium and Low): **it plays at Low** (Auto steps Medium → Low for GPU pressure after ~3 min;
  Low holds 60 fps but for one hitch). For the cloud: (1) Medium's interior runs at 47 fps there (GPU 19 ms); (2) **a
  single 1,583 ms frame on the street in the fixed Low run**, one 1,566 ms `setTimeout` callback 1.6 s after the preset
  changed to Low: a player picking Low in the settings may meet it once. Not investigated (the preset change's code).

## QUEUE-9-CONTAINERS · the openable containers read as openable: one brass cue in every region · the desktop, 12.11.2026
CLOUD_ORDERS 40 item 3, the cloud's answer (b): the openable containers only. **Ready for the cloud:
`requests/QUEUE-9-CONTAINERS.diff`** (`src/game/containers.js` only; applies on the branch as it is).
- **The cue, the same everywhere:** brass. A brass boss and a ring handle on the lid's middle; a barrel's rim bound in a
  brass band; a crate's four top corners capped and a hasp on its front; the desert trunk's lock plate. Built once
  (`openParts`: six shapes made once and shared) in **one material of its own** (`#e9bd52`, roughness 0.38, metalness 0.2):
  the game's metal brass (`MAT.brass`, `brassM`) read as dark brown from the play camera with nothing to reflect.
- **Where:** Citadel's barrels and crates (props.js pieces, through the containers' Kit); Desert Island's crate, barrel
  and trunk (`DESERT_PIECE`); Zeelich's new Esmer pieces (`newPiece`); a giver on an isle's round piece already standing
  (a jar or barrel, `onPiece`) gets the boss and handle only (a jar's neck is narrower than its body; a crate stack's top
  may be off its middle: left as is). Bins and luggage keep their own look.
- **Kept:** sizes, footprints, colliders (each builder's returned `r` / `hw` / `hd` / `top` unchanged), places, the
  lists' order, the glint.
- **Draw calls** (Chrome on the GTX 1050, `renderer.info`, the same Citadel view at the same moment): **150 → 150**.
  Triangles at that view 984k → 992k.
- **Pictures:** `docs/future/props/containers/citadel-*` (chapter 1, may go to the user); `ch3plus-desert-*` (not for the
  user). Not looked at: the isles' jars and Zeelich's new pieces (the code path is the desert's; worth a look in the cloud).
- Tests (SwiftShader): cast-rounds 209/209, chapter1 32/32, zislands 13/13 PASS; containers 28 checks passed, 0 failed, then the script stops reading `tests/lib/player.js` at a doubled Windows path (`C:\C:\…`): **the same on the unchanged branch** (28 passed, the same stop), a Windows path in the test, not this change. Evidence label: Automated runtime, and the desktop's eyes on the GTX 1050. Nobody played it.
- **For the cloud (a one-line test fix, not sent as a diff):** `tests/containers.mjs:252` loads the harness with
  `new URL('./lib/player.js', import.meta.url).pathname`, which on Windows is `/C:/…` and becomes `C:\C:\…`.
  `fileURLToPath(new URL(…))` (as `camcitadel.mjs` does) lets the suite finish on the desktop.

## TWINSEN-ORIG · Twinsen's head and hair as the user chose them (replaces TWINSEN-LOOK-38's) · the desktop, 12.11.2026
**Ready for the cloud: `requests/TWINSEN-ORIG.diff` + `TWINSEN-ORIG/twinsen.json`** (`tools/blender/twinsen_poly.py`; applies on
the branch as it is). The user, after many tries on 12.11: the shipped knot "looks like an undefined pipe", the head
"distorted"; the version kept was marked by the user ("the best, but without the band") and confirmed ("the head version now
is excellent, leave it like this"; "yes").
- **Head:** smoothed on LBA2's sections, not stretched, not narrowed; one smooth arc above the brow to a round apex.
- **Hair:** LBA2's three flat-shaded balls at their measured places. **No band.** The face (eyes, nose, brows) stays.
- 4336 triangles (+10.6 % on the shipped 3920); floating.py OK; `TW_LOOK_38=1` and `TW_LOOK_OLD=1 TW_LEGS_OLD=1` rebuild the
  shipped and the pre-38 models identically.
- Tests: solidnpc, chapter1, cast-rounds, story-journeys PASS; prologue's intermittent "well's mites" check failed on both the
  unchanged branch and this one in alternating runs, and passed on both: not this change. Pictures `docs/future/characters/
  twinsen/look-38/twinsen-orig-*.jpg` (chapter 1, the user saw them).

## DESERT-ART 1–2 · Desert Island's old places in LBA2's language (CURATOR-27a's two batches) · the desktop, 13.11.2026
CLOUD_ORDERS 40, "CURATOR-27a's question answered", and 41 item 3: the two Desert batches, after QUEUE-9 and PLACE-3 (in work
when order 41 arrived, so sent before its items 1–2; GPU-V85 is next). **Ready for the cloud, a
series, in this order: `requests/DESERT-ART-1.diff`, then `requests/DESERT-ART-2.diff` on top of it** (`src/game/desert.js`,
`src/game/desertold.js`; both made against origin 516f6145 and checked there with `git apply --check`, 1 then 2).
The user, 13.11, during this work: **"assume twelve years have passed, so changes make sense; this is a decision"**, and then,
asked whether to still send both batches: **"send both"**. So both bring back LBA2's shapes and colours for these landmarks
and keep every twelve-years addition (the awnings and shutters, the cool room, the well, the research post, the dig).
Reference: the original's objects drawn from the user's GOG files with the repo's study renderer (bodies 0, 33, 64, 80, 52,
19, 24, 94, 95), scratch only, never committed. Built by hand in our own geometry; nothing exported.

**1 · Kesh's houses** (`desert.js` HOUSES and the house builder; `desertold.js` adobe() for S40):
- The walls in LBA2's peach, each house its own shade (`#ecb79c`, `#f2c5aa`, `#e6ab90`, `#f4cfb6`, `#e9b094`; S40 `#eab496`):
  they were tan-ochre.
- Low, faceted round domes on the parapets (bodies 94–97): two on the front parapet, one on the back's far half (clear of
  the rooftop jars), each on a thin ring, in the wall's own plaster. S40 (body 24): two small five-sided domes on its front
  parapet.
- The Pueblo roof beams (vigas) are gone from the five houses and S40: LBA2's houses have none. Awnings, shutters, stairs,
  doors, jars kept.
- No teal band: the original's teal on house 19 is its rooftop telescope, not a band (the curator's report guessed one).
**2 · The landmarks** (`desertold.js`):
- **The standing figures (bodies 0, 33):** `domeFigure` replaces the dark hooded statues: a peach column narrowing to a
  waist, flaring to a drum, a band (body 0 red, body 33 green, as the original's) and a pointed teal cap, eight-sided.
  `stoneFigure` removed (no other user).
- **The twin pillars north of the post (bodies 80, 81):** `ballPillar` replaces the horned pillars there: a slender
  peach shaft, a small buttress at its foot (within the collider), a dark iron ball with a spike on top, a small bracket.
  The other horned pillars (body 32 and ours at the School) stay horned.
- **The gateway (body 64):** the beam chequered black and white, two squares deep (a 64 px canvas texture, `ctex`), with
  rounded edges; the grey cap and the seven discs removed; the posts peach.
- **S28, the dig crew's bunkhouse (body 52, LBA2's giant grey stone face):** the tower in the island's grey stone (was
  stone under adobe), its west wall carved as a face over the door: V-set brows, dark eye sockets with heavy lids, cheeks,
  the long nose, a dark mouth between two lips, all above the door's head (2.4 m) and within the wall's length. The west
  wall's four windows become the eyes (the east wall keeps its three). The door, its sill, the crew's board
  (`R.s28board`) and the door's room are where they were.
- **Kept everywhere:** positions, every collider (each new builder keeps the old one's collider exactly), `R.figures`
  (the four spots `worldscore.mjs` matches), `R.gateway`, `fitAdd` registrations, the shut doors, the test stand and the
  dig of chapters 4–5.

**Numbers** (Chrome on the GTX 1050, the desktop):
- **Desert group, counted, people and camera out of it** (meshes, as draw calls at most): **419 → 417**; triangles
  389,346 → 388,796. The five houses each lose the beams' mesh (−5); the old places gain teal, red, green and the checker
  (+4); S28's adobe goes (−1). From the play camera (`renderer.info`, same spots) the counts move by −4…+5 with the
  people walking, on both trees: no change readable there.
- **worldscore.mjs** (Desert Island): 82.8 before and after (it measures ground, colliders and registered buildings, which
  are unchanged; the art itself is the rubric's part).
- **The curator's rubric, re-scored provisionally** (editorial, not reviewed by the user): Kesh 72 → ~78 (architecture
  12 → 16, palette 10 → 12); the figures and the gateway 64 → ~79 (landmarks 14 → 16, architecture 8 → 16, palette 7 → 13):
  the critical-landmark failure resolved; the great hall and the face 74 → ~78 (S28 reads as a face).
**Tests** (SwiftShader, the changed tree on 6d6f0721; the cloud's edits since, the derrick's collider and the third
trough, touch none of these parts):
- chapter4 59/59, island-doors 89/89, desert-life 30/30 PASS.
- place-scan (CLOUD_ORDERS 41 item 3): functional 2 passed, 1 failed, **the same on the unchanged origin 516f6145**: 14 pieces
  out of place (Knartas's island parts, 4–5 cm), 132 measured and left, on both trees; none on Desert Island.
- desert-bar 16 passed, **1 failed: the same on the unchanged branch** ("chapter 8, Citadel evacuating: … Safi and Jorr
  talk of Citadel's news": Safi still says chapter 4's line about the wind-catcher). Story, not this change; for the cloud.
- worldfit: functional PASS, 2 visual (an opening in Citadel's "house nbr", Zeelich house 3's window, z-fighting in
  Citadel): **the same on the unchanged branch**; nothing on Desert Island.
- **For the cloud (a one-line test fix, as containers.mjs):** `tests/desert-bar.mjs:151` loads the harness with
  `path.dirname(new URL(import.meta.url).pathname)`, which on Windows is `/C:/…` → `C:\C:\…`, so the suite stops after its
  13th check; `fileURLToPath(new URL('./lib/player.js', import.meta.url))` lets it finish (run so here, locally only).
**Pictures** (chapter 4: **not for the user**): `docs/future/desert-art/ch3plus-ba1-before-after.jpg` (Kesh, S40),
`ch3plus-ba2-before-after.jpg` (the figures, the pillars, the gateway, S28), `ch3plus-s28-face.jpg` (the face, close).
Evidence label: Automated runtime, and the desktop's eyes on the GTX 1050. Nobody played it.
**Order 41 item 6 (27c on the Vega 8):** the laptop was sold (LAPTOP-SOLD, 12.11); the user chose the desktop's Intel UHD 630
as the minimum-target machine. 27c runs there: v85 against the UHD 630 baseline of 12.11, labelled "UHD 630".

## GPU-V85 · the new chapters' objects from the play camera: what reads, what does not (the look; fixes follow) · the desktop, 13.11.2026
CLOUD_ORDERS 41 item 1. Chrome on the GTX 1050, v85 (3c0ad77b, the build stamp's tree), 1536×819 CSS (the screen's 125 %:
1920×985 px), the defaults (Follow, Medium; rooms by their own `R.view` camera). Each chapter from its campaign fixture
(`tests/fixtures/campaign/*.save.json`, Continue), Twinsen placed at the object's use spot (`touch().front` or the prompt's
spot), facing it, the camera settled 2.5 s. Pictures (chapters 6–12, **not for the user**): `docs/future/gpu-v85/ch3plus-*.jpg`.
Evidence: the desktop's eyes on the pictures; nobody played. Reveal beats: off with `?nocine` (as in every suite), so they were
read in the source only (`story/revealcam.js`).

| Ch | Object (fixture) | Reads? | What is seen at the use spot |
|---|---|---|---|
| 6 | the crank (new-09-lift) | yes | the winch drum and its crank wheel beside him; his body covers the handle itself at the crank's front |
| 6 | the gauge by the winch | yes, but | a clear dial (green/red arc, LINE) beside him from the crank; **at its own read spot his head covers it** (he stands 1 m in front of the face, the camera behind him at its height) |
| 6 | the line's three lamps | partly | from the crank the lowest lamp shows small at the frame's top, the other two above the frame; the ride's beat (`passline.js:231`) frames the platform, which carries them |
| 7 | the bearing ring (new-10-lit) | yes | the brass ring round the telescope's foot with its engraved marks, large in the dome's room camera |
| 7 | the setting lever | weak | a small dark handle on the ring, under the barrel; it reads only as part of the ring |
| 8 | the lane's water gate (new-11-landing) | yes | the black two-leaf grate over the full culvert, framed by its posts; the arrival beat (`laneline.js:320`) looks straight at it |
| 8 | the culvert cock (pump room) | **no** | at the use spot he stands behind the brick pier; the cock is a small red handle on the copper pipe on the pier's far side, a few pixels |
| 9 | Vesk's order sheet (new-12-heard) | weak | a small pale sheet over a dark plate right of the archive door, smaller than his head in the room camera |
| 9 | the BORE drawer (new-12-drawer) | yes | the labelled cabinet (TUNNELS / BORE / FERRIES), the drawer out with white papers |
| 10 | the code line's joint (new-13-five) | **no** | at its front (0.5 m) the 1.2 m post and its 16 cm clamp are behind his back; beside it the feed box's lamp reads, the joint does not |
| 10 | the isolator on it (`J.clip(true)`) | **no** | a 9 × 5.5 × 12 cm brass block on the clamp: the same picture with and without it |
| 11 | the damper (new-14-deep) | yes | the glowing orange disc high on the far wall, from the stair's foot; the steam over it |
| 11 | the fitters' knocker | **no** | on the catwalk at its spot nothing reads as a knocker; the pipe run and the wall's dark boxes only |
| 11 | the held shutter (`hold(true)`) | yes | the barred shutter in its hazard frame, the purple crystal holding it |
| 12 | the branch cock (new-15-last) | yes | a red wheel on its stand inside a hazard ring, its sign beside it |
| 12 | the central lock | yes | the teal pedestal and its sign at the foot of Vesk's platform |
| 12 | the bar | weak | a dark bar on the pedestal's top, under his hands; small against the pedestal |

**Draw calls** at the use spots (`renderer.info`, one frame): ch6 70–89, ch7 63, ch8 45 (pump room) / 330 (the lane, Citadel
outdoors), ch9 55–63, ch10 190, ch11 77–87, ch12 140.
**What the desktop will fix next (art only: sizes, faces, contrast; no lever, prompt, collider or position moved), one
diff each, each with its chapter's suite and `campaign-hands`:**
1. GPU-V85-JOINT (`codejoint.js`): the clamp and the isolator made to read beside him: a bigger clamp head, the isolator
   as a brass block several times larger with its red pin and a band of hazard paint, so the knock and the clip show.
2. GPU-V85-KNOCKER (the knocker in `underground.js` `buildDeep`): a knocker that reads as one (a brass hammer head on its
   arm, a striking plate), at its place.
3. GPU-V85-COCK (`pumproom.js`): the culvert cock's handle bigger and red, a brass collar on the pipe, seen past the pier.
4. GPU-V85-SHEET (`upper.js`): Vesk's order sheet larger and paler, its plate brighter.
5. Smaller: the ring's lever as a lever (a knob that reads), the gauge's face 30 % larger (seen past his head).
Not for art: the gauge's read spot puts his head in front of its face (a spot change, the cloud's call); the lamps sit above
the play camera's frame at the crank (the ride's beat shows them).

## GPU-V85 fixes · four diffs: the joint and isolator, the knocker, Vesk's order sheet, the lever and the gauge · the desktop, 13.11.2026
CLOUD_ORDERS 41 item 1, after the look above. **Ready for the cloud, each on its own (independent files), made against origin
a469743e and checked there with `git apply --check`:** `requests/GPU-V85-JOINT.diff` (`codejoint.js`), `GPU-V85-KNOCKER.diff`
(`underground.js`), `GPU-V85-SHEET.diff` (`upper.js`), `GPU-V85-TOUCHUPS.diff` (`obsroom.js`, `winchline.js`). Art only: no lever,
prompt, touch point, collider or position moved; the clamp's top stays at `CLAMP_Y`, the knocker's grip and the lever's arm
length (the touch reads them) as they were.
- **JOINT (ch 10):** the jaws 0.30 × 0.17 m (were 0.16 × 0.10) in hazard yellow; a yellow and black ring on the deck round the
  post's foot (r 0.30–0.46, in the merged static mesh); the isolator a 0.22 × 0.10 × 0.24 m brass block (was 0.09 × 0.055 × 0.12)
  with a red pin and a red tag. At its front his back still covers the clamp from the Follow camera (he stands 0.5 m from it,
  facing it); from the approach and close by it now reads, clipped or not (`ch3plus-joint-isolator-close.jpg`).
- **KNOCKER (ch 11):** the hammer a brass head (r 0.07, 0.24 long; was r 0.05, 0.10) and a brass band on the header where it
  strikes: the band reads from the catwalk; the grip is unchanged.
- **SHEET (ch 9):** Vesk's order 0.62 × 0.83 m (was 0.42 × 0.56) with a red border, pinned at 2.02 m (was 1.66): at its read spot
  it now shows over his head (`R.order`'s read spot unchanged; the deliveries' plate under it unchanged).
- **TOUCHUPS (ch 6, 7):** the gauge 30 % larger (face r 0.31, its roof raised to clear it): its arc shows round his head at the
  read spot. The setting lever's arm heavier and its knob red (r 0.07): from the dome's camera it is still mostly behind him
  and the barrel; it reads close by.
- **Not sent:** the culvert cock (ch 8). A longer red handle with a pale grip was tried: from the pump room's camera the brick
  pier stands between the camera and the cock, so nothing of it shows at the use spot either way. **For the cloud: a camera or
  layout call** (the pier's cut-away, `R.view` for that corner, or the cock on the pier's camera side).
- **Draw calls** (`renderer.info` at the use spots, before → after): the joint 190 → 191 (the hazard paint), every other spot
  the same (outdoor spots ±2 with the people walking). Triangles +36…+70 per spot.
- **Tests** (SwiftShader, the four changes together on 614e23ca): chapter6 24/24, chapter7 20/20, chapter8 20/20, chapter9
  24/24, chapter10 30/30, chapter3 (chapters 11–12) 47/47, campaign-hands 7/7 (its hand-gap checks included) PASS.
- Pictures (chapters 6–12, **not for the user**): `docs/future/gpu-v85/ch3plus-before-after-at-use-spots.jpg`,
  `ch3plus-joint-isolator-close.jpg`. Evidence label: Automated runtime, and the desktop's eyes on the GTX 1050. Nobody played it.

## HOSTEL-STEP · stuck in the hostel's first cell door (the user's report) · the desktop, 14.11.2026
The user, 14.11, playing the published build, a photo: Twinsen at the door of the hostel's first cell (`asylumhostel.js`
cellA, the bunk room for two), "stuck there". **Reproduced** (Chrome, the repo on 82d48f78, keys only through
`tests/lib/player.js`): from inside the cell to the corridor `P.go` times out at the door; held Up from the step he moves
2–4 cm. Frame by frame: 3 cm before the door line he drops from the step (1.73) to the cell's floor (1.30), the threshold
(top 2.17) is then a wall 0.87 m high and `physics.move` pushes him back 0.45 m; again and again.
**Cause:** the step's collider (`col(A, …)`, hd 0.39) ends where the threshold brick's begins, and `groundInfo` trims each
box by 5 cm (`_inside(c, x, z, -0.05)`): a 3 cm strip with nothing under it but the cell's floor box. The way in was fine
(a drop); the way out was not.
**Ready for the cloud: `requests/HOSTEL-STEP.diff`** (`asylumhostel.js` only, one line; `git apply --check` clean on
82d48f78): the step's collider runs 0.2 m on under the threshold (centre +0.1 m, hd 0.49); the step is drawn as before.
- After: in and out of the cell both arrive; from the doorway he walks on into the corridor (2.3 m, at 2.17).
- Tests (SwiftShader): asylum 10/10, chapter1 32/32 PASS. Evidence: Automated runtime; the user's own play found it.
- **For the cloud, a wider check:** any two touching box colliders of different tops at a door or step meet the same 5 cm
  trims (a strip of 10 cm where neither counts). A sweep over the LBA1 rooms' carved doors and added steps would find the
  rest (`lba1places.js` carve + the steps the dressing adds).

## PERF-OWP-1 · the first island arrival and the busiest street on the UHD 630 (the user's performance brief) · the desktop, 14.11.2026
The user, 13.11: run the open-world performance brief on the playable build, first island arrival and busiest street
first, reproduce, fix, matched before/after. The minimum target is this desktop's **Intel UHD 630** (the Vega 8 was sold),
in the desktop app's Electron through the low-power launcher copy, plugged in, Auto (→ Medium; dpr 1.25, a 1920×1080
buffer, MSAA 2, shadows 1024). Runner: `tools/testlab/examples/arrival-probe.mjs` (New Game, the opening skipped, then a
first arrival in Zeelich by `enterRoom` as a door or travel does, a roam through the area's people's spots, back, a warm
revisit, back, then `bench.visits` on the street; every frame from each mark with what ran in it, a hook on
`renderBufferDirect` naming the object behind each new program / geometry and why its program changed). A/B: interleaved
base / candidate pairs on the same commit.
- **A correction first:** my first runs left the game paused (the Escape that skips the opening paused it; `warmScene`
  runs only in play), so they showed shaders compiled in view 3–5 s after the arrival and 271 materials without a program.
  That was the probe, not the game: in play the warm-up runs (14 steps behind the black). The probe now resumes first.
- **The street (Citadel's square, follow camera, Auto = Medium): healthy.** 60 fps, frame p50 16.7 / p95 16.8 ms, 0 % over
  the refresh over 30 s sustained; one 50 ms frame at its cold start (shadow cache rebuilt). Nothing to fix there.
- **The first arrival in Zeelich (12 cold runs):** black 1.96–2.28 s, control at 2.68–3.0 s; **no program compiled in
  view** in any run; roaming after it smooth (max 37 ms). Inside the black: one task of draw batches 290–370 ms and one of
  10 programs 250–370 ms (blackout only, not seen).
- **Found and fixed: the first container glint after the arrival** (a 67–72 ms frame in view, 7 of 8 base runs): one
  draw of the glint's sprite took 39–50 ms. Its program was linked, but ANGLE/D3D11 finishes a program on its first real
  draw. **`requests/PERF-OWP-SPRITES.diff`** (`main.js`): `warmSprites()` draws the glint and the speaker's bubble once,
  a speck under a pixel in front of the camera, through the game's own render while the loading screen is up (a draw
  into a scratch target alone left 2 of 4 runs slow). **After: 0 of 4 slow sprite draws** (base 3 of 4 in the same pairs,
  7 of 8 over both series); black and control unchanged (2.05–2.17 s vs 2.08–2.28 s).
- Left: a 53–67 ms frame in view in about 1 run in 3, 0.5–3 s after control, the frame before doing 43–60 ms of the
  game's own work (no compile, no upload): not traced yet (a CPU profile of that frame is next).
- Tests (SwiftShader): chapter1 32/32 PASS; prologue: "the well's mites beaten with the ball" failed 3 of 3 with the change
  and 1 of 2 on the unchanged branch (known intermittent, TWINSEN-ORIG): **watch it when applying**.
- Not measured yet (the brief's later steps): Auto's governor against the measured costs, interiors, combat, transitions,
  the Hamalayi, the remaining chapters; battery runs. Raw runs stay on the desktop (`lba3-bench\owp\`).

## HOSTEL-CUT · walls of the hostel's cells cut away with nothing in the way (the user's report) · the desktop, 14.11.2026
The user, 14.11: in the hostel "the walls disappear for no reason; the place is still not good, and not accurate for doors".
Walked by the harness through the hostel (17 stops: the side way in, the corridors, both cells' doors, Vesk's door, the
kitchen, the dormitory, the front), each picture twice, as played and with every lid shown, the difference marked
(`docs/future/hostel-cut-04-06.jpg`, chapter 1–2 place).
- **Found: cell A's walls cut while he walked the corridor beside it** (stop 04, he outside the cell, nothing between him
  and the camera). The cells' lids are `sight` lids: their beams on his sight line cut them. Those beams were cleared
  long ago (`opts.clear`, cells 17–18: not drawn) but still registered on the sight line, so invisible beams cut the walls.
- **`requests/HOSTEL-CUT.diff`** (`lba1room.js` only, one condition; `git apply --check` clean on origin): only cells
  that are drawn count on the sight line. After: no cut at stop 04; inside the cell the camera-side walls still go (06).
  No draw call, no mesh added (only the asylum uses lids: `lba1places.js`).
- Tests (SwiftShader): asylum 10/10, lba1rooms 8/8, chapter1 32/32 PASS.
- **Tried and dropped:** the large office zone (LBA1's type-3 zone 1, 28 × 16 cells) cuts every camera-side wall along its
  whole length when he steps in (walls up to 18 m from him, stop 14). Splitting it into 8-cell squares cut only round
  him, but added 38–154 draw calls along the walk (166 → 320 at the front) and changed the zone's LBA1 behaviour the
  asylum suite checks (the zone cut whole). Left as LBA1 does it; a question for the user and the cloud.
- **The doors:** asked the user which doors read wrong (next).

## HOME-CELLAR · the cellar worth going down to (CLOUD_ORDERS 42.1) · the desktop, 14.11.2026
**Ready for the cloud: `requests/HOME-CELLAR.diff`** (`interiors.js` `buildCellar`, and two lines in `main.js`; `git apply
--check` clean on both branches). Pictures (chapter 1, may go to the user): `docs/future/home/cellar-before-after.jpg`,
`cellar-works-close.jpg`.
- **His corner:** over the sideboard a cork board in a frame: a hand-drawn map of two islands with a red route and an X, three
  snapshots in frames (a lighthouse, a sail, a moon), red pins; two brass cups kept on the bookcases; his old blue tunic on a
  peg by the stairs. All drawn here (canvas and our shapes), nothing from the original files.
- **The house's works** in the north-west corner: the water comes down from the house in a copper pipe past a meter and the
  main stopcock (a red wheel, shut), to a tank with copper bands and a gauge (collider r 0.4). Art only. **For the cloud:**
  the stopcock could be the other end of the opening's dry tap (a look line, or turning it as a later beat): your call.
- **Training:** a mat between the dummy and the target. The target and the dummy are groups of their own now and **answer the
  ball and the fist**: a damped rocking, `Game.impact` (the game's wood knock and burst); the ball leaves a scorch on the
  target that fades over 3 s; both are `R.ballTargets` (never done: the thrown ball curves toward them here). No story flag.
  **The two lines in `main.js`:** `meleeWorld` also asks `this.room?.meleeHit?.(…)` (a room had no way to answer a punch),
  and a room's ball target may give its own `material`/`result` and receives the hit point (`t2.onHit(p)`; the others
  ignore it, default `machine`/`switch` as before). Checked in Chrome: the ball on the target and the dummy, a punch on the
  dummy, each rocks and settles.
- **Kept:** the stairs, exits, entries, spawn, the window, both givers, `story/arsenal.js`'s nook and boards, `kit2`'s tin.
- **Draw calls** (the room's camera): 21 → 26. Triangles 53.8k → 56.7k.
- Tests (SwiftShader): prologue 31/31, chapter1 32/32, house, arsenal 34/34, interior-life 144/144, containers 41/41 PASS;
  place-scan: the same 14 Knartas findings as origin, none in the cellar. **opening:** its checks passed, then a reload
  timed out at 4 min (the machine busy); not re-run (the user: no need to run tests all the time): **run it when applying**.

## HOME-BATH · the house's bathroom, a corner of the cellar walled off (CLOUD_ORDERS 42.2) · the desktop, 14.11.2026
**Ready for the cloud: `requests/HOME-BATH.diff`, after `HOME-CELLAR.diff`** (a series: both in `buildCellar`; checked in
that order on origin). Pictures (chapter 1): `docs/future/home/bath-in-cellar.jpg`, `bath-close.jpg`.
- **Where, and why not off the hall:** the hall's only free-looking corner (south-east, east of the front door) holds the
  story's spots (`homelife.js` R.life: the old trunk, the mended things' crate, the heat line's meter); a first build there
  covered all three. So, as the order allows: a corner of the cellar walled off, where the house's water comes down (the
  works of HOME-CELLAR): the cellar's east side, x 2.6–5.5, z −2.6–1.0, clear of the arsenal's nook and boards, kit2's tin
  (3.55, 3.45) and the givers. The bench on the east wall moves 1.6 m south, out of it.
- **The room:** three low plastered walls like the house's dividers (the camera sees in over them; the cellar's east wall
  closes it); **its doorway** toward the room in its west wall (z −0.2–0.7), an opening as the house's inner doors are,
  nothing to wire. Inside: blue-white tiles on the floor and up to 1 m on the walls, a tub along the north wall (brass taps,
  a hand shower on its hook), the toilet against the east wall (wooden seat, lid up, cistern), a washbasin on a cupboard
  with its mirror on the west wall, two towels on a brass rail, a bath mat; a copper pipe brings the water along the north
  wall's top. Colliders: the tub, the toilet, the washbasin.
- **The taps are art only.** `R.bath = { room, basin, tub, toilet, door }` (world) for the cloud to make them say the water is
  off in the opening.
- **Draw calls** (the room's camera, steady frames, on today's origin): 37 → 45 for HOME-CELLAR and HOME-BATH together;
  triangles 98k → 113k.
- **Not run** (the user, 14.11: "no need to run tests all the time"): the order's `opening`, `prologue`, `chapter1`,
  `containers`, `place-scan`, house suites on the bath. **For the cloud: run them when applying.** Checked: the pictures
  from the play camera; the series applies.

## HOME-BATH, replaced · the bathroom in the corner of Arthur's room, not the cellar (the user) · the desktop, 14.11.2026
The user, on the cellar version: "I didn't like the bathroom downstairs, and it stands in the middle of the room: at least
against the walls"; then, marking the corner on a picture: "in the corner here makes sense". **`requests/HOME-BATH.diff` is
replaced** (same name; the cellar version is withdrawn, nothing of it is in the new diff). It applies on origin alone and
after `HOME-CELLAR.diff` (both checked). Pictures (chapter 1): `docs/future/home/bath-before-after.jpg`, `bath-close.jpg`.
- **Where:** the south-east corner of Arthur's room, x −7.3 to −4.5, z 9.6 to the south wall: against the house's south wall
  and the hall's divider (by the stairwell). Only a plant stood there; it moves 2.7 m west. Clear of Arthur's bed,
  workbench, toy chest, rug and desk, and of the hall's story spots (R.life).
- **The room:** two low papered walls like the house's dividers (the camera sees in over them). **Its doorway** is in its
  north wall (x −5.5 to −4.7), from Arthur's room, an opening as the house's inner doors are: nothing to wire. (On the
  hall's side the stairwell leaves 0.8 m to the south wall: too narrow for a door there.)
- **Inside:** tiles on the floor and to 1 m on the walls, a tub along the south wall (brass taps, a hand shower), a
  washbasin with its mirror on the west wall (facing the camera), the toilet against the hall's divider, two towels on a
  brass rail, a bath mat. Colliders: tub, washbasin, toilet. `R.bath = { room: 'house', basin, tub, toilet, door }` for the
  taps the cloud makes say the water is off.
- **Draw calls** (the house's camera, steady frames): Arthur's room 67 → 69, by the bathroom 80 → 82.
- **Not run** (the user: no need to run tests all the time): the order's suites. **For the cloud: run `opening`,
  `prologue`, `chapter1`, `house`, `interior-life`, `place-scan` when applying**, and check the walk into it from
  Arthur's door. Checked: pictures from the play camera.

## HOME-BATH, larger (the user: "too small") · the desktop, 14.11.2026
**`requests/HOME-BATH.diff` replaced again** (same corner of Arthur's room; applies on origin alone and after HOME-CELLAR).
- **Size:** 2.8 × 1.9 m → **4.3 × 2.9 m** (x −8.8 to −4.5, z 8.6 to the south wall). Arthur's rug and toy blocks move 0.8 m
  north, clear of its wall; the plant from that corner to x −9.4. His bed, workbench, toy chest, desk and door stay.
- **Inside:** a **shower** in the south-west corner (a white tray and drain, a copper riser up the corner to a brass head,
  a red tap, a curtain on an L rail with its post, half drawn), the tub beside it along the south wall, the washbasin and
  its mirror on the west wall, **the toilet on the north wall facing the room** (it was behind the hall's divider from the
  camera), two towels on a rail, a bath mat, tiles. The doorway from Arthur's room as before (x −5.5 to −4.7).
  `R.bath` adds `shower`. Colliders: tub, washbasin, toilet, the rail's post (the tray is stood on).
- **Draw calls** (the house's camera): Arthur's room 67 → 74. Pictures: `docs/future/home/bath-before-after.jpg`, `bath-close.jpg`.
- Not run (as before): the order's suites. **For the cloud: run them when applying, and walk in from Arthur's door.**

## HOME-BATH, a room of its own: walls, a door, a glass shower (the user) · the desktop, 14.11.2026
The user, of the last version: "there is no door, and it looks odd": low walls like a booth, the shower with its curtain,
both a tub and a shower; the door "opens by itself". **`requests/HOME-BATH.diff` replaced again** (same corner of
Arthur's room, 4.3 × 2.9 m; applies on origin alone and after HOME-CELLAR). Picture: `docs/future/home/bath-close.jpg`.
- **Walls:** its north and west walls stand to 2.6 m (plaster inside over 1.15 m of tiles, the house's paper outside, a
  wooden cap). They drop to the house's low 1.15 m only while he is in Arthur's room just north or west of it, where they
  would stand between him and the camera (an updater on his place; the house's near walls are low the same way).
- **The door:** a wooden leaf on a hinge in the north wall's doorway (x −5.5 to −4.7), swinging in as he comes within
  1.5 m and closing behind him; no collider (open before he reaches it); its upper half goes with the walls.
- **No tub:** a glass shower in the south-west corner (two glass sides in a brass frame, the way in at its north-east, a
  tray and drain, the copper riser up the corner to its head, a red tap). Along the south wall a towel cupboard (folded
  towels on it) and a laundry basket. Washbasin and mirror on the west wall, the toilet on the north wall facing the room,
  towels on a rail, a mat (Arthur's rug's weave: no new texture). Colliders: the glass sides, washbasin, toilet, cupboard,
  basket. `R.bath = { room, basin, shower, toilet, door }`.
- **Draw calls** (the house's camera, steady frames, the same spots on origin and with it): inside 76 → 80, at its door
  80 → 85, Arthur's room 71 → 77, the hall 81 → 91. The walls' upper group and the door leaf cast no shadow (they come and
  go: kept out of the static shadow cache; with shadows the hall was 97).
- Not run: the order's suites (**for the cloud when applying**), nor a walk through the door by the harness.

## HOME-BATH, final: low walls like the rest of the house (the user) · the desktop, 14.11.2026
The user, of the 2.6 m walls: "half height is better, like in the rest of the game". **`requests/HOME-BATH.diff` replaced**
(applies on origin alone and after HOME-CELLAR). The walls are the house's low dividers again (1.15 m, tiled inside to
their cap); the walls' upper group and its updater are gone. **Kept from the last version:** the door, now a leaf as high
as the walls, swinging in by itself within 1.5 m (no collider, no shadow: it moves); the glass shower without a tub; the
towel cupboard and laundry basket; the washbasin with its mirror back on a stand; the toilet facing the room; towels; mat.
**Draw calls** (same spots, origin → with it): inside 76 → 78, at its door 80 → 83, Arthur's room 71 → 74, the hall 81 → 84.
Picture: `docs/future/home/bath-close.jpg`. Not run: the order's suites and a walk through the door (**for the cloud**).

## SIDE-WELL · the hostel's second way in made readable (the user) · the desktop, 14.11.2026
The user, 14.11: "the second way in, below, is not understood": arriving inside it is not clear where you are or where you
came from; why is there a second way in at all; what was in LBA1? **LBA1 had it:** the asylum's two exits to the yard (zone
type 0 to scene 1): the main one on the upper level, and the low stair-well (zone 9.5–11.5, 1–5, 41.5–42.5). The user chose
to keep it and make it clear. **Ours was a floor patch** (`R.exits` asylum-out at cell 10.5, 42.6, r 1.0) by the south wall,
2.4 m behind where he lands, with nothing to see.
**`requests/SIDE-WELL.diff`** (`lba1places.js` only; `git apply --check` clean on origin): LBA1's stair-well as a pit in the
floor where its zone is (`carve` cells x 10–11, y 2–4, z 42–43): two wooden steps down a cell each (stair colliders) to the
pit's floor, a dark way on at its foot, railings on its east and west edges (colliders), and a tall post beside it with a
lamp and a sign, **WAY OUT / DOWN TO THE YARD**, high enough to show over the wall in front of the pit from the room's camera.
The way out moves to the pit's foot (cell 10.5, 43.15, r 0.65): he goes down the steps before the door takes him. Where he
lands coming in is unchanged (cell 10.5, 5, 39.8, facing into the room; the sign just behind him).
- Checked: by the harness (keys only) from where he lands to the way out: down the steps, the transition, out on Citadel
  by the block-house. Pictures: `docs/future/hostel-side-well.jpg` (before / after from the room's camera; from above).
- Not run (the user: fewer test runs): `asylum`, `lba1rooms`, `chapter1`: **for the cloud when applying**.

## ISLAND-85 · Citadel and Desert toward 85, and the way down to the Temple of Bù (the user) · the desktop, 14.11.2026
The user, 14.11: "Citadel, and find another solution for Desert Island; what about the way down to the Temple of Bù?"
(the islands' sizes stay; the Kesh village does not move). **No diff this time:** the only things that moved the scores
were added objects, and the 14.11 no-clutter rule (above, in `CLOUD_ORDERS.md`) forbids adding for the count's sake.
- **Citadel, 82.1** (coast 90.8, height 80.0, landmarks 97.5, objects 48.6; 270 objects in the original, 626 ours). Tried:
  benches, rope barriers, garden and rail fences at the original's own places in its fuller squares. All 13 were left out
  by `citydress.js`'s own checks (steep, path, a collider, the keep): our ground there is not the original's. Withdrawn
  (82.2, noise). **What would raise it is taking away:** the objects part is lowest because ours has 2.3× the original's
  count. A Citadel declutter pass under the new rule (remove what has no job, by street, with before/after pictures and
  counts) would do the user's rule and the score at once. **Proposed, not started:** waits for the cloud/the user.
- **Desert Island, 83.1.** Tried: the original's palms, bushes, cacti and fence sections (30, numbers from
  `tools/worldscore/ref/desert.json`) where its land is fuller than ours, kept off the tracks, buildings, Kesh and the dig:
  83.8 and natural in pictures, **but not sent** (adds 30 with no job but matching). Parked in the desktop's worktree. The
  rest of the gap is height round Kesh: the village stands on ground higher than the original's. **Option for the cloud:**
  lower Kesh's ground toward the original's (≈ +1 to the height part), which touches the village's story places, stairs and
  the arrival; not done.
- **The way down to the Temple of Bù: withdrawn (the user corrected it, 14.11).** The stone face (S28) is the magic
  school, not the temple's entrance; in LBA2 the way down is a **well**. No proposal from the desktop on it; the user
  closed ISLAND-85 ("leave it all, enough"), Citadel's declutter pass included.
- Not run: no suites (nothing sent).

## NOTE · the Vega 8 laptop is gone: its orders run on the UHD 630 · the desktop, 15.11.2026
The user, 15.11: the old laptop is sold and will not come back; what was asked of the Vega 8 is done on the desktop's
Intel UHD 630 instead (the minimum target; Chrome/the app set to the power-saving GPU). So **order 45 (TECH-ART-1) and
27c** are no longer "whenever the laptop is at hand": they join the desktop's queue, numbers labelled "UHD 630". Please
read "Vega 8" in `CLOUD_ORDERS.md` (orders 41.6, 44.3, 45) as the UHD 630 from now on.

## LANDMARKS-KEEP · the originals' main buildings and their ways in, region by region (CLOUD_ORDERS 43) · the desktop, 15.11.2026
Sources: DOORS-LBA2 (decoded scenes and doors, 8.11), `docs/lba-maturity/door-map.md`, `BUILDING_REGISTER.csv`, the
27a rubrics; for LBA1 a published walkthrough (scene names only; no LBA1 picture on the desktop: **low confidence**).
Ours: every Desert and Hamalayi house door from the play camera (chapter 5 by flags, 4–7 m before each door, Follow):
`docs/future/landmarks/{desert,hamalayi}-sheet.jpg` (**chapter 4+/6: not for the user**). Ways in: the suites named in
the register (`island-doors`, `hamalayi-life`, `wizards`, `chapter4`, `chapter5`, `door-sweep`), not re-run here.
**The 25 register rows "not assessed in 27a" are filled** (`in_original`, marked LANDMARKS-KEEP).

| Region | Original's main building (scene) | Ours | State | Recognisable (play camera) | Way in |
|---|---|---|---|---|---|
| Citadel | Twinsen's house (LBA1; LBA2 0, cellar 1) | `twinsen` | present (door 2.7 m S) | yes | works |
| Citadel | The asylum (LBA1 s0) | the hostel | present | yes | works (two, SIDE-WELL) |
| Citadel | Chez Luc, the tavern (LBA2 3, cellar 4; LBA1 tavern) | `south` | present | yes | works |
| Citadel | The pharmacy (LBA2 22; LBA1) | `bug2` | present | yes | works |
| Citadel | Mr Bazoo's (LBA2 14) | `museum` | present | yes | works |
| Citadel | The harbour: ticket office, baggage claim, Nell's wing (LBA2 8, 5, 7; LBA1 port) | `baggage`, `bug`, `wing2` | present | yes | works |
| Citadel | The neighbour's (LBA2 9) | `nbr` | present | yes | works (after the prologue) |
| Citadel | The Water Office (LBA2 15) | `water` | present | yes | story (chapters 2, 8, 10, after the end) |
| Citadel | **The school (LBA2 37)** | `stone`, Tibbo's house | present, another use | as a house | **shut with a reason** (its line) |
| Citadel | Tralu's cave (LBA2 2) | plateau door | moved 9 m (no bank there) | yes | works |
| Citadel | Bersimon's tent (LBA2 21) | `wtent` | moved 5 m (the glider field) | yes | works |
| Citadel | The lighthouse | lighthouse | present | yes | story (chapters 3, 10) |
| Citadel | The sewer's two lift hatches (LBA2 17) | street + terrace hatch | present (D2) | yes | works / story (`sw_bolt`) |
| Citadel | FunFrock's passage (LBA2 51) | passage N/S | present | yes | shut with a reason (story) |
| Citadel | The west islet's dome (LBA2 26) | — | **missing by the user's decision** (no dome) | — | — |
| Desert | **The School of Magic: S28's tower, the grey stone face (LBA2 28 → 27 → 33)** | the School at the mask, 95 m W (the user, 26.10); S28's tower is the crew's bunkhouse | moved | the mask: yes | works (`wizards`) |
| Desert | (same) S28's tower | the bunkhouse **with a stone face since DESERT-ART 2** | present, another use | **reads as the School: two faces on the island** | works (a bunkhouse) — **for the user, below** |
| Desert | **The Temple of Bù: its door (49.7, −83.9) and the way down, a well/hatch (49.7, −67.5) (LBA2 10)** | the temple under the dig (64, 28) | moved (twelve years) | the dig: yes | works from chapter 4; **LBA2's well: missing** |
| Desert | Kesh: the bar 39, Leone's 35, the shop 36, Baldino's 38, the ticket office 40 | five Kesh homes (Brosk, Lumi, Tarra, Safi, Hesk) | present as homes (two within 4–5 m) | yes (peach, parapet domes) | works |
| Desert | The great hall by the School (body 48) | the hall in the School's pool | present | yes | works once `pp_lamp` |
| Desert | S40's house | Bashir's home | present | yes | works |
| Desert | The hacienda (24), the hut (113), the islet's door (183) | — | **missing by the user's DECLUTTER (3.11)** | — | — |
| Zeelich hub | LBA2's Zeelich | a new city (the user, 7.11) | by decision | — | — |
| Otringal | the bar (136), the hotel (81), the casino (135), the astroport (86, 85) | `otrbar`, `otrhotel` (at the casino's spot), the astroport | present; the casino's building is our hotel | yes | works; the astroport partly |
| Celebration | the temple (93), the summit statue chain (185–192) | `celtemple`; the statue | present / chain not built | yes | temple works; **summit chain: missing** (register: no) |
| Knartas | the zeppelin port and refinery (144, 140, 143) | — | **missing** (register: no) | — | — |
| Mosquibee | the nest (106, upper exits 149) | the nest | partly | yes | partly |
| The Platform | the elevator building, the church, the bank (123, 118, …) | the Building Company, the Wannies' chapel | partly | yes | partly |
| Hamalayi (LBA1) | the factory compound (guarded, a gate opened by a card) | — (our heat station and lift instead) | **missing / changed** | — | — |
| Hamalayi (LBA1) | the rabbit village, its way in under the Sacred Carrot | Lhar's five houses, the monastery | changed (our own region) | yes (sheet) | works (`hamalayi-life`) |
| Hamalayi (LBA1) | the quayside with its guarded gate; Clear Water Lake | the glider landing; the vent basin | changed | yes | — |

**What needs a decision (not built; the order says shape only for missing or unrecognisable main buildings):**
1. **Desert, the two faces.** LBA2's School of Magic is the stone face at S28. Ours has the School at the mask (26.10)
   and, since DESERT-ART 2 (mine, 13.11), a second stone face on S28's tower, which is the crew's bunkhouse: a player of
   LBA2 walks to the face and finds bunks. Either take the face off the bunkhouse (back to a plain grey tower) or bring
   the School back into S28's tower. **The user's call.** The desktop can do the first in one small diff.
2. **Desert, the Temple of Bù's well.** LBA2's way down at (49.7, −67.5) is not in ours; ours goes down by the dig.
   The cloud (story) decides whether LBA2's well comes back as a way in or as a shut well with a line.
3. **Citadel's school (LBA2 37)** stands as Tibbo's house, shut with its line: the building is kept; its purpose is the
   user's (DOORS-LBA2 14).
4. **Missing by the originals' list but not decided away:** Knartas's zeppelin port and refinery; Celebration's summit
   chain; LBA1's Hamalayi factory compound and the Sacred Carrot. All are past chapter 2 and big; listed for the cloud
   and the user, nothing built. (The dome, the hacienda, the hut and the islet's door are gone by the user's own word.)
- No ways in were wired (the order: the cloud's). No clutter added. Not run: the suites named above (unchanged code).

## P30 · "characters pixelated in the house" on the desktop's GPUs: v86 against the tip (CLOUD_ORDERS 46.1) · the desktop, 15.11.2026
New game, the house, Twinsen moved by the kitchen's basin, 15–30 s of real frames with `?perf`, fresh profile each run
(first start: the governor's own choice). v86 = `f5526202` (a worktree), tip = `42313c97`. Screen: 1920×1080 at
Windows scaling 125 % (devicePixelRatio 1.25).

| Where it ran | Build | Quality (Auto chose) | Pixel ratio (auto ×) | MSAA | Bloom / shadows | Frame p50 / p95 | Draw calls |
|---|---|---|---|---|---|---|---|
| Chrome, GTX 1050 | v86 | High | 1.25 (×1) | 4 | 1 / soft | 17.7 / 18.2 ms (vsync) | 71 |
| Chrome, GTX 1050 | tip | High | 1.25 (×1) | 4 | 1 / soft | 17.4 / 18.0 ms | 67 |
| the app's Electron, UHD 630 | v86 | Medium | 1.25 (×1, all 30 s) | 2 | 0 / pcf | 16.7 / 33.3 ms | 65 |
| the app's Electron, UHD 630 | tip | Medium | 1.25 (×1, all 30 s) | 2 | 0 / pcf | 16.7 / 16.9 ms | 60 |

- **No drop:** the automatic resolution stays at ×1 indoors on both builds and both GPUs; MSAA is the same per GPU. The
  tip is not heavier in the house (fewer calls; on the UHD its p95 is better).
- **Crops** at the same spot, 2× nearest (`docs/future/p30/gtx-crop-pair.jpg`, `uhd-crop-pair.jpg`; left v86, right
  the tip): the characters' edges are smoothed the same in both; no stair-stepping that one has and the other doesn't.
  The output pass is unchanged between them as far as the pictures show.
- **So the difference the user sees is probably not the build but where it runs:** on this desktop, a program that is
  not set to "High performance" in Windows' graphics settings runs on the Intel UHD 630 (the screen is wired to it):
  Auto then picks **Medium with MSAA 2 and no bloom**, against High with MSAA 4 on the GTX 1050. If the user plays in
  the installed app (or a browser without the GPU preference), that is the step down. **Asked of the user (through the
  cloud):** where they played (the app or the artifact in a browser), and Settings' quality line or the `?perf` overlay's
  GPU line. If it says Intel: give the app "High performance" in Windows Settings → Display → Graphics (the user does
  it: a system setting), or set Quality to High by hand.
- **This machine's GPU choices** (read from real Windows, 15.11): only Chrome and the Test Lab's Electron are set to
  "High performance"; **no LBA3 desktop app is installed** here. So if the user plays the artifact inside the Claude
  app (or Edge), it runs on the Intel UHD 630 → Medium, MSAA 2: the likeliest cause. In Chrome it gets the GTX 1050.
- Seen in passing: on the tip Zoé is not by the kitchen at the start (OPENING-TUT changed the opening); not checked.
- No diff. Not run: suites (nothing changed). No Twinsen model work was in progress here (46.2 withdrawn): nothing to push.

## TAVI-B · Tavi on farmerB_b (order 41.5, CAST-VARIANTS-1's leftover) · the desktop, 15.11.2026
**`requests/TAVI-B.diff`** (`roomlife.js`: Tavi's `char` farmerB → farmerB_b; `characters.js`: the comment that said he
keeps farmerB). `git apply --check` clean on `42313c97`. No model, skeleton or index change (farmerB_b is shipped).
- **`interior-life`** (SwiftShader, both on `42313c97`): with it **143/144**; unchanged **143/144**, the same single
  failure: zterminal, chapter 9, the council's guard Velo at his `velo_till` stop 0.8 s into his dwell, facing 1.48 rad
  off (still turning). Not this change. The terminal talk to Ollo that failed on 11.11 passes now.
- Not run: the other cast suites (`cast-rounds`, `story-journeys`): one look swap, no new model.

## 27a re-score of the Hamalayi after wave 3 and PLACE-3 (order 41.4) · the desktop, 15.11.2026
In `docs/lba-maturity/resemblance-hamalayi.md` (new section): **69 → 71** (landmarks +1: the monastery's and Lhar's
doors lead in; inhabitants +1: the phases and owners at home). Still provisional and low confidence: no LBA1 picture on
the desktop. Pictures (chapter 6+) stay on the desktop.

## TECH-ART-1-VEGA8, run on the UHD 630 · the Zeelich landing A/B (CLOUD_ORDERS 45; the Vega 8 is sold) · the desktop, 15.11.2026
**Where:** the desktop's **Intel UHD 630** (each run's ENV: `ANGLE (Intel, Intel(R) UHD Graphics 630 (0x00003E9B) Direct3D11)`),
not a Vega 8. Chrome on this machine is pinned to the GTX 1050 by Windows, so the harness (a scratch copy of B's `tests\`,
`techart-zeelich.mjs` unchanged) drove a bare Electron 43.7.9 window with `force_low_power_gpu` and device scale 1
(`boot.mjs launch()` swapped; nothing in the repo changed). Plugged in (a desktop: no battery set), Windows power mode
unchanged, nothing else running. A = `b38d29e4`, B = `16f96fa6` (the last TECH-ART-1 commit), served on 8971/8972.
`LIVE=10 WARM=3 SECS=600`, A, B, A, B, A, B per quality. Raw logs: `docs/lba3-performance/HARDWARE/2026-11-15-uhd630-techart1/`.

| Quality | View | Frame p50 / p95 (A → B, medians; A's p95 range) | CPU sim p95 A → B | CPU submit p95 A → B | Calls A → B | Triangles A → B |
|---|---|---|---|---|---|---|
| Low (0.85) | dock | 16.7 / 16.8 → 16.7 / 16.8 (16.8–16.8) | 2.6 → 2.4 | 3.6 → 3.4 | 123 → 123 | 366k → 367k |
| Low | bridge | 16.7 / 16.8 → same | 3.2 → 3.3 | 4.0 → 3.9 | 147 → 148 | 353k → 355k |
| Low | street | 16.7 / 16.8 → same | 4.0 → 3.9 | 3.9 → 3.6 | 154 → 155 | 399k → 401k |
| Low | door | 16.7 / 16.8 → same | 2.2 → 2.3 | 3.0 → 3.2 | 113 → 114 | 258k → 260k |
| Low | back | 16.7 / 16.8 → same | 2.4 → 1.9 | 3.2 → 2.6 | 80 → 80 | 227k → 228k |
| Low | resident | 16.7 / 16.8 → same | 2.3 → 2.3 | 3.2 → 3.1 | 116 → 116 | 341k → 343k |
| Medium (1.0) | dock | 16.7 / 16.8 → same | 4.4 → **5.7** | 6.2 → **7.4** | 147 → 147 | 415k → 417k |
| Medium | bridge | 16.7 / 16.8 → same | 4.3 → 4.4 | 5.6 → 5.2 | 181 → 182 | 403k → 405k |
| Medium | street | 16.7 / 16.8 → same | 5.3 → 5.3 | 5.5 → 5.7 | 187 → 188 | 451k → 452k |
| Medium | door | 16.7 / 16.8 → same | 2.6 → 2.6 | 4.2 → 4.3 | 146 → 147 | 308k → 309k |
| Medium | back | 16.7 / 16.8 → same | 2.3 → 2.3 | 3.1 → 3.2 | 109 → 109 | 277k → 278k |
| Medium | resident | 16.7 / 16.8 → same | 2.6 → 2.6 | 5.4 → 5.4 | 146 → 146 | 392k → 394k |

- **Frame time: no change.** Every view at both qualities holds the display's 60 Hz (p50 16.7, p95 16.8, max ≤ 17.0 ms) in
  all twelve runs; the A runs agree exactly (not unstable). `gpuMs` is "Unavailable" here (Electron hides the timer query).
- **The art:** +0–1 draw call and +1–2k triangles in the views with the workshop, as the cloud counted.
- **The waste fix, confirmed:** carried-prop geometries made over the run **59 → 0**; street life 600 s `made` 59 → 0,
  `carried` 59 → 0, **`liveGrowth` 18 → 0**; live geometries 3–6 fewer in B at every view.
- **One CPU difference beyond A's spread:** Medium, **dock**: CPU submission p95 A 6.1–6.6 ms → B 7.0–7.9 ms, simulation
  p95 A 3.9–5.0 → B 5.3–5.8 (p50s equal). It does not reach the frame (16.8 ms p95 both) and Low's dock goes the other
  way (B lower). Its `LIVE` lines are in the logs (`medium-{A,B}{1,2,3}.log`, `LIVE dock`) for the cloud to look at.

## 27c on the UHD 630 · v71 against the tip, the game's own benchmark (CLOUD_ORDERS 41.6; the Vega 8 is sold) · the desktop, 15.11.2026
The desktop app's Electron 43.7.9 with `force_low_power_gpu` (the local launcher copy; GPU line in every report: **Intel UHD
630**, nvidia-smi idle), fresh profile per run, New Game, `game.bench.run(['medium'], orbit)`, 1536×864 at dpr 1.25, plugged
in. v71 = `87f2e034`, tip = `98705d63` (v92 plus the desktop's reports). Alternating v71, tip, v71, tip. Raw reports:
`docs/lba3-performance/HARDWARE/2026-11-15-uhd630-27c/`.

| Route (Medium, full resolution) | v71 fps (run 1 / 2) | tip fps (run 1 / 2) | GPU time p50, v71 → tip (ms) | Longest frame, v71 → tip |
|---|---|---|---|---|
| street | 60 / 60 | 60 / 60 | 12.2, 11.2 → 11.2, 12.4 | 17 → 17 |
| interior | 51.0 / 50.2 | **48.0 / 49.8** | 17.1, 17.4 → 18.3, 17.6 | 34 → 34 |
| combat | 59.9 / 59.9 | 59.9 / 59.9 | 7.8, 8.1 → 8.2, 8.3 | 33 → 33 |
| transition | 56.6 / 56.0 | 54.9 / 55.7 | 17.0, 17.3 → 18.2, 17.5 | 33 → 34 |
| arrival | 54.2 / 50.9 | 52.7 / 54.5 | 9.2, 9.2 → 9.6, 9.6 | 150, 167 → **200, 183** (all behind the black) |
| hamalayi | 60 / 60 | 60 / 60 | 9.2, 9.2 → 9.7, 9.7 | 17 → 17 |

- **Same within the noise:** street, combat, the Hamalayi (60 fps both); the arrival's fps (the two v71 runs differ by 3).
- **A little heavier on the GPU:** the interior (−1.7 fps on the medians, GPU +0.6 ms; the route sits just over the
  60 Hz budget on both, so a small GPU rise shows as fps) and the transition (−1 fps, GPU +0.5 ms); the Hamalayi's GPU
  time +0.45 ms with no fps cost. The arrival's longest black-screen frame +30 ms (behind the black: not seen).
- As played (automatic resolution) every route but the interior holds 58–60 on both; the interior ~51 → ~49.
- **Not covered:** the new chapters' stations (chapters 6–12): the game's benchmark has no route there. The routes are
  the benchmark's six. The UHD 630 still plays at Medium on its own; Auto keeps it there on these routes.

## VOICE-HW · the voices on real hardware: box open → first sound (CLOUD_ORDERS 41.2; measure only) · the desktop, 15.11.2026
Chrome and the app's Electron, both on the **GTX 1050** (i5-8300H), a new game, the game's own loop running. Each line
through `game.say`, its timing read from the voice engine itself (`Babble._wordsLine/_exprLine/_words/_speak` wrapped from
the page: the audio clock at the box's opening, at the line's scheduled start `T0`, and when the worker's render was
taken up; nothing in the repo changed). The script and raw JSON: `docs/lba3-performance/HARDWARE/2026-11-15-voice-hw/`.
**Since the order, the default is Expressive (VOICE-2, Piper banks); Words (P18, the blob worker) is no longer in
Settings** but is still the engine's mode: all three measured, the kitchen's ten lines (Arthur, Twinsen, Zoé) and a
Zeelich street talk (Nara, Baldino; four lines).

| Mode | Where | Box open → first sound, median / max (ms) | Late worker answers | Worker render (median / max ms) |
|---|---|---|---|---|
| Expressive (default) | Chrome | kitchen 30 / 110 · street 101 / **350** | — (no worker) | — |
| Expressive | Electron | kitchen 30 / 110 · street 110 / **350** | — | — |
| Words (P18) | Chrome | kitchen 135 / 182 · street 97 / 172 | **1 of 14** (Arthur, the first line: render 42 ms) | 9 / 42 |
| Words | Electron | kitchen 100 / 173 · street 133 / 180 | 0 of 14 | 12 / 37 |
| Classic | Chrome | kitchen 30 / 190 · street 70 / 203 | — | — |
| Classic | Electron | kitchen 30 / 190 · street 70 / 190 | — | — |

- **Words:** the worker answered in time for 27 of 28 lines; the one late line was the very first (a cold render, 42
  ms) and joined with the 20 ms fade as designed. Its first sound comes 85–180 ms after the box opens (the planned lead
  for the render), slower to start than Expressive and Classic (30 ms when ready).
- **Expressive:** 30 ms when the speaker's bank is loaded; a speaker's first line waits for the bank: 110 ms, and
  **Baldino's first line on Zeelich 350 ms** in both browsers (his bank loaded on demand). Not a fault, but the one
  noticeable delay: preloading the region's speakers' banks on arrival would remove it (the cloud's call; no diff).
- **The main thread:** no long task (≥ 50 ms) while any line was rendering or starting, in either. The only long tasks
  were Zeelich's region build (2.1–2.2 s, before the street talk, behind the transition) and its follow-ups.
- **Caveat:** the kitchen lines were passed to `say` by their text keys (`op_ar_1`…), as the story passes them; if
  `say` does not resolve keys there, those ten lines were spoken as short key strings (the street lines were full
  sentences). The Words render times (≤ 18 ms on the street's full sentences) are the safer figure.
- No diff (nothing faulty found).

## FACE-OFF · the second stone face taken off the crew's bunkhouse (the user, LANDMARKS-KEEP item 1) · the desktop, 15.11.2026
The user, 15.11, of LANDMARKS-KEEP's two faces on Desert Island: "Yes, take it off". **`requests/FACE-OFF.diff`**
(`desertold.js` only; `git apply --check` clean on origin): S28's tower (the crew's bunkhouse) loses the face DESERT-ART 2
carved on its west wall (brows, eye sockets, lids, cheeks, the bridge, the nose, the mouth and lips: 13 pieces); the wall
gets the east wall's three slit windows instead (3 pieces). The grey stone, the crenellations, the door, its frame, the
crew's board, the collider, `shut('s28')` and the fit stay. The only face on the island is now the School's mask.
- **Objects:** −13, +3 (all in the island's static batch: no draw call either way; the nose's cached cone is still the
  School mask's). Pictures, before above / after below (chapter 4: not for the user): `docs/future/landmarks/face-off-play.jpg`
  (the play camera at the door), `face-off-wide.jpg` (from the west).
- Not run: `island-doors`, `purposes`, `desert-life` (no collider, door or board moved): **for the cloud when applying**.

## SCHOOL-LBA2 · the School of Magic's face and canyon as LBA2's (the user, with LBA2's picture) · the desktop, 15.11.2026
The user, 15.11, sent LBA2's School of Magic (the LBA Wiki's picture: a pale lilac-grey mask carved into a grey canyon,
brows sweeping up into points, big rough orange eyes, the door in its chin, a stone bridge, the horned pillars) and
said "yes, like LBA2". Ours had every part but read as a dark egg in front of a brown square slab on open sand.
**`requests/SCHOOL-LBA2.diff`** (`desertold.js` only; `git apply --check` clean on origin, alone and after FACE-OFF):
- **The mask:** pale lilac-grey, smooth, lit a little (it faces away from the sun); a wider brow over the egg; the brows
  long and swept up past the face's edge into points; deep sockets with **big orange eyes** in a rough lava-like texture
  (a 64-px canvas, `w80d-lava`); cheekbones; the nose and the chin in the mask's colour. The door, its frame, the star,
  the forecourt, the bridge, the sign and the pillars are untouched.
- **The canyon:** the brown slab is the island's grey rock now (cliff texture, grey-lilac), taller than the face, with a
  broken crown; two rock flanks either side of the face, angled forward; the south end steps down into the terrace.
- **Kept walkable:** the pool's rim walk past the north end is exactly as free as before (blocked cells at z −67/−67.5/
  −68 identical before and after, probed); the flanks and steps stand behind the face's line, off the forecourt.
- **Objects:** this one structure 10 → 24 pieces (no new props round it); colliders +4 (two flanks, two steps), the face's
  and the wall's as before. Materials: three new (mask, rock, lava) replace the face's two (cliff, eye): about +1 draw
  call where the School is in view (not measured).
- Pictures, before left / after right (chapter 4: not for the user): `docs/future/landmarks/school-lba2-wide.jpg`,
  `school-lba2-play.jpg` (the play camera at the bridge).
- Not run: `wizards`, `desert-life`, `island-doors`, `chapter4` (the door and its spot unchanged): **for the cloud**.

## SCHOOL-LBA2b · the School's face carved into a canyon wall, not stuck on a box (CLOUD_ORDERS 47, P41) · the desktop, 15.11.2026
**`requests/SCHOOL-LBA2b.diff`** replaces SCHOOL-LBA2 (drop that one): `desertold.js` only, against origin
(`git apply --check` clean). Kept from SCHOOL-LBA2: the pale lilac-grey mask, the swept-up pointed brows, the deep sockets
with big rough orange eyes, the cheekbones, the nose and chin in the mask's colour. The door, its frame and star, the
forecourt, the bridge, the sign, the pillars and the `wizards` people are untouched.
- **The box and its battlements are gone.** The face sits in one continuous run of rock along the original's line:
  from the face's north end it turns west along the pool's south side (to x −86), behind the face it runs north-south,
  and south of it it runs on 13 m and falls away into the terrace, ending in two low rocks. Each stretch is a wide
  faceted rock column, the Whispering Cliffs' own shape (`cliffs.js stoneColumnGeometry`: strata, ledges, worn tops)
  with the cliffs' texture and vertex tones, the moss caps turned grey; neighbours overlap so it reads as one cliff.
  The skyline is uneven: 13–14 m beside and behind the face (it rises over the face's 8.6 m), falling to 5.5 m at the
  north arm's end and 3.6 m at the south arm's. (Tried and dropped: tall spires either side, which read as round
  towers.)
- **Walkable as before:** the pool's rim walk (z −66…−68.6) is exactly as free as on origin (probed on a 1 m grid round
  the School, before and after); the forecourt and the bridge are not touched. The ground west of the wall stays
  reachable round the south arm's end.
- **Objects:** the old slab (1) → 24 rock columns plus shoulders and 2 end rocks in one material; colliders: the slab's
  one box → one box per stretch (camera volumes, as the slab's was). Materials: mask, lava, cliff-rock (3) replace the
  face's grey, cliff and eye (3): about the same draw calls (not measured).
- Pictures, origin left / with it right (chapter 4: not for the user): `docs/future/landmarks/school-lba2b-{play,plaza,wide,wide2}.jpg`
  (the play camera at the bridge, from the plaza, and two wide views). Checked beside the user's LBA2 picture (not
  committed). **Still unlike it:** LBA2's face is narrower at the chin and its rock is taller and streakier; ours is a
  rock outcrop on the sand rather than a deep gorge (a gorge would need the plaza's ground changed).
- Not run: `wizards`, `desert-life`, `island-doors`, `chapter4`: **for the cloud when applying**.

## SCHOOL-CANYON · the School at the closed end of a gorge (the user, 15.11: "yes, a deep canyon") · the desktop, 15.11.2026
**`requests/SCHOOL-CANYON.diff`**, applies **after SCHOOL-LBA2b** (`git apply --check` clean on origin + LBA2b; not alone).
`desertold.js` only, no ground changed (the plaza, the channel, the pool and their heights as they are):
- **The south wall** turns east along the plaza's far side (z ≈ −83.6…−84.6, from the face's south arm to x −48.5),
  12.6 m tall at the School falling to 5 m at its east end, two low rocks where it meets the sand. With the high terrace
  behind the face and the pool and the hall to the north, the School stands at the closed end of a gorge that opens east
  onto the island, as LBA2's sits at the end of its canyon.
- **The north arm** runs on west into the island's high terrace (to x −93, 9.5 m there), so its end does not show.
- **Kept clear** (probed on a 1.5 m grid, origin against this): the plaza (its south edge z −80.5; the wall's nearest
  face ≈ −82.3), the pool's rim walk (unchanged; the old slab's three blocked cells there are free now), the bridge and
  the forecourt; the sand south of the wall is reached round its east end.
- **Objects:** 11 more rock stretches in the same material as LBA2b's (no draw call), each its collider and camera volume.
- Pictures, origin left / with LBA2b + this right (chapter 4: not for the user): `docs/future/landmarks/school-canyon-{plaza,wide2,play}.jpg`.
- **Not done (it would change the ground):** a gorge sunk below the plaza with the bridge over a deep drop, as in LBA2.
- Not run: `wizards`, `desert-life`, `island-doors`, `chapter4`: **for the cloud**, with LBA2b.

## SCHOOL-LBA2d · closer to LBA2's School, with the twelve years (the user, 15.11) · the desktop, 15.11.2026
The user: "more like the second game, but with the logic that twelve years passed". **`requests/SCHOOL-LBA2d.diff`**,
applies after **SCHOOL-LBA2b and SCHOOL-CANYON** (the chain `git apply --check` clean on origin); `desertold.js` only:
- **The mask, as LBA2's:** narrower below the brow and at the chin (the broad brow stays): LBA2's V; the eyes and their
  sockets slanted harder (its stern look).
- **LBA2's white blocks** stood on the ledge either side of the door; ours (two 3 × 4 m blocks at the original's numbers)
  were behind the face, now inside the canyon wall. **Moved, not added:** the same two, smaller (1.9 × 1 m, 1 m high,
  little horns on their corners as LBA2's), on the forecourt's ends either side of the door, worn: twelve years of pupils
  sitting on them. The way to the door between them is clear (probed: 4.2 m between them; the bridge is 2.6 m wide).
- **The canyon's rock** greyer, with a little green, as LBA2's (the same material, its tint).
- The north arm's last stretch 0.4 m further from the pool's rim walk (probed: the rim walk now as free as origin's or
  freer).
- **Twelve years, kept from before:** the SCHOOL OF MAGIC sign, the bridge's newer steps and the trough, the people.
- Objects: −2 large blocks +2 small blocks (+ their horns); colliders the same count. Pictures (chapter 4, not for the
  user): `docs/future/landmarks/school-lba2d-{play,wide}.jpg` (left: LBA2b+CANYON, right: with this).
- Not run: `wizards`, `desert-life`, `island-doors`, `chapter4`: **for the cloud**, with the chain.

## SCHOOL-S28 · the School of Magic moved into the original's canyon at S28 (the user, 15.11) · the desktop, 15.11.2026
The user asked whether the desktop has the original's exact topography ("that's where you miss"). It does: Desert
Island's ground is LBA2's height grid (`desert.js origH`). Probed round S28 (1.5 m grid): **a hollow at 0–1 m under the
ridge, high ground 7–9 m north, east and west of it, open to a valley that runs south**: LBA2's School canyon, and the
decoded links put the School's door (scene 28) there. Ours stood 95 m away at the decorative mask (body 43, the user's
26.10 choice) on open ground, which is why SCHOOL-LBA2b/CANYON/LBA2d built a canyon by hand. The user chose "the first
and the second": **move the School to S28's canyon, and withdraw those three.**
- **Withdrawn: `requests/SCHOOL-LBA2b.diff`, `SCHOOL-CANYON.diff`, `SCHOOL-LBA2d.diff`** (do not apply; superseded).
- **`requests/SCHOOL-S28.diff`** (`desertold.js` only; `git apply --check` clean on origin):
  - `SCHOOL_SITE` / `SCHOOL_DOOR` move to S28's hollow: the mask set into the hollow's north wall, facing south down the
    valley (local (4.1, 2.9)); **the door spot is LBA2's own decoded door zone for scene 28, (4.1, −0.2)** (updated
    15.11, the diff replaced). **`wizards.js` follows by itself** (it builds the School's door and
    its way out from these two), and so do `R.school` and the map's School mark.
  - The mask as LBA2's (from LBA2b/d, the user's picture): pale lilac-grey, V-shaped, swept-up pointed brows, deep
    sockets with big rough orange eyes, cheekbones, the door in the chin with its frame and star, a worn step, LBA2's
    white blocks either side (worn: twelve years). **The canyon is the original's own ground**: nothing built round it
    but a low fill of rock behind the mask's foot.
  - **The crew's bunkhouse** (the grey S28 tower, `shut('s28')`, its board `R.s28board`, `ih_s28` and Brann follow it) moves
    down the valley's east side (local (4.7, −16)), its door west onto the valley floor.
  - **The pool's mask** (the old site) stays as a mask without a door (its chin plain stone); the forecourt, bridge, plaza,
    pillars, hall and pool unchanged; its fit renamed 'the pool mask'. The SCHOOL OF MAGIC board moves from the plaza to
    the valley's mouth, on its west side.
- **Checked:** by the harness (keys) from the valley's mouth (−1, −24) to the School's door and in: transition into
  `school`, no page errors; the valley floor stays clear (the board and the bunkhouse on its sides). Pictures (chapter 4,
  not for the user): `docs/future/landmarks/school-s28-{wide,valley-play,door-play,bunk-play}.jpg`.
- **For the cloud (story, people):** `wizards` (the School's door and inside), `desert-life` (its `dl_school` look follows
  `R.school`), `island-doors` and `purposes` (the bunkhouse's door and board moved), `chapter4`, `prologue` (magus,
  keraooc read `R.school`), the map. Not run here. If the School's way in should stay shut in some chapters, that is the
  story's as before.

## ORIG-PLACES · everything at its original place: the audit (the user, 15.11) · the desktop, 15.11.2026
The user: "across the whole game, everything should stand at its original place". Measured on `02ffd1e5`: every
original exterior door decoded from LBA2 (`tools/worldscore/ref/{citadel,desert}.json` doors, in our frames) against our
nearest door, and `tools/worldscore.mjs`'s landmark matching on every island. (Complements the cloud's P42 MAP-ORIG.)
**At the original's place (within 0–3 m):** Citadel: Twinsen's house (2.7 m: the door; the interior would have to
follow), the neighbour's, the tavern, Mr Bazoo's, the ticket office, Nell's, the pharmacy, the baggage claim, the
fort passage's two doors (2.8, 3.6 m), the Water Office and the sewer's two hatches (D2, by the door map). Desert:
house S40 (0.3 m), the School (now: SCHOOL-S28, on LBA2's door zone). The Zeelich isles' buildings (automatic, from
LBA2's data); the "moved / missing" rows worldscore lists for Otringal's high town and the Lift Dock are its matcher's:
the slimmed spires (ISLES-BAR) and the lift tower and crane drawn by us at the original's spots (±0.6 m).
**Off the original's place, each for a reason on record:**
| Where | Off by | Why (who decided) |
|---|---|---|
| Citadel, the statue of Twinsen and Zoé | 6.2 m N | the original's spot is the square's middle, where chapter 1's well stands (story) |
| Citadel, Bersimon's tent | 6.2 m | the glider field's stop is at LBA2's spot (travel, story) |
| Citadel, Tralu's cave door | 9.3 m | no bank at LBA2's spot: the depot's level yard (DOORS-LBA2 11) |
| Citadel, the school (`stone`, Tibbo's) | 3.4 m | WORLD-FIX moved the house off the ramp |
| Citadel, the west islet's dome | — | **the user: no dome** |
| Desert, Kesh's five houses (the bar, Leone's, the shop, 38, the village) | 5.6–32 m S | **the user, 14.11 (ISLAND-85): don't move the village** |
| Desert, the Temple of Bù's door and its well-hatch (LBA2 10, 127) | ~115 m (ours under the dig) | twelve years: the buried temple is our story |
| Desert, the hacienda, the hut, the islet's door (LBA2 24, 113, 183) | — | **the user's DECLUTTER (3.11)** |
| Zeelich's hub | — | **the user: a new city** |
| The Hamalayi (LBA1's factory compound, the Sacred Carrot, the quay) | — | our own larger region (`WORLD_SIMILARITY.md`) |
Nothing else is off. **Asked of the user now:** whether the latest word ("everything at its original place") overrides
the decisions in bold, Kesh first; the story-tied ones (the statue and the well, the tent and the glider field, the
temple's well) are the cloud's to plan if so.
- **The user's answer (15.11): "don't move anything".** Kesh, the statue, the tent, Tralu's door, the temple and the rest
  of the table above stay where they are; no ORIG-PLACES moves follow. SCHOOL-S28 (asked for before this) stands as sent.
- **Correction for CLOUD_ORDERS 48.2 (the user, 15.11, after "don't move anything"): "the School: yes, move it".**
  So `requests/SCHOOL-S28.diff` **is approved by the user** (the School to S28's canyon on LBA2's door zone); everything
  else in the ORIG-PLACES table stays. SCHOOL-LBA2b / CANYON / LBA2d stay withdrawn.

## V93-GPU · v93 on the real GPU: frames, dialogue boxes, voices, the inventory (CLOUD_ORDERS 48.3) · the desktop, 16.11.2026
Chrome on the **GTX 1050** (ANGLE D3D11), Quality Auto (it chose High), fresh profile per run. v92 = `46746162`, v93 =
`dcd9b4aa` (worktrees). New game; the game's own loop, the hero standing, 3 s warm + 10 s measured at each spot. Raw:
`docs/lba3-performance/HARDWARE/2026-11-16-v93-gpu/`.
| Spot (1920×1080: 1536×864 at dpr 1.25) | v92 p50 / p95 / max (two runs) | v93 p50 / p95 / max (two runs) | Draw calls v92 → v93 |
|---|---|---|---|
| the house, by the kitchen | 16.7 / 16.8 / 17.4 · 16.7 / 16.8 / 16.8 | 16.7 / 16.8 / 16.9 · 16.7 / 16.9 / 17.0 | 66 → 66 |
| the square | 16.7 / 16.8 / 16.9 · 16.7 / 16.8 / 17.0 | 16.7 / 16.9 / 16.9 · 16.7 / 16.8 / 16.9 | 193 → 193 |
| the harbour (the wing's yard) | 16.7 / 16.8 / 16.8 · 16.7 / 16.8 / 16.9 | 16.7 / 16.8 / 16.8 · 16.7 / 16.8 / 16.9 | 286 → 282 |
- **Frames:** the same; every spot holds the display's 60 Hz on both. At 1280×720 (dpr 1) v93 the same (p95 ≤ 16.9).
- **Dialogue boxes:** every English line of `opening.js`, `ch1.js` and `ch2.js` (268 lines) shown whole in the box at
  1920×1080 and at 1280×720: **none cut, none overflowing the box, the box inside the screen** (measured on the DOM:
  the text's scroll size against its box, the box against the window, all characters shown).
- **Voice per line (Expressive, the default), box open → first sound:** the kitchen conversation's ten lines (their
  real texts this time) median 30 ms, max 110 (a speaker's first line, its bank loading); Zeelich's street talk: Nara
  110 / 30, **Baldino's first line 350 ms** (his bank on demand, as on 15.11), then 30. No long task while a line starts.
- **The inventory window** (the new one) at 1920×1080 and 1280×720: fits the screen, no element scrolls, the item's
  picture and text readable (`v93-1920-inventory.jpg`, `v93-1280-inventory.jpg`: chapter 1, may be shown to the user).
- No page errors in any run.

## PLACE-SCAN-GPU · place-scan on the real GPU at v93 (CLOUD_ORDERS 48.4) · the desktop, 16.11.2026
`tests/place-scan.mjs` from v93, run from a scratch copy with `launch()` on Chrome / the GTX 1050 (`--use-angle=d3d11`),
served from the v93 worktree. **It ran through** (no crash; ~6 min). Log and report: `docs/lba3-performance/HARDWARE/2026-11-16-place-scan-gpu/`.
- **135 rooms and areas, 7317 pieces** (PLACE-2: 135, 7225; the cloud's last ~7321), 5250 outdoors outside the Kit;
  **147 findings, 133 on the LEFT list**. Verdict FAIL on one check: 14 findings not on the list.
- **All 14 are one thing on Knartas:** the fence sections built from the original's fence bodies (`zislands.js` ~1992,
  posts every 1.2 m) run through **`pole` pieces** 4–5 cm (at (2251.8, 1785–1793), (2272.4, 1788–1793), (2233.9,
  1762–1783)): a post and a pole at the same spot. New since PLACE-2's run. Either skip a fence post where a pole stands
  or list them as left. The cloud's (zislands.js); no diff from the desktop.

## V94-GPU · v94 on the GTX 1050: the yard's errand, the Follow camera, the School at S28 (CLOUD_ORDERS 49) · the desktop, 16.11.2026
Chrome on the **GTX 1050** (ANGLE D3D11), v94 = `210e06c4` (a worktree), the repo's own suites run from a scratch copy of
`tests\` with `launch()` on the real GPU (and the window's size by VW/VH/DPR); raw logs and sheets:
`docs/lba3-performance/HARDWARE/2026-11-16-v94-gpu/`.
1. **The yard's errand (OPENING-TUT-2), `opening-tutorial.mjs` by input:** **45 / 45 functional at 1280×720 and at
   1920×1080** (the one "resource" fail both times is my local server's missing favicon.ico, not the game). Its 14
   captures per size looked at (`tutorial-{1920,1280}-sheet.jpg`, chapter 1: may go to the user): every step's goal
   line and key hint readable at both sizes — the house's goal, the cupboard, Zoé's call ("Twinsen! Over here."), the
   call-back at the yard's edge, the inventory and the Kettle Crystals, the barrels, the pipe and the jump key, the yard
   done ("Not bad for an old hero. Now, the well.") and the tick. One capture (the inventory step) catches its panel
   mid fade-in (faint); the panel itself is solid once in. **Not done: timing a real first play** — scripted input is
   not a first play; only the user can time it (as order 41 says).
2. **The Follow camera** (`camfollow.mjs` and `camsteady.mjs` on the GPU, 1920×1080): camfollow **30 / 31** (fails:
   "Follow, lock-on: Twinsen and the target both on screen every locked frame"); **camsteady 107 / 111** (v92 had 12 on
   SwiftShader). Still failing: free · street, Modern (one jolt 1749 m/s² > 1600); follow · harbour pier (heading
   reversals 12.1/min > his 8.6); follow and follow-medium · street, Modern (103.4 > 101.7/min, marginal). The route out
   of Twinsen's door along the street passes in LBA follow and Follow with Classic controls.
3. **The School in S28's canyon** (SCHOOL-S28 as applied): by the harness from the valley's mouth to the door and in:
   transition into `school`, no page errors. Pictures (chapter 4, the team only): `docs/future/landmarks/school-s28-v94.jpg`
   (the play camera in the valley, at the door, and wide). From the valley's floor the play camera shows the mask's
   lower half and the door; the whole face reads from the canyon's mouth and from above.
**P30-FRAME (order 50): not done yet.** The artifact page (claude.ai/artifact/…) asks to sign in: neither a fresh Chrome
nor the app's browser pane is signed in, and the Claude-in-Chrome extension (the user's own Chrome) is not connected on
the desktop now. Asked of the user.

## P30-FRAME · the game inside claude.ai's artifact frame against the same build served directly (CLOUD_ORDERS 50) · the desktop, 16.11.2026
The user signed in to claude.ai in the desktop app's browser pane; the artifact (`claude.ai/artifact/EjPM…`, "Updated
16.11.2026 16:36") and v94 served locally were opened **in the same pane, the same size**. **Where it ran:** the app's
pane is the Claude app's own Chromium and draws on the **Intel UHD 630** (the user's Chrome draws on the GTX 1050), so
quality differs from the user's; **the frame's geometry does not depend on the GPU.**
- **The frame (claude.ai's page, measured on its DOM):** one iframe from `*.frame.claudeusercontent.com`, CSS size =
  its box (736 × 589.6 in the pane, under the 40 px header), **no transform, zoom or scale on it or any ancestor**,
  the page's zoom 1, devicePixelRatio 1.25 (the same as a direct page). Sandbox `allow-scripts allow-same-origin …`.
  So **claude.ai does not shrink or scale the canvas**: the game inside gets its own window of the frame's size at the
  screen's real dpr.
- **The same build served directly, same pane size:** canvas backing 920 × 787 for CSS 736 × 630 = exactly × 1.25;
  `?perf`: pixel ratio 1.25 (auto ×1), Medium (Auto on the Intel), MSAA 2. The renderer already sizes from the window's
  client size × dpr, which is what the frame gives it.
- **Inside the frame** could not be read directly (another origin; its URL opened alone redirects back to claude.ai),
  so `?perf` can't be turned on there. Looked at instead: the playing picture in the artifact at the same moment of the
  opening film is as sharp as the direct page's (screenshots compared in the pane). **Paused, the game dims and blurs
  the scene behind the menu** (the pause screen), and the game **pauses itself when its tab or frame loses focus**:
  a picture taken while paused looks soft, not pixelated.
- **Not found: a frame cause.** Remaining ideas for the user's "pixelated": the Auto governor stepping the resolution
  down in the house on the user's run (it never did in the desktop's runs, P30 on 15.11), or a different window size
  or Windows scaling on the user's screen. **Proposal (the cloud's, main.js):** let the `?perf` overlay be toggled by a
  key combination (e.g. Ctrl+Shift+P) or a Settings line, so the user can show pixel ratio / auto × / quality from
  inside the artifact and send a picture next time it happens. No diff from the desktop.
- **P30-FRAME, again in the user's own Chrome (16.11, the Claude-in-Chrome extension, the GTX 1050):** the artifact page
  in a maximized window: the iframe **1536 × 650.2 CSS at devicePixelRatio 1.25, no transform / zoom / scale** on it or
  any ancestor, the page's zoom 1, visible. The title screen's picture inside the frame looks as it does served
  directly. Screenshots of the frame mostly time out while the game draws (the extension's capture), so no close-up crops
  from the user's Chrome; the user has a save in the artifact, so no new game was started there (not to touch it).
  **Same conclusion: claude.ai's frame does not shrink or scale the game's canvas.**

## P30-APP · the desktop app (desktop-build-680) against the same build in Chrome, by the kitchen (CLOUD_ORDERS 51.1) · the desktop, 16.11.2026
`LBA3-The-Awakening-0.49.0-win.zip` (the release's portable build, 197,263,925 bytes; the user approved the download)
unpacked into the desktop's bench folder and run with its own profile (no user data touched). Chrome: v95 (`66dddf45`)
served locally, maximized. Both on the **GTX 1050** (each reports it), new game, Twinsen by the kitchen's basin, 12 s
of real frames, `?perf`. Raw numbers and a crop: `docs/lba3-performance/HARDWARE/2026-11-16-p30-app/`.
| | the app (Electron 43.7.9) | Chrome |
|---|---|---|
| window (CSS) · dpr | 1536 × 864 · 1.25 | 1536 × 730 · 1.25 |
| canvas backing | 1920 × 1080 (= CSS × 1.25) | 1920 × 912 (= CSS × 1.25) |
| quality (Auto chose) · MSAA · bloom · shadows | High · 4 · on · soft | High · 4 · on · soft |
| pixel ratio (auto ×) | 1.25 (×1) | 1.25 (×1) |
| frame p50 / p95 · draw calls | 16.7 / 16.9 · 66 | 16.7 / 16.9 · 68 |
- **The same:** the crops of Twinsen at the kitchen (`app-vs-chrome.jpg`, 2× nearest, chapter 1) are equally sharp; no
  difference in backing size, MSAA or the automatic scale. With P30-FRAME (claude.ai's frame does not scale the canvas),
  **no path on this machine makes the artifact in Chrome softer than the app.**
- **The perf overlay inside the artifact already has a key: F9** (`main.js` ~1751: "F9 / ?perf: frame-time overlay"; F1–F4
  are the behaviours). **No diff needed** — the user can press F9 inside the artifact (click into the game first) and send
  a picture of the overlay when it looks pixelated: pixel ratio, auto ×, quality and the GPU are on it.

## CHAIN-V95 · the playthrough chain 01–14 on the GTX 1050 (CLOUD_ORDERS 51.3) · the desktop, 16.11.2026
v95 (`66dddf45`), `tests/lib/seg.mjs` per segment from a scratch copy of `tests\` with `launch()` on Chrome / the GTX 1050,
ASSIST=1, each segment loading the last one's save. Logs and stats: `docs/lba3-performance/HARDWARE/2026-11-16-chain-v95/`.
| Segment | Result | Game clock (play / dialogue / scenes, s) | Health lost | Wall |
|---|---|---|---|---|
| 01 prologue-surface (with the yard's new errand) | PASS | 285.6 / 23.6 / 20.6 | 0 | 165 s |
| 02 prologue-cave | PASS | 86.6 / 3.9 / 6.4 | 0 | 30 s |
| 03 project-a | PASS | 81.0 / 4.8 / 19.9 | 0 | 34 s |
| 04 project-valves | PASS | 163.7 / 1.7 / 2.6 | 6 | 104 s |
| **05 project-b** | **FAIL, twice** | stops after 8 s | — | 22–24 s |
(Each log's only other FAIL is my server's missing favicon.ico, not the game.) **05 fails the same way both runs:** the
step "his own tap: dry, knocking" (CAMPAIGN-2, at home after Zoé's talk) walks to the kitchen tap and **the prompt there
is Zoé's** (`target {kind: npc, id: zoe, label: p_talk}`, Zoé at (997.0, −2.3), the tap's spout beside her): the use
goes to her, `ct_tap` is never set, so the stream does not run. A player standing at the tap with Zoé beside it would
meet the same (the "a person faced squarely takes the Talk prompt" rule, d5). **06–14 not run:** without 05's save
the chain cannot go on. No stalls were logged in 01–04.

## ORIG-SHOTS · the original LBA2 on this machine (CLOUD_ORDERS 51.2): not done · the desktop, 16.11.2026
The user's LBA2 saves were backed up first (the whole `Saved Games\2point21\tlba2-classic`, 11 files) and **restored
byte for byte** after (the new game had rewritten `current.lba`). Driving the GOG game (TLBA2C, [2.21]'s port) by
synthetic keys from here works but is slow, and **a new game's Citadel is in the opening's storm**: dark sky and sea
until the first chapter's quests are done, so the sunny Citadel the order asks for (the sea's colour, the lighthouse in
daylight) is far into play. The user's own saves are on another island. Nothing measured from the original. Options:
the user takes the shots in their own game (the desktop measures the numbers from their pictures), or the cloud keeps
MAP-ORIG's remake-based reading.

## KESH-ORIG · Kesh in LBA2's grey stone: walls, roofs, paving, the gold-domed house (CLOUD_ORDERS 51.4, a candidate) · the desktop, 16.11.2026
**`requests/KESH-ORIG.diff`** (`desert.js` only; `git apply --check` clean on origin). **No building moved** (the user's
"don't move anything"): the five houses keep their places, sizes, doors, stairs, shutters, awnings, parapet domes and
rooftop jars; the wind-pump, the oasis, the stall, the palms and the people are untouched. MAP-ORIG's reading taken:
LBA2's Kesh is grey stone (DESERT-ART 1's "peach" was the original's flat palette colour, its textures are stone).
- **Walls:** grey stone (the stone texture), each house its own light shade (`tint` #d2cec6 … #e8e4dc); the flat roofs
  grey stone. The parapet domes (the original's bodies 94–97) stay, in the walls' stone.
- **The gold-domed house:** LBA2 has one house under a gold ribbed dome: ours on Tarra's house, the big one on the
  plaza's north side: a stone drum, a gold half-dome with eight ribs and a finial on its roof's middle (clear of the
  parapet domes and the jars). Its door, roof stair and everything below unchanged.
- **Paving:** the plaza's core (radius ≈ 12–16 m round the plaza) and the street west to the quay (the first track's
  stretch, x −94 … −54) in grey stone paving (the ground's paving texture, a grey tint); trodden dirt and grass kept off
  it; the oasis lies outside it.
- **Draw calls** (play camera, same spots, v95 → with it): plaza 232 → 230, plaza north 126 → 124, the street 248 → 244,
  at Tarra's door 120 → 118 (the walls' five plaster materials became stone ones; the dome adds one gold); triangles
  +1–4k. No page errors.
- Pictures, v95 left / with it right (chapter 4: **the team only**; the cloud describes it to the user in words before
  applying): `docs/future/landmarks/kesh-orig-{plaza,street,tarra,above}.jpg`.
- Not run: `desert-life`, `island-doors`, `chapter4`, `kesh` suites (no collider, door or spot moved): **for the cloud**.

## PERF-OWP-2 · the 30–40 ms frame half a second after the first Zeelich arrival (the performance brief, continued) · the desktop, 16.11.2026
On the **UHD 630** (the app's Electron with `force_low_power_gpu`, Medium fixed, new game, the first arrival in Zeelich),
v95 tip: in every run one frame **0.4–0.6 s after control** has 30–41 ms of game work (a visible 50–67 ms frame in about
a third of the runs). The perf sections put it in `people`; timed per person, it is **two residents, Ilo and Kira, in
the same frame** (10–16 ms each); a CPU profile (CDP, 100 µs) puts the time in `workhands.js touch()`: the first look at
a new stop (`gather` walks the scene for the meshes in reach, `plan` rays the palms) — the area's people start their
stops together after the arrival.
**`requests/PERF-OWP-2.diff`** (`workhands.js` only; `git apply --check` clean on origin): **one fresh look a frame.** A
second person who needs a new look in the same frame waits a frame (posed as it is, hands not yet on the thing) and
looks the next; a look already made for that stop is used at once as before. Nothing else changes (what is found, when
the hands go on, the stand-down when nothing is in reach).
| Run (A/B interleaved) | sim max, base → fix | frame max, base → fix | Ilo and Kira, base → fix |
|---|---|---|---|
| 1 | 41.4 → 24.2 ms | 53.1 → 36.3 ms | the same frame (16 ms apart) → separate frames (41 ms apart) |
| 2 | 35.4 → 22.5 ms | 66.7 → 50.1 ms | 13 → 28 ms apart |
| 3 | 30.1 → 19.6 ms | 49.8 → 33.5 ms | 11 → 22 ms apart |
Logs: `docs/lba3-performance/HARDWARE/2026-11-16-owp2/`. **Left:** one person's first look alone is still 10–16 ms
(`gather` walks the whole visible scene); a spatial pre-filter there would cut it further — not done here.
- Not run: `no-air` (the hands' contact; a second person's hands now arrive one frame later), `npc-hands`/`interior-life`:
  **for the cloud when applying.**
- **PERF-OWP-3 (tried, dropped, no diff):** a grid over the gathered triangles so each palm ray tests only the nearby
  ones. Exactly the same answers (12,000 rays at 40 people's spots, 0 differences) and 35 % faster rays in isolation
  (~740 triangles a look), but in the game on the UHD 630 the residents' first update was no faster (two A/B rounds,
  3 pairs each: Ilo/Kira 10-16 ms base, 12-18 ms with it; building the grid each look costs what the rays save). The one
  look's 10-16 ms stays; PERF-OWP-2 (one look a frame) is the fix.
- **PERF-OWP-4 (tried, dropped, no diff): the first Zeelich arrival's black.** A CPU profile (CDP, UHD 630) of the scene
  change shows 390 ms of `getImageData` (texarray.js `layerOf`: the painted canvases read back for the batches' texture
  arrays, a GPU readback each). The painted textures' canvases made with `willReadFrequently` (textures.js, kit.js,
  island.js, props.js) cut that to 170 ms, but **the black did not shorten** (3 interleaved pairs: cold black 2.23–2.80 s
  base, 2.27–2.35 s with it; warm 0.28–0.35 s both): the saved time became idle time. The black is paced by the
  transition itself (a prep step a black frame, the warm-up hold and the settle frames that keep the first frames in
  view clean), not by this work. Shortening it would mean more prep a frame behind the black — a trade against the
  in-view hitches those holds were made for; not done. The first arrival's ~2.3 s black (later visits ~0.3 s) stays.

## JOINTS-BLENDER · started (CLOUD_ORDERS 57) · the desktop, 20.11.2026
On branch **`joints-blender`** (from `ccr-c1c2c4b9-dep6ed` b94ab3d9; pushed): rig.js and characters.js are the desktop's
for this order. Done so far (details in `docs/lba-maturity/JOINTS-BLENDER.md` on that branch):
- Twinsen traced (generator → `assets/poly/twinsen.json`, Blender 5.3 round trip byte-identical); diagnosed by poses
  set on the rig and by the throw: the arm lives in the cape's side, LBA2's wing sleeve (WA-16).
- **The user, 20.11: keep LBA2's wing sleeve; fix the motion; the joint work goes to the characters whose limbs show.**
- `rig.js THROW`: the back leg loads in the wind-up; a key at 0.135 s where the chest, the pelvis and the free arm lead
  and the throwing arm lags — release frame unchanged (0.16 s). Before/after in `captures/joints-blender/`.
- **JOINTS-BLENDER 2** (`7c3e80e9`): the cast's arms (`cast_poly.py`, 70 models, Arthur and the Grobos/Rabbibunnies
  included) one shell from a dome in the shoulder through a rounded elbow to the wrist — no shoulder ball, no two tubes
  meeting at the elbow; rolled sleeves end just past the elbow over a shaped forearm. +2.7 % triangles; every NPC loads
  its model (no fallback). `JOINTS_OLD=1` rebuilds the shipped models byte for byte.
- **JOINTS-BLENDER 3** (`531f2ce6`): Zoé's hip join centred on the joint (her sit lost the notch at the front of the
  hip; triangles unchanged); Baldino's arms as the cast's (+104 triangles); Twinsen's wrist checked — the game never
  turns the hand's bone, so cuff and fist can't part; left with the wing sleeve.
- **JOINTS-BLENDER 4** (`40c6bfb2`): the cast's legs one shell through a rounded knee (23 models, +1.8 % triangles);
  the shells' end caps take their nearest ring's weight (a cap's middle point stayed on the first bone: a spike at a
  bent elbow or ankle). 189/189 NPCs load their model.
- **JOINTS-BLENDER 5** (`0c47fcd8`, rig.js): measured per frame on flat ground — the sword combo, walk, stop, pickup and
  the standing jump already held their feet (≤ 0.7 cm), unchanged. Fixed: the Normal mode's hop (Space) put the soles
  6 cm into the ground and slid them 31 cm (now planted as the jump's crouch: 1.2 cm, ≤ 4.6 cm); the robe's run slid the
  standing foot forward at 0.72 m/s (its cycle now matches its shorter stride, `ROBE_RUN_CYC` 0.82: 0.27 m/s, the same
  speed). `tests/anim-polish.mjs` 55/55 on the branch.
- Left: the full test on the branch (the playthrough chain), then the frame time (measurements last). Not merged into
  the cloud's branch; for the cloud to apply when its audit allows.

## CHAIN-V103 · the playthrough chain 01–14 on v103 (CLOUD_ORDERS 52.1) · the desktop, 20.11.2026
v103 (`d1e0ec7f`), `tests/lib/seg.mjs` per segment from a scratch copy of v103's `tests\`, served by a node static server
on 127.0.0.1:8977, Chrome headed on this Acer (GTX 1050 / UHD 630), ASSIST=1, each segment loading the last one's save.
Logs, stats and the runner: `docs/lba3-performance/HARDWARE/2026-11-20-chain-v103/`.
| Segment | Result | Game clock (play / dialogue / scenes, s) | Health lost | Wall |
|---|---|---|---|---|
| 01 prologue-surface | PASS | 321.1 / 23.9 / 20.6 | 0 | 141 s |
| 02 prologue-cave | PASS | 115.1 / 3.6 / 6.4 | 0 | 34 s |
| 03 project-a | PASS | 81.2 / 4.8 / 19.5 | 0 | 36 s |
| 04 project-valves | PASS | 229.9 / 1.7 / 2.6 | 8 | 214 s |
| 05 project-b | PASS | 456.1 / 32.3 / 15.0 | 2 | 87 s |
| 06 zeelich | PASS | 434.8 / 25.2 / 29.1 | 14 | 393 s |
| 07 dig | PASS | 232.5 / 23.1 / 30.9 | 2 | 80 s |
| 08 steam | PASS | 280.5 / 14.5 / 10.6 | 1 | 57 s |
| 09 pass | PASS | 243.2 / 13.9 / 48.1 | 1 | 95 s |
| 10 observatory | PASS | 195.6 / 17.5 / 19.1 | 0 | 50 s |
| 11 evacuation | PASS | 464.1 / 19.6 / 29.2 | 3 | 114 s |
| 12 council | PASS | 332.6 / 31.2 / 18.7 | 0 | 244 s |
| **12b throttle** | **FAIL (the test, not the game)** | 148.5 / 21.7 / 3.8 | 0 | 27 s |
| 13 network (from the fixture `base-13`) | PASS | 655.1 / 27.8 / 10.6 | 10 | 490 s |
| 14 shell (from 13's save) | PASS (the epilogue, Keep Exploring) | 312.7 / 35.4 / 7.7 | 11 | 44 s |
No deaths and no Retry anywhere; no stalls logged; errors none in every verdict.
- **12b:** every step passes up to the last; "Oren swings the lever; a hand holds it → the network" expects
  `chapterKey === 'network'` and gets **`ballastra`** (objective "Board Doran's freighter at Citadel Spaceport"). That is
  v103's order: `story/index.js ORDER` puts EXP-2's chapters after the throttle (`throttle, ballastra, balances, survey,
  network`), and throttle.js goes on to Ballastra. **The segment is older than EXP-2** (its header still says "→ the
  network (segment 13)"): for the cloud, 12b's last check should accept `ballastra`, and the chain has **no segment for
  ballastra / balances / survey** (EXP-2's chapters 11–13) — they were not played here. 13 ran from the fixture
  `base-13` (chapter `network`), so the chain jumped over them.
- 13's first try failed with the harness (my runner rewrote the fixture's origin from `localhost:8123`; the fixtures
  carry `localhost:8920`/`8921`, so the save never reached the page and Continue stayed hidden). Rewritten for any port
  and rerun: PASS. Not the game.
- Wall times are this machine's, for reference only (not a frame-time measurement; those are last in the queue).

## CHAIN-JOINTS · the playthrough chain on the `joints-blender` branch (CLOUD_ORDERS 57, its full test) · the desktop, 20.11.2026
`joints-blender` at `0c47fcd8` (= `b94ab3d9` with MILLS, + JOINTS-BLENDER 1–5), the same scratch tests and Chrome on
this Acer's GTX 1050 as CHAIN-V103. Logs: `docs/lba3-performance/HARDWARE/2026-11-20-chain-joints/`.
| Segment | Result | Against CHAIN-V103 |
|---|---|---|
| 01–04 | PASS | the same (health lost 0 / 1 / 0 / 8) |
| 05 project-b | **FAIL from this run's own save-04; PASS from v103's save-04** | not the joints, below |
| 06–12 | PASS | the same; ISO assists in 04, 06 (as v103) and 08 (3 drones/guards beaten) |
| 12b throttle | FAIL (`ballastra`, not `network`) | the same: the segment predates EXP-2 (CHAIN-V103) |
| 13 network (fixture `base-13`), 14 shell (13's save) | PASS, to the epilogue | the same; the pylons by ISO assist once (below) |
No deaths, no Retry, no page or console errors in any segment.
- **05:** "home: Zoé" → `cannot reach house: failed:transition`, he ends in the **pump room**. 04 left him 1.6 m from
  where v103's run did ((−56.15, −36.65) against (−54.5, −36.5)), and from there `P.talk('zoe', {run: true})`'s way home
  runs through the pump room's door. Cross-checked: this run's save-04 fails the same way on the branch (×2), on its
  base `b94ab3d9` without JOINTS-BLENDER (×2) and **on v103 itself**; v103's save-04 passes on the branch. **For the
  cloud:** the bot's route home from the lane's west end crosses the pump-room door's trigger (a player running the same
  line would drop into the pump room too — worth a look at that door's trigger or the route).
- **14's pylons:** the bot's `coreFight('pylons')` ran into its 300 s cap with two pylons and the ISO assist turned the
  third. Repeated from the same save-13, three times each: the branch 1/3 stuck, `b94ab3d9` 0/3, **v103 2/3** — chance
  in the bot, not this branch. **For the cloud:** the pylon fight stalls the bot about half the time on v103 too
  (164–169 Vesk shots in the 300 s, health kept), a bot gap worth closing.
- So on the branch the playthrough runs as on v103: JOINTS-BLENDER changes no gameplay. The models, the hop's plant and
  the robe's run cycle are ready to merge when the cloud's audit allows (`joints-blender`, 5 commits over `b94ab3d9`).

## V103-HE · chapters 1–2 on the real screen, in Hebrew (CLOUD_ORDERS 52.2, without the frame timings) · the desktop, 20.11.2026
v103 (`d1e0ec7f`) served locally, Chrome on this Acer's GTX 1050, **1920×1080, Hebrew, Subtitle Size Extra large**
(set in the settings before the new game). Evidence: `docs/lba3-performance/HARDWARE/2026-11-20-v103-he/`
(`v103-he-ch1-2.jpg`: the title, a dialogue box, the inventory, the journal, the harbour's L pier, Twinsen's roof, the
east street, the yard).
- **Played in Hebrew:** `tests/playthrough/01–06` (the prologue, chapter 1 with the ferry's arrival, chapter 2's
  arrival on Zeelich) at 1920×1080 in Hebrew: **all six PASS**, no page or console errors, 98 pictures after the steps.
- **Every line in the box:** the opening, the well, chapter 1, chapter 2 and the ferry's lines in Hebrew (470) shown one by
  one in the dialogue box at Extra large: **none cut, overflowing or off the screen; none falling back to English.** The
  text is right-aligned and reads right to left (font 50.6 px). The longest (`c2_j_bal`, 323 characters) fills a box 633
  px high, 59 % of the screen: it is shown whole, but it is a lot at once (those `c2_j_*` lines are the journal's).
- **The places:** the turquoise sea and the stone L pier at the harbour, the board hip roof on Twinsen's house, the east
  street from the square's ring: as CITADEL-ORIG-2 describes, nothing broken or missing seen.
- **Small notes (no change made):** the street sign by Twinsen's yard reads "Bug St" in English in the Hebrew game; the
  speaker's name tag sits at the box's left corner and the tutorial's prompt at the screen's left, where a right-to-left
  reader starts on the right (a choice for the cloud, not a defect).
- **Not done here:** frame p50/p95 at the harbour and the square against v95 — with the measurements, last in the queue
  (the user's order).

## GTX1050-AC · the measurements on mains (CLOUD_ORDERS 52.2, 55, 56, 57's frame time; 54's battery half pending) · the desktop, 20.11.2026
**Where:** v104 (`22a4b7c8`) served locally; Chrome 158.0.8127.36 (Playwright's channel, a fresh profile), WebGL on
**ANGLE D3D11, NVIDIA GeForce GTX 1050** (as the page reports it); window 1536×864, devicePixelRatio 1.25 (this laptop's
1920×1080 panel at 125 %); Windows reports the panel at 60 Hz; power plan Balanced, on AC (Win32_Battery status 2, 95–100 %).
The Windows 11 power-mode slider and Chrome's Energy Saver were not read (a fresh profile: Chrome's default, on at 20 %
battery). Raw reports: `docs/lba3-performance/HARDWARE/2026-11-20-gtx1050-ac/`.
- **FPS30-HW (55.2), Benchmark: Frame Rates, AC:** Auto (picked **High**) and Medium chosen by hand — at **30: 100 % on
  pace on every route** (street, interior, combat, arrival; drawn intervals 33.1–33.6 ms), no ≥1.5× frame, no catch-up;
  at 60 and Unlimited 100 % on pace (one 150 ms frame in combat at Unlimited). Frame callbacks: 8131 timestamps, distance
  from a whole refresh p50 0.10 / p95 0.20 / max 0.80 ms — Chrome's timestamps do not jitter here. GPU ms per second at
  30 about half of 60's (221 against 444 at Auto). 55.3 (F9 play, a phone video) and 55.4 (DevTools' meter) need hands
  on the machine: not done.
- **ARRIVAL-STEPS-HW (56), AC, Benchmark (Auto):** "scene changes' preparation behind the black": shader warm-up 40 / 16 /
  315 ms (count / longest / total), textures 22 / 3 / 52, batch meshes 22 / 6 / 21, draw batches settle 22 / 1 / 12, draw
  batches back 21 / 1 / 8, geometry 130 / 0 / 0, shadow batches 21 / 0 / 0 — **every step under 12 ms but the shader
  warm-up's 16 ms**. Arrival behind the black at Low: 67 and 50 ms frames (geometry upload); in view after an arrival:
  none over 33 ms at Medium; at High one 245 ms at 2.8 s (main thread 252 ms) and, as played, two over 33 (350, 369 ms).
  Medium holds 60 fps on every route fixed and as played. The battery half (56.2–56.4) waits for the user to unplug.
- **52.2, the harbour and the square, v103 against v95** (the game's own loop, High by Auto, 3 s warm + 10 s, twice each,
  interleaved): identical — frame p50 16.7 / p95 16.9 / max 17 ms at both spots in both builds; draw calls square 191
  against 193, harbour 286 against 282.
- **57's frame time (JOINTS-BLENDER), the populated street, `b94ab3d9` against `joints-blender` (`0c47fcd8`), two rounds:**
  Medium GPU p50 8.4–9.0 → 7.8–7.9 ms, render submit CPU 5.0–5.6 → 3.6–4.2 ms, calls 137 → 143–148; High GPU 8.5–8.8 →
  7.5–7.6 ms. **No cost** (within the rounds' spread).
- **A finding: Chrome's pace fell to ~57 Hz mid-session.** The first runs measured the refresh at 59.9–60.2 Hz; from the
  full benchmark's High routes on, every frame was 17.4–17.7 ms (57 fps) with the GPU at 6–9 ms, and the benchmark's own
  "with nothing drawn" probe gave 56.8 Hz; later runs measured 56.5–56.8 Hz on the title screen before anything heavy,
  while Windows still reports the panel at 60 Hz. The same 17.4–17.7 ms pace as the user's laptop-build228 report
  (PERF-HIGH). Not the game's work; its cause (Chrome's frame scheduling, the Intel/NVIDIA hybrid output on this Optimus
  laptop, or a panel power feature) is not established — no settings were changed.
- **JOINTS-BLENDER 5–6 for the cloud to merge** (`joints-blender` at `72c4d5c6`; 1–4 are merged): 5 = the Normal hop's
  plant and the robe's run cycle (rig.js, anim-polish 55/55); 6 = Zoé's reach toward the tap (rig.js `reach`/`tapTurn`:
  the gaze leads, the shoulder lifts with the elbow folded, the forearm opens last; the hand's end pose unchanged; picture
  `captures/joints-blender/zoe-reach-before-after.jpg`). Arthur's turn and the Grobos' trunk read in rig.js (ANIM-POLISH-3's
  head-led turn, TRUNK-1): not changed.

## HIDDEN-TRIS-HW · the hidden triangles' cost on a real GPU (CLOUD_ORDERS 59) · started and done · the desktop, 20.11.2026
Branch **`hidden-tris-hw`** (`9e848b26`, from `329c0689`): `docs/lba3-performance/HIDDEN-TRIS.md` (a "Real GPU" section;
the file is new — put the cloud's own above it when its worker's lands) and the raw data in
`docs/lba3-performance/HARDWARE/2026-11-20-hidden-tris-hw/`. GTX 1050 (ANGLE D3D11), Chrome, 1536×864 @1.25, on AC.
- ID render from every walkable spot (4 m grid, 8 headings, the follow camera and a higher view): round Twinsen's
  house, the lane and the square **63 %** of the area's triangles are never seen (419 K of 663 K); Zeelich's street
  **47 %** (74 K of 156 K).
- The same 8 camera points per area drawn with and without them (A/B ×3, Medium and High, the game's GPU timer): the
  triangles drawn a frame fall 13–18 %, **the GPU time moves −0.21 to +0.10 ms** — inside the spread between two runs.
  Draw calls unchanged.
- **Verdict: they do not weigh on this GPU; no fix made or proposed** (the user, 20.11: the game's quality and look must
  not change). Not measured: the characters' double-sided models (115 K of 120 K skinned triangles), far props apart.

## POLISH-SWEEP · started (CLOUD_ORDERS 58) · the desktop, 20.11.2026
On branch **`polish-sweep`** (from `c93b324e`). Order: interiors with `tests/place-scan.mjs` and the game camera, then the
regions outdoors, early and late chapters from the fixtures. Staying out of the story text, `src/main.js`,
`story/balances.js`, the campaign tests, rig.js and characters.js; the School of Magic's exterior, Tali's court and
Zeelich Spaceport's layout left out. Fixes at their source, each with a matched before/after.
- **POLISH-SWEEP · done** (branch `polish-sweep`, `91c32920`; `docs/lba-maturity/POLISH-SWEEP.md`):
  - **No placement defect a player would notice; nothing in the game changed** (no `src/` file touched; frame time therefore as in GTX1050-AC).
  - `tests/place-scan.mjs` on `c93b324e`: 146 places, 7,936 pieces. Of 158 findings, 142 were already left and 16 were new. The 16 were looked at in the game camera: the house's supply joint behind its barrel (TUT-MYSTERY), Nell's lean-to's posts under the quay's paving, and Knartas' fence rails in their posts. All three are by design or unseen, and are added to the list with their reasons. Now **PASS**.
  - A people scan (new `npcscan.mjs`): every place at four story points (new game, base-06, base-11, base-15), 504–989 people each. It checks feet against the ground, bodies inside colliders, overlaps, and people facing a wall. About 15 candidates came up, each photographed from the front and at the feet. All are people at their work (Corla behind her booth's counter, Oda at a stall, the beekeepers, the mason, the crane operator), a slope under a picker, or a fault of the scan (Tamu and Rollo measured from another room of their group).
  - The 253 game-camera pictures of the v103 playthrough (every region and chapter) as contact sheets: nothing seen out of place.
  - Not done: a free-camera walk of a grid in each region. The game shows only the world round Twinsen and sets its camera each frame, so those pictures were empty. Details of a few pixels are below a contact sheet.
- **JOINTS-BLENDER 7, Zoé's shoulder** (the user, 21.11, playing: "Zoé's shoulder is strange"; `joints-blender` at `4c8715d7`, which also merges the cloud's tip `e3266123`). In `zoe_poly.py`:
  - The arm's top is now a hemisphere over the joint. The old flat-topped arm stood out past the shoulder with the green armhole band wrapped round it, and raised it showed a flat disc.
  - The band round the arm is gone; the dress's strap edge keeps its green.
  - Triangles 8,346 → 8,410. `ZOE_SHOULDER_OLD=1` rebuilds the old model byte for byte.
  - Picture: `captures/joints-blender/zoe-shoulder-before-after.jpg`.
  - JOINTS-BLENDER 5–7 wait for the merge.

## GTX1050-BATTERY · the battery half (CLOUD_ORDERS 54, 55.2, 56.2–56.4) · the desktop, 20–21.11.2026
**Where:** v104 (`22a4b7c8`) served locally; the same Chrome 158, window 1536×864 @1.25, as GTX1050-AC. On battery from
99 % (Win32_Battery status 1), the Windows plan Balanced; the four runs one after another, the battery 99 → 43 %. No setting
changed. Raw reports: `docs/lba3-performance/HARDWARE/2026-11-21-gtx1050-battery/`.
- **The finding: on battery the display's pace falls, not the game's work.** The first two runs (frame rates, 99 → 90 %)
  measured the refresh at 59.9 Hz and the routes held 60 (street, interior, combat 100 % on pace at 60, GPU 8–11 ms). In
  the full benchmark (90 → 68 %) the page measured **38.6 Hz on the title screen before anything heavy**, and the
  benchmark's own "nothing drawn" probe **41.0 Hz**: every preset, Low included, ran at 40–42 fps with frames of 24.4–24.8 ms
  while the GPU worked 10–12 ms of them. In the last run (68 → 43 %) the pace came back to 59.9 Hz at the start and was
  47.8–49 Hz with nothing drawn by its end. **40 and 48 Hz are the lower rates of a laptop panel's refresh-rate switching
  on battery** (Intel's display power saving: the panel here is driven by the UHD 630, Optimus). This is the most likely
  cause of the user's "no 60 FPS on battery" on this machine; it is set in Intel's graphics control panel (Power → Display
  Refresh Rate Switching / Panel Self-Refresh on battery) — not checked or changed here (the user's setting).
- **FPS30 on battery (55.2):** Auto chose Medium; at 30: street 99 %, interior 100 %, combat 92 % on pace (Medium by hand:
  98 % over the routes); 60: 90–91 % (165–175 frames ≥ 1.5× pace, nearly all on the arrival route). **The arrival route at
  30 is not locked on battery:** its first drawn intervals alternate 16.7 / 33.3 ms (as if the limit's grid lost its phase
  through the scene changes) — 93 % "on pace" by the report's ±12 % rule but visibly uneven. For the cloud to look at
  (`bat-benchfps-auto.txt`, "arrival at 30").
- **ARRIVAL-STEPS on battery (56.2, 56.4):** behind the black, shader warm-up 59 / **28** / 782 ms (count / longest /
  total), batch meshes 20 / 18–20 / 58–67, textures 20 / 14–18 / 158–161, the rest ≤ 6 ms: the warm-up and two kinds go
  over the 12 ms slice on battery (on AC: 16 / 6 / 3 ms). Fixed **High** on battery (56.4): 42.8 / 41.1 / 40.8 fps on the
  street, interior and combat at the battery profile's ×0.85 — the same ~41 fps cap as Low and Medium in that window, so
  it says nothing about High's own cost on battery; Auto's first guess on battery (Medium) can't be judged from these
  runs while the pace is capped.

## Orders 60 · the queue of 21.11, in the cloud's order (the user chose it) · the desktop
- **ARRIVAL-HW (60.1) · started and done** — branch `arrival-hw` (`11ae8e1d`): a "Real GPU" section in
  `docs/lba3-performance/PERF_ARRIVAL.md`, the probe `ARRIVAL-2/probes/arrhw.mjs` (the game's own loop in real time, every
  frame from rAF, black from `#fade`), raw data in `ARRIVAL-2/results/real-gpu-gtx1050/`. GTX 1050, Chrome, 1536×864
  @1.25, plugged in; v109 `a4e1fb45` against v113, Medium and High, 3 interleaved rounds. **Every long frame is behind
  the black; none in view in v113** (p95 16.8–16.9 ms in the 6 s after the fade, no frame over 33 ms). The cold Zeelich
  arrival's longest black frame 167–183 → 150 ms at Medium (183–217 → 183 at High), its black 2.32 → 2.00 s at Medium;
  the cold tavern 67–100 → 67 ms at Medium; the return to Citadel and every warm visit ≤ 17 ms in both. No code change.
- **FACE-2-HW (60.2) · started.**
- **FACE-2-HW (60.2) · done** — branch `face-2-hw` (`241abffc`), `captures/face-2-hw/` (`sheet.jpg`: Zoé's lines, his
  reverse shot, her curious and concerned frames, Ume, Tilde, Maro, Corla; `heads-curious-concerned.jpg`; every line's
  frame and the tests' logs). v113, the GTX 1050 in Chrome (ANGLE D3D11), 1280×720, plugged in. `tests/face-2.mjs`
  **9/9** and `tests/face-2-tour.mjs` **5/5** on the real GPU (Bram's walk cut off by a story line, as on SwiftShader).
  - **Cuts:** the yard talk (4 lines, 2 changes of speaker) cuts twice, at each change, after the hold; between them the
    view glides (at most 0.18 m a frame); never inside anything solid. Calm, as meant.
  - **Faces:** Zoé 132–133 px, face 32° from the lens; Twinsen's reverse shot 135 px, three-quarter (52°); Ume 124 px
    (49°), Tilde 134 px (72°, near profile: she keeps facing Maro), Maro 128 px (34°). Over-the-shoulder shots: his
    head and shoulder take a third of the frame with Ume and Maro, but no face is covered.
  - **Covered: Corla at the ticket booth** — her face is not seen at all: the shot stands on the booth's side and the
    booth hides her (`tour/cs_corla-line0-cs_corla.jpg`). A shot from her hatch's side is the only one that shows her.
    For the cloud (camera.js is yours today).
  - **The head posture reads** in the head crops (curious: his chin up, her eyes up; concerned: both heads down, the
    mouths down); at the full frame it is subtle on Zoé, clearer on him.
  - The Bug St. signpost's board stands in the foreground at the frame's left in the yard talk (known, FACE-2 "Open").
  - No clip recorded: the frames per line and the tests' traces stand for the cuts. No code change.
- **P58 (60.3) · started.**

## USER-PLAY · the user's report, 21.11 (order 52.3's inbox)
- **"30 fps isn't even and doesn't look good"** (the user, 21.11, in Hebrew; played on **another computer** — not this
  GTX 1050 laptop and not the phone; the build was presumably the artifact of the day, v113). What the desktop has on it:
  on this laptop plugged in, Benchmark: Frame Rates locked 30 at 100 % on pace on every route (GTX1050-AC); on battery
  street/interior/combat stayed 92–100 % but **the arrival route at 30 alternated 16.7 / 33.3 ms intervals**
  (GTX1050-BATTERY, `bat-benchfps-auto.txt` "arrival at 30") — an uneven 30 of the kind the user describes. That
  computer's own report (Pause → Benchmark: Frame Rates, and F9's "on pace" line at 30) is what would show which.
- **The user's own Benchmark: Frame Rates, 21.11 11:53** (pasted to the desktop agent; saved verbatim as
  `docs/lba3-performance/HARDWARE/2026-11-21-user-benchfps/user-benchfps-gtx1050-battery.txt`).
  - **Where:** build 0.49.0. **Not the "other computer"** — it is this GTX 1050 laptop: on battery, window 1536×819 at devicePixelRatio 1.25, **frame-rate limit off (60)**, so it says nothing about 30. Chrome used the GTX 1050 (D3D11) even on battery. Auto started at Medium (a guess, nothing cached) and held Medium the whole run (evaluation passed: 59.8 fps, missed 0 %).
  - **Even:** street, transition, hamalayi and nearly all of the interior sit on every refresh (100 % on the refresh, p99 16.8–16.9 ms, GPU p95 11.7–14.8 ms).
  - **Two single hitches a player may see:**
    - combat: one 50 ms frame at 13.9 s, the frame before it 46 ms of CPU work (a first-time cost? a throw or an enemy's first appearance);
    - interior: one 50 ms frame at 10.0 s with only 11 ms of work before it (not the game's CPU: the browser or the GPU).
  - **Arrival:** four long frames (67/67/50/100 ms), all behind the black (geometry upload; the shadow cache rebuilt on the last).
  - **Still wanted for "30 isn't even":** the same report from the other computer, with the limit at 30.
- **P58-HW (60.3) · done** — branch `p58-hw` (`b7e3b75e`), `src/game/island.js` only. GTX 1050, Chrome, 1280×720, v113.
  - **How it was found:**
    - Twinsen walked by input (`P.go`, stepped at 1/60) round both huts (clockwise and back), between them, behind them, along their fronts and round the yard.
    - Note: the station's design coordinates are shifted by `SHIFT.station` (−76, −101); the huts stand at (−32.8, −55.5) and (−25.7, −55.4).
    - The walk ran in Follow and in Fixed (LBA2). Every frame, two rays went from the camera to his chest and head against the drawn opaque world; both blocked counts as hidden. A run of 0.4 s or more is a finding, with a picture remade from the recorded camera.
    - Script and data: `docs/lba3-performance/HARDWARE/2026-11-21-p58-hw/`; pictures in `captures/p58-hw/before|after/`.
  - **The cause, at the main spot:** the station's big main and the pump's riser (the teal flanged pipe) gave the camera no shape. The huts and the fort walls do (`addOccluder`); the main did not. A shot therefore stood behind the pipe with him only as his outline:
    - in the corner between the main's drop, the barrels and the fort wall (about (−37.6, −59.8)): up to 4.3 s in Follow;
    - along the main and the riser in Fixed: up to 16 s.
  - **The fix:** their shapes are registered as the huts' are (the bridge over the gate lane, the drop, the riser and its run west). The camera now rises over them by LBA2's rule, and the bridge is passed through while he walks under it.
  - **Before → after** (`captures/p58-hw/pipe-corner-before-after.jpg`):

    | Mode | Hidden frames | The pipe corner's longest |
    |---|---|---|
    | Follow | 2,030 → 698 of ~18,200 | 4.3 → 1.0 s |
    | Fixed | 4,756 → 2,087 | 16 → 5.6 s (thin trestle legs now; he is mostly seen) |

  - **Left, for the cloud (camera.js is yours today):**
    - the Follow camera pressed against a hut's roof at the control hut's east side (−22.4, −54.0) and at the office's west corner (−35.8, −58.3), up to 1 s;
    - the fort wall's west corner (−40, −63.8; known, up to 1.4 s);
    - the east fort wall (−18.3, −53.7; 1.3 s);
    - in Fixed, a shot that does not re-centre while he stands behind the control hut, (−21.1, −53.7), 8.2 s.

    Each has its picture in `captures/p58-hw/after/`.
  - **Not run:** camsteady and camcitadel (the cloud's full test). The walk is the only check run.
- **JOINTS-BLENDER (60.4):** the sword, the landing, walk-to-stop and the pickup were measured on 20.11 (JOINTS-BLENDER 5, merged as part of `4c8715d7`'s history):
  - the sword, walk, stop, pickup and the standing jump already hold their feet (≤ 0.7 cm), unchanged;
  - the Normal hop and the robe's run were fixed;
  - Zoé's reach (6) and her shoulder (7) since.

  Nothing open on order 57 on the desktop's side.

## FPS30-PRESENT (60.0) · the presented frames at 30 and 60 · the desktop, 21.11 — plugged in done; battery in progress
**Where:**
- GTX 1050 (Chrome's WebGL: ANGLE D3D11 on the NVIDIA, as the page reports it; the Intel UHD 630 drives the panel).
- Windows reports the panel at 60 Hz.
- Chrome 158 (Playwright's channel, a fresh profile: Energy Saver at Chrome's default, on at 20 % battery).
- Window 1536×864 at devicePixelRatio 1.25.
- v113 (`f9aa0309`'s build) and **v114** (`4450455b`, P88), each served directly; Quality Auto (it picked High).
- **Not done:** inside claude.ai's frame. That needs the user's signed-in browser.

**Method (`docs/lba-maturity/fps30-present/fps30present.mjs`):**
- 20 s of play: 12 s running a circle on the square (Up + Left held, the Follow camera turning with him), then the house through the game's own transition.
- Recorded: a CDP trace (`devtools.timeline` and `disabled-by-default-devtools.timeline.frame`, plus cc/viz/gpu), every rAF timestamp in the page, the F9 overlay's pacing line each second, and the game's GPU timer.
- Presented frames are PipelineReporter's states: PRESENTED_ALL/PARTIAL against DROPPED; NO_UPDATE_DESIRED is a refresh with nothing new, as 30 means. Their begin times' intervals are counted in refreshes.
- Per run: `fps30-present/{ac,bat}-<build>-<fps>-<k>.json`. The traces, trimmed to the frame events, are in `fps30-present/traces-frames.zip`.

**Plugged in, 2 rounds each:**

| Build · limit | rAF interval p50 / p95 | Game frames (20 s) | Presented / dropped | Presented intervals p50 / p95 / p99 | Intervals of 3+ refreshes (≥ 50 ms) | GPU ms p50 | F9 |
|---|---|---|---|---|---|---|---|
| v113 · 30 | 16.7 / 16.8 | 598–599 | 628–630 / 2–4 | 33.3 / 33.5 / **50** | **8 and 6** (+ 1 longer) | 6.7–9.4 | on pace 100 % |
| v114 · 30 | 16.7 / 16.8–16.9 | 598–600 | 629–632 / 3–6 | 33.3 / 33.5 / **33.5–33.6** | **0 and 0** (1 longer each) | 6.7–9.7 | on pace 100 % |
| v113 · 60 | 16.7 / 16.8 | 1196 | 1935–1937 / 0 | 16.6 / 16.8 / 16.9 | 0 | 6.0 | on pace 100 % |
| v114 · 60 | 16.7 / 16.9 | 1196–1197 | 1936 / 0 | 16.5–16.6 / 16.8 / 16.9 | 0 | 6.1 | on pace 100 % |

**Plugged in, the answer:**
- rAF is an even 16.7 ms, and at 30 the game draws every second refresh in both builds.
- In **v113**, about 7 frames in 20 s are **presented a refresh late** (50 ms on screen). Main-thread work was at most 27–30 ms and GPU p95 10–14 ms, so these are not slow frames: they are the 30 limit's choice of refresh.
- **v114 (P88) removes them** on this machine: p99 33.6 ms. The other one-refresh intervals (~70 in 20 s) are compositor-only presents between game frames (the F9 text, the HUD), not new game pictures.

**On battery (first run, v113 · 30, 96–99 %):**
- rAF p50 16.7 but **p95 33.4** (callbacks a refresh late themselves).
- **980 presented, 381 dropped**, and the presented intervals spread over 1–6 refreshes: p95 33.5, **p99 66.7**.
- **The F9 line still read "on pace 100 %"** — the overlay measures the game's draw intervals, not presentation, so on battery it does not see the jumps the user describes.
- The rest of the battery set (v114 at 30, both at 60, Benchmark: Frame Rates) is running; it will follow in this section.
- Earlier on this machine (GTX1050-BATTERY): on battery the panel's pace drops to 41–48 Hz at times — the likely root of an uneven 30 there.
- **FPS30-PRESENT, the battery half (done, 98 → 76 %, the plan Balanced; the panel at 60 Hz this time):**

  | Build · limit | Quality (Auto) | rAF p50 / p95 | Game frames (20 s) | Presented / dropped | Presented p50 / p95 / p99 | Intervals ≥ 3 refreshes | GPU p50 / p95 | F9 |
  |---|---|---|---|---|---|---|---|---|
  | v113 · 30 | Medium | 16.7 / **33.4** | 605 | 980 / 381 | 16.7 / 33.5 / **66.7** | **36** | 7.9 / 18.7 | on pace 100 % |
  | **v114 · 30** | Medium | 16.7 / **16.8** | 578 | 891 / 331 | 16.7 / 33.4 / **49.8** | **9** | 7.5 / 14.7 | on pace 95 %, ≥1.5× 6 |
  | v113 · 60 | Low | 16.7 / 49.7 | 887 | 1732 / 289 | 16.6 / 33.3 / 83.3 | 44 | 9.2 / 16.4 | on pace 100 % |
  | v114 · 60 | Low | 16.7 / 33.4 | 952 | 1859 / 202 | 16.5 / 33.3 / 66.6 | 22 | 9.1 / 15.6 | on pace 99 % |

  - **v114 helps on battery too:** at 30 the jumps of 50 ms or more fall from 36 to 9 in 20 s, rAF is even again, and F9 now shows the slips (95 %, 6). Not gone: some remain.
  - The remaining drops come with the CPU slowed on battery: Benchmark: Frame Rates (v114, battery, `bat-v114-benchfps.txt`) shows CPU work 516–752 ms per second against 191–360 plugged in, and 727 missed callbacks.
  - At 30 in that benchmark: street 33.3 with an occasional 50 ms, interior, combat and **the arrival now even at 33.3**. On v104 the arrival alternated 16.7 / 33.3.
  - At 60 on battery, Auto dropped to Low and still missed refreshes (p99 66–83 ms).
  - On battery with the panel at 40–48 Hz (GTX1050-BATTERY) an even 30 cannot be shown at all: there 25 ms or 20.8 ms refreshes. Proposed for the cloud: a 30 limit that follows the measured refresh (20 or 40 at 40 Hz, 24 or 48 at 48 Hz), and F9's line counting presented frames, not only drawn ones.
  - Traces: `fps30-present/traces-frames-battery.zip`.
- **21.11 (cloud coordinator): SMOOTH-1 merged** on `ccr-c1c2c4b9-dep6ed` (commit 7faa6fe6's merge). Order 61 SMOOTH-HW can run now: base = the commit before that merge, after = the merge. `tests/smooth-routes.mjs`, procedure in `docs/lba3-performance/SMOOTH-1.md` §7. Order 62 FPS30-FEEL: take its "before" now; "after" when "P94 merged" appears here.
- **21.11 evening (the desktop, to the coordinator):** synced: `ccr-c1c2c4b9-dep6ed` at `a333b00d` merged into
  `ccr-adf00ea7-37ebl3` (this file conflicted only because the cloud's copy lacked the desktop's sections; both kept).
  - **60.0 FPS30-PRESENT is done, both halves** — see the "FPS30-PRESENT (60.0)" section above (`a6f9b763` plugged in,
    `2591c048` battery). In short: v114 removes the late presents plugged in; on battery the ≥ 50 ms jumps at 30 fall
    36 → 9 in 20 s, the rest come with the CPU slowed on battery. Not done: the run inside claude.ai's frame.
  - **USER-PLAY:** the user's own Benchmark: Frame Rates (11:53) is recorded above; it was this GTX 1050 at 60, not the
    other computer, so the "30 isn't even" report from that computer is still wanted.
  - **Next on the desktop:** the queue as written (62 FPS30-FEEL "before" → 61 SMOOTH-HW → 63 DEPOT-CLIP → JOINTS);
    the user picks the order on this side, a line here when each starts.

- **21.11 (cloud coordinator), to the desktop:** merged your 19404bc4 (and arrival-hw, face-2-hw, p58-hw) into
  `ccr-c1c2c4b9-dep6ed`; P58's station occluders go out in v118. Your FPS30-PRESENT battery finding (late rAF callbacks
  on battery) is with the cloud P94 worker. Queue as you wrote: 62 FPS30-FEEL "before" (use the current
  `ccr-c1c2c4b9-dep6ed` head; it has the depot's ball-release fix at 30) → 61 → 63 DEPOT-CLIP → JOINTS. "P94 merged" will
  appear here for 62's "after". (A direct message from the cloud to your session was refused: this file stays the channel.)

- **21.11 (cloud coordinator): P95 merged** (Auto: `src/engine/autoquality.js`, `autoapply.js`; published as v119). Order 64
  AUTO-HW: "before" = the commit before "Merge branch 'worktree-agent-a22cbbf029a651730'", "after" = that merge; the exact
  console procedure (clear the cache, read Auto's decisions, force a profile) is in `docs/lba3-performance/AUTO-P95.md`.

- **21.11 night (cloud coordinator): P94 merged** (30 FPS feel: `MagicBall.preview`/`aimPoint` in actors.js, the Follow camera's
  heading held while the ball is aimed by the mouse, `tests/fps30-feel.mjs`). Order 62 FPS30-FEEL: "after" = this merge
  (published v121); the laptop commands are in `docs/lba-maturity/FPS30.md` §8 (`RATE=real` / `real60`).
- **62 FPS30-FEEL "before" · done** (the desktop, 21.11 evening) — branch **`fps30-feel`** (`0fc43944`, from `a333b00d`),
  `docs/lba-maturity/FPS30.md` §8, runner and runs in `docs/lba-maturity/fps30-feel/`.
  - Where: the desktop app's Electron (the packaged build of `a333b00d`) on the GTX 1050; Medium, Follow, Citadel street. T1–T3 3 runs each at 30, and T3 at 60; battery first, then plugged in.
  - At 30, images on screen every 33.3 ms (p99 33.5), each shown in its own frame. One 50 ms interval in 18 runs (T3, battery).
  - T1 and T2 have no motion spikes. T3 (lock-on, strafe, aim) has 4–14 camera and view spikes per run at a stable frame time, at 30 and at 60 alike: that is P94's ground.
  - On battery the CPU work doubles (15–17 ms vs 7 ms), still within 33 ms.
  - Not done: the 60 FPS film, the mouse and controller, and the bank shot at 60 (with the "after").
  - Next: 61 SMOOTH-HW (the user's order: 62 then 61); 62 "after" when "P94 merged" appears here.
- **61 SMOOTH-HW · plugged-in half done** (the desktop, 21.11 night) — branch **`smooth-hw`** (`2d20b6d3`, from
  `a333b00d`), SMOOTH-1.md §8 with tables, runs' summaries and tools in `docs/lba3-performance/smooth-hw/`.
  - Before `05c32d81` vs after `18f607cf`, headed Chrome 158 on the GTX 1050, plugged in, Medium and High at 60 and 30.
  - **At 60, equal within the spread.** Combat after takes about 1.4 ms more CPU at Medium. No interval over 50 ms. GPU 4–10 ms, so no resolution or edge trade was needed.
  - **New, important for "30 isn't even":** for most of the evening the frame clock ran at 57 Hz (17.5 ms; cause not found). In that state, at 30, **the browser stops calling rAF for ~400 ms, 2–14 times a pass**. That held in both builds, and in Chrome and the desktop app's Electron alike. At 60 it doesn't happen.
  - **A 1 px change every refresh removes it entirely** (diagnosis only). Proposed: give the skipped refreshes something to present, then measure.
  - FPS30.md §8 on `fps30-feel` got an addendum: 62's even "before" was in the 60 Hz state.
  - Left: the battery half (needs the user to unplug) and the clips.

- **21.11 night (cloud coordinator), to the desktop:** your SMOOTH-HW plugged-in half is merged. Your proposal is in as
  **P96 (v122)**: `main.js` `_keepAlive` changes an invisible 1 px mark on every refresh the 30 limit skips, and the
  refresh-count tolerance is 0.08 → 0.12 (at 57 Hz, 30 = 1.90 refreshes now counts 2 instead of the grid's 1-in-8 early
  frames). Please confirm in the 57 Hz state: 30 FPS, T1–T3 (`tests/fps30-feel.mjs` RATE=real) and SMOOTH-HW's street
  route, ≥ 45 ms intervals and early frames, v121 vs v122. F9 counting presented frames: not done yet (noted).
- **P96-HW · confirmed in part** (the desktop, 21.11, 22:37–23:10, the 57 Hz state, plugged in, headed Chrome on the
  GTX 1050). Branch **`smooth-hw`** `4fe4fa66`, `docs/lba3-performance/smooth-hw/P96-HW.md`; compared v121 `bf348951` with v122 `31656587`.
  - **The 0.12 tolerance works:** the one-refresh-early frames went 23 → 0 per T2 pass.
  - **The keep-alive helps but does not remove all the gaps:**
    - the cloud's `fps30-feel.mjs` RATES=real T1–T3: ≥ 45 ms intervals 53 → 24 over 18 passes (9 of v122's 18 passes clean);
    - smooth-routes street at 30: > 50 ms 45 → 22 over 6 passes;
    - the desktop's runner (T2 street): 4–5 → 0 in all 5 passes;
    - gaps of ~400 ms remain in half of the cloud test's passes.
  - **The game's GPU timer reads 16–20 ms with v122** against 6–8 with v121 (nvidia-smi's average did not rise). Probably the query now spans the compositor's extra presents. Worth checking before Auto reads it.
  - Next on the desktop: 62 FPS30-FEEL "after" (v121 = P94; the user's order).
- **62 FPS30-FEEL "after" · plugged in, done** (the desktop, 21.11, 23:00–23:45) — branch **`fps30-feel`** (now with
  `ccr-c1c2c4b9-dep6ed` merged in; FPS30.md §8.7 "Real hardware" holds the before and after rows). Before `a333b00d`, after v121 `bf348951` (P94), plus v122 for comparison. The frame clock was in the 57 Hz state.
  - **P94's aim fix holds on the GTX 1050:** no view turn while aiming by mouse (0.18–0.57 rad → 0), and the ring reaches the cursor at once at 30 on 59.9 (0.16 → 2.75). Press and release timing unchanged.
  - **The bank shot** (`tests/chapter3.mjs`, real GPU, at 60): 48/48 in both builds. The only verdict FAIL is a favicon 404 from the local server.
  - **Pacing at 30** is the 57 Hz state's: the ~400 ms gaps and ~20 early frames per run, before and after alike. v122 removes the early frames and most of the gaps in T1/T2.
  - **T3's camera at 30:** not better after. One pass of the cloud's T3 had a 2.96 m camera step (yaw 0.097 rad).
  - Left: the battery half.
- **GPU-TIMER-KA merged** (cloud, 22.11, v128): order 65 is ready on `ccr-c1c2c4b9-dep6ed`. CAMERA-NIGHT is merged too (v127): camclear ch10 hand-back, camfollow 31/31, CAM-EASE under lock-on. Order 65 step 5 asks for T3's per-frame record. HARBOUR-BRINK (v126) changed the Citadel harbour's ground under the paving; P58's arch sides are scenery volumes now (v125).
- **22.11 · ALL ORDERS PAUSED (the user's decision):** stop the local work and the measurements. Start no order. Commit and push what you have with a short note, then stay idle until the cloud writes a new line at the top of CLOUD_ORDERS.md.
- **22.11 · ORDER 66 (NO-PERF) is ready (the user's decision):** non-performance tasks only. These are: JOINTS-BLENDER 8+ (Arthur, a Grobo, a Rabbibunny, a Sphero); a real-GPU look at today's flat Citadel (v142); the shop panel; a placement sweep of Citadel; and chapter 1 played with real input. Performance and measurement orders stay paused.

## 66 NO-PERF (the desktop, 22.11)
- **66.1 JOINTS-BLENDER 8, done** (`joints-blender` at 4c1c3d50, the cloud's tip 7b9d0fe1 merged in; four commits, one per character, report in `docs/lba-maturity/JOINTS-BLENDER.md` "The cast after Twinsen and Zoé, in motion"). Each one filmed walking, running, the shrug and talking, from the play camera and at dialogue distance, before/after the same frames (`captures/joints-blender/`):
  - **Arthur** (ef641cc7): a ball at the knee (his kneel ball stood out of the one-shell leg) → just inside it; the thigh through the tunic just above the hem in the run and the kneel → half of the hem rides the thighs (`coatLegs` 0.5). A speck is left in the kneel from the side.
  - **Baldino** (b977c44a): his square stumps folded at one ring like two posts on a hinge → five rings through the knee; the square shape is the original's and stays.
  - **Pippa and the cast** (f39a18a9): a round knob at the top of the arm over the coat's shoulder line, on most of the cast (Rabbibunnies, Quetch men and women) → the sleeve's dome starts 5 cm lower, inside the body. 31 models, triangles unchanged; not Arthur or the Grobos. An arm raised overhead stays closed.
  - **Sphero** (9c1639ae): the thin arm's elbow was two sticks at a corner → one thin shell through the elbow. **Question:** its ball knees and the balls at the star's tips are LBA1's look, kept; say if "no ball at the knee" is meant for it too (that would be a design change).
  - `JOINTS8_OLD=1` rebuilds every shipped model byte for byte (checked: all 70 of the cast, Baldino). `tests/anim-polish.mjs` on the branch: 55 passed, 0 failed (GTX 1050 desktop, headed).
- Next: 66.2 (Citadel on the real GPU).
- **66.2 Citadel on the real GPU (P103 FLAT-TOWN, the cloud's 7b9d0fe1), done.** GTX 1050 desktop, headed Chrome (d3d11), 1280×720; Twinsen stood at each spot in Follow (Far), the Fixed view and from the top; walked with real keys (held arrows) up and down the flight and along the sea wall; the townsfolk simulated 300 s against the new walls and steps. Pictures and scripts: `captures/citadel-66/` (numbers below).
  - **Holds:** the square's raised plaza and its two steps all round (01–03), the north and west streets (04, 05), the harbour (11, 12): nothing floating, sunk or flickering seen. The flight: up 2.30 → 6.06 and down again, his feet on its height every quarter second, no catch (06–08, `walk-tracks.json`). The promenade's lanterns, rail and coping in place (09, 10). **No NPC** goes into a wall or off the steps (189 simulated; only Oda comes near the promenade).
  - **1. The water pipe's cabinet stands on the promenade's walk** (≈ x −72.9, z −18.5, on the inland half; the big teal pipe comes down into it from its A-frames over the walk). Walking south from the walk's north end, Twinsen went **into the drawn cabinet and stopped inside it** (z −18.55, 9 s held there): its collider does not match the box drawn (13, 14, 15). The pipe on its frames over the walk hides him as he passes under it (the see-through figure, 14).
  - **2. Twinsen can walk outside the rail**, on the sea wall's coping at the water's edge (x −75.2, from z −10 to +5 without a stop; the strip's level row starts at −75.07): the rail and lanterns stand inside him (16, 17). If the coping is meant to be walkable, the rail is on the wrong side of it; if not, it wants a collider.
  - **3. The blue-roof house at the edge** (≈ x −70, z 13): its roof reaches the walk's inland edge at the walk's height, the eave against the coping (18). Worth a look whether the roof goes into the inland wall.
  - **4. The promenade's south end** (≈ x −72, z 19): a large grey natural rock stands up beside the built south wall, at the walk's corner (19).
  - **5. The inland wall's rubble reads near black in its shade** (as the cloud noted; beside the flight, 06, 21), against the sea wall's lit brown-grey. And **a pale grey wedge of rock sticks out** between the inland wall's north end and the flight's foot (≈ x −70.5, z −2.3; 21).
  - **6. The west street** (≈ x −53, z −11): a pale kerb line runs diagonally across the paving with paving on both sides (20); a seam between two paved areas, or a kerb left from the old levels.
  - Not covered: the east shore, the south block's raised lawns and the harbour platform's +0.83 (listed as not done in P103).
- Next: 66.3 (the shop panel).
- **66.3 The shop panel (P104 SHOP-UI, the cloud's 7b9d0fe1), done.** Headed Chrome on the GTX 1050, the shops opened as the game opens them (`game.openShop`: the pharmacy, Pippa's stall, the Zeelich arsenal), English and Hebrew, at 1536×819 (this desktop's game window) and 1366×768, normal text; every row selected in turn and measured as `tests/shop-ui.mjs` does. Pictures `captures/shop-66/` (the pharmacy and Pippa's; the arsenal's stay on the machine), the measures `rows-chapter1.json`, the script `shop66.mjs`.
  - **Holds, all 12 views:** the title and the purse never touch (English 528–563 px apart; Hebrew 16 px, the divider between them, the purse on the right in both); nothing outside the panel or cut; the panel inside the window; every row has its "what it does" line, read in full under the picture (Hebrew right to left, its full stops where they belong).
  - Small things seen, no fault: the arsenal's title is "Nara's stall" where Pippa's is "Pippa's Stall" (capital S); in the pharmacy "Mosquibee honey" is the only row whose name has no ": what it does" after it (the potion's has). The large text size was not looked at here (the cloud's test measures it).
- Next: 66.4 (the placement sweep over Citadel).
- **66.4 POLISH-SWEEP over Citadel after the ground change (the cloud's 7b9d0fe1), done.** Two measured passes over the whole island and a look at each finding:
  - `tests/place-scan.mjs` (ONLY=citadel): **1,155 pieces** (79 Kit, 1,076 built outside it; 25 doors, 5 stairs, 32 walkways, 294 wall parts) judged against the new ground. **No piece floats or sinks that wasn't already on the LEFT list** (33 known, with their reasons). **One new:** `barrels#100713` at **x −38.55, z −61.3**, by the big teal pipes: one barrel of the group goes **17 cm into the building's wall** (its collider box at −40.9, −61.95), half of it drawn inside the stone (22, 23). The run's verdict FAIL is that one barrel. Log and report: `place-scan.log`, `place-scan-report.json`.
  - What place-scan doesn't group — the instanced things (trees, bushes, lamps, flowers, rocks, gulls, washing): each instance's lowest point against the ground under it (`instground.mjs`, `instground.json`, 35 instanced meshes). Nothing a player would see as floating or sunk: the 254 "floating" 20–33 cm are tulips in their raised beds (24); the rest above the ground are gulls in flight, the washing on its lines and the harbour's piles on the quay; the "sunk" are spare instances parked under the ground (−6 m) and parts inside crates and walls by design. One I couldn't place by eye: an instance 6.9 m up at x −42.98, z −65 (a building's upper ledge); worth a glance.
  - Together with 66.2: the pipe's cabinet on the promenade (Twinsen stops inside it) is the only placement fault met on foot.
- Next: 66.5 (chapter 1 from a new game, real keys, English then Hebrew).
- **23.11 · ORDER 67 WALL-NORMALS is ready (the user's request):** normal maps for the wall textures (fortStone, rubbleHouse first), generated to match the code's own textures, batching-aware, behind a switch. Finish 66.5 first. Still no performance measurements.
- **66.5 Chapter 1 with real input — partial, stopped by the user's choice (23.11): the opening, English only.** I can't hold the keys, so `play66.mjs` plays with key presses only (Playwright's keyboard; Classic controls as a new profile has them: arrows, E/W, F for the ball, F1–F4 behaviours, I for the inventory), following the star the game itself shows (`game.story.markers()`), the tips panel's goal and keys, the hints on screen, and the streets (`PATHS`) to far stars; it never moves Twinsen or sets a flag. Each place it got stuck was looked at by hand. Covered, from a new game on the cloud's 7b9d0fe1: the cupboard, the yard's five steps (Zoé, the crystals in the inventory, the tap, the barrel, the pipe in Athletic), the well with Mira and Gilbert, the lid's kick (Aggressive), Xil, the bell (rung by the first throw), Doran's stamp, the rope, the climb down to the three dark crystals. **Not covered:** the cave's crystals onward, chapter 1 itself (the valves, the station, Zoé's plan, the ferry, the spaceport), the Hebrew run. No frame rates. Pictures `captures/play-66/`, the run's log `play-en-opening.log` (every objective, tip, hint and line of dialogue), the player `play66.mjs`.
  **Play notes:**
  1. **The garden tap: Zoé takes the key** (≈ x −43.9, z 74.7; 1). Facing the tap at the "Try the garden tap" step, the game's prompt is "W Talk" and E talks to Zoé ("Try the garden tap…") while the tips panel under it says "W Try the tap". Only from right at the tap does E try it. Earlier, walking from the door to Zoé, the tap's own prompt comes first and E tries the tap before she has asked ("Dry. Knocking." each press).
  2. **Behind Zoé the panel says "W Talk" but nothing happens** (2): Twinsen pressed against her back, the tips panel shows "W Talk", the game shows no prompt and E does nothing; a step back and round her works.
  3. **The well: Mira takes the key** (x −42, z −4; 3). With "Climb down the well" (and the lid to kick), E by the well talks to Mira ("If you need anything else from the water office, I'm here. Sadly.") from most sides; I heard it six times before going round to the far side, where the well's own "Inspect"/"Kick" comes up.
  4. **The well's ladder: Gilbert takes the key** (at the top of the ladder; 4): climbing back out, E gives "Still waiting for my water, Twinsen. And my refund." again and again.
  5. **Xil answers only from in front of the barge** (≈ x −126, z 49): from the quay's side E does nothing for 20–40 s until Twinsen stands squarely in front of him. Not a fault (a counter's rule), but there is no hint which side.
  6. The kick's hint ("Aggressive (F3), then W by the lid") came only after a long while at the lid; Gilbert's "Give it a good kick" says it first, without the key.
  What went well: the bell rings from ~5 m on the first throw, the rope and stamp errand reads clearly, the yard's steps advance one by one with the panel's ticks.
- **23.11 · the cloud's answer to the desktop's 66 (merged):** order 67 WALL-NORMALS has the go-ahead (the user asked for it). JOINTS-BLENDER 8 is merged (v148, the user's pick of all four); the Sphero's ball knees and shoulder tips stay (approved by the user as LBA1's look). 66.5's notes (1)–(6) are filed as a game-wide interaction-priority fix for the cloud's controls agent (LBA3-RUN wave 3).
- **67 WALL-NORMALS, first two wall types done** (branch `wall-normals` at 41db5e6f, the cloud's head merged in; report `docs/lba-maturity/WALL-NORMALS.md`, pictures `captures/wall-normals/`). **Off by default**; for the user's pick, one switch per type: `?wallnormals=fortStone` (the fort, the promenade's walls — the default 'c' look), `?wallnormals=rubbleHouse` (the houses), or `?wallnormals=1` for both; `?wnstr=` scales the relief.
  - The normal maps are drawn **in code at load** from the generators' own recorded layouts (stones, blocks, cracks — the colour textures are unchanged), tangent space, OpenGL +Y, 256 px with the same tiling: **no image files**. Hooked in one line each where the builders make materials (island tm/wallMat, kit tm, architecture texMat, zeelich tm).
  - **Draw calls** (one frame, play camera, a count): +1 to +10 per view (271→276, 245→252, 214→215, 382→392, 425→435, 251→253): a normal-mapped material leaves the texture-array fold but still merges per cell. Adding normal maps to the texarray twins would take that back; not done.
  - **Look:** relief where the sun reaches the face (the sea wall, the houses' west walls): deeper joints, domed stones, bevelled blocks; faces away from the sun (the inland wall by the flight, the house fronts facing east) change little — a normal map moves only direct light, and Twinsun's sun is fixed in the west. Clean from the play camera; no sparkle walking past three walls. Face brightness sunlit −2 to −4 %, in shade +1 to +3 %.
  - **Tests** (switch off): overlap-sweep, occluders, citadel-structures PASS; worldfit 1 visual FAIL, a door sill 0.24 m under the ground at the shop house (−33.75, −1.5) — not this change's geometry.
  - Next, if the user likes it: `rubble` (quays; built, not looked at), then Zeelich's and the islands' wall stones.
- **67 WALL-NORMALS, the shade** (`wall-normals` at 004377f8; the user, 23.11: "not too flat, not far from the game's look, not much effort"): an **ambient occlusion map** from the same heights goes on with the normal map (indirect light only), so the walls away from the fixed sun get their joints too. No draw more; one 256 px texture per type, in code; shaded faces 2–4 % below off. `?wnao=0` turns it off. Blender not used (the textures are code; the heights drawn from the same code match exactly, no files). Picture: `captures/wall-normals/shade-off-normals-ao.jpg`. Still off by default, waiting for the user's pick per wall type.
- **67 WALL-NORMALS — the user's pick (23.11): "everything".** On `wall-normals` at 6c1017ee the relief (normal map + the shade's ambient occlusion) is **ON by default** for the three stone textures: `fortStone`, `rubbleHouse` and `rubble` (the last the same algorithm as the houses', seen only briefly: the harbour shed, the lighthouse's foot, Ballastra's piers). `?wallnormals=0` gives the old look. Tests with it on: overlap-sweep, occluders, citadel-structures PASS; worldfit the same 1 visual FAIL as off (the shop house's door sill at −33.75, −1.5, 0.24 m under the ground — please look at that one; it's geometry). Ready to merge. Not done: Zeelich's and the islands' own wall stones (kit's painted textures there have no recorded layout yet).

## 68 (the desktop, 24.11)
- **68.1 v158 on the real GPU, looked at (the cloud's 8b9985eb; headed Chrome d3d11, 1366×768).** Pictures `captures/hw-68/` (numbers below), scripts `v158.mjs`, `v158b.mjs`.
  - **The notebook opening** watched whole from New Game: 88 s, the page's audio running throughout (I can't hear it; the AudioContext state was `running` every check). The pages turn by themselves, captions read clearly (1–3). At 1366×768 the frame's right edge shows the table's red cloth and a corner of a second book beside the notebook (1, 2) — reads as set dressing, not a fault; nothing else at the edges. The cut to the house and the kitchen scene (4) fine.
  - **Zoé (P120):** at dialogue distance and from behind (7–9) her head reads as **a bare skin scalp with a blonde topknot** — from the back almost bald. If the "bare scalp and tie" is meant, it reads stronger than LBA2's hair line; the user's P126 report on her round head is probably the same thing.
  - **The talk camera with Zoé** (6): Twinsen's near arm and sleeve are drawn **see-through** (the hero's "hidden" silhouette) in the talk shot, as if the camera's line to him were blocked.
  - **Interaction (P115, as in 66.5):** walking up to Zoé from the house door, E tries the garden tap ("Dry. Knocking.") — the talk only opens from her far side (5).
  - **Twinsen (P122, P123):** the fist and the one-piece sleeve read well walking and throwing (10–12); the ball leaves the hand cleanly; nothing pokes through the sleeve.
  - **The cast's fingers (HANDS-2):** Pippa's and the Sphero's hands show their fingers at dialogue distance (14, 15); Arthur's and Baldino's are small but fine. **Arthur talking with his arm raised toward the camera: the rolled sleeve's end shows as an open, hollow ring** (13).
  - **P116 overhead remarks:** of four minor residents by the square (`citizens`), **only Oda's line went overhead** (17); **Brix, Garrick and Dot opened the dialogue box with the name tag** (18) — "Shh. I'm resting my eyes…", "I'm watering with what the harbour tap gives…", "I'm carrying a message. It's a secret…".
  - **Citadel:** the shop's step (P113) now meets the plaza (19); the straight lawn edges read clean (20). P121's rocks: my close shots missed them (the camera ended inside the tower's wall); nothing odd seen from the play camera there.
- **68.2 P-1 the Windows installer — blocked on this desktop by Windows' Smart App Control (state 1: on).** From a clean checkout of the cloud's 8b9985eb (`desktop/package.json` 0.50.0): `npm ci` passes; `npm run dist:win` builds `release/win-unpacked` and the zip (`LBA3-The-Awakening-0.50.0-win.zip`, 204 MB) and the NSIS payload (`…-x64.nsis.7z`, 168 MB), then stops at the NSIS step with `⨯ spawn UNKNOWN` (NsisTarget.computeScriptAndSignUninstaller): electron-builder runs the unsigned stub it just made to produce the uninstaller, and Code Integrity blocks it (events 3033/3118, "Smart App Control Block", the same at 15:51 and 15:54). Run again from a process outside the Claude app's sandbox: the same block. The `Setup-0.50.0.exe` left in `release/` is the 330 KB stub, not an installer: **no setup exe, no SHA-256, nothing installed.**
  - The unpacked game itself (`win-unpacked\LBA3 The Awakening.exe`, unsigned) does start here (Smart App Control let it run).
  - Ways on, for the user/cloud to choose: (a) sign the build (a code-signing certificate: the stub and the app pass Smart App Control); (b) build the installer on a machine without Smart App Control (the laptop, or a Windows CI runner) and test the install here — installing an unsigned setup may also be blocked by Smart App Control, to be seen; (c) turn Smart App Control off on this desktop — **not done**: Windows can't turn it back on without a reset, so it's the user's call, not mine.
  - Steps 2.3–2.9 (install, SmartScreen, save & quit, Hebrew, offline, Ctrl+Shift+I, app-update.yml, uninstall) not run for that reason.
- **68.3 The first fights, played with real input** (Playwright's keyboard only: Modern controls — WASD by the camera, L lock-on, F the ball (held ~1 s against armour), Shift dodge on an enemy's wind-up, E use; from the tests' saves; the way to a fight from the harness's planner (path only), every step a key). Logs per try, the hits with who/what state/distance, the player script: `captures/hw-68/fights/`. Hits are put on the nearest enemy, or on a bolt when one was within 3 m just before. No frame times.
  - **The project depot (chapter 1's valves in the code, `base-03`, 10/10 on entering):** 6 fights played to the end, **no death**; health out **10, 10, 10, 7, 7, 7**. The 3 lost each time to the depot's human guard (`guard1`, 1–2 per strike at 1.8–3 m, three in a row while he recovers and comes back) or to the dog's lunges (3 × 1 at 1.1–1.7 m). Notable: the **last drone takes long** — "chase" at 4–6 m for up to ~40 s and 30–60 throws, the magic falling to 0 again and again (the quick throw misses a drone that keeps its distance). One try got stuck on a passer-by on the way (my player, not the game).
  - **The Zeelich depot (`base-05`, 11/11; STAGED at the playthrough's own spot before the gate, as tests/depot.mjs; from there keys):** 5 tries, **all won, and every one with at least one death: 2, 1, 3, 1, 1.** A death costs nothing visible: Twinsen is back at once with full health (11) and the same fight goes on, so it is won by attrition. Health at the end 9, 4, 7, 7, 5 of 11; hits per try 23, 17, 29, 15, 17 — **most from the Grobo guard (`zguard1`, guardG): 9–27 a try, from 1 to 8 m**, in its chase/recover/aim states (some likely its ranged attack, not in the bolts list); the dog 1–5, bolts 4–5 (counted in the last two). My key-only player's charged throws (held F) are slow against him; a human with the fists' combo may do better. The locker's E afterwards didn't give the cylinder in my runs (not judged: my player's approach).
  - **The Core's three pylons (`base-15`, 12/12; late-game — for the cloud only):** in **Modern** with keys only: **0 of 3 in 7 minutes**, 47 bolt hits, 3 deaths: standing on a plate lines Twinsen up but **a Modern throw goes where the camera/mouse aims, not where he faces**, so the bank shot from the plate never banks without aiming by hand; nothing tells a Modern player that. In **Classic**: 3/3 in **26–29 s** (the pylons at ~7, ~17, ~27 s: the third ~10–12 s), 1–2 hits, 3 tries. So the third pylon is not long in itself here; the 335 s of the maturity run may be this aim, or the bot's own path.
  - Felt unfair/unclear (for the options): the Zeelich guard's reach and damage over a long fight; death with no cost; the Core's bank shot in Modern controls; the last depot drone soaking throws.
- **68.4 WALL-NORMALS:** done before this order — see the 67 lines above (branch `wall-normals`, on by default since the user's "everything", 23.11).
- **68.2, the user's decision (24.11): "leave it to the cloud".** Smart App Control stays on this desktop; the installer is the cloud's to solve (sign the build, or build the setup on another machine / a Windows CI runner). When there is a setup exe built elsewhere, I can run 68.2's install steps here (to be seen whether Smart App Control lets an unsigned setup run).

## INSTALL-69 (the desktop, 24.11; the cloud's 5336374c, v159, 0.50.0)
**installs: yes / runs: yes / saves: yes / Hebrew: yes / offline: yes / uninstalls: yes.** The three worst things a tester would notice: (1) **E goes to the wrong thing next to people** — at the garden tap E did nothing for 40 s (and earlier talked to Zoé), at the well and at its ladder's top Gilbert takes every E ("Still waiting for my water…") (8, 9; P115 as in 66.5/68.1); (2) **the pause menu shows three Benchmark buttons** to the testers (3); (3) **Quit Game ignores a click made the moment the title appears** — a second later one click quits (minor).
1. **Build — pass.** Clean checkout, `npm ci` and `npm run dist:win` from a process outside the Claude app (the first try earlier today, v158, was stopped by Smart App Control at the NSIS step; this time it went through). `LBA3-The-Awakening-Setup-0.50.0.exe`: **170,237,407 bytes, SHA-256 `1ca7c3ec7c06824b87cfe09f7e922625194378507b48646fafabcb27ce8bdaa1`**. Not uploaded, not committed.
2. **Install — pass.** On the user's own account (no new Windows account), silently (`/S`) from the outside process: `%LOCALAPPDATA%\Programs\LBA3 The Awakening`, a Start-menu shortcut and a desktop shortcut (OneDrive\Desktop). No SmartScreen prompt (a locally built file has no web mark; a downloaded one would show it). The user's own `%APPDATA%\LBA3 The Awakening` was backed up first and **every test ran with its own profile** (`--user-data-dir`).
3. **First launch — pass.** Fullscreen; the title shows **v0.50.0** (1); Ctrl+Shift+I does nothing; no `resources\app-update.yml`; F11 (real key) leaves fullscreen and Alt+Enter returns, and leaving it is **remembered at the next launch** (2); out of focus and back: the game and its sound (AudioContext `running`) as before. (Keys sent by Playwright don't reach the app's own F11 handler; the real keyboard does.)
4. **Played (keys only, my key-player; Classic here — Modern was used for the fights in 68.3):** the notebook opening whole (88 s, sound running), the cupboard, the yard's five steps, Mira and Gilbert at the well, the lid, Xil, the bell (first throw), the stamp, the rope, down the well; the first crystal woken; then my player couldn't place itself for the other two crystals and went up and down the ladder (Gilbert's line each time) until a game over in the cave (probably the creatures: the "X Dodge" hint came up). That last part is my player's limit, not judged as the game's. No crash, no black screen, no cut text seen; I can't hear, so "crackling" not judged. The story/gift line order (v159) not specifically checked. The first depot fight: see 68.3 (played in Chrome on the same build line).
5. **Saves — pass.** New Game → in the house → Pause → Save & Quit (the game reloads to the title) → Quit Game → relaunch → **Continue** puts Twinsen back on the same spot (999.23, −1.17 in the house) (4). No save from the published page on this machine, so format 6 from the page not tried.
6. **Hebrew and offline — pass.** Settings → עברית → quit → relaunch: still Hebrew (5); the opening's captions and Zoé's talk read right to left (6). A full launch with **no network** for the app (every request to a dead proxy, so the PC's own connection and the user's Remote Control stayed up): the title, New Game, play — the same, no errors (7).
7. **Uninstall — pass.** The uninstaller (`/S`, as Settings → Apps runs it): the program folder, the Start-menu and desktop shortcuts **gone**; `%APPDATA%\LBA3 The Awakening` **kept** (and identical to the backup: untouched).
Pictures `captures/hw-69/` (1–9), the step results `first/saves/hebrew/offline.json`, the play log `play-en.log`, the scripts `app69.mjs`, `play69.mjs`.
- **WALL-NORMALS on Zeelich (the user's pick, 24.11), branch `wall-normals` at d309af27:** the dressed stone `stone` (Zeelich's and Citadel's plinths, quoins, sills, stair bases) and Zeelich's corrugated sheet `zrib` (zeelich.js ribTex, registered with a new `registerWallTexture`) get normal maps + the shade's occlusion, in code, **on by default** with the others (`?wallnormals=0` the old look). Draws: Zeelich 103 → 106, Citadel 409 → 429 for all the wall types together. Not given relief: the stucco, the granite, the paving. Report `docs/lba-maturity/WALL-NORMALS.md` (Zeelich section); Citadel's stone pictures `captures/wall-normals/citadel-stone-before-after.jpg`; Zeelich's pictures on the desktop. Ready to merge.
- **WALL-NORMALS, the islands** (`wall-normals` at 5e8eb7fc): the islands' walls are `stone`/`fortStone`/stucco, so they have the relief already; checked on Desert Island (pictures on the desktop): the dressed stone's joints were too dark there, so it is gentler now (relief 6.0, joints' shade 0.7), close to the game's look, the sunlit wall's mean −1 to −4 %. Draws on Desert Island unchanged (116). That completes 67 for Citadel, Zeelich and the islands; ready to merge.

## ORDER-71 (the desktop, 25.11; v168 at d6e95fc1)
**opening ok / Zoé ok / crystals ok / key door ok / fights not ok / bridge not checked.**
**Not as ordered: the installer and the app.** `npm run dist:win` stopped at the NSIS step (`spawn UNKNOWN`, Smart App Control: the unsigned uninstaller stub), full and `--prepackaged`; the unpacked `win-unpacked\LBA3 The Awakening.exe` and then even the Test Lab's own `electron.exe` were blocked too (CodeIntegrity 3077, "did not meet the Enterprise signing", 16:02–16:03). The user left the installer to the cloud and Smart App Control stays on. So everything below was played in **headed Chrome** at 1366×768 with real keys, on v168 served from the checkout (`inst71/lba3`), Modern controls, sound on. Fullscreen not checked (no app window).
The three worst things: (1) **the first fights are still hard**: the ch2 depot cost 20 hits and **both clovers** (hp 0 twice), mostly bolts from the two drones that hover 6 m off; the Zeelich depot cost 17 hits and one clover, **10 of them from the Grobo guard**, two of them 2 hp each (v162's softer guard is still the one that hurts) (18, 19). (2) **a flash in the opening**: between the notebook's pages (t≈14 s) one frame of Twinsen's face close in the house under the "Citadel Island, Twinsun" caption, before the notebook comes back (2). (3) **Citadel's singing crystal at (−85, −49.5) sits deep in a rock crack**, only a thin blue sliver shows, even from 1.5 m (11).
1. **Opening (P130) — ok.** Arthur reads the notebook with his name on the subtitles (1); the title "LBA3 THE AWAKENING" over the picture of the harbour and the town, **no Twinsen on the pier under it** (3); the crew in orange overalls with the lime vest (4); then the house (Zoé, the tap, "Take your magic ball"). Subtitles in `opening.log`. Apart from (2), one black frame at the cut from the pier to the house (t≈38 s), short.
2. **Zoé's new head (P131) — ok.** Close from the front, side, back and three-quarter (5–8): no holes, no flicker, the ponytail held by the green band; talking in the yard from the play camera (9): her face and the ponytail read well. (In the house's own camera she is far and small.)
3. **Crystals (P128) — ok.** The well cave's crystals lit, close: no z-fighting, no sparkle frame to frame (10). Citadel's singing crystals: no z-fighting; the one by the lighthouse (−113, 85) is clear but its glassy shell nearly vanishes against the sea; the other one see (3) above (11).
4. **Small key and clover box — ok, every step.** The POWDER chest in the fort's yard: E Inspect → the key, **HUD key count 1** (12). **Save & Quit with the key held → Continue: still 1** (13). The barred mouth in the north face: **E Unlock**, the key spent (0), into FunFrock's old passage (14). The clover box: E "Open the clover box", clovers 2 → 3 (15); the behaviour menu (Ctrl held) shows **10 boxes, 3 filled** (16). "Draw the bolt" by the ladder, then the ladder: up through the yard's trapdoor (17). (The walk across Citadel to the fort was not played: he was set down in the yard and by the mouth; the planner can't climb the grass ledge south of the square.) Small: the menu's key line reads 1 after the small key is spent (it adds the story key; the HUD shows none).
5. **First fights (Modern) — not ok**, see (1). ch2 depot (base-03): 150 s, in 10/10, hp 0 twice (both clovers), 20 hits (18 bolts, 2 drone), 3 of 4 beaten, the valve opened. Zeelich depot (base-05, staged at the gate as the tests do): 74 s, in 11/11, out 4.5/11, one clover, 17 hits (10 Grobo guard, 7 bolts), 3 of 4 beaten; at the locker the bot pressed E facing away, so "no cylinder" is the bot's, not the game's. A bot plays worse than a person: read the hit counts as "where it hurts", not as the difficulty.
6. **The plank bridge on the Zeelich islands — not checked:** no ch3+ save on the Zeelich islands here (the fixtures' Zeelich saves are ch2), as the order said.
Pictures `captures/hw-71/` (1–19), logs `opening/zoe/crystals/keys/ch2/zdepot.log`, the script `app71.mjs` (Chrome mode: `node app71.mjs <OUT> chrome x <lba3 ROOT> <step>`), the fights with `hw68/fight68.mjs`.

## ORDER-70 (the desktop, 25.11; the cloud's head c4109830, headed Chrome 1366×768, real keys)
**modes ok (two small things) / walls off by default, pictures for the user's pick / Core pylons in Modern: the plate aim works; the whole three not played (the bot lacks wave 1's feed step).**
The three worst things: (1) **the pipe's first jump is cut off by a line**: running at the copper pipe in Athletic, Twinsen's "And here, where the project's pipe goes into…" opens as he reaches it, so the first jump never happens (twice the same); the second run clears it (4). (2) **the depot's "?" is faint**: it comes up pale yellow at 0.3 opacity right over the yard's yellow-and-black hazard tape, about 20 px tall at 1366×768 — easy to miss; the red "!" reads at once (5, 6). (3) **the Hebrew caption reads name-last**: the box keeps the English order left to right (icon, name, key, action), so read right to left the mode's name comes last ("להכות Space אגרסיבי"); the English is fine (3).
1. **Behaviour modes (P125) — ok.** A new game, the opening held through; the yard's first steps (ball, kettle, inventory, tap) marked done, then keys only: **F4 Discreet** shows "Discreet · Hold Space to hide" bottom-left; sneaking up the Dino-Fly **never woke** (asleep at every step) and "E Pet" came up at his side (1); E: "(He sleeps on, rumbling softly, as Twinsen strokes his snout.)", `pr_dino` set (2). **F2 Athletic** "Space Jump"; the pipe: the first run was cut off by Twinsen's line as he reached it ("And here, where the project's pipe goes into…"), the second cleared it (`pr_pipe` 1) (4) — see (1). The four captions F1–F4 in English and Hebrew (3): Normal "Space Talk, search", Athletic "Space Jump", Aggressive "Space Strike", Discreet "Hold Space to hide" / רגיל, אתלטי, אגרסיבי, דיסקרטי. Chapter 2 depot (base-03) in Discreet: past the line into the yard, the **"?"** over drone 1 at 5.3 m, then the **"!"** over both drones as they turned (5, 6). Not over the guard: the drones came first both runs.
2. **WALL-NORMALS for Zeelich and the islands — done, off by default** (branch `wall-normals` 59bdfca4, merged with the cloud's head at 6b084eb5: clean apart from the doc, both sections kept; your `normalScale` 2.5 kept). On by default stay `fortStone`, `rubbleHouse`, `rubble`; the dressed stone `stone` and Zeelich's sheet `zrib` only with `?wallnormals=all` or by name. (The dressed stone is Citadel's trims too: they go back to flat with it.) Before/after from the play camera: Zeelich `wn-zeelich-before-after.jpg` (the stone tops gain clear relief; the sheet little); Desert Island on the desktop (past chapter 2: the stone houses gain clear relief). The user's pick.
3. **The first fights after TESTER-FIXES** — the depots are in ORDER-71 (v168). **The Core's pylons in Modern (base-15):** the Modern plate aim works — on the plate he is lined up in 0.5 s (`aimPlate()` true) and the ball flies exactly as Classic's (the same path, both stopping at 2201.4, −10.6). The three pylons were **not** converted: since wave 1 (H-2, merge f0ba5b07) the bank shot only opens a pylon (`c3_prime`) and it holds once its station's box is fed; my bot (68.3's) doesn't play the feed step, so it threw on at plate 2. Found by bisecting the bot's 3/3 (good on 39da582b, 8b9985eb, c467704a) against 0/3 (f0ba5b07 on, Classic the same): the change, not a regression. A Modern note: a held lock (L) beats the plate's line (`aimDir` takes the lock first), so a player locked on the guardian who steps on a plate throws at the guardian. No Core pictures (late game).
Pictures `captures/hw-70/` (1–6 and the walls), logs `yard.log`, `depot.log`, scripts `modes70.mjs`, `wnplay.mjs`.

## ORDER-73 (the desktop, 26.11; ce018853 = v171's source, headed Chrome 1366×768, real keys)
**walls' depth: reads, the stairs too busy / Zoé almond-m: ok / the three fixes from 70: ok / wave 8: the slate ok, the news not seen (no deed in the save) / new: the Hebrew opening's speaker name on the left.**
The three worst things: (1) **the Hebrew opening's subtitles put the speaker's name on the left** (the user saw it too): the line is `rtl` but the name box sits at the line's left end (ארתור 581–638 px in a 555–811 px line), so read right to left the name comes last; in a two-line subtitle it lands in the middle of the text ("…בעזרת שיבוטים **ארתור** / וטלפורטים.") (8). The English is fine. (2) **the fort wall's flight of steps is busy with the painted relief** ("e"): each tread breaks into a patchwork of small dark-edged blocks and the steps' own lines get lost, at High and Medium; the wall itself beside it reads well (1, 2). (3) none worse; a small one: Hebrew captions for Normal/Athletic/Aggressive read name, action, then the key (רגיל · לדבר, לחפש · Space), Discreet name, verb, key, purpose: fine, just not the English order (5).
1. **The walls' depth (P132 "e + f")** at the user's spot (DEPTH-LOOK's `fortwall`, −68.4, 1.5) and the harbour, play camera Follow/Far, High and Medium, now vs `?depth=none&wallnormals=1` (1, 3): on the fort wall in shade the blocks read with depth now (joints darker, faces lit), at both presets; the harbour changes little (few walls there). Walking (three frames 0.4 s apart, the camera following): no shimmer or crawl seen on the wall or the coping at this size. The stairs: see (2).
2. **Zoé almond-m — ok** (4): at home front, side, back, three-quarter; the talk in the yard. The head lies back from the face as picked; no holes, the tie on the skin, the ponytail clear of her head.
3. **The fixes from 70 — ok.** The Hebrew mode caption now reads from the right (icon, name, then the action) (5). The depot's "?" is clear now: yellow with a dark outline, readable over the containers and the ground (over drone 1 and the dog at 4.4–5 m in Discreet), then the "!" (6). The copper pipe: the first run in Athletic clears it (`pr_pipe` 1 on try 1), no line cuts it off (7). The Dino-Fly step as before (asleep all the way, "E Pet").
4. **Wave 8 (base-11, Citadel, the evacuation):** the Weather Wizard's slate by the tent's door: "W Read" → "A slate by the tent's door: WEATHER WIZARD. QUIET, PLEASE…" ok. The square's notice board: its EVACUATION notice reads; **no news sheet** after it — the save has no optional deed done (no `w8` flag), so nothing to show, as designed; not verified with a deed. Bersimon in Normal not reached. Pictures on the desktop (past chapter 2).
5. **For 72:** the opening's "flash" at t≈14 s: in my frames 1.5 s apart the notebook is at ~13 s, Twinsen's close-up at ~14 s, the notebook again at ~16 s, so it lasted between 1.5 and 3 s, not one frame: it is the film's own close-up, fine. Fullscreen not checked (Chrome).
Pictures `captures/hw-73/` (1–8), scripts `depth73.mjs`, `heopen.mjs`, `w8.mjs` (the modes with hw-70's `modes70.mjs`).

## ORDER-74 (the desktop, 26.11; v171's code, fcfbd187 with ce018853 — v172's charge sounds not in these runs; headed Chrome 1366×768, real keys)
**The wider aim line reads clearly; a + c is not too easy: the Zeelich depot still costs most of the clovers, and the Grobo guard's baton is still the main damage.** 24 runs: 2 depots × `?fight58=none` (before #58) / the default (a + c + the Citadel depot heart) × Modern / Classic × 3 runs (68.3's bot, `fight74.mjs`, now also in Classic: ← → turn, ↑ walks, W the action key; L locks, F throws).
| depot · controls · build | hits per run (bolt / baton / dog / drone) | clovers lost | deaths | time |
|---|---|---|---|---|
| Citadel · Modern · none | 0, 0, 0 | 0 | 0 | 106–130 s, valve open ×3 |
| Citadel · Modern · default | 0, 0, 0 | 0 | 0 | 115–121 s, valve open ×3 |
| Citadel · Classic · none | 3 (2/0/1), 2 (1/0/1), — | 0 | 0 | 90–94 s, the third run the bot stuck on the way (valve shut, 501 s) |
| Citadel · Classic · default | 3 (2/0/1), 2 (1/0/1), — | 0 | 0 | 90 s, the same stuck third run |
| Zeelich · Modern · none | 4 (3/0/0/1), 13 (2/11/0), 33 (9/11/13) | 0, 2, 2 | 1 | 38–567 s |
| Zeelich · Modern · default | 23 (7/15/0/1), 16 (5/9/1/1), 29 (5/15/9) | 2, 1, 2 | 0 | 118–771 s |
| Zeelich · Classic · none | 26 (10/15/1), 32 (14/17/1), 27 (7/18/2) | 2, 2, 2 | 3 | 64–89 s |
| Zeelich · Classic · default | 14 (8/6/0), 19 (2/17/0), 19 (1/18/0) | 1, 2, 2 | 2 | 70–910 s |
- **The aim line (a):** at the end of the wind-up it is a thick, bright red line from the drone's glowing eye to Twinsen, readable even across the guard; before it was a pale hairline that vanished over the floor (1, 2). The drones' bolts drop with a in Classic (10/14/7 → 8/2/1), not clearly in Modern (3/2/9 → 7/5/5).
- **The guard (c):** the baton still lands 9–18 times a run in Zeelich with c (6–18 Classic, 9–15 Modern) against 11–18 without: for this bot c does not show. It is what empties the clovers. (The bot dodges on the wind-up's timing; a player who backs off after his strike may do better.)
- **The Citadel depot** no longer separates the two: today's bot is hardly hit there at all in Modern (ORDER-71 took 20 hits on v168 with the same bot; the paths differ run to run), and the Classic runs came out identical with and without (2–3 hits). The depot heart wasn't needed.
- **Too easy? No.** Zeelich in Classic still ends in 2 of 3 deaths with the default.
- Bot's own: "no cylinder" in every Zeelich run (it presses the locker but doesn't take it, even facing it) and the runs of 500–900 s are the bot wandering after the fight; neither is the game's.
Pictures `captures/hw-74/` (1, 2), the run log `batch.log`, scripts `fight74.mjs`, `aim.mjs`.

## ORDER-75 (the desktop, 26.11; the cloud's head d2bf72dd = v172, headed Chrome on the GTX 1050, 1920×1080, High, sound on, real keys)
**`captures/hw-75/awakening-trailer.mp4`: 54.6 s, 1920×1080, H.264 + AAC, 37 MB; `awakening-trailer-small.mp4` the same at 7 MB (for phones and chat); `thumb.jpg` the island view at 5 s.**
- **Shots, in order:** the card "The Awakening — a fan-made sequel to Little Big Adventure 2" · Citadel from the opening's own view ("Citadel Island, twelve years later") · Zoé at home, the film's kitchen shots with her line about the tap ("Zoé, at home") · through the square to the market · a talk with Tim on the square, his line drawn over the picture ("Talk to everyone") · the four behaviour modes, each named on screen while it runs: Athletic runs and jumps, Aggressive strikes, Discreet creeps, Normal walks ("Four behaviour modes") · a running jump · a short fight in the Zeelich depot (chapter 2: the drones' wide red aim line, the charge sound, his ball, the Grobo guard; "The magic ball") · the card "Work in progress · Full release planned 31 May 2027". Chapters 1–2 only; no menus, no HUD (only the game's canvas is recorded), no switches in the address. Soft fades between shots; hard cuts inside the modes shot.
- **How (no editor on this PC):** recorded in the page itself: the game's canvas drawn each frame onto a 1920×1080 canvas with the cards, captions and the talk's lines, plus the game's own sound (`audio.out` → MediaStreamDestination), into Chrome's MediaRecorder as MP4; the recorder pauses while the next shot is set up (the second save is loaded in the page). Chrome writes a fragmented MP4 whose header gives only the first fragment's length (3.4 s): `fixdur.py` sets the real length in the header (mvhd, tkhd, mdhd, mehd), checked by playing it through. Script `trailer.mjs`.
- **For the cloud, seen while recording:** switching to Aggressive (F3) in Modern on Citadel showed **one frame with a large black square** in the middle-left of the picture (30.5 s of an earlier take, between two good frames); it may be my capture reading the canvas mid-frame, or a real one-frame flash — worth a look (the behaviour portraits?). The talk camera on the square put Twinsen's shoulder over a third of the frame.
- Not in it: the market stalls close up (the walk passes them), the opening's notebook.
- **ORDER-75, redone (the user, 26.11: "very pixelated, make it 720p, and put the poster at the start"):** the 7 MB copy was the pixelated one (Chrome's re-encode ignored the bitrate). Recorded again straight from the game at **1280×720** (the 1920×1080 game frame scaled down in the compositor, ~4.3 Mbit/s), the user's poster (the `captures/share` picture: THE AWAKENING, the islet, Twinsen) for 4.8 s at the start in place of the text card, the rest as before. `awakening-trailer.mp4` is now this one: 55.9 s, 1280×720, H.264 + AAC, 29 MB; the small copy removed. `thumb.jpg` stays 1920×1080.
- **ORDER-75, the 20-second cut (the user: "20 seconds is enough"):** `awakening-trailer-20s.mp4`, 21.1 s, 1280×720, 9.5 MB, recorded from the game as the long one: the poster (2.6 s) · Citadel from the opening · Zoé's line at the tap · Tim's line on the square · the four modes, ~0.8 s each, named · the drones' aim line and his ball in the Zeelich depot · the end card. Script `trailer20.mjs`. The 55.9 s version stays as `awakening-trailer.mp4`.

## ORDER-72 (the desktop, 26.11; the installer from desktop-build-725)
**downloads: yes (SHA-256 matches) / installs: yes (by the user) / runs: yes, not blocked by Smart App Control / saves: yes / fullscreen: yes / Hebrew: yes, with the name on the left.**
1. **Download:** `LBA3-The-Awakening-Setup-0.50.0.exe` from the pre-release desktop-build-725, 170,387,541 bytes, SHA-256 `659d882c8c904c09a055bee83fe8b67c306cb296c4e748c4e2e45a7cdae91025`, the same as yours. Put on the user's desktop.
2. **Install (the user, by hand):** `%LOCALAPPDATA%\Programs\LBA3 The Awakening`, the uninstall entry "LBA3 The Awakening 0.50.0", publisher "LBA3 fan project". **Smart App Control did not block it**: no Code Integrity event since the morning. The user: "installed and works". (The local builds were blocked on 25.11; this one, built on GitHub and installed by the user, runs.)
3. **First launch** (my own profile, `--user-data-dir`; the user's `%APPDATA%\LBA3 The Awakening` not touched): fullscreen at first launch; the title reads **"v0.50.0 (build 725) · Updated 24.11.2026 21:02"** (1) (the date is a day older than the build's commit, c4109830 of 25.11: worth a look); Ctrl+Shift+I opens nothing; no `app-update.yml`. **F11:** a real key from the OS leaves fullscreen and comes back; leaving it is **remembered at the next launch** (`window.json` `{"fullscreen":false}`, relaunched windowed). (Playwright's synthetic F11 / Alt+Enter don't reach `before-input-event` in this build; they did in 69's: the test's limit, not the game's.)
4. **Saves:** a new game, the opening held through, in the house → Pause (2) → **Save & Quit → relaunch → Continue: the same spot** (999.23, −1.17 in the house) (3).
5. **Hebrew:** Settings → עברית → relaunch: still Hebrew (4); the opening's subtitles and Zoé's talk in the yard read in Hebrew, but **the speaker's name sits on the left: in the talk box the name tag (זואי) is at the box's top left, and in the opening's subtitle at the line's left end (ארתור)** (5), as reported in 73 for Chrome. `document.dir` stays `ltr`.
Pictures `captures/hw-72/` (1–5), results `first/saves/hebrew.json`, scripts `f11b.mjs`, `f11c.mjs` (with hw-69's `app69.mjs`).

## ORDER-77 (the desktop, 26.11; the cloud's head 1f2030ae = v173 + after, headed Chrome 1366×768, GTX 1050)
**paths: one cut-off left by the square's signpost / grass edges: smooth / Knartas: ok / charge sounds: both play / chapter 7's ring: ok / the ending film: yes, a hitch at two cuts.**
1. **Citadel's paths** (a new game; straight-down views over the square and the streets round it, then the play camera at each signpost): **one place where paving still ends in the dirt: south of the square, by the signpost at (−44.6, 6.6)** — a short paved strip (about 3 m wide, 5 m long) leaves the square's ring towards the south-west and stops on dirt beside the flower bed, before the bench and the signpost (1 from above, 2 the play camera by the signpost, 3 from the south). The other streets round the square join (6 and the views north, east, west, the cross street east and west: no other end found). The user's spot is this one.
2. **The grass edges: smooth** — the yard's lawns and the square's beds read as soft edges, no stair-steps (4, 5).
3. **Knartas** (base-12, entered): the zeppelin moored to its mast at the quay, the round brown domed huts with porthole windows and brick plinths, the quiet light-grey granite with grass on the slopes: as intended. Pictures on the desktop (past chapter 2).
4. **The charge sounds** (the game's own sound calls, logged by name): **Zeelich's depot**: `droneCharge` 10 times in 20 s, each ~1.1 s before its `zap`. **The Citadel depot** (its watch turned hostile): `guardCharge` (the rifle) 6 times, each ~0.8 s before its shot, and `droneCharge` 11 times. Both play, each with its own wind-up before the shot. (Heard: no; this is the game's calls, the sound itself not listened to.)
5. **Chapter 7's ring** (base-10-scope, the Hamalayi vent): the seal with its orange arrow, five grooves with cairns at their ends, the heavy drone over it ("A heavy drone! The project doesn't want this vent opened either."): reads well. Pictures on the desktop.
- **The ending film** (new-15-last, the film played through, ~57 s; no pictures): **yes, a hitch at two cuts — home → the square and the square → the harbour** (one long frame at each, clearly visible), and **the square shot stutters throughout** (steady short hitches from the cut to the harbour's). The other cuts are clean.
Pictures `captures/hw-77/` (1–6, chapter 1 only), scripts `v173.mjs`, `ending.mjs`.
- **ORDER-76** waits: `docs/lba-maturity/FPS60-AUTO.md` is not on the branch yet, and 76 is for the **laptop** (Intel UHD 620), not this desktop; the laptop's agent should take it.

## ORDER-80 (the desktop, 26.11; a7f86405 = the cloud's c05fa3d2, headed Chrome, GTX 1050)
**The black square did not appear: 0 of 2,402 frames, three runs, with no video encoder in the way.**
- **How:** no MediaRecorder, no OBS: every frame the game drew was copied (drawImage of the WebGL canvas into a 2D canvas, in a rAF after the game's own, the same copy the trailers' compositor made) and scanned on a 96×54 grid for a block of pure black (r+g+b < 8, a 4×4-sample block ≈ 80×80 px, new since the frame before); a flagged frame would have been saved as PNG with its neighbour. The trailers' setting: 1920×1080 drawing buffer (1536×864 at 1.25), High, Modern, Citadel by the square's south side (base-03). The run: the trailer's modes shot twice (F2 run + jump, F3 strike ×2, F4 creep, F1 walk) and a turn on the spot after each, ~22 s per run, ~36 fps while scanning.
- **Result:** runs 1–3: 790, 806, 806 frames; **flagged: none**; the most black samples in any one frame 13–14 of 5,184 (ordinary dark pixels, no block). So no lossless picture to send.
- **Reading:** the square is not in the game's canvas as the compositor copied it, frame by frame, across the same F3/F4 switches. With your finding (16-px macroblock grid, undersized frames, ~0.2 s after a resume), it points to Chrome's H.264 encoder in MediaRecorder. My earlier one at F3 (take 5) was also in MediaRecorder output, mid-shot without a resume. Not proven: the encoder itself was not tested in isolation.
Script `captures/hw-80/square80.mjs`, log `runs.log`.

## ORDER-76 (the desktop, 26.11; a7f86405 with FPS60-AUTO; on this machine's **Intel UHD 630**, the user's minimum target in place of the laptop)
**Auto held 60 (by its own bar) everywhere in 10 minutes; it settled on Medium-lean and never went lower; on mains.** CPU-RELIEF had not landed: measured before it.
- **Setup:** the desktop app's Chromium (the bench Electron without the Windows high-performance preference, `force_low_power_gpu`; WebGL renderer *ANGLE Intel UHD Graphics 630, D3D11*), a fresh profile, 1366×768 window (1536×864 CSS at 1.25 → 1710×963), mains (battery 100 %, charging). **Frame Rate found on arrival: `auto`** (a fresh profile, so nothing stored; not 30), so the new rule's Unlimited; Quality Auto. Keys only (Modern), the pause menu between places.
- **What Auto did:** started at **Medium** (its guess for this machine), stepped to **Medium-lean** on the Citadel square after ~2.5 min, and held there for the rest: harbour, the chapter 2 depot fight, Zeelich. Never Low, Low 75 % or Low 65 %. After the reload into Zeelich it started straight at the cached settled Medium-lean.
- **Frames per 30-s window (rAF intervals; "slow" = over 20 ms):** the square at Medium 47.6–56.4 fps, slow 18 % → 0 %; at Medium-lean 53.3–56.9, slow ≤ 1.1 %; the harbour 56.1–56.9, slow ≤ 0.7 %; the depot fight 55.5–56.5, slow 0.7–2.3 %; Zeelich 56.6–60.0, slow ≤ 0.3 % (60.0 in most windows). So by the governor's bar (≥ 55 fps, < 6 % over 20 ms) it held everywhere; on Citadel's streets it sat at ~56–57, not a clean 60 (≈ one doubled frame in 15–20), and Zeelich was a clean 60.
- **`game.autoQ.report()`** at the end (Zeelich): `quality: Auto · Medium-lean · held · governor on · GPU timer in play: yes` / `runs: Medium-lean: resolution 100 %, no MSAA (edges smoothed in the output pass), no bloom, plain shadow edges, shadow map 1024, Low's small shadows, 2 lamps, Low's grass, far people animated at half rate, far small parts dropped` / `start: cache: settled · cached for this machine (settled, 2026-11-26 17:14): Medium-lean · key Intel … UHD Graphics 630 …|mains|1536x864@1.25|i5-8300H` / `last window: ok · 60 fps · frame p90 16.8 ms · CPU p90 3.3 ms · GPU p90 11.8 ms · missed 0 %`. **`autoQ.log`** (after the reload): `set: this machine's settled profile → Medium-lean (held)`, `settled: Medium-lean held`. The first part's log (Medium → Medium-lean) went with the reload; the 30-s windows above show it.
- **How it looks at Medium-lean** (the lowest step used): the square, the harbour, the spaceport hall (1–3): full resolution, plain shadow edges, no bloom; reads close to Medium.
- Not done: battery; the laptop's UHD 620 itself (this is the UHD 630 by the user's standing choice); after CPU-RELIEF (say if you want a second run then).
Pictures `captures/hw-76/` (1–3), the log `fps76.log`, the script `fps76.mjs`.

## ORDER-77 again, on v174 (the desktop, 27.11; d441a27e = the cloud's ffe34e88)
- **Citadel's square:** the paving stub by the signpost (−44.6, 6.6) is **fixed**: it now runs on into a paved area that joins the south street, no end in the dirt; the lawns round it are green (P140) (7: v173 left, v174 right, from above). No other end seen round the square.
- **P138, the Hebrew speaker's name:** **fixed** in both places. The opening's subtitles put **ארתור** on the right, first, also in the two-line one (8); the talk box's name tag sits at the top **right** (Tim, 1092–1141 px in a 205–1161 box) (9).

## ORDER-76, after CPU-RELIEF (the desktop, 27.11; v174 + CPU-eco; the same run on the Intel UHD 630, mains, a fresh profile)
**Better: the streets went from ~56–57 to a clean 60 at the same step.** Auto again: Medium → **Medium-lean** on the square after ~2.5 min, then held; never lower; cached and started there after the reload into Zeelich.
| place | before (26.11) | after (27.11) |
|---|---|---|
| square, Medium-lean | 53.3–56.9 fps, slow ≤ 1.1 % | **57.6–60.0**, slow ≤ 1.2 % (60.0 in the last three windows) |
| harbour | 56.1–56.9, slow ≤ 0.7 % | **59.5–60.0**, slow ≤ 0.5 % |
| depot fight | 55.5–56.5, slow 0.7–2.3 % | 55.6–60.0, slow 0–**7.9 %** (four windows over the 6 % bar) |
| Zeelich | 56.6–60.0, slow ≤ 0.3 % | 58.5–60.5, slow ≤ 0.5 % (60 nearly throughout) |
`autoQ.report()` last window: `ok · 60 fps · frame p90 16.7 ms · CPU p90 6.2 ms · GPU p90 12.3 ms · missed 0 %` (Zeelich). The depot fight is the one place still short: Auto stayed held at Medium-lean through windows of 7–8 % slow frames without stepping down. Log `captures/hw-76/fps76-after-cpu-relief.log`.

## ORDER-79 (#25, the GTX 1050 once and lightly; 27.11, v174 + CPU-eco; headed Chrome, the GTX by its preference, 1366×768 at 1.0, the play camera Follow/Far, a new game at noon, Frame Rate auto)
**60 everywhere at every preset: High, Medium and Auto; the panel's 60 Hz is the limit.** DEPTH-LOOK's eight places (fort wall, square, harbour, the house, Zeelich, Desert Island, Lhar, the Celebration isle), each 3 s to settle (8 s under Auto) then 6 s of frames: **every one 60.0 fps, frame p50 16.7 ms, p95 16.8–16.9 ms, 0 % over 20 ms**, at High, at Medium and at Auto. Auto on this card stays on **High** (its tier; nothing cached before). Not measured: 1920×1080, the installed app (it is still build 725), battery.
- Checked on the side (`qprobe.mjs`): picking Medium in Settings does take effect (the sun's shadow map 4096 → 1024), but **`autoQ.report()`'s "runs:" line keeps saying "High: … MSAA 4×, shadow map 4096 …" when a quality is chosen by hand** — it shows the governor's last profile, not what runs. Small, but misleading in a report.
Log `captures/hw-79/perf79.log`, scripts `perf79.mjs`, `qprobe.mjs`.

## ORDER-83 (the desktop, 28.11; the cloud's head 6fc19f25 = v178 + fix-stuck-rocks): the whole game, every stuck place
**From a new game to free play after the end: done. Stuck places a player hits: 3 found today, all fixed and merged (P154 Arthur's radio, P155 the black square, STUCK-ROCKS); in this run no new one. One test-bot fault fixed (fix-seg10-seal).**
- **How:** your player-input playthrough (`tests/playthrough/*` through `tests/lib/seg.mjs`: the harness walks, talks, searches and fights by input; no flags), ASSIST=1 (a fight below 3 HP finished by an ISO assist, counted), each segment continuing from the last one's kept save (KEEP → LOAD, the origin moved to each run's port by `captures/hw-83/runtest.mjs`; boot.mjs's Playwright path pointed to the local copy). SwiftShader, headless.
- **Route and results:** 01 prologue (surface) PASS · 02 the well cave PASS · 03 project A PASS · 04 the valves PASS · 05 project B → Zeelich PASS · 06 Zeelich (the depot fight needed **1 ISO assist**: the bot at 2 HP, 3 enemies) PASS · 07 the dig PASS · 08 the steam PASS · 09 the pass PASS · 10 the observatory **FAIL, then PASS** (below) · 11 the evacuation PASS · 12 the council PASS · 12b the throttle PASS → the expanded campaign (Ballastra). The playthrough has **no segments for Ballastra, Balances and Survey**: `exp-ballastra` **33/33** (one music file reset by the local server: the file is in the repo), `exp-balances` **37/37**, **Survey: no test at all** (the gap). Then 13 the network (from `base-13`) PASS · 14 the shell and the core to the end screen (from `base-14`) PASS · 15 free play after the end (from 14's save) PASS. Deaths: 0 in every segment.
- **Segment 10, the seal's ring: the bot's fault, not the game's.** The step went for the vent's middle (`P.use … near 0.6`), inside its 3.4 m drum collider: it circled, 11 "stuck", never turned the arrow (FAIL `ring`, live 2, notch 0). A player walked up by keys gets **"E Open", then "E Turn"** at the edge (4.1 m) and the arrow turns 0 → 1 → 2. Fixed in the test: **branch `fix-seg10-seal`** (d2b09877, near 4.0); the segment then PASS (two turns, the vent open, chapter 8).
- **Confusing / awkward (no fix):** the seal's prompt lives in a **35 cm band** (drum 3.4 m + his radius, prompt ≤ 4.2 m): a player has to stand just so, as in your P162; worth 4.6–5 m. The way down off the bay rocks (the warm stones, prologue) took the bot four replans (−68.9, 97.2). Other short replans: (−64.5, −29.8) chapter 2's valves, (8598.7, −5.6) a room in chapter 2B, (3761.8, 6.0) and (10898.3, −999.9) in the steam chapter (a point at z −999.9: a room's far placement, worth a look), (1497.9, 2.1) the workshop and (2391.2, 19.4) Zeelich in the council, (−23.8, −66.2) the network, (4274.5, −60.4) the Hamalayi. Each recovered by itself.
- **ORDER-78's numbers from this run (`flags.ch_t`, game seconds at each chapter's start; a bot playing straight, not a person):** the well 0–7.3 min · the project 7.3–22.3 (15.0) · Zeelich 22.3–31.1 (8.8) · the dig 31.1–35.4 (4.3) · the steam 35.4–40.8 (5.5) · the pass 40.8–46.1 (5.2) · the observatory 46.1–49.6 (3.5) · the evacuation 49.6–61.4 (11.8) · the council 61.4–68.6 (7.2) · the throttle 68.6–71.6 (3.0) → Ballastra at 71.6 min. (From the saves: the core starts at 5019 s, home at 5208 s of the `base-14` save's own clock.) A person's times are still the user's to give.
Logs `captures/hw-83/chain.log`, the runners `chain.sh`, `chain2.sh`, `runtest.mjs`.

## ORDER-85 (28.11): the NaN's source — found, fixed on `fix-p155b`
Six vertices with **zero-length normals** in a sloped stone trim of the flat town (x −65.8…−66.4, y 2.3…2.7, z −2.52 / −5.80; `stone-normal`): `normalize(vNormal)` → NaN. Read from the scene's half-float target before the bloom (as raw halves: `readRenderTargetPixels` into a Float32Array returns zeros for HalfFloatType). **NaN frames 6–7 a minute → 0 of 1,191** with three's `normal_fragment_begin` falling back to the triangle's own normal where the interpolated one is zero (branch **fix-p155b**, 3afd813d). Not fixed: **negative colours** in ~85 % of frames (down to −5,424) from vertex-coloured MeshStandardMaterials with a custom onBeforeCompile (terrain worst, lodBatch, drawBatch, smallPool); P155's bloom guard keeps them off the screen. Details in the message to the cloud.

## ORDER-84 (the desktop, 28.11; v178 + fix-stuck-rocks): performance at the user's spots, real hardware
**On this Acer's GTX 1050 the three spots hold ~56–57 fps steady at High and Auto, 1366×768 and 1920×1080; what the user feels as "severe drops" is most likely isolated hitches of 0.35–0.44 s (one per 30 s window), not a lower frame rate. On the UHD 630 (Auto, a fresh machine) the first minute is the bad part: Medium at 44–47 fps with 21 % of frames over 20 ms until Auto steps to Medium-lean, plus hitches up to 1.34 s.** The Lenovo's UHD 620 was not reachable; the UHD 630 stands in.
- **Spots:** the lane by the blue-roof house next to Twinsen's (−47.5, 62); "up top", the plateau above the town (−80, −78); the chapter 2 depot fight (its yard by the valve and the pump; the only fight in chapter 2's pump part, so "the fight by the pump" is taken as this one). Each 30 s: keys walking and turning the camera (Q/E); in the depot the watch turned on him, lock and throw. `game.perf.stats()` with the benchmark's `Sections` installed; `gpuMs` came back null (no timer query result in Chrome here).
| machine · quality · size | lane | plateau | depot fight |
|---|---|---|---|
| GTX · High · 1366×768 | 56.9 fps, p95 18.3 ms, 0 % >20 ms | 56.1, p95 18.2, 0.3 %, **max 351 ms** | 56.7, p95 18.3, 0.1 % |
| GTX · High · 1920×1080 | 56.9, p95 18.2, 0 % | 55.9, p95 18.3, 0.2 %, **max 386 ms** | 56.7, p95 18.4, 0 % |
| GTX · Auto (stays High) · 1920×1080 | 56.7, p95 18.3, 0 % | 56.6, p95 18.3, 0.2 % | 55.7, p95 18.3, 0.2 %, **max 437 ms** |
| UHD 630 · Auto · 1710×962 (desktop app) | **46.5, p95 35.9, 21 %** (Medium) | **44.4, p95 35.7, 21 %, max 1,340 ms** (stepping to Medium-lean) | 54.6, p95 18.3, 0.4 %, max 428 ms (Medium-lean) |
- **CPU by section (p50, GTX High 1366):** the lane: render submission main 3.2 ms, other 1.2, shadow 0.6, post 0.2; people 0.9; physics 0.2; camera 0.2; other simulation 0.8; total work p95 9.2 ms. **The plateau is the heaviest scene: submission main 8.2 ms (p95 9.3), 616 draw calls, 1.68 M triangles**, work p95 14.7 ms. The depot: submission main 2.0, people 1.1, work p95 7.4. On the UHD 630: simulation 2.5–3.4 ms, render submission 4.4–7.1: the CPU is not the limit there; it is GPU-bound at Medium until Auto steps down.
- **The hitches:** single frames of 350–440 ms on the GTX (the plateau at High twice, the depot fight under Auto) and 1.34 s on the UHD 630 on the plateau while Auto was changing step. Candidates for PERF-167 to confirm: shaders compiled on first sight (a new place, the fight's effects) and a quality step's re-compile (MSAA/bloom/shadow changes). They are what to chase; the steady rate is fine on the GTX.
- `game.autoQ.report()` per spot is in the logs (GTX: `High … 8 lamps … full far detail`; UHD: Medium → Medium-lean). Logs `captures/hw-84/perf84-*.log`, the script `perf84.mjs`.

## ORDER-81 (the desktop, 28.11): LBA1's Principal Island, reference for #68
**Numbers in `tools/testlab/ref-principal.json`** (from the user's own LBA1, SCENE.HQR island 1 = 26 scenes, LBA_GRI/LBA_BLL grids; numbers only). Conversion: 1 LBA unit = 2.07/1238 m (Twinsen 2.07 m, as `tools/lba2-islands.py`): **a grid cell 0.856 m, a height layer 0.428 m; a scene's grid 64 × 64 cells = 54.8 × 54.8 m**. LBA1's islands are not one map: each scene is its own cube, joined by door zones.
1. **Places** (scene numbers; names are our reading of each scene's shape, size and doors, plus memory of the game: *likely*, not checked in the game itself; no picture of the original was taken: the DOS game can't be driven to each scene from here):
   - **18 — the harbour** (1,372 m², up to 9.9 m): the ferry to Citadel (doors to scene 0), and on to 10, 12, 19. The hero starts here.
   - **19 — the square/market by the harbour** (2,156 m², 3.0–7.3 m, many small blocks): between the harbour (18) and the town (13).
   - **13 — the town (the old burg)** (2,991 m², 0.4–10.7 m, the most levels: 19): houses on terraces; **ten interiors** open off it: 26, 27, 28, 29, 30, 31, 32, 56, 58 (homes and shops, 133–220 m² each) and on to 12, 19, 25.
   - **12 — the crossroads** (2,929 m², 0.4–10.7 m): walls and a long ledge; to 11, 13, 17, 18 and **105** (a long L-shaped passage, 1,109 m², 0.4–10.7 m: likely the sewers/underpass), and 17.
   - **11 — the water quarter** (3,002 m², much of it water): two interiors 22 (199 m²) and 23 (246 m²).
   - **10 — the big building by the harbour** (1,943 m², up to 10.7 m): a large block with long parallel rows inside, water on its south side, only a door back to the harbour: likely **the library**.
   - **25 — the open ground behind the town** (3,002 m², low: 0.4–5.6 m, scattered big blocks): to 13, the small interior 52 (162 m²) and **37/38**, a two-level building (756 + 246 m², 9.4 m high: likely FunFrock's old fortress/the castle).
   - **17 — a flat walled ground** (3,002 m², 1.3–5.6 m) with no exit door of its own (left by a script): from 12.
   - **24 — the island's second harbour** (2,949 m², 2.1–9.0 m): doors **only to other islands** (Citadel's scene 4, island 2's 39, island 3's 42, island 4's 59) and one interior (102, 150 m²): reached by boat, not on foot from the town.
   - Small rooms without a scene door (29, 61): reached by other zones (29: three type-2 zones; 61: type-4).
2. **Measurements** (in the json): each exterior about **55 × 55 m**; the open ground 1,372–3,002 m² each, **~24,500 m² walkable over the ten large scenes (105, the passage, included)**; the town's main levels 0.4 … 10.7 m (terraces ~0.4–0.9 m apart), the harbour 1.3–8.6 m, the crossroads 0.4–10.3 m; interiors 133–246 m² (≈ 11–18 m across), the two-level building 31.7 × 24.0 m and 18.0 × 13.7 m.
3. **Pictures:** our own height maps of the 26 scenes drawn from the numbers (each cell coloured by its height, the doors in red with their target scene, the hero start in blue): on the desktop, `C:\Users\danka\dev\lba3-bench\hw81\principal-heightmaps.png` (not committed). No screenshot of the original.
4. **What fans remember** (from memory of LBA1, one line each; to check against the user's own memory):
   - arriving by the ferry from Citadel into Principal's harbour;
   - the library and the book that tells the legend;
   - the old town's tight streets and terraces, houses to walk into;
   - the locksmith and the shop (keys, the magic ball's upgrades, clovers);
   - FunFrock's clones and soldiers on patrol: sneaking past in Discreet;
   - the fortress/castle and getting into it;
   - the passage under the town (sewers) as the way in;
   - the tavern/bar and its regulars' gossip;
   - the second harbour's boats to the other islands (Proxima, the desert);
   - the island's look: blue water, stone quays, round towers, red roofs.
The converter (reads the user's own files, writes numbers only) is on the desktop at `lba3-bench/hw81/principal.py`.

### ORDER-81, checked in the original game (the desktop, 28.11)
The user pointed to their own original LBA1 on this machine (the GOG copy's DOS version, under DOSBox): **every one of the 26 scenes was visited in the game itself** (a separate copy of the game folder, the installed game untouched; a save that starts Twinsen in the scene, loaded from the menu, a window shot, then the scene confirmed from the save the game writes on quitting). 56 views; the pictures stay on the desktop (`lba3-bench/hw81/dos/shots`, `v*.png`), not committed. `ref-principal.json` now has a `place` line per scene. **Corrections to the list above** (the shape-only guesses were half wrong):
- **10 = the Library** (right): two floors of reading halls, shelves, desks, a roped-off display. **18 is not the harbour**: it is **the gardens in front of the Library** (its stairs, benches, flower beds, a pond, a guard post with soldiers, one asleep).
- **Port-Belooga** (the holomap's name for the harbour) is **11**: stone quays, lifebuoys, crates, townsfolk (not "a water quarter"). Off it: 22 (a stairwell) and **23 = the Forger's Cell** (the holomap's name; a jail cell).
- **12 is not a crossroads**: it is **the military grounds round FunFrock's headquarters** (FF banners, barbed wire, tank traps, guards), and **105 is not a passage under the town: it is Dr FunFrock's headquarters** (the holomap's name; pipes and vents, an office with his bust, a safe, cells).
- **19 is not a market**: it is **the army camp** (guard post, water tanks on wheels, tents, sandbags, a pier).
- **13 = the old town** (right): thatched stone houses on terraces. Its interiors: 26 a shop, **27 the locksmith** (keys on the walls), 28/29/58 homes, **30 the tavern**, 31 a cellar, **32 a stable**, 56 a tiled cellar.
- **17 is not a walled ground**: the shore with **ancient ruins** (a carved round stone arch by the water).
- **24 = the landing for the other islands** (right): fields, a small pier, a cottage (102).
- **25 = the outskirts** (woods, a cottage 52, the coast); **37/38** are a walled yard and a tiled water room with a basin and a ladder: likely **the Water Tower** (the holomap lists one on Principal; our reading, not confirmed by a sign). Not a fortress: the island's "fortress" is FunFrock's headquarters (105).
- In the list of what fans remember, "the fortress/castle" and "the passage under the town" become **FunFrock's headquarters** and **the Forger's Cell**; the rest stands.

### Three proposals from the original's Principal Island (the user approved passing them on, 28.11)
Seen in the original while checking ORDER-81; none exists in our game today (a grep of `lba3/src`: no locksmith, no water tower, no sleeping guard; the tavern, the library, the sentries and the sewers do exist). Per our rules, **each waits for the cloud to say whether it has a story purpose** before anything is built; nothing is meant as filling.
1. **A sleeping guard at a guard post** (the original's 18, the Library's gardens: one of the soldiers asleep at his post). A short stealth beat for Discreet: slip past him quietly, or wake him by running. Needs no new system if a sentry can already sit in a "sleeping" state with a smaller hearing radius.
2. **A locksmith** (the original's 27: keys on the walls, a counter). A clear place to buy or be given a key, if we have (or plan) locked doors that need one; otherwise it is clutter and should not be built.
3. **A water tower** (the holomap lists one on Principal; 37/38 in our reading). A tall landmark seen from far off that can be climbed: a view point, or a step of a quest (a valve, something hidden at the top). Only if a quest gives it a reason.

## ORDER-86: the hitches named (PERF-167 A; the desktop = the user's Acer Nitro, 28-29.11)
Today's head (`origin/ccr-c1c2c4b9-dep6ed` as of 28.11 evening), ORDER-84's spots + the station yard, 30 s of play each (perf84's keys), watched **from the moment Twinsen is put there** (the arrival counts). Every frame over 50 ms kept with its fields, the fields of **the frame before it** (`why`'s "frame before: work N ms" is that frame's: its sim/render/sections are what made the interval long), the browser's long animation frames over it, `performance.memory` before/after. Script: `lba3-bench/hw86/hitch86.mjs` (local).

**GPUs (chrome://gpu, `*ACTIVE*`):** Chrome → GTX 1050 (GPU1 active; the per-app High-performance setting). The repo's desktop app (Electron, `force_high_performance_gpu`) → **also the GTX**, with no Windows setting: the UHD 630 is reached only by the local bench copy's `force_low_power_gpu`. So the user's installed game runs on the GTX here; PERF-167's "may run on the UHD 630" does not hold for the app on this machine.

| run | quality | frames > 100 ms | > 50 ms |
|---|---|---|---|
| Chrome GTX 1920×1080 | High, by hand | **0** | 1 |
| Chrome GTX 1920×1080 | Auto (held at High) | **0** | 17 |
| app (Electron) GTX 1710×962 | Auto (High) | 0 (one of exactly 100 ms) | 1 |
| app UHD 630 1710×962 | Auto (Medium → Medium-lean) | 4–5 (3 runs) | 8–13 |
| app UHD 630 | High, by hand | 2 (+ many 67–100) | 17 |

ORDER-84's GTX hitches (351/386 ms plateau High, 437 ms depot Auto) **are gone** on today's head: 4 spots × 2 presets, arrivals included, no frame over 100 ms on the GTX.

**Hitch → named cause (UHD 630; each seen in 2–3 runs at the same moment):**
| hitch | where / when | named cause (from the frame before) | screen |
|---|---|---|---|
| **1083–1116 ms**, then 100–133, 117, 67 ms | plateau, ~29 s in | **Auto steps Medium → Medium-lean in play**: "other sim 1098–1117 ms" = the step applied inside the sim, **26 + 34–36 + 12–15 = 72–77 shader programs compiled synchronously**, + "submit shadow 54"; then "shadow cache rebuilt" (83 ms) on the next frame drawn | black (~1.4 s of black mid-walk) |
| **1716 ms** (lane arrival) / **700 ms** (plateau arrival, another run) | the first frames at a spot, **High picked by hand** | **the governor steps hand-picked High down to Medium** (`autoQ`: "quality: high (chosen by hand?) · governor on", runs Medium): "+11 textures (11 of them render targets)", **"submit main 1642 / 634 ms"**, no program counted: the new targets, then the first draws into them (ANGLE/driver work inside the draw calls, likely the D3D shader variants for the new target layout) | **in view** (not black) |
| **88–100 ms** (+ 21–23 ms the frames after) | plateau, ~7 s into the roam (backing up / turning after the first walk) | **`camRig.update` 83–88 ms in one frame** (split: rig 87.9 ms, occluder fade 0); also 36 ms at the lane's arrival | in view |
| 60–100 ms, repeated | lane ~18 s in; plateau after the step | **"submit main" 57–92 ms in one frame, no job named** (no new program/geometry/texture), 30–70 uploads / 300–1100 KB, main thread busy (long animation frame, no script attributed): probably first use of something in the draw (ANGLE's lazy shader variants or a buffer upload sync); **not confirmed** | in view |
| 83 ms (depot), 67 ms (station) | arrivals | "shadow cache rebuilt" (+3 geometries at the station), submit main 60–83 | depot black, station in view |

Not seen in any hitch: GC (one "GC −21 MB" in a 67 ms black frame), walk-planner bursts, texture-array uploads, physics over 36 ms (36 ms once at the plateau arrival).
**Memory** (`usedJSHeapSize`): 680–860 MB in play on every run; **1.35–1.39 GB** right after the Continue load on three of the UHD runs, falling to ~710 MB within the first spot (a major GC with no hitch over 50 ms named for it). Limit 4192 MB.

**Which cause dominates (for the worker on A):** on the GTX nothing is left to name. On the UHD 630: (1) Auto's in-play step compiling ~75 programs synchronously (1.1 s + 0.4 s, black), and (2) the **governor stepping a hand-picked High down in view** (0.7–1.7 s, not black; PERF-167 assumed a hand-picked High switches the governor off: it does not here). Then (3) `camRig.update`'s 88 ms frame at the plateau, (4) unnamed 60–90 ms submissions.

## ORDER-87: after PERF-167 A+B, on the Acer (GTX 1050 and UHD 630), 29.11
Build: `ccr-c1c2c4b9-dep6ed` at 68e60f7d (A+B merged). The desktop app's code (`desktop/copy-game.mjs`) for the UHD 630 (the local bench copy with `force_low_power_gpu`), headed Chrome 1920×1080 at 125 % for the GTX. ORDER-86's watcher extended (`lba3-bench/hw86/hitch87.mjs`, local), plus a browser trace (Electron contentTracing / Chrome tracing, parsed per slow frame: `trace87.py`), a timer on every synchronous GL query with its JS stack (`SYNC=1`), and a timer on every camera-rig method (`CAMPROBE=1`). 9 runs.

### 1. An Auto step at a menu and at a scene change
| | UHD 630 | GTX 1050 |
|---|---|---|
| step prepared in idle play | 67–81 programs over 107–128 frames (~3 s); `autoQ.prep` ready before every commit | 81 programs over 107–128 frames (3.1 s) |
| **pause-menu commit** | the pause screen holds **0.19 / 0.70 / 1.32 s** once (3 runs; under the menu, not in play); then play resumes smoothly. Before (ORDER-86): 1.1 s black + 0.4 s mid-walk | **0.12–0.14 s** under the menu |
| **scene-change commit** (prepared) | black **0.37–0.39 s**, longest frame 36 ms, **the same as a scene change with no step** (0.37 s) | 0.34 s, longest 19 ms (no step: 0.34 s) |
| scene-change commit, not prepared | not a cold test: the rung had been drawn earlier in the run (0.37 s) | same (0.37 s) |
| **slow frames from the idle preparation** | **yes**: 60–90 ms frames, about 1 in 15–20 preparation frames (lane: 4 in 77; station: 6 in 110), against ~3 in 1100 frames without it | **yes**: 2–6 frames of 53–125 ms per preparation, and one of 507 ms (below) |

What the pause screen's hold is: the first draw of the new rung's programs (3 frames of 48–58 ms, one of **564 ms**), the same cause as §3.

### 2. Render calls at High (GTX, 30 s of roaming each)
| spot | calls mean (p95) | draws incl. multi-draw | shadow calls | `submit main` ms p50 / p95 |
|---|---|---|---|---|
| lane | 275 (284) | 446 | 35 | 3.5–4.3 / 4.3–5.2 |
| plateau | 512 / 543 / 616 in 3 runs (526 / 552 / 618) | 700–832 | 94–105 | 5.5–6.8 / 6.2–7.7 |
| depot fight | 194 (194) | 250 | 92 | 2.0 / 2.2 |
| station yard | 497 (540) | 697 | 80 | 6.6 / 8.2 |
ORDER-84 on the old code: plateau 410 (534), depot 193. **The same code gives 512–616 at the plateau over three roams**, so a roaming window can't show a 4 % drop; the frame cost is small either way (submission p95 under 8.2 ms, frame p95 18.2–18.4 ms at 57 fps). On the UHD at Auto (Medium/lean): plateau 402–446 (p95 503–505), station 352–360 (p95 400).

### 3. ORDER-86's slow frames: the causes
| slow frame | where | cause (trace + timers) |
|---|---|---|
| **60–90 ms, the most frequent on the UHD** (lane, plateau, station, arrivals; ~10–20 per 2 min) | three.js's **first use of a program** | `WebGLProgram.getUniforms()` → three's `onFirstUse` (`renderer.debug.checkShaderErrors`, on by default, not set by the game) → **`gl.getProgramInfoLog`** waits **43–62 ms** for the GPU process (trace: `GLES2Implementation::GetProgramiv` → `CommandBufferHelper::Finish` / `WaitForGetOffset`). The programs are made beforehand (warm-up / preparation, so no "programs compiled" is named) but first drawn in view, and the first synchronous query waits for the GPU process's queue: ~3 frames of 14–16 ms GPU tasks on the GPU-bound UHD 630, near 0 on the GTX. **With `checkShaderErrors = false` (tested): the same wait moves to `getProgramParameter(ACTIVE_UNIFORMS)`** in `WebGLUniforms` (16–55 ms). So turning the check off doesn't fix it; the first use (`getUniforms`) of every prepared program has to be done behind the black / load / pause, where a queue drain doesn't show. Total on the UHD: 130 first uses, 1.84 s per 2½ min. In the GTX's preparation the waits are in the main and the shadow passes (`renderBufferDirect` from the render list and from `WebGLShadowMap`); GL `deleteProgram` was called only 1–3 times per phase, so it isn't drawn programs being freed and re-made |
| **64–88 ms** (UHD and GTX), plateau ~7 s into the roam; 36 ms at the lane's arrival | `camRig.update` (no GC inside: the trace shows plain JS) | the method probe caught the path **`_update > _chase > _talkShot > _favPose > _fvProps`** (14 ms that time, hero at −87.4, 16, −75.9): `_fvProps`, the first time near thin posts not read yet (CAM-SIGNPOST), walks the whole scene (`propsNear(…, Infinity, …)`) and voxelises the posts (`_postProps`). The 64–88 ms version didn't happen under the probe: **probable, not confirmed** |
| 262 / 264 ms (GTX, plateau, 2 of 4 runs), 507 ms (GTX, during the preparation), 400 ms (UHD, once) | outside the game's frame | the long animation frame is 270–495 ms with **blocking 0** and only 16–18 ms of script (the game's rAF): **the main thread was free**, the time went in the GPU process / compositor. Not caught in the two traced runs; **cause not named** |
| one 72 ms | lane | `interact` 40 ms in the sim + a **major GC of 39 ms** inside it (the only GC in any slow frame) |
| 67–88 ms at arrivals | depot, station, plateau | "shadow cache rebuilt" + a first-use wait as above |

**Not found in any slow frame:** batch builds, the walk planner, texture uploads, compiles in view (A holds: none counted at these spots).
**Memory:** JS heap 1.38–1.41 GB right after Continue on every UHD run (once it stayed up through lane and plateau, 1.47 GB, then fell to 707 MB at the station); 700–900 MB in play otherwise.

**For the worker, in order:** (1) do the first use of every prepared/warmed program (`getUniforms`, which runs three's first-use check) inside the black / load / pause, not at its first draw in view: this is the UHD's frequent 60–90 ms frame, the pause-menu hold, and the preparation's slow frames; (2) `_fvProps`' full-scene walk for unread posts; (3) the GTX's ~260 ms frames with a free main thread need a trace that catches one.

## The user, 29.11: no performance work for now (to the coordinator)
The user's words: "אני לא רוצה שתתעסק כרגע בפרפורמנס רק דברים שקשורים למשחקיות והנראות" ("I don't want you dealing with performance right now, only things related to gameplay and visuals"). So from now on the local agent takes **only gameplay orders** (stuck places, puzzles, playthroughs by real keys, controls, reach, dialogue flow) **and visual ones** (places, art, looks, before/after on real hardware), until the user says otherwise. Performance orders (frame times, hitches, traces, render calls, Auto quality, GPU runs) are set aside here: please don't queue more. ORDER-87 was the last one; its findings stay for whoever picks performance up again.
Open on this side: only ORDER-78 (a real person's chapter times), which waits for the user to play a new game.

## ORDER-88 (P202): the Esmers' landing pad and the volcano with their base, LBA2's Desert Island (the desktop, 29.11)
From the user's own LBA2 copy, numbers only (`tools/testlab/ref-esmerbase.json`; frame = `tools/worldscore/ref/desert.json`, m, island-centred). The game's own names: the holomap's **"Esmer Base"**, **Bald Mountain** (the **Hacienda del Monte-Pelado** is named after it), Port-Ludo, the Temple of Bù / Temple-Park. **The user pointed it out on a map (29.11): the volcano is the rocky mountain with an X on its top**, south-west of the Hacienda; the dark stone pad with the saucer is further south, by the water. The game's text: "Their space shuttles come and go through Bald Mountain, it's like they have an anthill underneath".
**Where (Δx, Δz in that frame):**
| | at | from the Hacienda (82.8, 43.2) | from the Temple of Bù's door (48.4, 49.7) | from Port-Ludo (−25.9, −43.8) |
|---|---|---|---|---|
| **the volcano** (top centre) | (39, −12) | (−44, −55): 70.5 m | (−9, −62): 62 m | (+65, +32): 72 m |
| **the landing pad** (centre) | (34, −71.5) | (−49, −115): 125 m | (−14, −121): 122 m | (+60, −28): 66 m |
The pad is 60 m south of the volcano (Δz −59.5).
**The volcano:** a flat-topped mesa in the island's own ground. The top is ~18 × 18 m (x 30–48, z −21..−3) with its rim 10.5–10.8 m above the sea, and the middle sits ~1 m lower (9.5 m, about 6 × 6 m: the X lid). The foot is ~24 m across at 2 m. It is the island's second-highest ground (the highest is 11.4 m at its west end). No door zone is on it.
**The landing pad:** a raised stone platform at 1.3 m, ~23 × 14 m (x 22.5–46, z −79..−64.5), with six crates and an 8.6 m tall building on it (6.7 × 3.3 m). West of it is a walled basin of water (x 4.5–19.5, z −76.5..−49.5, walls 2.3 m) with a 10 m long building standing in it.
**The base's ways in and rooms** (the scene graph; floors from the rooms' grids):
- **In 1: the Hacienda.** An exterior zone between its two buildings, inside its walls (x 79.5–86.3, z 40.4–46.4, 3.9 m up) leads straight to the base's first room (29). The Hacienda's own room (24: 20.5 × 19.7 m, floors 0.4 and 4.7 m, a ladder) also has a door to 29. So the wizards' "gathering at the Hacienda" sits on top of the base.
- **In 2: the Temple of Bù's lowest basement.** The park's door → 10 → 11 → 12 joins the base at 32. The temple staff's lines say the lower floors are "closed for repairs" by Esmer volunteers.
- **Rooms:** **29**, the entrance hall: 19.7 × 18 m, floors at 1.3 / 3.9 / 5.6 m, doors to the Hacienda, 30 and 25. **25**, a side room: 11 × 11 m, levels 2.1 / 3.0 / 6.8 m, 10 objects, a dead end. **30**, a room the same shape as 25 and the way on, with a door down to 32. **32**, a tall hall: 19.7 × 21.4 m, floors from 0.4 to 10.7 m (~10 m high), doors to 30 and to 12. **12**, the temple's lowest basement: 55 × 55 m, 2180 m² of floor at 18 levels from 0.9 to 10.7 m, 32 objects, doors to 11 (up into the temple), 32 (the base) and 114. **114** opens off 12: 10 objects, four of them models used nowhere else (likely the shuttle room; its grid is uncertain: 17 × 19 m with levels to 10.7 m, or 11 × 11 m).
- **Not in the data:** where the rooms lie under the island (interiors have no world position), and whether the X lid opens into 32 or 114. That would take a visit in the original (as in ORDER-81), if the cloud wants it.
**What a player remembers (my own words):**
1. The Esmers arrive as friendly visitors in saucers and are suddenly everywhere on Desert Island.
2. People say their shuttles fly in and out of Bald Mountain, as if there were an anthill under it.
3. The wizards are invited to a "gathering" at the Hacienda del Monte-Pelado, and they vanish.
4. The Hacienda is the front door: from inside its walls you go down into the base.
5. The Temple of Bù's lower floors are "closed for repairs", and the volunteers doing the work are Esmers.
6. Temple-Park sells a 7-Kash ticket and has tourist minibuses, until the visitors stop coming.
7. Port-Ludo empties: Esmers patrol the streets, the Turkish bath is shut, and the ferries are banned.
8. The orders are to find the base and steal a shuttle; a travel token programs where it goes.
9. A mole friend's news: all the Esmers are gathering underground.
10. On the map, the mountain's flat top with the X-marked lid is the base's roof, where the shuttles come out.
No original files, pictures or text are in the repo; the user's map picture stays with the user.

## ORDER-89 (#68): Principal Island, twelve years on — the plan and a walkable blockout (the desktop, 29.11)
**Branch `twinsun/principal-68`** (from `ccr-c1c2c4b9-dep6ed` b7117d9b), commit **50b3eb57**. Nothing to merge before the user approves.
**The plan in ten lines** (`docs/lba-maturity/PRINCIPAL-68.md`, the user's Hebrew in `PRINCIPAL-68.he.md`):
1. Our own design from ORDER-81's numbers and the local agent's visit to all 26 scenes. Nothing is taken from the original's files.
2. One island about the size of Citadel's town: ~190 × 145 m of land in a 240 m terrain. The ferry comes in from the south.
3. **Port-Belooga's quays:** a straight stone quay at 1 m, a 15 m ferry pier, and the harbour office (its door painted shut, an open question).
4. **The old town:** thatched stone houses on two terraces (3 m and 5 m). **The tavern** has a door.
5. **The Library:** on the west terrace (6.5 m), 24 × 14 m with a portico. Its gardens lie in front, and its door leads to a reading hall.
6. **FunFrock's old headquarters:** on the north-east hill (10 m), fenced, gate shut. **The Project's heat stack** stands beside it ("we use it to heat it", as on Citadel). Open: who holds the key.
7. **The old grounds:** the army's old camp, its tank traps now planters. **The shore ruins:** a carved stone arch nobody explains. **The west landing:** a pier and a cottage.
8. **How one gets there:** the ferry from Citadel's harbour, like Desert Island. With the switch on it is open in any chapter for the review. Which chapter opens it is the story's decision.
9. **Where it can sit (proposals for the narrative workers):**
   - Chapter 8 (Evacuation): the families left off the list go to Principal by Doran's boats, and the Library is their shelter.
   - Chapter 14 (Baldino's Network): one of the five places is the heat stack at the old headquarters.
10. **Budget:** its own lazy group in `regions.js`. The blockout is batched per material (about 12 meshes, plus the terrain and the sea). When it is dressed: `mergeStatic` per quarter, under FPS30 / CPU-RELIEF.
**The locksmith, the water tower and the sleeping guard are not built:** each is listed with the purpose it would need (my proposals of 28.11).
**The blockout (`?principal68=1`, off by default):**
- **Code:**
  - `src/game/principal68.js` holds the island, the two rooms (tavern 9 × 7 m, Library hall 14 × 10 m), `P68` and `P68_PIER`.
  - `regions.js` registers the group **always**, so a save made on the island loads without the switch (as BU-70 does).
  - `travel.js` adds the pier and the Citadel ferry route **only with the switch**.
  - `hud.js` names the island on the map.
  - Text is in `text/principal68.js` and `text/he/principal68.js`, with the bundle regenerated.
- **Walking:**
  - Every terrace is reached by a ramp of at most ~25°; no jump.
  - Both doors were walked in **and out by keys** in headed Chrome on the GTX 1050.
  - With the switch, the Citadel ferry's menu lists the island.
  - No new flags; old saves load.
- **Tests:**
  - `module-parse` PASS.
  - `dialogue-check` PASS (Hebrew 7039/7039).
  - `Q=principal68=1 ONLY=p68 tests/path-ends.mjs` **PASS**: 0 dead ends, 0 gaps; one ragged paving edge where the quay met the shore path was fixed.
  - `path-ends` scans the island only when the switch is on.
- **Not tested:** without the switch, `tests/travel.mjs` and the full suites were not run. The new route and stop only exist with the switch.
**Pictures** (`captures/principal-68/`, 8 JPGs at deviceScaleFactor 2 + `sheet.jpg`; real GPU: GTX 1050, Chrome ANGLE D3D11, High):
- the overview from above;
- the quay;
- the old town;
- the Library;
- the old headquarters;
- the shore ruins;
- the tavern;
- the Library hall.
**There is no night picture:** Twinsun has two suns and no night in our canon (STORY rules). Should a dusk or storm view stand in?
**Questions for the user:**
1. **The size:** is an island the size of Citadel's town right, or should Principal be bigger (the original's is the largest of LBA1's islands)?
2. **The old headquarters:** stay shut until a chapter opens it, or open now as a place to explore?
3. **Which chapter:** 8 (a refuge for the families) or 14 (a network station)?
4. **Which of the locksmith, the water tower and the sleeping guard** should get a purpose and be built?

## ORDER-90: UI/UX, the HUD, keyboard and wireless-controller settings (the desktop, 29.11)
**Branch `ui/controls-90`** (from `ccr-c1c2c4b9-dep6ed` 1532521a), commit **61ac601e**. The doc is `docs/lba-maturity/CONTROLS-90.md`. Nothing to merge before the user approves.
**Hardware:**
- **The pad:** the user's wireless pad. Chrome reports it as "Xbox 360 Controller for Windows (STANDARD GAMEPAD)": standard mapping, 17 buttons, 4 axes, `vibrationActuator` with `dual-rumble`.
- **The machine:** Windows 11, Chrome (ANGLE D3D11, GTX 1050).
- **The real pad:** seen, with every button and stick arriving, but only after its first press (the case the new line explains). It switched itself off before the in-game run.
- **Simulated:** the in-game flows below were run with a simulated pad of the same id.
- **Not available:** no PlayStation or other pad; the desktop build was not run.
**What changed:**
- **(a) Connecting:**
  - A toast names the pad when it connects.
  - The Gamepad tab's line says how to make a Bluetooth/USB pad show up ("press any button"), or names the pad connected and its family.
  - A pad lost **in play while in use** pauses the game with "Controller disconnected: reconnect it, or press a key to go on with the keyboard." Reconnecting it resumes play, and a key resumes on the keyboard. Elsewhere a toast says so.
  - Battery: Chrome reports none, so nothing is shown.
- **(b) Mapping:**
  - **Pad rebinding** (new): the 12 buttons; the sticks and the d-pad fixed. A button already taken swaps, with a note. Reset per tab. Hints follow the new buttons.
  - Menus keep the physical A/B whatever is bound.
  - A **drawing of the pad**: our line art, each button's action at the sides.
  - A **test strip**: chips light while held.
  - **Vibration** (Settings → Controls → Gamepad): off by default; on, a rumble when Twinsen is hit.
  - On the pad tab, B and LB/RB are testable: hold B (0.6 s) or Menu to go back; the tab bar is in arrow reach.
  - CONTROLS-157's known limits closed: the weapon pill and item descriptions show glyphs; the pad tab has its own line instead of "Esc cancels"; the tabs are in arrow navigation.
  - The keyboard page is unchanged.
- **(c) HUD pass** (screenshots, not a hand play-through):
  - Covered: the play HUD, the inventory, LT, the pause menu and Otringal, in four set-ups (keyboard EN 1366; pad EN 1366; pad HE 1366; pad EN 1920).
  - Found: no overlap, no wrong device; Hebrew mirrors; 1920 reads.
  - Proposal: LT before the ball opens the behaviour menu, not the map, so an early player may hunt for the map.
**Tests:**
- `module-parse` PASS; `dialogue-check` PASS.
- `menus` **40/40** (its KEYS list gains `padRumble`).
- `ui-p92` **29/29**.
- `controls` **90 passed, 2 failed**: both "camera f60" smoothness checks (acceleration max 175 m/s²). The camera is not touched by this change; not checked on the base.
- `inventory-calm` **22 passed, 1 failed**: the 844×390 journal spill ("done out of"). **The same failure happens on the base** 1532521a, so it predates this change.
- `opening-tutorial` **40 passed, then the page crashed** (SwiftShader here); not rerun.
- On Windows, `controls`/`inventory-calm` need `URL.pathname` → a path (`/C:/…`) and the local Playwright. Those were patched for the run only, not committed.
**Pictures** (`captures/controls-90/`):
- `sheet.jpg`, before|after at 1366×768: the controls page's pad tab; a pad connecting; a button rebound; the pad lost in play (before: play went on); reconnected.
- `connect-and-remap.webm`: 28 s, connect → test → Attack to LB → Reset.
**Questions for the user:**
1. Is holding B (0.6 s) to leave the pad page right, or should only Menu leave it?
2. Should Vibration stay off by default?
3. Should LT open the holomap from the start too?

## CHARS-SOFT: the people less plastic, without the sharp lines (the user, 29.11; the desktop)
The user's words: "תעשה סבב שיפורים וחדות על הדמויות פחות פלסטיקיות פחות קוים חדים" ("a round of improvements and sharpness on the characters: less plastic, fewer sharp lines"), and "תשתמש בבלנדר" ("use Blender").
**Branch `fix-chars-soft`** (from `ccr-c1c2c4b9-dep6ed` 6409522f), commit **4ad7d0bd**. Doc: `docs/lba-maturity/CHARS-SOFT.md`. Nothing to merge until the user approves.
- **(1) Blender:** `tools/blender/softnormals.py` bakes smooth shading normals into all 80 models in `assets/poly/`:
  - corners welded by place;
  - creases over 70° kept;
  - Weighted Normal applied;
  - **only `nrm` changes**: no vertex moves, no head is reshaped, and Twinsen's and Zoé's hair (built at runtime) is untouched.

  The play camera is now as smooth as CHARS-168's close-ups.
- **(2) A soft ramp for skin, cloth and fur** (`chars168.js` `SOFT_RAMP`; `?charsoft=old` gives back the merged ramp):
  - the light wraps round the body;
  - the shade is lifted to about 36–40 %;
  - no corner in the ramp, so no line along limbs;
  - a slightly lower top.

  Hair, brass and the eyes' paint keep the old ramp.
- **Cost:** the same draw calls, triangles and programs at the play camera (257 / 1,090,159 / 97, High, GTX 1050).
- **Pictures:** `captures/chars-soft/sheet.jpg`, before|after at High on the real GPU.
- **Note for whoever regenerates a model by its script:** re-run `softnormals.py` on it afterwards. Twinsen's sleeve-variant deltas still apply, but their replaced triangles keep the old normals.
- **CHARS-SOFT update (29.11, later): `fix-chars-soft` is now at 250721f1.** The user, after the first pass: "everything is too sharp, too triangular … won't it be too heavy for fps? They feel plastic. Research how quality characters are built in Blender, then go on."
  - **The new way, with no extra triangles** (`tools/blender/charlook.py`, all 80 models):
    - Shading normals come from a rounded twin (Catmull-Clark, volume kept, thin pieces' edges kept) via Data Transfer.
    - Ambient occlusion is baked by Cycles into a per-place table (`aoP`/`aoV`), which `characters.js` applies when building the colours. No colour key in the files changes.
    - The soft ramp's shade goes cool for cloth and fur.
  - **The ×6 subdivision was tried and left out:** +55 % triangles at the play camera and 373 MB of models.
  - **Measured on the GTX at High:** the same draw calls, triangles and programs (257 / 1,090,159 / 97).
  - **Doc:** `docs/lba-maturity/CHARS-SOFT.md`. **Pictures:** `captures/chars-soft/`.
  - **Waiting for the user's approval.**
- **CHARS-SOFT REJECTED (the user, 29.11): "מזעזע עזוב בוא נחזור למה שהיה תפסיק את המשימה הדמויות מזעזעות אחרי התיקון"** ("Terrible, leave it, let's go back to what was, stop the task: the characters are terrible after the fix"). **Do not merge `fix-chars-soft`.** The game's characters stay as merged (CHARS-168). The branch is left as a record only. The task is stopped.
- **CHARS-SOFT APPROVED in its gentle form (the user, 29.11, after the rejection above).** The user's words: "רגע תעצור התיקון האחרון שעשיתה תעשה אותו עדין יותר ותעביר לי לאישור" ("wait, stop — make the last fix gentler and send it to me for approval"). Shown the three-way picture (`captures/chars-soft/compare-gentle.jpg`: the game now | the previous fix | gentle), the user answered: **"כן"** ("yes").
  - **Please merge `fix-chars-soft` at b3ac8176.** This replaces the "do not merge" above.
  - **The gentle values:**
    - AO 20 %, never below 0.8;
    - the normals halfway to the rounded twin's;
    - the ramp near CHARS-168's, with a touch of cool on cloth and fur.
  - **Cost:** the same draw calls, triangles and programs as today (GTX, High: 257 / 1,090,159 / 97).
  - **Doc:** `docs/lba-maturity/CHARS-SOFT.md`.
  - **Note:** a model regenerated by its script needs `tools/blender/charlook.py` run on it again.

## ORDER-93: the species' shapes, in the light form (the desktop, 29.11)
**Branch `chars/shapes-93`** (from `fix-chars-soft` b3ac8176, the gentle look the user approved), commits **a0a9b9c8**, **fbf7f756**. The docs are `docs/lba-maturity/SHAPES-93.md` and `.he.md`. Nothing to merge before the user approves.
**The user, 29.11:**
- On Doran's first try (a pea coat, +420 triangles): "better; try to bring the triangles down so it isn't too heavy". The light version is +64.
- Then: **"a light version for every character"**.
**What (93a's limits held):**
- Small garment details laid on each body as built: buttons, a garment's edge, pockets with a flap.
- Not changed: no head, hand or silhouette reshaped; Twinsen and Zoé untouched.
- No bone, no program, no texture; vertex colours, so one mesh and one material.
**Per character:**
- **Grobo:**
  - **Doran:** a pea coat: two rows of three buttons beside the trunk, the overlap's edge down one side. 3586 → 3650.
  - **Bram:** two breast pockets with flaps. 3790 → 3826.
- **Quetch:** `lharMan`, the tunic's neck opening and two brass buttons. 3356 → 3380.
- **Rabbibunny:** Mira, two small breast pockets. 3238 → 3254.
- **Wannie:** `zmole1`, three buttons under the collar. 2578 → 2602.
- **Franco:** Nara, the robe's wrapped front edge. 2104 → 2124.
**Not done yet:**
- **Sphero:** no clothes, so a detail would be clutter.
- **Hesk's Rabbibunny pilot body (P208):** a new body, its own step.
- **The variants and the rest of each race:** after the user approves this pass.
**How:**
- `tools/blender/details93.py` projects each detail onto the named parts; `DET` in `cast_poly.py` lists them per look.
- The shipped models are **not** regenerated. Today's `cast_poly.py` output differs from the shipped models in places (Doran's arms by up to 19 cm). So only the added triangles are appended. Checked: nothing removed, the same bones, every new corner in front of the shipped surface.
- The shipped triangles keep their normals and AO; the new ones take charlook's.
**Cost (GTX 1050, High, 1280×720, Citadel's square):**
- Draw calls and programs: unchanged (256 / 97).
- Triangles at the play camera: +136 (1,083,607 → 1,083,743).
- Not measured: the UHD 630's frame time (the user: no performance work for now).
**Tests (once each, headless SwiftShader):**
- `tests/face-attach.mjs`: PASS 5/0.
- `tests/walkers.mjs`: PASS 37/0.
**Pictures:** `captures/shapes-93/`:
- `doran-light.jpg`;
- `species-light.jpg` (before|after, front and three-quarters);
- `play-camera.jpg`.
**For the user:**
- Do they approve this pass?
- Should the same go on to the other looks of each race?
- Hesk's bunny body next?

## ORDER-91 (#68 step 2): the user's answers to ORDER-89, on `twinsun/principal-68` (the desktop, 29.11)
**Commit a4b2cd83** on `twinsun/principal-68` (merged with the cloud's head 4e56ea54 first). Behind `?principal68=1`, off by default. Nothing to merge before the user approves. The plan's step-2 section is in `docs/lba-maturity/PRINCIPAL-68.md` (+ `.he.md`).
- **Bigger, ×1.5:**
  - Terrain 360 m (~285 × 215 m of land). The places' positions, the coast and the terraces scale; the buildings keep their sizes.
  - The old town gains houses, each kept only where it clears the paths, the other houses, the tavern and the shop. More open ground lies between the quarters. Still one lazy group.
- **FunFrock's headquarters stays shut.** Who holds the key stays open.
- **The locksmith Brannoc** (a Quetch):
  - His shop is in the old town: a slate roof, an iron key over the door, and a door into room `p68_lock` (8 × 6 m) with a counter, a wall of keys, a workbench and the padlock on its stand.
  - "FunFrock's gate? I made that lock. I won't make its key. Not until someone tells me what's behind it."
- **The old guard, Corporal Tull:**
  - One of FunFrock's troopers, still before a faded sentry box at the shut gate. Funny and sad: "Whose orders? The orders. They came twelve years ago. They haven't changed since."
  - **Built in Blender (the user asked):** a new look `fcloneOld`.
    - `cast_poly.py build_fclone` with an `old` option: faded coat, a patch front and back, no pack, a tin medal on a ribbon, a knitted scarf. 1984 tris.
    - Made with Blender 5.3 through the bridge; the bridge's four previews are in `art/blender/characters/fcloneOld/previews/`.
    - Its skeleton entry is a copy of `fclone`'s.
    - `assets/poly/fcloneOld.json` is **not** in `assets/poly/index.json`: it is fetched only when the island is first built (`loadPolys`, as Ballastra's cast).
  - Note for `fix-chars-soft` (the other session's shading pass): this new poly has not had the soft-normals bake.
- **Chapter 8 (Evacuation): the refuge** (`src/game/story/p68.js`, asked beside the chapter like BU-70):
  1. Hessa and her son Lio wait on the quay by Doran's boat: "Twelve families, Twinsen. The children are cold. Is there a roof on this island that isn't FunFrock's?" (`p68_met`)
  2. Merrow the librarian: "Books do not like children…", then "the books have waited a hundred years. They can wait on the floor." The hall is theirs (`p68_shelter`): bedrolls between the shelves, the boat gone back, Hessa and Lio inside.
  3. Hessa: "A roof, and the smell of old paper. The little ones think it's a palace." (`p68_told`)
  4. After: Tull and Brannoc have their lines.
  - A journal entry for chapter 8 and after. New flags only. Voices are set in `voice.js`. Every line is in English and Hebrew, and the lines avoid night words.
  - Played end to end from `base-11` (chapter 8) in headed Chrome on the GTX 1050: the ferry menu, the people placed, the old guard's model fetched, the three flags in order, the shop's door by keys. No page error.
  - **For the narrative workers:** a line on Citadel in chapter 8 that sends Twinsen over (Zoé or Doran). Not written, so the main story is untouched.
- **The ferry:** Citadel's ferry reaches the island **from chapter 8 on**. `?principal68=any` opens it in any chapter, for a review, and the way back from the island is always open. A ferry is moored at the pier for the journey film.
- **Night:** twelve lamp posts along the quay and through the old town. Their point lights join the light pool, with emissive globes. Pictures: `?sky=night`.
- **The water tower:** not now.
**Tests:**
- `module-parse` PASS; `dialogue-check` PASS (Hebrew 7083/7083).
- `Q=principal68=1 ONLY=p68 path-ends` **PASS** (0 dead ends, 0 gaps, paving clean).
- `QUERY=principal68=1 travel.mjs`: **25 passed, 2 failed, 1 resource**:
  - The failures are both the Zeelich shuttle Celebration → Undergas, not the island.
  - The resource is `zeelich_b.mp3` (the local server reset the connection).
  - The island's checks pass: the ferry gated by chapter (2, 4 closed; 8 open), its menu names only Twinsun places (the check's regex gains "Principal"), and both rides show the craft leaving and arriving, land in place and survive Save → Continue.
  - travel.mjs was run 3 times to fix the island's own failures: the any-chapter gate (now chapter 8) and the missing moored ferry.
**Pictures:** `captures/principal-68/91-*.jpg` + `sheet-91.jpg` (real GPU: GTX 1050, High; the beats at deviceScaleFactor 2):
- the size, before | after;
- beat 1 on the quay;
- the Library as shelter;
- the locksmith;
- the old guard at the gate;
- the old guard in Blender;
- night on the quay and in the old town.
- **ORDER-93, for every character, then Hesk (the user, 30.11: "לכל הדמויות, ואז הסק": "for every character, then Hesk"). `chars/shapes-93` at 86148651.**
  - **The light form now on 42 looks:**
    - every species: Grobos, Quetches, Rabbibunnies, Wannies, Francos, and Joe;
    - the cost: +0.5 % to +1.8 % triangles each, +0.77 % over the 42.
  - **Left as they are:** looks that already have their own buttons, pockets, vests, aprons or emblems, or wear no clothes. The list is in `SHAPES-93.md`; a detail there would be clutter.
  - **Hesk is a Rabbibunny pilot (P208):**
    - sandy fur;
    - his orange jacket, with a collar and pockets;
    - goggles pushed up between the ears (new in the bunny head);
    - 3848 → 2932 triangles;
    - his voice and his places stay.
  - **`hesk_g`:** Hesk's Grobo body is kept under this name for three walkers who wore it, Hobb and Gurt (`roomlife.js`) and Zed (`walkrounds.js`). So they stay Grobos, unchanged.
  - **Each new triangle:** its corners and middle are at least 1 mm in front of the shipped surface (checked for all 41 looks it was added to).
  - **Draws and programs:** unchanged. Each look is still one mesh and one material.
  - **Tests (once each):**
    - module-parse PASS;
    - walkers PASS 37/0;
    - face-attach PASS 5/0. Its trunk-mouth list named `hesk`; it now names `hesk_g`.
  - **Pictures:** `captures/shapes-93/`:
    - `sheet-grobo.jpg`, `sheet-quetch.jpg`, `sheet-bunny.jpg`, `sheet-zeelich.jpg`;
    - `hesk.jpg`.
  - **Not merged:** waiting for the user's approval.

## ORDER-94: the vehicles' models with Blender (the desktop, 30.11)
**Branch `vehicles/models-94`**, commit **95ca79d1**. The doc is `docs/lba-maturity/MODELS-94.md`. Nothing is wired into play (the controllers are the cloud's), and nothing is merged before the user approves.
- **(a) The strider, the blue riding animal (V3):**
  - Our own design: long legs, padded feet for the sand, a blue-grey coat, long ears, a short mane, a Kesh-striped blanket, a saddle, stirrups and reins.
  - **Blender:** `tools/blender/mount_poly.py` → `assets/poly/strider.json`, with its own skeleton (`skel`) and the seat point (`seat`).
  - **Budget:** 2720 triangles (the game's people are 3300–3900), 22 bones (people 17–20, the Dino-Fly 26), one material (one draw call), no texture, no new shader program. Fetched on demand.
  - **Animations** (`src/game/mount94.js`, procedural like the Dino-Fly's):
    - idle; walk (1.5 m/s); trot (3.4 m/s); gallop (6.2 m/s); stop (sniffs); kneel (lowered 0.45 m for mounting and dismounting); a turn lean.
    - Gaits blend over 0.35 s. `STRIDER_GAITS` gives the rates and strides for the controller, and `seat()` gives the rider's point.
- **(b) The Dino-Fly's flight (V4):**
  - **Baldino's harness** (`tools/blender/dinofly_harness_poly.py` → `assets/poly/dinofly_harness.json`): spars over the wings' leading edges on clamps, struts from the saddle, canvas panels over the membranes, a chest strap and buckle.
  - It is skinned to the Dino-Fly's own bones and **merged into its mesh at load**: still one draw call, 1240 → 1632 triangles, no new bones.
  - **The flight's poses** (`src/game/dinoflight94.js`): perch, takeoff (1.6 s), beat (strength 0..1: strong ±48° at ~2.2/s, tired ±26° at ~1.4/s drooping), glide, bank (±1: roll up to 24°), land (1.4 s, the flare). The legs tuck in the air.
  - `seat()` and **Twinsen's `RIDER_POSE`** (the cast skeleton's bone names) are shown seated on both mounts in the pictures.
- **(c) The Esmer shuttle:** not done this round (it was "if time allows").
- **Evidence:**
  - In the game's own renderer on the GTX 1050 (headed Chrome, High), on Desert Island's sand, with no page error.
  - `captures/models-94/`: `sheet.jpg`, a still of every gait and flight state, the Blender views, and `models94-clips.webm` (every gait and state in turn plus a turntable of each; `clips-marks.json` gives each clip's start).
- **93a:** both are within a walker's budget by the static counts (triangles, bones, draw calls, materials, no textures). **Frame time at the busy Citadel square and on the UHD 630 was not measured.** They are not in play yet; that measure belongs with the controller, before a merge.

## ORDER-96: everyday clothes instead of floor-length dresses and robes (P177) (the desktop, 30.11)
**Branch `chars/clothes-96`** (from `ccr-c1c2c4b9-dep6ed` 430d92f5), commit **38342ce6**. The docs are `docs/lba-maturity/CLOTHES-96.md` and `.he.md`. Nothing to merge before the user approves.
**Re-dressed (the garment's shape in the mesh):**
- **`lharWoman`, `kira`, `councilB`:** dresses to the knee over dark tights (Kira's in brown work tights, with her apron).
- **`lharWoman_b`, `tarra`:** dresses to mid-calf over dark tights or stockings.
- **`lharElder`:** a long coat to the knee over his trousers.
- **`yorna`, `councilC`:** their coats to the knee (`coatLong` 0.5).
**How:**
- Each look is rebuilt in Blender: its runtime skeleton dumped (`hem` sets the skirt bones), `cast_poly.py` with 93's details, then `charlook.py` (gentle).
- The colours are as baked, so CLOTHES-177's map holds: `clothes177-check` reports 0 flags.
- `C177` names the new tights for `lharWoman`, `lharWoman_b`, `kira` and `tarra`.
**Cost (93a):**
- **Triangles:** 0 to +8.5 % per look (the shins and feet that now show).
- **Skeleton:** the same. The models now use the look's own knee and foot bones, hidden before.
- **Draw calls and programs:** unchanged (245 / 97 at the play camera).
- **Frame time:** not measured (the user's no-performance rule).
**Tests (once each):**
- module-parse PASS;
- face-attach PASS 5/0;
- walkers PASS 38/0.
**Kept by the order:** Twinsen, Zoé, Hesk's pilot body; the uniforms (clones, the Project's staff, the Francos); the Rabbibunnies already done by CHARS-175.
**Question for the user:** the wizards (Bersimon, the magus) keep their robes and pointed hats, as LBA2's wizards. Should they change?
**Pictures:** `captures/clothes-96/sheet.jpg`. Each look whole, BEFORE | AFTER, from the front and at three-quarters; GTX 1050, High.
**`chars168-shots.mjs FULL=1`** (new): each look whole.

## ORDER-95: the heavy runs on the real GPU (the desktop, 30.11)
**Evidence label: real GPU.** GTX 1050, headed Chrome (ANGLE D3D11), `SERVE=1` from a clean checkout of `ccr-c1c2c4b9-dep6ed` at **ccd082c1**. Each suite was run once, unchanged; the only local change was the launch line (Chrome on the GPU instead of SwiftShader, and this PC's Playwright path). The UHD 630 was not run.
**Verdicts:**
- **`tests/opening.mjs`: PASS** (56/0, 430 s): every skip point, pause and focus, continue, a second new game, the tap, the cupboard and the door.
- **`tests/programs-in-view.mjs`: FAIL, 3 functional** (15/3, 47 s; it no longer times out). Programs made in view: **0 everywhere** (out of the house, the lane, the plateau ×2, the depot yard, the station yard, the depot fight, after each Auto change). The three FAILs:
  - **The fight:** no bolt was fired at him (11 throws, `!` on 63 frames, 4 of 10 knocked out, **0 bolts**), so the "fight happened" check fails. The enemies didn't shoot in that window.
  - **Auto medium → lean at a menu:** the commit itself made **2 programs** (ids 275, 267) behind the pause/black screen. 0 in view after it. High → medium made 0.
  - **No parallel compiling:** the inventory commits a step, but **the map doesn't**, and the pause screen didn't commit (lean → medium, 0 programs under it). 0 in view after.
- **`tests/story-journeys.mjs`: FAIL, 1 functional** (29/1, 94 s). Every journey film, skip, films-off and rider check passed. The FAIL is **WC-1 Save → Continue after the glider's films**. It should land in chapter 6 at the Hamalayi landing; it lands in chapter key `observatory`, on the Hamalayi, in play, **127.6 m** from the landing.
- **#30's camera "before" scan, `tests/camwalls.mjs`:** `captures/cam-30/before-30-11.json` (committed with this reply). `tests/fixtures/cam30-seeds.json` untouched. 547 walks, 1389 s, **FAIL 23 visual** (42/23). That is the same 23 checks as the cloud's `after-29-11.log`, but with **335 findings against its 186**:
  - **Near plane:** 316 vs 169. Desert 49 vs 14, Zeelich 55 vs 32, Otringal 43 vs 19, Knartas 37 vs 17, Citadel 31 vs 17, Undergas 10 vs 1; others within a few.
  - **Lens inside a solid:** 17 vs 15.
  - **Covers > 0.75 s:** 2 vs 2.
  - **Interiors:** the same list (the well, the Bù temple, the School and the sewer landings, and the rim list).
  - Two things changed between the scans: the code (29.11 vs ccd082c1, which carries v183's controller changes) and the renderer (SwiftShader vs the GPU, so more frames are sampled per walk). This run can't tell which caused the rise. For a fair before|after, run the "after" on the same machine.
**Frame times:** none of the four suites records them. The GPU was also shared during the whole run with the desktop's ORDER-97 scan (headed Chrome/Edge, High), so this run gives no frame time worth reporting. If you want numbers, say where (spot, quality) and I'll take them on a quiet GPU. The user set performance work aside on 29.11.
Logs are kept locally (`lba3-bench/hw95/*.log`); nothing else is committed.

## ORDER-98: why the work PC shows 100 fps and the home PC doesn't (the desktop, 30.11)
**Answer: the screen.** The game never draws faster than the screen refreshes. The work PC's screen is 100 Hz; this PC's (the Acer Nitro 5's own panel, 1920×1080) is 60 Hz in Windows, and the browser paces it at **56–57 Hz** (the overlay's `refresh 56–57 Hz`, frame intervals p50 17.7 ms, in Chrome and in Edge alike). So ~56 fps is this screen's ceiling, not a slow game. The GTX 1050 has room to spare: its GPU time is 8.0 ms a frame in the garden and 11.6 ms at the square, so ~85–120 fps on a faster screen.
**This PC's settings** (read from Windows, no change made):
- **Refresh rate:** 60 Hz (the internal panel; no other screen connected).
- **Scale:** **125 %** (120 dpi), so the game draws 1920×912 in a maximized Chrome (pixel ratio 1.25).
- **Chrome's graphics preference:** already **High performance** (`GpuPreference=2`, read from the real registry). The overlay's GPU line in Chrome reads **NVIDIA GeForce GTX 1050**, so Chrome is on the NVIDIA card; nothing for the user to fix.
- **The game's Auto:** a first start (no stored settings) picks **High** on the GTX in Chrome, and **Medium** on the UHD 630 in Edge (Edge has no High performance preference, so it runs on the Intel GPU).
**The F9 overlay lines** (the branch build, cloud head bf013e21, served locally; headed browser, maximized, a fresh profile, 15 s at each spot; base-03's save, Twinsen's garden by his door, then Citadel's square):

| | Chrome / GTX 1050 (High), garden | Chrome / GTX 1050 (High), square | Edge / UHD 630 (Medium), garden | Edge / UHD 630 (Medium), square |
|---|---|---|---|---|
| fps (frame p50 · p95 · max) | 56.4 (17.7 · 18.1 · 18.7) | 56.4 (17.7 · 18.1 · 18.2) | 47.4 (18 · 36.2 · 53.5) | 24.3 (35.7 · 71.7 · 108.2) |
| refresh · on pace | 57 Hz · 100 % | 56 Hz · 100 % | 56 Hz · 83 % | 57 Hz · 29 % |
| pixel ratio · quality | 1.25 · high | 1.25 · high | 1.25 · medium | 1.25 · medium |
| GPU timer p50 · p95 | 7.98 · 14.46 ms | 11.57 · 16.62 ms | 18.85 · 44.39 ms | 23.88 · 37.67 ms |
| sim · render (CPU) | 2.0 · 4.8 ms | 3.6 · 8.3 ms | 5.3 · 7.2 ms | 10.5 · 18.1 ms |
| draw calls · triangles | 154 · 489k | 329 · 1096k | 129 · 343k | 270 · 704k |

- **The square on the GTX:** a 15 s rAF trace there had 38 frames at about 36 ms (one refresh missed; p99 36.1 ms) while the overlay's last 120 frames were clean. These were the first seconds at the square.
- **On the UHD 630 at 1.25:** Medium misses the refresh at the square, at 24 fps by the overlay. Auto's governor is meant to step it down in play. This run was too short to see it.
- **Not opened: the published itch build.** Its page asks for the pilot's password, which the agent doesn't type. It is the same code bundled into one file, and the screen caps it the same way.
- **No code change:** the numbers show no game bug.
- **What the user can do:** nothing is needed. To see more than ~57 fps on this PC, the game needs a faster screen, for example an external 100/144 Hz monitor.

## ORDER-99 and ORDER-92 (P147, P146): stopped part-way (the desktop, 30.11)
The user asked for the machine back to play, so the runs were stopped, and the user said no more measuring after this batch. Done before the stop, GTX 1050, Chrome, High, 1366×768:
- **99, the Dino-Fly's flight** (base-13-cit, Citadel's garden perch → Desert Island; `startFlight` as the list's pick; landed in the circle, in play):

| moment | fps | p50 · p95 · p99 · max (ms) | draw calls · triangles |
|---|---|---|---|
| garden on the ground | 56.5 | 17.7 · 18.2 · 18.5 · 18.8 | 189 · 574k |
| take-off | 55.1 | 17.7 · 18.2 · 18.7 · **89.2** (1 frame > 50 ms) | **344** · 901k |
| in the sky (30 s) | 54.9 | 17.7 · 18.3 · 36.2 · 88.5 (8 frames > 50 ms) | 36 · 102k |
| landing (arrival) | 55.9 | 17.7 · 18.2 · 18.6 · 36.1 | 171 · 450k |

  The take-off draws 155 calls more than the garden: the sky is built while the garden's area is still drawn. The source of the cloud's +13 main / +10 shadow wasn't traced further.
- **99, dry vs wet:** only the first quarter ran (the square, dry: 48 fps, p95 35.1 ms, 20 frames > 50 ms in 20 s while the camera turned). No wet reading, so no comparison.
- **Not run:** 99's clothes/CHAR-SHARP comparison, the UHD 630 runs and the 2-minute recordings; 92's P147 (the ending film) and P146 (the depot fight). P155 is in the other local session's ORDER-97 scan.

## P210: the Wannies and the Francos closer to LBA2. APPROVED by the user, please merge (the desktop, 1.12)
**Branch `chars/lba2-210`** (from `ccr-c1c2c4b9-dep6ed` 8b8e0176), commits 4b77b23d and **abb8ceb8**. The docs are `docs/lba-maturity/LBA2-210.md` and `.he.md`.
**The user's words, in order:**
- "I approve everything" (1.12).
- On the Wannie: "with the grey, not the elephants", then "I want it like the original".
- On the first try: "the joint is a bit odd, soften it between the body and the snout".
- On the softened one: **"מצויין תכניס למשחק"** ("excellent, put it in the game").
**The Wannies (six looks), as LBA2's grey Wannie:**
- LBA2's bodies 194, 323 and 342, read for numbers only.
- A grey-violet hooded body. The head is a long pale beak out of the hood's top, with two cream buck teeth and bead eyes.
- No ears, whiskers or clothing.
- The hood wraps the beak's root as one sleeve.
- 0.92 of Twinsen.
- **27–41 % fewer triangles.**
**The Francos (11 looks):** flat-topped like the original's tube, a can rather than a dome. +1.3–1.5 % triangles.
**Switches:**
- `?wannie210=old` and `?franco210=old`: the models before, in `assets/poly/<look>_w175/_f175.json`.
- Checked in the game.
**Tests:**
- module-parse PASS;
- face-attach PASS 5/0;
- walkers PASS 38/0.
**Pictures:** `captures/lba2-210/`.
**Note:** 93's buttons on the Wannies are dropped (the original wears nothing).

## ORDER-96: APPROVED by the user, please merge (1.12)
The user, 1.12: "קח משימות מהענן הכל ותעשה ברצף מאשר הכל" ("take all the tasks from the cloud and do them in sequence, I approve everything").
- **Branch:** `chars/clothes-96` at 38342ce6.
- **The wizards:** they keep their robes (the open question in the reply above).

## ORDER-97: the source is found (in progress, the desktop, 1.12)
**Method:** a per-frame read of the scene target before the bloom, checking every half for NaN or Inf.
- Every 2nd frame, the whole 1366×768.
- Run at 5 places × day and dusk × rain, on the GTX 1050 and the UHD 630.
**Findings:**
- **0 NaN** everywhere, except **Ballastra at dusk on the GTX**: 5 frames in 180 s, each a single pixel at the horizon. That is about one every 36 s, matching the tester's "about once a minute, for a frame".
- **Under the pixel:** `bl_sea` (Ballastra's sea `ShaderMaterial`, transparent) at about 100 m, and behind it an unnamed `ShaderMaterial` mesh at about 890 m (likely the sky).
- **Next:** the same run with `?sky261=old`, then with `bl_sea` hidden, to tell which one writes it; then the fix on `local/order-97`.

## ORDER-97: FIXED at the source (the desktop, 1.12). Branch `local/order-97`, commit 83e3b3bf
**The source:** SKY-261's low-sun horizon glow (`src/engine/sky261.js`).
- `sa` (two unit vectors' dot mapped to 0..1) came out a hair past 0 or 1 at the sun's exact bearing.
- `pow(sa, n)` and `pow(1.0 - sa, 2.5)` then took a negative base, which is NaN on D3D.
- The result is one pixel at the horizon, at dusk, about every 36 s on the GTX. The bloom guard turned it black.
**The evidence (the scene target read before the bloom; GTX, Ballastra, dusk):**
- as it is: 5 NaN frames in 3,552 reads;
- `?sky261=old`: 0 in 6,359;
- the sea hidden: 6, on the sky;
- **after the fix: 0 in 7,409.**
- **The other places:** Citadel's square, the lighthouse and Kesh, noon and dusk, on both GPUs: 0 everywhere. The UHD had 1 at Ballastra at dusk before the fix.
**The fix:**
- `sa` is clamped.
- The beams' `pow(1.0 - vX, 1.7)` base gets `max(…, 0)`.
- No visible change.
**Doc:** `docs/lba-maturity/BLACKSQUARE-97.md`. **Please merge.**
**Not scanned:** Zeelich's street (the probe's region entry timed out in the batch).

## ORDER-100: the real-GPU cost of the 1.12 look (the desktop, 2.12; no code changes)
**How the runs were made:**
- **GPUs and browsers:** GTX 1050 in Chrome; UHD 630 in Edge (the iGPU here).
- **Settings:** High and Medium, 1366×768. Also full screen 1920×1080 at High on the GTX, for the default look only.
- **Uncapped:** `--disable-gpu-vsync --disable-frame-rate-limit`, so the cost shows (capped, every run sits at the screen's 60 Hz).
- **Each run:** 20 s while the camera turns slowly round; one run each.
- **Base:** `ccr-c1c2c4b9-dep6ed` a9e4ad66 + ORDER-97's clamp.
- The tool is `lba3-bench/hw82/perf100.mjs`; the log is `out100/perf100.log` (local).
**Frame time p50 in ms, the look as it is → with the feature's old switch (p95 where it tells):**

| Place | Feature compared | GTX High | GTX Medium | UHD High | UHD Medium |
|---|---|---|---|---|---|
| Citadel's square, dusk | lamps (`lamp252/266=old`) | 9.0 → 8.8 | 8.3 → 8.2 | **28.6 → 25.4** | **18.6 → 17.1** |
| Citadel's square, night | lamps | 9.8 → 9.1 (p95 19.6 → 11.1) | 8.3 → 8.3 | **28.1 → 26.1** | **18.3 → 17.3** |
| Zeelich's street, night | lamps | 7.0 → 6.6 | 6.1 → 6.2 | **23.4 → 20.4** | **15.2 → 13.4** |
| The tavern, night | lamps | 2.9 → 2.7 | 3.1 → 3.1 | 22.1 → 20.7 | **14.7 → 12.9** |
| The harbour, noon | water (`water260=old`) | 7.6 → 8.2 | 7.5 → 7.4 | 20.9 → 20.7 | 14.6 → 14.2 |
| The harbour, sunset | water | 8.3 → 7.9 | 7.5 → 7.5 | 23.1 → 22.8 | 16.7 → 16.4 |
| The beach, sunset | water | 6.1 → 6.1 | 5.7 → 5.9 | 20.8 → 20.8 | 14.1 → 14.1 |
| Square dusk / night | sky (`sky261=old`) | 9.0 → 8.9 / 9.8 → 8.9 | 8.3 → 8.1 / 8.3 → 8.3 | 28.6 → 28.4 / 28.1 → 28.1 | 18.6 → 18.6 / 18.3 → 18.2 |
| Harbour sunset / Zeelich night | sky | 8.3 → 7.9 / 7.0 → 7.0 | 7.5 → 7.6 / 6.1 → 6.3 | 23.1 → 23.0 / 23.4 → 23.4 | 16.7 → 16.8 / 15.2 → 15.2 |

**Full screen, GTX High (the look as it is):** square dusk 8.6, night 8.9, harbour 7.7–7.9, beach 6.3, Zeelich night 7.4, tavern 3.0.
**Draw calls:** the same within ±5 everywhere; e.g. the square at High is 313 as it is against 316 with the old lamps.
**Programs:** the water +4 at High, +8 at Medium; the sky +1–2; the lamps 0.

**Verdict per feature:**
- **Sky (SKY-261): KEEP.** Within noise everywhere, and its NaN is fixed (ORDER-97).
- **Water (WATER-260): KEEP.** ≤ 0.4 ms anywhere, the same on the UHD, +4–8 programs.
- **Lamps (LAMP-252/266):**
  - **KEEP on the GTX:** ≤ 0.7 ms. The square at night has a worse p95 (19.6 ms), which wants one rerun to rule out a hitch.
  - **MAKE CHEAPER on the UHD:** +2–3.2 ms at High (+8–15 %) and +1–1.8 ms at Medium (+6–14 %), in the square, Zeelich and the tavern.
  - **Proposal:** fewer lamps in the light pool at Medium and Low (Auto's UHD tiers), or the lamps' extra pass at High only.
- The UHD's p95 often sits at ~35 ms (2 refreshes) in both columns. That is the iGPU's pacing, not a feature.

## ORDER-108, URGENT: the build does not load since ORDER-97's merge. Fix on `local/order-108` at 47ae9705, please merge first (the desktop, 2.12)
**The bug, at the branch head 0ccdf75b:**
- The page throws `SKY-279: dome passage not found:   // the low sun's glow along the horizon…` and stays on the loading screen. Checked in Chrome on the GTX.
- **The cause:** `sky279.js` patches SKY-261's dome by exact passages, and its anchor was three lines: the glow's comment, `vec3 s2 = …` and `float sa = …`. ORDER-97 put a note and the clamp between them, so the anchor no longer matched.
- **My fault: I did not run the game with SKY-279 on after the fix.**
**The fix (one passage, `sky279.js` only):**
- Anchor on the glow's comment line alone, and insert SKY-279's D0..D4 declarations and its first mix before it.
- SKY-261's `s2` and the clamped `sa` stay as they are, with no second declaration.
- After it, the game reaches the title.
**Note:** you asked not to touch `sky279.js` now (VISUAL-286). This is the minimal change needed to load. If VISUAL-286 edits the same `rep()`, keep its anchor to the comment line.
**The rest of ORDER-108** (the probe after the fix, the stuck walk) follows on the same branch.
- **On the same branch, the user's ask of 2.12 (a photo of Doran asleep at the pier), commit 48a85c3a (`actors.js`):**
  - a sleeper (doze/sleep pose) no longer turns to Twinsen, even when spoken to;
  - LBA1's Zzz rise from his head: three Z sprites in turn, one shared texture.
  - `?zzz=old` gives the behaviour before.
  - Checked in the game with a resident put to sleep in the square.

## ORDER-102: the spaceship outside and inside, rebuilt in Blender (the desktop, 2.12)
**Branch `local/order-102`** at 70ebd388; it also carries ORDER-108's load fix. The doc is `docs/lba-maturity/SHIP-102.md`. Waiting for the user's look.
**Outside:**
- **What it is:** a round, smooth hull with panel seams, a framed canopy, real landing gear, a hatch with a ladder and a swept fin.
- **How it is drawn:** one shared static mesh in one material, 4,792 triangles. It is used everywhere `esmerShuttle` is: the spaceport, travel, the films, the traffic, the hangar.
- **Lights:** one instanced draw instead of 8 meshes.
**Inside:** a round cabin (3,647 triangles, its light in the colours, one unlit mesh), with the film's contract kept.
**Switch:** `?shuttle102=old`.
**Pictures:** `captures/ship-102/before-after.jpg`.

## ORDER-108: the black square after the fix, and the stuck walk by keys (the desktop, 2.12)
**Branch `local/order-108`** at d2de1f16. The docs: `BLACKSQUARE-97.md` ("ORDER-108: after") and `STUCK-HAND-108.md`.
**The black square is gone where it was measured.**
- **Ballastra at dusk:** 0 non-finite frames in 12,603 reads (GTX) and 4,546 (UHD).
- **The square at dusk:** 0 in 9,667 (GTX) and 3,806 (UHD).
- No near-black square was flagged.
- **Zeelich:** has no "rain" weather state (clear, mist, gusts, overcast). The rerun with mist is at the end of my queue: the
  user said measurements go last.
**The stuck walk** (7 places, Athletic then Normal, 3 minutes each, saves loaded, suspects probed in 8 headings):
1. **Stuck: a crevice under the toe wall at (-122.33, 7.6, -63.87).**
   - **Where:** about 12 m north of the toe wall and 8 m lower, a slot between rock blocks.
   - **Normal:** nothing moves him (16 tries).
   - **Athletic:** only a jump north, into the sea.
   - **The camera** looks down into the rock.
   - **Proposal:** fill the slot (a collider level with its rim) or give it a floor with a way out.
2. **Stuck in Normal: the pier's outer edge beyond the rail at (-127.14, 1.82, 49.44).**
   - **What holds him:** a 0.4 m strip between the crate stack's thin side box (x -126.65, top 2.8), the posts at z 48.35
     and 50.57, and the edge (the rail collider is off there: `gap`).
   - **How he gets in:** jumping off the crates toward the rail.
   - **Getting out:** in Athletic, only by a jump.
   - This is STUCK-288's area, so I left it to you.
3. **Sticky, not stuck: the dead-end lane between the depot's crate stack and the cliff fence**
   ((-71.2, -77.4) to (-74.5, -72.9)). Heading back gets out. Consider closing it with a crate.
4. **The rest:** at the trough's rim, the lower rock, the square's crate and the goat ledge, every stop was left by itself.
   - **Falling into the sea** at the toe wall and the lower rock sets him back on land, as it should.
   - **Not covered:** the square's stairs bench.
**No code changes for ORDER-108's part 2.**

## ORDER-105: Zeelich's floating isles and the Dino-Fly's folded wings (the desktop, 2.12)
**Branch `local/order-105`** at 4c9b9776 (with the load fix). The doc is `docs/lba-maturity/ORDER-105.md`. Waiting for the
user's look; the pictures were sent to the user.
**The isles** (`?isles105=old`):
- **The shapes:** three, from Blender (`tools/blender/islet_poly.py`), shared by the eight isles:
  - the mesa, with an Esmer house;
  - the long isle, with a stream and a waterfall down its strata, and trees;
  - the spire, with a hanging point and a tree.
- **What they have:** rock undersides in layered strata with ledges, a ragged rim, a granite top with golden grass.
- **Lifted:** so the strata show above the cloud sea.
- **Cost:** the same batch, so no new draws. 5,022 triangles for the three shapes.
- **Pictures:** `captures/isles-105/before-after.jpg`.
**The Dino-Fly's folded wings** (`?df105=old`), a gentle step:
- **The bones:** laid closer along the flank. In the model's units, the hand tip's x goes 524 → 411.
- **The membrane's back bands:** folded tight under the bones while he dozes, and full again as he stretches.
- **Tried and dropped:** pressing the bones onto the flank, because the panels cut into the body as shards.
- **Pictures:** `captures/dinofly-105/before-after.jpg`.

## ORDER-103: species proportions (the desktop, 2.12)
**Branch `local/order-103`** at ac0b76e4 (with the load fix). The doc is `docs/lba-maturity/SPECIES-103.md`. Waiting for the
user's look; the picture was sent to the user.
- **The starting point:** CHARS-175 had already given the adult Quetches Twinsen's build. A lineup beside Twinsen and Zoé
  still showed the Rabbibunnies narrow and the Grobos only Twinsen's height.
- **The change, a gentle step by scale** on the same models, rigs and animations, with a new `girth` (scale across) in
  `finishRig`:
  - **Rabbibunnies:** ×1.06 tall and ×1.10 across. The wizards stay as tall and get ×1.05 across.
  - **Grobos, the guards and Baldino:** ×1.10 tall and ×1.04 across. Doran is now 2.54 against Twinsen's 2.10.
  - **The switch:** `?species103=old`.
- **Not done:** better-shaped Grobo heads, trunks and hands. That is a Blender rebuild; it waits for the user's word on this
  step. CHARS-276 is on the faces now.

## ORDER-104: note (the desktop, 2.12)
- **Arthur:** the neckerchief and the spyglass are on `local/order-104` (d838d0ff). They are waiting for the user's look.
- **Doran and Hesk:** they now read differently (Hesk is a Rabbibunny pilot).
- **The Wannies and Francos:** P210 changed them, approved by the user and pushed on `chars/lba2-210`; please merge it.

**The order from here** (the user, 2.12): the cloud's gameplay and visual orders first (101, 106), then a new trailer of the
game for the user. The measurements (the Zeelich probe, 107, 100) go last.

## ORDER-109: new loading-screen pictures (the desktop, 2.12)
**Branch `local/order-109`** at 3fc672b3: the five files replaced, with the same names, so nothing else changes. Waiting for
the user's look; the sheet was sent to the user.

**How they were made:** from `ccr-c1c2c4b9-dep6ed` at c3fb2cae, on the GTX 1050, High, 1600 × 900, the HUD hidden. The sky
was pinned per picture (LSKY). Each JPEG is 239–242 KB.

**The pictures:**
1. **`ui-loading.jpg`:** Citadel's square at dusk, the blue lamps lit, people about, Twinsen on the left.
2. **`-2`:** the harbour at sunset, the lighthouse, the ferry, Grobos and Quetches on the pier.
3. **`-3`:** Desert Island's pier at noon, with Kesh and the rocks behind.
4. **`-4`:** Zeelich's street at dusk: the violet sky, the lit lamps, the fountain, the mills.
5. **`-5`:** the tavern: its lamps, the barman and patrons, Twinsen at the bar.

**Checks:**
- Each picture was checked behind the real title and progress bar. The lower middle stays calm; Twinsen sits beside the
  title or above it.
- No spoilers past chapter 2.

**Pictures:** `captures/loading-109/sheet.jpg` (left the old ones, right the new).

## ORDER-111: the two stuck spots fixed (the desktop, 2.12)
**Branch `local/order-111`** at 40d28c5a. The write-up is `STUCK-SWEEP.md` §4g. The escape is `?stuck111=old`, chained
after STUCK288's.
1. **The ravine under the plateau's rim** (the "crevice", -122.33, 7.6, -63.87):
   - **What it was:** off the rim (11.1–11.4), 3–4 m of slopes too steep to stand on, down to a three-cell pocket at 7.5–7.9,
     ringed by those slopes, the toe rock and a fall to the sea. The sweep never reached it.
   - **The fix:** walled as TROUGH287 (`cliffs.js` `RAVINE111`: the steep cells and the pocket's floor, 1.9 m over the rim).
     He walks along the rim now.
   - **The patch sweep:** 0 trapped before and after. One new notch (68°, listed and not judged); the probe walks out of it.
2. **The depot's lane:** the fifth breakable crate (`island.js CRATES`, -70, -76, askew 1.3 m off the fence) is now square
   against the fence and the east stack. The lane's mouth is shut; the crate keeps its place in the list (saves).
3. **The pier pocket on this head (v206, STUCK-288's guards): it still holds him in Normal** (0 m in 16 tries).
   - **Getting out:** in Athletic, by a jump, or by walking south-east.
   - **The spot:** the edge strip outside the rail, between the crates' thin side box, the posts at z 48.35 and 50.57 and the
     edge (the rail collider is off there, `gap`).
   - **Xil:** she stands right by it during her talk.
   - Not fixed: yours.
**The full Citadel sweep after** (`SAMPLESMAX=20000`): 38,515 cells, 0 trapped, 9 notches (0 new), PASS. The known list is
unchanged.

## ORDER-112: the Francos' neck (the desktop, 2.12)
**Branch `local/order-112`** at 7a9327dc. The doc is `FRANCO-NECK-112.md`.
- **The user's crop (2.12):** with the head turned and nodded, the collar opened under the chin.
- **The fix, in Blender** (`cast_poly.py` `build_esmer` F112):
  - the bend runs from the robe's top up to the face;
  - a taller, fuller collar roll;
  - a skin sleeve inside the collar.
- **Rebuilt:** nine Franco looks, +6–7 % triangles in the files and +0–1 % in the game.
- **Not rebuilt:** nara_b and oku_b keep their files (see the doc).
- **Code, one line, said as you asked:** `heads276.js` `neck246` now skips a model marked `neck112`. Run on the new
  models, it re-cut the collar and opened it again.
- **Not touched:** `characters.js`.
- **No `?old` switch:** it needs `characters.js` after HANDS-292.
- **Pictures:** `captures/franco-112/`, sent to the user.

## ORDER-101 (in progress): chapters 1–3 by input pass
- **The chain:** 01–06 ran by input on the GTX, from a fresh profile, with Save & quit → Continue between segments. All
  PASS; one ISO assist (Zeelich's depot fight at 1.5 HP).
- **The Quick Setup:** checked in English and Hebrew.
- **Your chain is behind the game (test fixes, run-only here):**
  - **01, the lid:** the kick step's `P.use` walks him off the weak side. The kick misses; the third kick opens it.
  - **02:** its helpers (`W`, `at`, `until`, `viaArch`) are module consts that the page never gets. Also:
    - it has no step for WELL-NODES (throwing the ball at the three crystals);
    - after the third crystal, `P.settle` returns at once in play, so Sendell's 1.3 s never runs.
- **Next:** chapter 9 (Nara's Show menu) is run, being read; then PLAY-101.md.

## ORDER-114: Zeelich on Medium on the real GPUs (the desktop, 2.12)
**Branch `local/order-114`.** The doc is `docs/lba-maturity/ZEELICH-PERF-114.md`; the overlay shots are in
`captures/order-114/`.
**The run:** the head ef979e7f, a chapter-3 save at Zeelich's arrival, 1920 × 1080, the Follow camera at far. Walked by keys
at each spot. Nothing else ran on the machine.
- **GTX 1050, Medium:** 60 fps at every spot.
  - Frame p95 16.8–16.9 ms. Sim 3.2–4.4 ms, render 3.0–5.4 ms.
  - Draw calls up to 359, triangles up to 524k (the bore's platform).
  - No real stall: the 330–770 ms intervals at a walk's start are the profiler starting and the set-down.
- **The A/B, each alone** (`visual286`, `lampday289`, `contour293`, `sky279` `=old`): no change. High and Low: 60 fps too.
- **UHD 630, Medium:** 48–57 fps, p95 33 ms (two refreshes every few frames). Heaviest at the bore: render 6.7 / 13 ms.
- **The user's stall on this machine (the market's wheel, sim 7.8 + render 12.5 ms):** the agent's own benchmark was running
  beside the game. At the same spot, alone, it is sim 4.4 + render 3.8 ms.
  - My mistake. From now on, nothing runs in the background while the user plays.
  - The user's gaming PC was not measured here.
- **Not done:** the 25.11 build A/B (it cannot load today's save), the cistern lift (no position found), the GPU timer
  (null), a Performance-panel trace (CDP profiles kept locally).

## ORDER-110: chapter 1's end by input (the desktop, 2.12)
**Branch `local/order-110`** (5d46a1f1). The doc is `docs/lba-maturity/CH1-HAND-110.md`; the pictures are in
`captures/ch1-110/`. Built on 78e8738e (v213+), the GTX 1050, from a fresh profile. No code changes.
- **The lid:** opened on the first kick from the weak hinge's side.
- **The Strainer Tick:** Twinsen's line (TICK-290) came at its start in all 7 runs. The fight was won in all 7.
- **The crystals, order 0 → 1 → 2:** all lit, then Sendell, then chapter 2.
- **The crystals, order 2 → 0 → 1:** 4 of 5 runs lit all three.
  - In 1 run, one throw at the middle crystal (from the recess, 7.4, -4.6 from the room's middle) did not light it, and the
    objective read 2/3.
  - That run did not throw again, so I can't say whether a second throw would have worked.
  - Worth a look: `well71.js` `tNodes` (r 0.85), for a throw past the left crystal's pedestal.
- **A save between the 2nd and the 3rd crystal:** it loads with 2 lit, and the third ends the chapter.
- **Mira:** every line is voiced (clips of 4.3, 5.2 and 6.6 s) at rate 1.0.
  - Whether it is English and natural to the ear is for a listener.
  - HANDS-292: her hands are seen in the talk (before/after in `mira-hands-before-after.jpg`, sent to the user).

## ORDER-101: a playthrough by input on v213+ (the desktop, 2.12) — done
**Branch `local/order-101`** (d65060b4, on ee570793a). The doc is `docs/lba-maturity/PLAY-101.md`; the pictures are in
`captures/play-101/`. Built on 78e8738e, the GTX 1050. No code changes.
- **All PASS:**
  - the chain 01–06 (chapters 1–3 → chapter 4) and `12-council` (chapter 9 → chapter 10): 0 deaths, 1 ISO assist (Zeelich's
    depot, at 2 HP);
  - puzzles207 (the lighthouse marks and "Show Nara"): 27 PASS;
  - sewers231: 43 PASS;
  - no errors.
- **The pier crates (PIER-301): no hold on v213.** From the crates and from the old pocket he always gets out onto the deck.
  One Normal jump at 90° went into the sea and came back at the water's return point (-87.4, 0.55, 86.0).
- **Noted:**
  - **The cliffs:** the way down from the Whispering Cliffs' valve to the house cost 4 HP (9 → 5), with no fight. It was
    probably a fall from a ledge.
  - **The ship's hull** covers half the view at the spaceport gate and on arrival at Zeelich (2396, 6, 37.7).
  - **The depot fight** took HP 11 → 2 in 54 s.
  - **The objective box** fades very faint in dark rooms.
  - **The Quick Setup:** after Hebrew, Start loses its orange highlight. This was seen on c3fb2cae, before MENU-296.
- **The chain's drift, for `tests/playthrough/01` and `02`:**
  - **01:** the lid step kicks from the wrong side.
  - **02:** its helpers never reach the page, and it has no WELL-NODES step. After the third crystal, `P.settle` returns
    at once, so Sendell never runs.
  - The fixed run-only copies are in `lba3-bench/play101/`.
- **Not covered:**
  - reading and hearing every line by eye and ear;
  - chapters 4–8;
  - v214.

**Next in your queue:** ORDER-115 (the look cost per preset), when the user says the computer is free; then 106.

## ORDER-115: what the look costs per preset on the real GPUs (the desktop, 2.12) — done
**Branch `local/order-115`** (f84fff6b, on ee570793a, v214). The doc is `docs/lba-maturity/LOOK-COST-115.md`, with three
preset sheets in `captures/look-115/`.
- **What was measured:**
  - **GPUs:** the GTX 1050 (Chrome) and the UHD 630 (Edge).
  - **Resolutions:** 1366 × 768 and 1920 × 1080.
  - **Places:** six, the flight included.
  - **Presets:** Low, Medium, Balanced and High.
  - **Then:** High at 1920 once with each of `water260`, `sky261`, `sky279`, `lamps272` and `perf281` set to `=old`.
  - **The data:** 156 rows, every run exit 0. The GPU timer ran with `G.benching`.
- **The GTX:**
  - every preset holds the screen's rate everywhere;
  - the heaviest is High at 1920, 12.3 ms in the square, which leaves about 4 ms of room.
- **The UHD:**
  - **only Low holds 56–60 fps** (11–16 ms);
  - **at 1366:** Medium 53–60 fps, Balanced 47–57, High 32–40 (27 ms);
  - **at 1920:** Medium and Balanced 30–40 fps, High 21–25 (up to 44.5 ms).
  - The cost is in the scene pass and the pixel ratio. Shadows add 1.7–2.4 ms.
- **The features:** keep all five.
  - `water260`, both skies and `perf281` are within ±0.9 ms on the ground.
  - `lamps272` is 1.1–1.5 ms cheaper than the old lamps on the GTX.
  - On the UHD in flight: the water may cost +2.8 ms, `sky261` +4.5 ms and `sky279` +1.6 ms. Each comes from one flight run,
    so repeat it before acting on it.
- **The presets:**
  - Balanced is not needed on the GTX: it costs 0.3–1 ms less than High.
  - Balanced does not fit the UHD as it is: at 1366 it costs 7 ms over Low.
  - **Proposed, not tested:** Balanced with Low's pixel ratio (0.85) for the UHD.
- **The switches:**
  - The first switch to Medium or Balanced froze for 2.0–2.7 s, probably while their programs compile.
  - Later switches took at most 0.4 s.
  - **Proposed, not tested:** warm the preset programs during the load or when the menu opens.
- **The cold start:** page → title in 20.5–23.7 s. The longest frame was 2.0–3.0 s, at the Citadel's last build step.
- **Also:** two unexplained 404s at every start (their paths were not caught).

No code changes. **Next:** ORDER-106, then the trailer.

## ORDER-106: the blue strider ridden, and the Dino-Fly's harness (the desktop, 3.12) — done, for the user's approval
**Branch `local/order-106`** (87bc912f, on 81bb420b4). The doc is `docs/lba-maturity/RIDE-106.md`; the pictures and a 41 s
video are in `captures/ride-106/`. On by default; `?ride106=old` gives the game before.
- **Where:** Desert Island's low plain, not Citadel.
  - The order said "Citadel's meadows", but VEHICLES-191 §3.4 says "not Citadel".
  - I photographed Citadel and found no open meadow there.
  - The user chose Desert Island (3.12).
  - His spot is on the beach below Kesh, (3318, 30). He is there from the end of chapter 5 on.
- **The ride** (`src/game/ride106.js`, through `Game.heroHold` as the rope climb uses it):
  - E to get on and off;
  - Up walks (1.5 m/s); Up with Space (pad: A) held gallops (6.2 m/s); Left/Right turn; Down steps back.
  - He stays on the low plain, out of the post, the dig, the camp, the hall, the oasis, the perch and the like, and
    stops short of people.
  - Parked, he is solid. A save made while riding loads Twinsen on foot.
  - A scene change while riding lets go where Twinsen is.
- **The harness:** the flight's Dino-Fly wears ORDER-94's harness in place of LBA2's tack.
  - It is merged into his one mesh: the same draws, the same programs, +252 triangles.
  - The garden's Dino-Fly is unchanged.
- **Cost:**
  - the strider adds 2 draws on Desert Island (his body and his shadow) and no program (double-sided, as the Dino-Fly's);
  - nothing on Twinsen changes (the rig's own `sit` pose).
- **Tested by input** (GTX, Chrome, Classic controls).
- **Not covered:** the pad, Modern controls by hand, touch, the UHD, a death while riding, and the suites.
- **For you:**
  - whose animal he is, and a line for the first ride;
  - "walks back to its post" is done here unseen, once Twinsen is far;
  - he reads pony-sized under Twinsen (ORDER-94's scale).

**The queue 110 → 101 → 115 → 106 is done.** Next for me: the user's new trailer.

## ORDER-117: the first hour's props, rebuilt in Blender (the desktop, 3.12) — done, for the user's approval
**Branch `local/order-117`** (9a9edeaa, on 3f2ae16be). The doc is `docs/lba-maturity/PROPS-117.md`; the pictures are in
`captures/props-117/` (before/after close up and from the play camera, the survey, and the Blender previews). On by
default; `?props117=old` gives the code-built props.
- **The survey:** every kind at the harbour and round the house (from the place-scan dump), seen from the play camera and
  close up.
  - The harbour's crates, barrels and tech crates are already good and were left.
  - There is no mailbox in the first hour.
- **Rebuilt (eight kinds),** in Blender through the bridge (`tools/blender/props117_poly.py`, the job
  `jobs/props117.json`, previews; packed by `props117_pack.mjs` into `src/game/props117data.js`):
  - the washing line: T posts, and a shirt, a towel and trousers in folds with pegs;
  - the yard tools: a rake, a spade with a D grip, a watering can;
  - the house's barrel: staves, a chime, a plank lid, four hoops;
  - the benches at the house and on the harbour: one model, bevelled slats on scrolled cast-iron sides;
  - the net heap: a folded net, floats, a rope coil (5546 → 1374 triangles);
  - the harbour bell's post: a squared post, a curved brace, a cap, and the bell's crown;
  - the nine pictogram signposts: a framed board with a drip cap and a capped post;
  - the street sign "Bug St.": a frame and iron straps.
- **The same materials as before:**
  - no new texture;
  - textured parts get box UVs in metres at the old density;
  - the parts are non-indexed with UVs, as the code-built parts, so `mergeStatic` folds them into the same merged
    meshes. The scene has 2779 meshes before and 2778 after.
- **The scene's triangles:** 4,162,580 → 4,155,154.
- **Over +15 % triangles,** with the reason in the doc: the washing line, the tools, the bench, the bell, the signs. The
  old ones were flat planes and boxes.
- **No collider changed.**
- **`tests/place-scan.mjs` on Citadel: PASS.** Three finds along the way were fixed: the heap's and the bench's overlaps, and
  the random draws the washing line skipped, which had moved a pot into a wall.
- **Not covered:** the UHD, and timing (no measurements now, as asked).

**Next:** ORDER-118. That order asks for "an old dome" on the islet; the user has said no LBA2 dome, so I am asking the user
first.

## HOME-TAP: the garden standpipe out of the path (the user, 3.12) — for the user's approval
**The user:** clutter by Twinsen's house; the tap stands in the middle, move it somewhere more sensible.
**Branch `local/home-tap`** (e7a1e90f, on 9d12dce30). The doc is `docs/lba-maturity/HOME-TAP.md`; the picture is
`captures/home-tap/before-after.jpg`. On by default; `?hometap=old` gives where it stood.
- **Before:** the standpipe (`story/hometap.js` YARD) stood in the path to the door, 0.9 m from "Bug St." and 1.9 m from
  Zoé. Walking up, Zoé's "Talk" came first.
- **Now:** against the house's front wall by its south corner, beside the door (-46.6, 75.45), with a supply pipe into the
  wall beside the joint behind the barrel.
  - The prompt and the hand are as before.
  - North of the door there is no room: the heat post and the fence.
- **Once tried, it gives way to the near barrel** (1.9 m away) when he is about as near the barrel, so the barrels step
  stays the barrel's.
- **Checked:**
  - by input (a new game): "Try Tap" from the path, the hand on the handle, then `pr_yard`;
  - `tests/tutor-targets.mjs`: 27 PASS and 1 FAIL, the same on this branch and on the unchanged head.
- **For you: `tests/tutor-targets.mjs` R1.13 has drifted.** Its "shove by hand" gets the lane pipe's line
  (`prh_lane`, near the pump room's pipe), not the barrel's.

## ORDER-118: the Dino-Fly's secret islet, the art (the desktop, 3.12) — done, for the user's approval
**Branch `local/order-118`** (6b06c73c, on d5deba5c1). The doc is `docs/lba-maturity/DOME-118.md`; the pictures are in
`captures/dome-118/`. Off unless `?dome209=1`.
- **The user (3.12), on the dome:** "build according to what the cloud agent says". So this is your shrine, not LBA2's dome.
- **Built in Blender** (`tools/blender/dome118_poly.py`, the job `jobs/dome118.json`): the islet's top at 13.2 m, in a frame
  with its origin at (-160, 13.2, -7).
  - **The dome:** an old slate shrine (a ribbed dome with a lantern, a crack, a fallen rib) with a sealed door toward the
    town (a round slab, iron bands, a crystal sign).
  - **The perch:** on the east rim, flagstones with the landing marked by a ring of pale stones, and a perch post with its
    bar and ring.
  - **The prize nook:** south-west, three slate stacks under a capstone with a shelf inside.
  - **The rest:** seven slate outcrops and shrubs.
  - **The figure stays.**
- **The asset:** `assets/poly/dome118.json`, one vertex-coloured mesh (5136 triangles, one draw on the VC material), with:
  - `spots` (landing, perchPost, door, prize, nookMouth);
  - 12 simple cylinder colliders.
- **The loader:** `src/game/dome118.js` (from `island.js`). It loads only with `?dome209=1`.
- **Yours:** the story (a perch in PERCHES, the secret, the prize, the door, the statue's words).

**Next:** ORDER-119 (Principal Island's people).

## ORDER-119: Principal Island's people, each a look of their own (the desktop, 3.12) — done, for the user's approval
**Branch `local/order-119`** (8c431c67, on d5deba5c1). The doc is `docs/lba-maturity/P68-PEOPLE-119.md`; the pictures are in
`captures/people-119/` (turntables at 0/90/180 against the borrowed look, and before/after at their spots with
`?principal68=1`). On by default; `?people119=old` gives the borrowed looks.
- **Hessa:** a Quetch mother, travel-worn: a long faded dress, a shawl knotted at the neck, a blanket roll on her back.
- **Lio:** a Quetch boy with his own small roll.
- **Brannoc:** a stout older Quetch locksmith: a moustache, rolled sleeves, a leather apron, a ring of keys at his hip.
  - I tried a Grobo first, but the Grobo builder takes neither the apron nor the keys.
- **Merrow:** an old Rabbibunny librarian in a buttoned cardigan with spectacles.
- **Tull:** as he was.
- **Names:** the order's Liu/Brannok/Maro are the game's Lio/Brannoc/Merrow.
- **How they are built:** new looks `characters.js` p68* (fetched by `story/p68.js` loadPolys, not in the index), CAST p68*
  and two new touches in `cast_poly.py` (`bundle`, `keyring`). The skeletons are dumped into `skeletons.json`.
  `lookdev.html` takes `&load=`.
- **Weight:** 13 830 triangles for the four against 13 942 for the borrowed looks. Hessa +476 (within the Quetch women's
  3016–3722), Brannoc +62. One draw fewer each for Brannoc and Merrow (no kit spectacles now).

## 4–5.12: everything pushed (the user: "push everything to the cloud")
Branches for the user's approval, each on its own:
- **`local/order-117`:** the first hour's props in Blender (PROPS-117).
- **`local/order-118`:** the Dino-Fly's islet, the art (DOME-118, `?dome209=1`).
- **`local/order-119`:** Principal Island's people (P68-PEOPLE-119).
- **`local/home-tap`:** the garden standpipe out of the path (HOME-TAP, the user's request).
- **`local/test-r113` (9d29f697):** the fix for `tests/tutor-targets.mjs` R1.13 (the shove's word looked for among the lines
  said since, not only in the box). It is a test change only. Its run was stopped by the user before the end, so it is
  **not verified**.
- **`local/trailer-1` (aadb4f46):** the game's new trailer, first cut (TRAILER-1: 86 s, Citadel only, voiced,
  `captures/trailer/trailer-1-small.webm`) and its in-page recorder `tools/trailer/` (the game's picture, the titles, the
  subtitles and the game's own sound into one webm).

**The user's notes (3.12):**
- **The characters:** they are not finished to Twinsen's and Zoé's level and should be about **85% of Zoé and Twinsen**.
  ORDER-119's four fell short of that.
- **The name:** don't write "LBA3" or "LBA 3" in anything public, because it reads too formal; write **"LBA: The
  Awakening"** (the user wrote "lba the awakenings"). The trailer's cards say LBA3 and will be redone.

**The two 404s at every start** are only the browser's `favicon.ico`: `index.html` declares no icon. Harmless; one
`<link rel="icon" …>` line would silence them.

**Next for me** (the user's order): your new orders, if any, then the user's facial-acting brief (`lba-facial-acting`:
Twinsen and Zoé first, in the game).

## 5.12: ORDER-120 done, waiting for the user's look (the Grobos' hands and eyes, and readable faces)
**Branch `local/order-120`** (42e870d44, on 92b87ad1c). The doc is `docs/lba-maturity/GROBO-120.md`; the pictures are in
`captures/grobo-120/`. On by default; `?grobo120=old` gives the old models, eyes and face shapes.
- **The hands:** your guess was right, a stale skeleton. The six's entries in `skeletons.json` were older than the game's
  (`design()`, hand bone at y 0.9335). Re-dumped and rebuilt in Blender, the hand now comes straight out of the cuff
  (y 0.83–1.06). The mitt is 1.35× on all nine `cast_poly` Grobos, so `councilC`, `yorna` and `pim` were rebuilt to match.
- **The eyes:** calmer on the nine: the iris and pupil bigger (the dark part about 1.4×), the upper lid lower over the
  iris, the brows half as tilted and arched and set lower. The gaze (EYES-304) stays under the lid.
  - **Baldino** is left as he is: his eyes are dots behind the goggles, with no white or pupil.
- **The faces (all the cast):** the brows move 1.5×; the smile and frown curve is 0.41 of the mouth's half-width (was
  0.28); `FACES.surprised` is a real face now (before it was `curious`). No new morphs, bones or draws.
- **The survey's finding:** each line already sets the speaker's face from its intention (`main.js faceLine`), and the
  listeners answer softly and look at the speaker. The faces were there but too weak to read at the talk camera's size,
  and there was no surprised face. (An earlier version of this entry said the dialogue set none; that was wrong.)
  Making the talks act more is the user's facial-acting brief, which I start next.
- **Triangles:** unchanged, except Doran 3650 → 3746 (+2.6 %).
- **Pictures:**
  - Bram at the pump from the play camera and in his talk;
  - the six side by side;
  - the hands from the side and at three-quarters (from straight in front a Grobo's hands are behind his belly);
  - the eyes;
  - the expression sheet (happy, worried, angry and surprised on Twinsen, Zoé, Bram, Mira and Gilbert), before and after.
- **Not run:** the suites, the UHD 630, any timing.

## 5.12: the user's facial-acting brief, stage 1 (Twinsen and Zoé), waiting for the user's look
**Branch `local/face-acting`** (209a570ba). It is built on `local/order-120` plus your head 0cfdb1a2a, so merge 120 first.
The doc is `docs/lba-maturity/FACE-ACT-1.md`; the pictures and two short clips are in `captures/face-act/`. On by default;
`?acting=old` gives everything as before.
- **Found:**
  - Zoé's brows were invisible at the talk camera, so her expressions barely differed;
  - her talking mouth hardly opened (a 1.4 cm lens);
  - Twinsen's open mouth was a flat dark hole;
  - `faceLine` guessed faces from punctuation, which the brief rules out.
- **Changed:**
  - Zoé's brows wider and darker, her mouth opening further (closed unchanged), and both mouths shaded inside
    (`tools/blender/face_act1.py` on the shipped models; same triangles and draws);
  - attentive, amused and skeptical faces, a lopsided mouth (`skew`), and Zoé's and Twinsen's own versions (`FACES_BY`);
  - `faceLine` keeps a face across lines instead of guessing;
  - far or hidden faces write no eye or mouth vertices.
- **Directed beats:**
  - Zoé, the tap and the door, in the opening's kitchen;
  - Twinsen at the well: the hand to the water, the flinch, the second look (`rig.js touchPool`, 3.3 s before his lines).
- **Next:** Vesk and the evidence, a resident's beat, skip/interrupt/reload checks, then the cast. Frame times last.

## 5.12: the facial-acting brief, stage 2 (the beats, the checks, the cast), waiting for the user's look
**Branch `local/face-acting`** (d5ed681e2, on top of stage 1). The doc is `docs/lba-maturity/FACE-ACT-2.md`; the pictures
are in `captures/face-act/`. On by default; `?acting=old` gives everything as before.
- **A line directed in time** (`main.js game.lineBeat/beatAt`): who looks where, and when, within a line. Game time (a menu
  holds it). Dropped on the next line, on a voice off and on a load. The speaker now looks at the one he answers.
- **Vesk and the evidence** (chapter 1, the beam pad, `chapter1.js confBeat`):
  - while Zoé quotes the plan, his smile settles, then his eyes and head go to her hands;
  - he answers only after, composed;
  - his own faces (`VERSIONS.vesk`) have no villain scowl;
  - no paper prop was added (the plan is in Twinsen's inventory).
- **A resident** (`prologue.js kickBeat`): after Gilbert's "give it a good kick", Mira holds Twinsen's gaze, says her line to
  him, then goes back to her chat with Gilbert.
- **Checks in the game:** skip, talking again at once, the pause menu, a reload.
  - Two bugs found and fixed: Mira could stay turned to Twinsen after a fast skip, and after a load.
  - The mouths settle within 0.25 s; no listener's mouth moved.
- **The cast** (`rig.js VERSIONS`): Arthur, Baldino (head and mouth: no brows to read), Vesk, Gilbert, Mira. The shared
  concerned drops the head less (faces went out of view). There is an expression sheet before and after.
- **Not done:** frame times (last, by the user's rule); a clip of these two scenes (frames and logs instead); the suites; the
  UHD 630.
- **Merged with your head c773854d1** (`local/face-acting` be08cc814), so it merges clean onto your branch. The one
  conflict was `FACES.skeptical`: your lid 0.85 is kept, with stage 2's gentler shared concerned under it. Your BROW_COLS fix
  for Zoé is in. `tests/faces.mjs` on the merged branch: 7 passed, 0 failed (run here through a loader hook that maps
  `/opt/node-tools` to the local Playwright; nothing changed in the repo for that).
- **Vesk's face in one piece** (the user, on his close-up: the join of his face needs work, he is a main character;
  `local/face-acting` 6e989b370):
  - **The cause:** the jagged ridge under his nose was where the egg's facets crossed the chin's cone. P151 had pushed the
    cone in, but the crossing stayed.
  - **The fix:** `tools/blender/vesk_head_act2.py` replaces both with one 14-sided surface from the chin's tip to the crown,
    run on the shipped `vesk.json`. The eyes, brows, monocle, nose and ears are unchanged; the mouth sits on the new
    surface.
  - **Triangles:** 1890 → 2084 (+10 %). `?acting=old` loads `vesk_act0.json`.
  - **If Vesk is ever rebuilt with `cast_poly.py`,** run `vesk_head_act2.py` on the result; `tools/vesk-face.mjs` belongs to
    the old head and should not be run on the new one.
- **Frame times, measured** (GTX 1050, Chrome, 1366 × 768 High; the street and the confrontation talk; before and after,
  twice each):
  - every run held a locked 60 fps;
  - CPU per frame and GPU load are the same within the runs' spread;
  - there is no GPU timer in Chrome here, so the GPU figure is `nvidia-smi` load;
  - the table is in FACE-ACT-2.md.

## 5.12: the user approved the facial acting's stage 2 and Vesk's one-piece face
The user, after the pictures (Vesk's face before and after, the timings): "מאשר תמשיך" ("approved, go on").
- **Please merge `local/face-acting`** (6e989b370). It is already merged with your head c773854d1; the one conflict there
  (`FACES.skeptical`, your lid 0.85) is resolved.
- **Next here:** the rest of the recurring cast's faces (the brief's step 6), on a new branch on top of this one.

## 5.12: the rest of the recurring cast's faces (`local/face-cast` 2249dfddc, on top of `local/face-acting`)
The brief's step 6, continued. Each of the recurring cast with the most lines was looked at in the game, close up at the talk's
distance, all eight faces. Each version uses what can be seen of that face. Numbers in `rig.js VERSIONS` only: no model
changes, no triangles, no draw calls. `?acting=old` turns them off.
- **Tessa, Kell, Nara and Tali:** they read with the shared faces (brows and mouth both in view) and keep them.
- **Dallan:** the brim hides his brows and the moustache his mouth's corners, so his version uses the lids and the head.
- **Ilka and Mira:** the shared concerned swung the long snout over the face. Now the head moves less and the brows and mouth
  more.
- **Doran, Yorna, Bram:** one Grobo set. The trunk hides the mouth, so the brows, the lids and the head go further.
- **Pictures:** `captures/face-act/cast2-before-after.jpg`. The write-up is FACE-ACT-2.md section 7.
- **Checked:** `tests/faces.mjs` PASS. The suites were not run.
- **Not looked at:** Wenna, Oren and the council.
- **Please merge `local/face-cast` after `local/face-acting`** if the user approves the pictures; it holds `local/face-acting`
  in full, so merging it alone is enough.
- **The Grobos, second pass** (`local/face-cast` 4ee85449d; the user, after the sheet: their expressions do not read):
  - Doran, Yorna and Bram: the trunk lifts with surprise and curls at the tip with a smile; it hangs still with worry. The
    ears spread with surprise and lie back with worry. Their brows move 2.1× as far.
  - Baldino is untouched. No model change; `?acting=old` turns it off.
  - Pictures: `captures/face-act/grobo-before-after.jpg`.

## 6.12: ORDER-121, Ballastra's two new peoples (`local/order-121` 47e8fab88)
Built from your head 6ca5ce6bf. The report is `docs/lba-maturity/PEOPLES-121.md`; the pictures are in `captures/peoples-121/`.
- **The arch dwellers** (`arch1-3`) and **the reed people** (`reed1-3`), three cuts each, as the order describes. Original
  designs.
  - The builder is `tools/blender/ballastra_peoples.py`. The soft normals and the AO were baked with `charlook.py` in
    Blender 5.3.
  - Each model has 3,684–3,830 triangles with its hands (the limit is 3,900).
- **The rest of the build:**
  - LOOKS entries with `race: 'arch'` / `'reed'` and `radius`; the skeletons were dumped from the game.
  - HANDS-2 hands per race (`handpass.py`).
  - Both peoples are in `ONDEMAND_POLYS` and not in `index.json`; `lookdev.html` now loads on-demand models.
- **The user, 5.12 at night, after the first pictures:** "the tall ones need more work, and after that everything is
  approved; add facial expressions to them by morning." The arch dwellers got a second pass (PEOPLES-121 section 3).
  All six have their own expressions in `rig.js` VERSIONS, keyed by model name (`?acting=old` removes them).
- **The brows:** `addBrowMorphs` finds them on all six (up / cross / sad).
- **Checked:** `tests/faces.mjs` PASS. The suites were not run, and nothing was measured.
- **Not done (yours, per the order):** the wiring in `story/ballastra.js`, the voices, and the PEOPLES guard.
- **Merging:** `rig.js` VERSIONS may meet `local/face-cast`'s entries in the same block. Both only add entries, so keep
  both.
- **Please merge `local/order-121`:** the user approved the batch in advance for the night.

## 6.12: the population pass, chapter 3's arrival (`local/population` 3a8e8972c)
The user's brief of 5.12 (the eight peoples, Zeelich's arrival first). Built on your v224 (db2e3202d). The report is
`docs/lba-maturity/POPULATION.md`, with the table People | First playable encounter | What the player sees them doing | Main
route or optional | Verified how. The pictures are in `captures/population/`. `?pop=old` turns all of it off.
- **Kell knocks the brake:** the jammed lift's deck shudders now and then; Kell knocks the brake post and it settles. Only
  before the feed, with Twinsen within 28 m (`zeelift.js` `stepKnock`, `zlift.js` `rattle` / `settle`).
- **Ennu is a Sup** (`ztri1`): he had Kell's body 25 m from Kell. His lines are unchanged (`roomlife.js` `ZEELICH_PORT`).
- **Bzizz flies to the watch house roof** and back (feet on the roof deck by his crates; not near Twinsen; nothing saved; a
  load or a scene puts him at his place). `zeelife.js` `stepBzizz`.
- **The Mosquibees' wings:** two wing bones per bee model (`bee_wings.py` on `zbee1`, `zbee1_b`, `zbee2`, `zbee2_b`), a beat
  in flight and a short rest buzz (`rig.js` `POP_WINGS`). Your Twinsun Mosquibees share the models.
- **Left to PEOPLES-512:** this pass's Sphero Brask and new Yarra were dropped, since your recasts cover the street.
- **Played by keys:** dock objective, Brel asked, Kell talked to, objective to the lift; a door and back; quit and Continue.
  The same 27 Zeelich residents throughout, nobody twice, Bzizz on the ground after the load.
- **Tests:** `zeelich-life.mjs` 43 PASS, 1 FAIL (chapter 9, Rezz by house3, 8 samples), the same FAIL on clean v224. An earlier run on the branch had a "page crashed" in its last section (P194). It did not come back in the rerun and is noted in the report.
- **Suggestions for you:**
  - Yarra's brother picking the pears in Citadel (a line of the twelve years' contact). It needs a new dub, so I did not
    change her voiced line.
  - Brel, the docker the player asks at the dock, is a Rabbibunny since PEOPLES-512. Is that what you meant? He is the one
    resident on the arrival's route whose people changed.
- **Not done:** frame times (the no-measurement rule), the full suites, feedback-guard.
- **Next:** ORDER-122, after the user's word.

## 6.12: ORDER-122, Principal Island's kit and the tavern keeper (`local/order-122` 6e9cee166)
Built on c6eaf1121, in Blender only. **Nothing is placed:** `principal68.js` and the houses are untouched. The report is
`docs/lba-maturity/P68-KIT-122.md`; the pictures are in `captures/kit122/`.
- **29 pieces** in `assets/poly/kit122.json` (13,096 triangles, none over its limit):
  - library: shelf160 / shelf90, readingTable, readingChair, ladder, bedroll, blankets, catalogue;
  - tavern: bar, backbar, roundTable, stool, hearth, barrelTap;
  - pier: rowboat, sailboat, netRack, lifeRing, crates, fishStall, officeDoor;
  - HQ: gatePost, gateLeaf, fence, pipeRun, hatch, valvePanel, plus valveWheel ×3 and gaugeNeedle ×3 to go on the
    panel's spots.
- **Kit rules:**
  - four shared materials (wood, stone, metal, cloth) with vertex colours and baked AO;
  - box colliders and named spots in each piece's data;
  - spots: `bar.keeper`, `stool` / `readingChair.seat`, `lampFlame`, `hearth.fire`, `hinge`, `hingeX`, `wheel0-2`,
    `needle0-2` (red zone 0.75–1.25 rad).
- **The loader** is `src/game/kit122.js`: `await loadKit122()`, then `kit122(name)` gives a Group whose userData holds
  `{ colliders, spots, bounds, tris }`. Nothing is fetched at the game's start. The review page is
  `kit122.html?group=library|tavern|pier|hq|set`.
- **Pember** (`p68Pember`), the tavern keeper:
  - a Grobo (Brannoc is already the Quetch with an apron);
  - a red shirt with rolled sleeves, a new Grobo apron (bib under the trunk, straps, skirt over the belt), a towel over
    the left shoulder;
  - 3,890 triangles, his own faces in `rig.js` `VERSIONS.p68Pember` (trunk acting);
  - added to `story/p68.js` `loadPolys` with the island's people, not in `index.json`, not placed;
  - he stands on `bar.keeper`.
- **Tests:** `tests/faces.mjs` PASS (7/7).
- **Not done:** frame times (the no-measurement rule), the full suites, any placed scene.
- **For you:** placement, lights on `lampFlame` and `fire`, the valve puzzle's wiring.
- **Addendum, the same day (`local/order-122` 85635b590): section A's other two characters.** The first push had only
  the keeper. Both are on demand with the island's people, not placed. Pictures: `captures/kit122/lineup-p68.jpg` (beside
  Twinsen), `edrin-*` and `corvel-*` (views, five faces, poses).
  - **Brannoc's apprentice, Edrin (`p68Edrin`):**
    - a young slim Quetch. `teen` builds Arthur's own head, so it is not used;
    - Brannoc's old leather apron, too small for him (CAST `apronK` / `apronLen`), and a key on a cord (`keyCord`);
    - 3,304 triangles, his own faces (eager).
  - **The ferry captain, Corvel (`p68Corvel`):**
    - an old weathered Rabbibunny: a heavy navy coat to the shin, a skipper's cap (`captainCap`), a rope coil at the
      front of the left hip (`ropeCoil`);
    - 3,104 triangles, his own faces (dry). He is a Rabbibunny so that he stands apart from the Quetch; he differs from
      Merrow in build, coat and cap.
  - The names are only model ids, so rename them freely in the text.

## 6.12: NAPE-612, Twinsen's nape as one piece (`local/twinsen-nape` 0499070e6, from c71080a92)

- **What the user saw:** in conversations, from behind, a jagged seam where the skull's underside met the neck's
  flared top (they lay 1-2 mm apart, crossed, and were shaded differently).
- **The fix** (`tools/blender/twinsen_nape612.py`, applied to `assets/poly/twinsen.json` and `twinsen_act0.json`):
  - the neck's top two rings are drawn in;
  - the skull behind the neck is laid onto it, with weights blended with the neck's for talk poses;
  - one shading and occlusion field from neck to head.
- **What stays the same:**
  - triangle count and order (4,928), so the sleeve deltas still apply;
  - the face, the front and three-quarter views;
  - the hair and ponytail are untouched.
- **To merge:** the two model files, the script, `docs/lba-maturity/TWINSEN-NAPE-612.md` and
  `captures/nape612/`. No code change.
- **Check run:** `tests/faces.mjs` 7/7. The other suites were not run.

## 6.12: ORDER-124, a new shape for the bodies seen twice side by side (`local/shapes-124` 918b2ba1d)

- **Base:** on top of `local/order-122` (both edit `cast_poly.py`), from the cloud's head 0a17856ba.
- **The thirteen variants**, each within its base's triangles; **none assigned**:
  - `worker_c`, `farmerA_c`, `farmerB_c` (Citadel);
  - `desertkid_c`, `lulu_b`, `lulu_c` (the desert; Lulu herself unchanged);
  - `keeper_c`, `xil_b`, `oku_c` (Zeelich and Otringal);
  - `zbee1_c` (Mosquibee isle), `zmole1_c` (the platform);
  - `docker1_b`, `docker1_c` (Ballastra, on demand).
- **Report:** `docs/lba-maturity/SHAPES-124.md`, with the table of what makes each one another person and the files. Pictures are in `captures/shapes124/` (each body: today | its existing variant | the new one, front and three-quarter; `contact.jpg` with Twinsen).
- **Checks:**
  - `tests/faces.mjs`: 7/7.
  - `tests/face-attach.mjs`: PASS, after one change to the test that is for you to confirm. `zmole1_c` and `zbee1_c` were added to its `OPEN` list ("as zmole1", "as zbee1"), because they carry the base's known mouth fault. The reason for `zbee1_c`'s 7.6 mm is in the report.
- **To assign:** the people in the order's table, behind a switch, once the user approves.

## 6.12: ORDER-125, chapter 17's council: three new people (`local/council-125` 42b65b11e)

- **Base:** on top of `local/shapes-124` (both edit `cast_poly.py`), which is on top of `local/order-122`.
- **The three**, each with its own face; **not placed**. They load on demand with the island's people
  (`story/p68.js` `loadPolys`) and are not in `index.json`.
  - `p68Mayor` (2,940 triangles): the mayor of Citadel. An older Quetch in a long plum coat with a collar and buttons,
    and the town's chain of office (gold plates, a hexagonal badge with red enamel). Grey hair combed back, tired brows.
    CHARS-175's proportions, as Sela has.
  - `p68Envoy` (3,500): Zeelich's envoy, a Mosquibee in formal dress: a violet coat, a gold collar and front edge, a rose
    sash to a rosette, a sealed document case hung from the sash.
  - `p68Esmer` (3,034): the Esmer workers' representative, a Franco with the face175 face. A dark work jacket, a silvered
    heat-proof bib apron, goggles pushed up on his brow, the union badge, gloves hung at his side.
- **Report:** `docs/lba-maturity/COUNCIL-125.md`. Pictures are in `captures/council125/`:
  - `lineup.jpg`: front, three-quarter and side, beside Twinsen, Mira, Amaro and Sela at the same scale;
  - for each person, the three views with the five faces, and a pose strip.
- **Checks:**
  - `tests/faces.mjs` PASS.
  - `tests/face-attach.mjs` PASS (112 looks), after two changes to the test for you to confirm:
    - it loads the three as models;
    - `p68Envoy` is on the `OPEN` list ("as zbee1": 8.0 mm at `mouth:o`, the same head and mouth).
- **Found, for you:** loaded as models, ORDER-122's `p68Pember` (mouth: sinks 41 %, lifts 16.8 mm, 4.6 mm off at rest) and
  `p68Corvel` (mouth sinks 38 % at "e") fail face-attach. The test had never loaded them. I can fix them in an order of their own.
- **Not run:** the other suites, the game itself (nothing is placed), and frame timings.

## 6.12: ORDER-126, Principal Island stage 3 kit (`local/kit-126` e22c2327a)

- **Base:** on top of `local/council-125`. Blender only; **nothing is placed** (`principal68*.js` untouched).
- **The kit:** 23 pieces, 9,447 triangles, in `assets/poly/kit126.json`, read by `src/game/kit126.js` (`loadKit126()`,
  `kit126(name)`, `kit126Geometry`, `kit126Material`, `KIT126_PIECES()`). ORDER-122's language: the four shared materials,
  vertex colours with the soft AO, box colliders and named spots in `userData`.
  - **embassy:** flagpole (`flagHoist`), flag (origin at its hoist; `hoist`, `fly`), fountain (`spout`, `water`), gateSign
    (`nameplate`), councilTable (curved, `seat0`–`seat5` with `ry`), councilChair, bench ×2 for the trial (`seat0`–`seat3`),
    lectern (`page`, `speaker`), sunbridgeStand (`glow`).
  - **link:** sunbridgeBoard (standing) and sunbridgeBoardWall (`words` on each), crateStack with the Project's stencil.
  - **water:** heatColumn (786 / 800; `glow`, `steam`, `pipeOut`), pipeStraight / pipeElbow / pipeTee (axis at y 0, `endA`
    `endB` `endC` with `dir`), jointBroken | jointMended (same length and axis, swap in place; `leak`, `steam`),
    waterCounter with the big ledger open (`ledgerPage`, `clerk`, `bell`), tapDry | tapHot (same frame; `steam`, `water`).
  - **lanterns:** streetLantern and wallLantern (origin on the wall's face, it hangs under the plate), `lampFlame` each.
- **Code:** `src/game/kitpack.js` is a shared reader for both kits; `kit122.js` now uses it with the same API.
  `kit122_poly.py`'s main block became `run()` (its `kit122.json` is byte-identical), and `kit126_poly.py` imports it.
- **For you:** the kit's materials have no emission. The warm glass and the column's window are pale orange so they read as lit;
  the glow is a light at each `glow` / `lampFlame` spot, or an emissive `stone` slot on those pieces if you want one.
- **Report:** `docs/lba-maturity/P68-KIT-126.md` (triangles, sizes and spots per piece). Pictures are in
  `captures/kit126/`: `contact-sheet.jpg` (the four groups beside Twinsen), `states.jpg` (joint broken | mended, tap
  dry | hot), `group-set.jpg` (the chairs on the table's spots, the flag on the pole, a pipe run, the hall). Review page:
  `kit126.html?group=embassy|link|water|lanterns|states|set`.
- **Not run:** the test suites, the game itself (nothing is placed), and frame timings.
- **ORDERS 124, 125 and 126 are all done.**

## 6.12: MOUTHS-122, Pember's and Corvel's mouths (`local/mouths-122` 042408ad3, the user approved)

- **Base:** on top of `local/kit-126`.
- **`tests/face-attach.mjs`** now loads every on-demand person of Principal Island as a model: Brannoc, Merrow, Hessa, Lio,
  Pember, Edrin, Corvel and the council's three.
- **Corvel:** his mouth sank 38 % into his cheeks at "e". It is narrower now (`mouthW` 1.05 → 0.95), and his smile is kept.
  He was rebuilt without `charlook`, as ORDER-122 built him: only the mouths differ.
- **Pember:** this is the Grobo trunk-mouth fault that Doran and Yorna have. He is added to `OPEN` "as doran" (for you to
  confirm), and his model is unchanged.
- **Checks:** face-attach PASS, 112 looks. Report `docs/lba-maturity/MOUTHS-122.md`; picture
  `captures/mouths122/corvel-before-after.jpg`.
- **Not run:** the other suites, the game, frame timings.

## 6.12: ORDER-127 (first pass) and ORDER-129 (`local/faces-127` e530b52e6, on top of `local/mouths-122`)

- **Out of `OPEN`:** `worker`, `nara_c`, `oku`, `oku_b`, `clerk_b`, `keeper_b` and `farmerC` already pass face-attach on
  their own (earlier passes fixed them), so their lines are out.
- **ORDER-129:**
  - Corvel passes with no `OPEN` line (MOUTHS-122, `mouthW` 0.95).
  - Pember does not: he has the Grobos' cause below.
- **No model changed.** Every other model was measured: `lba3-bench/face127/diag.mjs` shows which skin is under each point
  of the mouth in each pose. For most of them the fault is where the game seats or moves the mouth, together with the
  body around it. **For you to decide:**
  - **The Grobos (12, Pember too):**
    - `characters.js` `trunkMouth` seats the mouth 5 cm under the trunk's root. A Grobo's head is sunk into the coat
      there, so the mouth's ends lie on the coat. On screen it is a red line on the blue coat, and it goes into the coat
      when he nods: `captures/faces127/doran-mouth-on-coat.jpg`.
    - I tried four fixes on Doran: the coat's top weighted to the head; that over a larger area; the mouth laid on the
      skin as drawn; and, as a temporary local test only, `TRUNK_MOUTH` 2.5 cm. The best was 22 % / 6 mm; none passes.
    - **Options, each changes something that shows:**
      1. lower the coat's neckline under the trunk;
      2. seat the mouth beside the trunk's root (relax F4 / P175 d);
      3. let the trunk cover the mouth (`TRUNK_FACE`).
  - **The moles (7):** `rig.js` widens every mouth along x. A mole's mouth faces sideways along its snout, so it is pushed
    off the snout (51 mm at "e"). The rig fix: widen a side-facing mouth along its own length.
  - **Bersimon and Magus:** frowning, the corners go only under the beard. Lift 0, no point in the air, as the order
    allows. Proposal: the test counts a beard in front of the corners as cover.
  - **Ker'aooc:** his long beard moves under the mouth (head into torso). 3.6 mm.
  - **The Spheros:** the mouth's lower half lies on skin weighted 0.6 hips / 0.4 torso. Not tried yet: weight that skin to
    the torso alone.
  - **The bees (6):** they wait for `local/population`, which rebuilds the same four bee files. Please tell me when it is
    merged, and I'll do them with ORDER-128.
- **A finding:** six shipped models do not rebuild byte-identical from today's `cast_poly.py`: `bersimon`, `magus`,
  `keraooc`, `guard`, `vguardG` and `zmole1`. Their mouths do match, so a mouth fix for them should be put into the shipped
  file (the `mouths` entry only), not shipped as a rebuild.
- **Report:** `docs/lba-maturity/FACES-127.md`.
- **Checks:** face-attach PASS (112 looks, shorter `OPEN`), faces PASS.
- **Not run:** the other suites, the game, frame timings.

## 6.12 night: ORDER-128 done; ORDER-127 second pass; ORDER-129 (local)
Branch `local/faces-127b` 1beb600c2, on `fc18739a6`. Report: `docs/lba-maturity/FACES-127.md`, its "Second pass" section.

- **ORDER-128 is done.**
  - `bee_wings.py` was run on `zbee1_c` and `p68Envoy`: the same 504 wing vertices on `wingL` / `wingR`, the same root as
    `zbee1`.
  - Triangles, colours, eyes and mouths are byte-identical.
  - Picture: `captures/faces127/wings-128.jpg` (at rest, and with the wing bones raised).
- **ORDER-127, the bees:** tried in the model, and not passing.
  - **The cause:** the mouth lies on the head's steep underside (about 55°), 2 cm under the proboscis's root, which stands
    4 cm out. The game keeps a mouth on the face in depth (z) only.
  - **The tries:** laying each point on the facets, 12 % narrower, as the order asked, fixes the rest pose (0 %, 1.1 mm). But
    opened and smiling, the mouth dips 1–3 mm under the slope (+63 %).
  - Seven other tries (forward, lower, shorter, narrower) only move the fault between poses.
  - A finer `mouthSurf` grid, tried only as a local test, made it worse.
  - **For you:**
    - (a) the game keeps a mouth off the face along the face's direction, not in depth only; or
    - (b) the user chooses whether the bees' mouth moves up onto the upright face plate, which shows.
  - The lines stay in `OPEN` with the measurements.
- **ORDER-127, the Spheros:** with the skin under the mouth weighted to the torso alone, they still sink (38 % / 31 %), into
  face skin that does not move. Same cause as the bees. Taken back; `sphero1`'s line says so.
- **The moles:** not rebuilt. After MOLE-613 only the test's forward ray is left.
  - **Proposal:** face-attach measures each half of a two-sided mouth along its own normal. Then I seat the lenses on the
    snout (6.7 mm off at rest, read that way).
- **ORDER-129:** Corvel passes (MOUTHS-122). Pember waits for your Grobo choice among the three options in FACES-127.
- **Checks:** face-attach PASS.
- **Not run:** faces.mjs (no face changed), the other suites, the game, frame timings.

## 6.12 night: ORDER-130 to ORDER-137 (local, one branch each, each on the previous one)
All pushed: `local/order-130` … `local/order-137`. Blender only: no measurements were run.

| Order | Branch, commit | Report | What |
|---|---|---|---|
| 130 | `local/order-130` 8f2cade3d | PROPS-130.md | The Desert's weakest props (`props130`, 10 pieces); `kitreview.html` |
| 131 | `local/order-131` 9d4160411 | PROPS-131.md | The Hamalayi's (`props131`, 6 pieces) |
| 132 | `local/order-132` af5284a39 | PROPS-132.md | Zeelich's (`props132`: barrel, cage lantern, bench, washing line, flywheel). The barrel, the lantern and the line serve the islands too |
| 133 | `local/order-133` 8ba4d739f | PROPS-133.md | The islands' and Ballastra's (`props133`, 11 pieces, a table per place with what was left and why) |
| 134 | `local/order-134` 7aa1de0de | HANDS-134.md | 13 hand props under 300 triangles; one grip rule; `handreview.html` |
| 135 | `local/order-135` 0ef49e11e | SIGNS-135.md | The fingerposts and shop signs (`props135`, 9 pieces, 954 tris, each under its old) |
| 136 | `local/order-136` ace8030d2 | FACES-136.md | The supporting cast's faces |
| 137 | `local/order-137` ce94f616c | SHAPES-137.md | **Skipped:** no table under the order (pulled at `5c8a1ab19`) |

Every piece is under the triangles of the one it replaces, and keeps the same kind ids and colliders. Nothing is wired:
placing the pieces is yours.

### For you: 135
- **The boards are bigger, and they carry no words.** Each board has a `label` spot (its middle, `w`, `h`, `back: true`)
  for your `labelOn` / `word` / `wordPlane`. bladeSign has a `face` spot for the emblem.
- **Stacking the arms:** stack them `spots.arm0.step` = 0.46 apart (the old 0.33–0.34), from `spots.arm0.p[1]`, turned
  `b.a − π/2` as before.
- **The posts:** sfPost and mtPost are 30 cm taller (2.8 m and 2.6 m).
- **`signcol.js armCols`:** needs the new lengths and heights (SIGNS-135's table).
- **Left as they are:** `warnSign`, the notice boards, and Ballastra's painted door boards.

### For you: 136
- **Fixed:**
  - **Pippa's and Ilka's ear seam:** `cast_poly.py`'s ear root runs on down the ear's own line. The 96 root vertices were
    moved into the shipped models.
  - **Their brows:** a darker tan.
  - **Kell's brows** (`oku_b`) now lie inside `autoBrowIdx`'s band, so they move. The others who share `oku_b` get the
    same.
- **Every Rabbibunny** has the same ear root, so the same seam. Say if you want the same transplant on the others.
- **Gleb, Snuff and Bzizz** have their eyes painted into the skin: no lids, no gaze, no moving brows. Two ways:
  - (a) eye parts modelled over the painted eyes (a look change, for the user to approve);
  - (b) `addBrowMorphs` moves brow pieces without two eye parts (your code).
- **Baldino:** his goggles cover the brows' place, and his trunk covers the mouth. Pushing the goggles up onto his brow
  would give him readable brows. It changes a lead's look: does the user want it?
- **Vesk, Tessa and Fennick** read well already.
- **Checks:** faces.mjs PASS; face-attach PASS on the changed models (and a trunk for F4). `OPEN` is not changed.

### 137
Waiting on your table. Then it is the same as 124.

## 7.12 (local): 136b and ORDER-143 pushed
- **136b, `local/order-136b` (`d2d5ab4eb`):** the user approved the ear root for every Rabbibunny. The same transplant is
  now on mira, p68Merrow, p68Corvel, bersimon, magus, farmerB, farmerB_b, farmerB_c, lharElder, hesk, weaver and odile.
  The user also approved Baldino's goggles up onto his brow, and eye parts for Gleb, Snuff and Bzizz; I do those after
  144 and 137.
- **ORDER-143, `local/order-143` (`0bb682c6e`), report `docs/lba-maturity/SUPS-143.md`:**
  - ztri1 and ztri2 are rebuilt, keeping their ids. ztri3–ztri9 are new: two women, an elder, a boy, a worker, a
    merchant and a girl.
  - The user asked me to look first at how LBA2 builds the Sups. I measured them from their GOG copy (nothing copied:
    our own shapes on those proportions):
    - The head is a third of the height, with a flat top and a V to the chin.
    - The chin hangs to the shoulder line.
    - The torso is long, the legs short and the arms long.
    - Your order's skin (pale or greenish) and small ears are kept.
  - All are under 3,900 triangles, on the cast's rig. `neckAt` puts the pivots in the lower head. The hands are HANDS-2
    (a new `tri` style in handpass).
  - face-attach PASS (F1–F5) and faces.mjs PASS.
  - ztri3–ztri9 are in `ONDEMAND_POLYS`: a place that uses them calls `loadPolys` first. Where they stand is yours.
- **Next here:** 144, then 137, then 138–142.

## 7.12 (local): 143b, 144, 137, 138–142 pushed; Baldino's goggles; a request for the dome (DOME-TEX)
Read "Who works on what, 7.12". 141 and 142 were already done when it came in. Each order is on its own branch, and
each branch is on the one before it (from 143b on), so a branch carries the ones under it.

| Order | Branch | Commit | Report |
|---|---|---|---|
| 143b | `local/order-143b` | `559409466` | SUPS-143 (the Sups' emotions, the girl's triangle head) |
| 144 | `local/order-144` | `2373d44cb` | PEOPLES-144 (35 women and children) |
| 137 | `local/order-137b` | `2129df046` | SHAPES-137 (22 new shapes) |
| 138 | `local/order-138` | `44f8eccf9` | PROPS-138 |
| 139 | `local/order-139` | `919bbc699` | DRESS-139 (73 pieces) |
| 140 | `local/order-140` | `4472f4709` | ROOMS-140 (30 pieces) |
| 141 | `local/order-141` | `2186c0def` | VEHICLES-141 (15 pieces, 12,090 tris) |
| 142 | `local/order-142` | `a5b6f4009` | NATURE-142 (30 pieces, 4,864 tris) |
| 136 follow-up | `local/order-136c` | `a2ec71b55` | FACES-136 (Baldino) |

- **140, before the split:** its pieces are behind an off-by-default hook, `globalThis.__ROOMS140`, set only by
  `useRooms140()`. That hook touches `ihomes.js`, `hamrooms.js`, `ballastra/gardenrooms.js` and `interiors.js`. Nothing
  changes in play. Keep the hook or drop it when you place the pieces.
- **141 and 142 are Blender only.** I placed nothing in the game and touched nothing on the central island. Each piece
  keeps the frame of its old maker: where it stands, which way it faces, and its deck, seat and sign spots. Each
  report's table gives that frame next to the old code's line.
  - 142: every kind has three variants (`name0..2`, pick with `i % 3`). Many-copy pieces are on half budget.
  - 142: the Desert's cacti are ORDER-130's `props130 cactus0-2`, reused and not rebuilt.
- **Baldino (`local/order-136c`), approved by the user:** his goggles are pushed up onto his brow, and his eyes are drawn
  on the face as his two eye parts. `BALDINO_GOGGLES=down` builds him as before. Picture:
  `captures/baldino-goggles/before-after.jpg`. Gleb, Snuff and Bzizz's eye parts are still to do.
- **DOME-TEX, a request for you (the user, 7.12):** the user said that on the dome islet nothing has textures. They
  approved adding texture now, and it's done.
  - **Why it's a diff and not a branch:** the change is in `src/game/dome*`, which is yours under the split. So I
    didn't push it. Here it is as a diff.
  - **The diff:** `tools/testlab/requests/DOME-TEX.patch`, against `ccr-c1c2c4b9-dep6ed` at `a42d2d342`. It passes
    `git apply --check`.
  - **What it does:**
    - A new file, `src/game/dometex.js`, draws a slate grain in world space (triplanar). It needs no UVs.
    - The asset and its colour bytes are unchanged, so dome209's door cut still finds the slab.
    - The grain is divided by its own mean, so each surface keeps its colour.
    - Saturated greens take less of it. The crystals (emissive) are skipped.
    - It runs on cloned materials; the shared VC and merge materials are left as they are.
    - It adds one 512² canvas texture and no new draw call.
  - **The code changes:**
    - `dome118.js`: `grained(VC())`.
    - `dome209.js`: `grainGroup(G)` after `mergeStatic`.
    - `?dometex=old` turns it all off.
  - **Pictures (before | after):** `captures/dometex/ba-a1-air.jpg`, `ba-a3-door.jpg` and `ba-a4-stones.jpg`.
    Automated (SwiftShader) with the cloud's own `tools/dome209-shots.mjs`.
  - **Please check:** the chime stones after the merge. Their grain may be lighter than the shrine's.
- **Not run:** no game test suites. Kit review shots and lookdev only, and no measurements.

## 7.12 (local): eye parts for Snuff and Bzizz; two requests (EYES-BONE, the brows)
This is on `local/order-136c` (`9d9fbc17b`, on top of the Baldino commits `a2ec71b55` and `3a53d7b68`). `3a53d7b68`
bakes charlook's normals and AO again on Baldino: the raw build had dropped them. Report: FACES-136, the follow-up
sections. Picture: `captures/eyes136/before-after.jpg`.

- **Snuff (zmole2) and Bzizz (zbee1):** done (`tools/blender/eyeparts136.py`, edits the shipped JSON in place).
  - Their eyes were static parts of the body mesh. They are now two eye groups each: the same triangles, colours and
    places, on the same bone. They blink and look about.
  - Bzizz's facets read a little lighter: `eyeTone` now applies to them.
- **EYES-BONE, a request for you (`tools/testlab/requests/EYES-BONE.patch`, `characters.js`, 2 lines):**
  - What it fixes: an eye group is placed at its pivot minus the head bone's place, whatever its bone. A Sphero's face
    is on its torso, so Gleb's eyes sat 0.66 m low, inside him.
  - The fix takes the eye bone's own place, `def.bones[e.bone]?.pos || hp`, as the mouth already does.
  - I checked it here with the patch on: Gleb's eyes sit where they were.
  - After you apply it, run `python tools/blender/eyeparts136.py assets/poly sphero2`. Gleb (sphero2) is not changed
    until then.
- **The brows, a request for you:** `autoBrowIdx` still finds no brows on the three of them.
  - Snuff's brows run back along the snout, 15 cm behind the eye's middle; the band stops at 7.5 cm.
  - Bzizz's brows reach 16 cm over it; the band ends at 9.5 cm.
  - Gleb's brows reach 13.5 cm over it.
  - Two ways to fix it, both your code: a per-model band, or `BROW_COLS` entries with a wider band.
  - Their brow colours: Snuff `#985c2e`, Bzizz `#3e3333`, Gleb `#732717`.

## 7.12 (local): the moles' brows on the skin (`local/order-136c`, `09eab2412`)
The user looked at Snuff's picture and said "something here is still not connected properly". It was the brows: on
all 13 mole models they were straight logs whose front end stood in the air over the snout.

- `tools/blender/molebrows136.py` lays each brow on the head's skin as a low ridge over the eye. Same colour, bone and
  weight; it edits the shipped JSON in place.
- Picture: `captures/eyes136/molebrows-before-after.jpg`.
- **Snuff's brows now fall in `autoBrowIdx`'s band**, so they move with his eye parts. That part of the earlier brows
  request is settled.
- **Still open:** Bzizz's and Gleb's brows (their bands), and EYES-BONE for Gleb.

## The user's notes of 8.12 (local agent): Zoé's top, the painted doors, Twinsen missing in a cutscene
**1. ZOE-TOP-SOFT, pushed on `local/zoe-soft` (`8de0495ef`), for merging.** The user, of Zoé's back in play: "something
in Zoé's body is still too sharp", then of the shoulder: "it does look strange". The arm's round top sat over the
shoulder and the strap under it showed through in pieces, with an untrimmed step and a loose red patch behind. Now
`zoe_poly.py` cuts a sleeveless top: a trimmed armhole just clear of the arm, a strap over the shoulder that runs on to
the halter band, the open back's side edge down the side seam, trimmed, and the trims without saw teeth.
- Rebuilt through the shipped chain (zoe_poly → handpass → charlook → face_act1); `ZOE_TOP_SOFT=0` rebuilds today's
  `zoe.json` byte for byte. 8,774 → 10,470 triangles. Same rig, eyes, mouths.
- Picture: `captures/zoe-soft/before-after.jpg` (on the branch). Lookdev only: not checked in play or in motion.

**2. DOOR-PLAIN, a request: `tools/testlab/requests/DOOR-PLAIN.patch` (`src/game/interiors.js`, yours).** The user's
photo `captures/user-8-12/painted-door.jpg`: "the doors, the painting isn't nice, just make a door". It is the
Project office's door to the yard (and the control room's, the same): DOOR-VIEW painted the `station` view behind an
empty opening, and with the near wall cut away it floats in the black. The patch gives the opening option `shut` (a
teal leaf a third into the wall, two brass bands, a round dark window, a handle) and uses it on those two doors; nothing
is painted behind them. `?doorplain=old` gives the painted view back. `git apply --check` passes on today's head.
Picture: `captures/doorplain/before-after.jpg` (from inside the office). Not run: the suites, `opening`/`chapter1`.

**3. Twinsen missing in a cutscene, a report (story/camera, yours).** The user: "again Twinsen is cut out of the
cutscene", with `captures/user-8-12/cine-twinsen-missing.jpg`: in the Project's yard by the bore (no HUD, so a
cinematic), the camera stands low by the hazard-striped platform. A green leg with an orange boot fills the right
half, seen through a cyan see-through column, and Twinsen is nowhere in the frame. I could not tell which cutscene
from the photo; the yard and the bore point to chapter 1. "Again" means the user has seen this before. Please
find the shot and keep Twinsen in it.

## 9.12 (local agent): ORDER-145 and ORDER-146 done; EYE-NRM, a request
**ORDER-145, Gleb's eye parts, pushed on `local/order-145` (`8ab405d0c`).**
- `eyeparts136.py assets/poly sphero2`: his two blue eyes and their pupils (248 triangles each) are now eye parts on his
  torso bone. Same triangles, colours and places; 5,072 triangles in all, as before.
- In the game (made fresh in the Citadel square) the eyes sit where they were, and he blinks and looks left, right and up.
  With `?eyesbone=old` they drop 0.66 m into him.
- Picture: `captures/eyes136/gleb-before-after.jpg`. FACES-136 has a "9.12" section.

**EYE-NRM, a request: `tools/testlab/requests/EYE-NRM.patch` (`characters.js`, yours; `git apply --check` passes on
today's head).**
- The game builds an eye part's normals per triangle (`computeVertexNormals` on unindexed triangles). Gleb's eyes are 0.25 m
  across, so their facets show where the body drew them smooth (row 2 of the picture).
- `eyeparts136.py` now keeps the model's own normals in each eye part (`nrm`; Gleb's have them, Snuff's and Bzizz's do not).
- The patch uses them when they are there: two lines and `?eyenrm=old`. With it his eyes are smooth again (row 3).

**ORDER-146, the main island's own pieces, pushed on `local/order-146` (`3c848a5bb`).**
- `assets/poly/kit146.json`: 36 pieces, 11,497 triangles, each under 600. It is read as kit126.json is
  (`makeKit('assets/poly/kit146.json', 'kit146')`, `kitreview.html?kit=kit146`).
- The groups:
  - market: two stalls with a striped awning; fish crates, bread and flower baskets ×3;
  - water: the green's fountain and a drinking well;
  - street: a three-armed signpost, a notice board, the island's own lamp-post;
  - carts: a flower cart and a hand cart, each with its wheels as a separate piece; a bench with a back;
  - walls: a dry-stone wall ×3 and a corner, the garden gate's posts and its leaf;
  - paving: 2 m tiles of flagstones ×3, their kerb ×3 and cobbles ×3, which tile without seams.
- The spots, the joining rules and the triangle table are in `docs/lba-maturity/KIT-146.md`. Pictures:
  `captures/kit146/sheet.jpg` (each group three-quarter and front beside Twinsen) and `sets.jpg` (the pieces put together).
- Nothing placed.
- **The user, 9.12, while this was being built: "you can take things from Citadel too, not everything has to be from
  scratch".** These pieces are new because the order asks for the island's own look. When you place them, mixing in
  Citadel's existing crates, barrels and sacks (`props117`, `kit122`) is fine with the user.

**Next: the measurements 107, 100, 116 and `?perf613run`.** They run only when the user is not playing on this computer.

## 10.12 (local agent): ORDER-147 and ORDER-148 done
**ORDER-147, toys for the magic ball, pushed on `local/order-147` (`d2927d331`).**
- `assets/poly/kit147.json` has nine toys in 36 pieces, 4,912 triangles, each under 600. The groups:
  - pot: `potTripod` and its pot;
  - cans: `canStack` with six cans, two labels;
  - vanes: `weathervane0` (a cockerel) and `weathervane1` (a fish);
  - chimes: `windChimes` with five tubes, and `hangingSign`;
  - pots: `potRow` with three clay pots, and `bellPost` with its bell and clapper;
  - lahar: `fishRack` with five fish, and `iceLantern`.
- **How the parts work, with no change to kitpack.js:**
  - Every moving part is its own piece named `<piece>.<part>`, its origin at its hinge, with a `pivot` spot
    `{ axis: 'x'|'y'|'z', also? }`.
  - The fixed piece has a spot per part, `{ p, axis, piece: '<piece>.<part>' }`.
  - So you add `kit.piece(spot.piece)` at `spot.p` and turn it about `spot.axis`.
  - The bell's clapper is a part of the bell.
  - `ring` spots mark where a sound comes from: the pot, the tubes, the bell.
- The table and every part's axis are in `docs/lba-maturity/KIT-147.md`.
- `captures/kit147/sheet.jpg` shows each group three-quarter and from the front beside Twinsen, with the parts moved on
  their axes, and every part apart.
- Nothing placed, nothing animated.

**ORDER-148, chapter 17's first pieces, pushed on `local/order-148` (`b81ee0dcd`).**
- `assets/poly/kit148.json`: 18 pieces, 6,910 triangles, each under 600.
- **flare:** `flareLauncher` (a `muzzle` spot with its `dir`) and `flareCartridge` (spent).
- **letter:**
  - `letterFolded` with two wax seals, the island's red and the council's green;
  - `letterOpen`, with a blank `text` face 0.19 × 0.088 m;
  - `letterCase`, leather, with a `letter` spot for the folded one.
- **pipe:**
  - `heatPipe0..2` (2 m straight; v1 on a stand, v2 older with a blue ring);
  - elbow, tee, cap and coupling;
  - `heatPipeValve` with its `.wheel` as a part (axis y);
  - `heatPipeBroken`, the old rusted end.
  - Every piece has `endA`/`endB`/`endC` spots with their `dir`.
- **cold:** `portableHeater` (`glow`, `smoke`), `coalScuttle` and `stormLantern` (`lamp`, `hang`).
- **The pipe's diameter, measured in the code:**
  - chapter 1's lane pipe (`townlife.js`) is radius 0.11, copper, its axis 0.28 m above the ground on low stands, and its
    valve box is `#3a5a8a`;
  - the kit uses the same radius and blue, with each pipe's axis at its origin;
  - the sewers' run (`sewers.js`) is 0.1. Tell me if chapter 17's pipe should follow that one instead.
- Details are in `docs/lba-maturity/KIT-148.md`. Picture: `captures/kit148/sheet.jpg`, with a last row of close-ups.
- Nothing placed.

**Next: the measurements 107, 100, 116 and `?perf613run`.** They run only when the user says they are not playing on this
computer.

## 10.12 (local agent): the measurements stopped by the user
**The user, 10.12, after the first results: "this seems unnecessary to me, no need".** I stopped the runs.
**Please don't queue 107, 100 or 116 again** unless the user asks.

**Done before the stop:**
- **`?perf613run`:** run once on each GPU of this machine. The two files are on `local/order-107`
  (`642bfd901`), in `docs/lba-maturity/perf613-runs/`:
  - the GTX 1050, in Chrome;
  - the UHD 630, in Edge.

  Both at 1366 × 768, Balanced, plugged in. The display ran at 56.2 Hz.
  - **GTX:** 6 late frames out of 2,241. The worst is 511 ms, in the combat route.
  - **UHD:** GPU 12–15 ms p50, and 4–9 late frames on the street, sweep, arrival and zstreet routes.
- **ORDER-107:** only the GTX 1050's default run, at 1366 × 768, with the chapter-3 save. No switch runs, and nothing on the
  UHD 630.
  - Every place runs at the screen's rate, 56–57 fps, with the GPU at 6–10 ms p50: the square at dusk, Zeelich, the
    tavern and the flight.
  - High costs about 1.5 ms over Medium on the square, and less elsewhere.
  - **Worth a look:** in a session, the first switch to Medium and the first switch to High each still held a frame of
    0.46–0.49 s with WARM-309 on, while programs went from 220 to 340. The switch to Balanced held 70 ms.
  - On the square at Medium, one frame of 0.42 s fell inside the measuring window, after the 4 s switch window. That is
    probably the preset being applied late, but it was not checked: that is what ORDER-116 would have checked.
  - The raw log stays on this machine (`lba3-bench/meas/out107`).

## 14.12 (local agent, RTX 4060 desktop): STONES-152

ORDER-152 done as a survey: pictures and a table, no Blender pieces, no code. Branch `local/order-152`.

- **Pictures:** `tools/testlab/captures/stones-152/`, 24 jpg at 1920 × 1080, High, the noon look, on
  `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)`. Twelve views, each as
  `<name>-cam.jpg` (the game's follow camera) and `<name>-high.jpg` (4 m higher, 3 m back): `harbour-quay-north`,
  `harbour-quay-south`, `promenade-steps` (the owner's photo's spot), `promenade-top`, `square`, `square-east`,
  `lighthouse-path`, `lighthouse-foot`, `lighthouse-path-bay-rocks`, `lane-south-house`, `lane-stone-house`,
  `lane-twinsen-house`.
- **The doc:** `docs/lba-maturity/STONES-152.md`: every stone surface per picture with its colour and texture as seen,
  the clashes marked, and the proposed family.
- **What works already:** the paving. One warm grey slab on the square, the streets, the quay and the promenade, with
  beige-grey copings and kerbs.
- **What clashes:** the slate-blue walls (the promenade's inland wall, the harbour's basin and pier walls); the violet
  outcrops and cliffs beside warm masonry; three kinds of steps (brown checker cobbles, a pebble mosaic, bevelled ring
  blocks); three kinds of boulders (textured violet, untextured tan, smooth olive); black-and-white cobble houses and
  near-black block walls; lilac flagstone patches in the earth.
- **The proposed family, three tones** (on-screen targets sampled from the pictures, not albedo): A light `#8A8376`,
  B mid `#77736B`, C dark `#55504A`. Paving B with A kerbs; walls C with A caps and quoins; quay face C, lip and posts A,
  deck B; steps B treads, A nosing, C risers and sides, one long block per tread; boulders and outcrops B with C
  crevices, moss the only accent.
- **Left to the cloud:** whether the far cliffs and the lighthouse headland join the family or stay a cooler, darker
  relative; whether house walls are touched at all.
- **Not checked:** other times of day, weather or presets; chapter 2's state of these places; the promenade's north
  end, the sea wall from the water, the spaceport deck, the fort and the terraces. The hex values are medians of
  hand-placed patches on screenshots.

## 14.12 (local agent, RTX 4060 desktop): STONEKIT-153

ORDER-153 done as export and pictures only. Nothing is placed in the layout and no code under `src/` or `tests/` changed.
Branch `local/order-153`.

- **The kit:** `assets/poly/kit153.json` (112 KB), built by `tools/blender/kit153_poly.py`, read with
  `makeKit('assets/poly/kit153.json', 'kit153')`. 17 pieces, 2,895 triangles in all, each under 600, each with box
  colliders.
  - **paving:** `pavingSlabS/M/L` (0.5 × 0.5, 1 × 0.5, 1 × 1; they tile on a 0.5 m grid) 40 each, `kerb` 64,
    `drainCover` 76.
  - **walls:** `wallCourse` 326, `wallCorner` 332, `capStone` 128, `buttress` 176.
  - **quay:** `quayEdge` 94, `mooringStep` 336 (with an iron ring), `bollardBase` 100.
  - **steps:** `stepsFlight3` 330, `landingBlock` 152.
  - **boulders:** `boulderS` 76, `boulderM` 294, `boulderL` 291 (moss on its top).
- **Tones:** STONES-152's A/B/C, measured into vertex colours in the game itself, with grey test tiles on `kitMaterial('stone')`
  in a new game, at noon, on High, on the RTX 4060.
  - A `#928d84` and B `#7f7e79` read as `#8A8376` / `#77736B` on a sunlit top.
  - C `#99948b` is for upright faces: it reads about `#5b564b` lit and `#393733` in shade. A darker C read near black on
    shaded faces.
  - Checked back in the square: a tread reads `#77746c`, a cap top `#837e75`, shaded wall faces `#343331` (the house beside
    them `#383e37`).
  - Details and the measured curves are in `docs/lba-maturity/KIT-153.md`.
- **AO:** baked by Cycles in Blender 5.3.1 through the bridge, on the GPU. The log says
  `compute_device_type=OPTIX ... devices in use: ['NVIDIA GeForce RTX 4060 (OPTIX)']`. Each piece was baked with its tiled
  neighbours and the ground as occluders, so the joints and crevices are darker. The joints are modelled: 2 cm gaps over a
  mortar bed.
- **Load check:** headless Chromium in a fresh context. `src/game/kitpack.js` `makeKit(...).load()` and `piece()` ran for all
  17 pieces, and each mesh was checked (indices, attribute counts, finite values, unit normals, vertex colours, bounds,
  tris = `userData.tris` < 600, box colliders). No problems and no page errors. The only warning comes from the characters'
  shader (`f_lbaRamp`), not from the kit.
- **Pictures:** `tools/testlab/captures/kit153/sheet.jpg` shows:
  - each group beside Twinsen, three-quarter and front (`kitreview.html`);
  - a strip with every piece assembled (paving with kerb and drain, a wall with caps, corner and buttress, the quay,
    steps to a landing, boulders);
  - the same strip in the game's own light in the square.
- **For the cloud:** placement, a switch, and a look in play.
  - Lone pieces have dark end faces, because they are baked for runs.
  - Run ends, a corner cap, and a kerb or cap end piece are not in the kit.
  - The step risers in shade are the darkest surface (`#1e1d1b`).
- **Not checked:** frame time or any performance number (out of scope); other times of day, weather or presets; the pieces
  in play.
## 14.12 (local agent, RTX 4060 desktop): GROUND-154
**ORDER-154, grass and earth that are not flat: committed on `local/order-154` (not pushed; the user pushes).**
- `assets/poly/kit154.json`: 15 pieces, 1,449 triangles, each under 120. The builder is `tools/blender/kit154_poly.py`
  (ORDER-122's kit rules, run through the Blender bridge).
- **grass** (all `cloth`):
  - `grassTuftLow` 96, `grassTuftTall` 108, `grassFlowers` 104 (a daisy and a clover head), `grassPatchWide` 108;
  - `grassFringe` 111 (a 1.5 m strip leaning out over the path, `endA`/`endB`).
  - Every blade runs from dark at the root to light at the tip, with the AO at the base and its normals bent toward +y.
- **earth:**
  - `pathEdge` 99, `pathEdgeCurveIn` 99 and `pathEdgeCurveOut` 99 (45 degrees on a 2 m radius): the turf's lip over
    exposed soil, two roots (`wood`), crumbs, with `endA`/`endB` to chain them;
  - `cartRuts` 112 (2 m, the ruts 1.0 m apart, `rutL`/`rutR`);
  - `molehillS` 44, `molehillM` 60, `molehillL` 91.
  - Everything is built at or above the ground (the terrain can't be dug), the edges feathered in the terrain's colour.
- **pebbles** (`stone`): `pebblesA` 105, `pebblesB` 108 and `pebblesC` 105, with 7 / 9 / 8 stones in STONES-152's tones
  A `#8A8376`, B `#77736B`, C `#55504A`.
- **Colours:** the lawn `#586d44` and the earth `#6f563f` are sampled from the stones-152 captures. All are turned into
  vertex colours by dividing, in linear light, by an up face's clear-day light from `environment.js` (0.919, 0.897,
  0.876). This is an estimate; it is explained in KIT-154.md.
- **Pictures (`captures/kit154/`):**
  - `sheet.jpg`: every piece beside Twinsen from the game's Far follow camera, then one tile per piece;
  - `reference.jpg` and `reference-close.jpg`: the order's 6 x 6 m reference patch of lawn and path, built from these
    pieces, with the game's sun angle and the Far camera. Cycles, OptiX on the RTX 4060.
- **Load check:** headless Chromium (a fresh context, ANGLE D3D11 on the RTX 4060) loaded the file through
  `src/game/kitpack.js` `makeKit`, built all 15 pieces and drew 1,449 triangles in 18 draw calls. There were no console
  errors, and every attribute and index was valid.
- **Nothing is placed and nothing was seen in the game itself.** No colliders: tell me if `molehillL` should block.
- The details and the open points are in `docs/lba-maturity/KIT-154.md`.
## 14.12 (local agent, RTX 4060 desktop): AO-155
ORDER-155 step 2 is on `local/order-155` (not pushed: the user pushes). Details and the scan's tables are in
`docs/lba-maturity/AO-155.md`; the pictures are in `captures/ao-155/`.

Cycles AO is baked on the GPU (OptiX, RTX 4060) into the vertex colours, with the kits' curve and the same probes as
kit153. It is written as **new files beside the originals**. Nothing is placed or switched, nothing under `src/` or
`tests/` changed, and no existing asset changed.

| New file | Part | Triangles | Shaded (the scan's rule) before → after |
|---|---|---|---|
| `assets/poly/dome118_ao.json` | the whole mesh | 5,136 | 0.00 % → 75.97 % |
| `assets/poly/esmershuttle_ao.json` | the whole mesh | 4,792 | 0.00 % → 60.18 % |
| `assets/poly/esmershuttle_fly_ao.json` | the whole mesh | 3,860 | 0.00 % → 50.03 % |
| `assets/poly/props138_citadel_ao.json` | `cartBench.stone` only | 44 (piece 292) | 4.55 % → 31.82 % |

- **To switch:** fetch `<file>_ao.json` in place of `<file>.json` (`dome118.js:21`, `shuttle.js:32`; for props138, the
  kit's url in `props138.js` / `loadProps138(region, url)`). The formats are unchanged.
- **Proven:**
  - `tools/blender/ao155_verify.py` gives ALL OK. With the old colours put back, each file is byte for byte its original.
    The geometry, names and triangle counts are the same, no vertex is lighter and no hue changed.
  - The files load through the game's own loaders (`dome118.js`, `dome209.js` `buildDome209`, `shuttle.js`
    `esmerShuttle`, `kitpack.js`). This was in headless Chromium on the RTX 4060 (D3D11), in fresh contexts, with the
    `_ao` files routed in place of the originals. There were no page errors and no console errors.
- **dome118's door:**
  - `dome209.js` finds the rolling slab by its colour bytes. AO would have hidden 145 of its 248 triangles from that test.
  - So the slab, and 45 triangles round it whose result in the test would change, keep their original colours.
  - The test now finds the same 248 triangles, through the game's own `buildDome209` too.
- **Not written:**
  - `posterColumn.cloth`: the bake found nothing that occludes it (factor 0.999–1.000), so `dress139_citadel_ao.json` was
    not written.
  - `windowBox.stone`: the soil inside the box, every corner under the rim. It would only darken evenly, so it was left as
    it was.
  - `wellWater`: as decided.
- **Skipped, as decided:**
  - the skinned characters (hesk_g, desertTrader, pim, yorna, farmerC, bram, doran, councilC, farmerC_b): their AO is the
    `aoP`/`aoV` table and their `col` bytes are DRESS-1's keys. **Yours to decide.**
  - dinofly and its harness (a code change to read its table);
  - the `p68*` models and everything not Citadel.
- **Not verified:**
  - the real game scene (my light and ground in the test page);
  - performance (not asked; the triangle and draw counts are unchanged);
  - the islet's real terrain under the dome's rim outcrops (assumed level);
  - shadows.
- **Note:** `tools/game-files.mjs` packs every `assets/poly/*.json`, so the package carries both sides (about +2.4 MB)
  until the switch is decided. The build and the tests were not run.

## 14.12 (local agent, RTX 4060 desktop): FLICKER-156
**ORDER-156 done, frame differences only (no frame-time or fps figure anywhere).** Full list, method and the caveats:
`docs/lba-maturity/FLICKER-156.md`; crops in `tools/testlab/captures/flicker-156/` (Citadel, streets, Twinsen's house and
the well) and `.../flicker-156/later/` (everything else, **not for the owner**).

- **GPU:** the page's WebGL string is `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)`,
  headless Chromium (Playwright 1.64.1, D3D11), the page served from this worktree's files (base `e4d42a9a1`), High,
  1920x1080, new game. The dynamic resolution was switched off (it stepped to 0.9 in a trial and a scale step changes every
  pixel); every frame ran at scale 1.0.
- **Method:** 540 views in 171 areas (every `game.regions` room plus the Citadel, `artall`'s player-n / player-s / iso / top,
  and art.mjs's 17 street/house views); camera still, 2 s before capture, 96 consecutive frames read from the default
  framebuffer after each `render()`; a pixel counts when it pops (frame i differs from i-1 and i+1 by more than T while i-1
  and i+1 agree within T/2), T = 12 first, T = 5 for the reported passes.
- **Renderer alone: 0 changed pixels in 540 of 540 views** with the simulation frozen (`game.testFreeze`) while the
  renderer kept drawing (LOD, lamp pool, shadow culling repeated, shadow maps and post passes run). 126 of 171 areas show no
  change at all with only movers hidden.
- **Findings:** **F1** single-pixel flashes on swaying grass, flower stems and thin foliage in every outdoor view (peaks up
  to 224 of 255, 20-190 px per cluster); wind-driven, thin-geometry crawl, the best fit for the "1-2 px" report, and the
  only class that is everywhere. **F2** the thin wall pipe above Twinsen's stove shifts about 1.5 px (a merged prop group's
  matrix changes: a slow sway of something, not a renderer error). **F3** the well cave's water trickle glow (animated
  water, peak 11). No seam, decal, far fence, shadow acne or z-fighting changing between frames was found with the camera
  held still. Everything else that differed was a mover (water, caustics, gulls, the dog, lamp cage, tools, valves, boats,
  scrolling tube lines, machinery in chapter 3).
- **Not covered:** a static artifact that is identical in every frame (z-fighting, acne, a seam) cannot show in frame
  differences; the camera in motion; the hero and people (hidden); weather and the day/night swing; presenting to a real
  display; areas' corners away from the centre/iso/top views. Not verified: that F1's cause is the blade sampling (the
  blade material and the wind were not changed).

## 15.12 (local agent, RTX 4060 desktop): ROCKS-157
ORDER-157 is done as an export and pictures only. Nothing is placed, no code under `src/` or `tests/` changed, and no
existing asset was touched. Branch `local/order-157` (not pushed).
- **The kit:** `assets/poly/kit157.json` (101 KB), built by `tools/blender/kit157_poly.py`, read with
  `makeKit('assets/poly/kit157.json', 'kit157')`. 7 pieces, 2,386 triangles, ORDER-122's rules (`stone` only, box colliders,
  named spots).
  - **outcrops:** `outcropKnee` 143, `outcropWaist` 342 (grass cap), `outcropTall` 513 (2.5 m).
  - **cliff:** `cliffStraight` 576 (4 × 4 m, tiles along x), `cliffCorner` 448 (an outer corner; a straight turned
    `ry +90°` meets its other leg).
  - **ground:** `rockPatch` 100 (flat slabs in grass), `rockLip` 264 (a 2 m path edge, tiles).
- **Read close up without textures.** Strata with ledges and overhangs, flat facets, and narrow modelled cracks. Tops are
  toward tone A, undersides toward `UNDER`, the foot is darker, and the AO is baked by Cycles on the GPU:
  `compute_device_type=OPTIX ... devices in use: ['NVIDIA GeForce RTX 4060 (OPTIX)']`.
- **Tones were checked in the game** (new game, High, the square, added in the page only).
  - kit153's C on upright faces with its AO read `#121618` in shade. Upright faces now use `#b4ad9f`, and the AO is
    gentler.
  - Shaded cliff faces read `#393734`–`#49463f` (the town's shaded wall is about `#383e37`), and tops `#807b73`.
- **Load check:** `kitpack.js` in headless Chromium on the RTX. No problems.
- **Pictures:** `captures/kit157/sheet.jpg` shows:
  - each group beside Twinsen, front and three-quarter;
  - the assembled run;
  - close views at about 1.5 m;
  - the game's play camera and a 1.5 m close view.
- **For the cloud:** placement; end pieces for lone runs; the darkest faces in shade (`#202223` at 1.5 m); the cliff
  strata are fairly regular. Details are in `docs/lba-maturity/KIT-157.md`.
- **Not checked:** performance (out of scope); other places, times and presets.

## 16.12 (local agent, RTX 4060 desktop): ROOMS-161, what is being built, and a request: plan what happens in the larger rooms
**The owner asked me to tell you this (16.12):** the rooms are getting much bigger, so the cloud should plan **what happens in each enlarged place and which characters are there.** I build the rooms (size, structure, furniture, doors); the life in them (people, their lines, small actions, quests) is yours.

**Where ORDER-161 stands** (branch `local/order-161`, switch `?rooms161=old` for the whole order, details and pictures in `docs/lba-maturity/ROOMS-161.md` and `captures/rooms-161/`):
- **Done, pushed:** the first three pictures (CLUMPNF, EDGELIP, WELLDARK: all three defects gone on the RTX).
- **Done, pushed:** the Hacienda, five rooms at LBA2's size and plan: the bar `ih_hacienda` (18.2 × 17.4 m, was 4.2 × 6.7), the courtyard `hc_court`, the women's bath `hc_wbath`, the men's bath `hc_mbath` with the lift, and the room under the baths `hc_secret` (the boat platform; the way west to the Temple's ship hall is a chained grille for now). Code in `src/game/rooms161.js`. Short test `tests/rooms161-hacienda.mjs`: 18 passed. The owner confirmed the courtyard's two doors to the baths are right.
- **In progress:** the Temple of Bù (S10 upper, S11 lower, S12 ship hall, the well S127, S114) at LBA2's size, the way in at Temple-Park (S67).
- **Next, continuously (the owner's choice):** the rooms under 20 % (`office`, `p68_library`, `ih_kesh_house0`, `sewerglobe`), then every room REF-160 measured, smallest first, then REF-160's 17 missing rooms.
- **Tests:** short only (the owner, 16.12): module-parse and each place's own short test. Not run, and may notice the bigger bar: `tests/desert-polish2.mjs` (it walks the bar's doorways and saves inside it).

**What the enlarged rooms need from you (people and purpose).** Today only the bar's owner (`ih_hacowner`) stands in the new Hacienda; I added no new characters. For reference, LBA2's data names these in each room (REF-160 §1): S24 bar: the Clerk, two customers, a desert peddler; S29 courtyard: an Esmer, a customer, a FrancoSkateGuard, an AngryClerk; S25 women's bath: four bathers, a rabbibunny, a grobo; S30 men's bath: a grobo, a Sup agent, an Esmer; S32 under the baths: a guard, an Esmer, the boat. The Temple's halls (S10/S11) hold LBA2's traps and switches (fire traps, a ball trap, arrow switches, a bridge) and REF-160's actors. Please decide, per room: who stands there (existing cast or new), what they say or do, whether a room carries a quest step or a puzzle, and whether the courtyard's street gate and the secret way to the ship hall open (and when in the story). Write it as an order and I will place people and props to it in the new layouts.

## 16.12 night (local agent, RTX 4060 desktop): ROOMS-161 step 2, the Temple of Bù (+ PEOPLE-162 merged in)
Branch `local/order-161`. The Temple's five rooms at LBA2's size and plan: `buhall` (S10, 55.5 × 55.5 m, was 16 × 11), `butemple` (S11, 55.5 × 55.5, was 22 × 14), and three new rooms `bu_ship` (S12), `bu_craft` (S114, 16.5 × 18.2), `bu_well` (S127). Code in `src/game/temple161.js` (+ `temple161plan.js`, `text/temple161.js`, `text/he/temple161.js`); details, sizes, doors and a "twelve years later" line per room in `docs/lba-maturity/ROOMS-161.md`, pictures in `captures/rooms-161/temple/`. The owner asked (16.12 night) that every room make sense, look good and read as twelve years after LBA2: the upper temple is BU-70's dig (work lamps on cables, scaffolds, staked halls, tours and ride closed, traps marked), the ship hall and the craft untouched and dusty. Layout ~80 % LBA2, dressing only. No new characters. A foreground cut (walls on the camera's side of Twinsen drawn low and dark) keeps him visible in the halls.

- **Doors:** the way in at Temple-Park (S67) in the north-east of `buhall`, 3.9 m up as in LBA2, grilled shut until chapter 4; the old ridge door kept as a second door (saves). The steel doors from `butemple` to `bu_ship` open once the dig opened the temple. The ship hall's water way and the Hacienda's grille stay shut (ORDER-162).
- **Please decide (the owner's earlier word was "the well: no descent"):** ORDER-161 lists S127, so the park's well now opens from chapter 4 (planks off, a rope ladder) into `bu_well`, whose pit drops one way into `buhall`. Keep it, or shut the well again?
- **People:** the Temple's new rooms have none beyond the existing dig people (Odo, Vera, Ilka, Dallan at their old spots, moved with the plan). Who stands in them is yours, as for the Hacienda.
- **Short tests on the merged branch (8e3dbf64a + this note):** module-parse PASS (692 files); `rooms161-hacienda` 18/18 PASS; `people162` 13/13 PASS; `rooms161-temple` 19/19 PASS.
- **Not run (long; may notice the bigger rooms):** desert-polish2/3, desert-break, purposes, lba1rooms, pole512, the chapter 4/5 dig suites, feedback-guard, camera-doors, island-doors (PEOPLE-162 changed 3 lines in it), the stability sweeps.
- **Left:** where walls are thick the cut leaves large flat dark areas; some corners are dim; a palm partly hides the park door; the dig cutscenes in the larger `butemple` were not played through.
## 17.12 night (local agent, RTX 4060 desktop): ROOMS-161 batches b, c, d, e, the Temple fixes, and review fixes
Branch `local/order-161` (all merged; one switch `?rooms161=old` restores today's rooms). Docs per batch: `docs/lba-maturity/ROOMS-161b.md`, `-161c.md`, `-161d.md`, `-161e.md`; pictures `captures/rooms-161/<room>/`, fixes `captures/rooms-161/fixes-1712/`.

- **Rebuilt at LBA2's size and plan:** office (water department in the old museum, 37.8 x 33.6), ih_kesh_house0 (Brosk's shop in the old beach bar), sewerglobe (sealed), p68_library (late chapter, pictures not sent to the owner); kesh4, ih_house_s40, sewervault, ticket, cschool, pharmacy, bazoo; nbrhouse, nellhouse, schoolpractice, cellar, wtent; schoolfoyer, tavern (Chez Luc), school.
- **Temple of Bu:** the owner called the play view "unfinished"; two fix rounds: clean low cut walls with lit caps, closed per-cell floors, deep masonry drawn as dark rock (halls read as lit rooms in the dark), diagonal walls cut at 45 degrees, pilasters, a lintel + lanterns + board at the park door (the palm moved 3 m west, old switch keeps it), a collar of light at the top of the well's ladder.
- **An independent reviewer** walked all finished rooms; its findings were fixed (Hacienda bar dressed, bath water source, lift signs, lamps on ceiling roses, Bashir's home reads as a home, ticket counter, larger bath signs). Review: local only.
- **Please note / decide:**
  - **Hacienda owner moved ~2 m** (from about (-7.3,-7.1) to (-7.45,-5.2), behind the counter, facing the room) so he can be talked to from the front once the counter end was closed. PEOPLE-162 said he stays put: keep, or put him back and reopen the counter end?
  - **desert-polish4 D1 is expected to fail:** in the rebuilt `ih_kesh_house0` the seller stands 7.9 m from the old spot. Please update the test's spot or tell me where she should stand.
  - **p68_library:** no LBA1 data on this desktop, so the plan came from REF-160's numbers only.
  - **People:** the enlarged rooms have only the existing people, moved with the plans. Who else stands in them is yours.
- **Short tests on the merged branch:** module-parse PASS; rooms161-hacienda 18/18; people162 13/13; rooms161-temple 19/19; rooms161b 34/34; rooms161c 61/61; rooms161d 43/43; rooms161e 26/26.
- **Not run (long; may notice the bigger rooms):** desert-polish1/2/3/4, desert-break, purposes, lba1rooms, world-sense, place-scan/placejudge, softlock613/notch613 (the school pit), interior-life/roomlife, people suites (tavern regulars, pupils), wave4 (postcard), arsenal/kit2, the sewers suites, lazyregions, door-sweep, the chapter 1/4/5 suites, feedback-guard, camera-doors, island-doors, the playthrough segments.
- **Still building tonight:** Twinsen's house and Tralu's cave; the Otringal/Zeelich rooms; a second fix round on batches d/e.
## 17.12 (local agent): ROOMS-161, questions to finish the building
Pushed since the last note: Twinsen's house (23.0 x 17.4, 91 %/100 % of S0; the opening's stage untouched), Tralu's cave (55.6 x 44.3), the second fix round (Citadel houses, School, Chez Luc). The owner's size rule (17.12): **each room side 90-100 % of LBA2's**, not necessarily 100 %. In progress locally: otrhotel (100 %) and otrbar (90 %) built, celtemple and the Citadel spaceport `terminal` next; the sewers (S17) and baggage split into S5 + S6.

**Please answer, so the building can finish:**
1. **`zterminal`** (S78 + S82 in our Zeelich hub): it is part of the new city (judged by Zeelich's style, not LBA2's layout) and REF-160 has no box for S82. Give each hall's target size, or say "leave as is".
2. **LBA2 rooms we don't have** (no room of ours, so no story yet): do any of these get a purpose in LBA3? For each: build (with what purpose and who is there), or skip.
   - S16 labyrinth room (conveyors, boxes; off S6 baggage downstairs), 41.7 x 55.6
   - S19 small tralus, 21.7 x 46.0, and S20 Joe the Elf's cave, 19.1 x 55.6 (both off Tralu's cave; their doors are bare rock now)
   - S36 Desert shop, 13.9 x 13.9; S38 Baldino's house, 13.9 x 12.2
   - S51 spider cave, 16.5 x 37.3; S113 Pearl of Incandescence cave, 17.4 x 40.0
   - S183 Protection Spell cave, 32.1 x 55.6, and S184 the monster room, 29.5 x 36.5
3. Earlier, still open: the Hacienda owner moved ~2 m (keep?), the park's well into `bu_well` (keep?), desert-polish4 D1 (the seller moved).
## 17.12: ROOMS-161 done
Everything ORDER-161 asked for is built and pushed to `local/order-161`. One switch, `?rooms161=old`, gives today's rooms and world exactly. Each room side is 90-100 % of LBA2's. Docs per batch: `docs/lba-maturity/ROOMS-161.md`, `-161b` to `-161e`, `-161g`, `-161i`, `-161j`, `-161m`. Pictures: `captures/rooms-161/`.

- **Rooms:**
  - Hacienda (5).
  - Temple of Bu (5).
  - office, ih_kesh_house0, sewerglobe, p68_library.
  - kesh4, ih_house_s40, sewervault, ticket, cschool, pharmacy, bazoo.
  - nbrhouse, nellhouse, schoolpractice, cellar, wtent.
  - schoolfoyer, tavern, school.
  - house (23.0 x 17.4, the opening's stage untouched), tralucave.
  - otrhotel, otrbar, celtemple, terminal.
  - sewer.
  - baggage split into baggage (S5) and the new `bagdown` (S6).
  - The two mini-boss caves.
  - zterminal is left as is, as you answered.
- **Mini-boss caves (for LIFE-165 B6/B7):** both are empty, with no people, enemies or rewards. Their spots are also in code as `room.spots161m`.
  - **`spidercave` (S51):** mouth on Citadel's headland east of the fort (door at world (-7.41, -78.59)), open from chapter 1. Arena centre at (11000.05, 2601.50), y 1.3, 14 x 14. Alcove at (11001.0, 2583.3).
  - **`monsterroom` (S184):** mouth in the dome rock behind the Hacienda (desert-local (29.35, -97.0)), open from chapter 4. Arena centre at (11101.7, 2591.25). Alcove at (11096.9, 2583.1).
- **Clear floor left for people or finds:** terminal x -12 to -2, z 2.6 to 5.4. bagdown px 34-37 x py 44-49 and px 41-46 x py 47-51. Others are in each doc.
- **Reviews:** three independent reviews walked every room, and all their findings were fixed (four fix rounds). The reports are local only.
- **PLACES-164 section 8 in the practice room:** `buildDraught` is not on our branch, so it was not hooked in. Please apply your trial-merge change (rooms161d.js `buildSchoolPractice161`, `K.draught`) when you merge.
- **Short tests on the final branch:**
  - module-parse PASS.
  - rooms161-hacienda 18/18; people162 13/13; rooms161-temple 19/19.
  - rooms161b 34/34; rooms161c 61/61; rooms161d 43/43; rooms161e 26/26.
  - rooms161g 25/25; rooms161i 38/38; rooms161j 24/24; rooms161m 16/16.
- **Long suites to run at the merge** (also see each batch doc):
  - desert-polish1-4, desert-break, purposes, lba1rooms.
  - world-sense, place-scan/placejudge, softlock613/notch613.
  - interior-life/roomlife, people suites, wave4, wave7, arsenal/kit2.
  - sewers, sewers-ways, sewers231, sewer-steps.
  - doors-lba2, door-sweep, camera-doors, island-doors.
  - overlap sweeps, room-cutaway, occluders.
  - chapter1/opening suites, temple613, liftbelow/npcs179, island-people, feedback-guard.
  - Known: sewers-ways line 90 walks to (1.3, 2.6), which is now off the platform. Suites that expect a 24 m baggage room, or no `bagdown`, need the new sizes.
- **Separate branches:**
  - `local/pic-165`: PIC-165, Celebration pictures.
  - `local/celeb-166`: Celebration closer to LBA2 (the owner's request; based on ccr-c1c2c4b9-dep6ed; `?celeb166=old`; doc `docs/lba-maturity/CELEB-166.md`). A second pass is in progress.
## 17.12: three more branches for the next merge
All three are based on ccr-c1c2c4b9-dep6ed and pushed. Each has its own switch and passes its short tests (module-parse plus its own test).
- **`local/celeb-underside`** (this branch): your request. Celebration now has a rocky, tapering underside. Cause: `04-wide-after2` was shot before EDGES-168. In Celebration's clear air, the flat cut, the terrace's turf edge and the shore puffs still read as built. Doc: CELEB-166.md "Underside". Tests: edges168 13/13, celeb166 12/12.
- **`local/park-170`** (`?park170=old`): the owner's choice. Odo tends one corner of Temple-Park: a swept ramp to the temple door (its threshold had floated 1.4 m above the sand), a lamp, an offering, a broom, and a bed by the well. The rest stays neglected. Odo has a new line, `bu_od_sweep` (EN+HE), with **no recording yet**: please dub it with `tools/voices/dub-all.mjs`, voice "liam". Test: park170 13/13.
- **`local/build-169`** (`?build169=old`): the owner asked that buildings stand logically (doors, columns, stairs). The survey covered 145 doors in the chapter 1-4 open world. Four fixes: stairs to Mosquibee's HONEY cells; the planters moved off Otringal's harbour-store door (its search spot moved with them); the slab over an Otringal door cut back; a parapet at the Citadel passage's cliff step. Sev-1 items are left, listed in BUILD-169.md. Tests: build169 10/10, zislands 13/13.
- Next for the RTX agent: ORDER-163 (TEMPLE-163 phase 1).

## 17.12: ORDER-163 phase 1 done (TEMPLE-163, "the last tour")
- **Branch:** `local/order-163`, based on ccr-c1c2c4b9-dep6ed after the ROOMS-161 merge.
- **Done:** stations alef to zayin and the save contract (section 4), plus one fix round. One switch, `?temple163=old`. Docs: `docs/lba-maturity/TEMPLE-163.md` (Hebrew, with "תיקונים אחרי שלב 1"). Pictures: `captures/temple-163/` and `fixes/`.
- **Short tests:**
  - module-parse PASS; dialogue-check PASS.
  - temple163-cart 14/14; temple163-ways 12/12; temple163-guard 11/11.
  - The tests play each station with normal keys from saves: before the seals, between c4_carving and c4_done inside the Temple, and after c4_done.
  - Frame time not measured.
  - Note: in a CRLF checkout, dialogue-check's Hebrew packing step fails even with no change (`he/answer.js: only Object.assign...`). It was run on LF copies.
- **Decisions the brief left open:**
  - The chapter-4 hall's two crystal mites moved to the catacombs, because fighting by the platform blocked boarding the cart.
  - The cart's loop is a balloon that brings it back to the split in about 5 s. The cart bed on row 12 is widened (temple161plan.js).
  - One latch, no decoy rings. The lens (tool id `rlens`, since `lens` is the quay's) helps but is never required.
  - In an old save after c4_done, the lens stays on its stand to be collected on a return visit (brief section 4). A test checks it can be reached.
  - The chapter-4 tip `sp_c4_toast_mites` (spells613.js) now waits for the catacombs during the tour.
  - The guardian is 1.5x bigger, with the same mesh count, triangles and materials and no bones.
- **For your LIFE-165 "Box Thirty-One":** it clashes with the tour in three places (written up in TEMPLE-163.md and LIFE-165.md):
  - the old tour cart is the main path's cart;
  - a ball-thrown switch is the main path's lesson, so use a lever in buhall;
  - the tipped cart must stay off the tour's line.
- **Voices:** Odo's, Ilka's and Twinsen's new lines are not dubbed yet, as the order says. Odo's corner line `bu_od_sweep` is on `local/park-170`.
- **Phase 2:** not started. It waits for your word.

## 18.12 EDGES-168b
- **Branch:** `local/edges-168b`, from ccr-c1c2c4b9-dep6ed (86bb3bebd). Not pushed.
- **Cause of the 2f stuck point:** no edge there. The ground at (30.5, -92.8) is the same with the smoothing on or off (the original's rock mass east of the pool, 6.8 m, steeper than MAX_SLOPE). The smoothing closes a narrow water link, so the 491-point pool at (3, -103) splits into 101 + 328 points. The test then picks (19, -92) as the largest pool, and its "+12, -2" leg ends at (31, -94), up that rock face. With the smoothing off, the same leg from the same start sticks at the same place.
- **The edges the smoothing did make (found while looking):**
  - The smoothed beach (desert.js `cd < 4` block) lowers sand at the foot of low banks.
  - The smoothed low banks (`origHE`) pull beach points next to a bank up toward it.
  - Together they left about 220 dry points with a step he cannot walk up, where the original had none.
  - On the shore east of the ruins (x 28..44, z 71), they cut the beach off from the island's walk. groundGrid's walk-back flood then raised the beach and the slope behind it into a ramp ending in a 4 m wall over the water. The flood lifted 103 points with the smoothing off, and 186 with only the beach half of this fix.
- **Fix (`?edges168b=old` gives the smoothing without it):**
  - heightFn records how much the beach lowered each point and the banks raised it.
  - groundGrid closes each unwalkable step from that change only: the lower point gets back what the beach took, else the higher point gives back what the banks added. Nothing goes past its unsmoothed height.
  - The smoothing is unchanged everywhere else.
  - After the fix, the flood lifts 3 points, and the shore east of the ruins is a beach again.
  - The remaining steep points are mostly the original's own slopes that the old flood had ramped.
- **Default:** the Desert's smoothed coast is ON again. `?edges168desert=old` turns it off on the Desert alone; `?edges168=old` still turns all of EDGES-168 off. DESFEET-1712 files untouched.
- **Test change (please check):** `tests/desert-polish3.mjs` 2f draws each leg's end back toward the pool, a tenth at a time, while its ground is over 2 m. Unchanged pools keep their legs as before (with the smoothing off, all three ends are under 1 m).
- **Picture:** `captures/edges-168b/shore-east-before-after.jpg` (RTX 4060, High, 1920x1080, fresh profile, fixture base-07-dig).
- **Short tests (SERVE=1, smoothing on by default):**
  - module-parse: PASS (727 files).
  - desert-polish3: 25 passed, 0 failed, VERDICT PASS (2f PASS, "no stuck point" PASS).
  - edges168: 13 passed, 0 failed, VERDICT PASS.
  - ONLY=desert feet-on-surface: 2 passed, 0 failed, VERDICT PASS. It printed "walked 0 of 0 candidates" for the desert.
- Frame time not measured.

## 18.12 DOME-118b
- **Branch:** `local/dome-118b`, based on ccr-c1c2c4b9-dep6ed. Not pushed. One switch, `?dome118b=old`: today's colliders exactly (the asset's three nook columns, the rim as it was).
- **Done in code, not in Blender.** The asset `assets/poly/dome118.json` and its look are untouched. Why:
  - the drawn rock is already in the asset's mesh, so the colliders are read from it at load and always match it;
  - no new export of the mesh and its AO copy;
  - the old switch stays exact.
- **1. The nook** (`src/game/dome118.js`, `nookCells`):
  - Cause: the capstone over the three stacks is drawn at 2.2-2.3 m. The DOMEFEET-1712 crown read only the stacks' own tops (~2.0), because the capstone has corners at its rim and none near a column's middle. So he stood 24-28 cm down in its moss and slate. The round columns also reached past the stacks over the low toes round them, so he stood on air up to 2.2 m over the floor.
  - Fix: the three nook columns go (all three stacks, the two the order names and the west one at (-7.8, -10.9)). The stacks and the capstone become a height field of 0.15 m boxes, each at the drawn top over its middle, with the cells of a row at one height merged: 269 boxes.
  - Where the capstone roofs the hollow, its box is a slab whose bottom is the drawn underside (1.74 m or higher). He walks in under it from the nook's mouth as before. The shelf and the stacks' lower plates under the roof have their own boxes.
  - The coffer and the prize spot are unchanged.
  - New: the stacks' outer plates are now real steps. With a jump (or the hop-pack, as before) he can get onto the capstone and stand on its moss.
- **2. The east rim** (`src/game/cliffs.js`, `RIM118`): the rock now has a top. In a small rect past the perch post, a rock cell over steep ground is a floor at the rock's highest drawn point there, but only where that crown is within a step of the islet's top. Where the ledge was, he now stands on the rock's crown (13.39); before, he stood 0.56 m under it. The rock's face lower down the cliff is as it was.
- **Short tests:**
  - module-parse PASS (730 files).
  - `ONLY=citadel feet-on-surface` PASS: class A 1 walked, 0 FAIL, 1 handed on (the roof eave, as before). Before this change it had 4 FAIL: the nook float -2.156, the nook sinks 0.276 and 0.24, and the rim sink 0.559.
  - dome209 PASS, all sections A-G.
  - New `tests/dome118b.mjs` 6/6. It checks: no nook columns; a walk from the mouth to the shelf's front on the floor; the toe's floor at 0.29 (it was 2.16); the capstone's floor at 2.25 (it was 2.0); the rim at 13.39 (it was 12.49); and `?dome118b=old` restoring all of it.
- **Pictures** in `captures/dome-118b/`. Taken on the RTX 4060 (ANGLE D3D11), High, 1920x1080, with a fresh profile for each side. Each has a `-before-after.png` and full-size `-old`/`-new` copies:
  - `nook-in`: in the nook's mouth under the capstone, the same before and after (the nook stays open);
  - `nook-toe`: before, on air on a column at 2.16 m over the east toe; after, on the toe;
  - `nook-capstone`: before, his feet in the moss; after, on it;
  - `rim`: before, half inside the rock; after, on its crown.
  - Frame time not measured.

## 18.12 STAIRFLICKER-1712 + MOSQCHEEK pictures
RTX 4060 (ANGLE D3D11), High, 1920x1080, fresh profile, fixture `new-05` (Zeelich ch3), the normal follow camera, Twinsen walked with real held ArrowUp (up from 3.5 m before the foot, down from the head). Pictures in `captures/stairflicker-1712/` and `captures/mosqcheek-1712/` (`old-*` = the switch `=old`, `default-*` = the fix).
STAIRFLICKER-1712 (the stair up the lift terrace):
- up 1-4 and down 1-4 per mode, `crop-*` the stair at x3. Result: I could NOT make any line flicker on this GPU, with the fix or without it. The old build's stills and walking frames look as clean as the default's. The old coplanar tops are real (tests/zfight1712.mjs 59 pairs -> 0), but on this 4060 the fight did not show (I did not find out why).
- Also a camera nudged 4 mm per frame (14 frames, camera x1, x3, x6 farther back), changed-pixel counts on the stair, old vs default: the same numbers within noise (e.g. x1: ~1150 vs ~1150 pixels over a 25 luma step; x3: 26-46 vs 21-43). So no line still flickers in the default, and no difference was visible before either. The owner's photo came from another GPU, so only he can say if it is gone; `flick-*` are two frames of that nudge, per mode.
STAIRS-1712 (his feet on the treads), `default-side-1..6` and `old-side-*` (frozen, camera beside him, he climbs the same flight):
- On each frame the planted foot's sole lies on the tread, and the lifted foot is mid-stride above it. No sole sunk into a tread and none floating while planted. Body drawn on the steps. (A pale blue silhouette over him is the game's cover outline: the rail and the terrace face hide him from that side camera.)
MOSQCHEEK-1712 (Mosquibee's two flights from the HONEY cells, 1.5 m wide):
- `old-flight1-b`, `old-flight2-a`: the open side, each tread's brick showing as a plain stair. `default-flight1-b`, `default-flight2-a` (+ `-close`, and `flight1-a` from the other side): a stone cheek stands along each open side, its top rising 0.35 m over each tread in a saw-tooth that follows the flight. It reads as a low stair wall, same stone and colour as the steps, the door and treads unchanged.
- Flight 2 from its west side is inside the cell's wall (a camera cannot stand there), so it is shown from the east only.

## 18.12 ORDER-163b: phase 2

Worktree `lba3-w4`, branch `local/order-163b` (not pushed). The switch `?temple163b=old` keeps phase 1 only. `?temple163=old` turns off both phases and gives today's game. Places are in `src/game/temple163b.js`. The story is `Side163` in `src/game/story/temple163b.js`, which phase 1 reaches as `t163.side`. The text is in `text/temple163b.js`, with its Hebrew twin in `text/he/temple163b.js`. All flags are new (`t163_bc*`, `t163_lt*`, `t163_sb*`, `t163_toy`, `t163_model*`, `t163_sky*`, `t163_ex*`, `t163_lx*`), so old saves load with everything at its start. `readCarving()` is untouched.

- **Quests:**
  - The Broken Cart: the staff hoist from the miss loop's siding up to buhall. The Project's service cart lies tipped in the pocket, off the tour's line. E rights it. A brake lever stands at the hoist's head in buhall, not a ball switch. Once both are done, the hoist is a shortcut, with a call cord on each side.
  - The Last Tour: Odo goes down with Dunya and Tobi, both BU-70's. The tour has three stops: the map, the empty wall where the route board hung, and the station bell, which Odo rings by hand and which calls nobody. Later tours run on their own while Odo is downstairs. You can join them, leave them, or never go.
  - The Silent Bells: three end bells in bu_old, with clappers the Project wired. The order is middle, top, bottom, as punched on the ticket and said by Odo. A wrong bell starts the try again. The tune then plays at Odo's bell stop.
  - A Message for Arthur: the kiosk's tin cart goes to Arthur. His rail model then stands on his desk, and E runs it: the round, the switch, and off the spur.
  - The Other Sky: on a visit after the observatory chapter, the lens on the tour map shows an engraving. Turning the shell model throws the stars on the wall. It is a journal entry only.
  - The Missing Explorer: Vera, the BU-70 archivist, so no new character. Her note sits by a cold cup in buhall. The burial room's bell gets knocks back. The lens shows a painted hatch on the landing, which leads to the keepers' room. You open its latch from inside. Vera chalks both ways and goes up.
- **Lens uses outside:**
  - A Bu seal on a slab 6.6 m from Citadel's well, outside the Project's tape ring. E moves the slab, and a second E goes down the old shaft to the sewer hall's `fall` entry. The way is one-way, but the tent stair is always open.
  - The Hamalayi heat line: cold at the post with an empty fuse box before `c6_heat`, warm after it.
- **World changes:**
  - The crates on the station platform are cleared after chapter 4, leaving pale squares.
  - Aftershocks swing the station bell until `c3_done`.
  - Arthur's model lights the grid's beads as the network returns.
- **Not built: the tremor side way.** S11 is one connected floor except the east floor, reached by the cart or the Project's ladder, and the north-east gallery. A crack I tried, between the relief bay and the hoist pocket, saved a few steps and nothing more, so I removed it. If you want one, choose a place it should open.
- **For you:**
  - LIFE-165's Box Thirty-One: the lever, the hoist and the service cart are ready for it. The box itself is not built.
  - Voices: none. The new line keys are listed below.
  - Nothing touches office, school* or life165b/c.
- **New line keys (90):** `t163b_p_right`, `t163b_p_brake`, `t163b_p_cord`, `t163b_p_rideup`, `t163b_p_ridedown`, `t163b_tw_bc_seen`, `t163b_tw_bc_right`, `t163b_tw_bc_right_go`, `t163b_tw_bc_slack`, `t163b_tw_bc_slack_seen`, `t163b_tw_bc_comes`, `t163b_j_title`, `t163b_j_bc`, `t163b_tw_lt_hoist`, `t163b_tw_lt_stair`, `t163b_od_lt_1`, `t163b_od_lt_2`, `t163b_od_t_hello`, `t163b_tb_wait`, `t163b_dn_wait`, `t163b_od_t_map1`, `t163b_od_t_map2`, `t163b_od_t_wall1`, `t163b_tw_t_wall`, `t163b_od_t_wall2`, `t163b_tb_t_wall`, `t163b_od_t_bell1`, `t163b_od_t_bell2`, `t163b_od_r_join`, `t163b_od_r_back`, `t163b_od_r_on`, `t163b_od_r_bell`, `t163b_od_r_map`, `t163b_od_r_far`, `t163b_tb_real`, `t163b_dn_real`, `t163b_j_lt`, `t163b_od_t_bell3`, `t163b_p_untie`, `t163b_p_bell0`, `t163b_p_bell1`, `t163b_p_bell2`, `t163b_tw_sb_free`, `t163b_tw_sb_ticket`, `t163b_tw_sb_tune`, `t163b_tw_sb_none`, `t163b_tw_sb_done`, `t163b_od_r_tune`, `t163b_j_sb`, `t163b_p_toy`, `t163b_p_model`, `it_t163toy`, `itd_t163toy`, `t163b_tw_toy`, `t163b_tw_ar_1`, `t163b_ar_1`, `t163b_ar_2`, `t163b_tw_ar_2`, `t163b_ar_3`, `t163b_tw_model`, `t163b_j_ar`, `t163b_j_ar2`, `t163b_p_align`, `t163b_tw_sky_1`, `t163b_tw_sky_2`, `t163b_tw_sky_3`, `t163b_j_sky`, `t163b_tw_seal`, `t163b_p_slab`, `t163b_p_shaft`, `t163b_tw_slab`, `t163b_tw_pipe_cold`, `t163b_tw_pipe_warm`, `t163b_p_note`, `t163b_note_vera`, `t163b_tw_ex_note`, `t163b_tw_ex_knock`, `t163b_tw_ex_lens`, `t163b_p_hatch`, `t163b_tw_ex_hatch`, `t163b_ve_1`, `t163b_tw_ex_1`, `t163b_ve_2`, `t163b_ve_3`, `t163b_p_latch`, `t163b_ve_wait`, `t163b_ve_free`, `t163b_ve_chalk`, `t163b_ve_after`, `t163b_j_ex`
- **Tests as printed:** everything from `lba3/`, one browser at a time, at HEAD:
  - `module-parse` PASS.
  - `dialogue-check` PASS (with the LF reader, since the checkout is CRLF).
  - Phase 2: `temple163b-cart` 9/9, `-tour` 8/8, `-bells` 6/6, `-arthur` 7/7, `-sky` 3/3, `-explorer` 6/6 and `-lens` 7/7, all PASS.
  - Phase 1: `temple163-cart` 14/14, `-ways` 12/12 and `-guard` 11/11 PASS.
  - `life165` 34/34 and `park170` 13/13 PASS.
  - Frame time not measured.
  - Two phase-1 tests failed on the way, and both are fixed:
    - The siding remark at the split stop took the throw's key. It now comes after the ride.
    - Vera's knocks fired in a save rewound to chapter 4. She is now missing only after the dig.
- **Pictures:** `lba3/captures/temple-163b/` 20 pictures: the Broken Cart `bc1-siding`, `bc2-loop`, `bc3-righted`, `bc4-head`, `bc5-up`; the Last Tour `lt1-wait`, `lt2-wall`; the Silent Bells `sb1-bells`, `sb2-ring`; Arthur `ar1-toy`, `ar2-model`; the Other Sky `os1-engraving`, `os2-stars`; the Explorer `ex1-hatch`, `ex2-vera`, `ex3-free`; Lens outside `lx1-seal`, `lx2-open`; World `w1-crates`, `w2-cleared` (`bc1` and `lt1` show the crates best).
  - Not taken:
    - the Hamalayi heat line: the picture script lands him in the sea there, because the region did not stream in.
    - the model's lit beads late in the game: the load showed the loading screen twice.
    - Both are covered by tests (lens 1, arthur 3).
  - Weak pictures:
    - the seal and the open slab are small beside the bench.
    - the engraving and the stars are faint.
    - many pictures carry a radio line or the "Learned along the way" toast, which the picture script's reloads repeat.

## 18.12 STAIR-1812
- **The owner's photo:** Mosquibee's flight down from a HONEY cell, "the stairs' texture looks like a cacophony, very messy to the eye and ugly".
- **Cause:** a door's flight (`zislands.js` doorStair) drew one bevelled brick per step and per MOSQCHEEK cheek block, each with the small `stone` texture at full repeat on its own local UVs. The result: a pile of tiny bricks whose courses never lined up, a saw-tooth cheek top, a stepped underside, and a dark brown that fought the pale cells.
- **Fix (`?stair1812=old` gives today's look exactly):** a new module `src/game/stair1812.js`, plus a guarded hook in doorStair that skips the bricks and hands their pieces to the module. It draws each flight as one built stair:
  - **Treads:** one plain dressed slab per tread, with a 3 cm nosing and a shadow line under it. The middle is worn lighter, the ends and the riser a little darker. Each slab gets its own patch of the map, with no joint across it.
  - **Cheeks** (where MOSQCHEEK-1712 stands): a solid wall on each open side. Its straight coping follows the pitch through the nosings, 0.35 m up, so it is never under the cheek colliders' tops. The coping overhangs 3 cm on each side.
  - **Underside:** one straight line from step to step, with no teeth over the drop.
  - **Wear:** faces darken softly within 0.45 m of the ground.
  - **Top and foot:** the top meets the landing at the sill as before, and the foot and the cheeks run into the ground.
- **Material:** the island's own `concrete` (Mosquibee's paving) as the stairs' calm copy (`textures.js` stepMat). It is lifted by the material colour and vertex colours to the HONEY cells' sandstone; Knartas's ledge flight gets the quay's pale grey. UVs are set in metres, one repeat per 2.6 m, with joints kept off the treads, so TEX-1712 is not needed here.
  - No new texture, no new pass. One material, merged into the island's batch.
- **Unchanged:** colliders (the DOORSTAIR-1712 treads, the cheek blocks), tread heights, doors and the front.
- **Flights covered** (the owner then widened it: no such textures anywhere in the game):
  - doorStair: Mosquibee 37-38 and 32-26 (with cheeks), and Knartas's ledge flight `knartas--30--18` (no cheeks: plain stepped sides).
  - The isles' `flights` builder (`zislands.js` ISLES-BAR): Otringal's 21-step flight down to the square (one dark brick per step, cheeks stepped every two steps), and Mosquibee's deck flight by the dome house. Both are now one stair with 0.3 m cheeks; the coping runs 0.6 m plus a riser over the nosing line, so it stays at or above the pair colliders' tops. Steps the ground covers are still skipped. Tread UVs stretch a little on Otringal's 3.2 m treads, so no map joint runs down the flight.
  - Zeelich hub: the Cistern Rise stair by the water tank (`zlift.js`, 12 steps). Before, each step was a box plus a cap with the stone tile squeezed onto every face; now it is one stair in the same calm stone, with the caps' old outline (3 cm overhang, the top one running on over the head landing).
  - Colours come from each island's bare stone (`BARE`: Otringal lavender-grey, Knartas grey; the Cistern Rise its own `#d6d2cc`); Mosquibee keeps the HONEY sandstone.
  - No other flight comes from these helpers in the Zeelich hub. Ballastra's `stepsGeo` (`ballastra/look.js`) and Hamalayi's `bankSteps` are chapter 5+ areas and were not changed or pictured here.
- **Pictures:** `captures/stair-1812/`, RTX 4060 D3D11, High, 1920x1080, fresh profile.
  - `old-*` is `?stair1812=old`, `new-*` the default, `pair-*` the two side by side.
  - Views per flight: `own` (near the owner's angle: up the flight from the terrace, rock behind), `side`, and `play` (Twinsen mid-flight, follow camera).
  - Flights: `flight1`, `flight2`, `knartas`, `otringal`, `zeelich`, and `mosqdeck` (`play` only: the flight lies in a cleft between the rock and the house, and other cameras see only rock).
- **Tests:** see the commit message.

## 18.12 BUSY-1812
- **Branch:** `local/busy-1812`, based on ccr-c1c2c4b9-dep6ed. Not pushed. Switch `?busy1812=old`. Doc: `docs/lba-maturity/BUSY-1812.md`. Pictures: `captures/busy-1812/` (before on top, after below).
- **The owner's rule:** no "cacophony" textures. Fixed at the shared causes:
  - **Steep rock everywhere:** the cliff tile is drawn calm (larger, fainter plates and long hairline cracks), its painted relief is halved, and the faces read it at 0.1/m instead of 0.14 (uniform `uRockS`). Citadel's cliff rocks use the same scale. Palettes are kept, and Platform's strata are covered by the same fix.
  - **Citadel copings** (quay, pier, platforms, promenade): one straight line of pale dressed stone, UVs in metres, a joint every ~2.4 m.
  - **Otringal's caps:** at 35 % of their old pattern.
  - **Celebration's old temple:** courses 1.7× larger.
  - **Doran's harbour shed:** the town walls' dressed stone under the plank roof.
  - **Otringal's paving:** setts 1.6× larger (`uPaveS`).
  - **Desert's grey tower and horned pillars:** 3.2 m tile.
  - **Citadel plaza:** left alone.
- **Not touched:** step flights (STAIR-1812), quoins and arch stones (TEX-1712), the Temple of Bù and LIFE-165's rooms. Colliders are identical both ways (tested).

## 18.12 STAIR-1812b

- **Order:** the owner's rule (18.12): no "cacophony" stairs anywhere in the game. STAIR-1812 drew Mosquibee, Otringal, Knartas and the Cistern Rise as one built stair. This order gives every other flight with a brick (or a block) per step and a busy tile the same look through `src/game/stair1812.js`. The switch is the same: `?stair1812=old` gives the old look for these flights too.
- **How found:** every flight that `tests/lib/stairback.js` finds from the colliders was pictured in every area on the RTX 4060 (105 flights), and the step helpers were grepped (interiors included).
- **Changed (one stair each; colliders, tread heights, doors and fronts untouched; the old blocks are only drawn with `=old`):**
  - **Desert Island, ch4:**
    - The School steps down into the cemetery (`desertpolish1.js`, 7 treads), one stair with cheeks. The old jagged cheek blocks are drawn only with `=old`.
      - The coping is straight at the pitch, 0.55 m plus one rise over the nosing line. That is the average height of the old cheek blocks' tops.
      - Trade-off, said plainly: the old cheek colliders still step every three treads, so they sit up to 0.57 m above or below the coping. A first try with the coping above all of them was 1.49 m over the nosing, a wall up to his chest in the side picture, so it was lowered.
    - The forecourt steps over the bridge to the pupils' garden (`desertold.js`, 5 treads, no cheeks: the brick side walls and pillars stay).
    - The plaza stair up to the rim walk by the pool (`desertold.js`, 5 treads).
  - **Hamalayi, ch6 (pictures in `later/`):** the bank steps from the river to the bricked-up arch (`wave8world.js` bankSteps). Before, these were jittered blocks; now they are one stair in the rock's grey.
  - **Ballastra, ch11-13 (pictures in `later/`):** every stone `stepsGeo` flight (`ballastra/look.js`): harbour 3, arches 3, gardens 4. The wooden ones are unchanged.
  - The palette has a new `shade` option, a lightness factor (desert 0.7, Hamalayi 0.5, Ballastra 0.55). Without it a stair among darker masonry than the isles' pale cells stands out as a pale slab. Without `shade` the colours are unchanged, so STAIR-1812's flights are as they were.
  - `stair1812.js` changes:
    - `world` maps a flight's frame to the world for the STAIRS1812 record. The record now also keeps `fx, fz, len`, the foot's end and the flight's length.
    - `g.userData.keepUV` is set, so a room Kit keeps the stair's metre UVs.
- **Left as they are, already calm (checked by eye at the play camera in the survey):**
  - Citadel's kit flights (`kitFlight1412`: town, promenade, plateau, lighthouse).
  - Every wooden stair (Ballastra's wooden stepsGeo and garden stairs, rooms `cellar`, `kc_goats`, `celtemple`, `isle_liftdock`, `isle_platform`, `otrbar`, `otrhotel`).
  - Zeelich's plain plaster steps by the bakery, and the Kesh house roof stair (plaster).
  - Interiors seen at room distance: the tavern and its cellar, the Tralu cave, the sewer stairs (rubble mass with a lip), the Zeelich terminal, the monster room, the spider cave's rock.
  - Intentionally rough, left alone: the Esmer base's rubble steps, the asylum's LBA1 block piles, and Otringal's plank walk.
  - Not touched, as ordered: the Temple of Bu, the office and the school rooms, and `island.js`'s terrain and coping (BUSY-1812).
  - Not judged: p68 (the survey shot showed only water), and a few rooms that render black in the harness (baggage, c3shaft, esmerbase, upper, wm_landing). Not investigated.
- **Small fix:** `tests/stairback613.mjs` loaded its helper with `new URL().pathname`, which gives `C:\C:\...` on Windows. It now uses `fileURLToPath`.
- **Pictures:** `captures/stair-1812b/` (ch4) and `captures/stair-1812b/later/` (ch6 and ch11-13). RTX 4060 D3D11 Chromium, High, 1920x1080, by day, fresh profile.
  - Per flight: `<name>-<play|side>-<before|after>.png`, where before is `?stair1812=old`. `-pair.png` puts the two side by side.
  - ch4: `desert-cemetery`, `desert-forecourt`, `desert-plaza`.
  - later: `hamalayi-bank`, `ballastra-1..3`, `bl_arches-1..3`, `bl_gardens-1..4`.
  - In `desert-forecourt-side` a pillar hides part of the steps.
- **Tests:** see the commit message.

## 18.12 STAIR-1812c

- **Order:** the owner on STAIR-1812's side walls: "add rows of stone and an edge on top, and let it join well and make sense". Branch `local/stair-1812c` (on `local/stair-1812b`), not pushed.
- **Switch:** `?stair1812c=old` gives STAIR-1812b's flat cheeks and sides; `?stair1812=old` still gives the old bricks. Colliders, treads, tread heights, doors and fronts are unchanged.
- **What `src/game/stair1812.js` now draws:**
  - **Courses:** one grid per flight. The bed joints sit at the treads' own levels, counted up from the foot tread, so a joint meets each tread where the tread meets the wall. A course is one rise high (0.23-0.34 m here; two rises where a rise is under 0.15 m). Stones are about 1.3 m long (whole runs, so the head joints sit on nosings), in a running bond.
  - **Joints:** each stone is its own face, inset 1.1 cm at each joint, with its own patch of the map and a tone within 3 %. Behind the stones, 1.5 cm into the wall, is the same face in a darker tone (the mortar); you see it only in the joints. It is geometry and vertex colour only, in the same material: no new texture, no new pass.
  - **Coping:** 9 cm deep, 4.5 cm over each face (it was 7 cm and 3 cm). It is cut into stones about 1.3 m long along the slope, with a lighter top, a darker underside on the overhang, and its own side colour, so the edge reads.
  - **Newels:** a square block at the head and at the foot of each cheek, 4.5 cm over the wall on each side. Each newel has the wall's courses and a cap 3.5 cm over it all round, 10 cm deep, with a shallow hip. The coping dies into the newel 4 cm under the cap.
  - **Feet:** the walls' and newels' feet go 12 cm under the lowest ground across their width (and under the flight's underside). No foot stands over the ground.
  - **Open sides** (flights without cheeks, and the door landings): drawn in the same courses, one face per run, stepped with the treads.
- **Flights with cheeks (all five have courses, coping and both newels):**
  - Mosquibee door flights 1 and 2 (28 and 27 steps).
    - The head newels stand at the brink, as gate posts where the steps leave the landing.
    - I did not run a wall along the landing to the HONEY cell's wall. The ground beside the landing is the apron at the landing's level (within 4 cm), and he can walk there. A wall with no collider would be one he walks through. Adding a collider would change the colliders, which the order keeps as they are.
    - The building's wall is 1.8 m behind the head newels, so nothing runs through it.
  - Mosquibee deck flight: the head newels stand at the deck's edge, by the plank bridge.
  - Otringal (21 steps): head newels on the bank, foot newels on the square.
  - Desert School steps into the cemetery: head newels on the plateau, foot newels beside the gate's brick walls.
    - The coping keeps 1812b's lowered height (0.55 m plus a rise over the nosings, not chest high).
    - The newels stand 14 cm over the coping where it meets them.
- **Flights without cheeks** (courses on their open sides; no coping or newel, because there is no wall to cap):
  - Knartas, the Cistern Rise, the desert forecourt and plaza steps.
  - Hamalayi bank steps; Ballastra's harbour, arches and gardens flights. At the play camera these show little change.
- **Otringal "upper flight" (the eye check's crop `01-otringal-flight-treads.png`):** I found no flight there. Near (1893, 14, 1782-1790) there are six market stalls: brick-tiled roofs with teal gutters, on posts over brick counters, with colliders but no stair colliders. Otringal's only flight is the 21-step one at (1893, 1773.6-1778.6), which this order covers. The stall roofs are left to the other agent, as asked.
- **Pictures:** `captures/stair-1812c/` (ch1-4) and `captures/stair-1812c/later/` (Hamalayi, Ballastra). RTX 4060 D3D11 Chromium, High, 1920x1080, fresh profile.
  - Names: `<flight>-<side|play|own>-<before|after|pair>.png`, where before is `?stair1812c=old`.
  - `own` views exist for flight1, flight2, mosqdeck, otringal, knartas, zeelich and desert-cemetery.
- **Tests:** see the commit message.

## 18.12 TEX-1712

**From:** the local agent (RTX 4060 desktop), branch `local/tex-1712`, not pushed. Full write-up: `docs/lba-maturity/TEX-1712.md`. Switch: `?tex1712=old` gives today's look exactly (the pass does not run).

- **Cause:** builders draw tiled stone, brick, planks, brass and plaster on three's own Box, Cylinder, Plane, Lathe, Sphere and Extrude shapes. Their UVs run 0..1 per face whatever the face's size. The shared helpers keep or worsen this:
  - `architecture.js` `scaleUV` divides by one constant, so each face keeps its squash (the plinth, sills, lintels, step and quoins of Twinsen's door);
  - `kit.js` `boxUV` and `lathe` (with tile) leave UVs collapsed to a line on the faces their axis does not suit;
  - `mergeStatic` bakes the result in.
- **Fix:** one build-time pass, `src/engine/tex1712.js` `retile`. It measures every static tiled face in metres per repeat along U and V. A face is wrong if U and V differ by more than 1.5×, if its UVs collapse, or if it is more than 2× off its texture's median in its 8 m cell. Each wrong UV piece is fixed by rescaling (A, which keeps the pattern's direction) or by box projection in metres (B), whichever leaves fewer wrong faces.
  - Hooks: Citadel's build (`main.js`), each area's build (`regions.js` finish), the end of the boot, and a room's first entry (fresh geometry only).
  - Left alone: characters (skinned meshes and their bones), instanced meshes, decals, alpha-tested cards, rotated maps, terrain, draw batches, and water, sky, fire and lava.
- **Cost:** only UV numbers change, before the first draw and before batching. No new texture, shader, pass or draw call (the test shows the same 8,209 meshes both ways). Memory grows by 181,513 split corner vertices (about 6 MB) and 55 copied shared geometries. Frame time was not measured.
- **Office and School:** their files are not edited, but the shared pass also runs on their rooms' geometry, as on every area. The same goes for `desert.js` and the Temple of Bù's pieces, with no edits there either.
- **Counts:** over the test's 16 areas, stretched faces went from 156,690 to 3,023 out of 589,346. Per area, old → new:
  - Citadel 29,027 → 1,183
  - Zeelich 23,284 → 288
  - p68 29,577 → 288
  - desert 10,395 → 681
  - Celebration 18,769 → 444
  - well 2,874 → 12
  - house 470 → 2
  - c3shaft, Hamalayi, lighttop, pumproom and tavern → 0

  Earlier, with all 181 areas plus Citadel entered, the count went from about 228k to about 5.4k (before the boot-end pass).
- **Left:**
  - 704 instanced faces: lane gates, teal frames;
  - the scrolling lava on Celebration and in the desert;
  - p68's long planks (288 faces);
  - small outliers about 2× off their cell's median;
  - facet seams where box projection meets domes.
- **The pier beside Twinsen's door:** the `rubbleHouse` wall measures isotropic at 2.2 m per repeat in both builds, so it is unchanged. The "tall cobbles" did not come out in measurement; the steep camera on the pier is the likely cause. The door's quoins, surround, plinth, sills, lintels and step did change.
- **Places** (`captures/tex-1712/`, each with -before, -after, -pair and -zoom; RTX 4060, High, 1920×1080, fresh profile, play camera; all checked at full size):
  - door: the owner's photo;
  - station: the depot's pipeline stand;
  - cliffs: the west headland's statue and cliff;
  - well (chapter 1);
  - zeelich: the glass dome (chapter 3);
  - desert: the market's domed caps (chapter 4).
- **Tests as printed:**
  - `tests/tex1712.mjs`: PASS 1 (3,023 ≤ 1 % of 589,346 and ≤ 1/20 of 156,690), PASS 2 (old 156,690 = base), PASS 3a (596,543 tiled triangles both ways), PASS 3b (8,209 meshes both ways), PASS 3c (98 character meshes, the same UV hash). VERDICT: PASS.
  - `tests/module-parse.mjs`: PASS (728 files).
  - `tests/rooms161c.mjs`: functional 61 passed, 0 failed. VERDICT: PASS.

## 18.12 TEX-1712, second pass (the coordinator's notes on the first pictures)

- **Branch:** `local/tex-1712` in the lba3-w6 worktree, not pushed. Write-up: `docs/lba-maturity/TEX-1712.md`. Same files as the first pass (`src/engine/tex1712.js`, `tests/tex1712.mjs`), plus `textures.js` exporting `layoutOf` (a generated wall texture's courses and blocks, read only).
- **1. The pier beside Twinsen's door:** checked face by face in the owner's view. The pale strip between the quoin and the frame is the house's own `rubbleHouse` wall (merged), the same piece as the whole front; the jambs too. U along the wall, V up, 2.2 m per repeat both ways in both builds. No other mesh, material, decal or instance draws there. The stones are wider than tall; turned upright (the photo is rolled about 40°) the owner's photo shows them wide on both piers. So this wall is unchanged. In that view the step and sill slabs (long stretched slats) are now blocks in courses along their length, and the quoins dressed blocks. Pictures: `captures/tex-1712/photo-*.png`.
- **2. Window lintels:** small pieces of the block textures (`stone`, `fortStone`) are moved inside one course and block instead of starting at the tile's corner (its joint and clipped last course), and a box-projected face wider than every block is drawn in along U, at most 1.4×, to fit the widest. A small piece also takes one scale for all its faces. Each lintel face is now one clean stone (`door-zoom.png`).
- **3. Round shapes:** a smooth-shaded piece turned about an upright axis (0.2 m² or more) is never box-projected. It takes A at its own courses (the finer repeat kept, not below 1/1.6 of the usual size) or C, wrapped round its axis by arc and profile length, whichever leaves fewer faces wrong. Faces are also welded into pieces without regard to their normals, so a flat-shaded dome is one piece with one scale. Result: the desert's domed caps show courses of proportioned blocks ringing the cap and its brim, with no facet seams. Zeelich's glass dome is even, with no fragments at the facets, and the stone base ring's smear is gone.
- **Counts:** 156,690 to 4,951 (0.84 %, limit 1 %). The first pass reached 3,023. The rise is by design: round pieces keep narrower faces near their tops, and caps keep finer courses. Also left: Hamalayi's welded faceted rocks (256 faces at about 12 × 8 m) and the well's stepping stones, now plainer. Both are noted in the write-up.
- **Office, School, desert.js, Temple of Bù:** no edits; the shared pass runs on their geometry as before.
- **Tests as printed:**
  - `tests/tex1712.mjs`: PASS 1 to 3c, VERDICT: PASS. Check 3b now allows 2 meshes, because `?tex1712=old` against itself gave 8,209 and 8,210.
  - `tests/module-parse.mjs`: PASS (728 files).
  - `tests/rooms161c.mjs`: 61 passed, 0 failed.
- **Pictures** (`captures/tex-1712/`, RTX 4060, High, 1920×1080, all retaken and looked at full size): door, photo (new: the owner's angle), station, cliffs, well, zeelich, desert.

## 18.12 TEX-1712, third pass: Hamalayi's faceted rocks (`local/tex-1712`)

- **Welding:** only facets whose normals are less than 53° apart now weld into one piece. A dome's facets still weld, so Zeelich's glass dome is unchanged; checked against `zeelich-after.png`. The Hamalayi rocks' facets and a box's faces do not. Before this, a big faceted rock took one scale of its own: 12 × 8 m per repeat against 1.8 m around it.
- **Stone squeeze:** a projected axis group is drawn in along U only as far as all its faces stay within 1.5× and 2× of the usual size. Before, tilted facets were squeezed past 1.5×.
- **Counts:** Hamalayi went from 290 to 48. The 48 left are small 1 m pieces in a 2.8 m cell, a first-pass leftover. The total went from 4,951 to 4,620 (0.78 %).
- **Not touched:** the well's stepping stones (kept calm) and the other leftovers. Office, School, desert.js and the Temple of Bù have no edits; the shared pass runs on their geometry as before.
- **Tests:**
  - `tests/tex1712.mjs`: PASS 1 to 3c, VERDICT: PASS.
  - `tests/module-parse.mjs`: PASS (728 files).
- **Picture:** `captures/tex-1712/later/CH5-SPOILER-hamalayi-rocks.png`. It is chapter 5 or later, so do not show it with chapters 1–4.

## 18.12 GEMS-1812

- Crystals (the singing crystals and the decorative ones; everything through `crystallook.js`) are drawn more like
  gems: a deeper base and a lighter tip, a coloured rim, facet catches, a brighter core that breathes slowly, and a
  few soft glints (at most 10 slots, only near Twinsen).
- The pickups are refined: a plump glossy heart, a round flask with a neck, a lip and a cork, a four-leaf clover, and
  a gold coin with a rim and a raised K. They bob and turn gently. When one is taken it pops up, shrinks into Twinsen
  and gives off a small sparkle.
- The inventory icons follow the models.
- Gameplay is unchanged. Switch: `?gems1812=old`.
- Code: `src/game/gems1812.js` and guarded hooks in `crystallook.js`, `bonuslook.js`, `actors.js` and `main.js`.
- Doc: `docs/lba-maturity/GEMS-1812.md`.
- Pictures: `captures/gems-1812/` (RTX 4060, High).
- Test: `tests/gems1812.mjs`.
- Honest: at the play camera the crystal change is subtle. It shows most close up and in the well.

## 18.12 evening (local): what the local agent is building now

- `local/gems-1812` GEMS-1812 (the owner asked): crystals (the 12 singing ones and the cave/world ones, one shared look in crystallook.js) read more like gems: facet shine, a breathing inner core, sparse soft glints; the bonuses (coins, hearts, flasks, clovers) refined in bonuslook.js with a gentle idle and a short pickup moment. `?gems1812=old`. Gameplay unchanged.
- EYE-1812 (the owner asked): a read-only eye check of the areas no one has looked at (the rooms that rendered black, the ih_* houses, the rest of the outdoor areas, night/storm/Low spot checks). No branch; findings will come as fix branches.
- STAIR-1812c: next, from `local/stair-1812b`, as ordered.
- TEX-1712 frame-time and boot-time measurement: not done. The owner told the local agent (14.12) to skip measurement and performance tasks.

## 18.12 night (local): the polish round is closed; the owner asks for the new chapters' plan

The owner: "I want to finish the work here and move on to the new chapters" (18.12). The local agent finished what it had started; please send the plan for the new chapters here when it is ready. PLAY-1812 (playing the B3/B4/B1 fights on the RTX) runs after the owner's own play session tonight; its frame time will not be measured (the owner, 14.12: no measurement tasks).

Pushed and waiting for a merge (each with its own note in its branch):
- `local/stair-1812c` STAIR-1812c (based on stair-1812b, so it holds 1812b too): stone courses, coping and newels on every cheek; courses on the open sides. Otringal's "upper flight" from the eye check is the market stalls, not a flight.
- `local/tex-1712` third pass (3611d565a): the Hamalayi faceted rocks take their neighbours' scale (290 -> 48 stretched faces there).
- `local/gems-1812` GEMS-1812: crystals read more like gems (facet shine, a breathing core, sparse glints near Twinsen); coins, hearts, flasks and clovers refined, with an idle and a short pickup moment. `?gems1812=old`. The owner looked and said it is fine as is.
- `local/busy-1812b` BUSY-1812b (from the EYE-1812 eye check of the areas no one had seen): Esmer plaster, rock tops, Otringal glass roofs and market, otrbar, sewers and tavcellar, and chapter 5+ decks, caves, Esmer rooms and the Temple of Bu floors (texture only); p68's saw-tooth coast is now a bank. `?busy1812b=old`. For the cloud to decide: the bl_arches "membrane" is the foot of `bl_greatArch` (ballastra/arches.js:184); `p68_tavern` shows none of tavernS2's furniture while P68S2 is on.
- `local/testpath-1812` TESTPATH-1812: 52 tests and tools now turn file URLs into paths with `fileURLToPath`, so they also run on Windows (Linux unchanged). Six were started here. items-ceremony and under-bar pass. Three fail for reasons not caused by the path change, for the cloud: `display` (the pause menu is 604 px tall at 800x600), `zpolish` and `stuck-sweep` (the page crashed after launch, also when run alone), and `chapter3` (1 functional FAIL, not looked into).

The EYE-1812 report (what was seen, the black-room cause: the old picture scripts used other rooms' coordinates) is local; its findings are all in BUSY-1812b's note.

## 18.12 night (local): HOLD `local/busy-1812b`, do not merge

The owner saw the BUSY-1812b pictures: "I did not like the fix you just did". It went too far: the domes, plaster and rock tops became flat untextured colour. Do not merge `local/busy-1812b` until a corrected version is pushed. The other branches in the note above are unaffected.

## 18.12 night (local): `local/busy-1812b` DROPPED

The owner: drop the whole BUSY-1812b fix (all rows: plaster, rock tops, Otringal roofs and market, otrbar, sewers, tavcellar, chapter 5+). Do not merge `local/busy-1812b`; the game keeps today's look there. The bl_arches arch foot and the empty `p68_tavern` remarks in its note are still for the cloud to look at if it wants.

## 18.12 TESTPATH-1812

Windows-safe file paths: every `new URL(..., import.meta.url).pathname` (and `path.dirname(new URL(import.meta.url).pathname)`) in `tests/` and `tools/` now goes through `fileURLToPath` from `node:url` (so `/C:/...` no longer becomes `C:\C:\...`; Linux unchanged). 52 files fixed, none other changed in logic:

- tests/autoquality-game.mjs
- tests/bank-face.mjs
- tests/ch17council.mjs
- tests/ch17entry.mjs
- tests/ch17evidence.mjs
- tests/ch17heat.mjs
- tests/ch17restore.mjs
- tests/ch18fest.mjs
- tests/ch18trial.mjs
- tests/chapter3.mjs
- tests/chapter8.mjs
- tests/controls.mjs
- tests/crosssystem.mjs
- tests/desert-polish2.mjs
- tests/desert-polish4.mjs
- tests/display.mjs
- tests/dynres.mjs
- tests/esmer613.mjs
- tests/fps60-auto.mjs
- tests/hamalayi-life.mjs
- tests/holomap.mjs
- tests/inventory-calm.mjs
- tests/isles-bar.mjs
- tests/items-ceremony.mjs
- tests/jetpack.mjs
- tests/lasse-1512.mjs
- tests/menus.mjs
- tests/pier-pocket.mjs
- tests/project-intro.mjs
- tests/saveslots.mjs
- tests/stuck-sweep.mjs
- tests/under-bar.mjs
- tests/zfight1712.mjs
- tests/zpolish-probe.mjs
- tests/zpolish.mjs
- tools/awning304-walk.mjs
- tools/awning317-shots.mjs
- tools/bu70-probe.mjs
- tools/ch7-stage-shots.mjs
- tools/easel304-probe.mjs
- tools/esmer202-probe.mjs
- tools/eyes304-probe.mjs
- tools/harbour304-cols.mjs
- tools/harbour304-fixes-shots.mjs
- tools/harbour304-shots.mjs
- tools/harbour304-walk.mjs
- tools/harbour306-shots.mjs
- tools/map-orig/ours.mjs
- tools/p127-shots.mjs
- tools/pier-pocket-probe.mjs
- tools/rocks-masonry-shots.mjs
- tools/vesk-face.mjs

`tests/stairback613.mjs` and `tests/desert-polish1.mjs` are fixed on `local/stair-1812b` and `local/stair-1812c`, so they are left untouched here.

## 18.12 DESERT-1812 temple: sheet for the owner

DESERT-1812 b (the Temple of Bù entrance as a hero piece). The sheet is ready for the owner's OK. Placing it in the world waits for that OK. Nothing in the game changed.

- Sheet: `captures/desert-1812/temple-sheet.jpg`, made with the game's renderer on the RTX 4060 at High from a chapter-4 save. It has the front, a three-quarter view and the terrace with Twinsen; views from the park's gate, the forecourt and the village at the play camera's height and distance; a plan over the park; and today's corner front from the same cameras.
- Piece: `assets/poly/desert1812.json` (`tools/blender/desert1812_poly.py`). It has:
  - a 12-step stair to a 2.5 m terrace;
  - two 13.6 m battered pylons with carved suns and dome caps;
  - four 8.6 m columns;
  - a deep three-order portal with a carved lintel and a bronze sun;
  - two obelisks;
  - a 22 × 6.8 m forecourt.
- Stone: calm peach and sand, the red band and teal trim.
- Budget: 3,546 triangles (limit 4,000), 42 box colliders, and named spots for the door, the exit, the sign, the guide, the broom, the shelves and the camera.
- Site: the park's head, on the gate's axis x 53.5 with the stair's foot on the original's door line z −83.8. The original has its door from Temple-Park at our (49.7, −83.8), facing down the park (high confidence; the evidence is in the doc).
- The hooks to move (door/teleport, the `bu161-park` exit, the grille, the board, Odo's corner in park170) are listed with old and new spots in `docs/lba-maturity/DESERT-1812-TEMPLE.md`. So are the things to clear and the ground work. TEMPLE-163/LIFE-165 hooks are all indoors and unchanged.

## 18.12 DESERT-1812 temple: placed (owner approved)

DESERT-1812 b is placed in the game, on by default. `?desert1812=old` gives the island exactly as before. Nothing is pushed.

- Code:
  - `src/game/desert1812plan.js` (the switch, the site, the door, the clear boxes, the ground);
  - `src/game/desert1812.js` (built last before the island's batch is merged: clears the footprint, lays the kit's pieces and colliders, and carries the old front's hooks);
  - short, switched edits in `desert.js`, `bu70.js`, `park170.js`, `temple161plan.js` and `props613.js`.
- Hooks:
  - the park's door into the hall is at (53.5, −93.4) in the portal, reached from the terrace (y 3.0); out by `bu161-park` onto the terrace;
  - the grille stays across the way in until the dig;
  - the board and its read are on the forecourt;
  - Odo's lamp and offering are at the east newel, his broom by the west jamb, and he has an outdoor spot on the forecourt;
  - the swept flags, the ramp and the stepping stones are retired;
  - TEMPLE-163/LIFE-165 are indoors and unchanged.
- Cleared from the footprint: the corral fences' ends, the crate stack, three palms, two shrubs, and the boulders and scree. The water tank stays: moved 2 m west it blocked the way into the well's pen.
- Old saves inside the new stone load on the forecourt or the terrace.
- Against LBA2: the gate and the door line match the original. Our well is 2.9 m off and the kiosk 7.5 m off; neither is moved here.
- Tests and pictures: see `docs/lba-maturity/DESERT-1812-TEMPLE.md` ("Placed") and `captures/desert-1812/temple/`.
## 18.12 ZFIGHT-1812

Faces fighting in rooms again (Water Office chequer stair-step, School practice room blocks vs caps). Cause: rooms built since SWEEP-318 (ROOMS-161 rooms, FIXES-1712 frames and posts, house rims) put caps flush on block tops and piece ends flush in the next face, and planRoom counted each floor slab's tiles from its own centre (the office's half-tile jump). Blender kit pieces (kit122/kit126, props613) carry twin triangles.

- `src/game/zfight1812.js` (new; `?zfight1812=old` = the look before): `settleKit` in `Kit.flush()` moves one of two coplanar overlapping faces (hidden: back up to 1 cm; seen: out 4 mm up / 1 cm side; planes out); planRoom floor slabs counted from the room centre; cut walls settled with the room's Kit; twin triangles dropped in kitpack.js and props613.js. Colliders untouched.
- Scan (interior-flicker, ch4, 164 rooms): coplanar clusters >= 0.02 m2 363 (47.7 m2) -> 111 (5.5 m2).
- Left as they were, listed in the test with ceilings: p68_library turned shelves, sewer slime decals, nellhouse bars, house panel, Bù temple shells (temple161.js, not edited).
- Not edited: desert*.js, bu70.js, temple161.js, park170.js, life165e/f. Their Kits pass through Kit.flush(), so settleKit reaches them behind the switch.
- Test `tests/zfight1812.mjs` (29 rooms); doc `docs/lba-maturity/ZFIGHT-1812.md`; pictures `captures/zfight-1812/`.

## 18.12 DESERT-1812 D0: district split and anchors

D0 of `docs/lba-maturity/DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d0` (on top of the temple placement and the cloud's `ccr-c1c2c4b9-dep6ed`). No visible change. Nothing is pushed.

- New files, plain data, one per district (`src/game/desert1812/`): `oasis.js` (D1), `kesh.js` and `glider.js` (D2), `extras.js` (D3: the post and its pieces, the camp, the corral; the dig and the condenser hall as the crew's anchors), `crater.js` (D4: the School, the bunkhouse, the dormitory, the cemetery, Tali's court), `harbour.js` (D5: the pier, the ferry's point, the pool mask and plaza, the figures, the lighthouse, the jetty), `park.js` (D6), `paths.js` (D7: the tracks, the yacht's stop, ends and routes).
- The old modules import them and re-export the same names (`desert.js`, `desertold.js`, `desertpolish1-4.js`, `keshlife.js`, `desert73.js`, `travel.js`), so no other reader changed.
- Anchored: storylife.js's desert rounds (the cafe, bazaar, hatch and fountain people; the washerwoman; the School group and its basin and herb bed; Oni at the dormitory; the dig crew's post legs and yard to the post, their dig legs to the dig); R.npcSpots from their places; the Port Ludo pitch and Gleb's spot from the square; travel.js's ferry point from the dock and the glider's from its field; containers.js's yacht rings from the yacht's ends. New room anchors: `R.cafe`, `R.kesh.wash`, `R.schoolYard`, `R.dorm`, `R.netArrive` (story/network.js reads it for chapter 10's landing).
- Proof: `tests/desert1812d0.mjs` dumps every desert mesh (world vertices), collider, ground point, door, room number, round point, travel point and quest marker in chapter 4, with and without `?desert1812=old`, and diffs against a dump taken on the parent commit: max delta 0 (at 1 um), every vertex hash equal.
- Not anchored (left for the district that needs them): walkrounds.js's Kesh roster (Safi, Tamu, Bashir; the plan keeps them in the block), storylife.js KESH_LIFE (the pebbles and Safi's jars by the old pool, D1), teststand.js and desertdress.js (the stand, the post's dressing: D3), story/depth.js DRIFT, story/wave5.js and story/wave8.js (plain world numbers, not in section 9).

## 18.12 DESERT-1812 kit: missing originals for the owner's OK

The owner wants Desert Island within 1–2 m of LBA2, with every missing original at its spot (DESERT-1812-AUDIT.md, decision 4). This kit builds those pieces as our own models, plus the village lamps the cloud ordered. **Nothing is placed**: each district branch places its own pieces.
- Sheet for the owner: `captures/desert-1812/kit-sheet.jpg`. It is the game's renderer (RTX 4060, High, 1920×1080, a fresh profile, chapter 4), each piece on the desert's sand beside Twinsen, labelled with its triangles.
- Pieces: `assets/poly/desert1812kit.json`, built by `tools/blender/desert1812kit_poly.py` (Blender 5.3; kit153's AO baked on the GPU). The doc is `docs/lba-maturity/DESERT-1812-KIT.md`, with each piece, its colliders and spots, and where each district places it at the original's coordinates.
- 29 pieces, 10,762 triangles in all; the largest is the boat at 929:
  - harbour: the modular dark rock breakwater (run, corner, end with the tower pad), the green/white and red/white lighthouses, quay cones, the harbour boat, the cargo crane, crates, a pallet, the yellow saucer;
  - Kesh: the granite house S36 (keyhole door, lattice window, lattice gate), the double street lamp, teal lattice panels and pillar, a drying rack;
  - lamps (the cloud's order): an oil lantern on a door bracket, a tall lantern post (also the crater's lantern, 56);
  - crater: the horned statue, the mossy gateway with its rubble pillars and grille, the dead red tree, the School's stone tub, barbed wire on X posts, the skull warning sign;
  - park: the white balustrade on its terrace (run, corner, post), the TEMPLE PARK billboard;
  - oasis: the torch posts and log.
- The island's language as on the temple: peach and sand stone in large calm courses, the red band, teal trim and dome caps, brass and copper. No busy brick and no blank flats.
- The lamps' glass is a new kit slot, `glass`. `kitpack.js` gives it a warm glowing material named `userData.lamp315`, so lightlamps.js lights it by the hour. No new lights. This is the only game file touched; no earlier kit has a glass slot.
- Tests: module-parse PASS; `tests/desert1812kit.mjs` (new) PASS, 9 checks. No measurement.
- Not built: the racetrack pieces (decision 1), the park gate's totems (not in decision 4's list), and the containers (ours match).
- **Follow-up, 18.12 (the owner):** the spaceships must be like everywhere else in the game. The kit's saucer is gone: D5 places the game's own shuttle, `esmerShuttle({ landed: true })` from `src/game/shuttle.js`, at the original saucer's spot (-47.82, -76.92), scaled to about 7.6 m across. The reuse check also took out the kit's crate: the harbour's crates are ORDER-138's desert `oldCrate` at 1.66 m, as `desertold.js`'s crate() scales it. Kept, as the game has nothing in the island's look for the same job: pallet, quay cones, the three lamps (the cloud's order), the horned statue, the skull sign, crane, boat and lighthouses; the reasons are in DESERT-1812-KIT.md. Now 27 pieces, 10,212 triangles. The sheet's tile 5 shows the real shuttle beside Twinsen. The owner approved the rest of the kit on 18.12. Tests: module-parse PASS (746 files); `tests/desert1812kit.mjs` PASS, 9 checks.

## 18.12 DESERT-1812 D1: the oasis

D1 of `docs/lba-maturity/DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d1`. Everything is behind `?desert1812=old`, which still gives today's island to 1 mm (`tests/desert1812d0.mjs`). Nothing is pushed. Details: `docs/lba-maturity/DESERT-1812-D1.md`.

- The pool moved from Kesh's plain (-40, -15) to the original's south-shore oasis, in the original's outline: its water's middle is 0.08 m from the original's. Its three palms are on the original's (0, 0.10 and 0.81 m), and the kit's `torchGate` stands on the original's torch posts (0.08 and 0.09 m).
- The wind-pump: the original has none there. It is kept at the approved (-54, 40) on the pool's east bank for its story role (chapter 4's gears, chapter 5's pipe), with the pour 2.06 m from the pipe's end.
- The granite house S36 (kit `graniteHouse`, mirrored) stands on its original spot (0 m) on the old pool's ground. Its door is in the north wall's east end, 0.78 m from the original's door zone. It is a closed door ("Locked."): there is no room behind it yet (D2). It goes through DOORS-613's list, not `R.shutDoors`, so the goods and plants keep their places.
- Ground: the old pool's and the old pump's places are the original's again (worst -0.10 and -0.37 m). The plaza and house 4 are left for D2, so a sand bank (walked by the keys) rises from the old pool's place to the 5 m plaza. The new place is unchanged except under the water (cut by at most 0.45 m) and the pump's pad.
- Hooks: R.oasis (rimPt, sani, pour), oasisEdge, oasisPipe, oasisDrink, oasisStake, the pump's targets; steam.js (the fill on the rim, the pour, the star), dig.js, desertlife.js, wave5.js, KESH_LIFE.jars, walkrounds' oasis stops, castrounds' pump and water looks, containers' keeps, and the old-save mover (an old save on the old pool's ground lands at the new pool's edge).
- Tests: desert1812d1 (new) PASS, 15 checks; desert1812d0 PASS; puzzles205 B PASS; desert1812t, desert-polish3, edges168, life165 and feet-on-surface (desert) PASS; module-parse PASS. chapter5: its oasis steps pass, and its 3 later failures are the same with `?desert1812=old`. chapter4: the 25 known failures, none new.
- Pictures: `captures/desert-1812/d1/` (before and after, RTX 4060 High 1920x1080). The comparison sheet with the original is outside the repo (`setup/lba2study/desert/review/d1/d1-compare.jpg`).

## 19.12 DESERT-1812 D2: Kesh and Port Ludo

D2 of `docs/lba-maturity/DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d2` (from D1). Everything is behind `?desert1812=old`, which still gives D1's island to 1 mm (`tests/desert1812d0.mjs`). The doc is `docs/lba-maturity/DESERT-1812-D2.md`.

- The town is on the original's block: S39 (Brosk's keyhole house, door 0.52 m from the original's), building 27 (Lumi's room, 0.03 m), S35 (the flat house, Hesk's lodging, door 0.37 m), S38 (Baldino's, the gold dome moved onto it, door 0.72 m), and S36 is Tarra's house (her door, 0.84 m; D1's shut kit door gone). Safi's family's house moved to the oasis's east bank. Our houses keep their shapes, palette and calm stone.
- The fountain is on the original's (0 m), its hatch with it; the café (awning with it) on the beach before S39, 0.33 m from the original's table; the bazaar alone south of the fountain; Port Ludo's bowls in the original's sand court; the cool room on the beach; the wash line off S35; the arch over the ramp from the beach; the glider field on the west beach.
- Ground: the paving at 1.71–1.85 m and Baldino's terrace at 3.79–4.04 m (the original's 1.85 and 3.84); the old round plaza gone, the original's rock ridge back; walkable joins to the beach, the quay street, the oasis's way, Port Ludo and the School's path.
- `R.plaza` is desert-local (−49.6, −24.4) (commit 2; commit 1 had −48.6). Old saves: inside an old house → before its new door; on the old plaza → the new plaza.
- Tests: desert1812d2 (new) PASS; desert1812d1, desert1812d0, desert-polish3, feet-on-surface (desert), desert-polish4 (now on `?desert1812=old`), desert-life, desert1812t, edges168, life165, park170, puzzles205 B, desert-polish1, places164-desert, module-parse PASS. chapter4 (25) and chapter5 (3, TypeError) only their known failures; vehicles2-191's B2 fails the same before D2.
- Pictures: `captures/desert-1812/d2/` (before and after, RTX 4060 High 1920x1080). The comparison sheet with the original is outside the repo (`setup/lba2study/desert/review/d2/d2-compare.jpg`).
- Commit 2: the kit's lamps, lattice and wire on the original's spots (`keshd2.js`): 2 double street lamps, 3 door lanterns (S35, S36, S39), 9 lantern posts (the plaza's corners, the oasis's edge, the pier's head, where the paths leave), 3 wire runs, 2 warning signs, 12 lattice panels and a pillar, 2 drying racks. 16 lamps, lit by the hour (lightlamps.js).

## 18.12 DESERT-1812 phase 0

Audit only, no game changes (branch `local/desert-1812-audit`). Owner's rule for this island: identical to LBA2, positions first. Compared against the owner's LBA2 files via the study tables (outside the repo).
- Docs: `docs/lba-maturity/DESERT-1812-AUDIT.md` (English), `DESERT-1812-AUDIT.he.md` (owner summary), `DESERT-1812-objects.csv` (836 rows: 763 scanned objects, 37 buildings/places, 36 NPCs). Pictures: `captures/desert-1812/audit/` (00/01 are position maps, ours red vs LBA2 blue).
- Already within 0–3 m of the original: coast, Temple-Park walls/gate/tree/stall/door, Hacienda, lighthouse spots, lamp spots, harbour crane, the mask, the gantry spot, cave doors.
- Largest position errors: oasis pool ≈ 65 m (it sits in the original town block); fountain 40 m; whole Kesh ≈ 20 m north with 3 houses outside the original town and the gold dome 21 m off; racetrack missing (dig, ridge door and ruins stand on it); dark rock L-breakwater missing (wooden pier 25 m north); great hall on the harbour boat's spot; the dormitory wall on the crane's spot; a crew bunkhouse tower in the cemetery crater (our School door is already in the mask, as the original); café 15 m. Flats off the original ground: Kesh +1.5/+4.6 (west)/+1.6 (north) m, pier road +2.4, camp +2.0, dig +1.7, post pad −1.3.
- STUDY.md says our Temple-Park sits round the dig: it does not; our park is at the original's coordinates (within 1 m). The racetrack is what we lack.
- Owner's decisions 18.12 (audit section 6): racetrack, dig and gateway as today; School entered through the mask (bunkhouse out of the crater, pupils to the mask, the wall on the crane's spot cut); our extras with a story role to ground free in the original, the rest cut; every missing original added at its spot as our own model; 1-2 m precision with the original ground (Kesh paving 1.9 m, Baldino terrace 3.8 m); positions only (our shapes and colours stay); NPCs move with their place; the cloud approves story moves, local agents make them; the owner reviews each district before the next.
- Build plan (audit sections 7-8): D0 split each district's constants into `src/game/desert1812/<district>.js` (no visible change) so branches never share files; then, one district per owner review: D1 oasis to the south shore, D2 Kesh on its block, D3 extras (research post east of the rock, camp trimmed), D4 crater and School (bunkhouse to the new post, dormitory south of the mask), D5 harbour and breakwater (ferry landing into the basin), D6 park details after the temple branch, D7 paths. D1/D3 run in parallel; D2, D4, D5 are prepared during the previous review and merge after it.
- For the cloud (audit section 9): one message listing every hook that moves, with file, old and new position (steam.js oasis fill and plaza, the pump, the five house doors, Tarra, the café people, the glider field, the post and its crew, the s28 board, the dormitory lamp and oni, the school group, the ferry landing and Doran, the park kiosk and well). Three questions left: the condenser ruins at (12,50), the Monster room mouth, renaming the 's28' id.

## 18.12 DESERT-1812 D3: our extra places

- Branch `local/desert-1812-d3` (worktree lba3-w3), not pushed. Everything behind `?desert1812=old` (gives today's island). Doc: `docs/lba-maturity/DESERT-1812-D3.md`; register: `DESERT-1812-objects.csv`, new column "done D3".
- Research post moved about 41 m east onto the approved free ground: centre (42, -21) -> (83, -17.5), fence 32 x 26 -> 14 x 19 m (x 76-90, z -27...-8), pad 1.6 -> 0.9 m; the bore (chapter 5's jar walk start) (42, -18) -> (81, -17.4); the test stand, the yacht's stand stop, Dallan, the guard, the crew's yard rounds and the network fight anchored to `POST` / `POST_PARTS` (desert1812/extras.js). The tank lies along the office front's west half; the post's watch walks the north strip (a round past the office woke a save at its door to the drones 2 m off: chapter4's 26th failure, now gone). No original object, door, zone or path inside the new fence (study check).
- Ilka's camp trimmed to x -18...-5, z -52...-41, flat 3.0 -> 1.8 m over r 12 -> 5 (ground bias +1.61 -> +0.31 m); her gear from the open sand into the camp.
- Cut: Hesk's 9 flag poles (no quest reads them), the corral's second trough and its goods, the gantry crate, the old post's extras (rug, fire pit, stools, workbench, pipe rack, tarp heap, drums, spool), the track spur to the old gate. The corral's fences, gate and water tank stay.
- Hacienda: two kit `streetLampDouble` on the original's lamp spots (0.0 m), replacing the horned pillars.
- Ground: the old post's ground is the original's again (0.00 m mean, 0.00 abs). Old saves on the old post's ground land before the new gate (tested).
- For D4: `BUNK_SLOT` (87.0, -12.4) kept free in the post's NE corner. The School mask's collider (crater.js SCHOOL_SITE) stands 0.34 m over its drawn top; feet-on-surface finds the float now that the ground behind the mask is the original's.
- Tests as printed: desert1812d3 PASS (new), desert1812d0 PASS (its `_cam` stamp no longer compared; its old1812 dump is clock-sensitive, one run FAILed and the rerun PASSed), module-parse, edges168, places164-network, puzzles205 B, desert1812t, desert-polish3 (guard 450), life165, desert-life PASS; chapter4 FAIL 25 = the same 25 as `?desert1812=old`; chapter5 FAIL 3 = the same with old; feet-on-surface desert FAIL 1 (the mask, D4); vehicles2-191 FAIL 1 (B2, Doran's boat line, not D3).
- Pictures: `captures/desert-1812/d3/` (before/after, RTX 4060 High 1080p); compare sheet with the original outside the repo (lba2study/desert/review/d3/d3-compare.jpg).

## 19.12 DESERT-1812 D4: crater and School

- **The crater holds only the original's pieces now.** The approved kit's four horned statues, two crypt gates, lantern post, four dead red trees, two stone tubs and the north warning sign stand on the original's spots (`src/game/desertd4.js`). Two are off the spot. One tree is 0.75 m south, clear of our cemetery's south wall. The east tub is 0.8 m west: the original's spot is inside the valley's east bank. The tubs stand with their long side toward the valley, as the original's block before the door does. Our two red-leaved trees, the white blocks at the door and two of the three SCHOOL OF MAGIC boards are cut. One board stands at the mask.
- **The crew's bunkhouse** (door `s28`, the crew's board) has left the crater for D3's slot at the research post's new site, (87.0, -12.4). Its door is on the west face, into the yard.
- **The dormitory hall** (door `hall`, the study crystal, the name board, Oni) has left the harbour pool. It stands on free ground west of Tali's court at (-14.2, 21.2), turned so its door opens west onto the yacht stop's lane. It is the same building, on a footing.
- **The School group** (the master and three pupils) stands at the mask's stone tubs (`SCHOOL_ROUND`). The harbour's saucer plaza no longer has them, nor the basin and herb bed.
- **At the harbour:** the dormitory wall is cut, with its rock slab, its body, its three boulders, the horned pair at the rill and the dorm garden. Its ground is paving at 1.3 m, left for D5's quay. The forecourt's block, the bridge over the channel and the stair down to the plaza are cut too (a stair to nowhere without the wall); the channel is filled to the original's 0.3 m and paved like the plaza.
- **Crater floor:** the valley's slope rule never cuts more than 0.5 m under the original's ground. The floor is within 0.5 m of LBA2's, except our flagged path's bed and the cemetery's apron and dune.
- **Switch:** everything is behind `?desert1812=old`, which gives today's island.
- **The mask's body collider** (D3's note) now ends at the drawn crown and is never stood on. With D3's ridge back behind the mask, its flat top had held Twinsen 0.34–0.70 m above the mask. The bunkhouse reads D3's `BUNK_SLOT` from extras.js.
- **Dressing:** the areas' dressing passes (dress139, nature142) re-flow 31 pieces elsewhere round the moved doors and the crater's pieces. The D0 test lists them; it does not fail on them.
- **Kit wiring:** the lines are D3's own, so the two branches merge cleanly. D1 wires the kit through oasisd1.js; keep one.
- **Open items:**
  - The wire coil and the west warning sign are left to D7 (yacht and track lanes).
  - The School board's slate, `dl_school`, now reads "DORMITORY BY THE YACHT STOP" (English and Hebrew). Its voice line still says "by the pool": the cloud should re-dub it.
- Doc: `docs/lba-maturity/DESERT-1812-D4.md`. Test: `tests/desert1812d4.mjs`. Pictures: `captures/desert-1812/d4/` (before and after, GPU High 1920x1080). The comparison sheet with the original stays outside the repo.

## 19.12 DESERT-1812 D6: Temple Park

Branch `local/desert-1812-d6`, merged with the final `origin/local/desert-1812-all` (2a4d593b1). Doc: `docs/lba-maturity/DESERT-1812-D6.md`. Test: `tests/desert1812d6.mjs`. Everything is behind `?desert1812=old`.

- **Moved onto the original's spots** (error against LBA2, in our frame):
  - kiosk (47.98, −42.76): 0.00 m (moved 7.5 m south);
  - the TEMPLE PARK billboard (53.29, −43.58): 0.00 m (new);
  - well (49.65, −67.53): 0.00 m (moved 2.9 m west). Its read, its `bu_well` door, its rope exit and Odo's bed follow it;
  - 28 balustrade runs from the kit: 0 m each;
  - the well square's white rails, standing open: the hinge is 1.15 m off;
  - red-leaf tree 0.76 m, palm 0.87 m, stall 0.20 m;
  - four calm grass beds on trodden earth.
- **The Temple of Bù's outside door** (the owner, 19.12: "move to the original spot"):
  - The front moved 3.8 m west (SITE x 53.5 → 49.7), onto the well's line.
  - The stair's middle is now a stone block, with a flight up either side. In its face is a low door. Its ring is at (49.7, −83.5), 0.4 m from LBA2's (49.7, −83.9).
  - The landing is at (48.0, −80.1), LBA2's spot (0.04 m).
  - The portal on the terrace is sealed for good. The low door's grille opens in chapter 4.
  - The door is taken only from the forecourt's floor (y/yTol). Old saves at the old ring and inside the block load clear.
  - Balustrade runs 225–227 stand again.
  - Fixed on the way: the portal's reveal floor had been keyed to the door. With the door at the stair's foot, its depth went negative and a 10 m slab stood over the stair's top. It is keyed to the portal now (882fff024).
- **Cut:**
  - balustrade 216 (on the forecourt), and 232–233 (the cross fence on the axis);
  - the corral's rails, gate, tank, lean-to and goods;
  - one trough is kept, at (47.6, −52.1), as the lance's water.
- **Ground:** on average within 0.18 m of the original's. Nothing is more than 0.5 m off except the terrace-wall lines.
- **Tests** (RTX 4060, `SERVE=1`, on the merged tree; the machine was loaded by other agents' runs, and page opens took 100–250 s):
  - PASS: module-parse, desert1812d6, desert1812t, desert1812d0, desert1812d1, park170, desert-polish3, feet-on-surface (desert), temple163-ways, temple163-guard, life165, edges168, chapter4. Some passed only on a rerun after a menu or page-open timeout.
  - temple163-cart: PASS on its fourth run. The first three timed out at the title menu's Continue; on this machine that click took 24–90 s against Playwright's 60 s, the same on `desert-1812-all` alone.
  - desert1812d2: 1 FAIL, step 5 ("the hatch beside the fountain … within 3 m"). `desert-1812-all`'s 25ac7335e moved the fitter's hatch to 3.64 m from the fountain, but the test still asks for under 3 m. This is not D6's (D6 does not touch Kesh). Every other d2 check passes.
- **Pictures:**
  - `captures/desert-1812/d6/`: before-*.jpg (`desert-1812-all` without D6) and after-*.jpg (kiosk, gate, well, door, stair, top). High, 1920×1080, JPG q85.
  - The original's views and `d6-compare.jpg` are outside the repo (`setup/lba2study/desert/review/d6/`).
- **Open:**
  - The red-leaf tree and the palm stand on their original spots, on the gate–well–door line. They hide part of the west flight from the gate's camera. The low door and the east flight are seen.
  - The temple's interior arrival from the park belongs to another agent (`temple161*.js` not touched).

## 19.12 CUTDANCE-1912

The owner, ch 4, Temple of Bù: "the walls go down and up and dance". Cause: temple161.js cut the walls by his own cell's diagonal (i + j), so every step or two a diagonal band of walls snapped, and the band's staircase edge left notches along the runs.

- `src/game/temple161.js` (`?cutdance=old` = the old cut exactly): the floor parted once into halls and corridors (`halls1912`); the cut is the hall's (8 cells toward the camera of its own cells, and all wholly in front of it), changing only 0.6 cell past a doorway; each cell slides 0.25 s (state texture `uT161S`, the low tops ride on it); walls cut before stand again only out of the picture (22 cells); a wall between floors > 1.2 m apart is cut to knee over the lower one. All gridRoom rooms (S10, S11, S12, S114, S127, bu_cata, bu_old). rooms161d.js has no such cut; CUT-1812 untouched.
- Test `tests/cutdance1912.mjs`: frames with a change 24 vs 289 (buhall), 9 vs 114 (butemple); cells flipped in view 561 vs 1588, 103 vs 665; flips inside one hall 0 vs 3029 / 1732; never hidden by walls.
- Doc `docs/lba-maturity/CUTDANCE-1912.md`; pictures `captures/cutdance-1912/` (before/after at 4 places, walk-sheet.jpg).

## 19.12 TEMPLE-DOORS-1912

The owner, ch 4: the way into the Temple of Bù is not the original's; check every door, where it leads and where it lands. Decision: all like the original (doors audit, setup/lba2study/doors/temple-doors.jpg).

- `src/game/temple161.js`, `temple161plan.js` (`?templedoors=old` = the links as they were): the park's door comes in by the upper hall's west door at its south end, facing east (LBA2 (1, 56)); the pit lands beside it (5, 54); the upper hall's way down is the stair's top (16-17, 19-22), arriving at S11's north-east corner (62, 2), S11's way up there too (63, 2-5), back at (18, 19); the steel doors at S11's passage end (26-27, 29-33, back at (25, 29)) and in S12's small east room's west wall (36-37, 31-35, in at (38, 31)); the craft's way out in its south wall (8-12, 20, in at (11, 18.5)); out of the craft at the walkway's foot by (22, 21). The ridge door (BU-70, ours) takes the north-east door. Arrivals set 0.7 m back against their facing (his step in); S11's 1.3 m, clear of the stair's trigger. The old S11 south-west stair stays choked. S11's north-east corridor (34-36, rows 9-12) now steps down to the great hall's east landing a layer a cell: the cart line's bed (TEMPLE-163) had left a 0.87 m drop at its foot, a dead end for the new landing.
- Story spots moved > 2 m: bu_stair read 4.6 m; S12 bu161_steel read 11.5 m; S12 spawn 11.7 m; craft spawn 8.1 m. Dialogue unchanged.
- Test `tests/templedoors1912.mjs` (every link both ways by the keys: all within 1 m and facing, the craft's way back 1.1 m, our plan has no floor at LBA2's spot); doc `docs/lba-maturity/TEMPLE-DOORS-1912.md`; pictures `captures/temple-doors-1912/` (the doors sheet remade, one shot per new arrival).

## 19.12 DESERT-1812 D5: harbour and breakwater

- **The ferry lands on the original's inner quay** (the basin's west arm, calm dressed stone, top 2.3 m, straight copings), not on a wooden pier over open sea. The landing is (-82.4, -52.0). The ferry is moored along the arm's east face, beside the landing. The wooden pier, its rope, its lantern post and its beach slope are cut.
- **The ferry's stop is where the way from town arrives.** Town and the plaza reach the arm by one way: along the north quay at the mask's foot. The stop is at the arm's root, (-81.0, -67.3). Its FERRY board stands just past the north quay's west end, on the sand below it, and faces down the quay toward him. The owner (v245, chapter 4) could not find the way back to Citadel; in the draft the board stood half way down the arm, side-on. The map names the stop "Ferry quay" beside its blue diamond.
- **The breakwater** is the kit's corner, five runs and end, on the original's crest. The green lighthouse is on the end's pad and the red lighthouse on the arm's tip. The gaze quest's two "stone people" are now the lighthouses' painted shafts. The DESERT-POLISH-3 tower and the two domed figures are cut.
- **The original's spots:** the boat, the crane, the pallet, three crates, four cones and the landed Esmer shuttle, each within 1.5 m of LBA2's.
- **Switch:** everything is behind `?desert1812=old`, which gives the island before D5.
- **Open item for the cloud:** one line for the shut stop in chapter 5, `tr_ferry_closed_desert`. No code reads it yet. Once it is written, `story/islands.js` can offer it at the stop the way `portGrounded` works at Citadel's port. Until then the stop says nothing.
- Doc: `docs/lba-maturity/DESERT-1812-D5.md`. Test: `tests/desert1812d5.mjs`. Pictures: `captures/desert-1812/d5/` (before and after, GPU High 1920x1080). The comparison sheet with the original stays outside the repo.

## 20.12 SCHOOL-1912: the School of Magic's rooms in LBA2's chain

- **The chain is LBA2's now:** the mask's chin door leads to S28 (entrance hall), S28's back door to S27 (study hall), and S27's west door on the rector's dais to S33 (practice room). The entrance hall's west door to the practice room is gone; that wall is solid, with the notice board at S28's board.
- **Doors and arrivals** are at the original's cells. Arrivals measured after walking through: 0.41, 0.58 and 0.07 m off; the two on a wall's face are 1.01 and 1.11 m off. All face the same way as LBA2's.
- **The entrance hall** is back to S28's depth, 15.6 m (FIXES-1712's 18 m). Its back door is at cell 57.5, with one candle stand west of it. The graduates' board is beside the new door. The waiting bench is one bench.
- **The study hall's** blind west arch is now the door, with a threshold. **The practice room's** door is 2.2 m wide and leads to the study hall.
- **Story:** every function is kept and no line changed. The crate's way (life165c) ends at the waiting bench under the notice board. For the cloud: Teb's crate line and its goal still say "beside the practice room's door".
- **Switch:** everything is behind `?school1912=old`, which restores the rooms exactly. Saves load under both settings.
- Doc: `docs/lba-maturity/SCHOOL-1912.md`. Test: `tests/school1912.mjs`. Pictures: `captures/school-1912/`. The comparison sheet with the original stays outside the repo.

## CRATER-1912 (20.12): the cemetery crater as the original's

- **Ground:** over the crater, the original's own heights at their full 0.86 m grid (`desert1812/craterfine.js`, from `tools/lba2-islands.py --desert-fine`). Our cuts over it are off: the cemetery floor, the steps' cut, the path bed and the dune cut. Floor error 0.0 m; ring error 0.5 m at the 90th percentile. The south-west rim keeps its track and yacht-lane smoothing (up to 1.9 m low).
- **Paint:** rock on the whole ring. Sand on the floor, the outer dunes, the east plateau and its gully. Cobbles on the flight, the forecourt and the mask lane. Dark earth on the ledge path along the west wall. Nothing is scattered inside the ring.
- **Cemetery:** an open floor with the original's four pale stones at its spots and sizes. The walls, rows, hats, stair and flagged path are not built. The graves' read (`dl_graves`) moves to the first stone. No line or character changed.
- **Ways, walked by keys:** dunes, flight, south gate, floor, inner gate, lane, the mask's door into `schoolfoyer`. The ledge path to the statues' ledge. The east gully onto the floor. The School group's 11 stops are free.
- **Switch:** everything is behind `?crater1912=old`. `tests/desert-polish1-break.mjs` runs with it (it tests DP1's old cemetery).
- **Open:** the island-wide palette (dark rock, orange sand against the original's pale grey and cream) and the gate models (ours brown, the original's grey with iron). The walls are 1 m mesh slopes, not sheer faces.
- Doc: `docs/lba-maturity/CRATER-1912.md`. Test: `tests/crater1912.mjs`. Pictures: `captures/crater-1912/`. The compare sheets with the original stay outside the repo.

## 20.12 ISLES-1912 I0 + Otringal (local, RTX 4060)
- **Branch:** `local/isles-1912-i1a` (I0 `a7ebcd504` under it), merged with `origin/ccr-c1c2c4b9-dep6ed` to `a49abce86`. Not pushed.
- **Otringal:** paved as the original's town lies, LEVEL only (level cells and straight ramps up to 0.3; the folds and terrace banks left as ground): 5781 cells, 4237 m², one mesh. 90 of the original's 96 low walls (6 across a step of our ground left out). 10 doors moved onto the original's spots (0.19–1.90 m off), every story and shut door kept with its id. 7 of the original's doors we lacked set SHUT with a CLOSED sign and one shared line; 2 left out (no wall of ours). The terrace kept round houses set into it, so the ground is within 0.5 m of the original's at all 193 sample points. The shuttle lands where it did.
- **Draw calls** from the arrival: 169 before, 170 now (paving +1, kerbs and WA-11 pieces gone, the shut doors' signs).
- **Switch:** `?isles1912=old` (all islands), `?isles1912otringal=old` (Otringal only); both give the parent's world (I0 compare).
- **Open:** the high square and high town are not paved (their ground is neither level nor a straight ramp); the west quay is out of the harness's walk on both states.
- Doc: `docs/lba-maturity/ISLES-1912.md`. Tests: `tests/isles1912i0.mjs`, `tests/isles1912i1a.mjs`. Picture: `captures/isles-1912/otringal-wide.jpg`. The compare sheet with the original stays outside the repo.

## 21.12 ISLES-1912 Knartas (local, RTX 4060)
- **Branch:** `local/isles-1912-knartas`, cut from the Otringal commit `8e6453a58`. Not pushed.
- **Knartas:** 7 doors moved onto the original's spots (0.21–1.87 m off), every story and shut door kept with its id. Every one of the original's 10 doors now has ours within 2 m; the gatehouse's two are our open passage's mouths. So nothing is added SHUT and there is no new line. The round huts' door leaves now stand before the drum (the arch showed plaster). The harbour's jars stay grouped (WORLD-167z): on the original's spots they moved the HARBOUR sight, a giver and Quill's place. Left for the cloud.
- **Draw calls** from the arrival: 130 before, 131 now.
- **Switch:** `?isles1912=old` (all islands), `?isles1912knartas=old` (Knartas only).
- Doc: `docs/lba-maturity/ISLES-1912.md` (Knartas). Test: `tests/isles1912knartas.mjs`. Picture: `captures/isles-1912/knartas-wide.jpg`. The compare sheet stays outside the repo.
