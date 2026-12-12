// DESERT-POLISH-3 (docs/world-polish.md "Desert Island", docs/world-polish/DESERT-ANCHORS.he.md): the island read as a
// few clear masses (the town's waterfront, the sandy ridges, the rock masses, the coast) instead of noise, then moved
// toward the original's relations. On by default; `?desertpolish3=old` gives the build before it exactly. Read once.
//
//   Step 2, the clean-up (desert.js, behind DP3):
//     - grey outcrop colour only on the original's high ground and on real slopes: on flat sand the sine noise's
//       single-point blobs drew grey diamonds and triangles (rockAt); its finest term (one-metre blobs) is dropped;
//     - the ridge tops' warm colour fades in over 1.5 m of height instead of switching at 10.5 m (a hard line);
//     - loose rocks dropped where no ridge or slope is (on open sand: noise, not a rock mass);
//     - the dry shrubs gathered into patches (by places, under ridges, in a few broad drifts), not sprinkled evenly.
//   Nothing is changed in the places another agent owns (offLimits): Port Ludo, the harbour square and the pier, Kesh and
//   Baldino's house, the cemetery and the School's approach, S40, and the dorm pool.
export const DP3 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish3') !== 'old'; } catch { return true; } })();

const inR = (x, z, x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
// the places left as they are (desert.js's local frame, metres)
export function offLimits(x, z) {
  return inR(x, z, -130, -66, -16, 16)          // the pier, Port Ludo's square and the arch
    || Math.hypot(x + 50, z - 2) < 32           // Kesh, Baldino's house
    || inR(x, z, -18, 9, -25, 5)                // the cemetery, its steps and the path to the School's door
    || Math.hypot(x + 38, z + 39) < 12          // S40 (Bashir's house) and its yard
    || inR(x, z, -84, -46, -84, -46);           // the dorm pool, its hall and the garden
}

// the dry shrubs' patches: a broad, slow field (whole patches tens of metres across), plus the ground by places
export const shrubPatch = (x, z) => Math.sin(x * 0.045 + 1.1) * Math.sin(z * 0.052 - 0.7) + 0.5 * Math.sin((x - z) * 0.031 + 0.4);
