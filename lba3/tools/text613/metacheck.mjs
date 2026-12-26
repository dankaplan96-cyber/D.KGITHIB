// TEXT-613: edited keys (o613_ twin) that have a VOICE_META entry, with sentence counts old/new and the entry
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
for (const f of readdirSync(join(ROOT, 'src/game/text')).sort()) if (f.endsWith('.js') && f !== 'voicemeta.js') await import(pathToFileURL(join(ROOT, 'src/game/text', f)));
const { VOICE_META } = await import(pathToFileURL(join(ROOT, 'src/game/text/voicemeta.js')));
const sc = (s) => String(s).split(/(?<=\.\.\.|[.!?])\s+/).filter(Boolean).length;
const extra = (process.argv[3] || '').split(',').filter(Boolean);
for (const k of [...Object.keys(STR.en).filter((k) => k.startsWith('o613_')).map((k) => k.slice(5)), ...extra]) {
  const m = VOICE_META[k];
  if (!m) continue;
  const n = Array.isArray(m) ? m.length : Array.isArray(m?.i) ? m.i.length : Array.isArray(m?.e) ? m.e.length : 1;
  console.log(`${k}: old ${sc(STR.en['o613_' + k] ?? '')} new ${sc(STR.en[k])} meta ${JSON.stringify(m)}${n > 1 && n !== sc(STR.en[k]) ? '  <-- MISMATCH' : ''}`);
}
