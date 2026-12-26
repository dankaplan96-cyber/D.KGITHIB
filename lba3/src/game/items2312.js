// ITEMS-2312 (the owner, 23.12: "I don't want needless items"; his yes to the list the same evening): every tool in the
// bag has a use only it has. ?items=old: all of them as before.
//   gone     the laser pistol (one more gun: the Blowtron stays) and the heat flask (two or three places). What was paid
//            for them comes back once, when a save that holds them is loaded.
//   joined   Arthur's pocket set and Ilka's singing fork: the set as it was in chapters 2 and 3; from the day Ilka gives
//            the fork it sits on the fork's handle. The fork listens as the set did, and its ring throws the drones off.
//   joined   Bram's pump lance and chapter 19's Cold Flask: Zoé screws Mira's flask onto the lance. One tank: up close the
//            jet turns an ember-born to glass and cools pipes and vents, farther off it reaches as the lance always did.
//            Twinsen without Bram's lance gets one from the water office's shelf.
//   the monks' frozen chest (the heat flask's) melts to the wind spell blown across the brazier beside it.
export const ITEMS = typeof location === 'undefined' || !/[?&]items=old\b/.test(location.search);
export const LASER_BACK = 30, CELL_BACK = 5, SLEEVE_BACK = 20, TANK = 8;   // (kashes: arsenal.js PRICE, wave5.js TUNE.flask)

// the set and the fork are one tool
export const forkHears = (a) => ITEMS && !!a?.fork;
export const hears = (a) => !!a?.pocketset || forkHears(a);
// the lance with Mira's flask on it
export const coldLance = (a) => ITEMS && !!a?.coldflask;
// an item's name and line where a joined tool has its own
export const itemText = (id, a) => (id === 'lance' && coldLance(a) ? 'coldlance' : id === 'fork' && a?.pocketset && forkHears(a) ? 'forkset' : id);

// a loaded save put right: the kashes given back (0: nothing to settle). h: the hero, f: the save's flags
export function settle(h, f = {}) {
  const a = h.arms;
  if (!ITEMS || !a) return 0;
  let back = 0;
  if (a.laser) back += LASER_BACK + Math.floor((a.charge || 0) / 5) * CELL_BACK;
  if (a.heatflask && f.w5n_flask) back += SLEEVE_BACK;
  a.laser = false; a.charge = 0; a.heatflask = false; a.heat = 0;
  if (a.coldflask && !a.lance) { a.lance = true; a.water = TANK; }
  const swap = (w) => (w === 'laser' || w === 'heatflask' ? 'ball' : w === 'coldflask' ? 'lance' : w === 'pocketset' && a.fork ? 'fork' : w);
  h.weapon = swap(h.weapon); h.prevWeapon = swap(h.prevWeapon);
  h.coins = (h.coins || 0) + back;
  return back;
}
