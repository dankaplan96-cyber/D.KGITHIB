// CAM-SPREAD (registry row 358; the owner's rule J: the camera never hides Twinsen or the one talking to him), carried
// to the free-play spot docs/world-polish/VISUAL-SPREAD.md item 6 left open: Ballastra's lower row walkway (camera
// volumes for the jettied storeys and the slots between the houses, the galleries, their herb pots and the washing
// faded while they hide him: src/game/ballastra/arches.js), and the follow camera's let-go turns eased where that spot
// made them snap (src/engine/camera.js, its own copy of this switch). The Hamalayi's open spots, the residents' talks
// and Odile's booth were measured (tests/cam-spread.mjs B, C, D), not changed here. `?camspread=old` gives back the
// old camera exactly. Automated runtime only (SwiftShader).
export const CAMSPREAD = typeof location === 'undefined' || !/[?&]camspread=old\b/.test(location.search);
