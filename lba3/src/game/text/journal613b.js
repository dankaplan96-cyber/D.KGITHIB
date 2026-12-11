// JOURNAL-613b: the journal's few new labels (../journal613.js JOURNAL613B, the journal in ../inventory.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  jb_story: 'Story so far',     // (a chapter's fold: its past lines)
  jb_side: 'Side tasks',        // (the heading over the side stories)
  jb_earlier: 'Earlier chapters',
  jb_hint_keys: '{move}: select · {open}: open or close · {close}: close',
  jb_hint_touch: 'Tap a task to open or close it.',
});
