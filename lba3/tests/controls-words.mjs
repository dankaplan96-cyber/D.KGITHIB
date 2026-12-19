// Guard for FEEDBACK-REGISTRY row 95 (Marek, 2.12: "Classic: tank controls" — the movement and camera lines unclear).
// 68b1b21f made them plain, in Settings and in Quick Setup: Classic says it is tank controls and what Up and Left/Right
// do; the LBA camera says it is a fixed angle for each place; Follow says it stays behind him. Here, node only: those
// lines, in English and Hebrew, still say so (a return to "Left and right turn Twinsen" or "Set shots follow Twinsen"
// would fail).
//   node tests/controls-words.mjs
// Evidence: the text files read, not the menus seen.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const all = (dir) => fs.readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(new URL(dir + f, import.meta.url), 'utf8')).join('\n');
const EN = all('../src/game/text/'), HE = all('../src/game/text/he/');
const line = (T, k) => new RegExp(`\\b${k}:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`).exec(T)?.[2] ?? null;
const want = [
  ['set_h_classic', /tank controls/i, /Up walks forward/, /שליטת טנק/],
  ['su_mv_classic_h', /tank controls/i, /Up walks forward/, /שליטת טנק/],
  ['set_h_cam_lba', /fixed camera angle for each place/i, null, /זווית מצלמה קבועה/],
  ['su_cam_lba_h', /fixed camera angle for each place/i, null, /זווית מצלמה קבועה/],
  ['set_h_cam_follow', /stays behind Twinsen/i, null, /.+/],
  ['su_cam_follow_h', /stays behind Twinsen/i, null, /.+/],
];
for (const [k, a, b, h] of want) {
  const en = line(EN, k), he = line(HE, k);
  check(`${k}: the plain line in English and Hebrew`, !!en && a.test(en) && (!b || b.test(en)) && !!he && h.test(he), { en, he });
}
process.exit(done());
