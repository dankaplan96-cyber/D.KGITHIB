// WORLD-SENSE (P233, the user 30.11: "Chez Luc's jukebox on Citadel: is it working? if so, let me pick songs there"):
// E at the jukebox's glowing front (tavern.js R.jukebox) opens its three tunes (Old Fenn: "That jukebox plays three
// tunes") in the shop panel's list (game.openMenu); a pick plays that piece in the tavern, from its first bar, looping
// (music.js MOODS jukebox_*). The room's own music (R.music) comes back when he leaves (enterRoom / exitRoom set the next
// place's mood), on "Let it rest", or the next time he comes in. Nothing is saved: a load in the tavern plays the house
// music. Not a chapter: no flags, in every chapter (the evacuation's tavern included: Luc packs, the box still plays).
import { ChapterBase } from './base.js';
import { MOODS } from '../../engine/music.js';
import '../text/jukebox.js';

// the tunes: [mood (music.js MOODS), track (the manifest's), the menu's key]
export const JUKE_TUNES = [
  ['jukebox_village', 'village', 'jk_village'],
  ['jukebox_market', 'village_b', 'jk_market'],
  ['jukebox_seawind', 'island_b', 'jk_seawind'],
];

export class Jukebox extends ChapterBase {
  interactables(consider, dist) {
    const R = this.game.room, J = R?.jukebox;
    if (!J || R.id !== 'tavern' || Math.abs(this.game.hero.pos.y) > 1) return;   // (not from the gallery over it)
    consider(dist(J.front.x, J.front.z), 1.3, { kind: 'jukebox', label: 'p_juke' });
  }
  interact(it) {
    if (it.kind !== 'jukebox') return false;
    const g = this.game, M = g.audio.music, now = g.audio.mood;
    // (a tune missing from the manifest is not offered; before the manifest is read, all three are)
    const items = JUKE_TUNES.filter(([, track]) => !M?.manifest || M.has(track))
      .map(([mood, , key]) => ({ key, id: mood, note: mood === now ? 'jk_now' : '' }));
    items.push({ key: 'jk_off', id: 'off' });
    g.openMenu('jk_title', items, (o) => {
      const R = g.room;
      if (R?.id !== 'tavern') return;
      g.audio.play('lever', g.hero.pos);   // (its key pressed home)
      // (a tune picked again after he left starts over from its first bar, not where it was left)
      const L = o.id !== 'off' && g.audio.mood !== o.id ? M?.lists?.get(MOODS[o.id]?.list) : null;
      if (L) L.started = false;
      g.audio.setMood(o.id === 'off' ? R.music || 'village' : o.id);
    });
    return true;
  }
}
