# CH17-RESTORE: the water list and the market stall, and the end of chapter 17 on them (11.12)

Source: `CH17-30-PLAN.he.md` (chapter 17, A.2 "the water list", A.3 "the peoples together"). Follows `CH17-HEAT.md`
(A.1, the heat to the harbour row) and closes thread A; re-gates the end of `CH17-EVIDENCE.md` (thread B). Registry row
319. Everything new is behind the chapter's switch, `?ch1718=old` (`src/game/ch1718.js`); with the island off
(`?principal68=old`) none of it appears either. Nothing new is under `?principal68=old`.

## What the player sees

**A.2, the water list** (opens once the harbour row is warm and Mira has said so, or on a save already at `c17_done`).

1. In the hall Mira says once, by herself, what the Water Office's book is: "this book decides who gets heat first.
   Every house with a Water Office number, and nobody else." She asks for three families the book left out, and names
   them.
2. The three witnesses, heard in any order (Twinsen asks; each answers in two lines; again: one line):
   - **Zeelich: Old Grumm** (`zmole1`), the west end's Wannie, come over with the council's crowd: on the hall's west
     bench. "On a list? I'm a Wannie. We live under the list."
   - **Ballastra: Jory** (`bl_jory`), only where he woke (`wk_awake`, the expanded campaign): on the east bench, the
     bottom row of houses nobody lists.
   - **Where Jory did not wake, the fair source on the island: Granny Isolt** (`p68_isolt`), on her rounds by the old
     well on the west green: her square's tap has been dry for years and nobody wrote it down. Mira names her in place
     of Jory, so nobody is stuck.
   - **The island: Ondine** (`p68_hessa`), for Doran's twelve families (in the Library once they are in, else on the
     quay). After her testimony her own lines come back.
3. With three (Twinsen: "That's three."), Mira at the table writes a new first line: "So: a new first line, in ink. 'For
   every house, on the list or not.'" (the end card's words). The mayor and the delegate answer, one line each. The book
   lies open on the table from then on. Grumm and Jory stay on their benches until Twinsen leaves the hall.

**A.3, the peoples together** (opens with the list).

4. On the old grounds, south of the market corner, the Esmer crews left a market stall half built: two posts up, the
   counter's planks on trestles, the other posts down, two bundles of awning cloth (one brown, one blue and white). Grumm
   and Ondine stand at it, arguing over the awning: Wannie brown that doesn't show the dust, or harbour blue and white.
   The lines name who did what: the Esmer cut the posts, the bunnies sewed the awning, the Grobos brought the planks.
