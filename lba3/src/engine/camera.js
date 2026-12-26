// Cameras.
//
// "lba" follows LBA2's exterior camera (the 2021 GPL source: PERSO.CPP's main loop, INTEXT.CPP CameraCenter): a fixed
// view angle that never turns with Twinsen; when he gets near the edge of the screen (Xp<80 || Xp>539 || Yp<80 ||
// Yp>429 on 640×480) it re-centres on a point DISTANCE_VISEE (2500 units, ~2 body heights) ahead of him, keeping its
// angle; Enter re-centres *behind* him. Two views: AlphaCam 300 or 530 (of 4096) at 10500 or 17000, focal 600.
//  - 1997 look (`cut`): exactly that, hard cuts (_lbaCuts).
//  - remaster (CTRL-1): the same rules made continuous (_lba). The angle still never follows his turns (no swing, no
//    snap: turning on the spot moves nothing); the aim point is DISTANCE_VISEE ahead along the way he really moves,
//    turning with him gently and held when he stops (so the view stays still, as LBA2's does, while he stands or
//    shuffles); a dead zone round it keeps small moves from moving the view; a critically damped spring follows (no
//    lurch, no overshoot, the same at 30 and 60 fps); the height follows the ground under him through its own spring
//    (stairs and slopes glide, jumps don't bob the view); and he can never leave LBA2's frame box. Enter (or R3)
//    swings it behind him; hidden behind a wall, a cliff or the lighthouse for a moment, it swings round.
// Scenery in the way (VP-10, src/engine/occlude.js): nothing fades, as in LBA2. The houses, the fortress, the project
// buildings, the spaceport terminal and Nell's lean-to give the camera their shapes, and LBA2's SearchCameraPos
// (3DEXT/MAPTOOLS.CPP) lifts the view's pitch over whatever of them stands between it and Twinsen, keeping its
// heading and distance: in the 1997 look on each cut, as LBA2 does; in the remaster continuously, eased (≤ 50°/s,
// ≤ 1.5 rad/s²) and let down only once the way has been clear for a second, while the look-ahead shrinks as the view
// steepens (LBA2's forced camera). Until the view has risen, the silhouette shows him (characters.js).
//
// CAM-2 (the user: "the camera doesn't work very well — it moves a lot"; measured by tests/camsteady.mjs): the look-ahead
// moves only once he keeps to a way (a shuffle, a step back or a turn on the spot used to swing it 3 m round and the view
// with it); the height has a dead band; the rise over scenery holds its highest need for 2 s, comes down at 22°/s and
// stops at 48° — needing more, the view turns round to a heading that sees him lower instead of looking straight down
// (80° beside a house); a new scene starts from such a heading; a shake is a smooth tremor; the free orbit no longer
// turns by itself under camera-relative controls, nor pumps in and out past posts and corners.
//
// The camera's own spot (BUG-WALL): whatever placed it — the follow, a 1997 cut, a cutscene's shot, the free orbit —
// it never stands in or against anything solid outdoors (_clearance). Before, only the ground straight under it
// counted, so at a cliff's brink it stood inside the rock face beside it, and a collider (the Whispering Cliffs'
// stepping stones rising through it after the target, a tank, a pillar) was never tested at all.
//
// "follow" (CAM-FOLLOW, the user on build 169: "neither camera really follows behind Twinsen — let the new one stand at
// his back"): a chase camera (_chase). It stands behind his back at a fixed distance and height, a little above his
// head, looking down over him at the way ahead; its heading follows his facing through a critically damped spring
// (settles in ~0.4 s, never overshoots, ≤ CH_VMAX), standing or running, so a turn on the spot (tank controls) turns
// the view with him. Walking backwards keeps his facing, so the view stays; with camera-relative controls a push back
// (toward the camera) holds the view's heading while he runs at it, until the stick goes another way. Scenery between
// him and the camera, or just behind it, draws the camera in along the line to him (a spring arm: quickly in, slowly out
// once the way stays clear) and tilts it a little higher as it comes in; it never stands in or near anything solid, and
// under eaves it stays under them rather than rising over the roof. Its back to a wall, it looks down over his head.
// With a lock-on it stands behind his shoulder on the line from the target, framing both. Rooms keep the iso view.
// CAM-CLEAR-2 (AUDIT-CH12): before the arm comes in, the view swings round him (up to 70°, 90° with a shorter arm) or
// rises over a low wall or dips under an arch to a clear view, the cheapest first (see CH_SW_*); a door starts it there;
// the ground's lift stops at CH_RIM_EL (no 24 m rise over a cliff's rim); in a dialogue it frames him and whoever talks
// with him (a two-shot, eased in and out: _talkShot).
// CAM-KEYWALK (the user on Follow, Medium, walking Citadel with the keyboard: "the camera zooms in on Twinsen", "the camera
// lost balance and is not behind Twinsen"; tests/camcitadel.mjs): walking a steady way the view keeps to his back while
// that still gives CH_WALK_KEEP m of arm that sees him, and a swing taken comes back as he walks; with his back blocked
// at the base tilt the arm is first risen over what stands behind him at a longer length (CH_HIGH_*) before MIN-VIEW's
// over his head, and over his head it goes higher at longer arms (CH_OVER_HI) before the shorter one; the look-ahead
// draws the arm in no shorter than MIN-VIEW (a turn on the spot by the hostel's portico came in to 0.9-1.5 m). Under an
// arch (the station gate's passage, 2.2 m high) the view dips before he runs in (CH_PREDIP), a dip keeps the whole arm's
// low tilt at any length and lets out under the arch with the least margin: it stayed 1.0 m at his back there.
//
// "free" is a modern third-person orbit with obstacle avoidance.
import * as THREE from 'three';
import { clamp, lerp, smoothstep, damp, dampAngle, angleDiff, noise2 } from './math.js';
import { EYE } from './occlude.js';
import { PAD_R3, PAD_ENTER, PAD_L3, PAD_LEAP, PAD_OVER, PAD_RETURN } from './padcam2312.js';

// LIFTCAM-244 (P244, the user on a pad at Citadel's cargo lift: "when the lift finishes, the screen jumps"). A ride's
// held shot (an override) let go with handBack() is eased into the camera's own view over HAND_BACK_S instead of cut to it.
// The cause of the jump: while an override holds, Fixed and Follow are re-armed every frame (lba.init, ch.init), so the
// first frame after it they start a fresh shot (Fixed behind him, Follow its own), and Free picks up its orbit from
// before the ride: a cut of up to several metres and tens of degrees in one frame. The mode still runs underneath from
// that first frame exactly as before (its heading, so the controls' and the aim's, unchanged); only the drawn view goes
// round him from the ride's shot to it. ?liftcam244=old: the cut as before (camRig.easeBack false).
const LC_Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('liftcam244') || ''; } catch { return ''; } })();
export const LIFTCAM244 = LC_Q !== 'old';
// VISUAL-266 (the user, 1.12: talk shots "where the camera sits right behind Twinsen's head, a third of the frame"; his
// v193 photo in the garden, Baldino talking, the Dino-Fly's neck across the foreground): (1) in the favoured two-shot a
// listener's head nearer the lens than the speaker's and bigger in the frame than FV_FG_HEAD (its radius, a share of the
// frame's half-height: 0.2 is a head a fifth of the frame's height; the speaker's is FV_HEAD, 0.18) costs FV_K_BIG for
// every tenth over it — before, any whole head in the frame cost nothing whatever its size, so the search's nearest
// spot, FV_NEAR m behind him, won with his head a third of the frame; (2) the pets (the garden's Dino-Fly: no NPC, no
// prop — his skinned mesh is never asked — and his neck 1.5 m up) stand in the talk's way as the crowd does
// (main.js camRig.crowd: a pet's own points, Game.petCrowd). Also Vesk's harbour speech (chapter1.js) takes this
// search's shot. ?talk266=old: as before.
export const TALK266 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('talk266') !== 'old'; } catch { return true; } })();
// TURN-313 (PORT-312's open "turn on the spot", 0.93 m in a frame at Zeelich Spaceport's landing): the over-his-head
// move's "together" (tilt and arm at once, from a risen arm) is chosen when the move starts and held until it is over;
// it was chosen every frame, and the arm creeping out past the over-head arm (+0.05 m) mid-move switched the tilt's
// blend from smoothstep(0, 0.6) to smoothstep(0, 1) of the same k: the tilt dropped 65° → 51.5° in a frame.
// ?turn313=old: chosen every frame, as before.
const TURN313 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('turn313') !== 'old'; } catch { return true; } })();
const FV_FG_HEAD = 0.2, FV_K_BIG = 1;
const HAND_BACK_S = [0.4, 0.6];   // (s: the shortest for a small change of view, the longest from 120° round him or 20 m away)
const UNIT = 1 / 750; // LBA2 world units per metre (hero ≈ 1400 units tall)
const A = (a) => (a / 4096) * Math.PI * 2;
const LBA_VIEWS = [
  { pitch: A(300), dist: 11800 * UNIT }, // a little further than PERSO.CPP so Twinsen fills ~16% of the height, as in the 640×480 game
  { pitch: A(530), dist: 17000 * UNIT },
];
const LBA_FOV = (2 * Math.atan(240 / 600) * 180) / Math.PI; // 43.6°
const AHEAD = 2500 * UNIT; // DISTANCE_VISEE
// the remaster's follow (_lba): dead zone half-sizes across / along the view (m), spring rates (1/s), the frame box
// Twinsen never leaves (NDC, inside LBA2's 80..539 × 80..429 of 640×480 = x −0.75..0.68, y −0.79..0.66)
// CAM-2: the look-ahead turns with the ground he covers (LEAD_DIST m for most of a turn), not with time, and only once
// he has kept to a way (within RUN_TOL of it) for COMMIT m: turning on the spot, a shuffle, a step back or a short
// correction leave it where it is (it used to swing the whole 3.3 m round, and the view with it, on every one); a
// walking turn swings it round over a few steps. The height keeps a dead band of DEAD_Y m (a kerb, a bump in the
// lane, a step don't bob the view; a stair or a slope still carries it)
const DEAD_R = 1.4, DEAD_F = 1.0, FOLLOW_W = 5, HEIGHT_W = 3.2, LEAD_DIST = 2.2, COMMIT = 1.0, RUN_TOL = 0.6, RUN_TURN = 2.5, DEAD_Y = 0.35;
const BOX = { x0: -0.62, x1: 0.6, y0: -0.66, y1: 0.55 };
const SWING_V = (60 * Math.PI) / 180, SWING_A = (90 * Math.PI) / 180;   // the view's swing: top speed, ease (rad/s, rad/s²)
// VP-10: the rise over scenery: top pitch, pitch speed and ease (rad, rad/s, rad/s²), how long the way stays clear
// before the view comes back down (s)
// CAM-2: it comes down only to the highest pitch needed over the last RISE_HOLD s, and only when that is RISE_BAND under
// where it stands (a house's roof line grazing the view no longer rocks it up and down); up it goes RISE_PAD over the
// need, so the next step behind the same roof doesn't start it again; down more gently than up (RISE_V_DOWN)
const MAX_PITCH = 1.4, RISE_V = (50 * Math.PI) / 180, RISE_V_DOWN = (22 * Math.PI) / 180, RISE_A = 1.5, RISE_HOLD = 2.0, RISE_PAD = 0.03, RISE_BAND = 0.07;
const FREE_HARD_A = 300;   // (CAM-JOLT: the free orbit's rise onto its least margins, m/s², see _free)
const RISE_CONFIRM = 0.3, RISE_BIG = 0.12;   // (CAM-GRAZE: a need the rise takes once wanted this long, s, or at once when this much over the view's tilt, rad: _lba)
const RISE_AM = 4;   // (CAM-LURCH: the most the rise's tilt accelerates the camera itself, m/s², see _lba)
// CAM-2: a steep view (BUILD109_REVIEW §6: "the steep overhead camera makes Twinsen hard to read"). Right beside a house
// with the view on its far side, LBA2's rise needs up to 80° — looking straight down on him, and back down again a few
// steps on. The rise stops at STEEP; if more is needed for STEEP_T s, the view turns round instead, by the least
// (15° at a time, up to SIDE_MAX either way) that sees him over everything at STEEP_OK or less, eased like any swing,
// and not again for STEEP_COOL s. Only when no heading does, it rises on as LBA2's (the silhouette shows him till then).
// A new scene (a door, a load) starts from such a heading at once, behind the fade. Enter's own swing behind him is
// kept for USER_HOLD s: the view rises there as LBA2's and is not turned away.
const STEEP = (48 * Math.PI) / 180, STEEP_OK = (40 * Math.PI) / 180, STEEP_T = 0.5, STEEP_COOL = 4, SIDE_MAX = 7, USER_HOLD = 6;
// CAM-FIXTOP (the Citadel station's beam pad: beside the main's bridge and by its trestle, 6 of 25 spots, and walking in
// from the east 9 more west of it, Twinsen hidden in the Fixed view at its pitch limit): LBA2's rule sees him by one line,
// to EYE (0.65 m over his feet), over the scenery volumes alone; the bridge's 4.3 m pipe, its hung sign and its trestle hid
// his chest and head with the line to his knees clear, and the pipe runs along the heading kept, so no height of the
// rule's own cleared it. When neither his head nor his chest is seen past the walls and the volumes, the camera's own
// included (_seesHead), for FIX_T s at the rule's pitch limit while he stands (under FIX_STILL m/s), not under a roof
// (inside the covered gate passage he stays hidden by design; the silhouette draws him), the least change that shows him is taken: first a heading at most FIX_K × 15° round at no more
// than STEEP, then over him on the heading it has (the overhead fallback, up to MAX_PITCH), then both. Eased as any swing
// and rise (SWING_V / SWING_A, the rise's CAM-LURCH bound), its tilt held in place of the rule's until he has walked
// FIX_GO m and the rule's own view sees him again; not again for FIX_COOL s. Elsewhere the heading stays LBA2's.
const FIX_T = 0.6, FIX_K = 4, FIX_GO = 1.5, FIX_COOL = 1, FIX_NONE = 4, FIX_STILL = 0.5, FIX_PS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
// CAM-2, the free orbit: it turns round behind him by itself only with the tank controls (with camera-relative controls a
// turn of the view turns his way too, and the two chased each other), only while he walks a steady way (STEADY s) and
// is turned AUTO_MIN..AUTO_MAX from it, eased (≤ AUTO_V, AUTO_A), never while the player turns it (AUTO_IDLE s after);
// scenery between it and him draws it in quickly but eased (≤ OCC_IN_V m/s, never a jump), and it lets out only after
// the way has been clear for OCC_HOLD s (≤ OCC_OUT_V m/s): no pumping in and out along a wall
const AUTO_V = (24 * Math.PI) / 180, AUTO_A = (45 * Math.PI) / 180, AUTO_MIN = (25 * Math.PI) / 180, AUTO_OFF = (4 * Math.PI) / 180, AUTO_MAX = (115 * Math.PI) / 180, AUTO_IDLE = 2, STEADY = 0.6;
// PADCAM-2312: the swing behind him (R3, Enter; Free and Follow)
// (L3, Q: the distances in the order pressed; Free's three, medium the one it has had; a change takes DIST_S s)
const DIST_ROUND = ['far', 'near', 'medium'], FREE_DIST = { near: 7, medium: 9.5, far: 13 }, DIST_S = 0.4;
// (Free by a scenery volume too tall to rise over, _tallArm: the margin kept from it and the least held at once, each less
// where he stands closer to it himself; how far ahead of its turn it looks, s; how fast it comes in; the arm over his head; the most it rises over a roof instead)
const TV_GAP = 1.0, TV_HARD = 0.3, TV_AHEAD = [0, 0.12, 0.24, 0.36], TV_IN_V = 16, TV_IN_A = 80, TV_CAP_V = 40, TV_OVER = 3.2, TV_MIN = 0.35, TV_RISE = 1.5;
// (Free over him where a wall leaves it little room: on with it under OV_ON m from him and him not walking off from it (the arm
// lets out by itself then: out of a door), off once the arm is over OV_OFF for OV_HOLD s; it looks OV_FORE of its rise ahead of him; how far off him it
// stands then; its speed and acceleration; the room kept under what hangs over the way; none in the first OV_WAIT s out of a door)
const OV_ON = 4, OV_OFF = 5.2, OV_HOLD = 0.5, OV_R = 7.5, OV_V = 7, OV_A = 30, OV_GAP = 1.1, OV_SIDE = 0.6, OV_WAIT = 1.2, OV_AHEAD = [0, 0.15, 0.3, 0.45], OV_CAP_V = 20, OV_FORE = 0.3, OV_ROUND = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
// PADCAM-2312, Free round behind him by itself (a pad, Modern): after RT_IDLE s of walking with the right stick let go and his way
// straight RT_STEADY s (in a curve, under RT_CURVE rad behind it, the view rests: the stick is read against it); off his back by RT_MIN or more, until RT_OFF; RT_V rad/s at the most, RT_A its easing (RT_STOP where it must
// rest). Over RT_BACK off (he comes toward the camera): after RT_BACK_IDLE s of that, and at RT_BACK_V. Not where RT_LOOK further round has RT_ROOM m less room: it rests RT_REST s
const RT_IDLE = 1, RT_STEADY = 0.4, RT_CURVE = 0.07, RT_MIN = (20 * Math.PI) / 180, RT_OFF = (2 * Math.PI) / 180, RT_V = (50 * Math.PI) / 180, RT_A = (70 * Math.PI) / 180, RT_STOP = (500 * Math.PI) / 180, RT_BACK = (120 * Math.PI) / 180, RT_BACK_IDLE = 2.5, RT_BACK_V = (28 * Math.PI) / 180, RT_LOOK = [0.2, 0.45, 0.8], RT_ROOM = 1, RT_ARM = 4, RT_REST = 1.5;
const BACK_S = 0.33, BACK_ARM = 4, BACK_STEP = Math.PI / 18, BACK_FAR = Math.PI / 2, BACK_IN_V = 40;
const OCC_IN_V = 8, OCC_OUT_V = 2.5, OCC_HOLD = 0.7, OCC_A = 30, OCC_A_OUT = 5, OCC_DELAY = 0.2, TALL_FREE = 1.0;
// CAM-FOLLOW, the chase camera (_chase): the arm from his pivot (CH_PIVOT m over the ground under him) is CH_DIST's arm
// long at its pitch (Settings → Camera distance; the user: "too close and too low" → Medium, a step out and up, then Far fits best: the default), with a CH_FOV° lens; it looks CH_AHEAD m ahead of him, CH_LOOK m up (eased at CH_LOOK_W 1/s). The heading
// follows his facing (a steering correction within CH_DEAD_YAW moves nothing until his facing has held CH_STEADY s)
// through a spring (CH_W 1/s: within 15° of a 90° turn in 0.25 s, settled in ~0.45 s) that never turns faster than
// CH_VMAX (4°/frame at 60 fps, 8° at 30). The pivot's height keeps a dead band of CH_DEAD m, then its own spring (CH_HW).
// Camera-relative controls: a push more than CH_BACK off the view's forward holds the heading; it is let go when the
// stick goes another way and he faces less than CH_HOLD_OUT from the view's own way, or once the stick has been let go
// CH_HOLD_IDLE s (CAM-STAIRS).
// The spring arm: the longest (CH_MIN..CH_ARM, 0.25 m steps) whose camera, over the ground (_groundNeed), keeps CH_GAP m
// from everything solid and sees him — also CH_LEAD s on down a swing or his walk, and at the heading it is turning to;
// or the same with the least margins (CH_NEAR, the ground's least: a tight spot, under eaves) when that arm is more
// than CH_TIER_PREF m longer (along a house's eaves: 5 m out and 0.2 m from them, not 1.6 m under them); none (his back to a
// wall): over his shoulder, looking down (CH_OVER_ARM at the least of CH_OVER_P that does: ~45-60° beside a house, up
// to 83° only with his back against a wall under its eaves —, eased in and out at CH_OVER_RATE 1/s; none: the silhouette shows him for the step it takes). Drawn in at up to CH_IN_V m/s,
// eased by CH_IN_A m/s², out only after CH_HOLD s clear, at most CH_OUT_V m/s eased by CH_OUT_A, never through something
// to a clear spot beyond; drawn in, the view tilts up by CH_UP rad at CH_SHORT m (CH_UP2 more at CH_MIN m). While the arm
// is out further than it wants, the heading turns slower (to a fifth of CH_VMAX at CH_LAG m out). The pipeline's tube
// keeps CH_PIPE m more (its stays and saddles stand outside its volume).
const CH_DIST = { near: { arm: 7.0, pitch: 0.34 }, medium: { arm: 8.75, pitch: 0.42 }, far: { arm: 10.75, pitch: 0.5 } };
// ISO-CLOSE: the most a room's fixed view shows (its height in metres) at each Camera distance; a room built wider (the
// asylum and the Bu halls at 24) is shown at this and the view follows him more (the user, 3.11: "Twinsen is tiny
// against the map, zoom in"). A room marked `wide` (a fight that needs the whole arena) keeps its own.
const ISO_MAX = { near: 11, medium: 12.5, far: 14 };
const CH_PIVOT = 1.4, CH_AHEAD = 1.2, CH_LOOK = 0.8, CH_FOV = 50, CH_W = 11, CH_VMAX = (240 * Math.PI) / 180, CH_DEAD_YAW = (3 * Math.PI) / 180, CH_STEADY = 0.3;
const CH_DEAD = 0.25, CH_HW = 4, CH_BACK = (110 * Math.PI) / 180, CH_HOLD_OUT = (95 * Math.PI) / 180;
const CH_EL_MAX = (46 * Math.PI) / 180, CH_EL_KEEP = (4 * Math.PI) / 180, CH_EL_W = 6, CH_GAP = 0.4, CH_NEAR = 0.15, CH_INSIDE = 0.05, CH_RIM = 0.5, CH_FLICK = 0.3, CH_CONFIRM = 0.06, CH_TIER_PREF = 1.5, CH_PIPE = 0.35, CH_MIN = 1.6, CH_CLOSE = 0.7, CH_OVER_ARM = 2.4, CH_OVER_P = [0.8, 0.9, 1.0, 1.15, 1.3, 1.45], CH_OVER_RATE = 4, CH_OVER_T = 0.3, CH_LIFT_AHEAD = 0.5, CH_LEAD = [0.2, 0.45], CH_LAG = 4, CH_IN_V = 25, CH_IN_A = 200, CH_HOLD = 0.6, CH_OUT_V = 2.5, CH_OUT_A = 5, CH_UP = 0.3, CH_SHORT = 2.5, CH_UP2 = 0.1, CH_PITCH_SHORT = 0.82, CH_LIFT_HOLD = 0.5, CH_LOOK_W = 8;
// A lock-on: behind his shoulder (CH_SHOULDER rad round from the line target → him), looking at a point CH_LOCK_K of the
// way to the target (at most CH_LOCK_MAX m), the arm longer by CH_LOCK_ARM of the distance (at most CH_LOCK_ARM_MAX m).
// MIN-VIEW (the user, 4.11, on Medium: "the camera so close that Twinsen's back fills the screen against a house
// window"): the arm keeps at least CH_MIN_VIEW m from his pivot. With his back to a wall it rises over his head at
// that length (CH_OVER_ARMS, the longer first) rather than coming in to his shoulder; something left between it and him
// there is seen through by the silhouette pass. A spot in something solid is first left by tilting up (CH_RISE_Q),
// at its length; drawn in shorter than CH_MIN_VIEW only where nothing else stands clear (under a low roof).
// (CAM-WALKSWING: the tilt up as far as the steepest over his head, CH_OVER_P's last: short of it, on the old mill's
// stair-stones, nothing was clear and the arm was cut in along its line to 1.1 m)
const CH_MIN_VIEW = 3.2, CH_OVER_ARMS = [3.2, 2.4], CH_RISE_Q = 1.45;
// CAM-KEYWALK: the risen longer arm before MIN-VIEW's over his head (armFor's `high`), and over his head higher still where
// that is not clear (something taller than it right behind him)
const CH_HIGH_ARMS = [6.5, 5.5, 4.6, 3.9], CH_HIGH_P = [0.62, 0.75, 0.88, 1.0, 1.12], CH_OVER_HI = [4.4, 5.6], CH_OVER_HI_P = [1.2, 1.32, 1.45, 1.52];
const CH_HIGH_ROOF_Q = 0.88;
const CH_OVER_TOP = 1.565, CH_OVER_TOP_ARMS = [3.2, 4.4, 5.6];   // (P58, CAM-TOP: straight over his head, the last view that may see him: armFor)
const CH_LEAD_CONFIRM = 0.25, CH_SW_V_OVER = (110 * Math.PI) / 180, CH_SW_A_OVER = (300 * Math.PI) / 180;   // (CAM-ALLEY, see _chase and _chaseClear)
const CH_OVER_SEE = [0.1, 0.2, 0.35, 0.5, 0.75, 1], CH_OVER_SEE_STEP = 0.9;   // (CAM-OVERSIGHT: the steps along the way over his head, see _chase)
const CH_KI_A = 60, CH_KI_STEP = 0.5;   // (CAM-EASE-IN: the keep rules' entry eased over play time when it steps more than this a 1/60 s, m: _chase)
const ROOF512 = !(typeof location !== 'undefined' && /[?&]roofpath=old\b/.test(location.search)), CH_KI_BLIND = 0.25;   // (ROOF512: the way round a roof's edge over play time with him unseen, at most this long: _chase)
const CH_KI_WAYS = 3, CH_KI_BLEND = 1, CH_KI_MID = [0.5, 0.4, 0.6];   // (CAM-EASE-ROUND: the ways tried for that entry's next spot — straight, round his pivot, round it tilt first: _easeWay; an entry over CH_KI_BLEND m none of them eases, split over two frames at a spot CH_KI_MID of the way: _chase)
const CH_KT_A = 30, CH_KT_T = 0.6, CH_VCAP_A = 30, CH_VCAP_AFTER = 1;   // (CAM-EASE: the "tilt" keep-out let go over play time — speeding up at most CH_KT_A m/s², for at most CH_KT_T s —; the turn's cap, under a lock-on and CH_VCAP_AFTER s after it, at most CH_VCAP_A rad/s²: _chase)
// CAM-KEYWALK: the pad off a tall box's sides near its top (m: pad, the band under the top, how tall over the ground)
const CH_CAP_PAD = 0.5, CH_CAP_BAND = 1.8, CH_CAP_TALL = 3.5, CH_CAP_UP = 0.45;
const CH_OVER_SET = [[CH_OVER_ARMS[0], CH_OVER_P], ...CH_OVER_HI.map((a) => [a, CH_OVER_HI_P]), ...CH_OVER_ARMS.slice(1).map((a) => [a, CH_OVER_P])];
// (the lead's look-ahead turn at most CH_LEAD_YAW rad: a quick turn's spring speed times CH_LEAD s read headings well past
// where the view ever goes; its pivot risen with the ground ahead, at most CH_LEAD_RISE m a metre: CAM-STAIRS)
const CH_LEAD_YAW = 0.42, CH_LEAD_RISE = 1.0;
// NEAR-CUT (with MIN-VIEW): following him, nothing within CH_NEAR_CUT m of the lens is drawn — the edge of an eave, a
// branch or a post the camera stands just behind is cut away instead of filling the frame — while he stands at least
// CH_NEAR_KEEP m beyond the cut (it shrinks back to the camera's own near plane as the arm comes in). Every other view
// (rooms, scripted shots, cinematics, the story's reveal beats) keeps the camera's own near plane.
const CH_NEAR_CUT = 1.0, CH_NEAR_KEEP = 2.0;
const CH_SHOULDER = 0.22, CH_LOCK_K = 0.45, CH_LOCK_MAX = 4, CH_LOCK_ARM = 0.3, CH_LOCK_ARM_MAX = 3;
// CAM-CLEAR-2 (AUDIT-CH12 #1, #2, #12-#15: at Far the Follow camera collapsed to a few metres in the fort yard, at the
// station gate and the beam pad, out of the house door and in the lane by the Bug house; rose ~24 m at the foot of the
// Whispering Cliffs; stood behind the depot's pipe). Before the arm is drawn in, the view looks round him for a clear
// one: its heading swung off his back (CH_SW_STEP at a time, up to CH_SW_MAX either way), its tilt risen over a low
// wall or a fence (CH_RISE, never past CH_RISE_TOP; only over what stands less than CH_LOW_WALL over his feet, never
// over a house's roof) or dipped under a low arch (a gate's passage: the negative ones, never under CH_DIP_MIN); at the
// full arm, then at CH_FRAC of it (the shorter ones may swing to CH_SW_FAR: along a passage he stands across). It takes
// the cheapest that stands CH_GAP clear of everything and sees him over the ground by CH_SIGHT_G with no face rising
// within CH_SIGHT_R beside the line (a cliff's rocks stand out of the slope it is cut from). The cost: CH_K_SW per
// radian of swing, CH_K_RISE per radian of rise or dip, CH_K_ARM per part of the arm given up (any swing to CH_SW_MAX
// costs less than a quarter of the arm), CH_K_PIPE when a pipe crosses the line to his feet, CH_K_CLUT for each of the
// lines CH_CLUT beside and over him that is cut (a roof filling half the frame next to him).
// It searches once he has stood with his back blocked CH_SW_DELAY s (walking past a tree's trunk or a house's corner,
// or up to a door, the arm comes in as before: a swing out and back as he passed turned the view against his own
// turns), every CH_SEARCH_T
// s, CH_SEARCH_N candidates a frame at most (a search may take a few frames); while he turns on the spot a merely
// cluttered view waits for the turn to end. A choice is kept unless another is CH_K_KEEP cheaper; back to his back once
// that has stayed clear CH_SW_HOLD s, and then not swung out again for CH_SW_COOL s unless his back is blocked outright
// and the arm would come in past CH_COOL_ARM of it (a swing out, back and out again turned the view three ways). The swing is eased (CH_SW_V, CH_SW_A) and the view's whole turn stays within
// CH_VMAX; a new shot not at a door starts from it at once and holds it CH_FRESH_HOLD s. CAM-DOORS (the user on Follow:
// "the camera doesn't always lock when I go from room to room"): a scene change — a door, an exit, a load — starts
// right behind his back and keeps there, no swing round him, until he has been CH_DOOR_T s in the new scene and is
// CH_DOOR_R m from where he came in (out of a house the camera stood 60-80° off his back, the house behind him, and
// held there 1.5 s while he walked away); the arm comes in as it must meanwhile, over his shoulder at the doorstep. Drawn in close behind a post (a gantry's leg in the fort yard)
// with the arm it wants clear beyond it, it used to stay there: the swing side-steps the post (CH_SIDE), held while the
// arm lets out past it to CH_SIDE_OUT m (at most CH_SIDE_HOLD s).
// The ground's lift stands the camera no steeper than CH_RIM_EL over his pivot: over a cliff's rim the arm comes in
// instead (the search swings it along the foot first). Only when nothing round him is clear does the arm come in to
// its least and look down over his shoulder (CH_OVER_*, as before).
const CH_SW_STEP = (10 * Math.PI) / 180, CH_SW_MAX = (70 * Math.PI) / 180, CH_SW_FAR = (90 * Math.PI) / 180, CH_RISE = [0, 0.12, 0.24, 0.36, -0.25, -0.45], CH_RISE_TOP = 0.86, CH_DIP_MIN = 0.06, CH_FRAC = [1, 0.8, 0.6, 0.42], CH_SIGHT_G = 0.45, CH_SIGHT_R = 0.7, CH_LOW_WALL = 2.4;
const CH_SOFT_T = 1.0, CH_SOFT_GO = 1.0;   // (CAM-COVER: a round crown counts once he has stood this long, until he walks this far: _chase; AUDIT-FIX: 1.0 s, was 0.6 — with the crowns' shape as drawn, world.js SIGHT, a stand of 0.6 s at a corner by a tree had the arm lift over the crown and drop back as he walked on: camsteady's walk along the house walls)
const CH_LOW_SEE = 0.25, CH_EL_KEEP_DOOR = (11 * Math.PI) / 180;   // (CAM-ROOFEDGE: the low point of him that nothing tall may hide, m over his feet: _sees; his chest inside the frame's foot just out of a door: _chase)
const CH_K_SW = 1 / CH_SW_MAX, CH_K_RISE = 0.5 / 0.36, CH_K_ARM = 4.4, CH_K_PIPE = 0.6, CH_K_KEEP = 0.2, CH_K_CLUT = 0.15, CH_SEARCH_T = 0.15, CH_SEARCH_N = 24, CH_SW_HOLD = 1.2, CH_SW_DELAY = 0.4, CH_SW_COOL = 3, CH_COOL_ARM = 0.5;
const CH_HOLD_IDLE = 1.0, CH_SW_SETTLE = 0.3;
// PIPE-CAM (the user, 30.11, a photo under the project's water main in Citadel: "didn't we fix this already??"): the
// pipeline's tube is the camera's own volume (camOnly: the view never rises over a pipe, BUG-WALL), so the sight lines
// passed through it and walking along under the main, or standing under it, he showed only as his outline for as long
// as he stayed there (tests/pipecam.mjs). Its runs are marked `pipe` (island.js pipeVolumes): a view whose lines to his
// head and his chest both pass through one costs CH_K_PIPE_HIDE in the search round him (_chaseOK), more than a swing of
// 40° off his back; once his back's own view has been hidden so CH_PIPE_T s the search runs while he walks too, and
// the rules that keep the view at his back (CAM-KEYWALK, CAM-FOLD, CAM-STEADY's walk-clear) no longer count a view the
// tube hides as one that sees him. The arm is not drawn in for it (a shorter arm looks along the same line), the view
// does not rise over the pipe, and the tube is never faded: the view looks round it, as round a post. The Fixed view
// (_lba) counts the tube in its "hidden for most of a second" rule, which turns the view by 15° steps to the least turn
// that shows him (as behind a wall), and takes no heading the tube hides. ?pipecam=0: the game before
const PIPECAM = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('pipecam') !== '0'; } catch { return true; } })();
const CH_K_PIPE_HIDE = 1.0, CH_PIPE_T = 0.25;
// CAM-RECOVER: the quicker let-out to the whole arm (see the arm's let-out in _chase)
const CH_QUICK_GAP = 1.5, CH_QUICK_NEAR = 1.5, CH_QUICK_HOLD = 0.25, CH_QUICK_V = 7, CH_QUICK_A = 10, CH_QUICK_PUMP = 3;
// CAM-WALKSWING: the search while he walks (see _chaseClear)
const CH_WALK_CUT = 0.6, CH_WALK_T = 0.5, CH_WALK_T0 = 0.2, CH_TURN_SRCH = 0.15, CH_TURN_V = 0.6, CH_DOOR_STAY = 1.2, CH_SW_MIN = 0.8;
// CAM-KEYWALK: walking, his back kept while it gives this much arm (m) that sees him, for this long (s) before a swing is let go
const CH_WALK_KEEP = 4.5, CH_WALK_KEEP_T = 0.15, CH_WALK_HOLD = 3.5, CH_WALK_GRACE = 0.4, CH_WALK_SW = (45 * Math.PI) / 180;   // (and the most a swing may take meanwhile)
// CAM-WALKFAR: while he walks on ahead, each radian of a swing past CH_WALK_SW costs this much more (a swing that far turns the view
// across his own way: by the fort's south-west tower, walking down out of the passage, a 70° swing at the whole arm beat a
// 40° one at 0.8 of it and the view stood 70° off his back for a second; the reservoir pipe's volume up there had hidden
// that); bounded: at most +0.87 at the whole arm (70°), so a far swing there still beats an arm drawn in to 0.42 of it
// (+2.55); backing up toward the view, or standing, the costs are as before
const CH_K_SW_WALK = 2.0;
const CH_SIDE = [0.17, 0.35, 0.52], CH_STUCK_T = 0.3, CH_SIDE_HOLD = 4, CH_SIDE_OUT = 5, CH_FRESH_HOLD = 1.5, CH_SW_STILL = 0.3, CH_DOOR_T = 1.0, CH_DOOR_R = 3, CH_DOOR_OUT_V = 7, CH_DOOR_OUT_A = 18, CH_DOOR_OUT_T = 3;
const CH_CLUT = [[1.1, 1.0], [-1.1, 1.0], [2.6, 0.7], [-2.6, 0.7], [0, 2.4]];
// G1-CAM: after the arm is cut in out of something (the camera dropped under an eave with it) the view's tilt eases for
// CH_KEEP_EASE s instead of flattening in the frame, its look-at point drawn no nearer than CH_KEEP_K of the way
const CH_KEEP_EASE = 0.3, CH_KEEP_K = 0.4;
// CAM-STEADY (tests/camsteady.mjs, the Follow camera's reversals of height, tilt and heading):
//  - CH_IN_KEEP: the arm comes in toward the least arm wanted over the last CH_IN_KEEP s. The wanted arm read along a
//    house flickers by metres frame to frame (5.6, 10.0, 7.5, 6.9 m), and the in-cut, which stops in a frame (CH_IN_A),
//    went in, stopped, went in: with the ground's lift rising meanwhile the camera's height bobbed up and down within
//    0.1-0.3 s. Out it goes only after CH_HOLD as before, so this only keeps the way in one smooth move; a reading
//    already gone takes it no shorter than MIN-VIEW (by the fort's south-west tower a 2 m reading drew it in to 2.1 m).
//  - Over his head: leaving it, the arm under it starts from the length shown, not from the shorter arm it held beneath
//    (walking off a turn by Bug Street's pair it rose over his head and came back down within 0.6 s, the arm first in
//    from 3.9 to 3.2 m and then out again); from a longer low arm into the risen arm (CH_HIGH_*) tilt and arm move
//    together (tilt first, the camera rose a metre and dropped back within 0.3 s); over his head, turning, a lower tilt
//    waits CH_OVER_Q_HOLD s and a higher one CH_OVER_Q_UP s unless he is out of sight (turning on the spot by a house
//    the least tilt that sees him changed with the heading for a frame or two, the camera bobbing by inches).
//    CH_HIGH_HYST: the risen longer arm (CH_HIGH_*) is left for the low one only when that is this much longer than
//    CH_WALK_KEEP (the two took turns as the low arm read 4.4 / 4.5 m).
//  - CH_EL_MAX_DOOR: just out of a door, held at his back (CAM-DOORS) over the house's roof, the view looks down no
//    steeper than this (CH_EL_MAX elsewhere), his chest still kept CH_EL_KEEP_DOOR inside the frame's foot: out of
//    Twinsen's door it stood at 46° for 3.3 s. Held at his back, the door's rule lets go while he stands only when the
//    view is pressed against what is behind him (over his head at MIN-VIEW's least or steeper, CH_OVER_*: the
//    spaceport's hull), not on the risen arm over a house's roof (CH_HIGH_*): from that view out of Twinsen's house it
//    swung 60° round him while he stood still.
//  - CH_BACK_WAIT: a swing taken while he walked comes back while the chase turns the same way, or once the chase has
//    stood still CH_SW_STILL s, or after CH_BACK_WAIT s at the most — no longer at once against the chase's own turn (the
//    view went out one way and straight back the other: heading reversals over his own on the pier, the door route and
//    the Modern street). A walk's swing out against the chase's turn waits until the chase turns slower than
//    CH_WALK_OUT_V rad/s (0.5 before: walking round a house's corner the view swung out 50° one way while the chase still
//    turned him the other).
//  - CH_WALK_SEE: walking on ahead with his back blocked, no look round when his back is clear at the whole arm at
//    either of these times on along his walk (_walkClears): he walks clear of it. CH_SW_PART: walking, a new swing the
//    same way as the one under way and less than this short of it keeps the one it has.
const CH_IN_KEEP = 0.25, CH_OVER_Q_HOLD = 0.5, CH_OVER_Q_UP = 0.15, CH_WALK_OUT_V = 0.2, CH_WALK_SEE = [0.5, 1.0], CH_SW_PART = 0.26, CH_HIGH_HYST = 1.0, CH_EL_MAX_DOOR = (43.5 * Math.PI) / 180, CH_BACK_WAIT = 1.0;
const CH_SW_SMALL = 0.27, CH_BACK_WAIT_SMALL = 4, CH_FOLD_T = 0.5, CH_FOLD_D = 1.0, CH_BOB = 0.035;   // (CAM-RIDE: a walk's swing this small (rad) comes back on his next turn its way, at the latest after this long (s); CAM-FOLD: his back read this far on along his walk (s), or this far ahead of him pushed on (m); CAM-BOB: the height's backlash (m): _chaseClear, _chase)
const CH_SW_V = (70 * Math.PI) / 180, CH_SW_A = (160 * Math.PI) / 180, CH_RISE_V = 0.35, CH_RIM_EL = 0.96, CH_DIP_V = 1.0, CH_DIP_A = 5, CH_PREDIP = -0.25;
// the candidates, cheapest first: [swing, rise, cost]; at the full arm and 0.8 of it every swing to CH_SW_MAX; shorter, a
// coarser set to CH_SW_FAR (every other swing, a rise and the dips)
const CH_CANDS = (() => {
  const all = [], K = Math.round(CH_SW_FAR / CH_SW_STEP), K0 = Math.round(CH_SW_MAX / CH_SW_STEP);
  for (let k = -K; k <= K; k++) for (const r of CH_RISE) all.push([k * CH_SW_STEP, r, Math.abs(k) * CH_SW_STEP * CH_K_SW + Math.abs(r) * CH_K_RISE + (k < 0 ? 1e-4 : 0), Math.abs(k)]);
  all.sort((a, b) => a[2] - b[2]);
  return [all.filter((c) => c[3] <= K0 && c[1] > -0.3), all.filter((c) => c[3] % 2 === 0 && (c[1] === 0 || c[1] === 0.24 || c[1] < 0))];
})();
// CAM-CLEAR-2, a dialogue under Follow (AUDIT-CH12 #13): Twinsen and whoever talks with him framed together, the camera
// beside his shoulder CH_TALK_ANG off the line between them (the side nearer the view first), CH_TALK_P up, far enough
// back that everyone stands inside CH_TALK_FIT of the frame, nobody in front of him (CH_TALK_SEP apart across it); into it and back out to the chase eased (CH_TALK_W, CH_TALK_IN s)
const CH_TALK_KEEP = 8, CH_HB_FIT = 0.85, CH_CROWD_NEAR = 4.5;   // (CH_HB_FIT, CAM-HANDBACK: the part of the frame a shot held after a talk keeps him inside: _framesHero)   // (CH_CROWD_NEAR: a bystander's head nearer the lens than this, in the frame, is in the way: _crowdIn)   // (CAM-AFTERTALK: the most the two-shot is kept after the dialogue while nobody moves, s: _talkShot)
const CH_TALK_ANG = [0.75, 1.0, 0.55, 1.25, 0.35, 1.5], CH_TALK_P = 0.32, CH_TALK_FIT = 0.72, CH_TALK_W = 2.6, CH_TALK_IN = 1.1, CH_TALK_SEP = 0.22;
// G1-CAM: where none of those is clear, the search all round them: the arm's lengths (of the first one's), its tilts, and
// what a flaw costs (someone in front of him; a face behind a post, a rail or an arch's leg; a face hidden; the view
// crossing the line between him and them, which swaps who stands left and right)
const CH_TALK_K = [1, 1.3, 0.8, 1.65], CH_TALK_PS = [CH_TALK_P, 0.5], CH_TALK_K_SEP = 3, CH_TALK_K_PART = 4, CH_TALK_K_HID = 8, CH_TALK_K_LINE = 1.5, CH_TALK_CUT = (60 * Math.PI) / 180;
// FACE-2 (P86, FULL-TEST §3.2: Zoé's head 73 px at 1280×720, curious ≈ concerned, Twinsen's face never seen): the two-shot
// favours the face that speaks — the camera on the listener's side of the pair, FV_ANG off the line from the speaker to
// them (both on the side of the line the view already stands on: who stands left and right never swaps), at the distance
// where the speaker's head (0.54 m a unit of scale) is FV_HEAD of the frame's height, FV_Q up; the speaker's face at most
// FV_FACE from looking at the lens (three-quarter), nobody's head over it, every head over the dialogue box, the
// speaker's triangle under the frame's top, never nearer FV_NEAR to anyone, a listener's head in the frame or out of it
// (half cut at its edge, it costs most). When Twinsen speaks, the reverse: over the
// other's shoulder at his face. Calm: a change of speaker cuts to the other side only once a shot has been held FV_HOLD s,
// and only in the first FV_LATE s of a line; when the talk ends it is back on his side before the chase takes over.
// FV_CHECK s into a shot it looks once more: someone who was still stepping when it was set (more than FV_MOVED m since),
// or a face that has not turned to the talk (a pair chatting on a bench), gets the shot set again from where they are.
const FV_HEAD = 0.18, FV_ANG = [0.62, 0.5, 0.76, 0.38, 0.9, 1.05], FV_K = [1, 1.12, 0.9, 1.28, 1.5], FV_Q = [0.2, 0.3, 0.12], FV_FACE = 1.25, FV_NEAR = 1.7, FV_HOLD = 2.2, FV_LATE = 2.5, FV_MIX = [0.3, 0.42], FV_CHECK = 0.8, FV_MOVED = 0.3, FV_FG = 3, FV_FG_PAD = 0.45, FV_K_FG = 0.3;
// FACE-3 (the leftovers of FACE-2):
// (1) a prop drawn with no collider of its own — the yard's Bug St. sign: a board 1.1 m wide on a post whose collider is
//     0.12 m round, over his chest and waist in dialogue-scenes' D2/D3 — is seen by the shot search too: the meshes drawn
//     within FV_PROP_NEAR m of the favoured face (camRig.propsNear, main.js: none of a character's, none more than
//     FV_PROP_R m round nor less than FV_PROP_MIN), each by its own box in its own space padded FV_PROP_PAD m, gathered
//     once a talk (again once the face is FV_PROP_MOVE m from where they were gathered) and asked only in the shot search:
//     along _fgClutter's foreground lines (a hit FV_K_PROP times a collider's), and along the whole line to the speaker's
//     face (a hit there: no such shot).
// (2) someone serving from inside a booth (Corla in the ticket kiosk, whose one collider is the whole booth, so every line
//     to her face ended in it): a box collider round the face, no wider than FV_BOOTH_R, whose side nearest the way she
//     keeps facing (her placement's) is taken as the open one; a shot sees her only from within FV_HATCH of that side's
//     normal, through that side FV_HATCH_EDGE m in from its ends, and from near her face's height (tilts FV_HATCH_Q, the
//     line rising at most FV_HATCH_RISE to the lens: the kiosk's awning hangs at her brow, the collider knows nothing of
//     it); its lines then pass the booth's own collider.
// (3) the Fixed (LBA2) and Free cameras: a talk out of doors takes the same favoured shot over them (_talkOver), eased in
//     and out as under Follow (the 1997 look's cuts: cut in and out), and the camera chosen is left as it was: it runs on
//     under the shot from its own view of the frame before, and is exactly that view again once the talk is over.
const FV_WAIST = -0.85, FV_FG_DY = [0, -0.6, FV_WAIST, -1.1];   // (FACE-3: _fgClutter's lines, under the face's middle a unit of scale; the waist's for the props alone)
const FV_PROP_NEAR = 7, FV_PROP_R = 1.6, FV_PROP_MIN = 0.1, FV_PROP_PAD = 0.15, FV_PROP_MOVE = 1.5, FV_K_PROP = 4, FV_BOOTH_R = 2.5, FV_HATCH = 0.75, FV_HATCH_EDGE = 0.2, FV_HATCH_Q = [0.04, 0, 0.08], FV_HATCH_RISE = 0.1;
// CAM-SIGNPOST (the yard's LIGHTHOUSE · SQUARE signpost, citydress.js: Twinsen's line framed behind its LIGHTHOUSE arrow,
// he showed only as the see-through silhouette; captures/twinsen-zoe-look/sheets/game-talk.jpg). The dressing's signposts,
// notice boards and lamps are merged into one mesh a 40-64 m cell (citydress.js Kit + mergeStatic; island.js's signposts a
// 24 m cell), far over FV_PROP_R, and their collider is the post alone (0.2 m round): neither FACE-3's props nor the
// colliders knew the boards. Now round each thin post near the talk — a collider of type cyl, at most FV_POST_RMAX m
// round, standing FV_POST_H m over the terrain, no tree (no `sight`) — what is drawn in the merged meshes (over FV_PROP_R)
// within FV_POST_R m of its axis, from FV_POST_DN m under its top to FV_POST_UP over it, is a prop too: its triangles
// sampled every FV_VOX_STEP m into cells of FV_VOX m, each marked with its neighbours (≈ FV_PROP_PAD) — none with an edge
// over FV_VOX_EDGE m, none whose middle is in something solid (_solidAt, FV_PROP_PAD: a wall, a house's stones, a pot, the
// ground), which the colliders, the volumes and the terrain already answer for. Read once a post (the dressing is
// static: _postVox), asked with the other props: the shot search's foreground lines (the waist's, FV_WAIST, included)
// and its line to the speaker's face; and a listener in the frame whose face is behind a prop (its own box or cells,
// unpadded) costs CH_TALK_K_PART.
const FV_POST_RMAX = 0.3, FV_POST_H = [1.5, 4.5], FV_POST_R = 1.3, FV_POST_DN = 1.4, FV_POST_UP = 0.4, FV_VOX = 0.1, FV_VOX_STEP = 0.07, FV_VOX_EDGE = 1.8;
// CAM-SIGNPOST: a grid of cells (x fastest, then z, then y: n = [nx, ny, nz]) grown by one cell along each axis in turn
// (the 27 round each marked cell)
function dilate(v, n) {
  const [nx, ny, nz] = n, t = new Uint8Array(v.length);
  for (const [st, len] of [[1, nx], [nx, nz], [nx * nz, ny]]) {
    t.set(v);
    for (let i = 0; i < v.length; i++) {
      if (t[i]) continue;
      const p = Math.floor(i / st) % len;
      if ((p > 0 && t[i - st]) || (p < len - 1 && t[i + st])) v[i] = 1;
    }
  }
}
// critically damped spring, exact for a target held over the step (so it reads the same at any frame rate)
function spring(o, k, target, w, dt) {
  const e = o[k] - target, t1 = o['v' + k] + w * e, ex = Math.exp(-w * dt);
  o[k] = target + (e + t1 * dt) * ex;
  o['v' + k] = (o['v' + k] - w * t1 * dt) * ex;
}

// BUG-WALL: everything solid within CLEAR_R round the camera counts: the terrain (a ring of samples, each needing
// less height the further out it is: 1.5 m straight under it as before, 0.3 m at CLEAR_R), the colliders and VP-10's
// scenery volumes (each needing its top + CLEAR_TOP, weighted from in full within CLEAR_IN down to nothing at CLEAR_R,
// so walking the view up to something lifts it smoothly instead of popping). A collider more than LIFT_MAX above the
// camera (the lighthouse, a fortress wall) is not risen over: the camera is drawn in along its line to the look-at
// point until it stands CLEAR_IN clear of it, as the free camera does.
// The remaster follow eases the comfortable margins in (rates LIFT_UP_W / LIFT_DOWN_W 1/s, at most LIFT_V m/s and
// LIFT_A m/s², looking LIFT_AHEAD s down its own way) over a floor of HARD × them (the terrain within HARD_R only):
// the least it may ever come to a surface, held at once.
const CLEAR_R = 1.6, CLEAR_IN = 0.45, CLEAR_TOP = 0.5, LIFT_MAX = 4, HARD = 0.25, HARD_R = 0.8, LIFT_UP_W = 8, LIFT_DOWN_W = 2.5, LIFT_V = 5, LIFT_A = 7, LIFT_AHEAD = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25];
// ROCK FACES (the LBA view only): where the terrain beside the camera climbs more than CLIFF_CAP above it (Hamalayi's mountain
// wall: 3-20 m per metre, 30-70 m high), the view is not risen over — the eased lift (LIFT_V) cannot climb it, and the least
// margins popped it up the face 1.4 m a frame — but drawn in on its arm to CLIFF_A m (the first of the swing k) and then
// tipped up to CLIFF_P over the look-at point (the rest, overlapping: LBA2's forced camera looking down on him), by the least that
// stands it CLIFF_R m off the face. The swing's amount k (0..1) is eased (CLIFF_K_V /s, CLIFF_K_A /s²) toward the most it will need over the lift's
// own look-ahead, so it starts before the wall and slows into it as it slows out of it. The look-at point's own lead stops
// short of a face (CLIFF_R_F off it) too: it would stand in the rock the view is lifted from.
const CLIFF_CAP = 3, CLIFF_R = 2.2, CLIFF_R_F = 1.2, CLIFF_P = 1.5, CLIFF_A = 5.5, CLIFF_STEP = 0.1, CLIFF_K_V = 0.4, CLIFF_K_A = 0.3;
const CLIFF_K_M = 4, CLIFF_K_H = 0.02;   // (CAM-LURCH: the most the swing accelerates the camera itself, m/s²; the step its path is read with: _lba)
const FACE_DIRS = Array.from({ length: 12 }, (_, i) => [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)]);
const RING = [0.4, 0.8, 1.2, 1.6].flatMap((r) => Array.from({ length: 12 }, (_, i) => [r, Math.sin((i * Math.PI) / 6) * r, Math.cos((i * Math.PI) / 6) * r]));
const CORNERS = [[-CLEAR_R, -CLEAR_R], [CLEAR_R, -CLEAR_R], [-CLEAR_R, CLEAR_R], [CLEAR_R, CLEAR_R]];
const clearW = (s) => (s <= CLEAR_IN ? 1 : s >= CLEAR_R ? 0 : smoothstep(CLEAR_R, CLEAR_IN, s));
const hardW = (s) => (s <= 0.2 ? 1 : s >= HARD_R ? 0 : smoothstep(HARD_R, 0.2, s));   // (the least margins: only what is close)
// how far (x, z) lies outside a collider's footprint (0 inside)
function outside(c, x, z) {
  const dx = x - c.x, dz = z - c.z;
  if (c.type === 'cyl') return Math.max(0, Math.hypot(dx, dz) - c.r);
  const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
  return Math.hypot(Math.max(0, Math.abs(lx) - c.hw), Math.max(0, Math.abs(lz) - c.hd));
}
// (GC-STREET: a collider or a volume already looked at in this query carries the query's stamp (`_cam`, set to 0 when it is
//  added: physics.js, occlude.js); was a shared Set, whose clear() made a new table and whose adds grew it again, a dozen
//  queries a step: the largest garbage of the camera's clearance)
// (PADCAM-2312: how far (x, z) is from a scenery volume's footprint, and its top at the footprint's nearest point: [m, y])
const _vol2 = [0, 0];
function volAt(occ, v, x, z) {
  const dx = x - v.x, dz = z - v.z;
  if (v.kind === 'rev') {
    const r = Math.hypot(dx, dz), k = r > v.R ? (v.R - 1e-6) / r : 1;
    _vol2[0] = Math.max(0, r - v.R); _vol2[1] = occ.topAt(v, v.x + dx * k, v.z + dz * k);
  } else {
    const lx = dx * v.cos - dz * v.sin, lz = dx * v.sin + dz * v.cos, cx = clamp(lx, -v.hw, v.hw);
    _vol2[0] = Math.hypot(lx - cx, lz - clamp(lz, -v.hd, v.hd)); _vol2[1] = v.y1 - v.slope * Math.abs(cx);
  }
  return _vol2;
}
let _stamp = 0;
const _tvT = new THREE.Vector3();   // (_free's look ahead)
const _tall = [];   // (_keepOut's colliders too tall to rise over)
const _cells = [], NO_SKIP = new Set(), NONE_V = [], _near3 = [], _inF = [];
// TALKSEARCH-2412 (row 537, docs/lba-maturity/STUTTER-2212.md; `?talksearch=old`): opening a talk took 35-75 ms in one frame at
// a laptop's speed: the search for its shot asked half of its questions twice. A spot comes up once for each aim (FV_MIX)
// and again on every try, and what it is asked - its height over the ground, the walls, the lines to the faces, the
// things near the lens - does not depend on the aim. Now a spot's answers are kept for that one search (_favPose); the
// solids round a spot are gathered once, not at every sample of its eight foreground lines (_fgClutter); and a post's
// boards are found through the grid the rays already use, not by reading every triangle of the town (_postProps).
// Which questions decide, their order and the sum are as they were: the same shot to the last digit (tests/talksearch2412.mjs)
const TALKSEARCH = !(typeof location !== 'undefined' && /[?&]talksearch=old\b/.test(location.search));
const _fgCell = [], _fgKey = [];   // (the solids near a spot, by the collider grid's cell: _fgClutter)
const _postVox = new WeakMap();   // (CAM-SIGNPOST: a post's collider → its boards' cells, or null: _postProps)
// G1-CAM (cost): the scenery volumes by camera.js's own grid of VG m cells (numeric keys; occlude.js's near() builds a
// string key at every call, ~70 ns, and the Follow camera's sight lines read it at hundreds of samples a frame). Volumes
// are added once and never move, so the grid is built again only when the list grows. Any volume whose footprint holds
// a point is filed under that point's cell here as in occlude.js's grid: a test that needs the point inside the footprint
// reads the same answer from either.
const VG = 4, _vgrids = new WeakMap(), vkey = (i, j) => (i * 73856093) ^ (j * 19349663);
function vgrid(occ) {
  let G = _vgrids.get(occ);
  if (!G || G.n !== occ.list.length) {
    G = { n: occ.list.length, map: new Map() };
    for (const v of occ.list) {
      const R = v.kind === 'rev' ? v.R : Math.hypot(v.hw, v.hd);
      for (let i = Math.floor((v.x - R) / VG); i <= Math.floor((v.x + R) / VG); i++) for (let j = Math.floor((v.z - R) / VG); j <= Math.floor((v.z + R) / VG); j++) {
        const k = vkey(i, j);
        let a = G.map.get(k);
        if (!a) G.map.set(k, (a = []));
        if (!a.includes(v)) a.push(v);
      }
    }
    _vgrids.set(occ, G);
  }
  return G.map;
}
const vnear = (occ, x, z) => vgrid(occ).get(vkey(Math.floor(x / VG), Math.floor(z / VG))) || NONE_V;
// (how far (x, z) lies from the segment a → b, across the ground)
function segDist(x, z, ax, az, bx, bz) {
  const ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz, t = L2 > 0 ? clamp(((x - ax) * ux + (z - az) * uz) / L2, 0, 1) : 0;
  return Math.hypot(x - ax - ux * t, z - az - uz * t);
}
const _segCols = [], _segVols = [], _segSeen = new Set();
const _pass = [[0, false], [0, true]], SOLID_PASS = (gap) => { _pass[0][0] = gap; _pass[1][0] = gap + CH_PIPE; return _pass; };
const RIM5 = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], GAP4 = [[-1, -1], [1, -1], [-1, 1], [1, 1]], GAP11 = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [0.7, 0, 0.7], [0.7, 0, -0.7], [-0.7, 0, 0.7], [-0.7, 0, -0.7]];

// TALKRAY-512 (GEN-323 / P-C, row 77; feedback-guard TALKVIEW ch10: Marda's face behind a street lamp's head 1 m from the
// lens): the shot search's props leave out the merged batches (main.js propsNear: a lamp's head, an awning, a crate stack
// merged into a town's draw batch). The shot it settles on is now tried against them too, by the real triangles: rays
// from the lens to four points of the speaker's face; with 2 of them cut the search runs again without that spot (at
// most TR_TRIES times; nothing clear: the last one, as before). A few rays a talk, not a frame. `?talkray512=old`: as before
const TR_PTS = [[0, 0], [0.09, 0], [-0.09, 0], [0, 0.12]];
const TALKRAY512 = !(typeof location !== 'undefined' && /[?&]talkray512=old\b/.test(location.search)), TR_TRIES = 3, TR_BAN = 0.6;
// PX-613C #13 (PX-AUDIT-612, chapter 2: Doran's two-shot at the harbour split down the middle by a lamp pole 0.7 m from
// Twinsen): the search's foreground lines run from the lens to each face, so a thin pole standing between the two faces
// on screen crossed none of them and cost nothing. Now a thin upright (a cylinder collider of at most SP_R m, standing
// from below the chests to above the heads, within SP_NEAR m of the favoured face) that is nearer than SP_BACK m past the
// farther face and stands on screen between two faces in the frame (its own width and SP_PAD added; a big listener whose
// face is off the frame counts by his chest at the frame's edge) costs CH_TALK_K_HID, or half that where it stands behind
// a body (within its chest, SP_BODY) or in the outer fifth of the gap: a clear shot is taken where there is one; where
// none is, the shot is as before. A new speaker keeps the shot in use when the new one would split more and his face is
// already in it. `?talksplit613c=old`: as before.
const TALKSPLIT613C = typeof location === 'undefined' || !/[?&]talksplit613c=old\b/.test(location.search);
// TALK-613 (ch09 TALKVIEW zr_yarra, intermittent): a talk's shot is searched for in its first frame, with the faces where
// they are then. Someone resting (Yarra in her dwell by the spaceport's building) stands up over the next third of a
// second, the face 0.4 m higher — and from the spot found for it lower down, a merged batch now covers it (TALKRAY-512
// asks the batches only at the search). The one check FV_CHECK s on also asks that: the face behind a batch from the
// held shot, it is searched for again, as when they moved. ?talk613=old: as before
const TALK613 = typeof location === 'undefined' || !/[?&]talk613=old\b/.test(location.search);
// TALKCUT-613 (feedback-guard TALKVIEW, intermittent: ch04 Lumi at her loom cut by a draw batch). Lumi stands 0.85 m
// behind her loom, facing it: every favoured shot sees her face through the loom's box (_propOver), so _favPose finds
// none and the talk takes _talkPose's two-shot, which never asked the merged batches (TALKRAY-512 is the favoured
// search's) and was never looked at again (FV_CHECK is the favoured shot's). Seen by a player she works bent into the
// loom (workhands.js), her face just under its top bar, and the two-shot taken from the side the camera stood on before
// the talk framed her through it (the flake: where the camera was, and whether she had been seen). Now the two-shot
// search asks the batch rays for every face in it (a spot with a face behind one skipped in its first pass, CH_TALK_K_HID
// each in its second), and a two-shot is looked at once FV_CHECK s on, as the favoured one is, and searched again with
// the faces where they are then (she stands and turns to him once her line opens). The batch rays' list (main.js
// camRig.batches) also gives the merged meshes outside the draw batches that are too big for the props (FV_PROP_R):
// Citadel's townMerged, an area's mergeStatic — asked by nothing before (ch10's Brix under a shop window's awning; his
// head is inside it at his round's stop, which no shot can mend) — and a favoured shot behind one costs CH_TALK_K_HID
// in its search (a clear one wins; the bans after the search stay as before). `?talkcut613=old`: as before
export const TALKCUT613 = typeof location === 'undefined' || !/[?&]talkcut613=old\b/.test(location.search);
// CAMSCENE-613 wave 1 (owner's rule J: in every conversation Twinsen and the speaker are both seen, nothing in front of
// them): the favoured two-shot asked the merged batches (TALKRAY-512, TALKCUT-613) over the favoured face only, so a
// shot on the speaker could stand behind a stall's post or a booth's wall that covered him, the listener (ch5 Mother
// Tarra by the Kesh stalls: a board across his chest and head; tests/camscene613w1.mjs). Now a listener's face in the
// frame behind a merged mesh costs as the speaker's does, the search tries again from elsewhere as for the speaker's,
// and the look once a moment into the shot (FV_CHECK) asks his face too. `?camscene613w1=old`: as before
export const CAMSCENE613W1 = typeof location === 'undefined' || !/[?&]camscene613w1=old\b/.test(location.search);
// CAMSCENE-613 wave 2 (chapters 7-18, tests/camscene613w2.mjs; docs/lba-maturity/CAMSCENE-AUDIT.he.md): the face search
// made cheaper (segHit512's kept world box, a search's batch rays asked once a spot: _favPose) and the changes listed
// where they are. `?camscene613w2=old`: as before
export const CAMSCENE613W2 = typeof location === 'undefined' || !/[?&]camscene613w2=old\b/.test(location.search);
// CAM-SPREAD (registry row 358, rule J carried to free play; tests/cam-spread.mjs): the "tilt" keep-out let go (CAM-EASE)
// also turns the view at most CH_KT_TURN rad/s round his pivot — let go next to him (3.2 m) after a fast swing it kept the
// swing's speed and the view's tilt dropped 23 degrees in a 1/30 s frame, in Ballastra's lower row stepping out from
// under the galleries. `?camspread=old`: as before
export const CAMSPREAD = typeof location === 'undefined' || !/[?&]camspread=old\b/.test(location.search);
const CH_KT_TURN = 4.5;   // (CAM-SPREAD: rad/s, ~260 degrees a second: the eased release's turn round his pivot at most this)
const BL_KEEP = 0.25;   // (CAMSCENE-613 w2: how long the list of merged batches is kept, s: _bl)
const _isoP = new THREE.Vector3(), ISO_PAIR_K = [0.44, 0.4];   // (FIGHT-1812c: the room view's foe kept inside these shares of the half-width, half-height: _iso)
// ROOMTALK-2312 (the owner, 23.12, Ilka's scene in the Temple of Bù: "the camera is from too high"): a talk in a room was
// seen from the walking view, 14 m of floor in the picture, and rose to 76 degrees when something hid a face. Now it comes in
// on the two of them (the nearer they stand, the closer), above the dialogue's box, and rises to 47 degrees at most.
// ?roomtalk=old
export const ROOMTALK = typeof location === 'undefined' || !/[?&]roomtalk=old\b/.test(location.search);
const ISO_PITCH = 0.58, ISO_TALK_Q = ROOMTALK ? [0.66, 0.74, 0.82] : [0.7, 0.82, 0.95, 1.08, 1.2, 1.32], _isoC = new THREE.Vector3(), _isoD = new THREE.Vector3();   // (CAMSCENE-613 w2: the room view's pitch, and the steeper ones a talk may take: _isoTalk)
const TC_NEAR = 30;   // (TALKCUT-613: the merged meshes asked are those whose box comes within this many m of the talk)
const SP_R = 0.35, SP_NEAR = 7, SP_PAD = 0.03, SP_BACK = 1.5, SP_BODY = 0.24;   // (SP_BODY: half a chest's width, x a body's scale)
const _trD = new THREE.Vector3(), _trQ = new THREE.Vector3(), _trR = new THREE.Vector3(), _trUp = new THREE.Vector3(0, 1, 0);
// TALKRAY-512: a merged batch's triangles in a 2 m grid over the ground (built the first time a ray asks, kept), so a
// ray from a talk shot's spot to a face tests the triangles of the cells it crosses, not the whole town (45k a batch:
// 15-37 ms a try by three's Raycaster, here a fraction of a millisecond)
const TR_CELL = 2, _trGrid = new WeakMap(), _trM = new THREE.Matrix4(), _trO = new THREE.Vector3(), _trL = new THREE.Vector3(), _trE1 = new THREE.Vector3(), _trE2 = new THREE.Vector3(), _trH = new THREE.Vector3(), _trS = new THREE.Vector3(), _trQ2 = new THREE.Vector3();
function trGrid(mesh) {
  let G = _trGrid.get(mesh.geometry);
  if (G && !(TALKCUT613 && G.v !== mesh.geometry.attributes.position.version)) return G;   // (TALKCUT-613: a merged mesh whose vertices move — a rag — is read again once they did)
  const g = mesh.geometry, P = g.attributes.position.array, ix = g.index?.array, n = ix ? ix.length / 3 : P.length / 9, cells = new Map();
  if (TALKSEARCH) {   // (TALKSEARCH-2412: the same triangles in the same cells in the same order, counted first and then filed into one list)
    const x0 = new Int32Array(n), z0 = new Int32Array(n), w = new Uint8Array(n), d = new Uint8Array(n);   // (w, d: how many cells wide and deep; 0: filed nowhere)
    let ax = Infinity, bx = -Infinity, az = Infinity, bz = -Infinity;
    for (let t = 0, i = 0; t < n; t++, i += 3) {
      const a = (ix ? ix[i] : i) * 3, b = (ix ? ix[i + 1] : i + 1) * 3, c = (ix ? ix[i + 2] : i + 2) * 3, xa = P[a], xb = P[b], xc = P[c], za = P[a + 2], zb = P[b + 2], zc = P[c + 2];
      const p0 = Math.floor((xa < xb ? (xa < xc ? xa : xc) : xb < xc ? xb : xc) / TR_CELL), p1 = Math.floor((xa > xb ? (xa > xc ? xa : xc) : xb > xc ? xb : xc) / TR_CELL);
      const q0 = Math.floor((za < zb ? (za < zc ? za : zc) : zb < zc ? zb : zc) / TR_CELL), q1 = Math.floor((za > zb ? (za > zc ? za : zc) : zb > zc ? zb : zc) / TR_CELL), nx = p1 - p0 + 1, nz = q1 - q0 + 1;
      if (!(nx * nz <= 64)) continue;
      x0[t] = p0; z0[t] = q0; w[t] = nx; d[t] = nz;
      if (p0 < ax) ax = p0; if (p1 > bx) bx = p1; if (q0 < az) az = q0; if (q1 > bz) bz = q1;
    }
    const W = bx - ax + 1, D = bz - az + 1;
    if (W > 0 && D > 0 && W * D <= 1048576) {   // (a mesh over 2 km both ways: as before)
      const at = new Int32Array(W * D + 1);
      for (let t = 0; t < n; t++) { const m = w[t]; if (!m) continue; const c0 = (x0[t] - ax) * D + z0[t] - az; for (let i = 0, f = d[t]; i < m; i++) for (let j = 0; j < f; j++) at[c0 + i * D + j + 1]++; }
      for (let i = 1; i < at.length; i++) at[i] += at[i - 1];
      const L = new Int32Array(at[W * D] * 3), to = at.slice();
      for (let t = 0; t < n; t++) { const m = w[t]; if (!m) continue; const c0 = (x0[t] - ax) * D + z0[t] - az, a = ix ? ix[t * 3] : t * 3, b = ix ? ix[t * 3 + 1] : t * 3 + 1, c = ix ? ix[t * 3 + 2] : t * 3 + 2; for (let i = 0, f = d[t]; i < m; i++) for (let j = 0; j < f; j++) { const k = to[c0 + i * D + j]++ * 3; L[k] = a; L[k + 1] = b; L[k + 2] = c; } }
      const get = (key) => { let v = cells.get(key); if (v !== undefined) return v; const cz0 = ((key % 100003) + 100003) % 100003, cz = cz0 > 50001 ? cz0 - 100003 : cz0, i = (key - cz) / 100003 - ax, j = cz - az; v = null; if (i >= 0 && i < W && j >= 0 && j < D) { const q = i * D + j; if (at[q + 1] > at[q]) v = L.subarray(at[q] * 3, at[q + 1] * 3); } cells.set(key, v); return v; };
      G = { cells: { get }, P, v: g.attributes.position.version, ys: new Map() }; _trGrid.set(mesh.geometry, G); return G;
    }
  }
  for (let t = 0; t < n; t++) {
    const a = ix ? ix[t * 3] : t * 3, b = ix ? ix[t * 3 + 1] : t * 3 + 1, c = ix ? ix[t * 3 + 2] : t * 3 + 2;
    const x0 = Math.floor(Math.min(P[a * 3], P[b * 3], P[c * 3]) / TR_CELL), x1 = Math.floor(Math.max(P[a * 3], P[b * 3], P[c * 3]) / TR_CELL);
    const z0 = Math.floor(Math.min(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]) / TR_CELL), z1 = Math.floor(Math.max(P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]) / TR_CELL);
    if ((x1 - x0 + 1) * (z1 - z0 + 1) > 64) continue;   // (a ground sheet across many cells: no cover for a face)
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 100003 + z; let L = cells.get(k); if (!L) cells.set(k, (L = [])); L.push(a, b, c); }
  }
  G = { cells, P, v: g.attributes.position.version, ys: new Map() };   // (ys: CAMSCENE-613 w2, each cell's triangles' heights, made the first time a ray asks)
  _trGrid.set(mesh.geometry, G);
  return G;
}
// the ray (o, unit d) between near and far hits one of the mesh's triangles (either side)
const _trC = new THREE.Vector3(), _trBox = new THREE.Box3();
// CAMSCENE-613 w2 (TALKRAY-512 check C: the search's added cost 2.3 ms at the median, over its 2 ms): a batch's world box
// and inverse matrix kept with it, read again only once its matrix changed (they were worked out for every ray: 4 rays
// a face, every batch near the talk); the cells a ray crosses follow each other, so the last one stands for the set
const _trWB = new WeakMap();
function trWorld(mesh) {
  const e = mesh.matrixWorld.elements;
  let W = _trWB.get(mesh);
  const pv = mesh.geometry.attributes.position?.version ?? 0;   // (a merged mesh whose vertices move — a rag —: its box again, as trGrid's)
  if (W) { let same = W.pv === pv && W.bb === mesh.geometry.boundingBox; for (let i = 0; i < 16 && same; i++) same = W.e[i] === e[i]; if (same) return W; }
  const g = mesh.geometry; if (!g.boundingBox || (W && W.pv !== pv)) g.computeBoundingBox();
  if (!W) _trWB.set(mesh, (W = { e: new Float64Array(16), box: new THREE.Box3(), inv: new THREE.Matrix4(), bb: null, pv: 0 }));
  W.e.set(e); W.bb = g.boundingBox; W.pv = pv; W.box.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld); W.inv.copy(mesh.matrixWorld).invert();
  return W;
}
function segHit512(mesh, o, d, near, far) {
  // (the batch's box, in the world, nowhere near the ray: no grid built for it)
  let box = _trBox, W = null;
  if (CAMSCENE613W2) { W = trWorld(mesh); box = W.box; }
  else { const g = mesh.geometry; if (!g.boundingBox) g.computeBoundingBox(); _trBox.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld); }
  _trC.copy(o).addScaledVector(d, far);
  if (Math.max(o.x, _trC.x) < box.min.x || Math.min(o.x, _trC.x) > box.max.x || Math.max(o.y, _trC.y) < box.min.y || Math.min(o.y, _trC.y) > box.max.y || Math.max(o.z, _trC.z) < box.min.z || Math.min(o.z, _trC.z) > box.max.z) return false;
  const G = trGrid(mesh), P = G.P;
  if (W) _trM.copy(W.inv); else _trM.copy(mesh.matrixWorld).invert();
  _trO.copy(o).applyMatrix4(_trM); _trL.copy(o).addScaledVector(d, far).applyMatrix4(_trM);
  const ld = _trL.sub(_trO), len = ld.length(); if (len < 1e-6) return false;
  ld.multiplyScalar(1 / len);
  const k0 = near * (len / far), seen = W ? null : new Set();
  const steps = Math.ceil(len / (TR_CELL * 0.25)) + 1;
  let last = NaN;
  for (let i = 0; i <= steps; i++) {
    const t = (len * i) / steps, cx = Math.floor((_trO.x + ld.x * t) / TR_CELL), cz = Math.floor((_trO.z + ld.z * t) / TR_CELL), key = cx * 100003 + cz;
    if (seen ? seen.has(key) : key === last) continue;
    if (seen) seen.add(key); else last = key;
    const L = G.cells.get(key); if (!L) continue;
    // (CAMSCENE-613 w2: only the triangles whose heights meet the ray's while it may be in this cell: from a step before
    //  this sample (it came in after the last one) to as far as a cell's diagonal takes it across the ground, a step
    //  more on each side for a corner cell the samples stepped over. A roof over the faces, the ground under them: not
    //  tried. The same hits; fewer tries)
    let Y = null, ylo = 0, yhi = 0;
    if (W) {
      Y = G.ys.get(key);
      if (!Y) { Y = new Float32Array((L.length / 3) * 2); for (let j = 0, m = 0; j < L.length; j += 3, m += 2) { const ya = P[L[j] * 3 + 1], yb = P[L[j + 1] * 3 + 1], yc = P[L[j + 2] * 3 + 1]; Y[m] = Math.min(ya, yb, yc); Y[m + 1] = Math.max(ya, yb, yc); } G.ys.set(key, Y); }
      const st = len / steps, hs = Math.hypot(ld.x, ld.z), tA = Math.max(0, t - 2 * st), tB = Math.min(len, t + st + (TR_CELL * 1.415) / Math.max(hs, 1e-4));
      const yA = _trO.y + ld.y * tA, yB = _trO.y + ld.y * tB;
      ylo = Math.min(yA, yB) - 1e-3; yhi = Math.max(yA, yB) + 1e-3;
    }
    for (let j = 0; j < L.length; j += 3) {
      if (Y && (Y[(j / 3) * 2 + 1] < ylo || Y[(j / 3) * 2] > yhi)) continue;
      const a = L[j] * 3, b = L[j + 1] * 3, c = L[j + 2] * 3;
      _trE1.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); _trE2.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]);
      _trH.crossVectors(ld, _trE2); const det = _trE1.dot(_trH);
      if (Math.abs(det) < 1e-9) continue;
      const f = 1 / det; _trS.set(_trO.x - P[a], _trO.y - P[a + 1], _trO.z - P[a + 2]);
      const u = f * _trS.dot(_trH); if (u < 0 || u > 1) continue;
      _trQ2.crossVectors(_trS, _trE1); const v = f * ld.dot(_trQ2); if (v < 0 || u + v > 1) continue;
      const tt = f * _trE2.dot(_trQ2);
      if (tt > k0 && tt < len) return true;
    }
  }
  return false;
}
const _f3 = new THREE.Vector3(), _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _cd = new THREE.Vector3(), _e = new THREE.Vector3(), _t = new THREE.Vector3(), _os = new THREE.Vector3();
const _pb = new THREE.Vector3(), _ph = new THREE.Vector3();   // (PIPE-CAM: backArm's view and his place there)
const _hbL = new THREE.Vector3(), _hbA = new THREE.Vector3(), _hbP = new THREE.Vector3(), _hbQ = new THREE.Vector3();   // (LIFTCAM-244: the hand-back's aim points, its tried poses)
// LBA2's forced camera: the look-ahead shrinks with the sine of the pitch above the view's own, to nothing at 90°
const aheadK = (p, p0) => (p <= p0 + 1e-4 ? 1 : clamp(1 - (Math.sin(p) - Math.sin(p0)) / (1 - Math.sin(p0)), 0, 1));

export class CameraRig {
  constructor(camera, terrain, physics) {
    this.cam = camera;
    this.terrain = terrain;
    this.physics = physics;
    this.occDist = 99;
    this.mode = 'lba';
    this.view = 0;
    this.cut = false;
    this.yaw = Math.PI * 0.85;
    this.pitch = 0.42;
    this.dist = 10;
    this.target = new THREE.Vector3();
    this.look = new THREE.Vector3();
    this.shakeT = 0;
    this.idleT = 0;
    this.hiddenT = 0;
    this.override = null; // {pos, look} for cutscenes
    this.easeBack = LIFTCAM244;   // (LIFTCAM-244: handBack() eases; false: it cuts, as before)
    this._hb = null;              // (LIFTCAM-244: the hand-back in progress)
    this.occ = null;      // () → the scenery volumes in force (Citadel outdoors), or null (main.js)
    this.relative = false; // () → true when the controls are camera-relative (Modern): the free orbit never turns by itself (main.js)
    this.returns = null;   // (PADCAM-2312) () → true while Free may come round behind him by itself: the setting on, no fight, no throw (main.js)
    this.lockOn = null;    // () → the locked target's position, or null: the Follow camera frames both (main.js)
    this.isoPair = null;   // (FIGHT-1812c) () → a second point a room's fixed view keeps in the frame with him (a boss he fights there), or null: _iso
    this.aimHold = null;   // () → true while the ball is held and aimed with the mouse cursor: the Follow camera keeps its heading (main.js)
    this.talk = null;      // () → the positions of those talking with him in a dialogue, or null: Follow frames them together (main.js)
    this.speaker = null;   // (FACE-2) () → who speaks now: 'hero', a talker's position (one of talk()'s), or null (main.js)
    this.faceOf = null;    // (FACE-2) (position) → { x, y, z: the head's middle, s: the body's scale, yaw: the way a seated face keeps, or null: it turns to the talk, now: the way it faces now, home: the way its placement faces (FACE-3) } or null (main.js)
    this.propsNear = null; // (FACE-3) (x, z, r, rMax, rMin) → the meshes drawn within r m of (x, z), rMin..rMax m round, none of a character's (main.js): the shot search's props
    this.base = new THREE.Vector3();   // (CAM-2: where the camera stands before a shake's tremor; tests/lib/camrec.js)
    // CAM-2: what moved the view this frame (tests/camsteady.mjs reads it; a few numbers, always kept)
    this.why = { mode: '', follow: 0, box: 0, swing: 0, swingBy: '', rise: 0, lift: 0, keep: 0, dist: 0, auto: 0, user: 0, occ: 0, ground: 0, snap: false };
    this.lba = { init: false, focus: new THREE.Vector3(), goal: new THREE.Vector3(), yaw: 0, goalYaw: 0, goalPitch: 0, behind: false, view: 0, clear: true };
  }

  // CAM-FOLLOW: the Follow camera's distance and height (Settings → Camera distance: near, medium, far)
  setFollowDistance(d) { this.chName = CH_DIST[d] ? d : 'medium'; this.chDist = CH_DIST[d] ?? CH_DIST.medium; this.chEase = false; this.isoMax = ISO_MAX[d] ?? ISO_MAX.far; }
  setMode(m) { this.mode = m === 'free' || m === 'follow' ? m : 'lba'; this.lba.init = false; this._back = null; if (this.fr) this.fr.init = false; if (this.ch) this.ch.init = false; }
  // Interiors: fixed isometric view rotated 45°, like LBA2's indoor scenes.
  setIso(room) { this.iso = room; this.snap(); }
  // a scene change (a door, an exit, travel, a load, a respawn): the next frame starts the new shot outright, behind
  // the fade, in every mode — never a glide from where the camera was (BUG-WALL, the user on 0.31.0: "when I leave
  // the house, the camera runs across the water": the rooms stand 1 km east of Citadel, out over the sea, and a
  // smoothed camera — the free orbit's target, a scripted shot's lerp — set off from there). update() also snaps by
  // itself when its focus jumps more than 4 m between two frames (a teleport no caller announced).
  snap() { this.lba.init = false; this.isoFocus = null; this.isoY = null; this._snap = true; this._hb = null; this._blM = null; }   // (_blM: CAMSCENE-613 w2, a new scene's batches asked afresh)
  // LIFTCAM-244: let the scripted shot `ov` go (only if it is still the one held), eased into the camera's own view over
  // `secs` (by default HAND_BACK_S, longer the further the view has to go). A snap(), a new override or a cinematic
  // before it ends drops the ease where it is.
  handBack(ov, secs = 0) {
    if (!ov || this.override !== ov) return false;
    this.override = null;
    this._hb = this.easeBack && !this.cine ? { req: true, secs } : null;
    return true;
  }
  toggleView() {
    if (!PAD_L3 || this.mode === 'lba') { this.view = 1 - this.view; return; }
    // (PADCAM-2312: Free and Follow go round their own three, each from where it stands: Follow from Settings' Camera
    //  distance, Free from the one it has had. A room's view is the room's own: nothing to change there)
    if (this.iso || this.override) return;
    const next = (d) => DIST_ROUND[(DIST_ROUND.indexOf(d) + 1) % DIST_ROUND.length];
    if (this.mode === 'free') this.freeDist = next(this.freeDist ?? 'medium');
    else { this.chDist = CH_DIST[(this.chName = next(this.chName ?? 'medium'))]; this.chEase = true; }   // (chEase: come to over DIST_S; one from Settings is taken at once, as before)
  }
  recenter(by) {
    this.lba.behind = true;
    // (PADCAM-2312: only Fixed reads that; Free and Follow swing round behind him for R3 — and for Enter with ?padcam2312=enter;
    //  a scene's own call, story/life.js's bench, asks neither. Not with a lock-on, whose shot it would break)
    if ((by === 'enter' ? PAD_ENTER : by === 'r3' && PAD_R3) && this.mode !== 'lba' && !this.iso && !this.override && !this.lockOn?.() && !this.aimHold?.()) { this._back = { s: 0, t: 0, off: null, to: null }; this.backN = (this.backN || 0) + 1; }
  }
  // the heading a stick pushed now is read against: the view's, or the one a swing behind him ends on (Hero.inputYaw)
  get stickYaw() { return this._back?.to ?? this.yaw; }
  // PADCAM-2312, the swing behind him: how much of what is left it covers in this frame (smoothstep over BACK_S), 1 at its end
  _backStep(dt) {
    const B = this._back;
    B.t += dt;
    const k = Math.min(1, B.t / BACK_S), s = k * k * (3 - 2 * k), f = k >= 1 ? 1 : (s - B.s) / (1 - B.s);
    B.s = s;
    return f;
  }
  // Free: the heading nearest his back (off it, within BACK_FAR; the side the view is on first) from which the camera has
  // BACK_ARM m or more; none: the longest
  _backOff(t, cp, sp, yaw) {
    const need = Math.min(BACK_ARM, this.dist);
    const side = angleDiff(yaw, this.yaw) < 0 ? -1 : 1;
    let best = 0, arm = -1;
    for (let a = 0; a <= BACK_FAR + 1e-6; a += BACK_STEP) for (const sg of a ? [side, -side] : [1]) {
      const d = Math.min(this.dist, this.occluded(t, cp, sp, yaw + sg * a, this.dist, true, true), this._tallFree(t, cp, sp, yaw + sg * a, this.dist), this._tvY != null ? this._tallArm(t, cp, sp, yaw + sg * a, this.dist, TV_GAP, 0.5) : Infinity);
      if (d >= need) return sg * a;
      if (d > arm + 0.25) { arm = d; best = sg * a; }
    }
    return best;
  }
  shake(s = 0.35) { this.shakeT = Math.max(this.shakeT, s * (this.shakeScale ?? 1)); }

  // how far along the view from Twinsen before something solid is in the way (`sight`: only what really hides him —
  // walls, cliffs, big rocks; not trees, posts or rails, which he shows between; the free camera still keeps out of them).
  // Colliders marked camSkip give the camera their shape as scenery volumes instead (VP-10); `withOcc` tests those too
  // (the free camera keeps out of them; the LBA view rises over them instead, see _scenePitch)
  occluded(t, cp, sp, yaw, maxD, sight = false, withOcc = false) {
    if (!this.physics) return maxD;
    const P = this.physics;
    for (let d = 1.2; d <= maxD; d += 0.5) {
      const x = t.x + Math.sin(yaw) * cp * d;
      const z = t.z + Math.cos(yaw) * cp * d;
      const y = t.y + 1.4 + sp * d;
      const L = P.near(x, z);
      for (let ci = 0; ci < L.length; ci++) {
        const c = L[ci];
        if (!c.enabled || c.fades || c.camSkip || c.top < y || c.bottom > y) continue; // (fades: Zeelich's faded houses)
        if (sight && (c.seeThrough || (c.type === 'cyl' && c.r < 1.5))) continue; // (a tree's crown, a post, a rail)
        if (c.type === 'cyl') {
          if (Math.hypot(x - c.x, z - c.z) < (c.camR ?? c.r) + 0.3) return Math.max(2, d - 0.6);
        } else if (P._inside(c, x, z, 0.3)) return Math.max(2, d - 0.6);
      }
      if (withOcc && this.occ?.()?.hit(x, y, z) > -Infinity) return Math.max(2, d - 0.6);
    }
    return maxD;
  }

  // VP-10: the pitch at which a camera `dist` from look-at point F (heading yaw) sees Twinsen's middle over the scenery:
  // LBA2's SearchCameraPos from him, then checked on the view as built (our camera hangs off the look-at point, LBA2's
  // forced one off Twinsen) and tipped further while the line is still cut. → [pitch, clear]
  // (`limit`: past it the answer is only "too steep" — CAM-2's heading search stops there)
  _scenePitch(hero, F, yaw, p0, dist, lookY, limit = Infinity) {
    const occ = this.occ?.();
    if (!occ) return [p0, true];
    let p = occ.search(hero, yaw, p0, dist, { maxPitch: MAX_PITCH });
    for (let i = 0; i < 25; i++) {
      if (p > limit) return [p, false];
      const cp = Math.cos(p);
      _b.set(F.x + Math.sin(yaw) * cp * dist, lookY + Math.sin(p) * dist, F.z + Math.cos(yaw) * cp * dist);
      if (!occ.blocked(_b, _a.set(hero.x, hero.y + EYE, hero.z))) return [p, true];
      if (p >= MAX_PITCH) return [p, false];
      p = Math.min(MAX_PITCH, p + 0.035);
    }
    return [p, false];
  }

  // CAM-2 (STEEP): the least turn of the view from yaw0, 15° at a time up to maxK steps either way (first toward
  // `prefer`), from which Twinsen is seen over the scenery at STEEP_OK or less and no wall or cliff hides him → [yaw,
  // pitch], or null
  _sideYaw(hero, F, yaw0, v, dist, maxK, prefer) {
    const s1 = angleDiff(yaw0, prefer) < 0 ? -1 : 1;
    _c.set(hero.x, hero.y, hero.z);
    for (let k = 1; k <= maxK; k++) for (const sg of [s1, -s1]) {
      const y2 = yaw0 + sg * k * (Math.PI / 12), [p, clear] = this._scenePitch(hero, F, y2, v.pitch, dist, F.y + 1, STEEP_OK);
      if (!clear || p > STEEP_OK) continue;
      if (this.occluded(_c, Math.cos(p), Math.sin(p), y2, dist, true) < dist - 0.5) continue;
      return [y2, p];
    }
    return null;
  }

  // PADCAM-2312, the free orbit: the scenery volumes within its reach of him (gathered afresh once he has gone a metre)
  _volsNear(t) {
    const occ = this.occ?.(), S = (this._tvS ??= { list: [], x: Infinity, z: 0, occ: null, n: 0 });
    if (S.occ !== occ || S.n !== (occ?.list.length ?? 0) || Math.hypot(t.x - S.x, t.z - S.z) > 1) {
      Object.assign(S, { occ, n: occ?.list.length ?? 0, x: t.x, z: t.z }); S.list.length = 0;
      if (occ) for (const v of occ.list) if (!v.camOnly && volAt(occ, v, t.x, t.z)[0] < FREE_DIST.far + 5) S.list.push(v);
    }
    return S.list;
  }
  // how far out along its line (from t, heading yaw) the free camera may stand and keep `gap` m — or `near` of his own
  // distance, the less — from every scenery volume too tall to rise over: TV_RISE or more over the height the whole arm stands at
  _tallArm(t, cp, sp, yaw, maxD, gap, near) {
    const vs = this._volsNear(t), occ = this.occ?.(), sy = Math.sin(yaw) * cp, cy = Math.cos(yaw) * cp;
    let d = maxD;
    for (let i = 0; i < vs.length; i++) {
      const v = vs[i], s0 = volAt(occ, v, t.x, t.z)[0];
      if (!s0 || v.top + CLEAR_TOP - this._tvY <= TV_RISE || s0 > cp * d + gap) continue;   // (none in whose footprint he stands himself: a gate, a porch)
      const g = Math.min(gap, Math.max(0.15, s0 * near));
      const bad = (q) => { if (v.y0 > t.y + 2.4 + sp * q) return false; const r = volAt(occ, v, t.x + sy * q, t.z + cy * q); return r[0] < g && r[1] + CLEAR_TOP - this._tvY > TV_RISE; };
      for (let q = 0.25; q < d + 0.25; q += 0.25) if (bad(Math.min(q, d))) {
        let lo = Math.max(0, q - 0.25), hi = Math.min(q, d);
        for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; if (bad(m)) hi = m; else lo = m; }
        d = lo; break;
      }
    }
    return Math.max(TV_MIN, d);
  }

  // PADCAM-2312, the free orbit risen over him: the height it may have h m out on heading yaw and stay OV_GAP m under every roof,
  // eave, bridge and crown over the way from him (t) to there; what it stands over already (y, its height now) is no roof to it:
  // _ovLow, the least it may have to stay over that
  _overCap(t, yaw, h, y) {
    const P = this.physics, occ = this.occ?.(), s = Math.sin(yaw), c0 = Math.cos(yaw), piv = t.y + 1.4;
    let cap = Infinity;
    this._ovLow = -Infinity;
    for (let k = 0.25; k <= 1; k += 0.25) {
      const x = t.x + s * h * k, z = t.z + c0 * h * k, at = (y0, y1) => { const yl = piv + (y - piv) * k; if (y0 <= piv + 0.6) return; if (k < 1) { if (yl < y0) cap = Math.min(cap, piv + (y0 - 0.3 - piv) / k); } else if (yl > (y0 + y1) / 2) this._ovLow = Math.max(this._ovLow, y1 + 0.6); else cap = Math.min(cap, y0 - OV_GAP); };
      if (P) { const sv = ++_stamp; for (let q = 0; q < 4; q++) { const L = P.near(x + GAP4[q][0] * OV_SIDE, z + GAP4[q][1] * OV_SIDE); for (let i = 0; i < L.length; i++) {
        const c = L[i];
        if (c._cam === sv) continue;
        c._cam = sv;
        if (!c.enabled) continue;
        if (c.sight && Math.hypot(x - c.x, z - c.z) < c.sight.r + OV_SIDE) at(c.sight.y0, c.sight.y1);
        if (!(c.camSkip && occ) && c.bottom > piv + 0.6 && P._inside(c, x, z, OV_SIDE)) at(c.bottom, c.top);
      } } }
      const vs = this._volsNear(t);
      for (let i = 0; i < vs.length; i++) if (vs[i].y0 > piv + 0.6 && volAt(occ, vs[i], x, z)[0] < OV_SIDE) at(vs[i].y0, vs[i].top);
    }
    return cap;
  }

  // CAM-2, the free orbit: how far out along its line (from t, heading yaw) the camera may stand and keep TALL_FREE m
  // from any collider too tall to rise over (the keep-out would otherwise pull it in with a jump at CLEAR_IN)
  _tallFree(t, cp, sp, yaw, maxD) {
    const P = this.physics, occ = this.occ?.();
    if (!P) return maxD;
    for (let d = maxD; d > 2; d -= 0.25) {
      const x = t.x + Math.sin(yaw) * cp * d, z = t.z + Math.cos(yaw) * cp * d, y = t.y + 1.4 + sp * d;
      let ok = true;
      const sv = ++_stamp;
      for (const [dx, dz] of CORNERS) { for (const c of P.near(x + dx, z + dz)) {
        if (c._cam === sv) continue;
        c._cam = sv;
        if (!c.enabled || (c.camSkip && occ) || c.bottom > y + 1 || c.top + CLEAR_TOP - y <= LIFT_MAX) continue;
        if (outside(c, x, z) < TALL_FREE) { ok = false; break; }
      } if (!ok) break; }
      if (ok) return d;
    }
    return 2;
  }

  update(dt, focus, heroAngle, moving, input) {
    const cam = this.cam;
    this._fid = (this._fid || 0) + 1; this._busy = true;   // (G1-CAM: a frame's own answers, see _sees)
    try { this._update(dt, focus, heroAngle, moving, input, cam); } finally { this._busy = false; }
    this._lens(focus);
  }
  // NEAR-CUT: the near plane for this frame's view (see CH_NEAR_CUT)
  _lens(focus) {
    const cam = this.cam;
    this.near0 ??= cam.near;
    let n = this.near0;
    if (!this.cine && !this.override && !this.iso && this.mode === 'follow' && focus) {
      const d = Math.hypot(cam.position.x - focus.x, cam.position.y - (focus.y + 1.0), cam.position.z - focus.z);
      n = Math.max(this.near0, Math.min(CH_NEAR_CUT, d - CH_NEAR_KEEP));
    }
    if (Math.abs(cam.near - n) > 1e-4) { cam.near = n; cam.updateProjectionMatrix(); }
  }

  _update(dt, focus, heroAngle, moving, input, cam) {
    this._softOn = false;   // (CAM-COVER: set by _chase alone, the Follow camera's)
    if (this._focus && focus.distanceToSquared(this._focus) > 16) this.snap();
    (this._focus ??= new THREE.Vector3()).copy(focus);
    // (CAM-2: a drag of the mouse or a finger with no free orbit to turn is let go, not kept for later: it used to pile
    // up through the LBA view, a room or a cutscene and swing the free orbit round all at once when it came back)
    if (input && !(this.mode === 'free' && !this.iso && !this.override && !this.cine)) input.camera(dt);
    if (this._back && (this._snap || this.override || this.iso || this.cine)) this._back = null;   // (PADCAM-2312: another shot: the swing is let go)
    if (this.cine) { this._hb = null; return; } // a cinematic places the camera itself (src/engine/cinematic.js)
    const snap = this._snap;
    this._snap = false;
    // (LIFTCAM-244: a hand-back's first frame takes the view as drawn; after it, the mode's own last pose goes back
    //  under the eased one before the mode runs, so the mode carries on exactly as it would have uneased)
    const hb = this._hb;
    if (hb && this.override) this._hb = null;
    else if (hb?.req) Object.assign(hb, { T: 0, req: false, t: 0, p: cam.position.clone(), l: this._hbLook(cam, focus, new THREE.Vector3()), f: focus.clone(), mp: new THREE.Vector3(), mq: new THREE.Quaternion() });
    else if (hb) { cam.position.copy(hb.mp); cam.quaternion.copy(hb.mq); }
    { const W = this.why; W.follow = W.box = W.swing = W.rise = W.lift = W.keep = W.dist = W.auto = W.user = W.occ = W.ground = W.off = W.chase = W.talk = W.kb = 0; W.swingBy = ''; W.keepBy = ''; W.snap = !!snap; W.mode = this.override ? 'override' : this.iso ? 'iso' : this.mode === 'lba' ? (this.cut ? 'cuts' : 'lba') : this.mode; }
    if (this.override) {
      if (snap) { cam.position.copy(this.override.pos); this.look.copy(this.override.look); }
      cam.position.lerp(this.override.pos, 1 - Math.exp(-dt * 2));
      this.look.lerp(this.override.look, 1 - Math.exp(-dt * 3));
      if (!this.iso) this._keepOut(cam.position, this.look);   // (BUG-WALL: a scripted shot, and the way to it, outdoors)
      cam.lookAt(this.look);
      this.lba.init = false;
      if (this.ch) this.ch.init = false;
      this.base.copy(cam.position);
      return;
    }
    if (this.iso) this._iso(dt, focus);
    else if (this.mode === 'lba') { this._ownView(); this._lba(dt, focus, heroAngle); this._talkOver(dt, focus, heroAngle, snap); }
    else if (this.mode === 'follow') this._chase(dt, focus, heroAngle, input, snap);
    else { this._ownView(); this._free(dt, focus, heroAngle, moving, input, snap); this._talkOver(dt, focus, heroAngle, snap); }
    this.base.copy(cam.position);
    if (this.shakeT > 0) {
      // (CAM-2: a smooth tremor, the same at any frame rate — it was a new random jump every frame)
      this.shakeT = Math.max(0, this.shakeT - dt);
      this.shakeClock = (this.shakeClock || 0) + dt;
      const s = this.shakeT * 0.3, c = this.shakeClock * 11;
      const ox = noise2(c, 3.1) * s, oy = noise2(c, 17.7) * s;
      cam.position.x += Math.cos(this.yaw) * ox; cam.position.z -= Math.sin(this.yaw) * ox; cam.position.y += oy;
      cam.lookAt(this.look);
    }
    if (this._hb) this._handBack(dt, focus, cam);
  }

  // LIFTCAM-244: the point a pose looks at, as far along its view as he is from it (the Follow view leaves this.look
  // stale, so the drawn direction is read, not this.look)
  _hbLook(cam, focus, out) {
    const d = Math.max(2, Math.hypot(cam.position.x - focus.x, cam.position.y - (focus.y + 1), cam.position.z - focus.z));
    return cam.getWorldDirection(out).multiplyScalar(d).add(cam.position);
  }
  // LIFTCAM-244: one frame of a hand-back. The mode's pose (as it would be drawn) is kept for the next frame; the drawn
  // one goes from the ride's last shot to it about his feet, looking at a point eased between the two views' aim points.
  // Two ways there: round him (heading, reach and height eased apart) or straight across; the one that runs least into
  // the scenery is chosen on the first frame (tried at nine points). What scenery is left in the way is kept out of as any
  // shot is outdoors, but eased in (a keep-out jumps by metres where the way crosses a cliff's edge) and let go toward the
  // end, where the mode's own pose is clear by itself
  _hbAt(k, focus, out) {
    const B = this._hb, fx = B.p.x - B.f.x, fz = B.p.z - B.f.z, tx = B.mp.x - focus.x, tz = B.mp.z - focus.z;
    const y = focus.y + (B.p.y - B.f.y) + ((B.mp.y - focus.y) - (B.p.y - B.f.y)) * k;
    if (B.arc) {
      const a0 = Math.atan2(fx, fz), a1 = Math.atan2(tx, tz), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), a = a0 + da * k, r = Math.hypot(fx, fz) + (Math.hypot(tx, tz) - Math.hypot(fx, fz)) * k;
      return out.set(focus.x + Math.sin(a) * r, y, focus.z + Math.cos(a) * r);
    }
    return out.set(focus.x + fx + (tx - fx) * k, y, focus.z + fz + (tz - fz) * k);
  }
  _hbAim(k, focus, l1, out) {
    const B = this._hb;
    return out.set(focus.x + (B.l.x - B.f.x) + (l1.x - focus.x - (B.l.x - B.f.x)) * k, focus.y + (B.l.y - B.f.y) + (l1.y - focus.y - (B.l.y - B.f.y)) * k, focus.z + (B.l.z - B.f.z) + (l1.z - focus.z - (B.l.z - B.f.z)) * k);
  }
  _handBack(dt, focus, cam) {
    const B = this._hb;
    B.mp.copy(cam.position); B.mq.copy(cam.quaternion);
    const l1 = this._hbLook(cam, focus, _hbL);
    if (!B.T) {
      const fx = B.p.x - B.f.x, fz = B.p.z - B.f.z, tx = B.mp.x - focus.x, tz = B.mp.z - focus.z;
      const da = Math.abs(Math.atan2(Math.sin(Math.atan2(tx, tz) - Math.atan2(fx, fz)), Math.cos(Math.atan2(tx, tz) - Math.atan2(fx, fz))));
      const [t0, t1] = HAND_BACK_S;
      B.T = B.secs > 0 ? B.secs : t0 + (t1 - t0) * clamp(Math.max(da / (Math.PI * 2 / 3), B.p.distanceTo(B.mp) / 20), 0, 1);
      B.kv = new THREE.Vector3();
      // (round him only where both stand clear of him; then whichever way the scenery crosses least)
      const cost = (arc) => {
        B.arc = arc; let m = 0;
        if (this.iso) return 0;
        for (let i = 1; i <= 9; i++) { const k = i / 10; this._hbAt(k, focus, _hbP); _hbQ.copy(_hbP); this._keepOut(_hbQ, this._hbAim(k, focus, l1, _hbA)); m = Math.max(m, _hbQ.distanceTo(_hbP)); }
        return m;
      };
      if (Math.hypot(fx, fz) > 0.5 && Math.hypot(tx, tz) > 0.5) { const ca = cost(true), cl = cost(false); B.arc = ca <= cl + 0.05; } else B.arc = false;
    }
    B.t += dt;
    const u = B.T > 0 ? B.t / B.T : 1;
    if (u >= 1) { this._hb = null; return; }
    const k = u * u * (3 - 2 * u), p = cam.position;
    this._hbAt(k, focus, p);
    this._hbAim(k, focus, l1, _hbA);
    if (!this.iso) {
      _hbQ.copy(p); this._keepOut(_hbQ, _hbA);
      B.kv.lerp(_hbQ.sub(p), 1 - Math.exp(-dt * 14));
      p.addScaledVector(B.kv, 1 - k);
    }
    cam.lookAt(_hbA);
    this.base.copy(p);
  }

  _lba(dt, hero, heroAngle) {
    if (this.cut) { this._lbaCuts(dt, hero, heroAngle); return; }
    const cam = this.cam, L = this.lba, v = LBA_VIEWS[this.view], P = this.physics;
    cam.fov = LBA_FOV;
    cam.updateProjectionMatrix();
    dt = Math.max(dt, 1e-4);
    // the ground under him (a jump doesn't lift the view); falling further than a jump, it follows him down
    const groundY = () => Math.max(P ? P.groundAt(hero.x, hero.z, hero.y + 0.3) : hero.y, hero.y - 2.5);
    // first frame, a new scene, or a jump of more than 4 m (a teleport): start behind him, looking ahead
    if (!L.init || !L.f || Math.hypot(hero.x - L.last.x, hero.z - L.last.z) > 4) {
      L.goalYaw = L.yaw = heroAngle + Math.PI;
      L.lead = { x: Math.sin(heroAngle) * AHEAD, z: Math.cos(heroAngle) * AHEAD };
      L.run = { dir: heroAngle, dist: COMMIT };
      L.f = { x: hero.x + L.lead.x, z: hero.z + L.lead.z, y: groundY(), vx: 0, vz: 0, vy: 0 };
      L.gy = L.f.y;
      L.last = { x: hero.x, z: hero.z }; L.vel = { x: 0, z: 0 }; L.lift = 0; L.vlift = 0; L.pv = null; L.fresh = true; L.pull = 0; L.yawV = 0; L.cp = { lift: 0, vlift: 0 };
      L.init = true; L.behind = false; this.hiddenT = 0; L.steepT = 0; L.steepCool = 0; L.userHold = 0; L.swingBy = '';
      L.fix = null; L.blindT = 0; L.fixCool = 0;   // (CAM-FIXTOP)
      // (a new scene starts already risen over the scenery, as LBA2's CameraCenter does: no rise seen through a fade;
      // CAM-2: and from a heading that needs no steep view — out of a door he faces away from the house, so behind him
      // is over its roof)
      let [p] = this._scenePitch(hero, L.f, L.yaw, v.pitch, v.dist, L.f.y + 1);
      if (p > STEEP_OK) { const b = this._sideYaw(hero, L.f, L.yaw, v, v.dist, 12, heroAngle + Math.PI); if (b) { L.goalYaw = L.yaw = b[0]; p = b[1]; } }
      this.pitch = L.risePitch = p; L.riseV = 0; L.clearT = 0; L.riseHist = []; L.confH = []; L.clock = 0; this.dist = v.dist;
    }
    // the way he really moves (resolved ground velocity, lightly smoothed)
    {
      const k = 1 - Math.exp(-10 * dt);
      L.vel.x += ((hero.x - L.last.x) / dt - L.vel.x) * k; L.vel.z += ((hero.z - L.last.z) / dt - L.vel.z) * k;
      L.last.x = hero.x; L.last.z = hero.z;
    }
    if (L.behind) {
      // Enter / R3 / hidden: round behind him, aim point straight ahead of his facing (LBA2's CameraCenter(1))
      L.goalYaw = heroAngle + Math.PI; L.behind = false; L.pull = 1.2; L.swingBy = 'behind'; L.userHold = USER_HOLD; L.fix = null;
      L.lead.x = Math.sin(heroAngle) * AHEAD; L.lead.z = Math.cos(heroAngle) * AHEAD;
      L.run = { dir: heroAngle, dist: COMMIT };
    }
    const sp = Math.hypot(L.vel.x, L.vel.z);
    if (sp > 0.6) {
      // the way he keeps to (CAM-2: COMMIT, RUN_TOL): a new one starts from nothing; a curve carries it round
      // (a way that bends no faster than RUN_TURN — a walking or running curve — is the same way: it carries the run
      // round with it; a sudden new direction, or a new start that isn't within RUN_TOL of the last way, starts afresh)
      const way = Math.atan2(L.vel.x, L.vel.z), R = L.run;
      const smooth = R.prev != null && Math.abs(angleDiff(R.prev, way)) <= RUN_TURN * dt + 0.01;
      if (smooth || (R.prev == null && Math.abs(angleDiff(R.dir, way)) < RUN_TOL)) { R.dist += sp * dt; R.dir = way; } else { R.dir = way; R.dist = 0; }
      R.prev = way;
      if (R.dist >= COMMIT) {
        // DISTANCE_VISEE ahead along his way (in full from a brisk walk up), swinging round with the ground he covers
        const a = Math.min(1, sp / 1.8) * AHEAD * aheadK(this.pitch, v.pitch), k = 1 - Math.exp(-(sp * dt) / LEAD_DIST);
        L.lead.x += (Math.sin(R.dir) * a - L.lead.x) * k; L.lead.z += (Math.cos(R.dir) * a - L.lead.z) * k;
      }
    } else L.run.prev = null;
    L.pull = Math.max(0, L.pull - dt);
    L.userHold = Math.max(0, L.userHold - dt); L.steepCool = Math.max(0, L.steepCool - dt);
    // a swing (Enter: round behind him; hidden: just far enough round to see him): eased in and out, at most 60°/s
    {
      const d = angleDiff(L.yaw, L.goalYaw), want = clamp(d * 2.2, -SWING_V, SWING_V), a = SWING_A * dt;
      L.yawV = (L.yawV || 0) + clamp(want - (L.yawV || 0), -a, a);
      if (Math.abs(d) < 1e-3 && Math.abs(L.yawV) < 1e-3) { L.yaw = L.goalYaw; L.yawV = 0; } else L.yaw += L.yawV * dt;
    }
    this.yaw = L.yaw;
    const F = L.f, rx = Math.cos(L.yaw), rz = -Math.sin(L.yaw), fx = -Math.sin(L.yaw), fz = -Math.cos(L.yaw);
    const W = this.why, f0x = F.x, f0y = F.y, f0z = F.z, p0 = this.pitch, l0 = L.lift, d0 = this.dist;
    W.swing = angleDiff(this._yaw0 ?? L.yaw, L.yaw); this._yaw0 = L.yaw; W.swingBy = L.swingBy || '';
    // the dead zone, in the view's own axes (across the screen / into it)
    // (ROCK FACES: the aim point's lead stops short of a face, CLIFF_R_F m off it)
    let lk = 1;
    if (this.terrain && this._faceDist(hero.x + L.lead.x, hero.y + 1.5, hero.z + L.lead.z, CLIFF_R_F) < CLIFF_R_F) {
      let lo = 0, hi = 1;
      for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (this._faceDist(hero.x + L.lead.x * m, hero.y + 1.5, hero.z + L.lead.z * m, CLIFF_R_F) < CLIFF_R_F) hi = m; else lo = m; }
      lk = lo;
    }
    // (and swung up over him, the screen shows less ground: the lead and the dead zone shrink with the swing)
    const sw = 1 - L.cp.lift;
    lk *= 1 - 0.75 * L.cp.lift;
    const ex = hero.x + L.lead.x * lk - F.x, ez = hero.z + L.lead.z * lk - F.z;
    const er = ex * rx + ez * rz, ef = ex * fx + ez * fz, dr = L.pull > 0 ? 0 : DEAD_R * sw, df = L.pull > 0 ? 0 : DEAD_F * sw;
    const cr = er - clamp(er, -dr, dr), cf = ef - clamp(ef, -df, df);
    spring(F, 'x', F.x + rx * cr + fx * cf, FOLLOW_W, dt);
    spring(F, 'z', F.z + rz * cr + fz * cf, FOLLOW_W, dt);
    { const g = groundY(); L.gy = clamp(L.gy, g - DEAD_Y, g + DEAD_Y); }   // (the height's dead band, DEAD_Y)
    spring(F, 'y', L.gy, HEIGHT_W, dt);
    this.dist = damp(this.dist, v.dist, 4, dt);
    W.follow = Math.hypot(F.x - f0x, F.y - f0y, F.z - f0z); W.dist = this.dist - d0;
    // VP-10: risen over the scenery between the view and him (LBA2's SearchCameraPos, here every frame): up as soon as
    // it is needed, down only after the way has stayed clear for RISE_HOLD; the pitch moves eased, never jerks
    {
      const [want, clear] = this._scenePitch(hero, F, L.yaw, v.pitch, this.dist, F.y + 1);
      L.clear = clear;
      // (the highest need over the last RISE_HOLD s)
      // (CAM-GRAZE, camsteady's LBA view near the cliffs: height reversals 10.6/min over 8: walking down from the bay the line
      // to him grazed the scenery three times, for 0.1, 0.17 and 0.8 s and 1.6-2.5° more tilt, and each started a rise and,
      // two seconds on, its fall — six of the route's seven. A need counts once it has been wanted RISE_CONFIRM s (the least
      // over that while), or at once when it is RISE_BIG over where the view stands: hidden behind a house, it still rises
      // at once; a graze shows his outline for its moment)
      const CH = (L.confH ??= []); CH.push(L.clock + dt, want);
      while (CH.length > 2 && CH[2] <= L.clock + dt - RISE_CONFIRM) CH.splice(0, 2);
      let conf = want; if (CH[0] <= L.clock + dt - RISE_CONFIRM + 1e-6) for (let i = 1; i < CH.length; i += 2) conf = Math.min(conf, CH[i]);
      else conf = Math.min(want, Math.max(v.pitch, L.risePitch));   // (a new shot's first moments: no more than it stands at)
      const H = L.riseHist; L.clock += dt; H.push(L.clock, want > this.pitch + RISE_BIG ? want : conf);
      while (H.length > 2 && H[0] < L.clock - RISE_HOLD) H.splice(0, 2);
      let need = v.pitch; for (let i = 1; i < H.length; i += 2) need = Math.max(need, H[i]);
      // CAM-2: steeper than STEEP for a moment: round to a heading that sees him lower (see STEEP)
      const swinging = Math.abs(angleDiff(L.yaw, L.goalYaw)) > 0.02;
      L.steepT = want > STEEP && !swinging ? L.steepT + dt : 0;
      if (L.steepT > STEEP_T && !L.steepCool && !L.userHold && !L.fix) {
        L.steepT = 0; L.steepCool = STEEP_COOL;
        const b = this._sideYaw(hero, F, L.yaw, v, this.dist, SIDE_MAX, Math.atan2(-L.vel.x, -L.vel.z));
        if (b) { L.goalYaw = b[0]; L.swingBy = 'steep'; H.length = 0; L.noSide = false; } else L.noSide = true;
      }
      if (want <= STEEP_OK) L.noSide = false;   // (the need has gone: the cap is back)
      let goal = need > v.pitch + 1e-3 ? Math.min(MAX_PITCH, need + RISE_PAD) : v.pitch;
      if (!L.noSide && !L.userHold) goal = Math.min(goal, STEEP);
      L.ruleGoal = goal;
      if (L.fix) goal = L.fix.p;   // (CAM-FIXTOP: the tilt the last resort chose, on its heading: it sees him there)
      if (need > L.risePitch - 1e-4 || goal < L.risePitch - RISE_BAND || (goal === v.pitch && goal < L.risePitch) || L.fix) L.risePitch = goal;
      // (CAM-LURCH: the tilt's ease is bounded by what it does at the lens — RISE_AM m/s² there, at the arm's length —, and
      // it slows down in time to stop on its goal: at RISE_A alone the rise started and stopped at 1.5 rad/s² × 15.7 m =
      // 23.6 m/s², the controls route's lurches over its 12 m/s² budget, on open ground and at Hamalayi's wall)
      const aR = Math.min(RISE_A, RISE_AM / Math.max(this.dist, 1)), d = L.risePitch - this.pitch;
      const wantV = Math.sign(d) * Math.min(d > 0 ? RISE_V : RISE_V_DOWN, Math.abs(d) * 2.2, Math.sqrt(1.6 * aR * Math.abs(d))), a = aR * dt;
      L.riseV += clamp(wantV - L.riseV, -a, a);
      if (Math.abs(d) < 2e-5 && Math.abs(L.riseV) < 1e-3) { this.pitch = L.risePitch; L.riseV = 0; } else this.pitch += L.riseV * dt;   // (CAM-LURCH: landing on it from 1e-3 rad moved the lens up to 1.6 cm in a frame from rest: 25-57 m/s²)
    }
    const cp = Math.cos(this.pitch), sn = Math.sin(this.pitch);
    // (ROCK FACES: how far the view is swung up over the look-at point, k; the look-ahead follows the look-at point down its own way)
    {
      const K = L.cp, vf = L.fpv ? [(F.x - L.fpv.x) / dt, (F.y - L.fpv.y) / dt, (F.z - L.fpv.z) / dt] : [0, 0, 0], ks = [this._cliffK(F.x, F.y, F.z, L.yaw, this.pitch, this.dist)];
      if (Math.hypot(vf[0], vf[2]) > 0.5 && Math.hypot(vf[0], vf[2]) < 60) for (const T of LIFT_AHEAD) ks.push(this._cliffK(F.x + vf[0] * T, F.y + vf[1] * T, F.z + vf[2] * T, L.yaw, this.pitch, this.dist));
      // (CAM-LURCH: bounded by what the swing does at the lens — the arm drawn in by 10 m over 0.7 of k, then tipped up —:
      // its speed by the path's bend here, its ease by the path's length per unit k, both to CLIFF_K_M m/s²; at the walk to
      // Hamalayi's wall CLIFF_K_A alone moved the camera at up to 22 m/s², the controls route's lurches over 12 m/s²)
      let kV = CLIFF_K_V, kA = CLIFF_K_A;
      {
        const k0 = clamp(K.lift, CLIFF_K_H, 1 - CLIFF_K_H), am = this._armAt(F.x, F.y, F.z, L.yaw, this.pitch, this.dist, k0 - CLIFF_K_H, _cd).clone(), a0 = this._armAt(F.x, F.y, F.z, L.yaw, this.pitch, this.dist, k0, _cd).clone(), ap = this._armAt(F.x, F.y, F.z, L.yaw, this.pitch, this.dist, k0 + CLIFF_K_H, _cd);
        const d1 = ap.distanceTo(am) / (2 * CLIFF_K_H), d2 = Math.hypot(ap.x - 2 * a0.x + am.x, ap.y - 2 * a0.y + am.y, ap.z - 2 * a0.z + am.z) / (CLIFF_K_H * CLIFF_K_H);
        kV = Math.min(kV, Math.sqrt(CLIFF_K_M / Math.max(d2, 1e-3))); kA = Math.min(kA, CLIFF_K_M / Math.max(d1, 1e-3));
      }
      this._ease(K, Math.max(...ks), dt, kV, kA);
      K.lift = Math.min(1, K.lift);
      if (L.fresh) { K.lift = ks[0]; K.vlift = 0; }
      (L.fpv ??= {}).x = F.x; L.fpv.y = F.y; L.fpv.z = F.z;
    }
    const place = () => this._armAt(F.x, F.y, F.z, L.yaw, this.pitch, this.dist, L.cp.lift, _a).toArray();
    let [x, y, z] = place();
    // clear of the ground and of everything solid round the camera (BUG-WALL: _clearance). The comfortable margins are
    // eased in with a bounded speed and acceleration (quick up, gentle down: the need's kinks over ridges, rock rims and
    // roofs would otherwise jolt the view); the least margins (HARD) hold at once, every frame: never inside anything
    // (and looking down the camera's own way, LIFT_AHEAD s on: a swing round into a roof starts rising before it)
    let need = this._clearance(x, y, z, null, 1.5, 1, true);
    if (L.pv) {
      const vx = (x - L.pv.x) / dt, vy = (y - L.pv.y) / dt, vz = (z - L.pv.z) / dt;
      if (Math.hypot(vx, vz) > 0.5 && Math.hypot(vx, vz) < 60) for (const T of LIFT_AHEAD) { const n = this._clearance(x + vx * T, y + vy * T, z + vz * T, null, 1.5, 1, true); if (n > 0) need = Math.max(need, n + vy * T); }
    }
    (L.pv ??= {}).x = x; L.pv.y = y; L.pv.z = z;
    {
      // (the speed it may have at this distance from the target and still stop on it within LIFT_A: no overshoot)
      this._ease(L, need, dt);
      if (L.fresh) { L.lift = need; L.vlift = 0; L.fresh = false; }   // (a new shot starts clear, as it starts risen)
    }
    W.rise = this.pitch - p0; W.lift = L.lift - l0;
    let hard = 0;
    const pose = () => { cam.position.set(x, y, z); this.look.set(F.x, F.y + 1, F.z); hard = this._keepOut(cam.position, this.look, L.lift, 1.5 * HARD, HARD); cam.lookAt(this.look); cam.updateMatrixWorld(); };
    pose();
    const fb = [F.x, F.z];
    // never out of LBA2's frame box: if he is (a sprint, a fall, a fast lift), the view slides just enough
    for (let i = 0; i < 3; i++) {
      _v.set(hero.x, hero.y + 0.9, hero.z).project(cam);
      const ox = _v.x < BOX.x0 ? _v.x / BOX.x0 : _v.x > BOX.x1 ? _v.x / BOX.x1 : 1;
      const oy = _v.y < BOX.y0 ? _v.y / BOX.y0 : _v.y > BOX.y1 ? _v.y / BOX.y1 : 1;
      const o = Math.max(ox, oy);
      if (!(o > 1.0001) || _v.z > 1) break;
      const q = Math.min(1, 1 - 1 / o + 0.02);
      F.x += (hero.x - F.x) * q; F.z += (hero.z - F.z) * q;
      [x, y, z] = place(); pose();
    }
    W.box = Math.hypot(F.x - fb[0], F.z - fb[1]);
    // (CAM-2: what the least margins lifted it by at once becomes the eased lift's own, so it comes down from there
    // gently — it used to drop back the whole way in one frame as soon as the floor let go)
    if (hard > L.lift) { L.lift = hard; L.vlift = Math.max(0, L.vlift); }
    // (what _keepOut added beyond the eased lift: a hard floor or a pull-in out of a tall wall; its change this frame)
    { const ko = [cam.position.x - x, cam.position.y - y - L.lift, cam.position.z - z], k0 = L.ko || ko; W.keep = Math.hypot(ko[0] - k0[0], ko[1] - k0[1], ko[2] - k0[2]); L.ko = ko; }
    this.target.copy(hero);
    // hidden behind something solid for a moment (not the scenery volumes: the view rises over those): round behind him
    {
      const toCam = Math.atan2(cam.position.x - hero.x, cam.position.z - hero.z);
      const dHero = Math.hypot(cam.position.x - hero.x, cam.position.z - hero.z) / Math.max(cp, 0.1);
      _v.set(hero.x, hero.y, hero.z);
      L.hideCool = Math.max(0, (L.hideCool || 0) - dt);
      // (PIPE-CAM: or his head and chest behind the pipeline's tube, the camera's own volume, which the rise passes through)
      if (this.occluded(_v, cp, sn, toCam, dHero, true) < dHero - 0.5 || (PIPECAM && this._pipeHides(cam.position, hero))) this.hiddenT += dt; else this.hiddenT = 0;
      // hidden for most of a second (and not again for 4 s: passing a tree trunk or two doesn't swing the view about):
      // the smallest turn of the view, 15° at a time up to 90° either way, that shows him again (none: it stays)
      if (this.hiddenT > 0.8 && !L.hideCool && !L.fix) {
        this.hiddenT = 0; L.hideCool = 4;
        // (CAM-2: first among the headings that need no steep view over the scenery, so the two rules don't trade swings)
        search: for (const lowOnly of [true, false]) for (let k = 1; k <= 6; k++) for (const sg of [1, -1]) {
          const y2 = L.goalYaw + sg * k * (Math.PI / 12);
          if (this.occluded(_v, cp, sn, y2, dHero, true) < dHero - 0.5) continue;
          if (PIPECAM && this._pipeHides(_pb.set(hero.x + Math.sin(y2) * cp * dHero, hero.y + 1.4 + sn * dHero, hero.z + Math.cos(y2) * cp * dHero), hero)) continue;
          if (lowOnly && this._scenePitch(hero, F, y2, v.pitch, this.dist, F.y + 1)[0] > STEEP) continue;
          L.goalYaw = y2; L.swingBy = 'hidden'; L.steepCool = Math.max(L.steepCool, STEEP_COOL); break search;
        }
      }
    }
    this._lbaBlind(dt, hero, F, v, heroAngle);
  }

  // (CAM-FIXTOP: his head or his chest in sight past the walls, the scenery volumes and the camera's own ones — the bridge,
  //  its sign, the trestles' marks — and the dense crowns; not the posts, rails and see-through things he shows between:
  //  counted too, by _seesAny's strict lines, a porch's posts set the Fixed view turning beside a house on camsteady's door
  //  route, tilt reversals 3.1 → 9.2 a minute)
  _seesHead(p, hero) { return this._line(p, hero.x, hero.y + 1.5, hero.z, false, true, -Infinity, null, true) || this._line(p, hero.x, hero.y + 1.0, hero.z, false, true, -Infinity, null, true); }

  // CAM-FIXTOP: the Fixed view's last resort when _seesHead has not seen him for FIX_T s (see FIX_*)
  _lbaBlind(dt, hero, F, v, heroAngle) {
    const L = this.lba, cam = this.cam;
    L.fixCool = Math.max(0, (L.fixCool || 0) - dt);
    const covered = () => !this._line(_t.set(hero.x, hero.y + 1.6, hero.z), hero.x, hero.y + 9, hero.z, true, false);
    // (where a view on heading yw, tilt p stands: the arm as placed, risen over the ground and what stands round it)
    const posFor = (yw, p) => { const c = this._armAt(F.x, F.y, F.z, yw, p, this.dist, L.cp.lift, _os); c.y += Math.max(0, this._clearance(c.x, c.y, c.z, null, 1.5, 1, true)); return c; };
    // (let go once he has walked off and the rule's own view sees him; still blind once it has come round — he walked on
    // as it turned —, it looks again)
    if (L.fix && Math.hypot(hero.x - L.fix.x, hero.z - L.fix.z) > FIX_GO && this._seesHead(posFor(L.yaw, L.ruleGoal ?? v.pitch), hero)) { L.fix = null; L.fixCool = Math.max(L.fixCool, 0.5); }
    const swinging = Math.abs(angleDiff(L.yaw, L.goalYaw)) > 0.06 || Math.abs(L.yawV) > 0.1 || Math.abs(L.riseV) > 0.05;   // (a swing's slow last few hundredths no longer count: it crept under 0.02 rad for a second)
    // (only at the rule's pitch limit — it wants STEEP or more —, and with him standing: lower, the rule's own rise is
    //  still to come; walking on along the house walls, a turn for each short stretch hidden set the tilt rocking —
    //  camsteady's walls and door routes, tilt reversals 8.8 / 9.2 and 11.3 a minute over 8 —, and the view stays LBA2's)
    const still = Math.hypot(L.vel.x, L.vel.z) < FIX_STILL;
    if (swinging || L.userHold || !still || (!L.fix && (L.ruleGoal ?? 0) < STEEP - 0.03) || this._seesHead(cam.position, hero)) { L.blindT = 0; return; }
    L.blindT += dt;
    if (L.blindT < FIX_T || L.fixCool) return;
    L.blindT = 0; L.fixCool = FIX_COOL;
    if (covered()) { L.fixCool = FIX_NONE; return; }   // (under a roof — the gate passage —: hidden by design, the silhouette draws him)
    const prefer = Math.atan2(-L.vel.x, -L.vel.z), s1 = angleDiff(L.yaw, prefer) < 0 ? -1 : 1, base = L.ruleGoal ?? this.pitch;
    const tryAt = (yw, p) => (this._seesHead(posFor(yw, p), hero) ? { yaw: yw, p } : null);
    let got = null;
    // (1) a heading at most FIX_K steps round, no steeper than STEEP; (2) over him on his heading; (3) both
    for (let k = 1; k <= FIX_K && !got; k++) for (const sg of [s1, -s1]) {
      const yw = L.yaw + sg * k * (Math.PI / 12), p0 = Math.max(this._scenePitch(hero, F, yw, v.pitch, this.dist, F.y + 1, STEEP)[0], v.pitch);
      if (p0 > STEEP) continue;
      // (the tilt it stands at first, if the rule allows it there, then the nearest: a turn alone moves the frame least, and
      //  the tilt has nothing to come back from — camsteady's door route by the house: 0.84 → 0.46 → 0.84, two reversals)
      const ps = []; for (let p = p0; p <= STEEP + 1e-6; p += 0.1) ps.push(p);
      if (this.pitch > p0 && this.pitch <= STEEP + 1e-6) ps.push(this.pitch);
      ps.sort((a, b) => Math.abs(a - this.pitch) - Math.abs(b - this.pitch));
      for (let i = 0; i < ps.length && !got; i++) got = tryAt(yw, ps[i]);
      if (got) break;
    }
    for (const dp of FIX_PS) { if (got) break; const p = Math.min(MAX_PITCH, Math.max(base, this.pitch) + dp); got = tryAt(L.yaw, p); if (p >= MAX_PITCH) break; }
    for (let k = 1; k <= FIX_K && !got; k++) for (const sg of [s1, -s1]) {
      const yw = L.yaw + sg * k * (Math.PI / 12);
      for (let p = STEEP + 0.1; p <= MAX_PITCH + 1e-6 && !got; p += 0.1) got = tryAt(yw, p);
      if (got) break;
    }
    if (!got) { L.fixCool = FIX_NONE; return; }
    L.fix = { p: got.p, x: hero.x, z: hero.z };
    if (Math.abs(angleDiff(L.yaw, got.yaw)) > 1e-3) { L.goalYaw = got.yaw; L.swingBy = 'blind'; }
    L.steepCool = Math.max(L.steepCool, STEEP_COOL); L.hideCool = Math.max(L.hideCool || 0, 4);
  }

  // CAM-FOLLOW: is p within `gap` of anything solid? (a collider — a house by its scenery volume —, a scenery volume,
  // closer than 0.3 m + gap over the terrain)
  _solidAt(p, gap = 0) {
    const P = this.physics, occ = this.occ?.(), T = this.terrain;
    if (T && T.heightAt(p.x, p.z) > p.y - 0.3 - gap) return true;
    if (P) {
      const sv = ++_stamp;
      // (CAM-KEYWALK: within CH_CAP_BAND under the top of a tall box — a pier, a portico, a tower's block, more than
      // CH_CAP_TALL over the ground — it keeps CH_CAP_PAD off its sides: the cornice and the coping drawn there stand
      // out of the collider, and the camera stood in the hostel portico's cornice, 0.3 m outside its piers' boxes)
      const gl = Math.max(gap, CH_CAP_PAD);
      for (let gi = 0; gi < 4; gi++) {
        const L = P.near(p.x + GAP4[gi][0] * gl, p.z + GAP4[gi][1] * gl);
        for (let ci = 0; ci < L.length; ci++) {
          const c = L[ci];
          if (c._cam === sv) continue;
          c._cam = sv;
          if (!c.enabled || (c.camSkip && occ) || p.y <= c.bottom - gap) continue;
          if (p.y < c.top + gap && P._inside(c, p.x, p.z, gap)) return true;
          // (and CH_CAP_UP over it: the portico's pediment roof stands 0.2 m over its piers' boxes)
          if (gap < CH_CAP_PAD && c.type !== 'cyl' && p.y < c.top + CH_CAP_UP && c.top - p.y < CH_CAP_BAND && T && c.top - T.heightAt(c.x, c.z) > CH_CAP_TALL && P._inside(c, p.x, p.z, CH_CAP_PAD)) return true;
        }
      }
    }
    // (the volumes; the pipeline's tube too, with CH_PIPE more for its stays and saddles — the sight line passes through
    // that one, the camera never stands in it)
    // (G1-CAM, cost: the volumes that could hold any of those points gathered once — from the cells of the square round
    // them —, each point's own test as before)
    if (occ) {
      const g2 = gap + CH_PIPE, vs = _segVols;
      vs.length = 0; _segSeen.clear();
      for (let gi = 0; gi < 4; gi++) {
        const L = vnear(occ, p.x + GAP4[gi][0] * g2, p.z + GAP4[gi][1] * g2);
        for (let vi = 0; vi < L.length; vi++) {
          const v = L[vi];
          if (_segSeen.has(v)) continue;
          _segSeen.add(v);
          if (v.y0 <= p.y + g2 && v.top >= p.y - g2) vs.push(v);
        }
      }
      if (vs.length) {
        const SP = SOLID_PASS(gap);
        for (let pi = 0; pi < SP.length; pi++) {
          const g = SP[pi][0], pipe = SP[pi][1];
          for (let ki = 0; ki < GAP11.length; ki++) {
            const K = GAP11[ki], x = p.x + K[0] * g, y = p.y + K[1] * g, z = p.z + K[2] * g;
            for (let vi = 0; vi < vs.length; vi++) { const v = vs[vi]; if ((!pipe || v.camOnly) && y >= v.y0 && y <= v.top && y <= occ.topAt(v, x, z)) return true; }
          }
        }
      }
    }
    return false;
  }

  // CAM-FOLLOW: is p over a house's roof — over a scenery volume's footprint by more than CH_RIM all round (grazing an
  // eave's rim by inches, the way a camera running along a house does, is not over it)? In a tight spot the camera
  // stays down by him rather than up over the roof
  _overRoof(p) {
    const occ = this.occ?.();
    if (occ) { const L = occ.near(p.x, p.z); for (let vi = 0; vi < L.length; vi++) {
      const v = L[vi];
      if (v.camOnly) continue;
      let over = true;
      for (let ri = 0; ri < RIM5.length; ri++) { const t = occ.topAt(v, p.x + RIM5[ri][0] * CH_RIM, p.z + RIM5[ri][1] * CH_RIM); if (!(t > -Infinity && p.y > t)) { over = false; break; } }
      if (over) return true;
    } }
    return false;
  }

  // CAM-FOLLOW: does a camera at p see his head or his chest? (nothing on the line: the terrain, a wall, a cliff, a
  // big rock, a scenery volume — not a post, a rail or a round tree's crown, which he shows between; the tall trees' and pines' crowns and a banner's cloth count: c.sight)
  // (CAM-ROOFEDGE, PLAYTHROUGH PT-2/PT-3: and his legs are not behind something tall — a house, a cabin, a hall's slab,
  // more than CH_LOW_WALL over his feet —: out of the research post's office the arm stood 6 m out over the cabin's flat
  // roof, the line to his head just over its edge and the roof over everything below his shoulders — an outline for as
  // long as he stood. A low wall, a fence, a crate or the ground's own rise before his feet still let a view count.
  // (CAM-CLEAR-2, `strict`: a dialogue's two-shot — his head and his chest both, and the posts and the see-through
  // things count too: a face half behind the beam pad's arch is not framed)
  _sees(p, hero, strict = false) {
    // (G1-CAM, cost: the same spot asked about the same target again within a frame — the clear view's own test, the
    // arm's two tiers, the lead — reads the answer it already has: nothing it looks at moves within a frame. About half
    // the questions in a walk through the town are repeats.)
    // (STABILIZATION: the answers kept as numbers in one array, 8 a question — not a new array each: ~48 a frame)
    const M = (this._seesM ??= { fid: -1, n: 0, a: new Float64Array(48 * 8) }), A = M.a, st = (strict ? 1 : this._lowOff ? 2 : 0) + (this._softOn ? 4 : 0);
    if (this._busy) {
      if (M.fid !== this._fid) { M.fid = this._fid; M.n = 0; }
      for (let i = 0, j = 0; i < M.n; i++, j += 8) if (A[j] === p.x && A[j + 1] === p.y && A[j + 2] === p.z && A[j + 3] === hero.x && A[j + 4] === hero.y && A[j + 5] === hero.z && A[j + 6] === st) return A[j + 7] === 1;
    }
    const r = strict ? this._line(p, hero.x, hero.y + 1.5, hero.z, true) && this._line(p, hero.x, hero.y + 1.0, hero.z, true)
      : (this._line(p, hero.x, hero.y + 1.5, hero.z) || this._line(p, hero.x, hero.y + 1.0, hero.z)) && (this._lowOff || this._line(p, hero.x, hero.y + CH_LOW_SEE, hero.z, false, false, hero.y + CH_LOW_WALL));
    if (this._busy && M.n < 48) { const j = M.n++ * 8; A[j] = p.x; A[j + 1] = p.y; A[j + 2] = p.z; A[j + 3] = hero.x; A[j + 4] = hero.y; A[j + 5] = hero.z; A[j + 6] = st; A[j + 7] = r ? 1 : 0; }
    return r;
  }

  // CAM-EASE-ROUND: a spot s m from p0 on the way `way` from p0 to p1 → out (false: none). 0: the straight line; 1: round
  // the pivot T — the heading, the arm's length and the tilt over T eased together; 2: the same with the tilt going twice
  // as fast (up first). Along 1 and 2 the spot is the furthest one found (by halving) whose distance from p0 is s at most
  _easeWay(out, p0, p1, T, s, way) {
    const d = p0.distanceTo(p1);
    if (d <= s) { out.copy(p1); return true; }
    if (way === 0) { out.copy(p0).lerp(p1, s / d); return true; }
    const x0 = p0.x - T.x, y0 = p0.y - T.y, z0 = p0.z - T.z, x1 = p1.x - T.x, y1 = p1.y - T.y, z1 = p1.z - T.z;
    const h0 = Math.hypot(x0, z0), h1 = Math.hypot(x1, z1), a0 = Math.hypot(h0, y0), a1 = Math.hypot(h1, y1);
    if (a0 < 0.5 || a1 < 0.5 || h0 < 0.05 || h1 < 0.05) return false;
    const w0 = Math.atan2(x0, z0), dw = angleDiff(w0, Math.atan2(x1, z1)), e0 = Math.atan2(y0, h0), e1 = Math.atan2(y1, h1);
    const at = (f) => {
      const w = w0 + dw * f, a = a0 + (a1 - a0) * f, e = e0 + (e1 - e0) * (way === 2 ? Math.min(1, 2 * f) : f), c = Math.cos(e) * a;
      return out.set(T.x + Math.sin(w) * c, T.y + Math.sin(e) * a, T.z + Math.cos(w) * c);
    };
    let lo = 0, hi = 1;
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (at(m).distanceTo(p0) <= s) lo = m; else hi = m; }
    if (lo <= 0) return false;
    at(lo);
    return true;
  }

  // (CAM-EASE-IN, CAM-BOB: his head or his chest in sight, counting everything a line may meet — the posts, the
  // see-through things, the camera's own volumes, as a dialogue's strict lines do —: a spot those two rules hold the camera
  // on instead of the rules' own must see him so whenever the rules' own does — the camera's sight (_sees) passes the
  // camera's own volumes, and a spot it judged seen hid him for a frame at camfollow's wall)
  _seesAny(p, hero) {
    return this._line(p, hero.x, hero.y + 1.5, hero.z, true) || this._line(p, hero.x, hero.y + 1.0, hero.z, true);
  }

  // G1-CAM (cost): the colliders and the scenery volumes that could hold one of the samples i0 ≤ i < i1 of the line
  // from p (p + d·i/n, as the callers place them) — those filed in the samples' own grid cells, near enough the line
  // across, and up and down — into _segCols / _segVols. Gathered once a line instead of looked up at every 0.25 m
  // sample; each caller's own test on each sample is unchanged, so its answer is too.
  _segCands(p, dx, dy, dz, n, i0, i1, P, occ) {
    _segCols.length = 0; _segVols.length = 0;
    if (i1 <= i0) return;
    const ka = i0 / n, kb = (i1 - 1) / n, ya = p.y + dy * ka, yb = p.y + dy * kb, ylo = Math.min(ya, yb), yhi = Math.max(ya, yb);
    const ax = p.x + dx * ka, az = p.z + dz * ka, bx = p.x + dx * kb, bz = p.z + dz * kb;
    _segSeen.clear();
    let pi = NaN, pj = NaN, vi = NaN, vj = NaN;
    for (let i = i0; i < i1; i++) {
      const k = i / n, x = p.x + dx * k, z = p.z + dz * k;
      if (P) {
        const ci = Math.floor(x / P.cell), cj = Math.floor(z / P.cell);
        if (ci !== pi || cj !== pj) {
          pi = ci; pj = cj;
          const L = P.near(x, z);
          for (let li = 0; li < L.length; li++) {
            const c = L[li];
            if (_segSeen.has(c)) continue;
            _segSeen.add(c);
            if (c.top > ylo && c.bottom < yhi && segDist(c.x, c.z, ax, az, bx, bz) <= (c.type === 'cyl' ? Math.max(c.r, c.sight?.r ?? 0) : Math.hypot(c.hw, c.hd)) + 1e-6) _segCols.push(c);
          }
        }
      }
      if (occ) {
        const ci = Math.floor(x / VG), cj = Math.floor(z / VG);
        if (ci !== vi || cj !== vj) {
          vi = ci; vj = cj;
          const L = vnear(occ, x, z);
          for (let li = 0; li < L.length; li++) {
            const v = L[li];
            if (_segSeen.has(v)) continue;
            _segSeen.add(v);
            if (v.top >= ylo && v.y0 <= yhi && segDist(v.x, v.z, ax, az, bx, bz) <= (v.kind === 'rev' ? v.R : Math.hypot(v.hw, v.hd)) + 1e-6) _segVols.push(v);
          }
        }
      }
    }
  }

  // (is the line from p to (tx, ty, tz) clear? the end left out: what is right there; `tall`: only what stands higher
  // than that counts — CAM-ROOFEDGE)
  // (FACE-3: `skip`, a collider the line may pass — the booth a face is framed in through its open side, see FV_BOOTH_R)
  // (CAM-FIXTOP: `own`, the camera's own volumes — camOnly — count without the strict lines' posts and see-through things)
  _line(p, tx, ty, tz, strict = false, ground = true, tall = -Infinity, skip = null, own = false) {
    const P = this.physics, occ = this.occ?.(), T = ground ? this.terrain : null;
    const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z, n = Math.ceil(Math.hypot(dx, dy, dz) / 0.25);
    this._segCands(p, dx, dy, dz, n, 1, n - 1, P, occ);
    const cols = _segCols, vols = _segVols;
    for (let i = 1; i < n - 1; i++) {
      const k = i / n, x = p.x + dx * k, y = p.y + dy * k, z = p.z + dz * k;
      if (T && T.heightAt(x, z) > y + 0.05) return false;
      for (let ci = 0; ci < cols.length; ci++) {
        const c = cols[ci];
        if (!c.enabled || c.fades || (c.camSkip && occ) || y >= c.top || y <= c.bottom || c.top < tall || c === skip) continue;
        // (CAM-CROWN, PLAYTHROUGH PT-7: a dense crown down to the ground — the tall cypress-like trees, the pines — hides
        // him like a wall within its core, c.sight: behind one at the depot bunker's wheel and at the glider field the
        // camera kept its view and he showed as an outline through the leaves. A round tree's crown, high over its trunk,
        // is still seen under)
        // (CAM-COVER, release audit v75 F-8: a round tree's crown, sight.soft, only once he has stood a moment: _chase)
        // (AUDIT-FIX, RELEASE-AUDIT-v96 A-6: `bulb`, a round crown's leaf mass as drawn — round, flattened at its top and its
        //  foot: (d / r)² + (h / half-height)⁴ < 1, h from the middle of y0..y1 — world.js SIGHT)
        if (c.sight && (!c.sight.soft || this._softOn) && y > c.sight.y0 && y < c.sight.y1 && (x - c.x) ** 2 + (z - c.z) ** 2 < c.sight.r ** 2 * (c.sight.bulb ? 1 - ((2 * y - c.sight.y0 - c.sight.y1) / (c.sight.y1 - c.sight.y0)) ** 4 : 1)) return false;
        if (strict ? c.type === 'cyl' && c.r < 0.15 : c.seeThrough || (c.type === 'cyl' && c.r < 1.5)) continue;
        if (P._inside(c, x, z, 0)) return false;
      }
      // (occlude.js hit(), every volume: none skipped, the camera's own ones — camOnly — left out; G1-CAM: but they count
      // for a dialogue's two-shot, `strict`: a face is not framed through the pipeline or the beam pad's arch)
      for (let vi = 0; vi < vols.length; vi++) { const v = vols[vi]; if ((strict || own || !v.camOnly) && v.top >= tall && y >= v.y0 && y <= v.top && y <= occ.topAt(v, x, z)) return false; }
    }
    return true;
  }

  // CAM-CLEAR-2: how many of the lines from p to the space round him are cut (CH_CLUT: beside him either side as the
  // camera sees him, near and further out, and over his head): a roof or a wall filling half the frame next to him
  _clutter(p, hero) {
    const dx = hero.x - p.x, dz = hero.z - p.z, L = Math.hypot(dx, dz) || 1, rx = -dz / L, rz = dx / L;
    let n = 0;
    for (let i = 0; i < CH_CLUT.length; i++) { const s = CH_CLUT[i][0], up = CH_CLUT[i][1]; if (!this._line(p, hero.x + rx * s, hero.y + up, hero.z + rz * s, false, false)) n++; }   // (the ground beside him on a slope is no clutter)
    return n;
  }

  // CAM-FOLLOW: how far a camera at (x, y, z) must rise to keep over the terrain round it (1.3 m straight under it,
  // 0.8 m at CLEAR_R: a cliff's face and the rocks set in its rim) and to keep the line to his pivot T 0.8 m over the ground
  // between; `hard`: only the least it may ever come to the ground (0.45 m under it, 0.35 m at HARD_R), held at once
  _groundNeed(x, y, z, T, hard = false) {
    const H = this.terrain;
    if (!H) return 0;
    let need = H.heightAt(x, z) + (hard ? 0.45 : 1.3) - y;
    for (let i = 0; i < RING.length; i++) { const E = RING[i], r = E[0]; if (hard && r > HARD_R) break; const n = H.heightAt(x + E[1], z + E[2]) + (hard ? lerp(0.45, 0.35, r / HARD_R) : lerp(1.3, 0.8, r / CLEAR_R)) - y; if (n > need) need = n; }
    if (hard) return Math.max(0, need);
    for (let k = 0.3; k <= 1.0001; k += 0.35) {
      const n = (H.heightAt(T.x + (x - T.x) * k, T.z + (z - T.z) * k) + 0.8 - (T.y + CH_PIVOT + (y - T.y - CH_PIVOT) * k)) / k;
      if (n > need) need = n;
    }
    return Math.max(0, need);
  }

  // CAM-CLEAR-2: the most the ground's lift may raise a camera at p over his pivot T and stand it no steeper than
  // CH_RIM_EL (over a cliff's rim the arm comes in instead of rising 20 m)
  _rimCap(p, T) { return Math.max(0, Math.hypot(p.x - T.x, p.z - T.z) * Math.tan(CH_RIM_EL) - (p.y - T.y - CH_PIVOT)); }

  // CAM-CLEAR-2: the ground's lift for a camera at p: the comfortable one capped at the rim (_rimCap), never under the
  // least (`tight`: only the least)
  _chaseLift(p, T, tight) {
    if (tight) return this._groundNeed(p.x, p.y, p.z, T, true);
    const soft = this._groundNeed(p.x, p.y, p.z, T), cap = this._rimCap(p, T);
    return soft <= cap ? soft : Math.max(cap, this._groundNeed(p.x, p.y, p.z, T, true));   // (the soft need is never under the least)
  }

  // CAM-CLEAR-2: is the line from p to his feet or his middle through a pipe's tube (a camOnly volume: the camera's
  // sight passes through those, but a thick pipe across the bottom of the frame hides him from the waist down)?
  _pipeCut(p, hero) {
    const occ = this.occ?.();
    if (!occ) return false;
    for (let hi = 0; hi < 2; hi++) {
      const hy = hi === 0 ? 0.3 : 1.0;
      const dx = hero.x - p.x, dy = hero.y + hy - p.y, dz = hero.z - p.z, n = Math.ceil(Math.hypot(dx, dy, dz) / 0.25);
      this._segCands(p, dx, dy, dz, n, 1, n - 2, null, occ);   // (G1-CAM, cost: see _segCands)
      for (let i = 1; i < n - 2; i++) {
        const k = i / n, x = p.x + dx * k, y = p.y + dy * k, z = p.z + dz * k;
        for (let vi = 0; vi < _segVols.length; vi++) { const v = _segVols[vi]; if (v.camOnly && y >= v.y0 && y <= occ.topAt(v, x, z)) return true; }
      }
    }
    return false;
  }

  // CAM-CLEAR-2: a camera on heading yw, arm a, tilt q from his pivot T, lifted over the ground as the arm would be:
  // -1 in or against something or not seeing him; else what its view costs beyond the swing, the rise and the arm (a
  // pipe across the line to his feet, _pipeCut; the space round him cut, _clutter)
  _chaseOK(T, yw, a, q, heroV, rise = 0) {
    const h = Math.cos(q) * a, p = _e.set(T.x + Math.sin(yw) * h, T.y + CH_PIVOT + Math.sin(q) * a, T.z + Math.cos(yw) * h);
    p.y += this._chaseLift(p, T, false);
    if (this._solidAt(p, CH_GAP) || !this._sees(p, heroV) || !this._overGround(p, heroV)) return -1;
    // (CAM-WALKSWING: and the arm reaches it — the walls' cut along it, as the arm's own (armFor) — or it is no view
    // the arm can take: by a house's corner on Kesh's south lane the whole arm behind him stood clear and saw him, so
    // nothing looked round, while the arm could not get out past the corner and stayed at MIN-VIEW)
    if (this.occluded(T, Math.cos(q), Math.sin(q), yw, a, true, true) < a - 0.01) return -1;
    if (rise > 0 && this._overTall(p, heroV)) return -1;   // (a rise looks over a low wall or a fence, not over a house)
    const hid = (this._pipeHid = this._pipeHides(p, heroV));   // (PIPE-CAM: read by _chaseClear and _walkClears)
    return (this._pipeCut(p, heroV) ? CH_K_PIPE : 0) + (hid ? CH_K_PIPE_HIDE : 0) + this._clutter(p, heroV) * CH_K_CLUT;
  }

  // PIPE-CAM: do the lines from p to his head and to his chest both pass through the pipeline's tube (a volume marked
  // `pipe`: island.js pipeVolumes)? (as _pipeCut, the same samples and candidates, nothing made)
  _pipeHides(p, hero) {
    const occ = PIPECAM ? this.occ?.() : null;
    if (!occ) return false;
    for (let hi = 0; hi < 2; hi++) {
      const dx = hero.x - p.x, dy = hero.y + (hi === 0 ? 1.5 : 1.0) - p.y, dz = hero.z - p.z, n = Math.ceil(Math.hypot(dx, dy, dz) / 0.25);
      this._segCands(p, dx, dy, dz, n, 1, n - 1, null, occ);
      let cut = false;
      for (let i = 1; i < n - 1 && !cut; i++) {
        const k = i / n, x = p.x + dx * k, y = p.y + dy * k, z = p.z + dz * k;
        for (let vi = 0; vi < _segVols.length; vi++) { const v = _segVols[vi]; if (v.pipe && y >= v.y0 && y <= occ.topAt(v, x, z)) { cut = true; break; } }
      }
      if (!cut) return false;
    }
    return true;
  }

  // CAM-CLEAR-2: does the line from p to his head pass over anything standing more than CH_LOW_WALL over his feet (a
  // house, a wall taller than a fence)?
  _overTall(p, hero) {
    const P = this.physics, occ = this.occ?.(), lim = hero.y + CH_LOW_WALL;
    const dx = hero.x - p.x, dz = hero.z - p.z, n = Math.ceil(Math.hypot(dx, dz) / 0.5);
    for (let i = 1; i < n; i++) {
      const k = i / n, x = p.x + dx * k, z = p.z + dz * k;
      if (P) { const L = P.near(x, z); for (let ci = 0; ci < L.length; ci++) { const c = L[ci]; if (c.enabled && !c.fades && !c.seeThrough && !(c.type === 'cyl' && c.r < 0.6) && c.top > lim && P._inside(c, x, z, 0)) return true; } }
      if (occ) { const L = occ.near(x, z); for (let vi = 0; vi < L.length; vi++) { const v = L[vi]; if (!v.camOnly && occ.topAt(v, x, z) > lim) return true; } }
    }
    return false;
  }

  // CAM-CLEAR-2: does the line from p to his chest keep CH_SIGHT_G over the terrain between (a cliff's rocks stand out
  // of the slope it is cut from; the line grazing the rim showed the rock and not him)?
  _overGround(p, hero) {
    const H = this.terrain;
    if (!H) return true;
    const dx = hero.x - p.x, dy = hero.y + 1.0 - p.y, dz = hero.z - p.z, n = Math.max(2, Math.ceil(Math.hypot(dx, dz) / 0.5));
    for (let i = 1; i < n; i++) {
      const k = i / n; if (k < 0.12 || k > 0.88) continue;
      const x = p.x + dx * k, z = p.z + dz * k, y = p.y + dy * k - CH_SIGHT_G;
      if (H.heightAt(x, z) > y) return false;
      // (and no face within CH_SIGHT_R beside it: a steep face's rocks stand out of it sideways by that much)
      for (let ri = 1; ri < RIM5.length; ri++) { const ox = RIM5[ri][0], oz = RIM5[ri][1]; if ((ox || oz) && H.heightAt(x + ox * CH_SIGHT_R, z + oz * CH_SIGHT_R) > y + CH_SIGHT_G) return false; }
    }
    return true;
  }

  // CAM-CLEAR-2: the cheapest clear view round him (see CH_SW_*), searched a few candidates a frame (at most n; the
  // search S carries on next frame where it stopped) → true when done, S.best: { sw, rise, cost } or null (nothing clear
  // even at the shortest of CH_FRAC: the arm's own search below takes over at his back)
  _chaseSearch(S, T, yaw0, full, pq, heroV, n = Infinity) {
    for (; S.fi < CH_FRAC.length; S.fi++, S.ci = 0) {
      const f = CH_FRAC[S.fi], a = full * f, armCost = CH_K_ARM * (1 - f), set = CH_CANDS[f >= 0.8 ? 0 : 1], p0 = pq(a, 0);
      if (S.best && armCost >= S.best.cost) break;
      for (; S.ci < set.length; S.ci++) {
        const [sw, rise, c0] = set[S.ci], cost = c0 + armCost, far = S.walk ? CH_K_SW_WALK * Math.max(0, Math.abs(sw) - CH_WALK_SW) : 0;
        if (Math.abs(sw) > (S.maxSw ?? Infinity)) continue;   // (CAM-KEYWALK: walking with his back kept, a small swing only)
        if (S.best && cost >= S.best.cost) break;
        if (S.best && cost + far >= S.best.cost) continue;   // (CAM-WALKFAR: the list is in the order of cost without it)
        const q = pq(a, rise);
        if (Math.abs(q - p0) < Math.abs(rise) * 0.5) continue;   // (past the top or the bottom: no real rise or dip)
        if (n-- <= 0) return false;
        const ok = this._chaseOK(T, yaw0 + sw, a, q, heroV, rise);
        if (ok < 0) continue;
        const c = cost + far + ok;
        if (!S.best || c < S.best.cost) S.best = { sw, rise, cost: c, f };
      }
    }
    return true;
  }

  // CAM-CLEAR-2: the cost of keeping the view it has (its swing and rise at the arm fractions), or Infinity
  _chaseKeep(T, yaw0, sw, rise, full, pq, heroV, walk = false) {
    for (const f of CH_FRAC) {
      const ok = this._chaseOK(T, yaw0 + sw, full * f, pq(full * f, rise), heroV, rise);
      if (ok >= 0) return Math.abs(sw) * CH_K_SW + Math.abs(rise) * CH_K_RISE + CH_K_ARM * (1 - f) + ok + (walk ? CH_K_SW_WALK * Math.max(0, Math.abs(sw) - CH_WALK_SW) : 0);
    }
    return Infinity;
  }

  // CAM-STEADY: walking on as he walks now, is his back clear at the whole arm CH_WALK_SEE s on, either of them (the view
  // at his back there seeing him, _chaseOK)?
  _walkClears(C, T, yaw0, full, pq, heroV, dt) {
    if (!C.pT) return false;
    for (const s of CH_WALK_SEE) {
      const k = s / dt, ox = (T.x - C.pT.x) * k, oz = (T.z - C.pT.z) * k;
      const T2 = (C._wT ??= new THREE.Vector3()).set(T.x + ox, T.y, T.z + oz), H2 = (C._wH ??= new THREE.Vector3()).set(heroV.x + ox, heroV.y, heroV.z + oz);
      if (this._chaseOK(T2, yaw0, full, pq(full, 0), H2) >= 0 && !this._pipeHid) return true;   // (PIPE-CAM: behind the tube is not clear)
    }
    return false;
  }

  // CAM-CLEAR-2: the swing and the rise this frame (C.sw, C.rise toward their goals; see CH_SW_*). dyc: how far the
  // chase's own heading turned this frame (the whole view's turn stays within vmax)
  _chaseClear(dt, C, T, yaw0, full, pq, heroV, fresh, lock, dyc, vmax, backArm = null) {
    if (fresh || C.sw == null) Object.assign(C, { sw: 0, swV: 0, rise: 0, riseV: 0, swGoal: 0, riseGoal: 0, swCost: 0, searchT: 0, baseT: 0, srch: null, sideT: 0, coolT: 0 });
    if (lock || C.door) { C.swGoal = 0; C.riseGoal = 0; C.baseT = 0; C.sideT = 0; C.srch = null; }   // (CAM-DOORS: at his back after a scene change)
    else if (!fresh && (C.freshT = Math.max(0, (C.freshT || 0) - dt)) > 0) { /* (a new shot holds its view CH_FRESH_HOLD s: no move just after the cut) */ }
    else if (C.sideT > 0 && (C.arm ?? 0) < Math.min(C.wantOut ?? 0, CH_SIDE_OUT) - 0.1) C.sideT -= dt;   // (a side-step past a post, held: below)
    else {
      C.sideT = 0;
      // (at his back at the full arm, clear: back there, once it has stayed so CH_SW_HOLD s)
      C.searchT -= dt; C.coolT = Math.max(0, (C.coolT || 0) - dt);
      // (at his back the space round him may be cut on one side — a house he walks past —: that is no reason to swing)
      const b0 = this._chaseOK(T, yaw0, full, pq(full, 0), heroV), base = b0 >= 0 && b0 <= 2 * CH_K_CLUT + 1e-6;
      // (PIPE-CAM: his back's view hidden by the pipe's tube CH_PIPE_T s: it looks round him, walking too — see CH_K_PIPE_HIDE)
      // (and with his back's whole arm blocked — the promenade's shelf behind him, the arm risen and drawn in —, the view
      //  where it stands now: there it looked down the main's line for 3.6 s under Modern controls)
      C.pipeT = !lock && !C.door && !fresh && (b0 >= 0 ? this._pipeHid : this._pipeHides(this.cam.position, heroV)) ? (C.pipeT || 0) + dt : 0;
      const pipeGo = C.pipeT >= CH_PIPE_T;
      // (while he walks, his back blocked — a house's corner he walks past, a door he walks up to — the arm comes in as
      // before: a swing out and back as he passes turned the view against his own turns; it looks round once he stands)
      const walking = C.pT && Math.hypot(T.x - C.pT.x, T.z - C.pT.z) / dt > 0.6;
      C.baseT = base ? C.baseT + dt : 0; C.blockT = base || walking ? 0 : (C.blockT || 0) + dt;
      // (CAM-WALKFAR: walking on ahead — away from the view's side, within 60° of it —, not backing up toward it)
      const ahead = walking && (T.x - C.pT.x) * Math.sin(yaw0) + (T.z - C.pT.z) * Math.cos(yaw0) < -0.5 * Math.hypot(T.x - C.pT.x, T.z - C.pT.z);
      // CAM-WALKSWING (the School's channel on Desert Island: turned toward the camp and walking up out of it past the
      // school's wall, the arm stood at 0.8-3.2 m for 2-6 s, his back filling the screen): walking too, once his back has
      // stayed blocked outright with the arm drawn in under CH_WALK_CUT of it for CH_WALK_T s — no corner he walks past,
      // a stretch — it looks round him; drawn in to MIN-VIEW's least (over his head), after CH_WALK_T0 s
      const deep = b0 < 0 && (C.want ?? full) < CH_WALK_CUT * full;
      C.deepT = deep ? (C.deepT || 0) + dt : 0;
      // (and turning toward a heading whose back is blocked outright — away from Tarra's door, toward the next stair-stone
      // round the old mill — it looks round that heading at once, before the turn draws the arm in: _chase waits for it)
      // (neither while he is still turning: round a heading that moves on each search it chose one way and then the
      // other — away from Tarra's door the view swung 40° out, back and 30° out the other way within the turn)
      // (CAM-STEADY: stepping back toward the view, MIN-VIEW's quicker look round waits as long as any other: off the pier's
      // end the walk began with a step back, and the swing it chose came straight back as he walked on)
      let deepGo = Math.abs(C.vyaw) < CH_TURN_V && ((deep && C.deepT >= ((C.want ?? full) <= CH_MIN_VIEW + 0.3 && !(walking && !ahead) ? CH_WALK_T0 : CH_WALK_T)) || (b0 < 0 && Math.abs(angleDiff(C.yaw, yaw0)) > CH_TURN_SRCH));
      // CAM-KEYWALK (the user on Follow, Medium: "the camera lost balance and is not behind Twinsen"): walking a steady way
      // with his back blocked at the whole arm, the view keeps to his back while that still gives CH_WALK_KEEP m or more of
      // arm that sees him (risen over the wall behind him included, armFor's `high`): no swing round him, and a swing
      // taken comes back as he walks. Walking south from the hostel's door along the terrace under the fort's wall the
      // view stood 80° off his back to the end; by the station yard's wall and the Bug-street house 40-70° for 1-3 s
      const kr = !base && !fresh && !lock && !C.door && walking && backArm && Math.abs(C.vyaw) < CH_TURN_V ? backArm(yaw0) : null;
      // (kept, it holds down to CH_WALK_HOLD m and CH_WALK_GRACE s past a dip: walking on past the hostel's portico the
      // risen arm read 6.5, 3.9, 4.6 m on successive looks, and each dip under the bar started a swing of 40°)
      const keep0 = !!kr && kr[1] && kr[0] >= (C.kbT > 0 || C.kbG > 0 ? CH_WALK_HOLD : CH_WALK_KEEP);
      C.kbG = keep0 ? CH_WALK_GRACE : Math.max(0, (C.kbG || 0) - dt);
      const backKeep = keep0 || (!!kr && C.kbG > 0 && C.kbT > 0);
      this.why.kb = kr ? kr[0] * (kr[1] ? 1 : -1) : 0;   // (tests/lib/camwalk.js traces it)
      // (CAM-STEADY: walking, a turn toward a heading whose back still gives CH_WALK_KEEP m of arm that sees him is no
      // reason to look round at once — the arm comes in a little there: with Modern controls each 45° step of the stick
      // turned the chase, a 10° swing was taken and came back, and the view turned more often than he did)
      if (deepGo && walking && !deep && !fresh && !lock && !C.door && backArm) { const r = kr ?? backArm(yaw0); if (r[1] && r[0] >= CH_WALK_KEEP) deepGo = false; }
      C.kbT = backKeep ? (C.kbT || 0) + dt : 0;
      // CAM-FOLD (camsteady, Follow, off the harbour pier's end: heading reversals 12/min over his own 8.6): turned round at
      // the end with his back to the posts, the view over his head, a swing of 40-47° was chosen as he stepped off — the
      // same way the chase still turned —: his back was clear again a step on (3.2 m over his head, then 6.5 m) but the
      // swing went on out past his back and came back, two turns of the view he never made. A swing still on its way out
      // is let go once he walks on ahead and his back, CH_FOLD_T s on along his walk, gives CH_WALK_KEEP m of arm that sees
      // him (CAM-KEYWALK's bar, the risen arm included; a stretch of wall he walks along still has its swing: CAM-WALKSWING); what of it lies
      // between the chase and his back is folded into the chase's own heading (the view does not move for it: the chase
      // carries on from there to his back, the way it was turning), the rest comes back
      if (!fresh && !lock && !C.door && ahead && backArm && C.swGoal && Math.abs(C.sw) < Math.abs(C.swGoal) - 1e-3 && Math.sign(C.sw || C.swGoal) === Math.sign(C.swGoal)) {
        const k = CH_FOLD_T / dt, r = backArm(yaw0, (C._fT ??= new THREE.Vector3()).set(T.x + (T.x - C.pT.x) * k, T.y, T.z + (T.z - C.pT.z) * k));
        if (r[1] && r[0] >= CH_WALK_KEEP) {
          C.swGoal = 0; C.riseGoal = 0; C.swCost = 0; C.coolT = CH_SW_COOL; C.walkSw = true; C.srch = null;
          const g = angleDiff(C.yaw, yaw0), take = Math.sign(C.sw) === Math.sign(g) ? Math.sign(C.sw) * Math.min(Math.abs(C.sw), Math.abs(g)) : 0;
          if (take) {
            const k = take / C.sw, v = C.vyaw + C.swV * k, rest = Math.abs(g - take);
            C.yaw += take; C.sw -= take; C.swV = 0;   // (the rest stops where it stands: no further out)
            C.vyaw = Math.sign(v) === Math.sign(g) ? Math.sign(v) * Math.min(Math.abs(v), CH_W * rest) : v;   // (and never faster than the chase's spring can stop on his back from there)
          }
        }
      }
      if (base) C.srch = null;
      // (CAM-STAIRS: a swung view drawn in past CH_COOL_ARM of the arm while his back stands clear at the full arm goes
      // back at once: by the fort's south-west tower a swing chosen while he stood under the slope was kept 1.2 s more as
      // he walked on up the passage, and its heading ran the arm into the tower — in to 3.2 m, over his head and out)
      const pinned = (C.swGoal || C.riseGoal) && (C.want ?? full) < CH_COOL_ARM * full;
      if (base && (fresh || C.baseT >= CH_SW_HOLD || (C.swGoal === 0 && C.riseGoal === 0) || pinned)) {
        if (C.swGoal || C.riseGoal) C.coolT = CH_SW_COOL;   // (let go: not swung out again at once)
        C.swGoal = 0; C.riseGoal = 0; C.swCost = 0;
      } else if (backKeep && C.kbT >= CH_WALK_KEEP_T && Math.abs(C.swGoal) > CH_WALK_SW) {
        // (back as he walks, eased: _chaseClear's swing below lets a walk's swing back while he walks)
        C.coolT = CH_SW_COOL; C.swGoal = 0; C.riseGoal = 0; C.swCost = 0; C.walkSw = true;
      }
      // (only once his back has stayed blocked CH_SW_DELAY s: a tree's trunk the view swings past is no reason; turning on
      // the spot, a view merely cluttered waits for the turn to end: a swing then would fight the turn; just let go
      // (CH_SW_COOL s), only a view at his back that is blocked outright and would draw the arm in past CH_COOL_ARM of it)
      // (CAM-WALKSWING: a blocked one too waits while the view turns faster than 2 × CH_TURN_V: it looks round the heading
      // the turn goes to, which moves on with each search)
      else if (!base && (fresh || C.srch || (C.searchT <= 0 && (C.blockT >= CH_SW_DELAY || deepGo || pipeGo) && (!(C.coolT > 0) || pipeGo || (b0 < 0 && (C.want ?? full) < CH_COOL_ARM * full))))
        && (fresh || (b0 < 0 && Math.abs(C.vyaw) < 2 * CH_TURN_V) || Math.abs(C.vyaw) < 0.5)
        // (CAM-WALKSWING: a swing just chosen is kept CH_SW_MIN s before another search may change it: on the old mill's
        // stair-stones, his pivot still rising after a landing, a search every CH_SEARCH_T s chose 20°, 40°, 60° and then
        // −50° within a second)
        && (fresh || C.srch || !(C.swGoal || C.riseGoal) || !((C.clk ?? 0) - (C.swAt ?? -1e9) < CH_SW_MIN))) {
        // (a few candidates a frame — CH_SEARCH_N —, all at once for a new shot behind the fade; only those cheaper by
        // CH_K_KEEP than keeping the view it has)
        // (CAM-STEADY: walking on ahead, away from what blocks his back, with no swing taken: when his back is clear at the
        // whole arm half a second or a second on along his walk (CH_WALK_SEE), it does not look round — he walks clear of it, and the swing out and
        // back added two turns of the view to his own: off the harbour pier's end, round the corner by Twinsen's house)
        // (a search begun while he still turned on the spot, done once he walks so, is let go the same way)
        if (!fresh && ahead && !C.swGoal && !C.riseGoal && this._walkClears(C, T, yaw0, full, pq, heroV, dt)) { C.searchT = CH_SEARCH_T; C.srch = null; }
        else {
        if (fresh || !C.srch) {
          const keep = C.swGoal === 0 && C.riseGoal === 0 ? (b0 >= 0 ? b0 : Infinity) : fresh ? Infinity : this._chaseKeep(T, yaw0, C.swGoal, C.riseGoal, full, pq, heroV, ahead);
          C.srch = { fi: 0, ci: 0, maxSw: backKeep ? CH_WALK_SW : Infinity, walk: ahead, best: keep < Infinity ? { keep: true, cost: keep - CH_K_KEEP, k0: keep } : null };
        }
        if (this._chaseSearch(C.srch, T, yaw0, full, pq, heroV, fresh ? Infinity : CH_SEARCH_N)) {
          let b = C.srch.best;
          C.srch = null;
          // (kept at the full arm, it looks again less often)
          C.searchT = b?.keep && b.k0 - Math.abs(C.swGoal) * CH_K_SW - Math.abs(C.riseGoal) * CH_K_RISE < 0.5 ? CH_SEARCH_T * 4 : CH_SEARCH_T;
          // (CAM-STEADY: walking, a new swing the same way as the one under way and a little less of it keeps the one it
          // has: 0.87 → 0.70 rad turned the view back 8° for nothing)
          if (b && !b.keep && !fresh && walking && b.sw && Math.sign(b.sw) === Math.sign(C.sw) && Math.abs(b.sw) < Math.abs(C.sw) && Math.abs(C.sw) - Math.abs(b.sw) < CH_SW_PART) b.sw = C.sw;
          // (CAM-FOLD: nor is one taken while he is pushed on ahead — the stick forward, walking or about to — when his back
          // CH_FOLD_T s on that way, at a walk, gives CH_WALK_KEEP m of arm that sees him: off the pier's end the swing began
          // as he stepped off, and the view stood past his back before he walked clear of the posts)
          if (b && !b.keep && C.fwd && backArm) {
            const r = backArm(yaw0, (C._fT ??= new THREE.Vector3()).set(T.x - Math.sin(yaw0) * CH_FOLD_D, T.y, T.z - Math.cos(yaw0) * CH_FOLD_D));
            if (r[1] && r[0] >= CH_WALK_KEEP) b = { keep: true, k0: C.swCost };   // (as if the view it has were kept)
          }
          if (b && !b.keep) { C.swGoal = b.sw; C.riseGoal = b.rise; C.swCost = b.cost; C.walkSw = walking || deep; C.swAt = C.clk ?? 0; }
          else if (b) C.swCost = b.k0;
          else { C.swGoal = 0; C.riseGoal = 0; C.swCost = Infinity; }   // (nothing clear round him: at his back, the arm comes in)
        }
        }
      }
    }
    if (fresh) { C.sw = C.swGoal; C.rise = C.riseGoal; C.swV = C.riseV = 0; C.turnDir = 0; C.freshT = C.sw || C.rise ? CH_FRESH_HOLD : 0; return; }
    // the swing: eased toward its goal, and the view's whole turn this frame within vmax
    // (a swing let back toward his back — less of it — goes only while he walks, and only the way the view last turned:
    // it rides on his own turns, never turning the view back against the way it went — a view swung out, back and out
    // again turned three ways where he turned one; standing, it waits)
    {
      const e = C.swGoal - C.sw, back = Math.abs(C.swGoal) < Math.abs(C.sw) && Math.sign(e) === -Math.sign(C.sw);
      const moving = C.pT && Math.hypot(T.x - C.pT.x, T.z - C.pT.z) / dt > 0.6;
      // (a swing out against the way the chase is turning waits until the view has stood still CH_SW_STILL s: it would
      // fight the turn and turn the view back and forth)
      C.stillT = Math.abs(dyc) < 0.1 * dt ? (C.stillT || 0) + dt : 0;
      // (a view drawn in where it stands — stuck behind a post, a side-step under way — is never held: it moves to the clear one)
      // (CAM-STAIRS: nor one drawn in at its own heading past CH_COOL_ARM of the arm; and standing, once the view has stood
      // still CH_SW_SETTLE s, a swing let back goes back to his back: it waited for him to walk on, and on the asylum's
      // forecourt, turned and standing, the view stayed 10-20° off his back — up to CH_SW_FAR — for as long as he stood)
      const cut = (C.sideT || 0) > 0 || (C.arm ?? 0) < Math.min(C.wantOut ?? 0, CH_SIDE_OUT) - 0.5 || (C.want ?? full) < CH_COOL_ARM * full;
      const settle = !moving && C.stillT >= CH_SW_SETTLE && Math.abs(C.vyaw) < 0.2;
      // (CAM-WALKSWING: a swing taken while he walked, or with the arm deep in, comes back while he walks, eased: it was
      // no turn of his; and it goes out once the chase has all but settled — waiting for it to stand quite still held the
      // view at the school's wall 0.6 s more)
      if (C.swGoal === 0 && Math.abs(C.sw) < 0.01) C.walkSw = false;
      // (CAM-STEADY: a walk's swing too waits for the chase to stand still or turn its way, CH_BACK_WAIT s at the most)
      // (CAM-RIDE, camsteady's Modern street at Far: heading reversals 103.4/min over his own 101.7: turning by Bug Street's
      // pair the walk took a one-step swing, 10°, the way the chase turned, and 0.3 s after the chase stood it came back
      // the other way — a turn of the view he never made, twice on the route; off the harbour pier's end the 6° CAM-FOLD left
      // came back the same way. A walk's swing of CH_SW_SMALL or less waits for the chase to turn its way — it rides on his
      // next turn — or CH_BACK_WAIT_SMALL s at the most; standing, as before, it settles back)
      const small = C.walkSw && Math.abs(C.sw) <= CH_SW_SMALL, ride = small && moving && (C.backT || 0) < CH_BACK_WAIT_SMALL && (C.want ?? full) >= CH_MIN_VIEW;   // (held so while the view where it stands keeps MIN-VIEW's arm or more: a view that small a turn off his back needs about the arm his back does, and an arm still letting out after an in-cut is no reason to turn back)
      const walkBack = C.walkSw && (small ? !ride : C.stillT >= CH_SW_STILL || (C.backT || 0) >= CH_BACK_WAIT);
      const hold = back ? (ride && C.turnDir && Math.sign(e) !== C.turnDir) || !cut && !settle && !walkBack && (!(moving || C.walkSw) || (C.turnDir && Math.sign(e) !== C.turnDir))
        : Math.abs(e) > 1e-4 && Math.sign(C.swV) !== Math.sign(e) && C.turnDir && Math.sign(e) !== C.turnDir && C.stillT < CH_SW_STILL && !(C.walkSw && Math.abs(C.vyaw) < CH_WALK_OUT_V);
      C.backT = back && hold ? (C.backT || 0) + dt : 0;
      // (CAM-ALLEY: standing with the view over his head — his back to a wall, in an alley — the swing out to a clear view
      // goes at CH_SW_V_OVER: at CH_SW_V a quarter turn took 1.6 s more over his head, pressed against the meter's wall)
      const over = (C.overK ?? 0) >= 1 && !moving && Math.abs(C.swGoal) > Math.abs(C.sw), vS = over ? CH_SW_V_OVER : CH_SW_V, aS = over ? CH_SW_A_OVER : CH_SW_A;
      const want = hold ? 0 : Math.sign(e) * Math.min(vS, Math.sqrt(1.6 * aS * Math.abs(e))), a = aS * dt;
      C.swV += clamp(want - C.swV, -a, a);
      if (hold && Math.sign(C.swV) === Math.sign(e)) C.swV = 0;
      let st = C.swV * dt;
      if ((e > 0 && st > e) || (e < 0 && st < e)) { st = e; C.swV = 0; }
      const lim = vmax * dt, st0 = st;
      st = clamp(st, -lim - dyc, lim - dyc);
      if (st !== st0) C.swV = st / dt;   // (held back by the chase's own turn: its speed is what it really moved)
      if (Math.abs(e) < 1e-4 && !hold) { st = e; C.swV = 0; }
      C.sw += st;
      // (the way the view last turned, its chase and its swing together)
      if (Math.abs(dyc + st) > 0.002) C.turnDir = Math.sign(dyc + st);
    }
    // the rise: eased toward its goal
    {
      // (CAM-KEYWALK: into a dip — under an arch he runs into — quicker, CH_DIP_V and CH_DIP_A: at the rise's pace the arm had
      // come in to 1 m at his back in the station gate's passage before the view had dipped under its arch)
      const dip = C.riseGoal < 0 && C.rise > C.riseGoal, e = C.riseGoal - C.rise, want = Math.sign(e) * Math.min(dip ? CH_DIP_V : CH_RISE_V, Math.sqrt((dip ? CH_DIP_A : 2) * Math.abs(e))), a = (dip ? CH_DIP_A : 1.5) * dt;
      C.riseV += clamp(want - C.riseV, -a, a);
      const st = C.riseV * dt;
      if ((e > 0 && st >= e) || (e < 0 && st <= e) || Math.abs(e) < 1e-4) { C.rise = C.riseGoal; C.riseV = 0; } else C.rise += st;
    }
  }

  // PADCAM-2312, Follow's swing behind him (_back): the chase's heading and its swing off his back together, the shorter way,
  // to his back — or, blocked there at every length of the arm, to the cheapest clear view round it (_chaseSearch)
  _chaseBack(dt, C, T, full, pq, heroV) {
    const B = this._back, f = C.goal;
    if (B.off == null) {
      B.off = 0; B.rise = 0;
      if (!C.door && this._chaseKeep(T, f, 0, 0, full, pq, heroV) === Infinity) {
        const S = { fi: 0, ci: 0, walk: false, best: null };
        this._chaseSearch(S, T, f, full, pq, heroV);
        if (S.best) { B.off = S.best.sw; B.rise = S.best.rise; }
      }
      Object.assign(C, { swGoal: B.off, riseGoal: B.rise, swV: 0, riseV: 0, swAt: C.clk ?? 0, srch: null, sideT: 0, blockT: 0, baseT: 0, walkSw: false });
    }
    B.to = f + B.off;
    const k = this._backStep(dt), st = angleDiff(C.yaw + C.sw, B.to) * k, ds = (B.off - C.sw) * k;
    C.sw += ds; C.yaw += st - ds; C.dyc = st - ds; C.rise += (B.rise - C.rise) * k;
    C.vyaw = k >= 1 ? 0 : st / dt;
    this.why.swingBy = 'back';
    if (k >= 1) this._back = null;
  }

  // CAM-FOLLOW: the chase camera behind his back (see the header and CH_*)
  _chase(dt, hero, heroAngle, input, snap) {
    const cam = this.cam, P = this.physics, W = this.why, C = (this.ch ??= { init: false });
    dt = Math.max(dt, 1e-4);
    // the ground under him (a jump doesn't lift the view; falling further than a jump, it follows him down)
    const gy = Math.max(P ? P.groundAt(hero.x, hero.z, hero.y + 0.3) : hero.y, hero.y - 2.5);
    const tp = this.lockOn?.(), lockD = tp ? Math.hypot(tp.x - hero.x, tp.z - hero.z) : 0, lock = tp && lockD > 0.5;
    // (CAM-ROOFEDGE: with a lock-on the shot frames him and the target: the legs rule, _sees, is not asked)
    this._lowOff = !!lock;
    // CAM-COVER (release audit v75 F-8): a round or fruit tree's crown (its collider's sight.soft: world.js) counts for the
    // sight lines once he has stood CH_SOFT_T s, until he walks CH_SOFT_GO m away: standing by the hopscotch a round crown
    // filled the view between the camera and him for as long as he stood, his outline showing, the sight test reading him
    // as seen. Walking, they do not count (his outline shows as he passes under one): counted then, the town's crowns
    // came and went on the arm's lines every few steps — the view's heading reversed twice as often as his, and the
    // height bobbed (camsteady: along the house walls, turning on the spot by the hopscotch, the Medium street)
    {
      const S = (this._soft ??= { t: 0, on: false, px: hero.x, pz: hero.z, pa: heroAngle, ax: 0, az: 0 });
      const mv = Math.hypot(hero.x - S.px, hero.z - S.pz) / dt > 0.3 || Math.abs(angleDiff(S.pa, heroAngle)) / dt > 0.3;
      S.px = hero.x; S.pz = hero.z; S.pa = heroAngle;
      S.t = snap || mv ? 0 : S.t + dt;
      if (snap) S.on = false;
      else if (!S.on && S.t > CH_SOFT_T) { S.on = true; S.ax = hero.x; S.az = hero.z; }
      else if (S.on && Math.hypot(hero.x - S.ax, hero.z - S.az) > CH_SOFT_GO) S.on = false;
      this._softOn = S.on && !lock;
    }
    // where the view wants to look from: behind his back, or behind his shoulder on the line from the target
    const facing = () => (lock ? Math.atan2(hero.x - tp.x, hero.z - tp.z) + CH_SHOULDER : heroAngle + Math.PI);
    const fresh = snap || !C.init;
    if (lock || fresh) this._back = null;
    const B = this._back;   // (PADCAM-2312: the swing behind him, taken below in place of the chase's own)
    if (fresh) {
      Object.assign(C, { init: true, yaw: facing(), vyaw: 0, goal: facing(), h: gy, vh: 0, band: gy, hold: false, arm: null, armV: 0, clearT: 0, lift: 0, vlift: 0, pv: null, fPrev: null, steadyT: 0, lowT: 0, stuckT: 0, pT: null });
      cam.fov = CH_FOV;
      // CAM-DOORS: a scene change (snap) starts at his back and keeps there while he stays by the door (CH_DOOR_*)
      C.door = snap ? { x: hero.x, z: hero.z, t: 0 } : null; C.doorOutT = snap ? CH_DOOR_OUT_T : 0;
    } else {
      C.doorOutT = Math.max(0, (C.doorOutT || 0) - dt);
      // (CAM-WALKSWING: or, standing there, held over his head at MIN-VIEW's least CH_DOOR_STAY s: off the ship at the
      // spaceport, its hull at his back, the view stayed pressed against it for as long as he stood)
      if (C.door && (C.door.t += dt) > CH_DOOR_T && (Math.hypot(hero.x - C.door.x, hero.z - C.door.z) > CH_DOOR_R || (C.door.t > CH_DOOR_STAY && ((C.want ?? Infinity) <= CH_MIN_VIEW + 0.05 || (C.overK >= 1 && !C.overHigh))))) C.door = null;   // (CAM-STEADY: not on the risen arm over a roof, CH_EL_MAX_DOOR)
    }
    // the heading: his facing (a small steering correction inside CH_DEAD_YAW moves nothing) through the spring;
    // camera-relative controls pushed back (toward the camera) hold it
    {
      const y0 = C.yaw;
      C.vmaxNow = CH_VMAX;
      if (!lock) {
        const rel = typeof this.relative === 'function' ? this.relative() : this.relative, mv = rel && input?.move ? input.move() : null;
        const push = mv && Math.hypot(mv.x, mv.y) > 0.3, back = push && Math.abs(Math.atan2(mv.x, mv.y)) > CH_BACK;
        // (CAM-STAIRS: and let go once the stick has been let go CH_HOLD_IDLE s — he stands, there is no push left to keep
        // steady —: pushed back to turn round on the asylum's forecourt, the view stayed on his face as long as he stood)
        C.idleT = push ? 0 : (C.idleT || 0) + dt;
        if (back) C.hold = true;
        else if (C.hold && (!rel || (push && Math.abs(angleDiff(C.yaw, heroAngle + Math.PI)) < CH_HOLD_OUT) || C.idleT > CH_HOLD_IDLE)) C.hold = false;
      } else C.hold = false;
      // (his facing held steady for CH_STEADY s: right behind him)
      const f = facing(), e = angleDiff(C.goal, f);
      C.steadyT = C.fPrev != null && Math.abs(angleDiff(C.fPrev, f)) < 0.002 ? (C.steadyT || 0) + dt : 0; C.fPrev = f;
      if (lock || C.steadyT > CH_STEADY) C.goal = f; else if (Math.abs(e) > CH_DEAD_YAW) C.goal += e - Math.sign(e) * CH_DEAD_YAW;
      // (P94: the ball held and aimed with the mouse cursor, the view keeps its heading as camera-relative controls pushed back
      //  do: he turns to face where the cursor points, and the view turned with him, so a cursor held still beside him moved
      //  the point it aims at on round with them — he and the view spun at ~3.9 rad/s and the aim's arc slid 4-8 m/s with
      //  the mouse untouched, at 30 and at 60 alike: tests/fps30-feel.mjs probes, docs/lba-maturity/FPS30.md §8. Thrown, the
      //  view comes round behind him as after any turn. Not with a lock-on, which frames the target itself)
      const aimHeld = !lock && !fresh && !!this.aimHold?.();
      const vt = CH_VMAX * clamp(1 - ((C.arm ?? 0) - (C.want ?? 0)) / CH_LAG, 0.2, 1);   // (the turn's cap, below)
      if (B) { C.hold = false; C.goal = f; C.vyaw = 0; }
      else if (C.hold || aimHeld) { C.vyaw *= Math.exp(-CH_W * dt); C.yaw += C.vyaw * dt; C.goal = C.yaw; }
      else if (!fresh) {
        C.y = C.yaw; C.vy = C.vyaw;
        // (the arm still far out from where it must come in to: the view turns no faster than it can come in — never a
        // swing into the wall of a house it is passing)
        // (CAM-EASE, SMOOTH-1 §3.4: that cap follows `want`, which the arm search moves by metres in a frame: under a
        //  lock-on, and as the lock's longer arm comes back in after it (CH_VCAP_AFTER s), the turn fell 4.1 → 1.6 rad/s
        //  from one drawn frame to the next (combat route, 30@60; 4.0 → 1.6 at 60 just after a lock, 10.1 → 7.5 m). There
        //  it moves at most CH_VCAP_A rad/s a second either way, over play time. Elsewhere — walking the town, where the
        //  view swinging on a little longer by a wall changed camsteady's street routes — it is applied at once, as before)
        const v0 = C.vcap ?? vt, easeCap = lock || C.lockAgo < CH_VCAP_AFTER;
        const vmax = (C.vmaxNow = easeCap ? clamp(vt, v0 - CH_VCAP_A * dt, v0 + CH_VCAP_A * dt) : vt);
        spring(C, 'y', C.yaw + angleDiff(C.yaw, C.goal), CH_W, dt);
        C.vyaw = clamp(C.vy, -vmax, vmax);
        C.yaw += clamp(C.y - C.yaw, -vmax * dt, vmax * dt);
      }
      { const m = input?.move ? input.move() : null; C.fwd = !!m && m.y > 0.3; }   // (CAM-FOLD: the stick pushed on ahead)
      C.dyc = angleDiff(y0, C.yaw); W.swingBy = C.hold ? 'hold' : aimHeld ? 'aim' : lock ? 'lock' : 'chase'; C.vcap = C.hold || aimHeld || fresh ? vt : C.vmaxNow;   // (held, or afresh: the cap as it stands, not the free CH_VMAX)
      C.lockAgo = lock ? 0 : fresh ? Infinity : (C.lockAgo ?? Infinity) + dt;
    }
    // the pivot's height: a dead band (a kerb, a step), then its spring (stairs and slopes glide)
    {
      const h0 = C.h;
      C.band = clamp(C.band, gy - CH_DEAD, gy + CH_DEAD);
      if (!fresh) spring(C, 'h', C.band, CH_HW, dt);
      W.follow = Math.abs(C.h - h0);
    }
    const T = (C.T ??= new THREE.Vector3()).set(hero.x, C.h, hero.z);
    // the spring arm: the line from his pivot out to the camera (and a little past it) cut by a wall, a cliff or the
    // scenery draws it in, quickly; out again slowly once the way has stayed clear. Drawn in, the view tilts up.
    // (PADCAM-2312, L3: another distance chosen as he plays: eased to it over DIST_S)
    const cd = this.chDist ?? CH_DIST.medium;
    if (fresh || !C.dist || !this.chEase) { C.dist = cd; C.dz = null; }
    else if (C.dist !== cd && C.dz?.to !== cd) C.dz = { to: cd, arm: C.dist.arm, pitch: C.dist.pitch, t: 0 };
    if (C.dz) { const Z = C.dz, k = (Z.t += dt) >= DIST_S ? 1 : smoothstep(0, DIST_S, Z.t); C.dist = k >= 1 ? cd : { arm: lerp(Z.arm, cd.arm, k), pitch: lerp(Z.pitch, cd.pitch, k) }; if (k >= 1) C.dz = null; }
    const { arm: CH_ARM, pitch: CH_PITCH } = C.dist, full0 = C.full;
    const full = CH_ARM + (lock ? Math.min(CH_LOCK_ARM_MAX, lockD * CH_LOCK_ARM) : 0), a0 = C.arm ?? full, grown = !fresh && this.chEase && C.arm != null && full > full0 && C.arm >= full0 - 0.05 && C.dist !== C.full1;   // (grown: the arm at its whole length goes out with it)
    C.full = full; C.full1 = C.dist;
    // (the tilt as it comes in keeps the camera's height about level near the full arm: an arm drawn in a little by a
    // passing house neither bobs nor nods the view much)
    // (CAM-FAR: the tilt drawn in adds to the base pitch only up to CH_PITCH_SHORT in all — a higher base (Far) tilts up
    // less, so the view looks no steeper at a wall or a door than Medium's does: out of the house door, steeper than 45°
    // for 1.8 s at Far's 0.5 + 0.4 against 0.15 s at Medium's 0.42 + 0.4)
    const upK = Math.min(1, (CH_PITCH_SHORT - CH_PITCH) / (CH_UP + CH_UP2));
    const pitchAt = (arm) => CH_PITCH + upK * (CH_UP * clamp((CH_ARM - arm) / (CH_ARM - CH_SHORT), 0, 1) + CH_UP2 * clamp((CH_SHORT - arm) / (CH_SHORT - CH_MIN), 0, 1));
    // (CAM-CLEAR-2: and risen over a low wall or a fence by C.rise, never past CH_RISE_TOP)
    // (CAM-KEYWALK: a dip keeps the whole arm's low tilt at any length — drawn in under an arch, the tilt up of a short arm
    // took the camera into the arch it dips under: in the station gate's passage it stayed 1.0 m behind him, 2 m up, and could
    // not let out along that steeper line)
    const pq = (a, r = C.rise ?? 0) => { const p = pitchAt(a); return r < 0 ? Math.max(CH_DIP_MIN, CH_PITCH + r) : p + Math.max(0, Math.min(r, CH_RISE_TOP - p)); };
    const at = (out, yw, a, O = T, q = pq(a)) => { const h = Math.cos(q) * a; return out.set(O.x + Math.sin(yw) * h, O.y + CH_PIVOT + Math.sin(q) * a, O.z + Math.cos(yw) * h); };
    // the longest arm along heading yw whose camera — over the ground as it will be — keeps CH_GAP from everything
    // solid and sees him; none keeps clear: a tight spot, the least margins (CH_NEAR, the ground's least); none there
    // either (his back to a wall): over his head, looking down (CH_OVER_*); nor that: the longest that keeps clear, or
    // the walls' cut (the silhouette shows him) → [arm, sees, tier: 0 comfortable, 1 tight, 2 over his head]
    // (`high`: the risen longer arm too, CH_HIGH_*: only for the heading it stands at, not the look-ahead's)
    const armFor = (yw, T, high = false) => {
      const p = pq(a0), cut = Math.min(full, this.occluded(T, Math.cos(p), Math.sin(p), yw, full + 0.6, true, true));
      _v.set(T.x, hero.y + T.y - C.h, T.z);
      // (each tier's longest arm that sees him, else its longest clear one; the comfortable tier wins unless the tight
      // one's arm is CH_TIER_PREF longer: running along a house's eaves, 5 m out and 0.2 m from them beats 1.6 m
      // under them — and the arm then shortens by inches as he goes, not by 5 m at once)
      // (each tier searched from `hi` down to `lo`)
      const tiers = (hi, lo) => {
        const best = [];
        for (const tight of [false, true]) {
          let free = null, seen = null;
          for (let a = hi; ; a = Math.max(lo, a - 0.25)) {
            at(_b, yw, a, T); _b.y += this._chaseLift(_b, T, tight);
            if (!this._solidAt(_b, tight ? CH_NEAR : CH_GAP) && !(tight && this._overRoof(_b))) { free ??= a; if (this._sees(_b, _v)) { seen = a; break; } }
            if (a <= lo) break;
          }
          best.push(seen != null ? [seen, true, tight ? 1 : 0] : free != null ? [free, false, tight ? 1 : 0] : null);
        }
        const [b0, b1] = best;
        if (b0 && (!b1 || (b0[1] >= b1[1] && b0[0] >= b1[0] - CH_TIER_PREF))) return b0;
        return b1 || null;
      };
      // MIN-VIEW: an arm of CH_MIN_VIEW or more that sees him; else over his head at CH_MIN_VIEW (then CH_OVER_ARMS'
      // shorter one), the least tilt up from CH_OVER_P[0] that stands clear and sees him; else the arm of CH_MIN_VIEW
      // or more that stands clear (the silhouette shows him); only then shorter (under a low roof)
      const far = cut >= CH_MIN_VIEW ? tiers(cut, CH_MIN_VIEW) : null;
      // (CAM-KEYWALK: a short one — under CH_WALK_KEEP — is taken only when the risen longer arm below has nothing a metre
      // longer: by the station yard's wall the two took turns frame by frame, the view pumping 3.2 → 6.4 → 3.2 m)
      // (CAM-STEADY: held over his head on the risen arm, the low one takes over only CH_HIGH_HYST m past the bar)
      if (far?.[1] && (!high || far[0] >= CH_WALK_KEEP + ((C.overK ?? 0) > 0 && C.overHigh ? CH_HIGH_HYST : 0))) return far;
      // CAM-KEYWALK: before over his head at MIN-VIEW, a longer arm risen over what stands behind him (a terrace's wall,
      // the hostel's portico): the longest of CH_HIGH_ARMS (within the arm) at the least of CH_HIGH_P that stands clear
      // and sees him. The terrace before the hostel is 7 m deep under the fort's wall: walking south from the door the arm
      // stood over his head at 3.2 m (or swung 80° round along the wall) the whole way to its edge
      if (high) for (const ha of CH_HIGH_ARMS) {
        if (ha > full - 0.5 || ha <= CH_MIN_VIEW) continue;
        for (const q of CH_HIGH_P) {
          if (q < pq(ha) + 0.1) continue;
          if (far?.[1] && ha < far[0] + 1) break;
          at(_b, yw, ha, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true);
          // (over a roof only steep, from CH_HIGH_ROOF_Q: over the station yard's gatehouse, looking down into the yard)
          if (!this._solidAt(_b, CH_GAP) && (q >= CH_HIGH_ROOF_Q || !this._overRoof(_b)) && this._sees(_b, _v) && this._overGround(_b, _v)) return [ha, true, 2, q, ha];
        }
      }
      if (far?.[1]) return far;
      // (CAM-KEYWALK: over his head in CH_OVER_SET's order: MIN-VIEW's 3.2 m, then higher at longer arms and the steepest
      // tilts — his back right against something taller than the camera over his head, the hostel's portico at 5.9 m —,
      // and only then MIN-VIEW's shorter arm: turning at the terrace's west corner by the portico the view came down to
      // 2.4 m over his head, at its foot to 1.3-1.5 m in the doorway's reveal behind him)
      let clearQ = null;
      for (const [oa, qs] of CH_OVER_SET) for (const q of qs) { at(_b, yw, oa, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true); if (!this._solidAt(_b, CH_NEAR) && !this._overRoof(_b)) { clearQ ??= [q, oa]; if (this._sees(_b, _v)) return [oa, true, 2, q, oa]; } }
      // (P58, CAM-TOP: and only then straight over him, CH_OVER_TOP: at the Citadel station's south-east tower, his back to
      // its foot 0.1 m outside its slate roof's rim, every tilt up to CH_OVER_HI_P's last (1.52 rad) stood the camera 0.2-0.3 m
      // behind him over the rim, and the rim hid him — 1.3 s unseen, the outline only, turning there. Straight over his head
      // the line to him passes outside the rim)
      for (const oa of CH_OVER_TOP_ARMS) { at(_b, yw, oa, T, CH_OVER_TOP); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true); if (!this._solidAt(_b, CH_NEAR) && !this._overRoof(_b) && this._sees(_b, _v)) return [oa, true, 2, CH_OVER_TOP, oa]; }
      if (far) return far;
      if (clearQ) return [clearQ[1], false, 2, clearQ[0], clearQ[1]];   // (none sees him: the least tilt that stands clear; the silhouette)
      const near = tiers(Math.min(cut, CH_MIN_VIEW - 0.25), CH_MIN);
      return near || [cut, false, 1];
    };
    // CAM-CLEAR-2: a clear view round him before the arm comes in (the swing C.sw off his back, the rise C.rise; CH_SW_*)
    {
      const y1 = C.yaw + (C.sw ?? 0);
      // (CAM-WALKSWING: looked for round the heading the chase is turning to — its goal — not where it is on the way: the
      // School's channel, turning toward the camp, the view turned its back into the school's wall and came in to 1 m)
      // (PIPE-CAM: the arm at his back that "sees him" through the pipe's tube does not, for the rules that keep the view there)
      const backArm = (yw, T2 = T) => {
        const r = armFor(yw, T2, true);
        if (PIPECAM && r[1]) { at(_pb, yw, r[0], T2, r[2] === 2 ? r[3] : pq(r[0])); if (this._pipeHides(_pb, _ph.set(hero.x + T2.x - T.x, hero.y, hero.z + T2.z - T.z))) r[1] = false; }
        return r;
      };
      if (B) this._chaseBack(dt, C, T, full, pq, _t.set(hero.x, hero.y, hero.z));
      else this._chaseClear(dt, C, T, C.hold || lock ? C.yaw : C.yaw + angleDiff(C.yaw, C.goal), full, pq, _t.set(hero.x, hero.y, hero.z), fresh, lock, C.dyc ?? 0, C.vmaxNow ?? CH_VMAX, backArm);
      W.swing = angleDiff(y1 - (C.dyc ?? 0), C.yaw + C.sw); W.off = C.sw; W.chase = C.dyc ?? 0;   // (the swing off his back, and the chase's own turn this frame: tests/lib/camrec.js traces)
    }
    // CAM-CLEAR-2: stuck close behind a post (the way out through it blocked, the arm it wants clear beyond it): the
    // swing side-steps it, by the least of CH_SIDE that clears the way out, held until the arm is out past it
    if (!fresh && !lock && !C.door && C.stuckT > CH_STUCK_T && C.arm < CH_SHORT + 1.5) {
      C.stuckT = 0;
      side: for (const d of CH_SIDE) for (const sg of [1, -1]) {
        const sw = C.sw + sg * d, yw = C.yaw + sw;
        if (Math.abs(sw) > CH_SW_FAR) continue;
        for (let a = C.arm + 0.1; a <= Math.min(C.wantOut, C.arm + 3); a += 0.2) { at(_b, yw, a); _b.y += this._chaseLift(_b, T, C.tight); if (this._solidAt(_b, C.tight ? CH_NEAR : CH_GAP)) continue side; }
        C.swGoal = sw; C.sideT = CH_SIDE_HOLD; break;
      }
    }
    const yaw = (this.yaw = C.yaw + C.sw), sy = Math.sin(yaw), cy = Math.cos(yaw);
    {
      // (also where it will be CH_LEAD s on, turning and walking: a swing toward a wall, a walk past a corner start
      // drawing it in before the wall is between them)
      let [want, seen, tier, overQ, overArm] = armFor(yaw, T, true); const over = tier === 2, seeQ = overQ;   // (seeQ: the tilt armFor found seeing him, before CAM-STEADY's hold below)
      if (over) C.overHigh = CH_HIGH_ARMS.includes(overArm);   // (CAM-STEADY: the risen longer arm, CH_HIGH_HYST)
      // (CAM-KEYWALK: what the look-ahead reads draws the arm in no shorter than MIN-VIEW's: turning on the spot by the
      // hostel's portico, a heading the turn was still on its way to read 1.6 m, and the arm came in to it at his shoulder
      // where the heading it stood at had 3.2 m over his head — 0.9-1.4 m, "zoomed in on Twinsen". The heading reached,
      // its own answer (over his head) takes over; nothing ever stands in anything meanwhile, below)
      // (over his head — risen, CH_HIGH_*, or MIN-VIEW's — the look-ahead's low-tilt answers do not apply: they held the
      // arm short under the risen view, and when that view let go the arm stood at 3.2 m and crept out from there)
      const own = want, ahead = (r) => (over ? own : Math.max(r[0], Math.min(own, CH_MIN_VIEW)));
      // (CAM-KEYWALK: over his head the arm lets out no faster than CH_OUT_V, as the arm itself: the risen arm's lengths
      // differ by metres — 3.2 to 6.5 —, and the eased change took them at 18 m/s; in, as before; and into it from the arm it had, not from the longer arm at once)
      // (CAM-STEADY: over his head, turning, a lower tilt is taken once it has been wanted CH_OVER_Q_HOLD s; a higher one
      // once wanted CH_OVER_Q_UP s, or at once when the camera where it stands does not see him)
      if (over && !fresh && C.overK > 0 && C.overQ != null) {
        C.oqLowT = overQ < C.overQ - 1e-3 && Math.abs(C.vyaw) > 0.3 ? (C.oqLowT || 0) + dt : 0;
        C.oqHiT = overQ > C.overQ + 1e-3 ? (C.oqHiT || 0) + dt : 0;
        if ((C.oqLowT > 0 && C.oqLowT < CH_OVER_Q_HOLD) || (C.oqHiT > 0 && C.oqHiT < CH_OVER_Q_UP && this._sees(cam.position, hero))) overQ = C.overQ;
      } else C.oqLowT = C.oqHiT = 0;
      if (over) { C.overQ = fresh || !(C.overK > 0) ? overQ : damp(C.overQ, overQ, 6, dt); const oa0 = C.overArm ?? overArm, oa1 = fresh ? overArm : !(C.overK > 0) ? Math.min(overArm, C.arm ?? overArm) : damp(oa0, overArm, 6, dt); C.overArm = fresh || !(C.overK > 0) ? oa1 : Math.min(oa1, oa0 + CH_OUT_V * dt); }
      let wa = Infinity;   // (what the look-ahead reads: below)
      C.walkNow = false;
      if (!fresh && C.pT) {
        const vx = (T.x - C.pT.x) / dt, vz = (T.z - C.pT.z) / dt, walk = (C.walkNow = Math.hypot(vx, vz) > 0.5 && Math.hypot(vx, vz) < 20);
        // (CAM-WALKSWING: turning on the spot while the clear view round the heading it turns to is still being looked
        // for — a few frames —, where the turn will take it does not draw the arm in yet: the swing found turns it
        // elsewhere. Where it stands still does: nothing ever stands in a wall meanwhile)
        const looking = !!C.srch && !walk, turn = Math.abs(C.vyaw) > 0.3 && !looking;
        // (CAM-STAIRS: his pivot there risen with the ground he walks up to — a flight of steps, a slope —, at most
        // CH_LEAD_RISE of the way along: kept at the height he has now, a walk up the asylum's flight read the line to
        // his chest 0.45 s on as through the steps ahead and drew the arm in over his head, 8.3 → 2.6 m, for the whole flight)
        if (turn || walk) for (const t of CH_LEAD) {
          const lx = T.x + (walk ? vx * t : 0), lz = T.z + (walk ? vz * t : 0), run = Math.hypot(lx - T.x, lz - T.z);
          const ly = walk && P ? T.y + clamp(P.groundAt(lx, lz, hero.y + run * CH_LEAD_RISE) - gy, 0, run * CH_LEAD_RISE) : T.y;
          const ly2 = yaw + clamp(C.vyaw * t, -CH_LEAD_YAW, CH_LEAD_YAW), r = armFor(ly2, _c.set(lx, ly, lz));
          // CAM-KEYWALK (the user, 7.11: running into the station gate's passage "the camera still zooms in super close"):
          // where he is about to be the arm is cut short — an arch ahead, 2.2 m over the paving — but the view dipped
          // under it keeps MIN-VIEW and a metre more there: dip now (CH_PREDIP), before he is under it, instead of drawing
          // the arm in to his back and dipping once he stands in the passage (1.0 m for 0.7-1 s)
          if (walk && !lock && !C.door && r[0] < CH_MIN_VIEW && (C.riseGoal ?? 0) > CH_PREDIP) {
            const r0 = C.rise; C.rise = CH_PREDIP; const rd = armFor(ly2, _c); C.rise = r0;
            if (rd[1] && rd[2] === 0 && rd[0] >= CH_MIN_VIEW + 1) { C.riseGoal = CH_PREDIP; C.swAt = C.clk ?? 0; C.baseT = 0; continue; }
          }
          if (walk) wa = Math.min(wa, ahead(r)); else want = Math.min(want, ahead(r));
        }
        // (and at the heading its spring is on its way to: a turn toward a house starts drawing it in at the turn's start)
        const g = C.hold ? yaw : C.goal + C.swGoal, gd = angleDiff(yaw, g);
        if (Math.abs(gd) > 0.05 && !looking) { want = Math.min(want, ahead(armFor(g, T))); if (Math.abs(gd) > 0.6) want = Math.min(want, ahead(armFor(yaw + gd / 2, T))); }
      }
      // CAM-ALLEY (camcitadel, the alley behind the Bug-street house walked south-west: the arm under 5 m for 4.3 s): where
      // the heading it stands at sees him at its comfortable arm, a cut the look-ahead reads along his walk holds only once it
      // has read so CH_LEAD_CONFIRM s (a turn on the spot, and the heading the chase turns to, draw it in at once, as before:
      // turning by a house's wall, a cut read late let the view stand behind the wall for a frame). Walking up the alley the
      // readings 0.2-0.45 s on flickered short every few frames, each drew the arm in to MIN-VIEW at once, and the let-out
      // waited CH_HOLD s again after each: 3.2-4.5 m the whole way. Nothing ever stands in anything meanwhile (below); a
      // heading that is itself cut draws it in at once, as before
      C.aheadT = wa < want - CH_FLICK ? (C.aheadT || 0) + dt : 0;
      if (over || tier !== 0 || !seen || C.aheadT >= CH_LEAD_CONFIRM) want = Math.min(want, wa);
      (C.pT ??= new THREE.Vector3()).copy(T);
      // (a cut in of more than CH_FLICK m must hold CH_CONFIRM s: walking along a house's eaves the sight line grazes
      // their rim and the search drops to the shortest arm for a frame, then back — that pumped the view in and out; a
      // real wall stays, and the camera never stands in anything meanwhile, below)
      if (!fresh && C.arm != null && want < C.arm - CH_FLICK) { C.lowT = (C.lowT || 0) + dt; if (C.lowT < CH_CONFIRM) want = C.arm - CH_FLICK; } else C.lowT = 0;
      // (letting out, only as far as the way out is clear: never out through a tree's trunk to the clear spot beyond)
      // (CAM-CLEAR-2: held there — close behind a post with the arm it wants clear beyond it — it is stuck: C.stuckT)
      const w0 = want;
      // (CAM-WALKSWING: over his head, along the tilt it stands at there — along the arm's own low tilt the way out ran
      // into the old mill it was looking down past, and the arm stayed at 1.1 m for as long as it stood over him)
      if (!fresh && C.arm != null && want > C.arm) for (let a = C.arm + 0.1; a < want + 0.1; a += 0.1) {
        at(_b, yaw, Math.min(a, want), T, over ? overQ : pq(Math.min(a, want))); _b.y += this._chaseLift(_b, T, tier > 0);
        // (CAM-KEYWALK: under a dip the way out keeps the least margin: out of the station gate's passage under its arch,
        // 2.2 m high, the comfortable 0.4 m stopped the arm at 1.9 m though the yard behind him stood clear)
        if (this._solidAt(_b, tier > 0 || (C.rise ?? 0) < 0 ? CH_NEAR : CH_GAP)) { want = Math.max(C.arm, a - 0.1); break; }
      }
      C.stuckT = !fresh && C.arm != null && w0 - want > 1.5 && want - C.arm < 0.3 ? (C.stuckT || 0) + dt : 0; C.wantOut = w0;
      // CAM-RECOVER (the user on Follow, Medium, reads a slow return as "stuck close behind him"): after an in-cut the
      // arm held CH_HOLD s and crept out at CH_OUT_V — 3-5 s back from 3.2 m though the way behind him had cleared. When
      // it wants (nearly: within CH_QUICK_NEAR) its whole arm — that spot clear and seeing him, and the way out to it
      // clear: the scan above left `want` there — and is more than CH_QUICK_GAP short of it, it goes out after
      // CH_QUICK_HOLD s at up to CH_QUICK_V, eased by CH_QUICK_A — unless it was cut in twice within CH_QUICK_PUMP s (a
      // row of posts, a colonnade: the slow let-out keeps it from pumping in and out there). Short of that (a wall still
      // limits it, he walks away from it) the let-out is CH_OUT_V as before.
      C.clk = (C.clk || 0) + dt;
      // (CAM-ALLEY: the pump guard is for a walk past posts; turned on the spot by a house — the stepping-stones street —
      // the turn's two cuts in held the slow let-out 3 s, the arm under 5 m for 3.02-3.05 s)
      C.quick = !fresh && !lock && C.arm != null && w0 >= full - CH_QUICK_NEAR && want >= w0 - 0.05 && (C.quick || full - C.arm > CH_QUICK_GAP) && !(C.walkNow && C.clk - (C.cut0 ?? -1e9) < CH_QUICK_PUMP);
      // (over his head: in and out of it eased, CH_OVER_RATE)
      // (in only once over his head has been wanted CH_OVER_T s, or at once when he is out of sight from where it stands: a
      // step past a corner of the eaves doesn't bob it up and down)
      C.overT = over ? (C.overT || 0) + dt : 0;
      const goOver = over && (C.overT >= CH_OVER_T || C.overK > 0 || !this._sees(cam.position, hero));
      // (CAM-STEADY: leaving, the arm under it starts from the length shown)
      if (!fresh && !goOver && C.overK > 0 && C.arm != null && want > C.arm) C.arm = Math.min(want, Math.max(C.arm, lerp(C.arm, C.overArm ?? CH_OVER_ARM, smoothstep(0.4, 1, C.overK))));
      // (CAM-SPREAD: let go over his head, the tilt comes down at most CH_KT_TURN rad/s: where the arm's own tilt under it
      //  is far lower — dipped to see along under Ballastra's galleries —, the 0.15 s release turned the view 20 degrees in
      //  a 1/30 s frame. The tilt eases over smoothstep(0, 0.6) of overK: at most 2.5 times the rate's share of the gap)
      const relRate = CAMSPREAD && !fresh && !goOver && C.overK > 0 && C.arm != null ? Math.min(CH_OVER_RATE, CH_KT_TURN / (2.5 * Math.max(0.05, Math.abs((C.overQ ?? CH_OVER_P[0]) - pq(C.arm))))) : CH_OVER_RATE;
      C.overK = fresh ? (over ? 1 : 0) : clamp((C.overK || 0) + (goOver ? CH_OVER_RATE : -relRate) * dt, 0, 1);
      // (CAM-STEADY: in toward the least arm wanted over the last CH_IN_KEEP s, CH_IN_KEEP)
      C.inT = Math.max(0, (C.inT || 0) - dt);
      if (!fresh && C.arm != null && want < C.arm - 0.005) { C.inGoal = C.inT > 0 ? Math.min(C.inGoal, want) : want; C.inT = CH_IN_KEEP; }
      const wIn = !fresh && C.inT > 0 && C.inGoal < want ? Math.max(C.inGoal, Math.min(want, CH_MIN_VIEW)) : want;   // (never under MIN-VIEW for a reading gone)
      if (grown && want > C.arm) C.arm = Math.min(want, full);
      if (fresh || C.arm == null) { C.arm = want; C.armV = 0; C.inT = 0; }
      else if (wIn < C.arm - 0.005) {
        // in: quickly (≤ CH_IN_V), eased in and out (CH_IN_A: it can always stop on the arm it wants, never past it)
        C.clearT = 0; C.quick = false;
        // (CAM-RECOVER: when the last two cuts in of more than a metre began)
        if (!C.cutting && C.arm - wIn > 1) { C.cutting = true; C.cut0 = C.cut1; C.cut1 = C.clk; }
        const vw = -Math.min(CH_IN_V, Math.sqrt(2 * CH_IN_A * (C.arm - wIn)));
        C.armV += clamp(vw - C.armV, -CH_IN_A * dt, CH_IN_A * dt);
        C.arm = Math.max(wIn, C.arm + Math.min(0, C.armV) * dt);
        if (C.arm === wIn) C.armV = 0;
      } else if (want > C.arm + 0.05 && (C.clearT += dt) > (C.doorOutT > 0 && Math.abs(C.vyaw) < 0.3 ? CH_QUICK_HOLD : C.quick ? CH_QUICK_HOLD : CH_HOLD)) {
        // out: only once the way has stayed clear CH_HOLD s, slowly and eased (no pumping in and out past a corner)
        // (CAM-DOORS: just out of a door, drawn in over his shoulder at the doorstep, it trails out after him as fast as
        // the way behind him clears: CH_DOOR_OUT_*; it held 0.6 s and then crept out at 2.5 m/s, his back filling the view)
        // (CAM-RECOVER: far shorter than the whole arm it wants, clear all the way out to it: quicker, CH_QUICK_*)
        // (CAM-STEADY: the door's trail-out waits CH_QUICK_HOLD s, and as any other while he turns on the spot: out of
        // Twinsen's door, turning toward the house, the arm went out and straight back in, the camera up and down within 0.3 s)
        const oV = C.doorOutT > 0 ? CH_DOOR_OUT_V : C.quick ? CH_QUICK_V : CH_OUT_V, oA = C.doorOutT > 0 ? CH_DOOR_OUT_A : C.quick ? CH_QUICK_A : CH_OUT_A;
        const e = want - C.arm, vw = Math.min(oV, Math.sqrt(1.6 * oA * e));
        C.armV += clamp(vw - C.armV, -oA * dt, oA * dt);
        C.arm = Math.min(want, C.arm + Math.max(0, C.armV) * dt);
        C.cutting = false;
        if (C.arm >= want - 0.05) C.quick = false;
      } else { C.armV = C.armV > 0 ? Math.max(0, C.armV - CH_OUT_A * dt) : Math.min(0, C.armV + CH_IN_A * dt); if (want <= C.arm + 0.05) C.clearT = 0; }
      W.occ = C.arm - a0; C.want = want; C.tight = tier > 0;
      // (CAM-OVERSIGHT: the over-his-head view that sees him, below — at the tilt armFor found, not the one CAM-STEADY holds:
      // camfollow's full turn by the wall at -68.7, 11, the held lower tilt was the step's goal, nothing on the way to it saw
      // him over the roof's eave, and he was unseen for a frame — the camera's own sight said so too —, until its next frame)
      C.overSee = over && seen ? [seeQ, overArm] : null;
    }
    // (over his head: the tilt first, then the arm — out of it the arm first: the way between never crosses the eaves)
    // (CAM-STEADY: from a longer arm than the one over his head — the risen arm, CH_HIGH_* — the tilt and the arm go
    // together: tilt first at the long arm and then in, the camera rose a metre and dropped back within 0.3 s)
    const tNow = !!C.overHigh && (C.arm ?? 0) > (C.overArm ?? CH_OVER_ARM) + 0.05;
    if (!TURN313 || !(C.overK > 0) || C.togetherL === undefined) C.togetherL = tNow;
    const together = TURN313 ? C.togetherL : tNow, so = together ? smoothstep(0, 1, C.overK) : smoothstep(0, 0.6, C.overK), sa = together ? so : smoothstep(0.4, 1, C.overK), arm = (this.dist = lerp(C.arm, C.overArm ?? CH_OVER_ARM, sa));
    const pitch = (this.pitch = lerp(pq(C.arm), C.overQ ?? CH_OVER_P[0], so));
    if (!fresh) cam.fov = damp(cam.fov, CH_FOV, 3, dt);
    cam.updateProjectionMatrix();
    const { x, y, z } = at(_a, yaw, arm, T, pitch);
    // where it looks (from his pivot, eased at CH_LOOK_W: a lock taken or let go, the arm cut in, never turn the view in
    // a frame): ahead of him along the view — less far and higher, at his chest, as the arm comes in (over his head:
    // at him) —, or part of the way to the target
    {
      const L = (C.lo ??= new THREE.Vector3());
      if (lock) { const k = Math.min(CH_LOCK_MAX, lockD * CH_LOCK_K) / lockD; _c.set((tp.x - T.x) * k, CH_LOOK + 0.3, (tp.z - T.z) * k); }
      else { const u = clamp((C.arm - CH_MIN) / (CH_ARM - CH_MIN), 0, 1) * (1 - so), k = lerp(0.5, CH_AHEAD, u) * (1 - so); _c.set(-sy * k, lerp(1.0, CH_LOOK, u), -cy * k); }
      if (fresh) L.copy(_c); else L.lerp(_c, 1 - Math.exp(-CH_LOOK_W * dt));
      this.look.copy(T).add(L);
    }
    // over the ground round it and between it and him, eased as the other views do (up quickly, down gently, looking
    // down its own way)
    // (in a tight spot only the ground's least: the comfortable lift would take it up into the eaves it is under; looking
    // ahead down its own way no further than CH_LIFT_AHEAD s: swinging round him, a straight line further out reads
    // ground it never reaches and bobs it up and down)
    // (CAM-CLEAR-2: the comfortable lift no steeper than CH_RIM_EL over him, _chaseLift)
    let need = this._chaseLift(_e.set(x, y, z), T, C.tight);
    if (C.pv && !fresh) {
      const vx = (x - C.pv.x) / dt, vy = (y - C.pv.y) / dt, vz = (z - C.pv.z) / dt;
      if (Math.hypot(vx, vz) > 0.5 && Math.hypot(vx, vz) < 60) for (const t of LIFT_AHEAD) { if (t > CH_LIFT_AHEAD) break; const n = this._chaseLift(_e.set(x + vx * t, y + vy * t, z + vz * t), T, C.tight); if (n > 0) need = Math.max(need, n + vy * t); }
    }
    C.pv = { x, y, z };
    const l0 = C.lift;
    // (CAM-FAR: a lift over the ground it swings across is let down only after the need has stayed lower CH_LIFT_HOLD s —
    // the long arm cut in at a wall, lifted over rising ground, lowered and let out again came to reversals of the height
    // within half a second; held, the height only rises in that while)
    C.lowN = !fresh && need < C.lift - 0.02 ? (C.lowN || 0) + dt : 0;
    this._ease(C, C.lowN > 0 && C.lowN < CH_LIFT_HOLD ? Math.max(need, C.lift) : need, dt);
    if (fresh) { C.lift = need; C.vlift = 0; }
    { const hard = this._groundNeed(x, y, z, T, true); if (hard > C.lift) { C.lift = hard; C.vlift = Math.max(0, C.vlift); } }   // (the least, at once)
    W.ground = C.lift - l0;
    cam.position.set(x, y + C.lift, z);
    // never in anything: in, along the line to him, as far as it takes (a tree's trunk the view swung into, a corner the
    // arm was still on its way in to)
    // (closer than CH_MIN, to CH_CLOSE: pressed into a corner it stands over his shoulder rather than lifted over the eaves;
    // only within CH_INSIDE of a surface — the arm search keeps CH_NEAR, so grazing an eave's rim by an inch as he walks
    // along a house doesn't cut it in by metres)
    // (G1-CAM: on the way over his head too — so > 0 —, in along its own tilt; it used to be lifted out over what it was
    // in instead: walking into the station's gate passage, onto the gatehouse roof, 4.7 m up in a frame and 5.7 m back
    // down two frames later)
    // MIN-VIEW: in something, it first tilts up at its own length (never shorter than CH_MIN_VIEW) to a clear spot
    if (this._solidAt(cam.position, CH_INSIDE)) {
      const a = Math.max(so === 0 ? C.arm : arm, CH_MIN_VIEW), q0 = so === 0 ? pq(C.arm) : pitch;
      for (let q = q0 + 0.05; q <= CH_RISE_Q + 1e-6; q += 0.05) {
        at(_b, yaw, a, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true);
        if (this._solidAt(_b, CH_INSIDE) || this._overRoof(_b)) continue;
        cam.position.copy(_b); this.dist = a; this.pitch = q; W.keep = 1; W.keepBy = 'tilt';
        break;
      }
      // (CAM-KEYWALK: nor there — something taller than it right behind him, the hostel's portico —: higher over his
      // head at CH_OVER_HI's longer arms before it is drawn in: turning on the spot at the portico's foot the arm was cut
      // in to 1.5 m, into the doorway's reveal behind him)
      if (!W.keep) hi: for (const oa of CH_OVER_HI) {
        if (oa <= a) continue;
        for (const q of CH_OVER_HI_P) {
          if (q < q0) continue;
          at(_b, yaw, oa, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true);
          if (this._solidAt(_b, CH_INSIDE) || this._overRoof(_b)) continue;
          cam.position.copy(_b); this.dist = oa; this.pitch = q; W.keep = 1; W.keepBy = 'high';
          // (and the arm takes it as its own, over his head: let go, it eases down from there — it used to drop in a
          // frame to the 2 m the arm held underneath, by the fort's south-west tower)
          C.arm = oa; C.armV = 0; C.overArm = oa; C.overQ = q; C.overK = 1;
          break hi;
        }
      }
    }
    if (!W.keep && this._solidAt(cam.position, CH_INSIDE)) {
      // (G1-CAM: at the lift it has where that stands clear — it used to drop to the ground's least as well, up to 0.8 m
      // in the frame the arm came in by, which turned the tilt back against the arm's own: a jolt and a jitter on the
      // Modern street route; under eaves that spot is not clear and it drops as before)
      for (let a = (so === 0 ? C.arm : arm) - 0.1; a >= CH_CLOSE - 1e-6; a -= 0.1) {
        if (so === 0) at(_b, yaw, a); else at(_b, yaw, a, T, pitch);
        const n = this._groundNeed(_b.x, _b.y, _b.z, T, true), y0 = _b.y;
        let l = Math.max(n, C.lift);
        for (_b.y = y0 + l; l > n && this._solidAt(_b, CH_INSIDE); _b.y = y0 + l) l = Math.max(n, l - 0.1);
        if (this._solidAt(_b, CH_INSIDE)) continue;
        cam.position.copy(_b); this.dist = a; W.keep = 1; W.keepBy = 'arm';
        if (so === 0) { C.arm = a; C.armV = 0; this.pitch = pq(a); if (l === n) { C.lift = n; C.vlift = 0; } }
        break;
      }
      // (G1-CAM: nothing clear along its tilt — under the gate arch's springing, 2.2 m up, walking out of the fort yard —:
      // the least lower tilt that is, behind him under the arch, before the last resort below, which lifted it out over
      // the arch onto the gatehouse roof, 5 m up in a frame)
      if (!W.keep) {
        const q0 = so === 0 ? pq(C.arm) : pitch;
        dip: for (let q = q0 - 0.1; q >= CH_DIP_MIN - 1e-6; q -= 0.1) for (let a = Math.min(C.arm, CH_SHORT); a >= CH_CLOSE - 1e-6; a -= 0.1) {
          at(_b, yaw, a, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true);
          if (this._solidAt(_b, CH_INSIDE)) continue;
          cam.position.copy(_b); this.dist = a; this.pitch = q; W.keep = 1; W.keepBy = 'dip';
          if (so === 0) { C.arm = a; C.armV = 0; }
          break dip;
        }
      }
    }
    // (nowhere clear at all — pressed into a corner under a roof: BUG-WALL's least margins, as the other views)
    if (this._solidAt(cam.position, 0)) this._keepOut(cam.position, this.look, 0, 0.4, HARD);
    // CAM-OVERSIGHT (camfollow, his back to a Bug-street house, 0.9 m out from its wall under 0.4 m of eave): on its way
    // over his head the tilt and the arm ease separately, and the spots between the view it had and the one it goes to
    // were never asked whether they see him: backing up to the wall and turning there, it stood on the roof's slope
    // looking down through the eave at him for 20-30 frames, though the view it was going to saw him. Seeing him no
    // more on that way, it takes the least further step along it that does (CH_OVER_SEE of the rest), clear of everything
    // (F-5, release audit v75: "sees" here is his head or his chest, as before CAM-ROOFEDGE: a step along that way is taken
    // in one frame, and with the legs rule asked here too it was taken whenever a roof's edge hid his legs — the arm
    // jumped 2.1-3.4 m in a frame walking the street, through a door, out of the house door. The legs rule still picks
    // the view the arm eases to, armFor)
    const low0 = this._lowOff; this._lowOff = true;
    if (C.overSee && !lock && !this._sees(cam.position, hero)) {
      const a1 = this.dist, q1 = this.pitch, [q2, a2] = C.overSee;
      for (const f of CH_OVER_SEE) {
        const a = lerp(a1, a2, f), q = lerp(q1, q2, f);
        at(_b, yaw, a, T, q); _b.y += this._groundNeed(_b.x, _b.y, _b.z, T, true);
        if (this._solidAt(_b, CH_INSIDE) || !this._sees(_b, hero)) continue;
        // (F-5: and it goes there at most CH_OVER_SEE_STEP m a frame, along the same way, through spots that stand clear —
        // a step over his head out of a crown or an eave came to 4.6 m in a frame; nothing it passes stands in anything,
        // and his outline shows for the two or three frames it takes)
        let aa = a, qq = q;
        // (SMOOTH-1: CH_OVER_SEE_STEP per 1/60 s of play, so the same speed at any frame rate — it was per frame: twice as
        //  fast at 120 Hz, half at an uncapped 30; at 60 Hz, and under the 30 limit's 60 Hz steps, exactly as before)
        const far = _b.distanceTo(cam.position), stepMax = CH_OVER_SEE_STEP * Math.min(2, dt * 60);
        // (CAM-OVERSIGHT, camfollow's full turn by the wall: the spot that sees him further than a step away, a step along
        //  that way left him behind the eave for a frame; a tilt up at its own arm, within the step, that stands clear and
        //  sees him is taken first — as the "tilt" rule above does out of something solid)
        let near = false;
        if (far > stepMax) for (let gq = q1 + 0.05; gq <= CH_RISE_Q + 1e-6; gq += 0.05) {
          at(_os, yaw, a1, T, gq); _os.y += this._groundNeed(_os.x, _os.y, _os.z, T, true);
          if (_os.distanceTo(cam.position) > stepMax) break;
          if (this._solidAt(_os, CH_INSIDE) || !this._sees(_os, hero)) continue;
          _b.copy(_os); aa = a1; qq = gq; near = true; break;
        }
        if (far > stepMax && !near) for (let g = stepMax / far; g < 1; g += 0.1) {
          const ga = lerp(a1, a, g), gq = lerp(q1, q, g);
          at(_os, yaw, ga, T, gq); _os.y += this._groundNeed(_os.x, _os.y, _os.z, T, true);
          if (this._solidAt(_os, CH_INSIDE)) continue;
          _b.copy(_os); aa = ga; qq = gq; break;
        }
        cam.position.copy(_b); this.dist = aa; this.pitch = qq; W.keep = 1; W.keepBy = 'oversee';
        C.overK = 1; C.overArm = aa; C.overQ = qq; C.overT = Math.max(C.overT || 0, CH_OVER_T);
        break;
      }
    }
    this._lowOff = low0;
    // CAM-EASE (SMOOTH-1 §3.4: in combat at 60 Hz the camera dropped 0.39 m in one frame, y 7.59 → 7.20): the "tilt" rule
    // places the camera outright, up at its own arm out of something solid, and leaves the arm as it was — the frame it
    // was no longer needed, the camera fell back to the arm's own spot at once. Now, let go, it goes back to the arm's
    // spot over play time: from where it stood, at no more than the speed it had plus CH_KT_A m/s² since, and no faster
    // than lets it come to rest on that spot (moving as the arm's spot moves) — the same at any frame rate. Held only
    // while the spot on the way stands clear, off a roof, and sees him wherever the arm's own spot does; another keep
    // rule, a new scene, CH_KT_T s gone, or a spot not clear: the arm's own spot at once, as before. Nothing else changes
    {
      const K = (C.kt ??= { on: false, t: 0, p: new THREE.Vector3(), v: 0, q: new THREE.Vector3(), init: false });
      at(_os, yaw, arm, T, pitch); _os.y += C.lift;   // (the arm's own spot this frame)
      const vq = K.init ? _os.distanceTo(K.q) / dt : 0; K.q.copy(_os);
      if (fresh || !K.init) K.on = false;
      else if (W.keepBy === 'tilt') { K.on = true; K.t = 0; }
      else if (K.on && !W.keep) {
        const d = K.p.distanceTo(cam.position); let v = Math.min(K.v + CH_KT_A * dt, vq + Math.sqrt(2 * CH_KT_A * d));
        // (CAM-SPREAD: and no faster than turns the view CH_KT_TURN round his pivot, at the distance it stands from it)
        if (CAMSPREAD) v = Math.min(v, CH_KT_TURN * Math.max(1, Math.hypot(K.p.x - hero.x, K.p.y - hero.y - EYE, K.p.z - hero.z)));
        K.t += dt;
        if (d <= v * dt || K.t > CH_KT_T) K.on = false;
        else {
          _os.copy(K.p).lerp(cam.position, (v * dt) / d);
          if (this._solidAt(_os, CH_INSIDE) || this._overRoof(_os) || (!this._sees(_os, hero) && this._sees(cam.position, hero))) K.on = false;
          else { cam.position.copy(_os); W.keepBy = 'ease'; }
        }
      } else K.on = false;
      // CAM-EASE-IN (the entry, as CAM-EASE eases the release): the "high" rule (over his head at a longer arm, out of
      // something solid) and CAM-OVERSIGHT's step place the camera outright — on camsteady's routes along the house walls
      // and through a door 1.25-1.42 m in a frame, at staged wall corners up to 2.6 m. Where the step from the spot it stood
      // on is more than CH_KI_STEP (per 1/60 s of play), it goes there over play time instead: from where it stood, at no
      // more than the speed it had plus CH_KI_A m/s², slowing to rest on the goal (which moves as the arm's spot does), and
      // on toward wherever the camera is placed in the frames after, up to CH_KT_T s. Held only while the spot on the way
      // stands clear, off a roof, and sees him wherever the goal does (no frame unseen that was not); else at once, as before
      if (!fresh && K.init && !lock && W.keepBy !== 'ease') {
        const d = K.p.distanceTo(cam.position);
        if ((W.keepBy === 'high' || W.keepBy === 'oversee') && !K.inOn && d > CH_KI_STEP * Math.min(2, dt * 60)) { K.inOn = true; K.inT = 0; }
        if (K.inOn) {
          const v = Math.min(K.v + CH_KI_A * dt, vq + Math.sqrt(2 * CH_KI_A * d));
          K.inT += dt;
          if (d <= v * dt || K.inT > CH_KT_T) K.inOn = false;
          else {
            // (CAM-EASE-ROUND: the straight way first, as before; where its spot fails, the way round his pivot — the arm,
            // the tilt and the heading each eased — and then the same with the tilt going first, up over what is in the
            // way: each spot as far from the last as the straight one, held to the same rules)
            const gs = this._seesAny(cam.position, hero);
            let ok = false;
            for (let way = 0; way < CH_KI_WAYS && !ok; way++) {
              if (!this._easeWay(_os, K.p, cam.position, T, v * dt, way)) continue;
              ok = !(this._solidAt(_os, CH_INSIDE) || this._overRoof(_os) || (gs && !this._seesAny(_os, hero)));
            }
            // (CAM-EASE-ROUND: none — from a spot that does not see him, the few centimetres an ease starts with see him no
            // better, at the staged wall corners' 1.9-2.8 m entries —: an entry over CH_KI_BLEND m is split over
            // two frames instead, through a spot CH_KI_MID of the way on (any of the ways) that stands clear, off a roof,
            // and sees him wherever the goal does; else at once, as before)
            if (!ok && d > CH_KI_BLEND) for (const f of CH_KI_MID) {
              for (let way = 0; way < CH_KI_WAYS && !ok; way++) {
                if (!this._easeWay(_os, K.p, cam.position, T, d * f, way)) continue;
                ok = !(this._solidAt(_os, CH_INSIDE) || this._overRoof(_os) || (gs && !this._seesAny(_os, hero)));
              }
              if (ok) break;
            }
            // ROOF512 (the user, 4.12, the follow camera out of the house door: "a way round the roof"): the eased spots
            // all fail only by not seeing him, the goal over the eave does — but the spot the camera stands on does not see
            // him either (the eave already hides him: that is why the keep rule moved it). Then the way round the roof's
            // edge is taken over play time all the same, from spots that stand clear and off a roof (the straight way or
            // round his pivot, as above), for at most CH_KI_BLIND s with him unseen, instead of the 2.2 m in one frame;
            // a spot that sees him is still taken first. ?roofpath=old: as before
            if (!ok && ROOF512 && gs && !this._seesAny(K.p, hero) && (K.blindT || 0) < CH_KI_BLIND) {
              for (let way = 0; way < CH_KI_WAYS && !ok; way++) {
                if (!this._easeWay(_os, K.p, cam.position, T, v * dt, way)) continue;
                ok = !(this._solidAt(_os, CH_INSIDE) || this._overRoof(_os));
              }
              if (ok) K.blindT = (K.blindT || 0) + dt;
            } else if (ok) K.blindT = 0;
            if (!ok) { K.inOn = false; K.blindT = 0; }
            else { cam.position.copy(_os); W.keepBy = 'easein'; }
          }
        }
      } else K.inOn = false;
      K.v = K.init && !fresh ? K.p.distanceTo(cam.position) / dt : 0; K.p.copy(cam.position); K.init = true;
    }
    // CAM-BOB (camsteady's Follow routes, "no jitter": height reversals within 0.5 s, 4 against 3 on the pier and the
    // Modern street, the count varying run to run): most were bobs of a few centimetres — the pivot stepping up a kerb as
    // the ground's lift let down after the arm came in, the lift's hold ending as the tilt eased. The camera's height
    // takes up a reversal only past CH_BOB m (a backlash: it stays within CH_BOB of the height the rules give, and moves
    // with them once they pull further), so a bob smaller than twice that does not reach the screen; at the height
    // the rules give whenever the other spot is in something or loses sight of him, after a new shot and under a lock-on
    {
      const yr = cam.position.y;
      if (fresh || lock || C.yb == null) C.yb = yr;
      else {
        const yb = clamp(C.yb, yr - CH_BOB, yr + CH_BOB);
        if (yb !== yr) { cam.position.y = yb; if (this._solidAt(cam.position, CH_INSIDE) || (!this._seesAny(cam.position, hero) && this._seesAny(_os.set(cam.position.x, yr, cam.position.z), hero))) cam.position.y = yr; }
        C.yb = cam.position.y;
      }
    }
    // (drawn in and lifted over a slope or a terrace beside him, it would look down steeply on him: it looks further
    // along its way instead, no steeper than CH_EL_MAX — or as little more as keeps his chest CH_EL_KEEP inside the
    // frame's lower edge)
    if (!lock) {
      const c = cam.position, dh = Math.hypot(this.look.x - c.x, this.look.z - c.z), dv = c.y - this.look.y;
      const hh = Math.hypot(hero.x - c.x, hero.z - c.z), heroEl = Math.atan2(c.y - (hero.y + 1.0), Math.max(hh, 0.05));
      // (CAM-ROOFEDGE: just out of a door, over his head, his chest CH_EL_KEEP_DOOR inside the frame: out of the School's
      // and S28's doors he stood at the frame's foot, 0.85 of the way down, for the first 1.1-1.7 s)
      const elMax = Math.max(C.door ? CH_EL_MAX_DOOR : CH_EL_MAX, heroEl - (cam.fov * Math.PI) / 360 + (C.door ? CH_EL_KEEP_DOOR : CH_EL_KEEP)), el = Math.atan2(dv, dh);
      // (the cap itself eased: the camera passing close over him moves it, never the view in a frame)
      const want = Math.min(el, elMax);
      C.el = fresh || C.el == null ? want : damp(C.el, want, CH_EL_W, dt);
      // (G1-CAM: and for CH_KEEP_EASE s after the arm was cut in out of something — the camera dropped under an eave
      // with it — the tilt eases that way too, nearer along the same way, instead of flattening in the frame and steepening
      // again as the arm comes on in: a nod, and the jitter on the Modern street route)
      C.keepT = W.keep ? CH_KEEP_EASE : Math.max(0, (C.keepT || 0) - dt);
      if (dv > 0 && dh > 1e-3 && (el > C.el || (C.keepT > 0 && el < C.el - 1e-4))) { const k = Math.max(CH_KEEP_K, dv / Math.tan(C.el) / dh); this.look.x = c.x + (this.look.x - c.x) * k; this.look.z = c.z + (this.look.z - c.z) * k; }   // (further, or nearer, along the same way)
    } else C.el = null;
    // CAM-CLEAR-2: a dialogue: him and whoever talks with him framed together, eased in and back out to the chase
    this._talkShot(dt, hero, fresh, heroAngle, lock);
    cam.lookAt(this.look);
    this.target.copy(hero);
  }

  // CAM-HANDBACK: does a two-shot { pos, look } frame him — his waist and his head inside CH_HB_FIT of the frame, and
  // his head or chest in sight from there?
  // (PX-613C #13: is the head of `who` (him or a person) in the shot s's frame, in front of the lens?)
  _headIn(s, who) {
    const f = this.faceOf?.(who);
    if (!f) return false;
    const q = this._ndc(s.pos, s.look, f.x, f.y, f.z);
    return q[2] > 0.5 && Math.abs(q[0]) < 0.95 && Math.abs(q[1]) < 0.95;
  }
  _framesHero(s, hero) {
    return this._fits(s.pos, s.look, [[hero.x, hero.y + 0.6, hero.z], [hero.x, hero.y + 1.6, hero.z]], null, CH_HB_FIT) && this._sees(s.pos, hero);
  }

  // CAM-CLEAR-2: a camera at p looking at L: are all of pts inside CH_TALK_FIT of the frame (and in front of it)?
  _fits(p, L, pts, sep = null, fit = CH_TALK_FIT) {
    const fx = L.x - p.x, fy = L.y - p.y, fz = L.z - p.z, fl = Math.hypot(fx, fy, fz) || 1;
    const f = [fx / fl, fy / fl, fz / fl], rl = Math.hypot(f[2], f[0]) || 1, r = [-f[2] / rl, 0, f[0] / rl];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const tv = Math.tan(((this.cam.fov || CH_FOV) * Math.PI) / 360), th = tv * (this.cam.aspect || 1.78);
    for (const q of pts) {
      const vx = q[0] - p.x, vy = q[1] - p.y, vz = q[2] - p.z, z = vx * f[0] + vy * f[1] + vz * f[2];
      if (z < 1) return false;
      if (Math.abs((vx * r[0] + vz * r[2]) / (z * th)) > fit || Math.abs((vx * u[0] + vy * u[1] + vz * u[2]) / (z * tv)) > fit) return false;
    }
    // (and nobody standing in front of another: each partner's chest CH_TALK_SEP of the frame's width from his, across)
    if (sep) {
      const xs = sep.map((q) => { const vx = q.x - p.x, vz = q.z - p.z, z = vx * f[0] + (q.y + 1.2 - p.y) * f[1] + vz * f[2]; return (vx * r[0] + vz * r[2]) / (Math.max(z, 0.1) * th); });
      for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - xs[0]) < CH_TALK_SEP) return false;
    }
    return true;
  }

  // CAM-CROWD (PLAYTHROUGH PT-8: Vesk's task on the pier, Doran's hat and head over a third of the two-shot): how many of
  // the people round a dialogue but not in it (this.crowd) stand in its way from p — within CH_CROWD_NEAR m of the lens
  // and in the frame, or across the line from p to a face or a chest of those in it
  // VISUAL-266: does the column of a bystander b (b.y + 0.8 … 2.4 m at its scale b.s, b.r round) reach into the frame of a
  // camera at p looking at L?
  _edgeIn(p, L, b) {
    const tv = Math.tan(((this.cam.fov || CH_FOV) * Math.PI) / 360), A = this.cam.aspect || 1.78, k = b.s || 1;
    for (const hy of [0.8, 1.35, 1.9, 2.4]) {
      const [x, y, d] = this._ndc(p, L, b.x, b.y + hy * k, b.z);
      if (d < 0.2) continue;
      const rr = b.r / (d * tv);
      if (Math.abs(x) - rr / A < 1 && Math.abs(y) - rr < 1) return true;
    }
    return false;
  }
  _crowdIn(p, look, all, crowd) {
    let n = 0;
    for (const b of crowd) {
      const dh = Math.hypot(b.x - p.x, b.y + 1.6 - p.y, b.z - p.z);
      if (dh < 1.3 || (dh < CH_CROWD_NEAR && (this._fits(p, look, [[b.x, b.y + 1.6, b.z]], null, 1.15) || this._fits(p, look, [[b.x, b.y + 0.9, b.z]], null, 1.15)))) { n++; continue; }
      // (VISUAL-266: and a bystander near the lens whose body reaches into the frame at all — a head or a shoulder at its
      //  edge or corner, nearer than a metre: Vesk's speech had a townsperson's head filling the right foreground)
      if (TALK266 && dh < CH_CROWD_NEAR && this._edgeIn(p, look, b)) { n++; continue; }
      cut: for (const o of all) for (const hy of [1.6, 1.1, 0.5]) {
        const tx = o.x - p.x, ty = o.y + hy - p.y, tz = o.z - p.z, L = Math.hypot(tx, ty, tz), m = Math.ceil(L / 0.3);
        for (let i = 1; i < m; i++) {
          const k = i / m; if ((1 - k) * L < 0.6) break;
          const x = p.x + tx * k, y = p.y + ty * k, z = p.z + tz * k;
          if (y > b.y && y < b.y + 2.1 && (x - b.x) ** 2 + (z - b.z) ** 2 < b.r * b.r) { n++; break cut; }
        }
      }
    }
    return n;
  }

  // CAM-CLEAR-2: the two-shot of a dialogue: him and those in `who`, from beside his shoulder (CH_TALK_ANG off the line
  // between them, the side nearer the camera first), CH_TALK_P up, as close as frames everyone, clear of everything
  // and seeing every face → { pos, look } or null
  _talkPose(hero, who) {
    const cx = who.reduce((s, p) => s + p.x, 0) / who.length, cz = who.reduce((s, p) => s + p.z, 0) / who.length;
    let dx = cx - hero.x, dz = cz - hero.z, L = Math.hypot(dx, dz);
    if (L < 0.3) { dx = -Math.sin(this.yaw); dz = -Math.cos(this.yaw); L = 1; }
    const back = Math.atan2(-dx, -dz), all = [hero, ...who];
    const look = new THREE.Vector3((hero.x + cx) / 2, all.reduce((s, p) => s + p.y, 0) / all.length + 1.15, (hero.z + cz) / 2);
    const pts = all.flatMap((p) => [[p.x, p.y + 0.2, p.z], [p.x, p.y + 1.8, p.z]]);
    const spread = Math.max(...all.map((p) => Math.hypot(p.x - look.x, p.z - look.z)));
    const cam = this.cam.position, s1 = angleDiff(back, Math.atan2(cam.x - hero.x, cam.z - hero.z)) < 0 ? -1 : 1;
    const piv = _t.set(hero.x, hero.y, hero.z), d0 = clamp(2.2 + spread * 2.2, 4, 9);
    // (from his shoulder's side of the pair: the camera hangs off the look-at point, swung toward him)
    const place = (yw, D, q) => {
      const h = Math.cos(q) * D, p = _e.set(look.x + Math.sin(yw) * h, look.y + Math.sin(q) * D, look.z + Math.cos(yw) * h);
      p.y += this._chaseLift(p, _c.set(piv.x, piv.y, piv.z), false);
      return p;
    };
    const crowd = this.crowd?.() || [];
    // (TALKCUT-613: the faces in it, as they are now, and the merged meshes round them: a face behind one is hidden)
    const B = TALKCUT613 && TALKRAY512 && this.batches && this.faceOf ? this._nearBatches(this._bl(), look) : null;
    const F = B?.length ? all.map((q) => this.faceOf(q)).filter(Boolean) : NONE_V;
    const hid = (p) => { let n = 0; for (const f of F) if (this._batchOver(p, f, B)) n++; return n; };
    for (const k of [1, 1.3, 1.65, 0.8]) for (const ang of CH_TALK_ANG) for (const sg of [s1, -s1]) {
      const p = place(back + sg * ang, d0 * k, CH_TALK_P);
      if (!this._fits(p, look, pts, all) || this._solidAt(p, CH_GAP) || this._crowdIn(p, look, all, crowd)) continue;
      if (all.every((q) => this._sees(p, q, true)) && !(F.length && hid(p))) return { pos: p.clone(), look };
    }
    // G1-CAM (AUDIT-CH12 #13: Vesk at the beam pad): none clear there — three of them round the arch, Twinsen standing in
    // its ring — it looks all round them (every 15°, the arm's lengths, also from higher up: CH_TALK_PS), the nearest to the
    // view it has and to his shoulder first; failing a clear one, the one with the fewest faces behind something and
    // nobody in front of him. (It used to fall back to the first view merely clear of walls — a post, a rail or the
    // arch's leg not counted — and framed his face through the arch's side; when even that failed it kept the shot of
    // the first speaker alone, with Vesk standing in front of him.)
    // (the side of the line between him and them the view stands on now: crossing it turns who stands left and right)
    const camYaw = Math.atan2(cam.x - look.x, cam.z - look.z), side = (x, z) => Math.sign(dx * (z - hero.z) - dz * (x - hero.x)), s0 = side(cam.x, cam.z);
    let best = null, bc = Infinity;
    for (const k of CH_TALK_K) for (const q of CH_TALK_PS) for (let i = 0; i < 24; i++) {
      const yw = back + (i * Math.PI) / 12;
      const c1 = Math.abs(Math.abs(angleDiff(back, yw)) - CH_TALK_ANG[0]) * 0.5 + Math.abs(angleDiff(camYaw, yw)) * 0.35 + Math.abs(Math.log(k)) * 0.6 + (q - CH_TALK_P) * 1.5;
      if (c1 >= bc) continue;
      const p = place(yw, d0 * k, q), c0 = c1 + (s0 && side(p.x, p.z) === -s0 ? CH_TALK_K_LINE : 0);
      if (c0 >= bc) continue;
      if (!this._fits(p, look, pts) || this._solidAt(p, CH_GAP)) continue;
      let c = c0 + (this._fits(p, look, pts, all) ? 0 : CH_TALK_K_SEP) + this._crowdIn(p, look, all, crowd) * CH_TALK_K_PART;
      for (const o of all) { if (c >= bc) break; if (!this._sees(p, o, true)) c += this._sees(p, o) ? CH_TALK_K_PART : CH_TALK_K_HID; }
      if (c < bc && F.length) c += hid(p) * CH_TALK_K_HID;   // (TALKCUT-613)
      if (c < bc) { bc = c; best = p.clone(); }
    }
    return best ? { pos: best, look } : null;
  }

  // FACE-2: where (x, y, z) falls in the frame of a camera at p looking at L: [x, y] in the frame's halves (−1..1, _fits'
  // own axes) and its depth along the view
  _ndc(p, L, x, y, z) {
    const fx = L.x - p.x, fy = L.y - p.y, fz = L.z - p.z, fl = Math.hypot(fx, fy, fz) || 1;
    const f0 = fx / fl, f1 = fy / fl, f2 = fz / fl, rl = Math.hypot(f2, f0) || 1, r0 = -f2 / rl, r2 = f0 / rl;
    const u0 = -r2 * f1, u1 = r2 * f0 - r0 * f2, u2 = r0 * f1;
    const vx = x - p.x, vy = y - p.y, vz = z - p.z, d = vx * f0 + vy * f1 + vz * f2, D = Math.max(d, 0.05);
    const tv = Math.tan(((this.cam.fov || CH_FOV) * Math.PI) / 360), th = tv * (this.cam.aspect || 1.78);
    return [(vx * r0 + vz * r2) / (D * th), (vx * u0 + vy * u1 + vz * u2) / (D * tv), d];
  }

  // FACE-2: how many of the lines from p to the faces, chests and waists in a two-shot pass, in their first FV_FG m from
  // the lens, within FV_FG_PAD of a collider (a sign's post, a lamp, a fence's rail; a listener's line counts half, the
  // speaker's — faces[0] — whole): a prop big in the
  // foreground across a body (the yard's street sign over him, in dialogue-scenes' D2/D3, ghosting him)
  _fgClutter(p, faces, props = NONE_V, skip = null) {
    const P = this.physics;
    // (FACE-3: and the props near enough to this lens to stand in its first FV_FG m; skip: a booth framed through, FV_BOOTH_R)
    const near = _near3; near.length = 0;
    for (let i = 0; i < props.length; i++) { const q = props[i]; if (Math.hypot(q.c.x - p.x, q.c.y - p.y, q.c.z - p.z) < FV_FG + q.r + FV_PROP_PAD) near.push(q); }
    if (!P && !near.length) return 0;
    let n = 0;
    // (TALKSEARCH-2412: of each cell of the colliders' grid the lines pass, the few that stand near enough to p, across and
    //  up and down, gathered the first time a sample falls in it)
    const cells = TALKSEARCH && P ? _fgCell : null; let used = 0, lo = Infinity, hi = -Infinity;
    if (cells) for (const f of faces) for (const dy of FV_FG_DY) { const y = f.y + dy * f.s; if (y < lo) lo = y; if (y > hi) hi = y; }
    if (cells) { lo = Math.min(lo, p.y) - 0.35 - 1e-6; hi = Math.max(hi, p.y) + 0.1 + 1e-6; }
    const round = (x, z) => {
      const k = Math.floor(x / P.cell) * 100003 + Math.floor(z / P.cell);
      for (let i = 0; i < used; i++) if (_fgKey[i] === k) return cells[i];
      const L = (cells[used] ||= []), C = P.near(x, z); L.length = 0; _fgKey[used++] = k;
      for (let i = 0; i < C.length; i++) { const c = C[i]; if (c === skip || !(c.top > lo) || !(c.bottom < hi)) continue; const R = FV_FG + 1e-6 + (c.type === 'cyl' ? c.r + FV_FG_PAD : Math.hypot(c.hw + FV_FG_PAD, c.hd + FV_FG_PAD)), dx = c.x - p.x, dz = c.z - p.z; if (dx * dx + dz * dz <= R * R && c.enabled) L.push(c); }
      return L;
    };
    // (FV_WAIST: and a line to the waist for the props alone — the Bug St. board's top edge passed between the chest's and
    //  the hips' lines, a few cm over his waist on Zoé's 4th line in the yard: face-3's sign check, 5 of 6 in the full test)
    for (let fi = 0; fi < faces.length; fi++) for (const dy of FV_FG_DY) {
      const f = faces[fi];
      const tx = f.x - p.x, ty = f.y + dy * f.s - p.y, tz = f.z - p.z, L = Math.hypot(tx, ty, tz), end = Math.min(FV_FG, L - 0.6);
      // (a collider near the line counts once; a prop drawn over it, FV_K_PROP times — the larger, wherever along the line:
      //  the sign's post, padded, is met before its board)
      let col = false, prop = false;
      hit: for (let d = 0.3; d < end; d += 0.25) {
        const k = d / L, x = p.x + tx * k, y = p.y + ty * k, z = p.z + tz * k;
        for (let i = 0; i < near.length; i++) if (this._inProp(near[i], x, y, z)) { prop = true; break hit; }
        if (col || !P || dy === FV_WAIST) continue;
        const C = cells ? round(x, z) : P.near(x, z);
        for (let i = 0; i < C.length; i++) { const c = C[i]; if (c !== skip && (cells || c.enabled) && y > c.bottom - 0.1 && y < c.top + 0.35 && P._inside(c, x, z, FV_FG_PAD)) { col = true; if (!near.length) break hit; break; } }
      }
      if (prop || col) n += (fi === 0 ? 1 : 0.5) * (prop ? FV_K_PROP : 1);
    }
    return n;
  }

  // FACE-3: the meshes drawn round (x, z) that the shot search asks besides the colliders (see FV_PROP_*): each with the
  // way back into its own space, its box there (padded), and its middle and radius in the world. Gathered once a talk.
  _fvProps(x, z) {
    const S = this.tk;
    if (!this.propsNear) return NONE_V;
    if (S?.props && Math.hypot(S.props.x - x, S.props.z - z) < FV_PROP_MOVE) return S.props.list;
    const list = [], posts = this._posts(x, z), big = [], todo = posts.filter((c) => !_postVox.has(c));
    // (CAM-SIGNPOST: with posts near not read yet, one walk of the scene for the props and for the merged meshes round them)
    for (const o of todo.length ? this.propsNear(x, z, FV_PROP_NEAR + 2 * FV_POST_R, Infinity, FV_PROP_MIN) : this.propsNear(x, z, FV_PROP_NEAR, FV_PROP_R, FV_PROP_MIN)) {
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      if (!g.boundingSphere) g.computeBoundingSphere();
      o.getWorldScale(_f3);
      const sx = Math.abs(_f3.x) || 1, sy = Math.abs(_f3.y) || 1, sz = Math.abs(_f3.z) || 1, R = g.boundingSphere.radius * Math.max(sx, sy, sz), c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
      if (R > FV_PROP_R) { big.push(o); continue; }
      if (Math.hypot(c.x - x, c.z - z) >= FV_PROP_NEAR + R) continue;
      const box = g.boundingBox.clone();
      box.min.x -= FV_PROP_PAD / sx; box.min.y -= FV_PROP_PAD / sy; box.min.z -= FV_PROP_PAD / sz;
      box.max.x += FV_PROP_PAD / sx; box.max.y += FV_PROP_PAD / sy; box.max.z += FV_PROP_PAD / sz;
      list.push({ inv: o.matrixWorld.clone().invert(), box, raw: g.boundingBox, c, r: R });
    }
    if (todo.length) this._postProps(todo, big);   // (CAM-SIGNPOST: read once a post, kept: _postVox)
    for (const c of posts) { const q = _postVox.get(c); if (q) list.push(q); }
    if (S) S.props = { x, z, list };
    return list;
  }
  // CAM-SIGNPOST: the thin posts near (x, z) (see FV_POST_*)
  _posts(x, z) {
    const P = this.physics, T = this.terrain, out = [];
    if (!P || !T) return out;
    for (const c of P.colliders) {
      if (c.type !== 'cyl' || !c.enabled || c.sight || c.r > FV_POST_RMAX || Math.hypot(c.x - x, c.z - z) > FV_PROP_NEAR + FV_POST_R) continue;
      const h = c.top - T.heightAt(c.x, c.z);
      if (h >= FV_POST_H[0] && h <= FV_POST_H[1]) out.push(c);
    }
    return out;
  }
  // CAM-SIGNPOST: what the merged meshes `big` draw round each post (its boards): a grid of FV_VOX m cells round the
  // post's upper part → { vox, o: its corner, n: its cells along x, y, z, c, r, post }, or null, kept in _postVox (the
  // dressing is static: a post is read once)
  _postProps(posts, big) {
    const R = FV_POST_R + FV_VOX, Z = posts.map((c) => {
      const y0 = c.top - FV_POST_DN - FV_VOX, y1 = c.top + FV_POST_UP + FV_VOX, n = Math.ceil((2 * R) / FV_VOX) + 1, ny = Math.ceil((y1 - y0) / FV_VOX) + 1;
      return { c, y0, y1, o: [c.x - R, y0, c.z - R], n: [n, ny, n], vox: new Uint8Array(n * ny * n), mn: [Infinity, Infinity, Infinity], mx: [-Infinity, -Infinity, -Infinity], k: 0 };
    });
    // (a sample inside a zone marks its cell; the cells round each marked one are marked at the end, dilate)
    const mark = (z, px, py, pz) => {
      if (py < z.y0 + FV_VOX || py > z.y1 - FV_VOX || (px - z.c.x) ** 2 + (pz - z.c.z) ** 2 > FV_POST_R * FV_POST_R) return;
      const n = z.n, ix = Math.floor((px - z.o[0]) / FV_VOX), iy = Math.floor((py - z.o[1]) / FV_VOX), iz = Math.floor((pz - z.o[2]) / FV_VOX);
      z.vox[(iy * n[2] + iz) * n[0] + ix] = 1;
      if (px < z.mn[0]) z.mn[0] = px; if (py < z.mn[1]) z.mn[1] = py; if (pz < z.mn[2]) z.mn[2] = pz;
      if (px > z.mx[0]) z.mx[0] = px; if (py > z.mx[1]) z.mx[1] = py; if (pz > z.mx[2]) z.mx[2] = pz;
      z.k++;
    };
    const wc = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), cen = new THREE.Vector3(), inv = new THREE.Matrix4(), on = [], hit = [];
    for (const o of big) {
      const g = o.geometry, pos = g.attributes.position;
      if (!pos || pos.itemSize !== 3) continue;
      o.getWorldScale(wc); const rr = g.boundingSphere.radius * Math.max(Math.abs(wc.x), Math.abs(wc.y), Math.abs(wc.z));
      wc.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
      on.length = 0;
      for (const z of Z) if (Math.hypot(wc.x - z.c.x, wc.z - z.c.z) <= rr + R && wc.y - rr <= z.y1 && wc.y + rr >= z.y0) on.push(z);
      if (!on.length) continue;
      // (the zones' box in the mesh's own space: a triangle whose box is outside it is passed at once)
      inv.copy(o.matrixWorld).invert();
      let lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity;
      for (const z of on) for (let q = 0; q < 8; q++) {
        a.set(q & 1 ? z.c.x + R : z.c.x - R, q & 2 ? z.y1 : z.y0, q & 4 ? z.c.z + R : z.c.z - R).applyMatrix4(inv);
        if (a.x < lx) lx = a.x; if (a.y < ly) ly = a.y; if (a.z < lz) lz = a.z; if (a.x > hx) hx = a.x; if (a.y > hy) hy = a.y; if (a.z > hz) hz = a.z;
      }
      { if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox; if (B.max.x < lx || B.min.x > hx || B.max.y < ly || B.min.y > hy || B.max.z < lz || B.min.z > hz) continue; }   // (its own box outside the zones')
      const idx = g.index, n = idx ? idx.count : pos.count, M = o.matrixWorld, il = !!pos.isInterleavedBufferAttribute;
      const A = il ? null : pos.array, I = idx ? idx.array : null;
      // (TALKSEARCH-2412: only the triangles filed in the cells the posts stand in, each once, in the cell where it first
      //  meets them; a triangle over more than 64 cells is filed nowhere, and far longer than FV_VOX_EDGE)
      const G = TALKSEARCH && !il && pos.itemSize === 3 && A.length === pos.count * 3 && Math.min(Math.abs(M.elements[0]) + Math.abs(M.elements[1]) + Math.abs(M.elements[2]), Math.abs(M.elements[8]) + Math.abs(M.elements[9]) + Math.abs(M.elements[10])) > 0.5 ? trGrid(o) : null;
      const cx0 = Math.floor(lx / TR_CELL), cx1 = Math.floor(hx / TR_CELL), cz0 = Math.floor(lz / TR_CELL), cz1 = Math.floor(hz / TR_CELL);
      const one = (i0, i1, i2, gx, gz) => {
        const x0 = il ? pos.getX(i0) : A[i0 * 3], x1 = il ? pos.getX(i1) : A[i1 * 3], x2 = il ? pos.getX(i2) : A[i2 * 3];
        if ((x0 > x1 ? (x0 > x2 ? x0 : x2) : x1 > x2 ? x1 : x2) < lx || (x0 < x1 ? (x0 < x2 ? x0 : x2) : x1 < x2 ? x1 : x2) > hx) return;
        const z0 = il ? pos.getZ(i0) : A[i0 * 3 + 2], z1 = il ? pos.getZ(i1) : A[i1 * 3 + 2], z2 = il ? pos.getZ(i2) : A[i2 * 3 + 2];
        if ((z0 > z1 ? (z0 > z2 ? z0 : z2) : z1 > z2 ? z1 : z2) < lz || (z0 < z1 ? (z0 < z2 ? z0 : z2) : z1 < z2 ? z1 : z2) > hz) return;
        const v0 = il ? pos.getY(i0) : A[i0 * 3 + 1], v1 = il ? pos.getY(i1) : A[i1 * 3 + 1], v2 = il ? pos.getY(i2) : A[i2 * 3 + 1];
        if (Math.max(v0, v1, v2) < ly || Math.min(v0, v1, v2) > hy) return;
        if (G && (gx > Math.max(cx0, Math.floor(Math.min(x0, x1, x2) / TR_CELL)) || gz > Math.max(cz0, Math.floor(Math.min(z0, z1, z2) / TR_CELL)))) return;   // (it was met in an earlier cell)
        a.set(x0, v0, z0).applyMatrix4(M); b.set(x1, v1, z1).applyMatrix4(M); d.set(x2, v2, z2).applyMatrix4(M);
        // (the zones whose box, in the world, the triangle's box meets)
        hit.length = 0;
        for (const z of on) if (!(Math.max(a.y, b.y, d.y) < z.y0 || Math.min(a.y, b.y, d.y) > z.y1 || Math.max(a.x, b.x, d.x) < z.c.x - R || Math.min(a.x, b.x, d.x) > z.c.x + R || Math.max(a.z, b.z, d.z) < z.c.z - R || Math.min(a.z, b.z, d.z) > z.c.z + R)) hit.push(z);
        if (!hit.length) return;
        const e = Math.max(a.distanceTo(b), b.distanceTo(d), d.distanceTo(a));
        if (e > FV_VOX_EDGE || this._solidAt(cen.set((a.x + b.x + d.x) / 3, (a.y + b.y + d.y) / 3, (a.z + b.z + d.z) / 3), FV_PROP_PAD)) return;   // (a wall, a house, a pot: the colliders, the volumes and the terrain answer for what is in them)
        const m = Math.max(1, Math.ceil(e / FV_VOX_STEP));
        for (const z of hit) {
          for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) {
            const u = i / m, w = j / m;
            mark(z, a.x + (b.x - a.x) * u + (d.x - a.x) * w, a.y + (b.y - a.y) * u + (d.y - a.y) * w, a.z + (b.z - a.z) * u + (d.z - a.z) * w);
          }
        }
      };
      if (G) { for (let gx = cx0; gx <= cx1; gx++) for (let gz = cz0; gz <= cz1; gz++) { const L = G.cells.get(gx * 100003 + gz); if (L) for (let j = 0; j < L.length; j += 3) one(L[j], L[j + 1], L[j + 2], gx, gz); } }
      else for (let t = 0; t + 2 < n; t += 3) one(I ? I[t] : t, I ? I[t + 1] : t + 1, I ? I[t + 2] : t + 2, 0, 0);
    }
    for (const z of Z) if (!z.k) _postVox.set(z.c, null); else { const raw = z.vox.slice(); dilate(z.vox, z.n); _postVox.set(z.c, { vox: z.vox, raw, o: z.o, n: z.n, c: new THREE.Vector3((z.mn[0] + z.mx[0]) / 2, (z.mn[1] + z.mx[1]) / 2, (z.mn[2] + z.mx[2]) / 2), r: Math.hypot(z.mx[0] - z.mn[0], z.mx[1] - z.mn[1], z.mx[2] - z.mn[2]) / 2 + FV_VOX * 2, post: z.c }); }
  }
  // (`raw`: by the prop's own box or cells, unpadded)
  _inProp(q, x, y, z, raw = false) {
    if ((q.c.x - x) ** 2 + (q.c.y - y) ** 2 + (q.c.z - z) ** 2 > (q.r + FV_PROP_PAD) ** 2) return false;
    if (q.vox) {   // (CAM-SIGNPOST: a post's boards, by their cells)
      const ix = Math.floor((x - q.o[0]) / FV_VOX), iy = Math.floor((y - q.o[1]) / FV_VOX), iz = Math.floor((z - q.o[2]) / FV_VOX), n = q.n;
      return ix >= 0 && iy >= 0 && iz >= 0 && ix < n[0] && iy < n[1] && iz < n[2] && (raw ? q.raw : q.vox)[(iy * n[2] + iz) * n[0] + ix] === 1;
    }
    return (raw ? q.raw : q.box).containsPoint(_f3.set(x, y, z).applyMatrix4(q.inv));
  }
  // FACE-3: is a prop over the line from p to the face f (from 0.3 m off the lens to 0.35 m short of the face)?
  _propOver(p, f, props, raw = false) {
    const tx = f.x - p.x, ty = f.y - p.y, tz = f.z - p.z, L = Math.hypot(tx, ty, tz);
    for (let i = 0; i < props.length; i++) {
      const q = props[i], cx = q.c.x - p.x, cy = q.c.y - p.y, cz = q.c.z - p.z, t = clamp((cx * tx + cy * ty + cz * tz) / (L * L), 0, 1);
      if (Math.hypot(cx - tx * t, cy - ty * t, cz - tz * t) > q.r + FV_PROP_PAD) continue;
      for (let d = 0.3; d < L - 0.35; d += 0.12) { const k = d / L; if (this._inProp(q, p.x + tx * k, p.y + ty * k, p.z + tz * k, raw)) return true; }
    }
    return false;
  }

  // FACE-3: the booth a face stands in (see FV_BOOTH_R) → { c: its collider, yaw: its open side's normal, a: the axis
  // across that side (0: local x, 1: local z), s: its sign, ext: the half-size along it, span: the half-size across } or null
  _booth(fi) {
    const P = this.physics;
    if (!P || fi.home == null) return null;
    const C = P.near(fi.x, fi.z);
    for (let i = 0; i < C.length; i++) {
      const c = C[i];
      if (!c.enabled || c.type !== 'box' || c.hw > FV_BOOTH_R || c.hd > FV_BOOTH_R || !(c.top > fi.y) || c.bottom > fi.y - 1 || !P._inside(c, fi.x, fi.z, 0)) continue;
      const r = c.rot || 0, ux = Math.sin(fi.home - r), uz = Math.cos(fi.home - r);   // (the way she keeps, in the box's own axes)
      const ax = Math.abs(ux) > Math.abs(uz), sg = Math.sign(ax ? ux : uz) || 1;
      return { c, a: ax ? 0 : 1, s: sg, ext: ax ? c.hw : c.hd, span: ax ? c.hd : c.hw, yaw: r + (ax ? (sg > 0 ? Math.PI / 2 : -Math.PI / 2) : sg > 0 ? 0 : Math.PI) };
    }
    return null;
  }
  // FACE-3: does the line from the face fi to a camera at p leave booth B through its open side, clear of its ends?
  _hatch(B, fi, p) {
    if (Math.abs(angleDiff(B.yaw, Math.atan2(p.x - fi.x, p.z - fi.z))) > FV_HATCH) return false;
    if (p.y - fi.y > FV_HATCH_RISE * Math.hypot(p.x - fi.x, p.z - fi.z)) return false;   // (under the awning or header over the hatch)
    const c = B.c, loc = (x, z) => { const dx = x - c.x, dz = z - c.z; return [dx * c.cos - dz * c.sin, dx * c.sin + dz * c.cos]; };
    const f = loc(fi.x, fi.z), q = loc(p.x, p.z), nf = B.s * f[B.a], nq = B.s * q[B.a];
    if (nq <= B.ext) return false;
    const t = (B.ext - nf) / (nq - nf), u = f[1 - B.a] + (q[1 - B.a] - f[1 - B.a]) * t;
    return Math.abs(u) <= B.span - FV_HATCH_EDGE;
  }

  // VISUAL-266: the favoured two-shot for a story's own speech outside a dialogue (a cutscene's beat: Vesk's at the
  // harbour, chapter1.js) — `spk` (an actor: pos, rig, angle) speaking to `hero`, seen at `fov`: the same search as a
  // talk's (the speaker's head FV_HEAD of the frame, the colliders, the props and the signposts' boards, the crowd, a
  // big head in front), from that moment's places. → { pos, look } or null (nowhere clear: the caller's own shot)
  speechShot(hero, spk, fov = CH_FOV) {
    if (!TALK266 || !hero?.pos || !spk?.pos) return null;
    const face = (a) => {
      const hd = a?.rig?.j?.head; if (!hd) return null;
      const v = hd.getWorldPosition(new THREE.Vector3()), s = a.rig.root.scale.y || 1;
      return { x: v.x, y: v.y + 0.05 * s, z: v.z, s, yaw: null, now: a.angle, home: null };
    };
    const I = this.faceOf, f0 = this.cam.fov, S = this.tk, props = S?.props;
    this.faceOf = (p) => (p === hero.pos ? face(hero) : p === spk.pos ? face(spk) : null);
    this.cam.fov = fov; if (S) S.props = null;
    try { const r = this._favPose(hero.pos, [spk.pos], spk.pos, 0, true); return r ? { pos: r.pos, look: r.look } : null; }
    finally { this.faceOf = I; this.cam.fov = f0; if (S) S.props = props; }
  }

  // FACE-2: the two-shot favouring F's face (F: him or one of `who`): from the others' side of the line between them,
  // FV_ANG off it, the speaker's head FV_HEAD of the frame (see FV_*), on the side `want` of the line from him to them
  // (the side the talk started on) → { pos, look, fav: F } or null (this.faceOf missing, or nowhere clear)
  _favPose(hero, who, F, want, real = false) {
    const I = this.faceOf, all = [hero, ...who];
    if (!I || !F || !all.includes(F)) return null;
    const fi = I(F), oth = all.filter((p) => p !== F), oi = oth.map((p) => I(p)), hfi = oi[oth.indexOf(hero)] ?? null;
    if (!fi || !oi.length || oi.some((o) => !o)) return null;
    const lx = oi.reduce((s, o) => s + o.x, 0) / oi.length, lz = oi.reduce((s, o) => s + o.z, 0) / oi.length;
    if (Math.hypot(lx - fi.x, lz - fi.z) < 0.4) return null;
    const line = Math.atan2(lx - fi.x, lz - fi.z), fyaw = (real ? fi.now : null) ?? fi.yaw ?? line;   // (a face turns to the talk, unless seated; `real`: the way it faces now)
    const cx = who.reduce((s, p) => s + p.x, 0) / who.length, cz = who.reduce((s, p) => s + p.z, 0) / who.length;
    const side = (x, z) => Math.sign((cx - hero.x) * (z - hero.z) - (cz - hero.z) * (x - hero.x));
    const tv = Math.tan(((this.cam.fov || CH_FOV) * Math.PI) / 360), A = this.cam.aspect || 1.78, zT = (0.54 * fi.s) / (FV_HEAD * 2 * tv);
    // (FACE-3: the props round them — none whose own box, unpadded, holds one of their heads: a booth or an arch round
    // someone tells nothing —, and the booth the face may stand in, seen into near level: see FV_PROP_*, FV_BOOTH_R)
    const heads = [fi, ...oi], props = this._fvProps(fi.x, fi.z).filter((q) => q.vox || !heads.some((o) => q.raw.containsPoint(_f3.set(o.x, o.y, o.z).applyMatrix4(q.inv))));   // (CAM-SIGNPOST: a post's boards hold nobody)
    const booth = this._booth(fi), skip = booth?.c || null, QS = booth ? FV_HATCH_Q : FV_Q;
    const poles = TALKSPLIT613C ? this._splitPoles(fi, oi) : NONE_V;   // (PX-613C #13: thin uprights that could split the shot)
    const cands = [];
    for (const ang of FV_ANG) for (const k of FV_K) for (const q of QS) for (const sg of [1, -1]) { const at = TALKSEARCH ? { y: NaN, shut: null, over: null, prop: [], see: [], fg: -1 } : null; for (const mx of FV_MIX) cands.push([ang, k, q, sg, Math.abs(ang - FV_ANG[0]) * 1.2 + Math.abs(Math.log(k)) * 3 + Math.abs(q - QS[0]) * 1.5 + (mx - FV_MIX[0]) * 0.5, mx, at]); }   // (at: TALKSEARCH-2412, the spot's answers, one for its aims: its height, shut in or a wall before the face, a prop over the face, over each other's, each one seen, the things near the lens)
    cands.sort((a, b) => a[4] - b[4]);
    const crowd = this.crowd?.() || [], look = new THREE.Vector3(), piv = new THREE.Vector3(F.x, F.y, F.z);
    let best = null, bc = Infinity;
    const ban = [], batches = TALKRAY512 && this.batches ? this._nearBatches(this._bl(), fi) : null;
    let prev = null;   // (CAMSCENE-613 w1: the last try's shot, kept if a later try finds none)
    // (CAMSCENE-613 w2: a spot's batch rays to a face asked once a search: a spot is the same on every try, and the best
    //  one is asked again after the loop; key: the spot's place in cands, the face's in [fi, ...oi])
    const memo = CAMSCENE613W2 && batches?.length ? new Map() : null, NF = oi.length + 1;
    const bOver = (ci, p, o, j) => { if (!memo) return this._batchOver(p, o, batches); const k = ci * NF + j; let v = memo.get(k); if (v === undefined) memo.set(k, (v = this._batchOver(p, o, batches))); return v; };
    for (let tries = 0; tries <= TR_TRIES; tries++) {
    if (best) prev = best;
    best = null; bc = Infinity;
    for (let ci = 0; ci < cands.length; ci++) {
      const [ang, k, q, sg, c1, mx, at] = cands[ci];
      if (c1 >= bc) break;
      const yw = line + sg * ang;
      if (Math.abs(angleDiff(fyaw, yw)) > FV_FACE) continue;   // (the face turned away from the lens)
      const zF = zT * k, h = Math.cos(q) * zF, p = _e.set(fi.x + Math.sin(yw) * h, fi.y + Math.sin(q) * zF, fi.z + Math.cos(yw) * h);
      if (at) {   // (TALKSEARCH-2412: too near someone, or already dearer, wherever its height; then its height, once)
        if (c1 + (want && side(p.x, p.z) !== want ? CH_TALK_K_LINE * 2 : 0) >= bc || all.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < FV_NEAR)) continue;
        if (at.y !== at.y) at.y = p.y + this._chaseLift(p, piv, false);
        p.y = at.y;
      } else p.y += this._chaseLift(p, piv, false);
      if (ban.length && ban.some((b) => b.distanceToSquared(p) < TR_BAN * TR_BAN)) continue;   // (TALKRAY-512: a spot a batch covers the face from)
      let c = c1 + (want && side(p.x, p.z) !== want ? CH_TALK_K_LINE * 2 : 0);
      if (c >= bc || all.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < FV_NEAR)) continue;
      if (booth && !this._hatch(booth, fi, p)) continue;   // (FACE-3: into a booth only through its open side)
      // (it looks a little under the speaker's head, FV_MIX of the way toward the others: the face in the frame's upper half)
      look.set(fi.x + (lx - fi.x) * mx, fi.y - 0.28 * fi.s, fi.z + (lz - fi.z) * mx);
      const [fx, fy, fd] = this._ndc(p, look, fi.x, fi.y, fi.z), fr = (0.27 * fi.s) / (Math.max(fd, 0.05) * tv);
      if (fd < 1 || Math.abs(fx) > 0.62 || fy - fr < -0.28 || fy + fr + (0.45 * fi.s) / (fd * tv) > 0.92) continue;
      // (nobody's head or shoulders over the speaker's face; the others' heads in the frame, or it costs)
      let hid = false, out = 0;
      const inF = _inF; inF.length = 0;   // (CAM-SIGNPOST: the listeners whose heads are in the frame)
      for (const o of oi) {
        for (const [dy, rr] of [[0, 0.27], [-0.45, 0.33], [-0.85, 0.36]]) {
          const [ox, oy, od] = this._ndc(p, look, o.x, o.y + dy * o.s, o.z);
          if (od > 0.05 && od < fd && Math.hypot((ox - fx) * A, oy - fy) < fr * 1.4 + (rr * o.s * (o.w || 1)) / (od * tv)) { hid = true; break; }   // (and a margin round the face; w: how much wider than a man, main.js faceOf)
        }
        if (hid) break;
        const [ox, oy, od] = this._ndc(p, look, o.x, o.y, o.z), orr = (0.27 * o.s * (o.w || 1)) / (Math.max(od, 0.05) * tv), ow = orr / A;
        if (od < 0.5 || Math.abs(ox) - ow > 1 || oy + orr < -0.45) { out += CAMSCENE613W2 && !real && o === hfi ? CH_TALK_K_PART : 0.35; continue; }   // (out of the frame: a clean single; CAMSCENE-613 w2: never Twinsen's in a talk's two-shot — rule J, ch18 at the market: a shot of Zoé from his shoulder with his head out of it —; a story's own single of the speaker (speechShot, `real`: Vesk on the pier) as before)
        inF.push(o);
        if (TALK266 && od < fd && orr > FV_FG_HEAD) out += (FV_K_BIG * (orr - FV_FG_HEAD)) / 0.1;   // (VISUAL-266: a big head in front of the speaker's)
        if (Math.abs(ox) > 0.9 || oy < -0.45) out += 0.9;   // (a sliver of a head at the frame's edge)
        else if (Math.abs(ox) + ow > 0.97 || oy - orr > 0.95) out += 0.3;   // (over the shoulder: the head cut by the edge)
      }
      if (hid) continue;
      c += out;
      if (c >= bc) continue;
      if (!at || at.shut === null) { const shut = this._solidAt(p, CH_GAP) || !this._line(p, fi.x, fi.y, fi.z, true, true, -Infinity, skip) || !this._line(p, fi.x, fi.y - 0.5 * fi.s, fi.z, true, true, -Infinity, skip); if (at) at.shut = shut; else if (shut) continue; }
      if (at?.shut) continue;
      if (props.length && (at ? (at.over ??= this._propOver(p, fi, props)) : this._propOver(p, fi, props))) continue;   // (FACE-3: a prop over the speaker's face)
      if (props.length) for (const o of inF) if (c < bc && (at ? (at.prop[oi.indexOf(o)] ??= this._propOver(p, o, props, true)) : this._propOver(p, o, props, true))) c += CH_TALK_K_PART;   // (CAM-SIGNPOST: and over a listener's in the frame, unpadded: a board's padded edge a few cm under his head, as the yard's Bug St. sign under the shot over his shoulder, is the foreground lines' matter)
      for (let j = 0; j < oth.length; j++) if (c < bc && !(at ? (at.see[j] ??= this._sees(p, oth[j], true)) : this._sees(p, oth[j], true))) c += CH_TALK_K_PART * 0.5;
      if (c < bc) c += (at ? (at.fg < 0 ? (at.fg = this._fgClutter(p, heads, props, skip)) : at.fg) : this._fgClutter(p, [fi, ...oi], props, skip)) * FV_K_FG;
      if (c < bc) c += this._crowdIn(p, look, all, crowd) * CH_TALK_K_PART;
      let spl = 0;
      if (c < bc && poles.length) c += (spl = this._splitBy(p, look, fi, oi, poles)) * CH_TALK_K_HID;   // (PX-613C #13: as much as a face hidden)
      if (c < bc && TALKCUT613 && batches?.length && bOver(ci, p, fi, 0)) c += CH_TALK_K_HID;   // (TALKCUT-613: the face behind a merged mesh: a clear spot first)
      if (CAMSCENE613W1 && batches?.length) for (const o of inF) if (c < bc && bOver(ci, p, o, 1 + oi.indexOf(o))) c += CH_TALK_K_HID;   // (CAMSCENE-613 w1: a listener in the frame behind one, as much)
      if (c < bc) { bc = c; best = { pos: p.clone(), look: look.clone(), fav: F, split: spl, ci, why: [ang, k, q, sg, mx, +c.toFixed(2)] }; }   // (why: for the tests)
    }
    if (!best || !batches?.length || tries === TR_TRIES || !(bOver(best.ci, best.pos, fi, 0) || (CAMSCENE613W1 && oi.some((o, j) => bOver(best.ci, best.pos, o, j + 1))))) break;
    ban.push(best.pos.clone());
    }
    // (where everyone stood for it: _talkShot looks again once, FV_CHECK s on)
    if (!best && CAMSCENE613W1) best = prev;
    if (best) best.at = all.map((p) => [p.x, p.z]);
    // (CAMSCENE-613 w1: every try still has a face in it behind a merged mesh: said, so the caller may take the plain
    //  two-shot of them all if that one sees every face: 'face', the favoured one's; 'listener', another's)
    if (best && CAMSCENE613W1 && batches?.length) best.hidBatch = bOver(best.ci, best.pos, fi, 0) ? 'face' : oi.some((o, j) => bOver(best.ci, best.pos, o, j + 1)) ? 'listener' : null;
    return best;
  }
  // PX-613C #13: the thin uprights near a talk that could stand between its faces (see TALKSPLIT613C), once a search
  _splitPoles(fi, oi) {
    const P = this.physics;
    if (!P) return NONE_V;
    const lo = Math.min(fi.y, ...oi.map((o) => o.y)), hi = Math.max(fi.y, ...oi.map((o) => o.y)), out = [];
    for (const c of P.colliders) {
      if (c.type !== 'cyl' || !c.enabled || c.r > SP_R || c.ri || Math.hypot(c.x - fi.x, c.z - fi.z) > SP_NEAR) continue;
      if (!(c.top > hi + 0.1) || !(c.bottom == null || c.bottom < lo - 0.6)) continue;   // (it stands from below the chests to above the heads)
      out.push(c);
    }
    return out;
  }
  // PX-613C #13: how many of `poles` stand on screen between two faces in the frame, from the lens at p looking at L
  _splitBy(p, L, fi, oi, poles) {
    const th = Math.tan(((this.cam.fov || CH_FOV) * Math.PI) / 360) * (this.cam.aspect || 1.78);
    // (each one by the face, or — a big listener whose head is out past the frame's edge — by the chest, at the edge)
    const F = [fi, ...oi].map((o) => {
      let q = this._ndc(p, L, o.x, o.y, o.z);
      if (Math.abs(q[0]) >= 1) { const c = this._ndc(p, L, o.x, o.y - 0.45 * o.s, o.z); if (Math.abs(c[0]) < 1.15) q = [clamp(c[0], -1, 1), c[1], c[2]]; }
      return { x: q[0], d: q[2], w: (SP_BODY * o.s) / (Math.max(q[2], 0.05) * th) };
    }).filter((q, i) => i === 0 || (q.d > 0.5 && Math.abs(q.x) <= 1));
    if (F.length < 2) return 0;
    const x0 = Math.min(...F.map((q) => q.x)), x1 = Math.max(...F.map((q) => q.x)), far = Math.max(...F.map((q) => q.d));
    let n = 0;
    for (const c of poles) {
      const q = this._ndc(p, L, c.x, (fi.y + Math.min(...oi.map((o) => o.y))) / 2 - 0.3, c.z);
      if (q[2] < 0.3 || q[2] > far + SP_BACK) continue;   // (behind the lens, or well behind both of them)
      const w = c.r / (q[2] * th) + SP_PAD;
      if (!(q[0] > x0 - w && q[0] < x1 + w)) continue;
      // (a pole standing behind someone's body, all of its width within theirs, is not seen between them, only above
      //  their head; nor one at a face's side of the gap, its outer fifth: half the cost — a shot with no pole between
      //  them at all still wins. One down the middle of the gap splits the shot: the whole cost)
      const u = (q[0] - x0) / Math.max(1e-3, x1 - x0);
      n += F.some((b) => b.d < q[2] && Math.abs(q[0] - b.x) + w - SP_PAD < b.w) || u < 0.2 || u > 0.8 ? 0.5 : 1;
    }
    return n;
  }
  // TALKRAY-512: a merged batch over the speaker's face from p (2 of 4 rays to it cut, short of the head itself)
  _batchOver(p, fi, batches) {
    _trR.subVectors(p, _trQ.set(fi.x, fi.y, fi.z)).setY(0);
    if (_trR.lengthSq() < 1e-6) return false;
    _trR.normalize().cross(_trUp);
    let cut = 0, n = 0;
    for (const [r, u] of TR_PTS) {
      _trQ.set(fi.x + _trR.x * r * fi.s, fi.y + u * fi.s, fi.z + _trR.z * r * fi.s);
      _trD.subVectors(_trQ, p); const L = _trD.length();
      const far = Math.max(0.1, L - 0.14 * fi.s);
      _trD.multiplyScalar(1 / L);
      let hit = false;
      for (let b = 0; b < batches.length && !hit; b++) hit = segHit512(batches[b], p, _trD, 0.1, far);
      if (hit) cut++;
      if (cut >= 2) return true;
      if (++n - cut > 2) return false;
    }
    return false;
  }

  // CAMSCENE-613 w1: is a face of the talk (his, or one of who's) behind a merged mesh from the shot s?
  _facesCut(s, hero, who) {
    if (!this.batches || !this.faceOf) return false;
    const B = this._nearBatches(this._bl(), s.look);
    if (!B?.length) return false;
    return [hero, ...who].some((q) => { const f = this.faceOf(q); return !!f && this._batchOver(s.pos, f, B); });
  }
  // TALKCUT-613: the merged meshes whose world box comes within TC_NEAR m of p (x, z) — the batch rays' list for one talk
  // (the whole list, as before, under ?talkcut613=old)
  _nearBatches(list, p) {
    if (!TALKCUT613 || !list?.length || !p) return list;
    const out = [];
    for (const m of list) {
      let bx = _trBox;
      if (CAMSCENE613W2) bx = trWorld(m).box;   // (CAMSCENE-613 w2: the kept world box)
      else { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); _trBox.copy(g.boundingBox).applyMatrix4(m.matrixWorld); }
      if (p.x > bx.min.x - TC_NEAR && p.x < bx.max.x + TC_NEAR && p.z > bx.min.z - TC_NEAR && p.z < bx.max.z + TC_NEAR) out.push(m);
    }
    return out;
  }

  // FACE-3 (3): the Fixed (LBA2) and Free cameras in a talk out of doors: the favoured two-shot over the view the camera
  // chosen gives (_talkShot, as under Follow, but none of Follow's after-talk hold: CAM-AFTERTALK is the chase's own),
  // eased in and out (the 1997 look: cut). The chosen camera's own view of this frame is kept (_own) and put back before
  // it runs next frame (_ownView), so it runs on as if no talk were shown — the LBA view's cuts test the frame it had —
  // and once the talk has eased out the view is its own again.
  _talkOver(dt, hero, heroAngle, snap) {
    const cam = this.cam, S = this.tk, O = (this._own ??= { on: false, pos: new THREE.Vector3(), q: new THREE.Quaternion(), look: new THREE.Vector3() });
    if (!(S && (S.k > 0 || S.shot)) && !this.talk?.()) { O.on = false; return; }   // (no talk, none easing out, nothing left to clear: nothing to do)
    O.pos.copy(cam.position); O.q.copy(cam.quaternion); O.look.copy(this.look); O.on = true;
    this._talkShot(dt, hero, snap, heroAngle, false);
    if (this.why.talk > 0) { cam.lookAt(this.look); cam.updateMatrixWorld(); }   // (the matrices too: the modes set theirs before the shot was put over them)
    else O.on = false;
  }
  _ownView() {
    const O = this._own;
    if (!O?.on) return;
    this.cam.position.copy(O.pos); this.cam.quaternion.copy(O.q); this.look.copy(O.look); this.cam.updateMatrixWorld();
    O.on = false;
  }

  // CAM-CLEAR-2: into the dialogue's two-shot (this.talk) and back out to the chase, eased (CH_TALK_IN s, the shot's own
  // moves at CH_TALK_W); a new scene drops it
  // (CAM-AFTERTALK, PLAYTHROUGH PT-6: and once it ends, the two-shot is kept while he stands as he stood and the people
  // in it stay where they were — at most CH_TALK_KEEP s —, then eased back as before: the chase behind him put whoever
  // he had just spoken to behind his back, hidden by him, until he walked off. A step, a turn, a lock-on, a new scene or
  // one of them walking away lets it go at once)
  _talkShot(dt, hero, fresh, heroAngle = 0, lock = false) {
    const cam = this.cam, S = (this.tk ??= { k: 0, n: 0, shot: null, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false });
    const who = this.talk?.() || null;
    if (fresh) { S.k = 0; S.init = false; S.shot = null; S.n = 0; S.keep = null; S.fav = S.base = S.spk = null; S.props = null; S.hb = null; }
    if (who && who.length && this.mode === 'follow') S.keep = { x: hero.x, z: hero.z, a: heroAngle, t: 0, who, at: who.map((p) => [p.x, p.z]) };   // (FACE-3: the hold after a talk is the chase's alone)
    else if (S.keep && (lock || !S.shot || (S.keep.t += dt) > CH_TALK_KEEP || Math.hypot(hero.x - S.keep.x, hero.z - S.keep.z) > 0.15 || Math.abs(angleDiff(S.keep.a, heroAngle)) > 0.05 || S.keep.who.some((p, i) => Math.hypot(p.x - S.keep.at[i][0], p.z - S.keep.at[i][1]) > 0.5))) S.keep = null;
    if (who && who.length) {
      S.hb = null;
      // (worked out when the dialogue starts and whenever someone joins it)
      // (G1-CAM: a new shot more than CH_TALK_CUT round from the one it has is cut to, as a film cuts to the wider shot when
      // someone joins in: gliding half round the group took a second at speed, and its way can pass a mast or a roof)
      // (FACE-2: who speaks now — him, or one of those in the shot; a narrator or a voice from outside it changes nothing)
      const sk = this.speaker?.(), spk = sk === 'hero' ? hero : sk && who.includes(sk) ? sk : null;
      if (spk !== S.spk) { S.spk = spk; S.lineT = 0; S.tried = null; } else S.lineT += dt;
      S.held = (S.held || 0) + dt;
      const cutTo = (ns, film = false) => { if (ns && S.shot && S.init && (film || Math.abs(angleDiff(Math.atan2(S.pos.x - S.look.x, S.pos.z - S.look.z), Math.atan2(ns.pos.x - ns.look.x, ns.pos.z - ns.look.z))) > CH_TALK_CUT)) S.init = false; };   // (`film`: another face, a cut as a film's, however near)
      if (!S.shot || who.length !== S.n) {
        const joined = !!S.shot && who.length > S.n;
        S.n = who.length;
        // (FACE-2: the side of the line between him and them the talk starts on is kept to its end)
        if (!S.shot) { const cx = who.reduce((s, p) => s + p.x, 0) / who.length, cz = who.reduce((s, p) => s + p.z, 0) / who.length; S.side = Math.sign((cx - hero.x) * (cam.position.z - hero.z) - (cz - hero.z) * (cam.position.x - hero.x)) || 1; }
        // (the first shot favours the one he talks with, from his side; his own face comes with a line of his)
        let fav = S.fav && (S.fav === hero || who.includes(S.fav)) ? S.fav : spk && spk !== hero ? spk : who[0];
        // (CAMSCENE-613 w2, ch11: Ferro speaking into Tessa's talk was out of the frame for FV_HOLD s, the shot set again
        //  for the one who joined still on Tessa's face: someone who joins by speaking is the face it favours, a film's cut)
        const toNew = CAMSCENE613W2 && joined && spk && spk !== hero && spk !== fav;
        if (toNew) { fav = spk; S.tried = spk; }
        let ns = this._favPose(hero, who, fav, S.side) || this._talkPose(hero, who);
        if (ns?.hidBatch === 'face') { const tp = this._talkPose(hero, who); if (tp && !this._facesCut(tp, hero, who)) ns = tp; }   // (CAMSCENE-613 w1: the speaker's face covered from every try)
        cutTo(ns, toNew);
        if (ns) { S.fav = ns.fav || null; S.held = 0; S.checked = false; if (S.fav !== hero) S.base = ns; }
        S.shot = ns || S.shot; S.miss = !S.shot;
      } else if (spk && spk !== S.fav && S.held >= FV_HOLD && S.lineT <= FV_LATE && S.tried !== spk) {
        // FACE-2: a new speaker: over to the other side, at that face (asked once a line)
        S.tried = spk;
        let ns = this._favPose(hero, who, spk, S.side);
        // (PX-613C #13: a cut to the new speaker that only finds a shot split by a pole more than the one held keeps the
        //  held two-shot: both are in it already)
        if (ns && TALKSPLIT613C && (ns.split || 0) > (S.shot?.split || 0) && S.shot?.at && this._headIn(S.shot, spk)) ns = null;
        // (CAMSCENE-613 w1: nor one with a face behind a merged mesh, while the held shot sees them all)
        if (ns?.hidBatch && S.shot && !this._facesCut(S.shot, hero, who)) ns = null;
        if (ns) { cutTo(ns, true); S.shot = ns; S.fav = spk; S.held = 0; S.checked = false; if (spk !== hero) S.base = ns; }
      } else if (S.fav && S.shot?.at && !S.checked && S.held >= FV_CHECK) {
        // FACE-2: once, a moment into the shot: still the shot it was set for?
        S.checked = true;
        const fi = this.faceOf?.(S.fav), all = [hero, ...who];
        const moved = all.length !== S.shot.at.length || all.some((p, i) => Math.hypot(p.x - S.shot.at[i][0], p.z - S.shot.at[i][1]) > FV_MOVED);
        const away = !!fi && fi.now != null && Math.abs(angleDiff(fi.now, Math.atan2(S.shot.pos.x - fi.x, S.shot.pos.z - fi.z))) > FV_FACE + 0.15;
        const B = TALK613 && TALKRAY512 && !moved && !away && fi && this.batches ? this._bl() : null;
        const hf = CAMSCENE613W1 && S.fav !== hero && B?.length ? this.faceOf?.(hero) : null;   // (CAMSCENE-613 w1: and his, the listener's)
        const hid = !!B?.length && (this._batchOver(S.shot.pos, fi, B) || (!!hf && this._batchOver(S.shot.pos, hf, B)));   // (TALK-613: the face, risen since, behind a batch)
        let ns = moved || away || hid ? this._favPose(hero, who, S.fav, S.side, away) : null;
        if (ns?.hidBatch && !hid && !this._facesCut(S.shot, hero, who)) ns = null;   // (CAMSCENE-613 w1: not from a clear shot to a covered one)
        if (ns) { cutTo(ns, hid); if (!S.init) S.held = 0; S.shot = ns; if (S.fav !== hero) S.base = ns; }   // (TALK-613: from behind a batch, a cut: a glide would pass through it)
      } else if (TALKCUT613 && !S.fav && S.shot && !S.checked && S.held >= FV_CHECK) {
        // TALKCUT-613: the two-shot (no favoured face) looked at once too: a face in it behind a merged mesh from where it
        // stands (someone who straightened up from their work, or turned to him), searched for again, and cut to
        S.checked = true;
        const B = this.batches && this.faceOf ? this._nearBatches(this._bl(), S.shot.look) : null;
        const hid = !!B?.length && [hero, ...who].some((q) => { const f = this.faceOf(q); return !!f && this._batchOver(S.shot.pos, f, B); });
        const ns = hid ? this._talkPose(hero, who) : null;
        if (ns && ns.pos.distanceToSquared(S.shot.pos) > 0.01) { cutTo(ns, true); if (!S.init) S.held = 0; S.shot = ns; }
      }
    } else {
      const ended = S.n > 0;
      S.n = 0; S.spk = null;
      // (FACE-2: the talk over, the view goes back to his side — never eased from a shot on his face into the chase behind him)
      if (S.shot && S.fav === hero && S.base) { S.shot = S.base; S.fav = S.base.fav || null; S.init = false; }
      // CAM-HANDBACK (camclear ch10: Oku's one line from 8.4 m by the north mill's brake): the favoured shot may be a
      // clean single on the other's face, him behind the lens — fine while they speak, but CAM-AFTERTALK then held it
      // up to CH_TALK_KEEP s with him out of the frame and the controls his. Held after a talk, the shot frames him:
      // the one it has if it does, else the two-shot of them both (_talkPose, glided to; a cut if the change is one
      // already), else none — the hold let go, eased back to the chase as without it
      if (ended && S.keep && S.shot && !this._framesHero(S.shot, hero)) {
        const ns = this._talkPose(hero, S.keep.who);
        if (ns && this._framesHero(ns, hero)) { S.shot = ns; S.fav = null; S.hb = S.init ? { t: 0, pos: S.pos.clone(), look: S.look.clone() } : null; } else S.keep = null;
      }
      if (S.k <= 0) { S.shot = null; S.fav = S.base = null; S.props = null; }
    }
    const on = !!((who && who.length) || S.keep) && !!S.shot;
    S.k = clamp(S.k + (on ? dt : -dt) / CH_TALK_IN, 0, 1);
    if (this.cut && this.mode === 'lba') S.k = on ? 1 : 0;   // (FACE-3: the 1997 look's Fixed camera cuts, into a talk and out)
    if (S.k <= 0 || !S.shot) { S.init = false; return; }
    if (!S.init) { S.pos.copy(S.shot.pos); S.look.copy(S.shot.look); S.init = true; }
    else if (on && S.hb) {
      // (CAM-HANDBACK: from the shot it had to the one that frames him, round the look-at point as below, over CH_TALK_IN s
      // eased in and out — the glide below starts at its full speed, 0.32 m in its first frame from this shot)
      const H = S.hb, w = smoothstep(0, 1, (H.t = Math.min(1, H.t + dt / CH_TALK_IN)));
      const ox = H.pos.x - H.look.x, oz = H.pos.z - H.look.z, oy = H.pos.y - H.look.y, nx = S.shot.pos.x - S.shot.look.x, nz = S.shot.pos.z - S.shot.look.z, ny = S.shot.pos.y - S.shot.look.y;
      const a0 = Math.atan2(ox, oz), a = a0 + angleDiff(a0, Math.atan2(nx, nz)) * w, r = lerp(Math.hypot(ox, oz), Math.hypot(nx, nz), w);
      S.look.lerpVectors(H.look, S.shot.look, w);
      S.pos.set(S.look.x + Math.sin(a) * r, S.look.y + lerp(oy, ny, w), S.look.z + Math.cos(a) * r);
      if (H.t >= 1) S.hb = null;
    } else if (on) {
      // (G1-CAM: round the look-at point, not straight across it: a new shot on the far side of them glides round the
      // group at the distances between, never through their heads or the arch they stand round)
      const w = 1 - Math.exp(-CH_TALK_W * dt), ox = S.pos.x - S.look.x, oz = S.pos.z - S.look.z, oy = S.pos.y - S.look.y;
      const nx = S.shot.pos.x - S.shot.look.x, nz = S.shot.pos.z - S.shot.look.z, ny = S.shot.pos.y - S.shot.look.y;
      const a0 = Math.atan2(ox, oz), a = a0 + angleDiff(a0, Math.atan2(nx, nz)) * w, r = lerp(Math.hypot(ox, oz), Math.hypot(nx, nz), w);
      S.look.lerp(S.shot.look, w);
      S.pos.set(S.look.x + Math.sin(a) * r, S.look.y + lerp(oy, ny, w), S.look.z + Math.cos(a) * r);
    }
    const e = smoothstep(0, 1, S.k);
    cam.position.lerp(S.pos, e);
    this.look.lerp(S.look, e);
    // (on the way between the two, or round to a new shot, never in anything)
    if (this._solidAt(cam.position, 0)) this._keepOut(cam.position, this.look, 0, 0.4, HARD);
    this.why.talk = e;
  }

  // LBA2's own exterior camera, as in 1997: a still view, a cut when he leaves the frame box (the 1997 look). Each new
  // shot runs SearchCameraPos (VP-10): over the scenery in the way, keeping its heading and distance.
  _lbaCuts(dt, hero, heroAngle) {
    const cam = this.cam, L = this.lba;
    L.f = null;   // (the remaster's follow starts afresh when the look changes back)
    const v = LBA_VIEWS[this.view];
    cam.fov = LBA_FOV;
    cam.updateProjectionMatrix();
    const shoot = (behind) => {
      if (behind) L.goalYaw = heroAngle + Math.PI;
      L.view = this.view;
      // the look-at point, DISTANCE_VISEE ahead (along the view once the camera is forced up, shrinking with its pitch)
      const aim = (p) => (p <= v.pitch + 1e-4 ? L.goal.set(hero.x + Math.sin(heroAngle) * AHEAD, hero.y, hero.z + Math.cos(heroAngle) * AHEAD)
        : L.goal.set(hero.x - Math.sin(L.goalYaw) * AHEAD * aheadK(p, v.pitch), hero.y, hero.z - Math.cos(L.goalYaw) * AHEAD * aheadK(p, v.pitch)));
      const occ = this.occ?.();
      let p = occ ? occ.search(hero, L.goalYaw, v.pitch, v.dist, { maxPitch: MAX_PITCH }) : v.pitch;
      L.clear = true;
      for (let i = 0; ; i++) {
        aim(p);
        if (!occ || i > 24) break;
        this._camAt(_b, L.goal, L.goalYaw, p, v.dist);
        if (!occ.blocked(_b, _a.set(hero.x, hero.y + EYE, hero.z))) break;
        if (p >= MAX_PITCH) { L.clear = false; break; }
        p = Math.min(MAX_PITCH, p + 0.035);
      }
      L.goalPitch = p;
      this.hiddenT = 0;
    };

    if (!L.init || L.behind) {
      shoot(true);
      if (!L.init) { L.yaw = L.goalYaw; L.focus.copy(L.goal); this.pitch = L.goalPitch; this.dist = v.dist; }
      L.init = true;
      L.behind = false;
    } else {
      // is Twinsen leaving the frame? (or the view changed)
      _v.set(hero.x, hero.y + 0.9, hero.z).project(cam);
      if (_v.x < -0.75 || _v.x > 0.68 || _v.y > 0.66 || _v.y < -0.79 || _v.z > 1 || L.view !== this.view) shoot(false);
      else {
        // hidden for a moment: a new shot over the scenery in the way; behind a wall, a cliff or the lighthouse (not
        // scenery volumes), or when no pitch clears the view, round behind him
        const why = this.hiddenBy(hero);
        if (why) this.hiddenT += dt; else this.hiddenT = 0;
        if (this.hiddenT > 0.35) { if (why === 'scenery' && L.clear) shoot(false); else { this.hiddenT = 0; L.behind = true; } }
      }
    }
    // the goal height follows the hero continuously so jumps stay in frame
    L.goal.y = damp(L.goal.y, hero.y, 3, dt);
    if (this.cut) { L.focus.copy(L.goal); L.yaw = L.goalYaw; this.pitch = L.goalPitch; this.dist = v.dist; }
    else {
      L.focus.lerp(L.goal, 1 - Math.exp(-dt * 4.5));
      L.yaw = dampAngle(L.yaw, L.goalYaw, 4.5, dt);
      this.pitch = damp(this.pitch, L.goalPitch, 4, dt);
      this.dist = damp(this.dist, v.dist, 4, dt);
    }
    this.yaw = L.yaw;
    this._camAt(cam.position, L.focus, L.yaw, this.pitch, this.dist);
    this.look.set(L.focus.x, L.focus.y + 1, L.focus.z);
    this._keepOut(cam.position, this.look);   // (BUG-WALL: a still shot a stone rises into rises with it)
    cam.lookAt(this.look);
    this.target.copy(hero);
  }

  // BUG-WALL: how far a camera at (x, y, z) must rise (m, ≥ 0) to stand clear of the terrain, the colliders and the
  // scenery volumes round it (see CLEAR_R); colliders too tall to rise over that it stands in or against go to `tall`
  // (k scales every margin: 1 the view's comfortable distance, HARD the least it may ever come to a surface)
  _clearance(x, y, z, tall = null, base = 1.5, k = 1, rock = false) {
    const T = this.terrain, P = this.physics, occ = this.occ?.(), top = CLEAR_TOP * k, W = k < 1 ? hardW : clearW;
    let need = Math.max(T.heightAt(x, z) + base, base) - y;   // (the ground straight under it, as before)
    // (`rock`, the LBA view's comfortable lift: a face beside it is for the swing up over him, see CLIFF_CAP; the lift asks no
    // more than CLIFF_CAP over what the ground under it asks)
    const lim = rock ? need + CLIFF_CAP : Infinity;
    // (PERF-CPU: indexed loops, no destructuring iterators: this runs for ~a dozen camera candidates a frame and was the
    //  largest single source of garbage in a frame, ~175 KB)
    for (let i = 0; i < RING.length; i++) { const e = RING[i], r = e[0]; if (k < 1 && r > HARD_R) break; const n = Math.min(lim, T.heightAt(x + e[1], z + e[2]) + lerp(base, 0.3 * k, r / CLEAR_R) - y); if (n > need) need = n; }
    if (P) {
      const sv = ++_stamp;
      for (let q = 0; q < 4; q++) { const L = P.near(x + CORNERS[q][0], z + CORNERS[q][1]); for (let ci = 0; ci < L.length; ci++) { const c = L[ci];
        if (c._cam === sv) continue;
        c._cam = sv;
        // (camSkip: a house or a dome, whose scenery volume below stands for its taller box; bottom: overhead)
        if (!c.enabled || (c.camSkip && occ) || c.bottom > y + 1) continue;
        const up = c.top + top - y;
        if (up <= 0) continue;
        const s = outside(c, x, z);
        if (s >= CLEAR_R) continue;
        if (up > LIFT_MAX || (this._ovY != null && c.top + top - this._ovY > LIFT_MAX)) { if (s < CLEAR_IN) tall?.push(c); continue; }
        need = Math.max(need, up * W(s));
      } }
    }
    if (occ) {
      const sv = ++_stamp;
      for (let q = 0; q < 4; q++) { const L = occ.near(x + CORNERS[q][0], z + CORNERS[q][1]); for (let vi = 0; vi < L.length; vi++) { const v = L[vi];
        if (v._cam === sv) continue;
        v._cam = sv;
        if (v.y0 > y + 1 || v.top + top <= y) continue;
        if (this._tvY != null && !v.camOnly && v.top + CLEAR_TOP - this._tvY > TV_RISE && volAt(occ, v, x, z)[1] + CLEAR_TOP - this._tvY > TV_RISE) continue;   // (PADCAM-2312: Free's arm keeps clear of it instead, _tallArm)
        let t = occ.topAt(v, x, z), n = t > -Infinity ? t + top - y : 0;
        for (let i = 0; i < RING.length; i++) { const e = RING[i], r = e[0]; if (k < 1 && r > HARD_R) break; t = occ.topAt(v, x + e[1], z + e[2]); if (t > -Infinity) n = Math.max(n, (t + top - y) * W(r)); }
        need = Math.max(need, n);
      } }
    }
    return Math.max(0, need);
  }

  // ROCK FACES: how far (m) from (x, y, z) the terrain first climbs more than CLIFF_CAP above y, at most `reach` (a continuous
  // measure: the crossing is placed between samples by the height, so it moves smoothly as the camera does)
  _faceDist(x, y, z, reach) {
    const T = this.terrain, lvl = y + CLIFF_CAP;
    let best = reach;
    if (T.heightAt(x, z) > lvl) return 0;
    for (const [sx, sz] of FACE_DIRS) {
      let h0 = T.heightAt(x, z);
      for (let r = 0.5; r < best + 0.5; r += 0.5) {
        const h1 = T.heightAt(x + sx * r, z + sz * r);
        if (h1 > lvl) { best = Math.min(best, r - 0.5 + 0.5 * (lvl - h0) / (h1 - h0)); break; }
        h0 = h1;
      }
    }
    return best;
  }

  // ROCK FACES: the camera hung off the look-at point (the focus F, looking at F.y + 1) at heading yaw, with the arm swung up
  // by k: pitch → max(pitch, CLIFF_P), length → min(dist, CLIFF_A)
  _armAt(fx, fy, fz, yaw, pitch, dist, k, out) {
    const p = lerp(pitch, Math.max(pitch, CLIFF_P), smoothstep(0.3, 1, k)), d = lerp(dist, Math.min(dist, CLIFF_A), smoothstep(0, 0.7, k)), c = Math.cos(p) * d;
    return out.set(fx + Math.sin(yaw) * c, fy + 1 + Math.sin(p) * d, fz + Math.cos(yaw) * c);
  }

  // ROCK FACES: the least swing k (0..1) that stands the view CLIFF_R m clear of a face (0 where nothing is near it)
  _cliffK(fx, fy, fz, yaw, pitch, dist) {
    if (!this.terrain) return 0;
    const bad = (k) => { const c = this._armAt(fx, fy, fz, yaw, pitch, dist, k, _cd); return this._faceDist(c.x, c.y, c.z, CLIFF_R) < CLIFF_R; };
    if (!bad(0)) return 0;
    let lo = 0, k = CLIFF_STEP;
    for (; k < 1 && bad(k); k += CLIFF_STEP) lo = k;
    if (k >= 1 && bad(1)) return 1;
    let hi = Math.min(k, 1);
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (bad(m)) lo = m; else hi = m; }   // (to the thousandth: the view slides along the face, no steps)
    return hi;
  }

  // BUG-WALL: the camera at p (looking at `look`) moved clear of solids: drawn in toward the look-at point out of a
  // wall too tall to rise over, then risen by what is needed there (at least `lift`, the follow's eased let-down);
  // `base`: the height kept over the ground straight under it; `k`: the margins' scale (see _clearance)
  _keepOut(p, look, lift = 0, base = 1.5, k = 1) {
    if (!this.terrain) return 0;
    // (GC-STREET: one list reused, emptied per call, and a plain loop for `every`: no array and no closure a call)
    const tall = _tall; tall.length = 0;
    this._clearance(p.x, p.y, p.z, tall, base, k);
    if (tall.length) {
      _c.subVectors(look, p);
      const L = _c.length();
      _c.divideScalar(L || 1);
      for (let d = 0.1; d < L - 2; d += 0.1) {
        const x = p.x + _c.x * d, z = p.z + _c.z * d;
        let clear = true;
        for (let i = 0; i < tall.length; i++) if (!(outside(tall[i], x, z) >= CLEAR_IN)) { clear = false; break; }
        if (clear) { p.addScaledVector(_c, d); break; }
      }
      tall.length = 0;
    }
    const need = this._clearance(p.x, p.y, p.z, null, base, k);
    p.y += Math.max(lift, need);
    return need;
  }

  // what hides Twinsen from the camera now: 'scenery' (a registered volume or the terrain: a new shot rises over it),
  // 'collider' (a wall, a cliff, the lighthouse: round behind him), or null. Hidden = his middle and head both cut off.
  hiddenBy(hero) {
    const occ = this.occ?.(), cam = this.cam.position;
    if (occ) {
      occ.setUnder(hero);
      let n = 0;
      for (const hy of [EYE, 1.45]) if (occ.blocked(cam, _a.set(hero.x, hero.y + hy, hero.z))) n++;
      if (n === 2) return 'scenery';
    }
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    _v.set(hero.x, hero.y, hero.z);
    const toCam = Math.atan2(cam.x - hero.x, cam.z - hero.z);
    const dHero = Math.hypot(cam.x - hero.x, cam.z - hero.z) / Math.max(cp, 0.1);
    // (WORLD-POLISH 3: only what really hides him — `sight`, as every other sight test here: not a lamp post, a banner's
    // pole, a tree's trunk or a rail, which he shows beside. On the isles 4 of 5 "hidden" frames were such a post: the
    // fixed view swung round behind him for a lamp post, and the probes counted him hidden while he stood in full view)
    return this.occluded(_v, cp, sp, toCam, dHero, true) < dHero - 0.5 ? 'collider' : null;
  }

  _camAt(out, f, yaw, pitch, dist) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = f.x + Math.sin(yaw) * cp * dist, z = f.z + Math.cos(yaw) * cp * dist;
    const y = Math.max(f.y + 1 + sp * dist, this.terrain.heightAt(x, z) + 1.5, 1.5);
    return out.set(x, y, z);
  }

  _iso(dt, hero) {
    const cam = this.cam, R = this.iso;
    const dist = 90, view0 = R.wide ? R.view : Math.min(R.view, this.isoMax ?? ISO_MAX.far), closer = view0 < R.view;   // (ISO-CLOSE)
    const talk = ROOMTALK ? this._roomTalk(dt, hero, view0) : null, view = talk ? view0 + (talk.v - view0) * talk.e : view0;
    cam.fov = (2 * Math.atan((view / 2) / dist) * 180) / Math.PI;
    cam.updateProjectionMatrix();
    // (FIGHT-1812c: a fight in the room, isoPair: the view leans on the middle between him and his foe, eased like any
    //  other move of the focus below, and keeps the foe inside the picture where that leaves him inside his own box)
    const pair = this.isoPair?.() || null;
    const fh = pair ? _isoP.set((hero.x + pair.x) / 2, hero.y, (hero.z + pair.z) / 2) : hero;
    const goal = R.center.clone().lerp(fh, closer ? Math.max(R.follow ?? 0.3, 0.85) : R.follow ?? 0.3);
    // the view rises and falls with the floor under the hero (rooms on several levels: a gallery, a stair), not
    // with his jumps
    const gy = this.physics ? this.physics.groundAt(hero.x, hero.z, hero.y + 0.3) : R.center.y;
    this.isoY = this.isoY == null || !this.isoFocus || this.cut ? gy : damp(this.isoY, gy, 2.5, dt);
    goal.y = 0.8 + (this.isoY - R.center.y);
    if (talk) { goal.x += (talk.x - goal.x) * talk.e; goal.z += (talk.z - goal.z) * talk.e; goal.y += (0.25 - view * 0.13) * talk.e; }   // (their faces over the box)
    this.yaw = Math.PI / 4;
    // (CAMSCENE-613 w2: a talk whose faces the room hides from this view: the same view, steeper — _isoTalk)
    const pitch = CAMSCENE613W2 ? this._isoTalk(dt, hero, dist) : ISO_PITCH;
    // in a big room (LBA1's halls, the asylum) the partial follow would leave the hero at the edge of the frame:
    // keep him inside the middle of the picture (±42% of the half-width, ±36% of the half-height)
    {
      const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
      const dx = hero.x - goal.x, dz = hero.z - goal.z, dr = dx * rx + dz * rz, df = dx * fx + dz * fz;
      const half = view / 2, maxR = half * (cam.aspect || 1.78) * 0.42, maxF = (half * 0.36) / Math.sin(ISO_PITCH);
      const er = dr - clamp(dr, -maxR, maxR), ef = df - clamp(df, -maxF, maxF);
      goal.x += er * rx + ef * fx; goal.z += er * rz + ef * fz;
      if (pair) {
        // (the foe inside ISO_PAIR_K of the half-width / half-height; a move that would take him out of his box is not made)
        const hr = dr - er, hf = df - ef, px = pair.x - goal.x, pz = pair.z - goal.z, pr = px * rx + pz * rz, pf = px * fx + pz * fz;
        const PR = half * (cam.aspect || 1.78) * ISO_PAIR_K[0], PF = (half * ISO_PAIR_K[1]) / Math.sin(ISO_PITCH);
        const sr = clamp(clamp(0, pr - PR, pr + PR), hr - maxR, hr + maxR), sf = clamp(clamp(0, pf - PF, pf + PF), hf - maxF, hf + maxF);
        goal.x += sr * rx + sf * fx; goal.z += sr * rz + sf * fz;
      }
    }
    if (!this.isoFocus || this.cut) this.isoFocus = goal.clone();
    else this.isoFocus.lerp(goal, 1 - Math.exp(-dt * 3));
    const f = this.isoFocus;
    cam.position.set(f.x + Math.sin(this.yaw) * Math.cos(pitch) * dist, f.y + Math.sin(pitch) * dist, f.z + Math.cos(this.yaw) * Math.cos(pitch) * dist);
    this.look.copy(f);
    cam.lookAt(f);
    this.target.copy(hero);
  }

  // ROOMTALK-2312: how far the talk has the view (e, eased), the width of floor it shows and the middle between the two
  _roomTalk(dt, hero, view) {
    const S = (this._rt ??= { k: 0, e: 0, v: view, x: hero.x, z: hero.z, hold: 0 }), sk = this.speaker?.() || null;
    let o = sk && sk !== 'hero' ? sk : sk ? S.o : null;
    if (o && Math.hypot(o.x - hero.x, o.z - hero.z) > 7) o = null;
    if (o) {
      const sep = Math.hypot(o.x - hero.x, o.z - hero.z);
      S.o = o; S.hold = 0.5; S.gv = Math.min(view, Math.max(6.6, 5.2 + sep * 0.95)); S.gx = (hero.x + o.x) / 2; S.gz = (hero.z + o.z) / 2;
      if (S.k < 0.02) { S.v = S.gv; S.x = S.gx; S.z = S.gz; }
    } else if ((S.hold -= dt) <= 0 && !sk) S.o = null;
    const on = S.hold > 0, snap = this.cut || this._snap || !this.isoFocus;
    S.k = snap ? (on ? 1 : 0) : Math.max(0, Math.min(1, S.k + (on ? dt / 0.7 : -dt / 0.6))); S.e = S.k * S.k * (3 - 2 * S.k);
    if (on) { const q = snap ? 1 : 1 - Math.exp(-4 * dt); S.v += (S.gv - S.v) * q; S.x += (S.gx - S.x) * q; S.z += (S.gz - S.z) * q; }
    return S.e > 0 ? S : null;
  }
  // CAMSCENE-613 w2: the merged batches shown (main.js camRig.batches, a walk of the scene: 0.3 ms on Citadel here),
  // kept BL_KEEP s: a talk asks them at its start, at its look a moment in and again for each face it checks
  _bl() {
    if (!CAMSCENE613W2) return this.batches();
    const now = performance.now(), M = this._blM;
    if (M && M.fn === this.batches && now - M.t < BL_KEEP * 1000) return M.list;
    const list = this.batches();
    this._blM = { fn: this.batches, t: now, list };
    return list;
  }
  // CAMSCENE-613 w2 (tests/camscene613w2.mjs, ch12: Fosse in the sewer; the owner's rule J): in a room the view is the
  // fixed iso one and no talk shot runs (camRig.talk is outdoors only), so a beam or a wall between that view and a
  // talk hid Twinsen (the see-through silhouette drew him). Now, as a line starts (or its speaker changes), his chest
  // and head and the speaker's face are tried from the view as it stands: hidden (both of his, or the speaker's), the
  // least steeper pitch of ISO_TALK_Q that sees them all is eased to, the same heading (the controls' mapping kept), and
  // eased back as the talk ends. None clear: the view as before. The rays: the merged batches (segHit512) and the
  // room's other meshes near them (propsNear)
  _isoTalk(dt, hero, dist) {
    const T = (this._isoT ??= { key: undefined, want: ISO_PITCH, q: ISO_PITCH, other: null });
    let sk = this.speaker?.() || null;
    if (sk && sk !== 'hero' && Math.hypot(sk.x - hero.x, sk.z - hero.z) > 9) sk = null;   // (a voice from afar — the radio —: no talk here, as outdoors: camRig.talk's 9 m)
    if (!sk) { T.key = undefined; T.other = null; T.want = ISO_PITCH; }
    else {
      if (sk !== 'hero') T.other = sk;
      if (sk !== T.key && this.isoFocus) {   // (not before the view has a place: tried on the next frame)
        T.key = sk;
        // (asked again only for another listener or speaker, or once he has moved: his own line after theirs sees the same)
        const C = T.c;
        if (C && C.other === T.other && Math.hypot(C.x - hero.x, C.z - hero.z) < 0.3) T.want = C.want;
        else { T.want = this._isoClear(hero, T.other, dist); T.c = { other: T.other, x: hero.x, z: hero.z, want: T.want }; }
      }
    }
    T.q = this.cut || this._snap || !this.isoFocus ? T.want : damp(T.q, T.want, T.want > T.q ? 6 : 2.5, dt);
    return T.q;
  }
  _isoClear(hero, other, dist) {
    const f = this.isoFocus;
    if (!f) return ISO_PITCH;
    const fo = other ? this.faceOf?.(other) : null;
    const pts = [[hero.x, hero.y + 1.0, hero.z], [hero.x, hero.y + 1.5, hero.z]];
    if (fo) pts.push([fo.x, fo.y, fo.z]); else if (other) pts.push([other.x, other.y + 1.5, other.z]);
    const B = this.batches ? this._nearBatches(this._bl(), hero) || NONE_V : NONE_V;
    const props = this.propsNear ? this.propsNear(hero.x, hero.z, 8, FV_PROP_R, 0) : NONE_V;   // (the small meshes: the big ones are the batches' — camRig.batches asks those over FV_PROP_R — and three's rays over those cost 50 ms)
    const rc = (this._isoRc ??= new THREE.Raycaster()), c = _isoC, d = _isoD;
    const cut = ([x, y, z]) => {
      d.set(x - c.x, y - c.y, z - c.z); const L = d.length(); d.multiplyScalar(1 / L);
      for (let b = 0; b < B.length; b++) if (segHit512(B[b], c, d, 0.1, L - 0.3)) return true;
      if (!props.length) return false;
      rc.set(c, d); rc.near = 0.1; rc.far = L - 0.3;
      return rc.intersectObjects(props, false).length > 0;
    };
    const at = (q) => c.set(f.x + Math.sin(this.yaw) * Math.cos(q) * dist, f.y + Math.sin(q) * dist, f.z + Math.cos(this.yaw) * Math.cos(q) * dist);
    const hidden = (q) => { at(q); return (cut(pts[0]) && cut(pts[1])) || (pts.length > 2 && cut(pts[2])); };
    if (!hidden(ISO_PITCH)) return ISO_PITCH;
    // (the least pitch that sees all of them, his chest too; else the least that sees his head and the speaker's face)
    const seen = [];
    for (const q of ISO_TALK_Q) { at(q); if (!pts.some(cut)) return q; seen.push(!hidden(q)); }
    const i = seen.indexOf(true);
    return i >= 0 ? ISO_TALK_Q[i] : ISO_PITCH;
  }

  _free(dt, focus, heroAngle, moving, input, snap = false) {
    const cam = this.cam, P = this.physics;
    dt = this.freeDt = Math.max(dt, 1e-4);
    const d = input ? input.camera(dt) : { dx: 0, dy: 0 };
    const W = this.why, o0 = this.occDist, A = (this.fr ??= { init: false });
    W.user = Math.abs(d.dx) + Math.abs(d.dy);
    const B = this._back, bf = B ? this._backStep(dt) : 0;
    // (PADCAM-2312: the thumb that presses R3 tips its stick: the swing has the view while it lasts; a mouse moved in it is kept, added to where it ends)
    if (B) { if (B.off != null && input?.lastDevice !== 'pad') B.off -= d.dx; else d.dx = 0; }
    this.yaw -= d.dx;
    this.handYaw = (this.handYaw || 0) - d.dx;   // (PADCAM-2312: all the player has turned it: Hero.inputYaw)
    this.pitch = clamp(this.pitch + d.dy, 0.08, 1.2);
    if (d.dx !== 0 || d.dy !== 0) this.idleT = 0; else this.idleT += dt;
    // the ground under him: a jump doesn't bob the orbit (falling further than a jump, it follows him down)
    const gy = Math.max(P ? P.groundAt(focus.x, focus.z, focus.y + 0.3) : focus.y, focus.y - 2.5);
    if (snap || !A.init) {
      Object.assign(A, { init: true, last: { x: focus.x, z: focus.z }, vx: 0, vz: 0, head: heroAngle, steadyT: 0, on: false, yawV: 0, lift: 0, vlift: 0, clearT: 0, occV: 0, pv: null, fd: null, yawP: null, over: null });
      this.target.set(focus.x, gy, focus.z); this.dist = FREE_DIST[this.freeDist ?? 'medium']; cam.fov = 55; this.occDist = 99;
      // (CAM-2: a new scene starts behind him, not at the room's 45°; out of a door that is over the house, and the
      // orbit starts drawn in in front of it, letting out as he walks away — no turn round)
      if (snap) this.yaw = heroAngle + Math.PI;
    }
    // the way he really goes (resolved ground velocity, lightly smoothed) and how long he has kept to it
    {
      const k = 1 - Math.exp(-10 * dt);
      A.vx += ((focus.x - A.last.x) / dt - A.vx) * k; A.vz += ((focus.z - A.last.z) / dt - A.vz) * k;
      A.last.x = focus.x; A.last.z = focus.z;
    }
    const sp = Math.hypot(A.vx, A.vz), way = Math.atan2(A.vx, A.vz);
    if (sp > 0.8) { A.steadyT = Math.abs(angleDiff(A.head, way)) < 0.25 ? A.steadyT + dt : 0; A.head = dampAngle(A.head, way, 3, dt); } else A.steadyT = 0;
    // round behind him by itself (tank controls only): see AUTO_*; started, it eases on until it is nearly behind him
    const rel = typeof this.relative === 'function' ? this.relative() : this.relative;
    let seek = 0;
    if (PAD_RETURN && rel) {
      const Z = snap || !A.ret ? (A.ret = { walk: 0, keep: 0, back: 0, on: false, side: 1, rest: 0, n: 0 }) : A.ret, pad = input?.lastDevice === 'pad';
      Z.walk = moving && sp > 0.8 && !B ? Z.walk + dt : 0;
      Z.rest = Math.max(0, Z.rest - dt);
      let gap = angleDiff(this.yaw, A.head + Math.PI);
      Z.keep = Z.walk && Math.abs(angleDiff(A.head, way)) < RT_CURVE ? Z.keep + dt : 0;
      Z.back = Z.walk && Math.abs(gap) > RT_BACK ? Z.back + dt : 0;
      const may = pad && Z.walk > RT_IDLE && this.idleT > RT_IDLE && !this.lockOn?.() && !this.aimHold?.() && !!this.returns?.();
      const ok = may && Z.rest === 0 && Z.keep > RT_STEADY && (Z.on || !Z.back || Z.back > RT_BACK_IDLE);
      if (!ok || Math.abs(gap) < RT_OFF) Z.on = false; else if (!Z.on && Math.abs(gap) > RT_MIN) { Z.on = true; Z.side = Math.sign(gap); Z.n = 0; }
      if (Z.on && Math.abs(gap) > 2.6 && Math.sign(gap) !== Z.side) gap += Z.side * 2 * Math.PI;   // (nearly straight behind: the side it began on)
      const v = Math.abs(gap) > RT_BACK ? RT_BACK_V : RT_V, want = Z.on ? clamp(gap * 1.3, -v, v) : 0, a = (Z.on || may ? RT_A : RT_STOP) * dt;
      A.yawV += clamp(want - A.yawV, -a, a);
      if (this.idleT === 0 || !pad || B || snap) A.yawV = 0;   // (his hand on the camera, or another device, wins at once)
      this.yaw += A.yawV * dt; W.auto = A.yawV * dt;
      this.retYaw = (this.retYaw || 0) + A.yawV * dt;   // (Hero.inputYaw)
      if (Z.on) seek = gap;
    } else {
      const gap = angleDiff(this.yaw, A.head + Math.PI), ok = !(typeof this.relative === 'function' ? this.relative() : this.relative) && moving && sp > 0.8 && this.idleT > AUTO_IDLE && A.steadyT > STEADY && Math.abs(gap) < AUTO_MAX;
      if (!ok || Math.abs(gap) < AUTO_OFF) A.on = false; else if (Math.abs(gap) > AUTO_MIN) A.on = true;
      const want = A.on ? clamp(gap * 1.2, -AUTO_V, AUTO_V) : 0, a = (A.on || moving ? AUTO_A : 3 * AUTO_A) * dt;   // (he stops: so does it, quickly)
      A.yawV += clamp(want - A.yawV, -a, a);
      if (this.idleT === 0) A.yawV = 0;   // (the player's hand on the camera wins at once)
      if (B) { A.yawV = 0; A.on = false; }
      this.yaw += A.yawV * dt; W.auto = A.yawV * dt;
    }
    const dist0 = this.dist;
    // (PADCAM-2312, L3: another distance chosen: eased to it over DIST_S)
    const fd = FREE_DIST[this.freeDist ?? 'medium'];
    if (snap || A.fd == null) A.dz = null; else if (A.fd !== fd) A.dz = { from: this.dist, t: 0 };
    A.fd = fd;
    if (A.dz) { const k = (A.dz.t += dt) / DIST_S; this.dist = lerp(A.dz.from, fd, smoothstep(0, 1, k)); if (k >= 1) A.dz = null; } else this.dist = damp(this.dist, fd, 3, dt);
    cam.fov = damp(cam.fov, 55, 3, dt);
    cam.updateProjectionMatrix();
    this.target.x += (focus.x - this.target.x) * (1 - Math.exp(-dt * 10));
    this.target.z += (focus.z - this.target.z) * (1 - Math.exp(-dt * 10));
    this.target.y += (gy - this.target.y) * (1 - Math.exp(-dt * 4));
    const t = this.target, tv = PAD_LEAP && !!this.occ?.();   // (PADCAM-2312: scenery volumes to mind, _tallArm)
    let tNow = Infinity, arm = Infinity, turnV = 0;
    const cp = Math.cos(this.pitch), sp2 = Math.sin(this.pitch);
    this._tvY = tv ? t.y + 1.4 + sp2 * this.dist : null;
    // PADCAM-2312: the swing behind him, by the shorter way; the way he faces now, so a turn he is in is followed
    if (B) {
      B.off ??= this._backOff(t, cp, sp2, heroAngle + Math.PI);
      const y0 = this.yaw;
      this.yaw += angleDiff(this.yaw, (B.to = heroAngle + Math.PI + B.off)) * bf;
      W.swing = angleDiff(y0, this.yaw); W.swingBy = 'back';
    }
    // scenery or a wall between it and him draws it in: quickly but eased, and out again only once the way has stayed
    // clear (thin things — a tree, a post, a rail — he shows between: the camera only keeps its own spot out of them)
    // (CAM-2: a passing post or corner — in the way under OCC_DELAY s — moves nothing, the silhouette shows him; a wall
    // too tall to rise over beside the camera's way draws it in ahead of time, eased, instead of the keep-out's jump)
    {
      const tall = (yw, at = t) => (tv ? this._tallArm(at, cp, sp2, yw, this.dist, TV_GAP, 0.5) : Infinity);
      const reach = (yw) => Math.min(this.dist, this.occluded(t, cp, sp2, yw, this.dist, true, true), this._tallFree(t, cp, sp2, yw, this.dist), tall(yw));
      let want = reach(this.yaw), IN_V = OCC_IN_V, IN_A = OCC_A;
      if (tv) {
        // (a wall too tall to look over: seen ahead of the view's turn and his walk, and come in for at once and quicker)
        const turn = snap || A.yawP == null ? 0 : clamp(angleDiff(A.yawP, this.yaw) / dt, -8, 8);
        let ta = Infinity; turnV = turn;
        for (const T of TV_AHEAD) { const r = tall(this.yaw + turn * T, _tvT.set(t.x + A.vx * T, t.y, t.z + A.vz * T)); if (!T) tNow = r; ta = Math.min(ta, r); }
        A.yawP = this.yaw;
        if (ta < Math.min(want + 0.05, this.occDist - 0.05)) { A.blockT = Infinity; IN_V = TV_IN_V; IN_A = TV_IN_A; }
        want = Math.min(want, ta);
      }
      arm = want;
      // (coming round by itself: not toward a spot with less room than here)
      if (seek && A.ret.n++ % 6 === 0) { const s = Math.sign(seek); for (const q of RT_LOOK) if (q < Math.abs(seek) + 0.2 && reach(this.yaw + s * q) < Math.min(arm - RT_ROOM, RT_ARM)) { A.ret.on = false; A.ret.rest = RT_REST; break; } }
      if (this.dist > dist0 && this.occDist >= dist0 - 0.05 && this.occDist <= dist0 + 0.5) this.occDist = Math.max(this.occDist, want);   // (L3, further: out with it)
      if (B) {
        // (it comes in over the swing to what the rest of the way round leaves it, never past a wall on the way)
        const e = angleDiff(this.yaw, B.to), g = bf < 1 ? Math.min(want, reach(this.yaw + e / 3), reach(this.yaw + (2 * e) / 3), reach(B.to)) : want, o = Math.min(this.occDist, this.dist);
        this.occDist = Math.min(g < o ? o + (g - o) * bf : o, Math.max(want, o - BACK_IN_V * dt)); A.occV = 0; A.blockT = A.clearT = 0;
      } else if (this.occDist > this.dist + 0.5 || snap) { this.occDist = want; A.occV = 0; A.clearT = 0; A.blockT = 0; }
      else {
        if (want < this.occDist - 0.05) { A.clearT = 0; A.blockT = (A.blockT || 0) + dt; } else { A.blockT = 0; A.clearT += dt; }
        const goal = A.blockT > OCC_DELAY || (A.clearT > OCC_HOLD && want > this.occDist) ? want : null;
        // (PADCAM-2312: still letting out as a wall comes into the way, it turns round: it was put on the goal at once, metres in a frame)
        // (toward the goal no faster than it can stop on it; with none — in the delay or the hold — it only slows)
        const e = goal == null ? 0 : goal - this.occDist, vw = goal == null ? 0 : Math.sign(e) * Math.min(e < 0 ? IN_V : OCC_OUT_V, Math.sqrt(1.6 * (e < 0 ? IN_A : OCC_A_OUT) * Math.abs(e)));
        const acc = (vw > 0 && A.occV >= 0 ? OCC_A_OUT : IN_A) * dt;   // (letting out: gently)
        A.occV += clamp(vw - A.occV, -acc, acc);
        const n = this.occDist + A.occV * dt;
        if (goal != null && ((A.occV < 0 && n < goal) || (A.occV > 0 && n > goal && (goal > this.occDist || !tv)))) { this.occDist = goal; A.occV = 0; } else this.occDist = Math.min(this.dist, Math.max(Math.min(1.5, want, this.occDist), n));   // (PADCAM-2312: drawn in under 1.5 m, it is eased out of there too: the least it may be leapt to 1.5 as the wall made room)
      }
      // (and never into it, whatever the turn: the least margin, at TV_CAP_V m/s at the most)
      if (tv) { const hc = this._tallArm(t, cp, sp2, this.yaw, this.dist, TV_HARD, 0.4); if (this.occDist > hc) { this.occDist = snap ? hc : Math.max(hc, this.occDist - TV_CAP_V * dt); A.occV = Math.min(0, A.occV); } }
    }
    const dist = Math.min(this.dist, this.occDist);
    W.occ = Math.min(99, this.occDist) - Math.min(99, o0);
    const x = t.x + Math.sin(this.yaw) * cp * dist;
    const z = t.z + Math.cos(this.yaw) * cp * dist;
    let y = t.y + 1.4 + sp2 * dist;
    if (tv && PAD_OVER) {
      // (little room behind him: over him, OV_R m off, under whatever hangs there; seen ahead of the turn and his walk)
      const U = snap || !A.up ? (A.up = { on: false, t: 0, wait: 0, lift: 0, vlift: 0 }) : A.up, h = cp * dist, r = Math.min(OV_R, this.dist), a = Math.min(this.dist, A.blockT > OCC_DELAY ? Math.min(arm, this.occDist) : this.occDist);
      const off0 = Math.hypot(cp * a, sp2 * a + A.lift), away = -(A.vx * Math.sin(this.yaw) + A.vz * Math.cos(this.yaw));
      if ((U.wait += dt) > OV_WAIT && (U.on ? a < OV_ON : off0 < OV_ON && away < 1)) { U.on = true; U.t = 0; } else if (U.on && a > OV_OFF) { if ((U.t += dt) > OV_HOLD) U.on = false; } else U.t = 0;
      let up = U.on ? Math.max(0, Math.sqrt(Math.max(0, r * r - h * h)) - sp2 * dist) : 0;
      // (the roofs round the circle it turns on, seen ahead: what they ask of the arm as it is)
      let round = 0;
      if (Math.abs(turnV) > 0.3) for (const T of OV_ROUND) { const yw = this.yaw + turnV * T; round = Math.max(round, this._clearance(t.x + A.vx * T + Math.sin(yw) * h, y, t.z + A.vz * T + Math.cos(yw) * h, null, 0.8)); }
      A.round = round;
      if (up > 0 || U.lift > 0) {
        let cap = Infinity, now = Infinity, low = -Infinity;
        for (const T of OV_AHEAD) { const c = this._overCap(_tvT.set(t.x + A.vx * T, t.y, t.z + A.vz * T), this.yaw + turnV * T, h, y + U.lift); if (!T) { now = c; low = this._ovLow; } cap = Math.min(cap, c); }
        up = clamp(cap - y, 0, Math.max(up, low - y, U.lift > 0 ? round : 0));
        this._ease(U, up, dt, OV_V, OV_A);
        if (y + U.lift > now) { U.lift = Math.max(0, now - y, U.lift - OV_CAP_V * dt); U.vlift = Math.min(0, U.vlift); }
        this._ovY = y;   // (_clearance: too tall to rise over is still measured from the arm as it was)
        y += U.lift;
      }
    } else if (tv) {
      // (drawn in under TV_OVER m by such a wall: over his head, that far off)
      const o = smoothstep(TV_OVER + 1, TV_OVER, tNow), h = cp * dist;
      A.over = snap || A.over == null ? o : damp(A.over, o, 8, dt);
      if (dist < TV_OVER && A.over > 0.001) y = lerp(y, Math.max(y, t.y + 1.4 + Math.sqrt(TV_OVER * TV_OVER - h * h)), A.over);
    }
    // the terrain between it and him (the line to his head kept 0.8 m over it) and its own clearance (BUG-WALL), eased
    // in the remaster follow's way: up quickly, down gently, at bounded speed; the least margins hold at once
    let need = this._clearance(x, y, z, null, 0.8);
    for (let k = 0.3; k <= 1.0001; k += 0.35) {
      const px = t.x + (x - t.x) * k, pz = t.z + (z - t.z) * k;
      const n = (this.terrain.heightAt(px, pz) + 0.8 - (t.y + 1.4 + (y - t.y - 1.4) * k)) / k;
      if (n > need) need = n;
    }
    need = Math.max(need, 0.8 - y);
    if (tv && PAD_OVER) need = Math.max(need, A.round - A.up.lift);   // (PADCAM-2312: a roof the turn is coming to)
    // (CAM-2: looking down its own way as the remaster follow does — drawn in toward a roof, it starts rising before it,
    // instead of the hard floor lifting it a metre in one frame)
    if (A.pv && !snap) {
      const vx = (x - A.pv.x) / dt, vy = (y - A.pv.y) / dt, vz = (z - A.pv.z) / dt;
      if (Math.hypot(vx, vz) > 0.5 && Math.hypot(vx, vz) < 60) for (const T of LIFT_AHEAD) { const n = this._clearance(x + vx * T, y + vy * T, z + vz * T, null, 0.8); if (n > 0) need = Math.max(need, n + vy * T); }
    }
    A.pv = { x, y, z };
    const l0 = A.lift;
    this._ease(A, need, dt);
    if (snap) { A.lift = need; A.vlift = 0; }
    W.ground = A.lift - l0;
    cam.position.set(x, y, z);
    this.look.set(t.x, t.y + 1.3, t.z);
    const hard = this._keepOut(cam.position, this.look, A.lift, 0.4, HARD);   // (BUG-WALL: the least margins, at once)
    // (CAM-JOLT, camsteady's Free orbit on the Modern street: by Bug Street's pair the least margins over an eave stood
    // 0.5 m over the eased lift in one frame, and the camera rose 0.5 m in that frame — 1,749 m/s². Now that rise is
    // taken at no more than FREE_HARD_A m/s², coming to rest on it, while the spot under it is in nothing (CH_INSIDE, as the
    // Follow camera's never-in-anything); a spot that is: at once, as before)
    let hv = 0;
    if (hard > A.lift + 1e-4 && !snap && A.hv != null) {
      const e = hard - A.lift, v = Math.min(A.hv + FREE_HARD_A * dt, Math.sqrt(2 * FREE_HARD_A * e)), st = Math.min(e, v * dt);
      _b.copy(cam.position); _b.y -= e - st;
      if (st < e && !this._solidAt(_b, CH_INSIDE)) { cam.position.y = _b.y; A.lift += st; hv = st / dt; }
      else A.lift = hard;
      A.vlift = Math.max(0, A.vlift);
    } else if (hard > A.lift) { A.lift = hard; A.vlift = Math.max(0, A.vlift); }   // (CAM-2: and let down eased, as in _lba)
    A.hv = hv;
    this._tvY = this._ovY = null;
    if (tv && PAD_OVER && A.up.lift > 0) { const f = OV_FORE * A.up.lift; this.look.x -= Math.sin(this.yaw) * f; this.look.z -= Math.cos(this.yaw) * f; }
    if (B && bf >= 1) this._back = null;
    { const ko = [cam.position.x - x, cam.position.y - y - A.lift, cam.position.z - z], k0 = this._ko || ko; W.keep = Math.hypot(ko[0] - k0[0], ko[1] - k0[1], ko[2] - k0[2]); this._ko = ko; }
    cam.lookAt(this.look);
  }

  // the clearance lift eased toward `need` (st.lift, st.vlift): quick up, gentle down, at most LIFT_V m/s and LIFT_A m/s²,
  // and never faster than it can stop on the need (no overshoot)
  _ease(st, need, dt, vMax = LIFT_V, aMax = LIFT_A) {
    const e = need - st.lift, want = Math.sign(e) * Math.min(vMax, Math.sqrt(1.6 * aMax * Math.abs(e)), Math.abs(e) * (e > 0 ? LIFT_UP_W : LIFT_DOWN_W)), a = aMax * dt;
    st.vlift += clamp(want - st.vlift, -a, a);
    st.lift = Math.max(0, st.lift + st.vlift * dt);
  }
}
