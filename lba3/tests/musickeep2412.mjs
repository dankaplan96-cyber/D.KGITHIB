// MUSICKEEP-2412 (docs/lba-maturity/MUSICKEEP-2412.md): the same music with fewer pieces decoded. On the real audio clock, the new way
// and `?musickeep=old` one after the other, the same steps:
//   1. from the town's music to the open island's and back, ten times: no piece decoded a second time, never more held than the old way;
//      each change on a bar line of the old piece; a fight right after the tenth: its music comes as soon as before;
//   2. a fight longer than a piece is resumed (150 s, the clock of the piece moved back): the next piece comes as soon as before after it;
//   3. indoors, two pieces played to their ends (a loop, then one with an ending): the next one starts on time, no gap;
//   4. outdoors, a piece played to its end: the silence, then the next from its first bar, on time.
//   5. a piece that is not there yet (its decoding held back 5 s at a crossing, 22 s at a loop's end indoors): the old one plays on.
//   6. the size of the script memory: read once in a second of short frames, again at a long one, whose collection is still named.
// Not a listening test. Parts by number (3 4), RATE=4 for a slowed page, ONLYNEW=1.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)).map(Number), on = (n) => !only.length || only.includes(n), RATE = +(process.env.RATE || 1), R = {};
for (const way of process.env.ONLYNEW ? ['new'] : ['new', 'old']) {
  const { browser, page } = await launch(), r = (R[way] = {}), ev = (f, a) => page.evaluate(f, a);
  await open(page, `?nocine${way === 'old' ? '&musickeep=old' : ''}`); await menu(page, 'new');
  await page.waitForFunction(() => game.audio.ctx && game.audio.music.manifest && Object.keys(game.audio.music.manifest.tracks).length, null, { timeout: 60000 });
  if (RATE > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await ev(() => {
    const G = game, A = G.audio, M = A.music, W = (window.W = { dec: [], seen: [], held: 0, sum: 0, n: 0, sec: (s) => new Promise((f) => setTimeout(f, s * 1000)), t: () => A.ctx.currentTime });
    M.rand = () => 0; M.gapRange = [20, 20];                                  // (each list's first piece first)
    const load = M.load; M.load = function (n, own) { const had = this.buffers.has(n), t0 = performance.now(), p = load.call(this, n, own); if (!had) { const d = { n, at: +W.t().toFixed(1), ms: null }; W.dec.push(d); p.then(() => { d.ms = Math.round(performance.now() - t0); }); } return p; };
    W.slow = 0; const dec = A.ctx.decodeAudioData; A.ctx.decodeAudioData = function (ab, ok, no) { return dec.call(this, ab, (b) => (W.slow ? setTimeout(() => ok(b), W.slow * 1000) : ok(b)), no); };
    const known = new Set();
    setInterval(() => {
      for (const v of M.voices) if (!known.has(v)) { known.add(v); W.seen.push({ n: v.name, start: v.start, offset: v.offset, v }); }
      const B = new Set(M.voices.map((v) => v.src.buffer)); for (const b of M.buffers.values()) if (b.buf) B.add(b.buf);
      let s = 0; for (const b of B) s += b.length * b.numberOfChannels * 4; W.held = Math.max(W.held, s); W.sum += s; W.n++;
    }, 50);
    W.reset = () => { W.dec.length = 0; W.seen.length = 0; W.held = W.sum = W.n = 0; };
    W.heldNow = () => ({ most: Math.round(W.held / 1e6), mean: Math.round(W.sum / Math.max(1, W.n) / 1e6) });
    W.voice = async (n, s = 30) => { for (const e = performance.now() + s * 1000; performance.now() < e; await W.sec(0.05)) { const x = [...W.seen].reverse().find((q) => q.n === n && !q.v.stopping); if (x) return x; } return null; };
    W.threat = (k) => { clearInterval(W.iv); W.iv = setInterval(() => A.setCombat(k), 100); return W.t(); };
    // back to quiet, then the town's music from its first bar, settled
    W.town = async () => { clearInterval(W.iv); M.combat = false; M.threatT = 0; if (G.room) G.exitRoom({ x: 0, z: 0 }, true, true); A.setPlace('island'); A.setMood('citadel'); await W.voice('village'); await W.sec(7); };
  });
  await ev(async () => { await W.sec(1); await W.town(); });
  if (on(1)) r.cross = await ev(async (times) => {
    const A = game.audio, M = A.music; W.reset(); const off = [], wait = [];
    M._entry = () => 0;
    for (let i = 0; i < times; i++) {
      const to = i % 2 ? 'citadel' : 'island', t = W.t(), n = W.seen.length; A.setMood(to);
      for (let k = 0; k < 200 && !W.seen.slice(n).length; k++) await W.sec(0.05);
      const x = W.seen[n]; off.push(M.lastBarSwitch?.offBar); wait.push(x ? +(x.start - t).toFixed(2) : null); if (i < times - 1) await W.sec(6.5);
    }
    const c = { times, off, wait, dec: W.dec.map((d) => d.n), held: W.heldNow() };
    const t = W.threat(1), f = await W.voice('combat'); c.fight = f && +(f.start - t).toFixed(2); W.threat(0); for (let k = 0; k < 200 && M.combat; k++) await W.sec(0.1); await W.sec(3); clearInterval(W.iv);
    return c;
  }, way === 'old' ? 4 : 10);
  if (on(2)) r.long = await ev(async () => {
    const A = game.audio, M = A.music; await W.town(); W.reset(); const p = M._current().name;
    W.threat(1); await W.voice('combat'); await W.sec(4); const s = M.resume.get(p); s.at -= 137; await W.sec(5); const early = W.dec.map((d) => [d.n, d.ms]); s.at -= 20;
    const n = W.seen.length; W.threat(0); while (M.combat) await W.sec(0.01); const t = W.t(); for (let k = 0; k < 200 && !W.seen.slice(n).length; k++) await W.sec(0.05);
    const x = W.seen[n]; clearInterval(W.iv); return { piece: p, early, next: x?.n, late: x && +(x.start - t).toFixed(2) };
  });
  if (on(3)) r.indoors = await ev(async () => {
    const G = game, M = G.audio.music; W.reset(); M._entry = (info) => M._endPos(info) - 24;
    G.enterRoom('zeelich', null, true); G.enterRoom('upper', null, true); const o = [];
    let a = await W.voice('zeelich'); const first = a.n;
    for (const nx of ['zeelich_b', 'zeelich']) { await W.sec(1); const end = a.v.passEndT; W.seen.length = 0; const b = await W.voice(nx, 40); const d = W.dec.filter((q) => q.n === nx).pop(); o.push({ from: a.n, to: b?.n, loop: a.v.info.loop, gap: b && +(b.start - end).toFixed(2), decodedBefore: d && +(end - d.at).toFixed(1), ms: d?.ms }); a = b; if (!b) break; }
    return { first, o, held: W.heldNow() };
  });
  if (on(4)) r.outdoors = await ev(async () => {
    const G = game, M = G.audio.music; delete M._entry; const e = M._entry; M._entry = function (info, mode) { return mode === 'top' ? e.call(this, info, mode) : this._endPos(info) - 10; };
    M.resume.clear(); for (const L of M.lists.values()) { L.started = false; L.idx = 0; L.gapUntil = 0; } W.reset();
    clearInterval(W.iv); if (G.room) G.exitRoom({ x: 0, z: 0 }, true, true); G.audio.setPlace('island'); G.audio.setMood('citadel');
    const a = await W.voice('village'); const L = M.lists.get('citadel'); for (let k = 0; k < 400 && !L.gapUntil; k++) await W.sec(0.05); const at = L.gapUntil, b = await W.voice('village_b', 45), d = W.dec.filter((q) => q.n === 'village_b').pop();
    return { from: a?.n, to: b?.n, offset: b?.offset, late: b && +(b.start - at).toFixed(2), decodedBefore: d && +(at - d.at).toFixed(1), ms: d?.ms, held: W.heldNow() };
  });
  if (on(5) && way === 'new') r.late = await ev(async () => {
    const G = game, A = G.audio, M = A.music, loud = () => M.voices.reduce((s, v) => s + v.gain.gain.value ** 2, 0), o = {};
    delete M._entry; M._entry = () => 0; M.resume.clear(); for (const L of M.lists.values()) { L.started = false; L.idx = 0; L.gapUntil = 0; } await W.town(); await W.sec(1);
    M.buffers.delete('island'); W.slow = 5; W.reset(); let low = 9; const iv = setInterval(() => { low = Math.min(low, loud()); }, 20), t = W.t(); A.setMood('island'); const x = await W.voice('island'); await W.sec(3.5); clearInterval(iv);
    o.cross = { came: x && +(x.start - t).toFixed(1), quietest: +low.toFixed(2) }; W.slow = 0; await W.sec(1);
    M._entry = (info) => M._endPos(info) - 24; G.enterRoom('zeelich', null, true); G.enterRoom('upper', null, true); const a = await W.voice('zeelich'); M.buffers.delete('zeelich_b'); W.slow = 22; await W.sec(4);
    let q = 9, stop = 0; const end = a.v.passEndT; for (let k = 0; k < 2000 && !a.v.stopping; k++) { q = Math.min(q, loud()); await W.sec(0.02); } stop = W.t(); const there = !!M.buffers.get('zeelich_b')?.buf, b = await W.voice('zeelich_b'); W.slow = 0;
    o.end = { wentOn: +(stop + 6 - end).toFixed(1), quietest: +q.toFixed(2), thereWhenItEnded: there, gap: b && +(b.start - stop - 6).toFixed(2) }; return o;
  });
  if (on(6) && way === 'new') r.heap = await ev(() => {
    const G = game; let reads = 0, v = 200 * 1048576; Object.defineProperty(performance, 'memory', { configurable: true, get() { reads++; return { usedJSHeapSize: v }; } });
    G.heapFell(performance.now(), true); reads = 0; const o = {}, last = () => G.perf.buf.reduce((a, b) => (b.end >= a.end ? b : a));
    const t0 = performance.now(); for (let i = 0; i < 30; i++) G.advance(1 / 60); o.short = reads; o.s = +((performance.now() - t0) / 1000).toFixed(1); v = 100 * 1048576; reads = 0; G.advance(0.05); o.long = reads; o.why = last().why || ''; G.advance(0.05); o.after = last().why || ''; delete performance.memory; return o;
  });
  await browser.close();
}
const { new: N, old: O } = R; console.log(JSON.stringify(R));
const most = (a) => Math.max(...a.filter((x) => x != null));
if (N.cross) {
  const c = N.cross, o = O?.cross, twice = c.dec.filter((n, i) => c.dec.indexOf(n) !== i);
  check(`1. ten times between the town and the open island: every piece came, no piece was decoded a second time${o ? ` (the old way: ${o.dec.length} in ${o.times} crossings)` : ''}`, c.wait.every((x) => x != null) && !twice.length && c.dec.length <= 1 && (!o || o.dec.length > o.times), c, o);
  check('1. each change began on a bar line of the old piece', most(c.off) < 0.12, c.off);
  if (o) check('1. never more held than the old way at its most, and less on average', c.held.most <= o.held.most && c.held.mean < o.held.mean, c.held, o.held);
  check(`1. a fight just after the last crossing: its music starts as soon as before (${c.fight} s after the first threat${o ? `, the old way ${o.fight} s` : ''})`, c.fight != null && c.fight < 1.7 && (!o || c.fight < o.fight + 0.25), c.fight, o?.fight);
}
if (N.long) check(`2. a fight longer than a piece is resumed: the next piece was ready before it ended, and came ${N.long.late} s after it${O ? ` (the old way ${O.long.late} s)` : ''}`, N.long.next && N.long.next !== N.long.piece && N.long.early.some(([n, ms]) => n === N.long.next && ms != null) && N.long.late < 0.3, N.long, O?.long);
if (N.indoors) for (const [i, x] of N.indoors.o.entries()) check(`3. indoors, ${x.from}${x.loop ? ' (a loop)' : ' (with an ending)'} played to its end: ${x.to} starts on time (${x.gap} s from the end), decoded ${x.decodedBefore ?? '-'} s before it`, x.to && Math.abs(x.gap) < 0.35 && (!O || Math.abs(x.gap) < Math.abs(O.indoors.o[i].gap) + 0.15), x, O?.indoors.o[i]);
if (N.indoors) check('3. both ends were reached', N.indoors.o.length === 2, N.indoors);
if (N.outdoors) check(`4. outdoors, after the silence the next piece from its first bar on time (${N.outdoors.late} s), decoded ${N.outdoors.decodedBefore} s before`, N.outdoors.to && N.outdoors.offset === 0 && Math.abs(N.outdoors.late) < 0.35, N.outdoors, O?.outdoors);
if (N.late) {
  check('5. a crossing to a piece that needs 5 s: the old one plays on until it comes, never a silence', N.late.cross.came >= 5 && N.late.cross.quietest > 0.8, N.late.cross);
  check("5. a loop's end indoors, the next piece not there: it goes round on until it is, then the change as always", N.late.end.thereWhenItEnded && N.late.end.wentOn > 2 && N.late.end.quietest > 0.8 && Math.abs(N.late.end.gap) < 0.35, N.late.end);
}
if (N.heap) check('6. the size of the script memory: read at most once a second in short frames, again at a long one, and the collection is named there', N.heap.short <= 1 + N.heap.s && N.heap.long === 1 && /GC −100 MB/.test(N.heap.why) && !/GC/.test(N.heap.after), N.heap);
await done();
