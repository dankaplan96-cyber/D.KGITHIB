// NETTWO-2412 (row 528; GAMECRITIC-2312.md Y1, Y2, Y3; the owner 24.12: "two stations"): chapter 14 asked for the same
// thing five times (arrive, hear why, set the relay, the friend takes the handle), three of them puzzles already done.
// Now two are Twinsen's: the bore with its fight, and the dome. Mira, Oku and Zoé light their own and say so by radio as
// he travels: Mira after Arthur's count (Citadel), Oku and Zoé at Hesk's next landings, or face to face if he goes to
// them first. Irsa's isolator comes over on Baldino's ship (his line for that was there already). Each of the three
// stations is left as the old way left it (gauges on two, dials on the channel, the friend at the handle), so the later
// chapters find what they look for.
//   A save that heard Baldino's plan before this (c10_started without nw_two) goes on with its five stations.
//   ?nettwo=old: five stations.
import './text/nettwo2412.js';
export const NETTWO = typeof location === 'undefined' || !/[?&]nettwo=old\b/.test(location.search);
export const BY_RADIO = ['valves', 'mill', 'light'];   // (in the order they call)
