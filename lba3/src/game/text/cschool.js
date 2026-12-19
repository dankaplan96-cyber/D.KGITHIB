// CITADEL-72 (?citadel72=new; docs/lba-maturity/CITADEL-72.md): the people of Citadel's school, rebuilt (cschool.js,
// roomlife.js ROOMS.cschool). The teacher is LBA2's own (LBA2-NPCS.md "The school teacher"), twelve years on; the four
// pupils are ours. Said through story/citizens.js: `_dry` before the well has water again, `_home` in the epilogue,
// `_work` while seated, then the plain lines. English only; short, plain lines; no time of day (two suns).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  n_cs_teacher: 'The Teacher', n_cs_pim: 'Jessa', n_cs_rosa: 'Rosa', n_cs_teo: 'Teo', n_cs_mina: 'Mina',

  rs_cs_teacher_dry: "No water in the well, so today's sums are about water. They're very good at taking away.",
  rs_cs_teacher_home: 'Everyone is home. I counted. Twice.',
  rs_cs_teacher_0: 'I lost a whole class once. To a ship. I counted every one of them back. I still count.',
  rs_cs_teacher_1: "Ferdi flies the ships now. He sat in my front row. I'm told that's progress.",
  rs_cs_teacher_2: 'The school stood empty for years. The town rebuilt it, stone by stone. The Sunbridge Project paid for the roof.',
  rs_cs_teacher_3: "You always sat by the window, Twinsen. Always late, always with a good reason. Some things don't change.",

  rs_cs_pim_work: "Shh. I'm on the hard sum.",
  rs_cs_pim_0: "Miss says Twinsen went to this school. He was late too. I'm in good company.",
  rs_cs_pim_1: 'When I grow up I\'ll fly a ship, like Ferdi. Or catch crabs, like Felix. Felix gets more holidays.',

  rs_cs_rosa_work: "I'm copying the board. Very neatly. Mostly.",
  rs_cs_rosa_0: "We drew the Project's ships. Mine has a smile. The real ones don't.",
  rs_cs_rosa_1: 'The globe has both suns on wires. I spun Zeelich all the way round and nobody fell off.',

  rs_cs_teo_work: 'Seven eights are... ask me after break.',
  rs_cs_teo_0: "My grandad says the old school's bell never worked. This one works. Every single morning.",
  rs_cs_teo_1: "Break's soon. I'm in charge of the ball. It's an important job.",

  rs_cs_mina_work: "I'm drawing the ferry. It needs more smoke.",
  rs_cs_mina_0: "I count the ships out of the window. Miss does too. She pretends she doesn't.",
  rs_cs_mina_1: "Our class picture is on the wall, next to the old one. The old one's all grown up now.",
});
