// Shared behaviour for every chapter module. A chapter only overrides the
// hooks it needs; the Story director (index.js) routes game events to the
// current chapter and falls back to these defaults.
import { faceTalk } from './faces2412.js';
import { t } from '../i18n.js';
import { CLOVER_FULL_KASHES } from '../actors.js';
import { OBJHEAD613 } from '../objhead613.js';   // (OBJ-HEAD-613: headlines that say what to do; ?objhead613=old)
import '../text/objhead613.js';
import { nudgePolicy } from '../hint613.js';   // (FLOW-613: which timed nudges still toast)

export const SPEAKER_COLORS = {
  hero: '#8fc2ff', narrator: '#ffffff', sendell: '#bff4ff', zoe: '#ffb0d0', vesk: '#c8a8ff', baldino: '#ffd890', radio: '#a8ffb8',
  oren: '#a8d8c0',   // (OREN-GUARDIAN: celadon, his glaze)
};

export class ChapterBase {
  constructor(story) {
    this.story = story;
    this.game = story.game;
  }
  get f() { return this.game.flags; }
  // where this chapter sits in the story (set by the director): reached = this chapter or a later one
  get pos() { return this.story.chapters.indexOf(this); }
  reached(f = this.f) { return this.story.indexOf(f) >= this.pos; }
  isCur(f = this.f) { return this.story.indexOf(f) === this.pos; }

  // ---- defaults (override in chapters)
  npcDefs() { return []; }
  enemyDefs() { return []; }
  decorate() {}
  // LAZY-REGIONS: decorate() runs again after each area's build (src/main.js regionBuilt); a part made once is not
  // made again
  once(k) { const s = (this._dec ??= new Set()); if (s.has(k)) return false; s.add(k); return true; }
  begin() {}                      // called once when the chapter starts
  place() { return undefined; }   // (npcId) → {x,z,a,anim,room} | null (absent) | undefined (leave as is)
  doors() { return []; }
  exitTo() { return null; }
  canExit() { return true; }
  interactables() {}
  interact() { return false; }
  talk() { return false; }
  // TALK-ORDER (the user, 24.11): this chapter's own talk with the person `id` that moves the chapter on, still to be
  // had (its talk() would play it now). A repeat or idle line is not pending. The side stories' gifts, thank-yous and
  // payments wait behind it for the next talk (ownFirst, Story.ownTalkFirst). A chapter that gives a gift-giver a story
  // talk declares it here (the givers: kit2b, kit2, arsenal, kesh, zeelife, islandpeople, shops, purposes, workshop, sewers).
  pendingTalk() { return false; }
  // (a giver's hook, before its gift plays: true = the chapter's own pending talk played instead; the gift waits)
  ownFirst(npc) { return !!this.story.ownTalkFirst?.(npc); }
  ballHit() { return false; }
  ballTargets() { return []; }
  update() {}
  objective() { return ''; }
  // FLOW-613: the journal's Hint for the step in hand (hint613.js: { id, dir, place|places, sol, mark }), or null for the
  // generic one (the objective's open step, its star, a nudge's line)
  hint() { return null; }
  markers() { return []; }
  onEnterRoom() {}
  onExitRoom() {}
  applyFlags() {}
  journal() { return []; }        // [{key, done}] lines for the journal screen
  items() { return []; }          // [{id, icon, n?}] items carried from this chapter
  // END-RESUME (LBA3-RUN progression): a chapter's end is saved (its flag, then g.save) before its last film or loading
  // card, and the next chapter saves only once it has begun. A load of a save made in between (Save & quit during the
  // end's film, which never saves half a film; the tab closed under the loading card) stood in the old chapter with its end
  // done: its trigger and prompt gone, no way on. endSaved() says this chapter's end was reached; at the first frame of
  // play after a load the Story then plays the way on (resumeEnd: by default the scene change to the next chapter).
  // Chapters that resume their end themselves (chapter 2's console, steam's and the evacuation's boarding prompts,
  // throttle, Ballastra, the House of Balances, the Cradles, chapter 9's thread) keep false.
  endSaved() { return false; }
  resumeEnd() { const g = this.game; g.startTransition(() => this.story.nextChapter(), this.story.nextAreas()); }

  // ---- helpers
  speaker(id) {
    const g = this.game;
    if (id === 'hero') return g.hero;
    // (P152: while the player plays her — Zoé's segments — her lines are his body's: her own NPC is hidden meanwhile)
    if (g.hero?.body && g.hero.body === id) return g.hero;
    return g.npcs.find((n) => n.def.id === id && n.present) || g.npcs.find((n) => n.def.id === id) || null;
  }
  npc(id) { return this.game.npcs.find((n) => n.def.id === id); }

