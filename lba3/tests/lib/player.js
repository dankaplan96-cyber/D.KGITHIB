// Player-input harness for the regression playthrough (loaded into the page by tests/lib/boot.mjs).
//
// Everything here drives the game the way a player does: it holds and taps keys in the game's input set (the same
// set the keydown/keyup listeners fill: G.input.keys / G.input.taps) and lets simulated time pass with game.step.
// It never teleports the hero, sets story flags or gives items. Navigation plans a path with A* over the game's
// own collision rules (each step is checked with physics.move from the hero's height, exactly as the hero moves)
// and then steers with the default Classic (tank) controls: Left/Right turn, Up walks. If the hero gets stuck
// the route is planned again from where he stands.
(() => {
  const G = window.game, I = G.input, PH = G.physics;
  const P = (window.P = { trace: [] });
  const DT = 1 / 30;
  const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const hero = () => G.hero;
  const keys = I.keys;
  P.note = (s) => { P.trace.push(`[${G.time.toFixed(1)}] ${s}`); if (P.trace.length > 4000) P.trace.shift(); };

  // ---- raw input
  P.release = () => { keys.clear(); };
  P.tap = (code, after = 1 / 30) => { keys.add(code); I.taps.add(code); G.step(1 / 60); keys.delete(code); G.step(after); };
  P.holdFor = (codes, s) => { for (const c of codes) keys.add(c); G.step(s); for (const c of codes) keys.delete(c); };
  P.wait = (s) => { G.step(s); };
  // CLOSEUP-613 (src/game/closeup613.js): an open close-up driven by the game's keys, as a player would: → until part i is
  // picked, then the action key n times. Returns whether it is still open, its caption ([speaker, key, vars]) and the
  // captions shown after each press as the screen draws them (texts: "Gilbert: Less. Still weeping.")
  // P.cuClose(): Esc. (A solve that closes it hands over to play: the caller settles the lines said after it.)
  P.cu = (i, n = 1) => {
    const C = () => G.closeup613;
    if (!C()) return { open: false, cap: null, caption: null, texts: [] };
    if (i == null) i = C().opened;   // (default: the part whose prompt opened it)
    P.release(); G.step(1 / 60);   // (a frame with nothing held: the E that opened it, if it was the frame before, isn't a press here)
    for (let k = 0; k < 8 && C() && C().sel !== i; k++) P.tap('ArrowRight', 0.05);
    const texts = [];
    for (let k = 0; k < n && C(); k++) { P.tap('KeyE', 0.1); if (C()?.caption) texts.push(C().capText); }
    return { open: !!C(), cap: C()?.caption?.[1] ?? null, caption: C()?.caption ?? null, texts };
  };
  P.cuClose = () => { if (G.closeup613) P.tap('Escape', 0.1); return !G.closeup613; };

  // until play resumes: advance dialogue with E (Classic: W/E talk and advance), let cut-scenes and fades run
  // (speakers: who said the lines it advanced — an NPC's id, 'hero', or '?' for a voice with no one behind it, the radio
  // or a narrator; P.talk uses it to tell a conversation with its person from a remark that opened on the way)
  const speakerId = () => { const s = G.speaker; return !s ? '?' : s === G.hero ? 'hero' : s.def?.id ?? '?'; };
  P.settle = (maxT = 120) => {
    P.release();
    let t = 0, lines = 0;
    const speakers = new Set();
    while (t < maxT) {
      if (G.state === 'play' && !G.trans) { G.step(0.1); if (G.state === 'play' && !G.trans) break; }
      if (G.state === 'dialog') { speakers.add(speakerId()); P.fits(); P.tap('KeyE', 0.12); lines++; t += 0.15; continue; }
      // (a menu — a shop, the keypad, Hesk's destinations, a choice — waits for a pick: the caller makes it; stepping
      //  on idled 120 s of game time there on every flight, PLAYTHROUGH-11.9)
      // (CLOSEUP-613: a device's close-up waits for the caller too: P.cu below)
      if (G.state === 'pause' || G.state === 'gameover' || G.state === 'ending' || G.state === 'title' || G.state === 'shop' || G.state === 'closeup') break;
      G.step(0.1); t += 0.1;
    }
    return { state: G.state, lines, speakers: [...speakers] };
  };

  // does each text box shown fit? (watches only: a line or objective cut off or spilling out of its box, for the report)
  window.__overflow = window.__overflow || [];
  const ovSeen = new Set();
  P.fits = () => {
    for (const sel of ['#dialog .text', '#objective', '#prompt']) {
      const el = document.querySelector(sel); if (!el || !el.offsetParent || !el.textContent.trim()) continue;
      const box = sel === '#dialog .text' ? el.parentElement : el, r = box.getBoundingClientRect();
      const out = el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1;
      if (!out) continue;
      const k = sel + el.textContent.slice(0, 60); if (ovSeen.has(k)) continue; ovSeen.add(k);
      window.__overflow.push(`${sel} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight} box ${r.left|0},${r.top|0}-${r.right|0},${r.bottom|0}: ${el.textContent.slice(0, 90)}`);
    }
  };

  // ---- navigation
  const probe = { pos: new (G.hero.pos.constructor)(), radius: 0.45, onGround: true, vy: 0 };
  // can the hero step from (x, y, z) to (nx, nz)? → the new height, or null
  // (in sub-steps of ~0.1 m, as the hero moves frame by frame: a bump steeper than walkable inside a longer step
  // would otherwise pass here and stop him there)
  // gentle: while a plan is made with it, sand or rock that rises more steeply than this (rise / run) is not walked up,
  // though the hero could (physics.js MAX_SLOPE, 1.1). Steps and stairs (bricks) are not slopes. (P.plan's option)
  let gentle = 0;
  const stepTo = (x, y, z, nx, nz) => {
    probe.radius = hero().radius; probe.pos.set(x, y, z); probe.onGround = true;
    const n = Math.max(1, Math.ceil(Math.hypot(nx - x, nz - z) / 0.1)), sub = Math.hypot(nx - x, nz - z) / n;
    for (let i = 1; i <= n; i++) {
      const px = x + (nx - x) * i / n, pz = z + (nz - z) * i / n, yb = probe.pos.y;
      PH.move(probe, px - probe.pos.x, pz - probe.pos.z);
      if (Math.hypot(probe.pos.x - px, probe.pos.z - pz) > 0.04) return null;
      const gi = PH.groundInfo(px, pz, yb); probe.pos.y = gi.h;
      if (gentle && !gi.brick && gi.h - yb > gentle * sub) return null;
    }
    const ny = PH.groundAt(nx, nz, probe.pos.y);
    if (ny < y - (P.dropOK ? 7 : 2.2)) return null;   // a drop that would hurt (allowed, up to a few metres, when nothing else leads out)
    if (PH.steepAt(nx, nz, ny)) return null;       // he'd slide
    return ny;
  };
  P._stepTo = (...a) => stepTo(...a);   // (debugging the planner)
  // is a spot next to a slope he'd slide on, or a wall? (paths keep a margin from both)
  const edgy = (x, y, z, m = 0.4) => {
    for (const [ox, oz] of [[m, 0], [-m, 0], [0, m], [0, -m]]) {
      const gy = PH.groundAt(x + ox, z + oz, y);
      if (PH.steepAt(x + ox, z + oz, gy) || gy < y - 0.8 || PH.blockedAt(x + ox, z + oz, y, 0.05)) return true;
    }
    return false;
  };
  // straight walk possible? (for smoothing the A* path)
  const lineOK = (a, b, avoid = []) => {
    const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 0.3));
    const inside = (x, z) => avoid.find((t) => Math.hypot(x - t.x, z - t.z) < t.r);
    const startIn = inside(a.x, a.z);
    let x = a.x, y = a.y, z = a.z;
    for (let i = 1; i <= n; i++) {
      const nx = a.x + (b.x - a.x) * i / n, nz = a.z + (b.z - a.z) * i / n;
      const ny = stepTo(x, y, z, nx, nz);
      if (ny == null || Math.abs(ny - y) > 0.6) return false;
      if (edgy(nx, ny, nz, 0.3) && !edgy(a.x, a.y, a.z, 0.3)) return false;
      const tin = avoid.length && inside(nx, nz); if (tin && tin !== startIn) return false;   // the smoothed line keeps out of door triggers too
      x = nx; y = ny; z = nz;
    }
    return Math.abs(y - b.y) < 0.7;
  };
  // door and exit triggers on the way (not the one we're going to) are walked around, not through
  const triggers = (tx, tz) => {
    const out = [];
    if (G.room) for (const e of G.room.exits) out.push(e);
    if (!G.room || G.room.outdoor) for (const d of G.story.doors()) if ((d.region || undefined) === G.room?.id) out.push(d);
    return out.filter((d) => Math.hypot(d.x - tx, d.z - tz) > 1.2).map((d) => ({ x: d.x, z: d.z, r: d.r + 0.35 }));
  };
  // the people he can't walk through (SOLID-NPC: Hero.contacts, his radius + theirs), as circles to keep out of;
  // not the one he is walking to
  const bodies = (tx, tz, pad = 0) => {
    const h = hero(), out = [];
    for (const n of G.npcs || []) {
      if (!n.present || n.controlled || n.away || !n.rig?.root.visible || Math.abs(n.pos.y - h.pos.y) > 1.2) continue;
      if (Math.hypot(n.pos.x - tx, n.pos.z - tz) < 0.3) continue;
      out.push({ x: n.pos.x, z: n.pos.z, r: h.radius + (n.bodyR ?? n.radius) + 0.05 + pad });
    }
    return out;
  };
  P.plan = (tx, tz, opts = {}) => {
    gentle = opts.gentle || 0;
    try { return search(tx, tz, opts); } finally { gentle = 0; }
  };
  const search = (tx, tz, { cell = 0.4, maxNodes = 60000, tol = 0.5, raw = false, people = false, pad = 0 } = {}) => {
    const h = hero(), sx = h.pos.x, sz = h.pos.z;
    const avoid = triggers(tx, tz);   // door/exit triggers: kept out of, except to walk out of one he stands in
    if (people) avoid.push(...bodies(tx, tz, pad));   // (after he got stuck: round the people, I-19/I-21; pad: a wider berth, I-16)
    const key = (ix, iz, y) => ix + ',' + iz + ',' + Math.round(y * 2);
    // binary heap of [f, key]
    const heap = [];
    const push = (it) => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const best = new Map(), from = new Map(), node = new Map(), closed = new Set(), edge = new Map();
    const start = { ix: 0, iz: 0, x: sx, y: h.pos.y, z: sz, g: 0 };
    const k0 = key(0, 0, start.y);
    node.set(k0, start); best.set(k0, 0);
    const hfun = (x, z) => Math.hypot(x - tx, z - tz);
    push([hfun(sx, sz), k0]);
    let n = 0, goal = null, closest = null, cd = 1e9;
    while (heap.length && n < maxNodes) {
      const [, k] = pop(); if (closed.has(k)) continue; closed.add(k);
      const c = node.get(k); n++;
      const dg = hfun(c.x, c.z);
      if (dg < cd) { cd = dg; closest = k; }
      if (dg <= tol) { goal = k; break; }
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nx = sx + (c.ix + dx) * cell, nz = sz + (c.iz + dz) * cell;
        const ny = stepTo(c.x, c.y, c.z, nx, nz);
        if (ny == null) continue;
        if (avoid.some((d) => { const dn = Math.hypot(nx - d.x, nz - d.z); if (dn >= d.r) return false; const dc = Math.hypot(c.x - d.x, c.z - d.z); return !(dc < d.r && dn > dc); })) continue;
        const nk = key(c.ix + dx, c.iz + dz, ny);
        if (closed.has(nk)) continue;
        let e = edge.get(nk); if (e === undefined) { e = edgy(nx, ny, nz); edge.set(nk, e); }
        const g = c.g + Math.hypot(dx, dz) * cell * (e ? 3 : 1) + (ny < c.y - 0.6 ? 0.5 : 0);
        if (g >= (best.get(nk) ?? 1e18)) continue;
        best.set(nk, g); from.set(nk, k); node.set(nk, { ix: c.ix + dx, iz: c.iz + dz, x: nx, y: ny, z: nz, g });
        push([g + hfun(nx, nz) * 1.2, nk]);
      }
    }
    const end = goal || closest;
    const pts = [];
    for (let k = end; k; k = from.get(k)) { const c = node.get(k); pts.push({ x: c.x, y: c.y, z: c.z }); }
    pts.reverse();
    // (raw: every cell of the path, for picking his way along it step by step after he got stuck on a smoothed line)
    if (raw) return { ok: !!goal, nodes: n, left: +cd.toFixed(2), pts, raw: true };
    // string-pull: keep only the corners
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = Math.min(pts.length - 1, i + 40);
      while (j > i + 1 && !lineOK(pts[i], pts[j], avoid)) j--;
      out.push(pts[j]); i = j;
    }
    return { ok: !!goal, nodes: n, left: +cd.toFixed(2), pts: out };
  };

  // steer along a path with the Classic controls; returns why it stopped
  const CALM = new Set(['patrol', 'idle', 'guard', 'home', 'return', 'dead', 'search']);
  // enemies the ball can't reach from here (behind a fence it sees through) are left alone for a while, as a
  // player would after a few wasted throws
  P.ignore = new Map();
  P.threats = (r = 7) => G.enemies.filter((e) => e.alive && e.present && !CALM.has(e.state) && e.pos.distanceTo(hero().pos) < r && Math.abs(e.pos.y - hero().pos.y) < 4 && !((P.ignore.get(e) ?? -1) > G.time));
  P.go = (tx, tz, { tol = 0.6, maxT = 240, run = false, stopOnTrans = true, planTol, fight = true, stopWhen = null } = {}) => {
    let lastFight = -1, fights = 0;
    const h = hero();
    // a transition already under way (a Continue, a door just used): let it finish first
    for (let i = 0; i < 300 && G.trans; i++) G.step(DT);
    // LEFTOVERS-29 (P171, ORDER-83: "stuck at (10898.3, −999.9): replan" in segment 08): a point outside the room he stands
    // in is not walked to from inside it. Rooms are built far from everything (Kesh's houses at IHOME_AT, x 10400…, z −800…),
    // so the plan from a house he had stepped into by a door's trigger on the way (a walk that ended in a transition, a
    // back-off or a dodge in a fight) went for a point 7 km off: he pushed into the room's wall, stuck and replanned until
    // the walk gave up, and the next step's P.enter took him out. Out by the room's own way first, as a player does.
    if (G.room && !G.room.outdoor && !P._outRoute && G.state === 'play') {
      const c = G.regions?.centreOf?.(G.room.id) || G.room.center;
      const e = c && Math.hypot(tx - c.x, tz - c.z) > 150 && (G.room.exits.find((q) => !q.room) || G.room.exits[0]);
      if (e) {
        P._outRoute = true;
        try { P.note(`go: (${tx.toFixed(1)}, ${tz.toFixed(1)}) is not in ${G.room.id}: out by its door first`); P.through(e.x, e.z, { run }); }
        finally { P._outRoute = false; }
        if (G.room && !G.room.outdoor) { P.release(); return { r: 'transition', t: 0 }; }
      }
    }
    // OPENING-TUT-2 (P31): chapter 1's yard is Zoé's errand first; a walk out of it does the errand, as a player who
    // follows the steps does (P.yardFirst = false: a suite that tests the yard's edge itself)
    if (P.yardFirst !== false && !P._yard && !G.room && G.story?.cur?.steps?.on && h.hasBall) {
      const d = G.world.houses[0].door;
      if (Math.hypot(tx - d.x, tz - d.z) > 13) P.openingYard();
    }
    // SPACEPORT-2: Citadel Spaceport's deck is airside, reached only through the terminal (spaceport.js): between the
    // deck and the rest of Citadel he walks through it as a player does, in by its nearest door and out by the other
    // (the gate may be shut from the hall: then he stays inside and the walk ends there)
    // (P83: Zeelich Spaceport the same, through its terminal, zterminal.js)
    const zport = G.room?.id === 'zeelich', SP = zport ? G.room.spaceport : !G.room && G.world?.spaceport, TID = zport ? 'zterminal' : 'terminal';
    if (SP?.airside && !P._portRoute && SP.airside(h.pos.x, h.pos.z) !== SP.airside(tx, tz)) {
      const toAir = SP.airside(tx, tz);
      P._portRoute = true;
      try {
        P.note(`go: through the spaceport's terminal (${toAir ? 'onto the deck' : 'off the deck'})`);
        P.enter(TID, { run });
        // (SPACEPORT-3: chapter 2's flight form first, at the counter, as a player who follows the objective does)
        if (toAir && G.room?.id === 'terminal' && G.story?.isles?.formWanted?.()) P.portForm();
        const x = G.room?.id === TID && G.room.exits.find((q) => q.to === (toAir ? TID + '-gate' : TID + '-out'));
        if (x) P.through(x.x, x.z, { run });
      } finally { P._portRoute = false; }
      if ((G.room?.id ?? 'citadel') !== (zport ? 'zeelich' : 'citadel') || G.state !== 'play' || SP.airside(h.pos.x, h.pos.z) !== toAir) { P.release(); return { r: G.state !== 'play' ? 'state:' + G.state : 'transition', t: 0 }; }
    }
    if (run && h.behaviour !== 'athletic') P.tap('F2'); else if (!run && h.behaviour === 'athletic') P.tap('F1');
    let plan = P.plan(tx, tz, { tol: planTol ?? Math.max(0.3, tol * 0.6) }), wi = 1, t = 0, replans = 0;
    // nothing leads there without a drop (he slid into a hollow): jump down, as a player would
    if (!plan.ok && plan.left > 3) { P.dropOK = true; const p2 = P.plan(tx, tz, { tol: planTol ?? Math.max(0.3, tol * 0.6) }); P.dropOK = false; if (p2.ok) { plan = p2; P.note('go: no way round, taking a drop'); } }
    let lastP = { x: h.pos.x, z: h.pos.z, t: 0 };
    const startRoom = G.room?.id ?? 'citadel';
    P.note(`go → (${tx.toFixed(1)}, ${tz.toFixed(1)}) plan ok=${plan.ok} pts=${plan.pts.length} left=${plan.left}`);
    while (t < maxT) {
      if (Math.hypot(h.pos.x - tx, h.pos.z - tz) <= tol) { P.release(); return { r: 'arrived', t }; }
      if (stopWhen && stopWhen()) { P.release(); return { r: 'arrived', t, early: true }; }
      if (G.state !== 'play') { P.release(); return { r: 'state:' + G.state, t }; }
      if (stopOnTrans && (G.trans || (G.room?.id ?? 'citadel') !== startRoom)) { P.release(); P.note(`go: transition (${startRoom} → ${G.room?.id ?? 'citadel'}, trans ${!!G.trans}) at (${h.pos.x.toFixed(2)}, ${h.pos.z.toFixed(2)})`); return { r: 'transition', t }; }
      // someone is coming at him: deal with them first (as a player would), then plan again from here
      if (fight && t - lastFight > 0.5) {
        lastFight = t;
        if (P.threats().length && fights < 8) { fights++; P.release(); P.note('threat: fight'); const fr = P.fight({ maxT: 40, threatsOnly: true, minHp: P.assist ? 2 : 0 }); if (P.assist && !h.dead && h.hp <= 2 && P.threats(14).length) fr.assisted = P.assistFight({ r: 16 }); t += fr.t || 1; P.note('fight → ' + JSON.stringify(fr)); if (h.dead || G.state !== 'play') { P.release(); return { r: h.dead ? 'dead' : 'state:' + G.state, t }; } plan = P.plan(tx, tz, { tol: planTol ?? Math.max(0.3, tol * 0.6) }); wi = 1; lastP = { x: h.pos.x, z: h.pos.z, t }; continue; }
      }
      while (wi < plan.pts.length - 1 && Math.hypot(plan.pts[wi].x - h.pos.x, plan.pts[wi].z - h.pos.z) < (plan.raw ? 0.2 : 0.45)) wi++;   // (cell by cell: onto each one)
      const w = plan.pts[Math.min(wi, plan.pts.length - 1)] || { x: tx, z: tz };
      const want = Math.atan2(w.x - h.pos.x, w.z - h.pos.z), diff = norm(want - h.angle);
      keys.delete('ArrowLeft'); keys.delete('ArrowRight'); keys.delete('ArrowUp');
      if (diff > 0.1) keys.add('ArrowLeft'); else if (diff < -0.1) keys.add('ArrowRight');
      if (Math.abs(diff) < (h.speed > 3.5 ? 0.22 : 0.32)) keys.add('ArrowUp');
      // (P.smart: walking under fire, he still dodges a bolt about to hit or a blow about to land: P.evade)
      if (P.smart && P.evade()) { t += DT; continue; }
      const hp0 = h.hp; G.step(DT); t += DT;
      if (h.hp < hp0) P.note(`hurt ${hp0}→${h.hp} at (${h.pos.x.toFixed(1)}, ${h.pos.y.toFixed(1)}, ${h.pos.z.toFixed(1)}) near: ${G.enemies.filter((e) => e.alive && e.present && e.pos.distanceTo(h.pos) < 10).map((e) => e.id + ':' + e.state).join(',') || 'nobody'} ${h.sliding ? 'sliding' : ''}`);
      if (t - lastP.t > 2.5) {
        if (Math.hypot(h.pos.x - lastP.x, h.pos.z - lastP.z) < 0.4) {
          if (++replans > 6) { P.release(); return { r: 'stuck', t, at: [h.pos.x, h.pos.y, h.pos.z].map((v) => +v.toFixed(2)) }; }
          P.note(`stuck at (${h.pos.x.toFixed(1)}, ${h.pos.z.toFixed(1)}): replan`);
          // back off a little, then plan again; stuck twice: follow the planned cells one by one instead of the
          // smoothed corners (a straight line between two corners can graze a slope too steep to walk, and cutting
          // a corner by the 0.45 m a waypoint counts as reached puts him on it), as a player picks his way round.
          // The new plan goes round the people standing there: they are solid (SOLID-NPC) and the first plan does
          // not see them, so a line through someone beside a brick (Nara between her case and a street lamp on
          // Zeelich) pinned him there for good (I-19, I-21)
          // The new plan also keeps off sand and rock nearly as steep as he can climb, if there is a gentler way: on such a
          // bank the planner's 0.1 m steps pass a diagonal cell that his own steps, turned on Classic keys to within a few
          // degrees of it, are refused (they slide him along its foot), and the cell by cell plan led him back to the same
          // face each time. On the way back from the post to Kesh (segment 08) he stood at Kesh's east bank until the walk
          // gave up; a player takes the gentler slope a few metres along it.
          P.release(); P.holdFor(['ArrowDown'], 0.4);
          const again = { tol: planTol ?? Math.max(0.3, tol * 0.6), raw: replans >= 2, people: true };
          plan = P.plan(tx, tz, { ...again, gentle: 0.8 }); if (!plan.ok) plan = P.plan(tx, tz, again);
          wi = 1;
        }
        lastP = { x: h.pos.x, z: h.pos.z, t };
      }
    }
    P.release();
    return { r: 'timeout', t };
  };

  // turn on the spot to face a point (Classic: Left/Right)
  // SPACEPORT-3: chapter 2's errand in Citadel Spaceport's terminal: to the ticket counter, E (its prompt, or Ama's), the
  // talk read, the form signed (his 'use' at the counter, then her line); returns whether the form is signed
  P.portForm = () => {
    if (G.room?.id !== 'terminal') return false;
    let c = null; G.story.isles.interactables((d, r, o) => { if (o.kind === 'termCounter') c = o.tm.H.counter; }, () => 0);
    if (!c) return false;
    const ready = () => { const k = P.target(); return k?.kind === 'termCounter' || k?.id === 'ama'; };
    for (let k = 0; k < 3 && G.story.isles.formWanted(); k++) {
      P.go(c.x, c.z, { tol: 0.35, maxT: 40, stopWhen: ready }); P.face(c.x, c.z - 1);
      for (let i = 0; i < 12 && !ready(); i++) G.step(0.25);
      if (!ready()) continue;
      P.tap('KeyE', 0.1);
      for (let i = 0; i < 8 && G.story.isles.formWanted(); i++) { P.settle(); G.step(0.4); }
      P.settle();
    }
    return !G.story.isles.formWanted();
  };
  P.face = (x, z, maxT = 4) => {
    const h = hero(); let t = 0;
    while (t < maxT) {
      const diff = norm(Math.atan2(x - h.pos.x, z - h.pos.z) - h.angle);
      if (Math.abs(diff) < 0.08) break;
      keys.delete('ArrowLeft'); keys.delete('ArrowRight');
      keys.add(diff > 0 ? 'ArrowLeft' : 'ArrowRight');
      G.step(Math.min(DT, Math.abs(diff) / (Math.PI / 2) + 1 / 120)); t += DT;
    }
    P.release();
  };

  // walk up to something and use it (E), then let the dialogue/cut-scene play out
  // what E would use now (the prompt the player sees): its position, or the NPC's
  P.target = () => { const it = G.findInteractable(); if (!it) return null; const o = it.npc?.pos || it.sign || it.pet || it.it || it; return { kind: it.kind, id: it.id || it.npc?.def.id || it.label, x: o.x, z: o.z, label: it.label }; };
  // (CLOSEUP-613: E at a multi-part device opens its close-up on the part pressed; as a player, that part is used once
  //  there by the screen's key and the screen closed (Esc), so one E is still one turn: closeup holds what it showed.
  //  part: the part meant, picked there if a neighbour's prompt opened it; closeup: 'keep' leaves it open for P.cu)
  P.use = (x, z, { near = 1.1, run = false, match = 1.6, kind = null, closeup = 'use', part = null } = {}) => {
    const where = P.sceneOf(x, z);
    if (where !== P.here()) P.enter(where, { run });
    // (a player presses E as soon as the prompt is for this thing, close enough: no need to reach the exact spot)
    const ready = () => { const tg = P.target(); if (!tg || Math.hypot(hero().pos.x - x, hero().pos.z - z) >= 2.2) return false; if (kind) return tg.kind === kind; return tg.x == null ? tg.kind !== 'npc' : Math.hypot(tg.x - x, tg.z - z) <= match; };   // (a story thing's prompt carries no position: any non-person prompt here)
    let r = P.go(x, z, { tol: near, run, stopWhen: ready });
    // (a remark that opened on the way stopped the walk short of the thing — chapter 1's "the garden pipe is knocking
    //  too" as he steps out of the house, 80 m from the well —: read it, as a player would, and walk on, twice at most)
    for (let k = 0; k < 2 && r.r === 'state:dialog' && Math.hypot(hero().pos.x - x, hero().pos.z - z) >= 2.2; k++) { P.settle(); r = P.go(x, z, { tol: near, run, stopWhen: ready }); }
    if (r.r !== 'arrived' && r.r !== 'state:dialog') { P.face(x, z); if (!ready()) return { r: 'go:' + r.r, at: [hero().pos.x, hero().pos.z] }; }   // (blocked short of it, but its prompt is up: fine)
    let tg = null;
    if (G.state === 'play') {
      P.face(x, z);
      // the prompt must be for this thing: if something else is picked (a person standing by), step closer
      // (a story thing's prompt — a valve, a console, one of three dials — carries no position, so it can't be told
      // from a neighbour of the same kind: one step closer, at most 4 s, then it is taken as this thing, as in
      // ready(). Walking on would only push him into its collider until the stuck-replan gives up, three times.)
      const noPos = (q) => !!q && q.x == null && q.kind !== 'npc';
      const forThis = (q, k) => !!q && (q.x == null ? q.kind !== 'npc' && k > 0 : Math.hypot(q.x - x, q.z - z) <= match);
      tg = P.target();
      for (let k = 0; k < 3 && !forThis(tg, k); k++) { P.go(x, z, { tol: Math.max(0.35, near * 0.5), ...(noPos(tg) ? { maxT: 4 } : {}) }); P.face(x, z); tg = P.target(); }
      // (a particular thing asked for and someone walking by has the prompt: wait for them to pass, as a player would)
      for (let k = 0; kind && k < 20 && P.target()?.kind !== kind; k++) { G.step(0.25); if (k % 4 === 3) { P.go(x, z, { tol: Math.max(0.35, near * 0.5), maxT: 4 }); P.face(x, z); } }
      P.tap('KeyE', 0.1);
      for (let k = 0; k < 5 / DT && (hero().actT > 0 || hero().steer) && G.state === 'play'; k++) G.step(DT);   // (his action plays out: a valve turned, a lever pulled; the few steps it takes him there first)
    }
    let cu = null;
    if (G.closeup613 && closeup !== 'keep') { cu = P.cu(part); P.cuClose(); }   // (part: the one meant, if the prompt was a neighbour's)
    const s = P.settle();
    return { r: 'used', target: tg, state: s.state, lines: s.lines, closeup: cu };
  };
  P.npc = (id) => G.npcs.find((n) => n.def.id === id);
  // which scene a point belongs to: a room (rooms are built far apart, each around its centre) or outdoors
  P.sceneOf = (x, z) => {
    let best = null, bd = 60;
    // (LAZY-REGIONS: every interior, built or not: the game knows where each stands, src/game/regions.js centreOf)
    const inside = G.regions ? [...G.regions.of.keys()].map((id) => [id, G.regions.centreOf(id)]).filter(([, c]) => c && !c.outdoor) : Object.entries(G.rooms).filter(([, R]) => !R.outdoor).map(([id, R]) => [id, R.center]);
    for (const [id, c] of inside) { const d = Math.hypot(x - c.x, z - c.z); if (d < bd) { bd = d; best = id; } }
    if (best) return best;
    // the outdoor region he is in (Zeelich, Desert Island, the Hamalayi have no centre): anything close by is in it
    if (G.room?.outdoor && Math.hypot(x - hero().pos.x, z - hero().pos.z) < 350) return G.room.id;
    for (const [id, R] of Object.entries(G.rooms)) if (R.outdoor && R.center && Math.hypot(x - R.center.x, z - R.center.z) < 400) return id;
    return 'citadel';
  };
  P.here = () => G.room?.id ?? 'citadel';
  // walk to a room through its door (from outdoors, or out of another room first)
  P.enter = (id, opts = {}) => {
    if (P.here() === id) return { r: 'here' };
    if (G.room && !G.room.outdoor) {
      // (SCHOOL-1912: a room two doors away inside one building — the School's practice room from its entrance hall,
      //  through the study hall —: through the first room of the way, breadth first over the rooms' doors)
      if (!G.room.exits.some((x) => x.room === id)) {
        const prev = new Map([[G.room.id, null]]), q = [G.room.id];
        while (q.length && !prev.has(id)) { const r = q.shift(); for (const x of G.rooms[r]?.exits || []) if (x.room && !prev.has(x.room) && x.room.slice(0, 4) === id.slice(0, 4)) { G.regions?.ensure?.(x.room, 'test'); prev.set(x.room, r); q.push(x.room); } }
        if (prev.has(id)) { let s = id; while (prev.get(s) !== G.room.id) s = prev.get(s); const r1 = P.enter(s, opts); if (P.here() !== s) return { r: 'failed via ' + s + ': ' + r1.r }; return P.enter(id, opts); }
      }
      const e = G.room.exits.find((x) => x.room === id) || G.room.exits.find((x) => !x.room);
      if (!e) return { r: 'no exit' };
      let t = P.through(e.x, e.z, opts); if (P.here() === id) return { r: 'entered' };
      if (t.r === 'state:dialog') { P.settle(); P.through(e.x, e.z, opts); if (P.here() === id) return { r: 'entered' }; }   // (a remark as he comes in — the epilogue's at home — stopped the walk: once more, after it)
    }
    // (the nearest of the room's doors here: SPACEPORT-2, Citadel's terminal has two, the footbridge's and the deck's gate)
    const d = G.story.doors().filter((x) => x.room === id && (x.region || 'citadel') === P.here()).sort((p, q) => Math.hypot(p.x - hero().pos.x, p.z - hero().pos.z) - Math.hypot(q.x - hero().pos.x, q.z - hero().pos.z))[0];
    if (!d) {
      // (DESERT-POLISH-1: a room reached through another — the School's study hall through its entrance hall: in by
      //  the first room's door, then on through its way to the second)
      const via = G.story.doors().filter((x) => x.room && x.room !== id && (x.region || 'citadel') === P.here() && x.room.slice(0, 4) === id.slice(0, 4)).find((x) => { G.regions?.ensure?.(x.room, 'test'); return G.rooms[x.room]?.exits?.some((e) => e.room === id || (e.room && (G.regions?.ensure?.(e.room, 'test'), G.rooms[e.room]?.exits?.some((f) => f.room === id)))); });   // (SCHOOL-1912: or two doors on)
      if (via) { const r1 = P.enter(via.room, opts); if (P.here() !== via.room) return { r: 'failed via ' + via.room + ': ' + r1.r }; return P.enter(id, opts); }
      return { r: 'no door to ' + id + ' from ' + P.here() };
    }
    let r = P.through(d.x, d.z, opts);
    // (a remark that opened on the way stopped the walk — chapter 1's "the garden pipe is knocking too" as he passes it —:
    //  P.through has read it, as a player would; walk on to the door, once)
    if (P.here() !== id && r.r === 'state:dialog') r = P.through(d.x, d.z, opts);
    return { r: P.here() === id ? 'entered' : 'failed:' + r.r };
  };
  P.talk = (id, opts = {}) => {
    const skipped = [];
    for (let tries = 0; ; tries++) {
      const n = P.npc(id);
      if (!n || !n.present) return { r: 'absent:' + id, ...(skipped.length ? { skipped } : {}) };
      const where = P.sceneOf(n.pos.x, n.pos.z);
      if (where !== P.here()) { const e = P.enter(where, opts); if (P.here() !== where) return { r: 'cannot reach ' + where + ': ' + e.r }; }
      // (a player presses E as soon as the Talk prompt is for this person, as P.use does: walking on to the spot where
      //  they stood had the bot circle Yorna by her winch for 240 s, chapter 6, PLAYTHROUGH-11.9)
      const ready = () => { const tg = P.target(); return tg?.kind === 'npc' && tg.id === id && Math.hypot(hero().pos.x - n.pos.x, hero().pos.z - n.pos.z) < 2.2; };
      const r = P.go(n.pos.x, n.pos.z, { tol: 1.6, stopWhen: ready, ...opts });
      // a dialogue that opened on the way, before he pressed E (a pickup's remark, a passer-by): if everyone heard in it
      // is someone else (him, another person; no unnamed voice), it was not this conversation. Read it to the end, as a
      // player would, and walk on to talk to them (twice at most). A conversation they speak in counts, as before.
      const early = G.state === 'dialog';
      let tg = null;
      if (G.state === 'play') {
        P.face(n.pos.x, n.pos.z); tg = P.target();
        // the prompt must be for this person (not a bench or a sign beside them): step closer
        // (each try a short walk that stops on their prompt: closer than their body allows, with 240 s to get there, the
        //  bot circled Yorna at her winch for four minutes, chapter 6, PLAYTHROUGH-11.9)
        // (F-14: no early stop on these short walks. The prompt can be theirs while he turns on the way and someone else's
        //  once he faces them — Brix walking past Tibbo's counter —; stopping on it there had all three tries end where they
        //  began, 2.2 m off, and E pressed on the neighbour)
        const forThis = () => tg?.kind === 'npc' && tg.id === id;
        for (let k = 0; k < 3 && !forThis(); k++) { P.go(n.pos.x, n.pos.z, { tol: Math.max(1.0 - k * 0.2, hero().radius + (n.bodyR ?? n.radius ?? 0.4) + 0.1), maxT: 20 }); P.face(n.pos.x, n.pos.z); tg = P.target(); }
        // (someone walking by still has the prompt: wait for them to pass, as P.use does and a player would; at most 5 s)
        for (let k = 0; k < 20 && G.state === 'play' && !forThis(); k++) { G.step(0.25); P.face(n.pos.x, n.pos.z); tg = P.target(); }
        P.tap('KeyE', 0.1);
      }
      // (P116: a minor resident's one short line over its head, the game not paused: walkers.js Remarks)
      const remark = G.remarks?.cur?.n === n;
      const talked = G.state === 'dialog' || G.state === 'shop' || G.state === 'cutscene' || remark;
      const s = P.settle();
      if (early && tries < 2 && s.speakers.length && !s.speakers.includes(id) && !s.speakers.includes('?')) {
        skipped.push({ speakers: s.speakers, lines: s.lines }); P.note(`talk ${id}: a dialogue by ${s.speakers.join(',')} opened on the way (${s.lines} lines); read it, talk again`);
        continue;
      }
      return { r: talked ? 'talked' : 'no-dialog:' + r.r, ...(remark ? { remark: true } : {}), to: tg?.id, state: s.state, lines: s.lines, speakers: s.speakers, ...(skipped.length ? { skipped } : {}) };
    }
  };
  // OPENING-TUT-2 (P31): the yard's steps (src/game/story/openingsteps.js) by input, each the way the panel asks: talk to
  // Zoé (E), the inventory (I, the key both control sets share) open and shut, the garden tap (E), the ball at the barrels
  // (F), Athletic (F2) and a running jump over the project's pipe (Space). Returns the steps it did.
  P.openingYard = () => {
    const S = G.story?.cur?.steps;
    if (!S?.on || P._yard || G.room) return [];
    P._yard = true;
    const did = [];
    const found = () => { for (let i = 0; i < 40 && G.state !== 'play'; i++) { if (G.state === 'found') P.tap('KeyE', 0.2); P.settle(); } };
    try {
      for (let k = 0; k < 14 && S.on && !G.room; k++) {
        const id = S.current();
        if (!id) break;
        did.push(id);
        if (id === 'zoe') { P.talk('zoe'); found(); }
        else if (id === 'inv') { P.tap('KeyI', 0.3); P.tap('KeyI', 0.3); P.settle(); }
        else if (id === 'tap') { const Y = G.story.cur.home.parts.yard; P.use(Y.x, Y.z, { near: 1.2, kind: 'h_yard' }); P.settle(); }
        // (BEHAVIOUR-MODES: the sleeping Dino-Fly, crept up to in Discreet and petted)
        else if (id === 'dino') { const D = G.world.pets.find((q) => q.id === 'dinofly'); if (hero().behaviour !== 'discreet') P.tap('F4'); P.use(D.x, D.z, { near: 2.0, kind: 'pet' }); P.settle(); }
        else if (id === 'barrels') { const B = G.story.cur.barrels(); if (hero().behaviour !== 'normal') P.tap('F1'); P.go(-45.3, 73.0, { tol: 0.4 }); P.settle(); P.face(B.x, B.z); P.tap('KeyF', 0.05); G.step(2.0); P.settle(); }
        else if (id === 'pipe') {
          if (hero().behaviour !== 'athletic') P.tap('F2', 0.1);
          P.go(-46.4, 70.6, { tol: 0.3, run: true }); P.settle(); P.face(-40, 70.6);
          keys.add('ArrowUp'); G.step(0.45); P.tap('Space', 0.02); G.step(1.0); keys.delete('ArrowUp'); G.step(0.4);
        } else break;
        G.step(0.4); P.settle();
      }
      for (let i = 0; i < 20 && S.on; i++) G.step(0.1);   // (her last word; the way on is open)
      P.note('openingYard: ' + did.join(' '));
    } finally { P._yard = false; }
    return did;
  };
  // walk into a door / exit trigger and wait for the new scene
  // (CAMPAIGN-1 had the house's door wait for the kitchen tap and Arthur's cup; OPENING-TUT, 14.11: the cup is gone and the
  //  door waits for nothing but the magic ball. P.homeTap stays for the suites that call it: it does nothing now)
  P.homeTap = () => true;
  P.through = (x, z, opts = {}) => {
    if (P.tapFirst !== false) P.homeTap();
    const from = G.room?.id ?? 'citadel';
    // AUDIT-FIX (RELEASE-AUDIT-v96 A-3): a point inside a room he is not in (a room's exit, read before a scene put him
    // outdoors) is not walked to: rooms are built far from the island, so the walk went straight across Citadel toward
    // the room's coordinates and off the east cliff (segment 05, "Zoé: out"). A door into a room is P.enter's
    if (!G.room?.id || G.room.outdoor) {
      const sc = P.sceneOf(x, z), R = G.rooms?.[sc], c = G.regions?.centreOf?.(sc);
      const interior = sc !== 'citadel' && (R ? !R.outdoor : !!c && !c.outdoor);
      if (sc !== P.here() && interior) { P.note(`through: (${x.toFixed(1)}, ${z.toFixed(1)}) is inside ${sc}, not here (${from}): not walked`); return { r: 'elsewhere:' + sc, from, to: from }; }
    }
    const r = P.go(x, z, { tol: 0.25, stopOnTrans: true, ...opts });
    let t = 0; while ((G.trans || (G.room?.id ?? 'citadel') === from) && t < 3) { G.step(0.1); t += 0.1; }
    P.settle();
    return { r: r.r, from, to: G.room?.id ?? 'citadel' };
  };

  // ---- combat
  // throw the magic ball at a point (F; a tap is the quick throw at the aim-assisted target ahead)
  P.throwAt = (x, z) => { P.face(x, z); P.tap('KeyF', 0.05); G.step(1.6); };
  // fight the enemies of a group (or every present one in reach) with the ball until none is left
  // step the game for t seconds the way a player waits in a fight: a bolt coming in close → dodge (X), timed so
  // the dodge's invulnerable frames meet it
  // the dodge's press. P.smart and a bolt: aside, off the bolt's line (Left/Right held for that frame: Classic's side
  // hop, 2.4 m), as a player sidesteps a shot — a backstep runs along the line at 5.6 m/s and a 9 m/s bolt still
  // catches him after the invulnerable frames
  const dodgeKey = (bolt) => {
    const h = hero(); let side = null;
    if (P.smart && bolt) {
      const sp = Math.hypot(bolt.v.x, bolt.v.z) || 1, nx = -bolt.v.z / sp, nz = bolt.v.x / sp, p = bolt.m.position;
      const off = (h.pos.x - p.x) * nx + (h.pos.z - p.z) * nz, rx = -Math.cos(h.angle), rz = Math.sin(h.angle);   // (his right: Hero.moveDir, Classic)
      side = ((rx * nx + rz * nz) * (off >= 0 ? 1 : -1)) >= 0 ? 'ArrowRight' : 'ArrowLeft';
    }
    if (P.smart) { keys.delete('ArrowLeft'); keys.delete('ArrowRight'); keys.delete('ArrowUp'); keys.delete('ArrowDown'); }
    if (side) keys.add(side);
    keys.add('KeyX'); I.taps.add('KeyX'); G.step(DT); keys.delete('KeyX'); if (side) keys.delete(side);
  };
  P.gstep = (t) => {
    const h = hero();
    for (let s = 0; s < t; s += DT) {
      // (P.smart: a charge being held is not thrown away for a dodge — the dodge cancels it, and the throw that follows is
      //  the weak one the armour takes; the player who commits to a charge takes the risk)
      if (P.smart && keys.has('KeyF')) { G.step(DT); continue; }
      const inbound = G.bolts?.list?.find((b) => { if (b.dodged) return false; const p = b.m.position, dx = h.pos.x - p.x, dz = h.pos.z - p.z, d = Math.hypot(dx, dz); return d < 2.4 && (b.v.x * dx + b.v.z * dz) > 0; });
      if (inbound && h.combat?.canDodge?.()) { inbound.dodged = true; dodgeKey(inbound); P.note('dodge a bolt'); continue; }
      // (BOSS-SHAPE: the overloaded guardian's dive: once its ring on the deck stops under him, step back out of it with
      // the dodge — he faces the guardian, which slides over the ring — as many times as it takes)
      // (P.smart, COMBAT-2: a close enemy's wind-up — the mite rearing, the dog crouched, the baton up, the shield drawn
      // back, the crawler's ring — read as a player reads it: the dodge pressed just before the blow, so its invulnerable
      // hop meets it; once per wind-up)
      const mt = P.smart && P.meleeThreat();
      if (mt && h.combat?.canDodge?.() && h.hurtT <= 0 && h.actT <= 0) { mt._dodged = mt._wind; keys.add('KeyX'); I.taps.add('KeyX'); G.step(DT); keys.delete('KeyX'); P.note(`dodge ${mt.id}'s ${mt.state}`); continue; }
      const dv = G.enemies.find((e) => e.state === 'lock' && e.spot && e.def?.kind === 'guardian');
      if (dv && Math.hypot(h.pos.x - dv.spot.x, h.pos.z - dv.spot.z) < 2.5 && h.combat?.canDodge?.() && h.hurtT <= 0 && h.actT <= 0) { keys.add('KeyX'); I.taps.add('KeyX'); G.step(DT); keys.delete('KeyX'); P.note('dodge out of the dive\'s ring'); continue; }
      G.step(DT);
    }
  };
  // one frame's dodge if a bolt is about to hit him or a close blow about to land (P.smart's walks: P.go); true if it dodged
  P.evade = () => {
    const h = hero();
    if (!h.combat?.canDodge?.() || h.hurtT > 0 || h.actT > 0) return false;
    const inbound = G.bolts?.list?.find((b) => { if (b.dodged) return false; const p = b.m.position, dx = h.pos.x - p.x, dz = h.pos.z - p.z, d = Math.hypot(dx, dz); return d < 2.4 && (b.v.x * dx + b.v.z * dz) > 0; });
    const mt = !inbound && P.meleeThreat();
    if (!inbound && !mt) return false;
    if (inbound) inbound.dodged = true; else mt._dodged = mt._wind;
    dodgeKey(inbound);
    P.note(inbound ? 'dodge a bolt (walking)' : `dodge ${mt.id}'s ${mt.state} (walking)`);
    return true;
  };
  // the close enemy whose blow is about to land (its wind-up nearly over, him in its reach), or null. The tells' lengths are
  // the enemies' own (enemies.js, guards.js, guarddog.js), × the difficulty's wind-up factor
  const TELL = { mite: [0.5, 2.3], gdog: [0.5, 3.0], guard: [0.55, 2.5], guardG: [0.55, 2.5], fclone: [0.55, 2.5], sentry: [0.7, 2.8], crawler: [1.0, 3.6] };
  P.meleeThreat = () => {
    const h = hero(), k = G.combatDir?.diff?.windup ?? 1;
    for (const e of G.enemies) {
      if (!e.alive || !e.present) continue;
      const wind = e.state === 'windup' || e.state === 'slidewind' || e.state === 'slide';
      if (!wind) { e._wind = null; continue; }
      if (e._wind == null) e._wind = G.time;
      if (e._dodged === e._wind) continue;
      const d = Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z);
      // (an ice mite's slide: dodged as it arrives, from its streak's line; not while it only crouches)
      if (e.state === 'slidewind') continue;
      if (e.state === 'slide') { if (d < 2.4 && !e.bit) return e; continue; }
      const T = TELL[e.def?.kind] || (e.slamR ? TELL.crawler : null);
      if (!T) continue;
      // (a guard's own tune wins over the table: the Zeelich guard winds up 0.9 s since v162, not 0.55 — #58)
      const w0 = (e.state === 'windup' && e.tune?.windup) || T[0];
      if (d < T[1] && e.stateT > w0 * k - 0.09) return e;
    }
    return null;
  };
  // a heart or flask lying close by that he needs now (hurt, or the magic nearly gone), not beside an enemy about to strike
  P.needed = (r = 8) => {
    const h = hero();
    return G.pickups.list.filter((q) => q.mesh.visible && (!q.where || q.where === G.where()) && !q.fly && G.canTake(q) && (q._tries || 0) < 2
      && ((q.type === 'heart' && h.hp <= h.maxHp * 0.7) || (q.type === 'flask' && h.mp < 2))
      && Math.hypot(q.pos.x - h.pos.x, q.pos.z - h.pos.z) < r && Math.abs(q.pos.y - h.pos.y) < 2
      && !G.enemies.some((e) => e.alive && e.present && (e.state === 'windup' || e.state === 'aim') && e.pos.distanceTo(q.pos) < 2.5))
      .sort((a, b) => a.pos.distanceTo(h.pos) - b.pos.distanceTo(h.pos))[0] || null;
  };
  P.fight = ({ group = null, maxT = 120, range = 7, melee = false, threatsOnly = false, minHp = 0 } = {}) => {
    const h = hero(); let t = 0;
    const alive = () => threatsOnly ? P.threats(12) : G.enemies.filter((e) => e.alive && e.present && !((P.ignore.get(e) ?? -1) > G.time) && (group ? e.group === group : e.pos.distanceTo(h.pos) < 30));
    while (t < maxT && alive().length && !h.dead && !(minHp && h.hp <= minHp)) {
      // (P.smart: a heart or a flask dropped close by while he is hurt or out of magic: he takes it first, as a player would)
      const need = P.smart && P.needed();
      // (one out of his reach — over a fence — is tried twice, then left)
      if (need) { need._tries = (need._tries || 0) + 1; const r0 = P.go(need.pos.x, need.pos.z, { tol: 0.45, maxT: 3, fight: false }); t += r0.t || 0.3; P.gstep(0.1); P.note(`fight: took a ${need.type} (hp ${h.hp} mp ${h.mp})`); continue; }
      const e = alive().sort((a, b) => a.pos.distanceTo(h.pos) - b.pos.distanceTo(h.pos))[0];
      const d = Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z);
      // (no path to it — behind a fence, below a cliff: leave it, as a player would, rather than chase it off an edge)
      if (d > range && !P.plan(e.pos.x, e.pos.z, { tol: range - 1, maxNodes: 20000 }).ok) { P.ignore.set(e, G.time + 25); P.note(`fight: no way to ${e.id}, leaving it`); continue; }
      if (d > range) { const r = P.go(e.pos.x, e.pos.z, { tol: range - 1, maxT: 8, fight: false }); t += r.t || 0.5; if (G.state !== 'play') P.settle(); continue; }
      P.face(e.pos.x, e.pos.z, 1.5);
      // (SPELLS-UNIQUE-2112: a crystal-shelled mite: the ball and blades glance off; a player takes the lightning in hand (R)
      //  and casts it (K), then goes back to the ball (R held). Without it or the magic for it: left alone)
      if (e.shelled) {
        if (!G.weapons?.owns('lightning') || h.mp < 3) { P.ignore.set(e, G.time + 25); P.note(`fight: ${e.id} shelled, no lightning (mp ${h.mp}): leaving it`); continue; }
        for (let q = 0; q < 16 && h.combat?.weapon !== 'lightning'; q++) P.tap('KeyR', 0.1);
        for (let w = 0; w < 2 / DT && (h.combat.shotCool || 0) > 0; w++) { P.gstep(DT); t += DT; }
        P.face(e.pos.x, e.pos.z, 1.5);
        const n0 = G.enemies.filter((x) => x.alive).length; P.tap('KeyK', 0.05); P.gstep(0.6); t += 0.8;
        P.note(`fight ${e.id}: lightning (chain ${G.weapons.lastChain}) alive ${n0}→${G.enemies.filter((x) => x.alive).length} mp ${h.mp}`);
        if (!G.enemies.some((x) => x.alive && x.present && x.shelled && x.pos.distanceTo(h.pos) < 12)) { keys.add('KeyR'); P.gstep(0.6); keys.delete('KeyR'); P.gstep(0.1); }
        continue;
      }
      // armoured (Grobo guards, troopers): a charged throw (hold F); otherwise the quick throw (tap F)
      // the ball must be back in his hand before the next throw
      for (let w = 0; w < 4 / DT && G.ball.state !== 'idle'; w++) { P.gstep(DT); t += DT; }
      // out of reach again after a dodge or while waiting: close in first
      if (!e.alive || Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) > range + 0.5) continue;
      P.face(e.pos.x, e.pos.z, 1.5);
      const hp0 = e.hp, tg = G.targeting?.throwTarget?.({ x: Math.sin(h.angle), z: Math.cos(h.angle) });
      const aimed = tg && tg.alive !== undefined ? tg : e;   // the throw goes where the game aims it
      const ahp0 = aimed.hp;
      // the ball can't get at it (behind something) but the sword is in hand: walk up and strike, as a player would
      // (P.smart: armour the ball can't get through — a Grobo guard, a trooper, his magic spent so no charge — the fists' kick
      // can: jab, jab, kick, started in its opening)
      const fists = P.smart && !h.hasSword && (aimed.armour || 0) > Math.max(1, h.magicLevel) && h.mp < 1;
      if (fists) {
        const open = () => aimed.state === 'recover' || aimed.state === 'hurt' || aimed.state === 'chase' && aimed.coolT > 0.3;
        for (let w = 0; w < 4 / DT && aimed.alive && !open(); w++) { P.gstep(DT); t += DT; }
        P.go(aimed.pos.x, aimed.pos.z, { tol: 1.15, maxT: 3, fight: false }); P.face(aimed.pos.x, aimed.pos.z, 1);
        for (let q = 0; q < 14 && h.combat?.weapon !== 'fists'; q++) P.tap('KeyR', 0.1);   // (WEAPON-SWITCH: R steps through what he owns)
        const hp1 = aimed.hp; for (let k = 0; k < 3 && aimed.alive; k++) { P.tap('KeyK', 0.05); P.gstep(0.28); }
        P.gstep(0.3); t += 1.3; P.note(`fight ${aimed.id}: fists (jab, jab, kick) hp ${hp1}→${aimed.hp} me ${h.hp}`);
        if (aimed.hp === hp1) { aimed._miss = (aimed._miss || 0) + 1; } else aimed._miss = 0;
        continue;
      }
      const close = melee || (h.hasSword && (e._miss || 0) >= 2);
      if (close && !melee) { P.go(e.pos.x, e.pos.z, { tol: 1.1, maxT: 8, fight: false }); P.face(e.pos.x, e.pos.z, 1.5); for (let q = 0; q < 14 && h.combat?.weapon !== 'sword'; q++) P.tap('KeyR', 0.1); }
      if (close) { P.tap('KeyK', 0.35); P.gstep(0.3); P.tap('KeyK', 0.35); t += 1.0; }
      else if ((aimed.armour || 0) >= 2 && h.mp >= 1) {
        // a charge can't be dodged out of: start it in the guard's opening, just after its shot (rifle lowered)
        const opening = () => (aimed.state === 'recover' || aimed.state === 'hurt' || aimed.coolT > 0.6) && !(G.bolts?.list?.length) && h.hurtT <= 0 && h.actT <= 0 && h.onGround;
        for (let w = 0; w < 6 / DT && aimed.alive && !opening(); w++) { P.gstep(DT); t += DT; }
        P.face(aimed.pos.x, aimed.pos.z, 1.5);
        keys.add('KeyF'); I.taps.add('KeyF'); P.gstep(1.3); keys.delete('KeyF'); P.gstep(1.0); t += 2.3; }   // full charge: chargeAfter 0.2 + chargeFull 0.75 s, with a margin
      else { P.tap('KeyF', 0.05); P.gstep(1.1); t += 1.2; }
      // a wasted throw: nothing was hit, neither this enemy nor the one the game aimed at instead (both behind a
      // fence the ball can't pass, say). It counts for both, so after a few a player stops throwing and walks on.
      const wasted = e.hp === hp0 && (close || aimed === e || aimed.hp === ahp0);
      // (P.smart: wasted on a chain-link fence between them — the ball stops at it — he walks round to it, through the gate,
      // as a player would, rather than throwing on)
      if (wasted && P.smart && !close && G.physics.ballFenceBetween(h.pos.x, h.pos.y + 1.35, h.pos.z, e.pos.x, e.pos.y + (e.aimY ?? 0.6), e.pos.z)) {
        const fenced = () => G.physics.ballFenceBetween(h.pos.x, h.pos.y + 1.35, h.pos.z, e.pos.x, e.pos.y + (e.aimY ?? 0.6), e.pos.z);
        const r1 = P.go(e.pos.x, e.pos.z, { tol: 1.2, maxT: 10, fight: false, stopWhen: () => !fenced() && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 6 }); t += r1.t || 0.5; P.note(`fight: ${e.id} behind a fence: walked round (${r1.r})`);
        if (G.state !== 'play') P.settle();
        continue;
      }
      if (wasted) for (const q of aimed === e || close ? [e] : [e, aimed]) { q._miss = (q._miss || 0) + 1; if (q._miss >= 6) { q._miss = 0; P.ignore.set(q, G.time + 25); P.note(`fight: ${q.id} unreachable from here, leaving it`); } }
      else e._miss = 0;
      P.note(`fight ${e.id || e.def?.kind} d=${d.toFixed(1)} st=${e.state} aim=${tg ? (tg === e ? 'it' : 'other:' + (tg.id || tg.def?.id || tg.kind || 'pt') + '@' + (tg.pos || tg).x?.toFixed(1) + ',' + (tg.pos || tg).z?.toFixed(1) + ' d' + Math.hypot((tg.pos || tg).x - h.pos.x, (tg.pos || tg).z - h.pos.z).toFixed(1)) : 'none'} e@${e.pos.x.toFixed(1)},${e.pos.y.toFixed(1)},${e.pos.z.toFixed(1)} me@${h.pos.x.toFixed(1)},${h.pos.y.toFixed(1)},${h.pos.z.toFixed(1)} ball=${G.ball.state} hp ${hp0}→${e.hp} me ${h.hp} mp ${h.mp}`);
      if (G.state !== 'play') P.settle();
    }
    // (P.smart: the fight over, what the beaten dropped is picked up when it is needed — a heart while hurt, a flask)
    if (P.smart && !h.dead && G.state === 'play' && !alive().length && (h.hp < h.maxHp || h.mp < h.mpMax)) P.grab(10);
    return { left: alive().length, dead: h.dead, hp: h.hp, t: +t.toFixed(1) };
  };

  // ISO assist for a fight the bot can't win (its combat is weaker than a player's): the remaining enemies of the
  // group/area are beaten through their own damage rule. Logged; a step that uses it is ISO evidence, not INPUT.
  P.assistFight = ({ group = null, r = 30 } = {}) => {
    const h = hero(), left = G.enemies.filter((e) => e.alive && e.present && !e.boss && e.id !== 'guardian' && e.kind !== 'guardian' && e.def?.kind !== 'guardian' && (group ? e.group === group : e.pos.distanceTo(h.pos) < r));   // (never a boss: its fight is the story)
    for (const e of left) e.damage?.(99, null);
    G.step(1); P.note(`ISO assist: ${left.length} enemies beaten (${left.map((e) => e.id).join(',')})`);
    return left.length;
  };
  // take what lies about (a heart when hurt, a flask when the magic is low: Game.canTake): walk over each one within r
  P.grab = (r = 9) => {
    const h = hero(); let n = 0;
    for (let k = 0; k < 4; k++) {
      const p = G.pickups.list.filter((q) => q.mesh.visible && (!q.where || q.where === G.where()) && !q.fly && G.canTake(q) && Math.hypot(q.pos.x - h.pos.x, q.pos.z - h.pos.z) < r).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z))[0];
      if (!p) break;
      P.go(p.pos.x, p.pos.z, { tol: 0.5, maxT: 8, fight: false }); G.step(0.3); n++;
    }
    P.note(`grab: ${n} pickups, hp ${h.hp}`); return n;
  };
  // rummage a container (a giver: a hop beside it in Normal behaviour, the prompt "rummage"), then take what comes out. The
  // nearest unsearched one of the room within r, or the one with this id
  P.rummage = (id = null, r = 25) => {
    const h = hero(), gv = G.givers().filter((g) => (!id || g.id === id) && !G.giverTaken(g) && Math.hypot(g.x - h.pos.x, g.z - h.pos.z) < r && Math.abs((g.y ?? h.pos.y) - h.pos.y) < 1.5)
      .sort((a, b) => Math.hypot(a.x - h.pos.x, a.z - h.pos.z) - Math.hypot(b.x - h.pos.x, b.z - h.pos.z))[0];
    if (!gv) return { r: 'no giver' };
    P.go(gv.x, gv.z, { tol: gv.r * 0.6, maxT: 40 });
    if (h.behaviour !== 'normal') P.tap('F1');
    P.face(gv.x, gv.z, 1.0); P.tap('Space', 0.2); P.wait(1.4);
    const n = P.grab(6);
    P.note(`rummage ${gv.id}: ${n} taken, hp ${h.hp}`); return { r: 'rummaged', id: gv.id, taken: n, hp: h.hp };
  };
  // segment helpers (segment page functions can't see module-scope helpers of their own file)
  // walk out through the current room's exit to `to`
  P.exitTo = (to) => { const e = G.room?.exits?.find((x) => x.to === to); if (!e) return { r: 'no exit ' + to, fail: 'no exit ' + to }; return P.through(e.x, e.z); };
  // Hesk's flights: talk to him, pick destination i in his menu
  // the core's guardian fight as a player plays it (chapter 11): a ball hit stuns the guardian for 2.6 s (it can't
  // fire), and that window is for the objective — a plate's bank shot at a pylon ('pylons'), or a throw at Vesk's
  // overload coil ('coil'); bolt fans are dodged (P.gstep). Input only. Ends when the phase's goal is met.
  P.coreFight = (phase, { maxT = 300 } = {}) => {
    const h = hero(), f = G.flags, C = G.story.cur, out = { stunThrows: 0, stuns: 0, shots: 0, hurt: 0, t: 0 };
    const done = () => (phase === 'pylons' ? f.c3_overload || C.pylons() >= 3 : phase === 'bleed' ? !!f.c3_bleed : f.c3_turned);
    let miss = 0;
    let hp = h.hp; const tick = (s) => { P.gstep(s); out.t += s; if (h.hp < hp) out.hurt += hp - h.hp; hp = h.hp; };
    const idle = () => { for (let w = 0; w < 300 && G.ball.state !== 'idle'; w++) tick(DT); };
    for (let k = 0; k < 200 && !done() && !h.dead && out.t < maxT; k++) {
      if (G.state !== 'play') { P.settle(); continue; }
      idle(); const g = G.enemies.find((e) => e.id === 'guardian'); if (!g || !g.alive) break;
      if (phase === 'pylons' && C.fd?.pending?.() != null) { P.coreFeed(); continue; }   // (the guardian is down while a pylon is open)
      if (g.state !== 'stunned') {
        P.face(g.pos.x, g.pos.z, 1); P.tap('F1'); P.tap('KeyF', 0.05); out.stunThrows++;
        for (let s = 0; s < 1.3 && g.state !== 'stunned'; s += DT) tick(DT);
        // (two misses running: something stands between them — Vesk's console, a pylon: as a player, step out into the
        // open middle of the arena, toward it)
        if (g.state !== 'stunned') { if (++miss >= 2) { miss = 0; const A = g.arena; if (A) P.go((A.x0 + A.x1) / 2 + (g.pos.x - (A.x0 + A.x1) / 2) * 0.3, (A.z0 + A.z1) / 2 + (g.pos.z - (A.z0 + A.z1) / 2) * 0.3, { tol: 1.0, maxT: 3, fight: false }); } continue; }
        miss = 0; out.stuns++;
      }
      if (phase === 'pylons' && C.fd?.pending?.() != null) { P.coreFeed(); continue; }   // (EXPANSION WAVE 1, H-2: a pylon open: its box)
      if (phase === 'pylons') {
        const p = C.plates().filter((q) => !f['c3_pylon' + q.i] && f.c3_prime !== q.i).sort((a, b) => Math.hypot(a.x - h.pos.x, a.z - h.pos.z) - Math.hypot(b.x - h.pos.x, b.z - h.pos.z))[0]; if (!p) { tick(0.5); continue; }   // (the nearest plate: the walk is inside the 2.6 s window)
        P.go(p.x, p.z, { tol: 0.35, maxT: 3, fight: false }); tick(0.35); idle();   // (standing still on a plate lines him up)
      } else if (phase === 'bleed') {
        // (CHAPTER-BALANCE: the bleed valve on the deck ring, turned while the guardian is stunned: E, and the turn plays out)
        const B = G.room.bleed; if (!B) { tick(0.5); continue; }
        P.go(B.x, B.z, { tol: 0.7, maxT: 4, fight: false }); P.face(B.x, B.z, 1);
        if (P.target()?.kind === 'c3bleed') { P.tap('KeyE', 0.05); out.shots++; for (let w = 0; w < 2 / DT && h.actT > 0; w++) tick(DT); }
        tick(0.2); P.settle(); continue;
      } else {
        const tg = G.room.ballTargets.find((x) => x.coil); if (!tg) { tick(0.5); continue; }
        // (from the arena's side of the console, as a player stands to throw up at it: from beside or behind the console its
        //  panel is in the way. The bleed valve, CHAPTER-BALANCE, leaves him off to the console's side)
        const A = G.enemies.find((e) => e.id === 'guardian')?.arena, cx = A ? (A.x0 + A.x1) / 2 : h.pos.x, cz = A ? (A.z0 + A.z1) / 2 : h.pos.z;
        const dc = Math.hypot(cx - tg.x, cz - tg.z) || 1, sx = tg.x + (cx - tg.x) / dc * 4, sz = tg.z + (cz - tg.z) / dc * 4;
        if (Math.hypot(sx - h.pos.x, sz - h.pos.z) > 1.5) P.go(sx, sz, { tol: 1.0, maxT: 3, fight: false });
        idle(); P.face(tg.x, tg.z, 1);
      }
      P.tap('KeyF', 0.05); out.shots++; tick(1.4); P.settle();
    }
    out.t = +out.t.toFixed(1); P.note(`core fight (${phase}): ` + JSON.stringify(out)); return out;
  };
  // EXPANSION WAVE 1 (H-2, story/relays.js): the open pylon's junction box, by input, as a player who heard its ally:
  // LIGHTHOUSE three dials to the box's own code (fd.rules: sun, wave, star since PX-612 #2); MAINS the wheel a notch a turn until the needle is between the marks, then
  // let it settle; MILLS the ball at the flywheel as its mark comes up toward the top (from 3 m in front of it)
  P.coreFeed = ({ tries = 40 } = {}) => {
    const h = hero(), C = G.story.cur, fd = C.fd, box = fd?.pending?.(), out = { box, presses: 0, throws: 0 };
    if (box == null) return out;
    const { CODE, NEEDLE, FLY } = fd.rules;
    P.settle(); fd.ensure();
    // (CLOSEUP-613 wave 2: E at the box opens its close-up on the part pressed: that part used once by the screen's own
    //  key, then Esc, so each press is still one turn with the world running between them, as at the box itself)
    const press = () => { P.tap('KeyE', 0.05); out.presses++; for (let w = 0; w < 120 && (h.actT > 0 || h.steer); w++) G.step(DT); P.settle(); if (G.closeup613) { out.closeups = (out.closeups || 0) + 1; P.cu(); P.cuClose(); P.settle(); } };
    const stand = (q, a) => { if (Math.hypot(h.pos.x - q.x, h.pos.z - q.z) > 0.2) P.go(q.x, q.z, { tol: 0.15, maxT: 10, fight: false }); P.face(a.x, a.z, 1); };
    for (let k = 0; k < tries && fd.pending() === box && !h.dead; k++) {
      const B = fd.boxes[box], st = fd.box[box];
      if (st.busy || G.state !== 'play') { G.step(0.2); P.settle(); continue; }
      if (box === 0) {
        const j = st.dials.findIndex((v, i) => v !== CODE[i]); if (j < 0) { G.step(0.3); continue; }
        const d = fd.dialAt(B, j); stand(B.dialFront[j], d);
        const tg = P.target(); if (tg?.kind === 'fd_dial' && Math.hypot(tg.x - d.x, tg.z - d.z) < 0.1) press(); else { G.step(0.2); P.note('coreFeed: dial ' + j + ' prompt ' + (tg?.kind || 'none')); }
      } else if (box === 1) {
        const w = fd.wheelAt(B); stand(B.wheelAt, w);
        if (st.p < NEEDLE.lo - 1e-6) { if (P.target()?.kind === 'fd_wheel') press(); else G.step(0.2); }
        else { for (let w2 = 0; w2 < 4 / DT && fd.pending() === box; w2++) G.step(DT); P.settle(); }
      } else {
        const tg = B.target, dx = B.front.x - tg.x, dz = B.front.z - tg.z, d = Math.hypot(dx, dz) || 1, sx = tg.x + dx / d * 3, sz = tg.z + dz / d * 3;
        if (Math.hypot(h.pos.x - sx, h.pos.z - sz) > 0.4) P.go(sx, sz, { tol: 0.3, maxT: 10, fight: false });
        P.face(tg.x, tg.z, 1); if (h.behaviour !== 'normal') P.tap('F1');
        for (let w = 0; w < 90 && G.ball.state !== 'idle'; w++) G.step(DT);
        for (let w = 0; w < 8 / DT && !(st.brakeT < 0 && st.slipT <= 0 && st.ang > 0.75 && st.ang < 1.15); w++) G.step(DT);
        P.tap('KeyF', 0.05); out.throws++; G.step(1.6); P.settle();
      }
    }
    P.note('core feed: ' + JSON.stringify({ ...out, done: fd.pending() !== box })); return { ...out, done: fd.pending() !== box };
  };
  // the spaceship between the planets (travel.js, PLANET-1): to the pad's travel point, E, the menu's one stop
  P.shipTo = (pid) => {
    const p = G.travel?.points?.[pid]; if (!p) return { r: 'no point ' + pid };
    const L = p.landing || p, mx = (p.x + L.x) / 2, mz = (p.z + L.z) / 2;
    const where = P.sceneOf(mx, mz); if (where !== P.here()) P.enter(where, { run: true });
    P.go(mx, mz, { tol: 1.0, run: true }); P.face(p.x, p.z);
    const tg = P.target(); if (tg?.kind !== 'isleShuttle') return { r: 'no prompt: ' + (tg?.kind || 'none'), room: P.here() };
    P.tap('KeyE', 0.1); G.step(0.2); if (G.state !== 'shop') { P.settle(); return { r: 'no menu: ' + G.state, room: P.here() }; }
    const r = P.menuPick(0); P.settle(30); return { ...r, room: P.here() };
  };
  P.flyTo = (i) => { P.talk('hesk', { run: true }); if (G.state !== 'shop') { P.tap('KeyE', 0.1); P.settle(); } const r = P.menuPick(i); P.settle(30); return { ...r, room: G.room?.id ?? 'citadel' }; };
  // a ball target: throw from up to six spots around it (r metres off) until it is done
  P.hitTarget = (tg, r = 4, { run = true, maxT = 60, fight = true, tries = 6 } = {}) => { for (let k = 0; k < tries && !tg.done && !hero().dead; k++) { const a = k * 1.05; P.go(tg.x - Math.sin(a) * r, tg.z - Math.cos(a) * r, { tol: 0.8, run, maxT, fight }); P.settle(); if (hero().dead) break; P.tap('F1'); P.throwAt(tg.x, tg.z); P.settle(); } return tg.done; };
  // Zeelich's old mill: its stair-stones (millTop.stones, 1.09 m apart since CONTROL-FEEL) spiral up — jumps (Athletic),
  // stepping to the middle of each stone first and letting go of Up in the air so he doesn't overshoot; then the hop
  // onto the gallery (millTop.landing)
  P.climbOldMill = () => {
    const h = hero(), mt = G.rooms.zeelich.millTop, cx = mt.x, cz = mt.z - 3.3, out = [], S = mt.stones, n = S.length;
    const rise = S[1].y - S[0].y;
    const st = (k, r = 3.475) => { const s = S[k], a = Math.atan2(s.x - cx, s.z - cz); return { x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r, top: s.y }; };
    const a0 = Math.atan2(S[0].x - cx, S[0].z - cz) - 0.6;
    for (let attempt = 0; attempt < 3 && h.pos.y < mt.y - 0.3; attempt++) {
      P.go(cx + Math.sin(a0) * 6, cz + Math.cos(a0) * 6, { tol: 0.6, run: true });
      for (let k = 0; k < n; k++) {
        const s = st(k, k ? 3.3 : 3.475); let y = 0;
        for (let tries = 0; tries < 3; tries++) {
          if (k > 0 && Math.abs(h.pos.y - (s.top - rise)) < 0.2) { const c = st(k - 1); P.go(c.x, c.z, { tol: 0.2, maxT: 4, fight: false }); }
          y = P.hopTo(s.x, s.z, s.top, { walk: k === 0 || h.pos.y < S[0].y - rise + 0.5, brake: k ? 1.2 : 0.5 });
          if (Math.abs(y - s.top) < 0.3 || h.pos.y < s.top - rise - 0.05) break;
        }
        out.push(y); if (Math.abs(y - s.top) > 0.3) break;
      }
      if (Math.abs(h.pos.y - S[n - 1].y) < 0.3) { const c = st(n - 1); P.go(c.x, c.z, { tol: 0.2, maxT: 4, fight: false }); out.push(P.hopTo(mt.landing.x, mt.landing.z, mt.y, { walk: false, brake: 1.2 })); }
    }
    return { heights: out, y: +h.pos.y.toFixed(2), top: h.pos.y > mt.y - 0.3 };
  };
  // athletic jump onto a raised spot (a stepping stone): line up 1.6 m short of its centre, run at it, jump (Space)
  // and wait for the landing. Returns the height reached.
  // pre: how long Up is held before Space (the run-up's speed sets the hop's length: a jump carries on in the air;
  // a hop across a gap onto a small stone wants ~0.25 s — CONTROL-FEEL)
  P.hopTo = (x, z, top, { from = 1.7, walk = true, brake = 0.5, pre = 0.12 } = {}) => {
    const h = hero();
    if (h.behaviour !== 'athletic') P.tap('F2');
    const a = Math.atan2(x - h.pos.x, z - h.pos.z);
    const sx = x - Math.sin(a) * from, sz = z - Math.cos(a) * from;
    if (walk && Math.hypot(h.pos.x - sx, h.pos.z - sz) > 0.6 && Math.abs(h.pos.y - top) > 0.3) P.go(sx, sz, { tol: 0.4, maxT: 20, run: true });
    P.face(x, z);
    keys.add('ArrowUp'); G.step(pre); P.tap('Space', 0); keys.add('ArrowUp');
    let t = 0, air = false;
    while (t < 2.5) { G.step(DT); t += DT; if (!h.onGround) air = true; if (air && h.onGround) break;
      // over the target: stop pushing forward so he doesn't run off its far side
      // (letting go of Up in the air brakes: about 1 m more at a run, so a short hop lets go early: brake ≈ 1)
      if (Math.hypot(h.pos.x - x, h.pos.z - z) < brake) keys.delete('ArrowUp'); }
    P.release(); G.step(0.2);
    return +h.pos.y.toFixed(2);
  };
  // sneak to a point past a watcher (a guard with a vision cone): move while he looks away or is far, crouch (hold
  // Space in Discreet) and wait while he looks this way. w: the Watcher (G.story.cur.watcher)
  P.sneakTo = (x, z, w, { tol = 0.8, maxT = 120 } = {}) => {
    const h = hero(); let t = 0;
    const sees = (px, pz, slack = 0.35) => {
      const n = w.npc, dx = px - n.pos.x, dz = pz - n.pos.z, d = Math.hypot(dx, dz);
      if (d > w.range + 1.5) return false;
      return Math.abs(norm(Math.atan2(dx, dz) - n.angle)) < w.fov + slack && PH.lineOfSight(n.pos.x, n.pos.y + 1.6, n.pos.z, px, h.pos.y + 1.2, pz);
    };
    let plan = P.plan(x, z, { tol: tol * 0.6 }), wi = 1;
    while (t < maxT) {
      if (Math.hypot(h.pos.x - x, h.pos.z - z) <= tol) { P.release(); return { r: 'arrived', t }; }
      if (G.state !== 'play' || G.trans) { P.release(); return { r: 'state:' + G.state, t }; }
      while (wi < plan.pts.length - 1 && Math.hypot(plan.pts[wi].x - h.pos.x, plan.pts[wi].z - h.pos.z) < 0.45) wi++;
      const wpt = plan.pts[Math.min(wi, plan.pts.length - 1)];
      const ahead = { x: h.pos.x + (wpt.x - h.pos.x) * 0.5, z: h.pos.z + (wpt.z - h.pos.z) * 0.5 };
      keys.clear();
      if (w.active && (sees(h.pos.x, h.pos.z) || sees(ahead.x, ahead.z) || w.suspicion > 0.15)) { keys.add('Space'); G.step(DT); t += DT; continue; }
      const diff = norm(Math.atan2(wpt.x - h.pos.x, wpt.z - h.pos.z) - h.angle);
      if (diff > 0.1) keys.add('ArrowLeft'); else if (diff < -0.1) keys.add('ArrowRight');
      if (Math.abs(diff) < 0.32) keys.add('ArrowUp');
      G.step(DT); t += DT;
    }
    P.release(); return { r: 'timeout', t };
  };
  // a menu (shop, Hesk's flights): click its item as a player does
  P.menuPick = (i) => { const el = document.querySelector(`#shop .item[data-i="${i}"]`); if (!el) return { r: 'no item ' + i, state: G.state }; el.click(); G.step(0.2); P.settle(); return { r: 'picked', state: G.state }; };
  // FERRYTICKET-2112: a harbour crossing as a player buys it (the stop's E only reads its board): at Citadel with the
  // office open, Ines's counter sells the ticket (her menu: the place) and Marlo at the gangway takes it; on the far
  // side (and with the office shut) Marlo sells the crossing himself. He must be in the stop's region. to: a travel
  // point's id. settle false: returns once the crossing has begun (the film or the fade running), for the caller to
  // play or skip. Returns { r: 'boarded' | why not, items: the places the seller's menu offered, via }
  P.ferryTicket = (from, to, { settle = true } = {}) => {
    const FT = G.story?.fticket, p = G.travel?.points?.[from], q = G.travel?.points?.[to];
    if (!FT || !p || !q) return { r: 'no ticket flow' };
    const label = FT.label({ point: q }), items = () => [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span')?.textContent || b.textContent);
    const click = (want) => { const it = items(), i = it.findIndex((x) => x === want); if (i < 0) return false; document.querySelector(`#shop .item[data-i="${i}"]`).click(); G.step(0.2); return true; };
    const read = () => { for (let k = 0; k < 60 && G.state === 'dialog'; k++) { P.fits(); P.tap('KeyE', 0.12); } };
    const out = { via: [], items: null };
    const key = { desert_ferry: 'ft_desert', p68_pier: 'ft_p68' }[to];
    if (from === 'citadel_ferry' && FT.officeOpen() && !(G.flags[key] > 0)) {
      // (Ines is placed when her office is built: walked into, by its door, as a player goes in to buy)
      if (!P.npc('ines')?.present) P.enter('ticket');
      const r = P.talk('ines'); out.via.push('ines');
      if (G.state !== 'shop') return { ...out, r: 'ines: no menu (' + r.r + ', ' + G.state + ')' };
      out.items = items();
      if (!click(label)) { document.querySelector('#shop .leave')?.click(); P.settle(); return { ...out, r: 'ines: no ' + label }; }
      P.settle();
    }
    const n = P.npc('ft_hand');
    if (!n?.present) return { ...out, r: 'no deckhand' };
    // (from Ines's counter: out of the office first, as P.talk goes where someone is)
    const where = P.sceneOf(n.pos.x, n.pos.z);
    if (where !== P.here()) { const e = P.enter(where); if (P.here() !== where) return { ...out, r: 'cannot reach ' + where + ': ' + e.r }; }
    const forHim = () => { const tg = P.target(); return tg?.kind === 'npc' && tg.id === 'ft_hand'; };
    P.go(n.pos.x, n.pos.z, { tol: 1.6, stopWhen: () => forHim() && Math.hypot(hero().pos.x - n.pos.x, hero().pos.z - n.pos.z) < 2.2 });
    P.face(n.pos.x, n.pos.z);
    for (let k = 0; k < 3 && !forHim(); k++) { P.go(n.pos.x, n.pos.z, { tol: Math.max(1.0 - k * 0.2, hero().radius + 0.5), maxT: 20 }); P.face(n.pos.x, n.pos.z); }
    if (!forHim()) return { ...out, r: 'deckhand: no prompt (' + (P.target()?.kind ?? null) + ')' };
    P.tap('KeyE', 0.1); out.via.push('ft_hand'); read();
    if (G.state === 'shop') {
      out.items = out.items || items();
      if (!click(label)) { document.querySelector('#shop .leave')?.click(); P.settle(); return { ...out, r: 'deckhand: no ' + label }; }
      read();
    }
    const going = G.state === 'cinematic' || !!G.trans || !!G.cine || (G.room?.id ?? 'citadel') === q.region;
    if (!going) return { ...out, r: 'not boarded (' + G.state + ')' };
    if (settle) P.settle();
    return { ...out, r: 'boarded' };
  };
  P.state = () => ({ state: G.state, room: G.room?.id ?? 'citadel', pos: [hero().pos.x, hero().pos.y, hero().pos.z].map((v) => +v.toFixed(2)), hp: hero().hp, chapter: G.flags.chapterKey, obj: document.querySelector('#pause-objective')?.textContent || '' });
})();
