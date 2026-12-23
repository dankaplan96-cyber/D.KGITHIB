// PADCAM-2312 (registry row 446: a pad round of Desert Island, Modern with the Free camera, the pad's default). One switch a
// part, ?padcam2312=old-line (several: old-line,old-r3), or ?padcam2312=old for all of them:
//   line   a stick or key held through a door or a way out keeps his line in Free too, as Follow has done since CAM-DOORS
//          (actors.js Hero.inputYaw, camera.js _free's handYaw)
//   r3     R3 with nothing to lock puts the camera behind him in Free and Follow (only Fixed read it): a swing of
//          BACK_S s the shorter way round, ending where the camera can stand (camera.js recenter, _backStep); a stick held
//          meanwhile keeps his line, one pushed meanwhile reads the view it ends on (actors.js Hero.inputYaw)
//          Enter does the same only with ?padcam2312=enter: no order names it, so it waits until the owner has seen it
//   l3     L3 and Q (Camera distance) go through the distances in Free and Follow too (only Fixed read them): near, medium, far;
//          kept through doors and not in the settings, as Fixed's two are (camera.js toggleView)
//   dead   Modern's left stick keeps its own direction: its dead zone was each axis's own, so a push within about 10 degrees of
//          straight on or sideways was turned onto it (8 gave 0, 82 gave 90). Now both axes under it: nothing; else both as they
//          are. The size is the setting's as before, and no stick that rests in it now starts to walk. Classic (turn and walk:
//          a push a little off straight must not turn him) and the right stick (a sideways turn must not tilt) keep each axis's own
//   leap   Free by a building too tall to look over (Desert's temple, 14 m): turned into it from the side, the camera went up
//          onto its roof, 7 m eased and the last 2.6 m in one frame. Now it comes in along its arm in front of the wall, ahead
//          of the turn, and over his head where the wall leaves it less than 3.2 m (camera.js _tallArm). A roof up to 1.5 m over it, it still rises over
//   over   and where a wall leaves the Free arm under 4 m, the view rises over him as it comes in, to a steep look down from 7.5 m,
//          eased, under any roof, eave or crown over the way (camera.js _overCap), and comes down once the arm has had over
//          5.2 m for half a second. With the old switch he fills the picture there, 2.7 m off
//   return  Free comes round behind him by itself, with a pad in use and Modern (the owner's choice; Settings, Camera returns behind you):
//          after a second's steady walk with the right stick let go, softly; coming toward the camera later and slower; never while
//          he stands, talks, aims, is locked on or fights, nor toward less room than it has (camera.js _free, RT_*). A stick held
//          keeps his way while the view comes round; one moved brings its reading back to the view without a jump (actors.js inputYaw)
//   fixed  Fixed with Modern too: a direction held, keys or stick, keeps the line it was pushed under through a scene change and
//          while the view turns by itself (round behind him where he is hidden, Enter), until let go or turned 20 degrees, as
//          under Follow (actors.js Hero.inputYaw). Classic reads no view
const Q = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('padcam2312') || '').split(','); } catch { return []; } })();
export const padcam = (part) => !Q.includes('old') && !Q.includes('old-' + part);
export const PAD_LINE = padcam('line'), PAD_R3 = padcam('r3'), PAD_L3 = padcam('l3'), PAD_DEAD = padcam('dead'), PAD_LEAP = padcam('leap'), PAD_FIXED = padcam('fixed'), PAD_OVER = PAD_LEAP && padcam('over'), PAD_RETURN = PAD_LINE && padcam('return');
export const PAD_ENTER = PAD_R3 && Q.includes('enter');   // (off by itself)