  // A reward tossed out as pickups (a clover, a few coins): owed under `flag` (saved with the game) until picked up,
  // so a save made before he collects it doesn't lose it (Game.collect counts it down).
  reward(flag, type, n, x, y, z, opts = {}) {
    this.f[flag] = (this.f[flag] || 0) + n;
    for (let i = 0; i < n; i++) this.game.pickups.spawn(type, x, y, z, { ...opts, owe: flag });
  }
  // A reward's clover leaf (CLOVER-BALANCE, the one rule: actors.js): the leaf and its toast, or at the cap
  // CLOVER_FULL_KASHES kashes and theirs. True: a leaf given.
  giveClover(toastKey = 'toast_clover_found', vars = undefined) {
    const g = this.game, h = g.hero, got = h.gainClover();
    g.hud.toast(got ? toastKey : 'toast_clover_kashes', got ? vars : { n: CLOVER_FULL_KASHES });
    g.hud.stats?.(h);
    return got;
  }
  // After a load: what is still owed and isn't lying in the world any more is given straight away, with a toast.
  settleOwed(flag, type, value = 1, toastKey = null) {
    const g = this.game, n = this.f[flag] || 0;
    if (n <= 0 || g.pickups.list.some((p) => p.owe === flag)) return false;
    delete this.f[flag];
    const h = g.hero;
    if (type === 'coin') h.coins += n * value;
    else if (type === 'clover') {
      // (CLOVER-BALANCE: a leaf that no longer lies anywhere is a reward: at the cap it pays its kashes, actors.js)
      let paid = 0;
      for (let i = 0; i < n; i++) if (!h.gainClover()) paid += CLOVER_FULL_KASHES;
      if (paid) { g.hud.toast('toast_clover_kashes', { n: paid }); if (paid === n * CLOVER_FULL_KASHES) return true; }
    }
    if (toastKey) g.hud.toast(toastKey, { n: n * value });
    return true;
  }

  // A nudge for a stuck player (HINTS-LESS): its toast comes only after `after` seconds of play during which `stuck`
  // held all along, and once per session. A player who works it out never sees it. (Called from update(dt).)
  nudge(dt, id, stuck, after, key, vars) {
    const g = this.game, N = (this._nudges ||= {});
    // (FLOW-613: while its stuck condition holds, its line is the journal's Hint for this moment (hint613.js), at once and
    //  on request; the timed toast below is as it was)
    if (stuck) this.story.h613?.nudgeLive(id, key, vars);
    if (N[id] === -1) return;
    if (!stuck) { N[id] = 0; return; }
    if (g.state !== 'play' || g.trans) return;
    N[id] = (N[id] || 0) + (dt || 0);
    if (N[id] >= after) {
      N[id] = -1;
      // (FLOW-613 wave 3: a hint is never pushed after a time alone; an evidence nudge gives the one offer instead)
      const p = nudgePolicy(id);
      if (p === 'offer') this.story.h613?.offer();
      else if (p !== 'quiet') g.hud.toast(key, vars);
    }
  }

  // Run a conversation between several speakers: [[speakerId, textKey], ...]. `onLine(i, speakerId, textKey)` is called
  // as each line is about to be said (a camera beat letting go before the radio's lines, say); it changes nothing else.
  chain(lines, done, onLine) {
    const g = this.game, near = faceTalk(this, lines);   // (FACES-2412: the talks taken near the faces)
    const next = (i) => {
      if (i >= lines.length) { near?.close(); done?.(); return; }
      const [id, key] = lines[i];
      near?.say(i, id);
      onLine?.(i, id, key);
      const sp = this.speaker(id);
      const name = id === 'narrator' ? '' : 'n_' + (id === 'hero' ? 'hero' : id);
      const text = Array.isArray(t(key)) ? t(key) : [t(key)];
      // everyone else in the conversation turns toward whoever speaks
      for (const [oid] of lines) {
        const o = this.speaker(oid);
        if (o && o !== sp && sp && o !== g.hero) o.listenTo = sp;
      }
      if (sp && sp !== g.hero) sp.talking = true;
      g.say(name, text, () => {
        if (sp && sp !== g.hero) sp.talking = false;
        if (i + 1 >= lines.length) for (const [oid] of lines) { const o = this.speaker(oid); if (o && o !== g.hero) o.listenTo = null; }
        next(i + 1);
      }, sp, SPEAKER_COLORS[id], { more: i + 1 < lines.length });   // (more: a line follows: P116's remarks keep the box)
    };
    next(0);
  }

  // GUIDE (the campaign): the objective's place as a gold star on the holomap and the minimap, in whatever region it is
  // (the maps draw a star only on the region it lies in). Chapters 1, 2 and 8 had stars on Citadel; the chapters away from
  // it had none. markers() runs every frame: it reads areas with regions.built (never builds) and people only when present.
  star(p) { return p && Number.isFinite(p.x) && Number.isFinite(p.z) ? { x: p.x, z: p.z, kind: 'star', color: '#ffcf4a', r: 7, edge: true, ...(p.glintAt ? { glintAt: p.glintAt } : {}) } : null; }   // (glintAt: where on the thing its glint shows, goalglow2212.js)
  starNpc(id) { const n = this.npc(id); return n?.present ? this.star(n.pos) : null; }
  stars(...ps) { return ps.flat().map((p) => (p && p.kind === 'star' ? p : this.star(p))).filter(Boolean); }

  // objective line helpers
  goal(key, p) { return `<b>${t(key, p)}</b>`; }
  sub(ok, key, p) { return `<span class="s ${ok ? 'ok' : ''}">◆ ${t(key, p)}</span>`; }
  // OBJ-HEAD-613: the switch (false with ?objhead613=old), and an objective's headline changed for another line, its steps kept
  get oh() { return OBJHEAD613; }
  rehead(html, from, to, p) { const a = this.goal(from); return html && html.startsWith(a) ? this.goal(to, p) + html.slice(a.length) : html; }
}
