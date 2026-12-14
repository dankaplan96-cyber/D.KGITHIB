// CAM-SPREAD (registry row 358; the owner's rule J: the camera never hides Twinsen or the one talking to him). The
// talk-camera waves (src/engine/camera.js CAMSCENE613W1/W2) and the free-play fixes carried to the places
// docs/world-polish/VISUAL-SPREAD.md item 6 left open: Ballastra's lower row walkway (camera volumes for the jettied
// storeys and their galleries, src/game/ballastra/arches.js), the Hamalayi's open camera spots, and the talks with
// residents the camscene probes never reached. `?camspread=old` gives back the old camera exactly. Probe:
// tests/cam-spread.mjs. Automated runtime only (SwiftShader).
export const CAMSPREAD = typeof location === 'undefined' || !/[?&]camspread=old\b/.test(location.search);
