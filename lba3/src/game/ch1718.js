// CH17-ENTRY (docs/lba-maturity/CH17-ENTRY.md): the switch for the way into chapters 17–18 and its hints in chapters
// 8–16. A leaf module (no story imports), so the chapters that carry a hint (prologue.js baseTalk, council.js, cnline.js,
// zeelife.js) and the embassy's far view (embassy17.js) can read it without an import cycle.
// `?ch1718=old`: the game as it was (no flicker, no flare, no envoy, no hints, no scaffolding; the flags below are
// neither read nor written, so a save made with it on loads cleanly with it off).
import './text/ch17entry.js';

export const CH1718 = typeof location === 'undefined' || !/[?&]ch1718=old\b/.test(location.search);

// chapters 9 (Zeelich's council) to 16 (the core): the window of the "council of both worlds" talk
export const hintWindow = (story) => {
  if (!CH1718 || !story) return false;
  const i = story.index, at = (k) => story.chapters.findIndex((c) => c.key === k);
  return i >= at('council') && i <= at('core');
};
