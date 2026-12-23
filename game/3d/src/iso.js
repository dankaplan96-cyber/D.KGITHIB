/* The 3D edition keeps its own drawer. On the first run it may start from a save of the 2D game,
   but it only ever reads that one: everything it writes goes under its own name. */
(() => { try {
  const P = Storage.prototype, get = P.getItem, set = P.setItem, GONE = '\u0001gone';
  P.getItem = function (k) { const v = get.call(this, 'b3d:' + k); return v === GONE ? null : v === null ? get.call(this, k) : v; };
  P.setItem = function (k, v) { return set.call(this, 'b3d:' + k, v); };
  P.removeItem = function (k) { return set.call(this, 'b3d:' + k, GONE); };
} catch (e) {} })();
