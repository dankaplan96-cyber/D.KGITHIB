# DUB-ALL: the whole game dubbed in English (30.11)

The user, 30.11: "Twinsen talked to the Dino-Fly at the start of the game and it is still gibberish. Make sure the
WHOLE game is really dubbed in English! And remove the Classic voices: keep only English and gibberish, and give the
gibberish a name that fits the LBA world."

Evidence labels: **Source only**, **Automated runtime only (SwiftShader, headless Chromium)**, **Rendered, not
auditioned**. Nobody here can listen, so nothing below says how a voice sounds.

Status: in progress. The numbers below are filled in by `node tools/voices/dub.mjs audit` at the end of the pass.

## Why the Dino-Fly was gibberish

`tools/voices/dub.mjs` collected lines only from the story files in its `CHAPTERS` table and `dub-lines.json`. Two
gaps:

1. **Side files were never scanned.** Every module outside `CHAPTERS` (side quests, residents, shops, keys and clover,
   the waves, the hostel, the sewers, Kesh, the ferry, the overhead remarks ...) was invisible to the tool.
2. **Text outside `src/game/text` was never read.** `dinofly.js` adds its own lines with `Object.assign(STR.en, {...})`.
   The tool only imported `src/game/text/*.js`, so `df_hi` and `df_rest` were not even in its copy of the text.

The game looks a line up by speaker and exact English words (`voice.js dubKey`), so a line with no file falls back to
the babble.

## What changed in the tool

- `text()` also reads every `Object.assign(STR.en, {...})` literal in any other source file (only `dinofly.js` today).
- `tools/voices/dub-all.mjs` `sideScan()` reads **every** source file under `src/` and sorts every English key it uses:
  - **resolved**: a speaker with a voice. Besides the existing pairs and `say('n_id', t('key'))`, it follows a file's
    own helpers (`look(key)`, `say1(npc, key)`, `one('zoe', key)`, `this.say(key, vars, done, who)`, `c([...])` inside a
    `switch (id) { case 'arthur': ...}`), keys built from a prefix of two words (`'ct_feel_' + x`), and a one-word prefix
    only when every use of it agrees;
  - **unvoiced**: said with no speaker (`say('', ...)`, the narrator) or shown as interface text (toasts, objectives,
    prompts, labels, journal lines);
  - **unresolved**: the speaker is decided at run time. The runtime hook below covers these.
- `dub.mjs sideLines()` adds the resolved side lines to `collect()` whenever every chapter is asked for, plus:
  - residents' own keys: `rs_<id>_<state>` (`citizens.js`) and `ip_<id>_<state>` (`islandpeople.js`) are that id's;
  - an `of:` table (`isleslife.js` `INDOOR`: `il_ulla` is Ulla's);
  - `SIDE_RULES`: Maro and Tilde take turns overheard (`townbusy.js` `ro_`), Doran at his rod (`harbourlife.js` `rf_`).
- Each side line gets a chapter (`ch`) for its pack: the key's own ending (`_evac`, `_home`, `_dry` ...), else its
  file's first chapter (`SIDE_CH`). The chapter's packs are fetched ahead while it is played.
- Each side line gets a **tier** for the order of rendering: 0 the first two chapters, 1 the side quests and systems,
  2 the residents' chatter, 3 places behind a URL switch that is off by default (`?principal68=1`, `?bu70=new`).
  `dub --tier n` renders up to that tier.
- `dub.mjs audit [--before <manifest>] [--json <file>]` prints the tables of this document.
- **Stage directions** stay Twinsunian. A side line wholly in parentheses under someone other than Twinsen or Zoé
  thinking aloud ("(A deep, happy rumble. He nudges Twinsen's hand with his snout.)") is not words to say. The game
  voices it as an aside in the babble today, and it keeps doing so. Twinsen's and Zoé's thoughts in parentheses are
  dubbed, as the earlier passes did.

## The runtime hook

`voice.js` keeps a debug record, off by default: with `window.__undubbed` set to an array, each line a speaker says in
the English style with no file is pushed once (`babble`, `call` for an overhead call that is only read, `early` when
the manifest was not in yet). `tests/lib/boot.mjs` with `UNDUBBED=<file>` turns it on for any suite and writes each
entry as a JSON line. `tools/voices/dub-heard.mjs <files> [--write]` sorts them against the manifest and the static
collection, and writes the lines only the runtime found into `dub-lines.json`.

## Voice Style

- Settings → Sound → Voice Style has two choices: **English** (`real`, the default: the real voices) and
  **Twinsunian** (`expressive`: the babble, "the Twinsun people's own tongue"). Hebrew: **אנגלית** and **טווינסונית**.
- **Classic is gone from the menu.** A saved `classic` loads as English (`voiceV` 5). A saved `expressive` keeps the
  babble: the internal value did not change.
- The Classic engine code stays in `voice.js`. It shares the bank loading, the manifest loaders and the prefetch with
  Twinsunian, and the voice lab (`voicelab.js`) still auditions it, so it is not cleanly separable. `assets/voice` (the
  Classic banks) is no longer used by the game itself.
