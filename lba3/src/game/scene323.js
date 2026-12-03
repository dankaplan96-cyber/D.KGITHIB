// GEN-323 (P-A of docs/lba-maturity/FEEDBACK-REGISTRY.md; rows 46, 56, 84): a save never holds half a scene.
//
// The common cause of STUCK-218 (chapter 14's plan), STUCK-237 (Mira's way down) and CH1-291 (Sendell's call): a
// story scene (a talk, a cutscene, a chapter's opening) keeps where it is only in memory, while a save made during it
// (Save & Quit over a talk, a slot save over a talk, the chapter's own save as it opens, a story step's autosave
// between a trigger and its end) kept the flags of the step after the trigger and before the scene's end. The load
// stood past the trigger, with the scene's consequences never given: no way on. Each was fixed in its own chapter.
//
// The one rule, for every chapter, scene and save:
//   - a scene begins when the game leaves play for a talk, a cutscene or a film (Game.setState), and ends at the first
//     frame back in play with no fade under way (a menu, shop or found box opened from it keeps it on);
//   - while a scene is under way, every save (the autosave, Save & Quit, a slot) holds the game as it stood when the
//     scene began: its flags as at the start of that frame (a trigger's own flag, set the moment before its scene, is
//     not kept), the people beaten, things taken and searched as then, and the place he stood in then. The load is
//     before the trigger, so the scene plays again when its trigger comes;
//   - an autosave asked for during the scene is made at its end, with what the scene gave (its consequences kept);
//   - a chapter's opening (Story.nextChapter: begin() and its held lines) is the scene from just before the chapter's
//     start, marked (flags.gen323_open): a load of a save made during the opening starts the chapter again, behind a
//     scene change, as a chapter's end leads on to it (one hook with END-RESUME: story/index.js update).
// Saves made before this have no mark: the spot fixes (STUCK-218, STUCK-237, CH1-291) still heal those.
// Cost: while no scene is under way, one pass over the flags per frame (no allocation); a copy of the save only at a
// scene's start. ?gen323=old: as before (every save takes the moment as it is).
export const GEN323_OLD = typeof location !== 'undefined' && /[?&]gen323=old\b/.test(location.search);

const SCENE = new Set(['dialog', 'cutscene', 'cinematic']);
// states a scene goes on through (a menu or a shop opened from it); any other state with no fade, film or cutscene
// under way ends it (play, the ending, game over)
const HOLD = new Set(['dialog', 'cutscene', 'cinematic', 'cinematicEnd', 'pause', 'shop', 'inventory', 'map', 'found']);
const LISTS = ['killed', 'collected', 'searched', 'brokenCrates'];
const copy = (o) => JSON.parse(JSON.stringify(o));

export class SceneSave {
  constructor(game) {
    this.g = game;
    this.live = false; this.s0 = null; this.deferred = false; this.why = '';
    this.src = null; this.sh = null; this.n = 0;   // (the flags as at the frame's start: a shallow shadow, kept up per frame)
    this.lens = null; this.at = null;   // (the lists' lengths and his room and spot at the frame's start)
    this.log = [];   // (the last scenes: kind, start, end, deferred saves; for the tests)
  }
  // once per frame, before anything of it runs (Game.frame)
  tick() {
    if (GEN323_OLD) return;
    const g = this.g;
    if (this.live) { if (!this.over()) return; this.end(); }   // (and the shadow taken up again at once: a scene next in this frame starts after this one's consequences)
    const f = g.flags;
    if (!f) return;
    if (this.src !== f) this.rebuild(f);
    else {
      const S = this.sh; let n = 0;
      for (const k in f) { n++; const v = f[k]; if (S[k] !== v) { if (!(k in S)) this.n++; S[k] = v; } }
      if (n !== this.n) this.rebuild(f);   // (a flag deleted)
    }
    const L = (this.lens ??= {});
    for (const k of LISTS) L[k] = g[k]?.length ?? 0;
    const A = (this.at ??= {}), h = g.hero;
    A.room = g.room?.id ?? null; A.x = h?.pos.x; A.z = h?.pos.z;
  }
  rebuild(f) { this.src = f; this.sh = Object.assign({}, f); this.n = Object.keys(f).length; }
  // (by the state alone, and a fade: a story's per-frame function left on in play (g.cutscene: a race, a guide walking
  //  beside him) is play, not a scene; a film has its own states)
  over() {
    const g = this.g;
    return !g.trans && !HOLD.has(g.state);
  }
  // Game.setState: a scene begins
  enter(state) {
    if (GEN323_OLD || this.live || !SCENE.has(state)) return;
    const g = this.g;
    if (!g.hero || g.state === 'title' || g.state === 'loading' || g.benching) return;
    this.begin('scene:' + state);
  }
  begin(why, { exact = false, mark = null } = {}) {
    if (GEN323_OLD || this.live) return false;
    const g = this.g;
    let s;
    try { s = copy(g.snapshot()); } catch (e) { console.warn('gen323: no snapshot', e); return false; }
    // (as at the start of this frame: a trigger's flag set the moment before its scene is not kept)
    if (!exact && this.src === g.flags && this.sh) {
      s.flags = copy(this.sh);
      const L = this.lens || {};
      if (L.killed != null) s.killed = s.killed.slice(0, L.killed);
      if (L.collected != null) s.collected = s.collected.slice(0, L.collected);
      if (L.searched != null) s.searched = s.searched.slice(0, L.searched);
      if (L.brokenCrates != null) s.crates = s.crates.slice(0, L.brokenCrates);
      const A = this.at;
      if (A && A.room !== s.room && Number.isFinite(A.x) && Number.isFinite(A.z)) { s.room = A.room; s.hero.x = A.x; s.hero.z = A.z; }
    }
    if (mark) Object.assign(s.flags, mark);
    this.live = true; this.s0 = s; this.deferred = false; this.why = why;
    this.log.push({ why, t: +(g.time || 0).toFixed(2) });
    if (this.log.length > 20) this.log.shift();
    return true;
  }
  // a scene that turned out not to be one (a chapter's start with nothing to play): no save waits on it
  cancel() { this.live = false; this.s0 = null; this.deferred = false; }
  end() {
    const g = this.g, d = this.deferred;
    this.live = false; this.s0 = null; this.deferred = false;
    const last = this.log[this.log.length - 1]; if (last) { last.end = +(g.time || 0).toFixed(2); last.deferred = d; }
    if (d && g.state !== 'gameover' && !g.hero?.dead) g.save(false);   // (the autosave asked for during it, now with its consequences)
  }
  // a load: no scene from before it goes on
  reset() { this.live = false; this.s0 = null; this.deferred = false; this.src = null; }
  // what a save writes now: the scene's start (a fresh copy), or null for the moment as it is
  held(auto) {
    if (GEN323_OLD || !this.live || !this.s0) return null;
    if (auto) this.deferred = true;
    return copy(this.s0);
  }
}
