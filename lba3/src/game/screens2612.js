// SCREENS-2612 (rows 561 to 563; the owner, 25 and 26.12). Each its own switch, all on by default.
//  behmenu: "take away the behaviour choice screen": holding Ctrl, or LT on a pad, opens nothing now. The four behaviours
//           stay on 1 to 4 (F1 to F4), the cycle key and the d-pad; LT is the holomap alone. ?behmenu=old
//  roommap: "I am inside a building and it draws trees": a round thing in a room (a jar, a column, a lamp) is a piece of
//           furniture on the map, not the crown of a tree. ?roommap=old
//  (No imports: input.js and mapdraw.js read it.)
const on = (k) => typeof location === 'undefined' || !new RegExp('[?&]' + k + '=old\\b').test(location.search);
export const NO_BEHMENU = on('behmenu'), ROOMMAP = on('roommap');
