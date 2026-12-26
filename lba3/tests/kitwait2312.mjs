// KITWAIT-2312 (src/game/fetchretry.js kitRetry): a kit's file that an area's loading card waits for. Four tries, and an end in
// time: `limit` ms with nothing coming in at all. Node only, with a stand-in for fetch: `node tests/kitwait2312.mjs`, some 15 s
//   1  refused twice: the third try brings it          2  refused every time: null after four tries
//   3  404: null after one                             4  never answered: null as the limit runs out, not later
//   5  slow but coming in for longer than the limit: whole, one try   6  stopped half way: asked again, whole
//   7  behind another file that is coming in (the browser sends six at a time): not given up while that one moves
import { kitRetry, KIT_QUIET } from '../src/game/fetchretry.js';
let bad = 0; const check = (n, ok, i) => { console.log(ok ? 'PASS' : 'FAIL', n, JSON.stringify(i)); if (!ok) bad++; };
const J = { a: 'é·א', n: [1, 2, 3] }, B = new TextEncoder().encode(JSON.stringify(J)), L = 2000;
const body = (gap, cut = Infinity) => new ReadableStream({ async start(c) { for (let i = 0; i < B.length; i++) { if (i >= cut) return; if (gap) await new Promise((r) => setTimeout(r, gap)); try { c.enqueue(B.slice(i, i + 1)); } catch { return; } } c.close(); } });
const never = (o) => new Promise((_, no) => o.signal.addEventListener('abort', () => no(new Error('aborted'))));
const ok = (b, o) => { const r = new Response(b); if (o) { const rd = r.body.getReader(), read = rd.read.bind(rd); const stop = never(o); stop.catch(() => {}); return { ok: true, status: 200, body: { getReader: () => ({ read: () => Promise.race([read(), stop]) }) } }; } return r; };
async function run(plan, url = 'x') { let n = 0; globalThis.fetch = async (u, o) => plan(++n, o, u); const t = performance.now(), d = await kitRetry(url, L); return { got: d ? JSON.stringify(d) === JSON.stringify(J) : null, tries: n, ms: Math.round(performance.now() - t) }; }
const no = () => { throw new TypeError('refused'); };
let r = await run((n) => (n < 3 ? no() : ok(body(0)))); check('1 refused twice: there at the third try', r.got === true && r.tries === 3, r);
r = await run(() => no()); check('2 refused every time: given up within the limit', r.got === null && r.tries >= 3 && r.ms < L + 400, r);
r = await run(() => new Response('', { status: 404 })); check('3 404: one try', r.got === null && r.tries === 1, r);
r = await run((n, o) => never(o)); check('4 never answered: given up as the limit runs out', r.got === null && r.ms > L - 900 && r.ms < L + 400, r);
r = await run((n, o) => ok(body(120), o)); check('5 slow, longer than the limit: whole, never cut', r.got === true && r.tries === 1 && r.ms > L, r);
r = await run((n, o) => ok(n === 1 ? body(0, 4) : body(0), o)); check('6 stopped half way: asked again, whole', r.got === true && r.tries === 2, r);
{ let q = 0; globalThis.fetch = async (u, o) => { if (u === 'first') return ok(body(150), o); q++; await Promise.race([new Promise((y) => setTimeout(y, 3000)), never(o)]); return ok(body(0), o); };
  const t = performance.now(), [a, b] = await Promise.all([kitRetry('first', L), kitRetry('behind', L)]); check('7 waiting behind a file that is coming in: not given up', !!a && !!b && q === 1, { tries: q, ms: Math.round(performance.now() - t) }); }
check('the end in time the game uses, in ms', KIT_QUIET > 0 && KIT_QUIET <= 60000, KIT_QUIET);
console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
