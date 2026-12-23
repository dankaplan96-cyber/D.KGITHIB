/* The sample keeps its own drawer: it never reads or writes the real game's saves. */
(() => { try { const P = Storage.prototype; for (const f of ['getItem', 'setItem', 'removeItem']) { const o = P[f]; P[f] = function (k, ...r) { return o.call(this, 'demo3d:' + k, ...r); }; } } catch (e) {} })();
