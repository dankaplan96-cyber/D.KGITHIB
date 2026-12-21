# FERRYTICKET-2112: the harbour ferry by ticket, as in LBA2 (21.12)

The owner, 21.12, on a photo of the harbour's "Ferry: where to?" menu: "This mechanism doesn't work well. I want you to
have to buy a real ticket with money, and then go to the boat, as in the second game." And: "Here I'm sailing from
Citadel: why on Vesk's boat? And why is it there at all after he left at the end of chapter 2?"

On by default. `?ferryticket=old` gives the stop's menu, the cabin ticket, the old lines and the Project livery back,
exactly as before. Branch `cloud/ferryticket-2112`, registry row 405.

## The crossing, step by step

1. **The board.** E at a ferry stop reads its timetable and opens no menu:
   - no ticket, Citadel with the office open: "FERRY · Desert Island: the quay. Tickets, three kashes, at the harbour
     office on the quay.";
   - no ticket, elsewhere (or the office shut): "... Tickets, three kashes, from the deckhand at the gangway.";
   - with a ticket good from here: "... Your ticket's good: board at the gangway."
2. **The ticket.** Ines at the harbour office (the ticket office on Citadel's quay) sells one for each crossing open
   from Citadel now: Desert Island from chapter 4 ('dig'), Principal Island from chapter 8. Three kashes each, up to
   three of each carried. It is an inventory item with its own icon (a cream stub, the line's red band and sun) and its
   own look line. Short of kashes, she says so and lets him have it on credit; it is paid with the next ticket he can
   pay for twice over. Before chapter 4 (and in chapter 5): "No sailings today."
3. **Boarding.** Marlo, the deckhand (farmerA's body in the line's colours: white jersey, navy trousers, red cap; no new
   asset), stands on the pier by the moored ferry. Talked to, he takes the ticket ("Ticket? Thanks. Mind the gap.") and
   the crossing's existing film plays. The ticket is used up. With no ticket on Citadel while the office sells, he
   sends him to Ines.
4. **The way back.** On Desert Island's quay and Port-Belooga's pier (and on Citadel while the office is shut in the
   evacuation) Marlo sells the crossing on the spot, three kashes. Short: "Short? Pay next time. Hop on." Nobody is
   stranded. What is owed is paid with the next fare he can spare.
5. **Unchanged.** Chapter 5's chained gate on Desert Island, the story's own crossings (storyJourney), Doran's boat line,
   the yacht, the gliders, the shuttles, the travel routes and gates, the map labels. Old saves load: cabin tickets
   carried become as many Desert Island tickets (no cabin ticket is sold now; its rest on arrival is gone, as LBA2's
   ticket is just the crossing). Saves at a stop load at the stop.

**The price: 3 kashes.** The fixtures carry 10-19 kashes through the campaign; a barrel or crate gives 2, an enemy 1; a
flask is 5, a potion 6, the old cabin ticket 5. Three is a real price (a round trip is a potion) that never blocks: the
main path's crossings (chapter 4's to Bersimon on Citadel and back, chapter 17's to Principal Island) can always be taken on credit.

## The ferry's look and the Vesk question

- **Why she read as Vesk's.** Vesk came in on her in chapter 1, and she wore the Project's teal and brass with its glowing
  emblem on her funnel, cabin and bow; the lines called her "the Project ferry". Vesk leaves by his own ship from the
  platform (chapter 2); none of his craft stays at Citadel. The Project's barge, crane and crates by the harbour pier
  are the Project's cargo, not his craft, and are unchanged.
- **The lines** (`text/ch1.js`, `ch2.js`, `ch4.js`, `ch5.js` and their Hebrew): she is the harbour's ferry, which the
  Project has fitted with its engine; Doran in chapter 5: "That's MY ferry! Well. The harbour's." The requisition in
  chapter 5 stays. The old words are kept as `oft_<key>` and come back with `?ferryticket=old`.
- **Citadel's livery** (commit D only: `island.js` buildFerry's LV branch and `ferrylivery.js`): a white hull, a red
  sheer band, a navy boot-top and trim, a red funnel with the line's mark, CITADEL FERRY boards on the cabin, warm
  lamps; no Project emblem. Same hull and colliders.
- **Not done here, by the coordinator's word:** the boat model. Another agent's `ferry2112.js` (on `local/ferryquay-2112`)
  replaces the hull at all three berths and makes the crossing "the same boat on both ends". The film here shows the
  problem today: leaving Desert Island the twin is the kit's small ferry (12.4 m), arriving at Citadel it is Citadel's
  own (12.8 m, 7.8 m tall). The ticket flow reads nothing of the hull: Marlo's spots are fixed to each stop.

## Files

- New: `src/game/story/ferryticket.js` (the flow), `src/game/ferrytext.js` (the switch and the old lines),
  `src/game/text/ferryticket.js`, `src/game/text/he/ferryticket.js`; commit D: `src/game/ferrylivery.js`.
- Changed: `story/index.js` (the module in the director's lists), `story/islands.js` (a ferry stop opens no menu),
  `story/shops.js` (no cabin ticket on sale), `inventory.js` (the ticket's icon), `itemlook.js` (its look),
  `text/ch1.js ch2.js ch4.js ch5.js` and Hebrew, `he-text.js`, `tools/voices/dub-lines.json` (the menu notes are
  interface), `tools/voices/elevenlabs-cast.json` (Marlo cast to an existing library voice).
- The boat model: only `island.js` buildFerry (commit D). Nothing else touches a hull.
- Tests: `tests/ferryticket2112.mjs` (new), `ferry2012.mjs`, `travel.mjs`, `shops.mjs`, `desert1812d5.mjs`,
  `harbourflat2012.mjs` walk the new flow by input (`P.ferryTicket` in `tests/lib/player.js`); `FERRYTICKET=old` runs
  ferry2012, travel and shops against `?ferryticket=old`. `last-ferry.mjs` and `places164-ferry.mjs` are Zeelich's
  sky-ferry (Captain Ossel), not this one: left as they are.

## Verdicts (automated runtime only, SwiftShader; nobody played it)

- `ferryticket2112.mjs` 32/32; `ferry2012.mjs` 12/12; `FERRYTICKET=old ferry2012.mjs` 10/10 (the old flow);
  `shops.mjs` 28/29 before its evacuation card check was updated to the new card (re-run pending).
- Static: `dialogue-check` PASS (Hebrew 100%), `module-parse` PASS. `dub-all` check 3 already failed on the base
  (1 line without a file, 347 unplaced keys); this adds 16 spoken lines without a recorded dub (7 edited, 9 new;
  four more of Marlo's are passed as a variable and not collected). Marlo is cast to an existing library voice.
- Queued, not yet run when this was written (the shared browser was locked): desert1812d5, harbourflat2012,
  ch17entry, ch17council, clear4, last-ferry, places164-ferry, p68-saves, travel, chapter4, chapter5, shops (old),
  the full feedback-guard.

## For the owner

- The cabin ticket's rest on arrival is gone with the new ticket (LBA2's ticket is only the crossing).
- Ines and Marlo give credit when he is short, so no main-path crossing can block.
- One fare, three kashes, for every crossing.
- 16 changed or new spoken lines have no recorded voice until they are dubbed (the paid voice service was not used).
