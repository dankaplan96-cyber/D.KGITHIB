// CH17-ENTRY (docs/lba-maturity/CH17-ENTRY.md): the switch for the way into chapters 17–18 and its hints in chapters
// 8–16. A leaf module (no story imports), so the chapters that carry a hint (prologue.js baseTalk, council.js, cnline.js,
// zeelife.js) and the embassy's far view (embassy17.js) can read it without an import cycle.
// `?ch1718=old`: the game as it was (no flicker, no flare, no envoy, no hints, no scaffolding; the flags below are
// neither read nor written, so a save made with it on loads cleanly with it off).
import './text/ch17entry.js';
import './text/ch19.js';

export const CH1718 = typeof location === 'undefined' || !/[?&]ch1718=old\b/.test(location.search);

// chapters 9 (Zeelich's council) to 16 (the core): the window of the "council of both worlds" talk
export const hintWindow = (story) => {
  if (!CH1718 || !story) return false;
  const i = story.index, at = (k) => story.chapters.findIndex((c) => c.key === k);
  return i >= at('council') && i <= at('core');
};

// CH18-TRIAL (docs/lba-maturity/CH18-TRIAL.md): chapter 18, "The Judgement", part 1 (the morning, three testimonies, the
// last word, the verdict). `?ch18=old` turns off chapter 18 alone; `?ch1718=old` turns off chapters 17 and 18. Off, no
// c18_ flag is read or written (a save made mid-trial loads as a save at c17_done: Vesk back in his cell).
export const CH18 = CH1718 && (typeof location === 'undefined' || !/[?&]ch18=old\b/.test(location.search));

// The verdict, from the flags and Twinsen's last word (plea: 'defend' | 'accuse' | 'repair'). Pure: the trial fixes it
// in c18_verdict at the verdict's last line; part 2 (the celebration, the end cards) reads c18Verdict(flags).
//   proof: the survey file was found in chapter 17 (c17_ev_file): Sela can match every page, the missing line included.
//   minds: Vesk has shown he still minds the shield: pulled clear at the core (c3_veskHelped, he reads it every day), or
//          left to the guards but visited in his cell (ep_vcell, his note on the second coolant loop).
//   no proof → 'partial' whatever the plea; defend → 'partial' (the council splits); accuse → 'prison';
//   repair → 'repair' if he minds the shield, else 'prison'. Missing evidence never gives 'repair'.
export function verdictOf(f, plea) {
  const proof = !!f?.c17_ev_file, minds = !!f?.c3_veskHelped || !!f?.ep_vcell;
  if (!proof || plea === 'defend') return 'partial';
  if (plea === 'repair') return minds ? 'repair' : 'prison';
  return 'prison';
}
// the hook for part 2: the verdict once the trial is done ('repair' | 'prison' | 'partial'), else null
export const c18Verdict = (f) => (CH18 && f?.c18_done && ['repair', 'prison', 'partial'].includes(f.c18_verdict) ? f.c18_verdict : null);

// CH19 (docs/lba-maturity/CH19.md): chapter 19, "The Boat That Comes Back" (Arthur's toy boat, the sparks, the Cold
// Flask, the Furnace in the valve room, the coupling ring). After chapter 18's card, in free play. `?ch19=old` turns it
// off whole (and `?ch18=old` / `?ch1718=old` with it): no c19_ flag is read or written, the flask is not offered (a save
// that has it keeps it, unused), nothing of the chapter is built.
export const CH19 = CH18 && (typeof location === 'undefined' || !/[?&]ch19=old\b/.test(location.search));
