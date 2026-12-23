// PADCAM-2312 (registry row 446: a pad round of Desert Island, Modern with the Free camera, the pad's default). One switch a
// part, ?padcam2312=old-line (several: old-line,old-r3), or ?padcam2312=old for all of them:
//   line   a stick or key held through a door or a way out keeps his line in Free too, as Follow has done since CAM-DOORS
//          (actors.js Hero.inputYaw, camera.js _free's handYaw)
//   r3     R3 with nothing to lock, and Enter, put the camera behind him in Free and Follow (only Fixed read them): a swing of
//          BACK_S s the shorter way round, ending where the camera can stand (camera.js recenter, _backStep); a stick held
//          meanwhile keeps his line, one pushed meanwhile reads the view it ends on (actors.js Hero.inputYaw)
//   l3     L3 and Q (Camera distance) go through the distances in Free and Follow too (only Fixed read them): near, medium, far;
//          kept through doors and not in the settings, as Fixed's two are (camera.js toggleView)
const Q = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('padcam2312') || '').split(','); } catch { return []; } })();
export const padcam = (part) => !Q.includes('old') && !Q.includes('old-' + part);
export const PAD_LINE = padcam('line'), PAD_R3 = padcam('r3'), PAD_L3 = padcam('l3');
