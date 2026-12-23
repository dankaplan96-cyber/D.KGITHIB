// PADCAM-2312 (registry row 446: a pad round of Desert Island, Modern with the Free camera, the pad's default). One switch a
// part, ?padcam2312=old-line (several: old-line,old-r3), or ?padcam2312=old for all of them:
//   line   a stick or key held through a door or a way out keeps his line in Free too, as Follow has done since CAM-DOORS
//          (actors.js Hero.inputYaw, camera.js _free's handYaw)
const Q = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('padcam2312') || '').split(','); } catch { return []; } })();
export const padcam = (part) => !Q.includes('old') && !Q.includes('old-' + part);
export const PAD_LINE = padcam('line');
