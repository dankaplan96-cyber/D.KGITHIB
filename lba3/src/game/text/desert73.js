// DESERT-73 (?desert73=new; docs/lba-maturity/DESERT-73.md): Port Ludo's name back beside Kesh, the Hacienda back on
// the north-east terrace. The Hacienda's owner and the old wise man are LBA2's (LBA2-NPCS.md §7.12, "The old wise man of
// Desert Island"), twelve years on; their lines are ours. Nothing here says why the guest rooms are shut or what the
// survey men looked for: open on purpose. English only; short, plain lines; no time of day (two suns).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the map and the rooms
  mp_portludo: 'Port Ludo',
  mp_hacienda: 'Hacienda',
  room_ih_hacienda: 'The Hacienda',

  // signs and boards (story/desertlife.js reads)
  dl_portludo: 'PORT LUDO, in old paint. Under it, newer: KESH, and an arrow up the street.',
  dl_bar73: 'BAR, faded almost white. Brosk keeps his stock in there now. Nobody painted over the word.',
  dl_tickets73: "FERRY TICKETS, half peeled off. Tickets are sold on the ferry now. Bashir says the board keeps the rain out.",
  dl_hacienda: 'HACIENDA. Chalked under it: OPEN. A price has been rubbed out, and no new one written.',
  d73_guest: "The Hacienda's guest rooms. Nailed shut. The step is swept, though.",
  d73_baldino: "Baldino's old house. Shut since he took his workshop to Zeelich. His telescope still looks out from the roof.",   // (S38: its door, ihomes.js EXCEPT)
  ih_hacienda: 'The guest book. The last page has one name on it, written twice.',

  // the Hacienda's owner (ihomes.js keeper; Kesh's state: story/kesh.js lifePhase)
  n_ih_hacowner: 'Hacienda owner',
  ih_hacowner_dry: 'Welcome to the Hacienda! No ice. No water for ice. But shade, and the shade is free.',
  ih_hacowner_wet: "Kesh's pump turns again, they say. Bon. First water, then ice, then customers.",
  ih_hacowner_steam: 'The ground is warm, the drinks are warm. At last they match.',
  ih_hacowner_after: 'A few come up from Kesh now. They ask why the guest rooms are shut. I pour them a drink.',
  ih_hacowner_evac: 'Citadel is packing? Then I have the best rooms on the island, and nobody to turn away.',
  ih_hacowner_net: 'Everybody talks on radios now. Nobody walks up here to talk.',
  ih_hacowner_home: 'A full room, my first in years. Nobody pays. It is wonderful.',
  ih_hacowner_2: "My father built this when Port Ludo was all there was. The Project's survey men slept here once. Then they stopped coming.",

  // the old wise man on the bar's roof (story/npcs179.js)
  n_wiseman: 'Old wise man',
  wm_0: 'I played a guitar beside the old temple once. Now I just sit up here and listen.',
  wm_1: 'The flute? The snake kept it. Fair trade. I got the quiet.',
  wm_2: 'Port Ludo had a bar, a shop and a ferry. Kesh has a pump and opinions.',
  wm_dig: 'So they dug down to the temple. Nobody asked me where it was.',
  wm_crisis: 'Everyone is hurrying. The wind is not.',
  wm_after: 'Listen. The pump, the bore and Kesh, all at once. I never heard the island so busy.',

  // Gleb, watching the bowls on Port Ludo's square (story/npcs179.js)
  gl_kesh73: "Two old friends on Port Ludo's square, arguing over one point. Twelve years. Still one point.",
});