5. Talked to (either), or the stall looked at (E): the argument (once in full; after, Grumm's short word), then a choice:
   - **a.** "Stripes: brown and blue, side by side". Ondine: "Like a deckchair at the seaside." Grumm: "A deckchair
     that hides the dust. I can live with that."
   - **b.** "Blue and white on top, brown underneath for the shade". Grumm: "Brown underneath, where the work happens.
     Fair." Ondine: "And blue on top, where people look. Done."
   Either settles it (Cancel leaves it as it was). Twinsen lends a hand: the stall stands, four posts, a counter with a
   shelf, the awning in the picked colours, goods on the counter; Grumm and Ondine behind it, each with a line after.

**The end.** "Tomorrow we hear him." (`c17_done`) now needs the heat, the list, the stall and the survey file. In the
hall with the file and some of the restore left, Amaru names what is left in one line, once per walk in (talked to: the
same line). With the restore done and no file yet, once per walk in, he says only the file is left. Nobody is held.

## Showing progress at every step

| Step | Objective (with the evidence step beside it) | Star | Journal | Hint (FLOW-613: direction, place, Show solution) |
|---|---|---|---|---|
| the testimonies | "hear three families the book left out (n of 3)" | each witness not heard: in the hall on the bench (outside: the hall's door), Isolt, Ondine (or the Library's door) | "The water list" | `c17rs:g` Grumm, `j` Jory, `i` Isolt, `o` Ondine in the Library, `q` on the quay |
| to Mira | "bring the three testimonies to Mira" | Mira (outside: the hall's door) | as above | `c17rs:m` |
| the stall | "settle Grumm and Ondine's argument on the old grounds" | the stall (one fixed point) | the list done (who was heard), "The market stall" | `c17rs:s` |
| done | "The market stall stands on the old grounds" | none | the stall done (which colours) | none |

The pocket holds "Testimonies for Mira" (`c17wl`) from the first until the list is written. The evidence thread's last
step reads "they ask for the water list and the market stall first" or "the market stall first" while those are left.
Nothing is timed.

## State card

```
heat_done + heat_told ─▶ (in the hall) Mira's word: c17_wl_intro
  witnesses: c17_wl_t |= 1 Grumm, 2 Jory (wk_awake) | 8 Isolt (no wake), 4 Ondine     any order; again: a line
  three ─▶ Mira: the new list ─▶ c17_wl_done, c17_wl_by jory|isolt      (book on the table)
c17_wl_done ─▶ the stall: the argument once (c17_st_heard) ─▶ choice ─▶ c17_st_pick a|b (saved at the pick)
  ─▶ Twinsen lends a hand ─▶ c17_st_done                                 (a pick saved without the build: E builds it)
end (ch17evidence.js): heat_done && wl_done && st_done && c17_ev_file && in the hall ─▶ the end scene ─▶ c17_done
  otherwise in the hall with the file: Amaru's one line (leftKey); restore done, no file: "only the file is left"
```

## Flags (in the story save; old saves load without them)

`c17_wl_intro`, `c17_wl_t` (bits), `c17_wl_done`, `c17_wl_by` (`jory` or `isolt`), `c17_st_heard`, `c17_st_pick`
(`a` or `b`), `c17_st_done`. All derived on load: each change saves, a save at any step loads to it (the witness count,
the stall's look, who stands where). `?ch1718=old`: none read or written.

## Old saves

- A save already at `c17_done` stays done: no left line, no end again. The water list and the stall are open there as an
  optional coda (Mira's word plays in the hall).
- A save after the heat but before the end: the end now waits for the list and the stall; Amaru says so.
- Who was the third witness is fixed when the list is written (`c17_wl_by`), so the journal's line stays true.

## Who stands where

Grumm: on the west bench from the landing until the list is written, then at the stall until the chapter is done, then
home on Zeelich. Jory (if he woke): on the east bench until the list is written. Ondine: at the stall from the list until
the chapter is done; otherwise her own place (Library or quay). Seated where the body can sit (as the council's chairs),
else standing at the bench's outer end. Isolt keeps her own rounds.

## Files

- `src/game/restore17.js` (new): the stall (before; after a; after b) and the list's book. One collider (the stall's
  footprint, one noStand box).
- `src/game/story/ch17restore.js` (new): the thread.
- `src/game/text/ch17restore.js`, `src/game/text/he/ch17restore.js` (new); `src/game/he-text.js` regenerated.
- Hooks: `principal68.js` (builds the stall and the book under the switch), `story/ch17entry.js` (place, update, talk,
  head, stars, journal), `story/epilogue.js` (region built, prompts, Hint, items), `story/p68.js` (one call at the top of
  `talkFirst`, beside the evidence thread's), `story/ch17evidence.js` (the end gate, the left line, the step's text).
- `tools/voices/dub-lines.json` (45 spoken; the menu and Hint texts silent), `TEXT-613-redub.md` (CH17-RESTORE).
- `tests/ch17restore.mjs` (new); `tests/ch17evidence.mjs` (the end-scene check stages the list and the stall).

## Draw cost

The stall: one vertex-coloured merged mesh per state, one visible at a time: one draw near the old grounds. The book: one
draw in the hall, hidden until written. No light, texture or animation. No character made heavier; nobody's hair touched.

## Tests

TESTS_PLACEHOLDER

## Open

OPEN_PLACEHOLDER
