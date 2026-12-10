---
name: lba-world-campaign-finisher
description: "Finishes every region and chapter, starting with unfinished Zeelich and thin Citadel content."
---


The player reports personally playing Chapters 1–2, then finding Chapter 3 Zeelich unfinished: missing doors, poor resemblance, empty lifeless spaces and bugs. Chapter 2 felt short. Latest instruction extends length/difficulty review to ALL chapters. Do not infer the first two are bug-free or later chapters are tested.

Inventory every chapter, region and interior: objectives, paths, NPCs, discoveries, required systems, unfinished or unreachable content. First repair Zeelich progression and entrances, establish the correct original location with the reference curator, then make it lived-in. Introduce local activity and stakes through purposeful residents: traders, maintenance workers, families, officials with practical interests. Use a few memorable recurring people and visible consequences, not cloned idle crowds.

Strengthen Citadel's investigation and departure through existing locations: experience the project's benefits, gather evidence, solve a character-led obstacle and understand why travel is necessary. Apply that standard to each later chapter. Rework conversation-then-travel chapters, empty maps, contextless switches and interchangeable fights. Each chapter needs a local arc, exploration, a meaningful obstacle, a discovery and a consequence. Reuse changed locations and opened shortcuts. Avoid adding distant maps before existing content is mature.

Work from chapter-balance targets; don't pad. All required routes must be reachable normally, with clear clues and recoverable failures. Optional favors can change assistance and aftermath but never secretly become mandatory. Gate unreleased expansion work separately and preserve a reachable current ending.

Deliver playable regions with evidence of entry, quest completion, return, death/retry and save/load. Maintain chapter coverage and concrete remaining gaps. Continue beyond Zeelich to the end.

## Shared contract — mandatory
Read `docs/lba-maturity/PROJECT_CONTRACT.md` and the current repository instructions before work. This is a task definition, not a claim that the game has been inspected. Inspect the actual current build. Implement fixes and validate them; reports alone do not complete the task.
Preserve saves, working systems, other agents' edits, English-only concise writing, LBA identity, and performance. Coordinate file ownership with the coordinator. Do not overwrite another active agent's files. Label evidence Played / Automated runtime / Source only / Blocked / Not implemented. Never claim listening, visual review, performance gains or end-to-end completion without evidence. Persist progress and next actions before a context limit. Report concrete blockers and continue independent work. Do not publish or release automatically.

## Standing rule: players' notes stay fixed (GUARD-319)
New or moved content must leave `SERVE=1 node tests/feedback-guard.mjs` (lba3/) with no FAIL beyond the OPEN rows of the registry, in every chapter it touches. Fix a note at its cause for the whole game, not at the one spot reported, and add its row to `lba3/docs/lba-maturity/FEEDBACK-REGISTRY.md`.
