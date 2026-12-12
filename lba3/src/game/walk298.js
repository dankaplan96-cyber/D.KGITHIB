// WALK-298 (a tester, Citadel's park path by the benches: "when the elephant bumped into another one, it started shaking
// fast. Maybe the pathfinder shall react slowly, so that more natural movement results"). How a walking resident
// (walkers.js walkTick) reacts to the others round it:
//   - its steering round the other residents (the sidestep and the room it keeps) is low-passed over TAU s, so it eases
//     round them instead of answering every frame's change; its path's own direction, and its way round the hero and the
//     story's people (BENCHES-1), are not slowed. The rule that takes out the part of its way that goes into another
//     resident comes in over a band of BAND m (it was on or off at one line: walking along someone's rim, the way it
//     wanted jumped frame to frame), and the way it heads is eased over TAU_V s. The bodies are
//     kept apart at their girths exactly, every frame, as before (moveClear: SOLID-NPC). It turns no faster than
//     MAX_TURN rad/s (it swung round at up to 20 rad/s when the way it wanted jumped);
//   - where the hard rule leaves nothing of the way it wants to go (its stop is right by someone — the bench it walks to is
//     taken, the sitter in front of it), it does not turn to the direction of what is left over (the noise of a vector
//     cancelled to nothing: the heading flipped ~10 times a second, the shaking); it keeps its heading, and at its stop it
//     stands where it is (the stop is taken) after HOLD s — within STOP_R m of its slot, or TAKEN_R m when the slot itself
//     is inside their berth; on the way it slides round the body on its side;
//   - the side it steps to round another resident is kept while it passes (walking ones too), and with no reason to prefer
//     one (the same room both ways) it is the side away from them;
//   - the walk/idle clip changes with a margin (walk above WALK_ON m/s, idle below WALK_OFF), not at one threshold;
//   - it is never put down on a slot, or stepped onto one, inside somebody's body.
// `?walk298=old`: everything as before.
const Q = typeof location !== 'undefined' ? location.search : '';
export const W298 = { on: !/[?&]walk298=old\b/.test(Q), TAU: 0.3, TAU_V: 0.15, BAND: 0.2, HOLD: 0.6, COLLAPSE: 0.3, WALK_ON: 0.16, WALK_OFF: 0.08, STOP_R: 1.4, TAKEN_R: 2.6, MAX_TURN: 4.5, STAND_TURN: 3.2 };
if (typeof window !== 'undefined') window.__walk298 = W298;
