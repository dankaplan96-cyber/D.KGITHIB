// LBA3 – The Awakening (fan project): game orchestration.
// Generic glue lives here (states, rooms, saves, UI, combat hooks);
// the story itself is in src/game/prologue.js.
import { seedRandom, randomSeed } from './engine/seed.js';   // (first: ?seed=N seeds Math.random before anything uses it)
import './engine/fastmath.js';   // (CPU-RELIEF: Math.hypot the optimiser can inline, game-wide, before anything runs)
import * as THREE from 'three';
import { Renderer } from './engine/renderer.js';
import { DL } from './engine/depthlook.js';
import { LS } from './engine/lightspec.js';   // (LIGHTING-SPEC: ?light=new; off, nothing)
import { C168 } from './game/chars168.js';   // (CHARS-168: ?chars168=new; off, nothing)
import { fitRoomDepth, restoreRoomDepth } from './engine/roomdepth.js';   // (FLICKER-142)   // (DEPTH-LOOK: ?depth= candidates, off by default)
import { loadBake } from './engine/sculpt.js';
import { preloadCharacters, LATE_POLYS, LOOKS } from './game/characters.js';
import { CRITIC } from './game/critic2412.js';
import { Environment } from './engine/environment.js';
import { W260 } from './engine/water260.js';   // (WATER-260, ?water260=1 only)
import { Weather, weatherEnabled } from './game/weather.js';
import { AudioEngine } from './engine/audio.js';
import { WATER_FLOOR, NOTCH284, STUCK287_OLD, STUCK288_OLD } from './engine/physics.js';   // (CRIT-263: heartSpot, a phase heart's landing off the sea)
// WALL512 (testers 5.12, "falling into the ocean right after exiting the door (stairs issue)": out of the Keysclover tunnel
// onto the fort's stair landing, 1.2 m over the sea). The door carried him on: the walk through the fade went on at full
// speed through the black settle frames after the swap (T.held: up to 12 frames or 1.5 s), its look-ahead for a ledge
// was 8 frames (0.12 m at 144 fps), and the speed he came in with (Classic's fwdSpeed, the velocity the walk set) was
// still his when the screen cleared: with no key held he walked or slid off the landing. Now the walk stops while the
// screen is black, looks 0.6 m ahead (and to either side) at any frame rate, and he stands still when the scene is
// there. `?wall512=old`: as before.
const WALL512 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('wall512') !== 'old'; } catch { return true; } })();
import { prefetchTitleMusic, MOODS } from './engine/music.js';
import { driveMouth, setVoiceMode, MEMVOICE } from './engine/voice.js';
import { Perf, gpuQuality, oldGpuQuality, integratedGpu, startupMark, startupReport } from './engine/perf.js';
import { installDepthTwins } from './engine/depthtwins.js';
import { Bench } from './engine/bench.js';
import { StutterLog, STUTTER_URL } from './engine/stutterlog.js';   // (STUTTER-2212: the stutter recorder, off by default)
import { arm613, save613, PERF613MENU } from './engine/perf613run.js';   // (PERF-RESEARCH-613: `?perf613run` starts the laptop's benchmark run once a game is in play)
import { FitWatch } from './engine/autofit.js';
import { AutoApply } from './engine/autoapply.js';
import { gpuHint297 } from './game/gpuhint297.js';   // (GPUHINT-297: the once-per-GPU note on built-in graphics)
import { RefreshMeter, limitRefreshes, EvenPace, paceBudgetMs } from './engine/pace.js';
import { FarCull, BlobBatch, BoxCull, MW, FOGCULL, setFogCull, CASTER_ONLY } from './engine/drawcull.js';
import { BLOBS, PLANT_VIEW, armClearWarm, armClearWarmed, ACT, FACE_VIEW } from './engine/rig.js';
import { LightPool, poolSize, BATTERY_LAMPS } from './engine/lightpool.js';
import { Q294, MENU_QUALITIES, chipFor } from './engine/quality294.js';   // (QUALITY-294: the Balanced preset; `?quality294=old` without it)
import { presetKey, shownKey } from './engine/low613.js';   // (LOW-613: the menu's Low is the new Low, half way to Balanced; `?low613=old` the old one)
// BENCH-613 (the user, 7.12): the benchmark under Settings → Display → Advanced; `?bench613=old`: only with ?bench / ?dev, as before
const BENCH613 = typeof location === 'undefined' || !/[?&]bench613=old\b/.test(location.search);
// (STUTTER-2212: every load shows the loading picture before the save is applied; `?stutter2212=old` or `old-loadpic`: only
//  a load that builds the save's own areas did, and the title stood still through whatever else the load did)
// (STUTTER-2212: the cast's definitions are read without building the areas they name; `old` or `old-cast`: as before)
const CASTPEEK = !/^(old|.*\bold-cast\b.*)$/.test(typeof location === 'undefined' ? '' : (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || ''));
const LOADPIC = !/^(old|.*\bold-loadpic\b.*)$/.test(typeof location === 'undefined' ? '' : (/[?&]stutter2212=([\w,-]+)/.exec(location.search)?.[1] || ''));
const LOAD613 = typeof location === 'undefined' || !/[?&]perf613load=old\b/.test(location.search);   // (PERF-RESEARCH-613: a loaded save's new areas' programs made before its first frame)
// AUTO-316 (the user, 3.12: "cancel Auto; I want the default to be Balanced"): Graphics has no Auto chip, a new player starts on
// Balanced, and one time everyone still on Auto moves to Balanced (a preset picked by hand stays). `?auto316=old`: Auto as before.
const AUTO316 = typeof location === 'undefined' || !/[?&]auto316=old\b/.test(location.search);
// FREEPLAY-1712 (a player: "an open world after finishing the game, without relying on older saves"): Keep Exploring saves
// at once, so Continue from the title goes straight back to free play after the ending
const FREEPLAY1712 = typeof location === 'undefined' || !/[?&]freeplay1712=old\b/.test(location.search);
// TALKAIR-1712 (the owner: talking to someone in the middle of a jump froze Twinsen in the air for the whole talk): a
// press in the air is kept and acted on as he lands (within a second; out of reach by then, nothing). On the hop-pack as before
const TALKAIR1712 = typeof location === 'undefined' || !/[?&]talkair1712=old\b/.test(location.search);
// (ROOMWARM-1712, the owner 17.12: "entering rooms the people stand oddly, then start what they do": the world is frozen through
//  a door's fade, so the room's people took up their work, seat or round only once the picture was back. Now, behind the
//  black, the people of the new scene get 0.6 s of their life first (their rounds and their bodies), so the room is seen
//  already going on. ?roomwarm1712=old: as before)
const ROOMWARM1712 = typeof location === 'undefined' || !/[?&]roomwarm1712=old\b/.test(location.search);   // (on: the residents-only settle; ?roomwarm1712=old as before)
const PAUSEHUSH = typeof location === 'undefined' || !/[?&]pausehush=old\b/.test(location.search);   // (PAUSE-HUSH: in setState)
import { ShadowCull, cellFor, MIN_PX } from './engine/shadowcull.js';
import { DrawBatch, warmLayers, runFor, LOOK613 } from './engine/drawbatch.js';
import { hourLook } from './engine/lightlamps.js';   // (PERF-RESEARCH-613 §13: the lamps' glass by the hour before a return's batches)
import { bankMasonry } from './engine/bank512.js';
import { TEXARRAY, checkArrays } from './engine/texarray.js';
import { warmShadowPrograms, warmPassPrograms, syncWarm, warmMaterial } from './engine/warmup.js';
import { restPrograms, lateKinds } from './engine/firstdraw2312.js';   // (FIRSTDRAW-2312, row 463: ?firstdraw2312=old)
import { PresetWarm, WARM309 } from './engine/warm309.js';   // (WARM-309: a preset's programs made before it is applied; `?warm309=old` as before)
import { SKY261 } from './engine/sky261.js';
import { Input, BACKDOOR, applyBindings, setKeyScheme, keyFor, keyLabel, REBINDABLE, applyPadBindings, padButtonOf, padDefaultOf, padInfo, padName, PAD_BTN, PAD_REBINDABLE, PAD_KNOWN, PAD1412, padRecord } from './engine/input.js';
import './game/text/controls90.js';
import './game/text/pad1412.js';   // (PAD-1412: the pad's new rows: B interacts, R3 locks on)   // (ORDER-90: connecting a pad, its rebinding, its test strip)
import { CameraRig, TALK266, TALKCUT613 } from './engine/camera.js';
const BUBBLE613_OLD = typeof location !== 'undefined' && /[?&]bubble613=old\b/.test(location.search);
// LOAD-ROOF (FEEDBACK-REGISTRY row 350): a save keeps the floor he stood on (hero.floor), and a load puts him on it, not on
// the highest surface over it (a roof). `?loadroof=old`: x and z only, the highest surface, as before
const LOADROOF_OLD = typeof location !== 'undefined' && /[?&]loadroof=old\b/.test(location.search);
import { lerp, angleDiff, dampAngle } from './engine/math.js';
import { buildWorldSteps, POI, QUAY, rocksOutOfMasonry } from './game/world.js';
import { retile } from './engine/tex1712.js';   // (TEX-1712: the squashed textures; ?tex1712=old: as before)
import { streetDist } from './game/town.js';
import { buildWizardTent } from './game/wizards.js';
import { buildLba1Door } from './game/lba1places.js';
import { buildSewerHatch, HATCH } from './game/sewers.js';
import { preloadLba1Rooms } from './game/lba1room.js';
import { MAZESHUT } from './game/temple161plan.js';   // (NOLENS-2312: the spiked maze closed)
import { preloadIslands } from './game/zislands.js';
import { buildSpaceport } from './game/spaceport.js';
import { buildTownLife } from './game/townlife.js';
import { Resident, Remarks } from './game/walkers.js';
import { TownReact613 } from './game/townreact613.js';   // (MAGIC-1: the town answers what he does; ?magic613a=old)
import { buildCityDressing } from './game/citydress.js';
import { buildCitadelPolish1 } from './game/citadelpolish1.js';   // (CITADEL-POLISH-1: the door plates; ?citadelpolish1=old)
import { buildCitadelContainers, buildRegionContainers, ContainerCues } from './game/containers.js';
import { GOALGLOW, GoalGlow } from './game/goalglow2212.js';
import { buildRegionDress139 } from './game/dress139world.js';
import { buildRegionNature142 } from './game/nature142world.js';
import { Toys613 } from './game/toys613.js';   // (MAGIC-2: the hubs' toys for the magic ball; ?magic613b=old: none)
import { enterArena } from './game/arena.js';
import { Regions, CITADEL_REF, CHAPTER_AREAS } from './game/regions.js';
import { kits613For } from './game/props613.js';   // (PROPS-613: the Blender kits, fetched with their areas)
import { travelRegion } from './game/travel.js';
import { SHAFT_TOP } from './game/island.js';
import { ZEELICH } from './game/zeelich.js';
import { updateKitLod, enableBatching, LOD_BATCHES, KIT_LOD } from './game/kit.js';
import { ShadowCache } from './engine/shadowcache.js';
import { Power } from './engine/power.js';
import { Hero, NPC, MagicBall, Bolts, Pickups, Particles, BEHAVIOURS, HERO_LOOK, PICK_TYPES, frontReach } from './game/actors.js';
import { gemsTick } from './game/gems1812.js';
import { Targeting, CombatDirector, WEAPONS, SWAP_HOLD } from './game/combat.js';
import { Weapons, freshArms } from './game/weapons.js';
import { settle as settleItems } from './game/items2312.js';
import './game/text/items2312.js';
import { Wind } from './game/spells613.js';   // (SPELLS-613: the wind gust)
import { Gadgets } from './game/gadgets.js';
import { createEnemy, Drone } from './game/enemies.js';
import { koGone } from './game/death.js';
import { tick as tickMarks, warmMark } from './game/noticemark.js';   // (BEHAVIOUR-MODES: the enemies' "?" / "!")
import { BehaviourMenu } from './game/behmenu.js';
import { HUD } from './game/hud.js';
import { UI613B } from './game/ui613.js';   // (UI-613 part 2: the HUD row's line on touch)
import { padGlyph, ctrlHtml, Glyphs } from './game/padglyph.js';   // (CONTROLS-157: the pad's buttons as glyphs)
import './game/text/controls157.js';
import { Inventory } from './game/inventory.js';
import { Tutorial } from './game/tutorial.js';   // (OPENING-TUT: the control tips)
import { HUD2412, QuickBar, hudSettings } from './game/quickbar2412.js';   // (HUD-2412: the play HUD on from the start, the six places for spells and items; ?hud2412=old)
import { Setup248, SETUP248_FIRST } from './game/setup248.js';   // (SETUP-248: the Quick Setup screen; ?setup248=old the game before it)
import { MENU296, buildSettings296, quickSetup296, migrateSettings, syncAutoFlags, camReturnRow, AUTO_OF, DEVICE_PAIR, qualityAutoLine } from './game/menu296.js';   // (MENU-296: one Settings page; ?menu296=old the game before it)
import { FoundObject } from './game/found.js';
import { stage as itemStage } from './game/itemlook.js';
import { warmHud, wholeHud } from './game/hudwarm.js';   // (FIGHTLABEL-2312: the weapon's label painted once while the game loads)
import { warmStage } from './engine/stagewarm.js';   // (STUTTER-2212: the item viewer made ready while the game loads)
import { Story, ORDER, OLD_ORDER, EXP_KEYS, chapterNumber } from './game/story/index.js';
import { BIG, bigNumber, partTitle, partOf } from './game/bigchapters2412.js';
import { LOADLIMIT, MOST_MS, untilQuiet, watchStart, sayFrom } from './game/loadlimit2312.js';   // (LOADLIMIT-2312, row 462: a limit on every loading picture; ?loadlimit=old)
import { CONTPEOPLE, FRAMES as CONT_FRAMES, lateModels, latePeople, paintSeen, PicKeys } from './game/contpeople2312.js';   // (CONTPEOPLE-2312: Continue on Principal Island: its people under the picture; no key under it)
import { castReady, readyCast } from './game/story/ballastra.js';   // (EXP-2: the Ballastra cast's models, on demand)
import { MAGIC_STEPS } from './game/story/magic.js';
import { QUICK, covers } from './game/contquick2412.js';   // (CONTQUICK-2412: nothing moved or drawn behind a load's picture; ?contquick2412=old)
import { LateLine } from './game/latepeople2412.js';   // (CONTQUICK-2412: people whose models come late, a few a frame)
import { Title2412 } from './game/title2412.js';   // (TITLE-2412: the title as the star map)
import { CRYSTAL_WORLD, CRYSTAL_TOTAL, crystalsIn } from './game/crystals.js';
import { t, setLang, getLang, hintLine, spoken } from './game/i18n.js';
import { metaFor } from './game/text/voicemeta.js';   // (FACE-1: a line's intention, as its voice has it)
import { intentOf } from './engine/voiceplan.js';
import { roomName } from './game/mapdraw.js';
import { BUILT } from './build-stamp.js';
import { heartTune, pickBonus, killHeart, regenStep } from './game/hearts243.js';   // (HEARTS-243: hearts per difficulty; ?hearts243=old)
import { spawnFlask313 } from './game/flask313.js';   // (FLASK-313: one heart on the way to Zeelich's depot; ?flask313=old)
import { SceneSave } from './game/scene323.js';   // (GEN-323: a save never holds half a scene; ?gen323=old)
import { FACEVIEW612 } from './game/sweep612.js';   // (SUITE-SWEEP-612: FACE-ACT's far faces weighed by the lens; ?faceview612=old)
import { CONT613C, loadFacing } from './game/px613c.js';   // (PX-613C #9: a load turns him to the heading the chase camera opens on; ?cont613c=old)
import { installCursor613, CURSOR613 } from './engine/cursor613.js';   // (CURSOR-613: the pointer hides when idle, a gold arrow when shown; ?cursor613=old)
import { endOfBuild } from './engine/shapestore2312.js';   // (SHAPESTORE-2312: let go once their area is built; ?shapestore=old)

const SAVE_KEY = 'lba3_save_v1'; // (storage key kept stable; the format version lives inside the save)
const SAVE_VERSION = 6;
// SAVE-SLOTS: the autosave keeps SAVE_KEY (slot 0: an old single save shows as the Autosave); six manual slots of
// their own. Every save is the same snapshot() plus `at` (when, ms since 1970), `played` (seconds of play, when the
// game has counted them from a new game) and, in a manual slot, `thumb`: a small JPEG of the picture as the pause
// menu opened (at most THUMB_MAX characters; none when the main thread's part of taking it went over THUMB_MS).
export const SLOT_COUNT = 6;
export const slotKey = (n) => (n ? 'lba3_slot_' + n : SAVE_KEY);
const THUMB_W = 160, THUMB_H = 90, THUMB_MAX = 15000, THUMB_MS = 50;
// (the slot picture's encoder, run as a worker from this text: the read-back of the frame waits for the GPU there,
//  not on the main thread; a lower quality when the picture would be over the limit)
const THUMB_WORKER = `onmessage = async (e) => {
  const { bmp, max, token } = e.data;
  try {
    const c = new OffscreenCanvas(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, 0, 0); bmp.close();
    let url = null;
    for (const quality of [0.6, 0.35]) { const b = await c.convertToBlob({ type: 'image/jpeg', quality }); url = new FileReaderSync().readAsDataURL(b); if (url.length <= max) break; }
    postMessage({ url, token });
  } catch (err) { postMessage({ url: null, token }); }
};`;
const SLOT_SCREENS = new Set(['savegame', 'loadgame', 'slotconfirm', 'expslot']);
// the screens opened from another one: Back (Esc, a pad's B) returns to it (UI-PASS)
const CHILD_SCREENS = new Set(['settings', 'controls', 'confirmnew', 'credits', ...SLOT_SCREENS]);
// the states that count as play time (not the title, the pause menus, game over or the ending screen)
const PLAYED = new Set(['play', 'dialog', 'shop', 'inventory', 'map', 'cutscene', 'cinematic', 'cinematicEnd', 'found']);
// an enemy in one of these states, near him, is a fight in progress: no manual save then
const FIGHT = new Set(['chase', 'windup', 'lunge', 'recover', 'alerted', 'stunned', 'hurt', 'strike', 'stagger', 'slam', 'bash', 'aim', 'warn', 'slidewind', 'slide', 'skid']);
export const VERSION = '0.51.0'; // (the desktop build's version: desktop/package.json)
const TALK_ABOVE = 1.8;   // no Talk prompt for someone more than this far below Twinsen (he is on a roof or a ledge)
// INTERACT-PICK (P115): the objective's own thing in reach and roughly faced (within ~75° of his facing, GOAL_FACE) takes
// the interact key before people and other things; a thing counts as the goal's when it lies within GOAL_R m of one of
// the objective's stars (a person: on the star, GOAL_R_NPC)
const GOAL_FACE = 0.25, GOAL_R = 1.0, GOAL_R_NPC = 0.4;
// FACE-PICK (findInteractable's facingPick): a thing he faces within 60°, a person within ~39°, counts as faced
const FACE_THING = 0.5, FACE_NPC = 0.78, LINE_ALONG = 0.2, GOAL_KEEP = 0.85;
// P172: the states the pause menu opens from (and returns to); a door's fade queues it (Game.pause)
const PAUSE_FROM = new Set(['play', 'dialog', 'cutscene']);
const FS_ESC_MS = 400;   // (MENU-BTN: an Esc this soon after leaving fullscreen opened the menu does not close it)
// P162: a thing he faces within ~70° (REACH_FACE) answers up to REACH_MORE m past its reach (findInteractable's consider);
// a container (giverInReach) the same, faced
const REACH_FACE = 0.34, REACH_MORE = 0.5;
// REACH-274 (P162 again, PLAN-NEXT stage 6: "still needs an exact stance and angle"): where those rules offer nothing at
// all — no thing, no person, no container — a thing he faces within ~80° (REACH_FACE_274) answers up to REACH_MORE_274 m
// past its own reach, a container the same. Only then: wherever something answered before, the same thing answers now
// (no new pick beside a person or another thing). ?reach274=old: as before.
const REACH_FACE_274 = 0.17, REACH_MORE_274 = 0.9;
// CTL613 (a tester, 6.12: "the controls screen with the gamepad is too cluttered", then "it's too much of a list"): the
// pad's page showed each button three times (the test strip's two rows of chips, the drawing's labels, the list) under
// three lines of instructions. Now the controller's drawing is the page, large, each button's action beside it, and a
// button held lights its action there. The list (the four behaviours as one row) opens only from Change Buttons, for
// rebinding; Done closes it. ?ctl613=old: as before
const CTL613 = typeof location === 'undefined' || !/[?&]ctl613=old\b/.test(location.search);
// CH17-COUNTER: a person he is pressed against and looks at keeps the Talk prompt from the next one behind them
// (decidePick). ?ch17counter=old: as before, the one behind answered
const CH17COUNTER = typeof location === 'undefined' || !/[?&]ch17counter=old\b/.test(location.search);
const REACH274 = typeof location === 'undefined' || !/[?&]reach274=old\b/.test(location.search);
// SIGNREAD-1412 (a tester, 15.12: "I seem to catch every sign readable without intention"): a sign, a notice board, a
// note or a locked door (READ_KIND / READ_LABEL) is read only by the interact key (E, the pad's B) while he faces it: not
// by Normal's Space, which hopped and read whatever was in reach, and not from his side (60°, FACE_THING; the wider
// reach of P162 / REACH-274 stays, faced). Close up (READ_NEAR m) any angle. ?signread=old: as before
const SIGNREAD = typeof location === 'undefined' || !/[?&]signread=old\b/.test(location.search);
const READ_LABEL = new Set(['p_read', 'p_hs_read']), READ_NEAR = 0.6;
const READ_KIND = new Set(['sign', 'locked', 'shut', 'ihshut', 'zhshut', 'cs_shed', 'ct_kiosk', 'hs_plaque', 'hs_cell', 'w5c_door', 'w7m_backshut', 'bl_sign613']);
// (a door that is a refusal only while it shows this prompt: unlocked or powered, the same kind does something else)
const READ_WHEN = { hq_gate: 'p_door', swgdoor: 'p_door', hs_door: 'p_look', c6heat: 'p_look' };
const isRead = (o) => !!o && o.kind !== 'npc' && (READ_KIND.has(o.kind) || READ_LABEL.has(o.label) || READ_WHEN[o.kind] === o.label);
// the states whose shot frames Twinsen on purpose: no see-through silhouette (setState)
const SIL_OFF = new Set(['dialog', 'cutscene', 'shop']);
// AIM-PLATE (aimPlate): on a throw plate = within PLATE_R m of its middle, facing its line within PLATE_A rad
const PLATE_R = 0.6, PLATE_A = 0.03;
// (GOAL-DRESS, LBA3-RUN progression: the rooms' and homes' own looks, signs, boards and pets describe a place and are
//  never an objective's thing. A look measured at a piece the objective's star stands on — the research post's desk in
//  chapter 4: the room's Look at the desk's middle, the desk's Search at the place before it, 1.25 m off the star — was
//  taken for the goal and kept the key from the desk: the notebook could not be taken. They keep the plain ranking)
const NOT_GOAL = new Set(['ihlook', 'ihfar', 'zhlook', 'hl_look', 'lhome', 'wlook', 'sign', 'termBoard', 'pet']);
// Bring an older save up to the current format. Returns null when the data can't be a save.
// v1 → v2: lists that early saves could lack are filled in; v2 → v3: the chapter's key is stored; v3 → v4: the hero
// carries his weapons and gadgets (hero.arms, weapons.js; an older save carries none); v4 → v5: the final chapter is two
// (The Shell, The Core): a save in the core's part of the old one goes to The Core, and the stored position follows ORDER;
// v5 → v6: the expanded campaign (EXP-PLAN §6, below). On every load: a chapter key this build doesn't know (a save from
// a later or another branch's build) falls back to the last chapter before it that this build has, and says so.
export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object' || !raw.hero || typeof raw.hero !== 'object') return null;
  const s = JSON.parse(JSON.stringify(raw));
  let v = s.v || 1;
  if (v < 2) {
    s.flags = s.flags && typeof s.flags === 'object' ? s.flags : {};
    for (const k of ['killed', 'collected', 'searched', 'crates']) if (!Array.isArray(s[k])) s[k] = [];
    v = 2;
  }
  if (v < 3) {
    // v2 → v3: the chapter is stored by key, so chapters can be inserted later without moving saves
    if (!s.flags.chapterKey) s.flags.chapterKey = OLD_ORDER[Math.min(s.flags.chapter || 0, OLD_ORDER.length - 1)];
    v = 3;
  }
  if (v < 4) {
    s.hero.arms = freshArms(s.hero.arms);
    v = 4;
  }
  if (v < 5) {
    // v4 → v5: chapter 11 was 'The Shell' to the end. The core's scenes (Vesk's talk, the guardian, the pylons, the coil)
    // are now chapter 12, 'The Core'; a save in the core room or with the fight begun goes there, the rest stay in The Shell.
    // (flags.chapter, the position, is redone: 'home' moved one place on; the key is what a load reads.)
    const f = s.flags && typeof s.flags === 'object' ? s.flags : (s.flags = {});
    if (f.chapterKey === 'shell' && (s.room === 'c3core' || f.c3_fight || f.c3_overload || f.c3_turned)) f.chapterKey = 'core';
    const i = ORDER.indexOf(f.chapterKey);
    if (i >= 0) f.chapter = i;
    v = 5;
  }
  if (v < 6) {
    // v5 → v6 (EXP-PLAN §6): four chapters come between the council and the network (story/index.js EXP_KEYS).
    // A save still before them (well … council) plays the expanded campaign (exp) and reaches them after the vote.
    // A save in the network, the shell, the core or the epilogue (a finished game too) goes on exactly as the base
    // game (exp_base): the new chapters are never set after what it has already played. (Load Game offers such a save
    // a fresh start of the expanded campaign at chapter 10 in another slot: expandedStart.) The position is redone.
    const f = s.flags && typeof s.flags === 'object' ? s.flags : (s.flags = {});
    const at = ORDER.indexOf(f.chapterKey), cut = ORDER.indexOf(EXP_KEYS[0]);
    if (at >= cut) { f.exp_base = 1; delete f.exp; }
    else if (at >= 0) { f.exp = 1; delete f.exp_base; }
    if (at >= 0) f.chapter = at;
    v = 6;
  }
  // SHAFT-CITADEL (not a format change, so no version step; idempotent): the shaft through Twinsun's shell starts at
  // Citadel's station now, not on Zeelich's drill platform, and the underground's lift comes up there. A save made on
  // the platform during The Shell or The Core (he had come up the old lift) comes out beside the station's bore instead.
  {
    const f = s.flags && typeof s.flags === 'object' ? s.flags : null;
    const lx = (s.hero.x ?? 0) - ZEELICH.x, lz = (s.hero.z ?? 0) - ZEELICH.z;
    if (f && (f.chapterKey === 'shell' || f.chapterKey === 'core') && s.room === 'zeelich' && lx > 33 && lx < 62 && Math.abs(lz) < 13) {
      s.room = null; s.hero.x = SHAFT_TOP.x + 1.4; s.hero.z = SHAFT_TOP.z + 4.3;
    }
  }
  // DECLUTTER (3.11.2026; not a format change, idempotent): a save standing in a place cut from the build goes to its
  // region's spawn (applySave reads s.respawn): the CX islet and Tralu Rock → Zeelich, Bù's dark halls → the maze,
  // Otringal's bar office → the bar; on the Hamalayi's cut LBA1 gantry or camp → the Hamalayi's landing.
  {
    const to = REMOVED_ROOMS[s.room];
    if (to) { s.room = to; s.respawn = true; }
    const hx = (s.hero.x ?? 0) - 4300, hz = s.hero.z ?? 0;
    if (s.room === 'hamalayi' && (Math.hypot(hx - 50, hz - 62) < 18 || Math.hypot(hx + 47, hz - 64) < 8)) s.respawn = true;
  }
  // CITADEL-ORIG-2 (not a format change, idempotent): the plank pier west of the quay is LBA2's stone L now, its arm
  // as long as the old pier's first 7 m; a save standing further out on the old pier (now open water, the leg turned
  // south) comes back to the pier's elbow
  if (!s.room && (s.hero.x ?? 0) < -127.2 && (s.hero.x ?? 0) > -137.5 && Math.abs((s.hero.z ?? 0) - 43) < 2.2) { s.hero.x = -125.5; s.hero.z = 43.0; }
  // a key this build doesn't have: the last one before it in the order the save was written with (s.order, from
  // format 6) that this build knows; without that order, the stored position, as far as this build's order goes
  const f = s.flags;
  if (f && typeof f === 'object' && f.chapterKey != null && !ORDER.includes(f.chapterKey)) {
    const theirs = Array.isArray(s.order) ? s.order : null, k0 = f.chapterKey;
    let key = null;
    if (theirs && theirs.includes(k0)) for (let i = theirs.indexOf(k0) - 1; i >= 0 && !key; i--) if (ORDER.includes(theirs[i])) key = theirs[i];
    if (!key) key = ORDER[Math.max(0, Math.min((f.chapter | 0) - 1, ORDER.length - 1))];
    console.warn(`save: chapter '${k0}' is not in this build; continuing from '${key}'`);
    f.chapterKey = key; f.chapter = ORDER.indexOf(key);
  }
  s.v = Math.max(v, s.v || 0);
  return s;
}
// EXP-PLAN §6 step 3: the expanded campaign from chapter 10 for a save that goes on as the base game (exp_base). A new
// save made from it (never written over it): every flag up to the council kept; the network's, the shell's, the core's,
// the epilogue's and the underground's (c10_, c3_, ep_, ur_; and the new chapters' own families, which it can't have)
// gone, with the rewards they still owed; the hop-pack and the pulse tool taken back; the enemies of those chapters
// back on their feet; chapter 'throttle' in the expanded campaign, in the council chamber, the magic level the story
// has given by the end of chapter 9; health, kashes and the other weapons and gadgets kept. Returns null when `raw`
// isn't a save on exp_base.
const EXP_START_DROP = /^(c10_|nw_|c3_|sh_|co_|ep_|dp_|ur_|og_|og2_|th_|sv_|bl_|bh_|wk_|nwb_|vm_\d|a_jetHint$)/;   // (a_jetHint: the hop-pack's first-wear mark, arsenal.js; nw_, sh_, co_: the network's, the shell's and the last act's threads, CAMPAIGN-8/9; dp_: the epilogue's way down, UNDER-BAR)
const EXP_START_REVIVE = /^(ndrone\d+|nclone|nguard|nsentry|ncrawler|nmite\d+|c3drone|c3mite\d+|guardian)$/;
export const EXP_START_KEY = EXP_KEYS[0];
export const COUNCIL_SPOT = { x: 4844, z: 4.5 };   // (the council chamber's spawn by its door: upper.js buildCouncil)
export function expandedStart(raw) {
  const src = migrateSave(raw);
  if (!src || !src.flags?.exp_base) return null;
  const s = JSON.parse(JSON.stringify(src));
  const f = s.flags;
  for (const k of Object.keys(f)) if (EXP_START_DROP.test(k)) delete f[k];
  delete f.exp_base; f.exp = 1;
  f.chapterKey = EXP_START_KEY; f.chapter = ORDER.indexOf(EXP_START_KEY);
  // the magic: the level of the steps in chapters before this one (MAGIC_STEPS); a later step's mark goes
  const at = ORDER.indexOf(EXP_START_KEY);
  let lv = 1;
  for (const st of MAGIC_STEPS) { const i = ORDER.indexOf(st.chapter); if (i >= 0 && i < at) lv = Math.max(lv, st.level); else delete f['ml_' + st.level]; }
  const h = s.hero;
  h.magicLevel = lv; h.mp = Math.max(0, Math.min(Number.isFinite(h.mp) ? h.mp : 0, 6 + lv * 2));   // (Hero.mpMax)
  h.hasPulse = false;
  h.arms = freshArms({ ...h.arms, jetpack: false, jetpackOn: false });
  if (h.weapon === 'pulse' || h.weapon === 'jetpack') h.weapon = 'ball';
  if (h.prevWeapon === 'pulse' || h.prevWeapon === 'jetpack') h.prevWeapon = 'fists';
  s.room = 'council'; h.x = COUNCIL_SPOT.x; h.z = COUNCIL_SPOT.z;
  s.killed = (s.killed || []).filter((id) => !EXP_START_REVIVE.test(id));
  s.loot = (Array.isArray(s.loot) ? s.loot : []).filter((L) => !/^(c10|c3|ep)-/.test(L?.k || ''));   // (those chapters' bonuses come again with them)
  delete s.thumb; delete s.at;
  s.v = SAVE_VERSION; s.order = ORDER;
  return s;
}
const DOOR_STEP = 1.0;   // m (Game.doorStep)
// DOOR-CLEAR (original-mechanics, wave 3): out of a door he lands DOOR_CLEAR m beyond the rim of every door trigger of
// the scene (Citadel or an outdoor region), so standing still never takes him back through the door he came by. Into a
// room only a landing inside one of its exits is moved (DOOR_CLEAR_IN): the rooms' own spots, 0.15–0.25 m from the exit
// with the walk-in carrying him on, stay as their builders set them (moved, the residents' rounds round him changed)
// (Game.clearOfDoors)
const DOOR_CLEAR = 0.45, DOOR_CLEAR_IN = 0.05;   // m
export const REMOVED_ROOMS = { isle_cxislet: 'zeelich', isle_tralu: 'zeelich', buhalls: MAZESHUT ? 'bu_old' : 'bumaze', ...(MAZESHUT ? { bumaze: 'bu_old' } : {}), otroffice: 'otrbar' };
// music per interior (mood names, see src/engine/music.js MOODS); outdoors it follows the area (see updatePlay)
// (asylum: the user, 6.11, "the asylum should have a different tune, no?": LBA1's asylum was Twinsen's prison and had its
//  own tense music; ours plays the project's quiet facility piece — Vesk's guarded store below the hostel — not the town's)
// (ORDER 19: the asylum's own piece, 'asylum' (tools/music/tracks/asylum.py; until it is rendered, MOODS stands in with
//  the stealth mix): the front door is on the fort's terrace, where the full facility mix plays, so the stealth mix
//  alone sounded like the same tune going on. The house cellar is the house's: Home, not the town's playlist.)
const ROOM_MUSIC = { house: 'home', cellar: 'home', well: 'well', office: 'office', projoffice: 'stealth', control: 'station', workshop: 'workshop', lighttop: 'home', asylum: 'asylum' };
// footsteps and background hum per interior (rooms can also set .surface / .sounds themselves)
const ROOM_SURFACE = { obsv: 'stone', upper: 'stone', council: 'stone', archive: 'metal', valves: 'metal', hamalayi: 'grass', desert: 'dirt', condA: 'metal', condB: 'stone', butemple: 'stone', wtent: 'stone', school: 'stone', asylum: 'stone', bumaze: 'stone', house: 'wood', office: 'wood', projoffice: 'wood', workshop: 'wood', lighttop: 'wood', control: 'metal', well: 'stone', zeelich: 'stone', c3shaft: 'metal', c3deep: 'metal', c3core: 'metal', c3gallery: 'stone', c3sendell: 'stone' };
// ACTION-SOUND-2: the rummage a container makes, by its kind (containers.js) or, for the older givers, by its id
const RUMMAGE = { bin: 'rummageBin', barrel: 'rummageBarrel', crate: 'rummageCrate', trunk: 'rummageCrate', wood: 'rummageCrate', cases: 'rummageCase', suitcases: 'rummageCase', trolley: 'rummageCase' };
function rummageOf(gv) {
  const k = gv.kind && gv.kind !== 'piece' ? gv.kind : /barrel/.test(gv.id) ? 'barrel' : /bin/.test(gv.id) ? 'bin' : /crate|chest|box|trunk/.test(gv.id) ? 'crate' : /case|bag/.test(gv.id) ? 'cases' : null;
  return RUMMAGE[k] || 'rummage';
}
const ROOM_HUM = { valves: 'water', condA: 'machine', condB: 'machine', control: 'machine', c3shaft: 'machine', c3deep: 'machine', c3core: 'machine', well: 'water' };
const SET_KEY = 'sunshard_settings_v1';
const BOOT_KEY = 'lba3_boot';
const BOOT_SLOT_KEY = 'lba3_boot_slot';   // (P213: the slot Load Game picked in the pause menu, read once after the reload)
const RETRY_KEY = 'lba3_retry';   // (sessionStorage: the Continue after a reload was a Retry from Game Over)
// CTX-512 (a tester's itch.io report, 5.12: "playing a while, entering the pump room the game crashed with 'Error creating
// WebGL context'; a refresh fixed it"). That line is the start's failure screen (startupFailed's diagnostics): a lost
// context (P264, Game.wireUI) reloaded the page 500 ms later, before the browser would give the page a new context, and
// the new page's renderer could not start. Now (on by default): the reload after a lost context waits, the world held
// still under the black, until a context can be had (CTX_WAIT ms at most); a start whose renderer gets no context waits
// for one the same way (CTX_BOOT_WAIT ms) before the failure screen; a tab that lost its context CTX_LOOP times within
// CTX_LOOP_MS stops reloading by itself (the failure screen, Retry). The save is kept throughout. `?ctx512=old`: as before.
const CTX512 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('ctx512') !== 'old'; } catch { return true; } })();
const CTXSAVE = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('ctxsave') !== 'old'; } catch { return true; } })();   // (CTXSAVE-2312: ?ctxsave=old)
const CTX_KEY = 'lba3_ctx512';   // (sessionStorage: the times of this tab's reloads after a lost context)
const CTX_WAIT = 10000, CTX_BOOT_WAIT = 30000, CTX_STEP = 1000, CTX_LOOP = 3, CTX_LOOP_MS = 180000;
// can this page get a WebGL context now? (a throwaway canvas; its context released at once, so the check never holds one)
function glAvailable() {
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const ok = !gl.isContextLost();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch { return false; }
}
// true once a context can be had (checked every CTX_STEP ms, or when `early` resolves), false after `ms`
function waitForGL(ms, early = null) {
  return new Promise((done) => {
    const t0 = performance.now(); let over = false;
    const end = (v) => { if (!over) { over = true; done(v); } };
    early?.then(() => end(true));
    const step = () => { if (over) return; if (glAvailable()) return end(true); if (performance.now() - t0 >= ms) return end(false); setTimeout(step, CTX_STEP); };
    setTimeout(step, CTX_STEP);
  });
}
const $ = (s) => document.querySelector(s);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
  // a write that says how it went: 'ok', 'quota' (the storage is full; the old value is kept) or 'fail'
  put(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return 'ok'; }
    catch (e) { return e?.name === 'QuotaExceededError' || e?.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e?.code === 22 || e?.code === 1014 ? 'quota' : 'fail'; }
  },
};
// what a slot holds, for the menus: null when empty; `s` is the save brought to the current format (null: unreadable)
function slotInfo(n) {
  const raw = store.get(slotKey(n));
  if (!raw) return null;
  let s = null; try { s = migrateSave(raw); } catch { s = null; }
  return { n, raw, s, at: Number.isFinite(raw.at) ? raw.at : 0 };
}
const REGION_KEY = { desert: 'map_desert', hamalayi: 'map_hamalayi', zeelich: 'isle_zeelich', p68: 'map_p68' };   // (ISLENAME-2312: p68)
// the name of where a save stands: Citadel outdoors, an outdoor region, an island, or the room he is in
function placeName(room) {
  if (!room) return t('map_citadel');
  if (REGION_KEY[room]) return t(REGION_KEY[room]);
  const isle = String(room).startsWith('isle_') ? room : 'isle_' + room, s = t(isle);   // (ISLENAME-2312, row 486: it said "Isle_otringal")
  return s !== isle ? s : roomName(room);
}
const playedText = (sec) => { const m = Math.max(1, Math.floor(sec / 60)), h = Math.floor(m / 60); return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };

// what counts as having enough kashes when a giver chooses (LBA2: NecessaryChapterMoney)
const MONEY_NEED = 20;

// (no magic levels for sale: as in LBA2, only the story raises the level, src/game/story/magic.js)
const SHOP = [
  { id: 'potion', key: 'shop_potion', price: 6 },
  { id: 'flask', key: 'shop_flask', price: 5 },
  { id: 'clover', key: 'shop_clover', price: 22 },
];

// a pad row's name (the drawing, the test strip, the line after a change): R3's row is the switch (old) or lock-on and
// the switch (PAD-1412)
// PAD-1412: the pad's record this layout reads: the new layout's own (padKeys1412) once it has one, else the saved one
// (an old layout's record, translated: input.js padRecord)
const padRecOf = (s) => (PAD1412 && s.padKeys1412 ? s.padKeys1412 : s.padKeys || {});
const padActName = (a) => (a === 'r3' ? (PAD1412 ? 'kb_lockon1412' : 'kb_tswitch') : 'kb_' + a);
const R3_AGAIN = 0.35;   // s (PAD-1412, Lock-on: Hold): R3 pressed again this soon after letting go: the next target
const R3_LETGO = 0.5;    // s (PAD-1412, Lock-on: Toggle): R3 held this long after a switch lets go of the lock
// CONTROLS-157 (P157): each device's own camera tuning and the pad's button names (Settings → Controls → Advanced).
// The defaults are the game's rates before: sensitivity 1, nothing inverted, the sticks' dead zone 0.18.
const CAM_TUNE_DEFAULTS = { kbCamSens: 1, kbInvert: 'off', padCamSens: 1, padInvert: 'off', padDead: 0.18, padGlyphs: 'auto', padRumble: 'on', camReturn: 'on' };   // (ORDER-90: padRumble; on by default since the user's 30.11, rumbleV below)
const INVERTS = ['off', 'y', 'x', 'xy'];
function checkCamTune(s) {
  const num = (k, lo, hi) => { const v = +s[k]; s[k] = Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v * 100) / 100)) : CAM_TUNE_DEFAULTS[k]; };
  num('kbCamSens', 0.25, 2); num('padCamSens', 0.25, 2); num('padDead', 0.05, 0.4);
  for (const k of ['kbInvert', 'padInvert']) if (!INVERTS.includes(s[k])) s[k] = 'off';
  if (!['auto', 'xbox', 'ps'].includes(s.padGlyphs)) s.padGlyphs = 'auto';
  if (!['off', 'on'].includes(s.padRumble)) s.padRumble = 'on';
  if (!['off', 'on'].includes(s.camReturn)) s.camReturn = 'on';   // (PADCAM-2312: Free comes round behind him by itself, on a pad)
  // (ORDER-90: the pad's rebound buttons { action: button 0..11 }; anything else is dropped)
  const pk = s.padKeys && typeof s.padKeys === 'object' && !Array.isArray(s.padKeys) ? s.padKeys : {};
  // (PAD-1412: the names of both layouts are kept — a save made in one still loads in the other; each reads its own)
  const ok = (o) => Object.fromEntries(Object.entries(o).filter(([a, i]) => PAD_KNOWN.includes(a) && Number.isInteger(i) && i >= 0 && i < PAD_BTN.length));
  s.padKeys = ok(pk);
  // (PAD-1412: the new layout's own record, once a button is rebound in it; the old layout reads padKeys only, untouched)
  if (s.padKeys1412 != null) s.padKeys1412 = s.padKeys1412 && typeof s.padKeys1412 === 'object' && !Array.isArray(s.padKeys1412) ? ok(s.padKeys1412) : {};
}

const READVIEW = typeof location === 'undefined' || !/[?&]readview=old\b/.test(location.search);   // (READVIEW-2312: camRig.talk)
class Game {
  constructor() {
    // (SETUP-248: a profile with no stored settings yet sees the Quick Setup on its first New Game; read before anything is stored)
    const freshSettings = !store.get(SET_KEY);
    this.settings = { lang: 'en', controls: 'classic', camera: 'follow', autoControls: 'on', camDist: 'far', hud: 'lba', visual: '2026', quality: 'high', res: 'auto', fps: 'auto', aa: 'msaa', music: 0.55, sfx: 0.8, voice: 0.8, voiceMode: 'real', textSpeed: 'normal', autoTalk: (typeof navigator !== 'undefined' && navigator.webdriver) ? 'off' : 'on', textSize: 'normal', shake: 'on', weather: 'on', difficulty: 'normal', aimAssist: 'normal', lockMode: 'toggle', minimap: 'north', tips: 'on', ...CAM_TUNE_DEFAULTS, ...store.get(SET_KEY) };
    if (freshSettings && SETUP248_FIRST) this.settings.setupDue = 1;   // (not when the test harness asks: window.__setup248 = 'skip')
    checkCamTune(this.settings);   // (CONTROLS-157: each device's camera tuning, the pad's button names)
    if (!['lba', 'follow', 'free'].includes(this.settings.camera)) this.settings.camera = 'lba';
    // (the user, 4.11: the camera's default distance is Medium; a stored Far from before this default moves once)
    if (!this.settings.camDistV2) { if (this.settings.camDist === 'far') this.settings.camDist = 'medium'; this.settings.camDistV2 = 1; store.set(SET_KEY, this.settings); }
    // (the user, 22.11: "I want Far as the default" — the default is Far now; a stored Medium, which was the default, moves once)
    if (!this.settings.camDistV3) { if (this.settings.camDist === 'medium') this.settings.camDist = 'far'; this.settings.camDistV3 = 1; store.set(SET_KEY, this.settings); }
    if (!['near', 'medium', 'far'].includes(this.settings.camDist)) this.settings.camDist = 'far';
    if (hudSettings(this.settings)) store.set(SET_KEY, this.settings);   // (HUD-2412: the new HUD's one-time move, and back with ?hud2412=old)
    // (QUALITY-294: `?quality294=old` runs a saved Balanced as High; storage keeps Balanced unless another preset is picked
    //  meanwhile: settingsToStore. Before the early warm-up below, which reads the preset)
    if (!Q294 && this.settings.quality === 'balanced') { this.settings.quality = 'high'; this.q294Kept = true; }
    // settings v2: Classic (LBA2's own keys and tank controls) becomes the default, also for settings saved before
    // (R1-MIGRATE: an update keeps the player's choices; only a missing or unknown scheme falls back to Classic,
    //  and only key bindings that aren't valid key codes are dropped)
    if (!(this.settings.v >= 2)) {
      if (!['classic', 'modern'].includes(this.settings.controls)) this.settings.controls = 'classic';
      const k = this.settings.keys;
      this.settings.keys = k && typeof k === 'object' ? Object.fromEntries(Object.entries(k).filter(([, c]) => typeof c === 'string' && c)) : {};
      this.settings.v = 2;
    }
    // CONTROLS-BY-DEVICE (the user, 31.10): on by default, also for settings saved before — the controls follow the
    // device in use: a pad gets Modern movement and the Free camera, the keyboard Classic (tank) controls and the
    // Follow camera behind Twinsen, as in the original. Choosing Movement or Camera in Settings turns it off
    if (!['on', 'off'].includes(this.settings.autoControls)) this.settings.autoControls = 'on';
    // MENU-296: Movement and Camera each have an Auto chip; settings saved before (menuV < 1) take both from Controls by
    // Device (on: both Auto; off: the stored Movement and Camera, by hand). The master Volume starts full, the overlay's
    // switch off. Also under ?menu296=old, so a profile moving between the two keeps one meaning (menu296.js)
    migrateSettings(this.settings);
    // Voice Style (Settings → Sound): 'expressive' (VOICE-2, the default) or 'classic' (the voices before P18).
    // (The user, 14.11, after the A/B: Expressive and Classic "the best"; both Words versions "terrible, not pleasant to
    //  the ear at all". Words left the menu; a saved 'words' — the old default or a choice — loads as Expressive.
    //  P161/P163: the Words engine and the live synthesis are gone from the game; both styles play phrase banks only.)
    // P170 (the user, 28.11): 'real', the default from now on: the real English voices (ElevenLabs, assets/voice-el) where
    //  a line is dubbed, the Expressive voice for the rest. Settings saved before (voiceV < 4) with the old default,
    //  Expressive, move to Real; a Classic chosen by hand stays.
    if (!(this.settings.voiceV >= 4) && this.settings.voiceMode === 'expressive') this.settings.voiceMode = 'real';
    // DUB-ALL (the user, 30.11: "remove the Classic voices: keep only English and gibberish, and give the gibberish a
    //  name that fits the LBA world"): two styles, 'real' (English, the default) and 'expressive', shown as Twinsunian
    //  (the internal value kept, so settings saved with it load as they were). A saved 'classic' becomes the real
    //  voices (voiceV 5). The Classic banks' engine code stays in voice.js (it shares the bank loading with Twinsunian,
    //  and the voice lab still auditions it); the game no longer offers it.
    if (this.settings.voiceMode === 'classic') this.settings.voiceMode = 'real';
    if (!['real', 'expressive'].includes(this.settings.voiceMode)) this.settings.voiceMode = 'real';
    this.settings.voiceV = 5;
    // (the user, 30.11: Vibration on by default. The settings are stored whole, so the old default, Off, is in every
    //  settings saved before (rumbleV < 1) whether chosen or not: it moves to On once; a choice made from now on stays)
    if (!(this.settings.rumbleV >= 1) && this.settings.padRumble === 'off') this.settings.padRumble = 'on';
    this.settings.rumbleV = 1;
    // HE-TEXT (the user, 16.11): Settings → Game → Language, English (the default) or Hebrew. A language saved before
    // the choice came back (langV) was never chosen here (the game was English only, whatever was stored): English.
    if (this.settings.langV !== 1 || !['en', 'he'].includes(this.settings.lang)) this.settings.lang = 'en';
    this.settings.langV = 1;
    // (PILOT, the user 27.11: the itch.io pilot build is English only; tools/itch-build.mjs sets window.LBA_EN_ONLY and hides the row)
    if (typeof window !== 'undefined' && window.LBA_EN_ONLY) this.settings.lang = 'en';
    setLang(this.settings.lang);

    // BOOT-FAIL (P73): a renderer that cannot start (no WebGL context) is named as such on the failure screen
    if (FAIL_AT === 'renderer') throw Object.assign(new Error('Error creating WebGL context. (forced by ?failstart=renderer)'), { stage: 'renderer' });
    try { this.renderer = new Renderer($('#game')); } catch (e) { throw Object.assign(e instanceof Error ? e : new Error(String(e)), { stage: 'renderer' }); }
    // (TITLE-LOAD: three asks the driver for the largest anisotropy (a call that waits for the GPU process) on the first
    //  texture that uses it, the loading screen's texture step, by then behind every shader sent early: the step's first
    //  texture waited for all of them (13 s here). Asked now, with nothing queued; three keeps the answer)
    try { this.renderer.renderer.capabilities.getMaxAnisotropy(); } catch { /* (no context: tests) */ }
    // PERF-BATTERY: on battery, the battery profile within the preset (engine/power.js, renderer.js setBattery); known
    // before the first shader is compiled in the desktop app
    this.power = new Power((on) => this.setBattery(on));
    this.renderer.battery = this.power.onBattery === true;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 2500);
    this.loadTimes = {};
    this.preparing = true;
    this.ready = this.boot().catch((e) => { startupFailed(e, e?.stage || 'boot'); throw e; });
  }

  // LAZY-REGIONS: startup builds Citadel (the title's backdrop), Twinsen's house and the well (a new game's opening)
  // and the area the autosave stands in, in steps with a paint between them, so the loading bar moves with a real
  // label (src/game/regions.js; every other area is built the first time it is needed, behind a scene change's black).
  async boot() {
    if (FAIL_AT === 'boot') throw Object.assign(new Error('forced by ?failstart=boot'), { stage: 'boot' });
    // startup cost per step (ms), for profiling: game.loadTimes
    const tm = performance.now(), L = this.loadTimes;
    const timed = (name, fn) => {
      const t0 = performance.now(), n0 = this.scene.children.length, w0 = this.world?.root.children.length ?? 0, r = fn();
      L[name] = (L[name] || 0) + Math.round(performance.now() - t0);
      // (diagnostics: tag what each builder added, for tests/drawcalls.mjs)
      for (const [root, from] of [[this.scene, n0], [this.world?.root, w0]]) if (root) for (let i = from; i < root.children.length; i++) root.children[i].userData.src ??= name;
      return r;
    };
    // the bar: 0.25 → 0.70 across the build, each step animated (on the compositor) over its estimated time at this
    // computer's pace (measured on the steps so far), so it keeps moving while a step blocks the main thread
    const areas = this.bootAreas();
    const bar = new BootBar(0.25, 0.7, BUILD_REF.total + (areas[0] === '*' ? 10000 : areas.length * 300));
    enableBatching(this.renderer.renderer); // (vegetation in one draw call where WEBGL_multi_draw is there: kit.js)
    const still = () => sayFrom(() => loadingStep(t('load_slow', { n: Math.round(performance.now() / 1000) })));   // (LOADLIMIT-2312: kits that keep the start waiting)
    await kits613For('citadel').finally(still());   // (PROPS-613: Citadel's signposts and shop signs, ORDER-135's kit, fetched with Citadel's own build)
    {
      const it = buildWorldSteps(this.scene);
      let r = null;
      L.worldSteps = {};
      for (let i = 0; ; i++) {
        const ref = BUILD_REF.world[i] ?? 150;
        await bar.step('Building Citadel…', ref);
        const t0 = performance.now();
        r = timed('world', () => it.next());
        const ms = Math.round(performance.now() - t0), k = r.done ? 'end' : r.value;
        L.worldSteps[k] = (L.worldSteps[k] || 0) + ms;
        bar.measured(ref, ms);
        if (r.done) break;
      }
      this.world = r.value;
    }
    this.terrain = this.world.terrain;
    this.physics = this.world.physics;
    const S = this.scene, P = this.physics;
    await bar.step('Building Citadel…', BUILD_REF.town);
    {
      const t0 = performance.now();
      timed('spaceport', () => buildSpaceport(this.world.root, P, this.world));
      timed('townlife', () => buildTownLife(this.world.root, P, this.world));
      timed('containers', () => buildCitadelContainers(this.world.root, P, this.world));   // (before the dressing: it keeps clear of them)
      timed('citydress', () => buildCityDressing(this.world.root, P, this.world));
      timed('citadelpolish1', () => buildCitadelPolish1(this.world.root, this.world));
      // (the wizard's tent and the asylum's block-house stand on Citadel; their rooms are built when needed)
      timed('wizards', () => buildWizardTent(S, P, this.world));
      timed('lba1', () => buildLba1Door(S, P));
      timed('sewers', () => buildSewerHatch(S, P, this.world));   // (WA-14, DOORS-LBA2: the lower town's and the terrace's hatches)
      timed('rocks', () => rocksOutOfMasonry(this.world));   // (P121: no cliff rock left standing in the masonry built above)
      timed('bank512', () => bankMasonry(S, { area: 'citadel', batch: this.world.root }));   // (BANK-512: the grid's steep banks in front of a wall face drawn as that wall's masonry: engine/bank512.js)
      // (TEX-1712: Citadel's textured faces at their textures' usual scale both ways, before its first draw: engine/tex1712.js)
      timed('tex1712', () => { for (const c of S.children) if (c === this.world.root || ['wizards', 'lba1', 'sewers'].includes(c.userData.src)) retile(c, 'citadel'); });
      bar.measured(BUILD_REF.town, performance.now() - t0);
    }
    L.citadel = Math.round(performance.now() - tm);
    this.env = new Environment(this.scene, this.terrain);
    LS.attach(this);   // (LIGHTING-SPEC: the sky's sun discs, the light pools' warm-up; off, nothing)
    this.shadowCull = new ShadowCull(this.env.sunDir, this.env.sun, this.scene); // (static shadow batches, view test: engine/shadowcull.js)
    this.shadowCull.shadowsOn = () => this.renderer.renderer.shadowMap.enabled;   // (PERF-CPU: no caster tests without the shadow pass)
    this.shadowCull.defer = () => !!(this.trans?.hold && this.trans.prep);   // (ARRIVAL-STEPS: an area's staged shadow batches wait for their steps behind the black)
    this.syncShadowCells();   // (PERF-HIGH: the cell size for the preset; before any area is built)
    this.renderer.setup(this.scene, this.camera);
    // (WEATHER-1: the rain lines and the motes compiled with the scene, not on the first rain; with the weather off, as before)
    { const ex = [this.env.rain, this.env.motes]; this.renderer.warmExtra = () => (weatherEnabled(this.settings) ? ex : null); }
    warmMark(warmMaterial);   // (the enemies' "?" / "!" sprites: noticemark.js)
    this.renderer.warmSync = () => syncWarm(this.scene);   // (PERF-167 A: materials drawn only later, prepared with the scene: warmup.js)
    this.perf = new Perf(this.renderer.renderer); this.perf.game = this;
    installDepthTwins(this.renderer.renderer);   // (PERF-613: the shadow pass's depth program worked out once per kind of caster)
    // (PERF-BATTERY: the static casters drawn into a cached shadow map only when needed: engine/shadowcache.js)
    this.shadowCache = new ShadowCache(this.renderer.renderer, this.env.sun, () => this.shadowCull.area, () => LOD_BATCHES.map((b) => b.mesh));
    // (PERF-BATTERY-2: still instanced casters join the cache, but not the vegetation tiles that switch detail with distance)
    this.shadowCache.quiet = (o) => { for (const L of [this.world.lodTiles || [], KIT_LOD.tiles]) for (const T of L) if (T.hi === o || T.lo === o) return false; return true; };
    this.renderer.setIntegrated(integratedGpu(this.perf.gpu || ''));   // (AUTO-FIT: the presets' pixel ratio on a high-density screen)
    // AUTO-QUALITY (I-13): Quality is Auto (engine/autoapply.js) for a new player and for everyone whose stored preset
    // was never chosen by hand: the one the game picked from the GPU's name (perf.js gpuQuality; before 0.30 the old
    // rule, oldGpuQuality). A preset picked in Settings (qPicked, from 0.30) — or one that is neither of the automatic
    // picks (chosen before qPicked was recorded) — stays, as chosen by hand.
    {
      const saved = store.get(SET_KEY), gpu = this.perf.gpu || '';
      if (!(saved?.qv >= 2)) {
        const hand = !!saved?.qPicked || (!!saved?.quality && saved.quality !== gpuQuality(gpu) && saved.quality !== oldGpuQuality(gpu));
        this.settings.qualityAuto = !hand; this.settings.qualityChosenByHand = hand;
        if (!saved?.quality) this.settings.quality = gpuQuality(gpu);
        this.settings.qv = 2;
      }
      // (the user, 28.10: "the game detects the machine and sets quality itself, without manual changes": one time,
      // everyone moves to Auto, a hand-picked preset included; a preset picked in Settings from now on stays)
      if (!(this.settings.qv >= 3)) { this.settings.qualityAuto = true; this.settings.qualityChosenByHand = false; this.settings.qv = 3; }
      // (SETTINGS-FEW, the user 30.10: "too many settings, and that can cause problems": Edges, Resolution and the frame-rate
      //  limit left Settings; one time, everyone's go back to the tested values, and they stay there)
      if (!(this.settings.qv >= 4)) { Object.assign(this.settings, { res: 'auto', aa: 'msaa', fps: 'auto' }); this.settings.qv = 4; }
      if (AUTO316 && !(this.settings.qv >= 5)) { if (this.settings.qualityAuto) { this.settings.quality = Q294 ? 'balanced' : 'medium'; this.settings.qualityAuto = false; this.settings.qualityChosenByHand = false; } this.settings.qv = 5; }   // (AUTO-316)
      this.autoQ = new AutoApply(this);
      if (EDGES613 && gpuQuality(this.perf?.gpu || '') === 'low') { this.renderer.igpuEdges = true; this.renderer.applyDerived(); }   // (EDGES-613)
      if (this.settings.qualityAuto) this.settings.quality = this.autoQ.tier();
    }
    // Startup overlap: the Citadel's shaders are sent to the driver now, with the final lights, shadows and preset,
    // so the GPU process compiles them while the rest is built below (prepare() then waits for whatever is left).
    // The light pool's size is fixed per preset; lamps placed later join it (collect, below and on each area's build).
    this.lightPool = new LightPool(this.scene, this.lampCount());
    this.lightPool.setFade(this.lampFade());   // (PERF-BATTERY-2: on battery, the nearest lamps, faded)
    if (this.settings.visual !== '1997' && !/[?&]noearly/.test(location.search)) { // (?noearly: for A/B timing)
      if (this.autoQ.on()) this.autoQ.applyAll();
      else { const k = presetKey(this.settings.quality); this.renderer.setQuality(k); this.env.setShadowQuality(k); W260.setQuality(k); }   // (WATER-260: the sea for the preset before the early warm-up; off, nothing; LOW-613: the menu's Low's own row)
      this.earlyCompile = this.renderer.precompile().catch(() => {});
    }
    // the areas (src/game/regions.js): this computer's pace on Citadel sets the loading card's estimates
    P.bridgeTreads(P.colliders);   // (BRIDGES: Citadel's plank decks walked as one floor; each area's as it is built: regions.js)
    { const t = performance.now();   // (NOTCHES-275: Citadel's sharp inner corners chamfered, unseen; each area's as it is built)
      // (PERF-284: in slices of FILL_SLICE_MS with a paint between them — it ran 0.6-1 s in one block — the same fills;
      //  `?perf284notch=old` in one block as before. fillsMs: from its start to its end, paints included; fillsBusy: its
      //  own time; loadTimes.slices.fills: each slice's ms)
      if (NOTCH284) {
        const g = P.notchesGen(P.colliders), rec = ((this.loadTimes.slices ??= {}).fills = []);
        for (let s; ;) { const t1 = performance.now(); while (!(s = g.next()).done && performance.now() - t1 < FILL_SLICE_MS); rec.push(Math.round(performance.now() - t1)); if (s.done) { this.fills = s.value.length; break; } await nextPaint(); }
        this.fillsBusy = rec.reduce((x, y) => x + y, 0);
      }
      else this.fills = P.smoothNotches(P.colliders).length;
      this.fillsMs = Math.round(performance.now() - t); this._fillC0 = P.colliders.length; }
    this.regions = new Regions(S, P, (gid, rooms, why) => this.regionBuilt(gid, rooms, why));
    this.regions.afterBuilt = (gid, rooms) => this.regionReady(gid, rooms);
    this.regions.citadelRoot = this.world.root;   // (TEX-1712: what an area's builder puts on Citadel: regions.js finish)
    this.regions.paint = () => this.paint();   // (TITLE-LOAD: an area built in steps paints between them: regions.js buildAsync)
    this.regions.speed = Math.min(30, Math.max(0.2, L.citadel / CITADEL_REF));
    this.rooms = this.regions.rooms;
    for (const id of areas[0] === '*' ? [...this.regions.groups.values()].map((G) => G.rooms[0]) : areas) {
      const gid = this.regions.groupOf(id);
      if (!gid || this.regions.stateOf(id) !== 'unloaded') continue;
      const ref = this.regions.groups.get(gid).ref;
      await bar.step(`Building ${inText(id)}…`, ref);
      const t0 = performance.now();
      // (TITLE-LOAD: an area with a builder in steps — the saved game's Zeelich, desert or Hamalayi — a step per task)
      try { await this.regions.buildAsync([id], 'startup').finally(still()); } catch (e) { console.warn('startup area', id, e); }
      L[gid] = this.regions.groups.get(gid).ms || Math.round(performance.now() - t0);
      bar.measured(ref, L[gid]);
    }
    this.room = null;
    await bar.step('Preparing the story…', BUILD_REF.story);
    const ts = performance.now();
    // the desktop build's number (stamped by desktop/copy-game.mjs from the CI run), so the player can tell which
    // download is installed; the web copy has none
    this.version = VERSION + (window.LBA_BUILD ? ` (build ${window.LBA_BUILD})` : '');
    { const v = document.querySelector('#ver'); if (v) v.textContent = 'v' + this.version; }
    this.showBuilt();
    this.bench = new Bench(this);
    this.audio = new AudioEngine();
    this.reach274 = REACH274;   // (REACH-274: the wider band where nothing else answers; ?reach274=old false; tests flip it)
    // ACTION-SOUND: the clock an effect's gap is counted on (two calls for one event merge): the mean of real time and
    // the game's time, so it runs at 1× in play, still moves in a pause (the menus' ticks), and steps with the
    // simulation when it runs faster than real time (a catch-up, the tests' stepped loops)
    this.audio.clock = () => (performance.now() / 1000 + (this.time || 0)) / 2;
    this.audio.setMood('title');
    this.env.onThunder = () => this.audio.play('thunder');
    this.input = new Input(this.renderer.canvas);
    this.input.onPadPress = () => this.audio.padPress();   // (MUSIC-274: a pad's first press starts the sound as a key does)
    // ORDER-90: a pad connected or lost. The browser shows a pad only after its first button press (a Bluetooth pad too):
    // the toast comes then, and the Controls page's line says so before. A pad lost while it was in use in play pauses
    // the game and the pause screen says why; reconnected while that pause is up, play resumes; a key goes on with the
    // keyboard.
    if (typeof addEventListener !== 'undefined') {
      addEventListener('gamepadconnected', (e) => this.padConnected(e.gamepad));
      addEventListener('gamepaddisconnected', (e) => this.padLost(e.gamepad));
    }
    this.camRig = new CameraRig(this.camera, this.world.camGround || this.terrain, this.physics);   // (STONE-1512: the ground with Citadel's cliff rocks on it, world.js camGround1512; ?stone1512=old: the terrain)
    this.camRig.occ = () => (this.room ? (this.room.occ || null) : this.world.occ);   // the scenery volumes for the play camera: Citadel's (Game.occluders), an outdoor room's own (game/roomocc.js)
    this.camRig.relative = () => this.settings.controls !== 'classic';   // (CAM-2: camera-relative controls: the free orbit never turns by itself)
    // (PADCAM-2312: Free comes round behind him by itself: not in a fight, a blow or a throw)
    this.camRig.returns = () => { const c = this.hero?.combat; return this.settings.camReturn !== 'off' && this.state === 'play' && !c?.busy && !c?.holding && !this.reveal?.on && !this.inFight(); };
    // (CAM-FOLLOW: with a lock-on the Follow camera stands behind his shoulder on the line from the target, framing both)
    this.camRig.lockOn = () => { const e = this.targeting?.lock; return e && e.alive !== false && e.present !== false && e.pos ? e.pos : null; };
    // (P94: the ball held and aimed with the mouse cursor: the Follow camera keeps its heading until it is thrown — camera.js _chase)
    this.camRig.aimHold = () => { const c = this.hero?.combat, T = c?.throwing; return !!T && !T.released && c.lastAim?.src === 'mouse'; };
    // (CAM-CLEAR-2: a dialogue outdoors under Follow frames him and whoever has spoken in it, within 9 m: AUDIT-CH12 #13)
    this.camRig.talk = () => {
      // (CAM-AFTERTALK: in the outdoor areas too — Desert Island, Zeelich and its isles, the Hamalayi —, not only on Citadel)
      // (READVIEW-2312, the owner at Kesh's bazaar, 23.12, "why this angle?": a thing read under an awning, his back to the
      //  open: the view had risen over his head and the canvas filled the picture. A read that names what it is about
      //  (its `look`) is framed as a talk is, he and the goods from the side. ?readview=old: as before)
      if (this.state === 'dialog' && this.readLook && READVIEW && !this.talkers?.size && (!this.room || this.room.outdoor)) return [this.readLook];
      if (this.state !== 'dialog' || (this.room && !this.room.outdoor) || !this.talkers?.size) return null;
      const h = this.hero.pos, out = [];
      for (const a of this.talkers) if (a.pos && a.present !== false && Math.hypot(a.pos.x - h.x, a.pos.z - h.z) < 9) out.push(a.pos);
      return out.length ? out : null;
    };
    // (FACE-2, P86: the two-shot favours whoever speaks — him ('hero') or one of the talkers (their place) — and frames
    //  that face; where a face is: its head's middle, its scale, for someone seated or asleep the way it keeps facing, and
    //  the way it faces now)
    this.camRig.speaker = () => (this.state !== 'dialog' || !this.speaker ? null : this.speaker === this.hero ? 'hero' : this.speaker.pos || null);
    // (CRITIC-2412 L3: how much wider than a man: a Grobo's ears and belly hid whoever spoke behind Yorna at the winch)
    const wide = (a) => (CRITIC && LOOKS[a?.def?.char]?.race === 'grobo' ? 1.7 : 1);
    this.camRig.faceOf = (p) => {
      let a = p === this.hero.pos ? this.hero : null;
      if (!a) for (const n of this.talkers || []) if (n.pos === p) { a = n; break; }
      const hd = a?.rig?.j?.head;
      if (!hd) return null;
      const v = hd.getWorldPosition(new THREE.Vector3()), s = a.rig.root.scale.y || 1;
      // (FACE-3: home, the way an NPC's placement faces: someone serving from a booth faces its hatch — camera.js _booth)
      return { x: v.x, y: v.y + 0.05 * s, z: v.z, s, w: wide(a), yaw: a !== this.hero && (a.pinY != null || a.forceAnim === 'doze') ? a.angle : null, now: a.angle, home: a !== this.hero ? (a.targetAngle ?? a.def?.angle ?? null) : null };
    };
    // (FACE-3: the meshes drawn within r m of (x, z), rMin..rMax m round, none of a character's, none hidden or see-through:
    //  the favoured two-shot's search asks them besides the colliders — the yard sign's board stands on no collider of its
    //  own. A walk of the scene, asked once a talk: camera.js _fvProps)
    this.camRig.propsNear = (x, z, r, rMax, rMin) => {
      const out = [], skip = new Set(), ws = new THREE.Vector3(), c = new THREE.Vector3();
      for (const a of [this.hero, ...this.npcs]) if (a?.rig?.root) skip.add(a.rig.root);
      const walk = (o) => {
        if (!o.visible || skip.has(o)) return;
        const g = o.geometry, m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.drawBatch && !o.userData.shadowProxy && g?.attributes?.position && m && m.visible !== false && m.colorWrite !== false && !(m.transparent && m.opacity < 0.5)) {
          if (!g.boundingSphere) g.computeBoundingSphere();
          o.getWorldScale(ws);
          const R = g.boundingSphere.radius * Math.max(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z));
          if (R <= rMax && R >= rMin) { c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); if (Math.hypot(c.x - x, c.z - z) < r + R) out.push(o); }
        }
        for (let i = 0; i < o.children.length; i++) walk(o.children[i]);
      };
      walk(this.scene);
      return out;
    };
    // (TALKRAY-512, camera.js _batchOver: the merged draw batches shown now — what propsNear leaves out —, for the rays a
    //  talk shot's spot is tried by; a walk of the scene, asked once per shot search)
    // (TALKCUT-613, camera.js: and the merged meshes outside the draw batches too big for propsNear's props — Citadel's
    //  townMerged, an area's mergeStatic: drawn in the main pass (layer 0; a batched piece is not), opaque, depth-writing,
    //  wider than FV_PROP_R (1.6 m) round and no wider than a town's cell; nobody's body. `?talkcut613=old`: as before)
    this.camRig.batches = () => {
      const out = [], skip = new Set(), ws = new THREE.Vector3();
      if (TALKCUT613) for (const a of [this.hero, ...this.npcs]) if (a?.rig?.root) skip.add(a.rig.root);
      const big = (o, g) => { if (!g.boundingSphere) g.computeBoundingSphere(); o.getWorldScale(ws); const R = g.boundingSphere.radius * Math.max(Math.abs(ws.x), Math.abs(ws.y), Math.abs(ws.z)); return R > 1.6 && R < 200; };
      const walk = (o) => {
        if (!o.visible || skip.has(o)) return;
        if (o.isMesh && !o.userData.shadowProxy) {
          const m = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry;
          const ok = m && m.colorWrite !== false && !(m.transparent && m.opacity < 0.5);
          if (ok && o.userData.drawBatch) out.push(o);
          else if (ok && TALKCUT613 && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && (o.layers.mask & 1) && m.depthWrite !== false && !m.transparent && o.frustumCulled !== false && g?.attributes?.position?.itemSize === 3 && big(o, g)) out.push(o);
        }
        for (let i = 0; i < o.children.length; i++) walk(o.children[i]);
      };
      walk(this.scene);
      return out;
    };
    // (CAM-CROWD, PLAYTHROUGH PT-8: the people standing round a dialogue, not in it — its two-shot keeps them out of the way)
    this.camRig.crowd = () => {
      const h = this.hero.pos, out = [];
      for (const n of this.npcs) if (n.present && n.pos && !this.talkers?.has(n) && Math.hypot(n.pos.x - h.x, n.pos.z - h.z) < 16) out.push({ x: n.pos.x, y: n.pos.y, z: n.pos.z, r: Math.max(0.55, (n.bodyR || n.radius || 0.4) + 0.15) * (wide(n) > 1 ? 1.35 : 1), s: n.rig?.root?.scale?.y || 1 });
      // (VISUAL-266: the pets too — the garden's Dino-Fly lying by a talk with Baldino, his neck across the two-shot)
      if (TALK266 && !this.room) for (const p of this.world?.pets || []) if (p.crowd && Math.hypot(p.x - h.x, p.z - h.z) < 16) out.push(...p.crowd());
      return out;
    };
    this.particles = new Particles(this.scene);
    this.world.particles = this.particles;
    this.pickups = new Pickups(this);
    this.cues = new ContainerCues(this.scene);   // (the glint on searchable containers: containers.js)
    this.bolts = new Bolts(this);
    this.ball = new MagicBall(this);
    this.weapons = new Weapons(this);   // the blowgun, the laser pistol, the glove, the lightning (weapons.js)
    this.wind = new Wind(this);   // (SPELLS-613: the wind gust, spells613.js; weapons.js fire casts it)
    this.gadgets = new Gadgets(this);   // the penguin, protection, the conch, the lantern (its light joins the pool below)
    this.targeting = new Targeting(this);
    this.combatDir = new CombatDirector(this);
    this.hitStop = 0;
    this.hud = new HUD(this);
    this.quick = new QuickBar(this);
    this.inventory = new Inventory(this);
    this.tutorial = new Tutorial(this);
    this.scene323 = new SceneSave(this);   // (GEN-323)
    buildSettings296();   // (MENU-296: Settings' rows re-parented into one page, the device rows to Controls; nothing with ?menu296=old)
    this.setup248 = new Setup248(this);   // (SETUP-248: nothing with ?setup248=old)
    quickSetup296(this.setup248);   // (MENU-296: Quick Setup's three questions)
    this.foundObj = new FoundObject(this);   // I-24: the found-object ceremony (found.js)
    this.hud.buildMapImage(this.terrain);
    // (an area not built yet reads as missing while the story, the travel network and the cast are set up; each
    //  area's part of them follows its build: regionBuilt)
    this.regionContainers = timed('regioncontainers', () => this.regions.peek(() => buildRegionContainers(this.rooms, P)));
    this.regionDress139 = timed('regiondress139', () => this.regions.peek(() => buildRegionDress139(this.regions.rooms_, P)));   // (DRESS-139: ORDER-139's set dressing by the areas' houses; ?dress139=old)
    this.story = this.regions.peek(() => new Story(this));
    W260.install(this);   // (WATER-260, ?water260=1: the fish and the wet line's materials, with the bay's rocks built; off, nothing)

    this.state = 'loading';
    this.time = 0;
    this.played = null;   // (SAVE-SLOTS: seconds of play since a new game; null for a game loaded from a save that didn't count them)
    this.storm = 0;   // (WEATHER-1: set by the weather director on Citadel, a rare passing storm; 0 with the weather off)
    this.weather = new Weather(this);   // (WEATHER-1: the weather and the light cycle, outdoors: src/game/weather.js)
    this.flags = {};
    this.killed = [];
    this.collected = [];
    this.searched = [];
    this.brokenCrates = [];
    this.lastSafe = { x: POI.start.x, z: POI.start.z };
    this.saveTimer = 0;
    this.combat = 0;
    this.doorCool = 0;
    this.trans = null;
    this.cutscene = null;

    timed('actors', () => this.regions.peek(() => this.spawnActors()));
    this.regionNature142 = timed('regionnature142', () => this.regions.peek(() => buildRegionNature142(this.regions.rooms_, P, this.npcs)));   // (NATURE-142: the path rocks, snow rocks, driftwood and shells, off the cast's walks: after the cast; ?nature142=old)
    this.toys613 = new Toys613(this); timed('toys613', () => this.regions.peek(() => this.toys613.build(this.regions.rooms_, true)));   // (MAGIC-2: last, so nothing else moves for them)
    // (TEX-1712: what the story, the cast's props, the dressing and the toys just put in Citadel and the areas built so far,
    //  before anything is drawn: only what no pass has seen, at each area's scales: engine/tex1712.js)
    timed('tex1712b', () => { retile(this.world.root, 'citadel', { fresh: true }); for (const [id, R] of Object.entries(this.regions.rooms_)) if (R?.group) retile(R.group, id, { fresh: true }); });
    // (PERF-2: actors of other areas are left out of the render; engine/drawcull.js)
    this.farCull = new FarCull(() => [this.npcs, this.enemies], this.camera, this.scene.fog);
    // (PERF-CPU: people out of the view are posed at a lower rate; never in dialogue, a story scene or a door's fade)
    this.farCull.anim.hold = () => this.state !== 'play' || !!this.trans || !!this.cutscene;
    this.blobBatch = new BlobBatch(this.scene, BLOBS);
    // (TITLE-LOAD: the frame's fog limit for the scene camera first: what lies wholly beyond the fog's end is left out of the
    //  main pass — the actors here, the draws in mid; a caster through its layers, which the sun's shadow camera also sees)
    this.env.sun.shadow.camera.layers.enable(CASTER_ONLY);
    this.renderer.pre = () => {
      fitRoomDepth(this.room, this.renderer.camera);   // (FLICKER-142: the depth range fitted to the room on screen: engine/roomdepth.js)
      setFogCull(this.scene, this.renderer.camera); this.farCull.hide();
      if (this.state === 'loading' || this.state === 'title') this.farCull.hideUnplaced(this.hero, this.enemies);   // (TITLE-LOAD: the bodies play has not placed yet)
      this.blobBatch.hide();
    };
    // (RENDER-INV: an area's static pieces drawn in one call per material and 48 m cell: engine/drawbatch.js)
    this.drawBatch = new DrawBatch();
    this.drawBatch.farOk = () => !MIN_PX[this.shadowCull.quality];   // (PERF-167 B: no far batches while the distance detail culls small pieces)
    TEXARRAY.init = (t) => this.renderer.renderer.initTexture(t);   // (PERF-CPU: the world's texture array, sent to the GPU when made)
    TEXARRAY.renderer = this.renderer.renderer;   // (FIX-PASS 3: a large array's upload in steps, layers at a time: texarray.js)
    // (PERF-BATTERY-2: then the draw batches, terrain tiles and instanced tiles wholly outside the view by their boxes)
    this.boxCull = new BoxCull();
    this.renderer.mid = () => {
      const root = this.room?.group || this.world.root;
      if (this.shadowCull.areas.has(root)) this.drawBatch.update(root, this.renderer.camera);   // (PERF-167 B: the camera picks the far batches)
      this.boxCull.hide(root, this.renderer.camera, this.drawBatch.enabled ? this.drawBatch.meshes(root) : undefined, this.renderer.renderer.shadowMap.enabled, FOGCULL.far);
      // (ZPERF-1: and what stands in the scene itself outside the area, wholly beyond the fog's end: Citadel's scene-level
      //  pieces seen from Zeelich, 2 400 m away)
      this.boxCull.hideFar(this.scene, root, this.renderer.camera, FOGCULL.far, this.renderer.renderer.shadowMap.enabled);
    };
    // (PERF-SUBMIT: the frame's caster list serves this render only: a later render in the frame (a warm-up) walks the scene)
    this.renderer.post = () => { restoreRoomDepth(this.renderer.camera); MW.castersF = -1; FOGCULL.cam = null; FOGCULL.far = Infinity; this.boxCull.restore(); this.blobBatch.restore(); this.farCull.restore(); };
    this.lightPool.collect(); // (after every builder has placed its lamps)
    this.physics._fresh = this.physics.colliders.slice(this._fillC0 ?? this.physics.colliders.length);   // (NOTCHES-275: what the story set on Citadel since its pass, and from here a solid the story adds is chamfered too, at the next frame: physics.js smoothFresh)
    this.unfillDoors();
    this.regionsLive = true;  // (from here on an area's build brings its part of the story, the cast and travel: regionBuilt)
    L.story = Math.round(performance.now() - ts);
    bar.measured(BUILD_REF.story, L.story);
    L.total = Math.round(performance.now() - tm);
    L.regions = this.regions.summary();
    this.fit = new FitWatch(this);   // (AUTO-FIT: one suggestion when the preset can't hold ~50 fps in play: engine/autofit.js)
    // PACE-ALL: Unlimited's even pace on a fast screen the game cannot fill (engine/pace.js). A change of pace starts Auto's
    // window again (its budget follows the pace: paceBudget) and refreshes Settings' Frame Rate hint
    this.evenPace = new EvenPace();
    this.evenPace.onChange = () => { this.renderer.budgetMs = this.paceBudget(); this.autoQ?.onPace?.(); if (this.screen === 'settings') this.syncSettingsUI?.(); };
    this.behMenu = new BehaviourMenu(this, HERO_LOOK);
    this.bubble = this.makeBubble();
    if (GOALGLOW) this.goalGlow = new GoalGlow(this);   // (GOALGLOW-2212: the goal's own thing glints softly)
    this.remarks = new Remarks(this);   // (P116: a minor resident's one short line over its head: walkers.js Remarks)
    this.townReact = new TownReact613(this);   // (MAGIC-1: a ball, a strike or a creep close by: a flinch and a remark; townreact613.js)
    this.applySettings();
    this.wireUI();
    this.last = performance.now();
    requestAnimationFrame((t2) => this.loop(t2));

    // (UI-PASS: a touch screen starts with the touch buttons' names in prompts and hints, not the keyboard's)
    if (matchMedia('(pointer: coarse)').matches) { this.touch = true; this.input.lastDevice = 'touch'; }
    await this.prepare();
  }

  // Compile every shader the island, the rooms and the regions use before the title shows, while the loading
  // screen is up (in parallel where the driver allows: KHR_parallel_shader_compile). Left to the first frame,
  // this froze the spinner for seconds (tens of seconds on some Windows drivers) and stuttered on new rooms.
  async prepare() {
    this.preparing = true;
    const t0 = performance.now();
    // (PERF-ARRIVAL: where the preparation's time goes, for the benchmark's startup line: waiting for the driver to
    //  finish the programs, texture uploads, Citadel's geometry upload, its shadow and draw batches, the shadow
    //  programs, the first frame)
    const prep = (this.loadTimes.prep = {}); let tp = t0;
    this.loadTimes.slices ??= {};   // (TITLE-LOAD: each slice's ms, by step)
    const lap = (k) => { const n = performance.now(); prep[k] = (prep[k] || 0) + Math.round(n - tp); tp = n; };
    // LAZY-REGIONS: a labelled step each, the bar animated over the step's time on this computer's last start
    // (a little longer, so it creeps on rather than stops when a step runs late)
    const last = loadEst.prep || {};
    const step = async (label, to, k, dflt) => { (BootBar.timeline ||= []).push([Math.round(performance.now()), label]); loadingStep(label); loadBar(to, Math.max(300, (last[k] ?? dflt) * 1.5)); await nextPaint(); lap('paint'); };
    await step('Preparing graphics…', 0.74, 'programs', 600);
    const R = this.renderer.renderer;
    this.titleCamera(0);
    this.lightPool.update(this.camera.position);
    // (the driver compiles in parallel where it can, the main thread waiting free: the bar creeps on toward the step's
    //  end meanwhile, a little slower each time, so a long compile never shows a bar standing still)
    { let at = 0.74; const creep = setInterval(() => { at += (0.8 - at) * 0.12; loadBar(at, 900); }, 1000);
      try { await this.renderer.precompile(); } catch (e) { console.warn('shader precompile', e); } finally { clearInterval(creep); } }
    this.warmMenus();
    this.warmSprites();
    if (this.autoQ?.on()) this.autoQ.prewarm();   // (AUTO-QUALITY: bloom and FXAA can switch on in play: their pass programs now)
    lap('programs');
    // upload every texture now too, and draw the title's first view (shadow and post-processing passes)
    await step('Preparing graphics…', 0.84, 'textures', 1500);
    const tex = new Set();
    this.scene.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k of TEX_SLOTS) if (m[k]?.isTexture) tex.add(m[k]); });
    tex.add(this.particles.mesh.material.uniforms.map.value);   // (FX-SOFT: the particles' atlas is a uniform, not a material slot)
    // (TITLE-LOAD: in slices of at most SLICE_MS with a painted frame between — each texture decoded and sent in its own
    //  call — so the loading screen keeps moving: one task of 11.8 s here before)
    await sliced([...tex], (t) => R.initTexture(t), 'textures');
    (this._texUp ??= new WeakSet()).add(this.world.root);   // (the rooms built so far get theirs at their first entry)
    lap('textures');
    // (FRAME-1: Citadel's geometry too, in parts with a paint between; each room/region at its first entry)
    {
      const kids = [...this.world.root.children], K = 6;
      for (let c = 0; c < K; c++) {
        await step('Preparing Citadel…', 0.84 + 0.09 * (c + 1) / K, 'geometryPart', 500);
        this.uploadGeometry(this.world.root, new Set(kids.slice(Math.floor((c * kids.length) / K), Math.floor(((c + 1) * kids.length) / K))));
        lap('geometry');
        prep.geometryPart = Math.round(prep.geometry / (c + 1));
      }
      this.uploadGeometry(this.world.root);   // (anything left, and marks it done)
      lap('geometry');
    }
    await step('Almost there…', 0.95, 'batches', 1500);
    this.titleCamera(0);
    this.lightPool.update(this.camera.position);
    this.shadowCull.update(this.world.root, this.camera, this.camera.position); // (the Citadel's shadow batches, built while loading)
    lap('shadowBatches');
    // (TITLE-LOAD: the texture layers its draw batches read — a canvas read back each — in slices with a paint between,
    //  then the batches themselves in a task of their own: one task of 15 s here before)
    { const it = warmLayers(this.world.root, this.drawBatch.arrays && this.drawBatch.fold); let more = true;
      await sliced(null, () => { more = !it.next().done; return more; }, 'layers'); }
    lap('layers');
    await nextPaint(); lap('paint');
    // (PERF-RESEARCH-613 §13, `?perf613lamp=old`: the frame's light — the sky's hour and the lamps — laid once now, as the
    //  title's first frame lays it, so the street lamps' glass has the hour's look (LAMPDAY-289: out by day) when the batches
    //  fold it: made with the glass as built, every bulb left its batch for good on that first frame, cells rebuilt there)
    if (LOOK613.on) { const focus = this.cine?.focus || this.hero.pos; this.env.update(0, this.camera, this.state === 'title' ? (this._origin ??= new THREE.Vector3()) : focus); LS.apply(this, 0); }
    this.drawBatch.update(this.world.root);   // (and its draw batches)
    lap('batches');
    // STABILIZATION (the user, 0.41.0: stutters on the start screen): the batches just made — and anything made since the
    // geometry step — go to the GPU here, everything under Citadel whether in the title's first view or not, with every
    // texture any material holds. The render below only sent what its one view drew: the rest went up in the title's
    // frames as its camera came round to it (probes/firstdraw.mjs TITLE=1, SwiftShader counts over the first 58 s of the
    // circle: 28 geometries — draw-batch cells of 0.1–19 k vertices, the harbour's and the town's props
    // uploaded in title frames, besides the first frame's 19)
    await step('Almost there…', 0.955, 'batchUpload', 600);
    this._uploaded?.delete(this.world.root); this.uploadGeometry(this.world.root);
    this.loadTimes.restPrograms = restPrograms(this.renderer, this.world.root);   // (FIRSTDRAW-2312: its draw batches' own, made after the programs step)
    { const tex = new Set(); this.scene.traverse((o) => { for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) tex.add(m[k]); if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k]?.value; if (v?.isTexture && !v.isRenderTargetTexture) tex.add(v); } } });
      for (const t of tex) R.initTexture(t); }
    this.uploadSkeletons();
    lap('batchUpload');
    // FIRST-BUILD (Test Lab finding 1, title-to-play: the laptop's first frame of the house after New Game took 0.6 s plugged
    // in, 1.2 s on battery, in view: that frame built the house's draw batches (372 ms) and shadow batches (104 ms), then
    // uploaded and first drew them). The room play starts in — the house for New Game, the newest save's room for
    // Continue — gets the same preparation as Citadel here, each part its own task with a painted frame between: its
    // shadow batches, its draw batches' texture layers (in slices), its draw batches, then one draw of it into a scratch
    // target (its geometry's upload and first draws). New Game and Continue swap it in at once (no black): its first
    // frame now finds it ready.
    for (const root of this.startRoots()) {
      await step('Almost there…', 0.955, 'startRoom', 400);
      this.shadowCull.prepare(root);
      { const it = warmLayers(root, this.drawBatch.arrays && this.drawBatch.fold); let more = true;
        await sliced(null, () => { more = !it.next().done; return more; }, 'startLayers'); }
      lap('startRoom');
      await nextPaint(); lap('paint');
      this.drawBatch.prepare(root);
      lap('startRoom');
      await nextPaint(); lap('paint');
      this.drawArea(root);
      lap('startRoom');
    }
    // (FIRST-BUILD: the sound's AudioContext made now, suspended until the first click or key where the browser asks for
    //  one: making it took 385–446 ms of the main thread on the laptop, on the click on New Game (audio.js init))
    await nextPaint(); lap('paint');
    this.audio.prepare?.();
    warmStage(itemStage, () => this.state === 'loading' || this.state === 'title').then((r) => { this.loadTimes.itemStage = r; }, () => { /* made on its first use, as before */ });   // (STUTTER-2212: not waited for; never in play or a film)
    warmHud(() => [this.hud.weaponCopy(WEAPONS.map((w) => this.hud.wpIcon({ magicLevel: 1 }, w))), this.hud.selectorCopy(), window.__globe2412 && wholeHud(this.hud.el)], ([el]) => el.querySelector('.name')).then((r) => { this.loadTimes.hudWarm = r; }, () => { /* drawn first where it is first shown, as before */ });   // (FIGHTLABEL-2312; TITLE-2412: and the whole play display)
    // (P156: and the title's track decoded on it now, from the bytes fetched as the page started: ready before the title)
    this.titleMusic = this.audio.music?.preload?.(this.audio._pre) || Promise.resolve(null);
    lap('audioContext');
    try { (this.title2412 = new Title2412(this)).early(nextPaint); } catch (e) { console.warn('the title without its globe', e); } lap('title2412');   // (TITLE-2412: the globe made and its programs asked for: the driver makes them beside what follows)
    await step('Almost there…', 0.96, 'shadowPrograms', 1000);
    // (TITLE-LOAD: the depth programs a few kinds of caster at a time, a painted frame between: each chunk's compile is its
    //  own task — the whole warm-up was one task of 1.2–6.8 s here)
    if (!/[?&]nowarm/.test(location.search)) { for (let k = 0, n = 1; k < n; k += SHADOW_KINDS) { n = this.warmShadows([k, k + SHADOW_KINDS]); this.loadTimes.slices.shadowPrograms = (this.loadTimes.slices.shadowPrograms || []).concat(Math.round(performance.now() - tp)); lap('shadowPrograms'); if (k + SHADOW_KINDS < n) { await nextPaint(); lap('paint'); } } } // (?nowarm: for A/B timing)
    lap('shadowPrograms');
    // (TITLE-LOAD: the title view's first draws in parts, a painted frame between: each part of Citadel drawn once into a
    //  scratch target, shadows not redrawn — the driver's first-draw work per program and geometry (Direct3D 11 makes a
    //  shader's input-layout variant on its first draw) spread over several tasks instead of all in the first frame)
    { const kids = [...this.world.root.children], K = FIRST_DRAW_PARTS;
      for (let c = 0; c < K; c++) {
        await step('Almost there…', 0.96 + (0.03 * (c + 1)) / K, 'firstDrawsPart', 600);
        this.drawPart(this.world.root, new Set(kids.slice(Math.floor((c * kids.length) / K), Math.floor(((c + 1) * kids.length) / K))));
        lap('firstDraws');
      } }
    try { await this.title2412?.prepare(async () => { lap('title2412'); await nextPaint(); lap('paint'); }); } catch (e) { this.title2412.fail(e); } lap('title2412');   // (TITLE-2412: the globe's first draw; an error in it never stops the start)
    await step('Almost there…', 0.99, 'firstFrame', 3000);
    // (STABILIZATION: the title's first frame itself, under the loading screen — its people, its detail tiles, its shadow
    //  batches for the title's focus and the static shadow cache's first build, its first draws — not only a render of
    //  its view: that first frame was the title's longest, 19 geometries up and every shadow caster's first draw)
    this.frame(0, true);
    lap('firstFrame');
    this.loadTimes.shaders = Math.round(performance.now() - t0);
    this.loadTimes.programs = R.info.programs.length;
    endOfBuild(this.scene);   // (SHAPESTORE-2312: Citadel's own)
    this.regions.phase = 'play';   // (an area built from here on is built in play: regions.summary's "later")
    // (the startup's steps: [ms since the page started, label], and the longest gap between two)
    { const T = (BootBar.timeline || []).concat([[Math.round(performance.now()), 'title']]); this.loadTimes.timeline = T; this.loadTimes.longestStep = Math.max(0, ...T.slice(1).map((x, i) => x[0] - T[i][0])); }
    this.perf.load = this.loadTimes;
    this.preparing = false;
    if (this._powerWarm) { this._powerWarm = false; this.warmGraphics(); }   // (PERF-BATTERY: the power source changed while loading)
    this.last = performance.now();
    const boot = sessionStorage.getItem(BOOT_KEY);
    sessionStorage.removeItem(BOOT_KEY);
    loadBar(1, 150);
    try { localStorage.setItem(LOADT_KEY, JSON.stringify({ total: this.loadTimes.total, shaders: this.loadTimes.shaders, pace: this.regions.speed, prep: this.loadTimes.prep })); } catch { /* (private mode) */ }
    // (P156: a title track still decoding gets a moment more — never a wait on a fetch: a slow one plays when it arrives)
    if (this.titleMusic) await Promise.race([this.titleMusic, new Promise((r) => setTimeout(r, TITLE_MUSIC_WAIT))]);
    this.loadTimes.titleMusic = !!this.audio.music?.buffers.get(MOODS.title)?.buf;
    if (MEMVOICE) this.titleMusic = null;   // (MEMVOICE-2312: this promise held the title's tune, 37 MB unpacked, for the whole game; the music's own cache has it while it is wanted)
    $('#loading').classList.add('hidden');
    // (P156: in a page's frame — itch.io runs the game in one — the keys go to the frame only once it has the focus: the
    //  "Run game" click left it on the page round it, so the first key did nothing, sound included)
    try { if (window.top !== window && document.hasFocus && !document.hasFocus()) window.focus(); } catch { /* a frame of another origin: focus() is still allowed on itself */ }
    // the loading tune hands over to the game's music where the window may play sound unasked (the desktop app)
    if (window.loadMusicEnd?.(true)) this.audio.init();
    else {
      // (the user, 17.11: "the music should start at once, not after a click": a browser lets a page play sound only after
      //  a click or a key in it, unless the browser allows it — try now; where it is held back, a small line on the title
      //  says so and goes with the first key or click (audio.js's unlock starts the music then))
      this.audio.init();
      setTimeout(() => {
        if (this.audio.ctx?.state === 'running' || document.getElementById('sound-hint')) return;
        const d = document.createElement('div'); d.id = 'sound-hint'; d.textContent = t('sound_hint');
        d.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;padding:6px 14px;background:rgba(0,0,0,0.55);color:#fff;font-size:15px;border:1px solid rgba(255,255,255,0.6);pointer-events:none';
        document.body.appendChild(d);
        const gone = () => { d.remove(); for (const e of ['pointerdown', 'keydown', 'touchstart']) removeEventListener(e, gone, true); };
        for (const e of ['pointerdown', 'keydown', 'touchstart']) addEventListener(e, gone, true);
      }, 400);
    }
    if (boot === 'new') this.startNew();
    else if (boot === 'continue' && store.get(SAVE_KEY)) this.startContinue();
    else if (boot === 'slot') { let k = null; try { k = sessionStorage.getItem(BOOT_SLOT_KEY); sessionStorage.removeItem(BOOT_SLOT_KEY); } catch { /* */ } if (k && store.get(k)) this.startContinue(k); }
    else this.showScreen('title');
    startupMark('title');
  }
  // STABILIZATION: the start trace (perf.js STARTUP): the loading screen, the title, New Game and the first play — every
  // display frame's interval and every long frame with what ran in it. game.startupReport() → text
  startupReport() { return startupReport(this); }

  // ------------------------------------------------ spawning
  spawnActors() {
    this.hero = new Hero(this, POI.start.x, POI.start.z);
    this.hero.arms = freshArms();
    // (LAZY-REGIONS: an NPC whose spot is in an area not built yet waits hidden for it: addActors)
    this.npcs = this.story.npcDefs().map((d) => { const n = d.ambient ? new Resident(this, d) : new NPC(this, d); if (d.pending) n.setPresent(false); return n; });
    this.late = new LateLine(this);
    this.enemies = this.story.enemyDefs().map((d) => createEnemy(this, d));
    this.story.decorate();
    // reward on top of the Whispering Cliffs (optional ball + jumping puzzle); kashes come from the givers
    const s = this.world.shard1Spot;
    this.pickups.spawn('clover', s.x, s.y, s.z, { id: 'cliff-clover' });
    // six singing crystals, hidden off the paths (each one: +1 max health; all six: Sendell notices; COL-1: six more are
    // given by puzzles, src/game/crystals.js and story/depth.js)
    this.spawnCrystals();
  }
  // the crystals whose spots are built (the mill's is on Zeelich: it appears when Zeelich is built), each once
  spawnCrystals() {
    for (const c of this.crystalSpots()) {
      if (c.pending || this.pickups.list.some((p) => p.id === c.id) || (this.regionsLive && this.collected.includes(c.id))) continue;
      this.pickups.spawn('crystal', c.x, c.y, c.z, { id: c.id });
    }
    spawnFlask313(this);   // (FLASK-313: the heart before the depot, once Zeelich is built; once per save)
  }
  crystalSpots() {
    const W = this.world, G = (x, z) => this.physics.groundAt(x, z) + 0.75, mt = this.regions.built('zeelich')?.millTop;
    // (#59, 25.11: the orchard's crystal moved 12 m from a rock crack on the cliff's edge, (-85, -49.5), where only a
    //  sliver showed, to the grass between the trees west of the project's yard; the same id, so a save that took it keeps
    //  it. citydress.js and containers.js keep the same spot clear)
    const out = [
      { id: 'sc-lighthouse', x: -113, z: 85 }, { id: 'sc-orchard', x: -91, z: -60 }, { id: 'sc-pier', x: W.pierEnd.x - 0.6, z: W.pierEnd.z },
      { id: 'sc-east', x: -28, z: 40 }, { id: 'sc-north', x: -45, z: -84 },
    ].map((c) => ({ ...c, y: G(c.x, c.z) }));
    // (the count is six whether or not Zeelich is built yet)
    if (mt) out.push({ id: 'sc-mill', x: mt.x - 0.9, y: mt.y + 0.75, z: mt.z });
    else if (this.regions.has('zeelich')) out.push({ id: 'sc-mill', pending: true });
    return out;
  }
  // LAZY-REGIONS (src/game/regions.js): the areas built at startup besides Citadel — a new game's opening (the house,
  // the well) and where the autosave stands (its room and its chapter's areas). ?allregions builds every area.
  bootAreas() {
    if (/[?&]allregions\b/.test(location.search)) return ['*'];
    const out = ['house', 'well'];
    const n = this.newestSlot();   // (what Continue loads)
    let s = null; try { s = n == null ? null : migrateSave(store.get(slotKey(n))); } catch { s = null; }
    if (s) out.push(...this.saveAreas(s));
    return out;
  }
  // (CONTPEOPLE-2312: the paint a load waits for; with the tab in the background, where nothing is painted, at once)
  paint() { return CONTPEOPLE && this._loadingAreas ? paintSeen(nextPaint) : nextPaint(); }
  // builds the areas not built yet under the loading screen (a load, the benchmark); resolves when done (under the
  // tests' fixed stepping: at once)
  // (`shown`: the caller's own picture, up already, and hidden by the caller)
  buildAreas(ids, text = 'Loading…', shown = null) {
    if (!this.regions.missing(ids).length) return Promise.resolve();
    if (this.testFreeze) { for (const id of ids) this.regions.ensure(id, 'load'); return Promise.resolve(); }
    const card = shown || new ArriveCard(text, true); if (!shown && QUICK.title) this.coverPic = card;   // (CONTQUICK-2412: the benchmark's too)
    return this.regions.buildAsync(ids, 'load', async (i, n, gid, est) => { card.step(i, n, est); await this.paint(); }).finally(() => { if (!shown) { this.coverPic = null; card.hide(); } });
  }
  // the areas a save needs as it loads: the room it stands in and the areas of its chapter
  saveAreas(s) { return [...(s?.room ? [s.room] : []), ...(CHAPTER_AREAS[s?.flags?.chapterKey] || [])]; }
  // after an area's build (src/game/regions.js): its containers, travel points, cast, the story's things in it, its
  // lamps; containers searched before the game was loaded give again; the cast is placed again
  regionBuilt(gid, rooms) {
    lateKinds(gid);   // (FIRSTDRAW-2312)
    if (!this.regionsLive) return;   // (startup: the story's construction reads whatever is built by then)
    const P = this.physics, ids = Object.keys(rooms);
    this.regions.peek(() => {
      Object.assign(this.regionContainers ||= {}, buildRegionContainers(rooms, P));
      Object.assign(this.regionDress139 ||= {}, buildRegionDress139(rooms, P));
      for (const id of ids) travelRegion(this, id);
      this.addActors(true);   // (CONTQUICK-2412: an area's own build: everyone at once)
      Object.assign(this.regionNature142 ||= {}, buildRegionNature142(rooms, P, this.npcs));   // (NATURE-142, beside DRESS-139's but after the area's cast: its rocks keep off their walks)
      this.toys613?.build(rooms);   // (MAGIC-2: a hub's toys, last)
      this.story.decorate();
      this.spawnCrystals();
    });
    this.lightPool.collect();
    this.pruneGivers(ids);
    this._shadowWarm = true;   // (its kinds of shadow caster: depth programs at the next warm-up, warmScene)
  }
  // (after the story's waiting states went on the new area: regions.whenBuilt)
  regionReady(gid, rooms) {
    if (!this.regionsLive) return;
    this.story.regionBuilt?.(Object.keys(rooms));
    this.story.refreshCast();
    this.unfillDoors();
  }
  // NOTCHES-275: no chamfer by a door the story offers (physics.js unfillNear: within its trigger and 0.4 m); after each
  // area's build and once the story is up
  unfillDoors() { try { this.physics.unfillNear(this.story.doors()); } catch (e) { console.warn('unfillDoors', e); } }
  // POLY-RETRY (row 356; characters.js LATE_POLYS): models that came after their people were built in the stand-in: each
  // such person built again in the model (NPC.rebody), between frames of play (never in a talk or a film)
  rebodyLate() {
    const names = new Set(LATE_POLYS.splice(0)), wait = new Set();
    for (const n of this.npcs) if (n.rig?.standIn && names.has(n.rig.standIn)) { if (n.talking || n.listenTo) wait.add(n.rig.standIn); else n.rebody?.(); }
    if (wait.size) setTimeout(() => LATE_POLYS.push(...wait), 1000);   // (one in a conversation: a second later)
  }
  // the cast of an area just built: NPCs that waited for its spots go there, its enemies are made
  // (STUTTER-2212: always read without building: regionBuilt did, but a call from the story (life165.js, on the first room
  //  after a load; ballastra.js, balances.js) read `rooms.zeelich` and the like for the others' places and built up to ten
  //  areas on the spot. Someone whose area is not built waits hidden and is placed with its build, as at startup)
  addActors(all = false) {
    if (CASTPEEK) this.regions.peek(() => this.addActorsNow(all)); else this.addActorsNow(all);
  }
  addPerson(d) { const m = d.ambient ? new Resident(this, d) : new NPC(this, d); if (d.pending) m.setPresent(false); this.npcs.push(m); this._acWarm = true; return m; }   // (_acWarm, ARM-COST: their body profiles, ahead of their first poses)
  addActorsNow(all = false) {
    this._acWarm = true;
    // (CONTQUICK-2412: in play many at once wait in a line, latepeople2412.js)
    const defs = this.story.npcDefs(), is = new Map([...this.npcs].reverse().map((x) => [x.def.id, x])), wait = this.late.hold(defs.filter((d) => !is.has(d.id)), all);
    for (const d of defs) {
      const n = is.get(d.id);
      if (!n) { if (!wait.has(d.id)) this.addPerson(d); continue; }
      if (n.def.pending && !d.pending) { n.def = d; n.placeAt({ x: d.x, z: d.z, a: d.angle ?? 0, anim: d.anim ?? null }); n.setPresent(true); }
    }
    for (const d of this.story.enemyDefs()) {
      if (this.enemies.some((e) => e.def?.id === d.id)) continue;
      const e = createEnemy(this, d);
      this.enemies.push(e);
      if (this.killed.includes(e.id)) koGone(e);
    }
  }
  // (refillGivers keeps the keys of areas not built yet: the hero has not been there since the game was loaded, so
  //  once it is built its refillable containers give again, as they would have after any scene change elsewhere)
  pruneGivers(ids) {
    const here = this.where();
    this.searched = this.searched.filter((k) => {
      if (typeof k !== 'string' || !k.startsWith('giver:')) return true;
      const i = k.indexOf(':', 6), area = k.slice(6, i), id = k.slice(i + 1);
      if (!ids.includes(area) || area === here) return true;
      return this.giverOnce(this.regions.built(area)?.givers?.find((g) => g.id === id));
    });
  }
  // what Twinsen walks on, for the footsteps
  surfaceAt(p) {
    const R = this.room;
    if (R) return R.surface || ROOM_SURFACE[R.id] || 'stone';
    const W = this.world, gy = this.terrain.heightAt(p.x, p.z);
    if (p.y > gy + 0.25) return p.x < QUAY.x0 + 0.5 ? 'wood' : 'stone';  // the pier deck, steps, walls
    if (p.x > QUAY.x0 && p.x < QUAY.x1 && p.z > QUAY.z0 && p.z < QUAY.z1) return 'stone';
    if (streetDist(p.x, p.z) < 0.2 || Math.hypot(p.x - POI.village.x, p.z - POI.village.z) < 11) return 'stone';
    if (W.pathDist(p.x, p.z) < 1.7) return 'dirt';
    return 'grass';
  }
  // positional ambience: the well once the water is back, the station machinery when it runs, rooms with a hum
  soundSources() {
    const R = this.room, out = [];
    if (!R) {
      const W = this.world;
      if (this.flags.c1_water) out.push({ kind: 'water', x: W.well.x, z: W.well.z, r: 12 });
      if (W.station?.active) out.push({ kind: 'machine', x: W.station.bore.x, z: W.station.bore.z, r: 32 });
    } else {
      if (R.sounds) out.push(...R.sounds);
      const hum = ROOM_HUM[R.id];
      if (hum) out.push({ kind: hum, x: this.hero.pos.x, z: this.hero.pos.z, r: 1, vol: 0.6 });
    }
    return out;
  }
  // (COL-1: twelve in all, src/game/crystals.js; each id once)
  crystalCount() { return crystalsIn(this.collected).size; }
  applyCrystals() { this.hero.maxHp = 10 + this.crystalCount(); this.hero.hp = Math.min(this.hero.hp, this.hero.maxHp); }

  // ------------------------------------------------ rooms (interiors)
  // A scene change: the screen fades to black (0.35 s), the scene swaps, then it fades back in (0.35 s). Through a
  // door the hero walks on into it as the screen darkens and walks in on the other side as it clears, as in LBA2.
  // While black, the new scene's shaders compile (in parallel where the driver allows) and nothing is drawn until
  // they're ready, so the first frames of a room never stutter; the fade advances at most 0.1 s per real frame,
  // so even a slow first frame (buffer uploads) can't skip the fade-in.
  // LAZY-REGIONS: `need` names the rooms the scene change goes to; any not built yet are built while the screen is
  // black, under a loading card (the loading screen's look: "Arriving at Zeelich…" and a bar), before mid() runs.
  // TRAVEL-1: `then` (optional) takes over from the fade-in: called on the new scene's first frame, with the screen still
  // black (a journey's arrival film starts there: src/game/travelfilm.js). Not called when the area failed to load.
  startTransition(mid, need = null, then = null) {
    this.trans = { t: 0, mid, called: false, walk: !!this.walkNext, hold: false, need: need?.filter(Boolean) || null, then };
    this.walkNext = false;
    this.hud.prompt(null); // (the last room's prompt would otherwise come back with the new scene's first frames)
  }
  // the areas a scene change needs, built behind the black screen with the loading card; a failed build keeps the
  // player where he was (the card says so, then the screen clears on the old scene)
  arrive(T) {
    T.building = true; T.hold = true; T.holdT = performance.now();
    const card = (T.card = new ArriveCard(arriveText(T.need[0]))); this.title2412?.goes(T.need[0], { room: this.room?.id, flags: this.flags });
    this.regions.buildAsync(T.need, 'enter', async (i, n, gid, est) => { card.step(i, n, est); await nextPaint(); })
      .then(() => { T.built = true; T.long = true; })
      .catch((e) => { console.warn('area build failed', e); T.failed = true; card.fail(`${placeName(T.need[0])} could not be loaded. You stay here.`); })
      .finally(() => { T.building = false; T.holdT = performance.now(); if (T.failed) { this.doorCool = 3; setTimeout(() => { T.hold = false; }, 2200); } else T.hold = false; });
  }
  // FRAME-1: the fade is drawn frame by frame here, so the stylesheet's own 0.6 s opacity transition is off while it
  // runs (each write restarted that easing: at 60 fps the screen was only ~14 % dark when the room swapped, never
  // over ~25 %). The swap happens at exactly t = 0.35 (a frame that overshot it showed the swap, or the shader
  // hold's frame, through a part-transparent fade: BUG-WALL-T), so that frame and any hold after it are fully black.
  updateTransition(dt) {
    const T = this.trans;
    if (!T) return;
    if (this.state === 'pause') return;   // (P172: a fade waits under the pause menu)
    const f = $('#fade');
    f.style.transition = 'none';
    // (a freshly built area's shaders may take longer than a known one's: up to 20 s behind its card)
    // (TITLE-LOAD: a scene change's preparation runs here, a step per black frame (prepStep), and holds until it is done;
    //  the time-out counts from its end)
    if (T.hold) {
      f.style.opacity = 1; this._fadeOp = 1; T.held = true; T.heldAt = undefined;
      if (T.prep) { this.prepStep(T); T.holdT = performance.now(); return; }
      if (!T.building && performance.now() - T.holdT > (T.long ? 20000 : 4000)) T.hold = false;
      return;
    }
    // PERF-BATTERY: the first frame drawn after a hold stays fully black too. It is the new scene's first real frame
    // (its geometry's first draw, the static shadow cache, pieces that started moving leaving their batches): on the
    // user's arrival route the frames after the black came at 90 % fade and counted, and showed, as stalls in view
    // I-11: and the frames after it stay black while the GPU catches up with that first frame (its shadow cache build,
    // uploads, first draws: on the user's arrival route the frame AFTER the black one came at 150–200 ms, half in view):
    // while the last interval was over 50 ms, at most 3 more frames. (Under the tests' fixed stepping: one, as before.)
    if (T.held) {
      if (this.testFreeze || this._frameNo == null) { T.held = false; f.style.opacity = 1; this._fadeOp = 1; return; }
      if (T.heldAt == null) { T.heldAt = this._frameNo; T.heldT0 = performance.now(); }
      const k = this._frameNo - T.heldAt;
      // PERF-CPU: also while the last frame still rebuilt the static shadow cache, built batches or compiled a program (a
      // first visit: pieces that toggle on the area's first frames leave their shadow batch, the cache is redrawn: the
      // user's arrival showed that frame, 133 ms, in view), at most 6 frames in all
      // ROTATE-STALL: the reveal waits for the scene to be READY: the last frame drawn did none of that and sent nothing new
      // to the GPU (no geometry or texture made: _settleBusy), the GPU caught up (its interval ≤ 50 ms, as before for the
      // first 3 frames). The laptop's arrivals (0.42.0) still showed a frame in view of 117–250 ms right after the
      // black, the frame before it having rebuilt the shadow cache and made 7–29 geometries and 12–13 textures: the 6-frame
      // limit was reached, or those uploads were not counted as busy. A failsafe only, not a delay: revealed anyway after
      // REVEAL_MAX frames or REVEAL_MS (a scene that keeps uploading must not stay black). `revealReady = false`: as before.
      // (and the frame right after a busy one waits for its interval too: that frame's GPU work lands in the next interval)
      if (this._settleBusy) T.busyK = k;
      const busy = this.revealReady === false ? k <= 6 && this._settleBusy
        : (this._settleBusy || (this._lastRealMs > 50 && k - (T.busyK ?? -9) <= 2)) && k <= REVEAL_MAX && performance.now() - T.heldT0 < REVEAL_MS;
      if (k === 0 || (k <= 3 && this._lastRealMs > 50) || busy) { f.style.opacity = 1; this._fadeOp = 1; T.settled = k; return; }
      this._revealed = { k, ms: Math.round(performance.now() - T.heldT0), ready: !this._settleBusy };   // (the benchmark's and probes' record of the last reveal)
      T.held = false;
    }
    if (T.card && T.called) { T.card.hide(); T.card = null; }
    if (this._transBudget != null) { dt = Math.min(dt, this._transBudget); this._transBudget -= dt; }
    T.t += dt;
    if (T.t >= 0.35 && !T.called) {
      T.t = 0.35;
      if (T.need && !T.built && !T.failed && this.regions.missing(T.need).length && !this.testFreeze) { f.style.opacity = 1; this._fadeOp = 1; this.arrive(T); return; }
      if (T.need && this.testFreeze) for (const id of T.need) this.regions.ensure(id, 'enter');   // (tests' fixed stepping: at once)
      T.called = true;
      if (T.failed) { T.card?.hide(); T.card = null; }   // (stays where he was)
      else {
        T.mid(); this.warmPeople(); this.warmScene(T);
        if (BACKDOOR && this.hero) this.hero.heldBack = this.input.moveY < 0 ? this.input.moveN : -1;   // (BACKDOOR-2312: doors, stairs, gates, ladders: every one comes through here)
        // PERF-SUBMIT: the settle frames below for every scene change, not only after a shader hold. Without a hold (a
        // place visited before: nothing left to compile) the new scene's first frame — its static shadow cache, its
        // geometry's first draw — came in the fade's first visible frames: the swap happens inside a catch-up step
        // when frames run long (30 fps: two steps a frame), so the drawn step was already part-transparent, and the
        // GPU's catch-up landed on screen (the user's arrivals, plugged in: 117–133 ms in view right after the black)
        // TITLE-LOAD: and after a hold too. A shader warm-up with nothing left to compile ends at once where the driver
        // compiles in parallel (three's compileAsync resolves in the same task with KHR_parallel_shader_compile): the hold
        // was over before the next frame, which then went straight to the fade-in — no settle frame, no readiness check —
        // and drew the area's first update in view (the laptop's Low arrival after a preset change: +40 and +31
        // geometries, 67 ms, on the first frames in view)
        if (!this.testFreeze) { T.held = true; T.heldAt = undefined; f.style.opacity = 1; this._fadeOp = 1; return; }
      }
    }
    // TRAVEL-1: the scene is ready under the black (the settle frames above are done): `then` instead of the fade-in
    if (T.then && T.called && !T.failed) { const then = T.then; T.then = null; this.trans = null; f.style.opacity = ''; f.style.transition = ''; this._fadeOp = 1; if (WALL512 && T.walk) this.hero.resetMotion(); then(); return; }
    const op = T.t < 0.35 ? T.t / 0.35 : Math.max(0, 1 - (T.t - 0.35) / 0.35);
    f.style.opacity = op; this._fadeOp = op;
    if (T.t >= 0.7) { this.trans = null; f.style.opacity = ''; f.style.transition = ''; if (WALL512 && T.walk) this.hero.resetMotion(); }   // (WALL512: the walk's speed is not his when the scene is there)
  }
  // compile the new scene's shaders behind the black screen (not under the automated tests' fixed stepping)
  // PERF-2: once per scene and light/graphics state. The warm-up walks every mesh of the scene (~6 400) to work out
  // its program, ~70–130 ms of main-thread time on SwiftShader's CPU even when nothing is left to compile: on the
  // user's laptop the transition stalls (up to 200 ms) at every door. A state already warmed, with no program made
  // since (anything new compiled anywhere starts it over), needs nothing.
  // (ROOMWARM-1712: the new scene's people, a little ahead, under the black: their rounds and their bodies; nobody further than
  //  any scene reaches from where Twinsen lands. Nothing of the story's own runs here)
  warmPeople(sec = 0.6) {
    if (!ROOMWARM1712 || this.state !== 'play') return;
    const h = this.hero.pos, near = this.npcs.filter((n) => n.present && n.pos && (n.pos.x - h.x) ** 2 + (n.pos.z - h.z) ** 2 < 4900);
    if (!near.length) return;
    const dt = 1 / 30, R = this.story?.interiors?.rounds;
    try { for (let t = 0; t < sec && this.state === 'play'; t += dt) { if (this.room && !this.room.outdoor) R?.update(dt); for (const n of near) { if (n.ambient) { n.rig.update(dt, 0); n.sync?.(); } else n.update(dt); } } }   // (a resident's round is left as it is: only its body settles into what it is doing; with SLOWMO-1712 a stepped round left the terminal's queue not answering, tests/interior-life.mjs)
    catch (e) { console.warn('warmPeople', e); }
  }
  warmScene(T) {
    const R = this.renderer.renderer;
    // AUTO-QUALITY: the governor's commit knobs (shadow filter, lamps, shadows on/off) take effect here, behind the black:
    // their programs are made by the precompile below (its key changes with them), the depth and pass programs now
    // (WARM-309: and the behaviour menu's portraits, keyed on the shadow filter too — before, the next pause commit or the
    //  menu's first draw made them, when Auto's preparation had not: autoapply.js prepare; `?warm309=old`: as before)
    if (this.state === 'play' && this.autoQ?.commit('scene change')) { this._shadowWarm = true; warmPassPrograms(R, this.renderer.composer); if (WARM309) this.warmMenus(); }
    if (this.testFreeze || !R.compileAsync || this.state !== 'play') return;
    // TITLE-LOAD: the new area's preparation in steps, one per black frame (a hold: nothing is drawn meanwhile; the fade
    // and the loading card stay up and keep moving), each step timed (prepLog): its shadow batches, the texture layers
    // its draw batches read (in bounded slices), its draw batches, its geometry, the batch meshes made since, textures,
    // the shadow programs, then the shader warm-up. It all ran in the swap's frame: the laptop's Low arrival showed one
    // black frame of 667 ms, 391 ms of it the draw batches. The settle frames and the readiness check follow as before.
    // (stagedPrep false: all in this frame, as before — the A/B switch)
    const steps = this.prepSteps(T);
    if (this.stagedPrep === false) { for (const f of steps) while (f() === true); if (T.prepWait) { T.hold = true; T.holdT = performance.now(); T.prepWait.finally(() => { T.hold = false; }); T.prepWait = null; } return; }
    T.prep = steps; T.prepI = 0; T.hold = true; T.holdT = performance.now();
  }
  // the steps of an area's preparation behind the black (warmScene): functions run one per black frame
  prepSteps(T) {
    const R = this.renderer.renderer, root = this.room?.group || this.world.root, S = [];
    const log = (this.prepLog ??= []), area = this.room?.id || 'citadel';
    // (ARRIVAL-STEPS: each entry also counts the shader programs the step made — p — and is numbered — i)
    const P0 = () => R.info.programs?.length ?? 0, put = (k, t0, p0) => { log.push({ area, k, ms: Math.round(performance.now() - t0), p: P0() - p0, i: (this._prepN = (this._prepN || 0) + 1) }); if (log.length > 300) log.shift(); };
    const stepT = (k, f) => S.push(() => { const t0 = performance.now(), p0 = P0(); f(); put(k, t0, p0); });
    // (FRAME-1: its geometry too, in the black, the shadow batches included: they are built on the area's first update,
    //  which used to come later, so a house's 4.5 MB of batches went up on the first frame shown)
    // ARRIVAL-STEPS: the shadow batches and the draw batches in slices of at most PREP_SLICE_MS a black frame (a slice
    // ends after the piece or cell that crosses it), staged here so the frame's own update does not build them at once
    // (the user's GTX 1050 on battery: black frames of 116 ms — shadow batches — and 264 ms — draw batches — in one step)
    // (stagedBatches false: each in one step, as before — the A/B switch)
    const staged = this.stagedBatches !== false;
    const sliceT = (k, f) => S.push(() => { const t0 = performance.now(), p0 = P0(); this.drawBatch.unit = this.shadowCull.unit = this._prepUnit = null; const more = f(); put(k, t0, p0); const u = this._prepUnit?.unit || this.drawBatch.unit || this.shadowCull.unit; if (u) log[log.length - 1].u = u; return more; });
    if (staged && this.shadowCull.stage(root)) {
      let lit = false;
      sliceT('shadow batches', () => {
        if (!lit) { lit = true; this.lightPool.update(this.hero.pos); }
        const more = this.shadowCull.slice(root, PREP_SLICE_MS);
        if (!more && this.shadowCull.areas.has(root)) this.shadowCull.update(root, this.camera, this.hero.pos);   // (its first update, as the one-step build had)
        return more;
      });
    } else stepT('shadow batches', () => { this.lightPool.update(this.hero.pos); if (!this.shadowCull.areas.has(root)) this.shadowCull.update(root, this.camera, this.hero.pos); });
    // FIRST-BUILD (Test Lab finding 4, region-entry: a first visit's 6–11 new programs were compiled at the end of the
    // preparation, the hold waiting for them): on a first visit the area's programs are started now, right after its
    // lamps are chosen, so where the driver compiles in parallel (KHR_parallel_shader_compile: the laptop) they compile
    // while the steps below run. The warm-up step at the end stays: it compiles what the draw batches added (their
    // materials) and waits for all of it, as before. Without that extension three compiles them when first used: the
    // same work as before, at the end. (earlyWarm: true always, false never — A/B and probes; unset: where the extension is)
    if (!this.drawBatch.has(root) && R.compileAsync && (this.earlyWarm === true || (this.earlyWarm !== false && R.extensions?.has?.('KHR_parallel_shader_compile')))) {
      if (staged) { let W = null; sliceT('shader warm-up (early)', () => { W ??= this.renderer.precompileParts([root]); const U = (this._prepUnit = {}); return !runFor(W, PREP_SLICE_MS, U).done; }); }   // (ARRIVAL-STEPS: in parts; nothing waits for it)
      else stepT('shader warm-up (early)', () => { this.renderer.precompile().catch(() => {}); });
    }
    if (!this.drawBatch.has(root) && this.drawBatch.enabled) {
      // (the texture layers the batches will read — a canvas read back each — at most LAYER_SLICE_MS a frame)
      const it = warmLayers(root, this.drawBatch.arrays && this.drawBatch.fold); let more = true;
      S.push(() => { const t0 = performance.now(), p0 = P0(); while (more && performance.now() - t0 < (staged ? PREP_SLICE_MS : LAYER_SLICE_MS)) more = !it.next().done; put('texture layers', t0, p0); return more; });   // (true: again next frame)
      if (staged) sliceT('draw batches', () => (this.drawBatch.stage(root) ? this.drawBatch.slice(root, PREP_SLICE_MS) : false));   // (ARRIVAL-STEPS: in slices)
      else stepT('draw batches', () => this.drawBatch.update(root));   // (RENDER-INV: the area's draw batches, before the upload)
    } else if (staged) sliceT('draw batches back', () => { if (LOOK613.on) hourLook(root); return this.drawBatch.readmitSlice(root, PREP_SLICE_MS); });   // (ARRIVAL-STEPS: in slices; PERF-RESEARCH-613 §13: the open air's lamp glass dimmed again first — a room restored it)
    else stepT('draw batches back', () => { if (LOOK613.on) hourLook(root); this.drawBatch.readmit(root); });   // (PERF-CALLS: pieces that left on the last visit and are back as they were)
    // (ROTATE-STALL: Citadel once more on its first entry in play — it was sent at startup, and what was made since (a
    //  harbour piece, a draw-batch cell rebuilt during the title or the opening) went up on the first street frames that
    //  looked at it: the Follow camera's first sweep, 126 and 26 vertices)
    // (in GEO_PARTS parts of the area's children, a black frame each, then whatever is left: startup's way for Citadel)
    stepT('geometry', () => { if (root === this.world.root && this.state === 'play' && !this._citadelAgain && this.skelUp !== false) { this._citadelAgain = true; this._uploaded?.delete(root); } });
    { let kids = null;
      for (let c = 0; c < GEO_PARTS; c++) stepT('geometry', () => { if (this._uploaded?.has(root)) return; kids ??= [...root.children]; this.uploadGeometry(root, new Set(kids.slice(Math.floor((c * kids.length) / GEO_PARTS), Math.floor(((c + 1) * kids.length) / GEO_PARTS)))); });
      stepT('geometry', () => this.uploadGeometry(root)); }
    // ARRIVAL-STEPS: the pieces the hold's frames moved (a mill, a boat) leave their draw batches here, the world matrices
    // brought up to date first (nothing is drawn in the hold, so they were not), their cells rebuilt in slices — on the
    // first frame drawn, they left and their cells were rebuilt in that frame (46–67 pieces on the arrivals here). The
    // batch meshes this remade go up in the next step. (Their shadow batches: the next frame's own update.)
    if (staged && this.drawBatch.enabled && this.settleOn !== false) {   // (settleOn false: no settle — A/B)
      let first = true;
      sliceT('draw batches settle', () => {
        const t0 = performance.now();
        if (first && this.drawBatch.settleSlice(root, PREP_SLICE_MS)) return true;
        first = false;   // (then the shadow batches' own settle, in the time left and the next frames)
        return this.shadowCull.settleSlice(root, Math.max(1, PREP_SLICE_MS - (performance.now() - t0)));
      });
    }
    // (TITLE-LOAD: every visit, the batch meshes made or remade since the area's geometry was sent)
    // (ARM-COST: the body profiles ARM-CLEAR needs of the people here, made now in slices, not at each one's first pose in view)
    this._acWarm = true;
    S.push(() => { const t0 = performance.now(), p0 = P0(), more = this.warmArms(PREP_SLICE_MS); put('arm profiles', t0, p0); return more; });
    stepT('batch meshes', () => this.uploadBatches(root));
    stepT('textures', () => { this.uploadTextures(root); this.uploadExtras(root); });   // (ROTATE-STALL: what the area's first frame still made)
    stepT('shadow programs', () => { if (this._shadowWarm) { this._shadowWarm = false; this.warmShadows(); } });   // (LAZY-REGIONS: an area built since the last warm-up)
    // compile the new scene's shaders behind the black screen (not under the automated tests' fixed stepping)
    // PERF-2: once per scene and light/graphics state. The warm-up walks every mesh of the scene (~6 400) to work out
    // its program, ~70–130 ms of main-thread time on SwiftShader's CPU even when nothing is left to compile: on the
    // user's laptop the transition stalls (up to 200 ms) at every door. A state already warmed, with no program made
    // since (anything new compiled anywhere starts it over), needs nothing.
    // ARRIVAL-STEPS: in parts of at most PREP_SLICE_MS a black frame (renderer.precompileParts: the same programs), then
    // the wait for the driver as before
    let W = null, wkey = null;
    const warm = () => {
      const t0 = performance.now(), warmed = (this._warmed ??= new Map());
      if (!W) {
        this.lightPool.update(this.hero.pos);
        const lights = {};
        this.scene.traverseVisible((o) => { if (o.isLight) { const k = o.type + (o.castShadow ? '+s' : ''); lights[k] = (lights[k] || 0) + 1; } });
        wkey = [this.room?.id || 'citadel', this.gfxQ(), this.settings.visual, R.shadowMap.enabled, R.shadowMap.type, JSON.stringify(lights)].join('|');
        if (warmed.get(wkey) === R.info.programs.length) return false;
        if (!staged) { T.prepWait = this.renderer.precompile().catch(() => {}).finally(() => { warmed.set(wkey, R.info.programs.length); this.uploadExtras(root, true); }); return false; }
        W = this.renderer.precompileParts([root]);
      }
      const r = runFor(W, Math.max(1, PREP_SLICE_MS - (performance.now() - t0)), (this._prepUnit = {}));
      if (!r.done) return true;
      T.prepWait = this.renderer.whenReady(r.value).catch(() => {}).finally(() => { warmed.set(wkey, R.info.programs.length); this.uploadExtras(root, true); });
      return false;
    };
    sliceT('shader warm-up', warm);
    return S;
  }
  // TITLE-LOAD: the next step of the area's preparation (updateTransition's hold: one per black frame). After the last,
  // the hold lasts while the shader warm-up runs (its time-out as before), or ends
  prepStep(T) {
    if (T.prepI < T.prep.length) { TEXARRAY.later = true; try { if (T.prep[T.prepI]() !== true) T.prepI++; } finally { TEXARRAY.later = false; } return; }   // (a step that returns true runs again next frame; `later`: TEXGROW-2312, the arrays' question at the end)
    T.prep = null;
    const p = T.prepWait; T.prepWait = null;
    if (p) p.finally(() => { checkArrays(); if (this.trans === T) T.hold = false; }); else { checkArrays(); T.hold = false; }
  }
  // TITLE-LOAD: one render of the title's view with only `part` of root's children shown, into a scratch target, the
  // shadow map not redrawn (prepare's first draws in parts). Everything else is as the frame has it; put back after.
  drawPart(root, part) {
    const R = this.renderer.renderer, C = this.renderer.composer;
    if (!C || this.testFreeze) return;
    const out = [], prevT = R.getRenderTarget(), au = R.shadowMap.autoUpdate;
    for (const k of root.children) if (!part.has(k) && k.visible) { k.visible = false; out.push(k); }
    try { R.shadowMap.autoUpdate = false; R.setRenderTarget(C.renderTarget2); R.render(this.scene, this.camera); }
    catch (e) { console.warn('first draws', e); }
    finally { R.setRenderTarget(prevT); R.shadowMap.autoUpdate = au; for (const k of out) k.visible = true; }
  }
  // FIRST-BUILD: the rooms play may start in, built at startup (bootAreas): the house (New Game) and the newest save's
  // room (Continue), each once; Citadel is prepared on its own
  startRoots() {
    const ids = ['house'];
    const n = this.newestSlot();
    try { const s = n == null ? null : migrateSave(store.get(slotKey(n))); if (s?.room && !ids.includes(s.room)) ids.push(s.room); } catch { /* (an unreadable save: the house only) */ }
    const out = [];
    for (const id of ids) { const g = this.regions.built(id)?.group; if (g && g !== this.world.root && !out.includes(g)) out.push(g); }
    return out;
  }
  // FIRST-BUILD: one render of an area that is not on show (`root`, a room's group) into a scratch target, the shadow map
  // not redrawn, nothing culled: its geometry is sent to the GPU and drawn once (the driver's first-draw work), as
  // drawPart does for Citadel's parts. Citadel is hidden meanwhile; everything is put back.
  drawArea(root) {
    const R = this.renderer.renderer, C = this.renderer.composer, W = this.world.root;
    if (!C || !root || this.testFreeze) return;
    const vis = root.visible, wvis = W.visible, culled = [], prevT = R.getRenderTarget(), au = R.shadowMap.autoUpdate;
    try {
      root.visible = true; W.visible = false;
      root.traverseVisible((o) => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { o.frustumCulled = false; culled.push(o); } });
      R.shadowMap.autoUpdate = false; R.setRenderTarget(C.renderTarget2); R.render(this.scene, this.camera);
    } catch (e) { console.warn('area first draws', e); }
    finally { R.setRenderTarget(prevT); R.shadowMap.autoUpdate = au; for (const o of culled) o.frustumCulled = true; root.visible = vis; W.visible = wvis; }
  }
  // TITLE-LOAD: the area's draw-batch meshes three has not uploaded yet (made or remade since its geometry was sent:
  // cells rebuilt for pieces that left or came back), sent now — in a black frame, not on the first frame that looks at
  // them (the laptop's Low arrival: +40 and +31 geometries on the first frames in view). three marks a geometry it has
  // uploaded with a 'dispose' listener (WebGLGeometries); the upload is uploadGeometry's draw-less render of just those.
  uploadBatches(root) {
    if (!root || this.testFreeze || !this.drawBatch?.enabled) return 0;
    const fresh = new Set();
    for (const m of this.drawBatch.allMeshes(root)) if (m.parent === root && m.geometry && !m.geometry._listeners?.dispose?.length) fresh.add(m);   // (PERF-167 B: the far batches hidden now too)
    // (ARRIVAL-STEPS: and the shadow batches rebuilt since — pieces the hold's frames moved left them — not on the first frame)
    if (this.stagedBatches !== false) for (const m of this.shadowCull.areas.get(root)?.proxies || []) if (m.parent === root && m.geometry && !m.geometry._listeners?.dispose?.length) fresh.add(m);
    if (!fresh.size) return 0;
    return this.uploadGeometry(root, fresh, true);
  }
  // FRAME-1: every geometry under `root` (hidden parts too) and everything shown is sent to the GPU now, instead of on
  // the first frame that shows it. Left to that frame, the street at Medium uploaded 17 MB mid-play as the camera
  // first turned onto the harbour and the town, up to 4.4 MB in one frame. Called behind the loading screen (Citadel)
  // and in a scene change's black frame (each room/region once). three uploads an object's buffers while it builds
  // the frame's render list (before any draw), so: one render with nothing culled and the draw step itself switched
  // off (no draw call, no shader chosen or compiled, no texture bound; the shadow map is not redrawn). The lights keep
  // their state (nothing that was off is counted on), and everything is put back.
  // (`part`: only those children of root, the others hidden meanwhile — startup sends Citadel up in parts with a
  //  paint between them; root is marked done by a call without a part)
  uploadGeometry(root, part = null, force = false) {
    const R = this.renderer.renderer, C = this.renderer.composer, S = this.scene;
    const done = (this._uploaded ??= new WeakSet());
    if (!C || !root || (done.has(root) && !force) || this.testFreeze) return 0;
    for (let p = root; p; p = p.parent) if (!p.visible) return 0;   // (not on show any more: next time)
    if (!part && !force) done.add(root);
    const t0 = performance.now(), g0 = R.info.memory.geometries, lit = new Set(), shown = [], off = [], culled = [], out = [];
    S.traverseVisible((o) => { if (o.isLight) lit.add(o); });
    if (part) for (const k of root.children) if (!part.has(k) && k.visible) { k.visible = false; out.push(k); }
    for (const r of part || [root]) r.traverse((o) => { if (!o.visible && !o.isLight) { o.visible = true; shown.push(o); } });
    S.traverseVisible((o) => {
      if (o.isLight) { if (!lit.has(o)) { o.visible = false; off.push(o); } return; }
      if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { o.frustumCulled = false; culled.push(o); }
    });
    const prevT = R.getRenderTarget(), au = R.shadowMap.autoUpdate, draw = R.renderBufferDirect;
    try { R.shadowMap.autoUpdate = false; R.renderBufferDirect = () => {}; R.setRenderTarget(C.renderTarget1); R.render(S, this.camera); }
    catch (e) { console.warn('geometry upload', e); }
    finally {
      R.renderBufferDirect = draw; R.setRenderTarget(prevT); R.shadowMap.autoUpdate = au;
      for (const o of culled) o.frustumCulled = true;
      for (const o of off) o.visible = true;
      for (const o of shown) o.visible = false;
      for (const o of out) o.visible = true;
    }
    (this.uploadLog ??= []).push({ root: this.room?.id || 'citadel', ms: Math.round(performance.now() - t0), newGeometries: R.info.memory.geometries - g0 });
    return R.info.memory.geometries - g0;
  }
  // ROTATE-STALL: the textures an area's first frame still made in that frame (the arrival route, SwiftShader counts: the
  // Hamalayi's first frame made 13: its tree batches' data textures — BatchedMesh's matrices / indirect / colours, 6–20
  // texels square, one set per batch, made on its first draw — and the terrain's painted tiles, held in its shader's own
  // uniforms, which uploadTextures (material slots) does not see), the people's bone textures (uploadSkeletons). Sent now,
  // in the scene change's black frame; `compiled`: again once its programs exist (the uniforms of a material whose
  // shader is made by onBeforeCompile are known to three only then). The same textures; nothing drawn.
  uploadExtras(root, compiled = false) {
    if (!root || this.testFreeze || this.skelUp === false) return 0;
    const R = this.renderer.renderer, P = R.properties, tex = new Set(), add = (t) => { if (t?.isTexture && !t.isRenderTargetTexture) tex.add(t); };
    root.traverse((o) => {
      if (o.isBatchedMesh) { add(o._matricesTexture); add(o._indirectTexture); add(o._colorsTexture); }
      for (const m of [].concat(o.material || [])) {
        for (const k in m) add(m[k]);
        const U = m.uniforms || (compiled ? P.get(m).uniforms : null);
        if (U) for (const k in U) add(U[k]?.value);
      }
    });
    for (const t of tex) { try { R.initTexture(t); } catch (e) { console.warn('texture upload', e); } }
    return tex.size + this.uploadSkeletons();
  }
  // ROTATE-STALL: every skinned body's bone texture (three makes it, and the GPU its storage, on the body's first draw:
  // the street's Follow-camera sweep allocated six 12×12 float textures in frames in view, one per person first looked
  // at) made and sent now: at the end of the loading and in a scene change's black frame. Hidden people included (their
  // bodies are under the scene, not under an area). The same texture three would make; it is refreshed every frame anyway.
  uploadSkeletons() {
    const R = this.renderer.renderer, done = (this._boneUp ??= new WeakSet());
    if (this.testFreeze || this.skelUp === false) return 0;   // (skelUp false: as before, the A/B switch)
    let n = 0;
    this.scene.traverse((o) => {
      const S = o.isSkinnedMesh ? o.skeleton : null;
      if (!S || done.has(S)) return;
      done.add(S);
      try { if (S.boneTexture === null) S.computeBoneTexture(); R.initTexture(S.boneTexture); n++; } catch (e) { console.warn('bone texture', e); }
    });
    return n;
  }
  // LAZY-REGIONS: an area built after startup sends its textures to the GPU in its black frame too (startup does
  // Citadel's in prepare), not on the first frames shown
  uploadTextures(root) {
    const R = this.renderer.renderer, done = (this._texUp ??= new WeakSet());
    if (!root || done.has(root) || this.testFreeze) return;
    done.add(root);
    const tex = new Set();
    root.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k of TEX_SLOTS) if (m[k]?.isTexture) tex.add(m[k]); });
    for (const t of tex) R.initTexture(t);
  }
  // The shadow pass's depth programs (one per kind of caster: side, texture/alpha test, instanced, batched, skinned)
  // are not compiled by precompile(); left alone they compile on the first frame that casts with each kind. Here a
  // tiny copy of every kind found in the scene (with its own material) is cast into a throwaway shadow map once
  // (PERF-ARRIVAL: also the casters the shadow culling has switched off or merged for now: engine/warmup.js).
  // (TITLE-LOAD: `range` [from, to): only those kinds, in warmup.js's order — the loading screen does them a few at a time)
  warmShadows(range = null) {
    const R = this.renderer.renderer, C = this.renderer.composer;
    if (!R.shadowMap.enabled || !C) return 0;
    const may = new Set();
    for (const A of this.shadowCull?.areas.values() ?? []) { for (const M of A.members) may.add(M.o); for (const M of A.solo) may.add(M.o); }
    return warmShadowPrograms(R, C.renderTarget2, this.scene, this.camera, this.env.sun.target.position, (o) => may.has(o), range);
  }
  // PERF-167 A: the same for stand-in lights (another profile's light pool and shadows: autoapply.js prepare), drawn apart
  // from the scene's lights and the sun's shadow map and its cache; `range` as above
  warmShadowsFor(lights, range) {
    const R = this.renderer.renderer, C = this.renderer.composer;
    if (!C) return 0;
    const may = new Set();
    for (const A of this.shadowCull?.areas.values() ?? []) { for (const M of A.members) may.add(M.o); for (const M of A.solo) may.add(M.o); }
    const SC = this.shadowCache; if (SC) SC.pass = true;
    try { return warmShadowPrograms(R, C.renderTarget2, this.scene, this.camera, null, (o) => may.has(o), range, lights); } finally { if (SC) SC.pass = false; }
  }
  // PERF-OWP (the UHD 630, ANGLE on D3D11): the container's glint (containers.js ContainerCues) and the speaker's bubble
  // are sprites hidden until they are needed. Their programs are linked in the warm-up, but the driver finishes a
  // program on its first real draw: the first glint shown after an arrival in Zeelich took one 47–49 ms draw, a 67 ms
  // frame in view (7 of 8 cold arrivals). One draw of each through the game's own render (its scene, passes and targets:
  // a draw into a scratch target alone left 2 of 4 runs slow), a speck 2 m in front of the camera, under a pixel, while
  // the loading screen is up: 0 of 4 slow after. (warmSpritesOff: as before — the A/B switch)
  warmSprites() {
    if (this.warmSpritesOff || !this.renderer.composer) return;
    const mats = [this.cues?.sprites?.[0]?.material, this.bubble?.material].filter(Boolean);
    if (!mats.length) return;
    const cam = this.camera, fwd = cam.getWorldDirection(new THREE.Vector3()), sps = [];
    for (const [i, m] of mats.entries()) { const sp = new THREE.Sprite(m); sp.position.copy(cam.position).addScaledVector(fwd, 2 + i * 0.1); sp.scale.setScalar(1e-4); sp.frustumCulled = false; this.scene.add(sp); sps.push(sp); }
    try { this.renderer.render(); } catch (e) { console.warn('sprite warm-up', e); } finally { for (const sp of sps) this.scene.remove(sp); }
  }
  // PERF-ARRIVAL: the behaviour menu's portraits (their own scene and lights, drawn straight to the screen) compiled
  // their programs the first time Ctrl was held in play
  warmMenus() {
    const R = this.renderer.renderer, B = this.behMenu;
    if (!B?.scene || !R.compile) return;
    const prev = R.getRenderTarget();
    try { R.setRenderTarget(null); R.compile(B.scene, B.cam); } catch (e) { console.warn('menu warm-up', e); } finally { R.setRenderTarget(prev); }
  }

  // PERF-BATTERY: battery (true) or mains (false): the battery profile on or off within the preset, its shader variants
  // prepared before the next frame is drawn (as a preset change; the last frame stays up meanwhile). Returns whether
  // anything changed. (Also the benchmark's comparison and the tests: game.setBattery(true).)
  setBattery(on) {
    if (!this.renderer.setBattery(!!on)) return false;
    this.autoQ?.onPower(!!on);   // (AUTO-QUALITY: this machine's state for the new power source, or one tier)
    this.syncLamps();   // (PERF-BATTERY-2: the light pool's size and fades; its programs are prepared with the rest below)
    if (this.preparing || !this.lightPool) this._powerWarm = true; else this.warmGraphics();
    this.fit?.reset();
    if (this.screen === 'settings') this.syncSettingsUI();
    return true;
  }
  // PERF-HIGH: the shadow batches' cell size for the preset (engine/shadowcull.js cellFor). A change rebuilds the shadow
  // batches of the area on show on its next frame (inside the preset change's shader hold), other areas' on their next
  // visit. Only on a preset change.
  syncShadowCells() { this.shadowCull?.setCell(cellFor(this.settings.qualityAuto ? 'high' : this.settings.quality)); }   // (AUTO-QUALITY: Auto keeps High's cells: no rebuild when its knobs move)
  // the light pool for the preset and the power state (engine/lightpool.js poolSize: on battery at Medium/High, the 2
  // lamps nearest the hero, faded; otherwise the preset's 2/4/8)
  syncLamps() {
    const L = this.lightPool; if (!L) return;
    L.setSize(this.lampCount());
    L.setFade(this.lampFade());
  }
  // (AUTO-QUALITY: under Auto the governor's lamp count — as last committed — with the battery profile's cap; a preset's
  //  2 / 4 / 8 otherwise)
  lampCount() {
    const bat = this.renderer.battery && this.renderer.batteryCuts && !this.renderer.retro;   // (LOOK-FIRST: no battery cut)
    if (this.autoQ?.on()) return this.lampCountFor(this.autoQ.gov.knobs());
    return poolSize(shownKey(this), bat);   // (WARM-309: the preset on show; LOW-613: the menu's Low's own row)
  }
  // (PERF-167 A: the same for any profile's knobs — Auto's next rung prepared before it is applied: autoapply.js prepare)
  lampCountFor(K) { const bat = this.renderer.battery && this.renderer.batteryCuts && !this.renderer.retro, n = K.lamps; return bat && K.shadows ? Math.min(n, BATTERY_LAMPS) : n; }
  lampFade() { return this.renderer.battery && this.renderer.batteryCuts && !this.renderer.retro && (this.autoQ?.on() ? !!this.autoQ.gov.knobs().shadows : shownKey(this) !== 'low'); }   // (LOW-613: the new Low has shadows)
  // what the current preset does, for the benchmark's report
  graphicsConfig() {
    const R = this.renderer, W = this.world;
    return { battery: R.batteryProfile(), shadowFilter: (R.hwShadows ? ['4 hardware reads (battery)', 'PCF 9 hardware reads', 'PCF soft 9 hardware reads', 'VSM'] : ['5 reads (battery)', 'PCF', 'PCF soft', 'VSM'])[R.renderer.shadowMap.type] ?? '?', minScale: R.minDyn(), pr: R.pixelRatio(), msaa: R.composer?.renderTarget1?.samples ?? 0, fxaa: !!R.fxaa?.enabled, edgeAA: (R.output?.uniforms.edgeAA?.value || 0) > 0, sharpen: +(R.output?.uniforms.sharpen?.value || 0).toFixed(2), shadows: R.renderer.shadowMap.enabled, shadowMap: this.env?.sun?.shadow?.mapSize?.x ?? 0,
      bloom: !!R.bloom?.enabled, lamps: this.lightPool?.lights.length ?? 0, smallFar: W?.detail?.smallFar ?? '?', treeNear: W?.detail?.treeNear ?? '?' };
  }
  // after a graphics change (preset: lamp count, shadows): the new shader variants compile before the next frame
  // is drawn (the last frame stays on screen meanwhile, at most 4 s), instead of stalling the first frame
  // (PERF-ARRIVAL: under the automated tests' fixed stepping too, without the hold: the programs are made the same way,
  //  so a test measures the compiles a player would get; the post-processing passes and menus included)
  warmGraphics() {
    const R = this.renderer.renderer;
    if (this.preparing || !R.compileAsync || !this.lightPool) return;
    const hold = this.testFreeze ? null : (this.gfxHold = { t: performance.now() });
    this.warmShadows();
    warmPassPrograms(R, this.renderer.composer);
    this.renderer.warmTargets();   // (PERF-200: bloom's targets, if it just came on, made now under the hold, not on the next frame shown)
    this.warmMenus();
    this.lightPool.update(this.state === 'title' || this.state === 'loading' ? this.camera.position : this.hero.pos);
    this.renderer.precompile().catch(() => {}).finally(() => { if (hold && this.gfxHold === hold) this.gfxHold = null; });
  }
  // the hero walks on through the door (fading out), and in from the doorway (fading in)
  transWalk(dt) {
    const h = this.hero, T = this.trans;
    if (!T.walk || T.hold || h.dead) return;
    if (T.called && T.still) { h.vel.set(0, 0); h.fwdSpeed = 0; h.speed = 0; return; }   // (BUNKDOOR-2212, story/ihomes.js: he stands where he came out)
    if (WALL512 && T.called && T.held) { h.vel.set(0, 0); h.fwdSpeed = 0; h.speed = 0; return; }   // (WALL512: the black settle frames, above: still)
    const sp = 2.2 * (T.called ? Math.min(1, 1.6 - (T.t - 0.35) / 0.35) : 1);   // (slows to a stop as the screen clears)
    const dx = Math.sin(h.angle) * sp * dt, dz = Math.cos(h.angle) * sp * dt;
    // never off a ledge (WALL512: nor into the sea; 0.6 m ahead and to either side, at any frame rate — it was 8 frames)
    const y0 = h.pos.y, P = this.physics;
    let ok;
    if (WALL512) {
      const sx = Math.sin(h.angle), sz = Math.cos(h.angle);
      ok = [[0.3, 0], [0.6, 0], [0.6, 0.25], [0.6, -0.25]].every(([f, l]) => { const gi = P.groundInfo(h.pos.x + sx * f + sz * l, h.pos.z + sz * f - sx * l, y0 + 0.6); return gi.h > y0 - 0.6 && !(gi.h < WATER_FLOOR && !gi.brick); });
    } else ok = P.groundAt(h.pos.x + dx * 8, h.pos.z + dz * 8, y0 + 0.6) > y0 - 0.6;
    if (ok) { P.move(h, dx, dz); P.fall(h, dt); }
    h.vel.set(dx / dt, dz / dt);
    h.speed = sp;
    h.rig.play('walk'); h.rig.update(dt, sp); h.sync();
  }

  enterRoom(id, spawn = null, instant = false, quiet = false) {
    const go = () => {
      // (LAZY-REGIONS: built now if nothing built it before — the black screen of a scene change, a story scene, a
      //  test; a door or a travel builds it ahead, under its loading card: startTransition's `need`)
      const R = this.rooms[id];
      if (!R) { console.warn('no such room', id); this.doorCool = 3; return; }
      if (typeof spawn === 'function') spawn = spawn(R);
      if (this.room) this.room.group.visible = false;
      this.room = R;
      this.resetFaces();   // (FACE-1: a scene change: faces neutral, gazes let go)
      this.regions.activate(id);
      // (TEX-1712: on the first entry, what the story put in the room since it was built, at the room's scales; before
      //  its first draw: engine/tex1712.js)
      if (!R.tex1712) R.tex1712 = retile(R.group, id, { fresh: true }) || true;
      R.group.visible = true;
      R.resetCut?.();   // (CUT-RESTORE: a room's cut-away, a porch's fade, start from where he lands: lba1room.js, zeelich.js)
      R.lights.forEach((l) => { l.intensity = l.userData.base; });
      this.world.root.visible = false;
      if (R.outdoor) { this.env.setInterior(false); this.env.setRegion(R.env); } else { this.env.setRegion(null); this.env.setInterior(true, R.indoor); if (R.void) this.env.scene.background = R.void; }   // (ROOM-LIGHT: a room lit by its own lamps dims the daylight fill, R.indoor)
      this.renderer.setGrade?.(R.grade, R.gradeTint);   // (WA-13 follow-up: an area's own palette)
      // (a story exit may name only the room, { room }: then the room's own spawn — never a position without x/z)
      if (spawn?.still && this.trans) this.trans.still = true;   // (BUNKDOOR-2212: no walk on from this landing)
      const sp = this.clearOfDoors(spawn && Number.isFinite(spawn.x) && Number.isFinite(spawn.z) ? spawn : R.spawn, R);
      const h = this.hero;
      this.resetCombat();
      h.pos.set(sp.x, this.spotFloor(sp), sp.z);   // (LOAD-ROOF: a load's saved floor, else the highest surface)
      h.angle = sp.a ?? 0;
      h.vy = 0; h.onGround = true; h.vel?.set(0, 0);
      if (WALL512) h.resetMotion();   // (and Classic's forward speed: he arrives standing)
      h.reanchor = true;   // (CAM-DOORS: a direction held through the door keeps his way: Hero.inputYaw)
      this.lastSafe = LOADROOF_OLD ? { x: sp.x, z: sp.z } : { x: sp.x, z: sp.z, y: h.pos.y };
      this.camRig.setIso(R.outdoor ? null : R);
      this.doorCool = 1;
      this.audio.setPlace?.(R.outdoor ? (id === 'zeelich' || id === 'hamalayi' || R.sky ? 'sky' : 'island') : id.startsWith('c3') || id === 'well' || id.startsWith('sewer') ? 'under' : 'interior');
      this.refillGivers();   // (CONTAINERS-2: a new visit, the containers here give again)
      if (quiet) return; // (a cinematic changing scenes: its music, its own story, no save mid-scene)
      this.audio.setMood(R.music || ROOM_MUSIC[id] || 'citadel');
      this.story.onEnterRoom(id);
      if (this.state !== 'title') this.save(false);
    };
    if (instant) go(); else this.startTransition(go, [id]);
  }

  // BUILD-STAMP (the user, 5.11: "show the update's date and time in the game, I open it from the link and am not sure
  // it's the newest"): when this copy was published (src/build-stamp.js, local time), on the title screen and in the
  // pause menu; and a check of the published stamp (not from the cache): a newer one says "reload the page".
  showBuilt() {
    const d = new Date(BUILT), p2 = (n) => String(n).padStart(2, '0');
    const when = isNaN(d) ? BUILT : `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
    const text = `Updated ${when}`;
    const v = document.querySelector('#ver');
    if (v) v.textContent = `v${this.version} · ${text}`;
    const pause = document.querySelector('#pause');
    let pv = document.querySelector('#pause-ver');
    if (pause && !pv) { pv = document.createElement('div'); pv.id = 'pause-ver'; pv.style.cssText = 'position:absolute;right:12px;bottom:8px;font-size:12px;opacity:.6'; pause.appendChild(pv); }
    if (pv) pv.textContent = text;
    if (typeof fetch !== 'function' || location.protocol === 'file:') return;
    fetch(new URL('build-stamp.js', import.meta.url).href + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((s) => {
      const m = /BUILT = '([^']+)'/.exec(s);
      if (!m || !(new Date(m[1]) > d)) return;
      const note = ' · A newer version is out: reload the page';
      if (v) { v.textContent += note; v.style.opacity = '1'; v.style.color = '#ffd060'; }
      if (pv) { pv.textContent += note; pv.style.opacity = '1'; pv.style.color = '#ffd060'; }
    }).catch(() => {});
  }
  exitRoom(to, instant = false, quiet = false) {
    const go = () => {
      const R = this.room;
      this.regions.activate(null);
      if (R) { R.group.visible = false; R.lights.forEach((l) => { l.intensity = 0; }); }
      retile(this.world.root, 'citadel', { fresh: true });   // (TEX-1712: what the story put on Citadel meanwhile, not drawn yet)
      this.room = null;
      this.resetFaces();   // (FACE-1: a scene change)
      this.world.root.visible = true;
      this.env.setRegion(null);
      this.env.setInterior(false);
      this.renderer.setGrade?.(null, null);
      const h = this.hero;
      this.resetCombat();
      to = this.clearOfDoors(to, null);
      h.pos.set(to.x, this.spotFloor(to), to.z);   // (LOAD-ROOF)
      h.angle = to.a ?? 0;
      h.vy = 0; h.onGround = true; h.vel?.set(0, 0);
      if (WALL512) h.resetMotion();   // (and Classic's forward speed: he arrives standing)
      h.reanchor = true;
      this.lastSafe = LOADROOF_OLD ? { x: to.x, z: to.z } : { x: to.x, z: to.z, y: h.pos.y };
      this.camRig.setIso(null);
      this.occSnap = true;   // (Nell's roof takes its faded state at once on the first frame: Game.occluders)
      this.doorCool = 1;
      this.audio.setPlace?.('island');
      this.refillGivers();
      if (quiet) return;
      this.audio.setOutdoorArea(to, POI);
      if (R) this.story.onExitRoom(R.id);
      if (this.state !== 'title') this.save(false);
    };
    if (instant) go(); else this.startTransition(go);
  }

  // DOOR-STEP (the follow camera's first half-second outside a door): an exit's street spot stands 1–1.5 m out of the
  // door, under the eaves, so the chase camera, with his back to the wall, could only hang over his head (4.3 m up,
  // 1.3 m back) until he had walked clear. Out of a door he lands DOOR_STEP m further along the way he faces when that
  // ground is open and level (no brick at his height there or half-way, within 0.15 m of the spot's own height, above
  // the water); else where the story said. (to.stay: a spot that is no door's, a lift's deck: left where it is)
  doorStep(to) {
    if (!to || to.a == null || to.stay || !Number.isFinite(to.x) || !Number.isFinite(to.z)) return to;
    const P = this.physics, g0 = P.groundAt(to.x, to.z), sx = Math.sin(to.a), sz = Math.cos(to.a);
    const open = (d) => { const x = to.x + sx * d, z = to.z + sz * d, g = P.groundAt(x, z, g0 + 0.5); return Math.abs(g - g0) < 0.15 && g > -0.2 && !P.blockedAt(x, z, g, 0.45) ? g : null; };
    for (const d of [DOOR_STEP, DOOR_STEP * 0.6]) if (open(d) != null && open(d / 2) != null) return { ...to, x: to.x + sx * d, z: to.z + sz * d };
    return to;
  }

  // DOOR-CLEAR: a landing inside a door trigger (or less than DOOR_CLEAR beyond its rim) is moved out of it: along the
  // way he faces when that leads away from the door, else straight away from it, over open, level ground (no brick at
  // his height there or half-way, within 0.3 m of the spot's own height). Where that way is shut, or the landing stands
  // inside something solid (a tower built before a door: the physics would push him back into the trigger), the
  // nearest open spot round it that is clear of every trigger, facing away from the nearest one; with none within
  // 1.6 m the landing stays as it was. R: the room he lands in (its exits are the triggers), or null for Citadel; in an
  // outdoor region, the story's doors of that region.
  clearOfDoors(to, R) {
    if (!to || !Number.isFinite(to.x) || !Number.isFinite(to.z)) return to;
    let trig, clear;
    if (R && !R.outdoor) { trig = (R.exits || []).filter((e) => Number.isFinite(e.r)); clear = DOOR_CLEAR_IN; }
    else { const reg = R?.id; trig = this.story?.doors?.().filter((d) => (d.region || undefined) === reg && Number.isFinite(d.r)) || []; clear = DOOR_CLEAR; }
    if (!trig.length) return to;
    const P = this.physics, g0 = this.spotFloor(to);   // (LOAD-ROOF: a load's saved floor, not the roof over it)
    const open = (x, z) => { const g = P.groundAt(x, z, g0 + 0.5); return Number.isFinite(g) && Math.abs(g - g0) < 0.3 && !P.blockedAt(x, z, g, 0.4); };
    const inTrig = (x, z) => trig.find((q) => Math.hypot(x - q.x, z - q.z) < q.r + clear - 1e-3);
    const stuck = (x, z) => P.blockedAt(x, z, P.groundAt(x, z, g0 + 0.5), 0.15);
    if (!inTrig(to.x, to.z)) return to;   // (clear already: a story's spot — a bed, a seat — is never moved)
    let x = to.x, z = to.z, a = to.a;
    for (let it = 0; it < 3; it++) {
      const d = inTrig(x, z);
      if (!d) break;
      const rx = x - d.x, rz = z - d.z, rl = Math.hypot(rx, rz);
      let ux = Math.sin(to.a ?? 0), uz = Math.cos(to.a ?? 0);
      if (to.a == null || (rl > 0.05 && (ux * rx + uz * rz) / rl < 0.3)) { if (rl < 0.05) break; ux = rx / rl; uz = rz / rl; }
      const Rr = d.r + clear, b = ux * rx + uz * rz, t = -b + Math.sqrt(Math.max(0, b * b - (rl * rl - Rr * Rr))) + 0.02;
      if (t > 1.6) break;   // (a landing deep in a trigger is a story's spot of its own: left alone)
      const nx = x + ux * t, nz = z + uz * t;
      if (!open(nx, nz) || !open(x + ux * t / 2, z + uz * t / 2)) break;
      x = nx; z = nz;
    }
    if (inTrig(x, z) || stuck(x, z)) {
      const d0 = inTrig(to.x, to.z);
      let best = null;
      for (const rad of [0.4, 0.7, 1.0, 1.3, 1.6]) {
        for (let k = 0; k < 16 && !best; k++) {
          const b = (k / 16) * Math.PI * 2, cx = to.x + Math.sin(b) * rad, cz = to.z + Math.cos(b) * rad;
          if (!inTrig(cx, cz) && open(cx, cz)) best = { x: cx, z: cz };
        }
        if (best) break;
      }
      if (!best) return to;
      x = best.x; z = best.z; a = Math.atan2(x - d0.x, z - d0.z);
    }
    return x === to.x && z === to.z ? to : { ...to, x, z, a };
  }

  // ROOMS-FULL: is (x, z) on room R's floor (inside its shell, R.bounds) and clear of everything solid at his height?
  // (rooms without bounds: yes)
  onRoomFloor(R, p) {
    if (!R?.bounds?.length || !Number.isFinite(p?.x) || !Number.isFinite(p?.z)) return !!R && Number.isFinite(p?.x);
    if (!R.bounds.some((b) => p.x > b.x0 + 0.3 && p.x < b.x1 - 0.3 && p.z > b.z0 + 0.3 && p.z < b.z1 - 0.3)) return false;
    const P = this.physics, y = this.spotFloor(p);   // (LOAD-ROOF: a load's saved floor)
    for (const c of P.near(p.x, p.z)) if (c.enabled && c.top > y + 0.45 && (c.bottom ?? -Infinity) < y + 1.5 && P._inside(c, p.x, p.z, 0.3)) return false;
    return true;
  }

  // LOAD-ROOF: the floor a spot puts him on. A load's spot carries the floor saved with it (sp.loadFloor, applySave): the
  // floor there at that height (fall()'s own query) when it is within 0.3 m of it, not the sea and he fits there; else,
  // and for every other spot (a door's, a story's), the highest surface there, as always.
  spotFloor(sp) {
    const P = this.physics, fy = sp?.loadFloor;
    if (!LOADROOF_OLD && Number.isFinite(fy)) {
      const gi = P.groundInfo(sp.x, sp.z, fy);
      if (Math.abs(gi.h - fy) < 0.3 && !(gi.h < WATER_FLOOR && !gi.brick) && !P.blockedAt(sp.x, sp.z, gi.h, 0)) return gi.h;
    }
    return P.groundAt(sp.x, sp.z);
  }
  // LOAD-ROOF: a region's save whose saved floor stands under something higher (a roof, a landing) where he stands clear
  // (nothing that stops him overlaps him, 6 of 8 ways off) is the place he was in this build: kept as it is, without the
  // region's correction of an older build's spot (saneSpot; HAMA-POLISH-1's reads the highest surface there and took him
  // out from under the roof). Returns the spot, or null (as before).
  savedFloorSpot(at) {
    const fy = at.loadFloor;
    if (LOADROOF_OLD || !Number.isFinite(fy) || !Number.isFinite(at.x + at.z)) return null;
    const P = this.physics, g = this.spotFloor(at), r = this.hero.radius || 0.4;
    if (Math.abs(g - fy) >= 0.3 || P.groundAt(at.x, at.z) - g < 0.3) return null;   // (not that floor, or nothing over it)
    if (P.overlapAt(at.x, at.z, g, r) >= 0.03) return null;
    let ways = 0;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, act = { pos: new THREE.Vector3(at.x, g, at.z), radius: r, onGround: true, vy: 0 };
      for (let i = 0; i < 4; i++) P.move(act, Math.sin(a) * 0.1, Math.cos(a) * 0.1);
      if (Math.hypot(act.pos.x - at.x, act.pos.z - at.z) > 0.2 && Math.abs(act.pos.y - g) < 0.6) ways++;
    }
    return ways >= 6 ? at : null;
  }
  // somewhere to put the hero back after a fall: level ground for a metre all round, nothing steep next to it
  // (a spot on the brink of a slope sent him straight back down it, again and again)
  stableSpot(p) {
    const P = this.physics;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, x = p.x + Math.sin(a), z = p.z + Math.cos(a), g = P.groundAt(x, z, p.y + 0.6);
      if (Math.abs(g - p.y) > 0.6 || P.steepAt(x, z, g)) return false;
    }
    return true;
  }

  // a scene change: the ball comes home, shots in the air vanish, nobody may attack straight away
  resetCombat(carry = 'credit') {
    this.ball?.reset(carry); this.bolts?.clear(); this.weapons?.reset(); this.wind?.reset(); this.gadgets?.reset(); this.hero?.combat?.reset(); this.targeting?.release(); this.combatDir?.reset(); this.hitStop = 0;
    this.audio?.cutHeld?.();   // (DRONE-CHARGE: a wind-up's charge left sounding stops with the scene)
  }

  // where the hero is on the island map (inside a room: where that room is)
  mapHero() {
    if (!this.room || this.room.outdoor) return this.hero;
    const pos = this.room.id === 'house' || this.room.id === 'cellar' ? this.world.houses[0] : this.room.id === 'pumproom' && this.world.pumpKiosk ? this.world.pumpKiosk : this.room.id.startsWith('sewer') ? HATCH : this.world.well;   // (CAMPAIGN-2: the lane's pump room)
    return { pos: { x: pos.x, z: pos.z }, angle: this.hero.angle };
  }

  // ------------------------------------------------ saves
  snapshot() {
    const h = this.hero;
    // never a position in the air (a jump, Baldino's hop-pack): outdoors, on Citadel or in an outdoor region, the
    // last safe spot on the ground instead (indoors he can't fly)
    const air = !h.onGround && (!this.room || this.room.outdoor) && this.lastSafe;
    // (LIFTS-69: on a lift's deck, riding or at rest, the landing it rests at or he boarded from: a save made mid-ride
    //  loads him there, the deck at its rest stop)
    const rs = this.rideSafe?.room === (this.room?.id ?? null) ? this.rideSafe : null;
    // (LOAD-ROOF: the floor under the saved x and z, from what gave them: he himself, standing; the last safe spot when it
    //  has one; a lift's landing none. Bound to that x and z: a later change of the spot (a migration) drops it)
    const hx = rs ? rs.x : this.room && !air ? h.pos.x : this.lastSafe.x, hz = rs ? rs.z : this.room && !air ? h.pos.z : this.lastSafe.z;
    const fy = LOADROOF_OLD || rs ? null : this.room && !air ? (h.onGround ? h.pos.y : null) : this.lastSafe?.y;
    return {
      v: SAVE_VERSION,
      order: ORDER,   // (the chapter order this build plays: a build without a key in it falls back by it, migrateSave)
      room: this.room?.id || null,
      hero: { x: hx, z: hz, ...(Number.isFinite(fy) ? { floor: { x: hx, z: hz, y: +fy.toFixed(3) } } : {}), hp: Math.max(h.hp, 4), mp: h.mp, magicLevel: h.magicLevel, clovers: h.clovers, coins: h.coins, hasBall: h.hasBall, behaviour: h.behaviour, hasSword: h.hasSword, hasPulse: h.hasPulse, weapon: h.weapon, prevWeapon: h.prevWeapon, arms: freshArms(h.arms) },
      flags: this.flags, killed: this.killed, collected: this.collected, searched: this.searched, crates: this.brokenCrates,
      loot: this.lootSnapshot(),
      tut: this.tutorial.snapshot(),   // (OPENING-TUT: the control tips' lessons, apart from the story's flags)
    };
  }
  // CONTAINERS: what a searched container (a giver, a broken crate) let out and nobody has taken yet, where it lies
  // (an area: a room/region id or 'out' for Citadel). A bonus still in the air is saved where it is and falls from
  // there when the save is loaded.
  lootSnapshot() {
    const out = [];
    for (const p of this.pickups.list) {
      if (!p.loot) continue;
      const fly = !!p.fly || p.carried;
      out.push({ k: p.loot, t: p.type, v: p.value || 1, w: p.where, x: +p.pos.x.toFixed(2), y: +(fly ? p.pos.y : p.baseY).toFixed(2), z: +p.pos.z.toFixed(2), ...(fly ? { f: 1 } : {}) });
    }
    return out;
  }
  restoreLoot(list) {
    // (a load in the same page: Continue from the menus — the bonuses of before go, the save's come back)
    for (const p of [...this.pickups.list]) if (p.loot) { this.scene.remove(p.mesh); this.pickups.list.splice(this.pickups.list.indexOf(p), 1); }
    if (this.ball?.carry?.loot) this.ball.carry = null;
    const seen = new Set();
    for (const L of Array.isArray(list) ? list : []) {
      if (!L || typeof L.k !== 'string' || seen.has(L.k) || !PICK_TYPES.has(L.t) || ![L.x, L.y, L.z].every(Number.isFinite)) continue;
      seen.add(L.k);
      this.pickups.spawn(L.t, L.x, L.y, L.z, { loot: L.k, where: L.w, value: L.v || 1, life: Infinity, ...(L.f ? { fly: { vx: 0, vy: 0, vz: 0 } } : {}) });
    }
  }
  // the developer combat yard (game.devArena()): never saved, never part of the story
  devArena() { return enterArena(this); }
  // Test Lab: seed gameplay randomness (n) or put the browser's back (null); seed() alone tells the current seed
  seed(n) { return arguments.length ? seedRandom(n) : randomSeed(); }
  // the autosave (SAVE-SLOTS: slot 0). Returns 'ok', 'skip' (not a moment to save), 'quota' or 'fail'; a full
  // storage is told once per session (a toast), and Save & Quit asks before quitting without the save
  save(toast = true) {
    if (this.benching || this.hero.dead || this.state === 'title' || this.room?.id === 'arena' || this._noSave) return 'skip';
    // (GEN-323: during a story scene, the game as the scene began; the autosave itself is made again at its end)
    const sv0 = performance.now(), r = store.put(SAVE_KEY, this.stamp(this.scene323?.held(true) ?? this.snapshot()));
    this.stutter?.saved(performance.now() - sv0);   // (STUTTER-2212)
    if (r !== 'ok') { if (!this._saveWarned) { this._saveWarned = true; this.hud.toast(r === 'quota' ? 'toast_save_full' : 'toast_save_fail'); } return r; }
    if (toast) this.hud.toast('toast_saved');
    return r;
  }
  // a snapshot with when it was made and the play time so far
  stamp(s) {
    s.at = Date.now();
    if (this.played != null) s.played = Math.round(this.played);
    return s;
  }
  applySave(s) {
    this.quick?.reset();
    const h = this.hero;
    this.scene323?.reset();   // (GEN-323: a load: no scene from before it goes on)
    this.regions.clearWaits();   // (a load in the same page: the last load's waiting area states go)
    this.rideSafe = null;   // (LIFTS-69: nor a lift's landing from before it)
    this.foundObj?.reset();   // (nor an object box from before it)
    Object.assign(h, { hp: s.hero.hp, mp: s.hero.mp, magicLevel: s.hero.magicLevel, clovers: s.hero.clovers, coins: s.hero.coins, hasBall: !!s.hero.hasBall });
    h.behaviour = s.hero.behaviour || 'normal';
    // weapons: what was owned, what was in hand (never more than one of each; unknown names fall back)
    h.hasSword = !!s.hero.hasSword; h.hasPulse = !!s.hero.hasPulse;
    h.arms = freshArms(s.hero.arms);
    h.weapon = WEAPONS.includes(s.hero.weapon) ? s.hero.weapon : 'ball';
    h.prevWeapon = WEAPONS.includes(s.hero.prevWeapon) ? s.hero.prevWeapon : 'fists';
    this.flags = s.flags || {};
    const itBack = settleItems(h, this.flags);   // (ITEMS-2312: the tools gone from the game, their kashes back)
    this._itBack = itBack ? { n: itBack, t: 2 } : null;   // (said once he plays: updatePlay)
    this.killed = s.killed || [];
    this.collected = s.collected || [];
    this.searched = s.searched || [];
    this.brokenCrates = s.crates || [];
    this.played = Number.isFinite(s.played) ? s.played : null;
    this.tutorial.load(s.tut);   // (a save from before the tips has none: its lessons count as done)
    this.resetFaces(true);   // (FACE-1: a load starts every face neutral, nobody's gaze held)
    this.applyCrystals();
    for (const e of this.enemies) if (this.killed.includes(e.id)) koGone(e);
    for (const p of [...this.pickups.list]) if (p.id && this.collected.includes(p.id)) { this.scene.remove(p.mesh); this.pickups.list.splice(this.pickups.list.indexOf(p), 1); }
    this.brokenCrates.forEach((i) => { if (this.world.crates[i]) this.breakCrate(this.world.crates[i], true); });
    this.restoreLoot(s.loot);
    if (this.flags.target) this.hitTarget(true);
    this.story.applyFlags();
    const at = { x: s.hero.x, z: s.hero.z, a: 0 };
    // (LOAD-ROOF: the floor saved with this very spot; a save without one, or a spot moved since: the highest surface there)
    const fl = s.hero.floor;
    if (!LOADROOF_OLD && !s.respawn && fl && fl.x === at.x && fl.z === at.z && Number.isFinite(fl.y)) at.loadFloor = fl.y;
    this.resetCombat('drop'); // (a bonus on the ball from before the load is nobody's)
    // (ROOMS-FULL: a spot saved in a room that has been drawn smaller since, now off its floor or inside its furniture:
    //  the room's own spawn instead; DECLUTTER: a save in a cut place lands at its region's spawn: migrateSave)
    // (P83: on Zeelich, a spot inside the spaceport terminal's walls, the old deck by the bridge's end: before its door or gate)
    if (s.room && this.regions.has(s.room)) this.enterRoom(s.room, (R) => { const p = (R.outdoor && this.savedFloorSpot(at)) || (R.spaceport?.saneSpot?.(at) ?? R.saneSpot?.(at) ?? at);   /* (LOAD-ROOF: a floor under a roof, where he was) */   /* (DESERT-POLISH-1: a region's own, desert.js: a spot a new building stands on now) */ return !s.respawn && this.onRoomFloor(R, p) ? p : { ...(R.spawn || p) }; }, true);
    else if (s.room) this.exitRoom(this.lastSafe || at, true); // (a room this build doesn't have: back outdoors)
    else { const sp0 = this.world.spaceport?.saneSpot?.(at) ?? at, sp = this.world.lipSpot?.(sp0) ?? sp0; this.exitRoom(this.world.shoreSpot?.(sp) ?? sp, true); }   // (SPACEPORT-2: not inside the terminal's walls; a v143 spot on FLAT-TOWN-2's reverted east shore wall: on the town's ground; STUCK-288: in a harbour lip guard, on the deck: island.js lipGuards)
    this.unwedge();
    this.gadgets.jet?.afterLoad();   // (never in the air, the sea or inside something: jetpack.js)
  }

  // DEPOT-CORNER (release audit v75): a save made where he stood wedged between two things (the Zeelich depot's back
  // fence and a crate, before that slot was shut) loaded him wedged again, every way out refused. Overlapping what
  // stops him, he is put on the nearest spot within 3 m that is clear of it all, on the same floor, reached in a
  // straight line through nothing but what he already stood in; none: he stays (jetpack.js afterLoad still rescues a
  // centre inside something). Returns true when he was moved.
  // (STUCK-287: a save made where he stood held in the rock trough at Citadel (-60.8, -83.4) loaded him inside the unseen
  //  wall that fills it now (cliffs.js rockFootColliders, `outAnyFloor`), with no floor within 0.3 m of his height round
  //  it and nothing else to take him out: in such a wall any floor will do. ?stuck287=old: the same floor only)
  // (STUCK-288: a save made on the harbour's lip outside a rail loads him inside the guard over it now (island.js
  //  lipGuards), the rail between him and any floor: he goes out the guard's one way, landward over the rail, as move()'s
  //  push would take him; then the search below if a post is there too. ?stuck288=old: as before)
  unwedge() {
    const P = this.physics, h = this.hero, p = h.pos, r = h.radius || 0.4;
    if (!Number.isFinite(p.x + p.y + p.z) || P.overlapAt(p.x, p.z, p.y, r) < 0.03) return false;
    const guard = !STUCK288_OLD && P.near(p.x, p.z).find((c) => c.pushX && P.stops(c, p.y) && P._inside(c, p.x, p.z, 0));
    if (guard) {
      const q = P._push(guard, p.x, p.z, r), x = p.x + q.x, z = p.z + q.z, gi = P.groundInfo(x, z, p.y + 0.3);
      if (!(gi.h < WATER_FLOOR && !gi.brick) && Math.abs(gi.h - p.y) < 0.6) {
        p.set(x, gi.h, z); h.vy = 0; h.onGround = true;
        if (!this.room || this.room.outdoor) this.lastSafe = LOADROOF_OLD ? { x, z } : { x, z, y: gi.h };
        if (P.overlapAt(x, z, gi.h, r) < 0.03) return true;
      }
    }
    const y = p.y;
    const start = P.near(p.x, p.z).filter((c) => P.stops(c, y) && P._inside(c, p.x, p.z, 0));
    const anyFloor = !STUCK287_OLD && start.some((c) => c.outAnyFloor);
    const through = (x, z) => {
      const d = Math.hypot(x - p.x, z - p.z), n = Math.ceil(d / 0.1);
      for (let i = 1; i < n; i++) {
        const t = i / n, sx = p.x + (x - p.x) * t, sz = p.z + (z - p.z) * t;
        for (const c of P.near(sx, sz)) if (P.stops(c, y) && !start.includes(c) && P._inside(c, sx, sz, 0)) return false;
      }
      return true;
    };
    for (let d = 0.2; d <= 3.01; d += 0.2) for (let k = 0; k < 24; k++) {
      const a = (k * Math.PI) / 12, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
      const gi = P.groundInfo(x, z, y + 0.3);
      if ((!anyFloor && Math.abs(gi.h - y) > 0.3) || (gi.h < -0.35 && !gi.brick)) continue;
      if (this.room && !this.room.outdoor && !this.onRoomFloor(this.room, { x, z })) continue;
      if (this.room?.bounds?.length && !this.room.bounds.some((b) => x > b.x0 + 0.3 && x < b.x1 - 0.3 && z > b.z0 + 0.3 && z < b.z1 - 0.3)) continue;
      if (P.overlapAt(x, z, gi.h, r + 0.05) > 0 || !through(x, z)) continue;
      p.set(x, gi.h, z); h.vy = 0; h.onGround = true;
      if (!this.room || this.room.outdoor) this.lastSafe = LOADROOF_OLD ? { x, z } : { x, z, y: gi.h };
      return true;
    }
    return false;
  }

  // ------------------------------------------------ flow
  startNew() {
    // (SETUP-248: a new profile's first New Game shows the Quick Setup first, before the opening film, so its language
    //  and text size are the film's subtitles' too; Start or Use Defaults comes back here and the game starts)
    if (this.setup248?.firstRun(() => this.startNew())) return;
    startupMark('new game');
    store.del(SAVE_KEY);   // (the autosave only: the manual slots are never touched by a new game)
    this.played = 0;
    this.tutorial.reset();   // (OPENING-TUT: a new game's control tips start afresh)
    this.beginPlay();
    this.story.start();
  }
  // STUTTER-2212: once a frame of play is on the canvas (the frames wait while a load's programs are made: gfxHold)
  // (the tests' fixed stepping, which only they set: no frame is drawn by itself then, so a load's picture, and the keys it
  //  holds back, stayed up to 6 s: it ends with the freeze. CONTPEOPLE-2312)
  get testFreeze() { return !!this._testFreeze; }
  set testFreeze(v) { this._testFreeze = !!v; if (v && this._whenDrawn) { this._whenDrawn(); this.picKeys = null; } }
  // (CONTPEOPLE-2312: `n` of them, where people are built in the first; time away in another tab doesn't count: a gap is 1 s at most)
  whenDrawn(fn, n = 1) {
    let t0 = performance.now(), left = 6000; this._draws = 0;
    if (this.testFreeze) { fn(); this.picKeys = null; return; }
    const end = this._whenDrawn = () => { if (this._whenDrawn === end) { this._whenDrawn = null; fn(); } };
    const look = () => { if (this._whenDrawn !== end) return; const now = performance.now(); left -= CONTPEOPLE ? Math.min(now - t0, 1000) : now - t0; t0 = now; if (this._draws >= n || left < 0) end(); else requestAnimationFrame(look); };
    requestAnimationFrame(look);
  }
  // LOADLIMIT-2312 (row 462): a save whose place cannot be entered now (regions.js lacks: its layout did not come) is not
  // loaded, rather than put outdoors on Citadel, where the next autosave would have kept him: the picture says so for a
  // moment, then the menu is there again; the save is as it was, and the file is asked for on
  placeLacks(s) { return !!s?.room && this.regions.has(s.room) && this.regions.lacks(s.room); }
  async stayInMenu(s, pic = null) {
    console.warn('load: this place did not come', s.room);
    if (!this.screen) this.showScreen('title');   // (a Retry or a slot out of play: the page was loaded for it, no menu up yet)
    if (pic) { pic.fail(t('load_lacks', { place: placeName(s.room) })); await new Promise((r) => setTimeout(r, 4000)); }
    return false;
  }
  // loads the autosave, or a manual slot's key (SAVE-SLOTS: Load Game); either goes through the same migration
  startContinue(key = SAVE_KEY, ready = false) {
    if (LOADPIC && this._loadingAreas && !ready) return;   // (a second press while the picture is up: that load is on its way)
    const raw = store.get(key);
    let s = null; try { s = migrateSave(raw); } catch { s = null; }
    // LAZY-REGIONS: the areas the save stands in that are not built yet are built first, under the loading screen
    // (the newest save's are built at startup: Continue goes straight on; under the tests' fixed stepping: at once)
    // (EXP-2: a save from chapter 11 on in the expanded campaign: the Ballastra cast's models too, story/ballastra.js)
    const cast = !!s?.flags && !s.flags.exp_base && ORDER.indexOf(s.flags.chapterKey) >= ORDER.indexOf('ballastra') && !castReady();
    // (STUTTER-2212: the picture first, painted, whatever the load then has to do; gone with the first frame of play)
    if (LOADPIC && s && !this.testFreeze && !ready) {
      const build = this.regions.missing(this.saveAreas(s)).length > 0 || cast, pic = new ArriveCard('Loading…', true, true); this.title2412?.loads(s);
      const late = lateModels(s), keys = CONTPEOPLE ? (this.picKeys = new PicKeys()) : null;   // (CONTPEOPLE-2312)
      this._loadingAreas = true; if (build) this._loadBuilt613 = true;   // (PERF-RESEARCH-613, as below)
      this.loadPic = QUICK.title ? pic : null;   // (CONTQUICK-2412: until the save is applied, _loadingAreas; the first frames of play are drawn under it as before)
      this.paint().then(() => Promise.all([this.buildAreas(this.saveAreas(s), 'Loading…', pic), cast ? (late ? latePeople(null, readyCast) : LOADLIMIT ? latePeople(null, readyCast, MOST_MS) : readyCast()) : null, late && latePeople(late)])).catch((e) => console.warn('area build failed', e))
        .then(() => (this.placeLacks(s) ? this.stayInMenu(s, pic) : true)).then((go) => { if (!go) { this._loadingAreas = this._loadBuilt613 = false; this.loadPic = null; pic.clear(); keys?.lift(); return; } try { this.startContinue(key, true); } finally { this._loadingAreas = false; this.whenDrawn(() => { pic.clear(); keys?.lift(); }, late ? CONT_FRAMES : 1); } });
      return;
    }
    if (s && !this.testFreeze && !this._loadingAreas && (this.regions.missing(this.saveAreas(s)).length || cast)) {
      this._loadingAreas = true; this._loadBuilt613 = true;   // (PERF-RESEARCH-613: areas built by this load: their programs are made below)
      Promise.all([this.buildAreas(this.saveAreas(s)), cast ? readyCast() : null]).catch((e) => console.warn('area build failed', e))
        .finally(() => { this.startContinue(key); this._loadingAreas = false; });
      return;
    }
    if (s && this.placeLacks(s)) { this.stayInMenu(s); return; }   // (LOADLIMIT-2312: the ways in without the picture)
    // an older format is kept untouched next to the migrated save
    if (raw && s && raw.v !== SAVE_VERSION) store.set(key + '_backup_v' + (raw.v || 1), raw);
    try {
      if (!s) throw new Error('unreadable save');
      this.applySave(s);
      // a Retry after Game Over: the autosave's place and state, with his life full
      let retry = false; try { retry = key === SAVE_KEY && sessionStorage.getItem(RETRY_KEY) === '1'; sessionStorage.removeItem(RETRY_KEY); } catch { /* */ }
      if (retry) { this.hero.hp = this.hero.maxHp; this.hud.stats?.(this.hero); }
    } catch (e) {
      // never delete a save we couldn't read: set it aside and start fresh
      console.error('save load failed', e);
      if (raw) store.set(key + '_unreadable', raw);
      store.del(key);
      // a manual slot that isn't a save at all: nothing was loaded, the Load menu stays and says so
      if (key !== SAVE_KEY && !s) { this.slotMsg = t('slot_unreadable'); this.slotMsgBad = true; if (this.screen === 'loadgame') this.buildSlots('loadgame'); return; }
      if (key !== SAVE_KEY && store.get(SAVE_KEY)) store.set(SAVE_KEY + '_before_new', store.get(SAVE_KEY));   // (the new game below replaces the autosave)
      this.startNew();
      this.hud.toast('toast_save_error');
      return;
    }
    this.beginPlay();
    // PERF-RESEARCH-613: a save whose areas were built by this load (any slot but the newest, whose areas are built at
    // startup) went straight into play: the new areas' materials had no programs (a scene change makes them behind its
    // black, warmScene; a load made none), so each was compiled on the first frame that drew it, in view — the frame
    // after the loading card, and again each time the turning camera met a new one (measured, chapter 4's save in the
    // desert: 3 programs made while walking a 4 m circle, materials with 0 programs at arrival). Now the scene's programs
    // are made under the graphics hold (warmGraphics: the frames wait, as after a preset change) before the first frame.
    // `?perf613load=old`: as before
    // (its shadow batches and draw batches first, as startup and a scene change's black make them before their warm-up:
    //  the batches' own materials are then compiled with the rest, and the first frame does not build them)
    if (this._loadBuilt613) { this._loadBuilt613 = false; if (LOAD613 && !this.testFreeze && !this.gfxHold) {
      const root = this.room?.group ?? this.world?.root;
      try { if (root) { this.shadowCull?.prepare?.(root); this.drawBatch?.prepare?.(root); } } catch (e) { console.warn('load: the area\'s batches', e); }
      this.warmGraphics(); } }
    // (PX-613C #9, PX-AUDIT-612: the save keeps no facing — he loads facing +z —, and with a hull or a wall at his back the
    //  chase camera's first frames hung pressed over his head. Before the first frame: the heading his back is open on)
    if (CONT613C && this.state !== 'dialog' && this.state !== 'cutscene') this.hero.angle = loadFacing(this);
    // a room's dialogue that began as the save put him back in it (Sendell, the control-room scene) goes on, rather
    // than being cut by the switch to play with its ending never run
    if (this.state !== 'dialog' && this.state !== 'cutscene') this.setState('play');
  }
  beginPlay() {
    // AUTO-QUALITY: the title's calibration and any commit knobs take effect as play starts (the first frames wait for
    // their programs: warmGraphics)
    if (this.autoQ?.start()) this.warmGraphics();
    this.title2412?.end(); $('#hudwarm')?.remove();   // (TITLE-2412: the globe's own memory given back; a copy never painted, a window behind others, does not stay into play)
    this.audio.init();
    this.hideScreens();
    this.hud.show(true);
    this.hud.behaviour(this.hero.behaviour);
    this.camRig.override = null;
    $('#touch').classList.toggle('hidden', !this.touch);
    this.updateObjective();
  }
  reloadInto(mode) {
    sessionStorage.setItem(BOOT_KEY, mode);
    $('#fade').classList.add('on');
    setTimeout(() => location.reload(), 500);
  }
  setState(s) {
    // (P172: the pause menu up: a change of state from anything but the menu itself — a story's timer, a callback of a
    //  scene or a door — is kept for Resume, not made under the menu)
    if (this.state === 'pause' && s !== 'pause' && !this._inAct && this.screen) { this.pausedFrom = s; return; }
    const was = this.state;
    this.scene323?.enter(s);   // (GEN-323: a talk, a cutscene or a film begins: what a save holds meanwhile)
    this.state = s;
    if (s !== was) startupMark(s === 'play' ? 'play' : 'state ' + s);
    if (s === 'play' && was !== 'play' && !this._gh297) gpuHint297(this);   // (GPUHINT-297)   // (STABILIZATION: the start trace's phases: perf.js)
    // back in control: forget presses made during dialogue / menus, and give a beat before enemies attack
    if (s === 'play' && was !== 'play' && this.hero) { this.hero.combat?.reset(); this.input?.clearEdges(); if (was === 'dialog' || was === 'cutscene' || was === 'found') this.combatDir?.calm(0.6); this.endAct(); }
    if (s !== 'play') { this.targeting?.hide(); this._swapT = -1; }   // (a swap key held into a dialogue never acts after it)
    this.hud?.busy(s !== 'play');
    this.audio?.hold?.(s === 'pause' || s === 'map' || s === 'inventory');   // (LBA3-SOUND: a fight's music waits under a menu)
    // PAUSE-HUSH (the owner, 14.12: "P opens the menu: it should also stop the music and hold the game until I return"):
    //  the pause menu (and the journal opened from it) holds all sound where it was, the way a film's pause does
    //  (PAUSE-FADE: a 20 ms fade, then the context suspended); Resume brings it back from the same place. A film's own
    //  pause keeps its own hold (cinematic.js). `?pausehush=old`: the music plays on under the menu
    if (PAUSEHUSH && this.audio) {
      const hush = !this.cine && (s === 'pause' || (s === 'inventory' && was === 'pause'));
      if (hush && !this.audio.pauseHeld) { this.audio.babble?.hush?.(); this.audio.pauseHeld = true; this.audio.suspendSoftly?.(); }
      else if (!hush && this.audio.pauseHeld) { this.audio.pauseHeld = false; this.audio.resumeSoftly?.(); }
    }
    // (TESTER-FIXES, the desktop's 68.1 picture 06: in the talk shot with Zoé the garden fence between the lens and him drew
    //  his arm and sleeve see-through. The see-through silhouette shows him behind walls in play; a talk's, a shop's or a
    //  scene's shot frames him on purpose: off there. Its one material, shared by all his bodies; the story's own per-mesh
    //  switches (a ferry, a ride, a close-up) are left as they are)
    const sm = this.hero?.rig?.silhouette?.material;
    if (sm) { sm.visible = !SIL_OFF.has(s); for (const c of this.hero.rig.silhouette.children) if (c.name === 'silEdge') c.material.visible = sm.visible; }   // (and its line: SIL-2312)
  }
  // ACT-RESUME (lba3-controls, 23.11): a one-shot action whose moment has passed (his hand on the tap, the valve, a kick,
  // a pick-up: its callback ran and opened a talk, a found box or a film) ends when play comes back. It used to wait out
  // the talk frozen and play its last 0.45 s after it: the gesture again, and the keys locked (actT > 0) — "W Try Tap" on
  // screen and W doing nothing, walking doing nothing, for that long after every such talk. An action still to reach its
  // moment (its callback pending) or with a follow-up (a knockdown's get-up) goes on as before
  endAct() {
    const h = this.hero;
    if (h && h.actT > 0 && !h.actCb && !h.actNext) h.actT = 0;
  }
  // INVENTORY-CALM: the inventory window shuts back to play, or to the pause menu it was opened from (its Journal
  // button selected again)
  closeInventory() {
    const from = this.inventory.from;
    this.inventory.show(false);
    if (from !== 'pause') { this.setState('play'); return; }
    this.setState('pause');
    this.showScreen('pause');
    this.menuSel = Math.max(0, this.menuButtons().findIndex((b) => b.dataset.act === 'journal'));
    this.focusMenu();
    this.input.clearEdges?.();
  }
  gameOver() {
    this.setState('gameover');
    this.hud.show(false);
    this.showScreen('gameover');
  }

  // ------------------------------------------------ UI
  showScreen(id) {
    this.hideScreens();
    this._rebindOff?.(); // (a key press after leaving the controls screen never rebinds anything)
    document.querySelector('#chapter')?.classList.remove('show'); // (a chapter title never sits on top of a screen)
    $('#' + id).classList.remove('hidden');
    // (UI-PASS: with no save at all, Continue and Load Game are left out rather than shown dimmed)
    if (id === 'title') { const any = this.anySave(); for (const b of [$('#btn-continue'), $('#btn-load')]) { b.disabled = !any; b.classList.toggle('hidden', !any); } }
    this.screen = id;
    if (id === 'settings') { if (MENU296) $('#settings .set-page')?.scrollTo?.(0, 0); try { this.syncSettingsUI(); } catch (e) { console.error('[settings] sync', e); } this.setTabTo(this.setTab || 'game'); }   // (SETTINGS-303, a tester 2.12: Settings once opened as its tabs over an empty panel and took no keys; a reload fixed it. Whatever fails while the rows' words are filled in, the page still opens)   // (MENU-296: opens at its top, Language selected, More settings as left)
    if (id === 'controls' && MENU296) this.syncSettingsUI();   // (MENU-296: the device rows' chips and sliders)
    if (id === 'savegame' || id === 'loadgame' || id === 'expslot') this.buildSlots(id);
    if (id === 'slotconfirm') this.buildSlotConfirm();
    if (id === 'controls') { this.ctab = this.input.lastDevice === 'pad' ? 'pad' : 'kbd'; this._padEdit = false; this.buildRebind(); }   // (UI-PASS: before the selection is drawn: on a first opening it fell on Reset; CONTROLS-157: the device in use's list)
    if (id === 'pause') { $('#pause-msg').textContent = ''; $('#btn-save').classList.toggle('blocked', !!this.saveBlockReason()); }
    this.screenT = 0;
    this.menuSel = 0;
    this.focusMenu();
  }
  hideScreens() { document.querySelectorAll('.screen').forEach((e) => { if (e.id !== 'loading') e.classList.add('hidden'); }); this.screen = null; }
  // what the arrows / d-pad move between: the screen's menu buttons; on the controls screen the key buttons too;
  // on the settings screen the tab bar, the rows of the open page and Back (settingsItems)
  menuButtons() {
    if (!this.screen) return [];
    if (this.screen === 'settings') return this.settingsItems();
    if (this.screen === 'setup') return this.setup248.items();   // (SETUP-248)
    const keys = this.screen === 'controls' ? (this.ctab !== 'pad' ? '#rebind .keybtn, ' : CTL613 && !this._padEdit ? '' : '#padmap .padbtn, ') + (MENU296 ? `.ct-tune.ct-${this.ctab === 'pad' ? 'pad' : 'kbd'} .set-row, ` : '') : '';   // (MENU-296: the device rows)   // (ORDER-90: the pad's buttons can be picked)
    // (a button not shown — the desktop's Quit Game in a browser, the developer tools without their flag — is not a stop)
    const list = [...document.querySelectorAll(`#${this.screen} :is(${keys}.menu button):not(:disabled)`)].filter((b) => (b.offsetParent !== null || !b.closest('.desktop-only, .dev-only')));
    // (ORDER-90: the controls page's tab bar in the arrows' reach, last: the selection opens on the first row, and Up from it wraps to the tabs)
    if (this.screen === 'controls') list.push(...document.querySelectorAll('#controls .ct-tabs button'));
    return list;
  }
  focusMenu(scroll = false) {
    const btns = this.menuButtons();
    this.menuSel = Math.max(0, Math.min(this.menuSel, btns.length - 1));
    if (this.screen === 'settings') document.querySelectorAll('#settings .sel').forEach((e) => e.classList.remove('sel'));
    btns.forEach((b, i) => b.classList.toggle('sel', i === this.menuSel));
    if (scroll) btns[this.menuSel]?.scrollIntoView?.({ block: 'nearest' });
    if (this.screen === 'settings') this.settingsDesc();
    if (this.screen === 'controls' && MENU296) {
      const it = btns[this.menuSel];
      this.tuneDesc(it);
      // (a device row: its line under the rows comes into view with it, the row kept in view)
      if (scroll && it?.closest('.ct-tune')) { $('#controls .ct-desc')?.scrollIntoView?.({ block: 'nearest' }); it.scrollIntoView?.({ block: 'nearest' }); }
    }
  }
  // MENU-296: on the Controls screen, the selected device row's line under the rows (nothing on a key or a button)
  tuneDesc(it) {
    const el = $('#controls .ct-desc'); if (!el) return;
    const txt = it?.classList.contains('set-row') ? this._setHint?.[it.dataset.hint]?.() ?? '' : '';
    if (el.textContent !== txt) el.textContent = txt;
  }
  // a child menu (Settings, Controls) remembers where its parent's selection was; Back returns to it
  openChild(id) {
    if (!this.menuStack || !this.screen || this.screen === 'title' || this.screen === 'pause') this.menuStack = [];
    if (this.screen) this.menuStack.push({ id: this.screen, sel: this.menuSel });
    this.prevScreen = this.screen;
    this.showScreen(id);
  }
  closeChild() {
    // (CTL613: Back with the list of buttons open closes the list: the drawing again)
    if (CTL613 && this.screen === 'controls' && this._padEdit && this.ctab === 'pad') { if (this._padWait) this.endPadWait(null); this._padEdit = false; this.buildPadMap(); this.menuSel = 0; this.focusMenu(true); return; }
    const top = this.menuStack?.pop();
    this.showScreen(top?.id || this.prevScreen || 'title');
    if (top) { this.menuSel = top.sel; this.focusMenu(true); }
  }

  // ---- settings screen (SETTINGS-UI): four pages, an Advanced fold on two of them
  settingsItems() {
    const S = $('#settings'), page = S.querySelector(`.set-page[data-page="${MENU296 ? 'all' : this.setTab || 'game'}"]`);
    const rows = [...page.querySelectorAll('.set-row, .set-fold')].filter((e) => e.offsetParent !== null);
    if (MENU296) return [...rows, ...S.querySelectorAll('.menu button')];   // (MENU-296: one page, no tab bar)
    return [S.querySelector('.set-tabs'), ...rows, ...S.querySelectorAll('.menu button')];   // (SETUP-248: Quick Setup beside Back, with its switch)
  }
  setTabTo(tab) {
    if (MENU296) tab = 'all';   // (MENU-296: one page; a caller naming an old page gets it)
    if (this.setTab !== tab) $('#settings .set-page.on')?.scrollTo?.(0, 0);
    this.setTab = tab;
    this.setAdv ??= {};
    document.querySelectorAll('#settings .set-tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
    document.querySelectorAll('#settings .set-page').forEach((p) => {
      p.classList.toggle('on', p.dataset.page === tab);
      p.classList.toggle('adv-open', !!this.setAdv[p.dataset.page]);
      p.querySelector('.set-fold')?.setAttribute('aria-expanded', !!this.setAdv[p.dataset.page]);
    });
    if (this.screen === 'settings') this.focusMenu();
  }
  toggleAdvanced() {
    this.setAdv ??= {};
    this.setAdv[this.setTab] = !this.setAdv[this.setTab];
    this.setTabTo(this.setTab);
    // opened: the fold goes to the top of the list so the advanced rows show under it (it stays selected)
    if (this.setAdv[this.setTab]) $('#settings .set-page.on .set-fold')?.scrollIntoView?.({ block: 'start' });
  }
  // left / right change the selected row's value (a slider steps, and repeats while held), Enter / A on a row picks
  // the next value, the tab bar (or Tab, LB / RB) turns the page; true when it used the confirm press
  settingsNav(btns) {
    const i = this.input, it = btns[this.menuSel], now = performance.now();
    const pad = i.lastDevice === 'pad';
    let tab = 0;
    if (i.pressed('cycle')) tab = i.keys.has('ShiftLeft') || i.keys.has('ShiftRight') ? -1 : 1;
    if (pad && (i.pressed('swap') || (PAD1412 && i.pressed('p_lb')))) tab = -1;
    if (pad && (i.pressed('focus') || (PAD1412 && i.pressed('p_rb')))) tab = 1;   // (PAD-1412: the physical RB; Focus is R3's now)
    if (MENU296) tab = 0;   // (MENU-296: one page: Tab, LB and RB turn nothing)
    let dir = i.menu('right') ? 1 : i.menu('left') ? -1 : 0;
    if (dir) this._setHeld = now;
    const slider = it?.querySelector?.('input[type=range]');
    const held = (i.menuHeld('right') ? 1 : 0) - (i.menuHeld('left') ? 1 : 0);
    if (!dir && slider && held && now - (this._setHeld || 0) > 380 && now - (this._setRep || 0) > 70) { dir = held; this._setRep = now; }
    const confirm = i.menu('ok');
    if (it?.classList.contains('set-tabs')) { tab ||= dir; if (confirm && !tab) tab = 1; dir = 0; }
    if (tab) {
      const T = ['game', 'controls', 'display', 'sound'], k = (T.indexOf(this.setTab) + tab + T.length) % T.length;
      this.setTabTo(T[k]); this.audio.play('blip');
      return confirm;
    }
    return this.rowValueNav(it, dir, confirm, slider);
  }
  // a row's value by ← → (a slider steps) and Enter / A (the next chip); true when it used the confirm press. Settings' rows
  // and (MENU-296) the Controls screen's device rows
  rowValueNav(it, dir, confirm, slider = it?.querySelector?.('input[type=range]')) {
    const seg = it?.querySelector?.('.seg');
    if (seg && (dir || confirm)) {
      const opts = [...seg.querySelectorAll('button')], cur = opts.findIndex((b) => b.classList.contains('on'));
      const k = confirm ? (cur + 1) % opts.length : Math.max(0, Math.min(opts.length - 1, cur + dir));
      if (k !== cur) { opts[k].click(); this.audio.play('blip'); }
      return confirm;
    }
    if (slider && dir) {
      // (CONTROLS-157: a slider's own range and step — the volumes 0..1 by 0.05 as before, a speed 0.25..2)
      const lo = +(slider.min || 0), hi = +(slider.max || 1), st = +(slider.step || 0.05), n = Math.round(1 / st);
      const v = Math.round(Math.max(lo, Math.min(hi, +slider.value + dir * st)) * n) / n;
      if (v !== +slider.value) { slider.value = v; slider.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    return confirm && !!slider;
  }
  syncRange(r) {
    const v = +r.value, lo = +(r.min || 0), hi = +(r.max || 1);
    r.style.setProperty('--v', `${((v - lo) / (hi - lo || 1)) * 100}%`);   // (the filled part of the track: 0..1 as before)
    const o = r.parentElement.querySelector('output'); if (o) o.textContent = `${Math.round(v * 100)}%`;
  }

  wireUI() {
    if (window.desktop) document.body.classList.add('desktop');
    // (QUALITY-294: the Graphics chips are Auto, then quality294.js MENU_QUALITIES in its order; the others (Medium; Balanced
    //  under `?quality294=old`) are removed, not hidden, so the keys and the pad step over them)
    { const seg = document.querySelector('#settings .seg[data-setting="quality"]'), B = seg ? [...seg.querySelectorAll('button')] : [];
      for (const v of ['auto', ...MENU_QUALITIES]) { const b = B.find((x) => x.dataset.v === v); if (b) seg.appendChild(b); }
      for (const b of B) if (b.dataset.v !== 'auto' && !MENU_QUALITIES.includes(b.dataset.v)) b.remove(); }
    // (TESTER-FIXES: the Benchmark tools are for us, not the testers: shown with ?bench or ?dev in the address, or in the
    //  desktop app run from source / with LBA3_DEVTOOLS — desktop/preload.js `dev`; the tools themselves are unchanged)
    { const q = new URLSearchParams(location.search); if (q.has('bench') || q.has('dev') || window.desktop?.dev) document.body.classList.add('dev'); }
    // (BENCH-613: the benchmark in Settings → Display → Advanced for everyone, the menu's presets; `?bench613=old`: not there)
    if (!BENCH613) document.getElementById('set-bench')?.remove();
    if (AUTO316) document.querySelector('#settings .seg[data-setting="quality"] [data-v="auto"]')?.remove();   // (AUTO-316: no Auto chip on Graphics)
    installCursor613();   // (CURSOR-613)
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      this.audio.init();
      // (a menu button keeps no DOM focus: Enter on it would press it a second time through the browser)
      if (b.closest('.screen')) { b.blur(); const k = this.menuButtons().indexOf(b); if (k >= 0) this.menuSel = k; } // (a clicked entry is the selected one, also for Back's return)
      if (b.dataset.act) { this.audio.play('select'); this.act(b.dataset.act, b); }
      const seg = b.closest('.seg');
      if (seg && b.dataset.v) {
        // (AUTO-QUALITY: the Auto chip turns the governor on; Low / Medium / High are a choice by hand, kept as such)
        if (seg.dataset.setting === 'quality') {
          this.q294Kept = false;   // (QUALITY-294: a preset picked under the escape is the one stored)
          if (b.dataset.v === 'auto') this.settings.qualityAuto = true;
          else { this.settings.quality = b.dataset.v; this.settings.qualityAuto = false; this.settings.qualityChosenByHand = true; this.settings.qPicked = true; }
          if (this.settings.qualityAuto) this.settings.quality = this.autoQ.tier();
        } else if (MENU296 && AUTO_OF[seg.dataset.setting]) {
          // (MENU-296: Movement's and Camera's Auto chip follows the device in use, each row on its own; a chip by hand is
          //  kept. Quick Setup's cards have no Auto chip: a card picked there is a choice by hand too)
          const s = this.settings, k = AUTO_OF[seg.dataset.setting];
          if (b.dataset.v === 'auto') { s[k] = 'on'; this._ctrlDev = null; } else { s[seg.dataset.setting] = b.dataset.v; s[k] = 'off'; }
          if (k === 'moveAuto' && b.closest('#setup')) this.setup248?.picked(b.dataset.v);   // (CTRLPICK-2412)
          syncAutoFlags(s);   // (the escape's one switch follows the flags)
        } else {
          this.settings[seg.dataset.setting] = b.dataset.v;
          // (CONTROLS-BY-DEVICE: a movement or camera picked by hand is kept: the automatic choice turns off)
          if (seg.dataset.setting === 'controls' || seg.dataset.setting === 'camera') this.settings.autoControls = 'off';
          if (seg.dataset.setting === 'autoControls' && b.dataset.v === 'on') this._ctrlDev = null;
          // (MENU-296's two Auto flags follow the old page's one switch, so the new page reads it the same way)
          if (!MENU296 && (seg.dataset.setting === 'controls' || seg.dataset.setting === 'camera' || seg.dataset.setting === 'autoControls')) this.settings.moveAuto = this.settings.camAuto = this.settings.autoControls;
          if (seg.dataset.setting === 'stutter') this.stutter.set(b.dataset.v === 'on');   // (STUTTER-2212)
          if (seg.dataset.setting === 'perf') this.perf.overlay(b.dataset.v === 'on');   // (MENU-296: On shows it now; F9 then shows or hides it)
        }
        this.applySettings();
        if (MENU296 && this._ctrlDev === null) this.controlsByDevice();   // (an Auto chip: the device in use's pair at once)
        this.syncSettingsUI();
      }
      if (b.dataset.tab) { this.setTabTo(b.dataset.tab); this.audio.play('blip'); }
      if (b.dataset.ctab && this.screen === 'controls') { this.ctTab(b.dataset.ctab); this.audio.play('blip'); this.menuSel = 0; this.focusMenu(); }
      if (b.classList.contains('set-fold')) { this.toggleAdvanced(); this.audio.play('blip'); }
    });
    document.querySelectorAll('[data-range]').forEach((r) => {
      r.addEventListener('input', () => {
        this.settings[r.dataset.range] = +r.value; this.applySettings(); this.syncRange(r);
        // LBA2 plays a sound while its effects slider moves: a short one at the new level
        if (r.dataset.range === 'sfx' && performance.now() - (this._sfxPreview || 0) > 120) { this._sfxPreview = performance.now(); this.audio.play('select'); }
      });
      r.addEventListener('change', () => r.blur()); // (a slider keeps no focus: Esc and the arrows go back to the game)
    });
    // the mouse (or a touch) selects the row under it: one row highlighted, not one by the pointer and one by keys
    const pick = (e) => {
      if (this.screen !== 'settings' || (e.type === 'pointermove' && (e.pointerType !== 'mouse' || !this.mouseMoved(e)))) return;
      const el = e.target.closest('.set-tabs, .set-row, .set-fold, .menu button'); if (!el) return;
      const k = this.settingsItems().indexOf(el);
      if (k >= 0 && k !== this.menuSel) { this.menuSel = k; this.focusMenu(); }
    };
    $('#settings').addEventListener('pointermove', pick);
    $('#settings').addEventListener('pointerdown', pick);
    // (SAVE-SLOTS: the same on the slot screens — the slot under the mouse is the selected one, one burning bar;
    //  UI-PASS: on every other menu screen too — the title, pause, Controls, the confirmations, game over, the ending)
    const pickSlot = (e) => {
      if (!this.screen || this.screen === 'settings' || (e.type === 'pointermove' && (e.pointerType !== 'mouse' || !this.mouseMoved(e)))) return;
      const b = e.target.closest('.menu button, #rebind .keybtn, .ct-tune .set-row'); if (!b) return;   // (MENU-296: the device rows)
      const k = this.menuButtons().indexOf(b);
      if (k >= 0 && k !== this.menuSel) { this.menuSel = k; this.focusMenu(); }
    };
    for (const el of document.querySelectorAll('.screen')) if (el.id !== 'settings' && el.id !== 'loading') { el.addEventListener('pointermove', pickSlot); el.addEventListener('pointerdown', pickSlot); }
    // MENU-BTN: the HUD's menu button opens the pause menu (play only: out of play #hud.busy hides it). It never takes
    // the keyboard's focus (Enter, Recenter, would press it again under the game), and the click is the button's alone
    // (the canvas under it never sees it: no attack)
    { const pb = $('#pausebtn');
      pb.addEventListener('mousedown', (e) => e.preventDefault());
      pb.addEventListener('click', () => { pb.blur(); if (this.state === 'play') this.pause(); }); }
    // MENU-BTN: leaving fullscreen in play pauses (on itch.io Esc leaves the embedded fullscreen and the game never sees
    // the key). A page in a frame (itch.io's embed) may be made fullscreen by the page round it, and then it hears no
    // fullscreenchange of its own: there the frame going from the screen's size to a smaller one counts the same
    const fsLeft = () => { if (!(document.fullscreenElement || document.webkitFullscreenElement)) this.leftFullscreen(); };
    document.addEventListener('fullscreenchange', fsLeft);
    document.addEventListener('webkitfullscreenchange', fsLeft);
    // P264 (a report on v187: fullscreen, out, fullscreen again: black, and the game dead): the browser can drop the
    // WebGL context when the drawing buffer is resized (re-entering fullscreen at a larger size), and nothing caught it.
    // Now a lost context keeps the play (saved where saving is allowed) and comes back through Continue on a fresh page
    { const cv = this.renderer?.renderer?.domElement;
      cv?.addEventListener('webglcontextlost', (e) => {
        e.preventDefault(); if (this._ctxLost) return; this._ctxLost = true;
        console.warn('P264: WebGL context lost; saving and reloading');
        // CTXSAVE-2312 (row 487): the menu, the start and a load's picture are the state 'loading': nothing is played yet, and
        // the save written there was an empty new game over the autosave. The page comes back to the menu, the save as it was
        const inPlay = !!this.hero && this.state !== 'title' && !(CTXSAVE && this.state === 'loading');
        try { if (inPlay && !this.cine && !this.trans) this.save(false); } catch { /* the last autosave stands */ }
        if (CTXSAVE && !inPlay) this._noSave = true;   // (CTXSAVE-2312: nor may a load that ends behind the black save, before the page starts again)
        const mode = inPlay && store.get(SAVE_KEY) ? 'continue' : 'title';
        if (!CTX512) { this.reloadInto(mode); return; }
        // (CTX-512: the world held still under the black until the reload, which waits for a context the new page can have)
        this._ctxHold = true; $('#fade').classList.add('on');
        let times = []; try { times = (JSON.parse(sessionStorage.getItem(CTX_KEY)) || []).filter((x) => Date.now() - x < CTX_LOOP_MS); } catch { /* */ }
        if (times.length >= CTX_LOOP) { $('#fade').classList.remove('on'); startupFailed(Object.assign(new Error(`WebGL context lost ${times.length + 1} times in ${CTX_LOOP_MS / 60000} min`), { stage: 'renderer' }), 'renderer'); return; }
        const restored = new Promise((r) => cv.addEventListener('webglcontextrestored', r, { once: true }));
        waitForGL(CTX_WAIT, restored).then(() => {
          try { sessionStorage.setItem(CTX_KEY, JSON.stringify([...times, Date.now()])); } catch { /* */ }
          this.reloadInto(mode);
        });
      }); }
    let framed = false; try { framed = window.top !== window; } catch { framed = true; }
    if (framed) {
      const full = () => typeof screen !== 'undefined' && innerWidth >= screen.width - 8 && innerHeight >= screen.height - 8;
      let was = full();
      addEventListener('resize', () => { const f = full(); if (was && !f) this.leftFullscreen(); was = f; });
    }
    // a story scene stops when the window loses focus (its music would run on without the picture)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'cinematic') this.pause();
      if (!document.hidden) this.last = performance.now(); // back from another tab: no catch-up for the time away
      this.setBackground();
    });
    // PERF-BATTERY: while the window can't be seen or is not the one in use, the game is drawn at BG_FPS (the user saw
    // 91 % GPU with it behind another window: the desktop app keeps running in the background for its music). The game
    // goes on as before (it keeps real time in steps of at most 1/30 s); back in focus, the next frame is at full rate.
    addEventListener('focus', () => { this._blurred = false; this.setBackground(); });
    window.desktop?.onWindow?.((st) => { this._win = st; this.setBackground(); });
    // F9 / ?perf: frame-time overlay (its own key: F1–F4 pick behaviours; a held key toggles once)
    // (MENU-296: F9 answers only with Settings → More settings → Picture → Performance Overlay on, or ?perf / ?dev /
    //  ?bench in the address, or the desktop app's developer mode, so a stray key never opens it; ?menu296=old: always)
    { const q = new URLSearchParams(location.search), tester = q.has('perf') || q.has('dev') || q.has('bench') || !!window.desktop?.dev;
      addEventListener('keydown', (e) => { if (e.code !== 'F9' || (MENU296 && !tester && this.settings.perf !== 'on')) return; e.preventDefault(); if (!e.repeat) this.perf.overlay(); });
      if (q.has('perf') || (MENU296 && this.settings.perf === 'on')) this.perf.overlay(true); }   // (MENU-296: a stored On shows it from the start)
    this.stutter = new StutterLog(this, { t }); if (STUTTER_URL || (MENU296 && this.settings.stutter === 'on')) this.stutter.set(true);   // (STUTTER-2212)
    addEventListener('blur', () => { if (this.state === 'cinematic') this.pause(); this._blurred = true; this.setBackground(); });
    // (BG-STUCK: a window that takes a key, a click or a moved mouse is the one in use, whatever the last report said: a
    //  "blur" whose "focus" never came (the user, 3.11: Esc in the desktop app, then 8 fps, BG_FPS, until the window
    //  was focused again) ends there)
    const inUse = (e) => { if (this.background && e.isTrusted !== false && !document.hidden) this.foreground(); };
    for (const ev of ['keydown', 'pointerdown', 'wheel']) addEventListener(ev, inUse, true);
    addEventListener('pointermove', (e) => { if (e.movementX || e.movementY) inUse(e); }, true);
  }
  // back in front: the window shows and has the keyboard (BG-STUCK: also checked once a second while in the background)
  foreground() {
    this._blurred = false;
    if (this._win) this._win = { ...this._win, focused: true, minimized: false, visible: true };
    this.setBackground();
  }
  setBackground() {
    const W = this._win, bg = !!(document.hidden || this._blurred || (W && (!W.focused || W.minimized || !W.visible)));
    if (bg === !!this.background) return;
    this.background = bg; this._due = 0; this._drawT = 0;
    this.renderer._fb.length = 0;   // (the automatic resolution starts its count again)
  }
  // the label of the key bound to an action ("E", "Space"...), for prompts
  keyName(action) { return keyLabel(keyFor(action)); }
  // a pointer move that really moved (the browser's own moves after a list is redrawn under a still mouse don't)
  mouseMoved(e) {
    const m = this._ptrAt, moved = !m || m[0] !== e.clientX || m[1] !== e.clientY;
    this._ptrAt = [e.clientX, e.clientY];
    return moved;
  }

  // (P172: the menu's own actions may change the state while it is up: setState knows them by _inAct)
  act(a, btn) {
    if (this.picKeys?.up) return;   // (CONTPEOPLE-2312: Enter on a button that kept the focus under a load's picture)
    this._inAct = (this._inAct || 0) + 1;
    try { return this._act(a, btn); } finally { this._inAct--; }
  }
  _act(a, btn) {
    switch (a) {
      // Continue: the newest of the autosave and the manual slots (SAVE-SLOTS)
      case 'continue': { const n = this.newestSlot(); if (n != null) this.startContinue(slotKey(n)); break; }
      case 'loadgame': this.openChild('loadgame'); this.selectSlot(this.newestSlot()); break;
      case 'savegame': {
        // not during a story scene, a fight, or while he is down: say why, stay in the pause menu
        const why = this.saveBlockReason();
        if (why) { $('#pause-msg').textContent = why; this.audio.play('deny'); break; }
        this.openChild('savegame');
        break;
      }
      case 'slot': this.pickSlot(+btn?.dataset.slot); break;
      // EXP-PLAN §6: a base-game save (exp_base) can start the expanded campaign at chapter 10, in another slot
      case 'slotexp': if (expandedStart(slotInfo(+btn?.dataset.slot)?.raw)) { this.expFrom = +btn.dataset.slot; this.openChild('expslot'); } break;
      case 'slotdel': if (slotInfo(+btn?.dataset.slot)) { this.slotAsk = { kind: 'delete', n: +btn.dataset.slot }; this.openChild('slotconfirm'); } break;
      case 'slotyes': {
        const A = this.slotAsk; this.slotAsk = null;
        if (!A) { this.closeChild(); break; }
        if (A.kind === 'expover') { this.closeChild(); this.writeExpSlot(A.n); break; }
        if (A.kind === 'load') { try { sessionStorage.setItem(BOOT_SLOT_KEY, slotKey(A.n)); } catch { /* */ } this.reloadInto('slot'); break; }
        if (A.kind === 'overwrite') this.writeSlot(A.n);
        else { store.del(slotKey(A.n)); this.slotMsg = t('slot_deleted', { n: A.n }); this.slotMsgBad = false; }
        this.closeChild();
        this.selectSlot(A.n);
        break;
      }
      // New Game over an existing autosave asks first (the user: one press used to wipe the progress); the old
      // autosave is kept aside as lba3_save_v1_before_new, so even a yes can be undone by hand. The manual slots
      // are never touched (SAVE-SLOTS)
      case 'new': if (store.get(SAVE_KEY) && this.screen === 'title') { this.openChild('confirmnew'); break; } // falls through
      case 'newyes':
        if (store.get(SAVE_KEY)) store.set(SAVE_KEY + '_before_new', store.get(SAVE_KEY));
        if (this.dirty) this.reloadInto('new'); else this.startNew();
        break;
      case 'settings': case 'controls': case 'credits': this.openChild(a); break;
      case 'su_open': case 'su_start': case 'su_defaults': this.setup248.act(a); break;   // (SETUP-248)
      // INVENTORY-CALM: the pause menu's Journal: the inventory window on its Journal tab; it shuts back to this menu
      case 'journal': if (this.state !== 'pause' || !this.hero) break; this.hideScreens(); this.setState('inventory'); this.inventory.show(true, { tab: 'journal', from: 'pause' }); this.input.clearEdges?.(); break;
      case 'padedit': if (this._padWait) this.endPadWait(null); this._padEdit = !this._padEdit; this.buildPadMap(); this.menuSel = 0; this.focusMenu(true); break;   // (CTL613: the list of buttons, open or closed)
      case 'resetkeys': if (this.ctab === 'pad') { if (PAD1412) this.settings.padKeys1412 = {}; else this.settings.padKeys = {}; this._padNote = t('pr_reset'); } else this.settings.keys = {}; this.applySettings(); this.buildRebind(); break;   // (ORDER-90: each tab resets its own device)
      case 'back': this.closeChild(); break;
      case 'exitapp': window.desktop?.quit(); break; // (the desktop app only: desktop/preload.js)
      case 'resume': {
        this.hideScreens();
        const back = this.pausedFrom; this.pausedFrom = null;
        if (this.cine) { this.setState('cinematic'); this.cine.resume(); } else this.setState(back && back !== 'pause' ? back : 'play');
        this.input.clearEdges?.();
        break;
      }
      case 'quit': {
        // (never save half a cinematic) — a full storage asks once before quitting without the save
        const r = this.cine ? 'skip' : this.save(false);
        if ((r === 'quota' || r === 'fail') && !this._quitAnyway && this.screen === 'pause') { this._quitAnyway = true; $('#pause-msg').textContent = t('quit_full'); this.audio.play('deny'); break; }
        this.reloadInto('title');
        break;
      }
      case 'bench':
        if (this.cine) break;
        this.hideScreens();
        this.bench.run().then((text) => { if (!text) return; $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause'); });
        break;
      // AUTO-QUALITY: the routes as the player plays them, Quality Auto on (engine/bench.js runAuto)
      case 'benchauto':
        if (this.cine) break;
        this.hideScreens();
        this.bench.runAuto().then((text) => { if (!text) return; $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause'); });
        break;
      // FPS30: the same routes at Unlimited, 60 and 30 (engine/bench.js runPacing)
      case 'benchfps':
        if (this.cine) break;
        this.hideScreens();
        this.bench.runPacing().then((text) => { if (!text) return; $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause'); });
        break;
      // BENCH-613: from Settings → Advanced: the full benchmark at the menu's presets (Low, Balanced, High), a game going
      case 'benchset':
        if (this.cine || !this.hero || this.state === 'title' || !this.menuStack?.some((m) => m.id === 'pause')) { this.hud.toast('bench_need_game'); break; }   // (a game going: Settings opened from the pause menu)
        this.hideScreens();
        if (PERF613MENU) { this.bench.run613({ quality: 'balanced' }).then((text) => { if (!text) return; $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause'); save613(text); }); break; }   // (PERF613MENU: the laptop run, its file in Downloads)
        this.bench.run(MENU_QUALITIES).then((text) => { if (!text) return; $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause'); });
        break;
      // STUTTER-2212: the stutter recorder's text: a file in Downloads, and with a game going on the results screen too
      case 'stuttersave': {
        const text = this.stutter?.text(); if (!text) { this.hud.toast('st_none'); break; }
        save613(text, 'stutter');
        if (this.cine || !this.hero || this.state === 'title' || !this.menuStack?.some((m) => m.id === 'pause')) { this.hud.toast('st_saved'); break; }
        this.hideScreens(); $('#bench-out').value = text; this.showScreen('benchres'); this.setState('pause');
        break;
      }
      case 'benchcopy': {
        // (COPY613, the user 8.12: "Copy doesn't copy": on itch the game runs in a frame the browser denies the clipboard
        //  API; the old way, the text selected and copied, still works there. ?copy613=old: the clipboard API only)
        const ta = $('#bench-out'), old = () => { try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); return document.execCommand('copy'); } catch { return false; } };
        if (COPY613 && !navigator.clipboard) { if (old()) this.hud.toast('bench_copied'); break; }
        navigator.clipboard?.writeText(ta.value).then(() => this.hud.toast('bench_copied'), () => { if (COPY613 && old()) this.hud.toast('bench_copied'); });
        break;
      }
      // (RETRY, the user 8.11: "Retry goes back to the last autosave with full health")
      case 'retry': if (store.get(SAVE_KEY)) { try { sessionStorage.setItem(RETRY_KEY, '1'); } catch { /* */ } this.reloadInto('continue'); } else this.reloadInto('new'); break;
      case 'explore':
        this.hideScreens(); this.hud.show(true); this.camRig.override = null; this.setState('play');
        this.story.afterEnding();
        this.updateObjective();
        if (FREEPLAY1712) this.save(false);
        break;
    }
  }

  // P172 (a pilot tester, 28.11: Esc in Twinsen's cellar — "the menu didn't open properly and nothing worked", a reload):
  // the pause menu opens from play, a talk or a story scene, and from a door's fade or an area built behind the black once
  // the new scene is there (_pauseWanted); it remembers the state it came from (pausedFrom) and Resume returns to it.
  // While it is up nothing but the menu changes the game's state (setState: a story's timer or a scene's callback that
  // fires meanwhile is kept for Resume), and a door's fade waits (updateTransition): the menu, the keys and the scene behind
  // it can no longer come apart (a talk or a room started under the open menu left it shown and dead)
  // ORDER-90: a pad came (the toast names it; a pause the loss made ends) or went (in play with it in use: a pause)
  padConnected(p) {
    const P = padInfo(p);
    this.hud?.toast?.('pad_conn_toast', { name: P.name });
    if (this.screen === 'controls') { this.padStatus(); this.padDraw(); }
    if (this._padLostPause && this.state === 'pause') { this._padLostPause = false; this.setPadLostLine(false); this.act('resume'); }
  }
  padLost(p) {
    if ([...(navigator.getGamepads?.() || [])].some((x) => x && x.connected && x.index !== p?.index)) return;   // (another pad is still there)
    if (this.screen === 'controls') { this.padStatus(); this.padDraw(); }
    if (this.state === 'play' && !this.trans && this.input.lastDevice === 'pad') {
      this.pause();
      if (this.state !== 'pause') return;
      this._padLostPause = true; this.setPadLostLine(true);
      const k = (ev) => {
        if (ev.code === 'Escape') return;   // (Esc is the pause menu's own Resume)
        removeEventListener('keydown', k, true);
        if (this._padLostPause && this.state === 'pause') { this._padLostPause = false; this.setPadLostLine(false); this.input.lastDevice = 'kbd'; this.act('resume'); }
      };
      addEventListener('keydown', k, true);
    } else this.hud?.toast?.('pad_lost_toast');
  }
  // MENU-BTN: out of fullscreen during play: the pause menu (not over a menu, a talk, a story scene or the title)
  // (a browser that also hands the page the Esc that left fullscreen, before or after the event: that Esc must not
  //  close the menu it opened again — the pause menu's Back waits FS_ESC_MS)
  leftFullscreen() {
    if (this.state === 'play' && !this.screen && this.hero && !this.cine) { this.pause(); if (this.state === 'pause') this._fsPauseAt = performance.now(); }
  }
  setPadLostLine(on) { const el = typeof document !== 'undefined' && document.getElementById('pause-padlost'); if (!el) return; el.textContent = on ? t('pad_lost_pause') : ''; el.classList.toggle('hidden', !on); }
  pause() {
    if (this._padLostPause) { this._padLostPause = false; this.setPadLostLine(false); }
    if (this.state === 'cinematic' && this.cine) { this.pauseThumb = null; this.cine.pause(); this.pausedFrom = null; this.setState('pause'); this.showScreen('pause'); return; }
    if (this.trans) { if (PAUSE_FROM.has(this.state)) this._pauseWanted = true; return; }
    if (!PAUSE_FROM.has(this.state)) return;
    this._pauseWanted = false;
    this.pausedFrom = this.state;
    if (this.state === 'play') this.tutorial?.finish?.('menu');   // (MENU-BTN: the menu tip is learned)
    this.pauseThumb = null; this._thumbTok = (this._thumbTok || 0) + 1;
    this.setState('pause');
    this.showScreen('pause');
    this.input.clearEdges?.();
    // SAVE-SLOTS: the picture for a save slot, taken from the frame drawn as the pause menu opens (after this frame's
    // render, before the browser shows it and clears the canvas); never on a session where it once took too long
    if (!this.thumbOff) { const f0 = this.renderer.renderer.info.render.frame; queueMicrotask(() => this.grabThumb(f0)); }
  }

  // ------------------------------------------------ save slots (SAVE-SLOTS)
  anySave() { for (let n = 0; n <= SLOT_COUNT; n++) if (store.get(slotKey(n))) return true; return false; }
  // the slot Continue loads: the newest readable save (the autosave on a tie, or when no save says when it was made)
  newestSlot() {
    let best = null;
    for (let n = 0; n <= SLOT_COUNT; n++) { const I = slotInfo(n); if (I?.s && (!best || I.at > best.at)) best = I; }
    return best ? best.n : store.get(SAVE_KEY) ? 0 : null;
  }
  // why a manual save can't be made now ('' when it can): LBA2 saves anywhere; here not in the middle of a story
  // scene, a fight, or while he is down
  saveBlockReason() {
    const h = this.hero;
    if (!h || this.state === 'title') return t('nosave_here');
    if (this.cine || this.cutscene) return t('nosave_scene');
    if (h.dead || h.hp <= 0) return t('nosave_dead');
    if (this.benching || this.room?.id === 'arena') return t('nosave_here');
    if (this.trans) return t('nosave_wait');
    if (this.inFight()) return t('nosave_fight');
    return '';
  }
  inFight() {
    const h = this.hero;
    if (this.combatDir?.holders.size) return true;
    if ($('#bossbar') && !$('#bossbar').classList.contains('hidden')) return true;
    return this.enemies.some((e) => e.alive && e.present && !e.def?.passive && FIGHT.has(e.state) && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 15);
  }
  // A 160x90 JPEG of the canvas (cropped to 16:9) for a save slot. `f0`: the renderer's frame count when asked; a
  // frame drawn since is still in the canvas, otherwise one is drawn here. The main thread only copies the frame out
  // (createImageBitmap: a GPU-side copy, no wait) and hands it to a small worker (THUMB_WORKER), which reads it back,
  // encodes it and answers with a data URL. Reading it back on the main thread (toDataURL / toBlob of a 2D canvas)
  // blocked until the GPU had finished every frame queued before it. The main thread's step is timed (thumbMs); over
  // THUMB_MS the picture is dropped and pictures stay off for the session. No worker or OffscreenCanvas: no picture.
  // A save made before the picture is ready is made without one.
  grabThumb(f0) {
    if (this.state !== 'pause' || this.cine || typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') return;
    const token = (this._thumbTok = (this._thumbTok || 0) + 1), t0 = performance.now();
    const live = () => token === this._thumbTok && this.state === 'pause' && !this.thumbOff;
    let bmp;
    try {
      const R = this.renderer.renderer, src = R.domElement;
      if (R.info.render.frame === f0) this.renderer.render();
      const W = src.width, H = src.height, k = Math.min(W / THUMB_W, H / THUMB_H), sw = Math.round(THUMB_W * k), sh = Math.round(THUMB_H * k);
      bmp = createImageBitmap(src, Math.round((W - sw) / 2), Math.round((H - sh) / 2), sw, sh, { resizeWidth: THUMB_W, resizeHeight: THUMB_H, resizeQuality: 'medium' });
      this._thumbW ??= new Worker(URL.createObjectURL(new Blob([THUMB_WORKER], { type: 'text/javascript' })));
    } catch { this.thumbOff = true; return; }
    this.thumbMs = performance.now() - t0;
    if (this.thumbMs > THUMB_MS) { this.thumbOff = true; bmp.then((b) => b.close(), () => {}); return; }
    const w = this._thumbW;
    bmp.then((b) => {
      if (!live()) { b.close(); return; }
      w.onmessage = (e) => { const u = e.data?.url; if (e.data?.token !== this._thumbTok) return; if (live() && typeof u === 'string' && u.startsWith('data:image/jpeg') && u.length <= THUMB_MAX) this.pauseThumb = u; this.thumbDone = token; };
      w.onerror = () => { this.thumbOff = true; this.thumbDone = token; };
      w.postMessage({ bmp: b, max: THUMB_MAX, token }, [b]);
    }, () => { this.thumbDone = token; });
  }
  // a manual save into slot n: the autosave's snapshot, its time, the picture. A full storage keeps the slot's old
  // save and says so (first tried again without the picture).
  writeSlot(n) {
    const key = slotKey(n), data = this.stamp(this.scene323?.held(false) ?? this.snapshot());   // (GEN-323: over a talk, the game as it began)
    let r = this.pauseThumb ? store.put(key, { ...data, thumb: this.pauseThumb }) : 'quota';
    if (r === 'quota') r = store.put(key, data);
    this.slotMsg = r === 'ok' ? t('slot_saved', { n }) : t(r === 'quota' ? 'slot_full' : 'slot_fail');
    this.slotMsgBad = r !== 'ok';
    if (r !== 'ok') this.audio.play('deny');
    return r;
  }
  // EXP-PLAN §6: the expanded campaign's chapter-10 start, made from the base-game save in slot `expFrom` (expandedStart),
  // written to manual slot n (never the source), then back on the Load list with the new slot selected
  writeExpSlot(n) {
    const from = this.expFrom, data = from != null && n && n !== from ? expandedStart(slotInfo(from)?.raw) : null;
    let r = 'fail';
    if (data) r = store.put(slotKey(n), this.stamp(data));
    this.slotMsg = r === 'ok' ? t(BIG ? 'bc_exp_written' : 'exp_written', { n }) : t(r === 'quota' ? 'slot_full' : 'slot_fail');
    this.slotMsgBad = r !== 'ok';
    if (r !== 'ok') this.audio.play('deny');
    this.expFrom = null;
    // (the slot list it was picked on closes too: the Load list again)
    while (this.menuStack?.length && this.menuStack[this.menuStack.length - 1].id !== 'loadgame') this.menuStack.pop();
    this.closeChild();
    this.selectSlot(n);
    return r;
  }
  // a slot pressed: Save Game writes it (asking first over an occupied one), Load Game loads it; on the expanded
  // campaign's slot list (expslot) an empty slot takes the new save, an occupied one asks first, the source can't be picked
  pickSlot(n) {
    if (!(n >= 0 && n <= SLOT_COUNT)) return;
    // (P213, the user: Load Game in the pause menu: a game in progress asks first, then the page reloads into that slot,
    //  as Save & quit and Retry do, so nothing of the running game is carried over)
    if (this.screen === 'loadgame') { if (!store.get(slotKey(n))) return; if (this.menuStack?.[0]?.id === 'pause') { this.slotAsk = { kind: 'load', n }; this.openChild('slotconfirm'); return; } this.startContinue(slotKey(n)); return; }
    if (this.screen === 'expslot') {
      if (!n || n === this.expFrom) return;
      if (slotInfo(n)) { this.slotAsk = { kind: 'expover', n }; this.openChild('slotconfirm'); return; }
      this.writeExpSlot(n);
      return;
    }
    if (this.screen !== 'savegame' || !n) return;
    if (slotInfo(n)) { this.slotAsk = { kind: 'overwrite', n }; this.openChild('slotconfirm'); return; }
    this.writeSlot(n);
    this.buildSlots('savegame');
    this.selectSlot(n);
  }
  selectSlot(n) {
    const k = this.menuButtons().findIndex((b) => b.classList.contains('slot') && +b.dataset.slot === n);
    if (k >= 0) this.menuSel = k;
    this.focusMenu(true);
  }
  // one slot's picture and lines (a button on the lists, a card on the confirmation)
  slotCard(el, n, I, latest) {
    const s = I?.s, mk = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text != null) e.textContent = text; return e; };
    const pic = mk('span', 'slot-pic');
    if (typeof I?.raw.thumb === 'string' && I.raw.thumb.startsWith('data:image/jpeg')) { const im = document.createElement('img'); im.src = I.raw.thumb; im.alt = ''; pic.append(im); }
    else pic.append(mk('i', '', n ? String(n) : 'A'));
    const txt = mk('span', 'slot-txt'), name = mk('b', 'slot-name', n ? t('slot_n', { n }) : t('slot_auto'));
    if (latest) name.append(mk('em', 'slot-tag', t('slot_latest')));
    txt.append(name);
    if (!I) txt.append(mk('span', 'slot-ch', t('slot_empty')));
    else if (!s) txt.append(mk('span', 'slot-ch', t('slot_bad')));
    else {
      const key = s.flags.chapterKey, num = chapterNumber(key, s.flags);
      const part = BIG ? partOf(key, s.flags) : key, no = BIG ? bigNumber(part, s.flags) : num;   // (BIGCH-2412)
      txt.append(mk('span', 'slot-ch', (no ? t('chapter_n', { n: no }) + ' · ' : '') + (BIG ? partTitle(part) : t('chapter_' + key))));
      const meta = [placeName(s.room)];
      if (Number.isFinite(s.played)) meta.push(playedText(s.played));
      if (I.at) meta.push(new Date(I.at).toLocaleString(getLang() === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }));
      txt.append(mk('span', 'slot-meta', meta.join(' · ')));
    }
    el.classList.toggle('empty', !I);
    el.append(pic, txt);
  }
  // the Save Game list (the six slots) or the Load Game list (the Autosave and the six slots, a Delete on each
  // manual one; under a base-game save the expanded campaign's start), or the slot list for that start (expslot: the six
  // slots, the source dimmed), then Back
  buildSlots(id) {
    const load = id === 'loadgame', exp = id === 'expslot', list = $(`#${id} .slot-list`), latest = load ? this.newestSlot() : null;
    list.textContent = '';
    for (let n = load ? 0 : 1; n <= SLOT_COUNT; n++) {
      const I = slotInfo(n), row = document.createElement('div'), b = document.createElement('button');
      row.className = 'slot-row';
      b.className = 'slot'; b.dataset.act = 'slot'; b.dataset.slot = n;
      this.slotCard(b, n, I, load && I && n === latest);
      if ((load && !I) || (exp && n === this.expFrom)) b.disabled = true;
      row.append(b);
      if (load && n && I) { const d = document.createElement('button'); d.className = 'slot-del'; d.dataset.act = 'slotdel'; d.dataset.slot = n; d.textContent = t('slot_delete'); d.setAttribute('aria-label', t('slot_delete') + ' ' + t('slot_n', { n })); row.append(d); }
      list.append(row);
      // EXP-PLAN §6: under a save that goes on as the base game (exp_base), the expanded campaign from chapter 10
      if (load && I?.s?.flags?.exp_base) {
        const xr = document.createElement('div'), x = document.createElement('button');
        xr.className = 'slot-row slot-exp-row';
        x.className = 'slot-exp'; x.dataset.act = 'slotexp'; x.dataset.slot = n; x.textContent = t(BIG ? 'bc_exp_start' : 'exp_start');
        x.setAttribute('aria-label', t(BIG ? 'bc_exp_start' : 'exp_start') + ', ' + (n ? t('slot_n', { n }) : t('slot_auto')));
        xr.append(x);
        list.append(xr);
      }
    }
    const back = document.createElement('button'); back.dataset.act = 'back'; back.className = 'slot-back'; back.textContent = t('back');
    list.append(back);
    const m = $(`#${id} .menu-msg`);
    m.textContent = this.slotMsg || (exp ? t('exp_pick', { slot: this.expFrom ? t('slot_n', { n: this.expFrom }) : t('slot_auto') }) : ''); m.classList.toggle('bad', !!this.slotMsgBad);
    this.slotMsg = ''; this.slotMsgBad = false;
  }
  buildSlotConfirm() {
    const A = this.slotAsk || { kind: 'overwrite', n: 1 }, S = $('#slotconfirm');
    S.querySelector('h1').textContent = A.kind === 'load' ? t('slot_load_q') : t(A.kind === 'delete' ? 'slot_delete_q' : 'slot_overwrite_q', { n: A.n });
    const card = S.querySelector('.slot-card'); card.textContent = '';
    this.slotCard(card, A.n, slotInfo(A.n), false);
    S.querySelector('[data-act="slotyes"]').textContent = t(A.kind === 'load' ? 'slot_load_yes' : A.kind === 'delete' ? 'slot_delete_yes' : 'slot_overwrite_yes');
    if (A.kind === 'expover') S.querySelector('h1').textContent = t('exp_over_q', { n: A.n });
  }
  // the controls list in two columns (a wide window): left / right go across to the key beside (UI-PASS)
  keysNav(btns) {
    const i = this.input, d = i.menu('right') ? 1 : i.menu('left') ? -1 : 0;
    const cur = btns[this.menuSel]; if (!d || !cur?.classList.contains('keybtn')) return false;
    const rows = [...document.querySelectorAll('#rebind .krow')], r = rows.indexOf(cur.closest('.krow')), cols = getComputedStyle($('#rebind')).gridTemplateColumns.split(' ').length;
    if (cols < 2) return true;
    const per = +getComputedStyle($('#rebind')).getPropertyValue('--rows') || rows.length, to = rows[r + d * per]?.querySelector('.keybtn');
    const k = to ? btns.indexOf(to) : -1;
    if (k >= 0) { this.menuSel = k; this.focusMenu(true); this.audio.play('blip'); }
    return true;
  }
  // the Load list: up / down go from slot to slot (past the Delete buttons), right / left between a slot and its Delete
  slotNav(btns) {
    const i = this.input, cur = btns[this.menuSel], isDel = (b) => !!b?.classList.contains('slot-del');
    const go = (b) => { const k = btns.indexOf(b); if (k >= 0 && k !== this.menuSel) { this.menuSel = k; this.focusMenu(true); this.audio.play('blip'); } };
    if (i.menu('right')) { if (cur?.classList.contains('slot')) go(cur.parentElement.querySelector('.slot-del')); return true; }
    if (i.menu('left')) { if (isDel(cur)) go(cur.parentElement.querySelector('.slot:not(:disabled)')); return true; }
    const d = i.menu('down') ? 1 : i.menu('up') ? -1 : 0;
    if (!d) return false;
    let k = isDel(cur) ? Math.max(0, btns.indexOf(cur.parentElement.querySelector('.slot'))) : this.menuSel;
    for (let n = 0; n < btns.length; n++) { k = (k + d + btns.length) % btns.length; if (!isDel(btns[k])) break; }
    this.menuSel = k; this.focusMenu(true); this.audio.play('blip');
    return true;
  }

  syncSettingsUI() {
    const s = this.settings, L = (a) => keyLabel(keyFor(a));
    camReturnRow(s);   // (PADCAM-2312: its row only while a pad has the Free camera)
    const segVal = (k) => (k === 'quality' ? (s.qualityAuto ? 'auto' : chipFor(s.quality)) : String(s[k]));   // (QUALITY-294: a preset off the menu lights the chip above it)
    // (MENU-296: Movement and Camera light Auto where the row has the chip; Quick Setup's cards, without one, the value in use)
    const val = (g) => (MENU296 && AUTO_OF[g.dataset.setting] && s[AUTO_OF[g.dataset.setting]] === 'on' && g.querySelector('[data-v="auto"]') ? 'auto' : segVal(g.dataset.setting));
    document.querySelectorAll('.seg').forEach((g) => { const v = val(g); g.querySelectorAll('button').forEach((b) => { const on = v === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); });
    document.querySelectorAll('[data-range]').forEach((r) => { r.value = s[r.dataset.range]; this.syncRange(r); });
    // one line under a few rows, only where the choice isn't obvious (or depends on another setting)
    const hint = {
      controls: () => t('set_h_' + s.controls),
      autoControls: () => t('set_h_autoctrl_' + s.autoControls),
      camera: () => t('set_h_cam_' + s.camera, { l: L('camL'), r: L('camR') }),
      camDist: () => t('set_h_cd'),
      res: () => t('set_h_res_' + s.res),
      aa: () => t(s.quality === 'low' && !s.qualityAuto ? 'set_h_aa_low' : 'set_h_aa_' + s.aa),
      // (AUTO-QUALITY: what Auto runs now, in words; PERF-BATTERY: the battery profile's note)
      quality: () => [s.qualityAuto && this.autoQ ? t('set_h_q_auto', { s: this.autoQ.labelText(t) + (this.autoQ.gov.phase === 'evaluate' && !this.autoQ.test ? t('set_h_q_settling') : ''), f: s.fps === '30' ? '30' : '60' }) : '', this.renderer.batteryProfile() ? t('set_h_q_battery') : ''].filter(Boolean).join(' '),
      minimap: () => (s.hud === 'lba' ? t(HUD2412 ? 'set_h_mm_hud24' : 'set_h_mm_hud') : HUD2412 ? t('set_h_mm24') : ''),
      // (UI-PASS: every row says what it does; the keys named are the ones in use)
      lang: () => t('set_h_lang'),
      difficulty: () => t('set_h_df_' + s.difficulty),
      textSpeed: () => t('set_h_ts'),
      autoTalk: () => t('set_h_at_' + (s.autoTalk === 'off' ? 'off' : 'on'), { k: this.hud.key('interact') }),
      tips: () => t('set_h_tips_' + (s.tips === 'off' ? 'off' : 'on')),
      textSize: () => t('set_h_tsz'),
      setup248: () => t('su_set_h'),   // (SETUP-248: the Quick Setup button)
      shake: () => t('set_h_shake'),
      camReturn: () => t('m296_h_camret'),   // (PADCAM-2312)
      padRumble: () => t('set_h_rumble'),   // (ORDER-90)
      keys: () => t('set_h_keys'),
      bench: () => t(PERF613MENU ? 'set_h_bench613' : 'set_h_bench'),
      // (CONTROLS-157: each device's own rows)
      kbCamSens: () => t('set_h_kbsens', { l: L('camL'), r: L('camR') }), kbInvert: () => t('set_h_kbinv'),
      padCamSens: () => t('set_h_padsens'), padInvert: () => t('set_h_padinv'), padDead: () => t('set_h_dead'),
      padGlyphs: () => t('set_h_pg_' + (s.padGlyphs === 'xbox' || s.padGlyphs === 'ps' ? s.padGlyphs : 'auto')),
      aimAssist: () => t('set_h_aa'),
      lockMode: () => t('set_h_lm_' + (s.lockMode === 'hold' ? 'hold' : 'toggle') + (PAD1412 && this.input.lastDevice === 'pad' ? '1412' : ''), { k: this.input.lastDevice === 'pad' || this.input.lastDevice === 'touch' ? this.hud.key('focus') : `${L('focus')} / right-click` }),   // (PAD-1412: on a pad R3 also switches)   // (CONTROLS-157: hud.key names the pad's RB / R1)
      visual: () => t('set_h_vis_' + (s.visual === '1997' ? '1997' : '2026')),
      hud: () => HUD2412 ? t('set_h_hud24_' + (s.hud === 'lba' ? 'lba' : 'modern')) : t('set_h_hud_' + (s.hud === 'lba' ? 'lba' : UI613B && this.touch ? 'modern_touch' : 'modern')),   // (UI-613 part 2: no minimap on touch)
      weather: () => t('set_h_wx_' + (s.weather === 'off' ? 'off' : 'on')),
      music: () => t('set_h_music'), sfx: () => t('set_h_sfx'), voice: () => t('set_h_voice'),
      voiceMode: () => t('set_h_vm_' + (s.voiceMode === 'real' ? 'real' : 'expressive')),
      // (MENU-296: the master Volume, the overlay's switch)
      stutter: () => t('st_h_' + (s.stutter === 'on' ? 'on' : 'off')), stuttersave: () => t('st_h_save'),   // (STUTTER-2212)
      volume: () => t('m296_h_volume'), perf: () => t('m296_h_perf_' + (s.perf === 'on' ? 'on' : 'off')),
    };
    if (MENU296) {
      // (MENU-296: Auto on Movement / Camera says what each device gets and what runs now; Graphics' Auto in plain words; the
      //  Keys link names what the Controls screen holds now; Quick Setup's button its three questions)
      const mv = hint.controls, cam = hint.camera;
      hint.controls = () => (s.moveAuto === 'on' ? t('m296_h_mv_auto', { now: t(s.controls === 'modern' ? 'ctrl_modern' : 'ctrl_classic') }) : mv());
      hint.camera = () => (s.camAuto === 'on' ? t('m296_h_cam_auto', { now: t('cam_' + s.camera) }) : cam());
      hint.quality = () => [s.qualityAuto && this.autoQ ? qualityAutoLine(t, this.autoQ.tier(), this.autoQ.gov.phase === 'evaluate' && !this.autoQ.test, s.fps === '30' ? '30' : '60') : '', this.renderer.batteryProfile() ? t('set_h_q_battery') : ''].filter(Boolean).join(' ');
      hint.keys = () => t('m296_h_keys');
      hint.setup248 = () => t('m296_su_set_h');
    }
    hint.fps = () => { const base = t('set_h_fps_' + (s.fps === '30' ? '30' : s.fps === '60' ? '60' : 'auto')), on = this.frameRateOnScreen(); return on ? base + ' ' + t(on.even ? 'set_h_fps_even' : 'set_h_fps_screen', on) : base; };   // (PACE-ALL: Unlimited's even pace)   // (the user, 18.11: a steady 30 FPS option)
    const q = hint.quality; hint.quality = () => q() || t('set_h_q_hand');
    this._setHint = hint;
    // (CONTROLS-157: the device in use is marked beside its heading — by words, not a colour)
    document.querySelectorAll('#settings .set-group').forEach((h) => { const on = h.dataset.dev === (this.input.lastDevice === 'pad' ? 'pad' : 'kbd'); h.classList.toggle('in-use', on); const u = h.querySelector('.set-use'); if (u) u.textContent = on ? t('set_grp_use') : ''; });
    document.querySelectorAll('#settings [data-hint], #controls [data-hint]').forEach((row) => { const h = row.querySelector('.set-hint'); if (!h) return; try { h.textContent = hint[row.dataset.hint]?.() ?? ''; } catch (e) { h.textContent = ''; console.error('[settings] hint ' + row.dataset.hint, e); } });   // (SETTINGS-303: one row's line failing leaves the rest)
    this.settingsDesc();
    if (this.screen === 'controls' && MENU296) this.tuneDesc(this.menuButtons()[this.menuSel]);
    this.setup248?.sync();   // (SETUP-248: the same settings on the Quick Setup screen)
  }
  // UI-PASS: the line under the settings panel says what the selected row does (the tab bar: how to turn the page;
  // Advanced: what it holds; Back: nothing)
  settingsDesc() {
    const el = $('#settings .set-desc'); if (!el || this.screen !== 'settings') return;
    const it = this.settingsItems()[this.menuSel], H = this._setHint || {};
    let txt = '';
    const G = new Glyphs(this.input);   // (CONTROLS-157: a pad's LB / RB as glyphs, in the style in use)
    if (it?.classList.contains('set-tabs')) txt = t('set_h_tabs', { k: this.input.lastDevice === 'pad' ? `${G.c('lb')} / ${G.c('rb')}` : `${keyLabel(keyFor('cycle'))} / ← →` });
    else if (it?.classList.contains('set-fold')) txt = t('set_h_fold', { list: [...it.nextElementSibling.querySelectorAll(MENU296 ? '.set-group' : '.set-label')].map((l) => l.textContent).join(', ') });   // (MENU-296: its three groups)
    else if (it?.dataset.hint) { try { txt = H[it.dataset.hint]?.() ?? ''; } catch (e) { txt = ''; console.error('[settings] desc ' + it.dataset.hint, e); } }   // (SETTINGS-303)
    // (HE-LTR: the tab bar's line is a key hint, "{keys}: turn the page": its keys before its words as in English)
    const plain = G.plain(txt);
    if (el.textContent !== plain || el.dataset.k !== txt) { el.dataset.k = txt; if (it?.classList.contains('set-tabs')) el.innerHTML = G.fill(hintLine(txt)); else el.textContent = txt; }
  }

  // The controls screen (UI-PASS): one list, an action's key beside what it does, from the keys in use (the movement
  // scheme chosen, rebound keys by their names). A rebindable action's key is a button: pick it, press the new key
  // (Esc, or B on a pad, cancels). The rest (the behaviours, the mouse, the pad) are listed as they are. It was a fixed
  // table naming both schemes' default keys whatever was bound, then a second list of the same actions to rebind,
  // whose first entry sat below the window's edge when the screen opened.
  buildRebind() {
    const el = $('#rebind');
    if (!el) return;
    const L = (a) => keyLabel(keyFor(a)), classic = this.settings.controls !== 'modern';
    const DESC = {
      up: classic ? 'ct_fwd' : 'ct_up', down: classic ? 'ct_back' : 'ct_down', left: classic ? 'ct_tleft' : 'ct_left', right: classic ? 'ct_tright' : 'ct_right',
      action: 'ct_action', interact: 'ct_interact', attack: 'ct_attack', ball: 'ct_ball', dodge: 'ct_dodge', focus: 'ct_focus', tswitch: 'ct_next',
      swap: 'ct_swap', weapons: 'ct_wheel', view: 'ct_view', recenter: 'ct_recenter', map: 'ct_map', inventory: 'ct_inv', pause: 'ct_pause',
    };
    el.textContent = '';
    const row = (desc, key) => { const r = document.createElement('div'); r.className = 'krow'; const d = document.createElement('span'); d.className = 'kdesc'; d.textContent = desc; r.append(d, key); el.append(r); return r; };
    const fixed = (text) => { const k = document.createElement('span'); k.className = 'kfix'; k.textContent = text; return k; };
    for (const a of REBINDABLE) {
      const b = document.createElement('button'); b.className = 'keybtn'; b.textContent = b.dataset.key = L(a); b.dataset.action = a;
      b.setAttribute('aria-label', `${t('kb_' + a)}: ${L(a)}`);
      b.addEventListener('click', () => {
        // one key awaited at a time: a second click (on this or another action) replaces the first
        this._rebindOff?.(); el.querySelectorAll('.keybtn.wait').forEach((x) => { x.classList.remove('wait'); x.textContent = x.dataset.key; });
        b.textContent = t('rebind_press'); b.classList.add('wait');
        const sel = Math.max(0, this.menuButtons().indexOf(b));
        const on = (e) => {
          e.preventDefault(); e.stopPropagation();
          if (e.repeat) return; // (Enter held from pressing the button is not the new key)
          this._rebindOff();
          if (e.code !== 'Escape') { this.settings.keys = { ...(this.settings.keys || {}), [a]: e.code }; this.applySettings(); }
          this.buildRebind(); this.menuSel = sel; this.focusMenu();
          this.input.clearEdges?.(); // (the key just taken doesn't also act on the menu)
        };
        this._rebindOff = () => { removeEventListener('keydown', on, true); this._rebindOff = null; };
        addEventListener('keydown', on, true);
      });
      // (the label names the action for the tests and screen readers; the line says what it does)
      const lab = document.createElement('label'); lab.textContent = t('kb_' + a); lab.className = 'kname';
      row(t(DESC[a]), b).prepend(lab);
    }
    row(t('ct_beh'), fixed(`${t('ct_hold', { k: 'Ctrl' })} + ${L('left')} / ${L('right')} · F1–F4 · ${L('cycle')}`));
    if (HUD2412) row(t('ct_quick'), fixed(['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].map((a) => keyFor(a) ? L(a) : '').filter(Boolean).join(' · ')));
    row(t('ct_freecam'), fixed(`${L('camL')} / ${L('camR')} · ${t('ct_rdrag')}`));
    row(t('ct_mouse'), fixed(t('ct_mouse_keys')));
    el.style.setProperty('--rows', Math.ceil(el.children.length / 2));
    $('#controls .kscheme').textContent = t('ct_scheme', { s: t(classic ? 'ctrl_classic' : 'ctrl_modern') });
    this.buildPadMap();
    this.ctTab(this.ctab || 'kbd');
  }
  // CONTROLS-157 / ORDER-90: the gamepad's page. Its twelve buttons are rebindable (pick a row, press the new button on
  // the pad; the d-pad or Esc cancels; a button already taken swaps with it); the sticks and the d-pad are fixed. Beside
  // the list a drawing of the pad (our own line art, by the pad's family) names what each button does; under them the
  // test strip lights an action while its button is held. The line above says which pad is connected.
  buildPadMap() {
    const el = $('#padmap'); if (!el) return;
    const I = this.input, g = (c) => ctrlHtml(I, c), esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const fixedRows = [[t('ct_p_move'), g('ls'), 'move'], [t('ct_p_cam'), g('rs'), 'cam'],
      ...(HUD2412 ? [[t('ct_p_quick', { x: I.hintOf('attack').ctrl ? I.hintOf('attack').text : I.padLabel('x'), y: I.hintOf('ball').ctrl ? I.hintOf('ball').text : I.padLabel('y') }), g('rt')]] : []),
      ...(CTL613 ? [[t('ct_p_behs', { n: t('beh_normal'), a: t('beh_athletic'), g: t('beh_aggressive'), d: t('beh_discreet') }), g('dpad'), 'dpad']]
        : ['normal', 'athletic', 'aggressive', 'discreet'].map((b, i) => [t('ct_p_beh', { b: t('beh_' + b) }), g(['du', 'dr', 'dd', 'dl'][i])]))];
    const DESC = { action: 'ct_p_a', dodge: 'ct_dodge', attack: 'ct_attack', ball: 'ct_ball', swap: 'ct_swap', focus: 'ct_focus', map: 'ct_p_lt', weapons: 'ct_wheel', inventory: 'ct_inv', pause: 'ct_pause', view: 'ct_view', r3: 'ct_p_r3' };
    if (PAD1412) Object.assign(DESC, { action: 'ct_p_a1412', interact: 'ct_interact', attack: 'ct_p_x1412', r3: 'ct_p_r31412' });   // (PAD-1412: B interacts, R3 locks on)
    const moved = (a) => padButtonOf(a) !== padDefaultOf(a);
    el.innerHTML = fixedRows.map(([d, k, pt]) => `<div class="krow"${pt ? ` data-pt="${pt}"` : ''}><span class="kdesc">${esc(d)}</span><span class="kglyph">${k}</span></div>`).join('')
      + PAD_REBINDABLE.map((a) => `<div class="krow" data-pt="${a}"><span class="kdesc">${esc(t(DESC[a]))}</span><button class="padbtn${moved(a) ? ' moved' : ''}${this._padWait?.a === a ? ' wait' : ''}" data-pact="${a}" aria-label="${esc(t(DESC[a]))}">${this._padWait?.a === a ? esc(t('pr_wait')) : g(PAD_BTN[padButtonOf(a)])}</button></div>`).join('')
      + `<div class="krow"><span class="kdesc">${esc(t('ct_p_menus'))}</span><span class="kglyph">${g('dpad') + g('a') + g('b')}</span></div>`;
    el.style.setProperty('--rows', Math.ceil(el.children.length / 2));
    el.querySelectorAll('.padbtn').forEach((b) => b.addEventListener('click', () => this.startPadWait(b.dataset.pact)));
    const G = new Glyphs(I), hint = $('#controls .padhint');
    if (hint) hint.innerHTML = CTL613 ? G.fill(hintLine(t(this._padEdit ? 'ct_pad_hint3' : 'ct_pad_hint4', { m: G.c('menu') }))) : G.fill(hintLine(t('ct_pad_hint2', { a: G.c('a'), b: G.c('b'), m: G.c('menu') })));
    { const C = $('#controls'); C?.classList.toggle('ctl613', CTL613); C?.classList.toggle('pad-edit', CTL613 && !!this._padEdit); const b = $('#controls .padedit'); if (b) { b.textContent = t(this._padEdit ? 'ct_pad_done' : 'ct_pad_edit'); b.disabled = !CTL613 || this.ctab !== 'pad'; } }
    this.padStatus(); this.padDraw(); this.padTestBuild();
  }
  // which pad is connected (its name and its family's buttons), or how to make one show up; and the last change
  padStatus() {
    const el = $('#controls .padstatus'); if (!el) return;
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected) : [];
    const P = pads[0] ? padInfo(pads[0]) : null;
    const line = P ? t('pad_conn', { name: P.name, fam: t('pf_' + P.family) }) : t('pad_none');
    el.textContent = line + (this._padNote ? ' · ' + this._padNote : '');
    this._padSeen = pads.length;
  }
  // the drawing: the pad's outline, its buttons (the family's names) and, at the sides, what each button does now
  padDraw() {
    const el = $('#paddraw'); if (!el) return;
    const I = this.input, st = I.style(), nm = (c) => padName(c, st), esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const X = 190;   // (the pad's left edge in the drawing)
    const at = { a: [X + 190, 118], b: [X + 212, 96], x: [X + 168, 96], y: [X + 190, 74], lb: [X + 52, 26], rb: [X + 188, 26], lt: [X + 52, 8], rt: [X + 188, 8], view: [X + 98, 84], menu: [X + 142, 84], l3: [X + 52, 96], r3: [X + 154, 146], dpad: [X + 98, 132] };
    // CTL613 (the user, 6.12: "the controller is drawn crooked"): the drawing mirrored about its middle (X + 120): the
    // face buttons round X + 188 against the left top's X + 52, the two lower controls at X + 92 and X + 148; a
    // PlayStation pad has its d-pad top left and both sticks low, any other the left stick top left and the d-pad low
    if (CTL613) {
      // (the user, 6.12: "the circles are still not inside the controller": the lower two sit at y 134, the body's lower
      //  edge between the grips at y 166 (it was 150, through the sticks))
      Object.assign(at, { a: [X + 188, 118], b: [X + 210, 96], x: [X + 166, 96], y: [X + 188, 74], r3: [X + 148, 134] });
      if (st === 'ps') Object.assign(at, { dpad: [X + 52, 96], l3: [X + 92, 134] });
      else Object.assign(at, { dpad: [X + 92, 134] });
    }
    const act = {}, ptOf = {}; for (const a of PAD_REBINDABLE) { act[PAD_BTN[padButtonOf(a)]] = t(padActName(a)); ptOf[PAD_BTN[padButtonOf(a)]] = a; }
    const pt = (c) => (CTL613 && ptOf[c] ? ` data-pt="${ptOf[c]}"` : '');   // (CTL613: a held button lights its label)
    // labels: the left side's controls on the left, the right side's on the right
    const L = CTL613 ? (st === 'ps' ? [['lt', 14], ['lb', 36], ['view', 62], ['dpad', 96], ['l3', 150]] : [['lt', 14], ['lb', 36], ['view', 62], ['l3', 96], ['dpad', 146]]) : [['lt', 14], ['lb', 36], ['view', 66], ['l3', 100]], R = [['rt', 14], ['rb', 36], ['menu', 58], ['y', 78], ['x', 98], ['b', 118], ['a', 138], ['r3', 164]];
    let s = `<svg viewBox="0 0 640 206" role="img"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">`;
    s += CTL613 ? `<path d="M${X + 30} 40 Q${X + 120} 30 ${X + 210} 40 Q${X + 246} 46 ${X + 252} 96 L${X + 262} 168 Q${X + 262} 190 ${X + 238} 186 Q${X + 216} 182 ${X + 200} 164 Q${X + 120} 172 ${X + 40} 164 Q${X + 24} 182 ${X + 2} 186 Q${X - 22} 190 ${X - 22} 168 L${X - 12} 96 Q${X - 6} 46 ${X + 30} 40 Z"/>`
      : `<path d="M${X + 30} 40 Q${X + 120} 30 ${X + 210} 40 Q${X + 246} 46 ${X + 252} 96 L${X + 262} 168 Q${X + 262} 188 ${X + 238} 184 Q${X + 214} 180 ${X + 196} 150 L${X + 44} 150 Q${X + 26} 180 ${X + 2} 184 Q${X - 22} 188 ${X - 22} 168 L${X - 12} 96 Q${X - 6} 46 ${X + 30} 40 Z"/>`;
    s += `<rect x="${X + 34}" y="20" width="36" height="10" rx="4"/><rect x="${X + 170}" y="20" width="36" height="10" rx="4"/><rect x="${X + 38}" y="2" width="28" height="12" rx="5"/><rect x="${X + 174}" y="2" width="28" height="12" rx="5"/>`;
    s += `<circle cx="${at.l3[0]}" cy="${at.l3[1]}" r="13"/><circle cx="${at.r3[0]}" cy="${at.r3[1]}" r="13"/>`;   // the sticks (their clicks: L3, R3)
    s += `<path d="M${at.dpad[0] - 14} ${at.dpad[1] - 4} h10 v-10 h8 v10 h10 v8 h-10 v10 h-8 v-10 h-10 Z"/>`;   // the d-pad
    for (const c of ['a', 'b', 'x', 'y']) s += `<circle cx="${at[c][0]}" cy="${at[c][1]}" r="10"/>`;
    s += `<rect x="${X + 91}" y="79" width="14" height="10" rx="4"/><rect x="${X + 135}" y="79" width="14" height="10" rx="4"/></g>`;
    s += `<g font-size="11" font-weight="bold" text-anchor="middle" fill="currentColor">`;
    for (const c of ['a', 'b', 'x', 'y']) s += `<text x="${at[c][0]}" y="${at[c][1] + 3.5}">${esc(nm(c))}</text>`;
    s += `</g><g font-size="15" fill="currentColor"><g stroke="currentColor" stroke-width="0.8" opacity="0.55">`;
    for (const [c, y] of L) s += `<path d="M${X - 34} ${y - 4} L${at[c][0] - (c === 'dpad' ? 16 : 14)} ${at[c][1]}" fill="none"/>`;
    for (const [c, y] of R) s += `<path d="M${X + 276} ${y - 4} L${at[c][0] + 12} ${at[c][1]}" fill="none"/>`;
    s += `</g>`;
    for (const [c, y] of L) s += `<text x="${X - 38}" y="${y}" text-anchor="end"${c === 'dpad' ? ' data-pt="dpad"' : pt(c)}><tspan font-weight="bold">${esc(nm(c))}</tspan> ${esc(c === 'dpad' ? t('ct_p_dpad') : act[c] || '')}</text>`;
    for (const [c, y] of R) s += `<text x="${X + 280}" y="${y}"${pt(c)}><tspan font-weight="bold">${esc(nm(c))}</tspan> ${esc(act[c] || '')}</text>`;
    // (the user, 30.11: the map's button, LT, held is the behaviour menu)
    if (CTL613) {
      // (CTL613: the sticks and the d-pad under the drawing, each lit while used; the drawing is the page)
      // (in Hebrew the two lines read right to left, each button's name kept left to right inside them)
      const he = getLang() === 'he', iso = (x) => (he ? '\u2066' + x + '\u2069' : x), dir = he ? ' direction="rtl"' : '';
      s += `<text x="${X + 120}" y="202" text-anchor="middle"${dir}><tspan data-pt="move">${esc(iso(nm('ls')))}: ${esc(t('ct_p_move'))}</tspan> · <tspan data-pt="cam">${esc(iso(nm('rs')))}: ${esc(t('ct_p_cam'))}</tspan></text>`;
      s += `<text x="${X + 120}" y="224" text-anchor="middle" data-pt="dpad"${dir}>${esc(iso(nm('dpad')))}: ${esc(t('ct_p_dpad4', { n: t('beh_normal'), a: t('beh_athletic'), g: t('beh_aggressive'), d: t('beh_discreet') }))} · ${esc(t('pad_hold_beh', { lt: iso(nm(PAD_BTN[padButtonOf('map')])) }))}</text></g></svg>`;
      s = s.replace('viewBox="0 0 640 206"', 'viewBox="0 0 640 232"');
    } else s += `<text x="${X + 98}" y="198" text-anchor="middle">${esc(nm('dpad'))}: ${esc(t('ct_p_beh_s'))} · ${esc(t('pad_hold_beh', { lt: nm(PAD_BTN[padButtonOf('map')]) }))}</text></g></svg>`;
    el.innerHTML = s;
  }
  // the test strip: one chip per action (the sticks and the d-pad too); lit while held (padTestStep, every frame)
  padTestBuild() {
    const el = $('#padtest'); if (!el) return;
    const I = this.input, g = (c) => ctrlHtml(I, c), esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const chips = [['move', g('ls'), t('pt_move')], ['cam', g('rs'), t('pt_cam')], ['dpad', g('dpad'), t('pt_beh')],
      ...PAD_REBINDABLE.map((a) => [a, g(PAD_BTN[padButtonOf(a)]), t(padActName(a))])];
    el.innerHTML = `<span class="pt-title">${esc(t('pt_title'))}</span>` + chips.map(([k, gl, n]) => `<span class="pt-chip" data-pt="${k}">${gl}<span>${esc(n)}</span></span>`).join('');
  }
  padTestStep() {
    const el = CTL613 ? $('#controls .padwrap') : $('#padtest'); if (!el || !el.offsetParent) return;
    const I = this.input, ax = I.padAxes || [0, 0, 0, 0];
    const on = { move: ax[0] !== 0 || ax[1] !== 0, cam: ax[2] !== 0 || ax[3] !== 0, dpad: ['b1', 'b2', 'b3', 'b4'].some((a) => I.now.has(a) && I.lastDevice === 'pad') };
    for (const a of PAD_REBINDABLE) on[a] = I.lastDevice === 'pad' && I.now.has(a === 'map' ? 'padmap' : a);   // (the map's chip: while its button is down)
    for (const c of (CTL613 ? document.querySelectorAll('#padmap .krow[data-pt], #paddraw [data-pt]') : el.querySelectorAll('.pt-chip'))) c.classList.toggle('lit', !!on[c.dataset.pt]);
    // a pad that came or went while the page is open: the line above says so
    const n = navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected).length : 0;
    if (n !== this._padSeen) { this.padStatus(); this.padDraw(); }
  }
  // a pad button awaited for an action: the first button pressed (not one already held when the wait began) takes it
  startPadWait(a) {
    this._rebindOff?.();
    const p = [...(navigator.getGamepads?.() || [])].find((x) => x && x.connected);
    this._padWait = { a, t0: performance.now(), held: new Set(p ? p.buttons.map((b, i) => (b.pressed ? i : -1)).filter((i) => i >= 0) : []) };
    this._padNote = ''; const sel = this.menuSel; this.buildPadMap(); this.menuSel = sel; this.focusMenu();
    const esc = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); this.endPadWait(null); } };
    this._padWaitOff = () => { removeEventListener('keydown', esc, true); this._padWaitOff = null; };
    addEventListener('keydown', esc, true);
  }
  padWaitStep() {
    const W = this._padWait; if (!W) return;
    const p = [...(navigator.getGamepads?.() || [])].find((x) => x && x.connected);
    if (performance.now() - W.t0 > 8000) return this.endPadWait(null);   // (nothing pressed: given up)
    if (!p) return;
    for (let i = 0; i < p.buttons.length; i++) {
      const on = !!p.buttons[i]?.pressed;
      if (!on) { W.held.delete(i); continue; }
      if (W.held.has(i)) continue;
      if (i >= 12) return this.endPadWait(null);   // (the d-pad cancels)
      if (i < PAD_BTN.length) return this.endPadWait(i);
    }
  }
  endPadWait(i) {
    const W = this._padWait; this._padWait = null; this._padWaitOff?.();
    if (W && i != null) {
      const name = (a) => t(padActName(a));
      // (PAD-1412: an old record's Focus is R3's row's: written as this layout reads it, so a new choice for R3's row is not undone by it)
      // (PAD-1412: the new layout writes its own record, begun from the saved one as it reads it — an old Focus is R3's row —
      //  so the old layout's record stays as it was: ?pad1412=old finds the player's old buttons)
      const keys = PAD1412 ? { ...(this.settings.padKeys1412 ?? Object.fromEntries(padRecord(this.settings.padKeys || {}))) } : { ...(this.settings.padKeys || {}) }; delete keys[W.a]; keys[W.a] = i;
      if (PAD1412) this.settings.padKeys1412 = keys; else this.settings.padKeys = keys;
      this.applySettings();
      const sw = (this.padSwaps || []).find(([a]) => a === W.a);
      this._padNote = sw ? t('pr_swap', { a: name(sw[0]), b: name(sw[1]) }) : t('pr_set', { a: name(W.a), k: padName(PAD_BTN[i], this.input.style()) });
      this.audio.play('select');
    } else if (W) { this._padNote = t('pr_cancel'); this.audio.play('blip'); }
    const sel = this.menuSel; this.buildPadMap(); this.menuSel = sel; this.focusMenu();
    this.input.clearEdges?.();   // (the button just taken doesn't also act on the menu)
  }
  // the controls page's tab: 'kbd' (the keys, rebindable) or 'pad' (the gamepad's layout); chosen when the page opens
  // by the device in use, turned by its tabs, Tab, or LB / RB — never by a device change while it is open
  ctTab(tab) {
    if (this._padWait) this.endPadWait(null);   // (ORDER-90)
    this.ctab = tab === 'pad' ? 'pad' : 'kbd';
    const C = $('#controls'); if (!C) return;
    if (CTL613 && this._padEdit) { this._padEdit = false; this.buildPadMap(); }   // (CTL613: the other tab and back: the drawing again)
    { const b = C.querySelector('.padedit'); if (b) b.disabled = !CTL613 || this.ctab !== 'pad'; }
    C.dataset.ctab = this.ctab;
    C.querySelectorAll('[data-ctab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.ctab === this.ctab));
    this.ctHint();
  }
  // the line under the lists: how to turn to the other device's list, in the device in use
  ctHint() {
    const el = $('#controls .kpad'); if (!el) return;
    const G = new Glyphs(this.input), pad = this.input.lastDevice === 'pad';
    const txt = pad && this.ctab === 'pad' ? t('ct_tabs_pad', { k: G.c('du') }) : t('ct_tabs_k', { k: pad ? `${G.c('lb')} / ${G.c('rb')}` : keyLabel(keyFor('cycle')) });
    el.innerHTML = G.fill(hintLine(txt));
  }
  // Tab (Shift+Tab), or LB / RB on a pad: the other tab (two tabs: either way is the other one); true when it turned
  controlsTabNav() {
    const i = this.input, pad = i.lastDevice === 'pad';
    if (!(i.pressed('cycle') || (pad && this.ctab !== 'pad' && (i.pressed('swap') || i.pressed('focus') || (PAD1412 && (i.pressed('p_lb') || i.pressed('p_rb'))))))) return false;   // (ORDER-90: on the pad's tab LB / RB are the test strip's; the tab bar, reached by the d-pad, turns it)
    this.ctTab(this.ctab === 'pad' ? 'kbd' : 'pad'); this.audio.play('blip');
    this.menuSel = 0; this.focusMenu(true);
    return true;
  }
  // a key awaited on the controls screen is given up (B on a pad: a pad can't give a key)
  cancelRebind() { if (!this._rebindOff) return; this._rebindOff(); const k = this.menuSel; this.buildRebind(); this.menuSel = k; this.focusMenu(); this.input.clearEdges?.(); }

  // Applies the settings. Only what changed since the last call is redone: a volume slider sends an event per
  // step, and must not rebuild text, render targets, the shadow map or reset the camera.
  applySettings() {
    // AUTO-QUALITY: a preset set directly while Auto is on (the benchmark's fixed runs, a test, a probe) is a preset by
    // hand from then on; Settings' Auto chip sets qualityAuto and the governor's tier
    if (this.settings.qualityAuto && this.autoQ && this.settings.quality !== this.autoQ.tier()) this.settings.qualityAuto = false;
    { const f = String(this.settings.fps); this.settings.fps = f === '30' || f === '60' ? f : 'auto'; }   // (FPS30: 'auto' is Unlimited — the old "As the screen" / "Off"; anything else unknown too)
    // (MENU-296: Controls by Device's one switch written directly — by code or a test, never by the new page, which keeps
    //  it in step — still means both rows: off keeps the Movement and Camera as set, on puts both back on Auto)
    if (MENU296) syncAutoFlags(this.settings);
    const s = this.settings, was = this._applied || {}, now = { ...s, keys: JSON.stringify(s.keys || {}), padKeys: JSON.stringify(padRecOf(s)) };
    const changed = (k) => now[k] !== was[k];
    if (changed('keys') || changed('controls')) { setKeyScheme(s.controls); applyBindings(s.keys || {}); }
    // CONTROLS-157: each device's camera tuning and the pad's button names
    checkCamTune(s);
    { const inv = (v) => ({ invX: v === 'x' || v === 'xy', invY: v === 'y' || v === 'xy' });
      Object.assign(this.input.tune.kbd, { sens: s.kbCamSens }, inv(s.kbInvert));
      Object.assign(this.input.tune.pad, { sens: s.padCamSens, dead: s.padDead }, inv(s.padInvert));
      this.input.padStyle = s.padGlyphs; this.input.rumbleOn = s.padRumble === 'on'; }
    if (changed('padKeys')) this.padSwaps = applyPadBindings(padRecOf(s));   // (ORDER-90: the pad's rebound buttons)
    this.hud?.menuBtn?.();   // (MENU-BTN: the button's key after a rebind; it writes only on a change)
    if (changed('lang') || changed('keys')) {
      setLang(s.lang);
      document.documentElement.lang = s.lang;
      // HE-LTR (the user, 17.11: "in Hebrew the ONLY thing that should be RTL is the text"): the page stays left to
      // right in every language (layout, order, arrows as in English); css/style.css's HE-LTR block turns the text
      document.documentElement.dir = 'ltr';
      document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
      document.querySelectorAll('[data-i18n-html]').forEach((e) => { e.innerHTML = t(e.dataset.i18nHtml); });
      this.hud.refreshText();
      if (this.hero) this.updateObjective();
    }
    if (changed('quality') || changed('qualityAuto')) {
      // WARM-309: a preset picked by hand over another picked by hand is applied once its programs are made (warm309.js),
      // the preset on show drawn meanwhile; otherwise (Auto, loading, the tests' fixed stepping, no parallel compiling,
      // `?warm309=old`) at once, the frame held for its programs, as before
      const W = (this.w309 ??= new PresetWarm(this));
      const shown = W.job ? W.job.from : was.quality;
      if (!(was.quality && !s.qualityAuto && !was.qualityAuto && !this.testFreeze && !this.preparing && W.begin(shown, s.quality))) {
        const pend = !!W.job; W.cancel();
        this.applyGraphics();
        if (was.quality || pend) this.warmGraphics();
      }
    }
    if (changed('res')) this.renderer.setAutoRes(s.res !== 'full');
    if (changed('aa')) this.renderer.setAA(s.aa);   // (RENDER-INV: Settings → Edges; Low always uses FXAA)
    // FRAME-1: frame-rate limit ('auto': the screen's own rate); the automatic resolution's budget follows it
    if (changed('fps')) { this.frameCapMs = s.fps === '30' ? 1000 / 30 : s.fps === '60' ? 1000 / 60 : 0; this.evenPace?.reset('Frame Rate changed'); this.renderer.budgetMs = this.paceBudget(); this._due = 0; this._drawT = 0; this.autoQ?.onBudget?.(); }
    const retro = s.visual === '1997';
    if (changed('visual')) {
      this.renderer.setRetro(retro);
      this.syncLamps();   // (the battery profile's lamps don't apply to the 1997 look)
      this.camRig.cut = retro; // 1997: hard cuts between shots, remaster: glide
      this.env.setFogRange(...(retro ? [18, 72] : [45, 190]));
      this.env.waterU.uWaveAmp.value = retro ? 0.3 : 1;
      W260.setQuality(shownKey(this), retro);   // (WATER-260: the 1997 look keeps today's sea; WARM-309: the preset on show; LOW-613: its row)
    }
    if (changed('camera')) this.camRig.setMode(s.camera);
    if (changed('camDist')) this.camRig.setFollowDistance(s.camDist);   // (CAM-FOLLOW: Follow's distance and height)
    if (changed('hud')) this.hud.setStyle(s.hud === 'lba');
    if (changed('hud') || changed('minimap')) this.quick.style(s);
    // comfort: dialogue speed (LBA2 types 50 chars/s), subtitle size, camera shake
    this.hud.textRate = { slow: 28, normal: 50, fast: 95, instant: 1e9 }[s.textSpeed] ?? 50;
    // AUTO-TALK (the user, 5.11: "when characters talk, the conversation should move on by itself unless the settings say
    // otherwise"): a line done typing moves on after the time to read it (hud.js updateDialog); a key still skips. On by
    // default (off under automation, so the tests' timings stay as they were; they turn it on to check it)
    this.hud.autoTalk = s.autoTalk !== 'off';
    document.body.classList.toggle('big-text', s.textSize === 'large' || s.textSize === 'xl');
    document.body.classList.toggle('xl-text', s.textSize === 'xl');   // (the user, 16.11: "why is the text so small, make sizes")
    this.camRig.shakeScale = { on: 1, reduced: 0.35, off: 0 }[s.shake] ?? 1;
    this.audio.vol.music = s.music;
    this.audio.vol.sfx = s.sfx;
    this.audio.vol.voice = s.voice;
    // (MENU-296: one Volume for music, voices and effects together: the master bus, at its own level times the setting)
    //  written when the setting changes (and at the first apply), so a master level set elsewhere is left alone otherwise
    this._masterBase ??= this.audio.vol.master;
    if (changed('volume')) this.audio.vol.master = this._masterBase * (MENU296 ? s.volume ?? 1 : 1);
    if (changed('voiceMode')) setVoiceMode(s.voiceMode);
    this.audio.applyVolumes();
    this._applied = { ...now, quality: s.quality, qualityAuto: s.qualityAuto };   // (Auto names its tier in applyGraphics)
    store.set(SET_KEY, this.settingsToStore());
  }

  saveSettings() { store.set(SET_KEY, this.settingsToStore()); }
  // (QUALITY-294: under `?quality294=old` a saved Balanced runs as High but is stored as Balanced, until a preset is picked)
  settingsToStore() { const s = this.settings; return this.q294Kept && s.quality === 'high' && !s.qualityAuto ? { ...s, quality: 'balanced' } : s; }
  // WARM-309: the preset whose graphics are on show — while a preset picked by hand waits for its programs (warm309.js), the
  // one before it — for what reads the preset each frame (the lamps' term, the weather's caps, the sky's dome)
  gfxQ() { return this.w309?.job?.from ?? this.settings.quality; }
  // (WARM-309: the waiting preset's programs are made: applied, with the warm-up as before — its hold finds them ready)
  // (the sky dome's program follows the preset — SKY261.sync, each frame — so it is switched before the warm-up, not after)
  commit309() { this.applyGraphics(); SKY261.sync?.(this); this.warmGraphics(); }
  // the graphics of the preset chosen by hand, or Auto's knobs (engine/autoapply.js)
  applyGraphics() {
    const s = this.settings;
    if (s.qualityAuto && this.autoQ) {
      this.autoQ.gov.commit('quality set to Auto');   // (the programs are made by the caller's warm-up)
      this.autoQ.applyAll();
      s.quality = this.autoQ.tier();
      this.renderer.timer = this.benching ? this.renderer.timer : this.autoQ.timer();
      return;
    }
    this.autoQ?.handPicked();   // (PERF-200: Auto's queued step dropped; the governor runs only under Auto: autoapply.js governing)
    this.renderer.setKnobs(null);
    if (!this.benching) this.renderer.timer = null;
    // (LOW-613: a preset's rows by its table key: the menu's Low → 'low613', the new Low; `?low613=old` 'low', the old one)
    const k = presetKey(s.quality);
    this.renderer.setQuality(k); this.env?.setShadowQuality(k); this.syncLamps();
    W260.setQuality(k);   // (WATER-260: the old Low today's sea; the other presets the clear one)
    this.world?.setDetail?.(k);
    if (this.shadowCull) this.shadowCull.quality = k;
    // (P148: a preset picked after Auto runs as a preset: the far people's animation rate and the far small parts Auto's
    //  lean profiles had set (autoapply.js applyAll) go back to every preset's own, full rate and full detail)
    if (this.farCull) { this.farCull.anim.eco = false; this.farCull.anim.deep = false; this.farCull.partPx = 0.75; this.farCull.partNear = 30; }
    this.syncShadowCells();
  }
  updateObjective() { this.hud.objective(this.story.objective()); }

  notGoalKind(k) { return NOT_GOAL.has(k); }
  mapMarkers() {
    const m = [];
    m.push({ x: POI.village.x, z: POI.village.z, color: '#fff', r: 3, label: t('sign_village').split('·')[0].trim() });
    for (const n of this.npcs) if (n.present && Math.abs(n.pos.x) < 200) m.push({ x: n.pos.x, z: n.pos.z, color: '#5ab0ff', r: 3 });
    return m.concat(this.story.markers());
  }

  // ------------------------------------------------ interaction
  // COUNTERWEST-2312: how much nearer someone behind his counter (the room's `counter`: along x, its customers on +z) is to
  // Twinsen before it, measured to the point behind it level with him. Only read where he is out of reach himself
  overCounter(n, c) {
    const h = this.hero.pos, bx = n.pos.x - c.x, bz = n.pos.z - c.z;
    if (Math.abs(bx) > c.hw || bz > 0 || bz < -c.back || h.z <= c.z) return 0;
    const x = c.x + Math.max(-c.hw, Math.min(c.hw, h.x - c.x));
    return Math.max(0, Math.hypot(n.pos.x - h.x, n.pos.z - h.z) - Math.hypot(x - h.x, n.pos.z - h.z));
  }
  findInteractable() {
    const h = this.hero, W = this.world;
    let best = null, bd = 1e9;
    // ranking: distance, plus a penalty for things off to the side or behind Twinsen (so what he faces wins),
    // and people a little ahead of signs and searches when they are about as close, but only people in front of
    // him: someone standing just behind him does not take the prompt from the pump he faces at arm's length
    // (FIX-PUMP-N: Bram 0.9 m behind beat the pump 1.4 m ahead)
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    // (INTERACT-PICK: every candidate in reach is kept with its score and the point it was measured at — the last dist()
    //  before its consider(), every story file measures its thing that way — for the goal's rule at the end)
    const C = (this._pick ||= { o: [], s: [], x: [], z: [], n: 0 });
    C.n = 0;
    // (REACH-274: the things only the wider band takes in, kept aside — the pick below never sees them unless nothing
    //  else answers: then they are the candidates, C, and the same rules choose among them)
    const Wd = (this._pickW ||= { o: [], s: [], x: [], z: [], n: 0 }), wideOK = this.reach274;
    Wd.n = 0;
    let bestW = null, bdW = 1e9;
    let px = NaN, pz = NaN, readBy = false;
    const consider = (d, max, o) => {
      const x = px, z = pz;
      px = pz = NaN;
      // (SIGNREAD-1412: a thing to read only faced, as the comment at READ_KIND says)
      //  (and held back, it keeps REACH-274's wider band from handing the key to a thing further off: as before, where it answered)
      //  (a thing read from a spot before it — a plate's, a board's, a plaque's — names the thing itself, face: faced is that)
      if (SIGNREAD && x === x && isRead(o)) { const F = o.face || o.sign?.face, dx = (F ? F.x : x) - h.pos.x, dz = (F ? F.z : z) - h.pos.z, dd = Math.hypot(dx, dz); if (dd > READ_NEAR && (dx * fx + dz * fz) / dd < FACE_THING) { if (d < max + REACH_MORE) readBy = true; return; } }
      // P162 (the user, 28.11: "interacting with crates and doors needs a very exact stance"): a thing — not a person — is in
      // reach a little further, REACH_MORE m past its own reach, when he faces it within ~70° (REACH_FACE): its point is often
      // inside its body (a door in its frame, a shed's hatch, a sign's post, a seal's ring) and his body stopped him 1.5–2 m
      // from it. The ranking (the score below) is as it was: only the gate is wider, so the nearer, faced thing still wins
      if (!(d < max)) {
        if (o.kind === 'npc' || !(x === x)) return;
        const dx = x - h.pos.x, dz = z - h.pos.z, dd = Math.hypot(dx, dz), fc = dd > 1e-3 ? (dx * fx + dz * fz) / dd : 1;
        const e = dd + (1 - fc) * 0.2;
        if (!(fc >= REACH_FACE && e < max + REACH_MORE)) {
          if (wideOK && fc >= REACH_FACE_274 && e < max + REACH_MORE_274) {
            const j = Wd.n++;
            Wd.o[j] = o; Wd.s[j] = d; Wd.x[j] = x; Wd.z[j] = z;
            if (d < bdW) { bdW = d; bestW = o; }
          }
          return;
        }
      }
      const s = d + (o.kind === 'npc' && !o.behind ? -0.35 : 0);
      const i = C.n++;
      C.o[i] = o; C.s[i] = s; C.x[i] = x; C.z[i] = z;
      if (s < bd) { bd = s; best = o; }
    };
    const dist = (x, z) => {
      px = x; pz = z;
      const dx = x - h.pos.x, dz = z - h.pos.z, d = Math.hypot(dx, dz);
      const facing = d > 1e-3 ? (dx * fx + dz * fz) / d : 1;
      return d + (1 - facing) * 0.45;
    };
    // how squarely Twinsen faces a point (1 straight ahead, 0 to his side); a point under his feet is not looked at
    const aim = (x, z) => { const dx = x - h.pos.x, dz = z - h.pos.z, d = Math.hypot(dx, dz); return d < 0.5 ? 0 : (dx * fx + dz * fz) / d; };
    // people: not from well above them (a roof, a ledge, the top of a stair: TALK_ABOVE); the one Twinsen faces in
    // reach is remembered, so a room search at his feet or to his side does not take the prompt from them
    let faced = null, fd = 1e9, fa = 0;
    const counter = this.room?.counter;
    for (const n of this.npcs) {
      if (!n.present || n.def.noTalk || h.pos.y - n.pos.y > TALK_ABOVE) continue;
      // (FACE-3's open item: someone behind a counter (def.talkAhead m) answers only from in front of it; from the kiosk's
      //  back corner Corla's prompt opened through its back wall and she turned away from her hatch)
      if (n.def.talkAhead != null && (h.pos.x - n.pos.x) * Math.sin(n.def.angle) + (h.pos.z - n.pos.z) * Math.cos(n.def.angle) < n.def.talkAhead) continue;
      let d = Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z);
      const over = counter && d >= 2.6 && n.def.id === counter.id ? this.overCounter(n, counter) : 0; d -= over;   // (COUNTERWEST-2312)
      if (!(d < 2.6)) continue;   // (STABILIZATION: out of reach either way — consider() takes 2.6 m at most, faced 2.2 —: no prompt object a frame for each of the ~70 people)
      const a = aim(n.pos.x, n.pos.z);
      // (behind: in the half-plane at his back, not right on top of him)
      const o = { kind: 'npc', npc: n, label: n.def.id === 'pippa' || this.story.shops?.sells(n) ? 'p_shop' : 'p_talk', behind: d >= 0.5 && a < 0 };
      // (G1-QUEST #17: someone at his back gets the prompt only at arm's length: 1.5 m behind him, "Talk" showed with
      //  nobody in front of him)
      consider(dist(n.pos.x, n.pos.z) - over + (n.ambient ? 0.45 : 0) + (o.behind ? 0.6 : 0), 2.6, o);   // (a walking resident gives way to the story's people on a tie: WORLD-LIFE)
      if (d < 2.2 && d < fd && a > 0.7) { fd = d; fa = a; faced = o; }
    }
    if (!this.room) {
      for (const s of W.signs) if (!s.door || Math.hypot(h.pos.x - s.x, h.pos.z - s.z) <= Math.hypot(h.pos.x - s.door.x, h.pos.z - s.door.z)) consider(dist(s.x, s.z), 2.0, { kind: 'sign', sign: s, label: 'p_read' });   // (STONEDOOR: a door's plate, s.door, not from nearer its door)
      for (const p of W.pets || []) consider(dist(p.x, p.z), p.r, { kind: 'pet', pet: p, label: p.label?.() || 'p_talk' });   // (BEHAVIOUR-MODES: the sleeping Dino-Fly: 'p_pet')
    }
    // the chapter's own interactions first: on a tie (same spot) they win over the generic ones
    this.story.interactables(consider, dist);
    this.story.chapters[0].baseInteractables(consider, dist, this.story.cur);
    // an unsearched container he faces squarely and is nearer than the rest: nothing else takes the key, it searches
    // (CONTAINERS-3: facing the house's dresser, Zoé at the sink 1.2 m to his side got "Talk" and the tap beside it
    //  "Tap" from every level place in front of it, so the dresser could not be searched while she stood there)
    // (a person he faces at least as squarely still wins)
    this._readBy = readBy;   // (SIGNREAD-1412: for giverInReach's wider band, below)
    const res0 = this.decidePick(C, best, bd, faced, fa, aim, dist, false);
    // REACH-274: nothing at all answers here (no candidate, no container, no person he faces): the wider band's things
    if (res0 || C.n || !Wd.n || faced || readBy || (h.onGround && this.giverInReach(false))) return res0;
    for (let j = 0; j < Wd.n; j++) { C.o[j] = Wd.o[j]; C.s[j] = Wd.s[j]; C.x[j] = Wd.x[j]; C.z[j] = Wd.z[j]; }
    C.n = Wd.n; C.wide = true;
    return this.decidePick(C, bestW, bdW, null, 0, aim, dist, true);
  }
  // the pick among the candidates in reach (C, the best-ranked `best` at score `bd`; `faced`: the person he faces, at `fa`):
  // the containers' rule, the people's, the objective's (INTERACT-PICK), then FACE-PICK. `wide`: REACH-274's second look
  // (the containers then on the wider band too)
  decidePick(C, best, bd, faced, fa, aim, dist, wide) {
    const h = this.hero;
    if (!wide) C.wide = false;
    let gva = 0;   // (how squarely he faces the container that takes the key, when one does)
    const pick = (() => {
      const gv = best && h.onGround ? this.giverInReach(wide) : null;
      if (gv) {
        const ga = aim(gv.x, gv.z);
        if (ga > 0.7 && !(faced && fa >= ga) && dist(gv.x, gv.z) < bd) { gva = ga; return null; }
      }
      if (faced && best?.kind === 'roomsearch' && fa > aim(best.spot.x, best.spot.z)) return faced;
      // (and a sign beside them: Esren reading the spaceport's departures board, Twinsen at her elbow and facing her,
      //  got "Read" — E read the board — however close he came; the sign he faces more squarely still wins)
      if (faced && best?.kind === 'sign' && fa > aim(best.sign.x, best.sign.z)) return faced;
      // (the same for a terminal's departures board, story/islands.js: Twinsen turned squarely to Mr Rollo in the evacuation's
      //  queue, walking past behind the board's reading spot 1.3 m off, got "Read" — the board 0.7 m ahead, a little aside)
      if (faced && best?.kind === 'termBoard' && fa > aim(best.tm.H.board.x, best.tm.H.board.z)) return faced;
      // (and another person off to his side: in chapter 8 Safi, walking her round past Brosk's stall, stood 1.3 m straight
      //  ahead of him and Brosk 1.0 m off at 58°; her walker's tie-break and the side penalty gave Brosk "Talk" and E spoke
      //  to him (WORKPLAN d5). Only a clear difference counts: two people about as squarely ahead keep the ranking above)
      // (CH17-COUNTER: aim() is 0 for a point within 0.5 m, "under his feet". A person that close is not: squeezed past
      //  Ondine behind chapter 17's stall counter, 0.43 m from her and looking straight at her, she read as not faced and
      //  Grumm, 1.2 m further along the same line, took "Talk" and answered for her. Their real bearing counts here)
      if (faced && best?.kind === 'npc' && best !== faced) {
        const bx = best.npc.pos.x - h.pos.x, bz = best.npc.pos.z - h.pos.z, bdd = Math.hypot(bx, bz);
        const ba = CH17COUNTER && bdd < 0.5 && bdd > 0.1 ? Math.max(0, (bx * Math.sin(h.angle) + bz * Math.cos(h.angle)) / bdd) : aim(best.npc.pos.x, best.npc.pos.z);
        if (fa > ba + 0.25) return faced;
      }
      return best;
    })();
    // INTERACT-PICK (P115, the desktop's real-keys play of the opening): the thing the objective is about, in reach and
    // roughly faced, takes the key before a person or another thing beside it — Zoé by the garden tap took "Talk" from
    // the tap at the tap's step, Mira by the well took it from the well's Inspect/Kick from most sides, Gilbert from the
    // well's way down. Only when there is a choice (two in reach, or a container taking the key). He can still turn
    // squarely to the other one while the goal's thing stands well to his side (≥ 60°): then that one answers.
    C.base = pick;   // (the ranking without the goal's rule, for tests/interact-pick.mjs's before/after)
    C.goal = pick;
    if (C.n < 2 && !(C.n === 1 && !pick)) return pick;
    let res = pick;
    const gi = this.goalPick(C, aim);
    if (gi >= 0 && C.o[gi] !== pick) {
      let pa = gva, keep = false;
      if (pick) {
        const j = C.o.indexOf(pick);
        // (a thing with no measured point — "let go" of the lift's handle, a hatch under his feet — always keeps the key)
        if (j < 0 || j >= C.n || !(C.x[j] === C.x[j])) keep = true;
        else pa = aim(C.x[j], C.z[j]);
      }
      if (!keep) res = pa > 0.9 && aim(C.x[gi], C.z[gi]) < 0.5 ? pick : C.o[gi];
    }
    C.goal = res;   // (the pick before FACE-PICK: tests/interact-pick.mjs's before)
    return this.facingPick(C, res, aim, gi);
  }
  // FACE-PICK (P115 again, INSTALL-69: the 0.50.0 build played with real keys): what he faces and is nearest to along his
  // facing takes the key; a person takes it only when he faces them. The ranking above is distance first (a thing or a
  // person 80° to his side, a little nearer, still won): walking up to Zoé, the garden tap 0.8 m off at his side took
  // E; by the well Gilbert beside it answered while he faced the well. Each candidate in reach is read against his facing
  // line: how far off it, plus a fifth of how far along it (LINE_ALONG) — the lower comes first (a ladder's top before the
  // person behind it). A thing counts as faced within
  // 60° (FACE_THING), a person within ~39° (FACE_NPC). Then: a person wins over the faced thing only if he faces that
  // person and they stand nearer his line; a person he does not face gives the key to the faced thing; a thing he does
  // not face gives it to the person he faces. Things among themselves (and people among themselves) keep the ranking
  // and its rules above (containers, the objective's thing, signs). A pick with no measured point keeps the key.
  facingPick(C, res, aim, gi = -1) {
    if (!res) return res;
    // (the objective's own thing — INTERACT-PICK's goal — faced squarely, within ~32°, keeps the key: the tap at his elbow
    //  on the tap's step, Zoé ahead on hers, the well's way down, whoever else stands nearer his line)
    if (gi >= 0 && C.o[gi] === res && aim(C.x[gi], C.z[gi]) >= GOAL_KEEP) return res;
    // (LOCK-252: a thing that asks for it — `firm`: someone works at it, Vesk's hands on his lock beside its bar — keeps the
    //  key once picked and faced within FACE_THING: from the stance the hand clip leaves him in, 35° off the bar, the
    //  one after a slammed lift, Vesk 1.2 m on along his line took E and the bar could not be tried again)
    if (res.firm) { const j = C.o.indexOf(res); if (j >= 0 && j < C.n && C.x[j] === C.x[j] && aim(C.x[j], C.z[j]) >= FACE_THING) return res; }
    const h = this.hero, L = this._line ||= { lat: [], al: [] };
    // (i's place against his facing line: how far off it, how far along it)
    // (a thing within arm's reach, under 0.5 m, where aim() reads 0 — "not looked at" —, counts as faced only squarely
    //  ahead: the tap in his hands before Zoé behind it; a search spot at his feet or to his side still does not)
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    const at = (i) => {
      const dx = C.x[i] - h.pos.x, dz = C.z[i] - h.pos.z, d = Math.hypot(dx, dz), raw = d > 1e-3 ? (dx * fx + dz * fz) / d : 1;
      L.lat[i] = d * Math.sqrt(Math.max(0, 1 - raw * raw)); L.al[i] = d * raw;
      return d < 0.5 ? (raw >= 0.9 ? 1 : 0) : aim(C.x[i], C.z[i]);
    };
    // (i before j: less far off his line, a fifth of the way along it counted too — so the tap at arm's length 20° aside
    //  comes before Zoé 2.4 m ahead, and of two on the line the nearer)
    const before = (i, j) => L.lat[i] + LINE_ALONG * L.al[i] < L.lat[j] + LINE_ALONG * L.al[j];
    let ri = -1, ti = -1, pi = -1;
    for (let i = 0; i < C.n; i++) {
      if (!(C.x[i] === C.x[i])) continue;
      if (C.o[i] === res) ri = i;
      const a = at(i), npc = C.o[i].kind === 'npc';
      if (npc ? a < FACE_NPC : a < FACE_THING) continue;
      if (npc) { if (pi < 0 || before(i, pi)) pi = i; } else if (ti < 0 || before(i, ti)) ti = i;
    }
    if (ri < 0) return res;   // (no measured point: kept)
    const isNpc = res.kind === 'npc';
    if (pi >= 0 && (ti < 0 || before(pi, ti))) return isNpc && aim(C.x[ri], C.z[ri]) >= FACE_NPC ? res : C.o[pi];
    if (ti >= 0 && isNpc) return C.o[ti];
    return res;
  }
  // INTERACT-PICK: the candidate (index in C) that is the objective's thing — within GOAL_R of a star of story.markers()
  // (a person on it), roughly faced or right by him — or -1. The stars are read once a frame.
  goalPick(C, aim) {
    const h = this.hero;
    if (this._goalT !== this.time || this._goalRoom !== this.room) {
      this._goalT = this.time; this._goalRoom = this.room;
      const ms = this.story?.markers?.() || [];
      this._goals = ms.filter((m) => m.kind === 'star' && Number.isFinite(m.x) && Number.isFinite(m.z));
    }
    const S = this._goals;
    let gi = -1, gs = 1e9;
    if (!S.length) return gi;
    for (let i = 0; i < C.n; i++) {
      const x = C.x[i], z = C.z[i];
      if (!(x === x) || !(C.s[i] < gs) || NOT_GOAL.has(C.o[i].kind)) continue;
      const r = C.o[i].kind === 'npc' ? GOAL_R_NPC : GOAL_R;
      let on = false;
      for (let k = 0; k < S.length && !on; k++) on = Math.hypot(S[k].x - x, S[k].z - z) < r;
      if (!on) continue;
      if (!(aim(x, z) > GOAL_FACE || Math.hypot(x - h.pos.x, z - h.pos.z) < 0.8)) continue;
      gi = i; gs = C.s[i];
    }
    return gi;
  }

  // false when there is nothing in reach (in Normal mode Twinsen then hops: see Hero.hop)
  // (via 'action': Normal's Space — SIGNREAD-1412: it does not read; it hops, as with nothing in reach)
  tryInteract(via) {
    const it = this.findInteractable();
    // (P116: E while a resident's remark is up closes it; on that same resident, that is all the key does)
    const R = this.remarks, rn = R?.cur?.n;
    if (rn) { R.close('key'); if (!it || (it.kind === 'npc' && it.npc === rn)) return true; }
    if (!it || (SIGNREAD && via === 'action' && isRead(it))) return false;
    if (TALKAIR1712 && !this.hero.onGround && !this.gadgets?.jet?.air) { this._landAct = { via, t: 1.0 }; return true; }   // (TALKAIR-1712: on landing, below)
    this.tutorial.event('interact', it.kind);
    // (G1-CAM: the one he spoke to is in the two-shot from the first line; P116: not for a remark over a resident's head)
    if (it.kind === 'npc') { const n = it.npc, box = () => (this.talkers ??= new Set()).add(n); if (R) R.talk(n, () => this.story.talk(n), box); else { box(); this.story.talk(n); } }
    else if (it.kind === 'sign') this.say('', [t(it.sign.key)]);
    else if (it.kind === 'pet') it.pet.talk(this);
    else { this.verbAt = { label: it.label, t: this.time }; this.story.interact(it); }   // (USEACT-2312: the word on the prompt picks his movement, actors.js act)
    return true;
  }

  // ------------------------------------------------ givers (LBA2's "zone giver")
  // A giver is a spot by a bin, a cupboard, a barrel: Twinsen's hop there shakes out one bonus. Most are indoors, as
  // in the original. The bonus is the kind (of those the spot may give) Twinsen needs most, as LBA2's WhichBonus
  // decides; a bonus of n kashes is one coin worth n.
  // CONTAINERS-2 (the user, 2026-10-25: "they should refill every time"): as in LBA2 (DISKFUNC.CPP resets a giver's
  // taken flag whenever its scene is loaded) a giver gives once per visit. Its key ('giver:<area>:<id>') goes into
  // `searched` while Twinsen stays in the area and is dropped when he goes through a door, changes region or takes
  // a shuttle (enterRoom / exitRoom → refillGivers), so it gives again when he comes back; a timer alone never
  // refills it. A save keeps the keys of the area he is in (a load continues the visit); an older save's keys of
  // other areas are dropped when it loads. A giver that may give a clover or a key still gives once ever.
  givers() { return (this.room ? this.room.givers : this.world.givers) || []; }
  where() { return this.room?.id || 'out'; }   // (the area a bonus lies in: a room/region id, or Citadel)
  giverKey(gv) { return 'giver:' + this.where() + ':' + gv.id; }
  giverOnce(gv) { return !!gv && (!!gv.once || gv.kinds.includes('clover') || gv.kinds.includes('key')); }
  // (saves from before the givers kept the outdoor two as plain searches: same ids; only the stump's clover counts now)
  // (and a container with three of its bonuses still lying untaken gives no more until one is picked up: nothing times
  //  out here, unlike LBA2, so hearts left at full life would otherwise pile up visit after visit)
  giverTaken(gv) {
    const key = this.giverKey(gv);
    if (this.searched.includes(key) || (!this.room && this.giverOnce(gv) && this.searched.includes(gv.id))) return true;
    let lying = 0;
    for (const p of this.pickups.list) if (p.loot && (p.loot === key || p.loot.startsWith(key + '#')) && ++lying >= 3) return true;
    return false;
  }
  // a new visit to the area he is now in: every other area's refillable giver keys go
  refillGivers() {
    const here = 'giver:' + this.where() + ':';
    this.searched = this.searched.filter((k) => {
      if (typeof k !== 'string' || !k.startsWith('giver:') || k.startsWith(here)) return true;
      const i = k.indexOf(':', 6), area = k.slice(6, i), id = k.slice(i + 1);
      const list = area === 'out' ? this.world.givers : this.regions.built(area)?.givers;
      if (!list && this.regions.has(area)) return true;   // (an area not built yet: pruneGivers when it is)
      return this.giverOnce(list?.find((g) => g.id === id));
    });
  }
  // the unsearched giver a hop here would search (in reach, about level with him), or null
  // (REACH-274, wide: none in that reach, then one he faces within ~80° up to REACH_MORE_274 m past its own; the prompt and
  //  the hop ask with it on — they ask only where nothing else answered —, the pick's own container rule first without it)
  giverInReach(wide = this.reach274) {
    const h = this.hero;
    // (SIGNREAD-1412: a sign or door held back as not faced, by findInteractable just before, answered here before: the
    //  wider band does not hand the key to a container further off in its place)
    if (SIGNREAD && this._readBy) wide = false;
    // (P162: a container he faces within ~70° answers up to REACH_MORE m further: a barrel behind another, a crate stack's
    //  middle; the nearest of those in reach)
    const fx = Math.sin(h.angle), fz = Math.cos(h.angle);
    let best = null, bd = Infinity, bestW = null, bdW = Infinity;
    for (const gv of this.givers()) {
      const dx = gv.x - h.pos.x, dz = gv.z - h.pos.z, d = Math.hypot(dx, dz), fc = d > 1e-3 ? (dx * fx + dz * fz) / d : 1;
      if (Math.abs(h.pos.y - (gv.y ?? h.pos.y)) > 1.5) continue;
      if (d > gv.r + (fc >= REACH_FACE ? REACH_MORE : 0)) {
        if (wide && !best && fc >= REACH_FACE_274 && d <= gv.r + REACH_MORE_274 && d < bdW && !this.giverTaken(gv)) { bdW = d; bestW = gv; }
        continue;
      }
      if (this.giverTaken(gv)) continue;
      const s = d;   // (the nearest)
      if (s < bd) { bd = s; best = gv; }
    }
    return best || bestW;
  }
  // CONTAINERS: the bonus pops out toward Twinsen, lands and stays until he takes it (no 20 s timeout: the user's
  // rule), in the save as `loot` under the giver's key, so nothing is lost between the search and the taking (a save,
  // a load, a door, a death and Retry). Refilled, a container can leave a second bonus beside an untaken first one:
  // that one's loot key gets '#2', '#3'… (restoreLoot keeps one bonus per key).
  giverHop() {
    const gv = this.giverInReach();
    if (!gv) {
      // (ACTION-SOUND-2: a hop at a container already searched: a lighter rummage and a shrug, not the search itself)
      const h = this.hero;
      if (this.givers().some((q) => Math.hypot(h.pos.x - q.x, h.pos.z - q.z) <= q.r && Math.abs(h.pos.y - (q.y ?? h.pos.y)) <= 1.5)) this.audio.play('rummageEmpty');
      return false;
    }
    const key = this.giverKey(gv);
    this.searched.push(key);
    this.audio.play(rummageOf(gv));   // (ACTION-SOUND: the search itself; its bonus pops out with 'bonus'. ACTION-SOUND-2: by what is searched)
    let lk = key;
    for (let i = 2; this.pickups.list.some((p) => p.loot === lk) || this.ball?.carry?.loot === lk; i++) lk = key + '#' + i;
    const y = (gv.y ?? this.physics.groundAt(gv.x, gv.z, this.hero.pos.y + 1)) + (gv.top ?? 1);
    // (from: it leaves the container's own collider before walls count, or it would drop back inside it)
    this.giveBonus(gv.kinds, gv.n || 1, gv.x, y, gv.z, this.hero.pos, { loot: lk, from: { x: gv.x, z: gv.z, r: Math.max(0.3, gv.r - 1.0) } });
    return true;
  }
  // (how much each is needed: what you have against what you should have, > 1: short of it; HEARTS-243: a heart first
  //  while his life is under the difficulty's share of the bar: hearts243.js pickBonus)
  whichBonus(kinds) { return pickBonus(kinds, this.hero, this.heartTune(), MONEY_NEED); }
  // HEARTS-243: the hearts' rules for the difficulty in play (the old ones with ?hearts243=old)
  heartTune() { return heartTune(this.settings.difficulty); }
  // a beaten enemy's bonus (b) is out: while he is hurt, a heart as well, by the difficulty's chance
  killHeart(b, x, y, z, to = null) {
    const h = this.hero;
    if (!killHeart(this.heartTune(), h.hp, h.maxHp, b?.type)) return null;
    return this.giveBonus(['life'], 1, x, y, z, to);
  }
  // a boss fight between two phases lets out its hearts (HEART_TUNE phaseHearts), kept until taken under `key`; none
  // more while one of them still lies there (a retry or a reload does not pile them up)
  phaseHearts(key, x, y, z, to = this.hero?.pos) {
    const n = this.heartTune().phaseHearts | 0;
    if (n <= 0 || this.pickups.list.some((p) => p.loot && (p.loot === key || p.loot.startsWith(key + '#')))) return 0;
    // (a second one a little aside, so two straight up do not lie as one)
    const taken = [];
    for (let i = 0; i < n; i++) {
      const sx = x + (i ? 0.35 * Math.sin(i * 2.4) : 0), sz = z + (i ? 0.35 * Math.cos(i * 2.4) : 0);
      const p = this.giveBonus(['life'], 1, sx, y, sz, to, { loot: i ? key + '#' + (i + 1) : key });
      // CRIT-263: one flying toward him lands on a clear spot of the floor under it (heartSpot), not wherever its random
      // heading took it: against the bleed valve's stand, or, with him standing at the valve, any way at all
      const at = p?.fly && to ? this.heartSpot(sx, y, sz, to, p.vel.y, taken) : null;
      if (at) { p.vel.x = at.vx; p.vel.z = at.vz; taken.push(at); }
    }
    return n;
  }
  // CRIT-263: where a phase heart popped at (x, y, z) toward `to` comes down: about where LBA2's arc puts it (its 1.13 m/s
  // out over the flight), toward him (with him on the spot it came from, behind his back: he faces what he just turned),
  // else the nearest clear spot round that — floor level with the floor under where it popped out (not a step up or
  // down, not steep, not the sea), nothing solid within 0.35 m at the height it lies at, the arc there clear, away from
  // the hearts already placed. Returns { x, z, vx, vz } (the drift that lands it there), or null (none found: it flies
  // as before)
  heartSpot(x, y, z, to, vy, taken = []) {
    const P = this.physics, G = 7.84, LIE = 0.3;
    const g0 = P.groundAt(x, z, y);   // (the floor under where it pops out: the deck by the valve)
    const dh = y - (g0 + LIE);
    if (!(dh > -1)) return null;
    const T = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, dh))) / G;   // (its time in the air down to the floor it lies on)
    const d0 = Math.hypot(to.x - x, to.z - z), a0 = d0 > 0.3 ? Math.atan2(to.x - x, to.z - z) : this.hero.angle + Math.PI;
    const clear = (sx, sz) => {
      const g = P.groundAt(sx, sz, g0 + 0.5);
      if (Math.abs(g - g0) > 0.3 || g < WATER_FLOOR || P.steepAt(sx, sz, g)) return false;
      if (P.blockedAt(sx, sz, g, 0.35) || P.solidAt(sx, sz, g + 0.45, 0.3)) return false;   // (g + 0.15 … 0.75: not the floor itself)
      if (taken.some((o) => Math.hypot(o.x - sx, o.z - sz) < 0.5)) return false;
      // (its arc: nothing in the way at the height it passes, as flyStep would stop its drift there)
      for (let k = 1; k <= 8; k++) {
        const t = (k / 8) * T, px = x + ((sx - x) * k) / 8, pz = z + ((sz - z) * k) / 8, py = y + vy * t - (G / 2) * t * t;
        if (P.solidAt(px, pz, Math.max(py, g + LIE), 0.15)) return false;
      }
      return true;
    };
    const R0 = Math.min(1.13 * T, Math.max(0.6, d0));
    for (const r of [R0, R0 - 0.25, R0 + 0.3, R0 - 0.45, R0 + 0.6, R0 + 0.9]) {
      if (!(r > 0.4)) continue;
      for (let k = 0; k <= 12; k++) {
        const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12), sx = x + Math.sin(a) * r, sz = z + Math.cos(a) * r;
        if (clear(sx, sz)) return { x: sx, z: sz, vx: (sx - x) / T, vz: (sz - z) / T };
      }
    }
    return null;
  }
  // Gentle: out of a fight his life comes back slowly to a part of the bar (hearts243.js regenStep)
  heartRegen(dt) {
    const h = this.hero, st = (this._regen ??= { calm: 0, acc: 0, hp: h.hp });
    const hurt = h.hp < st.hp; st.hp = h.hp;
    const T = this.heartTune();
    if (!(T.regenTo > 0)) return;
    const low = !h.dead && h.hp > 0 && h.hp < Math.ceil(h.maxHp * T.regenTo - 1e-9);
    // (inFight only asked while it could matter; the core's guardian counts all through its fight, its dive's climb and
    //  its time stuck in the deck too; the well's strainer by its boss bar, which inFight reads)
    const fighting = low && (this.inFight() || this.enemies.some((e) => e.alive && e.present && e.def?.kind === 'guardian' && !e.def.passive && this.flags.c3_fight && !this.flags.c3_turned));
    const add = regenStep(T, st, dt, h.hp, h.maxHp, fighting, hurt || h.dead);
    if (add > 0) { h.hp = Math.min(h.maxHp, h.hp + add); st.hp = h.hp; this.hud.float('♥', h.pos, '#ff5a6a'); this.hud.stats?.(h); }
  }
  // pop a bonus out of (x, y, z): toward `to` like a giver (70° up, ±13°), or straight up when there is no `to`
  // (a broken crate, a defeated enemy). LBA2: 40 units/tick at weight 15 → 3.15 m/s up, 1.13 m/s out, 7.8 m/s².
  // (opts.loot: a container's bonus, kept until taken; any other bonus goes after LBA2's 20 s, keys and clovers excepted)
  giveBonus(kinds, n, x, y, z, to = null, opts = {}) {
    const k = this.whichBonus(kinds);
    if (!k) return null;
    const type = { money: 'coin', life: 'heart', magic: 'flask', clover: 'clover', key: 'key' }[k];
    if (!PICK_TYPES.has(type)) return null;
    let vx = 0, vz = 0;
    if (to) {
      const a = Math.atan2(to.x - x, to.z - z) + (Math.random() - 0.5) * 0.46;
      vx = Math.sin(a) * 1.13; vz = Math.cos(a) * 1.13;
    }
    this.audio.play('bonus');
    const life = opts.loot || type === 'clover' || type === 'key' ? Infinity : 20;
    return this.pickups.spawn(type, x, y, z, { fly: { vx, vy: to ? 3.15 : 3.35, vz }, value: type === 'coin' ? n : 1, life, where: this.where(), ...opts });
  }

  say(name, lines, done, speaker = null, color = null) {
    if (!Array.isArray(lines)) lines = [lines];
    // P152 (game-wide): a line is never said by a body that isn't there — hidden, or in another scene (a room, another
    // region) and out of the camera's view. Such a line is heard as a voice off (no bubble, mouth, face or two-shot on a
    // body elsewhere), and it is noted (absentTalks, a '[talk]' log line every suite prints) so the story that placed
    // him wrongly is fixed at its cause. The speaker is never pulled to Twinsen: a line on the radio has a real person
    // far away. (A cut-away that shows the speaker — the camera on him — counts as there.)
    if (speaker && speaker !== this.hero && speaker.def && !this.speakerHere(speaker)) {
      const why = !speaker.rig?.root?.visible || !speaker.present ? 'hidden' : 'elsewhere';
      (this.absentTalks ??= []).push({ name, id: speaker.def.id, why, line: String(lines[0] ?? '').slice(0, 60) });
      console.log(`[talk] absent speaker ${speaker.def.id} (${why}): ${String(lines[0] ?? '').slice(0, 60)}`);
      color ??= speaker.def.color;
      speaker = null;
    }
    this.remarks?.close('state');   // (P116: a box opening takes the place of a remark over a head)
    this.setState('dialog');
    this.hud.prompt(null);
    this.speaker = speaker;
    // (who has spoken in this dialogue, him aside: the Follow camera's two-shot; let go on the next frame of play)
    if (speaker && speaker !== this.hero && speaker.pos) (this.talkers ??= new Set()).add(speaker);
    color ??= speaker?.def?.color || (speaker === this.hero ? '#8fc2ff' : '#ffffff');
    this.speakerColor = color;
    this.audio.duck(true);
    this.hud.say(name, lines, () => { this.speaker = null; this.audio.duck(false); this.setState('play'); done?.(); }, color);
  }

  // P152: the speaker is where Twinsen (or the camera) is: present, shown, and in his scene or in view
  speakerHere(n) {
    // (an NPC off his place is hidden; an enemy's `present` is its own mind — the depot's guard, called off, still
    //  stands there and speaks — so for him only whether he is drawn counts)
    if (!n.rig?.root?.visible || !n.pos || (this.npcs.includes(n) && !n.present)) return false;
    const R = this.regions, h = this.hero;
    if (!R || R.sceneOf(n.pos.x, n.pos.z) === R.sceneOf(h.pos.x, h.pos.z)) return true;
    return !!this.story?.seen?.(n.pos);
  }

  // FACE-1 (P67 phase 4, the user 18.11: "the characters lack even basic facial expressions"): each dialogue line sets
  // the speaker's face from the line's intention — the same one its voice is delivered with (text/voicemeta.js: written
  // for the scenes that matter; else read from the words, voiceplan.js intentOf) — and the others in the conversation
  // answer it more softly and look at the speaker; the speaker looks at whoever is spoken to. A face holds a few seconds
  // past its line, then eases back to neutral. Called by the dialogue box as each line begins (hud.js _line).
  faceLine(text) {
    const sp = this.speaker, R = sp?.rig, lb = this.lineBeat;
    this.lineBeat = null;   // (FACE-ACT-2: a beat is for this line only, even when its speaker is a voice off)
    if (this._beats?.length) this._beats = this._beats.filter((b) => b.keep);   // (and what was left of the last line's, skipped, is dropped)
    if (!R?.setFace) return;
    const en = spoken(text) || text, m = metaFor(en);
    const RANK = ['neutral', 'curious', 'uncertain', 'pleased', 'relieved', 'concerned', 'urgent', 'determined', 'annoyed'];
    let face = 'neutral', k = 1, carry = false;
    if (m) { for (let i = 0; i < 6; i++) { const n = m.name(i); if (n && RANK.indexOf(n) > RANK.indexOf(face)) face = n; } }
    else if (ACT) {
      // (FACE-ACT, the user's facial-acting brief: "Do not infer emotions from punctuation or assign a random expression to
      //  every line"; "allow expressions to survive across adjacent lines when the character's feeling has not changed": a
      //  line nobody wrote a feeling for keeps the face the speaker already has, held on through it)
      carry = true; face = R.faceName || 'neutral';
    } else {
      const p = /(\.\.\.|…|[.!?]+)\s*$/.exec(en)?.[1] || '.';
      face = { tell: 'neutral', ask: 'curious', unsure: 'uncertain', warm: 'pleased', worry: 'concerned', excl: 'determined', no: 'determined' }[intentOf(en, p)] || 'neutral';
      k = 0.75;
    }
    if (!carry) R.setFace(face, k, 6); else if (face !== 'neutral' && R.faceHold !== Infinity) R.faceHold = Math.max(R.faceHold, 6);
    // the others: everyone who has spoken, him, and the people turned toward this speaker
    const others = new Set([this.hero, ...(this.talkers || [])]);
    for (const n of this.npcs || []) if (n.listenTo === sp) others.add(n);
    others.delete(sp);
    const head = (a) => (a._faceV ||= new THREE.Vector3()).set(a.pos.x, a.pos.y + (a.rig.height || 1.9) * (a.rig.root.scale.y || 1) * 0.93, a.pos.z);
    const echo = { pleased: ['pleased', 0.5], relieved: ['pleased', 0.5], concerned: ['concerned', 0.55], uncertain: ['uncertain', 0.4], annoyed: ['uncertain', 0.5], urgent: ['concerned', 0.4], determined: ['curious', 0.35], curious: ['curious', 0.3] }[face];
    let near = null, nd = Infinity;
    for (const o of others) {
      if (!o?.rig?.setFace || !o.pos || !sp.pos) continue;
      const d = o.pos.distanceTo(sp.pos);
      if (d > 12) continue;
      if (carry) { /* (FACE-ACT: their faces kept too) */ } else if (echo) o.rig.setFace(echo[0], echo[1], 6); else o.rig.setFace('neutral');
      o.rig.gazeAt = head(sp); o.rig.gazeT = 6;
      if (d < nd) { nd = d; near = o; }
    }
    // (FACE-ACT-2: the speaker looks at the one he answers — the last to speak, if near — rather than the nearest; Vesk
    //  answering Twinsen looked at Zoé beside him)
    const prev = this._prevSp && this.time - (this._prevSpT || 0) < 20 && this._prevSp !== sp && others.has(this._prevSp) && this._prevSp.pos?.distanceTo(sp.pos) < 12 ? this._prevSp : null;
    if (ACT && prev) near = prev;
    this._prevSp = sp; this._prevSpT = this.time;
    if (near && sp.pos) { R.gazeAt = head(near); R.gazeT = 6; }
    // (FACE-ACT-2: a directed beat for this line, set by the scene just before it — who looks where and when within the
    //  line, over the faces chosen above. Taken once; `?acting=old`: none)
    if (ACT && lb) lb(sp);
  }

  // FACE-ACT-2: a directed beat's steps in time (a face, a glance) — game time, so a menu or the pause holds them; a load or
  // a scene change drops them (resetFaces). headOf: a point at someone's eyes (k of the height), handsOf: at their hands
  beatAt(s, fn, keep = false) { (this._beats ||= []).push({ t: s, fn, keep }); }
  tickBeats(dt) {
    const B = this._beats;
    for (let i = 0; i < B.length; i++) {
      if ((B[i].t -= dt) > 0) continue;
      const b = B.splice(i--, 1)[0];
      try { b.fn(); } catch (e) { console.error(e); }
    }
  }
  headOf(a, k = 0.93) { return new THREE.Vector3(a.pos.x, a.pos.y + (a.rig.height || 1.9) * (a.rig.root.scale.y || 1) * k, a.pos.z); }

  // FACE-1: every face back to neutral at once (a load, a scene change), no gaze held
  resetFaces(load = false) {
    this._beats = []; this.lineBeat = null;   // (FACE-ACT-2)
    // (FACE-ACT-2: after a load nobody is in a conversation: a beat's turn of the head dropped half-way — Mira turned to
    //  Twinsen, the turn back to Gilbert not yet come — is let go, so the work's facing comes back)
    if (load) for (const n of this.npcs || []) if (n.listenTo) n.listenTo = null;
    for (const a of [this.hero, ...(this.npcs || [])]) {
      const R = a?.rig;
      if (!R?.setFace) continue;
      R.setFace('neutral'); R.gazeAt = null;
      if (R.face) Object.assign(R.face, R.faceTo);
    }
  }
  // FACE-1: scene events in play (not only dialogue): in a fight — his guard up or in Aggressive — he looks determined;
  // at under a quarter of his life, concerned. Checked four times a second; each holds for a moment and eases back when
  // the event is over. A dialogue line's face (faceLine) is left alone while it holds
  heroFace(dt) {
    const h = this.hero, R = h?.rig;
    if (!R?.setFace || (this._hfT = (this._hfT || 0) - dt) > 0) return;
    this._hfT = 0.25;
    if (R.faceHold > 0.6 && R.faceHold !== Infinity) return;
    const low = h.maxHp > 0 && h.hp / h.maxHp < 0.25;
    if (R.guard || R.aggro) R.setFace('determined', 0.65, 0.6);
    else if (low) R.setFace('concerned', 0.55, 0.6);
  }

  // who is talking: a small triangle pointing down at the speaker's head, in the speaker's colour (the name's colour in
  // the dialogue box), the same size on screen at any camera distance (the user, 31.10: the big white "…" bubble went)
  makeBubble() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const x = c.getContext('2d');
    x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = 'rgba(20,20,28,0.9)'; x.fillStyle = '#fff';
    x.beginPath(); x.moveTo(10, 14); x.lineTo(54, 14); x.lineTo(32, 52); x.closePath(); x.stroke(); x.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
    sp.renderOrder = 11;
    sp.visible = false;
    this.scene.add(sp);
    return sp;
  }

  updateBubble() {
    const s = this.speaker;
    this.bubble.visible = BUBBLE613_OLD && !!s && this.state === 'dialog';   // (BUBBLE613, the user 8.12: "the arrows are unneeded": the speaker's white arrow is gone; ?bubble613=old)
    if (!this.bubble.visible) return;
    const top = s.pos.y + (s.rig.height || 2.0) * (s.rig.root.scale.y || 1);
    if (this.bubble.__col !== this.speakerColor) { this.bubble.__col = this.speakerColor; this.bubble.material.color.set(this.speakerColor || '#ffffff'); }
    this.bubble.position.set(s.pos.x, top + (this.room ? 0.22 : 0.32), s.pos.z);
    // (sizeAttenuation off: 0.06 in clip units is 3 % of the view's height, ~23 px at 768 px)
    const k = 0.06 / (this.camera.projectionMatrix.elements[5] || 2);
    this.bubble.scale.set(k, k, 1);
  }

  // I-24: Twinsen receives a real inventory object: the found-object box and dance (found.js), then `then`
  found(id, nameKey, then = null, opts = {}) { this.foundObj.give(id, nameKey, then, opts); }

  // where: 'citadel' (Pippa's stall: her stock, then the arsenal's), another stall the arsenal keeps (story/arsenal.js)
  // or one of the town's shops (SHOPS-1, story/shops.js: their goods; a disabled one may say why: it.why)
  openShop(where = 'citadel') {
    const h = this.hero;
    this.setState('shop');
    const own = where === 'citadel' ? SHOP : [];
    const items = () => [...own.map((s) => {
      const it = { ...s };
      if (s.id === 'clover' && !h.shopClover()) { it.disabled = true; it.why = 'shop_clover_nine'; }   // (CLOVER-BALANCE: sold only below nine: actors.js)
      return it;
    }), ...(this.story.shops?.stock(where) || []), ...(this.story.arsenal?.shopItems(where) || [])];
    this.hud.openShop(items, (it) => {
      if (it.disabled) { this.hud.toast(it.why || 'shop_max'); this.audio.play('deny'); return; }
      if (h.coins < it.price) { this.hud.toast('shop_poor'); this.audio.play('deny'); return; }
      h.coins -= it.price;
      if (it.arsenal) { this.story.arsenal.buy(it); this.save(false); return; }
      if (it.shop) { this.story.shops.buy(it); this.save(false); return; }
      if (it.id === 'potion') h.hp = h.maxHp;
      if (it.id === 'flask') h.mp = Math.min(h.mpMax, h.mp + Math.ceil(h.mpMax * 0.5));   // (the user, 16.11: a bought flask fills part too — half the bar; a found one 30 %)
      if (it.id === 'clover') h.gainClover();
      this.audio.play('heal');
      this.save(false);
    }, () => this.setState('play'), where === 'citadel' ? 'shop_title' : this.story.shops?.title(where) || 'a_shop_' + where);
  }

  // ANSWERS-269: a thing he carries, picked to show someone, in the shops' panel (hud.js openShow); onPick back in play
  openShow(titleKey, items, onPick, leaveKey) {
    this.setState('shop');
    this.hud.openShow(titleKey, items, (it) => { this.setState('play'); onPick(it); }, () => this.setState('play'), leaveKey);
  }
  // a choice list (the story's travel menus); onPick(item) runs back in play
  openMenu(titleKey, items, onPick, opts) {
    this.setState('shop');
    this.hud.openMenu(titleKey, items, (it) => { this.setState('play'); onPick(it); }, () => this.setState('play'), opts);   // (opts.forced: no Cancel: hud.js)
  }

  // ------------------------------------------------ combat hooks
  // sword / fists against the world: crates, and anything a chapter wants struck (ropes, ice, levers)
  meleeWorld(hero, D, a0, a1, hitSet) {
    let any = false;
    const inArc = (x, z, r) => {
      const d = Math.hypot(x - hero.pos.x, z - hero.pos.z);
      if (d > D.reach + r) return false;
      const rel = angleDiff(hero.angle, Math.atan2(x - hero.pos.x, z - hero.pos.z));
      const pad = Math.atan2(r, Math.max(d, 0.3));
      return rel >= a0 - pad && rel <= a1 + pad;
    };
    if (!this.room) for (const c of this.world.crates) {
      if (!c.alive || hitSet.has(c) || !inArc(c.x, c.z, 0.5)) continue;
      hitSet.add(c); this.breakCrate(c); this.impact(c.x, c.y, c.z, 'wood', 'break'); any = true;
    }
    if (this.story.meleeHit?.({ hero, move: D, inArc, hitSet })) any = true;
    if (this.room?.meleeHit?.({ hero, move: D, inArc, hitSet })) any = true;   // (HOME-CELLAR: a room's own things: the cellar's dummy and target)
    return any;
  }

  // the ball's hit test: returns what it struck ({enemy?, material, result}) or null
  ballHitTest(p, ball = this.ball) {
    for (const e of this.enemies) {
      if (!e.alive || !e.present || ball?.hits?.has(e)) continue;
      if (Math.hypot(p.x - e.pos.x, p.z - e.pos.z) < (e.hitR || 0.75) && p.y > e.pos.y - 0.2 && p.y < e.pos.y + (e.hitH || 2)) {
        const res = e.ballHit ? e.ballHit(ball, p) : (e.damage(ball.damage, p), 'hit');
        return { enemy: e, material: res === 'blocked' ? 'armor' : (e.material || 'flesh'), result: res };
      }
    }
    if (this.story.ballHit(p)) return { material: 'machine', result: 'switch' };
    { const toy = this.toys613?.ballHit(p, ball); if (toy) return toy; }   // (MAGIC-2: a hub's toy answers as a crate does; toys613.js)
    // switches a room offers by itself ({x,y,z,r, onHit()})
    if (this.room) { for (const t2 of this.room.ballTargets) if (t2.onHit && !t2.done && Math.hypot(p.x - t2.x, p.y - t2.y, p.z - t2.z) < (t2.r || 0.7)) { t2.onHit(p); return { material: t2.material || 'machine', result: t2.result || 'switch' }; } return null; }
    for (const c of this.world.crates) if (c.alive && p.distanceTo(new THREE.Vector3(c.x, c.y, c.z)) < 0.9) { this.breakCrate(c); return { material: 'wood', result: 'break' }; }
    const T = this.world.target;
    const old206 = this.story.cliffs206?.ballHit(p); if (old206) return old206;   // (PUZZLES-206: the two old targets beside it)
    if (!T.hit && Math.hypot(p.x - T.x, p.y - T.y, p.z - T.z) < 1.25) { this.hitTarget(); return { material: 'wood', result: 'switch' }; }
    return null;
  }

  // things the magic ball may curve toward
  ballAimTargets() {
    const out = [];
    for (const e of this.enemies) if (e.alive && e.present) out.push({ x: e.pos.x, y: e.pos.y + (e instanceof Drone ? e.hover : 0.45), z: e.pos.z, enemy: e });
    if (this.room) { for (const t2 of this.room.ballTargets) if (!t2.node?.lit && !t2.done) out.push(t2); }
    else if (!this.world.target.hit) out.push(this.world.target, ...(this.story.cliffs206?.aimTargets() || []));
    return out.concat(this.story.ballTargets());
  }

  // contact feedback: a short burst, a material sound, a little shake
  impact(x, y, z, material = 'flesh', result = 'hit', scale = 1, by = null) {
    const C = { flesh: '#ffe0b0', crystal: '#9ff4ff', machine: '#ffd27a', armor: '#ffffff', stone: '#d8ccb0', wood: '#c8904a', magic: '#ffe27a', none: '#a8b8c8' }[material] || '#ffffff';
    let snd = result === 'blocked' ? 'clang' : result === 'immune' ? 'notReady' : { flesh: 'hitFlesh', crystal: 'hitCrystal', machine: 'hitMachine', armor: 'clang', stone: 'hitStone', wood: 'hitWood', magic: 'hit' }[material] || 'hit';
    if (snd === 'hitFlesh' && by === 'blade') snd = 'slashFlesh';   // (ACTION-SOUND-2: the sword's cut, a fist's thud)
    this.audio.play(snd, { x, z });   // (ACTION-SOUND: placed where it struck: quieter and to the side far off)
    this.particles.burst(x, y, z, C, Math.round((result === 'blocked' ? 10 : 8) * scale), result === 'blocked' ? 5 : 3.5);
    if (result !== 'immune') this.camRig.shake(result === 'blocked' ? 0.12 : 0.08 * scale);
  }

  // the cursor's point in the world, on the plane at Twinsen's chest height (null when the mouse isn't aiming)
  // AIM-PLATE (TESTER-FIXES, the desktop's 68.3: in Modern the Core's bank shot never banked — the throw went where the
  // mouse pointed, not where the plate had turned him). Every throw plate in the game (the core's three pylon plates,
  // chapter3.js plates(); the shaft's teaching plate, underground.js c3shaft.teach.plate; the gallery's middle stone,
  // c3gallery.stonePlate) lines Twinsen up while he stands still on it, by setting his facing to the plate's line. When
  // he stands on one (within PLATE_R of its middle) facing along its line, that is the plate he is on: combat.js aimDir
  // throws along it in Modern too, as Classic always did. (Facing the line by chance off a live plate means the same
  // throw: it goes the way he faces.) Read here, not in the story: the plates' own code is the story's.
  aimPlate() {
    const h = this.hero, R = this.room;
    if (!R || !h?.onGround) return null;
    const near = (p) => p && Number.isFinite(p.x) && Math.hypot(h.pos.x - p.x, h.pos.z - p.z) < PLATE_R && Math.abs(angleDiff(h.angle, p.a)) < PLATE_A;
    for (const p of [R.teach?.plate, R.stonePlate]) if (near(p)) return p;
    this._plateCh ??= this.story?.chapters?.find((c) => typeof c.plates === 'function' && c.plates.length === 0) || false;
    if (this._plateCh && R.id === 'c3core') for (const p of this._plateCh.plates()) if (near(p)) return p;
    return null;
  }
  mouseAim() {
    const I = this.input;
    if (!I.mouseAiming() || this.settings.mouseAim === 'off') return null;
    const r = this.renderer.canvas.getBoundingClientRect();
    const nx = ((I.mouse.x - r.left) / r.width) * 2 - 1, ny = -((I.mouse.y - r.top) / r.height) * 2 + 1;
    this._ray ??= new THREE.Raycaster();
    this._ray.setFromCamera({ x: nx, y: ny }, this.camera);
    const o = this._ray.ray.origin, d = this._ray.ray.direction;
    const py = this.hero.pos.y + 1.0;
    if (Math.abs(d.y) < 1e-4) return null;
    const tt = (py - o.y) / d.y;
    if (tt <= 0) return null;
    return { x: o.x + d.x * tt, z: o.z + d.z * tt };
  }

  hitTarget(silent = false) {
    const T = this.world.target;
    T.hit = true;
    T.ringMat.color.set('#6aff7a'); T.ringMat.emissive.set('#20d040');
    this.flags.target = true;
    this.world.raiseStones(silent);
    if (!silent) {
      this.audio.play('rumble');
      this.camRig.shake(0.8);
      // (the stones are seen and heard rising; the hint says how to climb them, with the player's keys)
      const hint = () => { this._jumpHintT = 1.2; };   // (game time: a pause holds it, updatePlay shows it — G1-QUEST #21)
      this.save(false);
      if (!this.story.cur?.stonesShot?.(hint)) hint();   // (STONELOOK-2412: a look at them first)
    }
  }

  breakCrate(c, silent = false) {
    if (!c || !c.alive) return;
    c.alive = false;
    c.c.enabled = false;
    c.mesh.parent?.remove(c.mesh);
    const i = this.world.crates.indexOf(c);
    if (!this.brokenCrates.includes(i)) this.brokenCrates.push(i);
    if (silent) return;
    this.audio.play('break');
    this.particles.burst(c.x, c.y, c.z, '#c8904a', 24, 4);
    this.giveBonus(['money', 'life', 'magic'], 2, c.x, c.y + 0.4, c.z, null, { loot: 'crate:' + i });
  }

  alertGroup(group, pos, chance = 1) {
    for (const e of this.enemies) if (e.group === group && e.alive && Math.random() < chance) e.alert(pos);
  }

  onEnemyKilled(e) {
    this.killed.push(e.id);
    // (an enemy with a knock-out, src/game/death.js, lets its bonus out of the body when it hits the ground)
    if (!e.ko) { const b = this.giveBonus(['money', 'life', 'magic'], 1, e.pos.x, e.pos.y + 0.8, e.pos.z); this.killHeart(b, e.pos.x, e.pos.y + 0.8, e.pos.z, this.hero.pos); }
    this.save(false);
  }
  // LBA's GiveExtraBonus for a beaten enemy: one bonus out of its body, in an arc toward Twinsen, onto the ground
  enemyBonus(e, x, y, z) { const b = this.giveBonus(['money', 'life', 'magic'], 1, x, y, z, this.hero.pos), k = this.killHeart(b, x, y, z, this.hero.pos); if (k) k.koDrop = true; return b; }

  // A heart is not taken while his life is full, nor a flask while his magic is (LBA2 does the same: EXTRA.CPP leaves
  // it and it hops off); it stays on the ground for later. So is a clover leaf while he holds his cap (CLOVER-BALANCE:
  // the one clover rule, actors.js). Coins, keys and the rest are always taken.
  canTake(p) {
    const h = this.hero;
    if (p.type === 'heart') return h.hp < h.maxHp;
    if (p.type === 'flask') return h.mp < h.mpMax - 0.01;
    if (p.type === 'clover') return !h.cloverFull();
    return true;
  }
  collect(p) {
    const h = this.hero;
    if (p.id) this.collected.push(p.id);
    if (p.owe && this.flags[p.owe]) { if (--this.flags[p.owe] <= 0) delete this.flags[p.owe]; }   // (a story's reward, now in hand: ChapterBase.reward)
    const fl = { coin: ['+' + (p.value || 1), '#ffe35a'], heart: ['♥', '#ff5a6a'], flask: ['✦', '#7fc4ff'], clover: ['♣', '#7fef7a'], crystal: ['♦', '#9fe8ff'] }[p.type];
    if (fl) this.hud.float(fl[0], p.pos, fl[1]);
    switch (p.type) {
      case 'coin': h.coins += p.value || 1; this.audio.play('coin'); break;
      case 'heart': h.hp = Math.min(h.maxHp, h.hp + 3); this.audio.play('pickLife'); break;
      case 'flask': h.mp = Math.min(h.mpMax, h.mp + Math.ceil(h.mpMax * 0.3)); this.audio.play('pickMagic'); break;   // (P29, the user 15.11: a flask found filled his magic to the top "straight to the end" — it gives a part, as a heart gives 3 of 10 life; the shop's bought flask and the rests still fill it)
      case 'clover': h.gainClover(); this.audio.play('pickClover'); break;   // (the ♣ and the counter say it)
      case 'crystal': {
        const n = this.crystalCount();
        this.applyCrystals(); h.hp = h.maxHp;
        this.audio.play('shard');
        this.hud.toast('toast_crystal', { n, max: CRYSTAL_TOTAL });
        if (n === 1) this.story.cur.chain([['hero', 'crystal_first']]);
        // (COL-1: crystalsAll keeps its meaning, the six lying in the world; all twelve is dx_crystals12)
        if (!this.flags.crystalsAll && CRYSTAL_WORLD.every((id) => this.collected.includes(id))) { this.flags.crystalsAll = true; this.story.cur.chain([['hero', 'crystal_all']]); }
        if (n >= CRYSTAL_TOTAL && !this.flags.dx_crystals12) { this.flags.dx_crystals12 = true; this.story.cur.chain([['hero', 'crystal_twelve']]); }
        this.save(false);
        break;
      }
    }
    this.particles.burst(p.pos.x, p.pos.y, p.pos.z, p.type === 'coin' ? '#ffd23a' : '#ffffff', 10, 2.5);
  }

  // ------------------------------------------------ zones
  onZoneEnter(z) {
    const h = this.hero;
    if (z.type === 'checkpoint') {
      this.lastSafe = LOADROOF_OLD ? { x: h.pos.x, z: h.pos.z } : { x: h.pos.x, z: h.pos.z, y: h.onGround ? h.pos.y : undefined };
      if (this.saveTimer <= 0) { this.save(false); this.saveTimer = 20; }   // (silent, as LBA2's own saves)
    }
    // (the cliffs' 'hint' zone says nothing: Mira's saying and the target itself are the clue, the journal keeps a nudge: HINTS-LESS)
  }

  // doors outside, exits inside
  checkDoors() {
    const h = this.hero;
    // an exit the story refused (a line of dialogue: "not without the ball") fires again only after the hero has
    // stepped out of it; standing in it used to replay the refusal every 1.5 s, faster than he could turn away
    const ref = this.exitRefused;
    if (ref && (ref.room !== this.room || Math.hypot(h.pos.x - ref.e.x, h.pos.z - ref.e.z) > ref.e.r + 0.3)) this.exitRefused = null;
    if (this.doorCool > 0 || this.trans) return;
    if (this.room) {
      for (const e of this.room.exits) {
        if (this.exitRefused?.e === e) continue;
        if (e.y != null && Math.abs(h.pos.y - e.y) > 1.2) continue;   // (an exit up on a gallery: not from the floor under it — CAMPAIGN-7)
        if (Math.hypot(h.pos.x - e.x, h.pos.z - e.z) < e.r) {
          // a door between two rooms of one building (Twinsen's house and its cellar)
          if (e.room) { this.audio.play('doorIn'); this.walkNext = true; const from = this.room.id; this.enterRoom(e.room, (R2) => R2.entries?.[from] || R2.spawn); this.walkNext = false; this.doorCool = 1.5; return; }
          if (this.story.canExit(this.room, e.to)) {
            this.audio.play('doorIn');
            // an exit leads outdoors on Citadel, or into another room/region ({ room, x, z, a })
            // (LAZY-REGIONS: where it lands may be read from an area not built yet: then that area is built behind
            //  the black, under its card, and the exit is worked out there)
            const pr = this.regions.probe(() => this.story.exitTo(e.to)), ek = e.to;
            if (pr.error && !pr.misses.size) throw pr.error;
            // (EXIT-613: an exit the story has no landing for — exitTo null — left him in a hidden room with no place
            //  to stand, the game stopped. Refused as a locked door is, and said in the console. ?exit613=old)
            if (EXIT613 && !pr.misses.size && !pr.value) { console.warn('exit with no landing:', this.room.id, '->', ek); this.exitRefused = { e, room: this.room }; this.doorCool = 1.5; return; }
            this.walkNext = true;
            if (pr.misses.size) this.startTransition(() => { const to = this.story.exitTo(ek); if (to?.room) this.enterRoom(to.room, to, true); else if (to || !EXIT613) this.exitRoom(this.doorStep(to), true); else { console.warn('exit with no landing:', this.room?.id, '->', ek); this.exitRefused = { e, room: this.room }; } }, [...pr.misses]);
            else { const to = pr.value; if (to?.room) this.enterRoom(to.room, to); else this.exitRoom(this.doorStep(to)); }
            this.walkNext = false;   // (a story exit may have started its own scene instead)
          } else this.exitRefused = { e, room: this.room };
          this.doorCool = 1.5;
          return;
        }
      }
    }
    // doors: on Citadel (no region) or in the outdoor region the hero is in
    if (!this.room || this.room.outdoor) {
      const region = this.room?.id;
      for (const d of this.story.doors()) {
        if ((d.region || undefined) !== region) continue;
        if (d.y != null && Math.abs(h.pos.y - d.y) > (d.yTol ?? 1.2)) continue;   // (a door under a stair: from its own floor only — STUCK-218)
        if (Math.hypot(h.pos.x - d.x, h.pos.z - d.z) < d.r) { this.audio.play('doorIn'); this.walkNext = true; this.enterRoom(d.room, d.spawn || null); this.walkNext = false; return; }   // (a door may name where in the room it lands: SEWERS-1)
      }
    }
  }

  // ------------------------------------------------ main loop
  loop(now) {
    // the display's refresh interval (ms, smoothed), from the rAF timestamps
    const d = now - (this._rafT ?? now); this._rafT = now;
    if (d > 0) this._vsync = this._vsync ? this._vsync + (Math.min(50, d) - this._vsync) * 0.1 : Math.min(50, d);
    // FRAME-2: the display's refresh measured from requestAnimationFrame, from every callback (a refresh the pace skips calls
    // back too: the pace never skews it). PACE-ALL: not the median of the last 32 intervals any more — on the user's 100 Hz
    // work computer Unlimited drew 10 / 20 ms intervals, and with more than half at 20 the median read 50 Hz; the refresh is
    // the shortest interval that recurs (engine/pace.js refreshOf / RefreshMeter: a reading that is a whole multiple of the
    // refresh seen in the last 20 s is skipped refreshes, not a slower screen), recomputed on every callback: a move to a
    // faster screen shows within 5 callbacks, to a slower one within ~28 (half a second at 60 Hz). Intervals under 3 ms
    // and over 100 ms are not counted. (_rafBuf: the meter; a test sets it null for a new display)
    if (d > 0) {
      const M = (this._rafBuf ??= new RefreshMeter());
      const r = M.push(d, now);
      if (r) { this._refresh = r; this.evenPace?.refresh(r); }
    }
    // PERF-HIGH (benchmark only): how late this callback runs after the frame's timestamp (the main thread busy with
    // something else), and the benchmark's "nothing drawn" probe: a few refreshes with no simulation and no render, to
    // tell the display's own pace from the game's (engine/bench.js idleProbe). The time is not simulated.
    if (this.benching) {
      this._lag = performance.now() - now;
      if (this._benchRaf && d > 0) this._benchRaf.push(d);   // (FPS30: every callback's interval, for the frame-rate benchmark's timestamp jitter)
      if (this.benchIdle) { this.benchIdle(now); this.last = now; requestAnimationFrame((t2) => this.loop(t2)); return; }
    }
    // FRAME-1 / FRAME-2 / FPS30: frame-rate limit (Settings → Display → Frame Rate: 30 / 60 / Unlimited; Unlimited by
    // default; off while benchmarking, except the benchmark's own frame-rate runs: benchCapMs). A limit at or above the
    // display's measured refresh does nothing: requestAnimationFrame sets the pace (the user, 29.10). Below it, frames are
    // due on a fixed grid of target times one limit apart (_due), and a refresh is drawn when it is the one nearest to its
    // target (no more than half a refresh early): on a 60 Hz display every other refresh, 33.3 ms apart, however much the
    // timestamps jitter (FPS30: the old accumulator allowed 1.5 ms, and a timestamp 1.6 ms early made the next frame
    // wait a whole refresh — a 50 ms frame, then a 16.7 ms one to catch up: the user, 19.11, "it does not lock to 30").
    // The grid keeps the average exact where the refresh is not a multiple of the limit (144 Hz: 34.7 ms, every fifth
    // 27.8 ms). A frame drawn late — a missed refresh, a stall, a return from the background — starts a new grid from
    // itself: the next frame is a whole limit later, never a catch-up frame a refresh after. A skipped refresh simulates
    // and draws nothing; the input it brings waits (Input keeps taps; poll() latches a pad's buttons pressed meanwhile).
    if (this.background && !this.testFreeze && now - (this._bgCheck ?? 0) > 1000) { this._bgCheck = now; if (!document.hidden && document.hasFocus()) this.foreground(); }   // (BG-STUCK)
    const cap = this.benching ? (this.benchCapMs || 0) : this.background && !this.testFreeze ? Math.max(this.frameCapMs || 0, 1000 / BG_FPS) : this.frameCapMs;
    const refresh = this._refresh || this._vsync || 1000 / 60;
    // P88 (the user, 21.11, a 59.9 Hz laptop screen: "30 still jumps"): where the limit is close to a whole number of
    // refreshes (30 on 59.9 / 60 / 120 Hz), frames are counted in refreshes, not on a grid of 33.33 ms: the grid drifted
    // against a 16.70 ms refresh by 0.07 ms a frame, and every ~4 s a frame came a refresh early (16.7 ms) — at 59.94 Hz
    // a long one followed. Now a frame is drawn on the n-th refresh after the last drawn one (at least n − ½ refreshes
    // after it, by the rAF timestamps, which follow the display): no drift whatever the refresh. A late frame (a missed
    // refresh) starts the count from itself: no catch-up. Other ratios (75, 144 Hz) keep the grid below.
    // P101 (the user's benchmark, 22.11, a 100 Hz screen: 30 drew 30 / 30 / 40 ms and 60 drew 20 / 20 / 10 — the grid kept
    // the average exact and the pace uneven): a limit is always drawn on whole refreshes, the nearest count to it, so the
    // pace is even on every screen — 30 on 100 Hz is every 3rd refresh (33.3 fps), 60 on 100 Hz every 2nd (50), 30 on
    // 144 Hz every 5th (28.8), 30 on 60 Hz every 2nd as before. A limit within one refresh of the screen's own rate draws
    // every refresh. Settings → Frame Rate says the rate it runs at on this screen when it differs (frameRateOnScreen).
    // PACE-ALL (the review of P101 for 50 … 240 Hz, 22.11): the count is now the nearer whole-refresh RATE, ties to the faster
    // one when it is at most 20 % over the limit (engine/pace.js limitRefreshes: 60 on 90 Hz → 45, 30 on 165 Hz → 33, 60 on
    // 75 Hz → every refresh). Unlimited (no limit) on a screen over ~70 Hz the game cannot fill: EvenPace's count — every
    // 2nd refresh (or the smallest whole count that holds), evenly, back to every refresh when there is room; counted in the
    // refresh EvenPace holds (R0), so callbacks the browser itself merges never compound the skip.
    const P = this.evenPace, adapt = !cap && !this.benching && P ? P.n : 1;
    const nR = cap ? limitRefreshes(cap, refresh) : adapt, Rp = cap || adapt < 2 ? refresh : (P.R0 || refresh);
    if (nR >= 2 && !this.testFreeze && !this.preparing) {
      if (this._drawT && now - this._drawT < (nR - 0.5) * Rp && now >= this._drawT) { this.input.poll?.(); this.preStep(now); this._keepAlive(); requestAnimationFrame((t2) => this.loop(t2)); return; }
      this._drawT = now; this._due = 0;
    } else { this._due = 0; this._drawT = 0; }   // (no limit, or one within a refresh of the screen's: every refresh)
    { const pb = this.paceBudget(); if (Math.abs(pb - (this.renderer.budgetMs || 0)) > 0.05) this.renderer.budgetMs = pb; }   // (the screen's pace: the automatic resolution's and AUTO-FIT's budget)
    // rAF timestamps can be slightly older than performance.now() on the first frame: never step backwards
    const real = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    if (!this.testFreeze && !this.preparing && !this._ctxHold) { this.advance(real); if (!this.settings.qualityAuto) this.fit?.frame(real); }   // (AUTO-QUALITY: Auto adjusts itself: no suggestion)
    // PACE-ALL: Unlimited's drawn frames feed the even pace (counted: play and dialogue in view, no scene change, no fixed stepping)
    if (P && !cap && !this.benching) P.frame(now, real * 1000, this._workMs ?? null,
      (this.state === 'play' || this.state === 'dialog') && !this.trans && !this.gfxHold && !this._shownBlack && !this.testFreeze && !this.preparing && !(typeof document !== 'undefined' && document.hidden), this.room?.id || 'citadel');
    this._preSim = 0;   // (STREET-CPU: taken by advance; dropped with the interval when nothing was simulated)
    requestAnimationFrame((t2) => this.loop(t2));
  }

  // P96 (the desktop's SMOOTH-HW, 21.11, GTX 1050, headed Chrome and Electron alike): with the clock at 17.5 ms (57 Hz) and
  // the 30 limit, the browser stopped calling requestAnimationFrame for 370–460 ms, 2–14 times a pass, never at 60: a
  // refresh the limit skips changed nothing on the page, and Chrome let the frame loop sleep. A 1 px mark in the corner
  // that changes on every skipped refresh (alpha 1–2 %, invisible) gives each refresh something to present: in the
  // desktop's diagnosis the gaps went to 0 (≥ 45 ms intervals) and T2's motion spikes 0/153. Not in the background
  // (BG_FPS) and not under the tests' fixed stepping. (The tolerance above went 0.08 → 0.12 for the same report: at
  // 57 Hz, 30 is 1.90 refreshes, and the grid it fell back to drew 1 frame in 8 a refresh early.)
  // GPU-TIMER-KA (P96-HW: with the mark the game's GPU timer read 16–20 ms a frame on the GTX 1050 against 6–8 without,
  // nvidia-smi's load not higher): a diagnostic switch, read once — localStorage.lba3_keepalive = '0' turns the mark off,
  // 'opaque' makes it an opaque near-black pixel (the desktop's own diagnosis changed an opaque pixel and read 7.5–8.7 ms);
  // anything else (the default) is the mark as above. Every mark is counted on the GPU timer (perf.js GpuTimer.kaMarks), so
  // a frame measured after one is known as such: on such a reading alone Auto takes at most one step down, judged and
  // taken back if the reading does not fall with the profile, and none in hold (autoquality.js GPU-TIMER-KA).
  // P101 / PACE-ALL: the rate the game runs at on this screen when it differs from the setting: a limit (whole refreshes,
  // engine/pace.js limitRefreshes) more than 1 fps from its number → { hz, f }; Unlimited while EvenPace paces → { hz, f,
  // even: true }; null otherwise (or the refresh not measured yet)
  frameRateOnScreen() {
    const cap = this.frameCapMs, refresh = this._refresh;
    if (!refresh) return null;
    if (!cap) { const P = this.evenPace; return P && P.n >= 2 && P.R0 ? { hz: Math.round(1000 / P.R0), f: Math.round(1000 / (P.n * P.R0)), n: P.n, even: true } : null; }
    const n = limitRefreshes(cap, refresh), f = 1000 / (n * refresh), lim = 1000 / cap;
    return Math.abs(f - lim) > 1 ? { hz: Math.round(1000 / refresh), f: Math.round(f) } : null;
  }
  // PACE-ALL: the frame budget on this screen (ms) — Auto's (autoapply.js), the automatic resolution's and AUTO-FIT's:
  // engine/pace.js paceBudgetMs (the pace a frame is drawn at here, never under 60's 16.67 ms)
  paceBudget() {
    const P = this.evenPace, paced = !this.frameCapMs && P && P.n > 1;
    return paceBudgetMs(this.frameCapMs || 0, paced ? P.R0 : this._refresh, paced ? P.n : 1);
  }

  _keepAlive() {
    if (this.background || this.testFreeze) return;
    const mode = (this._kaMode ??= (() => { try { return localStorage.getItem('lba3_keepalive') || 'on'; } catch { return 'on'; } })());
    if (mode === '0') return;
    let k = this._kaEl;
    const lo = mode === 'opaque' ? 'rgb(0,0,0)' : 'rgba(0,0,0,0.01)', hi = mode === 'opaque' ? 'rgb(2,2,2)' : 'rgba(0,0,0,0.02)';
    if (!k) {
      k = this._kaEl = document.createElement('div');
      k.setAttribute('aria-hidden', 'true');
      k.style.cssText = `position:fixed;left:0;bottom:0;width:1px;height:1px;pointer-events:none;z-index:2147483647;background:${lo}`;
      document.body.appendChild(k);
    }
    this._kaOn = !this._kaOn;
    k.style.backgroundColor = this._kaOn ? hi : lo;
    const T = this.perf?.gpuTimer; if (T) T.kaMarks = (T.kaMarks || 0) + 1;
  }

  // Real time → simulation. A slow frame is simulated in steps of at most MAX_STEP (so the game keeps real
  // time down to MAX_STEP / MAX_SUB ≈ 7.5 fps instead of turning into slow motion below 20 fps); a longer gap
  // (a stall, a GC, a dragged window) is dropped rather than caught up, so a hitch can't snowball. Input is
  // read once per step: a press is an edge in the first step only, a held key stays held.
  // (I-11 / AUTO-QUALITY) counters of the jobs that can make a frame long, read before and after each frame: what ran in
  // the frame before a long interval is noted on it for the benchmark's hitch list (bench.js hitchList)
  jobCounters() {
    const R = this.renderer.renderer, M = R.info.memory;
    return { p: R.info.programs?.length ?? 0, g: M.geometries, x: M.textures, sc: this.shadowCache?.stats.full ?? 0, scd: this.shadowCache?.stats.drops ?? 0, db: this.drawBatch?.buildMs ?? 0, dbn: this.drawBatch?.builds ?? 0,
      sb: this.shadowCull?.buildMs ?? 0, sbn: this.shadowCull?.builds ?? 0, up: this.uploadLog?.length ?? 0, aq: this.autoQ?.log.length ?? 0,
      rt: this.perf.targets?.size ?? 0 };
  }
  // (a heap that shrank: a garbage collection ran in a long interval. MUSICKEEP-2412: read once a second and at a long frame, not twice
  //  a frame: the browser adds the heap up anew every 50 ms when asked, and on a busy PC that took up to 116 ms)
  heapFell(t, long) {
    if (!long && t - (this._heapT ?? -1e9) < 1000) return '';
    const h = performance.memory?.usedJSHeapSize ?? 0, was = this._heap ?? 0; this._heap = h; this._heapT = t;
    return long && was && h && was - h > 8e6 ? `GC −${((was - h) / 1048576).toFixed(0)} MB` : '';
  }
  jobsBetween(a, b) {
    const o = [];
    if (b.dbn > a.dbn) o.push(`draw batches built ${(b.db - a.db).toFixed(0)} ms`);
    if (b.sbn > a.sbn) o.push(`shadow batches built ${(b.sb - a.sb).toFixed(0)} ms`);
    if (b.sc > a.sc) o.push(`shadow cache rebuilt${b.scd > a.scd ? ` (dropped: ${this.shadowCache?.dropWhy || '?'})` : ''}`);   // (ROTATE-STALL: and why it was dropped)
    if (b.p > a.p) o.push(`${b.p - a.p} shader program${b.p - a.p > 1 ? 's' : ''} compiled`);
    if (b.g > a.g + 2 || b.x > a.x) o.push(`+${b.g - a.g} geometries, +${b.x - a.x} textures on the GPU${b.rt > a.rt ? ` (${b.rt - a.rt} of them render targets)` : ''}`);
    if (b.up > a.up) o.push('geometry upload');
    if (b.aq > a.aq) o.push('Auto quality step');
    return o.join(', ');
  }
  // STREET-CPU (P95's leftover: the UHD 620's Citadel street at Frame Rate 30, its CPU work past a refresh on every
  // profile): under the 30 limit the simulation runs in 60 Hz steps, two a drawn frame (FPS30-SMOOTH §4), and both ran in
  // the drawn refresh's callback — the catch-up step, then the drawn one and the render — while the refresh between drawn
  // frames did nothing. Now that skipped refresh runs the catch-up step itself, when its time has come (at least most of a
  // step since the last simulated moment): the same step (an inner one, 1/60 s, nothing drawn, no detail levels or
  // lamps), the same input read once a step, the same total simulated time — the drawn frame simulates what is left of
  // its interval (`pre` is taken off it). So the drawn refresh does one step and the render instead of two steps and the
  // render: the work a frame must finish within one refresh to be shown on time (P95 PRESENT) falls by a step's
  // simulation. Only in play with no scene change under way (a door's fade, its settle frames and the reveal count drawn
  // frames: they keep both steps in the drawn frame, as before), never in the background, under the tests' fixed
  // stepping or a forced step (game.simStep), and only where the limit simulates in 60 Hz steps (> 20 ms). `_preSim` is
  // taken by the next advance (a wrapper of advance(real) keeps it); game.preStepOff = true: as before (the A/B).
  preStep(now) {
    if (this.state !== 'play' || this.trans || this.background || this.simStep || this.testFreeze || this.preparing || this.preStepOff || this._ctxHold) return;   // (CTX-512: _ctxHold, the world held under a lost context)
    const cap = this.benching ? this.benchCapMs : this.frameCapMs;
    if (!(cap > 20) || !(now >= this.last)) return;
    const st = 1 / 60, pre = this._preSim || 0;
    if ((now - this.last) / 1000 - pre < st * (1 - STEP_TOL)) return;   // (not yet a step's time since the last simulated moment)
    if (pre + st > MAX_STEP * MAX_SUB - st) return;                     // (the drawn frame keeps at least a step)
    const t0 = performance.now();
    this._inner = true;
    try { this.frame(st, false); } finally { this._inner = false; }
    this._preSim = pre + st;
    this._preMs = (this._preMs || 0) + performance.now() - t0;
  }
  advance(real) {
    const t0 = performance.now(), jc = this.jobCounters();
    const pre = this._preSim || 0; this._preSim = 0;   // (STREET-CPU: the part of this interval a skipped refresh simulated)
    this._frameNo = (this._frameNo || 0) + 1; this._lastRealMs = real * 1000;   // (I-11: updateTransition's settle frames)
    const gc = this.heapFell(t0, real * 1000 > 33.4);
    const dt0 = Math.min(real, MAX_STEP * MAX_SUB), dt = Math.max(0, dt0 - pre);   // (STREET-CPU: less what a skipped refresh simulated)
    // (FPS30: a frame up to 10 % over a whole number of steps keeps that number: at the 30 limit the frame's timestamps
    //  jitter round 33.3 ms, and a frame of 33.5 ms was simulated as two steps of 16.8, the next as one of 33.2 — alike now)
    // (FPS30-SMOOTH §4: under the 30 limit the frame is simulated in 60 Hz steps — two steps a drawn frame — so the camera's
    //  collision and arm rules run at the rate they were tuned at: with one 33 ms step its height reversed twice as often on
    //  the busiest street route (camsteady, FPS30.md). The step between two drawn frames is an inner one (`_inner`: no
    //  detail levels, lights or shadow culling). game.simStep overrides it (the A/B))
    const capNow = this.benching ? this.benchCapMs : this.background ? 0 : this.frameCapMs;
    const st = this.simStep || (capNow > 20 ? 1 / 60 : MAX_STEP), n = Math.max(1, Math.ceil(dt / st - STEP_TOL)), sub = dt / n;
    this.perf.beginFrame();
    this._renderMs = 0;
    this.benchTick?.(real);
    this._transBudget = Math.min(real, 0.1);
    // (RENDER-INV: `_inner`: a catch-up step before the drawn one; what only serves the picture runs on the drawn one)
    try { for (let i = 0; i < n; i++) { this._inner = i < n - 1; this.frame(sub, i === n - 1); } } finally { this._inner = false; }
    // (TITLE-LOAD: in a black frame of a scene change, the batch cells this frame remade — pieces that left their batch on
    //  the area's first updates — are sent to the GPU now, with the frame counted busy, not on the first frame in view)
    if (this.trans && this._fadeOp >= 0.999 && !this.testFreeze && (this.drawBatch?.left ?? 0) !== (this._lastDbLeft ?? 0)) this.uploadBatches(this.room?.group || this.world.root);
    const ms = performance.now() - t0;
    // (PERF-HIGH: the frame's own work without the background slices, for spareMs)
    this._workMs = ms - (this._bgMs || 0); this._bgMs = 0;
    // (FRAME-1: `black`: this interval was spent with a fully black screen on show (a scene change's fade or shader
    // hold), so a long one is a pause behind the fade, not a hitch in view)
    const black = !!this._shownBlack;
    this._shownBlack = !!this.trans && (this.trans.hold || this._fadeOp >= 0.999);
    let lamps = 0; for (const l of this.lightPool.lights) if (l.intensity > 0) lamps++;
    const why = real * 1000 > 33.4 ? [this._jobsPrev, gc].filter(Boolean).join(', ') : '';
    const preMs = this._preMs || 0; this._preMs = 0;
    this.perf.record({ real, ms: real * 1000, steps: n + (pre > 0 ? Math.round(pre * 60) : 0), lost: real - dt0, sim: ms - this._renderMs, pre: preMs, render: this._renderMs, black, lamps, lag: this._lag ?? 0, bg: !!this.background, why: why || undefined });
    { const jc1 = this.jobCounters(), j = this.jobsBetween(jc, jc1); this._jobsPrev = `frame before: work ${ms.toFixed(0)} ms${j ? ', ' + j : ''}`;
      // (ROTATE-STALL: and anything new on the GPU — a geometry or texture made in the frame — or pieces leaving draw batches
      //  (their cells rebuilt and sent again): the scene is not ready to show while its first draws still upload)
      const up = this.revealReady !== false && (jc1.g > jc.g || jc1.x > jc.x || (this.drawBatch?.left ?? 0) !== (this._lastDbLeft ?? 0));
      this._settleBusy = up || jc1.sc > jc.sc || jc1.dbn > jc.dbn || jc1.sbn > jc.sbn || jc1.p > jc.p || this._lastLeft !== (this.shadowCull?.left ?? 0); this._lastLeft = this.shadowCull?.left ?? 0; this._lastDbLeft = this.drawBatch?.left ?? 0; }
    // automatic resolution follows the frame time in play (not through fades, menus or a benchmark's fixed runs; its
    // "as played" runs keep it: PERF-BATTERY-2)
    if (this.state === 'play' && !this.trans && (!this.benching || this.benchAuto) && !this.background) this.renderer.adapt(real * 1000);
    // AUTO-QUALITY: the governor (play) and the first start's calibration (title), with the frame's own CPU work
    if (!this._unseen) this.autoQ?.frame(real, this._workMs);   // (CONTQUICK-2412: a frame with nothing in it measures nothing)
    // (PERF-167 A: the programs of the profile Auto applies next, a little each idle play frame: autoapply.js prepare)
    if (this.autoQ && this.state === 'play' && !this.trans && !this.gfxHold && !this.preparing && !this.background && !this.benching && !this.cutscene) this.autoQ.prepare(this.spareMs(2));
    // (WARM-309: a preset picked by hand, its programs a few a frame until it is applied: warm309.js)
    if (this.w309?.job) this.w309.step(this.spareMs(4));
  }

  // PERF-HIGH: the CPU time a background job (the map built after an arrival) may take in this frame: what the last
  // frame's own work (simulation + render submission, without such jobs) left of three quarters of the frame interval
  // (the display's, or the frame-rate limit's), between 0.5 ms (it always gets on) and max
  // FRAME-2: the display's refresh as requestAnimationFrame shows it (ms, median of the last 32 intervals)
  refreshMs() { return this._refresh || this._vsync || null; }

  spareMs(max) {
    const frame = Math.max(this.frameCapMs || 0, this._vsync || 1000 / 60);
    return Math.max(0.5, Math.min(max, 0.75 * frame - (this._workMs ?? 0)));
  }
  // ARM-COST (LBA3-RUN performance): ARM-CLEAR's body profiles (rig.js) of the people and enemies of the scene on screen —
  // indoors within the room's reach, outdoors within the far cull's (offscene.js's bounds), nearest to Twinsen first —
  // made for at most `ms`; true while any is left. A profile made at a character's first pose took 4-54 ms of that frame
  // (SwiftShader's machine, Zeelich's first minute: ten of them); one per look, kept for the session.
  warmArms(ms) {
    const h = this.hero?.pos, R = this.room;
    if (!h) return false;
    const inside = R && !R.outdoor, c = inside ? (R.center || R.group?.position) : h, far = inside ? 60 : Math.max(this.scene?.fog?.far ?? 0, 250) + 10;
    if (!c) return false;
    let L = null;
    for (const list of [this.npcs, this.enemies]) for (const a of list || []) {
      const r = a?.rig, p = a?.pos;
      if (!r || armClearWarmed(r) || !p || (p.x - c.x) ** 2 + (p.z - c.z) ** 2 > far * far) continue;
      (L ||= []).push([(p.x - h.x) ** 2 + (p.z - h.z) ** 2, r]);
    }
    if (!L) return false;
    L.sort((a, b) => a[0] - b[0]);
    return armClearWarm(L.map((x) => x[1]), ms);
  }

  // Deterministic stepping for automated tests: game.step(seconds).
  // CONTROLS-BY-DEVICE: when the device in use changes between a pad and the keyboard/mouse, the movement scheme and
  // the camera follow it (touch keeps whatever was set)
  controlsByDevice() {
    const s = this.settings, d = this.input.lastDevice;
    // (MENU-296: Movement's and Camera's Auto chips, each on its own; ?menu296=old: the one switch for both)
    if (MENU296) syncAutoFlags(s);
    const mv = MENU296 ? s.moveAuto === 'on' : s.autoControls === 'on', cam = MENU296 ? s.camAuto === 'on' : s.autoControls === 'on';
    if (!(mv || cam) || (d !== 'pad' && d !== 'kbd') || d === this._ctrlDev) return;
    this._ctrlDev = d;
    const P = DEVICE_PAIR[d], want = { controls: mv ? P.controls : s.controls, camera: cam ? P.camera : s.camera };
    if (s.controls === want.controls && s.camera === want.camera) return;
    Object.assign(s, want);
    this.applySettings();
    if (this.screen === 'settings') this.syncSettingsUI();
  }

  // CONTROLS-157: the device in use (or the pad's button style) changed: the page says which (body[data-dev], for the
  // glyphs' styles), the HUD's badges and toasts follow (hud.deviceChanged), the open inventory and the controls page
  // redraw their key lines; the prompt, the tips, the Holomap's line and Settings follow on their own next frame
  deviceHints() {
    const I = this.input, d = I.lastDevice, key = d + (d === 'pad' ? ':' + I.style() : '');
    if (key === this._hintDevKey) return;
    this._hintDevKey = key;
    if (typeof document !== 'undefined') document.body.dataset.dev = d;
    this.hud?.deviceChanged?.();
    if (this.state === 'inventory' && this.inventory?.el && !this.inventory.el.classList.contains('hidden')) this.inventory.render();
    if (this.screen === 'controls' && !this._rebindOff) this.ctHint();
  }

  step(seconds, dt = 1 / 60) {
    this._transBudget = null;
    for (let t = 0; t < seconds; t += dt) this.frame(dt, false);
  }

  frame(dt, render) {
    this.scene323?.tick();   // (GEN-323: the frame's start, before anything of it runs)
    this.time += dt;
    if (this.physics?._fresh?.length && this.physics.smoothFresh({ avoid: Object.values(this.rooms || {}).flatMap((R) => R?.exits || []).map((e) => ({ x: e.x, z: e.z, r: e.r || 0.7 })) }).length && this.regionsLive) this.unfillDoors();   // (NOTCHES-275)
    if (this.regionsLive && (this._unfillT = (this._unfillT || 0) + dt) > 5) { this._unfillT = 0; this.unfillDoors(); }   // (NOTCHES-275: a door a later chapter offers beside a chamfer: every 5 s, a list of ~275)
    PLANT_VIEW.tick++;   // (ANIM-POLISH-3: the frame a character's view mark (FarCull) belongs to)
    if (this.played != null && PLAYED.has(this.state)) this.played += dt;   // (SAVE-SLOTS: play time, shown in the save slots)
    const input = this.input;
    input.update(dt);   // (dt: the pad's map button, a tap or a hold)
    if (this.picKeys?.frame(input)) this.picKeys = null;   // (CONTPEOPLE-2312: nothing pressed under a load's picture acts)
    if ((this._unseen = covers((this.coverPic || (this._loadingAreas && this.loadPic))?.el))) { QUICK.left++; return; }   // (CONTQUICK-2412: the picture hides everything: the world behind waits)
    this.controlsByDevice();
    this.deviceHints();

    this.updateTransition(dt);
    { const c = this.camera; if (c) { FACE_VIEW.on = true; FACE_VIEW.x = c.position.x; FACE_VIEW.y = c.position.y; FACE_VIEW.z = c.position.z;
      // (SUITE-SWEEP-612 ?faceview612=old: how big a face looks is its distance times the lens's half-width; the rooms' camera
      //  90 m off with a narrow lens shows a face as big as the follow camera's (55°) does from a few metres. s: the lens
      //  against 55°'s, so FACE_FAR stays "30 m through the follow camera's lens")
      FACE_VIEW.s = FACEVIEW612 && c.fov ? Math.tan((c.fov * Math.PI) / 360) / Math.tan((55 * Math.PI) / 360) : 1; } }   // (FACE-ACT: faces far from the camera write no eye or mouth vertices, rig.js)
    driveMouth(this);   // (FACES-HANDS: the speaker's mouth follows the voice's syllables)
    if (this._beats?.length && (this.state === 'play' || this.state === 'dialog' || this.state === 'cutscene')) this.tickBeats(dt);   // (FACE-ACT-2: a directed beat's timed steps)

    if (this.trans && this.state === 'play') {
      // frozen while the screen fades (through a door, the hero walks on)
      if (input.pressed('pause')) this.pause();   // (P172: the menu opens when the new scene is there)
      this.transWalk(dt);
      this.camRig.update(dt, this.hero.pos, this.hero.angle, false, null);
      this.occluders(dt);
    } else switch (this.state) {
      case 'title': case 'loading': if (this.title2412?.frame(dt, render)) return; this.titleCamera(dt); this.menuNav(); break;   // (TITLE-2412: the globe, and the town not drawn once nothing needs it)
      case 'play': if (LATE_POLYS.length && !this.cine) this.rebodyLate(); this.updatePlay(dt); break;
      case 'dialog':
        if (input.pressed('pause')) { this.pause(); break; }   // (P172: the menu over a talk; Resume returns to it)
        this.hud.updateDialog(dt);
        if (input.pressed('interact') || input.pressed('action') || input.pressed('click') || input.pressed('recenter')) { this.tutorial.event('advance'); this.hud.advance(); }
        this.tutorial.dialog();   // (OPENING-TUT: the box's key hint, in the device in use)
        if (this.tutorial._mk?.group.visible) this.tutorial._mk.group.visible = false;   // (FACE-2: the step's gold marker, over the head the two-shot frames, waits out the talk; play puts it back)
        this.updateBubble();
        {
          // Twinsen gestures when he speaks and turns to whoever else is talking
          const h = this.hero, sp = this.speaker;
          if (sp && sp !== h && sp.pos && h.distTo(sp) < 6) h.angle = dampAngle(h.angle, h.angleTo(sp), 5, dt);
          // (NOSE-613: a Mosquibee turned to him with him inside its straw's reach: he eases back out of it, never off a ledge)
          for (const n of this.talkers || []) {
            const fr = n.pos ? frontReach(n, h.pos.x, h.pos.z) : 0;
            if (!fr) continue;
            const dx = h.pos.x - n.pos.x, dz = h.pos.z - n.pos.z, d = Math.hypot(dx, dz) || 1, need = h.radius + (n.bodyR ?? n.radius) + fr;
            if (d >= need - 0.01) continue;
            const k = Math.min(need - d, 1.2 * dt), x = h.pos.x + (dx / d) * k, z = h.pos.z + (dz / d) * k;
            if (!this.physics.blockedAt(x, z, h.pos.y, h.radius * 0.5) && Math.abs(this.physics.groundAt(x, z, h.pos.y + 0.3) - h.pos.y) < 0.3) this.physics.move(h, (dx / d) * k, (dz / d) * k);
          }
          h.syncSword(); this.weapons?.updateHeld(); h.rig.play(sp === h ? 'talk' : sp ? 'listen' : 'idle'); h.rig.update(dt, 0); h.sync();
        }
        for (const n of this.npcs) n.update(dt);
        for (const e of this.enemies) if (e.ko && !e.ko.done) e.ko.update(dt);   // (a fall in progress lands; nothing else moves)
        this.camRig.update(dt, this.hero.pos, this.hero.angle, false, input);
        this.occluders(dt);
        break;
      case 'shop': this.hud.shopNav(input); itemStage.tick(dt); this.camRig.update(dt, this.hero.pos, this.hero.angle, false, null); this.occluders(dt); break;
      case 'found': this.foundObj.update(dt, input); break;   // (the world waits; the camera holds: found.js)
      case 'closeup': this.closeup613?.update(dt, input); this.camRig.update(dt, this.hero.pos, this.hero.angle, false, null); if (!this.closeup613 && this.state === 'closeup') this.setState('play'); break;   // (CLOSEUP-613: a device's close-up; the world waits: closeup613.js)
      case 'inventory':
        this.inventory.nav(input); itemStage.tick(dt);
        // E on a gadget uses it (LBA2: select it in the inventory), as do Enter, the pad's A and its Use button;
        // otherwise E closes, as before (INVENTORY-CALM: the pad's A used nothing: it gives 'action', not 'interact')
        // (PAD-1412: the pad's B is 'interact' now, and in a menu B goes back: it never uses a gadget there)
        if (((input.pressed('interact') && !(PAD1412 && input.lastDevice === 'pad')) || input.pressed('m_ok') || (input.lastDevice === 'pad' && input.pressed('action')) || this.inventory.useReq) && this.inventory.usable()) { const id = this.inventory.usable(); this.inventory.show(false); this.setState('play'); this.gadgets.use(id); this.hud.stats(this.hero); this.save(false); }
        else if (input.pressed('inventory') || input.menu('back') || input.pressed('interact') || this.inventory.closeReq) this.closeInventory();
        else this.inventory.useReq = false;
        break;
      case 'map':
        if (this.hud.holomapUpdate(input, dt)) { this.hud.closeHolomap(); this.setState('play'); }
        break;
      case 'pause': case 'gameover': case 'ending':
        // a grace period, so a key still held from the last line of dialogue doesn't press a button
        if (this.state !== 'pause' && this.screenT < 1.2) { this.screenT += dt; break; }
        if (!this.menuNav() && this.state === 'pause' && input.menu('back') && (this.screen === 'pause' || this.screen === 'benchres') && !(performance.now() - (this._fsPauseAt || -1e9) < FS_ESC_MS && input.lastKey === 'Escape')) this.act('resume');
        break;
      case 'cinematic':
        if (input.pressed('pause')) { this.pause(); break; }
        this.cine?.update(dt);
        for (const n of this.npcs) n.update(dt);
        break;
      case 'cinematicEnd': break; // (a skip's short dip to black)
      case 'cutscene':
        if (input.pressed('pause')) { this.pause(); break; }   // (P172)
        this.cutscene?.(dt);
        this.camRig.update(dt, this.hero.pos, this.hero.angle, false, null);
        this.occluders(dt);
        for (const n of this.npcs) n.update(dt);
        break;
    }

    // WEATHER-1: the director first (it sets this.storm on Citadel, and the environment's modifiers); off, as before
    const W = this.weather;
    W?.update(dt);
    this.world.storm = Math.max(this.storm, W?.sway ?? 0);   // (the trees, laundry and boats sway with a wind as with a storm)
    this.env.setStorm(this.storm);
    this.audio.setStorm(this.storm, Math.max(this.storm, W?.rainSnd ?? 0), Math.max(this.storm, W?.windSnd ?? 0));
    const focus = this.cine?.focus || this.hero.pos;
    this.env.update(dt, this.camera, this.state === 'title' ? (this._origin ??= new THREE.Vector3()) : focus);
    LS.apply(this, dt);   // (LIGHTING-SPEC: the area's light profile over the palette; off, nothing)
    W260.update(this, dt);   // (WATER-260: the sea's sky, rain and glitter, the fish; off, nothing)
    if (DL.contact) { DL.focus.copy(this.state === 'title' ? (this._origin ??= new THREE.Vector3()) : focus); DL.area = this.room?.id || 'citadel'; }   // (DEPTH-LOOK)
    // (TITLE-LOAD: the title's own fog end, a visible option: off unless TITLE_VIEW.far is set)
    if (TITLE_VIEW.far > 0 && (this.state === 'title' || this.state === 'loading') && !this.room) this.scene.fog.far = Math.min(this.scene.fog.far, TITLE_VIEW.far);
    // (RENDER-INV: detail levels and the lamps' lights serve the picture only: once per displayed frame, not per catch-up step)
    if (!this._inner) this.late.step();   // (CONTQUICK-2412: people whose models came late, a few a frame)
    if (this._inner) { /* (the drawn step does it) */ } else if (!this.room) this.world.updateLod?.(this.state === 'title' || this.state === 'loading' ? this.titleLodFocus() : focus);
    else if (this.room.outdoor) updateKitLod(this.hero.pos);
    this.world._hero = this.hero; this.world._cam = this.camera;
    this.world.update(dt, this.time);
    if (this.room) for (const u of this.room.updaters) u(dt, this.time, this.particles);   // (3rd: the area's vents and the like puff through it)
    this.toys613?.update(dt);   // (MAGIC-2: a struck toy's parts)
    if (!this._inner) this.lightPool.update(this.state === 'title' || this.state === 'loading' ? this.camera.position : focus, this.time);
    if (render) this.shadowCull.update(this.room?.group || this.world.root, this.camera, focus);
    this.particles.update(dt);
    if (this.state !== 'title') this.pickups.update(this.state === 'play' ? dt : 0, this.state === 'dialog' ? dt : 0);
    gemsTick(this, dt);   // (GEMS-1812: the crystals' clock, a pickup's moment, the glints; ?gems1812=old: nothing)
    this.cues.update(dt, this, this.state === 'play' && !this.trans); if (this.goalGlow) this.goalGlow.update(dt);
    if (this.state !== 'play') this.behMenu.show(false);
    this.hud.updateFloats(dt, this.camera);
    tickMarks(dt);   // (BEHAVIOUR-MODES: the enemies' "?" / "!" not drawn this frame go: noticemark.js)
    this.townReact?.update(dt);   // (MAGIC-1: creeping up behind a resident in Discreet mode)
    this.remarks?.update(dt);   // (P116: the remark over a resident's head follows it; closes on its time, E, a walk off or a box)
    if (this.state !== 'dialog') this.bubble.visible = false;
    if (render && !this.trans?.hold && !(this.gfxHold && performance.now() - this.gfxHold.t < 4000)) {
      const t0 = performance.now();
      C168.frame(this);   // (CHARS-168: High's grain; the close-up geometry in a dialogue or a cinematic; off, nothing)
      this.renderer.render(); this._draws++;   // (whenDrawn)
      this.title2412?.over(dt);   // (TITLE-2412: over the town, while this computer is measured on it)
      this.behMenu.render(this.renderer.renderer, dt);
      this._renderMs = performance.now() - t0;
    }
  }

  // returns true when it used the Back press (Esc, the pause key, a pad's B)
  // UI-PASS: Back is the same everywhere: on a screen opened from another (Settings, Controls, the save slots, a
  // confirmation) it returns to that screen with its selection; on the pause menu it resumes; on the title, the game
  // over and the ending it does nothing (they have no "back")
  menuNav() {
    const btns = this.menuButtons();
    const i = this.input;
    if (this.screen === 'controls' && this.ctab === 'pad') this.padTestStep();   // (ORDER-90: the test strip, the pad's line)
    // (while a key is awaited, the keys belong to the rebinding; a pad's B or Menu gives it up)
    if (this._rebindOff) { if (i.lastDevice === 'pad' && (i.pressed('p_back') || i.pressed('pause'))) { this.cancelRebind(); this.audio.play('select'); } return false; }
    if (this._padWait) { this.padWaitStep(); return false; }   // (ORDER-90: a pad button awaited: the pad belongs to it)
    if (!btns.length) return false;
    if (this.screen === 'settings' && i.lastDevice !== this._descDev) { this._descDev = i.lastDevice; this.syncSettingsUI(); }   // (the keys or the pad's buttons, as in use)
    if (this.screen === 'setup') return this.setup248.nav(btns);   // (SETUP-248: its rows, Back closes it keeping the choices)
    // (ORDER-90: on the pad's tab B is the test strip's; the user, 30.11: only Menu goes back from it, no hold of B)
    const padTab = this.screen === 'controls' && this.ctab === 'pad' && i.lastDevice === 'pad';
    if ((padTab ? i.pressed('p_menu') : i.menu('back'))   // (the physical Menu, as A and B are: Pause may be rebound on this page)
        && CHILD_SCREENS.has(this.screen)) { this.audio.play('select'); this.act('back'); return true; }
    if (this.screen === 'settings' && this.settingsNav(btns)) return false;
    if (this.screen === 'loadgame' && this.slotNav(btns)) return false;
    if (this.screen === 'controls' && this.controlsTabNav()) return false;
    if (this.screen === 'controls' && this.keysNav(btns)) return false;
    if (this.screen === 'controls' && MENU296 && btns[this.menuSel]?.classList.contains('set-row')) {   // (MENU-296: a device row: ← → and Enter / A change it)
      const dir = i.menu('right') ? 1 : i.menu('left') ? -1 : 0, cur = btns[this.menuSel], slider = cur.querySelector('input[type=range]'), now = performance.now();
      let d = dir; if (dir) this._setHeld = now;
      const held = (i.menuHeld('right') ? 1 : 0) - (i.menuHeld('left') ? 1 : 0);
      if (!d && slider && held && now - (this._setHeld || 0) > 380 && now - (this._setRep || 0) > 70) { d = held; this._setRep = now; }
      const ok = i.menu('ok');
      if (d || ok) this.rowValueNav(cur, d, ok, slider);
      if (i.menu('down')) { this.menuSel = (this.menuSel + 1) % btns.length; this.focusMenu(true); this.audio.play('blip'); }
      if (i.menu('up')) { this.menuSel = (this.menuSel + btns.length - 1) % btns.length; this.focusMenu(true); this.audio.play('blip'); }
      return false;
    }
    // (UI-PASS: answers side by side — the confirmations, the controls' Reset and Back — take left / right too)
    const lr = i.menu('right') ? 1 : i.menu('left') ? -1 : 0, cur = btns[this.menuSel], row = cur?.parentElement;
    const across = lr && row && this.screen !== 'settings' && this.screen !== 'loadgame' && /flex/.test(getComputedStyle(row).display) && getComputedStyle(row).flexDirection === 'row';
    if (across) {
      const k = btns.indexOf(row.children[[...row.children].indexOf(cur) + lr]);
      if (k >= 0) { this.menuSel = k; this.focusMenu(true); this.audio.play('blip'); }
    }
    if (i.menu('down')) { this.menuSel = (this.menuSel + 1) % btns.length; this.focusMenu(true); this.audio.play('blip'); }
    if (i.menu('up')) { this.menuSel = (this.menuSel + btns.length - 1) % btns.length; this.focusMenu(true); this.audio.play('blip'); }
    if (i.menu('ok')) { this.audio.init(); btns[this.menuSel]?.click(); }
    return false;
  }

  // (TITLE-LOAD: TITLE_VIEW's radius and height: the title's framing, 110 m out and 42 m up as before)
  titleCamera(dt) {
    const a = this.time * 0.05 + 2.2, V = TITLE_VIEW;
    this.camRig.override = { pos: new THREE.Vector3(Math.cos(a) * V.radius, V.height, Math.sin(a) * V.radius), look: new THREE.Vector3(0, 4, 0) };
    if (!this._titleInit) { this._titleInit = true; this.camera.position.copy(this.camRig.override.pos); }
    this.camRig.update(dt, this.hero.pos, 0, false, null);
    for (const n of this.npcs) n.update(dt);
  }

  // TITLE-LOAD: where the title's detail levels (trees' detailed models, grass and flowers: world.js updateLod, by ground
  // distance) are measured from: the camera, as before; with TITLE_VIEW.lodPush, a point that many metres further out
  // along the ground from the island's middle — a visible option (off)
  titleLodFocus() {
    const p = this.camera.position, k = TITLE_VIEW.lodPush;
    if (!(k > 0)) return p;
    const r = Math.hypot(p.x, p.z) || 1;
    return (this._tlf ??= new THREE.Vector3()).set(p.x * (1 + k / r), p.y, p.z * (1 + k / r));
  }

  // PAD-1412: R3 is lock-on and the target switch on one button (the owner's choice), one decision a press:
  //   Toggle (Settings' Lock-on: Toggle, the default): nothing locked, a press locks on (the target aimed at, else the
  //     nearest); with nothing to lock it recentres the camera (what R3 did with nothing in focus before). Locked, a
  //     press switches to the next target, or lets go when there is no other; held R3_LETGO s after a switch, it lets go.
  //   Hold: held, locked on; let go, free. A second press within R3_AGAIN s of letting go locks onto the next target
  //     (release and click again to switch). Nothing to lock: it recentres.
  padLock(input, T, aim, hold, dt) {
    const R = (this._r3 ||= { held: -1, fresh: false, since: 9, last: null, was: false });
    R.since += dt;
    const press = input.pressed('r3'), down = input.down('r3');
    if (hold) {
      if (press && !T.lock) {
        if (R.since < R3_AGAIN && R.last?.alive && this.enemies.includes(R.last)) { const s = R.last; T.lock = s; T.losT = 0; T.cycle(1); if (T.lock === s) this.audio.play('lockOn'); }
        else T.toggleLock(aim);
        if (!T.lock) this.camRig.recenter('r3');
      } else if (!down && R.was && T.lock) { R.last = T.lock; R.since = 0; T.release(); }
      R.was = down;
      return;
    }
    if (press) {
      R.held = 0;
      if (!T.lock) { T.toggleLock(aim); R.fresh = true; if (!T.lock) this.camRig.recenter('r3'); }
      else { const was = T.lock; T.cycle(1); R.fresh = false; if (T.lock === was) { T.release(); R.held = -1; } }
    } else if (down && R.held >= 0) {
      R.held += dt;
      if (R.held >= R3_LETGO && T.lock && !R.fresh) { T.release(); R.held = -1; }
    }
    if (!down) R.held = -1;
  }

  updatePlay(dt) {
    this.talkers?.clear(); this.readLook = null;
    const input = this.input, h = this.hero;
    if (this.foundObj.next()) return;   // (an object received during a dialogue or a scene: its box, now play is back)
    if (this._itBack && (this._itBack.t -= dt) <= 0) { this.hud.toast('it23_toast_back', { what: t('it23_what'), n: this._itBack.n }); this._itBack = null; }   // (ITEMS-2312)
    this.dirty = true;
    this.tutorial.update(dt);   // (OPENING-TUT: before the keys below act, so it sees the inventory's and the map's)
    this.heroFace(dt);   // (FACE-1: his face from what is happening: a fight, low health)
    if (input.pressed('pause') || this._pauseWanted) { this.pause(); return; }
    // (the holomap comes with the ball; on a pad, the user 30.11, a tap of LT opens it from the start of the game: input.js)
    // (the user 30.11: the keyboard's H/M open it from the start too, as the pad's LT tap)
    if (input.pressed('map')) { this.setState('map'); this.hud.openHolomap(); return; }
    if (input.pressed('inventory')) { this.setState('inventory'); this.inventory.show(true); this.audio.play('select'); return; }
    if (input.down('wheel') && !h.noBehaviours) {
      // hold Ctrl (a pad: hold LT): behaviour menu, world frozen (not while the story holds the behaviour: Zoé's search, the escorts)
      const i = BEHAVIOURS.indexOf(h.behaviour);
      if (input.pressed('right') || input.pressed('next')) h.setBehaviour(BEHAVIOURS[(i + 1) % 4]);
      if (input.pressed('left') || input.pressed('prev')) h.setBehaviour(BEHAVIOURS[(i + 3) % 4]);
      for (let k = 0; k < 4; k++) if (input.pressed('b' + (k + 1))) h.setBehaviour(BEHAVIOURS[k]);
      this.behMenu.show(true);
      this.behMenu.refresh();
      this.hud.prompt(null);
      return;
    }
    this.behMenu.show(false);
    // weapon selector (hold X / RT): the world slows to a crawl while choosing
    const frameDt = dt;
    const quickShut = this.quick.keys(input);   // (HUD-2412: 5–9 and 0, or the wheel's button and a place's on a pad; a use there shuts the wheel)
    if (input.down('weapons') && !quickShut && h.combat.owned().length > 1) {
      this.hud.weaponSelect(true, h, input);
      dt *= 0.12;
    } else if (this.hud.wselOpen) { const w = this.hud.weaponSelect(false, h, input); if (w) h.combat.equip(w); }
    // WEAPON-SWITCH: the swap key (R; LB on a pad; ⇄ on touch). A tap takes the next weapon he owns in a fixed order
    // (combat.js CYCLE: the ball, the fists, the sword … the tools, round to the ball), on release; held SWAP_HOLD s, it
    // goes straight back to the ball. With the wheel open it steps the wheel's choice instead (hud.weaponSelect).
    if (this.hud.wselOpen) this._swapT = -1;
    else if (input.down('swap')) {
      if (input.pressed('swap')) this._swapT = 0;
      else if (this._swapT >= 0 && (this._swapT += frameDt) >= SWAP_HOLD) { this._swapT = -1; h.combat.toBall(); }
    } else if (this._swapT >= 0) { this._swapT = -1; h.combat.cycle(1); }
    this.hud.swapHeld = this._swapT >= 0 ? Math.min(1, this._swapT / SWAP_HOLD) : 0;
    // focus / lock-on (toggle or hold, per settings) and switching targets
    const T = this.targeting, lockHold = this.settings.lockMode === 'hold';
    const aim = h.combat.lastAim || { x: Math.sin(h.angle), z: Math.cos(h.angle) };
    if (PAD1412 && input.lastDevice === 'pad') this.padLock(input, T, aim, lockHold, frameDt);   // (PAD-1412: R3, below)
    else {
      if (lockHold) { if (input.down('focus') && !T.lock) T.toggleLock(aim); else if (!input.down('focus') && T.lock) T.release(); }
      else if (input.pressed('focus')) T.toggleLock(aim);
      if (input.pressed('tswitch') && T.lock) T.cycle(input.wheelSteps < 0 ? -1 : 1);
      if (input.pressed('recenterPad') && !T.lock) this.camRig.recenter('r3');
    }
    // hit-stop: a few frames of near-stillness on a solid sword hit (input is still read)
    const stopped = this.hitStop > 0;
    if (stopped) { this.hitStop -= dt; dt *= 0.1; }
    this.combatDir.update(dt);
    if (input.pressed('recenter')) this.camRig.recenter('enter');
    if (input.pressed('view')) this.camRig.toggleView();
    this.saveTimer -= dt;
    this.doorCool -= dt;

    h.update(dt, input);
    if (this.state !== 'play') return;
    // (TALKAIR-1712: the press made in the air, once he stands; dropped after a second or if anything else took over)
    const LA = this._landAct; if (LA && (LA.t -= dt) <= 0) this._landAct = null;
    else if (LA && h.onGround) { this._landAct = null; this.tryInteract(LA.via); if (this.state !== 'play') return; }
    // (ACTION-FEEL: a blow that lands in this frame holds the rest of it too, so the struck enemy's reaction starts after
    // the held impact: it jumped 8 cm on the contact frame, stood 3 frames, then went on. The hold's length is unchanged)
    if (!stopped && this.hitStop > 0) { this.hitStop -= dt; dt *= 0.1; }
    for (const n of this.npcs) n.update(dt);
    this.gadgets.updateEnemies(dt);   // (each enemy's update; a meca-penguin may stand in for Twinsen)
    this.ball.update(dt);
    this.weapons.update(dt);
    this.wind.update(dt);
    this.gadgets.update(dt);
    const c = h.combat;
    T.update(dt, c.lastAim || aim, !!(c.throwing || c.holding || c.move));
    this.hud.weapon(h);
    this.bolts.update(dt);
    if (!this.room) this.world.zones.update(h.pos, { enter: (z) => this.onZoneEnter(z) });
    this.checkDoors();
    this.story.update(dt);
    this.heartRegen(dt);   // (HEARTS-243: Gentle only)
    if (this._jumpHintT > 0 && (this._jumpHintT -= dt) <= 0) this.hud.toast('hint_jump', { b: this.hud.kref('b2'), k: this.hud.kref('action') });
    if (this.state !== 'play') return;

    // remember a safe spot to return to after a fall
    this.safeT = (this.safeT || 0) - dt;
    if ((!this.room || this.room.outdoor) && this.safeT <= 0 && h.onGround && !h.sliding && h.pos.y > 0.4) { if (this.stableSpot(h.pos)) { this.safeT = 1; this.lastSafe = LOADROOF_OLD ? { x: h.pos.x, z: h.pos.z } : { x: h.pos.x, z: h.pos.z, y: h.pos.y }; } else this.safeT = 0.25; }

    // outdoor music follows the area: village and harbour, the open island, the project station in the old fortress
    if (!this.room) this.audio.setOutdoorArea(h.pos, POI);
    this.audio.updateSources(this.soundSources(), h.pos);
    this.audio.listen(h.pos, this.camera);   // (ACTION-SOUND: where a placed sound is heard from)
    // adaptive combat music
    const chasing = this.enemies.some((e) => e.alive && e.present && (e.state === 'chase' || e.state === 'windup'));
    this.combat = lerp(this.combat, chasing ? 1 : 0, 1 - Math.exp(-dt * 1.5));
    this.audio.setCombat(this.combat);

    const it = this.findInteractable();
    // (nothing else in reach and an unsearched container by him: the verb, no more — CONTAINERS)
    this.hud.prompt(it ? t(it.label) : h.onGround && this.giverInReach() ? t('p_rummage') : null);
    // (INTERACT-PICK: what the prompt on screen offers, for the tip panel's key line: it names the key only for this)
    this.promptFor = this.hud._prompt ? it : null;
    this.hud.stats(h);
    this.quick.draw();
    // (where he is and the doors he used, for the maps; the region's map drawn a slice further; the minimap when shown.
    //  RENDER-INV: once per displayed frame: a slow frame's catch-up steps each drew another slice of the map)
    if (!this._inner) this.hud.mapTick();
    // (ARM-COST: the body profiles still to make for the people here, in what this frame's own work leaves, as the map)
    if (!this._inner && this._acWarm !== false) { const t0 = performance.now(); this._acWarm = this.warmArms(this.spareMs(2)); this._bgMs = (this._bgMs || 0) + performance.now() - t0; }
    this.camRig.update(dt, h.pos, h.angle, h.speed > 0.5, input);
    this.occluders(dt);
  }

  // Scenery between the camera and Twinsen (VP-10). As in LBA2 nothing on Citadel fades or turns see-through: the
  // houses, the fortress, the project buildings, the spaceport terminal and Nell's lean-to give the camera their
  // shapes (W.occ, src/engine/occlude.js) and each new shot rises over whatever would hide him (camRig.occ, set
  // above; src/engine/camera.js). What is left here is townlife.js's own fade of Nell's roof while he stands under it
  // or the coupler is on the bench (fadeOccluders). It runs wherever the game camera follows him outdoors on Citadel —
  // play, dialogue, the shop, cut-scenes and through a door's fade — and on the first frame of a scene (occSnap, set
  // by exitRoom) it takes its final state at once.
  occluders(dt) {
    if (this.room) return;
    const snap = this.occSnap;
    this.occSnap = false;
    if (snap) this.camera.updateMatrixWorld();
    this.world.fadeOccluders?.(this.camera, this.hero.pos, snap ? 10 : dt);
  }
}

const MAX_STEP = 1 / 30, MAX_SUB = 4, STEP_TOL = 0.1; // (see Game.advance)
// P156: the longest the title waits for its own music still decoding (ms): the bytes are fetched from the page's start, so
// they are normally decoded long before; a slow fetch is not waited on (it plays when it comes)
const TITLE_MUSIC_WAIT = 600;
// TITLE-LOAD: the longest slice of texture-layer reading (drawbatch.js warmLayers) in one task, behind the black or the
// loading screen (ms; a slice ends at the first piece past it)
const LAYER_SLICE_MS = 30;
// ARRIVAL-STEPS: the longest slice of a scene change's batch builds (and texture layers) in one black frame (ms; a slice
// ends after the piece or cell that crosses it). With the frame's own work it keeps a black frame near 1.5 refreshes here
const PREP_SLICE_MS = 12;
// TITLE-LOAD: the title screen's live view. As shipped: the camera 110 m out, 42 m up, the fog's end as in play, detail
// levels from the camera. The other values are visible options for the title only, priced in docs/lba3-performance/
// TITLE-LOAD (each OFF here): `far` a nearer fog end (m), `lodPush` detail levels measured from further out (m),
// `radius` / `height` another framing. (?titlefar=150&titlelod=40&titler=95&titleh=36 for A/B)
const TITLE_VIEW = (() => {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
  const n = (k, d) => (q.has(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : d);
  return { far: n('titlefar', 0), lodPush: n('titlelod', 0), radius: n('titler', 110), height: n('titleh', 42) };
})();
// TITLE-LOAD: the loading screen's work in slices: items handled until SLICE_MS has passed, then a painted frame, so its
// picture and animation keep moving (the last item of a slice may run past it: one texture, one piece). `list` null:
// fn() is called until it returns false. Each slice's ms goes to game.loadTimes.slices[name]
const SLICE_MS = 30, SHADOW_KINDS = 3, GEO_PARTS = 4, FIRST_DRAW_PARTS = 4;
// (PERF-284: Citadel's chamfer pass at startup, longer slices than SLICE_MS: in two of four test boots a paint there
//  waited ~80 ms (cause not identified), so 30 ms slices made the pass take 2.5 s from start to end for under 0.8 s of work)
const FILL_SLICE_MS = 100;
async function sliced(list, fn, name) {
  const S = (window.game?.loadTimes?.slices ?? (sliced.out ??= {})), rec = (S[name] ??= []);
  let i = 0, more = true;
  while (list ? i < list.length : more) {
    const t0 = performance.now();
    while ((list ? i < list.length : more) && performance.now() - t0 < SLICE_MS) { if (list) fn(list[i++]); else more = fn() !== false; }
    rec.push(Math.round(performance.now() - t0));
    if (list ? i < list.length : more) await nextPaint();
  }
}
// ROTATE-STALL: a scene change's reveal waits for readiness (Game.updateTransition) at most this many frames / ms
const REVEAL_MAX = 12, REVEAL_MS = 1500;
const BG_FPS = 8;   // (PERF-BATTERY: frames a second drawn while the window is in the background)
const TEX_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'alphaMap'];
const loadingStep = (text) => { const e = document.querySelector('#loading-step'); if (e && !startupFailed.shown) e.textContent = text; };
// BOOT-FAIL (P73, the user's review of an exported build: "when WebGL context creation failed, the screen stayed on
// 'Building Citadel…'"): any failure along the start — the preloads, new Game() (its renderer first), boot() — replaces
// the progress with a short, accurate message, a Retry and a Copy diagnostics (the technical details stay behind it).
// A renderer failure says the browser could not start 3D graphics, never that the island is still being built. Retry
// reloads the page (without the test flag): nothing half-started survives it — no second loop, input handler or audio.
// Test hook: ?failstart=renderer | game | boot.
const FAIL_AT = new URLSearchParams(location.search).get('failstart');
function startupFailed(e, stage = e?.stage || 'start') {
  console.error('startup failed (' + stage + ')', e);
  if (startupFailed.shown || typeof document === 'undefined') return;
  startupFailed.shown = true;
  const gfx = stage === 'renderer' || /webgl|context/i.test(String(e?.message || ''));
  const L = document.querySelector('#loading');
  if (!L) return;
  L.classList.remove('hidden'); L.style.display = '';
  for (const id of ['#load-bar', '#loading-step']) { const x = L.querySelector(id); if (x) x.style.display = 'none'; }
  let gl = 'unknown';
  try { const c = document.createElement('canvas'), g2 = c.getContext('webgl2'), g1 = !g2 && c.getContext('webgl'); gl = g2 ? 'webgl2 ok' : g1 ? 'webgl1 only' : 'no webgl'; if (CTX512) (g2 || g1)?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { gl = 'no webgl (threw)'; }   // (CTX-512: the check's context released)
  const diag = [`LBA3 startup failure · build ${BUILT}`, `stage: ${stage}`, `error: ${e?.message || e}`, `webgl now: ${gl}`,
    `browser: ${navigator.userAgent}`, `window: ${innerWidth}×${innerHeight} @${devicePixelRatio}`, `time: ${new Date().toISOString()}`,
    '', String(e?.stack || '')].join('\n');
  const say = (k) => window.__bootHe?.[k] ?? t(k);   // (BOOTFAIL-HE: index.html's words; the game's Hebrew may not have come yet)
  const box = document.createElement('div'); if (window.__bootHe) box.dir = 'rtl';
  box.id = 'boot-fail'; box.setAttribute('role', 'alert');
  box.style.cssText = 'position:absolute;left:50%;bottom:12%;transform:translateX(-50%);max-width:min(560px,90vw);padding:18px 22px;background:rgba(6,12,20,0.92);border:1px solid rgba(255,255,255,0.4);border-radius:10px;color:#fff;text-align:center;z-index:20;font-size:16px;line-height:1.45';
  const msg = document.createElement('p'); msg.style.margin = '0 0 14px';
  msg.textContent = say(gfx ? 'boot_fail_gfx' : 'boot_fail');
  const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
  const btn = (key, fn) => { const b = document.createElement('button'); b.textContent = say(key); b.style.cssText = 'padding:8px 18px;font:inherit;font-weight:600;border-radius:8px;border:1px solid rgba(255,255,255,0.6);background:#1f3b57;color:#fff;cursor:pointer'; b.addEventListener('click', fn); row.appendChild(b); return b; };
  btn('boot_retry', () => { const u = new URL(location.href); u.searchParams.delete('failstart'); location.replace(u.toString()); }).dataset.act = 'boot-retry';
  // the details always shown in a box to select (FULL-TEST 20.11: the clipboard's promise can hang without an answer, and
  // the click then showed nothing); copied as well where the browser allows it
  const copy = btn('boot_copy', async () => {
    let ta = box.querySelector('textarea');
    if (!ta) { ta = document.createElement('textarea'); ta.value = diag; ta.readOnly = true; ta.style.cssText = 'display:block;width:100%;height:120px;margin-top:10px;font:12px monospace'; box.appendChild(ta); }
    ta.select();
    try { await navigator.clipboard.writeText(diag); copy.textContent = say('boot_copied'); } catch { /* the box is there to select */ }
  });
  copy.dataset.act = 'boot-copy';
  box.append(msg, row);
  L.appendChild(box);
  startupFailed.diag = diag;
}
// (LOADLIMIT-2312: what the start waited for came after all: the box goes, the picture is as it was)
startupFailed.undo = () => {
  startupFailed.shown = false;
  document.querySelector('#boot-fail')?.remove();
  for (const id of ['#load-bar', '#loading-step']) { const x = document.querySelector(id); if (x) x.style.display = ''; }
};
// CTX-512: a start whose renderer gets no WebGL context (a page reloaded just after a lost context, before the browser
// gives contexts again) waits for one, CTX_BOOT_WAIT ms at most, then fails as before. Nothing of a Game is left by a
// renderer that failed (the constructor reads the settings, then makes the renderer first); a profile with no stored
// settings gets none stored by the failed try (its first New Game still sees the Quick Setup). ?failstart=renderer: at once
async function newGame() {
  const t0 = performance.now(), set0 = (() => { try { return localStorage.getItem(SET_KEY); } catch { return ''; } })();
  for (;;) {
    try { return new Game(); } catch (e) {
      if (e?.stage !== 'renderer' || FAIL_AT === 'renderer') throw e;
      if (set0 === null) { try { localStorage.removeItem(SET_KEY); } catch { /* */ } }
      const left = CTX_BOOT_WAIT - (performance.now() - t0);
      console.warn('CTX-512: no WebGL context at the start; waiting for one');
      if (left <= 0 || !(await waitForGL(left))) throw e;
    }
  }
}
// the loading screen's bar (#27): real steps, and across the long synchronous builds an estimated pace (this
// computer's previous start) animated on the compositor, so it keeps moving while the main thread builds
const LOADT_KEY = 'lba3.loadTimes';
const loadEst = (() => { try { return JSON.parse(localStorage.getItem(LOADT_KEY)) || {}; } catch { return {}; } })();
const loadBar = (to, ms = 300) => {
  const f = document.querySelector('#load-fill'); if (!f) return;
  f.style.transition = `transform ${ms}ms ${ms > 600 ? 'cubic-bezier(.25,.6,.45,1)' : 'ease-out'}`;
  f.style.transform = `scaleX(${to})`;
};
// LAZY-REGIONS: reference times (ms, the development container, quiet) of the startup's steps — Citadel's build
// steps (world.js buildWorldSteps), the town's dressing, the story and cast — for the bar's pace on this computer
const BUILD_REF = { world: [120, 520, 140, 30, 260, 70, 5, 5, 5, 5, 3, 3, 1, 1, 2, 2, 30, 70, 380, 2, 15], town: 450, story: 220 };
BUILD_REF.total = BUILD_REF.world.reduce((a, b) => a + b, 0) + BUILD_REF.town + BUILD_REF.story;
// the startup bar from `a` to `b`: each step moves it by its share, animated over the step's estimated time at the
// pace measured so far (the last start's pace before any step is measured), so it moves while a step blocks
class BootBar {
  constructor(a, b, total) { this.a = a; this.b = b; this.total = total; this.done = 0; this.ref = 0; this.real = 0; }
  pace() { return this.ref >= 1000 ? Math.min(30, Math.max(0.2, this.real / this.ref)) : (loadEst.pace || 1); }
  async step(label, ref) {
    (BootBar.timeline ||= []).push([Math.round(performance.now()), label]);   // (when each step began: loadTimes.timeline)
    loadingStep(label);
    this.done += ref;
    loadBar(this.a + (this.b - this.a) * Math.min(1, this.done / this.total), Math.max(150, ref * this.pace()));
    await nextPaint();
  }
  measured(ref, ms) { this.ref += ref; this.real += ms; }
}
// LAZY-REGIONS: the loading card of a scene change into an area not built yet (or of a load): the loading screen
// itself over the black fade, its bar moving per area at its estimated pace (shown after a short delay, so a quick
// build is only black)
const inText = (id) => placeName(id).replace(/^The /, 'the ');   // (a place's name inside a sentence)
const arriveText = (id) => (REGION_KEY[id] || /^isle_/.test(id) ? `Arriving at ${inText(id)}…` : `Entering ${inText(id)}…`);
class ArriveCard {
  constructor(text, now = false, whole = false) {
    this.el = document.querySelector('#loading'); this.text = text;
    ArriveCard.quiet?.(); ArriveCard.quiet = this.quiet = sayFrom((s) => loadingStep(this.slow = t('load_slow', { n: s })));   // (LOADLIMIT-2312: a long one says that it is still loading, with the seconds)
    const f = document.querySelector('#load-fill'); if (f) { f.style.transition = 'none'; f.style.transform = 'scaleX(0.03)'; void f.getBoundingClientRect(); }   // (the bar starts from the left, not from the last load's end)
    loadingStep(text);
    this.el?.classList.add('art', 'arrive'); this.el?.classList.toggle('now', now); this.el?.classList.toggle('whole', whole); this.el?.classList.toggle('up', whole && !this.el.classList.contains('hidden') && !this.el.classList.contains('leave')); this.el?.classList.remove('leave'); if (this.el) this.el.style.opacity = ''; clearTimeout(ArriveCard.gone); this.el?.classList.remove('hidden');
  }
  step(i, n, est) { loadingStep(this.slow || this.text); loadBar(0.05 + 0.85 * ((i + 1) / n), Math.max(150, est)); }
  fail(msg) { this.quiet(); loadingStep(msg); }
  hide() { this.quiet(); this.el?.classList.add('hidden'); this.el?.classList.remove('arrive', 'now', 'whole', 'up', 'leave'); }
  // (a load's: clears over the first moments of play, from as far as it had come in; another card meanwhile takes over)
  clear() {
    this.quiet();
    const L = this.el; if (!L) return;
    const o = +getComputedStyle(L).opacity; clearTimeout(ArriveCard.gone);
    if (o < 0.03) { this.hide(); return; }   // (a quick load: it never showed)
    L.style.transition = 'none'; L.style.opacity = o; L.classList.add('leave'); void L.offsetWidth; L.style.transition = ''; L.style.opacity = '';
    ArriveCard.gone = setTimeout(() => this.hide(), 270);
  }
}
// MEA Studio's logo plays first (2.6 s) while the assets download; the automated tests skip it
const SPLASH_MS = (navigator.webdriver && !/[?&]splash/.test(location.search)) || /[?&]nosplash/.test(location.search) ? 0 : 2600;
// (SPLASH-613: the logo's time counts from the page's start, not from this code's arrival — on a slow connection the
//  page's own script has shown the picture and the bar while the code downloaded; `?splash613=old`: 2.6 s from here)
const SPLASH613 = !/[?&]splash613=old\b/.test(location.search);
window.__mainUp = true;
const splashDone = new Promise((r) => setTimeout(() => { document.querySelector('#loading')?.classList.add('art'); r(); }, SPLASH613 && SPLASH_MS ? Math.max(0, SPLASH_MS - performance.now()) : SPLASH_MS));
// the logo's sound (the user: "the opening screen has no sound effects"), synthesized and timed to the CSS: a
// rising pluck per letter stroke (0, .3, .6 s), a drop per drip (.9, 1.25, 1.5 s), a soft chord as STUDIO opens
// (1.3 s) under the shine's sweep (1.2 s). The desktop build may play sound without a click; a browser may not
const meaSting = () => {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  let ctx; try { ctx = new AC(); } catch { return; }
  const s = store.get(SET_KEY) || {}, out = ctx.createGain();
  out.gain.value = 0.8 * (s.sfx ?? 0.8); out.connect(ctx.destination);
  const t0 = ctx.currentTime + 0.05;
  const tone = (type, f, at, att, len, peak, f2) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0 + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + at + len * 0.6);
    g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(peak, t0 + at + att); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
    o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + len + 0.05);
  };
  [523.25, 659.25, 783.99].forEach((f, i) => { tone('triangle', f, i * 0.3, 0.01, 0.7, 0.22); tone('sine', f * 2, i * 0.3, 0.01, 0.4, 0.06); });
  [0.9, 1.25, 1.5].forEach((at, i) => tone('sine', 1400 - i * 180, at, 0.005, 0.22, 0.14, 420 - i * 40));
  [261.63, 329.63, 392, 493.88].forEach((f) => { tone('sine', f, 1.3, 0.45, 2.2, 0.07); tone('triangle', f * 2, 1.3, 0.6, 1.8, 0.015); });
  const n = ctx.createBufferSource(), buf = ctx.createBuffer(1, ctx.sampleRate * 1.4, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const bp = ctx.createBiquadFilter(), ng = ctx.createGain();
  bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(1500, t0 + 1.2); bp.frequency.exponentialRampToValueAtTime(7000, t0 + 2.4);
  ng.gain.setValueAtTime(0.0001, t0 + 1.2); ng.gain.exponentialRampToValueAtTime(0.05, t0 + 1.7); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6);
  n.buffer = buf; n.connect(bp).connect(ng).connect(out); n.start(t0 + 1.2); n.stop(t0 + 2.6);
  // then a small loading tune (the user: "the opening screen isn't accompanied by a little music"): a slow
  // C – Am – F – G pad with a soft plucked arpeggio over it. All of it is scheduled at once (60 s), because the
  // island's build blocks the main thread; the title's own music takes over (loadMusicEnd) and this fades out
  const bed = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 1800; bed.gain.value = 0.0001; bed.connect(lp).connect(out);
  bed.gain.setValueAtTime(0.0001, t0 + 2.2); bed.gain.exponentialRampToValueAtTime(1, t0 + 4.5);
  const chords = [[261.63, 329.63, 392, 493.88], [220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 392]];
  const note = (type, f, at, att, len, peak) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + att); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(bed); o.start(at); o.stop(at + len + 0.05);
  };
  for (let bar = 0, at = t0 + 2.4; at < t0 + 62; bar++, at += 3.2) {
    const c = chords[bar % 4];
    c.forEach((f) => note('sine', f / 2, at, 1.2, 4.2, 0.045));
    [0, 1, 2, 3, 2, 1].forEach((k, j) => note('triangle', c[k] * 2, at + j * 0.53, 0.01, 1.1, 0.03));
  }
  let ended = false;
  const end = (handOver) => {
    if (ended) return; ended = true;
    const now = ctx.currentTime;
    bed.gain.cancelScheduledValues(now); bed.gain.setValueAtTime(Math.max(0.0001, bed.gain.value), now); bed.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    setTimeout(() => ctx.close().catch(() => {}), 2000);
    return handOver && ctx.state === 'running'; // (true: this window may play sound without a click)
  };
  window.loadMusicEnd = end;
  setTimeout(() => end(false), 64000);
};
// P156: the title's music asked for before anything else the page fetches (engine/music.js prefetchTitleMusic)
prefetchTitleMusic();
if (SPLASH_MS) meaSting();
// (SPLASH-613: the page's own bar already moving while the code downloaded keeps its place: never back to 0.08; its
//  "Downloading the game… N s" gives way to the game's own steps)
{ const f = document.querySelector('#load-fill'), was = SPLASH613 && f?.style.transform ? parseFloat(/scaleX\(([\d.]+)/.exec(f.style.transform)?.[1]) || 0 : 0;
  if (was) { loadingStep('Loading…'); loadBar(Math.max(0.08, Math.min(0.24, was + 0.02)), 400); } else loadBar(0.08); }
// resolves after the browser has painted (so a loading message shows before a long synchronous step)
const nextPaint = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

// Load the pre-sculpted geometry (tools/bake.mjs) before building the world; anything
// missing or changed since the bake is sculpted at load as before.
const noBake = new URLSearchParams(location.search).has('nobake');
// VOICE-2: the developer-only voice audition view (?voicelab; src/engine/voicelab.js), loaded only with the flag
if (/[?&]voicelab\b/.test(location.search)) import('./engine/voicelab.js').then((m) => m.openVoiceLab()).catch((e) => console.warn('voicelab', e));
// (BAKE-URL, 19.11: the artifact serves the baked geometry as assets/bake.wasm — artifacts serve web media types only —
//  and its page is index.html as it is, without artifact-page.py's LBA_BAKE_URL: bake.bin was a 404 there and every
//  artifact start sculpted from scratch; now the second name is tried)
// ROOMS-140 placed (the cloud's task 3, 8.12): ORDER-140's Blender pieces for the island homes' planner, the monastery hall's altar, the
// House of Balances and the named rooms' empty corners stood in no room; their hooks are set before any room is built.
// `?rooms140=old`: the code-built pieces, the corners empty. A failed load leaves the old rooms.
const ROOMS140 = !/[?&]rooms140=old\b/.test(location.search);
const EXIT613 = !/[?&]exit613=old\b/.test(location.search);
const EDGES613 = !/[?&]edges613=old\b/.test(location.search);   // (EDGES-613: an integrated GPU's edges in the output pass, not MSAA)
const COPY613 = !/[?&]copy613=old\b/.test(location.search);   // (the results' Copy where the clipboard API is denied: itch's frame)
// LOAD-613 (the user on a phone hotspot, 9.12): the loading pictures after the first (index.html held them back, their
// slides showing the first picture) are asked for once the start's own downloads are in; each takes its slide when it
// has loaded and is faded out (never mid-show), so a slide never goes blank or pops. `?load613=old`: all five asked
// for with the page, as before.
const LOAD613DL = typeof location === 'undefined' || !/[?&]load613=old\b/.test(location.search);
const slides613 = () => {
  if (!LOAD613DL || window.__globe2412) return;   // (TITLE-2412: the star map shows none of them)
  for (const s of document.querySelectorAll('#load-art .sl[data-bg613]')) {
    const bg = s.getAttribute('data-bg613'), url = /url\(["']?([^"')]+)["']?\)/.exec(bg)?.[1];
    s.removeAttribute('data-bg613');
    if (!url) continue;
    const swap = () => { if (+getComputedStyle(s).opacity > 0.05 && !document.querySelector('#loading.hidden')) setTimeout(swap, 250); else s.style.backgroundImage = bg; };
    const im = new Image(); im.onload = swap; im.src = url;
  }
};
// LOAD-613: the itch build ships the geometry bake also reordered to download smaller (engine/bakepack.js) and names it
// in window.LBA_BAKE_PACK; it is tried first, bake.bin after it if it fails. `?load613=old`: bake.bin only, as before.
const BAKE_PACK = LOAD613DL && typeof window !== 'undefined' ? window.LBA_BAKE_PACK || null : null;
// LOADLIMIT-2312 (row 462): each part of the start waits while something is coming. The bake that does not come is stopped
// (the shapes are sculpted here, as without it); ROOMS-140's pieces: the old rooms; the models: characters.js; the layouts
// later, to whoever goes there (regions.js); the models' list and Twinsen's own: until they come, the seconds shown and, with
// nothing coming, a box with Retry
const bakeStop = new AbortController(), bakeSig = bakeStop.signal;
const inTime = (p, stop = null) => (LOADLIMIT ? untilQuiet(p).then((how) => { if (how === 'late') { console.warn('the start went on without a file that did not come'); stop?.abort(); } }) : p);
const stopWatch = watchStart({ say: (s) => loadingStep(t(window.desktop || location.protocol === 'file:' ? 'load_slow' : 'boot_slow', { n: s })),   /* (the desktop app downloads nothing) */ ask: (files) => startupFailed(new Error('no answer: ' + files.join(', ')), 'download'), back: () => startupFailed.undo() });
Promise.all([noBake ? Promise.resolve(false) : inTime((BAKE_PACK ? loadBake(BAKE_PACK, bakeSig).catch(() => false) : Promise.resolve(false)).then((ok) => ok || loadBake(window.LBA_BAKE_URL || 'assets/bake.bin', bakeSig)).catch(() => false).then((ok) => ok || loadBake('assets/bake.wasm', bakeSig).catch(() => false)), bakeStop), preloadCharacters(), inTime(preloadLba1Rooms()), inTime(preloadIslands()), ROOMS140 ? inTime(import('./game/rooms140.js').then((m) => m.useRooms140()).catch(() => null)) : null]).finally(stopWatch).then(() => { loadBar(0.22); slides613(); return splashDone; }).then(async () => { if (SPLASH_MS) await new Promise((r) => setTimeout(r, 1200)); loadingStep('Building Citadel…'); loadBar(0.25); await nextPaint(); if (FAIL_AT === 'game') throw Object.assign(new Error('forced by ?failstart=game'), { stage: 'game' }); window.game = CTX512 ? await newGame() : new Game(); arm613(() => window.game, (text) => { const G = window.game; document.getElementById('bench-out').value = text; G.showScreen('benchres'); G.setState('pause'); }); }).catch((e) => startupFailed(e, e?.stage || 'game'));

// the mouse pointer (the user: "a mouse appears in the game and doesn't go away"): hidden while playing with the
// keys or a pad, or after it rests 2.5 s; any mouse move brings it straight back (menus, aiming the ball)
// (CURSOR-613: engine/cursor613.js does this and draws the game's own pointer; this one only under ?cursor613=old)
if (!CURSOR613) {
  let idle = 0;
  const hide = () => document.body.classList.add('no-cursor');
  const show = () => { document.body.classList.remove('no-cursor'); clearTimeout(idle); idle = setTimeout(hide, 2500); };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) show(); }, { passive: true });
  addEventListener('keydown', hide, true);
  addEventListener('gamepadconnected', hide);
  idle = setTimeout(hide, 2500);
}
