// JOURNAL-613: where each journal section takes place, and the mark of a finished one (../journal613.js, the journal in
// ../inventory.js). The planets' and the places' own names are the Holomap's and the travel menus' (map.js, islands.js,
// ballastra.js, principal68.js); these are the few the journal needs besides. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the page's header: "Twinsun · Citadel Island"
  jw_zeelich: 'The spaceport island',
  jw_under: 'Under Citadel Island',
  jw_several: 'several places',
  jw_and: '{a} and {b}',
  // the list's short tags
  jw_s_under: 'Under Citadel',
  jw_s_knartas: 'Knartas', jw_s_mosquibee: 'Mosquibee', jw_s_celebration: 'Celebration', jw_s_platform: 'Platform',
  jw_s_oldwatch: 'Old Watch', jw_s_liftdock: 'Lift Dock', jw_s_orchard: 'Orchard',
  jw_s_two: 'Two planets', jw_s_three: 'Three planets',
  // a finished section's header
  jw_done: 'Done',
});
